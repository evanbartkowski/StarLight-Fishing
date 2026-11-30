import test from 'node:test';import assert from 'node:assert/strict';
import {createSanctuary,advanceSanctuary,applySanctuaryAction} from '../functions/shared/SanctuaryModel.js';
const now=Date.UTC(2026,10,29,12),interval=600000;
function gift(speciesId,extras={}){const item={instanceId:'fish',speciesId,type:'fish',...extras},data={coins:0,gems:0,upgrades:{personalAquarium:6},aquarium:{slottedItemIds:['fish']},inventory:[item],stats:{}};const state=createSanctuary(data,now);advanceSanctuary(data,state,now+interval,{random:key=>key.includes('reward-kind')?.9:key.includes('gold-value')?.5:0,allowGems:false});return{data,state,reward:state.rewards[0]};}
test('Chrono Void Gold gifts exceed coastal gifts, and nonlegendary rarity raises their value',()=>{
 const coastal=gift('minnow'),voidCommon=gift('phantom_fin'),voidEpic=gift('voidray');
 assert.ok(voidCommon.reward.amount>=coastal.reward.amount*8);assert.ok(voidEpic.reward.amount>voidCommon.reward.amount*3);
 assert.equal(voidEpic.reward.realm,7);assert.equal(voidEpic.reward.rarity,'epic');assert.equal(voidEpic.reward.sourceSpeciesId,'voidray');
 const before=voidEpic.data.coins;applySanctuaryAction(voidEpic.data,voidEpic.state,{op:'collect',rewardId:voidEpic.reward.id},now+interval);assert.equal(voidEpic.data.coins,before+voidEpic.reward.amount);applySanctuaryAction(voidEpic.data,voidEpic.state,{op:'collect',rewardId:voidEpic.reward.id},now+interval);assert.equal(voidEpic.data.coins,before+voidEpic.reward.amount);
});
test('forged rarity and realm cannot inflate an ordinary known fish’s gifts',()=>{
 assert.equal(gift('minnow',{rarity:'legendary',zone:7,isMythic:true}).reward.amount,gift('minnow').reward.amount);
});
