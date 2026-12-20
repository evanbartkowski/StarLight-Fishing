import {createVoyageCreatures,drawVoyageCreature} from './VoyageCreatures.js';
// Authored on a black canvas. Cached clouds and creature parts keep the moving
// scene inexpensive; no background image is loaded or painted.
const TAU=Math.PI*2;
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function surface(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c;}
function glow(p,x,y,r,color,alpha=1){
 const g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.18,color+'9c');g.addColorStop(.52,color+'27');g.addColorStop(1,color+'00');
 p.save();p.globalAlpha*=alpha;p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2);p.restore();
}
function nebula(seed,colors){
 const c=surface(640,360),p=c.getContext('2d'),pixels=p.createImageData(640,360),rand=random(seed);
 const hash=(x,y)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^seed;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;};
 const noise=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=smooth(x-ix),fy=smooth(y-iy),a=hash(ix,iy),b=hash(ix+1,iy),d=hash(ix,iy+1),e=hash(ix+1,iy+1);return a+(b-a)*fx+(d-a)*fy+(a-b-d+e)*fx*fy;};
 const fbm=(x,y)=>{let v=0,a=.53;for(let i=0;i<5;i++){v+=noise(x,y)*a;x=x*2.07+13.7;y=y*2.07-8.1;a*=.48;}return v;};
 const palette=colors.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
 // Domain-warped cloud filaments have soft depth and real dark dust channels.
 // Dithered alpha avoids concentric bands on the otherwise pure-black sky.
 for(let y=0;y<360;y++)for(let x=0;x<640;x++){
  const nx=(x-320)/255,ny=(y-180)/92,warp=fbm(nx*1.7+9,ny*1.7+5),n=fbm(nx*3+warp*3,ny*2.4+warp*2),lane=ny+Math.sin(nx*3+warp)*.24;
  const envelope=Math.exp(-nx*nx*1.6-lane*lane*2.1),dust=1-.74*Math.exp(-lane*lane/.023),density=clamp((n-.28)*3.1)*envelope*dust;
  const hue=clamp(fbm(nx*2-7,ny*2+1)*2),a=palette[0],b=palette[hue>.63?1:2],mix=clamp((hue-.3)*1.7),i=(y*640+x)*4;
  for(let channel=0;channel<3;channel++)pixels.data[i+channel]=a[channel]*(1-mix)+b[channel]*mix;
  pixels.data[i+3]=clamp(density)*225+(rand()-.5)*2;
 }p.putImageData(pixels,0,0);return c;
}
export class VoyageSky {
 constructor(canvas,{reducedMotion=false}={}){
  this.canvas=canvas;this.reduced=reducedMotion;
  this.mobile=matchMedia('(pointer: coarse)').matches||Math.min(innerWidth,innerHeight)<600;
  this.blend=this.mobile?'source-over':'screen';
  this.ctx=canvas.getContext('2d');
  if(!this.ctx)throw new Error('Voyage canvas unavailable');
  this.reflection=surface(1,1);
  this.reflected=this.reflection.getContext('2d');
  if(!this.reflected)throw new Error('Voyage reflection unavailable');
  this.clouds=[nebula(815,['#5866b6','#a45ca8','#4784ac']),nebula(192,['#417dab','#6977d2','#b89063'])];
  this.creatures=createVoyageCreatures();this.resize();
 }
 resize(){
  // CSS transforms during the descent must never resize the backing store.
  const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
  if(!w||!h||(this.w===w&&this.h===h))return;
  this.w=w;this.h=h;this.horizon=h*.77;
  this.ratio=Math.min(devicePixelRatio||1,this.mobile?Math.min(1.5,Math.sqrt(2400000/(w*h))):2);
  this.canvas.width=Math.ceil(w*this.ratio);this.canvas.height=Math.ceil(h*this.ratio);
  this.reflection.width=this.mobile?this.canvas.width:Math.min(800,w);
  this.reflection.height=Math.ceil(this.mobile?this.horizon*this.ratio:Math.min(500,this.horizon));
  const rand=random(1173);this.stars=Array.from({length:this.w<600?260:570},()=>({x:rand(),y:rand()*.97,r:.22+rand()*.72,phase:rand()*TAU,speed:.35+rand()*.85,gold:rand()<.15}));
  this.particles=Array.from({length:36},()=>({x:rand(),y:.05+rand()*.88,phase:rand()*TAU,r:.5+rand()*1.1}));
  this.ripples=Array.from({length:86},(_,i)=>({x:rand(),z:(i+rand())/86,span:.006+rand()*.052,phase:rand()*TAU,speed:.65+rand()*.5,color:i%5}));
 }
 ribbons(p,t,emerge){
  p.save();p.globalCompositeOperation=this.blend;
  for(let band=0;band<5;band++)for(let j=0;j<9;j++){
   const w=this.w,h=this.h,y=h*(.025+band*.105),phase=t*.28+band*1.43,spread=(j-4)*h*.0022;
   const colors=['#72b8ec','#baa0f1','#edcfa2','#849ce6','#7fdad0'];
   p.globalAlpha=emerge*(1-Math.abs(j-4)/6)*.026;p.strokeStyle=colors[band];p.lineWidth=j===4?.85:2.7;
   // Separated silk currents, each with a travelling fold and its own height.
   p.beginPath();p.moveTo(-w*.1,y+Math.sin(phase)*h*.035+spread);
   p.bezierCurveTo(w*.14,y-h*.11+Math.sin(phase+.6)*h*.065+spread,w*.3,y+h*.13+Math.sin(phase+1.7)*h*.07-spread,w*.53,y+Math.sin(phase+2.3)*h*.07+spread);
   p.bezierCurveTo(w*.77,y-h*.16+Math.sin(phase+3.1)*h*.06-spread,w*.91,y+h*.1+Math.sin(phase+4.1)*h*.055+spread,w*1.1,y+h*.025);p.stroke();
  }p.restore();
 }
 sky(p,t,emerge){
  const w=this.w,h=this.h;p.save();p.globalCompositeOperation=this.blend;
  for(let i=0;i<2;i++){
   const size=Math.min(w*.79,h*.98),x=i?w*.83:w*.05,y=i?h*.28:h*.16;
   p.globalAlpha=emerge*(i?.57:.63);p.save();p.translate(x+Math.sin(t*.045+i)*w*.012,y+Math.sin(t*.06+i)*h*.009);p.rotate(i?-.35:.32);p.drawImage(this.clouds[i],-size/2,-size*.28,size,size*.56);p.restore();
  }
  this.ribbons(p,t,emerge);
  for(const star of this.stars){
   const pulse=.5+.5*Math.sin(t*star.speed+star.phase);p.globalAlpha=emerge*(.04+Math.pow(pulse,3)*.55);p.fillStyle=star.gold?'#efd5a1':'#b9d6f3';p.beginPath();p.arc(star.x*w,star.y*this.horizon,star.r,0,TAU);p.fill();
   if(star.r>.86&&pulse>.65){p.globalAlpha*=.45;p.fillRect(star.x*w-3,star.y*this.horizon-.25,6,.5);p.fillRect(star.x*w-.25,star.y*this.horizon-3,.5,6);}
  }
  for(const [i,points]of[[[.09,.32],[.13,.26],[.19,.3],[.22,.21]],[[.77,.12],[.81,.19],[.9,.15],[.93,.23]]].entries()){
   p.globalAlpha=emerge*(.09+Math.sin(t*.21+i)*.025);p.strokeStyle=i?'#e6cda7':'#90bbdf';p.lineWidth=.65;p.beginPath();points.forEach(([x,y],j)=>p[j?'lineTo':'moveTo'](x*w,y*h));p.stroke();p.globalAlpha=emerge*.4;
   for(const[x,y]of points)glow(p,x*w,y*h,3.5,i?'#e9d5ad':'#aed3f2');
  }
  // Long comet tails contrast with the occasional fast silver meteor.
  for(let i=0;i<2;i++){
   const x=w*(i?.83:.26)-t*w*(i?.0025:.0014),y=h*(i?.22:.085)+t*h*.0009,length=Math.min(140,w*.2),color=i?'#99bce7':'#e4c994';
   const tail=p.createLinearGradient(x+length,y-length*.23,x,y);tail.addColorStop(0,color+'00');tail.addColorStop(.7,color+'40');tail.addColorStop(1,color);p.strokeStyle=tail;
   for(let j=0;j<4;j++){p.lineWidth=1+j*1.5;p.globalAlpha=emerge*.24/(j+1);p.beginPath();p.moveTo(x+length,y-length*.23);p.quadraticCurveTo(x+length*.35,y-length*.04,x,y);p.stroke();}
   p.globalAlpha=emerge*.8;glow(p,x,y,8,color);p.fillStyle='#f5eee0';p.beginPath();p.arc(x,y,1,0,TAU);p.fill();
  }
  if(!this.reduced)for(let i=0;i<2;i++){
   const age=(t+3.1+i*4.7)%9;if(age>1.25)continue;const x=w*(.11+i*.5)+age*w*.21,y=h*(.035+i*.1)+age*h*.12;
   const tail=p.createLinearGradient(x-85,y-28,x,y);tail.addColorStop(0,'#8cafe900');tail.addColorStop(1,'#dbecff');p.strokeStyle=tail;p.lineWidth=1;p.globalAlpha=emerge*Math.sin(age/1.25*Math.PI)*.65;p.beginPath();p.moveTo(x-85,y-28);p.lineTo(x,y);p.stroke();glow(p,x,y,4,'#b5d9ff');
  }
  const places=w<600?[[.12,.24,.38],[.86,.64,.32]]:[[.1,.35,.31],[.89,.57,.28]];
  for(let i=0;i<this.creatures.length;i++){
   const [x,y,scale]=places[i],size=Math.min(w,h*1.5)*scale,drift=i===0?t*.0042:-t*.003;
   p.save();p.translate(w*(x+drift)+Math.sin(t*.23+i)*w*.004,h*y+Math.sin(t*.31+i)*h*.012);p.rotate((i===1?-.12:0)+Math.sin(t*.31+i)*.035);
   p.globalAlpha=emerge*.55;drawVoyageCreature(p,this.creatures[i],i,t+i*2.7,size);p.restore();
  }
  for(const part of this.particles){
   const x=part.x*w+Math.sin(t*.16+part.phase)*12,y=part.y*this.horizon+Math.cos(t*.12+part.phase)*6;p.globalAlpha=emerge*(.08+Math.pow(.5+.5*Math.sin(t*.65+part.phase),3)*.4);glow(p,x,y,part.r*3,part.phase>3?'#9dbcf2':'#e9cc91');
  }p.restore();
 }
 water(p,t,emerge){
  const w=this.w,h=this.h,horizon=this.horizon,depth=h-horizon,ref=this.reflection;
  if(!this.mobile)this.reflected.drawImage(this.canvas,0,0,this.canvas.width,horizon*this.ratio,0,0,ref.width,ref.height);
  p.save();p.beginPath();p.rect(0,horizon,w,depth);p.clip();p.globalAlpha=emerge;p.fillStyle='#000';p.fillRect(0,horizon,w,depth);
  // Each strip moves independently, reflecting the sky's actual current frame.
  for(let y=0;y<depth;y+=3){
   const z=y/depth,sy=(1-z*.9)*ref.height-2,offset=Math.sin(y*.16-t*.8)*(2+z*11)+Math.sin(y*.053+t*.35)*4;p.globalAlpha=(.24-z*.13)*emerge;p.drawImage(ref,0,Math.max(0,sy),ref.width,2,offset,horizon+y,w,3);
  }
  p.globalCompositeOperation=this.blend;
  this.waterLights(p,t,emerge);
  for(let i=0;i<24;i++){
   const z=i/24,y=horizon+z*z*depth;p.globalAlpha=emerge*(.018+z*.016);p.strokeStyle='#799dc9';p.lineWidth=.6;p.beginPath();
   for(let j=0;j<=32;j++){const x=j/32*w,wy=y+Math.sin(j*.8+t*.35+i)*(.3+z*2);p[j?'lineTo':'moveTo'](x,wy);}p.stroke();
  }
  p.globalAlpha=emerge*.18;p.strokeStyle='#6787b5';p.lineWidth=.6;p.beginPath();p.moveTo(0,horizon);p.bezierCurveTo(w*.3,horizon-1,w*.7,horizon+1,w,horizon);p.stroke();p.restore();
 }
 waterLights(p,t,level,opening=false){
  const w=this.w,depth=this.h-this.horizon,colors=opening?['#a5c9e2','#d8c59b','#86b4d2']:['#92cafa','#b9a6ef','#e8ce9b','#8bd8d0','#afbbea'];
  p.save();p.globalCompositeOperation=this.blend;
  for(const wave of this.ripples){
   const z=(wave.z+t*.014*wave.speed)%1,travel=Math.sin(t*.8+wave.phase),x=wave.x*w+travel*(3+z*9),y=this.horizon+z**1.65*depth+Math.sin(t*.68+wave.phase)*(.3+z*1.4),span=(1+z*z*w*wave.span)*(1+travel*.16),color=colors[wave.color%colors.length];
   p.globalAlpha=level*(opening?.065:.13)*Math.sin(z*Math.PI)*(.55+.45*Math.sin(wave.phase+t*.9)**2);
   const glint=p.createLinearGradient(x-span,0,x+span,0);glint.addColorStop(0,color+'00');glint.addColorStop(.3,color+'80');glint.addColorStop(.5,color);glint.addColorStop(.7,color+'80');glint.addColorStop(1,color+'00');
   p.strokeStyle=glint;p.lineWidth=.45+z*.8;p.beginPath();p.moveTo(x-span,y);p.quadraticCurveTo(x,y+Math.sin(t*.9+wave.phase)*z*2,x+span,y);p.stroke();
  }p.restore();
 }
 renderLoading(seconds=0){
  const p=this.ctx,w=this.w,h=this.h;p.setTransform(this.ratio,0,0,this.ratio,0,0);p.globalAlpha=1;p.fillStyle='#000';p.fillRect(0,0,w,h);
  p.globalAlpha=this.reduced?.42:.35+Math.sin(seconds*.85)*.12;glow(p,w*.53,h*.3,5,'#b8d2e9');p.fillStyle='#d2e2ed';p.beginPath();p.arc(w*.53,h*.3,.75,0,TAU);p.fill();p.globalAlpha=1;
 }
 opening(p,t,level){
  if(level<=0)return;
  const w=this.w,h=this.h,horizon=this.horizon,arrival=smooth((t-.7)/1.1);
  p.save();p.globalAlpha=level*.35;glow(p,w*.53,h*.3,5,'#b8d2e9');
  const line=p.createLinearGradient(0,0,w,0);line.addColorStop(0,'#99b9d500');line.addColorStop(.5,'#bed9e9');line.addColorStop(1,'#99b9d500');
  p.globalAlpha=level*arrival*.32;p.strokeStyle=line;p.lineWidth=.65;p.beginPath();p.moveTo(0,horizon);p.lineTo(w,horizon);p.stroke();
  this.waterLights(p,t,level*arrival,true);
  if(!this.reduced&&t>2.1&&t<4.95){
   const age=(t-2.1)/2.85,x=w*(.29+age*.21),y=h*(.16+age*.085),length=Math.min(70,w*.13),tail=p.createLinearGradient(x-length,y-length*.27,x,y);
   tail.addColorStop(0,'#abc8e800');tail.addColorStop(1,'#cfdef0');p.globalAlpha=level*Math.sin(age*Math.PI)*.55;p.strokeStyle=tail;p.lineWidth=.8;p.beginPath();p.moveTo(x-length,y-length*.27);p.lineTo(x,y);p.stroke();glow(p,x,y,4,'#b5d3eb');
  }
  p.restore();
 }
 render(seconds=0){
  const p=this.ctx,w=this.w,h=this.h,t=this.reduced?8:seconds;this.lastTime=seconds;p.setTransform(this.ratio,0,0,this.ratio,0,0);p.globalAlpha=1;p.fillStyle='#000';p.fillRect(0,0,w,h);
  const nebula=this.reduced?1:smooth((seconds-4.35)/3.4);this.opening(p,t,1-nebula);
  if(nebula){
   // On phones paint the sky once offscreen, then use it for both the sky
   // and the waves. Never read the displayed canvas back during playback.
   if(this.mobile){
    const sky=this.reflected;
    sky.setTransform(this.ratio,0,0,this.ratio,0,0);
    sky.clearRect(0,0,w,h);
    this.sky(sky,t,nebula);
    p.drawImage(this.reflection,0,0,w,this.horizon);
   }else this.sky(p,t,nebula);
   this.water(p,t,nebula);
  }
 }
 destroy(){this.stars=[];this.particles=[];this.ripples=[];this.creatures=[];this.clouds=[];this.reflection.width=this.reflection.height=1;this.canvas.width=this.canvas.height=1;}
}
