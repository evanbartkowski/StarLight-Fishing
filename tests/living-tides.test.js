import test from 'node:test';import assert from 'node:assert/strict';
import {REALM_CINEMATICS} from '../src/data/RealmCinematics.js';
import * as behavior from '../src/rendering/SanctuaryFishBehavior.js';
import * as water from '../src/rendering/SanctuaryWater.js';
import {DriftItemManager} from '../src/entities/DriftItems.js';
test('all seven ceremonies hold their opening long enough to read and preserve a full perk reveal',()=>{for(const c of Object.values(REALM_CINEMATICS)){assert.ok(c.duration<=18);assert.ok(c.titleFadeAt>=8);assert.ok(c.revealAt>=9&&c.revealAt<=10);assert.ok(c.titleFadeAt+1<c.revealAt);assert.ok(c.duration-c.revealAt>=6);}});
test('aquarium daylight blends continuously through dawn, noon, sunset and midnight',()=>{
 assert.equal(typeof water.aquariumDaylight,'function');const cycle=720000;
 const night=water.aquariumDaylight(0),day=water.aquariumDaylight(cycle*.5),sunset=water.aquariumDaylight(cycle*.75);
 assert.ok(night.night>.9);assert.ok(day.night<.1);assert.notDeepEqual(day.water,sunset.water);
 const a=water.aquariumDaylight(cycle-1),b=water.aquariumDaylight(cycle+1);assert.ok(Math.abs(a.night-b.night)<.001);assert.ok(a.water.every((value,i)=>Math.abs(value-b.water[i])<1));
});
test('species have distinct movement repertoires and true resting speeds',()=>{
 assert.equal(typeof behavior.fishBehaviorProfile,'function');
 const actors=['seahorse','jellyfish','tuna','ray'].map((shape,i)=>({id:String(i),x:300,y:200,vx:5,vy:0,item:{speciesId:shape},fish:{species:{id:shape,shape}},nextBehaviorAt:0}));
 const profiles=actors.map(a=>behavior.fishBehaviorProfile(a));assert.equal(new Set(profiles.map(p=>p.family)).size,4);assert.ok(profiles[0].kinds.includes('rest'));assert.ok(profiles[2].kinds.includes('burst'));
 actors[0].behavior={kind:'rest',start:0,until:10,seed:0};const rest=behavior.fishBehavior(actors[0],actors,5,800,500,{placements:[]});assert.ok(rest.speedScale<.3);
 const feeding=behavior.fishBehavior(actors[0],actors,6,800,500,{feeding:true});assert.equal(actors[0].behavior,null);assert.ok(feeding.speedScale>=1);
});
test('surface poems have a longer quiet interval and no longer dominate drift discoveries',()=>{
 const drift=new DriftItemManager(800,220,{random:()=>.4});assert.ok(drift.spawnTimer>=90);drift.spawnTimer=0;drift.update(16,220,true);assert.equal(drift.items[0].type,'driftwood');assert.ok(drift.spawnTimer>=150);
});
