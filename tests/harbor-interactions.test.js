import test from 'node:test';
import assert from 'node:assert/strict';
import * as memory from '../src/systems/NPCMemory.js';
import {WorldCycle} from '../src/systems/WorldCycle.js';
import {NPC_DEFINITIONS,scaleNPCOptions} from '../src/systems/NPCSystem.js';
import * as easter from '../src/systems/EasterEggs.js';

test('Alden remembers old charts, but only a fresh personal survey draws a water marker',()=>{
 const now=Date.now(),mark={realmId:1,depth:38,visited:false};
 const save={data:{npcMemories:memory.normalizeNPCMemories({alden:{mark}})}};
 assert.equal(typeof memory.activeAldenMark,'function');
 assert.equal(memory.activeAldenMark(save,1,now),null,'legacy chart has no active encounter');
 Object.assign(mark,{source:'alden-survey',issuedAt:now,expiresAt:now+300000});
 save.data.npcMemories=memory.normalizeNPCMemories({alden:{mark}});
 assert.equal(memory.activeAldenMark(save,1,now+1)?.depth,38);
 assert.equal(memory.activeAldenMark(save,2,now+1),null);
 assert.equal(memory.activeAldenMark(save,1,now+300001),null);
 save.data.buffs={cartographerMark:now+600000};
 assert.equal(memory.activeAldenMark(save,1,now+300001),null,'an unrelated chart buff cannot reactivate Alden');
 assert.equal(save.data.npcMemories.alden.mark.depth,38,'greeting still remembers the chart');
 save.data.npcMemories.alden.mark.visited=true;
 assert.equal(memory.activeAldenMark(save,1,now+1),null);
});
test('only successfully accepting Alden creates a timed survey, and reload preserves it',()=>{
 const save={data:{level:1,currentSea:1,upgrades:{},npcMemories:memory.normalizeNPCMemories()},getUpgradeLevel:()=>0,getCurrentSea:()=>1,addXp:()=>{},addBuff:()=>{},save:()=>{}};
 const npc=scaleNPCOptions(NPC_DEFINITIONS.find(n=>n.id==='wayward_cartographer'),save);
 assert.equal(save.data.npcMemories.alden.mark,null,'opening a greeting must not activate a survey');
 npc.options.find(o=>o.id==='trade_fossil_notes').action(save);
 const mark=save.data.npcMemories.alden.mark;
 assert.equal(mark.source,'alden-survey');assert.equal(mark.expiresAt-mark.issuedAt,300000);
 save.data.npcMemories=memory.normalizeNPCMemories(JSON.parse(JSON.stringify(save.data.npcMemories)));
 assert.equal(memory.activeAldenMark(save,1)?.depth,mark.depth);
});
function weatherContext(){const segments=[];let from;const ctx=new Proxy({segments,moveTo:(...p)=>{from=p;},lineTo:(...p)=>segments.push([from,p]),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});return ctx;}
test('rain stops at the sea surface, including a streak that straddles the waterline',()=>{
 const c=new WorldCycle();c.weather='RAIN';c.weatherMix.RAIN=1;c.weatherMix.CLEAR=0;c.rainDrops=[{x:100,y:216,len:25,speed:500}];
 const ctx=weatherContext();c.renderWeatherEffects(ctx,0,390,844,220);
 assert.ok(ctx.segments.length>0);
 assert.ok(ctx.segments.every(([,end])=>end[1]<=220),'rain endpoints must stay above water');
 const under=weatherContext();c.renderWeatherEffects(under,240,390,844,220);
 assert.equal(under.segments.length,0,'a submerged camera cannot see falling rain');
});
test('inactive rain never renders stale particles and clears them on the next update',()=>{
 const c=new WorldCycle();c.weather='CLEAR';c.rainDrops=[{x:100,y:216,len:25,speed:500}];
 const ctx=weatherContext();c.renderWeatherEffects(ctx,0,390,844,220);
 assert.equal(ctx.segments.length,0);
 c.update(0,390,220);assert.equal(c.rainDrops.length,0);
});
test('each protest school gets three different signs from a varied randomized pool',()=>{
 assert.ok(easter.UNION_SIGNS.length>=30);
 assert.equal(typeof easter.pickUnionSigns,'function');
 for(const roll of [0,.1,.5,.9,.999]){
  const signs=easter.pickUnionSigns(3,()=>roll);assert.equal(signs.length,3);assert.equal(new Set(signs).size,3);
  assert.ok(signs.every(s=>easter.UNION_SIGNS.includes(s)));
 }
 assert.notDeepEqual(easter.pickUnionSigns(3,()=>.1),easter.pickUnionSigns(3,()=>.9));
});
test('long protest jokes fit a bounded placard without losing their text',()=>{
 assert.equal(typeof easter.wrapProtestSign,'function');
 for(const text of easter.UNION_SIGNS){
  const lines=easter.wrapProtestSign(text,s=>s.length*4.5);
  assert.equal(lines.join(' '),text);assert.ok(lines.every(line=>line.length*4.5<=116));assert.ok(lines.length<=4);
 }
});
