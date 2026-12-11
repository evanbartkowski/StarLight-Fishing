import test from 'node:test';
import assert from 'node:assert/strict';
import {drawSeahorse} from '../src/rendering/SeahorseArtwork.js';
import * as rigs from '../src/rendering/CreatureKinematics.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

test('amphibian feet have separate digit roots and webbing ends at the actual toes',()=>{
 assert.equal(typeof rigs.amphibianRig,'function');
 for(const kind of ['frog','moon','ember','giant_cave'])for(const time of [0,.8,2,4]){
  const rig=rigs.amphibianRig(kind,time);
  assert.equal(rig.limbs.length,4);
  for(const limb of rig.limbs){
   assert.ok(dist(limb.socket,limb.joint)>3);assert.ok(dist(limb.joint,limb.wrist)>3);
   assert.ok(limb.digits.length>=4);
   assert.equal(new Set(limb.digits.map(d=>d.root.x.toFixed(3)+','+d.root.y.toFixed(3))).size,limb.digits.length);
   for(const digit of limb.digits){assert.ok(dist(digit.root,digit.knuckle)>0);assert.ok(dist(digit.knuckle,digit.tip)>0);}
   if(kind==='frog')assert.deepEqual(limb.webTips,limb.digits.map(d=>d.tip));
  }
 }
});
test('Moon, Ember and Giant Cave amphibians differ in proportions and rest skeleton',()=>{
 assert.equal(typeof rigs.amphibianRig,'function');
 const poses=['moon','ember','giant_cave'].map(k=>rigs.amphibianRig(k,0,true));
 assert.equal(new Set(poses.map(p=>JSON.stringify(p.body))).size,3);
 assert.equal(new Set(poses.map(p=>JSON.stringify(p.limbs))).size,3);
});
test('eel propulsion travels toward a tapered tail while the head remains stable',()=>{
 assert.equal(typeof rigs.eelRig,'function');let head=0,tail=0;
 for(let t=0;t<8;t+=.05){const p=rigs.eelRig(t);head=Math.max(head,Math.abs(p[0].y));tail=Math.max(tail,Math.abs(p.at(-1).y));assert.ok(p.at(-1).r<.3);assert.ok(p.length>=18);}
 assert.ok(tail>head*12);assert.ok(tail>4);
});
test('ray wing articulation leaves the body and tail socket stable',()=>{
 assert.equal(typeof rigs.rayRig,'function');const a=rigs.rayRig(0),b=rigs.rayRig(1.1);
 assert.deepEqual(a.body,b.body);assert.deepEqual(a.tailRoot,b.tailRoot);assert.notEqual(a.wingLift,b.wingLift);
});
test('seahorse spiral tapers continuously without a second punched-out shape',()=>{
 assert.equal(typeof rigs.seahorseSpiral,'function');const p=rigs.seahorseSpiral(1.2);
 assert.ok(p.length>=30);assert.ok(p.at(-1).r<p[0].r*.1);
 for(let i=1;i<p.length;i++){assert.ok(dist(p[i],p[i-1])<5);assert.ok(p[i].r<=p[i-1].r+.001);}
});
test('all void seahorses use upright local anatomy',()=>{
 const scales=[],c=new Proxy({save(){},restore(){},scale(x,y){scales.push([x,y]);}},{get:(o,k)=>o[k]||(()=>k.includes('Gradient')?{addColorStop(){}}:undefined),set:(o,k,v)=>(o[k]=v,true)});
 drawSeahorse(c,{shape:'seahorse',id:'realm_7_visitor_2'},1);
 assert.ok(scales.every(([,y])=>y>=0),'seahorse was inverted vertically');
});
test('jellyfish tentacles originate on the bell rim and oral arms remain separate',()=>{
 assert.equal(typeof rigs.jellyRig,'function');const p=rigs.jellyRig(2);
 assert.ok(p.tentacles.length>=8);assert.equal(p.oralArms.length,4);
 for(const tentacle of p.tentacles){const root=tentacle[0];assert.ok(Math.abs((root.x/p.radius)**2+((root.y-p.rimY)/p.rimDepth)**2-1)<.001);}
});
test('anatomical motion is deterministic and reduced motion keeps all attachment points still',()=>{
 for(const [name,args]of [['amphibianRig',['frog']],['eelRig',[]],['rayRig',[]],['seahorseSpiral',[]],['jellyRig',[]]]){
  assert.equal(typeof rigs[name],'function');assert.deepEqual(rigs[name](...args,0,true),rigs[name](...args,200,true));
 }
});
