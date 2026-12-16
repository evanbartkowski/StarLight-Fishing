import { oval, paint, line, wash, linear, TAU } from './CreatureInk.js';

const gold='#ffd893',dark='#152942',pearl='#fff6db';
function jewel(c,x,y,size,color){
 c.save();c.translate(x,y);c.scale(size,size);
 paint(c,'M0 -1 L.74 0 L0 1 L-.74 0 Z',color,gold,.12);
 paint(c,'M0 -1 L0 .2 L-.74 0 Z','#ffffff99');
 paint(c,'M0 1 L0 .2 L.74 0 Z','#28183e80');
 c.restore();
}
function rose(c,x,y,r,p,n,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r/30,r/30);
 for(let i=0;i<n;i++){
  c.rotate(TAU/n);
  paint(c,'M0 -3 Q-12 -16 0 -30 Q12 -16 0 -3 Z',p[i%p.length],gold,1);
  paint(c,'M0 -7 Q-6 -15 0 -25 Q3 -17 0 -7 Z','#ffffff70');
 }
 oval(c,0,0,5,5,pearl,gold,2);c.restore();
}
function spire(c,x,h,p){
 c.save();c.translate(x,0);c.scale(1,h/100);
 paint(c,'M-11 0 L-9 -72 L0 -99 L9 -72 L11 0 Z',wash(c,-10,0,11,0,'#4a577e','#ffefc5','#668ca4','#1e2845'),gold);
 paint(c,'M-12 -71 Q-3 -86 0 -103 Q4 -84 12 -71 Z',linear(c,-9,0,8,0,p[1],dark),gold,1);
 for(let i=0;i<2;i++){
  c.translate(0,-32);
  paint(c,'M-5 24 L-5 7 L0 0 L5 7 L5 24 Z',dark,gold);
  jewel(c,0,13,5,p[i]);
  paint(c,'M-11 -4 L11 -4 L9 -1 L-9 -1 Z',gold);
 }
 c.restore();
}
export function grandExhibit(c,art,p,t){
 const brass=wash(c,-75,0,75,0,'#663745',pearl,'#bf7a3a',gold,'#71374c');
 const pulse=.5+.5*Math.sin(t*1.3);
 oval(c,0,-4,90,10,dark,gold,1.4);
 if(art==='tidal_cathedral'){
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   paint(c,'M18 -92 Q36 -31 78 -69 L78 -7 L67 -7 Q51 -81 26 -7 Z','#39557a',gold);
   spire(c,74,85,p);spire(c,46,133,p);c.restore();
  }
  paint(c,'M-41 -7 L-40 -88 Q-9 -117 0 -151 Q10 -117 40 -88 L41 -7 Z',wash(c,-40,0,40,0,dark,'#487498',dark),gold,2);
  jewel(c,0,-132,9,pearl);
  oval(c,0,-82,34,34,dark,brass,4);
  rose(c,0,-82,31,['#71dbf8','#ff89aa','#9083e1'],12);
  oval(c,0,-82,6+pulse*3,6+pulse*3,'#fff9cf88');
  for(const x of [-23,0,23]){c.save();c.translate(x,-6);
   paint(c,'M-10 0 L-10 -23 Q-9 -31 0 -40 Q9 -31 10 -23 L10 0 Z',linear(c,0,-40,0,0,dark,p[0]),gold,2);
   for(const a of [-4,4])line(c,q=>{q.moveTo(a,0);q.lineTo(a,-29);},gold);
   c.restore();
  }
 }else if(art==='solar_garden'){
  for(let i=0;i<24;i++){
   c.save();c.translate(0,-97);c.rotate(i*TAU/24+t*.07);
   paint(c,'M-4 -32 L0 -55 L4 -32 Z',i%2?gold:'#fff2a470');c.restore();
  }
  oval(c,0,-97,35,35,wash(c,0,-130,0,-60,pearl,'#ffae54','#e05a58'),pearl,2);
  rose(c,0,-97,30,['#ffad41','#ffe488'],10,-t*.11);
  for(let i=-3;i<=3;i++){
   const x=i*23,y=-42-Math.abs(i%2)*19+Math.sin(t+i)*3;
   line(c,q=>{q.moveTo(x*.52,-5);q.bezierCurveTo(x*.8,-31,x-9,-18,x,y);},'#56bb99',4);
   rose(c,x,y,18,['#e56285','#ffb991'],8,i);
   c.save();c.translate(x,-12);c.rotate(i*.35);
   paint(c,'M0 0 Q-26 -16 0 -33 Q16 -13 0 0 Z',linear(c,-10,-29,9,0,'#abfac6','#147684'),gold);c.restore();
  }
 }else{
  for(const x of [-60,60])spire(c,x,76,p);
  c.save();c.translate(0,-83);
  oval(c,0,0,66,66,'#171639bf',brass,5);
  for(let i=0;i<36;i++){
   c.rotate(TAU/36);jewel(c,0,-59,i%3?2:5,i%3?pearl:p[0]);
  }
  for(let i=0;i<3;i++){
   c.save();c.rotate(i*TAU/3+t*.29);
   oval(c,0,0,52,20,null,gold,1.7);oval(c,52,0,6,6,p[i],pearl);
   c.restore();
  }
  rose(c,0,0,24,p,8,-t*.25);
  oval(c,0,0,10+pulse*4,10+pulse*4,'#fffaed5a');
  c.restore();
 }
 paint(c,'M-85 -16 Q0 -8 85 -16 L76 -5 Q0 3 -76 -5 Z',brass,dark);
 for(let i=-5;i<=5;i++)jewel(c,i*14,-7-i*i*.14,4,p[(i+6)%3]);
}

// Fine details are drawn in the same local coordinates in the shop and tank.
export function inlays(c,item,r,t){
 const a=item.art,p=r.colors;
 c.save();c.lineJoin='round';c.lineCap='round';
 switch(a){
 case 'bubbler':
  for(let j=-3;j<=3;j++)oval(c,j*9,-6-Math.abs(j)*1.4,4,3,pearl,gold);break;
 case 'volcano':
  paint(c,'M-18 -76 L-29 -52 L-27 -32 L-51 -9 L-33 -36 L-33 -55 Z',linear(c,0,-76,0,0,gold,'#fe5647'));
  for(let i=0;i<9;i++)oval(c,Math.sin(i*8)*22,-82-(i*11+t*19)%44,2,2,'#ffce73');break;
 case 'submarine':case 'diving_bell':
  for(let i=-3;i<=3;i++)oval(c,i*8,-10,1.6,1.6,pearl,dark);break;
 case 'moon_lantern':case 'jelly_lamp':case 'constellation':case 'comet':case 'rocket':case 'ufo':
  for(let i=0;i<8;i++){
   const x=(i%2?1:-1)*(36+17*Math.sin(i*7)**2);
   jewel(c,x,-22-i*10+3*Math.sin(t*.73+i),2+Math.sin(t*2+i),pearl);
  }break;
 case 'spires':case 'vent':case 'gravity':case 'meteor':case 'crystals':case 'prism':
  for(let i=-2;i<=2;i++){
   const x=i*15,y=a==='gravity'?-10-(i+2)%3*17:0;
   c.save();c.translate(x,y);c.scale(.6,.38+.14*Math.abs(i));
   paint(c,'M-9 0 L-11 -25 L0 -40 L10 -25 L8 0 Z',linear(c,0,-40,0,0,p[0],dark),p[2]);
   paint(c,'M-11 -25 L0 -40 L-1 -14 L-6 -4 Z','#f3fcff88');c.restore();
  }break;
 case 'columns':
  for(let i=0;i<=10;i++){
   const x=i*6-30,y=-74+i*2+18*Math.sin(i*.32);
   oval(c,x,y,3,3,p[i%3],gold);
   if(i%3===0)jewel(c,x,y+8,5,p[0]);
  }break;
 case 'windmill':rose(c,0,-54,11,p,6,t*.25);break;
 case 'tree':case 'willow':case 'memory_tree':case 'grass':case 'ribbon':case 'cloudgrass':case 'time_kelp':case 'fern':{
  const tree=a.endsWith('tree')||a==='willow';
  for(let i=-3;i<=3;i++){
   const x=i*(tree?12:9),y=tree?-65-Math.sin((i+4)*1.4)*21:-24-((i+3)*23)%46;
   if(a==='willow'){
    line(c,q=>{q.moveTo(x,y);q.quadraticCurveTo(x+6,y+24,x,y+40);},p[1],1.5);
    jewel(c,x,y+39,4,p[0]);
   }
   if(a==='time_kelp'||a==='memory_tree')jewel(c,x,y,6,p[0]);
   else rose(c,x,y,tree?9:5,[p[0],p[2]],5,i+t*.06);
  }
  break;
 }
 case 'castle':case 'palace':case 'fortress':case 'eternity_castle':
  for(const side of [-1,1]){
   c.save();c.scale(side,1);c.translate(31,-43);
   paint(c,'M-8 0 L8 0 L8 18 L0 25 L-8 18 Z',p[1],gold,1);
   jewel(c,0,10,6,p[0]);c.restore();
  }
  rose(c,0,-41,11,p,8);break;
 case 'rock_arch':case 'arch':case 'gate':
  for(let i=-5;i<=5;i++)jewel(c,Math.sin(i*.31)*39,-49-Math.cos(i*.31)*37,4,p[(i+6)%3]);break;
 case 'pagoda':case 'pavilion':case 'observatory':case 'shrine':
  for(const x of [-22,22]){
   line(c,q=>{q.moveTo(x,-44);q.lineTo(x,-17);},gold);
   oval(c,x,-26,6,9,p[1],gold);jewel(c,x,-26,5,pearl);
  }
  if(a==='observatory')oval(c,0,-43,22,21,linear(c,-12,-63,18,-21,p[1],dark),gold,2);
  rose(c,0,-48,12,p,8);break;
 case 'portal':case 'stargate':case 'chrono_portal':case 'clock':
  c.save();c.translate(0,-55);if(a!=='clock')c.scale(1,1.52);
  for(let i=0;i<48;i++){
   c.rotate(TAU/48);
   line(c,q=>{q.moveTo(0,27);q.lineTo(0,i%4?25:21);},gold,1);
  }
  if(a!=='clock')rose(c,0,0,18,p,a==='stargate'?5:a==='portal'?8:12,t*.1);
  c.restore();break;
 case 'planet':case 'orrery':case 'eclipse':
  c.save();c.translate(0,a==='orrery'?-62:-52);
  paint(c,'M0 -27 C23 -10 15 18 -7 26 C32 33 40 -21 0 -27 Z',a==='eclipse'?dark:'#1924428c');
  c.rotate(t*.21);oval(c,36,5,6,6,p[2],pearl);c.restore();break;
 case 'shipwreck':
  paint(c,'M-8 -26 L-16 -85 L-11 -85 L-3 -26 Z','#714535',dark);
  paint(c,'M-12 -79 Q22 -63 32 -35 L16 -39 L14 -45 L9 -40 L-6 -43 Z',linear(c,-8,-75,5,-37,pearl,'#bc8865'),dark);
  paint(c,'M-16 -85 L14 -82 L4 -77 L13 -73 L-15 -75 Z','#be5042',gold);
  for(let i=-2;i<=2;i++)oval(c,i*13,-15+i,4,4,dark,gold);break;
 case 'lantern':case 'lanterns':
  for(let i=-1;i<=1;i++)jewel(c,i*7,-7+Math.abs(i)*2,4,p[1]);break;
 case 'clam':
  for(let i=-4;i<=4;i++){
   const x=i*8;
   line(c,q=>{q.moveTo(x*.69,-18);q.quadraticCurveTo(x*.73,-32,x,-47+i*i);},'#ffefceac',1.6);
  }
  oval(c,-6,-18,4,2,pearl);break;
 case 'geode':case 'bell':case 'hourglass':case 'harp':case 'chest':
  for(let i=-4;i<=4;i++)oval(c,i*7,-9-Math.abs(i)*1.4,2,2,pearl,gold);break;
 case 'statue':rose(c,0,-76,12,p,7);break;
 case 'serpent':
  for(let i=0;i<13;i++)jewel(c,-5+24*Math.sin(i*.27),-34-23*Math.cos(i*.27),4,p[i%3]);break;
 case 'steps':case 'stairs':
  for(let i=-2;i<=2;i++)jewel(c,i*15,-20-i*8,3,p[1]);break;
 case 'amphora':
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)jewel(c,i*30+j*7,-25,4,p[2]);break;
 case 'siphon':case 'sponge':case 'mushroom':
  for(let i=-2;i<=2;i++){
   const h=a==='mushroom'?25+(i+3)%3*13:38+(i+2)%3*18;
   for(let j=-1;j<=1;j++)oval(c,i*(a==='mushroom'?17:16)+j*5,-h+(a==='mushroom'?-4:13)+j*j*3,1.7,1.7,pearl);
  }break;
 case 'waterfall':case 'floating_fall':case 'fountain':
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1);
   if(a==='waterfall'){
    paint(c,'M15 -4 L26 -86 L39 -93 L46 -3 Z',linear(c,18,-40,42,-40,p[1],dark));
    for(let i=0;i<6;i++)oval(c,32+Math.sin(i*8)*6,-80+i*13,8,3,r.plant);
   }else if(a==='floating_fall'){
    for(let i=0;i<4;i++)jewel(c,31+i*4,-58-i*7+Math.sin(t+i)*4,6,p[0]);
   }else{
    line(c,q=>{q.moveTo(0,-75);q.quadraticCurveTo(38,-122,36,-10);},'#9be9ff99',3);
   }
   c.restore();
  }
  for(let i=0;i<18;i++){
   const u=(t*.7+i*.31)%1;
   oval(c,Math.cos(i*8)*31,-(i%3)*24-12*Math.sin(u*Math.PI),2,2,'#edffffbb');
  }break;
 }
 // Layered slate, sea glass and leaf blades tie each piece to its realm.
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(Math.min(item.width*.29,52),0);
  for(let i=0;i<4;i++){
   c.save();c.rotate(i*.43-.45);
   c.scale(.8,.38+((i*13+item.realm*5+side*3)%9)*.07);
   paint(c,'M0 0 Q-12 -13 1 -29 Q10 -8 0 0 Z',linear(c,0,-29,0,0,r.plant,dark),'#cbffde66');
   paint(c,'M0 -2 L1 -24 L2 -12 Z','#b7fbc98c');c.restore();
  }
  paint(c,'M-16 0 L-8 -9 L3 -11 L14 -6 L17 1 Z',linear(c,1,-12,2,1,r.stone,dark),dark);
  paint(c,'M-16 0 L-8 -9 L3 -11 L-4 -6 Z','#fbffef77');
  for(let j=0;j<4;j++)oval(c,j*6-12,-(j%2)*3,3,2,p[j%3],dark);
  c.restore();
 }
 c.restore();
}
