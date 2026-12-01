// Original Canvas anatomy in fish-local coordinates; no external textures or timers.
const TAU=Math.PI*2;
function path(c,draw,fill,stroke='#163746',width=1){c.beginPath();draw(c);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function oval(c,x,y,rx,ry,fill,stroke=null,width=1){path(c,p=>p.ellipse(x,y,rx,ry,0,0,TAU),fill,stroke,width);}
function shine(c,x,y,size,color='#e4fbf8'){path(c,p=>{p.moveTo(x-size,y);p.lineTo(x,y-size*1.5);p.lineTo(x+size,y);p.lineTo(x,y+size*1.5);p.closePath();},color,null);}
function eye(c,x,y,r,iris){oval(c,x,y,r,r,'#e8f7eb','#163645',.8);oval(c,x+.5,y,r*.72,r*.76,iris);oval(c,x+1,y,r*.34,r*.63,'#102c3a');oval(c,x+1,y-r*.4,r*.2,r*.2,'#fffdf1');}
function gradient(c,x0,y0,x1,y1,a,b){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g;}

export function drawTrenchFishArtwork(c,s,time){
 if(s.id==='realm_2_visitor_1')drawAbyssalFrog(c,time);
 else if(s.id==='golden_coelacanth')drawGoldenCoelacanth(c,time);
 else if(s.id==='realm_1_deep_2')drawCrownedReefLeviathan(c,time);
 else return false;
 return true;
}

export function drawAbyssalFrog(c,time=0){
 const reduced=globalThis.__starlightSettings?.reducedMotion,t=reduced?0:time;
 const breath=Math.sin(t*1.6)*.8,kick=Math.sin(t*2.1)*1.8;
 c.save();try{
  // Far-side shadowed forelimb & hind foot for genuine amphibian depth
  path(c,p=>{
   p.moveTo(8,6);p.quadraticCurveTo(15,12,13,18);p.lineTo(18,17);p.lineTo(19,21);p.lineTo(13,20);p.closePath();
  },'#163547','#4d8992',.65);
  path(c,p=>{
   p.moveTo(-12,7);p.quadraticCurveTo(-22,12,-28,15);p.lineTo(-33,14);p.lineTo(-31,18);p.lineTo(-22,15);p.closePath();
  },'#153244','#457f88',.6);

  // Far eye bulge peeking behind brow ridge
  oval(c,18,-10.5,4.2,4.4,'#274b5e','#7eb9bc',.7);
  eye(c,18.5,-10.8,2.5,'#c8de9c');

  // Arched amphibian frog torso: humped back, tapered rump, sloped snout, soft throated vocal sac
  path(c,p=>{
   p.moveTo(-25,4);
   p.bezierCurveTo(-22,-11,-4,-14,12,-8);
   p.quadraticCurveTo(24,-5,28,1);
   p.quadraticCurveTo(27,9,17,12+breath*.5);
   p.bezierCurveTo(6,15+breath,-12,13,-24,8);
   p.closePath();
  },gradient(c,0,-14,0,16,'#315f73','#133146'),'#86c4c6',.9);

  // Soft pale bioluminescent underside & throat sac (pulses gently as it breathes)
  path(c,p=>{
   p.moveTo(-19,8);p.quadraticCurveTo(-2,13+breath*.8,16,11.5+breath*.6);
   p.quadraticCurveTo(24,9,25,4);p.quadraticCurveTo(10,7,-14,5);p.closePath();
  },'#6bb3b0',null);

  // Near muscular Z-folded Hind Leg (rounded thigh -> bent knee -> shin -> webbed frog toes)
  path(c,p=>{
   // Thigh sweeping backward from hip to rounded knee
   p.moveTo(-11,3);
   p.bezierCurveTo(-24,-2,-28,5,-21,11);
   p.quadraticCurveTo(-15,13,-8,9);
   p.closePath();
  },gradient(c,-26,0,-10,12,'#2d596e','#173c50'),'#84c2c1',.85);
  // Lower shin angling forward to ankle & elongated webbed swimming foot
  path(c,p=>{
   p.moveTo(-22,6);
   p.quadraticCurveTo(-25,13,-14,17+kick*.35);
   p.lineTo(-27,18+kick);
   p.lineTo(-35,15+kick);
   p.quadraticCurveTo(-32,19+kick,-36,20+kick);
   p.quadraticCurveTo(-30,22+kick,-31,24+kick);
   p.quadraticCurveTo(-22,22+kick,-12,19+kick*.35);
   p.quadraticCurveTo(-16,13,-17,8);
   p.closePath();
  },'#244e63','#82c1bf',.8);
  // Translucent webbing across hind toes
  path(c,p=>{
   p.moveTo(-25,18+kick);p.lineTo(-34,15+kick);p.quadraticCurveTo(-31,18+kick,-35,20+kick);
   p.quadraticCurveTo(-29,21+kick,-30,24+kick);p.lineTo(-24,20+kick);p.closePath();
  },'#76c6bfaa',null);

  // Broad frog head, tympanic ear patch, wide frog smile & near raised bulging eye
  path(c,p=>{p.moveTo(10,3.5);p.quadraticCurveTo(19,6,27,1.5);},null,'#0d2636',1.35);
  path(c,p=>{p.moveTo(25,-1.5);p.arc(25,-1.5,.9,0,TAU);},'#8ed6ce',null); // nostril
  oval(c,5,-2,2.8,2.8,'#1b3e50','#6daea9',.65); // frog tympanum behind eye
  oval(c,10,-11.5,5.4,5.8,'#2c5569','#8dc7c2',.8);
  eye(c,10.5,-12,3.6,'#d2e69c');
  // Horizontal frog pupil highlight
  oval(c,11,-12,1.9,1.05,'#0b2230',null);
  oval(c,11.6,-12.8,.75,.75,'#ffffff',null);

  // Near sculpted Forelimb (shoulder -> bent elbow -> forearm -> splayed frog toes)
  path(c,p=>{
   p.moveTo(4,5);
   p.quadraticCurveTo(0,13,6,17);
   p.lineTo(13,18);
   p.lineTo(18,16.5);
   p.lineTo(15,19.5);
   p.lineTo(19,21.5);
   p.lineTo(14,21);
   p.lineTo(13,23.5);
   p.lineTo(10,20);
   p.quadraticCurveTo(4,19,1,13);
   p.quadraticCurveTo(2,8,4,5);
   p.closePath();
  },'#2d596e','#88c6c2',.8);

  // Bioluminescent dorsal pores & delicate glowing spore lantern arching above brow
  for(const [x,y,r]of[[-16,-6,1.6],[-9,-8,1.3],[-2,-7,1.1],[-19,-1,1.3],[2,-7,1.0]]){
   oval(c,x,y,r,r,'#8be3d8');
  }
  path(c,p=>{p.moveTo(-2,-11);p.bezierCurveTo(-5,-25,7,-29,12,-23);},null,'#86bcc0',.9);
  oval(c,12,-23,3.6,3.8,'#8ef0e5','#e2fff6',.75);
  oval(c,12.8,-24,1.1,1.1,'#ffffff');
 }finally{c.restore();}
}

export function drawGoldenCoelacanth(c,time=0){
 const flutter=Math.sin(time*1.8)*1.4;
 c.save();try{
  // The diagnostic three-lobed caudal fin and fleshy fin stems.
  path(c,p=>{p.moveTo(-22,-4);p.lineTo(-39,-17);p.quadraticCurveTo(-33,-5,-38,-2);p.lineTo(-47,0);p.lineTo(-37,4);p.quadraticCurveTo(-34,9,-39,17);p.lineTo(-21,5);p.closePath();},'#c38b37','#ffe3a4',1);
  for(const y of [-11,-6,0,6,11])path(c,p=>{p.moveTo(-25,0);p.lineTo(-38,y);},null,'#f4cb78',.65);
  for(const [x,side]of[[-12,-1],[7,-1],[-12,1],[4,1]]){
   path(c,p=>{p.moveTo(x,side*6);p.lineTo(x-2,side*15);p.quadraticCurveTo(x-11,side*(25+flutter),x-15,side*17);p.lineTo(x-10,side*7);p.closePath();},'#c89545','#f9dda1',.8);
   for(let j=0;j<3;j++)path(c,p=>{p.moveTo(x-3,side*12);p.lineTo(x-5-j*4,side*(20+flutter*.5));},null,'#e9c583',.55);
  }
  path(c,p=>{p.moveTo(-27,-3);p.bezierCurveTo(-19,-18,8,-19,24,-10);p.quadraticCurveTo(34,-5,30,6);p.quadraticCurveTo(17,18,-8,13);p.quadraticCurveTo(-23,12,-27,-3);},gradient(c,0,-18,0,15,'#e9bc61','#936326'),'#ffe6a8',1.1);
  // Overlapping ancient armor scales, each with a worn opalescent edge.
  for(let row=0;row<3;row++)for(let col=0;col<5;col++){
   const x=-19+col*6+(row%2)*2.8,y=-9+row*6;
   path(c,p=>p.arc(x,y,4.2,-.1,Math.PI-.1),null,row===0?'#fff0c0':'#bd8f45',.7);
  }
  path(c,p=>{p.moveTo(15,-12);p.quadraticCurveTo(11,-2,16,10);},null,'#845d29',1.3);
  path(c,p=>{p.moveTo(18,-10);p.quadraticCurveTo(14,-2,19,8);},null,'#f5d28c',.65);
  oval(c,22,-5,5,5,'#c39242','#ffe8b5',.7);eye(c,23,-5,3.1,'#5d9f99');
  path(c,p=>{p.moveTo(25,5);p.quadraticCurveTo(30,4,31,1);},null,'#5e4d2b',1);
  path(c,p=>{p.moveTo(3,2);p.bezierCurveTo(-4,3,-8,14,-1,20+flutter);p.quadraticCurveTo(8,22+flutter,12,11);p.lineTo(10,4);},'#b17c37','#ffe3a1',.9);
  for(let i=0;i<4;i++)path(c,p=>{p.moveTo(6,6);p.lineTo(-1+i*3,17+flutter);},null,'#e4bd70',.6);
  for(const [x,y]of[[-14,-9],[-2,-10],[8,-7]])oval(c,x,y,1,1,'#fff3c6');
 }finally{c.restore();}
}

export function drawCrownedReefLeviathan(c,time=0){
 const wave=Math.sin(time*.85)*2;
 c.save();try{
  path(c,p=>{p.moveTo(-29,4);p.bezierCurveTo(-39,1,-43,-13+wave,-53,-10+wave);p.lineTo(-45,2+wave);p.lineTo(-54,13+wave);p.quadraticCurveTo(-40,16,-29,9);},'#498d91','#c1dfca',.8);
  path(c,p=>{p.moveTo(-39,6);p.bezierCurveTo(-18,-22,-8,-13,9,-7);p.bezierCurveTo(27,-14,41,-6,40,2);p.bezierCurveTo(36,14,22,15,8,8);p.bezierCurveTo(-9,0,-21,19,-39,6);},gradient(c,0,-16,0,16,'#5caca4','#224e67'),'#b4ddd2',1);
  path(c,p=>{p.moveTo(-31,9);p.bezierCurveTo(-15,8,-9,-1,8,5);p.quadraticCurveTo(23,15,36,7);},null,'#e9e4bc',2.3);
  // Its crown is a living reef crest: coral fans, anemones and pearl polyps.
  for(let i=0;i<6;i++){
   const x=-29+i*9,y=-4-Math.sin(i*.7)*7,h=8+i%3*3;
   path(c,p=>{p.moveTo(x,y);p.quadraticCurveTo(x-2,y-h/2,x+1,y-h);p.moveTo(x,y-h*.45);p.lineTo(x-5,y-h*.75);p.moveTo(x,y-h*.65);p.lineTo(x+5,y-h*.9);},null,i%2?'#e6a8a0':'#bf929f',1.3);
   oval(c,x+1,y-h,1,1,'#f2dbb8');
  }
  for(let i=0;i<7;i++)path(c,p=>p.arc(-25+i*7,1+Math.sin(i*.8)*3,2.5,0,Math.PI),null,'#abd3bd',.65);
  path(c,p=>{p.moveTo(5,7);p.quadraticCurveTo(-1,25+wave,16,18);p.lineTo(24,8);},'#4c969b','#b4dccc',.8);
  path(c,p=>{p.moveTo(11,11);p.lineTo(12,19);p.moveTo(15,11);p.lineTo(17,17);},null,'#94c5bd',.6);
  path(c,p=>{p.moveTo(27,-6);p.quadraticCurveTo(24,0,29,9);},null,'#b2d6c2',.8);eye(c,32,-3,3.1,'#b8b873');
  path(c,p=>{p.moveTo(34,6);p.quadraticCurveTo(46,10+wave,40,20+wave);p.moveTo(36,3);p.quadraticCurveTo(49,0,45,-7);},null,'#b9d7c0',.8);
  oval(c,23,-10,2.7,2,'#ddc7b1','#81b8ad',.5);shine(c,21,2,1.2,'#d6e8d5');
 }finally{c.restore();}
}

export function drawMutantThreat(c,threat,r,t){
 const form=threat.behavior.mutant;
 if(!form)return false;
 c.save();try{
  c.scale(r/75,r/75);const sway=Math.sin(t*.55)*2;
  if(form==='carapace'){
   for(const side of [-1,1])for(let i=0;i<3;i++)path(c,p=>{p.moveTo(-22+i*20,side*16);p.lineTo(-29+i*21,side*(37+i*2));p.lineTo(-18+i*20,side*(47+i*2+sway));},null,'#618c85',5);
   for(const side of [-1,1]){path(c,p=>{p.moveTo(28,side*13);p.quadraticCurveTo(58,side*18,56,side*37);},null,'#3c6672',9);path(c,p=>{p.moveTo(48,side*34);p.quadraticCurveTo(68,side*25,77,side*41);p.lineTo(61,side*41);p.lineTo(73,side*52);p.quadraticCurveTo(51,side*58,48,side*34);},'#466f79','#a7ca9a',1.5);}
   path(c,p=>{p.moveTo(-47,0);p.quadraticCurveTo(-48,-30,-12,-36);p.quadraticCurveTo(27,-36,43,-10);p.lineTo(38,19);p.quadraticCurveTo(-13,44,-47,0);},gradient(c,0,-35,0,33,'#547680','#273e58'),'#87aaa0',1.6);
   for(let i=0;i<4;i++){const x=-34+i*18;path(c,p=>{p.moveTo(x,-20);p.lineTo(x+4,-46-i%2*8);p.lineTo(x+12,-18);},'#7bac83','#c5e7a3',1);path(c,p=>{p.moveTo(x+4,-32);p.lineTo(x+7,-23);},null,'#e1f1bd',1);}
   for(const x of [24,37]){path(c,p=>{p.moveTo(x,-15);p.lineTo(x+2,-28);},null,'#729d9c',3);eye(c,x+2,-29,4,'#d1ea8d');}
   oval(c,-6,-2,16,12,'#587b64','#9ed19f',1);for(let i=0;i<3;i++)path(c,p=>{p.arc(-6,-2,9,-1+i*TAU/3,-.25+i*TAU/3);},null,'#cceaaa',2);
  }else if(form==='axolotl'){
   path(c,p=>{p.moveTo(-19,0);p.bezierCurveTo(-48,-22,-80,22+sway,-86,3);p.bezierCurveTo(-64,33,-35,8,-12,12);},'#646a8c','#a5c6b0',1.5);
   oval(c,-6,1,40,22,gradient(c,0,-20,0,20,'#727f97','#354867'),'#a9c7b9',1.3);
   for(const side of [-1,1]){
    for(let i=0;i<3;i++)path(c,p=>{p.moveTo(23,side*6);p.quadraticCurveTo(11-i*6,side*(22+i*7),24-i*7,side*(40+sway));},null,i%2?'#c4de98':'#7ebba4',3);
    path(c,p=>{p.moveTo(-11,side*10);p.lineTo(-21,side*32);p.lineTo(-8,side*37);p.moveTo(-9,side*35);p.lineTo(0,side*40);},null,'#8b9eac',5);
   }
   oval(c,30,0,25,19,'#6b8390','#bdd5bc',1.3);eye(c,39,-7,4.6,'#c8e68a');path(c,p=>{p.moveTo(35,9);p.quadraticCurveTo(47,12,51,4);},null,'#243b52',1.6);
   for(let i=0;i<7;i++)oval(c,-32+i*9,-7+Math.sin(i)*4,2,2,'#c7e5aa');
  }else{
   path(c,p=>{p.moveTo(-35,0);p.lineTo(-72,-28+sway);p.lineTo(-59,1);p.lineTo(-73,29+sway);p.lineTo(-32,12);},'#3a6d65','#8bbca3',1.5);
   path(c,p=>{p.moveTo(-42,-2);p.quadraticCurveTo(-30,-42,10,-35);p.quadraticCurveTo(45,-32,57,-1);p.quadraticCurveTo(46,35,-2,27);p.quadraticCurveTo(-36,30,-42,-2);},gradient(c,0,-35,0,30,'#587c66','#253e4c'),'#9bc7a3',1.4);
   path(c,p=>{p.moveTo(20,3);p.quadraticCurveTo(45,-8,57,2);p.quadraticCurveTo(41,31,17,18);p.closePath();},'#132a36','#7caa80',1.4);
   for(let i=0;i<6;i++){const x=25+i*4.8;path(c,p=>{p.moveTo(x,3);p.lineTo(x-1,12-i*.5);p.lineTo(x+2.5,4);},'#d2e6b7',null);}
   for(let i=0;i<5;i++){const x=-32+i*12;path(c,p=>{p.moveTo(x,-18);p.lineTo(x-5,-40-i%2*7);p.lineTo(x+6,-22);},'#77a880','#bfdd9d',1);}
   for(let i=0;i<4;i++)path(c,p=>{p.moveTo(-8+i*7,-12);p.quadraticCurveTo(-15+i*7,0,-8+i*7,14);},null,'#a2d597',2.2);
   path(c,p=>{p.moveTo(16,-30);p.quadraticCurveTo(22,-62,44,-48+sway);},null,'#90bba5',1.5);oval(c,44,-48+sway,5,6,'#c6e9a4','#e5f6cf',1);eye(c,32,-15,6,'#c1dc8b');
  }
 }finally{c.restore();}return true;
}
