import test from 'node:test';
import assert from 'node:assert/strict';
import {createSanctuary,advanceSanctuary,applySanctuaryAction} from '../functions/shared/SanctuaryModel.js';
const now=Date.UTC(2026,10,29,12),interval=600000;
function tank(speciesId,extras={}){
 const item={instanceId:'fish',speciesId,type:'fish',...extras};
 const data={coins:73,gems:0,upgrades:{personalAquarium:6},aquarium:{slottedItemIds:['fish']},inventory:[item],stats:{}};
 return {data,state:createSanctuary(data,now)};
}
test('nonlegendary residents never generate Gold, pearl, treasure or Gem drops in any realm',()=>{
 for(const id of ['minnow','golden_seahorse','phantom_fin','voidray','unknown-fish']){
  const {data,state}=tank(id);
  advanceSanctuary(data,state,now+interval*12,{random:()=>0,allowGems:true});
  assert.deepEqual(state.rewards,[],id);
  assert.equal(data.coins,73);
 }
});
test('forged rarity, realm and mythic flags cannot give an ordinary fish a Gem drop',()=>{
 const {data,state}=tank('minnow',{rarity:'legendary',zone:7,isMythic:true});
 advanceSanctuary(data,state,now+interval,{random:()=>0,allowGems:true});
 assert.deepEqual(state.rewards,[]);
});
test('old Gold drops are removed on restore and settlement while pending Gems remain collectible once',()=>{
 const {data,state}=tank('star_weaver');
 state.rewards=['gold','pearl','treasure','legacy','gem'].map((kind,i)=>({id:kind,kind,amount:i+1,x:.5,y:.8}));
 data.aquarium.sanctuary=state;
 const restored=createSanctuary(data,now);
 assert.deepEqual(restored.rewards.map(r=>r.kind),['gem']);
 advanceSanctuary(data,state,now,{allowGems:false});
 assert.deepEqual(state.rewards.map(r=>r.kind),['gem']);
 applySanctuaryAction(data,state,{op:'collect',rewardId:'gold'},now);
 assert.equal(data.coins,73);
 applySanctuaryAction(data,state,{op:'collect',rewardId:'gem'},now);
 applySanctuaryAction(data,state,{op:'collect',rewardId:'gem'},now);
 assert.equal(data.gems,5);
});
test('a stale direct collection cannot credit a retired Gold gift or regenerate legacy tips',()=>{
 const {data,state}=tank('minnow');
 state.rewards=[{id:'stale',kind:'gold',amount:500}];state.legacyTips=100;data.aquarium.bankedVisitorTips=100;
 applySanctuaryAction(data,state,{op:'collect',rewardId:'stale'},now);
 advanceSanctuary(data,state,now+interval,{random:()=>0,allowGems:true});
 assert.equal(data.coins,73);
 assert.deepEqual(state.rewards,[]);
});
