import test from 'node:test';
import assert from 'node:assert/strict';
import {createSanctuary,advanceSanctuary,breedingRules,HOUR} from '../functions/shared/SanctuaryModel.js';
const now=Date.UTC(2026,10,29,18);
function tank(speciesId='star_weaver'){
 const data={coins:0,gems:0,upgrades:{personalAquarium:6},aquarium:{slottedItemIds:['fish']},inventory:[{instanceId:'fish',speciesId,type:'fish'}],stats:{}};
 return{data,state:createSanctuary(data,now)};
}
test('legendary fish produce only rare Gem gifts and never ordinary Gold gifts',()=>{
 const {data,state}=tank();
 advanceSanctuary(data,state,now+600000,{allowGems:true,random:key=>key.startsWith('gem-roll:')?.99:0});
 assert.deepEqual(state.rewards,[],'an unsuccessful legendary Gem roll must not fall through to Gold');
 advanceSanctuary(data,state,now+1200000,{allowGems:true,random:()=>0});
 assert.equal(state.rewards.length,1);assert.equal(state.rewards[0].kind,'gem');
 advanceSanctuary(data,state,now+1800000,{allowGems:true,random:()=>0});
 assert.equal(state.rewards.length,1,'the 72 hour Gem cooldown still applies');
 const guest=tank();advanceSanctuary(guest.data,guest.state,now+600000,{allowGems:false,random:()=>0});assert.deepEqual(guest.state.rewards,[]);
});
test('a hatch and adulthood produce durable unique events, including an offline hatch already grown',()=>{
 const {data,state}=tank('minnow');
 state.nests=[{id:'baby',speciesId:'minnow',hatchesAt:now+1000,createdAt:now,generation:1,parents:[],mutation:null}];
 advanceSanctuary(data,state,now+1000,{random:()=>.99});
 assert.equal(state.offspring.length,1);assert.equal(state.events?.filter(e=>e.kind==='birth').length,1);
 const adultAt=now+1000+breedingRules(state.offspring[0]).growthHours*HOUR;
 state.fish.baby.hunger=1;state.fish.baby.happiness=1;
 advanceSanctuary(data,state,adultAt,{random:()=>.99});
 assert.equal(state.events.filter(e=>e.kind==='adult').length,1);assert.equal(state.stats.raised,1);
 advanceSanctuary(data,state,adultAt+1000,{random:()=>.99});assert.equal(new Set(state.events.map(e=>e.id)).size,2);
 const offline=tank('minnow');offline.state.nests=structuredClone([{id:'offline-baby',speciesId:'minnow',hatchesAt:now+1000,createdAt:now,generation:1,parents:[],mutation:null}]);
 advanceSanctuary(offline.data,offline.state,adultAt+1000,{random:()=>.99});
 assert.equal(offline.state.fish['offline-baby'].matured,true);assert.deepEqual(offline.state.events.map(e=>e.kind),['birth','adult']);
});
