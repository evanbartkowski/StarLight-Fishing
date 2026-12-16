import test from 'node:test';
import assert from 'node:assert/strict';
import { COLLECTIONS, COSMETIC_SLOTS, FIRST_PURCHASE_SET, FREE_COLLECTION, DAWN_NAVIGATOR_PIECES, hasDawnNavigatorOwned, collectionPrice, showcaseWindow } from '../shared/CelestialCollections.js';
import { COSMETICS, shopOffers, normalizePremium, DAY } from '../shared/GemShopCatalog.js';
import { readShop, createShopCheckout, fulfillShopCheckout, claimDailyShopGift, claimShopRewards, claimDawnNavigatorCollection, purchaseStyles } from '../gemShop.js';
const now=Date.UTC(2026,4,15,12),uid='captain',fields={serverTimestamp:()=> 'server-time'};
function database(){
 const records=new Map([['captainSaves/captain',{revision:1,snapshot:JSON.stringify({level:100,unlockedSeas:[1,2,3,4,5,6,7],gems:0,coins:100})}],['players/captain',{gems:0,cosmetics:[]}]]);let queue=Promise.resolve();
 const snap=value=>({exists:value!==undefined,data:()=>value});
 return{records,doc:path=>({path,get:async()=>snap(records.get(path))}),runTransaction(fn){const run=queue.then(async()=>{const copy=new Map(structuredClone([...records]));const tx={get:async ref=>snap(copy.get(ref.path)),create:(ref,data)=>{assert.ok(!copy.has(ref.path));copy.set(ref.path,data);},update:(ref,data)=>{assert.ok(copy.has(ref.path));copy.set(ref.path,{...copy.get(ref.path),...data});},set:(ref,data,opts)=>copy.set(ref.path,opts?.merge?{...copy.get(ref.path),...data}:data)};const result=await fn(tx);records.clear();for(const[k,v]of copy)records.set(k,v);return result;});queue=run.catch(()=>{});return run;}};
}
function stripe(){const calls=[],refundCalls=[];return{calls,refundCalls,refunds:{create:async(input,options)=>{refundCalls.push({input,options});return{id:'re_test',status:'succeeded',payment_intent:input.payment_intent,amount:input.amount,currency:'usd',metadata:input.metadata};}},checkout:{sessions:{create:async(input,options)=>{const id=`cs_test_${calls.length+1}`;calls.push({input,options,id});return{id,url:`https://checkout.stripe.com/c/pay/${id}`};}}}};}
const checkout=(db,pay,offerId,requestId='request_0001',quoteId)=>createShopCheckout(db,pay,uid,{offerId,requestId,quoteId},{APP_URL:'https://starlightfishing.com'},fields,now);
const paid=(pay,index=0)=>{const c=pay.calls[index];return{...c.input,id:c.id,payment_status:'paid',currency:'usd',amount_total:c.input.line_items[0].price_data.unit_amount,payment_intent:'pi_test'};};

test('companion bundles are version gated, exclude standalone familiar offers, and deliver once without progression rewards',async()=>{
 const db=database(),pay=stripe(),old=await readShop(db,uid,{catalogVersion:4},now),current=await readShop(db,uid,{catalogVersion:5},now);
 const c=COLLECTIONS.find(x=>x.companionCollection);
 assert.ok(!old.offers.some(o=>o.collectionId===c.id));
 assert.ok(!current.offers.some(o=>o.pieceSlot==='familiar'));
 const offer=current.offers.find(o=>o.productId===c.id);assert.ok(offer);assert.equal(offer.section,'voyages');assert.ok(offer.rewards.cosmetics.includes(c.pieces.familiar));
 await createShopCheckout(db,pay,uid,{offerId:offer.offerId,quoteId:offer.quoteId,requestId:'pet_purchase_01',amount:1,gold:999999,cosmetics:['unknown']},{APP_URL:'https://starlightfishing.com'},fields,now);
 assert.equal(pay.calls[0].input.line_items[0].price_data.unit_amount,offer.amount);
 assert.equal(await fulfillShopCheckout(db,pay,paid(pay),'evt_pet',fields),'credited');assert.equal(await fulfillShopCheckout(db,pay,paid(pay),'evt_pet_retry',fields),'duplicate');
 const a=await claimShopRewards(db,uid,{sessionId:'cs_test_1',revision:1},fields),b=await claimShopRewards(db,uid,{sessionId:'cs_test_1',revision:1},fields);assert.equal(a.snapshot,b.snapshot);const state=JSON.parse(a.snapshot);assert.ok(state.ownedPremiumCosmetics.includes(c.pieces.familiar));assert.equal(state.coins,100);assert.equal(state.gems,0);assert.equal(state.level,100);
});

test('an owned companion is credited out of its matching bundle and standalone familiar checkout is rejected',async()=>{
 const db=database(),pay=stripe(),c=COLLECTIONS.find(c=>c.companionCollection);db.records.get('players/captain').cosmetics=[`premium:${c.pieces.familiar}`];
 const catalog=await readShop(db,uid,{catalogVersion:5},now),bundle=catalog.offers.find(o=>o.productId===c.id);
 assert.equal(bundle.endsAt,null);assert.equal(bundle.pricing.ownedCredit,399);assert.equal(bundle.amount,Math.round(300*(1-bundle.discount/100)));assert.ok(!bundle.rewards.cosmetics.includes(c.pieces.familiar));
 assert.equal(catalog.offers.find(o=>o.collectionId===c.id&&o.pieceSlot==='familiar'),undefined);
 await assert.rejects(checkout(db,pay,`piece_${c.pieces.familiar}`,'pet_standalone_01','fake-quote'),/invalid-argument/);
});

test('matching collections cover all seven realms and preserve each set of usable cosmetic slots',()=>{
 assert.equal(COSMETIC_SLOTS.length,14);for(let realm=1;realm<=7;realm++)assert.ok(COLLECTIONS.some(c=>c.realm===realm));
 assert.ok(COLLECTIONS.some(c=>c.id==='keepers-lantern'));assert.ok(COLLECTIONS.some(c=>c.season==='winter'));
 for(const c of COLLECTIONS){assert.deepEqual(Object.keys(c.pieces).sort(),[...c.slots].sort());for(const[slot,id]of Object.entries(c.pieces)){assert.equal(COSMETICS[id]?.slot,slot);assert.ok(!COSMETICS[id].bonus);}}
 const d=normalizePremium({ownedPremiumCosmetics:Object.values(COLLECTIONS[0].pieces),premiumLoadout:COLLECTIONS[0].pieces});for(const[slot,id]of Object.entries(COLLECTIONS[0].pieces))assert.equal(d.premiumLoadout[slot],id);for(const slot of ['catch','line','transition','treasure','sky'])assert.equal(d.premiumLoadout[slot],null);
});
test('a moments purchase delivers the five quoted effects once with no currency or progression bonus',async()=>{
 const db=database(),pay=stripe(),before=structuredClone(db.records.get('captainSaves/captain'));
 const catalog=await readShop(db,uid,{catalogVersion:3},now),offer=catalog.offers.find(o=>o.productId==='moonlit-reverie');
 await checkout(db,pay,offer.offerId,'moments_purchase',offer.quoteId);assert.equal(pay.calls[0].input.line_items[0].price_data.unit_amount,850);
 assert.equal(await fulfillShopCheckout(db,pay,paid(pay),'evt_moments',fields),'credited');assert.equal(await fulfillShopCheckout(db,pay,paid(pay),'evt_moments_retry',fields),'duplicate');
 const wallet=db.records.get('players/captain');assert.equal(wallet.gems,0);assert.equal(wallet.cosmetics.length,13);for(const id of offer.rewards.cosmetics)assert.ok(wallet.cosmetics.includes(`premium:${id}`));
 assert.deepEqual(db.records.get('captainSaves/captain'),before);assert.equal(db.records.get('stripeReceipts/cs_test_1').rewards.gold,0);
});
test('ownership credit is deducted before a genuine set discount, complete ownership costs zero',()=>{
 const c=COLLECTIONS.find(c=>c.realm===1),full=collectionPrice(c,[],15),partial=collectionPrice(c,[`premium:${c.pieces.vessel}`],15);
 assert.equal(full.listSubtotal,2000);assert.equal(full.total,1700);assert.equal(partial.ownedCredit,500);assert.equal(partial.subtotal,1500);assert.equal(partial.discountAmount,225);assert.equal(partial.total,1275);
 assert.equal(collectionPrice(c,Object.values(c.pieces).map(id=>`premium:${id}`),20).total,0);
 assert.equal(collectionPrice(c,['premium:__proto__'],15).total,full.total);
  const supporter=COLLECTIONS.find(c=>c.supporter);assert.equal(collectionPrice(supporter,[],20).listSubtotal,2500);assert.equal(collectionPrice(supporter,[],20).total,2000);
});
test('showcase uses fixed 48 hour windows, returns previous collections, and never resets on refresh',()=>{
 const a=showcaseWindow(now);assert.deepEqual(a,showcaseWindow(now+1000));assert.equal(a.endsAt-a.startsAt,2*DAY);assert.notDeepEqual(a.collections,showcaseWindow(a.endsAt).collections);
 const seen=new Set();for(let i=0;i<30;i++)for(const id of showcaseWindow(now+i*2*DAY).collections)seen.add(id);assert.ok(seen.size>=10);
});
test('realm sets require actual realm discovery and cosmetic-only collections contain no currency rewards',()=>{
 const offers=shopOffers({level:100,unlockedSeas:[1]},now);
 const realm=offers.find(o=>o.collectionId==='drowned-crown');assert.equal(realm.eligible,false);
 for(const offer of offers.filter(o=>o.collectionId&&!o.signature)){assert.equal(offer.rewards.gems,0);assert.equal(offer.rewards.gold,0);}
});
test('signature checkout ignores posted rewards and delivers gems, capped gold and permanent cosmetics exactly once',async()=>{
 const db=database(),pay=stripe(),catalog=await readShop(db,uid,{catalogVersion:4},now),offer=catalog.offers.find(o=>o.signature&&o.available&&!o.pieceSlot);
 await createShopCheckout(db,pay,uid,{offerId:offer.offerId,quoteId:offer.quoteId,requestId:'signature_purchase',amount:1,gems:999999,gold:999999},{APP_URL:'https://starlightfishing.com'},fields,now);
 assert.equal(pay.calls[0].input.line_items[0].price_data.unit_amount,2400);assert.equal(await fulfillShopCheckout(db,pay,paid(pay),'evt_signature',fields),'credited');assert.equal(await fulfillShopCheckout(db,pay,paid(pay),'evt_signature_retry',fields),'duplicate');
 assert.equal(db.records.get('players/captain').gems,25);assert.equal(JSON.parse(db.records.get('captainSaves/captain').snapshot).coins,100);
 const first=await claimShopRewards(db,uid,{sessionId:'cs_test_1',revision:1},fields),retry=await claimShopRewards(db,uid,{sessionId:'cs_test_1',revision:1},fields);
 assert.equal(JSON.parse(first.snapshot).coins,20100);assert.equal(JSON.parse(retry.snapshot).coins,20100);assert.equal(first.revision,2);assert.equal(retry.revision,2);
 for(const id of offer.rewards.cosmetics)assert.ok(JSON.parse(first.snapshot).ownedPremiumCosmetics.includes(id));
});
test('server quotes credit only wallet ownership, detect stale displayed prices and reject forged discounts',async()=>{
 const db=database(),pay=stripe(),c=COLLECTIONS.find(c=>c.realm===1);
 db.records.get('players/captain').cosmetics=[`premium:${c.pieces.vessel}`];
 const catalog=await readShop(db,uid,{catalogVersion:2},now),offer=catalog.offers.find(o=>o.productId===c.id);
 assert.ok(offer.quoteId);assert.equal(offer.pricing.ownedCredit,500);
 await assert.rejects(checkout(db,pay,offer.offerId,'request_bad1','stale-price'),/aborted/);
 await createShopCheckout(db,pay,uid,{offerId:offer.offerId,requestId:'request_good',quoteId:offer.quoteId,amount:1,discount:100,ownedCosmetics:Object.values(c.pieces),gems:999999},{APP_URL:'https://starlightfishing.com'},fields,now);assert.equal(pay.calls[0].input.line_items[0].price_data.unit_amount,offer.amount);
 assert.ok(!db.records.get('gemShopOrders/captain_request_good').rewards.cosmetics.includes(c.pieces.vessel));
});
test('first completed purchase grants a cosmetic bonus once even across simultaneous payments',async()=>{
 const db=database(),pay=stripe();await checkout(db,pay,'pocket');await checkout(db,pay,'chest','request_0002');
 await Promise.all([fulfillShopCheckout(db,pay,paid(pay,0),'evt_1',fields),fulfillShopCheckout(db,pay,paid(pay,1),'evt_2',fields)]);
 const receipts=['cs_test_1','cs_test_2'].map(id=>db.records.get(`stripeReceipts/${id}`));assert.equal(receipts.filter(r=>r.firstPurchaseBonus).length,1);
 const bonus=Object.values(COLLECTIONS.find(c=>c.id===FIRST_PURCHASE_SET).pieces);for(const id of bonus)assert.ok(db.records.get('players/captain').cosmetics.includes(`premium:${id}`));
 assert.equal(db.records.get('players/captain').gems,45);assert.equal((await readShop(db,uid,{catalogVersion:2},now)).firstPurchaseEligible,false);
});
test('daily free gift is once per UTC day, replay-safe across midnight, and independent of Stripe',async()=>{
 const db=database();await assert.rejects(claimDailyShopGift(db,null,{requestId:'gift_0001'},fields,now),/unauthenticated/);
 const results=await Promise.all(Array.from({length:6},(_,i)=>claimDailyShopGift(db,uid,{requestId:`gift_${String(i).padStart(4,'0')}`},fields,now)));
 assert.equal(results.filter(r=>r.granted).length,1);assert.equal(db.records.get('players/captain').gems,1);
 const actual=results.find(r=>r.granted);assert.ok(actual.rewards.cosmetics.length===1);
 const firstId=results.findIndex(r=>r.granted),retry=await claimDailyShopGift(db,uid,{requestId:`gift_${String(firstId).padStart(4,'0')}`},fields,now+DAY);assert.equal(retry.granted,false);assert.equal(db.records.get('players/captain').gems,1);
 await claimDailyShopGift(db,uid,{requestId:'gift_tomorrow'},fields,now+DAY);assert.equal(db.records.get('players/captain').gems,2);
});
test('free players can complete the whole Tideglass set without consecutive login days',async()=>{
 const db=database();for(let i=0;i<29;i++)await claimDailyShopGift(db,uid,{requestId:`gift_day_${i}`},fields,now+i*2*DAY);
 const set=COLLECTIONS.find(c=>c.id===FREE_COLLECTION);for(const id of Object.values(set.pieces))assert.ok(db.records.get('players/captain').cosmetics.includes(`premium:${id}`));
 assert.equal(db.records.get('players/captain').gems,29);
});
test('older clients receive a compatible catalog and never unknown collection cosmetics',async()=>{
 const db=database(),result=await readShop(db,uid,{},now);assert.ok(result.offers.every(o=>!o.collectionId));
});
test('ownership changes after a quote cause an idempotent refund and permit a newly credited checkout',async()=>{
 const db=database(),pay=stripe(),c=COLLECTIONS.find(c=>c.realm===1);
 let data=await readShop(db,uid,{catalogVersion:2},now),offer=data.offers.find(o=>o.productId===c.id);
 await checkout(db,pay,offer.offerId,'request_before',offer.quoteId);
 db.records.get('players/captain').cosmetics=[`premium:${c.pieces.hook}`];
 assert.equal(await fulfillShopCheckout(db,pay,paid(pay),'evt_before',fields),'refunded');
 assert.equal(db.records.get('players/captain').gems,0);assert.equal(db.records.get('players/captain').firstPurchaseBonused,undefined);
 assert.equal(db.records.get('stripeReceipts/cs_test_1').refundReason,'ownership-changed');assert.equal(pay.refundCalls.length,1);
 assert.equal(await fulfillShopCheckout(db,pay,paid(pay),'evt_repeat',fields),'duplicate');assert.equal(pay.refundCalls.length,1);
 data=await readShop(db,uid,{catalogVersion:2},now);offer=data.offers.find(o=>o.productId===c.id);assert.equal(offer.pricing.ownedCredit,250);
 await checkout(db,pay,offer.offerId,'request_after',offer.quoteId);assert.equal(pay.calls[1].input.line_items[0].price_data.unit_amount,offer.amount);
 assert.equal(await fulfillShopCheckout(db,pay,paid(pay,1),'evt_after',fields),'credited');
});

test('new accounts do not pre-own Dawn Navigator and manual claim grants once without duplicates while preserving existing owners', async () => {
  const freshDb = database();
  freshDb.records.delete('players/captain');
  const freshShop = await readShop(freshDb, uid, { catalogVersion: 6 }, now);
  assert.equal(freshShop.dawnNavigatorOwned, false);
  assert.equal(freshShop.dawnNavigatorClaimed, false);

  const [c1, c2] = await Promise.all([
    purchaseStyles(freshDb, uid, { claimCollection: FIRST_PURCHASE_SET, requestId: 'dawn_claim_01', revision: 1 }, fields),
    purchaseStyles(freshDb, uid, { claimCollection: FIRST_PURCHASE_SET, requestId: 'dawn_claim_02', revision: 1 }, fields),
  ]);
  const grantedResults = [c1, c2].filter(r => r.granted);
  assert.equal(grantedResults.length, 1);
  assert.equal([c1, c2].filter(r => r.duplicate).length, 1);

  const wallet = freshDb.records.get('players/captain');
  assert.equal(wallet.dawnNavigatorClaimed, true);
  for (const id of DAWN_NAVIGATOR_PIECES) {
    assert.ok(wallet.cosmetics.includes(`premium:${id}`));
  }
  const savedState = JSON.parse(freshDb.records.get('captainSaves/captain').snapshot);
  assert.equal(savedState.dawnNavigatorClaimed, true);
  assert.equal(new Set(savedState.ownedPremiumCosmetics).size, DAWN_NAVIGATOR_PIECES.length);

  const replay = await claimDawnNavigatorCollection(freshDb, uid, { requestId: 'dawn_claim_01', revision: 2 }, fields);
  assert.equal(replay.granted, false);
  assert.equal(replay.duplicate, true);
  assert.equal((await readShop(freshDb, uid, { catalogVersion: 6 }, now)).dawnNavigatorOwned, true);

  const legacyDb = database();
  legacyDb.records.get('players/captain').cosmetics = DAWN_NAVIGATOR_PIECES.map(id => `premium:${id}`);
  legacyDb.records.get('players/captain').firstPurchaseBonused = true;
  assert.equal((await readShop(legacyDb, uid, { catalogVersion: 6 }, now)).dawnNavigatorOwned, true);
  const dupAttempt = await claimDawnNavigatorCollection(legacyDb, uid, { requestId: 'dawn_legacy_dup', revision: 1 }, fields);
  assert.equal(dupAttempt.granted, false);
  assert.equal(dupAttempt.duplicate, true);
  assert.equal(hasDawnNavigatorOwned({ ownedPremiumCosmetics: DAWN_NAVIGATOR_PIECES }), true);
});
