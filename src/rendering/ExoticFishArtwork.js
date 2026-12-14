import {TAU,shape,oval,line,linear,eye} from './CreatureInk.js';
export const hasExoticArtwork=s=>s.id==='cinder_coelacanth'||s.id==='realm_1_deep_1';
export function drawExoticFishArtwork(c,s,time=0,fish=null){
 if(!hasExoticArtwork(s))return false;
 c.save();try{c.lineCap='round';c.lineJoin='round';if(s.id==='cinder_coelacanth')cinder(c,time,fish);else glassNautilus(c,time,fish);}finally{c.restore();}return true;
}
function cinder(c,t,fish){
 const reduced=!!globalThis.__starlightSettings?.reducedMotion,tm=reduced?0:t;
 const heat=fish?.isShiny?fish.shinyColors[1]:'#ff9955',fin=linear(c,0,-18,0,19,'#eebf7a','#a3493c'),beat=Math.sin(tm*.65)*1.5;
 // Billowing volcanic smoke wisps rising off the basalt dorsal ridge & gill vents
 for(let i=0;i<8;i++){
  const cycle=((tm*0.42 + i*0.27)%1 + 1)%1;
  const bx=-18 + i*6.0;
  const by=-10 + Math.abs(i-3.5)*0.9;
  const sx=bx - cycle*13 + Math.sin(tm*1.4 + i*1.7)*2.4;
  const sy=by - 4 - cycle*19;
  const sr=3.0 + cycle*6.0;
  const alpha=(1-cycle)*(0.58 - cycle*0.24);
  if(alpha>0.03){
   c.save();
   c.globalAlpha*=alpha;
   oval(c,sx,sy,sr,sr*0.80,i%2?'#64748b':'#94a3b8');
   oval(c,sx+1.5,sy-1.2,sr*0.65,sr*0.54,'#cbd5e1');
   oval(c,sx-0.6,sy+sr*0.35,sr*0.48,sr*0.32,'rgba(251,146,60,0.45)');
   c.restore();
  }
 }
 // Three-lobed coelacanth tail, living copper membranes and fleshy fin stalks.
 shape(c,p=>{p.moveTo(-21,-5);p.lineTo(-39,-19+beat);p.quadraticCurveTo(-36,-9,-41,-5);p.lineTo(-49,0);p.lineTo(-40,5);p.quadraticCurveTo(-35,11,-39,19+beat);p.lineTo(-21,5);p.closePath();},fin,'#ffd5a0');
 for(const y of [-12,-6,0,6,12])line(c,p=>{p.moveTo(-25,y*.35);p.lineTo(-40,y+beat*.4);},'#ffe4b477',.6);
 for(const[x,y,tip]of[[-12,9,-26],[8,10,-2],[-6,-11,-22]])shape(c,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+5,y+3,x+7,y+9);p.quadraticCurveTo(x+2,y+20+beat,tip,y+14+beat);p.quadraticCurveTo(x-6,y+7,x,y);},fin,'#ffb36b',.7);
 shape(c,p=>{p.moveTo(-17,-9);p.lineTo(-10,-23);p.lineTo(-4,-19);p.lineTo(1,-25);p.lineTo(8,-12);p.closePath();},'#914e48','#f2ba78',.8);
 // Flickering volcanic flames licking upward along the back crest
 const flames=[[-15,-10.5,9.2],[-7,-13,12.2],[1.5,-12.5,11.0],[10,-9.2,8.8],[-20,-5.5,7.2]];
 for(let i=0;i<flames.length;i++){
  const[fx,fy,fh]=flames[i];
  const flick=Math.sin(tm*5.8 + i*1.9)*1.9;
  const h=fh*(0.86+0.24*Math.sin(tm*4.4+i*2.3));
  shape(c,p=>{
   p.moveTo(fx-3.8,fy+1.4);
   p.quadraticCurveTo(fx-4.4+flick*0.4,fy-h*0.55,fx-1.4+flick,fy-h);
   p.quadraticCurveTo(fx+2.8+flick*0.3,fy-h*0.45,fx+3.8,fy+1.4);
   p.closePath();
  },linear(c,fx,fy+1,fx,fy-h,'#dc2626','#fb923c'),null);
  shape(c,p=>{
   p.moveTo(fx-2.0,fy+0.8);
   p.quadraticCurveTo(fx-1.7+flick*0.4,fy-h*0.42,fx-0.5+flick*0.7,fy-h*0.68);
   p.quadraticCurveTo(fx+1.6,fy-h*0.32,fx+2.0,fy+0.8);
   p.closePath();
  },'#fef08a',null);
 }
 shape(c,p=>{p.moveTo(-25,0);p.bezierCurveTo(-22,-15,2,-19,19,-9);p.quadraticCurveTo(31,-4,29,4);p.bezierCurveTo(19,15,-16,16,-25,0);p.closePath();},linear(c,0,-14,0,13,'#53606a','#142c39'),'#eab77d',1);
 // Overlapping basalt plates with individually joined ember fissures.
 for(let row=0;row<3;row++)for(let i=0;i<5;i++){const x=-18+i*7+(row%2)*2,y=-7+row*6;shape(c,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+8,y-3,x+8,y+2);p.quadraticCurveTo(x+4,y+7,x,y+3);},row%2?'#34464e':'#46535c',heat,.55);}
 // Subtle smaller skin-vent flames & glowing ember sparks lifting off its flank & gill slits
 for(const[vx,vy,vh]of[[-10,-2,4.4],[1,-3,4.8],[11,-5,5.2]]){
  const fl=Math.sin(tm*6.4 + vx)*1.2;
  shape(c,p=>{
   p.moveTo(vx-1.5,vy+0.6);
   p.quadraticCurveTo(vx-1.4+fl*0.4,vy-vh*0.6,vx-0.5+fl,vy-vh);
   p.quadraticCurveTo(vx+1.2,vy-vh*0.45,vx+1.5,vy+0.6);
   p.closePath();
  },'rgba(249,115,22,0.78)',null);
  shape(c,p=>{
   p.moveTo(vx-0.7,vy+0.3);
   p.quadraticCurveTo(vx+fl*0.4,vy-vh*0.55,vx+0.7,vy+0.3);
   p.closePath();
  },'rgba(254,249,195,0.88)',null);
 }
 shape(c,p=>{p.moveTo(13,-9);p.quadraticCurveTo(26,-9,29,0);p.quadraticCurveTo(26,10,14,10);p.quadraticCurveTo(19,0,13,-9);},'#3e4550','#ffc38c',.7);
 for(let i=0;i<3;i++)line(c,p=>{p.moveTo(9+i*2,-6);p.quadraticCurveTo(14+i*2,0,10+i*2,6);},heat,1.15);
 shape(c,p=>{p.moveTo(4,6);p.quadraticCurveTo(-1,10,-2,17+beat);p.quadraticCurveTo(10,17,14,10);p.lineTo(10,5);},fin,'#ffd8a0',.8);
 eye(c,23,-3,3.1,heat);line(c,p=>{p.moveTo(24,5);p.quadraticCurveTo(28,6,29,3);},'#f4bb89',.7);
 // Rising glowing cinder sparks drifting off its heated basalt hide
 for(let i=0;i<6;i++){
  const sp=((tm*0.75 + i*0.21)%1 + 1)%1;
  const sx=-14 + i*6.2 - sp*9 + Math.sin(tm*3.2+i*2)*1.6;
  const sy=-8 - sp*14 + (i%2)*3;
  c.save();c.globalAlpha*=(1-sp)*0.9;
  oval(c,sx,sy,0.85+0.45*(1-sp),0.85+0.45*(1-sp),i%2?'#fef08a':'#fb923c');
  c.restore();
 }
}
function glassNautilus(c,t,fish){
 const w=Math.sin(t*.62),rim=fish?.isShiny?fish.shinyColors[1]:'#e6c98d';
 // A real chambered shell, with translucent panes and a polished pearl rim.
 oval(c,-7,-1,23,24,linear(c,-20,-24,12,23,'#b0dfeb77','#527aaf44'),rim,1.2);
 for(let i=0;i<18;i++){
  const a=i*.6,r=23*Math.exp(-a*.16),next=23*Math.exp(-(a+.6)*.16),inner=r*.36;
  shape(c,p=>{p.moveTo(-7+Math.cos(a)*r,-1+Math.sin(a)*r);p.quadraticCurveTo(-7+Math.cos(a+.3)*(r+1),-1+Math.sin(a+.3)*(r+1),-7+Math.cos(a+.6)*next,-1+Math.sin(a+.6)*next);p.quadraticCurveTo(-7+Math.cos(a+.8)*inner,-1+Math.sin(a+.8)*inner,-7+Math.cos(a+.2)*inner,-1+Math.sin(a+.2)*inner);p.closePath();},i%3===0?'#b8c5ed35':i%3===1?'#b8f3df35':'#e3c9e43d','#e8e7d67a',.45);
 }
 line(c,p=>{for(let i=0;i<=140;i++){const a=i*.1,r=23*Math.exp(-a*.16),x=-7+Math.cos(a)*r,y=-1+Math.sin(a)*r;if(!i)p.moveTo(x,y);else p.lineTo(x,y);}},'#f0e4b9',1.1);
 for(let i=0;i<8;i++){const a=i*TAU/8;oval(c,-7+Math.cos(a)*22,-1+Math.sin(a)*23,1.3,1.3,'#f3efe0','#9eabb9',.4);}
 shape(c,p=>{p.moveTo(-24,-11);p.quadraticCurveTo(-17,-25,-6,-23);p.lineTo(-15,-3);p.quadraticCurveTo(-21,2,-24,-11);},'#e2faff44',null);
 line(c,p=>{p.moveTo(-22,-14);p.quadraticCurveTo(-16,-22,-10,-20);},'#efffffcc',1.2);
 // Back row of longer, squiggly swimming opalescent cirri (dot-free tapered ribbons)
 const drawSquigglyArm=(bx,by,u,len,baseW,phaseOff,fillCol,strokeCol)=>{
  const pts=[];
  const segs=12;
  for(let s=0;s<=segs;s++){
   const f=s/segs;
   const wave1=Math.sin(t*2.4 - f*4.6 - phaseOff)*(1.2 + f*4.4);
   const wave2=Math.cos(t*1.6 - f*7.2 + phaseOff*0.7)*(f*1.4);
   const px=bx + len*f;
   const py=by + u*11.5*f + wave1 + wave2;
   const hw=Math.max(0.18, baseW*(1 - Math.pow(f, 0.85)*0.88));
   pts.push({x:px,y:py,hw});
  }
  shape(c,p=>{
   p.moveTo(pts[0].x,pts[0].y-pts[0].hw);
   for(let s=1;s<pts.length;s++)p.lineTo(pts[s].x,pts[s].y-pts[s].hw);
   for(let s=pts.length-1;s>=0;s--)p.lineTo(pts[s].x,pts[s].y+pts[s].hw);
   p.closePath();
  },fillCol,strokeCol,0.48);
 };
 for(let i=0;i<5;i++){
  const u=i/4-0.5;
  drawSquigglyArm(21.5, 3.2+u*8.8, u, 31+(i%2)*6.5, 1.25, i*0.9+1.1, 'rgba(99,141,186,0.72)', '#385374');
 }
 // Soft pearlescent mantle & fleshy collar sheath
 shape(c,p=>{p.moveTo(10,-6);p.quadraticCurveTo(25,-9,29,0);p.quadraticCurveTo(29,10,14,12);p.lineTo(9,5);},linear(c,10,-5,27,10,'#b5ede6','#638dba'),rim,.7);
 // Front layered crown of long, squiggly swimming sapphire-pearl tentacles (no dots at ends)
 for(let i=0;i<7;i++){
  const u=i/6-0.5;
  const bx=24.2-Math.abs(u)*2.4, by=3.6+u*10.2;
  const len=42-Math.abs(u)*11+(i%2)*3.5;
  drawSquigglyArm(bx, by, u, len, 1.48, i*0.72, i%2?'#e0d7f5':'#c2f0ee', '#405b78');
 }
 shape(c,p=>{p.moveTo(11,-10);p.quadraticCurveTo(16,-24,29,-20+w);p.quadraticCurveTo(28,-12,20,-5);},'#b6dce366',rim,.6);
 eye(c,24,-1,3,'#557bb9');oval(c,25,-2,.6,.6,'#fff');
}
