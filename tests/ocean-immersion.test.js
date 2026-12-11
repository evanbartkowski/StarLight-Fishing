import test from 'node:test';
import assert from 'node:assert/strict';
import * as optics from '../src/rendering/OceanOptics.js';
import * as life from '../src/rendering/CreatureRadiance.js';
import * as cards from '../src/ui/CatchCardProfile.js';
import * as hazards from '../src/rendering/HazardIntent.js';

test('storms amplify visual chop without changing the still water datum',()=>{
 assert.equal(typeof optics.surfaceChop,'function');
 let calm=0,storm=0;
 for(let x=0;x<500;x+=7){calm+=Math.abs(optics.surfaceChop(x,5,0));storm+=Math.abs(optics.surfaceChop(x,5,1));}
 assert.ok(storm>calm*1.25);assert.ok(Number.isFinite(optics.surfaceChop(0,0,1)));
});
test('water events retain separate lighting identities and depth visibility stays bounded',()=>{
 assert.equal(typeof optics.opticalState,'function');
 const base={timer:450,cycleDuration:600,weather:'CLEAR',event:null};
 const night=optics.opticalState(base),blood=optics.opticalState({...base,event:'blood_moon'}),aurora=optics.opticalState({...base,event:'aurora_borealis'});
 assert.ok(night.night>.5);assert.equal(blood.blood,1);assert.equal(aurora.aurora,1);
 assert.equal(optics.opticalState({...base,event:'abyssal_storm'}).storm,1);
 for(const depth of [-20,0,300,1800,99999]){const state=optics.depthOptics(depth,1);assert.ok(state.pressure>=0&&state.pressure<=1);assert.ok(state.visibility>=.2&&state.visibility<=1);}
 assert.ok(optics.depthOptics(2400,1).visibility<optics.depthOptics(50,1).visibility);
});
test('lures flash intermittently and reduced motion keeps a steady readable light',()=>{
 assert.equal(typeof life.lureIntensity,'function');
 const values=Array.from({length:160},(_,i)=>life.lureIntensity(i*.1,0,false));
 assert.ok(Math.max(...values)>.85);assert.ok(Math.min(...values)<.3);
 assert.equal(life.lureIntensity(0,0,true),life.lureIntensity(6,0,true));
});
test('albino genetics, pearl traits and legacy mutations have ruby eyes without a cast shadow',()=>{
 assert.equal(typeof life.creatureAppearance,'function');
 for(const fish of [{geneticMutation:'albino'},{rareTrait:'albino_pearl'},{mutation:'Albino'},{mutation:{id:'Albino'}}]){const p=life.creatureAppearance({...fish,species:{shape:'angler',glowColor:'#76e4de'}});assert.equal(p.shadow,false);assert.equal(p.eye,'#e64965');assert.equal(p.emission,null);}
 assert.ok(life.creatureAppearance({species:{shape:'angler',glowColor:'#76e4de'}}).emission);
 assert.ok(life.creatureAppearance({species:{shape:'oval'},mutation:'Bioluminescent'}).emission);
});
test('eel ribbons have a fixed budget and cannot bridge a teleport or persist after aging',()=>{
 assert.equal(typeof life.EelRibbon,'function');const trail=new life.EelRibbon();
 for(let i=0;i<100;i++)trail.update(.1,i*3,40);
 assert.ok(trail.points.length<=12);assert.ok(trail.points.length>2);
 trail.update(.1,3000,40);assert.equal(trail.points.length,1);
 trail.update(3,3000,40,false);assert.equal(trail.points.length,0);
});
test('catch cards preserve relative specimen size and call out earned traits without modifying the catch',()=>{
 assert.equal(typeof cards.catchCardProfile,'function');
 const species={sizeRange:[10,30],baseWeight:2},small={size:12,weight:.5},record={size:70,weight:14,isShiny:true,rareTrait:'albino_pearl',crown:'gold'};
 const before=JSON.stringify(record),a=cards.catchCardProfile(small,species),b=cards.catchCardProfile(record,species);
 assert.ok(b.specimenWidth>a.specimenWidth*1.3);assert.ok(b.specimenWidth<=420);assert.ok(b.badges.includes('Shiny'));assert.ok(b.badges.includes('Pearl albino'));assert.ok(b.badges.includes('Record specimen'));assert.equal(JSON.stringify(record),before);
 assert.ok(Number.isFinite(cards.catchCardProfile({size:NaN,weight:Infinity},{}).specimenWidth));
});
test('attack cues identify the actual attack or existing environmental danger',()=>{
 assert.equal(typeof hazards.hazardCue,'function');
 assert.equal(hazards.hazardCue({behavior:{attack:'dash'}}),'dash');assert.equal(hazards.hazardCue({behavior:{attack:'shoot'}}),'projectile');
 assert.equal(hazards.hazardCue({isBlackHole:true}),'pull');assert.equal(hazards.hazardCue({type:'caldera_lava_pillar'}),'eruption');
 assert.equal(hazards.hazardCue({behavior:{mutant:'axolotl'}}),'radiation');assert.equal(hazards.hazardCue({marineKind:'crab',ambushState:'telegraph'}),'lunge');assert.equal(hazards.hazardCue({type:'driftwood'}),null);
});
