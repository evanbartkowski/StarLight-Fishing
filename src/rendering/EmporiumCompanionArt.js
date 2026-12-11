import {EMPORIUM_COMPANION_BY_ID} from '../../functions/shared/EmporiumCompanions.js';
import {shape,oval,line,linear,eye,TAU} from './CreatureInk.js';

function star(c,x,y,r,color){shape(c,p=>{p.moveTo(x,y-r);p.quadraticCurveTo(x+r*.18,y-r*.18,x+r,y);p.quadraticCurveTo(x+r*.18,y+r*.18,x,y+r);p.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y);p.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r);},color);}
function lantern(c,x,y,t){c.save();c.translate(x,y);c.rotate(Math.sin(t*.8)*.08);line(c,p=>{p.moveTo(0,-12);p.quadraticCurveTo(8,-17,8,-7);},'#e4c18b',1);const g=c.createRadialGradient(0,0,1,0,0,21);g.addColorStop(0,'#ffd27b55');g.addColorStop(1,'#ffd27b00');oval(c,0,0,21,21,g);shape(c,p=>{p.moveTo(-5,-7);p.lineTo(5,-7);p.lineTo(7,6);p.quadraticCurveTo(0,10,-7,6);p.closePath();},linear(c,0,-7,0,9,'#fff4ba','#df9452'),'#e6cb94',.8);line(c,p=>{p.moveTo(-5,-4);p.lineTo(5,-4);p.moveTo(-6,5);p.lineTo(6,5);p.moveTo(0,-6);p.lineTo(0,7);},'#a6794d',.65);c.restore();}
/** Original articulated pet art. Local space is 100 units wide; particles are bounded. */
export function drawEmporiumCompanion(c,id,x,y,size,t=0){
 const pet=EMPORIUM_COMPANION_BY_ID[id];if(!pet)return false;
 const [light,shade,gold,dark,accent]=pet.colors;c.save();c.translate(x,y);c.scale(size/100,size/100);c.lineCap='round';c.lineJoin='round';
 const coat=linear(c,-20,-30,20,25,light,shade),belly=linear(c,0,-8,0,24,'#fff5df',light),sway=Math.sin(t*1.4);
 if(pet.form==='otter'){
  // The broad swimming tail emerges from the pelvis; paws cradle a brass lantern.
  shape(c,p=>{p.moveTo(-12,17);p.bezierCurveTo(-29,21,-40,37,-44,32);p.bezierCurveTo(-42,21,-29,9,-16,5);},shade,dark,.9);
  oval(c,0,8,17,23,coat,dark,1);oval(c,3,10,10,16,belly);
  c.save();c.translate(-2,-17);c.rotate(sway*.035);oval(c,-12,-10,6,7,shade,dark,.8);oval(c,12,-10,6,7,shade,dark,.8);oval(c,-12,-10,3,4,gold);oval(c,12,-10,3,4,gold);oval(c,0,0,18,16,coat,dark,1);oval(c,0,6,12,8,'#f4ead5');eye(c,-7,-1,2.6,'#607f85');eye(c,7,-1,2.6,'#607f85');oval(c,0,5,3,2,dark);line(c,p=>{p.moveTo(0,7);p.quadraticCurveTo(-1,11,-5,9);p.moveTo(0,7);p.quadraticCurveTo(1,11,5,9);},dark,.7);shape(c,p=>{p.moveTo(-17,-6);p.quadraticCurveTo(0,-16,18,-6);p.lineTo(15,-12);p.quadraticCurveTo(0,-21,-15,-12);},'#284a65',gold,.9);star(c,0,-12,3,gold);c.restore();
  oval(c,-10,25,7,4,shade,dark,.8);oval(c,13,25,7,4,shade,dark,.8);lantern(c,8,12,t);shape(c,p=>{p.moveTo(-13,0);p.quadraticCurveTo(-17,14,0,14);p.quadraticCurveTo(3,10,-2,8);p.lineTo(-7,6);},coat,dark,.8);shape(c,p=>{p.moveTo(14,0);p.quadraticCurveTo(22,7,13,12);p.lineTo(8,9);p.quadraticCurveTo(16,7,10,4);},coat,dark,.8);
  line(c,p=>{p.moveTo(-13,0);p.quadraticCurveTo(0,5,14,0);},gold,1.8);star(c,-7,1,2,gold);
 }else if(pet.form==='kitsune'){
  // Three separately rooted comet tails sweep at different phases.
  for(let i=0;i<3;i++){c.save();c.translate(-9,15);c.rotate(-.24+i*.43+Math.sin(t*.7+i)*.08);shape(c,p=>{p.moveTo(0,0);p.bezierCurveTo(-32,-1,-52,-19,-34,-40+i*5);p.bezierCurveTo(-40,-21,-12,-15,6,-7);},linear(c,-40,-30,0,10,i===1?'#f2e9ce':light,shade),dark,.8);line(c,p=>{p.moveTo(-31,-29+i*3);p.quadraticCurveTo(-34,-12,-6,-6);},gold,.8);star(c,-31,-27+i*3,2,gold);c.restore();}
  oval(c,2,10,13,20,coat,dark,1);shape(c,p=>{p.moveTo(-9,-2);p.quadraticCurveTo(5,5,13,-3);p.lineTo(6,18);p.lineTo(0,22);p.lineTo(-5,15);},belly);
  shape(c,p=>{p.moveTo(-15,-15);p.lineTo(-17,-36);p.quadraticCurveTo(-5,-31,-2,-23);p.quadraticCurveTo(5,-29,16,-37);p.lineTo(17,-14);p.quadraticCurveTo(23,-7,10,-1);p.lineTo(3,6);p.lineTo(-6,0);p.quadraticCurveTo(-24,-4,-15,-15);},coat,dark,1);
  shape(c,p=>{p.moveTo(-12,-18);p.lineTo(-13,-30);p.lineTo(-5,-21);p.moveTo(8,-23);p.lineTo(13,-31);p.lineTo(13,-17);},'#8b83b4');shape(c,p=>{p.moveTo(-17,-7);p.lineTo(-3,-6);p.lineTo(3,2);p.lineTo(9,-6);p.lineTo(19,-10);p.lineTo(10,0);p.lineTo(3,6);p.lineTo(-7,0);},'#fff7e4');eye(c,-7,-12,2.1,'#9e9abf');eye(c,10,-13,2.1,'#9e9abf');oval(c,3,-3,2,1.6,dark);star(c,2,-22,3,gold);
  shape(c,p=>{p.moveTo(-10,19);p.lineTo(-9,31);p.quadraticCurveTo(-2,34,1,30);p.lineTo(-1,19);p.moveTo(7,19);p.lineTo(7,30);p.quadraticCurveTo(15,33,17,29);p.lineTo(12,16);},shade,dark,.8);line(c,p=>{p.moveTo(-11,0);p.quadraticCurveTo(2,6,14,-1);},gold,2);star(c,4,7,2,gold);
 }else if(pet.form==='manta'){
  // Fin roots remain fixed while wing tips fold, with a tapering tail from the trunk.
  shape(c,p=>{p.moveTo(-3,13);p.bezierCurveTo(-5,28,17,28,5,43);p.bezierCurveTo(24,27,0,24,3,12);},shade,dark,.7);
  for(const side of [-1,1]){c.save();c.scale(side,1);const fold=Math.sin(t*1.8)*7;shape(c,p=>{p.moveTo(3,-17);p.bezierCurveTo(23,-20,32,-35,46,-19+fold);p.bezierCurveTo(35,-3,28,18,5,17);p.quadraticCurveTo(12,-1,3,-17);},coat,dark,.9);line(c,p=>{p.moveTo(9,-9);p.bezierCurveTo(22,-11,30,-23,40,-18+fold);p.moveTo(9,0);p.quadraticCurveTo(23,3,32,-4+fold*.3);p.moveTo(8,9);p.quadraticCurveTo(18,12,24,7);},gold,.75);for(let i=0;i<5;i++)oval(c,15+i*4,-8+Math.sin(i)*6,1.2,1.2,i%2?gold:light);c.restore();}
  oval(c,0,-1,9,22,belly,dark,.8);for(const s of [-1,1]){shape(c,p=>{p.moveTo(s*4,-17);p.bezierCurveTo(s*17,-28,s*13,-34,s*7,-27);p.quadraticCurveTo(s*15,-28,s*7,-17);},shade,gold,.7);eye(c,s*7,-11,2,'#688c9b');}oval(c,0,-5,4,5,accent,gold,.8);star(c,0,-5,2.4,'#fff8dd');for(let i=0;i<4;i++)line(c,p=>{p.moveTo(-3,5+i*3);p.quadraticCurveTo(0,7+i*3,3,5+i*3);},shade,.7);
 }else{
  // A curled plated tail, broad glass wings and an articulated long-necked head.
  shape(c,p=>{p.moveTo(-7,13);p.bezierCurveTo(-38,20,-36,42,-15,38);p.bezierCurveTo(-1,35,-9,26,-16,29);p.bezierCurveTo(-10,27,-8,32,-15,34);p.bezierCurveTo(-28,36,-23,24,1,21);},coat,dark,1);
  for(const s of [-1,1]){c.save();c.scale(s,1);c.translate(4,-1);c.rotate(Math.sin(t*1.3)*s*.055);shape(c,p=>{p.moveTo(0,0);p.quadraticCurveTo(12,-27,35,-33);p.lineTo(31,-18);p.lineTo(44,-13);p.quadraticCurveTo(21,-2,10,12);},linear(c,10,-30,25,10,'#d3e6ed99','#7776a488'),gold,.85);line(c,p=>{p.moveTo(2,-1);p.lineTo(35,-33);p.moveTo(12,-12);p.lineTo(31,-18);p.moveTo(13,-12);p.lineTo(44,-13);},gold,.7);star(c,28,-23,2,light);c.restore();}
  oval(c,1,10,12,18,coat,dark,.9);shape(c,p=>{p.moveTo(-6,12);p.bezierCurveTo(-5,-4,-14,-7,-9,-21);p.quadraticCurveTo(-15,-32,-4,-34);p.lineTo(8,-30);p.quadraticCurveTo(20,-30,22,-23);p.lineTo(13,-20);p.quadraticCurveTo(6,-13,7,0);p.lineTo(11,15);},coat,dark,1);shape(c,p=>{p.moveTo(-8,-31);p.lineTo(-14,-42);p.lineTo(-2,-34);p.moveTo(4,-32);p.lineTo(10,-41);p.lineTo(10,-29);},gold,dark,.7);eye(c,7,-27,2.5,'#8583b1');oval(c,18,-24,1,1,dark);line(c,p=>{p.moveTo(11,-19);p.lineTo(18,-20);},dark,.8);for(let i=0;i<6;i++)line(c,p=>{p.moveTo(-3,1+i*3);p.quadraticCurveTo(2,4+i*3,7,1+i*3);},gold,.8);oval(c,-7,27,7,3,shade,dark,.7);oval(c,12,26,7,3,shade,dark,.7);
  c.save();c.translate(0,-3);c.rotate(t*.12);c.scale(1,.35);line(c,p=>p.ellipse(0,0,36,36,0,0,TAU),gold,.85);for(let i=0;i<3;i++)oval(c,Math.cos(i*TAU/3)*36,Math.sin(i*TAU/3)*36,2.8,2.8,i===1?light:accent,gold,.5);c.restore();
 }
 for(let i=0;i<5;i++){const a=t*.2+i*2.4;star(c,Math.cos(a)*43,Math.sin(a*.7)*30-6,1.1+(i%2)*.6,i%2?gold:light);}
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
