import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceFirstCast, nextVoyageObjective } from '../src/systems/VoyageGuidance.js';
import { shopInventory, shopRecommendation } from '../src/ui/ShopProgression.js';
const captain=(overrides={})=>({level:1,coins:80,gems:0,upgrades:{},journal:{},...overrides});
test('first cast advances on completed actions, tolerates an early catch and retries an empty haul',()=>{
 let step='cast';
 step=advanceFirstCast(step,'cast');assert.equal(step,'steer');
 assert.equal(advanceFirstCast(step,'reel'),'steer');
 step=advanceFirstCast(step,'steer');assert.equal(step,'catch');
 step=advanceFirstCast(step,'empty');assert.equal(step,'cast');
 step=advanceFirstCast(step,'catch');assert.equal(step,'reel');
 step=advanceFirstCast(step,'land');assert.equal(step,'sell');
 assert.equal(advanceFirstCast(step,'cast'),'sell','keeping the catch does not require catching it again');
 assert.equal(advanceFirstCast(step,'sell'),'done');
 assert.equal(advanceFirstCast('done','catch'),'done');
});
test('one objective connects the first line purchase with coastal discovery and never counts unknown journal ids',()=>{
 assert.equal(nextVoyageObjective(captain()).id,'first-line');
 assert.match(nextVoyageObjective(captain()).title,/130m/);
 const upgraded=captain({upgrades:{lineLength:1},journal:{nonexistent:{count:3}}});
 const discovery=nextVoyageObjective(upgraded);assert.equal(discovery.id,'coastal-species');assert.equal(discovery.current,0);assert.equal(discovery.target,3);
});
test('shop puts usable equipment before future tiers and distinguishes affordability from level locks',()=>{
 const early=shopInventory(captain());
 assert.deepEqual(early.available.map(x=>x.id),['lineLength','tackleBox']);
 assert.ok(early.locked.some(x=>x.id==='highTensionLine'));
 assert.equal(early.available[0].affordable,false);
 const funded=shopInventory(captain({coins:160}));assert.equal(funded.available[0].affordable,true);
 assert.match(shopRecommendation(captain()).title,/Reach 130m/);
 const veteran=shopInventory(captain({level:40,coins:100000}));assert.equal(veteran.locked.length,0);
 assert.ok(veteran.locked.every(upgrade=>upgrade.endgame));
 assert.equal(new Set([...veteran.available,...veteran.mastered].map(x=>x.id)).size,18);
 assert.ok(veteran.available.some(x=>x.id==='seabedTrapBait'), 'seabedTrapBait upgrade must appear in shop harbor group');
 assert.equal(shopInventory(captain({level:100})).locked.length,0);
});
