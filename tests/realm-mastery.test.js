import test from 'node:test';
import assert from 'node:assert/strict';
const storage=new Map();globalThis.localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)};
const {SaveSystem}=await import('../src/systems/SaveSystem.js');
const {ZONE_ALMANAC_DATA}=await import('../src/data/almanac.config.js');
const {ChatManager}=await import('../src/systems/ChatManager.js');
const {Hook}=await import('../src/entities/Hook.js');
const fill=(save,realm,exceptLast=false)=>{const ids=ZONE_ALMANAC_DATA[`sea_${realm}`].speciesIds;for(const id of exceptLast?ids.slice(0,-1):ids)save.data.journal[id]={count:1};return ids.at(-1);};
test('the final distinct species awards one permanent perk and queues one cinematic per realm',()=>{
 for(let realm=1;realm<=7;realm++){
  const save=new SaveSystem(),last=fill(save,realm,true);assert.equal(typeof save.reconcileRealmMastery,'function');
  save.reconcileRealmMastery();assert.equal(save.data.realmMastery[realm],undefined);
  save.recordCatchItem({speciesId:last,name:'Final specimen',rarity:'common',size:20,weight:1});
  const perk=ZONE_ALMANAC_DATA[`sea_${realm}`].perk;assert.equal(save.hasZonePerk(perk.id),true);assert.equal(save.data.realmMastery[realm].pending,true);
  const before=JSON.stringify(save.data.realmMastery);save.reconcileRealmMastery();assert.equal(JSON.stringify(save.data.realmMastery),before);
  assert.equal(save.claimRealmCinematic(realm),true);assert.equal(save.claimRealmCinematic(realm),false);assert.equal(save.data.realmMastery[realm].pending,false);
 }
});
test('pending ceremonies survive reload and a playback receipt prevents refresh from repeating them',()=>{
 const save=new SaveSystem();fill(save,4);assert.equal(typeof save.reconcileRealmMastery,'function');save.reconcileRealmMastery();save.save();
 const loaded=new SaveSystem();loaded.load();assert.equal(loaded.data.realmMastery[4].pending,true);
 loaded.claimRealmCinematic(4);loaded.load();assert.equal(loaded.data.realmMastery[4].pending,false);assert.equal(loaded.hasZonePerk('atlantis_fortune'),true);
});
test('legacy claimed perks are preserved without replaying seven old ceremonies',()=>{
 const save=new SaveSystem(),perk=ZONE_ALMANAC_DATA.sea_2.perk.id;fill(save,2);save.data.zonePerks[perk]=true;
 delete save.data.realmMastery;save.save();save.load();assert.equal(typeof save.reconcileRealmMastery,'function');
 assert.equal(save.data.realmMastery[2].pending,false);assert.equal(save.hasZonePerk(perk),true);
});
test('realm previews are developer-only, stay local, and never mutate progression or grant rewards',async()=>{
 const save=new SaveSystem(),client=new ChatManager(save),before=JSON.stringify(save.data);let calls=[];
 client.loadBackend=()=>{throw Error('Previews must never publish to Fleet Radio');};client.onRealmPreview=id=>{calls.push(id);return true;};
 client.developerCommandsEnabled=false;let result=await client.sendMessage('/realm1');assert.equal(result.command,'realm-preview');assert.equal(result.success,false);assert.equal(calls.length,0);
 client.developerCommandsEnabled=true;for(let id=1;id<=7;id++){result=await client.sendMessage(` /REALM${id} `);assert.equal(result.success,true);}
 assert.deepEqual(calls,[1,2,3,4,5,6,7]);assert.equal(JSON.stringify(save.data),before);
 assert.equal((await client.sendMessage('/realm8')).success,false);assert.equal((await client.sendMessage('/realm1 extra')).success,false);
});
test('awarded reel and agility perks are derived once and sale perks follow the catch origin',()=>{
 const save=new SaveSystem();save.data.zonePerks=Object.fromEntries(Array.from({length:7},(_,i)=>[ZONE_ALMANAC_DATA[`sea_${i+1}`].perk.id,true]));
 const hook=new Hook();hook.applyUpgrades(save);assert.equal(hook.reelSpeed,1.15);assert.equal(hook.agility,1.25);hook.applyUpgrades(save);assert.equal(hook.reelSpeed,1.15);
 assert.equal(typeof save.getRealmSaleMultiplier,'function');
 assert.equal(save.getRealmSaleMultiplier({zone:4,category:'treasure',name:'Ancient Astrolabe'}),1.3);
 assert.equal(save.getRealmSaleMultiplier({zone:4,type:'fish',name:'Ordinary Bream'}),1);
 assert.equal(save.getRealmSaleMultiplier({zone:6,type:'fish'}),1.35);assert.equal(save.getRealmSaleMultiplier({zone:6,category:'treasure',name:'Obsidian Geode'}),1.35);
 assert.equal(save.getRealmSaleMultiplier({zone:7,type:'fish'}),1.5);
 const item=save.addItemToInventory({zone:7,type:'fish',value:100,name:'Void catch'});assert.equal(save.sellInventoryItem(item.instanceId).gold,150);
});
test('glow, tension and hooked-fish time perks use their advertised modifiers',async()=>{
 const{realmPerkBonuses}=await import('../src/systems/RealmMastery.js'),{rollCatchTraits}=await import('../src/systems/CatchTraits.js');
 const save=new SaveSystem();save.data.zonePerks={swamp_immunity:true,astral_grace:true,chrono_mastery:true};
 const deep=realmPerkBonuses(save,2);assert.equal(deep.shiny,1.25);assert.equal(deep.glowMutationBoost,.25);assert.equal(deep.pressure,.65);
 assert.equal(realmPerkBonuses(save,7).chronoDilation,.65);assert.equal(realmPerkBonuses(save,1).shiny,1);
 const rolls=()=>{let i=0;return()=>i++===0?.5:.016;};assert.equal(rollCatchTraits(rolls()).mutation,'Albino');assert.equal(rollCatchTraits(rolls(),{glowBoost:.25}).mutation,'Bioluminescent');
});
test('launching the game cannot consume a ceremony before its dialog is allowed to open',async()=>{
 const{UIManager}=await import('../src/ui/UIManager.js');const save=new SaveSystem();fill(save,1);save.reconcileRealmMastery();
 const ui=Object.create(UIManager.prototype);ui.saveSystem=save;ui._launchingGame=true;
 assert.equal(ui.tryAutomaticRealmCinematic(),false);assert.equal(save.data.realmMastery[1].pending,true);
});
