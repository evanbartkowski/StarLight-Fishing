import {EMPORIUM_COMPANION_BY_ID} from '../../functions/shared/EmporiumCompanions.js';
import {shape,oval,line,linear,TAU} from './CreatureInk.js';

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function radial(c,x,y,r,stops){
 const rr=Math.max(0.1,r),g=c.createRadialGradient(x,y,0,x,y,rr);
 for(const[off,col]of stops)g.addColorStop(off,col);
 return g;
}
function star(c,x,y,r,color){
 shape(c,p=>{
  p.moveTo(x,y-r);p.quadraticCurveTo(x+r*.18,y-r*.18,x+r,y);
  p.quadraticCurveTo(x+r*.18,y+r*.18,x,y+r);p.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y);
  p.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r);
 },color);
}
function glowHalo(c,x,y,r,inner,mid,outer='transparent'){
 oval(c,x,y,r,r,radial(c,x,y,r,[[0,inner],[.55,mid],[1,outer]]));
}

function drawSerpent(c,pet,t){
 const[light,shade,gold,dark,accent]=pet.colors;
 glowHalo(c,0,-2,47,`${accent}38`,`${shade}1c`,'#00000000');
 // Rotating cosmic Ouroboros rings & orbital runes
 c.save();c.translate(0,-1);c.rotate(-.22+Math.sin(t*.4)*.04);c.scale(1,.36);
 line(c,p=>p.ellipse(0,0,43,43,0,0,TAU),`${gold}cc`,1.15);
 line(c,p=>p.ellipse(0,0,37,37,0,0,TAU),`${accent}77`,.7);
 for(let i=0;i<6;i++){
  const a=t*.35+i*TAU/6;
  star(c,Math.cos(a)*43,Math.sin(a)*43,2.5,i%2?light:gold);
 }
 c.restore();

 // Trace the spine tail-first. Each scale turns with its local tangent.
 const controls=[[-46,31],[-24,27],[6,32],[23,21],[12,10],[-13,11],[-33,1],[-27,-15],[-9,-18],[8,-9],[24,-17]];
 const spine=[];
 for(let i=0;i<controls.length-1;i++){
  const a=controls[Math.max(0,i-1)],b=controls[i],d=controls[i+1],e=controls[Math.min(controls.length-1,i+2)];
  for(let k=0;k<6;k++){
   const u=k/6;
   const axis=n=>b[n]+.5*u*(d[n]-a[n]+u*(2*a[n]-5*b[n]+4*d[n]-e[n]+u*(3*(b[n]-d[n])+e[n]-a[n])));
   const v=(i+u)/10;
   spine.push([axis(0),axis(1)+Math.sin(t*1.65+v*10)*4*(1-v),1+7*Math.sin(v*1.9)]);
  }
 }
 const jade=linear(c,0,-7,0,7,light,shade);
 for(let i=0;i<spine.length-1;i++){
  const [x,y,r]=spine[i],next=spine[i+1];
  c.save();c.translate(x,y);c.rotate(Math.atan2(next[1]-y,next[0]-x));
  if(i%3===0){
   shape(c,p=>{p.moveTo(-3,-r*.5);p.quadraticCurveTo(-3,-r-3,-7,-r*1.62);p.lineTo(4,-r*.5);},shade,gold,.48);
  }
  oval(c,0,0,Math.max(3.7,r*.86),r,jade,dark,.48);
  oval(c,0,r*.62,3.8,r*.28,'#f8e3a5');
  if(i%3===0)oval(c,-r*.54,-r*.28,r*.29,r*.17,gold);
  c.restore();
 }
 // Regal dragon-serpent head
 c.save();c.translate(27,-17);c.rotate(Math.sin(t*1.6)*.06-.06);
 // Swept celestial antlers/horns & whisker barbels
 line(c,p=>{p.moveTo(-4,-5);p.bezierCurveTo(-15,-16,-24,-19,-30,-11);p.moveTo(-16,-14);p.lineTo(-20,-22);},gold,1.75);
 shape(c,p=>{
  p.moveTo(-8,-6);p.bezierCurveTo(0,-12,14,-10,20,-2);p.lineTo(14,2);p.lineTo(20,5);
  p.quadraticCurveTo(8,10,-6,6);p.closePath();
 },linear(c,-8,-11,20,8,light,shade),dark,1);
 shape(c,p=>{p.moveTo(2,4);p.quadraticCurveTo(10,7,18,4);p.lineTo(9,8);p.closePath();},'#fef3c7');
 oval(c,16,-2,1.2,.7,dark);
 line(c,p=>{p.moveTo(-7,-1);p.lineTo(0,-6);p.lineTo(10,-6);p.moveTo(-6,2);p.lineTo(-1,-1);},gold,.82);
 shape(c,p=>{p.moveTo(10,2);p.lineTo(12,6);p.lineTo(14,2);},'#fffbde');
 // Crimson-gold eye glow + slit
 oval(c,5.5,-3.2,3.4,2.4,'#fef08a',dark,.6);
 line(c,p=>{p.moveTo(6,-5);p.lineTo(5.2,-1.4);},dark,1.15);
 // Whisker tendrils
 line(c,p=>{
  p.moveTo(13,2);p.bezierCurveTo(10,12,2,18+Math.sin(t*2.4)*2,-8,14);
  p.moveTo(15,0);p.bezierCurveTo(19,8,16,15,9,17+Math.cos(t*2.1)*2);
 },`${light}dd`,.85);
 c.restore();

 // Drifting cosmic dust particles
 for(let i=0;i<7;i++){
  const a=t*.55+i*2.1,px=Math.cos(a)*39,py=Math.sin(a*.9)*27;
  oval(c,px,py,1.4+(i%2)*.7,1.4+(i%2)*.7,i%2?gold:accent);
 }
}

function drawMonarch(c,pet,t){
 const[light,shade,gold,dark,accent]=pet.colors;
 glowHalo(c,0,-1,46,`${light}38`,`${accent}1a`,'#00000000');
 // Prismatic trailing scale dust behind butterfly
 for(let i=0;i<8;i++){
  const ph=(t*.45+i/8)%1,px=-12-ph*32,py=10+Math.sin(ph*8+t*2)*11;
  c.save();c.globalAlpha=(1-ph)*.8;
  star(c,px,py,1.3+(1-ph)*1.6,i%2?accent:gold);
  c.restore();
 }
 // Wingbeat foreshortening (0.68..1.05 -> never 0, open 1.0 at t=0)
 const flap=.76+.24*Math.cos(t*5.4);
 const hindFlap=.84+.16*Math.cos(t*5.4-.55);

 for(const side of[-1,1]){
  // Lower scalloped swallowtail hindwing
  c.save();c.scale(side*hindFlap,1);
  shape(c,p=>{
   p.moveTo(2,1);p.bezierCurveTo(19,-2,38,7,35,23);
   p.bezierCurveTo(32,33,24,38,18,43);
   p.quadraticCurveTo(14,33,9,36);
   p.bezierCurveTo(5,26,2,14,2,1);p.closePath();
  },linear(c,3,2,36,41,accent,shade),dark,.9);
  shape(c,p=>{p.moveTo(6,8);p.bezierCurveTo(21,10,30,17,24,29);p.bezierCurveTo(16,28,9,20,6,8);p.closePath();},`${light}55`,gold,.65);
  oval(c,22,22,4.2,5.6,gold,dark,.6);oval(c,22,22,2.2,3.1,dark);oval(c,21,21,.9,.9,'#ffffff');
  c.restore();

  // Upper royal nebula forewing
  c.save();c.scale(side*flap,1);
  shape(c,p=>{
   p.moveTo(2,-5);p.bezierCurveTo(13,-31,39,-44,49,-27);
   p.bezierCurveTo(52,-13,38,2,19,8);p.quadraticCurveTo(8,6,2,-5);p.closePath();
  },linear(c,4,-38,45,6,light,shade),dark,1.05);
  // Stained-glass nebula panels & golden venation
  shape(c,p=>{p.moveTo(8,-10);p.bezierCurveTo(19,-26,34,-33,40,-22);p.bezierCurveTo(37,-10,24,-1,11,1);p.closePath();},linear(c,10,-30,38,0,`${accent}99`,'#31105ecc'),gold,.75);
  line(c,p=>{
   p.moveTo(4,-4);p.bezierCurveTo(21,-17,34,-26,44,-26);
   p.moveTo(6,-1);p.bezierCurveTo(20,-8,32,-12,43,-12);
   p.moveTo(7,3);p.quadraticCurveTo(21,1,33,-2);
  },gold,.85);
  for(let k=0;k<8;k++){
   const x=10+k*3.6,y=-6-k*2;
   oval(c,x,y,1.2,2+.8*Math.sin(t*3-k),k%2?accent:light,gold,.35);
   oval(c,x,y+7,1,.8,light);
  }
  // Celestial eyespot & edge pearls
  oval(c,32,-20,4.8,4.2,dark,gold,.8);star(c,32,-20,3.2,'#ffffff');
  for(let pIdx=0;pIdx<4;pIdx++){
   oval(c,42-pIdx*4,-28+pIdx*8,1.35,1.35,'#fffbeb');
  }
  c.restore();
 }

 // Sculpted celestial thorax, banded abdomen & regal crest
 oval(c,0,10,4.6,17,linear(c,0,-6,0,26,gold,dark),dark,.9);
 for(let i=0;i<4;i++)line(c,p=>{p.moveTo(-3.4,4+i*4.5);p.quadraticCurveTo(0,6+i*4.5,3.4,4+i*4.5);},light,.75);
 oval(c,0,-7,5.2,5.6,shade,dark,.9);
 star(c,0,-7,3.4,gold);
 // Crowned head + plumed antennae
 oval(c,0,-15.5,4.6,4.2,dark,gold,.8);
 oval(c,-2.2,-16,1.6,1.6,accent);oval(c,2.2,-16,1.6,1.6,accent);
 for(const s of[-1,1]){
  line(c,p=>{p.moveTo(s*1.8,-19);p.bezierCurveTo(s*6,-31+Math.sin(t*2+s)*1.2,s*13,-37,s*16,-31);},gold,1);
  oval(c,s*16,-31,1.9,1.9,gold,dark,.5);
 }
}

function drawKerberosHead(c,x,y,rot,scale,light,shade,gold,dark,accent,crowned=false){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);
 // Curved volcanic horns
 shape(c,p=>{
  p.moveTo(-7,-8);p.bezierCurveTo(-12,-18,-18,-23,-14,-28);p.bezierCurveTo(-9,-21,-4,-16,-3,-9);p.closePath();
  p.moveTo(7,-8);p.bezierCurveTo(12,-18,18,-23,14,-28);p.bezierCurveTo(9,-21,4,-16,3,-9);p.closePath();
 },linear(c,0,-28,0,-8,gold,'#451a03'),dark,.75);
 if(crowned){
  shape(c,p=>{p.moveTo(-6,-12);p.lineTo(0,-25);p.lineTo(6,-12);p.closePath();},gold,dark,.75);
 }
 // Angular obsidian-crimson muzzle & plated cheeks
 shape(c,p=>{
  p.moveTo(-11,-2);p.quadraticCurveTo(-13,-12,0,-13);p.quadraticCurveTo(13,-12,11,-2);
  p.lineTo(9,9);p.lineTo(4,14);p.lineTo(-4,14);p.lineTo(-9,9);p.closePath();
 },linear(c,0,-13,0,14,shade,'#2a0808'),dark,1);
 // Molten magma brow cracks
 line(c,p=>{p.moveTo(-8,-6);p.lineTo(-3,-3);p.moveTo(8,-6);p.lineTo(3,-3);p.moveTo(0,-10);p.lineTo(0,-5);},light,1.2);
 // Blazing amber eyes
 shape(c,p=>{p.moveTo(-7.5,-3);p.lineTo(-3.2,-1.5);p.lineTo(-6.5,.6);p.closePath();},gold);
 shape(c,p=>{p.moveTo(7.5,-3);p.lineTo(3.2,-1.5);p.lineTo(6.5,.6);p.closePath();},gold);
 // Open snarling jaw + ivory fangs + hellfire core
 shape(c,p=>{p.moveTo(-5.5,6.5);p.lineTo(5.5,6.5);p.lineTo(3.5,12.2);p.lineTo(-3.5,12.2);p.closePath();},'#1c0707',accent,.6);
 line(c,p=>{p.moveTo(-4,6.5);p.lineTo(-3,10);p.moveTo(4,6.5);p.lineTo(3,10);p.moveTo(0,12);p.lineTo(0,9);},'#fff8eb',1.1);
 oval(c,0,4.8,2.2,1.3,'#090406');
 c.restore();
}

function drawKerberos(c,pet,t){
 const[light,shade,gold,dark,accent]=pet.colors;
 glowHalo(c,0,2,46,`${accent}38`,`${shade}22`,'#00000000');
 for(let i=-4;i<=4;i++){
  const x=i*8,tip=-28+Math.abs(i)*4+7*Math.sin(t*3+i);
  shape(c,p=>{p.moveTo(x-6,21);p.quadraticCurveTo(x+7,1,x,tip);p.quadraticCurveTo(x+13,2,x+5,21);},linear(c,x,tip,x,21,'#ff300020','#ffb438ed'));
 }
 c.scale(1,1+.035*Math.sin(t*2.6));
 // Floating obsidian-magma altar base below guardian
 shape(c,p=>{p.moveTo(-34,26);p.lineTo(-18,18);p.lineTo(18,18);p.lineTo(34,26);p.lineTo(17,37);p.lineTo(-17,37);p.closePath();},'#190d11',dark,.95);
 line(c,p=>{p.moveTo(-20,25);p.lineTo(-6,31);p.lineTo(9,24);p.lineTo(22,30);},accent,1.25);

 // Whip-like serpent tail with flame tuft
 shape(c,p=>{
  const tw=Math.sin(t*2.6)*5;
  p.moveTo(-16,14);p.bezierCurveTo(-36,12,-44,-4+tw,-35,-16+tw);
  p.bezierCurveTo(-38,-2+tw,-28,9,-12,18);p.closePath();
 },linear(c,-42,-16,-14,18,shade,dark),dark,.9);
 star(c,-35,-16+Math.sin(t*2.6)*5,4.2,gold);

 // Armored magma hound body & muscular haunches
 shape(c,p=>{
  p.moveTo(-24,18);p.bezierCurveTo(-28,-4,-13,-14,0,-14);p.bezierCurveTo(13,-14,28,-4,24,18);
  p.lineTo(14,26);p.lineTo(-14,26);p.closePath();
 },linear(c,0,-14,0,26,'#3b0d12',dark),dark,1.1);
 // Molten shoulder armor fissures & glowing magma chest core
 line(c,p=>{
  p.moveTo(-15,-2);p.lineTo(-7,6);p.lineTo(-12,15);
  p.moveTo(15,-2);p.lineTo(7,6);p.lineTo(12,15);
 },accent,1.4);
 oval(c,0,5,7.2,8.4,radial(c,0,5,8,[[0,'#fffbeb'],[.45,gold],[1,'#991b1b']]));
 star(c,0,5,4,'#fffbeb');

 // Heavy spiked bronze collar harness linking the 3 necks
 shape(c,p=>{p.moveTo(-22,-5);p.quadraticCurveTo(0,2,22,-5);p.lineTo(19,0);p.quadraticCurveTo(0,7,-19,0);p.closePath();},gold,dark,.85);
 for(const px of[-15,-7,0,7,15])star(c,px,-2,2.2,'#fffbeb');

 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  for(let j=0;j<3;j++){
   c.translate(0,5);
   shape(c,p=>{p.moveTo(8,0);p.lineTo(22,-5);p.lineTo(19,2);p.lineTo(10,6);p.closePath();},linear(c,8,0,21,3,shade,dark),accent,.65);
   oval(c,16,0,1,.8,gold);
  }
  c.restore();
 }
 // Foreground clawed paws planted firmly
 oval(c,-13,25,6.4,3.8,'#2c0a0d',dark,.9);oval(c,13,25,6.4,3.8,'#2c0a0d',dark,.9);
 for(const fx of[-16,-13,-10,10,13,16])line(c,p=>{p.moveTo(fx,27);p.lineTo(fx,31);},gold,1.1);

 // Three independently scanning infernal heads!
 drawKerberosHead(c,-21,-13,-.26+Math.sin(t*1.7)*.09,.78,light,shade,gold,dark,accent,false);
 drawKerberosHead(c,21,-13,.26-Math.sin(t*1.9)*.09,.78,light,shade,gold,dark,accent,false);
 drawKerberosHead(c,0,-23,Math.sin(t*1.2)*.05,.96,light,shade,gold,dark,accent,true);

 // Rising hellfire embers
 for(let i=0;i<7;i++){
  const ph=(t*.55+i/7)%1,ex=Math.sin(i*2.3+t)*32,ey=22-ph*64;
  c.save();c.globalAlpha=(1-ph)*.85;
  oval(c,ex,ey,1.6,2.1,i%2?gold:accent);
  c.restore();
 }
}

function drawDreadlord(c,pet,t){
 const[light,shade,gold,dark,accent]=pet.colors;
 glowHalo(c,0,2,46,`${light}34`,`${accent}1a`,'#00000000');

 for(let j=-2;j<=2;j++){
  c.save();c.translate(j*8,10);c.rotate(j*.28);
  line(c,p=>{p.moveTo(0,0);p.bezierCurveTo(-16,20,17,21,Math.sin(t*2+j)*10,36);},accent,1.6);
  c.restore();
 }
 c.scale(1+.04*Math.sin(t*2),1-.04*Math.sin(t*2));
 // Swirling abyssal trench rune halo
 c.save();c.translate(0,-14);c.rotate(t*.25);
 line(c,p=>p.ellipse(0,0,27,27,0,0,TAU),`${light}55`,.85);
 for(let i=0;i<4;i++){const a=i*TAU/4;star(c,Math.cos(a)*27,Math.sin(a)*27,2.4,gold);}
 c.restore();

 // Back row undulating kraken tentacles (3 sinuous tapering whips)
 for(const[baseX,spread,phase]of[[-14,-1.2,0],[0,0,1.6],[14,1.2,3.1]]){
  const w1=Math.sin(t*2.4+phase)*6,w2=Math.cos(t*2.4+phase)*8;
  shape(c,p=>{
   p.moveTo(baseX-3,4);
   p.bezierCurveTo(baseX+spread*12+w1,20,baseX+spread*22+w2,32,baseX+spread*25+w1,42);
   p.bezierCurveTo(baseX+spread*18+w2,30,baseX+spread*8+w1,18,baseX+3,4);
   p.closePath();
  },linear(c,baseX,4,baseX+spread*20,42,shade,dark),dark,.85);
 }

 // Sculpted striated cephalopod hood & lateral ear-fins
 for(const s of[-1,1]){
  const flap=Math.sin(t*2.1)*4;
  shape(c,p=>{
   p.moveTo(s*11,-15);p.bezierCurveTo(s*27,-28+flap,s*34,-12+flap,s*15,-2);p.closePath();
  },linear(c,s*11,-24,s*33,-2,light,shade),dark,.9);
  line(c,p=>{p.moveTo(s*14,-11);p.quadraticCurveTo(s*23,-17+flap*.6,s*27,-12+flap*.8);},gold,.75);
 }
 shape(c,p=>{
  p.moveTo(0,-38);
  p.bezierCurveTo(18,-35,23,-11,14,7);
  p.quadraticCurveTo(0,12,-14,7);
  p.bezierCurveTo(-23,-11,-18,-35,0,-38);p.closePath();
 },linear(c,0,-38,0,11,shade,dark),dark,1.1);
 for(let i=-3;i<=3;i++){
  const x=i*4;
  line(c,p=>{p.moveTo(x,-23);p.quadraticCurveTo(x*1.4,-16,x,-5+Math.abs(i));},accent,.55);
  for(let j=0;j<3;j++)oval(c,x,3+j*2-Math.abs(i)*.7,1-j*.22,.52,j===1?light:accent);
 }
 // Bioluminescent hood ribs
 const hoodPulse=.5+.45*Math.sin(t*2.8);
 c.save();c.globalAlpha=hoodPulse;
 line(c,p=>{
  p.moveTo(0,-34);p.lineTo(0,-7);
  p.moveTo(-9,-29);p.quadraticCurveTo(-13,-14,-7,-2);
  p.moveTo(9,-29);p.quadraticCurveTo(13,-14,7,-2);
 },light,1.3);
 c.restore();

 // Sunken gold Abyssal Sovereign trident crown & third astral eye
 shape(c,p=>{
  p.moveTo(-14,-18);p.lineTo(-17,-34);p.lineTo(-7,-25);p.lineTo(0,-42);p.lineTo(7,-25);p.lineTo(17,-34);p.lineTo(14,-18);p.closePath();
 },linear(c,0,-42,0,-18,gold,'#92400e'),dark,.9);
 oval(c,0,-21,3.3,4.2,accent,'#ffffff',.6);star(c,0,-21,2.2,'#ffffff');

 // Heavy armored brow & twin fierce glowing cyan eyes
 shape(c,p=>{p.moveTo(-13,-4);p.quadraticCurveTo(-7,-9,-2,-3);p.quadraticCurveTo(0,-1,2,-3);p.quadraticCurveTo(7,-9,13,-4);},dark);
 for(const s of[-1,1]){
  oval(c,s*7,-3.5,3.2,2.1,light,dark,.7);
  oval(c,s*7.2,-3.5,1.1,1.6,dark);
 }

 // 4 foreground articulated kraken tentacles with luminous suction discs
 for(const[idx,bx,dir]of[[0,-12,-1],[1,-4.5,-.38],[2,4.5,.38],[3,12,1]]){
  const s1=Math.sin(t*2.8+idx*1.1)*6.5,s2=Math.cos(t*2.5+idx*1.3)*9;
  const ex=bx+dir*26+s2,ey=43-Math.abs(dir)*5;
  shape(c,p=>{
   p.moveTo(bx-3.8,6);
   p.bezierCurveTo(bx+dir*8+s1,20,ex-dir*6+s1*.5,33,ex,ey);
   p.bezierCurveTo(ex-dir*2+s1*.5,31,bx+dir*11+s1,19,bx+3.4,6);p.closePath();
  },linear(c,bx,6,ex,ey,shade,light),dark,.9);
  for(let j=1;j<=3;j++){
   const k=j/4,sx=bx+(ex-bx)*k+s1*.35,sy=6+(ey-6)*k;
   oval(c,sx,sy,1.45,1.45,j===3?gold:light,dark,.45);
  }
 }

 // Abyssal ink/luminescent spores
 for(let i=0;i<6;i++){
  const ph=(t*.35+i/6)%1,px=Math.sin(i*1.8+t)*38,py=26-ph*58;
  oval(c,px,py,1.3,1.3,i%2?accent:light);
 }
}

function drawLeviathan(c,pet,t){
 const [ice,sea,gold,deep,mint]=pet.colors;
 const dive=Math.sin(t*1.55),tail=Math.sin(t*2-1)*9;
 const flipper=(x,y,phase)=>{
  c.save();c.translate(x,y);c.rotate(.5*Math.sin(t*2+phase));
  shape(c,p=>{p.moveTo(4,0);p.quadraticCurveTo(3,14,-18,18);p.quadraticCurveTo(-9,11,-6,0);},linear(c,0,0,-9,18,sea,deep),mint,.7);
  c.restore();
 };
 flipper(12,10,3);flipper(-10,10,4);
 // One continuous outline from the tip of the tail to the jaw.
 shape(c,p=>{
  p.moveTo(-48,6+tail);p.bezierCurveTo(-32,19,-26,-5,-3,0);
  p.bezierCurveTo(20,5,5,-29,26,-32+dive);
  p.quadraticCurveTo(38,-33+dive,42,-25+dive);
  p.quadraticCurveTo(44,-18,28,-22+dive);
  p.bezierCurveTo(20,-19,31,12,8,18);
  p.bezierCurveTo(-14,25,-38,13,-48,6+tail);
 },linear(c,0,-13,0,20,ice,sea),deep,1.2);
 line(c,p=>{p.moveTo(-31,12);p.bezierCurveTo(32,32,12,-14,25,-23);},ice,2);
 for(let i=0;i<10;i++){
  const x=i*3.4-23,y=5+.02*x*x;
  oval(c,x,y,1.15,.85,i%2?gold:mint);
 }
 flipper(-12,12,.8);flipper(12,11,0);
 c.translate(0,dive);
 for(let i=0;i<5;i++)line(c,p=>{p.moveTo(25-i*1.8,-30+i*2);p.quadraticCurveTo(20-i*2,-37+i*2,12-i*2,-34+i*3+dive);},mint,1.35);
 oval(c,29,-27,3,Math.cos(t*2)>.992?.3:3,deep,gold,.7);
 oval(c,30,-28,.85,.85,'white');oval(c,39,-26,1,.6,deep);
 line(c,p=>{p.moveTo(33,-24);p.quadraticCurveTo(36,-22,41,-24);},deep,.65);
}

function drawGoblin(c,pet,t){
 const [lime,moss,gold,dark]=pet.colors;
 const twitch=Math.pow(Math.max(0,Math.sin(t*3)),9);
 const skin=linear(c,0,-26,0,15,'#c8ce63','#496332');
 c.translate(0,1.4*Math.sin(t*3));
 oval(c,-6,12,23,22,'#513326',dark,1.7);
 shape(c,p=>{p.moveTo(-26,7);p.quadraticCurveTo(-13,19,8,11);p.lineTo(18,30);p.lineTo(5,26);p.lineTo(1,34);p.lineTo(-8,27);p.lineTo(-23,32);p.closePath();},'#8f4b31',dark,1);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  oval(c,17,30,11,5,moss,dark);
  c.rotate(.09*side*twitch);
  shape(c,p=>{p.moveTo(14,4);p.quadraticCurveTo(32,6,25,20);p.lineTo(33,34);p.lineTo(24,31);p.lineTo(18,20);p.closePath();},skin,dark,1);
  for(let j=0;j<3;j++)shape(c,p=>{const x=24+j*3;p.moveTo(x,29);p.quadraticCurveTo(x+7,33,x+4,39);p.lineTo(x-1,33);},lime,dark);
  c.restore();
 }
 c.translate(3,-6-4*twitch);c.rotate(-.13+.16*twitch);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.rotate(.07*twitch);
  shape(c,p=>{p.moveTo(11,-9);p.quadraticCurveTo(30,-10,45,-26);p.lineTo(36,-4);p.lineTo(32,-6);p.quadraticCurveTo(28,9,12,6);p.closePath();},skin,dark,1);
  shape(c,p=>{p.moveTo(18,-4);p.lineTo(38,-18);p.quadraticCurveTo(32,-1,18,2);p.closePath();},'#a65746',moss,1);c.restore();
 }
 shape(c,p=>{p.moveTo(-19,-7);p.quadraticCurveTo(-16,-30,7,-22);p.lineTo(18,-13);p.lineTo(22,1);p.lineTo(15,7);p.quadraticCurveTo(10,23,-4,19);p.lineTo(-16,10);p.closePath();},skin,dark,1);
 shape(c,p=>{p.moveTo(-18,-12);p.lineTo(-25,-25);p.lineTo(-10,-21);p.lineTo(-12,-33);p.lineTo(1,-24);p.lineTo(9,-31);p.lineTo(10,-21);p.lineTo(16,-18);p.quadraticCurveTo(0,-21,-18,-12);},'#283522',dark,1);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(10,-3);
  c.scale(1,Math.sin(2*t+side*.08)>.985?.1:1);
  oval(c,0,0,6,side===1?4:6,gold,dark,1.8);oval(c,side*(twitch*4-1),0,1.35,4,dark);
  shape(c,p=>{p.moveTo(-7,-1);p.quadraticCurveTo(1,-12,10,-7);p.lineTo(3,-4);p.closePath();},moss,dark,1);c.restore();
 }
 shape(c,p=>{p.moveTo(-14,6);p.quadraticCurveTo(-2,13,15,4);p.quadraticCurveTo(5,24,-14,6);p.closePath();},dark,dark,1);
 shape(c,p=>{p.moveTo(-11,8);p.lineTo(-7,14);p.lineTo(-6,10);p.moveTo(6,10);p.lineTo(9,15);p.lineTo(11,8);p.moveTo(-3,15);p.lineTo(0,12);p.lineTo(2,15);},'#fff0bc',dark,1);
 shape(c,p=>{p.moveTo(0,-7);p.quadraticCurveTo(2,3,10,5);p.quadraticCurveTo(3,12,-4,5);},skin,dark,1);
 oval(c,-4,5,1.4,1.3,moss);
}

export function drawEmporiumCompanion(c,id,x,y,size,t=0){
 const pet=EMPORIUM_COMPANION_BY_ID[id];if(!pet||!c)return false;
 c.save();c.translate(x,y);c.scale(size/100,size/100);c.lineCap='round';c.lineJoin='round';
 if(pet.form==='serpent')drawSerpent(c,pet,t);
 else if(pet.form==='monarch')drawMonarch(c,pet,t);
 else if(pet.form==='kerberos')drawKerberos(c,pet,t);
 else if(pet.form==='dreadlord')drawDreadlord(c,pet,t);
 else if(pet.form==='leviathan')drawLeviathan(c,pet,t);
 else drawGoblin(c,pet,t);
 c.restore();return true;
}

const thumbs=new Map();
export function companionThumbnail(id){
 if(!EMPORIUM_COMPANION_BY_ID[id]||typeof document==='undefined')return '';
 if(!thumbs.has(id)){
  const c=document.createElement('canvas'),ctx=c.getContext?.('2d');
  if(!ctx)return '';
  c.width=480;c.height=330;
  drawEmporiumCompanion(ctx,id,240,170,290,0);
  thumbs.set(id,c.toDataURL());
 }
 return thumbs.get(id);
}
export function companionArtwork(id){return `<img class="emporium-pet-art" src="${companionThumbnail(id)}" alt="" loading="lazy">`;}

/** Exotic movement kinematics tailored per companion while staying safely onscreen across all hulls & screens. */
export function emporiumCompanionPose(pet,time,boat,layout,width,surfaceY,reduced=false){
 const t=reduced?0:time,half=layout.halfWidth;
 const water=pet.form==='dreadlord'||pet.form==='leviathan';
 const edgeGuard=pet.form==='kerberos'?22:pet.form==='dreadlord'?2:48;
 const right=width-boat.x-half,left=boat.x-half,side=right>=left?1:-1,room=Math.max(left,right)>=76;
 const baseX=room?boat.x+side*(half+(pet.form==="serpent"?74:48)):boat.x+side*Math.min(half*.65,width*.2);
 const size=pet.form==='serpent'?Math.min(128,width*.33):water?84:72;
 const minX=size/2+2,maxX=Math.max(minX,width-size/2-2);
 let swayX=0,bobY=0,angle=0;

 if(pet.movement==='world-serpent'){
  swayX=Math.sin(t*.72)*14;
  bobY=Math.sin(t*1.15)*4.2;
  angle=Math.cos(t*1.15)*.085;
 }else if(pet.movement==='butterfly-dance'){
  swayX=Math.sin(t*1.15)*16;
  bobY=Math.sin(t*2.3)*4.4;
  angle=Math.cos(t*1.15)*.13;
 }else if(pet.movement==='infernal-prowl'){
  swayX=Math.sin(t*.95)*8;
  bobY=Math.abs(Math.sin(t*1.8))*3.6-1.8;
  angle=Math.cos(t*.95)*.05;
 }else if(pet.movement==='kraken-surge'){
  swayX=Math.sin(t*.78)*11;
  bobY=(.5-Math.pow(Math.abs(Math.sin(t*1.35)),1.6))*4.6;
  angle=Math.cos(t*.78)*.075;
 }else if(pet.movement==='loch-grace'){
  swayX=Math.sin(t*.68)*12;
  bobY=Math.sin(t*1.4)*3.2;
  angle=Math.cos(t*.68)*.055;
 }else{
  swayX=Math.sin(t*1.55)*12;
  bobY=Math.sin(t*2.6)*4.5;
  angle=Math.sin(t*1.8)*.105;
 }

 const x=reduced?clamp(baseX,minX,maxX):clamp(baseX+swayX,minX,maxX);
 const baseY=water?(room?surfaceY-4:surfaceY+Math.max(50,boat.height+20)):surfaceY-(room?edgeGuard:96);
 const y=reduced?baseY:baseY+bobY;
 return {x,y,angle:reduced?0:angle,size,facing:-side};
}
