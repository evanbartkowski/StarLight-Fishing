import test from 'node:test';import assert from 'node:assert/strict';
globalThis.localStorage??={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
const{LeaderboardManager}=await import('../src/systems/LeaderboardManager.js');
const{Fish}=await import('../src/entities/Fish.js');
const{FISH_SPECIES}=await import('../src/data/FishData.js');
import{SANCTUARY_DECOR as DECOR,SANCTUARY_BACKGROUNDS as BACKGROUNDS}from'../functions/shared/SanctuaryCatalog.js';
import{createSanctuary,applySanctuaryAction}from'../functions/shared/SanctuaryModel.js';
test('ordinary seahorses are slightly smaller without changing rare creatures or catch values',()=>{
 const random=Math.random;Math.random=()=>.45;
 try{for(const species of FISH_SPECIES.filter(s=>s.shape==='seahorse')){
  const fish=new Fish(species,500,500,{shinyChance:0}),control=new Fish({...species,shape:'oval'},500,500,{shinyChance:0});
  const ordinary=['common','uncommon'].includes(species.rarity);
  assert.ok(Math.abs(fish.scale/control.scale-(ordinary?.86:1))<.00001,`${species.name} visual size`);
  assert.equal(fish.weight,control.weight,'a visual change must not alter the catch weight');assert.equal(fish.value,control.value);
 }}finally{Math.random=random;}
});
test('captain suggestions are public, limited, deduplicated, cached and never publish a score',async()=>{
 let reads=0,publishes=0;const manager=new LeaderboardManager({},async()=>({readScores:async()=>{reads++;return Array.from({length:110},(_,i)=>({username:i===1?'captain000':`Captain${String(i).padStart(3,'0')}`,level:200-i,id:'id'+i}));},publishScore:async()=>publishes++}));
 assert.equal(typeof manager.getPublicCaptains,'function');const first=await manager.getPublicCaptains();const again=await manager.getPublicCaptains();
 assert.equal(first.length,100);assert.equal(first[0].username,'Captain000');assert.equal(new Set(first.map(r=>r.username.toLowerCase())).size,100);assert.deepEqual(first,again);assert.equal(reads,1);assert.equal(publishes,0);
});
test('new interactive keepsakes use canonical prices and survive normal save migration',()=>{
 for(const id of['shoals_pearl_bubbler','caldera_mini_volcano','astral_floating_ufo','astral_starlight_rocket','void_constellation_mobile']){
  assert.ok(DECOR[id],`${id} is a real purchasable decoration`);const data={coins:1000000,gems:500,level:60,unlockedSeas:[1,2,3,4,5,6,7],upgrades:{personalAquarium:6},aquarium:{slottedItemIds:[]},inventory:[],stats:{},quests:{}};
  const state=createSanctuary(data,1000000),before=data[DECOR[id].currency==='gems'?'gems':'coins'];applySanctuaryAction(data,state,{op:'buy',catalogId:id,cost:0},1000000);
  assert.equal(state.ownedDecor[id],1);assert.equal(data[DECOR[id].currency==='gems'?'gems':'coins'],before-DECOR[id].price);
  data.aquarium.sanctuary=state;assert.equal(createSanctuary(data,1000000).ownedDecor[id],1);
 }
 assert.ok(Object.keys(BACKGROUNDS).length>=36,'background choice expands while existing IDs remain valid');
});
