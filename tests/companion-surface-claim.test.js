import test from 'node:test';
import assert from 'node:assert/strict';
import {CompanionLifeUI} from '../src/ui/CompanionLifeUI.js';
const make=()=>{
 const messages=[];
 return {messages,service:{verified:true,state:{discovery:{id:'gift-one'}},save:{data:{level:35}}},giftButton:{disabled:false},ui:{showToast:text=>messages.push(text)},owner:{sound:{isMuted:true}}};
};
test('the surface gift claims directly and repeated clicks share the in-flight guard',async()=>{
 const life=make(),calls=[];let finish;
 life.service.act=(...args)=>{calls.push(args);return new Promise(resolve=>finish=resolve);};
 const pending=CompanionLifeUI.prototype.collectDiscovery.call(life);
 await CompanionLifeUI.prototype.collectDiscovery.call(life);
 assert.deepEqual(calls,[['collect',{giftId:'gift-one'}]]);assert.equal(life.giftButton.disabled,true);
 finish({collectedReward:{coins:50,xp:2}});await pending;
 assert.equal(life.giftButton.disabled,false);assert.equal(life.ui.socialBusy,false);assert.match(life.messages[0],/50 gold/);
});
test('the surface gift keeps recovery available after a connection failure',async()=>{
 const life=make();life.service.state.discovery=null;life.service.pendingGift='saved-outbox';let calls=0;
 life.service.act=async(action,values)=>{calls++;assert.equal(action,'collect');assert.equal(values.giftId,undefined);throw Error('Reconnect to recover your saved treasure.');};
 await CompanionLifeUI.prototype.collectDiscovery.call(life);
 assert.equal(calls,1);assert.equal(life.giftButton.disabled,false);assert.equal(life.collecting,false);assert.equal(life.service.pendingGift,'saved-outbox');assert.match(life.messages[0],/Reconnect/);
});
test('the discovery marker follows the companion and stays available when its appearance is hidden',()=>{
 const life={service:{state:{visible:true}},owner:{pose:{x:200,y:100},world:{worldWidth:390,boat:{x:190,bobOffset:0},surfaceY:230},layout:()=>({halfWidth:70}),time:0,reduced:true}};
 assert.deepEqual(CompanionLifeUI.prototype.giftPose.call(life),{x:234,y:82});
 life.owner.pose.x=380;assert.equal(CompanionLifeUI.prototype.giftPose.call(life).x,362);
 life.service.state.visible=false;const fallback=CompanionLifeUI.prototype.giftPose.call(life);assert.ok(fallback.x<=362);assert.ok(fallback.y<230);
});
