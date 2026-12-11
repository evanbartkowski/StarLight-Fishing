import test from 'node:test';import assert from 'node:assert/strict';
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const{SaveSystem}=await import('../src/systems/SaveSystem.js');
const{applyNarrativeWaters}=await import('../src/world/NarrativeWaters.js');
const world=realm=>({currentSeaId:realm,worldWidth:1000,surfaceY:220,pixelsPerMeter:15,boat:{x:500},entities:{fish:[],treasures:[]}});
test('ordinary manuscripts remain rare even after many unsuccessful dives',t=>{
 const save=new SaveSystem();save.data.stats.totalCasts=80;t.mock.method(Math,'random',()=>.15);
 const water=world(1);applyNarrativeWaters(water,save,500);assert.equal(water.entities.treasures.length,0,'there is no six-dive guarantee or common 15% roll');
});
test('each realm yields its own manuscripts below the surface and within line reach',t=>{
 t.mock.method(Math,'random',()=>0);
 for(let realm=1;realm<=7;realm++){
  const save=new SaveSystem();save.data.stats.totalCasts=100;const water=world(realm);applyNarrativeWaters(water,save,1800);
  const page=water.entities.treasures.find(p=>p.isSunkenPage);assert.ok(page,`realm ${realm}`);assert.equal(page.page.realmId,realm);assert.equal(page.foundRealmId,realm);
  assert.ok(page.foundDepth>=60,`page in realm ${realm} appeared in the surface band`);assert.ok(page.foundDepth<=1794);
 }
});
test('world refreshes and save reloads cannot reroll the same voyage',t=>{
 storage.clear();const save=new SaveSystem();save.data.stats.totalCasts=80;let roll=.99;t.mock.method(Math,'random',()=>roll);
 const water=world(2);applyNarrativeWaters(water,save,500);assert.equal(water.entities.treasures.length,0);
 save.save();save.load();roll=0;const refreshed=world(2);applyNarrativeWaters(refreshed,save,500);assert.equal(refreshed.entities.treasures.length,0);
 save.data.stats.totalCasts++;applyNarrativeWaters(refreshed,save,500);assert.equal(refreshed.entities.treasures.filter(p=>p.isSunkenPage).length,1);
});
test('a quiet tide never moves Issara’s Astral manuscript into the Shoals',t=>{
 t.mock.method(Math,'random',()=>.99);const save=new SaveSystem();Object.assign(save.data.npcMemories,{nights:2,wasNight:true});Object.assign(save.data.npcMemories.issara,{quietNight:2,letterPending:true});
 const water=world(1);applyNarrativeWaters(water,save,500);assert.equal(water.entities.treasures.length,0);
 const astral=world(3);applyNarrativeWaters(astral,save,500);const page=astral.entities.treasures.find(p=>p.pageId==='issara_unwritten_song');assert.ok(page);assert.ok(page.foundDepth>=100);
});
test('archival page tags remain unsellable even without an old nonSellable flag',()=>{
 const save=new SaveSystem();save.data.coins=50;save.data.inventory=[{instanceId:'legacy-page',isSunkenPage:true,type:'trinket',value:9999}];
 assert.equal(save.isItemSellable(save.data.inventory[0]),false);assert.equal(save.sellAllItems().count,0);assert.equal(save.data.coins,50);
});
test('a successful find survives reloading and does not bypass the collection cooldown in another realm',t=>{
 storage.clear();const save=new SaveSystem();save.data.stats.totalCasts=90;let roll=0;t.mock.method(Math,'random',()=>roll);
 const first=world(1);applyNarrativeWaters(first,save,500);const found=first.entities.treasures[0];assert.ok(found);
 save.save();save.load();roll=.99;const reloaded=world(1);applyNarrativeWaters(reloaded,save,500);
 assert.equal(reloaded.entities.treasures[0].pageId,found.pageId);assert.equal(reloaded.entities.treasures[0].foundDepth,found.foundDepth);
 save.keepSunkenPage(found);save.data.stats.totalCasts++;roll=0;const next=world(2);applyNarrativeWaters(next,save,500);assert.equal(next.entities.treasures.length,0);
});
