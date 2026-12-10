import test from 'node:test';import assert from 'node:assert/strict';import {existsSync} from 'node:fs';
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
globalThis.window = {};
const [{Fish},{FISH_SPECIES},{Hook},{SaveSystem}]=await Promise.all([import('../src/entities/Fish.js'),import('../src/data/FishData.js'),import('../src/entities/Hook.js'),import('../src/systems/SaveSystem.js')]);
test('Cloudkissed fish are rare rolled specimens with a durable sale premium',()=>{
 const species=FISH_SPECIES.find(s=>s.zone===5&&!s.isLeviathan&&!s.isGodTier),random=Math.random;Math.random=()=>.5;
 try{const plain=new Fish(species,100,3000,{shinyChance:0,cloudChance:0}),cloud=new Fish(species,100,3000,{shinyChance:0,cloudChance:1});
 assert.equal(cloud.isCloudkissed,true);assert.equal(cloud.value,Math.round(plain.value*1.8));assert.match(cloud.name,/Cloudkissed/);
 const saved=new SaveSystem().createInventoryItem(cloud);assert.equal(saved.isCloudkissed,true);assert.equal(saved.cloudValueMultiplier,1.8);
 const other=new Fish(FISH_SPECIES.find(s=>s.zone===1),100,3000,{cloudChance:1});assert.ok(!other.isCloudkissed);
 }finally{Math.random=random;}
});
async function system(){assert.ok(existsSync(new URL('../src/systems/RealmEncounters.js',import.meta.url)),'realm encounter system exists');return import('../src/systems/RealmEncounters.js');}
const world=sea=>({currentSeaId:sea,worldWidth:800,worldHeight:700,surfaceY:220,entities:{fish:[]},skyEncounters:{trader:null},ufoState:{active:false}});
const hookAt=(x=400,y=2500)=>{const h=new Hook();Object.assign(h,{x,y,prevX:x,prevY:y,state:'REELING',shields:4});return h;};
test('magma gives a full warning, can be dodged, and clears only fish with one heavy hit',async()=>{
 const {RealmEncounters}=await system(),e=new RealmEncounters(()=>.4),w=world(6),h=hookAt();
 const fish=new Fish(FISH_SPECIES[0],h.x,h.y),treasure={isTreasure:true,hookTo(h,i){this.hookIndex=i;}};h.caughtItems=[fish,treasure];fish.hookTo(h,0);w.entities.fish=[fish];
 assert.ok(e.spawnGeyser(w,h));
 for(let i=0;i<25;i++){e.update(100,w,h,true);e.checkHook(h);}
 assert.equal(h.caughtItems.length,2);assert.equal(h.tookDamage,false);
 e.update(200,w,h,true);e.checkHook(h);assert.equal(h.caughtItems.length,1);assert.equal(h.caughtItems[0],treasure);assert.equal(treasure.hookIndex,0);assert.equal(h.shields,2);assert.equal(w.entities.fish.length,0);
 e.checkHook(h);assert.equal(h.shields,2,'one hit per eruption');
 const dodge=new RealmEncounters(()=>.4),safe=hookAt();dodge.spawnGeyser(w,safe);safe.x+=150;safe.prevX=safe.x;
 for(let i=0;i<40;i++){dodge.update(100,w,safe,true);dodge.checkHook(safe);}assert.equal(safe.tookDamage,false);
 assert.equal(dodge.spawnGeyser(world(2),safe),null);
});
test('Chronos rewinds a magma surge before the fish can be scorched',async()=>{
 const {RealmEncounters}=await system(),e=new RealmEncounters(()=>.4),w=world(6),h=hookAt(),save=new SaveSystem();
 save.data.upgrades.chronosFavor=1;h.applyUpgrades(save);h.shields=4;h.diveCombo=3;
 const fish=new Fish(FISH_SPECIES[0],h.x,h.y);h.caughtItems=[fish];fish.hookTo(h,0);w.entities.fish=[fish];
 e.spawnGeyser(w,h);for(let i=0;i<27;i++){e.update(100,w,h,true);e.checkHook(h);}
 assert.equal(h.caughtItems[0],fish);assert.equal(fish.state,'HOOKED');assert.equal(h.shields,4);assert.equal(h.tookDamage,false);assert.equal(h.diveCombo,3);
});

test('radiation affects proximity over time, preserves the haul and stays in the trench',async()=>{
 const {RealmEncounters}=await system(),e=new RealmEncounters(()=>0),w=world(2),h=hookAt();e.populate(w,500);
 assert.ok(e.barrels.length>0&&e.barrels.length<=2);const barrel=e.barrels[0];h.x=barrel.x+barrel.radius+30;h.prevX=h.x;h.y=barrel.y;h.prevY=h.y;
 for(let i=0;i<20;i++){e.update(100,w,h,true);e.checkHook(h);}assert.equal(h.tookDamage,false);
 const fish=new Fish(FISH_SPECIES[0],h.x,h.y);h.caughtItems=[fish];h.x=barrel.x;h.prevX=h.x;
 for(let i=0;i<4;i++){e.update(100,w,h,true);e.checkHook(h);}assert.equal(h.shields,3);assert.equal(h.caughtItems.length,1);
 e.populate(world(1),500);assert.equal(e.barrels.length,0);
});
test('Astral saucers abduct one free fish, preserve catches, and release targets on cancellation',async()=>{
 const {RealmEncounters}=await system(),e=new RealmEncounters(()=>0),w=world(3),h=hookAt(400,500);
 h.state='SURFACE_IDLE';const free=new Fish(FISH_SPECIES[0],400,500),caught=new Fish(FISH_SPECIES[0],420,500);free.x=400;free.y=500;caught.state='HOOKED';w.entities.fish=[free,caught];h.caughtItems=[caught];
 assert.ok(e.spawnAbduction(w,h));assert.equal(e.abduction.fish,free);
 for(let i=0;i<65;i++)e.update(100,w,h,true);
 assert.ok(!w.entities.fish.includes(free));assert.ok(w.entities.fish.includes(caught));assert.equal(h.caughtItems[0],caught);assert.equal(e.abduction,null);
 const again=new Fish(FISH_SPECIES[0],400,500);again.x=400;again.y=500;w.entities.fish.push(again);e.spawnAbduction(w,h);e.update(1700,w,h,true);e.reset(w);
 assert.equal(again.state,'SWIMMING');assert.equal(e.abduction,null);assert.equal(e.spawnAbduction(world(1),h),null);
});
test('cloud rarity has an exact two-percent boundary and reconstruction never reapplies its premium',async()=>{
 const {rollCloudkissed,applyCloudkissed,CLOUD_CHANCE}=await import('../src/systems/Cloudkissed.js');
 const {specimen}=await import('../src/ui/CatchCard.js');
 assert.equal(CLOUD_CHANCE,.02);
 const species=FISH_SPECIES.find(s=>s.id==='realm_5_cottoncloud_puffer'),f=new Fish(species,100,3000);
 assert.equal(rollCloudkissed(f,CLOUD_CHANCE,()=>.02),false);assert.equal(rollCloudkissed(f,CLOUD_CHANCE,()=>.0199),true);
 const premium=f.value;applyCloudkissed(f);assert.equal(f.value,premium);
 const item=new SaveSystem().createInventoryItem(f),restored=specimen(item,100,100);
 assert.equal(restored.isCloudkissed,true);assert.equal(restored.name,f.name);
 const {publicAquarium}=await import('../functions/aquarium.js');
 const exhibit=publicAquarium({inventory:[item],aquarium:{slottedItemIds:[item.instanceId]}},'CloudCaptain').items[0];
 assert.equal(exhibit.value,undefined,'private prices remain private');assert.equal(exhibit.isCloudkissed,undefined);
 assert.equal(specimen(exhibit,100,100).isCloudkissed,true,'other captains see the same cloud art');
 const god=new Fish({...species,isGodTier:true},100,3000,{cloudChance:1});assert.ok(!god.isCloudkissed);
});
test('rare event clocks pause and survive repopulation instead of rerolling every cast',async()=>{
 const {RealmEncounters}=await system(),e=new RealmEncounters(()=>0),w=world(6),h=hookAt();
 e.update(100,w,h,true);assert.ok(e.lavaDelay>479&&e.lavaDelay<=480);const remaining=e.lavaDelay;
 e.update(1000,w,h,false);assert.equal(e.lavaDelay,remaining);assert.equal(e.geyser,null);
 e.populate(w,500);assert.equal(e.lavaDelay,remaining);
 for(let i=0;i<479;i++)e.update(1000,w,h,true);assert.equal(e.geyser,null);
 e.update(1000,w,h,true);assert.equal(e.geyser.phase,'warning');
 const age=e.geyser.age;e.update(1000,w,h,false);assert.equal(e.geyser.age,age);e.checkHook(h);assert.equal(h.tookDamage,false);
 e.update(100,world(1),h,true);assert.equal(e.geyser,null);
});
test('barrel damage repeats slowly, preserves an unshielded haul and stops outside its radius',async()=>{
 const {RealmEncounters}=await system(),e=new RealmEncounters(()=>0),w=world(2),h=hookAt();e.populate(w,200);
 const b=e.barrels[0];Object.assign(h,{x:b.x,y:b.y,prevX:b.x,prevY:b.y,shields:1});
 const f=new Fish(FISH_SPECIES[0],h.x,h.y);h.caughtItems=[f];
 for(let i=0;i<4;i++){e.update(100,w,h,true);e.checkHook(h);h.hazardCooldown=Math.max(0,h.hazardCooldown-.1);}assert.equal(h.shields,0);
 h.tookDamage=false;for(let i=0;i<10;i++){e.update(100,w,h,true);e.checkHook(h);h.hazardCooldown=Math.max(0,h.hazardCooldown-.1);}assert.equal(h.tookDamage,false);
 for(let i=0;i<10;i++){e.update(100,w,h,true);e.checkHook(h);h.hazardCooldown=Math.max(0,h.hazardCooldown-.1);}assert.equal(h.tookDamage,true);assert.equal(h.caughtItems[0],f);
 h.x=b.x+b.radius+1;h.tookDamage=false;for(let i=0;i<30;i++){e.update(100,w,h,true);e.checkHook(h);}assert.equal(h.tookDamage,false);
});
test('catching a UFO target during approach cancels abduction and traders exclude abductors',async()=>{
 const {RealmEncounters}=await system(),e=new RealmEncounters(()=>0),w=world(3),h=hookAt(400,500);h.state='SURFACE_IDLE';
 const f=new Fish(FISH_SPECIES[0],400,500);f.x=400;f.y=500;w.entities.fish=[f];e.spawnAbduction(w,h);
 f.state='HOOKED';w.entities.fish=[];h.caughtItems=[f];e.update(100,w,h,true);assert.equal(e.abduction,null);assert.equal(h.caughtItems[0],f);
 f.state='SWIMMING';w.entities.fish=[f];w.skyEncounters.trader={active:true};assert.equal(e.spawnAbduction(w,h),null);
});
test('swept magma collision catches fast crossings, but inactive and wrong-realm events cannot hit',async()=>{
 const {RealmEncounters}=await system(),e=new RealmEncounters(()=>0),w=world(6),h=hookAt();e.spawnGeyser(w,h);
 for(let i=0;i<27;i++)e.update(100,w,h,true);
 h.prevX=300;h.x=500;e.checkHook(h);assert.equal(h.shields,2);
 e.reset(w);assert.equal(e.geyser,null);assert.equal(e.spawnGeyser(world(3),h),null);
});
