import test from 'node:test';
import assert from 'node:assert/strict';
import {OceanOptics,opticalState} from '../src/rendering/OceanOptics.js';
import {drawSalpChain,drawTrenchTardigrade} from '../src/rendering/TrenchInvertebrateArt.js';
import {drawMermaid} from '../src/rendering/MermaidArtwork.js';
import {MERMAID_DESIGNS} from '../src/data/MermaidDesigns.js';
import {handleConstellationClick,getConstellationScreenCoords} from '../src/systems/EasterEggs.js';
import {CEREMONY_MUSIC} from '../src/data/RealmCeremonyMusic.js';
test('calm weather and ordinary rain have no thermocline drawing or reactive hook foam',()=>{
 const o=new OceanOptics(),world={currentSeaId:1,surfaceY:220},cycle={timer:100,cycleDuration:600,weather:'CLEAR',getGlobalEvent:()=>null};
 o.update(world,16,{y:200,state:'CASTING'},cycle);o.update(world,16,{y:225,state:'DESCENDING'},cycle);assert.equal(o.dramaticWater,false);assert.equal(o.bursts.length,0);
 const drawing=new Proxy({},{get:()=>()=>{throw Error('Calm water drew a thermocline');}});o.drawThermoclines(drawing,world,0,800);
 o.state=opticalState({weather:'RAIN'});assert.equal(o.dramaticWater,false);
 cycle.getGlobalEvent=()=>({active:true,id:'abyssal_storm'});o.update(world,16,{y:210,state:'CASTING'},cycle);o.update(world,16,{y:225,state:'DESCENDING'},cycle);assert.equal(o.dramaticWater,true);assert.equal(o.bursts.length,1);
});
test('all seven star targets complete one reward and leave time to enjoy the finished constellation',()=>{
 const state={active:true,alpha:1,clicked:new Set(),remainingSec:1};const pts=getConstellationScreenCoords(390,220,0);let rewards=0;
 for(const p of pts){const result=handleConstellationClick(state,p.x,p.y,390,220,0);if(result.completed&&result.wasNew)rewards++;}
 assert.equal(rewards,1);assert.equal(state.solved,true);assert.ok(state.remainingSec>=12);assert.equal(state.revealAge,0);assert.equal(handleConstellationClick(state,pts[0].x,pts[0].y,390,220,0).hit,false);
});
test('art remains finite and restores the canvas stack across animation poses and all saved mermaid designs',()=>{
 let depth=0;const gradient={addColorStop(){}};
 const c=new Proxy({save(){depth++;},restore(){depth--;assert.ok(depth>=0);},createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>k in o?o[k]:(...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n));}});
 for(const t of [0,.7,2.4,10]){drawSalpChain(c,t);assert.equal(depth,0);drawTrenchTardigrade(c,t);assert.equal(depth,0);for(const id of Object.keys(MERMAID_DESIGNS)){drawMermaid(c,{id,shape:'mermaid'},t,{hairColor:'#bd90b2'});assert.equal(depth,0,id);}}
});
test('realm finales have distinct instrumental identities, melodies, and tempos',()=>{
 const scores=Object.values(CEREMONY_MUSIC);assert.equal(scores.length,7);assert.equal(new Set(scores.map(s=>[s.solo,s.arp,s.strings,s.bass,s.choir].join(':'))).size,7);assert.equal(new Set(scores.map(s=>s.bpm)).size,7);assert.equal(new Set(scores.map(s=>s.melody.join(':'))).size,7);
});
