import {EMPORIUM_COMPANION_BY_ID} from '../../functions/shared/EmporiumCompanions.js';
import {shape,oval,line,linear,eye,TAU} from './CreatureInk.js';

function star(c,x,y,r,color){shape(c,p=>{p.moveTo(x,y-r);p.quadraticCurveTo(x+r*.18,y-r*.18,x+r,y);p.quadraticCurveTo(x+r*.18,y+r*.18,x,y+r);p.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y);p.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r);},color);}
function glossyEye(c,x,y,r,iris,dark){
 oval(c,x,y,r*1.12,r*1.2,iris,dark,.65);
 oval(c,x,y+.2,r*.62,r*.72,dark);
 oval(c,x-r*.34,y-r*.38,r*.36,r*.36,'#ffffff');
 oval(c,x+r*.28,y+r*.32,r*.18,r*.18,'#ffffff');
}
function lantern(c,x,y,t){
 c.save();c.translate(x,y);c.rotate(Math.sin(t*.8)*.08);
 line(c,p=>{p.moveTo(0,-13);p.quadraticCurveTo(9,-18,9,-7);},'#e4c18b',1.15);
 const g=c.createRadialGradient(0,1,1,0,1,24);
 g.addColorStop(0,'#ffe7a36e');g.addColorStop(.55,'#ffb86c22');g.addColorStop(1,'#ffd27b00');
 oval(c,0,1,24,24,g);
 shape(c,p=>{p.moveTo(-5.5,-7.5);p.lineTo(5.5,-7.5);p.lineTo(7.5,6.5);p.quadraticCurveTo(0,11,-7.5,6.5);p.closePath();},linear(c,0,-8,0,10,'#fff8d6','#e8924f'),'#e6cb94',.9);
 line(c,p=>{p.moveTo(-6,-8);p.lineTo(6,-8);p.moveTo(-5.5,-4);p.lineTo(5.5,-4);p.moveTo(-6.5,5.5);p.lineTo(6.5,5.5);p.moveTo(0,-7.5);p.lineTo(0,8);},'#9a6b3e',.75);
 oval(c,0,0,2.5,3.2,'#ffffff');
 c.restore();
}

/** High-craft articulated companion art. Local space is 100 units wide; all particles stay cleanly bounded. */
export function drawEmporiumCompanion(c,id,x,y,size,t=0){
 const pet=EMPORIUM_COMPANION_BY_ID[id];if(!pet)return false;
 const [light,shade,gold,dark,accent]=pet.colors;
 c.save();c.translate(x,y);c.scale(size/100,size/100);c.lineCap='round';c.lineJoin='round';
 const coat=linear(c,-22,-32,22,26,light,shade);
 const belly=linear(c,0,-10,0,26,'#fff8eb',light);
 const sway=Math.sin(t*1.4);

 if(pet.form==='otter'){
  // Plush curled swimming tail with highlight & soft sheen
  shape(c,p=>{p.moveTo(-10,16);p.bezierCurveTo(-30,19,-42,35,-45,27);p.bezierCurveTo(-43,15,-28,7,-14,5);p.closePath();},linear(c,-42,8,-14,28,light,shade),dark,.95);
  line(c,p=>{p.moveTo(-36,24);p.quadraticCurveTo(-28,15,-16,12);},gold,.7);
  // Plump swimming torso & cream bib
  oval(c,0,8,16.5,22,coat,dark,1.05);
  oval(c,3,10,10.5,15.5,belly);
  // Cozy teal-blue striped scarf collar
  shape(c,p=>{p.moveTo(-13,0);p.quadraticCurveTo(0,7,14,0);p.lineTo(12,5);p.quadraticCurveTo(0,11,-11,5);p.closePath();},'#2b5372',gold,.85);
  star(c,-6,4,2.1,gold);
  // Expressive head with ears, soft cheek patches, whiskered muzzle & maritime cap
  c.save();c.translate(-1,-16);c.rotate(sway*.035);
  oval(c,-13.5,-9,5.5,6.5,shade,dark,.85);oval(c,13.5,-9,5.5,6.5,shade,dark,.85);
  oval(c,-13.5,-9,2.8,3.6,'#f6d9b8');oval(c,13.5,-9,2.8,3.6,'#f6d9b8');
  oval(c,0,0,17.5,15,coat,dark,1.05);
  oval(c,0,5.5,11.5,7.5,'#fcf3e1');
  oval(c,-9.5,4.2,3.4,2.1,'#f4a9a8');oval(c,9.5,4.2,3.4,2.1,'#f4a9a8');
  glossyEye(c,-6.8,-1.2,2.8,'#4d7c8a',dark);
  glossyEye(c,6.8,-1.2,2.8,'#4d7c8a',dark);
  oval(c,0,3.8,3.2,2.1,dark);
  line(c,p=>{p.moveTo(0,5.8);p.quadraticCurveTo(-1.5,9.5,-4.8,8);p.moveTo(0,5.8);p.quadraticCurveTo(1.5,9.5,4.8,8);},dark,.8);
  line(c,p=>{p.moveTo(-7,5);p.lineTo(-14,3.5);p.moveTo(-7,6.5);p.lineTo(-14,7.2);p.moveTo(7,5);p.lineTo(14,3.5);p.moveTo(7,6.5);p.lineTo(14,7.2);},shade,.6);
  // Mariner beret with gilded compass pin
  shape(c,p=>{p.moveTo(-16.5,-6);p.quadraticCurveTo(0,-15,17,-6);p.lineTo(14,-13.5);p.quadraticCurveTo(0,-22,-14,-13.5);p.closePath();},linear(c,-14,-20,14,-6,'#366487','#1f3d57'),gold,.95);
  star(c,0,-13,3.2,gold);
  c.restore();
  // Webbed flippers + paws holding lantern
  oval(c,-9,25,6.8,3.8,shade,dark,.85);oval(c,12,25,6.8,3.8,shade,dark,.85);
  lantern(c,9.5,12,t);
  shape(c,p=>{p.moveTo(-12.5,1);p.quadraticCurveTo(-16,13.5,-.5,13.5);p.quadraticCurveTo(3,9.5,-2,7.5);p.lineTo(-6.5,5.5);},coat,dark,.85);
  shape(c,p=>{p.moveTo(13.5,1);p.quadraticCurveTo(21,7,13,12);p.lineTo(8,9);p.quadraticCurveTo(15,6.5,10,4);},coat,dark,.85);

 }else if(pet.form==='kitsune'){
  // Radiant aura behind multi-tailed silhouette
  const aura=c.createRadialGradient(0,-2,4,0,-2,44);
  aura.addColorStop(0,'#e0d7ff2a');aura.addColorStop(1,'#e0d7ff00');
  oval(c,0,-2,44,44,aura);
  // Five flowing silk-flame celestial tails (3 prominent curved + 2 airy accents)
  for(let i=0;i<3;i++){
   c.save();c.translate(-8,14);c.rotate(-.26+i*.44+Math.sin(t*.7+i)*.08);
   const tailGrad=linear(c,-42,-36,6,0,i===1?'#fff7e3':light,shade);
   shape(c,p=>{p.moveTo(0,0);p.bezierCurveTo(-30,-2,-50,-22,-32,-42+i*5);p.bezierCurveTo(-37,-21,-11,-14,6,-7);p.closePath();},tailGrad,dark,.85);
   line(c,p=>{p.moveTo(-30,-30+i*3.5);p.quadraticCurveTo(-29,-13,-5,-5);},gold,.85);
   star(c,-31,-30+i*3.5,2.6,gold);
   c.restore();
  }
  // Slender sitting fox body & fluffy chest ruff
  oval(c,2,10,12.5,19,coat,dark,1);
  shape(c,p=>{p.moveTo(-9,-2);p.quadraticCurveTo(3,6,13,-3);p.bezierCurveTo(12,10,5,21,2,23);p.bezierCurveTo(-3,21,-8,10,-9,-2);p.closePath();},belly,gold,.6);
  // Pointed expressive fox head + tall inner-tufted ears + forehead star
  c.save();c.translate(2,-13);c.rotate(sway*.025);
  shape(c,p=>{p.moveTo(-15,-3);p.lineTo(-17,-25);p.quadraticCurveTo(-5,-18,-2,-10);p.quadraticCurveTo(5,-18,16,-26);p.lineTo(16,-2);p.quadraticCurveTo(21,5,9,10);p.lineTo(1,16);p.lineTo(-7,10);p.quadraticCurveTo(-22,6,-15,-3);p.closePath();},coat,dark,1);
  shape(c,p=>{p.moveTo(-12.5,-6);p.lineTo(-14,-19);p.lineTo(-5,-9.5);p.moveTo(6,-10);p.lineTo(13,-20);p.lineTo(13,-5);},'#a79ed4');
  shape(c,p=>{p.moveTo(-15,4);p.lineTo(-3,5);p.lineTo(1.5,12.5);p.lineTo(6.5,5);p.lineTo(17,2);p.lineTo(9,11);p.lineTo(1.5,16.5);p.lineTo(-7.5,11);p.closePath();},'#fffaf0');
  oval(c,-10.5,3,2.7,1.6,'#f6b0c4');oval(c,12.5,2.5,2.7,1.6,'#f6b0c4');
  glossyEye(c,-6.5,0,2.45,'#7e79b8',dark);
  glossyEye(c,8.5,-.5,2.45,'#7e79b8',dark);
  oval(c,1.8,8.5,2.1,1.6,dark);
  star(c,1.5,-9.5,3.2,gold);
  c.restore();
  // Neat slender paws & jeweled neck bell
  shape(c,p=>{p.moveTo(-9,18);p.lineTo(-8,30);p.quadraticCurveTo(-2,33,1.5,29);p.lineTo(0,18);p.moveTo(6.5,18);p.lineTo(6.5,29);p.quadraticCurveTo(14,32,16.5,28);p.lineTo(11.5,16);},shade,dark,.85);
  line(c,p=>{p.moveTo(-10.5,0);p.quadraticCurveTo(2,6,13.5,-1);},gold,2.1);
  oval(c,3,5,3.1,3.1,gold,dark,.75);star(c,3,5,1.7,'#fff9d6');

 }else if(pet.form==='manta'){
  // Trailing luminous pearl-ribbon whip tail
  shape(c,p=>{p.moveTo(-2.5,13);p.bezierCurveTo(-5,29,16,29,5,44);p.bezierCurveTo(23,28,1,24,2.5,12);p.closePath();},linear(c,0,12,8,44,shade,accent),dark,.75);
  star(c,5,44,2.5,gold);
  // Sculpted translucent undulating nacre wings with Atlantean filigree
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   const fold=Math.sin(t*1.8)*6.5;
   const wingGrad=linear(c,4,-22,42,14,light,shade);
   shape(c,p=>{p.moveTo(3,-17);p.bezierCurveTo(22,-22,33,-34,47,-18+fold);p.bezierCurveTo(36,-2,28,19,5,17);p.quadraticCurveTo(12,-1,3,-17);p.closePath();},wingGrad,dark,.95);
   line(c,p=>{p.moveTo(9,-9);p.bezierCurveTo(22,-11,30,-22,41,-17+fold);p.moveTo(9,0);p.quadraticCurveTo(22,4,33,-3+fold*.3);p.moveTo(8,9);p.quadraticCurveTo(18,12,25,7);},gold,.8);
   for(let i=0;i<5;i++)oval(c,15+i*4.2,-8+Math.sin(i)*5.5,1.45,1.45,i%2?gold:'#fff8dc');
   c.restore();
  }
  // Pearlescent central mantle, curved cephalic lobes & crest jewel
  oval(c,0,-1,9.5,22,belly,dark,.9);
  for(const s of [-1,1]){
   shape(c,p=>{p.moveTo(s*4,-17);p.bezierCurveTo(s*17,-29,s*14,-35,s*7,-27);p.quadraticCurveTo(s*14,-28,s*7,-17);p.closePath();},shade,gold,.8);
   glossyEye(c,s*6.8,-11.5,2.2,'#4c8899',dark);
  }
  oval(c,0,-5,4.4,5.6,accent,gold,.9);star(c,0,-5,2.8,'#fffbe6');
  for(let i=0;i<4;i++)line(c,p=>{p.moveTo(-3.2,5+i*3);p.quadraticCurveTo(0,7+i*3,3.2,5+i*3);},shade,.75);

 }else{
  // Vesper Orrery Drake: curled spined tail, luminous stained-glass wings & brass armillary orbit
  shape(c,p=>{p.moveTo(-7,13);p.bezierCurveTo(-39,20,-36,42,-15,38);p.bezierCurveTo(-1,35,-9,26,-16,29);p.bezierCurveTo(-10,27,-8,32,-15,34);p.bezierCurveTo(-28,36,-23,24,1,21);p.closePath();},coat,dark,1);
  for(const s of [-1,1]){
   c.save();c.scale(s,1);c.translate(4,-1);c.rotate(Math.sin(t*1.3)*s*.055);
   shape(c,p=>{p.moveTo(0,0);p.quadraticCurveTo(13,-28,36,-33);p.lineTo(31,-18);p.lineTo(44,-12);p.quadraticCurveTo(21,-1,10,12);p.closePath();},linear(c,10,-32,28,10,'#e2f3fcbb','#736aa699'),gold,.95);
   line(c,p=>{p.moveTo(2,-1);p.lineTo(36,-33);p.moveTo(12,-12);p.lineTo(31,-18);p.moveTo(13,-12);p.lineTo(44,-12);},gold,.75);
   star(c,27,-22,2.2,'#fffbeb');
   c.restore();
  }
  oval(c,1,10,12,18,coat,dark,.95);
  shape(c,p=>{p.moveTo(-6,12);p.bezierCurveTo(-5,-4,-14,-7,-9,-21);p.quadraticCurveTo(-15,-32,-4,-34);p.lineTo(8,-30);p.quadraticCurveTo(20,-30,22,-23);p.lineTo(13,-20);p.quadraticCurveTo(6,-13,7,0);p.lineTo(11,15);p.closePath();},coat,dark,1);
  shape(c,p=>{p.moveTo(-8,-31);p.lineTo(-14,-43);p.lineTo(-2,-34);p.moveTo(4,-32);p.lineTo(11,-42);p.lineTo(10,-29);},gold,dark,.8);
  glossyEye(c,7,-27,2.6,'#8d86cf',dark);
  oval(c,18.2,-24.2,1.1,1.1,dark);
  line(c,p=>{p.moveTo(11,-19);p.lineTo(18,-20);},dark,.85);
  for(let i=0;i<6;i++)line(c,p=>{p.moveTo(-3,1+i*3);p.quadraticCurveTo(2,4+i*3,7,1+i*3);},gold,.85);
  oval(c,-7,27,7,3,shade,dark,.75);oval(c,12,26,7,3,shade,dark,.75);
  c.save();c.translate(0,-3);c.rotate(t*.12);c.scale(1,.35);line(c,p=>p.ellipse(0,0,36,36,0,0,TAU),gold,.95);
  for(let i=0;i<3;i++)oval(c,Math.cos(i*TAU/3)*36,Math.sin(i*TAU/3)*36,2.9,2.9,i===1?'#fffbe6':accent,gold,.6);
  c.restore();
 }
 for(let i=0;i<6;i++){const a=t*.2+i*2.1;star(c,Math.cos(a)*43,Math.sin(a*.7)*30-6,1.2+(i%2)*.65,i%2?gold:light);}
 c.restore();return true;
}
const thumbs=new Map();
export function companionThumbnail(id){if(!EMPORIUM_COMPANION_BY_ID[id]||typeof document==='undefined')return '';if(!thumbs.has(id)){const c=document.createElement('canvas');c.width=480;c.height=330;drawEmporiumCompanion(c.getContext('2d'),id,240,170,310,0);thumbs.set(id,c.toDataURL());}return thumbs.get(id);}
export function companionArtwork(id){return `<img class="emporium-pet-art" src="${companionThumbnail(id)}" alt="" loading="lazy">`;}
export function emporiumCompanionPose(pet,time,boat,layout,width,surfaceY,reduced=false){
 const t=reduced?0:time,water=pet.form==='otter'||pet.form==='manta',half=layout.halfWidth;
 const right=width-boat.x-half,left=boat.x-half,side=right>=left?1:-1,room=Math.max(left,right)>=76;
 // A broad late-game hull on a phone leaves no safe side berth: swim below it.
 const x=room?boat.x+side*(half+40):boat.x+side*Math.min(half*.65,width*.2);
 return {x:Math.max(34,Math.min(width-34,x+Math.sin(t*.42)*5)),y:water?(room?surfaceY-6:surfaceY+Math.max(50,boat.height+20))+Math.sin(t*.9)*2:surfaceY-(room?48:98)+Math.sin(t*.65)*5,angle:Math.sin(t*.6)*.035,size:water?62:60};
}
