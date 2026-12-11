import test from 'node:test';
import assert from 'node:assert/strict';
import {ROD_SKINS} from '../src/data/CustomizationData.js';

const storage=new Map();
globalThis.localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)};
const {SaveSystem}=await import('../src/systems/SaveSystem.js');
const profile=await import('../src/ui/CaptainProfile.js'),publicProfile=await import('../src/ui/PremiumProfile.js');
function fresh(){storage.clear();const save=new SaveSystem();save.save();return save;}

test('new level-gated vessels and newly owned equipment create persistent review notices',()=>{
 const save=fresh();save.data.level=2;save.save();
 assert.ok(save.data.progressionNotices?.unseen.includes('available:boatVessel:1'));
 const rod=Object.keys(ROD_SKINS).find(id=>id!=='classic');save.data.ownedRodSkins.push(rod);save.save();
 assert.ok(save.data.progressionNotices.unseen.includes('rod:'+rod));
 const restored=new SaveSystem();restored.load();assert.ok(restored.data.progressionNotices.unseen.includes('rod:'+rod));
 assert.equal(typeof restored.markProgressionSeen,'function');restored.markProgressionSeen(['rod:'+rod]);restored.save();
 const again=new SaveSystem();again.load();assert.ok(!again.data.progressionNotices.unseen.includes('rod:'+rod));assert.ok(again.data.progressionNotices.unseen.includes('available:boatVessel:1'));
 again.save();assert.ok(!again.data.progressionNotices.unseen.includes('rod:'+rod));
});

test('old captains keep equipped borders and equipment without a flood of old unlock notices',()=>{
 const save=fresh(),raw=save.data;delete raw.progressionNotices;delete raw.profileCosmetics;raw.profileCustomization={border:'aurora'};raw.level=50;raw.ownedBoatHulls.push('viking');localStorage.setItem(save.getActiveStorageKey(),JSON.stringify(raw));
 const restored=new SaveSystem();restored.load();restored.save();
 assert.ok(restored.data.profileCosmetics?.includes('aurora'));assert.equal(restored.data.profileCustomization.border,'aurora');assert.deepEqual(restored.data.progressionNotices?.unseen,[]);
 restored.data.ownedBoatHulls.push('pirate');restored.save();assert.ok(restored.data.progressionNotices.unseen.includes('hull:pirate'));
});

test('desirable profile cosmetics are earned, cannot be equipped while locked, and remain unlocked',()=>{
 const save=fresh();assert.ok(!save.data.profileCosmetics?.includes('aurora'));
 assert.equal(typeof save.setProfileCosmetic,'function');assert.equal(save.setProfileCosmetic('border','aurora'),false);
 save.data.stats.totalFishCaught=100;save.data.stats.totalCratesOpened=25;save.data.dailyLogin.totalClaims=7;save.save();
 for(const id of ['silver','chart-of-stars','tideglass-vault','seven-tides'])assert.ok(save.data.profileCosmetics.includes(id),id+' milestone');
 assert.equal(save.setProfileCosmetic('background','chart-of-stars'),true);assert.equal(save.data.profileCustomization.background,'chart-of-stars');
 save.data.stats.totalFishCaught=0;save.save();assert.ok(save.data.profileCosmetics.includes('chart-of-stars'));assert.ok(!save.data.profileCosmetics.includes('aurora'));
});
test('existing captains are notified about newly introduced earned cosmetics without old equipment alerts',()=>{
 const save=fresh(),raw=save.data;delete raw.progressionNotices;delete raw.profileCosmetics;raw.level=30;raw.stats.totalFishCaught=100;localStorage.setItem(save.getActiveStorageKey(),JSON.stringify(raw));
 const restored=new SaveSystem();restored.load();restored.save();
 assert.deepEqual(restored.data.progressionNotices.unseen.sort(),['profile:chart-of-stars','profile:silver']);
});
test('achievement and seasonal profile rewards stay earned after the event ends',async()=>{
 const {reconcileProfileCosmetics}=await import('../functions/shared/ProfileCosmetics.js');
 const d={achievements:{aquarium_legends:{unlocked:true}},profileEvents:{winter:true}};reconcileProfileCosmetics(d);
 assert.ok(d.profileCosmetics.includes('keeper-of-wonders'));assert.ok(d.profileCosmetics.includes('winter-lanterns'));
 d.profileEvents={};d.achievements={};reconcileProfileCosmetics(d);assert.ok(d.profileCosmetics.includes('winter-lanterns'));assert.ok(d.profileCosmetics.includes('keeper-of-wonders'));
});

test('stat prestige uses thresholds specific to the statistic and bounds invalid values',()=>{
 assert.equal(typeof profile.statPrestige,'function');
 assert.notEqual(profile.statPrestige('totalGoldEarned',1000),profile.statPrestige('mythicsCaught',1000));
 assert.equal(profile.statPrestige('totalFishCaught',Infinity),0);assert.equal(profile.statPrestige('totalFishCaught',-1),0);
 assert.equal(profile.statPrestige('totalFishCaught',100000),5);assert.equal(profile.statPrestige('seasExplored',7),5);
});

test('scoreboard custom scenery replaces rank scenery while uncustomized ranks stay intact',()=>{
 assert.equal(typeof publicProfile.scoreboardCosmeticsMarkup,'function');
 assert.equal(publicProfile.scoreboardCosmeticsMarkup({username:'Plain'}).customBackground,false);
 const custom=publicProfile.scoreboardCosmeticsMarkup({username:'Captain <Moon>',profileAppearance:{background:'chart-of-stars',borderStyle:'silver'}});
 assert.equal(custom.customBackground,true);assert.ok(custom.markup.includes('chart-of-stars'));assert.ok(!custom.markup.includes('Captain <Moon>'));
});
