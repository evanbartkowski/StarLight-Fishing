import {drawPincer} from './AquaticAnatomy.js';
import {muscle} from './ArticulatedLimbs.js';
import {drawSalamanderArtwork} from './SalamanderArtwork.js';
import {amphibianRig} from './CreatureKinematics.js';
import {drawAmphibianLimb} from './ArticulatedLimbs.js';
import {line} from './CreatureInk.js';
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
 const t=globalThis.__starlightSettings?.reducedMotion?0:Number.isFinite(time)?time:0,rig=amphibianRig('frog',t),breath=rig.breath;
 c.save();try{
  rig.limbs.filter(l=>l.far).forEach(l=>drawAmphibianLimb(c,l,'#284e60','#609f9f','#183949','#6bb5ad66'));
  path(c,p=>{p.moveTo(-25,5);p.bezierCurveTo(-27,-7,-12,-15,2,-11);p.quadraticCurveTo(15,-10,26,-2);p.quadraticCurveTo(33,3,25,9);p.bezierCurveTo(10,17+breath,-13,15,-25,5);p.closePath();},gradient(c,0,-13,0,16,'#3e7680','#204457'),'#173745',.9);
  c.save();c.clip();path(c,p=>{p.moveTo(-23,7);p.quadraticCurveTo(3,12+breath,28,4);p.quadraticCurveTo(26,15,-2,17);p.lineTo(-24,11);p.closePath();},'#77b2ab');c.restore();
  // Dorsal lantern grows from a visible socket; stalk and bulb share the same endpoint.
  const tip={x:8+Math.sin(t*.8)*.8,y:-24+Math.sin(t*.7)*.5};
  oval(c,-10,-9,2,1.4,'#579896','#9ccebd',.5);
  path(c,p=>{p.moveTo(-10,-9);p.bezierCurveTo(-16,-26,-1,-31,tip.x,tip.y);},null,'#2b5b68',1.7);
  path(c,p=>{p.moveTo(-10,-9);p.bezierCurveTo(-16,-26,-1,-31,tip.x,tip.y);},null,'#9acfc4',.65);
  oval(c,tip.x,tip.y,3.1,3.5,'#a9eee0','#e8f4d4',.65);oval(c,tip.x+.8,tip.y-1,1,1,'#f3fff4');
  for(const [x,y,r]of[[-19,-2,1.1],[-14,-6,1.4],[-6,-7,1.1],[0,-5,1.2],[-17,4,.7]])oval(c,x,y,r,r*.7,'#91cfc1');
  // Both orbital mounds are attached to the head and painted after its surface.
  path(c,p=>{p.moveTo(16,-4);p.quadraticCurveTo(15,-13,21,-11);p.quadraticCurveTo(26,-9,24,-4);p.closePath();},'#3b6e79','#245261',.65);
  oval(c,20.6,-7.4,2.6,2.8,'#b7ce93','#1b3e47',.55);oval(c,21,-7.4,1.6,.65,'#14303e');oval(c,21.4,-8.2,.6,.6,'#f5fff1');
  path(c,p=>{p.moveTo(5,-4);p.quadraticCurveTo(5,-17,12,-16);p.quadraticCurveTo(19,-15,17,-5);p.closePath();},'#427784','#2c5663',.7);
  oval(c,11.9,-10.6,3.7,3.9,'#c8dba1','#163948',.65);oval(c,12.3,-10.4,2.3,.95,'#0e2e3e');oval(c,13.1,-11.7,.8,.8,'#fcfff3');
  path(c,p=>{p.moveTo(11,3);p.quadraticCurveTo(24,7,29,1);},null,'#173948',.85);oval(c,25.8,-1.6,.8,.5,'#193b48');oval(c,3.6,-.8,2.6,2.8,'#315f6b','#639c9e',.5);
  rig.limbs.filter(l=>!l.far).forEach(l=>drawAmphibianLimb(c,l,'#376779','#87bdb5','#1a3f50','#80c8ba88'));
 }finally{c.restore();}
}

export function drawGoldenCoelacanth(c,time=0){
 const t=globalThis.__starlightSettings?.reducedMotion?0:Number.isFinite(time)?time:0,flutter=Math.sin(t*1.4)*.07;
 const fin=(x,y,angle,length,near=true)=>{c.save();c.translate(x,y);c.rotate(angle);if(!near)c.globalAlpha*=.78;
  path(c,p=>{p.moveTo(-2,-2);p.bezierCurveTo(-5,-4,-10,-1,-8,2);p.bezierCurveTo(-6,6,-2,4,1,2);p.quadraticCurveTo(2,0,-2,-2);p.closePath();},gradient(c,-8,-2,1,4,'#d4a24c','#855a1f'),'#f5d98e',.65);
  path(c,p=>{p.moveTo(-7,0);p.bezierCurveTo(-14,-4,-length-4,1,-length,6);p.quadraticCurveTo(-14,13,-7,4);p.closePath();},gradient(c,-length,0,-6,9,'#fef08a','#a16207'),'#fde68a',.7);
  for(let i=0;i<4;i++)path(c,p=>{p.moveTo(-7,2);p.quadraticCurveTo(-13,1+i,-length+2+i*1.5,2+i*2);},null,'#fef9c3',.5);c.restore();};
 c.save();try{
  // Sculpted golden tail peduncle & shimmering tri-lobed caudal fan
  path(c,p=>{p.moveTo(-22,-5);p.quadraticCurveTo(-29,-5.2,-36,-3);p.lineTo(-37,3);p.quadraticCurveTo(-28,5.2,-22,5);p.closePath();},gradient(c,-36,0,-22,0,'#b47e28','#eab308'),'#fef08a',.7);
  for(const side of[-1,1]){
   path(c,p=>{p.moveTo(-32,side*2);p.bezierCurveTo(-36,side*5,-37,side*16,-47,side*16);p.quadraticCurveTo(-52,side*9,-42,side*3);p.quadraticCurveTo(-37,side*1,-32,side*2);p.closePath();},gradient(c,-48,side*14,-32,side*2,'#fde047','#a16207'),'#fef08a',.75);
   for(let i=0;i<4;i++)path(c,p=>{p.moveTo(-34-i*.7,side*2);p.quadraticCurveTo(-40,side*(4+i),-45-i*.5,side*(6+i*2));},null,'#fef9c3',.5);
  }
  path(c,p=>{p.moveTo(-36,-2.5);p.quadraticCurveTo(-46,-5.5,-55,0);p.quadraticCurveTo(-46,5.5,-36,2.5);p.closePath();},gradient(c,-55,0,-36,0,'#fef9c3','#ca8a04'),'#fef9c3',.75);
  for(const y of[-1.2,1.2])path(c,p=>{p.moveTo(-37,y);p.lineTo(-52,y*.5);},null,'#fffbeb',.45);
  fin(-12,-7,-.75-flutter,17,false);fin(7,-9,.9+flutter,15,false);fin(-15,7,-.6+flutter,15,false);
  // Majestic ridged first dorsal fan
  path(c,p=>{p.moveTo(-15,-10);p.quadraticCurveTo(-16,-28,-7,-23);p.quadraticCurveTo(1,-20,3,-12);p.closePath();},gradient(c,-12,-24,0,-12,'#fef08a','#b47e28'),'#fef9c3',.75);
  for(let i=0;i<5;i++)path(c,p=>{p.moveTo(-14+i*3,-11);p.lineTo(-13+i*2.8,-23+i*.9);},null,'#fffbeb',.55);
  const body=p=>{p.moveTo(-27,-2);p.bezierCurveTo(-23,-14.5,-4,-17.5,15,-12.5);p.bezierCurveTo(28,-11,34,-4,30,5);p.bezierCurveTo(23,14.5,-5,14.5,-22,7.5);p.quadraticCurveTo(-27,4,-27,-2);p.closePath();};
  const bodyG=c.createLinearGradient(-18,-16,18,16);bodyG.addColorStop(0,'#fffbeb');bodyG.addColorStop(.22,'#fde047');bodyG.addColorStop(.58,'#eab308');bodyG.addColorStop(1,'#854d0e');
  path(c,body,bodyG,'#fef08a',.95);
  // Specular dorsal crown sheen & embossed scale lattice
  c.save();c.beginPath();body(c);c.clip();
  path(c,p=>{p.moveTo(-24,-6);p.quadraticCurveTo(2,-16,28,-6);p.quadraticCurveTo(4,-9,-24,-3);p.closePath();},'rgba(255,253,235,0.42)',null);
  for(let row=0;row<4;row++)for(let col=0;col<6;col++){const x=-22+col*6+(row%2)*3,y=-11+row*6;path(c,p=>{p.moveTo(x-3,y);p.quadraticCurveTo(x-1,y+4,x+3,y+2);},null,row<2?'#fef9c3':'#b47e28',.6);}
  // Subtle inlaid turquoise-gold antiquity flecks along the flank
  for(const [jx,jy]of[[-16,-4],[-8,-6],[0,-4],[7,-6],[-4,4],[5,5]])shine(c,jx,jy,1.05,jy<0?'#fef9c3':'#a7f3d0');
  c.restore();
  // Engraved gill operculum plates
  path(c,p=>{p.moveTo(13,-11);p.quadraticCurveTo(9,0,15,10);p.moveTo(16,-10);p.quadraticCurveTo(12,0,18,8);},null,'#78350f',.85);
  path(c,p=>{p.moveTo(14,-10);p.quadraticCurveTo(10.5,0,16,9);},null,'#fef08a',.45);
  // Lobed golden pectoral & pelvic fins
  fin(-11,7,-.25-flutter,17);fin(9,5,-.75+flutter,17);
  oval(c,25,-3.6,3.4,3.3,'#d1a448');eye(c,25,-3.6,2.15,'#a6c8a4');
  path(c,p=>{p.moveTo(22,-6.8);p.quadraticCurveTo(25,-8,28,-5.8);},null,'#fff0b8',.75);
  path(c,p=>{p.moveTo(26,4);p.quadraticCurveTo(30,5,32,2);},null,'#a16c2b',.65);oval(c,30,-1.5,.5,.35,'#b57a2d');
  // Fixed-count gilded motes drift out of the scales; no persistent particle allocation.
  for(let i=0;i<12;i++){const life=(t*.18+i/12)%1;c.globalAlpha=Math.sin(life*Math.PI)*.75;const x=-10-life*55,y=Math.sin(i*2.399)*13-life*15;shine(c,x,y,.45+(i%3)*.25,i%2?'#fff5ca':'#eac46d');}
 }finally{c.restore();}
}

export function drawCrownedReefLeviathan(c,time=0){
 const t=globalThis.__starlightSettings?.reducedMotion?0:time,wave=Math.sin(t*.75)*2;
 c.save();try{
  // Broad, armored reef-dragon silhouette: a low predatory brow and an articulated jaw.
  const jaw=2+(.5+.5*Math.sin(t*.65))*1.4;
  path(c,p=>{p.moveTo(-31,1);p.lineTo(-57,-17+wave);p.lineTo(-48,0);p.lineTo(-59,18+wave);p.quadraticCurveTo(-37,16,-26,9);p.closePath();},gradient(c,-45,-16,-45,18,'#54828a','#263e55'),'#b7c5b4',.7);
  for(const side of[-1,1])for(let i=0;i<3;i++)path(c,p=>{p.moveTo(-33,4);p.lineTo(-48-i*3,side*(6+i*4)+wave);},null,'#bed5c577',.5);
  path(c,p=>{p.moveTo(-38,2);p.bezierCurveTo(-22,-20,-10,-13,8,-14);p.bezierCurveTo(21,-20,34,-12,43,-4);p.lineTo(36,4);p.lineTo(14,6+jaw);p.bezierCurveTo(-7,1,-15,21,-38,8);p.closePath();},gradient(c,0,-17,0,17,'#517a7c','#19384d'),'#9ebbac',.85);
  path(c,p=>{p.moveTo(-33,9);p.bezierCurveTo(-12,17,-5,-2,17,7);p.lineTo(36,5+jaw);p.lineTo(26,13+jaw);p.quadraticCurveTo(11,15+jaw,4,9);p.bezierCurveTo(-11,5,-20,20,-33,9);p.closePath();},gradient(c,12,5,12,19,'#b8c7ab','#687c74'),'#243f4d',.7);
  path(c,p=>{p.moveTo(14,2);p.lineTo(43,-2);p.lineTo(34,8+jaw);p.lineTo(16,6+jaw);p.closePath();},'#152537',null);
  for(let i=0;i<7;i++){const x=17+i*3.1;path(c,p=>{p.moveTo(x,1-i*.45);p.lineTo(x+1.1,5+(i%2)*2);p.lineTo(x+2.3,.7-i*.45);p.closePath();},'#e1ddbd',null);}
  for(let i=0;i<4;i++){const x=22+i*3;path(c,p=>{p.moveTo(x,7+jaw);p.lineTo(x+1,4+jaw);p.lineTo(x+2,7+jaw);p.closePath();},'#d2d8bb',null);}
  for(let i=0;i<7;i++){const x=-29+i*7,y=-5-Math.sin(i*.5)*5;path(c,p=>{p.moveTo(x-4,y+2);p.lineTo(x-2,y-6);p.lineTo(x+4,y-2);p.lineTo(x+3,y+5);p.closePath();},i%2?'#4e6f72':'#405e68','#819d9699',.5);line(c,p=>{p.moveTo(x,y+4);p.lineTo(x+2,y+7);},'#d4b59b99',.5);}
  for(let i=0;i<5;i++){const x=-25+i*10,y=-10-Math.sin(i*.65)*4,h=10+(i%3)*4;path(c,p=>{p.moveTo(x-3,y+1);p.lineTo(x-4,y-h);p.lineTo(x+3,y-2);p.closePath();},gradient(c,x,y-h,x,y,'#ddd6b6','#8a9a90'),'#344a52',.6);}
  for(const side of[-1,1]){
   const x=13+side*8;
   path(c,p=>{p.moveTo(12,-12);p.bezierCurveTo(x-3,-21,x+4,-23,x-2,-33);p.quadraticCurveTo(x+7,-27,x+3,-22);p.quadraticCurveTo(x+8,-25,x+10,-30);p.quadraticCurveTo(x+12,-20,x+2,-16);p.lineTo(19,-12);p.closePath();},gradient(c,x-2,-33,x+4,-12,'#e7d7a9','#879e90'),'#637f79',.6);
   line(c,p=>{p.moveTo(15,-14);p.quadraticCurveTo(x+2,-21,x,-29);},'#fbebc077',.5);
  }
  path(c,p=>{p.moveTo(5,8);p.lineTo(-6,24+wave);p.lineTo(7,20);p.lineTo(19,9);p.closePath();},gradient(c,0,7,0,24,'#5a817e','#243c52'),'#a2b5a5',.65);
  path(c,p=>{p.moveTo(25,-10);p.lineTo(35,-6);p.lineTo(28,-3);p.closePath();},'#182d3d',null);
  path(c,p=>{p.moveTo(26,-8.2);p.lineTo(32,-6.1);p.lineTo(28,-4.8);p.closePath();},'#d9b964',null);oval(c,29,-6.3,.5,1.25,'#1c2e38');
  line(c,p=>{p.moveTo(23,-11.6);p.lineTo(36,-7.5);},'#a9b8a0',1.1);
  for(let i=0;i<3;i++)line(c,p=>{p.moveTo(17-i*2,-4);p.quadraticCurveTo(14-i*2,1,17-i*2,5);},'#d3b69b99',.75);
  for(let row=0;row<2;row++)for(let i=0;i<8;i++){
   const x=-27+i*5.2,y=2+row*3+Math.sin(i*.6)*2;
   line(c,p=>p.arc(x,y,2.1,.2,2.4),row?'#79968b77':'#b7c9aa55',.45);
  }
  line(c,p=>{p.moveTo(-28,-8);p.bezierCurveTo(-10,-14,9,-11,21,-13);},'#b8d6bd70',.7);
  oval(c,39,-3,.65,.4,'#101e2b');
 }finally{c.restore();}
}

export function drawMutantThreat(c,threat,r,t){
 const form=threat.behavior.mutant;
 if(!form)return false;
 c.save();try{
  c.scale(r/75,r/75);const sway=Math.sin(t*.55)*2;
  if(form==='carapace'){
   for(const side of[-1,1])for(let i=0;i<4;i++){const x=-30+i*17,a={x,y:side*27},b={x:x-9+Math.sin(t+i)*2,y:side*(42+i*.8)},d={x:x-5,y:side*(54+i*.6)};muscle(c,a,b,8,5,'#547a7e','#284754','#8aa99b');muscle(c,b,d,5,1.5,'#41656f','#284754','#8aa99b');}
   for(const side of[-1,1]){muscle(c,{x:28,y:side*17},{x:47,y:side*34},10,7,'#41656f','#284754','#8aa99b');c.save();c.translate(49,side*35);c.scale(1.7,1.7);drawPincer(c,0,0,side,.12+(.5+.5*Math.sin(t*.8))*.5,'#466f79','#a7ca9a','#3b626e');c.restore();}
   path(c,p=>{p.moveTo(-47,0);p.quadraticCurveTo(-48,-30,-12,-36);p.quadraticCurveTo(27,-36,43,-10);p.lineTo(38,19);p.quadraticCurveTo(-13,44,-47,0);},gradient(c,0,-35,0,33,'#547680','#273e58'),'#87aaa0',1.6);
   // Sculpted socketed mineral-carapace dorsal spines angled naturally along the shell arch
   for(const [x,y,lean,h] of [[-32,-22,-9,22],[-14,-31,-4,27],[6,-30,2,25],[23,-22,8,19]]){
    oval(c,x,y+2,6.5,3.2,'#26404d','#6e968f',.9);
    path(c,p=>{p.moveTo(x-5,y+1);p.quadraticCurveTo(x+lean*.45-2,y-h*.55,x+lean,y-h);p.quadraticCurveTo(x+lean*.45+4,y-h*.45,x+5.5,y+2);p.closePath();},gradient(c,x,y-h,x,y+2,'#c7f0a6','#3b6e5c'),'#1e3b46',1.1);
    path(c,p=>{p.moveTo(x-1,y-1);p.quadraticCurveTo(x+lean*.45,y-h*.55,x+lean,y-h);},null,'#e8f8cf',1.1);
   }
   for(const x of [24,37]){path(c,p=>{p.moveTo(x,-15);p.lineTo(x+2,-28);},null,'#729d9c',3);eye(c,x+2,-29,4,'#d1ea8d');}
   oval(c,-6,-2,16,12,'#587b64','#9ed19f',1);for(let i=0;i<3;i++)path(c,p=>{p.arc(-6,-2,9,-1+i*TAU/3,-.25+i*TAU/3);},null,'#cceaaa',2);
  }else if(form==='axolotl'){
   c.scale(1.95,1.95);drawSalamanderArtwork(c,{name:'Radspine Abyssal Axolotl',shape:'axolotl',eyeColor:'#c8e68a'},'#727e98','#b1c7bc','#91b6a0',t);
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
