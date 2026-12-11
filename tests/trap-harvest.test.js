import test from 'node:test';
import assert from 'node:assert/strict';
import {TrapSystem,TRAP_LOOT_TABLE} from '../src/systems/TrapSystem.js';
function fixture(count=6){
 const data={traps:{items:Array.from({length:count},()=>({...TRAP_LOOT_TABLE[0]}))},stats:{},coins:0,xp:0,unlockedSeas:[1]};
 const save={data,getUpgradeLevel:()=>1,save(){},addCoins(n){data.coins+=n;},addXp(n){data.xp+=n;},awardSkeletonPiece(id){data.skeletons[id]=(data.skeletons[id]||0)+1;}};
 const traps=new TrapSystem(save);traps.getTrapCount=()=>1;traps.getStorageCapacity=()=>6;return {data,traps};
}
test('full pots discard missed catch cycles and stay empty after one harvest',()=>{
 const {traps,data}=fixture();traps.lastTickTime=Date.now()-630000;traps.update(0);
 const reward=traps.harvest();assert.equal(reward.count,6);assert.equal(data.coins,540);assert.equal(data.xp,180);
 traps.update(16);assert.equal(traps.getStoredItems().length,0,'a completed harvest must not instantly refill the holding net');
 assert.equal(traps.harvest().count,0);assert.equal(data.coins,540,'a second click must not grant banked phantom catches');
});
test('a nearly full holding net caps long absences without banking extra catches',()=>{
 const {traps}=fixture(5);traps.lastTickTime=Date.now()-1800000;traps.update(0);assert.equal(traps.getStoredItems().length,6);traps.harvest();traps.update(16);assert.equal(traps.getStoredItems().length,0);
});
