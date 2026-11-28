import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const [{FISH_SPECIES},{Fish},{SaveSystem},{MYTHICAL_RARE_CREATURES},{OceanWorld},{UPGRADE_DEFINITIONS}]=await Promise.all([
 import('../src/data/FishData.js'),import('../src/entities/Fish.js'),import('../src/systems/SaveSystem.js'),import('../src/data/RareCreaturesData.js'),import('../src/world/OceanWorld.js'),import('../src/data/UpgradesData.js')]);

test('eldritch mutations are actual catches with durable artwork and journal flags',()=>{
 const species=FISH_SPECIES.find(f=>f.id==='realm_7_wormhole_sturgeon');
 const fish=new Fish(species,200,9000,{aberrationChance:1,shinyChance:0});
 assert.equal(fish.isAberration,true);
 const save=new SaveSystem();save.recordCatchItem(fish);const item=save.createInventoryItem(fish);
 assert.equal(item.isAberration,true);assert.equal(item.aberrationId,fish.aberrationId);
 assert.ok(item.aberrationMult>=3.5);assert.equal(save.data.aberrations[species.id],1);
 assert.equal(item.speciesId,species.id);assert.equal(item.name,fish.name);
});

test('the fox moves to deep habitats in several realms and stays out of shallow voyages',()=>{
 const fox=MYTHICAL_RARE_CREATURES.find(f=>f.id==='arctic_bluetide_fox');
 assert.ok(fox.minDepth>=180);assert.ok(fox.spawnChance<.01);
 const random=Math.random;Math.random=()=>.001;
 try{
  for(const sea of [1,2,3,5,7]){
   const save=new SaveSystem();save.data.currentSea=sea;
   save.data.upgrades.lineLength=UPGRADE_DEFINITIONS.lineLength.tiers.length-1;
   const world=new OceanWorld({width:1000,height:800});world.populateWorld(save);
   const resident=world.entities.fish.find(f=>f.speciesId===fox.id);
   assert.ok(resident,`fox should be reachable in sea ${sea}`);assert.equal(resident.zone,sea);
   assert.ok(resident.depthMeters>=fox.minDepth);
  }
  const shallow=new SaveSystem(),world=new OceanWorld({width:1000,height:800});world.populateWorld(shallow);
  assert.ok(!world.entities.fish.some(f=>f.speciesId===fox.id));
 }finally{Math.random=random;}
});
