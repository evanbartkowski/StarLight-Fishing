import test from 'node:test';
import assert from 'node:assert/strict';
const records=new Map();
globalThis.localStorage={getItem:k=>records.get(k)||null,setItem:(k,v)=>records.set(k,v),removeItem:k=>records.delete(k)};
const {SaveSystem}=await import('../src/systems/SaveSystem.js');
const {ACHIEVEMENTS}=await import('../src/data/AchievementsData.js');
const {achievementGems}=await import('../src/data/GemEconomy.js');
const fresh=()=>{records.clear();return new SaveSystem();};
test('earned achievements wait for a deliberate claim and cannot pay twice after reload',()=>{
  const save=fresh();save.data.stats.totalFishCaught=1;save.checkAchievements();
  assert.equal(save.data.coins,0);assert.equal(save.data.gems,0);assert.equal(save.data.achievements.first_catch.claimed,false);
  assert.equal(typeof save.claimAchievement,'function');
  const reward=save.claimAchievement('first_catch');assert.equal(reward.gold,50);assert.equal(reward.gems,1);
  assert.equal(save.data.coins,50);assert.equal(save.data.gems,1);assert.equal(save.claimAchievement('first_catch'),false);
  save.load();assert.equal(save.claimAchievement('first_catch'),false);assert.equal(save.data.coins,50);assert.equal(save.data.gems,1);
  assert.equal(save.claimAchievement('made_up_reward'),false);assert.equal(save.claimAchievement('catch_1000'),false);
});
test('legacy paid achievements migrate as claimed while new unpaid records survive reload',()=>{
  const save=fresh(),legacy=save.getDefaultData();delete legacy.achievementClaimVersion;
  legacy.coins=1234;legacy.gems=9;legacy.achievements.first_catch={unlocked:true,unlockedAt:123};
  records.set(save.getActiveStorageKey(),JSON.stringify(legacy));save.load();
  assert.equal(save.data.achievements.first_catch.claimed,true);assert.equal(save.data.coins,1234);assert.equal(save.data.gems,9);
  assert.equal(save.claimAchievement('first_catch'),false);
  save.data.stats.totalFishCaught=50;save.checkAchievements();save.load();assert.equal(save.data.achievements.catch_50.claimed,false);
  assert.equal(save.claimAchievement('catch_50').gems,achievementGems(ACHIEVEMENTS.find(a=>a.id==='catch_50')));
});
test('every earned tier remains individually claimable even when a captain skips several targets',()=>{
  const save=fresh();save.data.stats.totalFishCaught=1000;save.checkAchievements();
  for(const id of ['first_catch','catch_50','catch_250','catch_1000']){assert.ok(save.claimAchievement(id));assert.equal(save.claimAchievement(id),false);}
});
test('recent companion achievements require a verified bond and keep their rewards pending',()=>{
  const save=fresh();save.companion={verified:false,state:{phase:'bonded',revealed:true,growthStage:3,shiny:true,loreRealms:[1,2,3,4,5,6,7]}};
  save.checkAchievements();assert.equal(save.isAchievementUnlocked('companion_eternal'),false);
  save.companion.verified=true;save.checkAchievements();
  for(const id of ['companion_bond','companion_awakened','companion_starbound','companion_eternal','companion_world','companion_shiny']){
    assert.equal(save.isAchievementUnlocked(id),true,id);assert.equal(save.data.achievements[id].claimed,false);
  }
  assert.equal(save.data.gems,0);
});
test('legacy Gems and claim markers are persisted together, without an intermediate replayable reward',()=>{
  const save=fresh(),legacy=save.getDefaultData();delete legacy.achievementClaimVersion;delete legacy.gemEconomyVersion;
  legacy.achievements.first_catch={unlocked:true,unlockedAt:123};records.set(save.getActiveStorageKey(),JSON.stringify(legacy));
  const write=localStorage.setItem,snapshots=[];localStorage.setItem=(key,value)=>{if(key===save.getActiveStorageKey())snapshots.push(JSON.parse(value));write(key,value);};
  try{save.load();assert.ok(snapshots.length);assert.ok(snapshots.every(snapshot=>snapshot.achievements.first_catch.claimed===true));assert.equal(save.data.gems,1);}finally{localStorage.setItem=write;}
});
test('the completed filter survives reload and never hides an earned unclaimed tier',async()=>{
  const {visibleAchievements}=await import('../src/ui/AchievementPanel.js');
  const save=fresh();save.data.stats.totalFishCaught=1000;save.checkAchievements();save.data.settings.hideCompletedAchievements=true;save.save();save.load();
  assert.equal(save.data.settings.hideCompletedAchievements,true);
  for(const id of ['first_catch','catch_50','catch_250','catch_1000']){assert.ok(visibleAchievements(save).some(a=>a.id===id));save.claimAchievement(id);}
  assert.ok(!visibleAchievements(save).some(a=>a.chainId==='catch_mastery'));
});
