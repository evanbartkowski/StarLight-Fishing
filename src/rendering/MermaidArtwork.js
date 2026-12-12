import {shape,oval,line,linear,TAU} from './CreatureInk.js';
import {getMermaidDesign} from '../data/MermaidDesigns.js';

// Fluid horizontal swimming wave: serene upper carriage while flexible waist, hips, flukes and lush hair ripple behind.
export function mermaidPose(t){
 return {
  tail:Math.sin(t*.85)*3.4,
  fluke:Math.sin(t*.85-.95)*4.2,
  hair:Math.sin(t*.62-.75)*2.8,
  hairSec:Math.cos(t*.58-.35)*2.2,
  arm:Math.sin(t*.55+.7)*1.8,
  head:Math.sin(t*.48)*.5,
  bob:Math.sin(t*.65)*.85,
  t,
 };
}
const ink='#5c45658a',skinInk='#b079847c';

function jewel(c,x,y,r,color){
 shape(c,p=>{
  p.moveTo(x,y-r);p.quadraticCurveTo(x+r*.24,y-r*.24,x+r*.75,y);
  p.quadraticCurveTo(x+r*.24,y+r*.24,x,y+r);p.quadraticCurveTo(x-r*.24,y+r*.24,x-r*.75,y);
  p.quadraticCurveTo(x-r*.24,y-r*.24,x,y-r);
 },color);
}

function hairMass(c,d,color,p){
 const royal=d.style==='royal',moon=d.style==='moon',chrono=d.style==='chrono',rose=d.style==='roseveil';
 const tip=royal?-49:chrono?-47:-42,h=p.hair,s=p.hairSec;
 const coat=linear(c,34,-28,tip,-2,color,d.fin);
 // Lush voluminous billowing locks streaming horizontally behind her head & shoulders
 shape(c,q=>{
  q.moveTo(39,-16+p.head);
  q.bezierCurveTo(32,-31,14,-30,-2,-23);
  q.bezierCurveTo(-18,-15+h,tip-6,-28+h,tip,-15+h*.8);
  q.quadraticCurveTo(tip+4,-9+h,tip+11,-11+s);
  q.bezierCurveTo(tip-1,-4+s,-22,-1+h,-10,-5+s);
  q.bezierCurveTo(-24,3+s,-5,6,11,-2);
  q.bezierCurveTo(21,1,29,-5,34,-9);
  q.closePath();
 },coat,ink,.42);
 // Layered flowing waves curving into delicate tapered tips
 for(let i=0;i<4;i++){
  const y=-22+i*4.6,tx=tip+6+i*7.5+(i===1?-4:0);
  shape(c,q=>{
   q.moveTo(28-i*2,y);
   q.bezierCurveTo(8,y-6+h*.25,-12,y+6+h,tx,y+3+s);
   q.bezierCurveTo(tx-9,y+7+s,-11,y+12+h,12,y+3);
   q.quadraticCurveTo(22,y+1,28-i*2,y);
  },linear(c,20,y,tx,y+8,i%2?color:d.fin,color));
 }
 // Glossy filament highlights caught in current
 for(let i=0;i<8;i++){
  const y=-23+i*2.6,tx=tip+7+i*2.8;
  line(c,q=>{q.moveTo(29-i*.8,y);q.bezierCurveTo(9,y-5,-9,y+7+h*.5,tx,y+3+s);},i%3?'#fff8e642':'#f4fff675',i%3?.3:.6);
 }
 // Style-specific upper hair silhouettes (chignon bun for Royal, crescent wisps for Moon, ribbon trails for Chrono)
 if(royal){
  oval(c,24,-25+p.head*.4,5.6,4.8,coat,ink,.4);
  line(c,q=>{q.moveTo(20,-25+p.head*.4);q.quadraticCurveTo(24,-29+p.head*.4,28,-24+p.head*.4);},'#fff2d490',.55);
 }else if(moon||chrono){
  shape(c,q=>{q.moveTo(26,-23);q.bezierCurveTo(13,-31,1,-27,-9,-21+h*.5);q.bezierCurveTo(3,-23,14,-25,26,-21);},d.light+'cc',ink,.3);
 }else if(rose){
  shape(c,q=>{q.moveTo(31,-22);q.bezierCurveTo(20,-30,8,-29,-2,-23+h*.4);q.bezierCurveTo(8,-23,19,-23,31,-19);},color,ink,.35);
 }
}

function flukes(c,d,p,fin){
 const root={x:-43,y:4+p.tail};
 const royal=d.style==='royal',moon=d.style==='moon',song=d.style==='song',rose=d.style==='roseveil',chrono=d.style==='chrono';
 for(const side of [-1,1]){
  const tipX=royal?-70:chrono?-68:moon?-66:-65;
  const span=royal?22:song?20:rose?19:18;
  const tipY=root.y+side*span+p.fluke*.75;
  const contour=q=>{
   q.moveTo(root.x+2,root.y+side*.4);
   if(song){
    q.bezierCurveTo(-51,root.y+side*12,-56,tipY+side*2,tipX+2,tipY);
    q.bezierCurveTo(tipX+8,tipY-side*7,-57,root.y+side*7,-62,root.y+side*3.2);
    q.quadraticCurveTo(-53,root.y+side*1.5,root.x+2,root.y+side*.4);
   }else if(rose){
    q.bezierCurveTo(-52,root.y+side*6,-55,tipY-side*3,tipX,tipY+side*1.5);
    q.bezierCurveTo(tipX-2,tipY-side*10,-58,root.y+side*4,-55,root.y+side*1.6);
    q.quadraticCurveTo(-49,root.y+side*1.2,root.x+2,root.y+side*.4);
   }else{
    q.bezierCurveTo(-53,root.y+side*6,-54,tipY-side*1,tipX,tipY);
    q.bezierCurveTo(tipX+3,tipY-side*8,-60,root.y+side*3,-56,root.y+side*1.1);
    q.quadraticCurveTo(-49,root.y+side*1.2,root.x+2,root.y+side*.4);
   }
  };
  // Translucent iridescent butterfly/veil tailfin
  c.save();c.globalAlpha=.92;
  shape(c,contour,linear(c,root.x,root.y,tipX,tipY,d.light,fin),ink,.45);
  c.beginPath();contour(c);c.clip();
  for(let r=0;r<7;r++){
   line(c,q=>{q.moveTo(root.x,root.y);q.bezierCurveTo(-53,root.y+side*(r*1.9),-56,tipY-side*(r*1.9),tipX+2,tipY-side*(r*1.5));},r%2?'#f4ffff88':'#ffffff48',.42);
  }
  c.restore();
  if(royal||chrono){
   shape(c,q=>{q.moveTo(-44,root.y);q.quadraticCurveTo(-57,root.y+side*7,-67,root.y+side*6);q.quadraticCurveTo(-61,root.y,-44,root.y);},fin+'85',null);
  }
 }
}

function tailBody(c,d,p,tail,fin){
 flukes(c,d,p,fin);
 const ty=p.tail;
 // Natural curvy female hips swelling into an athletic horizontal S-curve mermaid tail
 const contour=q=>{
  q.moveTo(4,-3.4);
  q.bezierCurveTo(-4,-5.4,-14,-1.2+ty*.22,-27,.2+ty*.55);
  q.quadraticCurveTo(-37,1.4+ty*.85,-44,2.5+ty);
  q.quadraticCurveTo(-46,4.8+ty,-43,6.6+ty);
  q.bezierCurveTo(-32,12.5+ty*.5,-16,13.4+ty*.15,-4,11.6);
  q.bezierCurveTo(3,10.6,8,7.4,8.6,3.2);
  q.quadraticCurveTo(8.5,-2.2,4,-3.4);
  q.closePath();
 };
 shape(c,contour,linear(c,-2,-5,-10,13,d.light,tail),'#31587275',.55);
 c.save();c.beginPath();contour(c);c.clip();
 // Delicate overlapping diamond/scalloped iridescent mermaid scales
 for(let row=0;row<5;row++)for(let col=0;col<11;col++){
  const x=5-col*4.4+(row%2)*2.1,y=-2.6+row*3.1+Math.sin(col*.42)*1.4+ty*(col*.075);
  line(c,q=>{q.moveTo(x-1.6,y);q.quadraticCurveTo(x,y+2.3,x+1.6,y);},row%2?'#fcfff66b':'#224d6654',.42);
 }
 // Glossy opalescent sheen along upper tail ridge
 const sheen=linear(c,-18,-4,-16,10,'#ffffff88','#ffffff00');
 shape(c,q=>{q.moveTo(7,-2);q.bezierCurveTo(-10,-3,-22,4+ty*.4,-42,3.5+ty);q.bezierCurveTo(-21,6.5+ty*.3,-9,.5,7,1.5);},sheen);
 c.restore();

 // Translucent dorsal/hip ribbons on higher realms/styles for distinct silhouettes
 if(['royal','moon','chrono','song'].includes(d.style)){
  shape(c,q=>{q.moveTo(-7,-2.2);q.quadraticCurveTo(-15,-10.5,-26,-3.5+ty*.3);q.quadraticCurveTo(-20,.6,-30,1.8+ty*.6);q.quadraticCurveTo(-15,3.5,-7,-2.2);},fin+'62','#f0fff475',.35);
 }
 if(['moon','pearl','roseveil'].includes(d.style)){
  shape(c,q=>{q.moveTo(-5,10.5);q.quadraticCurveTo(-14,17,-23,10.2+ty*.25);q.quadraticCurveTo(-14,11.5,-5,10.5);},fin+'55','#f4f8ff68',.3);
 }
 if(d.style==='roseveil'){
  for(let i=0;i<4;i++)jewel(c,-12-i*7,5.2+Math.sin(i)*1.8+ty*i*.18,1.55,i%2?fin:d.bodice);
 }
}

function arms(c,d,p,front){
 const a=p.arm*.65,skin=linear(c,24,-3,35,12,'#fff2e8',d.skin);
 if(!front){
  // Far arm gliding forward-outward with soft grace matching anime reference pose
  shape(c,q=>{
   q.moveTo(27,-2.8);
   q.bezierCurveTo(32,-.5,33,4.2+a*.5,37.5,6.2+a);
   q.quadraticCurveTo(42,7+a,46.2,3.4+a);
   q.quadraticCurveTo(48.5,2+a,49.8,2.7+a);
   q.quadraticCurveTo(49.2,4.4+a,45.5,6+a);
   q.bezierCurveTo(40.5,9+a,35,9.5+a*.6,31,4.8+a*.3);
   q.quadraticCurveTo(28,1.5,26,-1.4);q.closePath();
  },skin,skinInk,.38);
  return;
 }
 // Near slender arm sweeping gently back/below waist with tapered graceful fingers
 shape(c,q=>{
  q.moveTo(22.5,-2.5);
  q.bezierCurveTo(18.5,1,15.5,6.2+a*.7,13,10+a);
  q.quadraticCurveTo(10.5,13+a,7.2,13.5+a);
  q.quadraticCurveTo(6.5,12.2+a,9.5,11+a);
  q.bezierCurveTo(12.2,9.8+a,14.5,5.5+a*.6,18.2,1.5);
  q.quadraticCurveTo(20.5,-1,22.5,-2.5);q.closePath();
 },skin,skinInk,.38);
 line(c,q=>{q.moveTo(21.2,-1.2);q.quadraticCurveTo(16.8,4.8+a*.6,12.5,10.5+a);},'#fff9f180',.5);
 for(let i=0;i<2;i++)line(c,q=>{q.moveTo(9.4-i*.6,11.6+a+i*.45);q.quadraticCurveTo(7.4,12.7+a+i*.55,6.1,12.9+a+i*.7);},'#b889907a',.25);
 if(['song','chrono'].includes(d.style))oval(c,15.5,6.8+a*.7,1.7,.95,d.light,'#fff2ce90',.25);
}

function shellCup(c,cx,cy,rx,ry,rot,d){
 c.save();c.translate(cx,cy);c.rotate(rot);
 const fill=linear(c,0,-ry,0,ry,d.bodiceTrim,d.bodice);
 // Scalloped seashell contour with natural fluted ridges
 shape(c,q=>{
  q.moveTo(0,ry*.82);
  q.bezierCurveTo(-rx*.75,ry*.95,-rx*1.12,ry*.05,-rx*.86,-ry*.66);
  q.quadraticCurveTo(-rx*.45,-ry*1.05,0,-ry*.88);
  q.quadraticCurveTo(rx*.45,-ry*1.05,rx*.86,-ry*.66);
  q.bezierCurveTo(rx*1.12,ry*.05,rx*.75,ry*.95,0,ry*.82);
  q.closePath();
 },fill,'#7d5a798c',.38);
 for(let i=-2;i<=2;i++){
  line(c,q=>{q.moveTo(0,ry*.68);q.quadraticCurveTo(i*rx*.22,0,i*rx*.34,-ry*.78);},'#fff8ee96',.28);
 }
 line(c,q=>{q.moveTo(-rx*.55,-ry*.72);q.quadraticCurveTo(0,-ry*.95,rx*.55,-ry*.72);},'#ffffff9c',.45);
 c.restore();
}

function torso(c,d,p,tail){
 const hy=p.head*.25;
 const skinFill=linear(c,29,-5,9,10,'#fff5ec',d.skin);
 // Curvy horizontal feminine torso: neck -> sloped upper back -> contoured bust -> slender cinched waist -> rounded hips
 shape(c,q=>{
  q.moveTo(28.5,-6.2+hy);
  // Spine & narrow graceful waist dipping subtly then billowing over hip top
  q.bezierCurveTo(22.5,-4.4,16.5,-2.6,10,-2.6);
  q.bezierCurveTo(6.2,-2.6,4,-3.8,3.2,-3.2);
  // Hip rim curving cleanly along V-waistline
  q.bezierCurveTo(6.5,.4,8.2,5.6,6.6,10.2);
  // Rounded feminine lower hip & soft slender waist hollow leading to full curved bust
  q.bezierCurveTo(10.5,8.2,14.8,6.6,18.2,5.8);
  q.bezierCurveTo(22.8,6.6,26.8,5.6,29.5,2.4);
  q.bezierCurveTo(31.2,.4,31.2,-2.4,30.2,-5.6+hy);
  q.closePath();
 },skinFill,skinInk,.42);

 // Delicate collarbone, cleavage/sternum warmth & navel hint matching reference anatomy
 line(c,q=>{q.moveTo(27.8,-3.6+hy);q.quadraticCurveTo(25.2,-1.6,22.8,-2.1);},'#b98b8d66',.32);
 line(c,q=>{q.moveTo(24.5,1.2);q.quadraticCurveTo(26.6,2.8,26.2,4.4);},'#b583884d',.3);
 oval(c,12.2,3.4,.5,.36,'#b98b8d70');
 line(c,q=>{q.moveTo(19,5.3);q.bezierCurveTo(14.5,6,11.2,7.5,7.8,9.2);},'#fff8ef77',.42);

 // Paired scalloped seashells covering both breasts + delicate pearl strap
 line(c,q=>{q.moveTo(18.6,-.4);q.quadraticCurveTo(22.2,.2,26.2,1.2);},'#fff3dd99',.35);
 shellCup(c,28.1,1.65,2.75,2.85,.35,d);
 shellCup(c,22.9,3.55,3.25,3.2,.18,d);
 oval(c,25.8,2.6,.9,.95,d.light,'#f6dfaf',.3);

 // Translucent ruffled waist peplum / opal fin-belt echoing reference art
 shape(c,q=>{
  q.moveTo(2.4,-3.8);q.bezierCurveTo(5.8,-1.5,8.6,3.2,6.4,11.2);
  q.quadraticCurveTo(3.2,11.8,2.2,9.8);q.bezierCurveTo(5.2,4.5,4.4,.5,1.4,-2.2);q.closePath();
 },linear(c,3,-3,7,11,d.light+'cc',tail+'dd'),'#fff7e888',.4);
 line(c,q=>{q.moveTo(3.2,-3.2);q.bezierCurveTo(6.6,-.2,8,4.8,6.2,10.5);},'#fae7c8b8',.55);
 jewel(c,6.5,3.6,1.15,d.light);
}

function eye(c,x,y,scale,color){
 c.save();c.translate(x,y);c.scale(scale,scale);
 const lid=q=>{q.moveTo(-2,.15);q.bezierCurveTo(-1.3,-1.45,1.25,-1.45,1.95,-.05);q.bezierCurveTo(1.2,1.35,-1.25,1.45,-2,.15);};
 shape(c,lid,'#fffbf5');
 c.save();c.beginPath();lid(c);c.clip();
 oval(c,.2,.12,1.08,1.28,color);
 oval(c,.25,.25,.58,.86,'#1f2d42');
 oval(c,-.22,-.48,.42,.44,'#ffffff');
 oval(c,.62,.45,.22,.22,'#e2f7ff');
 c.restore();
 line(c,q=>{q.moveTo(-2.15,-.18);q.bezierCurveTo(-1.3,-1.65,1.25,-1.65,2.05,-.12);},'#362642',.52);
 line(c,q=>{q.moveTo(-1.85,-.45);q.lineTo(-2.45,-.85);q.moveTo(1.65,-.45);q.lineTo(2.1,-.75);},'#362642',.32);
 line(c,q=>{q.moveTo(-1.6,.72);q.quadraticCurveTo(.1,1.38,1.55,.45);},'#bc879c77',.22);
 c.restore();
}

function accessory(c,d,h){
 const x=28.5,y=-17.5+h;
 if(['flower','rose'].includes(d.accessory)){
  for(let i=0;i<5;i++){const a=i*TAU/5;oval(c,x+Math.cos(a)*1.7,y+Math.sin(a)*1.7,1.65,1.2,d.accessory==='rose'?'#f099bb':'#f3d58e','#fff0d666',.25);}
  oval(c,x,y,.8,.8,'#fff3c4');
 }else if(d.accessory==='moon_crown'){
  line(c,q=>{q.moveTo(29.5,-19+h);q.quadraticCurveTo(35,-22+h,39,-17.5+h);},'#dce6f2',.5);
  shape(c,q=>{q.moveTo(33.5,-22+h);q.quadraticCurveTo(37.5,-21+h,35.5,-18+h);q.quadraticCurveTo(33.5,-19+h,33.5,-22+h);},'#f8e2ae');
 }else if(d.accessory==='star_tiara'){
  line(c,q=>{q.moveTo(29,-18.5+h);q.quadraticCurveTo(34,-21.5+h,39,-17+h);},'#f3deb5',.55);
  jewel(c,33.5,-20.2+h,2,'#f7e6b7');
 }else if(d.accessory==='star'){
  // Starfish + scallop seashell clip echoing reference art!
  jewel(c,x,y,2.35,'#f4a7c4');oval(c,x-1.2,y-2,1.4,1.1,d.bodiceTrim,'#8b6d9c77',.25);
 }else{
  for(let i=0;i<4;i++)oval(c,28+i*1.65,-18+h-Math.sin(i*.75),.68,.68,'#fff3e2','#ceb7ad88',.22);
 }
}

function face(c,d,hair,p){
 c.save();c.translate(0,p.head);
 // Soft 3/4 anime face oriented horizontally forward (+X): delicate forehead, cute soft cheek & dainty chin
 shape(c,q=>{
  q.moveTo(28.5,-12.6);
  q.bezierCurveTo(28.8,-19.2,36.2,-20.5,39.8,-15.5);
  q.quadraticCurveTo(41.2,-13.4,40.8,-10.5);
  q.quadraticCurveTo(41.7,-8.7,40.6,-8.2);
  q.bezierCurveTo(40.2,-4.2,36.4,-2.4,33.4,-3.2);
  q.bezierCurveTo(30.8,-4,29.2,-6.4,28.5,-9.5);
  q.closePath();
 },linear(c,30,-16,40,-3,'#fff5ed',d.skin),skinInk,.35);

 // Rosy anime cheek blush, twin expressive eyes, dainty nose & coral lips
 oval(c,33.6,-7.1,2.1,.85,'#ef98ac36');
 eye(c,33.6,-10.8,.9,d.eye);
 eye(c,38.8,-10.9,.68,d.eye);
 line(c,q=>{q.moveTo(31.5,-13.3);q.quadraticCurveTo(33.5,-14.3,35.4,-13.3);q.moveTo(37.4,-13.4);q.quadraticCurveTo(38.7,-14.1,39.8,-13.3);},'#7c5472ab',.3);
 line(c,q=>{q.moveTo(37.4,-9.3);q.quadraticCurveTo(37.1,-8.1,38,-7.9);},'#b88e9988',.28);
 shape(c,q=>{q.moveTo(35.3,-5.8);q.quadraticCurveTo(36.7,-6.4,37.3,-6);q.quadraticCurveTo(38,-6.4,38.9,-5.9);q.quadraticCurveTo(37.1,-4.2,35.3,-5.8);},'#db899ec0');
 line(c,q=>{q.moveTo(35.5,-5.8);q.quadraticCurveTo(37.1,-5.4,38.7,-5.9);},'#9b677f77',.22);

 // Delicate pointed elfin mermaid ear peek with tiny pearl drops
 shape(c,q=>{q.moveTo(28.8,-10.2);q.quadraticCurveTo(24.5,-11.5,24.8,-9.2);q.quadraticCurveTo(27.2,-8.2,29,-8.5);},d.skin,skinInk,.25);
 oval(c,29.2,-6.5,.6,.85,'#fff4e0','#c2aaa2',.22);

 // Graceful parted crown & flowing temple/cheek bangs framing face cleanly
 shape(c,q=>{
  q.moveTo(28.3,-7.4);
  q.bezierCurveTo(23.5,-13,26,-23,34,-22);
  q.quadraticCurveTo(42,-21.8,41.6,-14.2);
  q.bezierCurveTo(37,-20,33,-17.5,30.6,-12.2);
  q.quadraticCurveTo(29.3,-9,28.3,-7.4);
 },linear(c,32,-22,27,-7,hair,d.fin),ink,.35);
 shape(c,q=>{
  q.moveTo(31,-16.5);
  q.bezierCurveTo(23,-13.5,25,-3,19,1.2+p.hair*.18);
  q.bezierCurveTo(27.5,-1,28.2,-7.5,29.4,-11.2);
  q.quadraticCurveTo(30.6,-14,31,-16.5);
 },hair,ink,.3);
 line(c,q=>{q.moveTo(28.4,-14.2);q.bezierCurveTo(27.6,-19.8,33,-21.5,37.5,-19.2);},'#f8fff488',.55);
 line(c,q=>{q.moveTo(28,-11);q.bezierCurveTo(27,-6.5,27.5,-2.5,23,0);},'#fff6e84d',.38);

 accessory(c,d,0);
 c.restore();
}

export function drawMermaid(c,s,t=0,fish=null){
 if(s.shape!=='mermaid'&&s.id!=='chrono_void_mermaid')return false;
 const reduced=!!(fish?.options?.reducedMotion||globalThis.__starlightSettings?.reducedMotion);
 const p=mermaidPose(reduced?.9:t),d=getMermaidDesign(s);
 const hair=fish?.hairColor||s.hairColors?.[0]||d.hairColors[0];
 const tail=fish?.isShiny&&fish.shinyColors?fish.shinyColors[0]:d.tail;
 const fin=fish?.isShiny&&fish.shinyColors?fish.shinyColors[2]:d.fin;
 c.save();
 try{
  c.translate(4,p.bob);
  c.lineCap='round';c.lineJoin='round';
  hairMass(c,d,hair,p);
  arms(c,d,p,false);
  tailBody(c,d,p,tail,fin);
  torso(c,d,p,tail);
  arms(c,d,p,true);
  face(c,d,hair,p);
  if(['moon','chrono','roseveil'].includes(d.style)){
   jewel(c,-18,4.2+p.tail*.3,1.15,d.light);
   jewel(c,-48,9.5+p.fluke*.3,.9,d.light);
  }
 }finally{c.restore();}
 return true;
}
