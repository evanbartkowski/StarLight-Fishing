import {EMPORIUM_COMPANION_BY_ID} from '../../functions/shared/EmporiumCompanions.js';
import {drawGoblin,drawKerberos,drawMonarch} from './CompanionPortraits.js';
import {shape,oval,line,linear,TAU} from './CreatureInk.js';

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

function drawSerpent(c,pet,t){
 const[light,shade,gold,dark,accent]=pet.colors;
 glowHalo(c,0,-2,47,`${accent}38`,`${shade}1c`,'#00000000');
 // Rotating cosmic Ouroboros rings & orbital runes
 c.save();c.translate(0,-1);c.rotate(-.22+Math.sin(t*.4)*.04);c.scale(1,.36);
 line(c,p=>p.ellipse(0,0,43,43,0,0,TAU),`${gold}cc`,1.15);
 line(c,p=>p.ellipse(0,0,37,37,0,0,TAU),`${accent}77`,.7);
 for(let i=0;i<6;i++){
  const a=t*.35+i*TAU/6;
  star(c,Math.cos(a)*43,Math.sin(a)*43,2.5,i%2?light:gold);
 }
 c.restore();

 // Trace the spine tail-first. Each scale turns with its local tangent.
 const controls=[[-46,31],[-24,27],[6,32],[23,21],[12,10],[-13,11],[-33,1],[-27,-15],[-9,-18],[8,-9],[24,-17]];
 const spine=[];
 for(let i=0;i<controls.length-1;i++){
  const a=controls[Math.max(0,i-1)],b=controls[i],d=controls[i+1],e=controls[Math.min(controls.length-1,i+2)];
  for(let k=0;k<6;k++){
   const u=k/6;
   const axis=n=>b[n]+.5*u*(d[n]-a[n]+u*(2*a[n]-5*b[n]+4*d[n]-e[n]+u*(3*(b[n]-d[n])+e[n]-a[n])));
   const v=(i+u)/10;
   spine.push([axis(0),axis(1)+Math.sin(t*1.65+v*10)*4*(1-v),1+7*Math.sin(v*1.9)]);
  }
 }
 const jade=linear(c,0,-7,0,7,light,shade);
 for(let i=0;i<spine.length-1;i++){
  const [x,y,r]=spine[i],next=spine[i+1];
  c.save();c.translate(x,y);c.rotate(Math.atan2(next[1]-y,next[0]-x));
  if(i%3===0){
   shape(c,p=>{p.moveTo(-3,-r*.5);p.quadraticCurveTo(-3,-r-3,-7,-r*1.62);p.lineTo(4,-r*.5);},shade,gold,.48);
  }
  oval(c,0,0,Math.max(3.7,r*.86),r,jade,dark,.48);
  oval(c,0,r*.62,3.8,r*.28,'#f8e3a5');
  if(i%3===0)oval(c,-r*.54,-r*.28,r*.29,r*.17,gold);
  c.restore();
 }
 // Regal dragon-serpent head
 c.save();c.translate(27,-17);c.rotate(Math.sin(t*1.6)*.06-.06);
 // Swept celestial antlers/horns & whisker barbels
 line(c,p=>{p.moveTo(-4,-5);p.bezierCurveTo(-15,-16,-24,-19,-30,-11);p.moveTo(-16,-14);p.lineTo(-20,-22);},gold,1.75);
 shape(c,p=>{
  p.moveTo(-8,-6);p.bezierCurveTo(0,-12,14,-10,20,-2);p.lineTo(14,2);p.lineTo(20,5);
  p.quadraticCurveTo(8,10,-6,6);p.closePath();
 },linear(c,-8,-11,20,8,light,shade),dark,1);
 shape(c,p=>{p.moveTo(2,4);p.quadraticCurveTo(10,7,18,4);p.lineTo(9,8);p.closePath();},'#fef3c7');
 oval(c,16,-2,1.2,.7,dark);
 line(c,p=>{p.moveTo(-7,-1);p.lineTo(0,-6);p.lineTo(10,-6);p.moveTo(-6,2);p.lineTo(-1,-1);},gold,.82);
 shape(c,p=>{p.moveTo(10,2);p.lineTo(12,6);p.lineTo(14,2);},'#fffbde');
 // Crimson-gold eye glow + slit
 oval(c,5.5,-3.2,3.4,2.4,'#fef08a',dark,.6);
 line(c,p=>{p.moveTo(6,-5);p.lineTo(5.2,-1.4);},dark,1.15);
 // Whisker tendrils
 line(c,p=>{
  p.moveTo(13,2);p.bezierCurveTo(10,12,2,18+Math.sin(t*2.4)*2,-8,14);
  p.moveTo(15,0);p.bezierCurveTo(19,8,16,15,9,17+Math.cos(t*2.1)*2);
 },`${light}dd`,.85);
 c.restore();

 // Drifting cosmic dust particles
 for(let i=0;i<7;i++){
  const a=t*.55+i*2.1,px=Math.cos(a)*39,py=Math.sin(a*.9)*27;
  oval(c,px,py,1.4+(i%2)*.7,1.4+(i%2)*.7,i%2?gold:accent);
 }
}

function drawDreadlord(c,pet,t){
 const[light,shade,gold,dark,accent]=pet.colors;
 glowHalo(c,0,2,46,`${light}34`,`${accent}1a`,'#00000000');

 for(let j=-2;j<=2;j++){
  c.save();c.translate(j*8,10);c.rotate(j*.28);
  line(c,p=>{p.moveTo(0,0);p.bezierCurveTo(-16,20,17,21,Math.sin(t*2+j)*10,36);},accent,1.6);
  c.restore();
 }
 c.scale(1+.04*Math.sin(t*2),1-.04*Math.sin(t*2));
 // Swirling abyssal trench rune halo
 c.save();c.translate(0,-14);c.rotate(t*.25);
 line(c,p=>p.ellipse(0,0,27,27,0,0,TAU),`${light}55`,.85);
 for(let i=0;i<4;i++){const a=i*TAU/4;star(c,Math.cos(a)*27,Math.sin(a)*27,2.4,gold);}
 c.restore();

 // Back row undulating kraken tentacles (3 sinuous tapering whips)
 for(const[baseX,spread,phase]of[[-14,-1.2,0],[0,0,1.6],[14,1.2,3.1]]){
  const w1=Math.sin(t*2.4+phase)*6,w2=Math.cos(t*2.4+phase)*8;
  shape(c,p=>{
   p.moveTo(baseX-3,4);
   p.bezierCurveTo(baseX+spread*12+w1,20,baseX+spread*22+w2,32,baseX+spread*25+w1,42);
   p.bezierCurveTo(baseX+spread*18+w2,30,baseX+spread*8+w1,18,baseX+3,4);
   p.closePath();
  },linear(c,baseX,4,baseX+spread*20,42,shade,dark),dark,.85);
 }

 // Sculpted striated cephalopod hood & lateral ear-fins
 for(const s of[-1,1]){
  const flap=Math.sin(t*2.1)*4;
  shape(c,p=>{
   p.moveTo(s*11,-15);p.bezierCurveTo(s*27,-28+flap,s*34,-12+flap,s*15,-2);p.closePath();
  },linear(c,s*11,-24,s*33,-2,light,shade),dark,.9);
  line(c,p=>{p.moveTo(s*14,-11);p.quadraticCurveTo(s*23,-17+flap*.6,s*27,-12+flap*.8);},gold,.75);
 }
 shape(c,p=>{
  p.moveTo(0,-38);
  p.bezierCurveTo(18,-35,23,-11,14,7);
  p.quadraticCurveTo(0,12,-14,7);
  p.bezierCurveTo(-23,-11,-18,-35,0,-38);p.closePath();
 },linear(c,0,-38,0,11,shade,dark),dark,1.1);
 for(let i=-3;i<=3;i++){
  const x=i*4;
  line(c,p=>{p.moveTo(x,-23);p.quadraticCurveTo(x*1.4,-16,x,-5+Math.abs(i));},accent,.55);
  for(let j=0;j<3;j++)oval(c,x,3+j*2-Math.abs(i)*.7,1-j*.22,.52,j===1?light:accent);
 }
 // Bioluminescent hood ribs
 const hoodPulse=.5+.45*Math.sin(t*2.8);
 c.save();c.globalAlpha=hoodPulse;
 line(c,p=>{
  p.moveTo(0,-34);p.lineTo(0,-7);
  p.moveTo(-9,-29);p.quadraticCurveTo(-13,-14,-7,-2);
  p.moveTo(9,-29);p.quadraticCurveTo(13,-14,7,-2);
 },light,1.3);
 c.restore();

 // Sunken gold Abyssal Sovereign trident crown & third astral eye
 shape(c,p=>{
  p.moveTo(-14,-18);p.lineTo(-17,-34);p.lineTo(-7,-25);p.lineTo(0,-42);p.lineTo(7,-25);p.lineTo(17,-34);p.lineTo(14,-18);p.closePath();
 },linear(c,0,-42,0,-18,gold,'#92400e'),dark,.9);
 oval(c,0,-21,3.3,4.2,accent,'#ffffff',.6);star(c,0,-21,2.2,'#ffffff');

 // Heavy armored brow & twin fierce glowing cyan eyes
 shape(c,p=>{p.moveTo(-13,-4);p.quadraticCurveTo(-7,-9,-2,-3);p.quadraticCurveTo(0,-1,2,-3);p.quadraticCurveTo(7,-9,13,-4);},dark);
 for(const s of[-1,1]){
  oval(c,s*7,-3.5,3.2,2.1,light,dark,.7);
  oval(c,s*7.2,-3.5,1.1,1.6,dark);
 }

 // 4 foreground articulated kraken tentacles with luminous suction discs
 for(const[idx,bx,dir]of[[0,-12,-1],[1,-4.5,-.38],[2,4.5,.38],[3,12,1]]){
  const s1=Math.sin(t*2.8+idx*1.1)*6.5,s2=Math.cos(t*2.5+idx*1.3)*9;
  const ex=bx+dir*26+s2,ey=43-Math.abs(dir)*5;
  shape(c,p=>{
   p.moveTo(bx-3.8,6);
   p.bezierCurveTo(bx+dir*8+s1,20,ex-dir*6+s1*.5,33,ex,ey);
   p.bezierCurveTo(ex-dir*2+s1*.5,31,bx+dir*11+s1,19,bx+3.4,6);p.closePath();
  },linear(c,bx,6,ex,ey,shade,light),dark,.9);
  for(let j=1;j<=3;j++){
   const k=j/4,sx=bx+(ex-bx)*k+s1*.35,sy=6+(ey-6)*k;
   oval(c,sx,sy,1.45,1.45,j===3?gold:light,dark,.45);
  }
 }

 // Abyssal ink/luminescent spores
 for(let i=0;i<6;i++){
  const ph=(t*.35+i/6)%1,px=Math.sin(i*1.8+t)*38,py=26-ph*58;
  oval(c,px,py,1.3,1.3,i%2?accent:light);
 }
}

function drawLeviathan(c,pet,t){
 const [ice,sea,gold,deep,mint]=pet.colors;
 const dive=Math.sin(t*1.55),tail=Math.sin(t*2-1)*9;
 const flipper=(x,y,phase)=>{
  c.save();c.translate(x,y);c.rotate(.5*Math.sin(t*2+phase));
  shape(c,p=>{p.moveTo(4,0);p.quadraticCurveTo(3,14,-18,18);p.quadraticCurveTo(-9,11,-6,0);},linear(c,0,0,-9,18,sea,deep),mint,.7);
  c.restore();
 };
 flipper(12,10,3);flipper(-10,10,4);
 // One continuous outline from the tip of the tail to the jaw.
 shape(c,p=>{
  p.moveTo(-48,6+tail);p.bezierCurveTo(-32,19,-26,-5,-3,0);
  p.bezierCurveTo(20,5,5,-29,26,-32+dive);
  p.quadraticCurveTo(38,-33+dive,42,-25+dive);
  p.quadraticCurveTo(44,-18,28,-22+dive);
  p.bezierCurveTo(20,-19,31,12,8,18);
  p.bezierCurveTo(-14,25,-38,13,-48,6+tail);
 },linear(c,0,-13,0,20,ice,sea),deep,1.2);
 line(c,p=>{p.moveTo(-31,12);p.bezierCurveTo(32,32,12,-14,25,-23);},ice,2);
 for(let i=0;i<10;i++){
  const x=i*3.4-23,y=5+.02*x*x;
  oval(c,x,y,1.15,.85,i%2?gold:mint);
 }
 flipper(-12,12,.8);flipper(12,11,0);
 c.translate(0,dive);
 for(let i=0;i<5;i++)line(c,p=>{p.moveTo(25-i*1.8,-30+i*2);p.quadraticCurveTo(20-i*2,-37+i*2,12-i*2,-34+i*3+dive);},mint,1.35);
 oval(c,29,-27,3,Math.cos(t*2)>.992?.3:3,deep,gold,.7);
 oval(c,30,-28,.85,.85,'white');oval(c,39,-26,1,.6,deep);
 line(c,p=>{p.moveTo(33,-24);p.quadraticCurveTo(36,-22,41,-24);},deep,.65);
}

export function drawEmporiumCompanion(c,id,x,y,size,t=0){
 const pet=EMPORIUM_COMPANION_BY_ID[id];if(!pet||!c)return false;
 c.save();c.translate(x,y);c.scale(size/100,size/100);c.lineCap='round';c.lineJoin='round';
 if(pet.form==='serpent')drawSerpent(c,pet,t);
 else if(pet.form==='monarch')drawMonarch(c,pet,t);
 else if(pet.form==='kerberos')drawKerberos(c,pet,t);
 else if(pet.form==='dreadlord')drawDreadlord(c,pet,t);
 else if(pet.form==='leviathan')drawLeviathan(c,pet,t);
 else drawGoblin(c,pet,t);
 c.restore();return true;
}

const thumbs=new Map();
export function companionThumbnail(id){
 if(!EMPORIUM_COMPANION_BY_ID[id]||typeof document==='undefined')return '';
 if(!thumbs.has(id)){
  const c=document.createElement('canvas'),ctx=c.getContext?.('2d');
  if(!ctx)return '';
  c.width=480;c.height=330;
  drawEmporiumCompanion(ctx,id,240,170,290,0);
  thumbs.set(id,c.toDataURL());
 }
 return thumbs.get(id);
}
export function companionArtwork(id){return `<img class="emporium-pet-art" src="${companionThumbnail(id)}" alt="" loading="lazy">`;}

/** Exotic movement kinematics tailored per companion while staying safely onscreen across all hulls & screens. */
export function emporiumCompanionPose(pet,time,boat,layout,width,surfaceY,reduced=false){
 const t=reduced?0:time,half=layout.halfWidth;
 const water=pet.form==='dreadlord'||pet.form==='leviathan';
 const edgeGuard=pet.form==='kerberos'?22:pet.form==='dreadlord'?2:48;
 const right=width-boat.x-half,left=boat.x-half,side=right>=left?1:-1,room=Math.max(left,right)>=76;
 const baseX=room?boat.x+side*(half+(pet.form==="serpent"?74:48)):boat.x+side*Math.min(half*.65,width*.2);
 const size=pet.form==='serpent'?Math.min(128,width*.33):water?84:pet.form==='goblin'?82:92;
 const minX=size/2+2,maxX=Math.max(minX,width-size/2-2);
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
 const baseY=water?(room?surfaceY-4:surfaceY+Math.max(50,boat.height+20)):surfaceY-(room?edgeGuard:96);
 const y=reduced?baseY:baseY+bobY;
 return {x,y,angle:reduced?0:angle,size,facing:-side};
}
