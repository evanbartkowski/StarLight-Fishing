import test from 'node:test';
import assert from 'node:assert/strict';
import {UPGRADE_DEFINITIONS} from '../src/data/UpgradesData.js';
import {UPGRADE_DEFINITIONS as serverUpgrades} from '../functions/shared/UpgradesData.js';
import {renderProgressionShop} from '../src/ui/ShopProgression.js';
import {Hook} from '../src/entities/Hook.js';
import {Fish} from '../src/entities/Fish.js';
import {Treasure} from '../src/entities/Treasure.js';
import {FISH_SPECIES} from '../src/data/FishData.js';
import {TREASURE_ITEMS} from '../src/data/TreasureData.js';
import {soundManager} from '../src/audio/SoundManager.js';
import {endgameBonuses} from '../src/systems/EndgameUpgrades.js';
const storage=new Map();globalThis.localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)};
const {SaveSystem}=await import('../src/systems/SaveSystem.js');
soundManager.initialized=true;soundManager.muted=true;

const milestones=[['chronosFavor',50],['fortuneForgotten',55],['echoesAbyss',60],['heartOcean',75],['starlightAscension',100]];
test('five permanent milestones share their required levels and prices with the server',()=>{
 for(const[id,level]of milestones){
  const upgrade=UPGRADE_DEFINITIONS[id];assert.ok(upgrade,`${id} must exist`);
  assert.equal(upgrade.tiers.length,2);assert.equal(upgrade.tiers[1].reqLevel,level);
  assert.ok(upgrade.tiers[1].cost>0);assert.deepEqual(upgrade,serverUpgrades[id]);
 }
});
test('the chained endgame shelf conceals effects and prices until each required level',()=>{
 const save=new SaveSystem();save.data.level=49;let html=renderProgressionShop(save);
 for(const[id,level]of milestones){
  const upgrade=UPGRADE_DEFINITIONS[id];assert.ok(upgrade,`${id} must exist`);
  assert.ok(html.includes(upgrade.name));assert.ok(html.includes(`Level ${level}`));
  assert.ok(!html.includes(upgrade.description),'locked descriptions must not enter the DOM');
  assert.match(html,new RegExp(`data-upgrade-card="${id}"[^>]*endgame-locked`));
 }
 save.data.level=50;html=renderProgressionShop(save);assert.ok(html.includes(UPGRADE_DEFINITIONS.chronosFavor.description));
 assert.ok(!html.includes(UPGRADE_DEFINITIONS.fortuneForgotten.description));
});
test('Chronos reverses exactly one collision per voyage without losing fish, shields or combo',()=>{
 const save=new SaveSystem();save.data.upgrades.chronosFavor=1;
 const hook=new Hook();hook.applyUpgrades(save);hook.cast(100,200,0,0);hook.state='DESCENDING';hook.diveCombo=4;hook.shields=2;
 const hazard={shieldCost:1,knockback:120};hook.takeHazardHit(hazard);
 assert.equal(hook.tookDamage,false);assert.equal(hook.shields,2);assert.equal(hook.diveCombo,4);assert.equal(hook.state,'DESCENDING');
 hook.hazardCooldown=0;hook.takeHazardHit(hazard);assert.equal(hook.shields,1);assert.equal(hook.tookDamage,true);
 hook.cast(100,200,0,0);hook.takeHazardHit(hazard);assert.equal(hook.tookDamage,false);
});
test('Fortune transforms ordinary treasure once and never consumes bottles, crates, fossils or lore pages',t=>{
 const save=new SaveSystem();save.data.upgrades.fortuneForgotten=1;const hook=new Hook();hook.applyUpgrades(save);hook.capacity=20;
 const config=TREASURE_ITEMS.find(item=>item.id==='shell'),treasure=new Treasure(config,100,300),value=treasure.value;
 t.mock.method(Math,'random',()=>0);hook.addCatch(treasure);
 assert.equal(treasure.isAncient,true);assert.equal(treasure.value,value*3);assert.equal(config.name,'Iridescent Pearl Shell');
 hook.addCatch(treasure);assert.equal(treasure.value,value*3,'re-catching must not multiply the ancient value again');
 for(const special of [{isBottle:true},{isCrate:true},{category:'fossil'},{isSunkenPage:true},{isRelic:true},{isSunkenSafe:true}]){
  const item={isTreasure:true,category:'treasure',name:'Protected item',value:100,hookTo(){},...special};hook.addCatch(item);assert.equal(item.isAncient,undefined);
 }
});
test('Echoes duplicates safely landed fish once, preserves traits and value, and grants an independent inventory entry',t=>{
 const save=new SaveSystem();save.data.upgrades.echoesAbyss=1;const hook=new Hook();hook.applyUpgrades(save);
 const fish=new Fish(FISH_SPECIES.find(s=>s.zone===1&&!s.isThief),100,300);hook.addCatch(fish);hook.capacity=1;
 assert.equal(typeof hook.resolveEndgameHaul,'function');
 t.mock.method(Math,'random',()=>0);hook.resolveEndgameHaul();assert.equal(hook.caughtItems.length,2);
 const echo=hook.caughtItems[1];assert.notEqual(echo,fish);assert.equal(echo.isEcho,true);assert.equal(echo.value,fish.value);assert.equal(echo.weight,fish.weight);assert.equal(echo.mutation,fish.mutation);
 assert.equal(echo.speciesId,fish.speciesId);assert.notEqual(echo.hookOffset,fish.hookOffset);
 hook.resolveEndgameHaul();assert.equal(hook.caughtItems.length,2,'no repeated or recursive echoes');
 t.mock.restoreAll();const first=save.addItemToInventory(fish),second=save.addItemToInventory(echo);assert.notEqual(first.instanceId,second.instanceId);
});
test('Ascension applies a modest non-stacking bonus and Heart remains gated by ownership',()=>{
 const save=new SaveSystem();assert.deepEqual(endgameBonuses(save),{luck:1,treasure:1,fishValue:1,celestialChance:0});
 save.data.level=100;assert.equal(endgameBonuses(save).celestialChance,0,'level alone never grants a purchase');
 save.data.upgrades.starlightAscension=1;save.data.upgrades.heartOcean=1;
 for(let i=0;i<3;i++)assert.deepEqual(endgameBonuses(save),{luck:1.05,treasure:1.05,fishValue:1.05,celestialChance:.025});
});
test('legacy saves gain unowned milestones and purchases and celestial catches persist through reload',()=>{
 const save=new SaveSystem();save.data.level=100;
 save.data.upgrades.chronosFavor=1;save.data.upgrades.heartOcean=1;
 const fish=new Fish(FISH_SPECIES.find(s=>s.zone===2&&!s.isThief),100,300,{celestialChance:1});
 save.addItemToInventory(fish);save.save();const loaded=new SaveSystem();loaded.load();
 assert.equal(loaded.getUpgradeLevel('chronosFavor'),1);assert.equal(loaded.getUpgradeLevel('echoesAbyss'),0);assert.equal(loaded.getInventory()[0].isCelestial,true);
 storage.set(save.storageKey,JSON.stringify({upgrades:{lineLength:3}}));loaded.load();
 for(const[id]of milestones)assert.equal(loaded.getUpgradeLevel(id),0);assert.equal(loaded.getUpgradeLevel('lineLength'),3);
});
test('celestial variants can appear in all seven realms, stay exclusive and survive specimen restoration',async()=>{
 const {specimen}=await import('../src/ui/CatchCard.js');const save=new SaveSystem();
 for(let realm=1;realm<=7;realm++){
  const species=FISH_SPECIES.find(s=>s.zone===realm&&!s.isThief&&!s.isLeviathan&&!s.isGodTier&&!s.isMythic&&!s.isSpecialDeep);
  assert.ok(species,`realm ${realm} needs a specimen`);
  const ordinary=new Fish(species,100,300,{celestialChance:0}),fish=new Fish(species,100,300,{celestialChance:1});
  assert.ok(!ordinary.isCelestial);assert.equal(fish.isCelestial,true);assert.match(fish.name,/^Celestial /);
  const item=save.createInventoryItem(fish),restored=specimen(item,0,0);assert.equal(item.isCelestial,true);assert.equal(restored.isCelestial,true);assert.equal(restored.name,fish.name);
  save.recordCatchItem(fish);assert.equal(save.data.journal[fish.speciesId].celestialCount,1);
 }
});
test('real realm populations honor Heart ownership and Ascension improves ordinary fish value',async t=>{
 const {OceanWorld}=await import('../src/world/OceanWorld.js');const save=new SaveSystem();save.data.level=100;save.data.unlockedSeas=[1,2,3,4,5,6,7];save.data.upgrades.lineLength=11;
 t.mock.method(Math,'random',()=>.01);
 for(let realm=1;realm<=7;realm++){
  save.data.currentSea=realm;const world=new OceanWorld({width:800,height:900});world.maxDepthMeters=3000;
  save.data.upgrades.heartOcean=0;world.populateWorld(save);assert.ok(world.entities.fish.every(f=>!f.isCelestial));
  save.data.upgrades.heartOcean=1;world.populateWorld(save);assert.ok(world.entities.fish.some(f=>f.isCelestial),`Heart must awaken realm ${realm}`);
 }
 save.data.currentSea=1;save.data.upgrades.heartOcean=0;const world=new OceanWorld({width:800,height:900});world.maxDepthMeters=3000;
 t.mock.restoreAll();t.mock.method(Math,'random',()=>.5);world.populateWorld(save);const before=world.entities.fish.map(f=>({id:f.speciesId,value:f.value}));
 save.data.upgrades.starlightAscension=1;world.populateWorld(save);const after=world.entities.fish;
 assert.equal(after.length,before.length);
 const matched=after.map((f,i)=>({fish:f,previous:before[i]})).filter(pair=>pair.fish.speciesId===pair.previous.id);assert.ok(matched.length>before.length*.8);
 const ratio=matched.reduce((n,pair)=>n+pair.fish.value,0)/matched.reduce((n,pair)=>n+pair.previous.value,0);assert.ok(ratio>1.03&&ratio<1.07,`fish value bonus ${ratio}`);
});
test('celestial identity cannot be confused with an ordinary celestial-named species in a public exhibit',async()=>{
 const {hasCelestialAppearance}=await import('../src/systems/CelestialFish.js');
 assert.equal(hasCelestialAppearance({name:'Celestial Oarfish'}),false);
 assert.equal(hasCelestialAppearance({name:'Celestial · Silver Minnow'}),true);
});
