import test from 'node:test';import assert from 'node:assert/strict';import {ALMANAC_REQUIREMENTS,allAlmanacsComplete} from '../functions/shared/AlmanacRequirements.js';import {ZONE_ALMANAC_DATA} from '../src/data/almanac.config.js';
test('the hidden legacy uses every real almanac entry and accepts old catch counters',()=>{
 const state={journal:{},realmMastery:Object.fromEntries(Array.from({length:7},(_,i)=>[i+1,{completedAt:1}])),zonePerks:{}};assert.equal(allAlmanacsComplete(state),false);
 for(let realm=1;realm<=7;realm++){assert.deepEqual(ALMANAC_REQUIREMENTS[realm],ZONE_ALMANAC_DATA[`sea_${realm}`].speciesIds);for(const id of ALMANAC_REQUIREMENTS[realm])state.journal[id]={timesCaught:1};}assert.equal(allAlmanacsComplete(state),true);
 for(let realm=1;realm<=7;realm++){const id=ALMANAC_REQUIREMENTS[realm].at(-1),record=state.journal[id];delete state.journal[id];assert.equal(allAlmanacsComplete(state),false,`realm ${realm} cannot be omitted`);state.journal[id]=record;}
});
