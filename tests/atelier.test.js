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
 for(const [conditions,target] of [[{level:25},.025],[{level:25,weather:true},.11],[{level:25,horizon:true},.065],[{level:25,event:true},.18],[{level:1,event:true},.027]]){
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
  save.data.level=30;
  const totals={};
  let populated=0;
  for(let i=0;i<400;i++){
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

test('first dives have rare rifts and plants are spaced by their actual size',()=>{
 const rng=random(206);
 let visits=0;
 for(let i=0;i<100000;i++)if(riftVisitors({level:0},rng).length)visits++;
 assert.ok(visits>300&&visits<450,visits+' per 100k starter dives');
 const save=new SaveSystem();
 save.data.upgrades.lineLength=UPGRADE_DEFINITIONS.lineLength.tiers.at(-1).level;
 const original=Math.random;
 try{
  Math.random=rng;
  for(const width of [320,1366])for(let sea=1;sea<=7;sea++){
   save.data.currentSea=sea;
   const w=new OceanWorld({width,height:800});w.populateWorld(save);
   const bed=w.entities.flora.filter(f=>!f.isCavern);
   assert.ok(bed.length>1);
   assert.ok(new Set(bed.map(v=>v.floraVariant)).size>1);
   for(const [i,a] of bed.entries()){
    assert.ok(a.x>=a.radius&&a.x<=w.worldWidth-a.radius);
    for(const b of bed.slice(i+1))assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=a.radius+b.radius+9.99);
   }
  }
 }finally{Math.random=original;}
});

test('epic prices respect the economy of their own sea including event species',async()=>{
 const {FISH_SPECIES,TIME_EVENT_SPECIES}=await import('../src/data/FishData.js');
 for(let sea=1;sea<=7;sea++){
  const values=k=>[...FISH_SPECIES,...TIME_EVENT_SPECIES].filter(f=>f.zone===sea&&f.rarity===k).map(f=>f.baseValue);
  const common=values('common'),epic=values('epic');
  assert.ok(epic.length&&common.length);
  assert.ok(Math.min(...epic)>Math.max(...common)*3);
  assert.ok(Math.max(...epic)<Math.min(...common)*30);
 }
});

test('masterwork merchant stock respects level, exact prices and durable ownership',async()=>{
 const {generateMerchantStock,purchaseMerchantOffer}=await import('../src/systems/TravelingMerchant.js');
 const save=new SaveSystem();
 save.data.coins=20000000;
 const offer=()=>generateMerchantStock(7,save,()=>0).find(o=>o.type==='trinket'&&o.price>=1000000);
 save.data.level=24;assert.equal(offer(),undefined);
 save.data.level=25;
 const ids=[];
 for(const price of [2400000,4000000,8000000]){
  const entry=offer(),before=save.data.coins;
  assert.equal(entry.price,price);assert.equal(entry.currency,'coins');
  assert.equal(purchaseMerchantOffer(entry,save).success,true);
  assert.equal(save.data.coins,before-price);
  ids.push(entry.itemId);
 }
 assert.equal(offer(),undefined);
 const restored=new SaveSystem();restored.load();
 for(const id of ids)assert.ok(restored.hasBoatTrinket(id));
});

test('weather selections preserve relative eligibility with 12 percent fewer specials',async()=>{
 const {WorldCycle,WEATHER_EVENTS,isWeatherEventEligible}=await import('../src/systems/WorldCycle.js');
 const cycle=new WorldCycle();
 cycle.getGlobalEvent=()=>({active:false});
 for(const timeOfDay of ['DAY','NIGHT']){
  cycle.getTimeOfDay=()=>timeOfDay;
  const counts={};
  for(let i=0;i<10000;i++){
   const event=cycle.rollWeather({seaId:2,random:()=>(i+.5)/10000});
   if(event.type==='event')counts[event.id]=(counts[event.id]||0)+1;
  }
  for(const def of Object.values(WEATHER_EVENTS)){
   const expected=isWeatherEventEligible(def.id,{seaId:2,timeOfDay})?def.weight*.88:0;
   assert.ok(Math.abs((counts[def.id]||0)/10000-expected)<.00015,def.id);
  }
 }
});

test('a storm pulse lights only its source and water reflection, with reduced motion respected',async()=>{
 const {drawEventAtmosphere}=await import('../src/rendering/EventAtmosphere.js');
 const capture=(phase)=>{
  const lights=[];
  const ctx=new Proxy({globalAlpha:1,createLinearGradient:()=>({addColorStop(){}}),
   createRadialGradient:(x,y)=>{lights.push([x,y]);return{addColorStop(){}};}
  },{get:(obj,key)=>obj[key]??(()=>{})});
  drawEventAtmosphere(ctx,{id:'abyssal_storm',active:true},phase/.34,1200,800,220,0);
  return lights;
 };
 for(const peak of [.22,.68]){
  const lights=capture(peak);
  assert.equal(lights.length,2);
  assert.ok(lights[0][1]<120&&lights[1][1]===220);
  assert.ok(Math.abs(lights[0][0]-lights[1][0])<=20);
 }
 assert.deepEqual(capture(0),[]);
 const old=globalThis.__starlightSettings;
 try{globalThis.__starlightSettings={reducedMotion:true};assert.deepEqual(capture(.22),[]);}
 finally{globalThis.__starlightSettings=old;}
});
