import test from 'node:test';
import assert from 'node:assert/strict';
import {NPC_DEFINITIONS,scaleNPCOptions,NPCSystem} from '../src/systems/NPCSystem.js';
import {advanceNPCNight,dismissRememberedNPC,isQuietTide,recordNPCDive} from '../src/systems/NPCMemory.js';
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
const{SaveSystem}=await import('../src/systems/SaveSystem.js');
const{accountManager}=await import('../src/systems/AccountManager.js');
function fresh(){storage.clear();accountManager.activeUser=null;return new SaveSystem();}
const npc=(id,s)=>scaleNPCOptions(NPC_DEFINITIONS.find(n=>n.id===id),s);

test('Mara receives one explicitly offered fish, remembers its name after reload, and protects locked fish',()=>{
 const s=fresh();s.data.inventory=[{instanceId:'gift',type:'fish',name:'Moonlit Koi',caughtAt:1},{instanceId:'keep',type:'fish',name:'Beloved Ray',isLocked:true,caughtAt:2}];
 const offer=npc('harbor_cook',s).options.find(o=>o.id==='give_fish');assert.match(offer.label,/Moonlit Koi/);assert.equal(offer.action(s).success,true);
 assert.deepEqual(s.getInventory().map(f=>f.instanceId),['keep']);s.load();assert.match(npc('harbor_cook',s).greeting,/Moonlit Koi/);
 assert.equal(npc('harbor_cook',s).options.find(o=>o.id==='give_fish').disabled,true);
});
test('Curtis closes a paid debt, does not charge twice, and opens one fresh debt after a skipped crossing',()=>{
 const s=fresh();s.data.coins=400;s.data.level=40;const pay=()=>npc('ghost_smuggler',s).options.find(o=>o.id==='pay_toll').action(s);
 assert.equal(pay().success,true);assert.equal(s.data.coins,325);assert.equal(s.data.npcMemories.curtis.debt,0);
 pay();assert.equal(s.data.coins,325);assert.match(npc('ghost_smuggler',s).greeting,/Paid in full/);
 dismissRememberedNPC(s,'ghost_smuggler');dismissRememberedNPC(s,'ghost_smuggler');s.load();assert.equal(s.data.npcMemories.curtis.debt,75);pay();assert.equal(s.data.coins,250);
 s.data.coins=0;dismissRememberedNPC(s,'ghost_smuggler');assert.equal(pay().success,false);assert.equal(s.data.npcMemories.curtis.debt,75);
});
test('an Issara refusal changes the following night once and survives a reload',()=>{
 const s=fresh();advanceNPCNight(s,false);dismissRememberedNPC(s,'blind_siren');assert.equal(isQuietTide(s),false);
 assert.equal(advanceNPCNight(s,true).quiet,true);s.load();assert.equal(isQuietTide(s),true);
 assert.equal(advanceNPCNight(s,true).quiet,false);advanceNPCNight(s,false);advanceNPCNight(s,true);assert.equal(isQuietTide(s),false);
 assert.match(npc('blind_siren',s).greeting,/remember/);
});
test('Alden remembers his actual sounding and Nell acknowledges a checked, incorrect tip',()=>{
 const s=fresh();npc('wayward_cartographer',s).options.find(o=>o.id==='trade_fossil_notes').action(s);
 const mark=s.data.npcMemories.alden.mark;assert.ok(mark.depth>0&&mark.depth<=60);assert.match(npc('wayward_cartographer',s).greeting,new RegExp(mark.depth+'m'));
 const random=Math.random;Math.random=()=>.1;
 try{npc('tide_researcher',s).options.find(o=>o.id==='research_advice').action(s);}finally{Math.random=random;}
 const tip=s.data.npcMemories.nell.tip;assert.equal(tip.wrong,true);recordNPCDive(s,tip.depth,1);s.load();assert.match(npc('tide_researcher',s).greeting,/apology/);
});
test('closing an NPC through the UI invokes its remembered refusal exactly once',()=>{
 const s=fresh();let dismiss;
 const ui={activeModal:null,showNPCModal(n,choose,leave){this.activeModal='npc_encounter';dismiss=leave;}};
 const director=new NPCSystem(s,null,ui);director.triggerEncounter(NPC_DEFINITIONS.find(n=>n.id==='blind_siren'));
 assert.equal(typeof dismiss,'function');dismiss();dismiss();assert.equal(s.data.npcMemories.issara.refusals,1);assert.equal(director.activeEncounter,null);
});
test('the quiet-night clock is saved with its consequence rather than reverting to the previous daylight on refresh',()=>{
 const s=fresh();advanceNPCNight(s,false);dismissRememberedNPC(s,'blind_siren');
 const cycle={timer:500,getTimeOfDay:()=> 'NIGHT'},director=new NPCSystem(s,null,null,{cycle});director.update(0);s.load();
 assert.equal(s.data.worldTime,500);assert.equal(isQuietTide(s),true);
 const nights=s.data.npcMemories.nights;director.update(0);assert.equal(s.data.npcMemories.nights,nights);
});

test('accepting a sounding or survey in the popup keeps the current sea intact',()=>{
 const s=fresh();
 let choose,refreshes=0,closed=0;
 const world={populateWorld(){refreshes++;}};
 const ui={showNPCModal(n,select){choose=id=>select(n.options.find(o=>o.id===id));},showToast(){},closeModal(){closed++;}};
 const director=new NPCSystem(s,null,ui,{world});
 for(const [who,action] of [['wayward_cartographer','trade_fossil_notes'],['tide_researcher','research_advice']]){
  director.triggerEncounter(NPC_DEFINITIONS.find(n=>n.id===who));
  choose(action);
 }
 assert.equal(closed,2);
 assert.ok(s.data.npcMemories.alden.mark && s.data.npcMemories.nell.tip);
 assert.ok(s.hasActiveBuff('cartographerMark'));
 assert.equal(refreshes,0);
});
