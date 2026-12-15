import test from 'node:test';
import assert from 'node:assert/strict';
import { AquariumMigration } from '../src/rendering/AquariumMigration.js';
import { OceanWorld } from '../src/world/OceanWorld.js';
import { collectionIllustration } from '../src/rendering/CollectionArtwork.js';
import { livingProfileScene } from '../src/ui/LivingProfileScenes.js';

test('migrations leave the tank, wait between groups and respect reduced motion',()=>{
  for (const [seed,kind] of [[.1,'manta'],[.5,'silver'],[.9,'jelly']]){
    const visitor=new AquariumMigration(()=>seed);
    visitor.update(149,false);
    assert.equal(visitor.group,null);
    visitor.update(340,false);
    assert.equal(visitor.kind,kind);
    assert.ok(visitor.group.length<=19);
    visitor.update(28,false);
    assert.equal(visitor.group,null);
    visitor.update(239,false);
    assert.equal(visitor.group,null);
    visitor.update(510,false);
    visitor.update(.016,true);
    assert.equal(visitor.group,null);
  }
});
test('calm removes ordinary swimmers from play once and returns them without duplicating catches',()=>{
  const fish=Array.from({length:200},(_,i)=>({state:'SWIMMING',rarity:i<130?'common':i<180?'uncommon':'rare'}));
  const caught={state:'HOOKED',rarity:'common'},trophy={state:'SWIMMING',isLegendary:true};
  const world={entities:{fish:[...fish,caught,trophy]},set:OceanWorld.prototype.setCalmRefuge};
  const original=Math.random;
  try{
    let roll=0;
    Math.random=()=>++roll%100/100;
    world.set(true);
    assert.ok(world.entities.fish.length<40);
    assert.ok(world.entities.fish.includes(caught)&&world.entities.fish.includes(trophy));
    const active=world.entities.fish;
    world.set(true);
    assert.equal(world.entities.fish,active);
    active.splice(active.indexOf(caught),1);
    world.set(false);
    assert.deepEqual(new Set(world.entities.fish),new Set([...fish,trophy]));
    assert.equal(world.entities.fish.length,201);
  }finally{Math.random=original;}
});
test('shop and living profile vectors have unique local references and finite geometry',()=>{
  for(const id of ['luminous-nocturne','unwritten-hour','emberglass-covenant','ember-overture','eternal-sakura']){
    const ids=new Set();
    for(const svg of [collectionIllustration(id),collectionIllustration(id),livingProfileScene({id})]){
      assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
      const own=new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(match=>match[1]));
      for(const name of own){assert.ok(!ids.has(name));ids.add(name);}
      for(const [,name] of svg.matchAll(/(?:url\(#|href="#)([\w-]+)/g)) assert.ok(own.has(name),name);
    }
  }
});
