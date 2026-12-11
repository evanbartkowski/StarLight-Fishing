import test from 'node:test';
import assert from 'node:assert/strict';
import {COLLECTION_BY_ID,showcaseWindow} from '../shared/CelestialCollections.js';
import {COSMETICS,shopOffers,normalizePremium} from '../shared/GemShopCatalog.js';
import {readShop} from '../gemShop.js';
const ids=['celestial-voyager','eternal-sakura','abyssal-sovereign','heavens-embrace','dreams-of-atlantis'],now=Date.UTC(2026,11,10,12);
test('five signature collections unlock complete matching loadouts and the requested exclusive titles',()=>{
 const titles=['Starbound Voyager','Keeper of Eternal Spring','Sovereign of the Abyss','Blessed by the Heavens','Heir of the Lost Kingdom'];
 ids.forEach((id,i)=>{const c=COLLECTION_BY_ID[id];assert.ok(c,'signature collection exists');assert.equal(Object.keys(c.pieces).length,8);assert.equal(COSMETICS[c.pieces.title].name,titles[i]);const d=normalizePremium({ownedPremiumCosmetics:Object.values(c.pieces),premiumLoadout:c.pieces});for(const[slot,piece]of Object.entries(c.pieces))assert.equal(d.premiumLoadout[slot],piece);});
 assert.equal(new Set(ids.map(id=>COLLECTION_BY_ID[id].motif)).size,5);
});
test('signature rotation returns all five sets with genuine individual-piece discounts and capped progression rewards',()=>{
 const seen=new Set();for(let i=0;i<5;i++){const t=now+i*2*86400000,offers=shopOffers({level:20,unlockedSeas:[1]},t),active=offers.filter(o=>ids.includes(o.productId)&&o.available);assert.equal(active.length,1);const o=active[0];seen.add(o.productId);assert.equal(o.amount,2400);assert.equal(o.pricing.listSubtotal,3000);assert.equal(o.rewards.gems,25);assert.equal(o.rewards.gold,1350);assert.equal(o.endsAt,showcaseWindow(t).endsAt);assert.equal(o.rewards.cosmetics.length,8);
  const c=COLLECTION_BY_ID[o.productId],partial=shopOffers({level:100,unlockedSeas:[1,2,3,4,5,6,7]},t,{cosmetics:[`premium:${c.pieces.vessel}`]}).find(x=>x.productId===o.productId);assert.equal(partial.pricing.ownedCredit,800);assert.equal(partial.amount,1760);assert.equal(partial.rewards.gold,20000);assert.ok(!partial.rewards.cosmetics.includes(c.pieces.vessel));
  for(const other of offers.filter(x=>ids.includes(x.productId)&&!x.available)){assert.ok(other.returnsAt>t);assert.ok(other.returnsAt<=t+10*86400000);}
  for(const piece of offers.filter(x=>ids.includes(x.collectionId)&&x.pieceSlot)){assert.equal(piece.rewards.gems,0);assert.equal(piece.rewards.gold,0);}
 }assert.equal(seen.size,5);
});
test('older storefronts never receive unknown signature collections or showcase IDs',async()=>{
 const modern=await readShop({},null,{catalogVersion:4},now);assert.ok(modern.offers.some(o=>ids.includes(o.productId)));assert.ok(modern.showcase.collections.some(id=>ids.includes(id)));
 for(const version of [2,3]){const older=await readShop({},null,{catalogVersion:version},now);assert.ok(!older.offers.some(o=>ids.includes(o.collectionId)));assert.ok(!older.showcase.collections.some(id=>ids.includes(id)));}
});
