import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import {claimDailyShopGift,createShopCheckout,fulfillShopCheckout,readShop,claimShopRewards} from '../gemShop.js';
import {COLLECTIONS} from '../shared/CelestialCollections.js';
import Stripe from 'stripe';
if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Use the isolated demo Firestore emulator.');
const now=Date.UTC(2026,11,10,12),uid='showcase-sdk-captain';let app,db;
before(async()=>{app=initializeApp({projectId:'demo-starlight-fishing'},'showcase-commerce-sdk');db=getFirestore(app);await db.doc(`captainSaves/${uid}`).set({revision:1,snapshot:JSON.stringify({level:100,unlockedSeas:[1,2,3,4,5,6,7],gems:0,coins:100})});});
after(async()=>{await db?.recursiveDelete(db.collection('players'));await db?.recursiveDelete(db.collection('gemShopDaily'));await db?.recursiveDelete(db.collection('gemShopGiftReceipts'));await deleteApp(app);});
test('real Firestore transactions serialize competing free claims and preserve midnight receipt replay',async()=>{
 const responses=await Promise.all(Array.from({length:6},(_,i)=>claimDailyShopGift(db,uid,{requestId:`sdk_gift_${i}`},FieldValue,now)));
 assert.equal(responses.filter(r=>r.granted).length,1);const winner=responses.findIndex(r=>r.granted),wallet=(await db.doc(`players/${uid}`).get()).data();assert.equal(wallet.gems,1);assert.ok(wallet.cosmetics.includes('premium:tideglass-title'));
 const replay=await claimDailyShopGift(db,uid,{requestId:`sdk_gift_${winner}`},FieldValue,now+86400000);assert.equal(replay.granted,false);assert.equal(replay.dailyGift.available,true);assert.equal((await db.doc(`players/${uid}`).get()).data().gems,1);
});
test('real versioned orders credit authoritative prices and fulfill a signed-session fixture exactly once',async()=>{
 const calls=[],stripe={checkout:{sessions:{create:async(input)=>{calls.push(input);return{id:'cs_sdk_collection',url:'https://checkout.stripe.com/c/pay/cs_sdk_collection'};}}}};
 const collection=COLLECTIONS.find(c=>c.realm===1),catalog=await readShop(db,uid,{catalogVersion:2},now),offer=catalog.offers.find(o=>o.productId===collection.id);
 await createShopCheckout(db,stripe,uid,{offerId:offer.offerId,quoteId:offer.quoteId,requestId:'sdk_order_0001'},{APP_URL:'https://starlightfishing.com'},FieldValue,now);
 assert.equal(calls[0].line_items[0].price_data.unit_amount,offer.amount);
 const session={...calls[0],id:'cs_sdk_collection',payment_status:'paid',currency:'usd',amount_total:offer.amount,payment_intent:'pi_sdk_fixture'};
 const sdk=new Stripe('sk_test_local_fixture'),secret='whsec_local_fixture',payload=JSON.stringify({id:'evt_sdk_fixture',type:'checkout.session.completed',data:{object:session}});
 const signature=sdk.webhooks.generateTestHeaderString({payload,secret}),event=sdk.webhooks.constructEvent(Buffer.from(payload),signature,secret);
 const results=await Promise.all(Array.from({length:5},()=>fulfillShopCheckout(db,stripe,event.data.object,event.id,FieldValue)));
 assert.equal(results.filter(r=>r==='credited').length,1);const wallet=(await db.doc(`players/${uid}`).get()).data();assert.equal(wallet.gems,1);assert.equal(wallet.firstPurchaseBonused,true);assert.deepEqual(wallet.pendingBundles,['cs_sdk_collection']);
 assert.equal(wallet.cosmetics.filter(id=>id.startsWith('premium:dawn-navigator-')).length,8);
});
test('real signature receipts and concurrent save claims award the quoted currency and permanent cosmetics once',async()=>{
 const calls=[],stripe={checkout:{sessions:{create:async input=>{calls.push(input);return{id:'cs_sdk_signature',url:'https://checkout.stripe.com/c/pay/cs_sdk_signature'};}}}},catalog=await readShop(db,uid,{catalogVersion:4},now),offer=catalog.offers.find(o=>o.signature&&o.available&&!o.pieceSlot);
 await createShopCheckout(db,stripe,uid,{offerId:offer.offerId,quoteId:offer.quoteId,requestId:'sdk_signature_01',amount:1,gold:999999},{APP_URL:'https://starlightfishing.com'},FieldValue,now);assert.equal(calls[0].line_items[0].price_data.unit_amount,2400);
 const session={...calls[0],id:'cs_sdk_signature',payment_status:'paid',currency:'usd',amount_total:2400,payment_intent:'pi_signature_fixture'},sdk=new Stripe('sk_test_local_fixture'),secret='whsec_local_fixture',payload=JSON.stringify({id:'evt_sdk_signature',type:'checkout.session.completed',data:{object:session}}),signature=sdk.webhooks.generateTestHeaderString({payload,secret}),event=sdk.webhooks.constructEvent(Buffer.from(payload),signature,secret);
 const paid=await Promise.all(Array.from({length:4},()=>fulfillShopCheckout(db,stripe,event.data.object,event.id,FieldValue)));assert.equal(paid.filter(x=>x==='credited').length,1);assert.equal((await db.doc(`players/${uid}`).get()).data().gems,26);
 const claims=await Promise.all(Array.from({length:4},()=>claimShopRewards(db,uid,{sessionId:'cs_sdk_signature',revision:1},FieldValue)));for(const claim of claims){const state=JSON.parse(claim.snapshot);assert.equal(state.coins,20100);assert.equal(claim.revision,2);for(const id of offer.rewards.cosmetics)assert.ok(state.ownedPremiumCosmetics.includes(id));}
});
