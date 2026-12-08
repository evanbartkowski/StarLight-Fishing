import {shape,oval,line} from './CreatureInk.js';
export const CASINO_VISIT_SECONDS=600;
export const CASINO_REALMS=Object.freeze([
  null,
  {name:'The Pearl Pavilion',base:'#92724b',top:'#e8d7a0',ink:'#335b5d',accent:'#f3d38e',glow:'#9be5d6',felt:'#285f64'},
  {name:'The Lantern Grotto',base:'#24364e',top:'#475977',ink:'#253448',accent:'#a0e9d6',glow:'#79edda',felt:'#244954'},
  {name:'The Starlit Observatory',base:'#55487b',top:'#ada5d7',ink:'#30294e',accent:'#e0c9ff',glow:'#b4cafa',felt:'#443f68'},
  {name:'The Drowned Crown',base:'#39635e',top:'#89bdb3',ink:'#203f4b',accent:'#e5c888',glow:'#96eee0',felt:'#285953'},
  {name:'The Cloudbound Salon',base:'#7a81a5',top:'#d7deeb',ink:'#45516b',accent:'#f0dfb6',glow:'#cdeefa',felt:'#4a627a'},
  {name:'The Ember Exchange',base:'#382e42',top:'#77606b',ink:'#242736',accent:'#f4be82',glow:'#ff9f79',felt:'#623e48'},
  {name:'The Last Hour',base:'#302b4c',top:'#75628f',ink:'#201d39',accent:'#d6b6ee',glow:'#bc9fff',felt:'#423754'},
]);
export const casinoRealm=sea=>CASINO_REALMS[sea]||CASINO_REALMS[1];
// Original immediate-mode architecture; seven different silhouettes share a host
// and gaming table. No textures, live SVG parsing or unbounded particles.
export function drawDriftingCasino(c,sea,time=0,timer=600){
 const p=casinoRealm(sea),gold=p.accent,tau=Math.PI*2;
 c.lineCap='round';c.lineJoin='round';
 const stroke=(fn,color=gold,width=1)=>line(c,fn,color,width);
 oval(c,0,11,66,7,`${p.glow}12`,`${p.glow}55`,.8);
 const cliff=c.createLinearGradient(0,-8,0,18);cliff.addColorStop(0,p.base);cliff.addColorStop(1,p.ink);
 shape(c,q=>{q.moveTo(-61,-1);q.quadraticCurveTo(-54,-16,-28,-18);q.lineTo(31,-17);q.quadraticCurveTo(54,-11,61,0);q.lineTo(48,11);q.lineTo(29,17);q.lineTo(6,14);q.lineTo(-13,18);q.lineTo(-39,12);q.lineTo(-55,9);q.closePath();},cliff,p.ink,1.1);
 for(const[x,y]of[[-49,5],[-29,10],[-8,12],[19,10],[41,7]])stroke(q=>{q.moveTo(x-4,y-3);q.lineTo(x+3,y+3);q.lineTo(x+8,y-1);},`${p.top}45`,.8);
 oval(c,0,-4,56,12,p.top,p.accent,.9);
 oval(c,0,-4,49,8,`${p.ink}35`);
 for(let x=-42;x<=42;x+=9)stroke(q=>{q.moveTo(x,-10);q.lineTo(x+6,3);},`${p.ink}60`,.65);
 // A silk-roofed gaming pavilion with carved columns and warm pendant lamps.
 const silk=c.createLinearGradient(0,-72,0,-38);silk.addColorStop(0,p.accent);silk.addColorStop(.25,p.top);silk.addColorStop(1,p.felt);
 for(const x of[-24,21]){shape(c,q=>q.roundRect(x-2,-47,4,38,1.5),p.base,gold,.7);oval(c,x,-10,4,2,gold);}
 shape(c,q=>{q.moveTo(-34,-43);q.quadraticCurveTo(-11,-52,-2,-73);q.quadraticCurveTo(9,-53,31,-43);q.quadraticCurveTo(3,-33,-34,-43);q.closePath();},silk,gold,1.1);
 stroke(q=>{q.moveTo(-30,-43);q.quadraticCurveTo(-8,-38,27,-43);q.moveTo(-2,-69);q.quadraticCurveTo(-12,-48,-22,-43);q.moveTo(-1,-69);q.quadraticCurveTo(8,-49,20,-43);},`${p.accent}b0`,.75);
 oval(c,-2,-73,2,2,p.glow,gold,.6);
 for(const x of[-20,-3,15]){stroke(q=>{q.moveTo(x,-42);q.lineTo(x,-35);},gold,.6);shape(c,q=>q.roundRect(x-2,-35,4,6,1),p.glow,gold,.6);}
 if(sea===1){
  stroke(q=>{q.moveTo(-36,-9);q.quadraticCurveTo(-46,-43,-30,-64);},'#a58d64',5);
  for(const [x,y]of[[-58,-55],[-52,-74],[-32,-83],[-8,-75],[-4,-55]])shape(c,q=>{q.moveTo(-30,-64);q.quadraticCurveTo(x,y-8,x,y);q.quadraticCurveTo(-24,-68,-30,-64);},'#7aa997',p.ink,.6);
  oval(c,-31,-62,3,3,gold);
 }else if(sea===2){
  for(const [x,y,r]of[[-37,-52,19],[39,-38,13]]){
   stroke(q=>{q.moveTo(x,-8);q.quadraticCurveTo(x-8,y+25,x,y);},'#93bfc1',3);
   shape(c,q=>{q.moveTo(x-r,y);q.quadraticCurveTo(x,y-r*1.6,x+r,y);q.quadraticCurveTo(x,y+8,x-r,y);},'#476f81',p.glow,1);
   for(let i=-1;i<=1;i++)stroke(q=>{q.moveTo(x+i*7,y+3);q.quadraticCurveTo(x+i*8,y+19,x+i*6,y+25);},`${p.glow}99`,.8);
  }
 }else if(sea===3){
  for(const [x,y,r]of[[-40,-28,10],[-23,-51,8],[42,-23,7]])shape(c,q=>{q.moveTo(x,y-r*2);q.lineTo(x+r,y);q.lineTo(x,y+r);q.lineTo(x-r,y);q.closePath();},'#8a80bb',gold,1);
  c.save();c.translate(-27,-57);c.rotate(time*.12);oval(c,0,0,22,22,'#373457',gold,1);oval(c,0,0,12,20,'transparent',p.glow,1);stroke(q=>{q.moveTo(-21,0);q.lineTo(21,0);});c.restore();
 }else if(sea===4){
  for(const x of[-40,40]){shape(c,q=>q.rect(x-5,-54,10,45),'#86b6ac',gold,1);for(const y of[-56,-14])shape(c,q=>q.rect(x-8,y,16,5),p.top,p.ink,.6);stroke(q=>{q.moveTo(x-1,-48);q.lineTo(x-1,-19);},'#c6ded1',1);}
  shape(c,q=>{q.moveTo(-49,-58);q.lineTo(0,-78);q.lineTo(49,-58);q.closePath();},'#477e79',gold,1.2);
  stroke(q=>{q.moveTo(-15,-59);q.lineTo(-13,-69);q.lineTo(-6,-64);q.lineTo(0,-73);q.lineTo(6,-64);q.lineTo(13,-69);q.lineTo(15,-59);},gold,1.3);
 }else if(sea===5){
  for(const [x,y,r]of[[-39,0,19],[-12,7,22],[18,5,25],[43,0,17]])oval(c,x,y,r,10,'#d3deeb',`${p.glow}70`,.7);
  for(const x of[-39,39]){stroke(q=>{q.moveTo(x,-12);q.lineTo(x,-63);},gold,1.8);shape(c,q=>{q.moveTo(x,-62);q.quadraticCurveTo(x+24,-70,x+14,-47);q.lineTo(x,-42);q.closePath();},'#bbcde2',gold,.8);}
  for(let i=0;i<3;i++)stroke(q=>{q.moveTo(-31+i*6,-40);q.lineTo(-31+i*6,-25+Math.sin(time*1.7+i)*2);},gold,1);
 }else if(sea===6){
  for(const [x,h]of[[-45,40],[-29,23],[40,48]]){shape(c,q=>{q.moveTo(x-9,-5);q.lineTo(x-7,-h);q.lineTo(x+2,-h-7);q.lineTo(x+9,-h+2);q.lineTo(x+10,-4);q.closePath();},'#3b3545',p.ink,1);stroke(q=>{q.moveTo(x+1,-h+3);q.lineTo(x-2,-h+14);q.lineTo(x+3,-h+21);q.lineTo(x,-9);},p.glow,1);}
  shape(c,q=>{q.moveTo(-18,-62);q.lineTo(0,-78);q.lineTo(18,-62);q.lineTo(13,-48);q.lineTo(-13,-48);q.closePath();},'#55414a',gold,1.2);oval(c,0,-62,8,9,p.glow,gold,.7);
 }else{
  c.save();c.translate(-33,-50);c.rotate(Math.sin(time*.4)*.08);
  oval(c,0,0,22,23,'#292943',gold,1);stroke(q=>{q.moveTo(-12,-16);q.bezierCurveTo(-12,-4,12,4,12,16);q.moveTo(12,-16);q.bezierCurveTo(12,-4,-12,4,-12,16);},p.glow,2);stroke(q=>{q.moveTo(-15,-17);q.lineTo(15,-17);q.moveTo(-15,17);q.lineTo(15,17);},gold,3);c.restore();
  for(let i=0;i<3;i++){const x=34+i*4,y=-21-i*16;shape(c,q=>{q.moveTo(x,y-4);q.lineTo(x+4,y);q.lineTo(x,y+4);q.lineTo(x-4,y);q.closePath();},p.glow);}
 }
 // Brass-trimmed felt table, a miniature wheel and ivory playing cards.
 shape(c,q=>{q.moveTo(-25,-28);q.quadraticCurveTo(0,-38,28,-28);q.lineTo(25,-14);q.quadraticCurveTo(0,-8,-24,-15);q.closePath();},p.felt,gold,1.5);
 for(const x of[-17,19])stroke(q=>{q.moveTo(x,-14);q.lineTo(x,-4);},p.ink,3);
 c.save();c.translate(4,-27);c.scale(1,.55);oval(c,0,0,12,12,'#bd9c66',gold,1);
 for(let i=0;i<12;i++)shape(c,q=>{q.moveTo(0,0);q.arc(0,0,10,i*tau/12,(i+1)*tau/12);q.closePath();},i%2?'#956072':'#293c53');oval(c,0,0,4,4,p.glow);c.restore();
 shape(c,q=>q.rect(-17,-28,6,8),'#f7e8cb');shape(c,q=>q.rect(-12,-29,6,8),'#eee7dd');oval(c,-9,-25,1,1,'#bf7d8a');
 // A velvet-clad host with a gilded lapel and a small constellation hat.
 shape(c,q=>{q.moveTo(20,-19);q.lineTo(21,-42);q.quadraticCurveTo(29,-48,36,-40);q.lineTo(40,-20);q.closePath();},p.ink,gold,.8);stroke(q=>{q.moveTo(27,-41);q.lineTo(29,-22);},gold,1.3);oval(c,29,-49,5,6,'#e6c7ac');
 shape(c,q=>q.rect(23,-64,12,11),p.ink,gold,.7);stroke(q=>{q.moveTo(20,-53);q.lineTo(39,-53);},gold,2);oval(c,29,-58,1,1,p.glow);
 // Low brass rails, a short landing and mooring lights make the island read as a place.
 shape(c,q=>{q.moveTo(-10,3);q.lineTo(9,3);q.lineTo(14,13);q.lineTo(-15,13);q.closePath();},p.base,gold,.7);
 for(const y of[6,9,12])stroke(q=>{q.moveTo(-11,y);q.lineTo(11,y);},`${p.top}80`,.65);
 for(const side of[-1,1]){stroke(q=>{q.moveTo(side*21,2);q.quadraticCurveTo(side*40,4,side*51,-1);},gold,1.2);for(const x of[24,38,49])stroke(q=>{q.moveTo(side*x,2);q.lineTo(side*x,-6);},gold,.9);oval(c,side*49,-8,2.6,3.4,p.glow,gold,.7);}
 // A handful of drifting light motes; no permanent pedestal under the pets.
 for(let i=0;i<5;i++){const a=time*.35+i*2.4,x=Math.cos(a)*52,y=-35+Math.sin(a*.8)*27;c.globalAlpha*=.65;oval(c,x,y,i%2?1:1.5,i%2?1:1.5,p.glow);c.globalAlpha/=.65;}
 const seconds=Math.max(0,Math.ceil(timer)),label=`Drifting Casino · ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
 c.font='600 10px Outfit,sans-serif';const w=c.measureText(label).width+16;
 shape(c,q=>q.roundRect(-w/2,-103,w,19,7),'#111e30e8',gold,.9);c.fillStyle='#f6e9cb';c.textAlign='center';c.textBaseline='middle';c.fillText(label,0,-93);
}
