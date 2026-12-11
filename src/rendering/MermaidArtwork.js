import {shape,oval,line,linear,TAU} from './CreatureInk.js';
import {getMermaidDesign} from '../data/MermaidDesigns.js';

// A quiet travelling wave leaves the face and shoulders stable as the tail follows.
export function mermaidPose(t){return {tail:Math.sin(t*.72)*3.1,fluke:Math.sin(t*.72-.95)*3.4,hair:Math.sin(t*.56-.8)*2.4,hairSec:Math.cos(t*.52-.4)*1.9,arm:Math.sin(t*.48+.7)*1.45,head:Math.sin(t*.44)*.45,bob:Math.sin(t*.6)*.9,t};}
const ink='#624e698c',skinInk='#aa7c8577';
function jewel(c,x,y,r,color){shape(c,p=>{p.moveTo(x,y-r);p.quadraticCurveTo(x+r*.2,y-r*.2,x+r*.7,y);p.quadraticCurveTo(x+r*.2,y+r*.2,x,y+r);p.quadraticCurveTo(x-r*.2,y+r*.2,x-r*.7,y);p.quadraticCurveTo(x-r*.2,y-r*.2,x,y-r);},color);}
function hairMass(c,d,color,p){
 const tip=d.style==='royal'?-49:-46,h=p.hair,s=p.hairSec;
 const coat=linear(c,28,-29,-42,-2,color,d.fin);
 shape(c,q=>{q.moveTo(35,-22+p.head);q.bezierCurveTo(28,-36,13,-32,1,-25);q.bezierCurveTo(-15,-15+h,tip-8,-33+h,tip,-16+h);q.quadraticCurveTo(tip+2,-10+h,tip+10,-13+s);q.bezierCurveTo(tip-2,-4+s,-25,-1+h,-13,-6+s);q.bezierCurveTo(-21,2+s,-3,4,9,-2);q.bezierCurveTo(20,2,27,-7,32,-12);q.closePath();},coat,ink,.45);
 // Rounded overlapping locks give the mass depth; their tips taper into the current.
 for(let i=0;i<4;i++){const y=-26+i*5,tx=tip+7+i*8;shape(c,q=>{q.moveTo(24-i*2,y);q.bezierCurveTo(6,y-5,-12,y+8+h,tx,y+6+s);q.bezierCurveTo(tx-9,y+9+s,-12,y+15+h,10,y+5);q.quadraticCurveTo(19,y+1,24-i*2,y);},linear(c,16,y,tx,y+10,i%2?color:d.fin,color));}
 for(let i=0;i<9;i++){const y=-28+i*2.9,tx=tip+6+i*2.7;line(c,q=>{q.moveTo(25-i*.9,y);q.bezierCurveTo(6,y-5,-9,y+10+h*.5,tx,y+6+s);},i%3?'#fff7e33d':'#f1fff269',i%3?.32:.65);}
 if(d.style==='royal'){oval(c,18,-30,5.4,4.7,coat,ink,.4);line(c,q=>{q.moveTo(14,-30);q.quadraticCurveTo(18,-34,22,-29);},'#fff1ce80',.55);}
}
function flukes(c,d,p,fin){
 const root={x:-43,y:8+p.tail},royal=d.style==='royal',moon=d.style==='moon';
 for(const side of [-1,1]){const tipX=royal?-75:moon?-72:-70,tipY=root.y+side*(royal?23:21)+p.fluke*.7;
  const contour=q=>{q.moveTo(root.x+2,root.y);q.bezierCurveTo(-54,root.y+side*5,-55,tipY,tipX,tipY);q.bezierCurveTo(tipX+3,tipY-side*9,-62,root.y+side*3,-58,root.y+side);q.quadraticCurveTo(-51,root.y+side*1.2,root.x+2,root.y);};
  shape(c,contour,linear(c,root.x,root.y,tipX,tipY,d.light,fin),ink,.5);
  c.save();c.beginPath();contour(c);c.clip();for(let r=0;r<6;r++)line(c,q=>{q.moveTo(root.x,root.y);q.bezierCurveTo(-55,root.y+side*(r*2),-57,tipY-side*r*2,tipX+1,tipY-side*r*1.6);},r%2?'#efffff66':'#efffff33',.4);c.restore();
  if(royal){shape(c,q=>{q.moveTo(-45,root.y);q.quadraticCurveTo(-58,root.y+side*8,-71,root.y+side*8);q.quadraticCurveTo(-65,root.y,-45,root.y);},fin+'88',null);}
 }
}
function tailBody(c,d,p,tail,fin){
 flukes(c,d,p,fin);const ty=p.tail,contour=q=>{q.moveTo(2,5);q.bezierCurveTo(-11,4,-17,13+ty*.3,-29,12+ty*.6);q.quadraticCurveTo(-39,11+ty,-44,6+ty);q.quadraticCurveTo(-47,8+ty,-43,11+ty);q.bezierCurveTo(-32,24+ty*.4,-14,23,0,14);q.quadraticCurveTo(6,11,6,8);q.closePath();};
 shape(c,contour,linear(c,-3,5,-14,24,d.light,tail),'#345c7277',.6);
 c.save();c.beginPath();contour(c);c.clip();
 for(let row=0;row<4;row++)for(let col=0;col<10;col++){const x=3-col*4.5+(row%2)*2.2,y=7+row*3.2+Math.sin(col*.4)*2+ty*col*.035;line(c,q=>{q.moveTo(x-1.6,y);q.quadraticCurveTo(x,y+2.4,x+1.6,y);},row%2?'#f4fff161':'#224b6555',.4);}
 const sheen=linear(c,-20,5,-20,19,'#fcfff275','#fcfff200');shape(c,q=>{q.moveTo(7,6);q.bezierCurveTo(-11,8,-22,20,-43,8+ty);q.bezierCurveTo(-21,14,-10,3,7,6);},sheen);c.restore();
 if(['royal','moon','chrono','song'].includes(d.style))shape(c,q=>{q.moveTo(-8,8);q.quadraticCurveTo(-14,-1,-25,5+ty*.3);q.quadraticCurveTo(-21,10,-32,13+ty*.6);q.quadraticCurveTo(-16,14,-8,8);},fin+'55','#edfff166',.35);
 if(d.style==='roseveil')for(let i=0;i<4;i++)jewel(c,-13-i*7,14+Math.sin(i)*2+ty*i*.16,1.7,i%2?fin:d.bodice);
}
function arms(c,d,p,front){
 const a=p.arm*.6,skin=linear(c,21,-4,27,11,'#fff1e6',d.skin);
 if(!front){shape(c,q=>{q.moveTo(20,-4);q.quadraticCurveTo(15,0,17,6+a);q.quadraticCurveTo(20,12+a,27,12+a);q.quadraticCurveTo(29,12+a,27,10+a);q.quadraticCurveTo(21,9+a,21,5+a);q.quadraticCurveTo(23,0,23,-3);},skin,skinInk,.4);return;}
 shape(c,q=>{q.moveTo(21,-3);q.bezierCurveTo(25,-3,25,3+a,30,5+a);q.quadraticCurveTo(34,6+a,40,1+a);q.quadraticCurveTo(43,-1+a,46,-1+a);q.quadraticCurveTo(46,0+a,42,2+a);q.bezierCurveTo(37,6+a,33,10+a,29,9+a);q.bezierCurveTo(24,8+a,21,3,19,0);q.quadraticCurveTo(18,-2,21,-3);},skin,skinInk,.4);
 line(c,q=>{q.moveTo(23,-.5);q.quadraticCurveTo(26,6+a,30,7+a);},'#fff7eb88',.55);
 for(let i=0;i<2;i++)line(c,q=>{q.moveTo(42-i*.5,1+a+i*.4);q.quadraticCurveTo(44.3,1+a+i*.3,45.5-i*.5,.3+a+i*.65);},'#b18a8c77',.25);
}
function torso(c,d,p,tail){
 shape(c,q=>{q.moveTo(24,-12+p.head*.3);q.quadraticCurveTo(24,-8,20,-6);q.bezierCurveTo(12,-6,11,-1,8,3);q.quadraticCurveTo(4,7,-1,8);q.quadraticCurveTo(-2,13,3,14);q.bezierCurveTo(9,13,13,7,18,5);q.quadraticCurveTo(27,1,26,-5);q.quadraticCurveTo(29,-8,29,-11+p.head*.3);q.closePath();},linear(c,12,-6,23,13,'#fff4e9',d.skin),skinInk,.45);
 line(c,q=>{q.moveTo(23,-6);q.quadraticCurveTo(20,-3.5,17,-3.5);},'#b68d8b66',.35);line(c,q=>{q.moveTo(9,7);q.quadraticCurveTo(7,9,6,10);},'#bf969433',.3);
 // A fitted scalloped silk bodice, edged with restrained pearl and gold embroidery.
 shape(c,q=>{q.moveTo(12,-3);q.quadraticCurveTo(15,-6,18,-3);q.quadraticCurveTo(21,-6,24,-1.5);q.quadraticCurveTo(20,4,15,4);q.quadraticCurveTo(10,3,12,-3);},linear(c,14,-5,20,5,d.bodiceTrim,d.bodice),'#85637d88',.4);
 for(let i=0;i<5;i++)line(c,q=>{q.moveTo(17,2.8);q.quadraticCurveTo(13+i*1.8,-.5,12.8+i*2.4,-2.5+Math.sin(i)*.5);},'#fff8ec88',.3);oval(c,17,3,1,1.1,d.light,'#eddaa5',.3);
 shape(c,q=>{q.moveTo(-1,7);q.quadraticCurveTo(2,11,7,11);q.lineTo(5,14);q.quadraticCurveTo(0,14,-1,10);q.closePath();},linear(c,0,7,5,14,d.waistTrim,tail),null);line(c,q=>{q.moveTo(-.5,7.8);q.quadraticCurveTo(2,11.5,6,11.8);},'#f6dfbc',.6);jewel(c,3.7,12.5,1,d.light);
}
function eye(c,x,y,scale,color){
 c.save();c.translate(x,y);c.scale(scale,scale);
 const lid=q=>{q.moveTo(-1.9,.1);q.quadraticCurveTo(-.3,-1.35,1.75,-.1);q.quadraticCurveTo(.1,1.35,-1.9,.1);};shape(c,lid,'#fff9f1');c.save();c.beginPath();lid(c);c.clip();oval(c,.2,.1,.95,1.2,color);oval(c,.25,0,.4,.9,'#29374a');oval(c,-.1,-.5,.28,.3,'#fffdf0');c.restore();line(c,q=>{q.moveTo(-2.1,-.3);q.quadraticCurveTo(-.4,-1.6,1.85,-.2);},'#403249',.45);line(c,q=>{q.moveTo(-1.7,-.5);q.lineTo(-2.25,-.9);},'#403249',.3);line(c,q=>{q.moveTo(-1.7,.6);q.quadraticCurveTo(0,1.3,1.5,.3);},'#b9869977',.23);c.restore();
}
function accessory(c,d,h){
 const x=22,y=-24+h;
 if(['flower','rose'].includes(d.accessory)){for(let i=0;i<5;i++){const a=i*TAU/5;oval(c,x+Math.cos(a)*1.7,y+Math.sin(a)*1.7,1.6,1.2,d.accessory==='rose'?'#ed9bb9':'#eed49d','#fbead166',.25);}oval(c,x,y,.8,.8,'#fff1c1');}
 else if(d.accessory==='moon_crown'){line(c,q=>{q.moveTo(24,-26+h);q.quadraticCurveTo(29,-29+h,33,-24+h);},'#d9e2ed',.5);shape(c,q=>{q.moveTo(28,-29+h);q.quadraticCurveTo(32,-28+h,30,-25+h);q.quadraticCurveTo(28,-26+h,28,-29+h);},'#f6dfab');}
 else if(d.accessory==='star_tiara'){line(c,q=>{q.moveTo(23,-25+h);q.quadraticCurveTo(28,-28+h,33,-23+h);},'#efdab2',.55);jewel(c,27,-27+h,2,'#f4e2b3');}
 else if(d.accessory==='star')jewel(c,x,y,2.5,'#e9afc5');
 else for(let i=0;i<4;i++)oval(c,22+i*1.7,-25+h-Math.sin(i*.7),.65,.65,'#f7eddb','#d3bfb488',.2);
}
function face(c,d,hair,p){
 c.save();c.translate(0,p.head);
 // A soft three-quarter oval: the nose and lips remain within a continuous cheek contour.
 shape(c,q=>{q.moveTo(22.5,-18.5);q.bezierCurveTo(22.4,-25,30.1,-27,33.7,-22);q.quadraticCurveTo(35.1,-20,34.7,-17);q.quadraticCurveTo(35.5,-15.2,34.5,-14.8);q.quadraticCurveTo(34.5,-10.2,30.4,-8.5);q.bezierCurveTo(27,-8.8,24.8,-11.1,23.7,-13.5);q.quadraticCurveTo(22,-15.5,22.5,-18.5);},linear(c,25,-22,34,-9,'#fff4ec',d.skin),skinInk,.35);
 oval(c,28.2,-13.5,2.2,.8,'#df9baa24');eye(c,27.8,-17.2,.88,d.eye);eye(c,32.7,-17.5,.64,d.eye);
 line(c,q=>{q.moveTo(25.7,-19.8);q.quadraticCurveTo(27.7,-20.8,29.5,-19.8);q.moveTo(31.4,-20);q.quadraticCurveTo(32.7,-20.6,33.7,-19.8);},'#795270aa',.3);
 line(c,q=>{q.moveTo(31.5,-16);q.quadraticCurveTo(31.2,-14.7,32,-14.5);},'#b38c9688',.3);oval(c,31.6,-14.3,.45,.18,'#fff9f2aa');
 shape(c,q=>{q.moveTo(29.6,-11.9);q.quadraticCurveTo(30.9,-12.5,31.4,-12.1);q.quadraticCurveTo(32.1,-12.5,32.9,-12);q.quadraticCurveTo(31.4,-10.5,29.6,-11.9);},'#ce8b9caa');line(c,q=>{q.moveTo(29.7,-11.9);q.quadraticCurveTo(31.4,-11.5,32.8,-12);},'#986d8277',.22);
 // A deep crown, soft parting and broad curved temple locks instead of thin curls.
 shape(c,q=>{q.moveTo(21.9,-12);q.bezierCurveTo(17,-18,20,-30,28,-29);q.quadraticCurveTo(36,-29,35.5,-21);q.bezierCurveTo(31,-27,27,-24,24.6,-18);q.quadraticCurveTo(23.1,-14.2,21.9,-12);},linear(c,26,-29,21,-12,hair,d.fin),ink,.35);
 shape(c,q=>{q.moveTo(25,-23);q.bezierCurveTo(17,-20,20,-7,13,-3+p.hair*.15);q.bezierCurveTo(23,-5,23,-13,24,-17);q.quadraticCurveTo(25,-20,25,-23);},hair,ink,.3);
 line(c,q=>{q.moveTo(22.4,-20);q.bezierCurveTo(21.5,-26,27,-28,31.5,-25.8);},'#f6fff280',.55);line(c,q=>{q.moveTo(22,-17);q.bezierCurveTo(21,-12,22,-7,17.5,-5);},'#fff4e34d',.4);
 oval(c,23.7,-12.5,.75,1.2,d.skin,skinInk,.2);oval(c,23.6,-10.5,.55,.7,'#ffefcf','#b8a5a0',.2);accessory(c,d,0);c.restore();
}
export function drawMermaid(c,s,t=0,fish=null){
 if(s.shape!=='mermaid'&&s.id!=='chrono_void_mermaid')return false;
 const reduced=!!(fish?.options?.reducedMotion||globalThis.__starlightSettings?.reducedMotion),p=mermaidPose(reduced?.9:t),d=getMermaidDesign(s),hair=fish?.hairColor||s.hairColors?.[0]||d.hairColors[0],tail=fish?.isShiny&&fish.shinyColors?fish.shinyColors[0]:d.tail,fin=fish?.isShiny&&fish.shinyColors?fish.shinyColors[2]:d.fin;
 c.save();try{c.translate(10,p.bob);c.lineCap='round';c.lineJoin='round';hairMass(c,d,hair,p);arms(c,d,p,false);tailBody(c,d,p,tail,fin);torso(c,d,p,tail);arms(c,d,p,true);face(c,d,hair,p);if(['moon','chrono','roseveil'].includes(d.style)){jewel(c,-22,11+p.tail*.3,1.2,d.light);jewel(c,-50,19+p.fluke*.3,.9,d.light);}}finally{c.restore();}return true;
}
