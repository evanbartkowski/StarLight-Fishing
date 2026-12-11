import test from 'node:test';
import assert from 'node:assert/strict';
import {COLLECTION_BY_ID,collectionPrice} from '../shared/CelestialCollections.js';
import {COSMETICS,normalizePremium,shopOffers} from '../shared/GemShopCatalog.js';
import {readShop} from '../gemShop.js';
const now=Date.UTC(2026,11,10,12);
test('moment sets deliver five equipable visual effects without changing existing collection contents or prices',()=>{
 for(const id of ['moonlit-reverie','ember-overture','aurora-depths']){
  const c=COLLECTION_BY_ID[id];assert.ok(c,'new effects collection is available');
  assert.deepEqual(Object.keys(c.pieces),['catch','line','transition','treasure','sky']);
  const o=shopOffers({},now).find(o=>o.productId===id);assert.equal(o.amount,850);assert.equal(o.pricing.listSubtotal,1000);assert.equal(o.rewards.gems,0);assert.equal(o.rewards.gold,0);
  const d=normalizePremium({ownedPremiumCosmetics:o.rewards.cosmetics,premiumLoadout:c.pieces});for(const[slot,piece]of Object.entries(c.pieces))assert.equal(d.premiumLoadout[slot],piece);
  const partial=shopOffers({},now,{cosmetics:[`premium:${c.pieces.sky}`]}).find(o=>o.productId===id);assert.equal(partial.pricing.ownedCredit,250);assert.equal(partial.amount,637);assert.ok(!partial.rewards.cosmetics.includes(c.pieces.sky));
 }
 assert.equal(Object.keys(COLLECTION_BY_ID.tideglass.pieces).length,8);assert.equal(collectionPrice(COLLECTION_BY_ID['sunlit-court']).total,1700);
});
test('wrong-slot and unowned moment effects cannot survive normalization',()=>{
 const d=normalizePremium({ownedPremiumCosmetics:['moonlit-reverie-line'],premiumLoadout:{line:'moonlit-reverie-line',catch:'moonlit-reverie-line',sky:'moonlit-reverie-sky'}});
 assert.equal(d.premiumLoadout.line,'moonlit-reverie-line');assert.equal(d.premiumLoadout.catch,null);assert.equal(d.premiumLoadout.sky,null);assert.equal(COSMETICS[d.premiumLoadout.line].slot,'line');
});
test('version two clients keep their eight-category catalog while version three can browse new moments',async()=>{
 const modern=await readShop({},null,{catalogVersion:3},now),older=await readShop({},null,{catalogVersion:2},now);
 assert.ok(modern.offers.some(o=>o.productId==='moonlit-reverie'));assert.ok(!older.offers.some(o=>o.productId==='moonlit-reverie'));assert.ok(older.offers.some(o=>o.productId==='keepers-lantern'));
});
