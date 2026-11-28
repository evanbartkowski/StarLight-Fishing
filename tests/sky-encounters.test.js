import test from 'node:test';
import assert from 'node:assert/strict';
import { SkyEncounters } from '../src/systems/SkyEncounters.js';
import { purchaseMerchantOffer } from '../src/systems/TravelingMerchant.js';

globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
test('sky encounters respect habitats, surface visibility, bounded counts and lifetimes',()=>{
  const sky=new SkyEncounters(()=>.4);
  assert.equal(sky.spawn('ufo',1),null);assert.equal(sky.spawn('dragon',6),null);
  sky.cooldowns[6]=0;sky.update(1000,6,false);assert.equal(sky.flyer,null);
  sky.update(1000,6,true);assert.equal(sky.flyer.kind,'meteor');assert.equal(sky.spawn('comet',6),null);
  for(let i=0;i<3;i++)sky.update(1000,6,true);assert.equal(sky.flyer,null);
  for(const kind of ['pegasus','phoenix','dragon']){assert.ok(sky.spawn(kind,5));sky.update(1000,1,true);assert.equal(sky.flyer,null);}
  sky.update(1,3,true);const trader=sky.spawn('ufo',3);const p=sky.traderPosition(390,220);
  assert.equal(sky.hitTestUfo(p.x,p.y,390,220),trader);assert.equal(sky.spawn('ufo',3),null);
  assert.equal(sky.hitTestUfo(p.x,p.y+33,390,220),trader,'the Trade label is part of the clickable target');
  for(let i=0;i<179;i++)sky.update(1000,3,true);assert.equal(trader.active,true);
  sky.update(1000,3,true);assert.equal(trader.active,false);assert.equal(sky.hitTestUfo(p.x,p.y,390,220),null);
});
test('UFO offers use working inventory, journal and one-purchase contracts',()=>{
  const save=new SaveSystem();save.checkAchievements=()=>{};save.data.level=50;save.data.coins=1e8;const sky=new SkyEncounters(()=>.5),trader=sky.spawn('ufo',3,save);
  const offer=trader.stock.find(o=>o.type==='fish');const before=save.data.coins;
  assert.equal(purchaseMerchantOffer(offer,save,'NIGHT').success,true);
  assert.ok(save.data.journal[offer.itemId]);assert.equal(save.data.inventory.length,1);assert.equal(save.data.coins,before-offer.price);
  assert.equal(purchaseMerchantOffer(offer,save,'NIGHT').success,false);assert.equal(save.data.inventory.length,1);
  sky.update(1000,1,true);assert.equal(trader.active,false);
});
