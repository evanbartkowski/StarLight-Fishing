import {shape,oval,line} from './CreatureInk.js';
export const CASINO_VISIT_SECONDS=600;
export const CASINO_REALMS=Object.freeze([
  null,
  {name:'The Pearl Pavilion',base:'#54232b',top:'#ffd479',ink:'#160f25',accent:'#ffd85c',glow:'#23efd7',felt:'#075a47'},
  {name:'The Lantern Grotto',base:'#202252',top:'#7c4cff',ink:'#0a1734',accent:'#ffd85c',glow:'#24f1f2',felt:'#094c55'},
  {name:'The Starlit Observatory',base:'#32134f',top:'#bd6bff',ink:'#150b2e',accent:'#f3c858',glow:'#b763ff',felt:'#2a1559'},
  {name:'The Drowned Crown',base:'#154534',top:'#28bd96',ink:'#071f24',accent:'#ffe08a',glow:'#36ffc2',felt:'#075b40'},
  {name:'The Cloudbound Salon',base:'#2d266c',top:'#c0a8fa',ink:'#161433',accent:'#ffe592',glow:'#70eaff',felt:'#26306d'},
  {name:'The Ember Exchange',base:'#53202f',top:'#ff8c49',ink:'#210e23',accent:'#ffc54d',glow:'#ff5264',felt:'#552036'},
  {name:'The Last Hour',base:'#29113b',top:'#933ce9',ink:'#120b27',accent:'#ffd474',glow:'#e74dff',felt:'#301041'},
]);
export const casinoRealm=sea=>CASINO_REALMS[sea]||CASINO_REALMS[1];
let casinoFontRequested=false;
// Original immediate-mode architecture; seven different silhouettes share a host
// and gaming table. No textures, live SVG parsing or unbounded particles.
export function drawDriftingCasino(c,sea,time=0,timer=600){
 if(!casinoFontRequested&&globalThis.document?.fonts?.load){casinoFontRequested=true;document.fonts.load('400 10px "Casino Bungee"').catch(()=>{});}
 if(globalThis.__starlightSettings?.reducedMotion)time=0;
 const p=casinoRealm(sea),gold=p.accent,tau=Math.PI*2;
 c.lineCap='round';c.lineJoin='round';
 const stroke=(fn,color=gold,width=1)=>line(c,fn,color,width);
 oval(c,0,11,66,7,`${p.glow}24`,`${p.glow}88`,.8);
 const cliff=c.createLinearGradient(0,-8,0,18);cliff.addColorStop(0,p.base);cliff.addColorStop(1,p.ink);
 shape(c,q=>{q.moveTo(-61,-1);q.quadraticCurveTo(-54,-16,-28,-18);q.lineTo(31,-17);q.quadraticCurveTo(54,-11,61,0);q.lineTo(48,11);q.lineTo(29,17);q.lineTo(6,14);q.lineTo(-13,18);q.lineTo(-39,12);q.lineTo(-55,9);q.closePath();},cliff,p.ink,1.1);
 for(const[x,y]of[[-49,5],[-29,10],[-8,12],[19,10],[41,7]])stroke(q=>{q.moveTo(x-4,y-3);q.lineTo(x+3,y+3);q.lineTo(x+8,y-1);},`${p.top}45`,.8);
 oval(c,0,-4,56,12,p.top,p.accent,.9);
 oval(c,0,-4,49,8,`${p.ink}35`);
 for(let x=-42;x<=42;x+=9)stroke(q=>{q.moveTo(x,-10);q.lineTo(x+6,3);},`${p.ink}60`,.65);
 // A silk-roofed gaming pavilion with carved columns and warm pendant lamps.
 const silk=c.createLinearGradient(0,-72,0,-38);silk.addColorStop(0,'#ffbf56');silk.addColorStop(.22,'#ed2354');silk.addColorStop(1,'#741036');
 for(const x of[-24,21]){shape(c,q=>q.roundRect(x-2,-47,4,38,1.5),p.base,gold,.7);oval(c,x,-10,4,2,gold);}
 for(const side of[-1,1])shape(c,q=>{q.moveTo(side*22,-43);q.lineTo(side*11,-42);q.quadraticCurveTo(side*13,-25,side*22,-23);q.closePath();},'#9b123f',gold,.65);
 shape(c,q=>{q.moveTo(-34,-43);q.quadraticCurveTo(-11,-52,-2,-73);q.quadraticCurveTo(9,-53,31,-43);q.quadraticCurveTo(3,-33,-34,-43);q.closePath();},silk,gold,1.1);
 stroke(q=>{q.moveTo(-30,-43);q.quadraticCurveTo(-8,-38,27,-43);q.moveTo(-2,-69);q.quadraticCurveTo(-12,-48,-22,-43);q.moveTo(-1,-69);q.quadraticCurveTo(8,-49,20,-43);},`${p.accent}b0`,.75);
 oval(c,-2,-73,2,2,p.glow,gold,.6);
 for(const x of[-20,-3,15]){stroke(q=>{q.moveTo(x,-42);q.lineTo(x,-35);},gold,.6);shape(c,q=>q.roundRect(x-2,-35,4,6,1),p.glow,gold,.6);}
 // A slow travelling glow across the bulbs, with no strobing.
 for(let i=0;i<9;i++){const x=-28+i*6.5,y=-42+Math.sin(i/8*Math.PI)*3,light=.65+.35*Math.sin(time*1.3-i*.55);oval(c,x,y,1.15,1.15,`rgba(255,225,130,${light})`);}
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
 for(let i=0;i<12;i++)shape(c,q=>{q.moveTo(0,0);q.arc(0,0,10,i*tau/12,(i+1)*tau/12);q.closePath();},i%2?'#f22756':'#111421');oval(c,0,0,4,4,'#16c89f',gold,.7);c.restore();
 shape(c,q=>q.rect(-17,-28,6,8),'#fff6db');shape(c,q=>q.rect(-12,-29,6,8),'#fff9ee');oval(c,-9,-25,1,1,'#ed2351');
 for(const[x,y,color]of[[-21,-17,'#ef2a58'],[-15,-16,'#2ce8c1'],[14,-17,'#9c4ef3']])for(let j=0;j<3;j++)oval(c,x,y-j*1.4,2.7,1.3,color,gold,.35);
 // A velvet-clad host with a gilded lapel and a small constellation hat.
 shape(c,q=>{q.moveTo(20,-19);q.lineTo(21,-42);q.quadraticCurveTo(29,-48,36,-40);q.lineTo(40,-20);q.closePath();},'#aa1243',gold,.8);stroke(q=>{q.moveTo(27,-41);q.lineTo(29,-22);},gold,1.3);oval(c,29,-49,5,6,'#e6c7ac');
 shape(c,q=>q.rect(23,-64,12,11),p.ink,gold,.7);stroke(q=>{q.moveTo(20,-53);q.lineTo(39,-53);},gold,2);oval(c,29,-58,1,1,p.glow);
 // Low brass rails, a short landing and mooring lights make the island read as a place.
 shape(c,q=>{q.moveTo(-10,3);q.lineTo(9,3);q.lineTo(14,13);q.lineTo(-15,13);q.closePath();},p.base,gold,.7);
 for(const y of[6,9,12])stroke(q=>{q.moveTo(-11,y);q.lineTo(11,y);},`${p.top}80`,.65);
 for(const side of[-1,1]){stroke(q=>{q.moveTo(side*21,2);q.quadraticCurveTo(side*40,4,side*51,-1);},gold,1.2);for(const x of[24,38,49])stroke(q=>{q.moveTo(side*x,2);q.lineTo(side*x,-6);},gold,.9);oval(c,side*49,-8,2.6,3.4,p.glow,gold,.7);}
 // A handful of drifting light motes; no permanent pedestal under the pets.
 for(let i=0;i<5;i++){const a=time*.35+i*2.4,x=Math.cos(a)*52,y=-35+Math.sin(a*.8)*27;c.globalAlpha*=.65;oval(c,x,y,i%2?1:1.5,i%2?1:1.5,p.glow);c.globalAlpha/=.65;}
 const seconds=Math.max(0,Math.ceil(timer)),clock=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
 c.font='400 9px "Casino Bungee",Impact,sans-serif';const w=Math.max(125,c.measureText('DRIFTING CASINO').width+24);
 const sign=c.createLinearGradient(0,-113,0,-81);sign.addColorStop(0,'#ad1846');sign.addColorStop(1,'#3a112d');
 shape(c,q=>q.roundRect(-w/2,-113,w,32,5),sign,gold,1.2);
 shape(c,q=>q.roundRect(-w/2+4,-109,w-8,24,3),null,p.glow,.6);
 for(let i=0;i<13;i++){const x=-w/2+6+i*(w-12)/12,light=.7+.3*Math.sin(time*1.3-i*.5);for(const y of[-111,-83])oval(c,x,y,1,1,`rgba(255,234,153,${light})`);}
 c.fillStyle='#ffe695';c.textAlign='center';c.textBaseline='middle';c.fillText('DRIFTING CASINO',0,-100);
 c.font='700 7px Outfit,sans-serif';c.fillStyle='#9dffe1';c.fillText(`ROULETTE  ·  BLACKJACK   /   ${clock}`,0,-89);
}
