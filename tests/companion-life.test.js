import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceCompanion, publicCompanion } from '../functions/shared/CompanionModel.js';
import { companionBonuses } from '../functions/shared/CompanionCatalog.js';
const life = await import('../functions/shared/CompanionLife.js').catch(() => ({}));
const legacy = { version:1, phase:'bonded', outcome:'bunny_moon', revealed:true, visible:true, name:'Luna' };
const context = { now:1000000, seaId:1 };

test('45, 55 and 65 permanently evolve the same companion and strengthen its original passive', () => {
  let state=advanceCompanion(legacy,44,'status',()=>.8,{},context);
  assert.equal(state.growthStage,0);
  for(const[level,stage,bonus]of[[45,1,.05],[55,2,.06],[65,3,.07]]){
    state=advanceCompanion(state,level,'status',()=>.8,{},context);
    assert.equal(state.growthStage,stage);assert.equal(state.outcome,'bunny_moon');
    assert.equal(publicCompanion(state).bonuses.xp,bonus);
    assert.equal(companionBonuses('bunny_moon',stage).xp,bonus);
  }
  state=advanceCompanion(JSON.parse(JSON.stringify(state)),25,'status',()=>{throw Error('reroll');},{},context);
  assert.equal(state.growthStage,3);assert.equal(state.name,'Luna');assert.equal(state.evolutionSeen,0);
  state=advanceCompanion(state,25,'evolution-acknowledge',null,{},context);
  assert.equal(state.evolutionSeen,3);
});

test('a newly opened egg reserves shiny status once and hides it until hatching', () => {
  const values=[.15,0];let rolls=0;
  let state=advanceCompanion(null,35,'open',()=>{rolls++;return values.shift();},{},context);
  assert.equal(state.shiny,true);assert.equal(publicCompanion(state).shiny,false);
  state=advanceCompanion(JSON.parse(JSON.stringify(state)),35,'hatch',()=>{throw Error('reroll');},{},context);
  assert.equal(publicCompanion(state).shiny,true);assert.equal(rolls,2);
  const old=advanceCompanion(legacy,65,'status',()=>{throw Error('legacy pets must not reroll');},{},context);
  assert.equal(old.shiny,false);assert.equal(old.outcome,'bunny_moon');
});

test('shiny chance is independent of species choice with an exact one-in-512 boundary', () => {
  assert.equal(typeof life.rollShiny,'function');
  assert.equal(life.rollShiny(0),true);assert.equal(life.rollShiny(1/512-Number.EPSILON),true);
  assert.equal(life.rollShiny(1/512),false);assert.equal(life.rollShiny(.999),false);
  assert.throws(()=>life.rollShiny(-.1),/invalid-argument/);
});

test('every species has four distinct story chapters and seven travel memories', () => {
  assert.equal(typeof life.companionStory,'function');
  const origins=new Set();
  for(const species of ['bunny','otter','wisp','moth','fox','griffin','fairy','dragon','kirin','phoenix']){
    const story=life.companionStory(species);assert.equal(story.chapters.length,4);
    assert.equal(Object.keys(story.realms).length,7);assert.ok(story.origin.length>70);
    origins.add(story.origin);
  }
  assert.equal(origins.size,10);
  let state=advanceCompanion(legacy,45,'status',()=>.8,{}, { ...context,seaId:6 });
  state=advanceCompanion(state,45,'status',()=>.8,{}, { ...context,seaId:3 });
  assert.deepEqual(state.loreRealms,[3,6]);
});

test('one surface discovery waits persistently, with no offline stockpile or client-selected payout', () => {
  let state=advanceCompanion(legacy,35,'status',()=>.8,{},context);
  assert.ok(state.nextDiscoveryAt>context.now);assert.equal(state.discovery,null);
  const due=state.nextDiscoveryAt;
  state=advanceCompanion(state,35,'status',()=>.8,{}, {...context,now:due});
  assert.ok(state.discovery?.id);const gift=state.discovery;
  state=advanceCompanion(JSON.parse(JSON.stringify(state)),35,'status',()=>{throw Error('reroll gift');},{},{...context,now:due+86400000});
  assert.deepEqual(state.discovery,gift);
  assert.throws(()=>advanceCompanion(state,35,'collect',null,{giftId:'forged'},context),/failed-precondition/);
  const claimed=advanceCompanion(state,35,'collect',null,{giftId:gift.id,coins:999999},{...context,now:due+100});
  assert.equal(claimed.discovery,null);assert.equal(claimed.lastDiscovery.id,gift.id);
  assert.equal(claimed.lastDiscovery.coins,gift.coins);
  assert.equal(advanceCompanion(claimed,35,'collect',null,{giftId:gift.id},context).discovery,null);
});

test('rare animation scheduling pauses offscreen and click affection cannot spam reactions', async () => {
  const { CompanionBehavior }=await import('../src/entities/CompanionBehavior.js').catch(()=>({}));
  assert.equal(typeof CompanionBehavior,'function');
  const behavior=new CompanionBehavior('dragon',()=>0);
  for(let i=0;i<200;i++)behavior.update(1,false);
  assert.equal(behavior.action,null);
  for(let i=0;i<46;i++)behavior.update(1,true);
  assert.equal(behavior.action?.kind,'fire');
  const bunny=new CompanionBehavior('bunny',()=>.5);
  assert.equal(bunny.interact(),true);assert.equal(bunny.action.kind,'affection');assert.equal(bunny.interact(),false);
  for(let i=0;i<5;i++)bunny.update(1,true);
  assert.equal(bunny.interact(),true);
});

test('a lost collection response recovers the server snapshot and receipt without another local credit', async () => {
  globalThis.localStorage ||= {getItem:()=>null,setItem(){},removeItem(){}};
  const { CompanionSystem } = await import('../src/systems/CompanionSystem.js');
  const records=new Map(),storage={getItem:k=>records.get(k)||null,setItem:(k,v)=>records.set(k,v),removeItem:k=>records.delete(k)};
  const data={level:65,xp:0,coins:1000,stats:{totalGoldEarned:1000},settings:{isMuted:true},inventory:[{id:'safe'}]};
  const save={data,getActiveStorageKey:()=> 'captain',save(){storage.setItem('captain',JSON.stringify(this.data));}};save.save();
  const accounts={isGuest:()=>false,cloudSession:{snapshot:storage.getItem('captain'),revision:4},async syncCloudSave(){}};
  const gift={id:'bunny_moon_1',kind:'star_fragment',coins:41,xp:46};
  const state={phase:'bonded',variantId:'bunny_moon',visible:true,revealed:true,growthStage:3,discovery:null};
  let calls=0;
  const system=new CompanionSystem(save,{accounts,storage,loadBackend:async()=>({invoke:async input=>{
    assert.equal(input.giftId,gift.id);assert.equal(input.revision,4);
    if(++calls===1)throw Error('Response lost after server commit');
    return {...state,settlement:{snapshot:JSON.stringify(life.settleDiscovery(data,gift,.07)),revision:5,reward:gift,newlyCollected:false}};
  }})});
  await assert.rejects(system.act('collect',{giftId:gift.id}),/Response lost/);
  assert.ok(system.pendingGift);assert.equal(save.data.coins,1000);
  const result=await system.act('collect');
  assert.equal(save.data.coins,1041);assert.equal(save.data.xp,49);assert.equal(accounts.cloudSession.revision,5);
  assert.equal(system.pendingGift,null);assert.equal(result.collectedReward.id,gift.id);assert.deepEqual(save.data.inventory,[{id:'safe'}]);
});

test('an account switch during the prerequisite cloud sync never submits the old action to the new captain', async () => {
  globalThis.localStorage ||= {getItem:()=>null,setItem(){},removeItem(){}};
  const {CompanionSystem}=await import('../src/systems/CompanionSystem.js');
  let key='first',sent=false;
  const save={data:{level:65},getActiveStorageKey:()=>key,save(){}};
  const accounts={isGuest:()=>false,async syncCloudSave(){key='second';}};
  const service=new CompanionSystem(save,{accounts,loadBackend:async()=>({invoke:async()=>{sent=true;}})});
  assert.equal(await service.act('preferences',{name:'First captain pet'}),null);
  assert.equal(sent,false);assert.equal(service.verified,false);assert.equal(service.key,'second');
});
