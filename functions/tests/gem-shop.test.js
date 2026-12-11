import test from 'node:test';
import assert from 'node:assert/strict';
import { shopOffers, scaledGold, COSMETICS } from '../shared/GemShopCatalog.js';
import { createShopCheckout, fulfillShopCheckout, claimShopRewards, readShop, purchaseStyles } from '../gemShop.js';

const now = Date.UTC(2026, 4, 15, 12), uid = 'captain';
const fields = { serverTimestamp: () => 'server-time' };
function database(state = { level: 35, unlockedSeas: [1, 2, 3, 4], coins: 100, gems: 5 }) {
  const records = new Map([['captainSaves/captain', { snapshot: JSON.stringify(state), revision: 1 }], ['players/captain', { gems: 20, cosmetics: [] }]]);
  let queue = Promise.resolve();
  const db = { records, doc: path => ({ path, get: async () => snap(records.get(path)) }), runTransaction(fn) {
    const run = queue.then(async () => {
      const pending = new Map(structuredClone([...records]));
      const tx = { get: async ref => snap(pending.get(ref.path)), set: (ref, data, options) => pending.set(ref.path, options?.merge ? { ...pending.get(ref.path), ...data } : data),
        update: (ref, data) => { assert.ok(pending.has(ref.path)); pending.set(ref.path, { ...pending.get(ref.path), ...data }); },
        create: (ref, data) => { assert.ok(!pending.has(ref.path)); pending.set(ref.path, data); } };
      const result = await fn(tx); records.clear(); for (const [k, v] of pending) records.set(k, v); return result;
    }); queue = run.catch(() => {}); return run;
  } }; return db;
}
const snap = data => ({ exists: !!data, data: () => data });
function stripeMock() {
  const sessions = new Map(), calls = [], refunds = [];
  return { calls, refunds, checkout: { sessions: { create: async (input, options) => {
    calls.push({ input, options });
    if (!sessions.has(options.idempotencyKey)) { const id = `cs_test_${sessions.size + 1}`; sessions.set(options.idempotencyKey, { id, url: `https://checkout.stripe.com/c/pay/${id}`, ...input }); }
    return sessions.get(options.idempotencyKey);
  } } }, refunds: { create: async (input, options) => { refunds.push({ input, options }); return { id: 're_test' }; } }, refundCalls: refunds };
}
const request = (offerId = 'starter', requestId = 'request_0001') => ({ offerId, requestId });
const paidSession = (stripe, index = 0) => {
  const i = stripe.calls[index].input;
  return { ...i, id: `cs_test_${index + 1}`, mode: 'payment', payment_status: 'paid', currency: 'usd', amount_total: i.line_items[0].price_data.unit_amount, payment_intent: 'pi_test' };
};
const checkout = (db, stripe, input = request(), time = now) => createShopCheckout(db, stripe, uid, input, { APP_URL: 'https://starlightfishing.com' }, fields, time);

test('catalog has real deterministic UTC rotations, seasonal deadlines and bounded gold scaling', () => {
  const list = shopOffers({ level: 0, unlockedSeas: [1] }, now);
  assert.ok(['starter', 'advanced', 'master', 'celestial'].every(id => list.some(o => o.productId === id)));
  assert.equal(list.find(o => o.productId === 'master').eligible, false);
  assert.ok(shopOffers({},Date.UTC(2026,11,10)).some(o=>o.season==='winter'&&o.endsAt>Date.UTC(2026,11,10)));
  assert.deepEqual(list, shopOffers({ level: 0, unlockedSeas: [1] }, now));
  const rotating = list.find(o => o.section === 'tides');
  assert.ok(rotating.endsAt > now);
  assert.ok(!shopOffers({}, rotating.endsAt).some(o => o.offerId === rotating.offerId));
  assert.ok(scaledGold(1, { level: 75, unlockedSeas: [1, 2, 3, 4, 5, 6, 7] }) > scaledGold(1, { level: 2 }));
  assert.ok(scaledGold(1, { level: Infinity, unlockedSeas: [999] }) <= 500000);
  assert.ok(scaledGold(1, { level: 999999 }) <= 500000);
  assert.ok(Object.values(COSMETICS).every(c => ['vessel', 'hook', 'companion', 'fishing', 'water', 'title', 'profile', 'aquarium', 'catch', 'line', 'transition', 'treasure', 'sky', 'familiar'].includes(c.slot)));
});

test('checkout ignores client prices/rewards and freezes a canonical server quote', async () => {
  const db = database(), stripe = stripeMock();
  await checkout(db, stripe, { ...request(), amount: 1, gold: 99999999, gems: 99999, level: 100, endsAt: Infinity });
  const input = stripe.calls[0].input;
  assert.equal(input.line_items[0].price_data.unit_amount, 499);
  assert.equal(input.client_reference_id, uid);
  assert.ok(input.expires_at >= now / 1000 + 1800);
  assert.ok(db.records.get('gemShopOrders/captain_request_0001').rewards.gold < 100000);
  assert.ok(!input.allow_promotion_codes);
});

test('milestone, expired, invalid, reused and concurrent one-time orders are rejected', async () => {
  const db = database({ level: 0, coins: 0 }), stripe = stripeMock();
  await assert.rejects(checkout(db, stripe, request('celestial')), /failed-precondition/);
  await assert.rejects(checkout(db, stripe, request('__proto__')), /invalid-argument/);
  const tide = shopOffers({}, now).find(o => o.section === 'tides');
  await assert.rejects(checkout(db, stripe, request(tide.offerId), tide.endsAt), /invalid-argument/);
  await checkout(db, stripe);
  await assert.rejects(checkout(db, stripe, request('pocket')), /invalid-argument/);
  await assert.rejects(checkout(db, stripe, request('starter', 'request_0002')), /already-exists/);
  const retry = await checkout(db, stripe); // A retry returns the already-created session.
  assert.equal(stripe.calls.length, 1);
  assert.equal(retry.sessionId, 'cs_test_1');
});

test('paid signed-session fulfillment is atomic, rejects mismatches and rewards exactly once across concurrent retries', async () => {
  const db = database(), stripe = stripeMock(); await checkout(db, stripe);
  const session = paidSession(stripe);
  for (const override of [{ amount_total: 1 }, { currency: 'eur' }, { metadata: { ...session.metadata, uid: 'other' } }]) await assert.rejects(fulfillShopCheckout(db, stripe, { ...session, ...override }, 'evt', fields));
  assert.equal(await fulfillShopCheckout(db, stripe, { ...session, payment_status: 'unpaid' }, 'evt', fields), 'unpaid');
  const results = await Promise.all(Array.from({ length: 6 }, () => fulfillShopCheckout(db, stripe, session, 'evt', fields)));
  assert.equal(results.filter(r => r === 'credited').length, 1);
  const wallet = db.records.get('players/captain');
  assert.equal(wallet.gems, 45);
  assert.ok(wallet.cosmetics.includes('premium:moonwake'));
  assert.deepEqual(wallet.pendingBundles, ['cs_test_1']);
  assert.equal(JSON.parse(db.records.get('captainSaves/captain').snapshot).coins, 100);
});

test('claim uses revision checks and a durable receipt, paid gold is never duplicated or lost', async () => {
  const db = database(), stripe = stripeMock(); await checkout(db, stripe);
  await fulfillShopCheckout(db, stripe, paidSession(stripe), 'evt', fields);
  await assert.rejects(claimShopRewards(db, 'other', { sessionId: 'cs_test_1', revision: 1 }, fields), /permission-denied/);
  await assert.rejects(claimShopRewards(db, uid, { sessionId: 'cs_test_1', revision: 0 }, fields), /aborted/);
  const result = await claimShopRewards(db, uid, { sessionId: 'cs_test_1', revision: 1 }, fields);
  assert.ok(JSON.parse(result.snapshot).coins > 100);
  assert.ok(JSON.parse(result.snapshot).ownedPremiumCosmetics.includes('moonwake'));
  const retry = await claimShopRewards(db, uid, { sessionId: 'cs_test_1', revision: 1 }, fields);
  assert.equal(retry.snapshot, result.snapshot);
  assert.equal(retry.revision, result.revision);
  assert.deepEqual(db.records.get('players/captain').pendingBundles, []);
});

test('a valid checkout remains fulfillable after the offer leaves rotation', async () => {
  const db = database(), stripe = stripeMock();
  const offer = shopOffers({ level: 35, unlockedSeas: [1, 2, 3, 4] }, now).find(o => o.section === 'tides');
  await checkout(db, stripe, request(offer.offerId));
  assert.equal(await fulfillShopCheckout(db, stripe, paidSession(stripe), 'evt_late', fields), 'credited');
});

test('server catalog spending rejects fake tokens/prices, returns exact shortage and persists ownership atomically', async () => {
  const db = database();
  await assert.rejects(purchaseStyles(db, uid, { tokens: ['premium:moonwake'], requestId: 'style_0001', revision: 1 }, fields), /invalid-argument/);
  await assert.rejects(purchaseStyles(db, uid, { tokens: ['boatSkin:__proto__'], requestId: 'style_0001', revision: 1 }, fields), /invalid-argument/);
  const result = await purchaseStyles(db, uid, { tokens: ['angler:coat:#0d9488'], requestId: 'style_0002', revision: 1, cost: 0 }, fields);
  assert.equal(JSON.parse(result.snapshot).gems, 2);
  assert.equal(result.gems, 20);
  const retry = await purchaseStyles(db, uid, { tokens: ['angler:coat:#0d9488'], requestId: 'style_0002', revision: 1 }, fields);
  assert.equal(retry.snapshot, result.snapshot);
  await assert.rejects(purchaseStyles(db, uid, { tokens: ['boatSkin:gold'], requestId: 'style_0003', revision: 2 }, fields), e => e.message === 'insufficient-gems' && e.needed === 18);
});

test('guest browsing is safe and paid receipts are returned only to their owner', async () => {
  const db = database(); const result = await readShop(db, null, {}, now);
  assert.ok(result.offers.length > 5); assert.equal(result.pending.length, 0);
  await assert.rejects(readShop(db, uid, { sessionId: 'cs_unknown' }, now), /not-found/);
});

test('a second late-paid session for a one-time bundle is refunded instead of duplicating rewards', async () => {
  const db=database(),stripe=stripeMock();await checkout(db,stripe);
  await checkout(db,stripe,request('starter','request_0002'),now+32*60000);
  await fulfillShopCheckout(db,stripe,paidSession(stripe,0),'evt_old',fields);
  assert.equal(await fulfillShopCheckout(db,stripe,paidSession(stripe,1),'evt_new',fields),'refunded');
  assert.equal(db.records.get('players/captain').gems,45);
  assert.equal(stripe.refundCalls.length,1);
  assert.equal(db.records.get('stripeReceipts/cs_test_2').refunded,true);
  assert.equal(await fulfillShopCheckout(db,stripe,paidSession(stripe,1),'evt_retry',fields),'duplicate');
});

test('repeatable gem packs remain repeatable and owned bundles stay unavailable',async()=>{
 const db=database(),stripe=stripeMock();
 await checkout(db,stripe,request('pocket'));await checkout(db,stripe,request('pocket','request_0002'));
 for(let i=0;i<2;i++)await fulfillShopCheckout(db,stripe,paidSession(stripe,i),'evt',fields);
 assert.equal(db.records.get('players/captain').gems,40);
 assert.deepEqual(db.records.get('players/captain').pendingBundles,[]);
 await checkout(db,stripe,request('starter','request_0003'));await fulfillShopCheckout(db,stripe,paidSession(stripe,2),'evt',fields);
 await assert.rejects(checkout(db,stripe,request('starter','request_0004')),/failed-precondition/);
 await assert.rejects(readShop(db,'another',{sessionId:'cs_test_1'},now),/permission-denied/);
});

test('a failed duplicate refund remains pending for a webhook retry without granting any rewards',async()=>{
 const db=database(),stripe=stripeMock();await checkout(db,stripe);await checkout(db,stripe,request('starter','request_0002'),now+32*60000);
 await fulfillShopCheckout(db,stripe,paidSession(stripe,0),'evt',fields);
 const refund=stripe.refunds.create;stripe.refunds.create=async()=>{throw Error('Stripe temporarily unavailable');};
 await assert.rejects(fulfillShopCheckout(db,stripe,paidSession(stripe,1),'evt',fields),/temporarily unavailable/);
 assert.equal(db.records.get('stripeReceipts/cs_test_2').refundPending,true);assert.equal(db.records.get('players/captain').gems,45);
 stripe.refunds.create=refund;assert.equal(await fulfillShopCheckout(db,stripe,paidSession(stripe,1),'evt_retry',fields),'refunded');
 assert.equal(db.records.get('stripeReceipts/cs_test_2').refundPending,false);
});

test('legacy paid gem receipts remain readable without a second gold delivery',async()=>{
 const db=database();db.records.set('stripeReceipts/cs_legacy',{uid,gems:35});
 const data=await readShop(db,uid,{sessionId:'cs_legacy'},now);assert.equal(data.receipt.claimed,true);assert.deepEqual(data.receipt.rewards,{gems:35,gold:0,cosmetics:[]});
 const result=await claimShopRewards(db,uid,{sessionId:'cs_legacy',revision:1},fields);assert.equal(JSON.parse(result.snapshot).coins,100);assert.equal(result.revision,1);
});

test('personal anniversary uses trusted account creation time and seasonal savings end at exact UTC boundaries',()=>{
 const born='2025-12-10T10:00:00Z';
 const a=shopOffers({},Date.UTC(2026,11,10,12),{createdAt:born}).find(o=>o.productId==='anniversary');assert.equal(a.endsAt,Date.UTC(2026,11,17));
 assert.ok(!shopOffers({},Date.UTC(2026,11,17),{createdAt:born}).some(o=>o.productId==='anniversary'));
 const winter=shopOffers({},Date.UTC(2027,0,5,23,59)).find(o=>o.productId==='winter');assert.equal(winter.discount,45);
 assert.notEqual(shopOffers({},Date.UTC(2027,0,6)).find(o=>o.productId==='winter').section,'season');
});
