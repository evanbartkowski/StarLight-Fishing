import test from 'node:test';
import assert from 'node:assert/strict';
import * as opening from '../src/systems/OpeningVoyage.js';
const completed=()=>({data:{settings:{hasStartedAdventure:true,hasSeenCharacterIntroduction:true}},save(){this.snapshot=JSON.stringify(this.data);}});

test('a new character receives one welcome only after the intro finishes',()=>{
 const save=completed();
 assert.equal(opening.claimCaptainWelcome(save,{newCharacter:true,reason:'ended'}),true);
 assert.equal(JSON.parse(save.snapshot).settings.hasSeenCaptainWelcome,true);
 assert.equal(opening.claimCaptainWelcome(save,{newCharacter:true,reason:'ended'}),false);
});
test('returning captains, manual replays and incomplete introductions cannot display a welcome',()=>{
 for(const options of[{reason:'ended'},{newCharacter:false,reason:'ended'},{newCharacter:true,reason:'unavailable'},{newCharacter:true,reason:'skipped'}]){
  const save=completed();assert.equal(opening.claimCaptainWelcome(save,options),false);assert.equal(save.snapshot,undefined);
 }
 const unfinished=completed();unfinished.data.settings.hasSeenCharacterIntroduction=false;
 assert.equal(opening.claimCaptainWelcome(unfinished,{newCharacter:true,reason:'ended'}),false);
});
test('the welcome receipt survives reload and a progress reset allows a fresh character welcome',async()=>{
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const{SaveSystem}=await import('../src/systems/SaveSystem.js');
 const save=new SaveSystem();save.data.settings.hasStartedAdventure=true;opening.completeOpeningVoyage(save);
 assert.equal(opening.claimCaptainWelcome(save,{newCharacter:true,reason:'ended'}),true);save.load();
 assert.equal(opening.claimCaptainWelcome(save,{newCharacter:true,reason:'ended'}),false);
 save.reset();assert.equal(save.data.settings.hasSeenCaptainWelcome,false);
});
