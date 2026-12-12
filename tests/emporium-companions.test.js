import test from 'node:test';
import assert from 'node:assert/strict';
import {COSMETICS,normalizePremium,shopOffers} from '../functions/shared/GemShopCatalog.js';
import {COLLECTION_BY_ID,collectionPrice} from '../functions/shared/CelestialCollections.js';
import * as pets from '../functions/shared/EmporiumCompanions.js';
import {emporiumCompanionPose,drawEmporiumCompanion} from '../src/rendering/EmporiumCompanionArt.js';
import {getVesselLayout} from '../src/rendering/VesselRenderer.js';
test('four original companion pets are bundle-exclusive with no standalone companion offers',()=>{
 assert.equal(typeof pets.equippedCompanion,'function');assert.equal(pets.EMPORIUM_COMPANIONS.length,4);
 const offers=shopOffers({level:1,unlockedSeas:[1]},Date.UTC(2026,11,11));
 assert.ok(!offers.some(o=>o.pieceSlot==='familiar'));
 assert.ok(!offers.some(o=>o.section==='companions'));
 for(const pet of pets.EMPORIUM_COMPANIONS){const c=COLLECTION_BY_ID[pet.collectionId];assert.equal(COSMETICS[pet.id]?.slot,'familiar');assert.ok(c.companionCollection);assert.ok(!offers.find(o=>o.collectionId===c.id&&o.pieceSlot==='familiar'));const bundle=offers.find(o=>o.productId===c.id);assert.equal(bundle.section,'voyages');assert.ok(bundle.eligible);assert.ok(bundle.rewards.cosmetics.includes(pet.id));assert.equal(bundle.rewards.gems,0);assert.equal(bundle.rewards.gold,0);}
});
test('owning several pets permits only one equipped companion and rejects forged ownership',()=>{
 assert.equal(typeof pets.equipCompanion,'function');const [a,b,c]=pets.EMPORIUM_COMPANIONS,state={ownedPremiumCosmetics:[a.id,b.id],premiumLoadout:{},companion:{variantId:'earned_friend'}};
 assert.equal(pets.equipCompanion(state,a.id),true);assert.equal(pets.equippedCompanion(state).id,a.id);
 assert.equal(pets.equipCompanion(state,b.id),true);assert.equal(pets.equippedCompanion(state).id,b.id);
 assert.equal(pets.equipCompanion(state,c.id),false);assert.equal(pets.equippedCompanion(state).id,b.id);
 assert.equal(pets.equipCompanion(state,null),true);assert.equal(pets.equippedCompanion(state),null);assert.equal(state.companion.variantId,'earned_friend');
 state.premiumLoadout.familiar=c.id;normalizePremium(state);assert.equal(state.premiumLoadout.familiar,null);assert.deepEqual(state.ownedPremiumCosmetics,[a.id,b.id]);
});
test('bundle ownership credit uses real individual prices and never re-awards an owned pet',()=>{
 assert.equal(typeof pets.equipCompanion,'function');const pet=pets.EMPORIUM_COMPANIONS[0],c=COLLECTION_BY_ID[pet.collectionId],price=collectionPrice(c,[`premium:${pet.id}`],15);
 assert.equal(price.ownedCredit,c.prices.familiar);assert.ok(!price.newItems.includes(pet.id));assert.equal(price.total,Math.round(price.subtotal*.85));assert.equal(collectionPrice(c,Object.values(c.pieces).map(id=>'premium:'+id),15).total,0);
});

test('companions stay on screen with bounded motion for every hull and vessel rank',()=>{
 for(const width of [320,390,844,1440])for(const hull of ['standard','pirate','submarine','chinese_junk','viking','ghost_ship','steampunk','cavern_geode'])for(let rank=0;rank<=8;rank++)for(const pet of pets.EMPORIUM_COMPANIONS){
  const boat={x:width/2,width:140,height:40},layout=getVesselLayout(rank,140,40,hull),rest=emporiumCompanionPose(pet,0,boat,layout,width,220,true);
  assert.deepEqual(rest,emporiumCompanionPose(pet,90,boat,layout,width,220,true));
  for(const t of [0,.5,2,9,90]){const p=emporiumCompanionPose(pet,t,boat,layout,width,220);assert.ok(p.x-p.size/2>=0&&p.x+p.size/2<=width);assert.ok(Math.abs(p.y-rest.y)<=5.1);assert.ok(Object.values(p).every(Number.isFinite));}
 }
});

test('every companion restores the canvas stack so it cannot distort the next world drawing',()=>{
 let depth=0;const gradient={addColorStop(){}};
 const ctx=new Proxy({save(){depth++;},restore(){depth--;assert.ok(depth>=0);},createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>k in o?o[k]:(...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n));}});
 for(const p of pets.EMPORIUM_COMPANIONS)for(const time of [0,1,9]){assert.equal(drawEmporiumCompanion(ctx,p.id,120,100,100,time),true);assert.equal(depth,0,p.id+' leaked a canvas save');}
});
