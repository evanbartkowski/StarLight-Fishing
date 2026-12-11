import test from 'node:test';import assert from 'node:assert/strict';
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
const {SaveSystem}=await import('../src/systems/SaveSystem.js');
test('damaged numeric fields and upgrade tiers cannot poison a recovered save or erase its journal',()=>{
 const save=new SaveSystem(),data=save.getDefaultData();data.coins='broken';data.xp='invalid';data.level='broken';data.upgrades.fishingRod=999999;data.upgrades.tackleBox=-20;data.journal={clownfish:{count:1}};
 store.set('seven_seas_fishing_save_v2',JSON.stringify(data));save.load();
 assert.equal(save.data.coins,0);assert.equal(save.data.xp,0);assert.equal(save.data.level,0);
 assert.ok(Number.isInteger(save.getUpgradeLevel('fishingRod'))&&save.getUpgradeLevel('fishingRod')<100);
 assert.equal(save.getUpgradeLevel('tackleBox'),0);assert.equal(save.data.journal.clownfish.count,1);
});
