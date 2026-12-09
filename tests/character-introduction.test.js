import test from 'node:test';
import assert from 'node:assert/strict';
import {shouldPlayOpeningVoyage,completeOpeningVoyage} from '../src/systems/OpeningVoyage.js';
const fresh=()=>({level:0,xp:0,coins:0,inventory:[],journal:{},stats:{totalCasts:0,totalFishCaught:0},settings:{hasStartedAdventure:false,hasSeenTutorial:false}});

test('resetting an existing captain persists a fresh introduction for their next departure',async()=>{
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const {SaveSystem}=await import('../src/systems/SaveSystem.js');
 const save=new SaveSystem();save.data.level=40;save.data.settings.hasSeenCharacterIntroduction=true;save.data.settings.hasStartedAdventure=true;save.reset();
 assert.equal(shouldPlayOpeningVoyage(save.data),true,'reset captains can replay even when signing into an existing account');
 const restored=new SaveSystem();restored.load();assert.equal(shouldPlayOpeningVoyage(restored.data),true);
 restored.data.settings.hasStartedAdventure=true;completeOpeningVoyage(restored);assert.equal(shouldPlayOpeningVoyage(restored.data),false);
});

test('only a genuinely new character receives the narrated introduction',()=>{
  assert.equal(shouldPlayOpeningVoyage(fresh(),{guest:true}),true);
  assert.equal(shouldPlayOpeningVoyage(fresh(),{newCaptain:true}),true);
  assert.equal(shouldPlayOpeningVoyage(fresh()),false,'a returning login never triggers it');
  for(const field of ['hasStartedAdventure','hasSeenTutorial','hasSeenOpeningVoyage','hasSeenCharacterIntroduction']){
    const save=fresh();save.settings[field]=true;
    assert.equal(shouldPlayOpeningVoyage(save,{guest:true}),false,field);
    assert.equal(shouldPlayOpeningVoyage(save,{newCaptain:true}),false,field);
  }
  for(const field of ['totalCasts','totalFishCaught']){const save=fresh();save.stats[field]=1;assert.equal(shouldPlayOpeningVoyage(save,{guest:true}),false);}
  for(const field of ['level','xp','coins']){const save=fresh();save[field]=1;assert.equal(shouldPlayOpeningVoyage(save,{newCaptain:true}),false);}
  const saved=fresh();saved.inventory.push({id:'old-catch'});assert.equal(shouldPlayOpeningVoyage(saved,{guest:true}),false);
});

test('interrupted introductions do not replay on the next login or revive legacy film flags',()=>{
  for(const reason of ['ended','skipped','unavailable']){
    let writes=0;const save={data:fresh(),save:()=>writes++};
    save.data.settings.openingVoyagePending=true;save.data.settings.hasStartedAdventure=true;
    completeOpeningVoyage(save,reason);
    assert.equal(save.data.settings.hasSeenCharacterIntroduction,true);
    assert.equal(save.data.settings.openingVoyagePending,false);
    assert.equal(shouldPlayOpeningVoyage(save.data,{guest:true}),false);
    assert.equal(writes,1);
  }
});

test('narration cues preserve the exact requested dialogue and progress with the media clock',async()=>{
  const {INTRO_CUES,INTRO_DIALOGUE,introCueProgress}=await import('../src/systems/OpeningVoyage.js');
  assert.equal(INTRO_DIALOGUE,'Beyond the horizon lie wonders yet unseen and secrets long forgotten. Tell me, traveler… are you ready to set sail into the unknown?');
  assert.equal(INTRO_CUES.map(c=>c.text).join(' '),INTRO_DIALOGUE);
  for(const cue of INTRO_CUES){
    assert.equal(introCueProgress(cue,cue.start-1),0);
    assert.ok(introCueProgress(cue,(cue.start+cue.end)/2)>0);
    assert.equal(introCueProgress(cue,cue.end+1),1);
  }
});
