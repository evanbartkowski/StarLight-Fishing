import {shape,oval,line,linear,TAU} from './CreatureInk.js';
const star=(c,x,y,r,color)=>shape(c,p=>{p.moveTo(x-r,y);p.quadraticCurveTo(x,y-r*.2,x,y-r*1.6);p.quadraticCurveTo(x+r*.15,y,x+r,y);p.quadraticCurveTo(x,y+r*.2,x,y+r*1.6);p.quadraticCurveTo(x-r*.15,y,x-r,y);},color);
const clock=t=>globalThis.__starlightSettings?.reducedMotion?0:Number.isFinite(t)?t:0;

export function drawQuasarSquid(c,time=0){
 const t=clock(time);c.save();try{
  // Polar jets and the tilted accretion disk belong to the crown, not a large screen aura.
  for(const side of [-1,1]){
   shape(c,p=>{p.moveTo(6,side*3);p.lineTo(11+side*2,side*37);p.quadraticCurveTo(8,side*27,10,side*3);p.closePath();},'#a4dbff18');
   line(c,p=>{p.moveTo(8,side*5);p.quadraticCurveTo(10,side*21,11,side*35);},'#ceeaff45',.65);
  }
  oval(c,7,-8,21,5.5,null,'#a6b4f078',.9);
  for(let i=0;i<8;i++){
   const y=(i-3.5)*2.3,flow=Math.sin(t*.85-i*.42)*3,tip=-49-(i%3)*3;
   line(c,p=>{p.moveTo(-12,y);p.bezierCurveTo(-28,y*1.2+flow,-34,y*2-flow,tip,y*2+flow);},i%2?'#698bc8':'#826cba',2.1-(i%3)*.22);
   line(c,p=>{p.moveTo(-13,y-.3);p.bezierCurveTo(-28,y*1.2+flow-.3,-34,y*2-flow-.3,tip,y*2+flow-.3);},'#c8ddf67a',.55);
   for(let j=0;j<3;j++)oval(c,-21-j*8,y*(1.2+j*.22)+Math.sin(t*.85-i*.42+j*.5)*2,.6,.8,'#b3a5ee88');
  }
  for(const side of [-1,1])shape(c,p=>{p.moveTo(9,side*5);p.bezierCurveTo(14,side*17,29,side*(24+Math.sin(t)*.8),34,side*18);p.quadraticCurveTo(29,side*8,27,0);p.closePath();},linear(c,14,-18,32,15,'#a7b6e9','#49477e'),'#c2d8e9a0',.65);
  shape(c,p=>{p.moveTo(-16,-8);p.bezierCurveTo(-7,-15,19,-17,33,0);p.bezierCurveTo(21,15,-6,14,-16,8);p.closePath();},linear(c,-12,-12,23,13,'#343c75','#9b6db4'),'#9abfda',.8);
  shape(c,p=>{p.moveTo(-12,-7);p.quadraticCurveTo(8,-15,27,-2);p.quadraticCurveTo(8,-7,-12,-3);p.closePath();},'#dbe8fb24');
  for(let i=0;i<13;i++){const x=-7+(i*13%32),y=Math.sin(i*2.4)*6;oval(c,x,y,.4+(i%3)*.18,.45,'#d8d8f4a0');}
  oval(c,9,0,7,4.3,linear(c,3,-3,15,3,'#b8dcf1','#6c82bf'));
  star(c,10,0,3,'#f3e7b6');
  // A compact royal diadem encircles the quasar nucleus.
  line(c,p=>{p.moveTo(-1,-10);p.lineTo(1,-15);p.lineTo(5,-12);p.lineTo(9,-20);p.lineTo(13,-13);p.lineTo(18,-17);p.lineTo(19,-10);},'#e0d3a1',1.1);
  oval(c,9,-12,13,3,null,'#fff0c8aa',.8);
  for(const y of [-4,4]){oval(c,-12,y,2.6,2.7,'#c9e7f1','#486187',.6);oval(c,-11.8,y,1.3,1.8,'#18324f');oval(c,-11.3,y-.6,.6,.6,'#f4fbff');}
  for(let i=0;i<6;i++){const life=(t*.11+i*.167)%1;c.globalAlpha=(1-life)*.6;star(c,-21-life*35,Math.sin(i*2.4)*18+life*4,.7+(i%2)*.4,'#d9d5f4');}
 }finally{c.restore();}return true;
}

export function drawMoonveilManta(c,time=0){
 const t=clock(time),wave=Math.sin(t*.75)*2.7;c.save();try{
  for(const side of [-1,1]){
   shape(c,p=>{p.moveTo(18,side*2);p.bezierCurveTo(5,side*18,-8,side*(38+wave),-27,side*(32+wave*.7));p.bezierCurveTo(-18,side*23,-29,side*10,-13,0);p.closePath();},linear(c,-22,-33,16,32,'#c3d9eb70','#8b86bd45'),'#d5e3f097',.65);
   shape(c,p=>{p.moveTo(19,side*2);p.bezierCurveTo(6,side*14,-3,side*(30+wave),-19,side*29);p.quadraticCurveTo(-12,side*15,-12,side*2);p.closePath();},linear(c,10,-30,-13,31,'#a4bee2','#7679ac'),'#b3cfe0b0',.7);
   for(let i=0;i<4;i++)line(c,p=>{p.moveTo(9-i*3,side*3);p.quadraticCurveTo(-i*4,side*17,-18+i*4,side*(27+wave-i*3));},'#e7e6f166',.55);
   for(let i=0;i<6;i++){const x=-13+i*4,y=side*(10+Math.sin(i*.5)*8);oval(c,x,y,.55+(i%2)*.25,.55,'#edf0ffad');}
   line(c,p=>{p.moveTo(-21,side*(29+wave));p.bezierCurveTo(-34,side*35,-42,side*(22+Math.sin(t*.6)*3),-56,side*27);},'#c5cee66a',.65);
  }
  line(c,p=>{p.moveTo(-12,0);p.bezierCurveTo(-30,4+wave,-43,-4-wave,-58,2);},'#c4b5d9',1.15);
  oval(c,1,0,19,5.5,linear(c,2,-5,2,5,'#dfdfef','#8f99c1'),'#dae9f4a6',.6);
  for(const side of [-1,1]){line(c,p=>{p.moveTo(14,side*2);p.quadraticCurveTo(27,side*9,28,side*3);},'#cfdff0',1.5);oval(c,17,side*3.4,1.55,1.8,'#263b62');oval(c,17.5,side*3.4-.4,.55,.55,'#e9f8ff');}
  // A pearl moon on the brow and an airy crescent floating behind the wing.
  oval(c,3,0,2.8,2.8,'#f7ebcd');
  shape(c,p=>{p.arc(-9,-24,8,-1.25,1.8);p.arc(-6,-24,7,1.8,-1.25,true);p.closePath();},'#e3e5ed8c');
  for(let i=0;i<7;i++){const f=(t*.07+i/7)%1;c.globalAlpha=Math.sin(f*Math.PI)*.5;star(c,-22-f*34,Math.sin(i*2.7)*29,.7,'#d9eafa');}
 }finally{c.restore();}return true;
}
