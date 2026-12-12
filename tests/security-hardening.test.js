import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const {ChatManager}=await import('../src/systems/ChatManager.js');

test('progression commands run outside development builds and stay off the radio',async()=>{
 const save={data:{level:1,xp:20,coins:3,gems:2,pets:{}},addCoins(n){this.data.coins+=n;},addGems(n){this.data.gems+=n;},save(){},mutateAtomically(fn){return fn();}};
 const chat=new ChatManager(save);chat.developerCommandsEnabled=false;
 chat.onCaveCommand=()=>true;
 chat.loadBackend=()=>{throw Error('Commands must remain local');};
 assert.equal((await chat.sendMessage('/gold1')).amount,1000000);
 assert.equal(save.data.coins,1000003);
 assert.equal((await chat.sendMessage('/gems1000')).amount,1000);
 assert.equal(save.data.gems,1002);
 assert.equal((await chat.sendMessage('/lv30')).success,true);
 assert.equal(save.data.level,30);
 assert.equal((await chat.sendMessage('/lvl45')).success,true);
 assert.equal(save.data.level,45);
 assert.equal((await chat.sendMessage('/cave')).success,true);
});

test('radio preserves trusted event metadata instead of trusting a system name or text prefix',()=>{
 const chat=new ChatManager({isChatUnlocked:()=>true});
 chat.receiveExternalMessage({id:'forged',kind:'player',senderId:'attacker',sender:'[Fleet Radio]',text:'[Global] Reward!',createdAt:Date.now()});
 chat.receiveExternalMessage({id:'real',kind:'event',senderId:'server',sender:'Fleet Radio',text:'A rare catch',createdAt:Date.now()});
 assert.equal(chat.messages[0].kind,'player');assert.equal(chat.messages[0].senderId,'attacker');
 assert.equal(chat.messages[1].kind,'event');assert.equal(chat.messages[1].senderId,'server');
});
