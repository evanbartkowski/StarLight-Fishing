import test from 'node:test';
import assert from 'node:assert/strict';
import { shopOffers, scaledGold, COSMETICS } from '../shared/GemShopCatalog.js';
import { createShopCheckout, fulfillShopCheckout, claimShopRewards, readShop, purchaseStyles } from '../gemShop.js';
import * as gemShop from '../gemShop.js';
import * as checkoutModule from '../checkout.js';
import Stripe from 'stripe';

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
  const sessions = new Map(), calls = [], refunds = [], products = new Map(), productCalls = [];
  return { calls, refunds, productCalls, products:{retrieve:async id=>{if(!products.has(id))throw Object.assign(Error('missing'),{statusCode:404});return products.get(id);},create:async(input,options)=>{
    productCalls.push({input:structuredClone(input),options});
    if(!products.has(input.id))products.set(input.id,{...input,active:true,default_price:{id:`price_managed_${products.size+1}`,product:input.id,active:true,type:'one_time',recurring:null,...input.default_price_data}});
    return products.get(input.id);
  }}, checkout: { sessions: { create: async (input, options) => {
    calls.push({ input, options });
    if (!sessions.has(options.idempotencyKey)) { const id = `cs_test_${sessions.size + 1}`; sessions.set(options.idempotencyKey, { id, url: `https://checkout.stripe.com/c/pay/${id}`, ...input }); }
    return sessions.get(options.idempotencyKey);
  } } }, refunds: { create: async (input, options) => { refunds.push({ input, options }); return { id: 're_test', status: 'succeeded', payment_intent:input.payment_intent, amount:input.amount, currency:'usd', metadata:input.metadata }; } }, refundCalls: refunds };
}
const request = (offerId = 'starter', requestId = 'request_0001') => ({ offerId, requestId });
const paidSession = (stripe, index = 0) => {
  const i = stripe.calls[index].input;
  return { ...i, id: `cs_test_${index + 1}`, mode: 'payment', payment_status: 'paid', currency: 'usd', amount_total: i.line_items[0].price_data.unit_amount, payment_intent: 'pi_test' };
};
const checkout = (db, stripe, input = request(), time = now) => createShopCheckout(db, stripe, uid, input, { APP_URL: 'https://starlightfishing.com', STRIPE_PAYMENT_METHOD_CONFIGURATION: 'pmc_cards' }, fields, time);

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

const managedEnv={APP_URL:'https://starlightfishing.com',STRIPE_MANAGED_PAYMENTS_ENABLED:'true',STRIPE_ACCOUNT_ID:'acct_sandbox',STRIPE_MODE:'test',STRIPE_TAX_CODE:'txcd_10201000',STRIPE_TAX_BEHAVIOR:'exclusive'};
const managedCheckout=(db,stripe,input=request(),time=now,env=managedEnv)=>createShopCheckout(db,stripe,uid,input,env,fields,time);
function managedPaid(db,stripe,index=0){
 const input=stripe.calls[index].input,order=db.records.get(`gemShopOrders/${input.metadata.orderId}`);
 return{...input,id:`cs_test_${index+1}`,status:'complete',payment_status:'paid',livemode:false,currency:'usd',amount_subtotal:order.amount,amount_total:order.amount+40,payment_intent:`pi_managed_${index}`,managed_payments:{enabled:true},automatic_tax:{enabled:false,status:null},total_details:{amount_tax:40,amount_discount:0,amount_shipping:0},line_items:{has_more:false,data:[{quantity:1,price:{id:input.line_items[0].price,product:order.stripeProductId,unit_amount:order.amount,currency:'usd',type:'one_time'}}]}};
}

test('Managed Payments creates a durable Product/default Price and keeps Checkout one-time without direct-tax settings',async()=>{
 const db=database(),stripe=stripeMock();
 const create=stripe.products.create;stripe.products.create=async(...args)=>{assert.ok([...db.records].some(([path,r])=>path.startsWith('stripeProducts/')&&r.parameters.id===args[0].id));return create(...args);};
 await managedCheckout(db,stripe);
 assert.equal(stripe.productCalls.length,1);
 const product=stripe.productCalls[0].input,input=stripe.calls[0].input,order=db.records.get('gemShopOrders/captain_request_0001');
 assert.equal(product.default_price_data.unit_amount,499);assert.equal(product.default_price_data.currency,'usd');assert.equal(product.default_price_data.recurring,undefined);assert.equal(product.tax_code,'txcd_10201000');
 assert.equal(input.mode,'payment');assert.deepEqual(input.managed_payments,{enabled:true});assert.deepEqual(input.line_items,[{price:'price_managed_1',quantity:1}]);
 assert.equal(input.ui_mode,'hosted');assert.equal(input.integration_identifier,undefined);
 for(const unsupported of['automatic_tax','adaptive_pricing','payment_method_configuration','payment_method_types'])assert.equal(input[unsupported],undefined);
 assert.equal(order.stripeProductId,product.id);assert.equal(order.stripePriceId,'price_managed_1');assert.equal(stripe.calls[0].options.apiVersion,'2026-02-25.preview');
 assert.equal((await managedCheckout(db,stripe)).sessionId,'cs_test_1');assert.equal(stripe.calls.length,1);
});

test('Managed Payments availability does not require a seller tax registration or a payment-method configuration',()=>{
 assert.equal(checkoutModule.checkoutAvailable({...managedEnv,GEM_SHOP_CHECKOUT_ENABLED:'true'}),true);
 for(const override of[{GEM_SHOP_CHECKOUT_ENABLED:'false'},{STRIPE_MODE:'unknown'},{STRIPE_ACCOUNT_ID:''},{STRIPE_TAX_CODE:''}])assert.equal(checkoutModule.checkoutAvailable({...managedEnv,GEM_SHOP_CHECKOUT_ENABLED:'true',...override}),false);
});

test('verified pass receipts identify the blessing purchase for its dedicated welcome scene',async()=>{
 const db=database();db.records.set('stripeReceipts/cs_pass',{uid,isMonthlyPass:true,name:'Blessing of the Starlight Tide',claimed:true,rewards:{gems:30,gold:0,cosmetics:[]}});
 assert.equal((await readShop(db,uid,{sessionId:'cs_pass'},now)).receipt.isMonthlyPass,true);
});

test('every catalog product can be quoted, paid and delivered exactly once at an eligible time',async()=>{
 const {PRODUCTS}=await import('../shared/GemShopCatalog.js'),targets=new Set([...PRODUCTS.map(p=>p.id),'monthly_gem_pass']),available=new Map(),profile={level:100,unlockedSeas:[1,2,3,4,5,6,7],coins:100,gems:5};
 const born=new Date(Date.UTC(2025,0,1)).toISOString();
 for(let day=0;day<366&&available.size<targets.size;day++){const at=Date.UTC(2026,0,1,12)+day*86400000;for(const offer of shopOffers(profile,at,{createdAt:born}))if(offer.eligible&&!offer.owned&&offer.amount>0&&!available.has(offer.productId))available.set(offer.productId,{offer,at});}
 assert.equal(available.size,targets.size,'all regular, milestone, seasonal, anniversary, supporter, collection, piece and pass products are covered');
 for(const id of targets){
  const {offer,at}=available.get(id),db=database(profile),stripe=stripeMock();
  const quote=(await readShop(db,uid,{catalogVersion:6},at,born)).offers.find(o=>o.offerId===offer.offerId);
  await createShopCheckout(db,stripe,uid,{offerId:offer.offerId,quoteId:quote.quoteId,requestId:'catalog_case',amount:1,gems:999999},managedEnv,fields,at,born);
  const paid=managedPaid(db,stripe),before=db.records.get('players/captain').gems;
  assert.equal(await fulfillShopCheckout(db,stripe,paid,'evt_catalog',fields,at),'credited',id);
  assert.equal(db.records.get('players/captain').gems,before+offer.rewards.gems,id+' gems');
  assert.equal(await fulfillShopCheckout(db,stripe,paid,'evt_catalog_repeat',fields,at),'duplicate',id+' replay');
  const receipt=db.records.get('stripeReceipts/cs_test_1');assert.deepEqual(receipt.rewards.cosmetics.filter(c=>offer.rewards.cosmetics.includes(c)),offer.rewards.cosmetics,id+' cosmetics');
  if(!offer.repeatable){await claimShopRewards(db,uid,{sessionId:'cs_test_1',revision:1},fields);assert.equal(JSON.parse(db.records.get('captainSaves/captain').snapshot).coins,100+offer.rewards.gold,id+' gold');}
 }
});

test('a lost Product response recovers the known resource without listing or creating a second Product',async()=>{
 const db=database(),stripe=stripeMock(),create=stripe.products.create;let lost=true;
 stripe.products.create=async(...args)=>{const value=await create(...args);if(lost){lost=false;throw Error('Product response lost');}return value;};
 await assert.rejects(managedCheckout(db,stripe),/Product response lost/);assert.equal(stripe.calls.length,0);
 assert.equal((await managedCheckout(db,stripe)).sessionId,'cs_test_1');assert.equal(stripe.productCalls.length,1);
 const another=database();await managedCheckout(another,stripe,request('starter','request_0002'));
 assert.equal(stripe.productCalls.length,1,'a known quoted SKU is reused across orders');
});

test('completed checkout retries return the original Session after its expiry without another Stripe operation',async()=>{
 const db=database(),stripe=stripeMock();await managedCheckout(db,stripe);
 await fulfillShopCheckout(db,stripe,managedPaid(db,stripe),'evt_managed',fields);
 const result=await managedCheckout(db,stripe,request(),now+2*86400000);
 assert.equal(result.sessionId,'cs_test_1');assert.equal(stripe.calls.length,1);assert.equal(stripe.productCalls.length,1);
});

test('a refunded checkout keeps its original request result for its whole lifetime',async()=>{
 const db=database(),stripe=stripeMock();await managedCheckout(db,stripe);await managedCheckout(db,stripe,request('starter','request_0002'),now+32*60000);
 await fulfillShopCheckout(db,stripe,managedPaid(db,stripe),'evt_original',fields);
 await fulfillShopCheckout(db,stripe,managedPaid(db,stripe,1),'evt_refunded',fields);
 assert.equal(db.records.get('gemShopOrders/captain_request_0002').refunded,true);
 const result=await managedCheckout(db,stripe,request('starter','request_0002'),now+2*86400000);
 assert.equal(result.sessionId,'cs_test_2');assert.equal(stripe.calls.length,2);assert.equal(stripe.refundCalls.length,1);
});

test('Managed Payments validates its Price, environment and base currency while accepting local-currency presentment',async()=>{
 const db=database(),stripe=stripeMock();await managedCheckout(db,stripe);const paid=managedPaid(db,stripe);
 for(const override of[{managed_payments:{enabled:false}},{livemode:true},{currency:'eur'},{amount_subtotal:1},{amount_total:1},{line_items:{data:[{quantity:2,price:paid.line_items.data[0].price}]}},{line_items:{data:[{quantity:1,price:{...paid.line_items.data[0].price,id:'price_other'}}]}}])await assert.rejects(fulfillShopCheckout(db,stripe,{...paid,...override},'evt_bad',fields),/match/);
 const converted={...paid,presentment_details:{presentment_currency:'cad',presentment_amount:740}};
 assert.equal(await fulfillShopCheckout(db,stripe,converted,'evt_local_currency',fields),'credited');
 const receipt=db.records.get('stripeReceipts/cs_test_1');assert.equal(receipt.presentmentCurrency,'cad');assert.equal(receipt.presentmentAmount,740);assert.equal(receipt.amount,539);assert.equal(db.records.get('players/captain').gems,45);
 assert.equal(db.records.get('stripeEvents/evt_local_currency').objectId,'cs_test_1');
});

test('managed duplicate refunds persist event outcomes and refund the whole integration-currency payment',async()=>{
 const db=database(),stripe=stripeMock();await managedCheckout(db,stripe);await managedCheckout(db,stripe,request('starter','request_0002'),now+32*60000);
 await fulfillShopCheckout(db,stripe,managedPaid(db,stripe),'evt_first',fields);
 const duplicate=managedPaid(db,stripe,1);assert.equal(await fulfillShopCheckout(db,stripe,duplicate,'evt_duplicate',fields),'refunded');
 assert.equal(stripe.refundCalls[0].input.amount,539);assert.equal(db.records.get('stripeEvents/evt_duplicate').objectId,'cs_test_2');assert.equal(db.records.get('stripeEvents/evt_duplicate').result,'refunded');
 assert.equal(await fulfillShopCheckout(db,stripe,duplicate,'evt_duplicate',fields),'duplicate');assert.equal(stripe.refundCalls.length,1);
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
  assert.equal(input.payment_method_configuration, 'pmc_cards');
  assert.equal(input.payment_method_types, undefined);
  assert.equal(input.ui_mode, 'hosted_page');
  assert.equal(input.origin_context, 'web');
  assert.equal(input.adaptive_pricing.enabled, false);
});

const taxEnv = { APP_URL:'https://starlightfishing.com', STRIPE_TAX_ENABLED:'true', STRIPE_TAX_CODE:'txcd_10201000', STRIPE_TAX_BEHAVIOR:'exclusive', STRIPE_PAYMENT_METHOD_CONFIGURATION:'pmc_cards' };
test('public checkout availability requires payment and tax configuration as well as the enable flag', () => {
  assert.equal(typeof checkoutModule.checkoutAvailable, 'function');
  const env = {...taxEnv,GEM_SHOP_CHECKOUT_ENABLED:'true'};
  assert.equal(checkoutModule.checkoutAvailable(env), true);
  for (const override of [{GEM_SHOP_CHECKOUT_ENABLED:'false'}, {STRIPE_PAYMENT_METHOD_CONFIGURATION:''}, {STRIPE_TAX_ENABLED:'false'}, {STRIPE_TAX_CODE:''}, {STRIPE_TAX_BEHAVIOR:'unspecified'}]) {
    assert.equal(checkoutModule.checkoutAvailable({...env,...override}), false);
  }
});
function taxReady(stripe) {
  stripe.tax = { settings:{retrieve:async()=>({status:'active'})}, registrations:{list:async()=>({data:[{status:'active'}]})} };
}
test('Stripe Tax requires ready settings and a registration before checkout creates a chargeable session', async () => {
  const db = database(), stripe = stripeMock(); taxReady(stripe);
  stripe.tax.settings.retrieve = async()=>({status:'pending'});
  await assert.rejects(createShopCheckout(db, stripe, uid, request(), taxEnv, fields, now), /failed-precondition/);
  assert.equal(stripe.calls.length, 0); assert.equal(db.records.has('gemShopOrders/captain_request_0001'), false);
  stripe.tax.settings.retrieve = async()=>({status:'active'});
  stripe.tax.registrations.list = async()=>({data:[]});
  await assert.rejects(createShopCheckout(db, stripe, uid, request(), taxEnv, fields, now), /failed-precondition/);
  assert.equal(stripe.calls.length, 0);
});

test('exclusive Stripe Tax is frozen with the quote and fulfillment accepts only the verified subtotal plus tax', async () => {
  const db = database(), stripe = stripeMock(); taxReady(stripe);
  await createShopCheckout(db, stripe, uid, request(), taxEnv, fields, now);
  const input = stripe.calls[0].input;
  assert.deepEqual(input.automatic_tax, {enabled:true});
  assert.equal(input.line_items[0].price_data.tax_behavior, 'exclusive');
  assert.equal(input.line_items[0].price_data.product_data.tax_code, 'txcd_10201000');
  await createShopCheckout(db, stripe, uid, request('starter','request_0002'), taxEnv, fields, now+32*60000);
  const paid = {...paidSession(stripe), amount_subtotal:499, amount_total:539, automatic_tax:{enabled:true,status:'complete'}, total_details:{amount_tax:40,amount_discount:0,amount_shipping:0}};
  for (const override of [{amount_total:540}, {amount_subtotal:1}, {automatic_tax:{enabled:true,status:'failed'}}, {total_details:{amount_tax:40,amount_discount:1,amount_shipping:0}}]) {
    await assert.rejects(fulfillShopCheckout(db, stripe, {...paid,...override}, 'evt_bad', fields), /match/);
  }
  assert.equal(await fulfillShopCheckout(db, stripe, paid, 'evt_tax', fields), 'credited');
  assert.equal(db.records.get('stripeReceipts/cs_test_1').amount, 539);
  assert.equal(db.records.get('players/captain').gems, 45);
  assert.equal(await fulfillShopCheckout(db, stripe, {...paid,id:'cs_test_2',metadata:stripe.calls[1].input.metadata}, 'evt_tax_duplicate', fields), 'refunded');
  assert.equal(stripe.refundCalls[0].input.amount,539);
});

test('inclusive Stripe Tax keeps the advertised price and duplicate refunds return the whole tax-inclusive payment', async () => {
  const db = database(), stripe = stripeMock(); taxReady(stripe);
  const env = {...taxEnv,STRIPE_TAX_BEHAVIOR:'inclusive'};
  await createShopCheckout(db, stripe, uid, request(), env, fields, now);
  await createShopCheckout(db, stripe, uid, request('starter','request_0002'), env, fields, now+32*60000);
  assert.equal(stripe.calls[0].input.line_items[0].price_data.tax_behavior, 'inclusive');
  const paid = index=>({...paidSession(stripe,index),amount_subtotal:499,automatic_tax:{enabled:true,status:'complete'},total_details:{amount_tax:37,amount_discount:0,amount_shipping:0}});
  assert.equal(await fulfillShopCheckout(db,stripe,paid(0),'evt_1',fields),'credited');
  assert.equal(await fulfillShopCheckout(db,stripe,paid(1),'evt_2',fields),'refunded');
  assert.equal(stripe.refundCalls[0].input.amount,499);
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
 for(let i=0;i<2;i++)await fulfillShopCheckout(db,stripe,paidSession(stripe,i),`evt_pack_${i}`,fields);
 assert.equal(db.records.get('players/captain').gems,40);
 assert.deepEqual(db.records.get('players/captain').pendingBundles,[]);
 await checkout(db,stripe,request('starter','request_0003'));await fulfillShopCheckout(db,stripe,paidSession(stripe,2),'evt_starter',fields);
 await assert.rejects(checkout(db,stripe,request('starter','request_0004')),/failed-precondition/);
 await assert.rejects(readShop(db,'another',{sessionId:'cs_test_1'},now),/permission-denied/);
});

test('a failed duplicate refund remains pending for a webhook retry without granting any rewards',async()=>{
 const db=database(),stripe=stripeMock();await checkout(db,stripe);await checkout(db,stripe,request('starter','request_0002'),now+32*60000);
 await fulfillShopCheckout(db,stripe,paidSession(stripe,0),'evt',fields);
 const refund=stripe.refunds.create;stripe.refunds.create=async()=>{throw Error('Stripe temporarily unavailable');};
 await assert.rejects(fulfillShopCheckout(db,stripe,paidSession(stripe,1),'evt_duplicate',fields),/temporarily unavailable/);
 assert.equal(db.records.get('stripeReceipts/cs_test_2').refundPending,true);assert.equal(db.records.get('players/captain').gems,45);
 stripe.refunds.create=refund;assert.equal(await fulfillShopCheckout(db,stripe,paidSession(stripe,1),'evt_retry',fields),'refunded');
 assert.equal(db.records.get('stripeReceipts/cs_test_2').refundPending,false);
});

test('pending duplicate refunds stay blocked and are retrieved on retry instead of being recreated', async () => {
  const db = database(), stripe = stripeMock();
  await checkout(db, stripe); await checkout(db, stripe, request('starter', 'request_0002'), now + 32 * 60000);
  await fulfillShopCheckout(db, stripe, paidSession(stripe), 'evt_first', fields);
  const refund = { id: 're_pending', status: 'pending', payment_intent: 'pi_test', amount: 499, currency: 'usd', metadata: { sessionId: 'cs_test_2' } };
  let creates = 0, retrieves = 0;
  stripe.refunds.create = async () => { creates++; return refund; };
  stripe.refunds.retrieve = async id => { assert.equal(id, 're_pending'); retrieves++; return refund; };
  assert.equal(await fulfillShopCheckout(db, stripe, paidSession(stripe, 1), 'evt_pending', fields), 'refund-pending');
  const receipt = db.records.get('stripeReceipts/cs_test_2');
  assert.equal(receipt.refunded, false); assert.equal(receipt.refundPending, true); assert.equal(receipt.refundId, 're_pending');
  await assert.rejects(claimShopRewards(db, uid, { sessionId: 'cs_test_2', revision: 1 }, fields), /failed-precondition/);
  assert.equal(await fulfillShopCheckout(db, stripe, paidSession(stripe, 1), 'evt_retry', fields), 'refund-pending');
  assert.equal(creates, 1); assert.equal(retrieves, 1); assert.equal(db.records.get('players/captain').gems, 45);
});

test('refund reconciliation handles failure, completion, repeats and unrelated refunds without releasing rewards', async () => {
  assert.equal(typeof gemShop.reconcileShopRefund, 'function');
  const db = database(), stripe = stripeMock();
  await checkout(db, stripe); await checkout(db, stripe, request('starter', 'request_0002'), now + 32 * 60000);
  await fulfillShopCheckout(db, stripe, paidSession(stripe), 'evt_first', fields);
  const refund = { id: 're_pending', status: 'pending', payment_intent: 'pi_test', amount: 499, currency: 'usd', metadata: { sessionId: 'cs_test_2' } };
  stripe.refunds.create = async () => refund;
  await fulfillShopCheckout(db, stripe, paidSession(stripe, 1), 'evt_pending', fields);
  const reconcile = (value, event = 'evt_refund') => gemShop.reconcileShopRefund(db, value, fields, event);
  await assert.rejects(reconcile({ ...refund, amount: 1 }), /match/);
  await assert.rejects(reconcile({ ...refund, id: 're_other' }), /match/);
  assert.equal(await reconcile({ ...refund, status: 'failed', failure_reason: 'lost_or_stolen_card' }), 'refund-failed');
  const failed = db.records.get('stripeReceipts/cs_test_2');
  assert.equal(failed.refunded, false); assert.equal(failed.refundPending, false); assert.equal(failed.deliveryBlocked, true); assert.equal(failed.refundNeedsAttention, true);
  await assert.rejects(claimShopRewards(db, uid, { sessionId: 'cs_test_2', revision: 1 }, fields), /failed-precondition/);
  assert.equal((await readShop(db, uid, { sessionId: 'cs_test_2' }, now)).receipt.refundStatus, 'failed');
  assert.equal(await reconcile(refund, 'evt_old_pending'), 'refund-failed');
  assert.equal(db.records.get('stripeReceipts/cs_test_2').refundStatus, 'failed');
  assert.equal(await reconcile({ ...refund, status: 'succeeded' }, 'evt_success'), 'refunded');
  assert.equal(await reconcile(refund, 'evt_old'), 'refunded');
  assert.equal(await reconcile({ ...refund, status: 'succeeded' }, 'evt_success'), 'refunded');
  assert.equal(db.records.get('stripeReceipts/cs_test_2').refunded, true);
  assert.equal(db.records.get('players/captain').gems, 45);
  assert.equal(await reconcile({ ...refund, metadata: {} }), 'unmanaged-refund');
});

test('a lost checkout response is recovered with identical parameters after the creation window', async () => {
  const db = database(), stripe = stripeMock(), create = stripe.checkout.sessions.create;
  stripe.checkout.sessions.create = async (...args) => { await create(...args); throw Error('lost response'); };
  await assert.rejects(checkout(db, stripe), /lost response/);
  stripe.checkout.sessions.create = create;
  const recovered = await checkout(db, stripe, request(), now + 5 * 60000);
  assert.equal(recovered.sessionId, 'cs_test_1');
  assert.deepEqual(stripe.calls[0], stripe.calls[1]);
});

function webhookFixture(db, stripe) {
  assert.equal(typeof checkoutModule.createStripeWebhookHandler, 'function');
  const sdk = new Stripe('sk_test_dummy'), secret = 'whsec_local_fixture', notices = [];
  stripe.webhooks = sdk.webhooks;
  const handler = checkoutModule.createStripeWebhookHandler({ getDb:() => db, getStripe:() => stripe, getWebhookSecret:() => secret, fields, logger:{ error:(...v) => notices.push(v), warn:(...v) => notices.push(v) } });
  return { notices, async send(event, { tamper = false, method = 'POST' } = {}) {
    const payload = JSON.stringify(event), signature = sdk.webhooks.generateTestHeaderString({ payload, secret });
    const req = { method, rawBody:Buffer.from(payload + (tamper ? ' ' : '')), get:() => signature };
    const res = { code:200, set(){return this;}, status(code){this.code = code; return this;}, send(value){this.body = value; return this;}, json(value){this.body = value; return this;} };
    await handler(req, res); return res;
  } };
}

test('signed ordinary refunds and disputes record durable follow-up events without mutating a wallet',async()=>{
 const db=database(),stripe=stripeMock(),webhook=webhookFixture(db,stripe);
 stripe.disputes={retrieve:async()=>({id:'dp_manual',charge:'ch_manual',status:'needs_response'})};
 stripe.charges={retrieve:async()=>({id:'ch_manual',payment_intent:null})};
 stripe.refunds.retrieve=async()=>({id:'re_manual',status:'succeeded',metadata:{},amount:199,currency:'usd'});
 const refund=await webhook.send({id:'evt_manual_refund',type:'refund.created',data:{object:{id:'re_manual'}}});
 assert.equal(refund.code,200);assert.equal(db.records.get('stripeEvents/evt_manual_refund')?.result,'unmanaged-refund');
 const dispute=await webhook.send({id:'evt_dispute',type:'charge.dispute.created',data:{object:{id:'dp_manual'}}});
 assert.equal(dispute.code,200);assert.equal(db.records.get('stripeEvents/evt_dispute')?.result,'manual-review');
 assert.equal(db.records.get('players/captain').gems,20);
});

test('a failed receipt transaction leaves the Managed Payments event and wallet ready for safe retry',async()=>{
 const db=database(),stripe=stripeMock();await managedCheckout(db,stripe);const session=managedPaid(db,stripe),run=db.runTransaction;let interrupted=true;
 db.runTransaction=fn=>run(tx=>fn({...tx,create:(ref,data)=>{if(interrupted&&ref.path==='stripeReceipts/cs_test_1')throw Error('database interrupted');tx.create(ref,data);}}));
 await assert.rejects(fulfillShopCheckout(db,stripe,session,'evt_atomic',fields),/database interrupted/);
 assert.equal(db.records.get('players/captain').gems,20);assert.equal(db.records.has('stripeEvents/evt_atomic'),false);assert.equal(db.records.has('stripeReceipts/cs_test_1'),false);
 interrupted=false;assert.equal(await fulfillShopCheckout(db,stripe,session,'evt_atomic',fields),'credited');assert.equal(db.records.get('stripeEvents/evt_atomic').result,'credited');assert.equal(db.records.get('players/captain').gems,45);
});

test('the signed production webhook retrieves current sessions, survives early delivery and credits once', async () => {
  assert.equal(typeof checkoutModule.createStripeWebhookHandler, 'function');
  const db = database(), stripe = stripeMock(); await checkout(db, stripe);
  delete db.records.get('gemShopOrders/captain_request_0001').sessionId;
  const current = paidSession(stripe); let reads = 0;
  stripe.checkout.sessions.retrieve = async id => { assert.equal(id, current.id); reads++; return current; };
  const webhook = webhookFixture(db, stripe), event = { id:'evt_paid', type:'checkout.session.completed', data:{object:{id:current.id, payment_status:'unpaid', metadata:{uid:'stale'}}} };
  assert.equal((await webhook.send(event, {tamper:true})).code, 400); assert.equal(reads, 0);
  assert.equal((await webhook.send(event, {method:'GET'})).code, 405);
  assert.equal((await webhook.send(event)).body.result, 'credited');
  assert.equal((await webhook.send(event)).body.result, 'duplicate');
  assert.equal(db.records.get('gemShopOrders/captain_request_0001').sessionId, current.id);
  assert.equal(db.records.get('players/captain').gems, 45);
  stripe.checkout.sessions.retrieve = async () => { throw Error('Stripe offline'); };
  assert.equal((await webhook.send(event)).code, 500);
});

test('signed refund notifications use current state even when events arrive out of order', async () => {
  assert.equal(typeof checkoutModule.createStripeWebhookHandler, 'function');
  const db = database(), stripe = stripeMock();
  await checkout(db, stripe); await checkout(db, stripe, request('starter', 'request_0002'), now + 32 * 60000);
  await fulfillShopCheckout(db, stripe, paidSession(stripe), 'evt_first', fields);
  const refund = { id:'re_pending', status:'pending', payment_intent:'pi_test', amount:499, currency:'usd', metadata:{sessionId:'cs_test_2'} };
  stripe.refunds.create = async () => refund;
  await fulfillShopCheckout(db, stripe, paidSession(stripe, 1), 'evt_pending', fields);
  let current = {...refund, status:'failed'};
  stripe.refunds.retrieve = async () => current;
  const webhook = webhookFixture(db, stripe), event = {id:'evt_refund', type:'refund.updated', data:{object:refund}};
  assert.equal((await webhook.send(event)).body.result, 'refund-failed');
  assert.equal(webhook.notices.length, 1);
  current = {...refund, status:'succeeded'};
  assert.equal((await webhook.send({...event, id:'evt_success'})).body.result, 'refunded');
  assert.equal((await webhook.send({...event, id:'evt_old', data:{object:{...refund,status:'failed'}}})).body.result, 'refunded');
  assert.equal(db.records.get('stripeReceipts/cs_test_2').refundStatus, 'succeeded');
});

test('delayed retries keep the original parameters and release a reservation only after Stripe rejects its expiry', async () => {
  const db = database(), stripe = stripeMock(); let original;
  stripe.checkout.sessions.create = async input => { original = structuredClone(input); throw Error('network timeout'); };
  await assert.rejects(checkout(db, stripe), /network timeout/);
  stripe.checkout.sessions.create = async input => {
    assert.deepEqual(input, original);
    throw Object.assign(Error('expires_at is too soon'), { type: 'StripeInvalidRequestError', param: 'expires_at' });
  };
  await assert.rejects(checkout(db, stripe, request(), now + 5 * 60000), /failed-precondition/);
  assert.equal(db.records.get('gemShopOrders/captain_request_0001').voided, true);
  assert.equal(db.records.get('gemShopClaims/captain_starter').until, 0);
  const working = stripeMock();
  assert.equal((await checkout(db, working, request('starter', 'request_0002'), now + 5 * 60000)).sessionId, 'cs_test_1');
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
