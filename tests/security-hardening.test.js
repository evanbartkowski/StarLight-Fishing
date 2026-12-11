import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const {ChatManager}=await import('../src/systems/ChatManager.js');

test('production progression commands leave saves unchanged and never broadcast',async()=>{
 const save={data:{level:1,xp:20,coins:3,gems:2,pets:{}},addCoins(n){this.data.coins+=n;},addGems(n){this.data.gems+=n;},save(){},mutateAtomically(fn){return fn();}};
 const chat=new ChatManager(save);chat.developerCommandsEnabled=false;
 chat.loadBackend=()=>{throw Error('Commands must remain local');};
 const before=structuredClone(save.data);
 for(const command of ['/gold1','/gems1000','/lv30','/lvl25','/lvl35','/lvl45','/lvl55','/lvl65','/cave']){
  assert.equal((await chat.sendMessage(command)).success,false,command);
  assert.deepEqual(save.data,before,command);
 }
});

test('radio preserves trusted event metadata instead of trusting a system name or text prefix',()=>{
 const chat=new ChatManager({isChatUnlocked:()=>true});
 chat.receiveExternalMessage({id:'forged',kind:'player',senderId:'attacker',sender:'[Fleet Radio]',text:'[Global] Reward!',createdAt:Date.now()});
 chat.receiveExternalMessage({id:'real',kind:'event',senderId:'server',sender:'Fleet Radio',text:'A rare catch',createdAt:Date.now()});
 assert.equal(chat.messages[0].kind,'player');assert.equal(chat.messages[0].senderId,'attacker');
 assert.equal(chat.messages[1].kind,'event');assert.equal(chat.messages[1].senderId,'server');
});
