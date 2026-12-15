import test from 'node:test';
import assert from 'node:assert/strict';
const data=new Map();
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
const {SaveSystem}=await import('../src/systems/SaveSystem.js');
const {OceanWorld}=await import('../src/world/OceanWorld.js');
const {soundManager}=await import('../src/audio/SoundManager.js');
soundManager.playCatch=soundManager.playRareChime=()=>{};
const {Hook}=await import('../src/entities/Hook.js');
const {riftVisitors}=await import('../src/systems/Aberrations.js');
const {UPGRADE_DEFINITIONS}=await import('../src/data/UpgradesData.js');
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);}

test('rift rates and rarity across 10000 rolls per condition',()=>{
 for(const [conditions,target] of [[{},.14],[{weather:true},.56],[{horizon:true},.28],[{event:true},1]]){
  const counts={},rng=random(13);
  let seen=0;
  for(let i=0;i<10000;i++){
   const visitors=riftVisitors(conditions,rng);
   if(visitors.length)seen++;
   for(const v of visitors)counts[v.style]=(counts[v.style]||0)+1;
  }
  console.log(conditions,seen,counts);
  assert.ok(Math.abs(seen/10000-target)<.02);
  assert.equal(Object.keys(counts).length,8);
  assert.ok(counts.veil>counts.clock*4);
 }
});

test('visitors remain reachable after movement and register through the hook and saved journal',()=>{
 const original=Math.random;
 Math.random=random(43);
 try{
  const save=new SaveSystem(),depth=UPGRADE_DEFINITIONS.lineLength.tiers[0].depth;
  const totals={};
  let populated=0;
  for(let i=0;i<140;i++){
   save.data.currentSea=i%7+1;
   const w=new OceanWorld({width:1000,height:800});
   w.populateWorld(save);
   const visitors=w.entities.fish.filter(f=>f.isAberration&&f.isSpecialEventSpawn);
   if(visitors.length)populated++;
   for(const f of visitors){
    const hook=new Hook();hook.saveSystem=save;hook.capacity=4;
    for(let n=0;n<60;n++)f.update(16,1000,hook);
    assert.ok(f.y>w.surfaceY&&f.y<=w.surfaceY+w.pixelsPerMeter*depth);
    hook.addCatch(f);
    assert.equal(hook.caughtItems[0],f);
    save.recordCatchItem(f);
    totals[f.speciesId]=(totals[f.speciesId]||0)+1;
   }
  }
  console.log('populations with reachable visitors',populated,totals);
  assert.ok(populated>5);
  save.save();
  const restored=new SaveSystem();restored.load();
  assert.deepEqual(restored.data.aberrations,totals);
  for(const [id,n] of Object.entries(totals))assert.equal(restored.data.journal[id].aberrationCount,n);
 }finally{Math.random=original;}
});
