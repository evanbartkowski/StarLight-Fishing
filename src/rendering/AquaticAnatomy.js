import {shape,oval,line,linear,eye} from './CreatureInk.js';
import {eelRig,rayRig,jellyRig} from './CreatureKinematics.js';
import {muscle} from './ArticulatedLimbs.js';
import {isAlbinoCreature} from './CreatureRadiance.js';
const TAU=Math.PI*2,INK='#183342';
const motion=(t,fish)=>fish?.options?.reducedMotion||globalThis.__starlightSettings?.reducedMotion?0:Number.isFinite(t)?t:0;
function nativeEye(c,fish,x,y,r,iris){
 if(fish&&isAlbinoCreature(fish)){iris='#e64965';(fish._radianceEyes||=[]).push({x,y,r});}
 eye(c,x,y,r,iris||'#8ccdd3');
}
export function smoothPath(c,points,move=true){
 if(!points.length)return;if(move)c.moveTo(points[0].x,points[0].y);else c.lineTo(points[0].x,points[0].y);
 for(let i=1;i<points.length-1;i++)c.quadraticCurveTo(points[i].x,points[i].y,(points[i].x+points[i+1].x)/2,(points[i].y+points[i+1].y)/2);
 c.lineTo(points.at(-1).x,points.at(-1).y);
}
export function ribbonEdges(points){
 return points.map((p,i)=>{const before=points[Math.max(0,i-1)],after=points[Math.min(points.length-1,i+1)],d=Math.hypot(after.x-before.x,after.y-before.y)||1,nx=-(after.y-before.y)/d,ny=(after.x-before.x)/d;return{...p,nx,ny,a:{x:p.x+nx*p.r,y:p.y+ny*p.r},b:{x:p.x-nx*p.r,y:p.y-ny*p.r}};});
}
export function drawRibbon(c,points,fill,ink=INK,width=.8){
 const edges=ribbonEdges(points);shape(c,p=>{smoothPath(p,edges.map(e=>e.a));smoothPath(p,edges.map(e=>e.b).reverse(),false);p.closePath();},fill,ink,width);return edges;
}
export function drawEelAnatomy(c,s,primary,light,fin,time=0,fish=null){
 const t=motion(time,fish),ribbon=/ribbon|oarfish|wisp/i.test(s.name||'')||s.shape==='ribbon_eel',spine=eelRig(t,false,ribbon),head=spine[0],edges=ribbonEdges(spine);
 c.save();c.lineJoin='round';c.lineCap='round';if(fish?._radianceEyes)fish._radianceEyes.length=0;
 // Dorsal and anal membranes share the body centreline and join at the caudal tip.
 for(const side of [-1,1]){
  const outer=edges.slice(3).map((p,i,a)=>{const u=i/(a.length-1),reach=(ribbon?5:3)*Math.sin(Math.PI*u)**.6;return{x:p.x+side*p.nx*(p.r+reach),y:p.y+side*p.ny*(p.r+reach)};}),inner=edges.slice(3).map(p=>side>0?p.a:p.b).reverse();
  shape(c,p=>{smoothPath(p,outer);smoothPath(p,inner,false);p.closePath();},fin,light,.45);
  for(let i=6;i<edges.length-1;i+=3){const p=edges[i],u=(i-3)/(edges.length-4),reach=(ribbon?5:3)*Math.sin(Math.PI*u)**.6;line(c,q=>{q.moveTo(p.x+side*p.nx*p.r,p.y+side*p.ny*p.r);q.lineTo(p.x+side*p.nx*(p.r+reach),p.y+side*p.ny*(p.r+reach));},light,.4);}
 }
 drawRibbon(c,spine,linear(c,0,-7,0,7,primary,light),INK,.85);
 c.save();const bodyEdges=ribbonEdges(spine);c.beginPath();smoothPath(c,bodyEdges.map(p=>p.a));smoothPath(c,bodyEdges.map(p=>p.b).reverse(),false);c.closePath();c.clip();
 line(c,p=>smoothPath(p,spine.map(q=>({x:q.x,y:q.y+1.4}))),light,.75);
 if(s.zone===6)for(let i=3;i<20;i+=3)oval(c,spine[i].x,spine[i].y-1,1.1,.6,'#ffcf8f');c.restore();
 // Fleshy pectoral attachment, opening operculum and a separate lower mandible.
 const beat=Math.sin(t*2.5)*2;
 shape(c,p=>{p.moveTo(16,head.y+2);p.bezierCurveTo(13,head.y+5,9,11+beat,12,13+beat);p.quadraticCurveTo(20,12+beat,20,head.y+4);p.closePath();},fin,INK,.65);
 for(let i=0;i<3;i++)line(c,p=>{p.moveTo(17,head.y+4);p.quadraticCurveTo(14+i,8,12+i*2,11+beat);},light,.4);
 shape(c,p=>{p.moveTo(17,head.y-4.5);p.quadraticCurveTo(26,head.y-7,32,head.y-1.5);p.lineTo(32,head.y+.2);p.lineTo(24,head.y+.8);p.quadraticCurveTo(20,head.y+4,16,head.y+3);p.closePath();},primary,INK,.7);
 const gape=1.3+Math.sin(t*.8)*.3;
 shape(c,p=>{p.moveTo(20,head.y+2);p.quadraticCurveTo(27,head.y+3,32,head.y+gape);p.quadraticCurveTo(29,head.y+5.4,22,head.y+5);p.closePath();},light,INK,.65);
 line(c,p=>{p.moveTo(17,head.y-3);p.quadraticCurveTo(14,head.y,17,head.y+3.5);},fin,.8);
 nativeEye(c,fish,25,head.y-2.4,1.75,s.eyeColor);c.restore();return true;
}
export function drawRayAnatomy(c,s,primary,light,fin,time=0,fish=null){
 const t=motion(time,fish),pose=rayRig(t),flat=s.shape==='flatfish',manta=/manta|throne|voidray|shimmer/i.test(s.name||s.id||''),f=pose.wingLift;
 c.save();c.lineJoin='round';if(fish?._radianceEyes)fish._radianceEyes.length=0;
 if(flat){
  // One asymmetric flatfish body, with a peduncle and continuous marginal fin.
  shape(c,p=>{p.moveTo(-18,-2);p.lineTo(-29,-5);p.quadraticCurveTo(-31,0,-29,5);p.lineTo(-18,3);p.closePath();},fin,INK,.65);
  shape(c,p=>{p.moveTo(22,-1);p.bezierCurveTo(18,-14,-13,-17,-23,-2);p.bezierCurveTo(-25,8,-6,16,14,10);p.quadraticCurveTo(23,7,22,-1);p.closePath();},linear(c,0,-14,0,14,primary,light),fin,1.7);
  c.save();c.clip();for(let i=0;i<13;i++){const x=-18+i*2.8;line(c,p=>{p.moveTo(x,-14);p.lineTo(x+1,-9);p.moveTo(x,14);p.lineTo(x+1,10);},fin,.55);}for(const[x,y,r]of[[-12,-3,2.3],[-3,5,1.8],[6,-6,2.1],[13,4,1.6]])oval(c,x,y,r,r*.7,fin);c.restore();
  line(c,p=>{p.moveTo(-19,0);p.quadraticCurveTo(0,2,19,2);},fin,.6);nativeEye(c,fish,14,-5,2,s.eyeColor);nativeEye(c,fish,18,-.8,1.8,s.eyeColor);
 }else{
  // Broad tapered tail root exits the disc, narrowing into a flexible whip.
  shape(c,p=>{p.moveTo(-10,-3.2);p.bezierCurveTo(-24,-3,-36,pose.tailTip.y-1.6,pose.tailTip.x,pose.tailTip.y);p.bezierCurveTo(-35,pose.tailTip.y+.9,-23,2.3,-10,3.2);p.closePath();},fin,INK,.55);
  const wing=25+f*.65;
  shape(c,p=>{p.moveTo(20,-3);p.bezierCurveTo(10,-5,4,-wing,-9,-wing-2);p.bezierCurveTo(-13,-wing+9,-17,-4,-15,0);p.bezierCurveTo(-17,4,-13,wing-9,-9,wing+2);p.bezierCurveTo(4,wing,10,5,20,3);p.quadraticCurveTo(23,0,20,-3);p.closePath();},linear(c,0,-28,0,28,primary,light),INK,.9);
  c.save();c.clip();for(const side of[-1,1])for(let i=0;i<5;i++)line(c,p=>{p.moveTo(9-i*3,side*3);p.quadraticCurveTo(-1-i*2,side*(11+i),-8-i*.8,side*(wing-2));},fin,.45);
  for(const side of[-1,1])for(let i=0;i<3;i++)oval(c,-6+i*6,side*(8+Math.sin(i)*4),1.25,1.5,light);c.restore();
  // Axial ridge and cephalic lobes stay still as the outer wings flex.
  shape(c,p=>{p.moveTo(-13,0);p.quadraticCurveTo(0,-4,15,-2);p.lineTo(17,2);p.quadraticCurveTo(0,4,-13,0);},primary);
  if(manta)for(const side of[-1,1])shape(c,p=>{p.moveTo(14,side*4);p.bezierCurveTo(22,side*10,29,side*8,28,side*3);p.quadraticCurveTo(28,side*.5,25,side*1.5);p.quadraticCurveTo(26,side*5,22,side*5);p.lineTo(18,side*2);p.closePath();},light,INK,.65);
  nativeEye(c,fish,13,-4,1.8,s.eyeColor);nativeEye(c,fish,13,4,1.8,s.eyeColor);
 }
 c.restore();return true;
}
export function drawPincer(c,x,y,side,opening,base,light,fin){
 c.save();c.translate(x,y);c.scale(1,side);
 // Palm and fixed finger are a closed exoskeleton; the dactyl rotates on its hinge.
 shape(c,p=>{p.moveTo(-4,-3);p.quadraticCurveTo(1,-7,8,-4);p.quadraticCurveTo(13,-3,15,1);p.quadraticCurveTo(10,-.5,6,0);p.quadraticCurveTo(8,3,3,5);p.quadraticCurveTo(-5,6,-4,-3);p.closePath();},base,INK,.7);
 c.save();c.translate(2,3);c.rotate(opening);shape(c,p=>{p.moveTo(-1,-1);p.quadraticCurveTo(7,-.5,13,-2);p.quadraticCurveTo(11,2,5,3);p.quadraticCurveTo(1,4,-1,-1);p.closePath();},fin,INK,.65);c.restore();
 oval(c,2,3,1.2,1.2,light,INK,.4);line(c,p=>{p.moveTo(-1,-3);p.quadraticCurveTo(6,-5,10,-2);},light,.55);c.restore();
}
export function drawCrabAnatomy(c,s,primary,light,fin,time=0,fish=null){
 const t=motion(time,fish),gear=/gear|clock|brass/i.test(s.name||''),caldera=s.zone===6,open=fish?.ambushState==='telegraph'?.7:fish?.ambushState==='lunge'?.02:.12+(.5+.5*Math.sin(t*1.5))*.58;
 c.save();c.scale(.88,.88);c.lineJoin='round';if(fish?._radianceEyes)fish._radianceEyes.length=0;
 for(const side of[-1,1])for(let i=0;i<4;i++){
  const stride=Math.sin(t*1.8+i*1.35+(side<0?Math.PI:0))*1.8,x=-11+i*6.2,a={x,y:side*12},b={x:x-7+i*1.1+stride,y:side*(18+i*.6)},d={x:x-10+i*1.4+stride*.7,y:side*(27+i*.7)},toe={x:d.x+4,y:d.y+side*2};
  muscle(c,a,b,4.8,2.9,primary,INK,light);muscle(c,b,d,3.5,1.6,fin,INK,light);muscle(c,d,toe,1.5,.2,primary,INK);oval(c,b.x,b.y,1.6,1.6,primary,INK,.4);
 }
 for(const side of[-1,1]){const a={x:11,y:side*7},b={x:20,y:side*12},d={x:26,y:side*17};muscle(c,a,b,5.5,4.2,primary,INK,light);muscle(c,b,d,4.4,3.5,fin,INK);drawPincer(c,d.x,d.y,side,open,primary,light,fin);}
 shape(c,p=>{p.moveTo(-17,-2);p.bezierCurveTo(-16,-16,7,-17,16,-7);p.quadraticCurveTo(20,0,16,7);p.bezierCurveTo(7,17,-16,16,-17,-2);p.closePath();},linear(c,0,-15,0,15,light,primary),INK,1);
 line(c,p=>{p.moveTo(-14,-5);p.bezierCurveTo(-5,-12,8,-11,13,-5);p.moveTo(-14,6);p.quadraticCurveTo(1,13,13,6);},fin,.7);
 for(const side of[-1,1])for(let i=0;i<4;i++)oval(c,-11+i*6.2,side*12,2.1,1.8,primary,fin,.45);
 if(gear){for(let i=0;i<9;i++){const a=i*TAU/9;shape(c,p=>{p.moveTo(Math.cos(a)*8,Math.sin(a)*8);p.lineTo(Math.cos(a+.12)*10,Math.sin(a+.12)*10);p.lineTo(Math.cos(a+.3)*8,Math.sin(a+.3)*8);p.closePath();},fin);}oval(c,0,0,6,6,primary,light,.7);oval(c,0,0,2,2,light);}
 else for(let i=0;i<5;i++)oval(c,-10+i*5,-2+(i%2)*4,1.1,1,caldera?'#fbbd72':fin);
 for(const side of[-1,1]){muscle(c,{x:12,y:side*4},{x:18,y:side*6},2.6,1.7,primary,INK);nativeEye(c,fish,18,side*6,2.2,s.eyeColor);}if(fish?._radianceEyes)for(const e of fish._radianceEyes){e.x*=.88;e.y*=.88;e.r*=.88;}c.restore();return true;
}
export function drawJellyAnatomy(c,s,primary,light,fin,time=0,fish=null){
 const t=motion(time,fish),rig=jellyRig(t),{radius:r,rimY:y,rimDepth:depth,crownY}=rig;
 c.save();c.lineCap='round';c.lineJoin='round';
 // Far margin first, then four substantial frilled oral arms below the manubrium.
 for(let i=0;i<rig.tentacles.length;i++){
  const points=rig.tentacles[i];c.save();c.globalAlpha*=i<6?.38:.67;line(c,p=>{p.moveTo(points[0].x,points[0].y);p.bezierCurveTo(points[1].x,points[1].y,points[2].x,points[2].y,points[3].x,points[3].y);},i%2?light:fin,.65);c.restore();
 }
 c.save();c.globalAlpha*=.7;rig.oralArms.forEach((arm,i)=>{
  const [a,b,d]=arm;shape(c,p=>{p.moveTo(a.x-1.7,a.y);p.quadraticCurveTo(b.x-3,b.y,d.x-1,d.y);p.quadraticCurveTo(d.x+2,d.y+2,d.x+2,d.y-1);p.quadraticCurveTo(b.x+3,b.y,a.x+1.7,a.y);p.closePath();},i%2?fin:primary,light,.4);
  for(let j=1;j<5;j++){const u=j/5,x=a.x+(d.x-a.x)*u+Math.sin(u*Math.PI)*2,y=a.y+(d.y-a.y)*u;line(c,p=>{p.moveTo(x-2,y-1);p.quadraticCurveTo(x+3,y,x+1,y+3);},light,.65);}
 });c.restore();
 const dome=p=>{p.moveTo(-r,y);p.bezierCurveTo(-r*.94,crownY-3,r*.94,crownY-3,r,y);p.bezierCurveTo(r*.6,y+depth*1.2,-r*.6,y+depth*1.2,-r,y);p.closePath();};
 c.save();c.globalAlpha*=.6;shape(c,dome,linear(c,0,crownY,0,y+depth,light,primary),fin,.7);
 c.globalAlpha*=.5;shape(c,p=>{p.moveTo(-r*.83,y-1);p.bezierCurveTo(-r*.65,crownY+3,r*.65,crownY+3,r*.83,y-1);p.quadraticCurveTo(0,y+1,-r*.83,y-1);p.closePath();},primary,light,.45);c.restore();
 // Radial gastrovascular canals follow the inner bell, ending at the same rim as the tentacles.
 for(let i=0;i<6;i++){const x=(i/5-.5)*r*1.7;line(c,p=>{p.moveTo(x*.12,crownY+6);p.quadraticCurveTo(x*.85,crownY+9,x,y+Math.sqrt(Math.max(0,1-(x/r)**2))*depth);},light,.55);}
 line(c,p=>p.ellipse(0,y,r,depth,0,0,TAU),light,.8);
 for(let i=0;i<12;i++){const a=i*TAU/12;oval(c,Math.cos(a)*r,y+Math.sin(a)*depth,.7,.7,light);}
 line(c,p=>{p.moveTo(-r*.65,crownY+9);p.quadraticCurveTo(-r*.35,crownY+1,r*.2,crownY+3);},'#f0faf0',.8);c.restore();return true;
}
