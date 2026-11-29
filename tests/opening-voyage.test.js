import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
const storage=new Map();
globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,String(value)),removeItem:key=>storage.delete(key)};
const {SaveSystem}=await import('../src/systems/SaveSystem.js');
async function policy(){assert.ok(existsSync(new URL('../src/systems/OpeningVoyage.js',import.meta.url)),'opening policy exists');return import('../src/systems/OpeningVoyage.js');}
test('the opening plays for a fresh guest or newly created captain, and never ordinary returning logins',async()=>{
 const {shouldPlayOpeningVoyage}=await policy(),data=new SaveSystem().getDefaultData();
 assert.equal(shouldPlayOpeningVoyage(data,{guest:true}),true);
 assert.equal(shouldPlayOpeningVoyage(data,{newCaptain:true}),true);
 assert.equal(shouldPlayOpeningVoyage(data),false);
 for(const field of ['hasSeenOpeningVoyage','hasStartedAdventure','hasSeenTutorial']){
  const existing=structuredClone(data);existing.settings[field]=true;
  assert.equal(shouldPlayOpeningVoyage(existing,{guest:true}),false,field);
 }
 for(const field of ['totalCasts','totalFishCaught']){
  const existing=structuredClone(data);existing.stats[field]=1;assert.equal(shouldPlayOpeningVoyage(existing,{guest:true}),false,field);
 }
 const existing=structuredClone(data);existing.inventory=[{id:'old-fish'}];assert.equal(shouldPlayOpeningVoyage(existing,{guest:true}),false);
});
test('a pending new-character opening resumes, while completion or skipping is durable per save',async()=>{
 const {shouldPlayOpeningVoyage,completeOpeningVoyage}=await policy(),save=new SaveSystem();
 const {accountManager}=await import('../src/systems/AccountManager.js');accountManager.activeUser='intro-captain-a';save.storageKey=accountManager.getActiveSaveKey();
 save.data.settings.openingVoyagePending=true;save.save();save.load();assert.equal(shouldPlayOpeningVoyage(save.data),true);
 completeOpeningVoyage(save);save.load();assert.equal(save.data.settings.hasSeenOpeningVoyage,true);assert.equal(save.data.settings.openingVoyagePending,false);
 assert.equal(shouldPlayOpeningVoyage(save.data,{newCaptain:true}),false);
 accountManager.activeUser='intro-captain-b';save.load();assert.equal(shouldPlayOpeningVoyage(save.data,{newCaptain:true}),true);
});
test('production media bypasses proxy recompression while development stays local',async()=>{
 const {openingVideoUrl,OPENING_VIDEO_SRC}=await import('../src/ui/OpeningVoyage.js');
 assert.equal(openingVideoUrl('https://starlightfishing.com/'),'https://starlight-fishing.web.app'+OPENING_VIDEO_SRC);
 assert.equal(openingVideoUrl('https://www.starlightfishing.com/'),'https://starlight-fishing.web.app'+OPENING_VIDEO_SRC);
 assert.equal(openingVideoUrl('http://127.0.0.1:5206/'),'http://127.0.0.1:5206'+OPENING_VIDEO_SRC);
 assert.equal(openingVideoUrl('https://starlight-fishing.web.app/'),'https://starlight-fishing.web.app'+OPENING_VIDEO_SRC);
});

test('unavailable pictures remain pending instead of being saved as watched',async()=>{
 const {completeOpeningVoyage,shouldPlayOpeningVoyage}=await policy(),save=new SaveSystem();
 save.data.settings.openingVoyagePending=true;save.data.settings.hasStartedAdventure=true;
 completeOpeningVoyage(save,'unavailable');
 assert.equal(save.data.settings.hasSeenOpeningVoyage,false);
 assert.equal(save.data.settings.openingVoyagePending,true);
 assert.equal(shouldPlayOpeningVoyage(save.data),true);
});

test('the opening promise is three short lines and leaves time to read before the film',async()=>{
 const{OPENING_PROMISE_LINES,OPENING_TIMINGS}=await policy();assert.ok(Array.isArray(OPENING_PROMISE_LINES));assert.equal(OPENING_PROMISE_LINES.length,3);
 const text=OPENING_PROMISE_LINES.join(' ');assert.match(text,/Starlight Seas/);assert.match(text,/promise/);assert.ok(text.split(/\s+/).length<=32);assert.ok(OPENING_TIMINGS.prologue>=5000&&OPENING_TIMINGS.prologue<=8000);
});
