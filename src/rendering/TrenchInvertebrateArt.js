import {shape,oval,line,linear,TAU} from './CreatureInk.js';

// The colony contracts from its leading zooid toward the trailing zooids.
export function salpChainPose(time=0){return Array.from({length:6},(_,i)=>{const phase=time*1.3-i*.72;return{x:30-i*11.4,y:Math.sin(time*.55-i*.58)*5,angle:Math.cos(time*.55-i*.58)*.16,contraction:1+Math.sin(phase)*.065};});}
export function tardigradeLegs(time=0){return [-1,1].flatMap(side=>Array.from({length:4},(_,i)=>{const a=time*1.15+i*1.1+(side<0?1.8:0),x=12-i*9;return{side,hip:{x,y:side<0?4:7},knee:{x:x-1+Math.sin(a)*1.4,y:side<0?10:12},foot:{x:x+(i===3?-7:2)+Math.sin(a)*2,y:(side<0?14:18)-Math.max(0,Math.cos(a))*2}};}));}
export function drawSalpChain(c,t=0){
 const nodes=salpChainPose(t);c.save();c.lineCap='round';c.lineJoin='round';
 line(c,p=>{nodes.forEach((n,i)=>i?p.lineTo(n.x,n.y):p.moveTo(n.x,n.y));},'#92d9da4d',3);
 for(let i=nodes.length-1;i>=0;i--){const n=nodes[i];c.save();c.translate(n.x,n.y);c.rotate(n.angle);c.scale(n.contraction,1/n.contraction);
  const body=linear(c,0,-9,0,9,'#c8eeed77','#416e9e55');
  shape(c,p=>{p.moveTo(-6,-5);p.bezierCurveTo(-4,-10,5,-10,7,-5);p.quadraticCurveTo(10,0,7,5);p.bezierCurveTo(4,10,-4,10,-6,5);p.quadraticCurveTo(-9,0,-6,-5);},body,'#a9e9e38c',.6);
  // Oblique muscle bands wrap the barrel, with a separate inhalant/exhalant aperture.
  for(const x of [-3,0,3])line(c,p=>{p.moveTo(x-1,-7);p.bezierCurveTo(x+4,-4,x-4,4,x+1,7);},'#b8f3ed88',.6);
  oval(c,6,0,1.1,3.2,'#122d4b55','#b3d6ef66',.5);oval(c,-6,0,.8,2.7,'#122d4b55','#a9ead766',.5);
  oval(c,1,3.6,2.25,2.6,linear(c,0,1,2,7,'#f6d29c','#b7839a'));
  const pulse=.5+Math.sin(t*1.3-i*.72)*.15;c.globalAlpha=pulse;oval(c,-.5,-1,3.4,4,'#7ce6e977');c.globalAlpha=1;oval(c,-1,-2,1,1.1,'#e5fff2');
  line(c,p=>{p.moveTo(-4,-5);p.quadraticCurveTo(0,-9,4,-5);},'#eefff7bb',.65);c.restore();
 }c.restore();return true;
}
export function drawTrenchTardigrade(c,t=0){
 const legs=tardigradeLegs(t),ink='#435568',skin=linear(c,0,-13,0,13,'#cadcdb','#748c9d');c.save();c.lineCap='round';c.lineJoin='round';
 const leg=l=>{const {hip:h,knee:k,foot:f}=l;shape(c,p=>{p.moveTo(h.x-3,h.y);p.quadraticCurveTo(k.x-5,k.y,f.x-2,f.y);p.quadraticCurveTo(f.x+1,f.y+2,f.x+3,f.y-.5);p.quadraticCurveTo(k.x+2,k.y,h.x+3,h.y);},l.side<0?'#617789':skin,ink,.65);for(let j=0;j<3;j++)line(c,p=>{const x=f.x-1+j*1.35;p.moveTo(x,f.y);p.quadraticCurveTo(x+1.2,f.y+3,x+2.3,f.y+.8);},'#d9d5c2',.6);};
 legs.filter(l=>l.side<0).forEach(leg);
 shape(c,p=>{p.moveTo(-21,-4);p.bezierCurveTo(-21,-14,-8,-17,3,-13);p.bezierCurveTo(12,-15,22,-9,22,-2);p.bezierCurveTo(24,7,13,12,3,11);p.bezierCurveTo(-8,15,-20,9,-21,-4);},skin,ink,.85);
 // Soft cuticular plates overlap along the trunk; seams follow the rounded volume.
 for(let i=0;i<4;i++){const x=-16+i*8;shape(c,p=>{p.moveTo(x,-10+i%2);p.quadraticCurveTo(x+4,-14,x+8,-9);p.quadraticCurveTo(x+12,0,x+7,8);p.quadraticCurveTo(x+4,11,x,8);p.quadraticCurveTo(x+4,0,x,-10+i%2);},linear(c,x,-11,x+7,10,'#c4d4d4','#7b95a6'),null);line(c,p=>{p.moveTo(x+1,-9);p.quadraticCurveTo(x+6,-11,x+8,-7);},'#e3ece380',.65);line(c,p=>{p.moveTo(x+7,-7);p.quadraticCurveTo(x+10,0,x+6,8);},'#435e7544',.6);}
 legs.filter(l=>l.side>0).forEach(leg);
 // A tapered buccal cone and tiny sensory points, rather than a cartoon face.
 shape(c,p=>{p.moveTo(14,-8);p.bezierCurveTo(23,-12,30,-6,29,0);p.quadraticCurveTo(30,7,21,8);p.lineTo(15,5);p.quadraticCurveTo(21,0,14,-8);},linear(c,19,-10,27,8,'#d7e4df','#8eabba'),ink,.7);
 oval(c,28,0,3,3.5,'#7893a4','#d0e7df',.6);oval(c,29,0,1.5,2,'#344b63');oval(c,23,-5.2,.65,.8,'#28465e');oval(c,21,-5.5,.8,.5,'#f0f5dc66');
 for(let i=0;i<8;i++)oval(c,-14+i*4.1,-3+Math.sin(i*1.5)*3,.55,.7,i%2?'#b6e6df88':'#536e8855');
 line(c,p=>{p.moveTo(-16,-5);p.quadraticCurveTo(-2,-12,12,-6);},'#f0f4e04d',1.1);c.restore();return true;
}
