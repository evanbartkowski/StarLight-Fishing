import test from 'node:test';
import assert from 'node:assert/strict';
import {SUNKEN_PAGES,normalizeSunkenPages,availableSunkenPages} from '../src/data/SunkenPages.js';
import {applyNarrativeWaters,keepNellSoundingEmpty} from '../src/world/NarrativeWaters.js';
import {advanceNPCNight,dismissRememberedNPC} from '../src/systems/NPCMemory.js';
import {FISH_SPECIES} from '../src/data/FishData.js';
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
const{SaveSystem}=await import('../src/systems/SaveSystem.js');
const{accountManager}=await import('../src/systems/AccountManager.js');
function fresh(){storage.clear();accountManager.activeUser=null;return new SaveSystem();}
test('manuscripts have distinct titles, voices, substantial original text, and discoveries in all seven seas',()=>{
 assert.equal(new Set(SUNKEN_PAGES.map(p=>p.id)).size,SUNKEN_PAGES.length);assert.equal(new Set(SUNKEN_PAGES.map(p=>p.title)).size,SUNKEN_PAGES.length);
 for(let realm=1;realm<=7;realm++)assert.ok(SUNKEN_PAGES.filter(p=>p.realmId===realm).length>=2);
 for(const page of SUNKEN_PAGES){assert.ok(page.paragraphs.join(' ').split(/\s+/).length>=145,page.id);assert.ok(page.author&&page.motif&&page.note);}
});
test('pages are archived when landed, survive full inventory and reload, and never count as bottle letters or ordinary treasure',()=>{
 const s=fresh(),id=SUNKEN_PAGES[0].id,before=structuredClone(s.data.stats);s.data.inventory=Array.from({length:s.getInventoryCapacity()},(_,i)=>({instanceId:'full'+i,type:'fish'}));
 const item={isSunkenPage:true,pageId:id,foundRealmId:1,foundDepth:24};s.recordCatchItem(item);s.recordCatchItem(item);s.load();
 assert.equal(s.getSunkenPages().length,1);assert.equal(s.data.sunkenPages[id].depth,24);assert.equal(s.getBottleMessages().length,0);assert.equal(s.data.stats.totalTreasureCaught,before.totalTreasureCaught);assert.equal(s.getInventory().length,s.getInventoryCapacity());
 s.markSunkenPageRead(id);s.load();assert.equal(s.data.sunkenPages[id].read,true);assert.equal(availableSunkenPages(s.data,1,50).some(p=>p.id===id),false);
});
test('archive normalization rejects invented manuscripts without changing old save records',()=>{
 const input={fake:{id:'fake'},[SUNKEN_PAGES[0].id]:{foundAt:1,realmId:2,depth:33,read:true}},copy=structuredClone(input);
 assert.equal(Object.keys(normalizeSunkenPages(input)).length,1);assert.deepEqual(input,copy);assert.deepEqual(normalizeSunkenPages(null),{});
});
function water(){return{currentSeaId:1,worldWidth:800,surfaceY:220,pixelsPerMeter:12,boat:{x:400},entities:{fish:[],treasures:[]}};}
test('Nell’s wrong sounding stays empty while a correct sounding adds the promised real fish',()=>{
 const s=fresh(),w=water();s.data.npcMemories.nell.tip={realmId:1,depth:30,wrong:true,visited:false};
 w.entities.fish=[{y:220+30*12},{y:220+50*12}];applyNarrativeWaters(w,s,60);assert.equal(w.entities.fish.length,1);
 w.entities.fish.push({y:220+30*12},{y:220+30*12,state:'HOOKED'});keepNellSoundingEmpty(w,s);
 assert.equal(w.entities.fish.filter(f=>f.state!=='HOOKED'&&Math.abs((f.y-220)/12-30)<9).length,0);
 assert.equal(w.entities.fish.find(f=>f.state==='HOOKED').y,580,'a hooked catch must never be displaced');
 const species=FISH_SPECIES.find(f=>f.zone===1&&f.minDepth<40&&!f.secretEncounter);
 w.entities.fish=[];s.data.npcMemories.nell.tip={realmId:1,depth:30,wrong:false,visited:false,speciesId:species.id};
 applyNarrativeWaters(w,s,60);assert.equal(w.entities.fish.length,3);assert.ok(w.entities.fish.every(f=>f.species.id===species.id));
});
test('a quiet following night leaves Issara’s physical, catchable manuscript and never duplicates it',()=>{
 const s=fresh(),w=water();w.currentSeaId=3;s.data.currentSea=3;advanceNPCNight(s,false);dismissRememberedNPC(s,'blind_siren');advanceNPCNight(s,true);
 applyNarrativeWaters(w,s,300);applyNarrativeWaters(w,s,300);const pages=w.entities.treasures.filter(t=>t.isSunkenPage);
 assert.equal(pages.length,1);assert.equal(pages[0].pageId,'issara_unwritten_song');assert.ok(pages[0].foundDepth>=140&&pages[0].foundDepth<=292);
 s.recordCatchItem(pages[0]);w.entities.treasures=[];applyNarrativeWaters(w,s,60);assert.equal(w.entities.treasures.some(t=>t.pageId==='issara_unwritten_song'),false);
});
