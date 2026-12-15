import assert from 'node:assert/strict';
import test from 'node:test';
import { FISH_SPECIES, TIME_EVENT_SPECIES } from '../src/data/FishData.js';
import { LEGENDARY_SPECIES, checkMythicSpawn } from '../src/data/legendaries.js';
import { MYTHICAL_RARE_CREATURES } from '../src/data/RareCreaturesData.js';
import { CORAL_REEF_CREATURES } from '../functions/shared/CoralReefModel.js';
import { generateCavern } from '../functions/shared/CavernModel.js';
import { AQUARIUM_SPECIES } from '../functions/shared/AquariumSpecies.js';
import { EMPORIUM_COMPANIONS } from '../functions/shared/EmporiumCompanions.js';
import { Fish } from '../src/entities/Fish.js';
import { Hook } from '../src/entities/Hook.js';
import { soundManager } from '../src/audio/SoundManager.js';

test('each realm has one special ocean Mythical and fewer Mythicals than Legendaries',()=>{
  const roster=[...FISH_SPECIES,...LEGENDARY_SPECIES,...TIME_EVENT_SPECIES,...MYTHICAL_RARE_CREATURES,...CORAL_REEF_CREATURES];
  for(let zone=1;zone<=7;zone++){
    const local=roster.filter(s=>s.zone===zone);
    assert.equal(LEGENDARY_SPECIES.filter(s=>s.zone===zone&&s.isMythic).length,1);
    assert.ok(local.filter(s=>s.isMythic).length<local.filter(s=>s.rarity==='legendary'&&!s.isMythic&&!s.isGodTier).length);
  }
  const golden=LEGENDARY_SPECIES.find(s=>s.id==='golden_coelacanth');
  assert.equal(golden.isMythic,false);
  assert.equal(golden.rarity,'legendary');
  assert.equal(golden.baseValue,7400);
  for(const s of LEGENDARY_SPECIES){
    assert.equal(AQUARIUM_SPECIES[s.id].isMythic,s.isMythic);
    assert.equal(AQUARIUM_SPECIES[s.id].baseValue,s.baseValue);
  }
});

test('ten thousand evenly spaced encounter rolls per weather window, including lure',()=>{
  let roll=0;
  const rng=()=>roll;
  for(const s of LEGENDARY_SPECIES){
    const {timesOfDay,weathers,minDepth}=s.spawnConditions;
    const count=(lure,event=null)=>{
      let hits=0;
      for(let i=0;i<10000;i++){
        roll=(i+.5)/10000;
        if(checkMythicSpawn(s,timesOfDay[0],weathers[0],minDepth,null,event,lure,rng))hits++;
      }
      return hits;
    };
    const normal=count(false),boosted=count(true,'dead_calm');
    if(s.isMythic){
      assert.ok(normal>=50&&normal<=60);
      assert.ok(boosted<=150);
    }else assert.ok(normal>=300);
    if(s.id==='golden_coelacanth')assert.equal(normal,360);
    assert.ok(boosted>normal);
    roll=0;
    assert.equal(checkMythicSpawn(s,timesOfDay[0],weathers[0],minDepth-1,null,null,true,rng),false);
    assert.equal(checkMythicSpawn(s,'INVALID',weathers[0],3000,null,null,true,rng),false);
  }
});

test('deep grotto guardians remain much rarer than the Legendary cave residents',()=>{
  let legendary=0,mythical=0;
  for(let seed=1;seed<=2000;seed++){
    const cave=generateCavern(seed,{seaId:4,lineDepth:2000});
    for(const {speciesId} of cave.fish){
      if(speciesId==='grotto_mythic_sphinx')mythical++;
      if(speciesId==='cavern_mythic_4')legendary++;
    }
  }
  assert.ok(mythical>0&&mythical<legendary/5);
});

test('every mermaid is accepted by the hook with the correct species and palette',t=>{
  t.mock.method(soundManager,'playCatch',()=>{});
  t.mock.method(soundManager,'playRareChime',()=>{});
  for(const species of [...FISH_SPECIES,...LEGENDARY_SPECIES].filter(s=>s.shape==='mermaid')){
    const fish=new Fish(species,340,5000);
    const hook=new Hook();hook.capacity=1;
    hook.addCatch(fish);
    assert.equal(hook.caughtItems[0].speciesId,species.id);
    assert.ok(fish.hairColor&&fish.tailColor);
  }
});

test('companion bundle names keep purchased IDs',()=>{
  for(const [id,name] of [['goblin-arcanist','Evil Goblin'],['kerberos-guardian','Gatekeeper of Hell'],['nessus-leviathan','Whispers of a Forgotten Story']]){
    const pet=EMPORIUM_COMPANIONS.find(p=>p.collectionId===id);
    assert.equal(pet.id,id+'-familiar');
    assert.equal(pet.collectionName,name);
  }
});
