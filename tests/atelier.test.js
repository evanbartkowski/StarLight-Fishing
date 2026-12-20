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

test('realm events are gated during selection, a saved Dead Calm clears, Brass Hour keeps its remaining time',async()=>{
 const {WorldCycle}=await import('../src/systems/WorldCycle.js');
 const c=new WorldCycle();
 c.getGlobalEvent=()=>({active:false,timeRemainingMs:120000});
 c.deserialize({timer:123,weatherEvent:'dead_calm',weatherEventRemainingSec:42});
 assert.equal(c.weatherEvent,null);
 c.weatherTimer=c.weatherDuration;
 c.update(100,1024,220,1,false);
 assert.equal(c.weatherEvent,null);
 for(const timer of [60,135,380,545]){
  c.timer=timer;
  for(let seaId=1;seaId<=7;seaId++){
   const ids=new Set();
   for(let i=0;i<1000;i++)ids.add(c.rollWeather({seaId,random:()=>i/1000}).id);
   assert.equal(ids.has('starfall'),seaId===3);
   assert.equal(ids.has('biolume_bloom'),seaId===2&&timer===545);
   assert.equal(ids.has('ashfall'),seaId===6);
   assert.equal(ids.has('brass_hour'),seaId===4);
   assert.ok(ids.has('godless_water'));
  }
 }
 c.setWeatherEvent('brass_hour',{seaId:4,durationSec:72});
 assert.equal(c.weatherEventRemainingSec,60);
 c.update(12345,1150,220,4);
 const saved=c.serialize();
 c.clearWeatherEvent();c.deserialize(saved);
 assert.equal(c.weatherEventRemainingSec,47.655);
 c.update(47655,1150,220,4);
 assert.equal(c.weatherEvent,null);
 assert.equal(c.brassFade,1);
 c.setWeatherEvent('brass_hour',{seaId:4});c.setRealm(2);
 assert.equal(c.weatherEvent,null);
 c.setWeatherEvent('godless_water');
 c.update(2500,1150,220,2);
 assert.equal(c.godlessMix,.5);
 c.clearWeatherEvent();c.update(2500,1150,220,2);
 assert.equal(c.godlessMix,0);
});

test('weekly featured fish persists independently of the challenge score, ordered by rarity then sale price',async()=>{
 const {recordDerbyDive}=await import('../src/systems/WeeklyDerby.js');
 const save=new SaveSystem(), now=Date.UTC(2026,11,15);
 const submit=(items,n)=>recordDerbyDive(save,{items,maxDepth:n,haulGold:n},now);
 const haul=submit([{speciesId:'l',name:'Legend',value:9000,rarity:'legendary',weight:200,crown:'gold'}],900);
 const result=submit([{speciesId:'m',name:'Opal',isMythic:true,value:22,weight:1}],1);
 assert.equal(result.score,haul.score);
 assert.equal(result.bestCatchName,'Opal');
 save.load();
 assert.equal(save.data.weeklyDerby.bestCatchName,'Opal');
 assert.equal(submit([{name:'Legend',rarity:'legendary',value:55000}],990).bestCatchName,'Opal');
 assert.equal(submit([{name:'Pearl',rarity:'mythical',value:32},{name:'Moon',rarity:'mythical',value:21}],2).bestCatchName,'Pearl');
});

test('Gracie becomes eligible at 30 and a previously adopted dolphin remains aboard',async()=>{
 const {checkRandomPetEncounter}=await import('../src/data/PetsData.js');
 const save=new SaveSystem();
 Object.assign(save.data.pets,{pelican:true,cat:true,dolphin:false});
 const original=Math.random;
 try{
  Math.random=()=>0;
  save.data.level=29;
  assert.equal(checkRandomPetEncounter(save),null);
  save.data.level=30;
  assert.equal(checkRandomPetEncounter(save),'dolphin');
  save.data.level=22;
  save.save();save.load();assert.ok(save.isPetEquipped('dolphin'));
 }finally{Math.random=original;}
});

 test('a storm conceals an active Alden survey without clearing it or hiding Nell',async()=>{
 const {renderNarrativeSoundings}=await import('../src/world/NarrativeWaters.js');
 const world={currentSeaId:1,surfaceY:220,pixelsPerMeter:15,worldWidth:800};
 const mark={source:'alden-survey',issuedAt:Date.now(),expiresAt:Date.now()+60000,depth:8,realmId:1};
 const save={data:{npcMemories:{alden:{mark},nell:{tip:{depth:12,realmId:1}}}}};
 const labels=[];
 const ctx={fillText:name=>labels.push(name),save(){},restore(){},beginPath(){},setLineDash(){},moveTo(){},lineTo(){},stroke(){}};
 renderNarrativeSoundings(ctx,world,0,save,true);
 assert.equal(labels.length,1);assert.match(labels[0],/Nell/);
 renderNarrativeSoundings(ctx,world,0,save,false);
 assert.match(labels[1],/Alden/);
});

test('Treasure Chart removes numbered markers and map twinkle on Astral Shimmerfall, and OceanWorld enforces Biolume Bloom night gate in spawning',async()=>{
 const {readFile}=await import('node:fs/promises');
 const minimapSrc=await readFile(new URL('../src/ui/MinimapUI.js',import.meta.url),'utf8');
 const voyageCss=await readFile(new URL('../src/ui/Voyage.css',import.meta.url),'utf8');
 assert.ok(!minimapSrc.includes('${sea.id}</text>'),'Treasure Chart SVG map must not render number badges on markers');
 assert.ok(!minimapSrc.includes('class="chart-twinkle"'),'Astral Shimmerfall map star must not fade in and out');
 assert.ok(!minimapSrc.includes('class="chart-frame"'),'Treasure Chart map must use glow instead of selection box');
 assert.ok(!voyageCss.includes('.chart-frame') && voyageCss.includes('.chart-island:focus') && voyageCss.includes('aria-pressed="true"'),'Treasure Chart suppresses focus boxes and glows on selection');
 assert.ok(minimapSrc.includes('focusSeaId') && minimapSrc.includes('openChartNavigation({ focusSeaId: sea.id })'),'Purchasing a realm keeps it focused cleanly instead of snapping to Dawnkissed Shores');
 const {OceanWorld}=await import('../src/world/OceanWorld.js');
 const {worldCycle}=await import('../src/systems/WorldCycle.js');
 const origEvent=worldCycle.getWeatherEvent.bind(worldCycle);
 const origTod=worldCycle.getTimeOfDay.bind(worldCycle);
 try{
  worldCycle.getWeatherEvent=()=>({active:true,id:'biolume_bloom',legendaryMultiplier:1.25,crateMultiplier:1.15});
  worldCycle.getTimeOfDay=()=>'DAY';
  const save=new SaveSystem();save.data.currentSea=2;save.data.upgrades.lineLength=3;
  const world=new OceanWorld({width:900,height:700});
  world.populateWorld(save);
  const shallowLantern=world.entities.fish.filter(f=>f.isLanternFish&&(f.y-world.surfaceY)/world.pixelsPerMeter<20&&f.species.minDepth>=60);
  assert.equal(shallowLantern.length,0,'Biolume Bloom spawn boost must stay disabled during DAY even if forced');
 }finally{
  worldCycle.getWeatherEvent=origEvent;worldCycle.getTimeOfDay=origTod;
 }
});
