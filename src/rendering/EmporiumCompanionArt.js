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

 // Back celestial dorsal veil & tail whip
 const wave=phase=>Math.sin(t*2.1-phase)*3.4;
 shape(c,p=>{
  p.moveTo(-42,10+wave(4));
  p.bezierCurveTo(-33,-4+wave(3),-20,16+wave(2),-9,10+wave(1));
  p.bezierCurveTo(6,-10+wave(.5),24,-4+wave(0),33,-16);
  p.bezierCurveTo(22,8+wave(.5),5,18+wave(1.5),-12,24+wave(2.5));
  p.bezierCurveTo(-25,29+wave(3.2),-38,18+wave(4),-44,12+wave(4.3));
  p.closePath();
 },linear(c,-42,-16,32,26,shade,dark),dark,.9);

 // Articulated overlapping dorsal body coils with azure-gold spine runes
 const spine=[
  [-40,12+wave(4),3.2],[-34,15+wave(3.4),4.5],[-27,16+wave(2.8),5.8],[-19,14+wave(2.2),7.2],
  [-11,11+wave(1.6),8.4],[-2,9+wave(1.1),8.9],[6,3+wave(.7),8.2],[14,-4+wave(.4),7.4],
  [21,-11+wave(.2),6.8],[27,-16,6.3]
 ];
 for(let i=spine.length-1;i>=0;i--){
  const[sx,sy,sr]=spine[i];
  // Translucent aurora dorsal fin spikes
  if(i>=1&&i<=8){
   const fh=4+Math.sin(i*.7)*3.8,sway=Math.cos(t*2.6-i*.5)*.9;
   shape(c,p=>{
    p.moveTo(sx-sr*.4,sy-sr*.55);
    p.quadraticCurveTo(sx+sway,sy-sr-fh,sx+sr*.65,sy-sr*.35);
    p.closePath();
   },linear(c,sx,sy-sr-fh,sx,sy,`${accent}dd`,light),gold,.55);
  }
  oval(c,sx,sy,sr*1.12,sr*.92,linear(c,sx-sr,sy-sr,sx+sr,sy+sr,light,shade),dark,.8);
  oval(c,sx,sy+sr*.32,sr*.8,sr*.42,'#fdf3d8cc');
  if(i%2===0){
   const pulse=.48+.5*Math.sin(t*3.2-i*.55);
   c.save();c.globalAlpha=pulse;
   star(c,sx,sy-sr*.25,sr*.36,accent);
   c.restore();
  }
 }
 // Tail star-fin
 shape(c,p=>{
  const tx=-41,ty=12+wave(4.2);
  p.moveTo(tx,ty);p.bezierCurveTo(tx-11,ty-10,tx-13,ty-2,tx-8,ty+1);
  p.bezierCurveTo(tx-12,ty+7,tx-8,ty+14,tx,ty+3);p.closePath();
 },linear(c,-52,4,-38,22,gold,accent),dark,.75);

 // Regal dragon-serpent head
 c.save();c.translate(27,-17);c.rotate(Math.sin(t*1.6)*.06-.06);
 // Swept celestial antlers/horns & whisker barbels
 line(c,p=>{p.moveTo(-4,-5);p.bezierCurveTo(-15,-16,-24,-19,-30,-11);p.moveTo(-16,-14);p.lineTo(-20,-22);},gold,1.75);
 shape(c,p=>{
  p.moveTo(-8,-6);p.bezierCurveTo(0,-12,14,-10,20,-2);p.lineTo(14,2);p.lineTo(20,5);
  p.quadraticCurveTo(8,10,-6,6);p.closePath();
 },linear(c,-8,-11,20,8,light,shade),dark,1);
 shape(c,p=>{p.moveTo(2,4);p.quadraticCurveTo(10,7,18,4);p.lineTo(9,8);p.closePath();},'#fef3c7');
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
 const flap=.84+.16*Math.cos(t*5.4);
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
 const[light,shade,gold,dark,accent]=pet.colors;
 glowHalo(c,4,-4,45,`${light}34`,`${accent}1a`,'#00000000');

 // Misty shimmering loch surface rings beneath emerged coils (at local y=+23)
 const r1=38+Math.sin(t*1.6)*3,r2=26-Math.sin(t*1.6)*2;
 c.save();
 c.strokeStyle=`${light}99`;c.lineWidth=1.1;
 c.beginPath();c.ellipse(0,24,r1,7.5,0,0,TAU);c.stroke();
 c.strokeStyle=`${gold}77`;c.lineWidth=.8;
 c.beginPath();c.ellipse(4,24,r2,4.6,0,0,TAU);c.stroke();
 c.restore();

 // Distant mid-loch arch & dorsal tailfin emerging through water mist
 const bob=Math.sin(t*1.6)*1.8;
 shape(c,p=>{
  p.moveTo(-40,22);p.bezierCurveTo(-36,6+bob,-21,4+bob,-17,22);p.closePath();
 },linear(c,-36,6,-18,22,light,shade),dark,.95);
 line(c,p=>{p.moveTo(-29,8+bob);p.lineTo(-27,15+bob);},gold,1.1);
 // Trailing submerged tailtip splash on far left
 shape(c,p=>{
  p.moveTo(-45,21);p.bezierCurveTo(-51,10,-45,4,-39,13);p.quadraticCurveTo(-41,18,-43,22);p.closePath();
 },linear(c,-50,6,-40,22,accent,shade),dark,.8);

 // Sweeping paddle flippers + emerged loch torso
 shape(c,p=>{
  p.moveTo(-12,23);p.bezierCurveTo(-8,2+bob,10,1+bob,18,23);p.closePath();
 },linear(c,-10,2,16,23,light,shade),dark,1);
 shape(c,p=>{
  const fl=Math.sin(t*2.1)*3;
  p.moveTo(4,16);p.bezierCurveTo(16,24+fl,29,30+fl,16,33+fl);p.bezierCurveTo(9,31,1,24,4,16);p.closePath();
 },linear(c,3,17,24,33,shade,light),dark,.85);

 // Graceful long arched neck & delicate pearl-gold spine frill
 const neckSway=Math.sin(t*1.4)*2.5;
 shape(c,p=>{
  p.moveTo(1,22);
  p.bezierCurveTo(5,1,13,-24,25+neckSway,-32);
  p.lineTo(31+neckSway,-26);
  p.bezierCurveTo(22,-15,18,4,16,23);p.closePath();
 },linear(c,4,-32,24,22,light,shade),dark,1.05);
 // Luminous throat scales
 line(c,p=>{p.moveTo(10,20);p.bezierCurveTo(12,0,18,-17,27+neckSway,-24);},'#fdf8e8',2.4);
 // Translucent undulating spine crest frill
 shape(c,p=>{
  p.moveTo(6,-2);p.bezierCurveTo(2,-14,7,-25,18+neckSway,-32);
  p.quadraticCurveTo(14,-18,12,-2);p.closePath();
 },linear(c,4,-30,17,-2,`${accent}bb`,gold),gold,.7);

 // Serene tapered plesiosaur head with antlered sea-crown & hanging brow lure
 c.save();c.translate(27+neckSway,-29);c.rotate(Math.sin(t*1.3)*.06);
 shape(c,p=>{
  p.moveTo(-7,-5);p.bezierCurveTo(2,-10,15,-6,20,0);
  p.quadraticCurveTo(11,6,-4,4);p.closePath();
 },linear(c,-6,-8,20,4,light,shade),dark,.95);
 // Swept pearl-gold sea crests
 shape(c,p=>{p.moveTo(-4,-5);p.bezierCurveTo(-11,-15,-17,-16,-14,-9);p.lineTo(-2,-6);p.closePath();},gold,dark,.7);
 oval(c,4.5,-2,2.7,2,'#fef9c3',dark,.6);oval(c,5,-2,1,1.3,dark);
 // Delicate lantern lure suspended below lower jaw
 line(c,p=>{p.moveTo(15,2);p.quadraticCurveTo(19,8,16,13);},gold,.85);
 glowHalo(c,16,14,10,'#fffbe6cc',`${accent}66`,'#00000000');
 oval(c,16,14,2.4,2.8,'#fffbe6',gold,.6);
 c.restore();

 // Rising loch mist & pearl motes
 for(let i=0;i<6;i++){
  const ph=(t*.28+i/6)%1,mx=-24+i*11,my=20-ph*32;
  c.save();c.globalAlpha=Math.sin(ph*Math.PI)*.75;
  oval(c,mx,my,1.4,1.4,i%2?gold:light);
  c.restore();
 }
}

function drawGoblin(c,pet,t){
 const[light,shade,gold,dark,accent]=pet.colors;
 glowHalo(c,0,-2,45,`${accent}32`,`${gold}18`,'#00000000');

 // Enchanted floating moon-sigil rune ring beneath the Goblin's boots
 c.save();c.translate(0,29);c.rotate(Math.sin(t*1.4)*.05);
 oval(c,0,0,28,7.5,`${accent}26`,gold,1.1);
 line(c,p=>p.ellipse(0,0,21,4.5,0,0,TAU),light,.7);
 for(let i=0;i<5;i++){const a=t*.9+i*TAU/5;star(c,Math.cos(a)*26,Math.sin(a)*6.8,2,i%2?gold:accent);}
 c.restore();

 // Playful fluttering arcane patchwork cloak
 shape(c,p=>{
  const cw=Math.sin(t*3)*4;
  p.moveTo(-9,-4);p.bezierCurveTo(-24,6,-33+cw,20,-26+cw,27);
  p.lineTo(22-cw*.5,24);p.bezierCurveTo(26,12,16,-2,9,-4);p.closePath();
 },linear(c,-26,-2,20,26,'#581c87','#1e1b4b'),gold,.9);

 // Tunic, leather belt with golden key charm & stubby enchanted boots
 oval(c,-8,24,6.5,3.8,'#3f2a1d',dark,.9);oval(c,9,24,6.5,3.8,'#3f2a1d',dark,.9);
 shape(c,p=>{p.moveTo(-12,-3);p.quadraticCurveTo(0,-7,12,-3);p.lineTo(15,21);p.quadraticCurveTo(0,25,-15,21);p.closePath();},linear(c,0,-6,0,24,'#4d7c0f',shade),dark,1);
 shape(c,p=>{p.moveTo(-13,7);p.quadraticCurveTo(0,11,13,7);p.lineTo(14,12);p.quadraticCurveTo(0,16,-14,12);p.closePath();},'#451a03',gold,.8);
 oval(c,0,11.5,3.4,3.4,gold,dark,.75);
 oval(c,9,15,4.2,4.8,'#78350f',gold,.75);

 // Crooked gnarled tide-wand & caged starlight lantern on the left
 c.save();c.translate(-22,3);c.rotate(-.25+Math.sin(t*2.4)*.09);
 line(c,p=>{p.moveTo(0,22);p.quadraticCurveTo(-4,0,3,-22);},'#713f12',2.5);
 line(c,p=>{p.moveTo(0,22);p.quadraticCurveTo(-4,0,3,-22);},gold,.6);
 glowHalo(c,4,-26,14,'#fef08acc',`${accent}55`,'#00000000');
 oval(c,4,-25,5.2,6.4,radial(c,4,-25,6,[[0,'#ffffff'],[.5,gold],[1,accent]]),gold,.9);
 star(c,4,-25,3.5,'#ffffff');
 c.restore();
 oval(c,-17,6,4,3.4,light,dark,.85);

 // Hovering spell-scroll / arcane orb in right hand
 const orbY=Math.sin(t*3.2)*3;
 glowHalo(c,24,-1+orbY,13,`${accent}77`,`${light}33`,'#00000000');
 oval(c,24,-1+orbY,5.8,5.8,radial(c,23,-2+orbY,6,[[0,'#ffffff'],[.5,accent],[1,'#3b0764']]),gold,.9);
 star(c,24,-1+orbY,2.8,'#ffffff');
 oval(c,15,7,4,3.4,light,dark,.85);

 // Mischievous goblin head: long notched ears, brass goggles, floppy star-warden hat, wide toothy grin
 c.save();c.translate(0,-15);c.rotate(Math.sin(t*2.3)*.06);
 // Long notched goblin ears
 shape(c,p=>{p.moveTo(-11,-3);p.lineTo(-28,-11);p.lineTo(-23,-5);p.lineTo(-27,-2);p.lineTo(-11,4);p.closePath();},linear(c,-28,-10,-11,4,light,shade),dark,.9);
 shape(c,p=>{p.moveTo(11,-3);p.lineTo(28,-11);p.lineTo(23,-5);p.lineTo(27,-2);p.lineTo(11,4);p.closePath();},linear(c,28,-10,11,4,light,shade),dark,.9);
 oval(c,0,0,13.5,11.5,linear(c,0,-11,0,11,light,shade),dark,1);
 // Pointed crooked nose & cheeky cackle grin with two sharp fangs
 shape(c,p=>{p.moveTo(-7,4.5);p.quadraticCurveTo(0,9,7,4.5);p.quadraticCurveTo(0,6.8,-7,4.5);p.closePath();},'#1c0f13',dark,.55);
 shape(c,p=>{p.moveTo(-4,5);p.lineTo(-3,7.8);p.lineTo(-1.8,5.5);p.moveTo(4,5);p.lineTo(3,7.8);p.lineTo(1.8,5.5);},'#fffbeb');
 shape(c,p=>{p.moveTo(-1,0);p.lineTo(2.5,2.5);p.lineTo(-1.8,3.2);p.closePath();},shade,dark,.6);
 // Glowing golden mischief eyes
 oval(c,-5.4,-.5,2.7,2.4,'#fef08a',dark,.65);oval(c,5.4,-.5,2.7,2.4,'#fef08a',dark,.65);
 oval(c,-5.2,-.5,1,1.6,dark);oval(c,5.2,-.5,1,1.6,dark);
 // Crooked wizard hat stuffed with brass goggles
 shape(c,p=>{p.moveTo(-17,-5.5);p.quadraticCurveTo(0,-12,17,-5.5);p.quadraticCurveTo(0,-3,-17,-5.5);p.closePath();},'#2e1065',gold,.85);
 shape(c,p=>{p.moveTo(-11,-7);p.bezierCurveTo(-9,-25,7,-33,19,-26);p.bezierCurveTo(11,-20,10,-13,11,-7);p.closePath();},linear(c,-10,-30,14,-7,'#581c87','#1e1b4b'),gold,.9);
 star(c,2,-19,2.8,gold);
 // Oversized brass astral goggles perched on hat brim
 line(c,p=>{p.moveTo(-12,-8);p.lineTo(12,-8);},'#78350f',1.8);
 oval(c,-5.5,-9,4.2,3.6,radial(c,-5.5,-9,4,[[0,'#e0f2fe'],[.6,'#38bdf8'],[1,'#0369a1']]),gold,1.25);
 oval(c,5.5,-9,4.2,3.6,radial(c,5.5,-9,4,[[0,'#e0f2fe'],[.6,'#38bdf8'],[1,'#0369a1']]),gold,1.25);
 c.restore();

 // Playful arcane sparks
 for(let i=0;i<6;i++){
  const a=t*1.1+i*2.1;
  star(c,Math.cos(a)*36,Math.sin(a*.8)*27-4,1.6+(i%2)*.5,i%2?gold:accent);
 }
}

/** High-craft articulated companion art. Local space is 100 units wide; all particles stay cleanly bounded. */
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
 const baseX=room?boat.x+side*(half+42):boat.x+side*Math.min(half*.65,width*.2);
 const size=water?68:66;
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
 return {x,y,angle:reduced?0:angle,size,facing:reduced?1:Math.cos(t*.68)>=0?1:-1};
}
