import {drawPearlSerpent} from './PearlSerpent.js';
import {EMPORIUM_COMPANION_BY_ID} from '../../functions/shared/EmporiumCompanions.js';
import {drawGoblin,drawKerberos,drawMonarch} from './CompanionPortraits.js';
import {shape,oval,line,linear,TAU,paint,wash} from './CreatureInk.js';

const aquatic=pet=>['serpent','dreadlord','leviathan'].includes(pet.form);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function radial(c,x,y,r,stops){
 const rr=Math.max(0.1,r),g=c.createRadialGradient(x,y,0,x,y,rr);
 for(const[off,col]of stops)g.addColorStop(off,col);
 return g;
}
function star(c,x,y,r,color){
 shape(c,p=>{
  p.moveTo(x,y-r);p.quadraticCurveTo(x+r*.18,y-r*.18,x+r,y);
  p.quadraticCurveTo(x+r*.18,y+r*.18,x,y+r);p.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y);
  p.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r);
 },color);
}
function glowHalo(c,x,y,r,inner,mid,outer='transparent'){
 oval(c,x,y,r,r,radial(c,x,y,r,[[0,inner],[.55,mid],[1,outer]]));
}

function drawLeviathan(c,pet,t){
 const [light,shade,gold,dark,accent]=pet.colors;
 const sway=Math.sin(t*1.5)*3,breath=Math.cos(t*1.5)*1.7;
 const skin=wash(c,-5,-26,3,26,'#80dcd5','#297c86','#11384a',dark);
 c.save();c.translate(-8,12);c.rotate(-.3*Math.sin(t*1.6));
 paint(c,'M-12 1C-33 -13 -35 3 -42 -9Q-38 11 -11 10',skin,accent);
 paint(c,'M3 0Q19 17 28 11Q26 5 8 -4',shade,dark);
 c.restore();
 for(let i=0;i<5;i++){
  const x=-29+i*6,y=7-Math.sin(i*.82)*6;
  shape(c,p=>{p.moveTo(x,y);p.quadraticCurveTo(x-1,y-11,x+9,y+1);},shade,accent,.55);
 }
 // One contour carries the back through the neck and into the breast.
 shape(c,p=>{
  p.moveTo(-34,15);p.bezierCurveTo(-26,-5,-8,-1,0,3);
  p.bezierCurveTo(11,5,3,-30,23+sway,-32+breath);
  p.lineTo(26+sway,-25+breath);p.bezierCurveTo(17,-20,29,15,9,24);
  p.quadraticCurveTo(-17,33,-34,15);
 },skin,light,.8);
 shape(c,p=>{p.moveTo(25+sway,-27+breath);p.bezierCurveTo(14,-14,25,28,-17,25);p.bezierCurveTo(27,35,15,-18,29+sway,-26+breath);},wash(c,0,-20,0,27,gold,accent,shade));
 for(let i=0;i<14;i++)oval(c,-25+i*2.7,9+3*Math.sin(i*.45),1.15,.85,i%3?accent:gold);
 c.save();c.translate(2,15);c.rotate(.32*Math.sin(1.6*t));
 paint(c,'M5 1Q-1 19 -26 22Q-18 8 -6 0',wash(c,-3,4,-15,20,shade,dark,accent),light,.6);
 paint(c,'M0 4Q-7 14 -20 19M-5 4L-14 13',null,'#71d3c1a1',.6);c.restore();
 c.save();c.translate(25+sway,-29+breath);c.rotate(-.07+.09*Math.sin(t));
 paint(c,'M-6 -3Q-12 -4 -19 -14Q-19 -6 -13 -2L-20 -4Q-16 4 -6 3',wash(c,0,-14,0,3,gold,shade,dark),accent);
 paint(c,'M-10 3C-9 -8 1 -10 7 -4L16 -2Q22 2 15 5Q9 9 1 6L-4 8',wash(c,0,-8,0,8,accent,shade,dark),light,.6);
 paint(c,'M0 4Q9 7 18 3Q14 11 0 6',gold);
 oval(c,14,0,1,.6,dark);
 oval(c,1,-1,3.6,3.1,dark,gold,.6);oval(c,1.6,-1,1.7,2,accent);oval(c,2,-1,.65,1.6,dark);oval(c,.7,-2.3,.8,.8,'white');
 paint(c,'M-8 0Q-5 -5 4 -5M-8 2L-4 4L-6 6',null,gold,.7);
 glowHalo(c,6,-6,10,light,accent+'37');oval(c,6,-6,2,light,gold);star(c,6,-6,3.6,'white');c.restore();
}

function drawDreadlord(c,pet,t){
 const [light,shade,gold,dark,accent]=pet.colors;
 const flesh=wash(c,0,-15,0,36,'#673881',shade,'#402460','#ac64ac');
 const mantle=wash(c,-4,-38,7,-11,'#d382c5','#722d87','#26184b');
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  for(let i=0;i<4;i++){
   const phase=t*1.48+i*1.8+s;
   c.save();c.translate(6,4);c.rotate(-.45+i*.57+.1*Math.sin(phase));
   const point=u=>[u*39+6*Math.sin(u*4),Math.sin(phase+u*4)*4*u+8*Math.sin(Math.PI*u*1.45)];
   const upper=[],lower=[];
   for(let j=0;j<=24;j++){
    const u=j/24,[x,y]=point(u),[X,Y]=point(u+.01);
    const r=(6*(1-u)+.4)/Math.hypot(X-x,Y-y);
    upper.push([x+r*(Y-y),y-r*(X-x)]);
    lower.push([x-r*(Y-y),y+r*(X-x)]);
   }
   const curl=Math.sin(phase)*4;
   shape(c,p=>{
    p.moveTo(...upper[0]);
    for(const v of upper)p.lineTo(...v);
    const [x,y]=upper[24];
    p.bezierCurveTo(x+6,y-9,x-7,y-12+curl,x-4,y-5);
    p.bezierCurveTo(x-9,y-13+curl,x+9,y-9,...lower[24]);
    for(let j=23;j>=0;j--)p.lineTo(...lower[j]);
   },wash(c,0,-8,0,13,accent,shade,'#67307e',dark),accent,.72);
   line(c,p=>{p.moveTo(0,0);for(let j=1;j<22;j++)p.lineTo(...point(j/24));},'#e195d7',.6);
   for(let j=5;j<=20;j+=3){
    const [x,y]=lower[j];
    oval(c,x,y,2-j*.07,1.8-j*.06,dark,j%2?accent:light,.58);
   }
   c.restore();
  }
  c.restore();
 }
 paint(c,'M0 -31Q23 -26 19 -9L24 -2L18 0L14 11L7 8L0 20L-7 8L-14 11L-18 0L-24 -2L-19 -9Q-23 -26 0 -31Z',wash(c,-20,-20,15,5,accent,shade,'#592d71',dark),accent,.8);
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  glowHalo(c,10,-3,10,light,accent+'48');
  paint(c,'M3 -4L17 -9Q13 4 5 0Z',light,dark,1);
  oval(c,10,-3.5,.9,2.8,dark);
  paint(c,'M2 -5L5 -12L6 -8L20 -14L14 -9Z',shade,accent);
  paint(c,'M5 5Q16 10 10 24Q16 16 14 5L18 8L16 0',flesh,accent,.6);
  // The mantle flares into two flexible fins above the eyes.
  c.rotate(.045*Math.sin(t*1.7));
  paint(c,'M3 -18 Q18 -17 26 -33 Q25 -21 21 -18 L25 -20 Q19 -9 5 -13 Z',mantle,accent,.58);
  paint(c,'M8 -15 Q18 -16 23 -26 M11 -14 Q18 -14 21 -17',null,'#f6acdd80',.65);
  c.restore();
 }
 paint(c,'M-3 5L0 2L3 5L0 15Z',linear(c,-3,5,3,5,gold,dark),gold);
 c.save();c.scale(1+.035*Math.sin(t*1.45),1-.03*Math.sin(t*1.45));
 paint(c,'M-16 -17 Q-16 -33 0 -39 Q17 -32 16 -17 Q7 -17 0 -10 Q-6 -17 -16 -17Z',mantle,'#cd86e0',.6);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  paint(c,'M0 -37 Q11 -30 9 -20 L2 -14 Q11 -26 0 -37Z','#f6b4ff66');
  for(let i=0;i<5;i++){
   const x=5+7*Math.sin(i*.56),y=-33+3.2*i;
   oval(c,x,y,.75,1.1,Math.sin(t*2-i)>.1?light:accent);
  }
  c.restore();
 }
 paint(c,'M0 -34 Q6 -26 0 -17 Q-6 -26 0 -34Z',wash(c,0,-33,0,-16,shade,accent,shade));
 c.restore();
}

function wake(c,y,t){
 c.save();c.translate(0,y);
 const tint=radial(c,0,0,48,[[0,'#83f2ff52'],[.55,'#1d718b60'],[1,'#1d718b00']]);
 shape(c,p=>{p.moveTo(-49,0);p.quadraticCurveTo(0,Math.sin(t)*3,49,0);p.quadraticCurveTo(39,44,0,47);p.quadraticCurveTo(-39,44,-49,0);},tint);
 for(let i=0;i<5;i++){
  const u=(t*.54+i*.2)%1;
  c.globalAlpha=Math.sin(Math.PI*u)*.8;
  line(c,p=>p.ellipse(Math.sin(i*8)*17,u*7,10+u*27,1+u*4,0,0.1,3.05),i%2?'#e1fffa':'#65dceb',1.25-u*.6);
 }
 c.restore();
}

export function drawEmporiumCompanion(c,id,x,y,size,t=0,surface=null,angle=0){
 const pet=EMPORIUM_COMPANION_BY_ID[id];if(!pet||!c)return false;
 c.save();c.translate(x,y);c.scale(size/100,size/100);c.lineCap='round';c.lineJoin='round';
 c.rotate(angle);
 if(pet.form==='serpent')drawPearlSerpent(c,t);
 else if(pet.form==='monarch')drawMonarch(c,pet,t);
 else if(pet.form==='kerberos')drawKerberos(c,pet,t);
 else if(pet.form==='dreadlord')drawDreadlord(c,pet,t);
 else if(pet.form==='leviathan')drawLeviathan(c,pet,t);
 else drawGoblin(c,pet,t);
 if(surface!==null && aquatic(pet)){c.rotate(-angle);wake(c,surface*100/size,t);}
 c.restore();return true;
}

const thumbs=new Map();
export function companionThumbnail(id){
 if(!EMPORIUM_COMPANION_BY_ID[id]||typeof document==='undefined')return '';
 if(!thumbs.has(id)){
  const c=document.createElement('canvas'),ctx=c.getContext?.('2d');
  if(!ctx)return '';
  c.width=480;c.height=330;
  drawEmporiumCompanion(ctx,id,240,170,EMPORIUM_COMPANION_BY_ID[id].form==='serpent'?435:290,0);
  thumbs.set(id,c.toDataURL());
 }
 return thumbs.get(id);
}
export function companionArtwork(id){return `<img class="emporium-pet-art" src="${companionThumbnail(id)}" alt="" loading="lazy">`;}

/** Exotic movement kinematics tailored per companion while staying safely onscreen across all hulls & screens. */
export function emporiumCompanionPose(pet,time,boat,layout,width,surfaceY,reduced=false){
 const t=reduced?0:time,half=layout.halfWidth;
 const water=aquatic(pet);
 const edgeGuard=pet.form==='kerberos'?22:48;
 const right=width-boat.x-half,left=boat.x-half,side=right>=left?1:-1,room=Math.max(left,right)>=76;
 const baseX=(water||room)?boat.x+side*(half+(pet.form==="serpent"?74:48)):boat.x+side*Math.min(half*.65,width*.2);
 const size=pet.form==='serpent'?Math.min(216,width*.48,Math.max(124,Math.max(left,right)-10)):
  water?Math.min(84,width*.33,Math.max(54,Math.max(left,right)-6)):pet.form==='goblin'?82:92;
 const minX=size*(pet.form==='serpent'?.56:.5)+2,maxX=Math.max(minX,width-minX);
 let swayX=0,bobY=0,angle=0;

 if(pet.movement==='world-serpent'){
  swayX=Math.sin(t*.72)*14;
  bobY=Math.sin(t*1.15)*4.2;
  angle=Math.cos(t*1.15)*.085;
 }else if(pet.movement==='butterfly-dance'){
  swayX=Math.sin(t*1.15)*16;
  bobY=Math.sin(t*2.3)*4.4;
  angle=Math.cos(t*1.15)*.13;
 }else if(pet.movement==='infernal-prowl'){
  swayX=Math.sin(t*.95)*8;
  bobY=Math.abs(Math.sin(t*1.8))*3.6-1.8;
  angle=Math.cos(t*.95)*.05;
 }else if(pet.movement==='kraken-surge'){
  swayX=Math.sin(t*.78)*11;
  bobY=(.5-Math.pow(Math.abs(Math.sin(t*1.35)),1.6))*4.6;
  angle=Math.cos(t*.78)*.075;
 }else if(pet.movement==='loch-grace'){
  swayX=Math.sin(t*.68)*12;
  bobY=Math.sin(t*1.4)*3.2;
  angle=Math.cos(t*.68)*.055;
 }else{
  swayX=Math.sin(t*1.55)*12;
  bobY=Math.sin(t*2.6)*4.5;
  angle=Math.sin(t*1.8)*.036;
 }

 const x=reduced?clamp(baseX,minX,maxX):clamp(baseX+swayX,minX,maxX);
 const baseY=pet.form==='serpent'?surfaceY+(Math.max(left,right)<size?32:6):water?surfaceY-3:surfaceY-(room?edgeGuard:96);
 const y=reduced?baseY:baseY+bobY;
 return {x,y,angle:reduced?0:angle,size,facing:-side,...(water?{waterline:surfaceY-y}:{})};
}
