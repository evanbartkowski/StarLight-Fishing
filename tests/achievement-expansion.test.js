import test from 'node:test';
import assert from 'node:assert/strict';
const store=new Map();
globalThis.localStorage={getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,value),removeItem:key=>store.delete(key)};
const data=await import('../src/data/AchievementsData.js');
const {SaveSystem}=await import('../src/systems/SaveSystem.js');
const {visibleAchievements}=await import('../src/ui/AchievementPanel.js');
const sea=['working_tides_25','working_tides_250','bottle_correspondent','harbor_welcome','deepwater_weight','charted_horizons'];
const grand=['grand_eternal_horizon','grand_living_legend','grand_ocean_archive','grand_ancient_world'];

test('expanded seafaring and grand catalogs have even totals and keep an even number of visible tracks',()=>{
  assert.ok(data.GRAND_ACHIEVEMENT_IDS instanceof Set,'the category registry must be shared with the UI');
  assert.equal(data.ACHIEVEMENTS.length,90);
  assert.equal(data.ACHIEVEMENTS.filter(a=>data.GRAND_ACHIEVEMENT_IDS.has(a.id)).length,10);
  assert.equal(data.ACHIEVEMENTS.filter(a=>!data.GRAND_ACHIEVEMENT_IDS.has(a.id)).length,80);
  const save=new SaveSystem(),visible=visibleAchievements(save);
  assert.equal(visible.filter(a=>data.GRAND_ACHIEVEMENT_IDS.has(a.id)).length,10);
  assert.equal(visible.filter(a=>!data.GRAND_ACHIEVEMENT_IDS.has(a.id)).length,32);
  assert.equal(new Set(data.ACHIEVEMENTS.map(a=>a.id)).size,90);
});

test('all new achievements have finite zero-state progress and start locked',()=>{
  const save=new SaveSystem();
  for(const id of [...sea,...grand]){
    const a=data.ACHIEVEMENTS.find(a=>a.id===id);assert.ok(a,id);
    assert.equal(a.check(save.data.stats,save.data,null),false,id);
    const p=a.progress(save.data.stats,save.data,null);assert.equal(p.current,id==='charted_horizons'?1:0,id);assert.ok(Number.isFinite(p.target)&&p.target>0,id);
  }
});

test('new seafaring goals respect their boundaries, deduplicate discoveries, and pay only once',()=>{
  store.clear();const save=new SaveSystem(),coins=save.data.coins;
  save.data.stats.totalTrapsHarvested=24;save.checkAchievements();assert.equal(save.isAchievementUnlocked('working_tides_25'),false);
  save.data.stats.totalTrapsHarvested=25;save.checkAchievements();assert.equal(save.isAchievementUnlocked('working_tides_25'),true);
  assert.equal(save.isAchievementUnlocked('working_tides_250'),false);
  save.data.bottleMessages=Array(5).fill('one');save.checkAchievements();assert.equal(save.isAchievementUnlocked('bottle_correspondent'),false);
  save.data.bottleMessages=['a','b','c','d','e'];save.checkAchievements();assert.equal(save.isAchievementUnlocked('bottle_correspondent'),true);
  assert.equal(save.data.coins,coins);
  const reward=save.claimAchievement('working_tides_25');assert.ok(reward);save.load();assert.equal(save.claimAchievement('working_tides_25'),false);
});

test('bottled-letter goals count the letter archive separately from the Echoes poem collection',async()=>{
  store.clear();const save=new SaveSystem();const {SEA_ECHOES}=await import('../src/data/DriftMessages.js');
  save.data.bottleMessages=SEA_ECHOES.slice(0,10).map(poem=>({id:poem.id,text:poem.text}));
  save.checkAchievements();assert.equal(save.isAchievementUnlocked('bottle_correspondent'),false);
});

test('the companion grand achievement requires the verified eternal bond and every distinct realm',()=>{
  const save=new SaveSystem();save.companion={verified:false,state:{phase:'bonded',revealed:true,growthStage:3,loreRealms:[1,2,3,4,5,6,7]}};
  save.checkAchievements();assert.equal(save.isAchievementUnlocked('grand_eternal_horizon'),false);
  save.companion.verified=true;save.companion.state.loreRealms=Array(7).fill(1);save.checkAchievements();assert.equal(save.isAchievementUnlocked('grand_eternal_horizon'),false);
  save.companion.state.loreRealms=[1,2,3,4,5,6,7];save.checkAchievements();assert.equal(save.isAchievementUnlocked('grand_eternal_horizon'),true);
  assert.equal(save.data.achievements.grand_eternal_horizon.claimed,false);
});

test('a trap harvest unlocks its new milestone on that click and leaves the reward unclaimed',async()=>{
  store.clear();const save=new SaveSystem();
  const {TrapSystem}=await import('../src/systems/TrapSystem.js');
  save.data.stats.totalTrapsHarvested=24;save.data.traps={items:[{id:'dungeness_crab',xp:30}]};
  assert.equal(new TrapSystem(save).harvest().count,1);
  assert.equal(save.isAchievementUnlocked('working_tides_25'),true);
  assert.equal(save.isAchievementClaimed('working_tides_25'),false);
});

test('the collection grand achievements require every listed objective',()=>{
  store.clear();const save=new SaveSystem(),find=id=>data.ACHIEVEMENTS.find(a=>a.id===id);
  save.data.stats.totalFishCaught=5000;save.data.stats.shinyFishCaught=25;save.data.stats.mythicsCaught=9;
  assert.equal(find('grand_living_legend').check(save.data.stats,save.data),false);
  save.data.stats.mythicsCaught=10;assert.equal(find('grand_living_legend').check(save.data.stats,save.data),true);
  save.data.stats.uniqueSpeciesCaught=60;save.data.stats.echoesDiscovered=20;save.data.bottleMessages=Array.from({length:10},(_,id)=>({id:'letter-'+id}));
  assert.equal(find('grand_ocean_archive').check(save.data.stats,save.data),true);
  save.data.bottleMessages.pop();assert.equal(find('grand_ocean_archive').check(save.data.stats,save.data),false);
  save.data.skeletons={megalodonJaw:4,dunkleosteus:4,plesiosaur:4};save.data.relics=Object.fromEntries(Array.from({length:12},(_,i)=>['r'+i,{restored:true}]));
  assert.equal(find('grand_ancient_world').check(save.data.stats,save.data),true);
  save.data.skeletons.plesiosaur=3;assert.equal(find('grand_ancient_world').check(save.data.stats,save.data),false);
});
