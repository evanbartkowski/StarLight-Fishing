// Original celestial fauna. Painted once at 1.5x; fins and tails retain their
// own pivots so the silhouettes swim rather than sliding as a single picture.
const TAU=Math.PI*2;
function atlas(paint){
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=360;
 const p=canvas.getContext('2d');p.scale(1.5,1.5);p.translate(240,120);p.lineCap='round';p.lineJoin='round';paint(p);return canvas;
}
function path(p,d,fill,stroke='#a9e7ff',width=.7){const s=new Path2D(d);p.fillStyle=fill;p.fill(s);if(stroke){p.strokeStyle=stroke;p.lineWidth=width;p.stroke(s);}return s;}
function stroke(p,d,color,width=.7){p.strokeStyle=color;p.lineWidth=width;p.stroke(new Path2D(d));}
function light(p,x,y,r,color){
 const g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.2,color+'a0');g.addColorStop(1,color+'00');p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2);
}
function stars(p,shape,seed,points){
 p.save();p.clip(shape);let n=seed;
 const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
 for(let i=0;i<105;i++){const x=(rand()-.5)*350,y=(rand()-.5)*160;p.globalAlpha=.2+rand()*.5;p.fillStyle=i%4?'#b8ddff':'#f4dbaa';p.beginPath();p.arc(x,y,.3+rand()*.65,0,TAU);p.fill();}
 p.globalAlpha=.6;p.strokeStyle='#c9ddff';p.lineWidth=.5;p.beginPath();points.forEach(([x,y],i)=>p[i?'lineTo':'moveTo'](x,y));p.stroke();
 for(const[x,y]of points){p.globalAlpha=.9;light(p,x,y,3.5,'#bcdcff');p.fillStyle='#eef8ff';p.beginPath();p.arc(x,y,.8,0,TAU);p.fill();}p.restore();
}
function silk(p,shape,seed,points){
 const g=p.createLinearGradient(-90,-70,80,70);g.addColorStop(0,'#86c4ef');g.addColorStop(.3,'#4969ac');g.addColorStop(.7,'#513f8a');g.addColorStop(1,'#182844');
 p.shadowColor='#8dcaff';p.shadowBlur=8;const s=path(p,shape,g,'#9edbfa',.8);p.shadowBlur=0;stars(p,s,seed,points);return s;
}
export function createVoyageCreatures(){
 const whale={
  body:atlas(p=>{
   const s=silk(p,'M-147-8C-111-36-44-55 31-47C83-42 119-32 137-16Q150-3 140 10C128 36 82 44 20 36C-47 29-106 13-147-8Z',7,[[-113,-9],[-71,-27],[-35,-17],[8,-30],[42,-16],[84,-18],[112,-3]]);
   p.save();p.clip(s);const g=p.createRadialGradient(-30,-25,1,-30,-25,120);g.addColorStop(0,'#b779ca90');g.addColorStop(.6,'#396dbf50');g.addColorStop(1,'#35488800');p.fillStyle=g;p.fillRect(-170,-60,340,120);p.restore();
   // A broad head, ventral pleats and a luminous mouth distinguish a whale.
   for(let i=0;i<8;i++)stroke(p,`M${-21+i*5} ${16+i*.3}Q70 ${55-i*.7} ${131-i} ${9+i*.8}`,'#a7cbdf69',.55);
   path(p,'M21-46Q37-48 47-66Q56-54 68-41Z','#40578e','#b7dff8a0',.6);
   stroke(p,'M53 15Q98 29 137 5','#a6dff6b0',.8);
   stroke(p,'M-133-10C-72-47 45-51 119-22','#c6efff88',1.1);
   light(p,113,-9,7,'#e8c788');p.fillStyle='#fff7d5';p.beginPath();p.arc(113,-9,1.1,0,TAU);p.fill();
  }),
  fin:atlas(p=>{
   silk(p,'M-17 8Q8 19 34 66Q16 74-31 27Q-37 15-17 8Z',13,[[-16,19],[1,33],[19,55]]);
   for(let i=0;i<4;i++)stroke(p,`M${-17+i*3} 18Q${3+i*2} 42 ${25+i*2} 64`,'#b7ddf37a',.55);
  }),
  tail:atlas(p=>{
   silk(p,'M3-3Q-16-2-39-27Q-53-42-70-40Q-69-13-35 1Q-59 9-72 38Q-48 41-27 20Q-13 7 3 5Z',25,[[-7,1],[-35,-10],[-56,-29]]);
   stroke(p,'M-3 1Q-37-2-61-30M-4 3Q-35 5-61 29','#c5e1ffa0',.6);
  }),
 };
 const ray={
  body:atlas(p=>{
   silk(p,'M0-40Q-16-36-18-10Q-17 16-5 30L0 38L6 30Q20 8 17-13Q15-36 0-40Z',93,[[0,-30],[-7,-11],[2,3],[-2,24]]);
   stroke(p,'M-12-27Q-24-44-29-34M12-27Q24-44 29-34','#c6e3ff',1.4);
   light(p,-9,-22,3,'#f2d7a1');light(p,9,-22,3,'#f2d7a1');
  }),
  wing:atlas(p=>{
   silk(p,'M-7-24C-44-37-96-84-163-49C-143-40-136-19-113-7C-74 13-41 42-11 23Q0 14-7-24Z',52,[[-21,-8],[-50,-24],[-82,-29],[-117,-42],[-148,-46]]);
   for(let i=0;i<7;i++)stroke(p,`M-12 ${-18+i*5}Q${-65-i*5} ${-51+i*10} ${-150+i*8} ${-46+i*6}`,'#a9d4f860',.65);
   stroke(p,'M-14-23Q-102-82-159-49','#d2e8ffad',1.1);
  }),
 };
 const seraph={
  body:atlas(p=>{
   const g=p.createLinearGradient(0,-45,0,87);g.addColorStop(0,'#e3d8bb');g.addColorStop(.3,'#92bfe0');g.addColorStop(1,'#554e8c22');
   path(p,'M0-44Q-12-43-10-32Q-10-20-3-18L-9 1Q-16 31-36 71Q-13 63 0 48Q13 63 36 71Q16 31 9 1L3-18Q10-20 10-32Q12-43 0-44Z',g,'#c4ddf899',.7);
   stroke(p,'M-5-13Q-18 0-30 8M5-13Q18 0 30 8','#d4e6f3b0',1.3);
   for(let i=-2;i<=2;i++)stroke(p,`M${i*2} 1Q${i*7} 35 ${i*13} ${67-Math.abs(i)*3}`,'#c4d4ff77',.6);
   p.strokeStyle='#f0d6a7';p.lineWidth=.9;p.beginPath();p.ellipse(0,-53,19,5,-.15,0,TAU);p.stroke();light(p,0,-31,12,'#d2e8ff');
  }),
  wing:atlas(p=>{
   // Long translucent feather rays, distinct from the manta's single membrane.
   for(let i=6;i>=0;i--){const x=-57-i*10,y=-73+i*10;
    const g=p.createLinearGradient(-7,-14,x,y);g.addColorStop(0,'#6d8bbf99');g.addColorStop(1,'#acbce26b');
    path(p,`M-5-17Q${x*.46} ${y-29} ${x} ${y}Q${x-3} ${y+20} -10 ${15+i*2}Z`,g,'#c9e0ff60',.55);
    stroke(p,`M-10-10Q${x*.6} ${y+8} ${x} ${y}`,'#badbff5c',.5);
   }
   for(const[x,y]of[[-27,-29],[-48,-45],[-69,-53]])light(p,x,y,3,'#e7d8b6');
  }),
 };
 return[whale,ray,seraph];
}
const draw=(p,image)=>p.drawImage(image,-240,-120,480,240);
function tendril(p,t,x,y,length,color,side=1){
 p.strokeStyle=color;p.lineWidth=1.1;p.beginPath();p.moveTo(x,y);
 p.bezierCurveTo(x+Math.sin(t*.63)*length*.32,y+length*.3,x+side*length*.29,y+length*.65,x+Math.sin(t*.63+1.7)*length*.28,y+length);p.stroke();
}
export function drawVoyageCreature(p,art,kind,t,size){
 p.save();p.scale(size/480,size/480);
 if(kind===0){
  p.save();p.translate(-141,-6);p.rotate(Math.sin(t*.72)*.13);p.scale(1,.87+Math.sin(t*.72)*.1);draw(p,art.tail);p.restore();
  draw(p,art.body);p.save();p.translate(-12,13);p.rotate(Math.sin(t*.72+.7)*.13);p.scale(1,.82+Math.sin(t*.72+.7)*.16);p.translate(12,-13);draw(p,art.fin);p.restore();
  stroke(p,`M-152-8Q-191 ${-15+Math.sin(t*.6)*6} -213 ${-9+Math.sin(t*.6+1)*9}`,'#a4cfff38',.6);
 }else{
  for(const side of[-1,1]){p.save();p.scale(side,1);p.rotate(Math.sin(t*(kind===1?.66:.42)+(side<0?.25:0))*(kind===1?.075:.045));p.scale(1,.9+Math.sin(t*(kind===1?.66:.42)+.6)*.12);draw(p,art.wing);p.restore();}
  if(kind===1){tendril(p,t,0,28,88,'#b4dbffb0');tendril(p,t+.9,-5,28,92,'#9c90d766',-1);}
  else{for(const side of[-1,1])tendril(p,t+side*1.2,side*20,39,61,'#c3d0ef66',side);}
  draw(p,art.body);
 }
 p.restore();
}
