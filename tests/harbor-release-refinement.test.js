import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const {SaveSystem}=await import('../src/systems/SaveSystem.js');
const {renderAchievements}=await import('../src/ui/AchievementPanel.js');
const {QuestSystem}=await import('../src/systems/QuestSystem.js');
const {CavernSystem}=await import('../src/systems/CavernSystem.js');
const {generateCavern}=await import('../functions/shared/CavernModel.js');
const {FOSSIL_COLLECTIONS,REALM_FOSSILS}=await import('../src/data/Fossils.js');
const {renderProgressionShop}=await import('../src/ui/ShopProgression.js');
const {SANCTUARY_DECOR}=await import('../functions/shared/SanctuaryCatalog.js');
const {createSanctuary,unlockSanctuaryMilestones}=await import('../functions/shared/SanctuaryModel.js');

test('claimable achievements precede locked Grand and Seafaring cards without duplicates',()=>{
 const save=new SaveSystem();save.data.stats.totalTrapsHarvested=25;
 const html=renderAchievements(save),states=[...html.matchAll(/data-state="(\w+)"/g)].map(m=>m[1]);
 assert.equal(states[0],'ready');
 assert.ok(!states.slice(states.indexOf('locked')).includes('ready'));
 const ids=[...html.matchAll(/data-achievement="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
});
test('complete unclaimed quests rise to the top without changing the stored quest order',()=>{
 const save=new SaveSystem(),system=new QuestSystem(save);system.ensureActiveQuests();
 const active=save.data.quests.active;active.forEach(q=>{q.current=0;});active.at(-1).current=active.at(-1).target;
 const order=active.map(q=>q.id);assert.equal(system.getActiveQuests()[0].id,active.at(-1).id);assert.deepEqual(active.map(q=>q.id),order);
});
test('starter voyages stay in open water and natural caves leave a quiet dive between appearances',()=>{
 for(let seed=1;seed<=40;seed++){
  const save={data:{caverns:{seed,serial:0},hollow:{}},save(){}},system=new CavernSystem({});let installs=0;
  system.install=()=>{installs++;system.region={};};
  for(let i=0;i<12;i++)system.prepare(save,60);assert.equal(installs,0,'starter line has no natural caves');
 }
 const save={data:{caverns:{seed:17,serial:0},hollow:{}},save(){}},system=new CavernSystem({});let previous=false,count=0;
 system.install=()=>{system.region={};};
 for(let i=0;i<120;i++){system.prepare(save,500);const cave=!!system.region;if(i<2)assert.equal(cave,false);assert.ok(!(previous&&cave),'natural caves cannot appear on consecutive dives');previous=cave;if(cave)count++;}
 assert.ok(count>=10&&count<=40,'natural caves still occur sometimes');
});
test('natural cave entrance clearance puts the cave below the opening water',()=>{
 for(const depth of [120,350,1200,3000])for(let seed=1;seed<=25;seed++){
  const cave=generateCavern(seed,{lineDepth:depth,minTopMeters:55});assert.ok(cave.topMeters>=55);assert.ok(cave.bottomMeters<=depth);
 }
});
test('most realm fossil collections take three or four finds while historical IDs remain distinct',()=>{
 assert.ok(FOSSIL_COLLECTIONS.filter(c=>c.fossilIds.length>=3).length>=10);
 assert.equal(new Set(REALM_FOSSILS.map(f=>f.id)).size,REALM_FOSSILS.length);
 for(let realm=1;realm<=7;realm++)for(let slot=1;slot<=4;slot++)assert.ok(REALM_FOSSILS.some(f=>f.id===`fossil_realm_${realm}_${slot}`));
 const save=new SaveSystem();save.data.fossilCollectionsRewarded.tidal_ancestors=true;assert.ok(save.getCompletedFossilCollectionsCount()>=1,'previously earned museum completion remains earned');
 for(const collection of FOSSIL_COLLECTIONS)assert.deepEqual(SANCTUARY_DECOR[collection.exhibitId].fossilIds,collection.fossilIds,'museum and fishing use the same collection requirements');
});
test('the simplified shop has no search or category tabs and keeps prices as art and values',()=>{
 const html=renderProgressionShop(new SaveSystem());
 assert.ok(!/shop-search|data-shop-filter|Find equipment/.test(html));
 assert.match(html,/>Visit the Gem Store<\/button>/);assert.ok(!/<small>Gold<\/small>|<small>Gems<\/small>/.test(html));
 assert.match(html,/shop-upgrades/);
});
test('museum additions gate new exhibits but preserve already rewarded collections',()=>{
 const snapshot={fossils:{fossil_realm_1_1:{count:1},fossil_realm_1_2:{count:1}}},state=createSanctuary(snapshot,1000);
 unlockSanctuaryMilestones(snapshot,state);assert.ok(!state.ownedDecor.fossil_col_tidal_ancestors);
 snapshot.fossilCollectionsRewarded={tidal_ancestors:true};unlockSanctuaryMilestones(snapshot,state);assert.equal(state.ownedDecor.fossil_col_tidal_ancestors,1);
});
