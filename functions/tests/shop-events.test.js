import test from 'node:test';import assert from 'node:assert/strict';import {activeShopEvent} from '../shared/ShopEvents.js';import {COLLECTION_BY_ID} from '../shared/CelestialCollections.js';import {shopOffers,publicPremiumAppearance,COSMETICS} from '../shared/GemShopCatalog.js';
test('seasonal sales use genuine fixed prices, real end times and meaningful advertised savings',()=>{
 const now=Date.UTC(2026,11,10,12),event=activeShopEvent(now);assert.equal(event.theme,'winter');assert.equal(event.endsAt,Date.UTC(2027,0,7));assert.deepEqual(event,activeShopEvent(now+1000));
 const offers=shopOffers({level:100,unlockedSeas:[1,2,3,4,5,6,7]},now),pack=offers.find(o=>o.productId==='vault');assert.equal(pack.amount,799);assert.equal(pack.regularAmount,999);assert.equal(pack.endsAt,event.endsAt);
 const sig=offers.find(o=>o.signature&&o.available&&!o.pieceSlot);assert.equal(sig.discount,40);assert.equal(sig.amount,1800);assert.equal(sig.pricing.listSubtotal,3000);assert.ok(offers.some(o=>o.discount===60&&o.amount===400));
 for(const o of offers.filter(o=>o.discount)){assert.ok(o.amount<o.regularAmount);if(!COLLECTION_BY_ID[o.collectionId]?.companionCollection){assert.ok(o.endsAt>now);assert.ok(o.endsAt<=event.endsAt);}}
 assert.equal(activeShopEvent(Date.UTC(2027,6,3)).theme,'summer');assert.equal(activeShopEvent(Date.UTC(2027,2,10)).theme,'spring');
});
test('public profile borders are whitelisted while paid backgrounds still require server ownership',()=>{
 const id=Object.values(COSMETICS).find(c=>c.slot==='profile').id;
 const state={premiumLoadout:{profile:id},profileCustomization:{border:'aurora'}};
 assert.deepEqual(publicPremiumAppearance(state,[]),{borderStyle:'aurora'});
 assert.deepEqual(publicPremiumAppearance(state,[`premium:${id}`]),{profile:id,borderStyle:'aurora'});
 state.profileCustomization.border='<script>';
 assert.deepEqual(publicPremiumAppearance(state,[]),{});
});
