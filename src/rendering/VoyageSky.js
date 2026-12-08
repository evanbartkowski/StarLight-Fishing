// One compositor canvas, three cached star fields, and small cached silhouettes.
// No particle DOM, per-star gradients, or full-screen blur passes.
const TAU=Math.PI*2;
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function silhouette(kind){
 const c=surface(360,180),p=c.getContext('2d');p.translate(180,90);
 const glow=p.createLinearGradient(-100,-50,110,55);glow.addColorStop(0,'#b5e2f7');glow.addColorStop(.45,'#709cc5');glow.addColorStop(1,'#394f87');
 p.fillStyle=glow;p.strokeStyle='#d1e9ff';p.lineWidth=1;p.shadowColor='#809ed1';p.shadowBlur=10;
 const d=kind==='whale'?'M-116-8C-79-46 28-42 75-19Q107-9 109 5Q96 29 52 27C18 30-6 25-32 20Q-29 48-54 55L-47 17Q-80 11-116-8L-139-29Q-140-7-126-1Q-145 5-144 21L-116-8Z':kind==='ray'?'M0-33C-21-31-45-11-114 2Q-70 0-33 29Q-13 33 0 14Q9 33 28 28Q69 0 113 2C47-10 21-31 0-33ZM0 12Q13 51-4 74Q6 43 0 12Z':'M0-33Q-13-28-7-16Q-44-56-80-38Q-51-5-13 0Q-47-6-62 18Q-30 28-8 8L-14 42L0 30L14 42L8 8Q30 28 62 18Q47-6 13 0Q51-5 80-38Q44-56 7-16Q13-28 0-33Z';
 p.fill(new Path2D(d));p.shadowBlur=0;p.globalAlpha=.5;p.stroke(new Path2D(d));
 p.strokeStyle='#dcf6ff';p.lineWidth=.7;p.beginPath();p.moveTo(-67,-13);p.bezierCurveTo(-33,-30,20,-19,58,-5);p.stroke();
 p.fillStyle='#f6ecc7';for(let i=0;i<9;i++){const x=-60+i*13,y=Math.sin(i*1.8)*9-7;p.beginPath();p.arc(x,y,i%3===0?1.3:.6,0,TAU);p.fill();}
 return c;
}

export class VoyageSky {
 constructor(canvas,{reducedMotion=false}={}){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.reduced=reducedMotion;
  this.art=new Image();this.art.src='/art/opening/dreaming-sea.webp';this.ready=this.art.decode?.().catch(()=>{})||Promise.resolve();
  this.creatures=['whale','ray','seraph'].map(silhouette);this.resize();
 }
 resize(){
  const box=this.canvas.getBoundingClientRect();this.w=Math.max(1,box.width);this.h=Math.max(1,box.height);
  this.ratio=Math.min(devicePixelRatio||1,this.w<600?1.5:2);this.canvas.width=Math.ceil(this.w*this.ratio);this.canvas.height=Math.ceil(this.h*this.ratio);
  const artScale=Math.max(this.w/1672,this.h/941);
  this.horizon=(this.h-941*artScale)/2+941*artScale*.71;
  const rand=random(1173);this.layers=[];this.twinkles=[];
  this.haze=surface(Math.ceil(this.w),Math.ceil(this.horizon));const haze=this.haze.getContext('2d');
  for(const [x,y,r,color]of[[.06,.18,.62,'#8d71c31c'],[.94,.36,.5,'#6998d526'],[.72,.05,.4,'#a77eac16']]){
   const cloud=haze.createRadialGradient(this.w*x,this.horizon*y,0,this.w*x,this.horizon*y,this.w*r);cloud.addColorStop(0,color);cloud.addColorStop(1,'#00000000');haze.fillStyle=cloud;haze.fillRect(0,0,this.haze.width,this.haze.height);
  }
  const constellation=[[.17,.16],[.25,.12],[.33,.17],[.4,.13],[.45,.2]];haze.strokeStyle='#a7c3df30';haze.lineWidth=.7;haze.beginPath();constellation.forEach(([x,y],i)=>haze[i?'lineTo':'moveTo'](x*this.w,y*this.horizon));haze.stroke();
  haze.fillStyle='#d8c99c99';for(const[x,y]of constellation){haze.beginPath();haze.arc(x*this.w,y*this.horizon,1,0,TAU);haze.fill();}
  const stars=this.w<600?2100:3600;
  for(let layer=0;layer<3;layer++){
   const field=surface(Math.ceil(this.w+24),Math.ceil(this.horizon+20)),p=field.getContext('2d');
   for(let i=0;i<stars/3;i++){
    const x=rand()*field.width,y=rand()*field.height,r=.2+rand()*(layer===2?.8:.45),shade=rand();
    p.globalAlpha=(.15+rand()*.6)*(1-y/field.height*.75);p.fillStyle=shade<.12?'#f2d3a3':shade<.4?'#a1b8eb':'#d0dfe9';p.beginPath();p.arc(x,y,r,0,TAU);p.fill();
    if(i%15===0)this.twinkles.push({x:x/field.width,y:y/field.height,phase:rand()*TAU,speed:.22+rand()*.45,r:.6+rand()*.8});
   }
   this.layers.push(field);
  }
  this.water=this.ctx.createLinearGradient(0,this.horizon,0,this.h);this.water.addColorStop(0,'#1d315614');this.water.addColorStop(.4,'#03121c66');this.water.addColorStop(1,'#020a14a0');
  this.vignette=this.ctx.createRadialGradient(this.w*.5,this.h*.42,this.w*.07,this.w*.5,this.h*.43,Math.max(this.w,this.h)*.75);this.vignette.addColorStop(0,'#02051400');this.vignette.addColorStop(.65,'#00030a11');this.vignette.addColorStop(1,'#000005bc');
 }
 render(seconds=0){
  const p=this.ctx,w=this.w,h=this.h,t=this.reduced?0:seconds;this.lastTime=seconds;
  p.setTransform(this.ratio,0,0,this.ratio,0,0);p.globalAlpha=1;p.fillStyle='#000';p.fillRect(0,0,w,h);
  const emerge=smooth((seconds-.35)/4.3);if(!emerge)return;
  p.save();p.globalAlpha=emerge;p.fillStyle='#030b19';p.fillRect(0,0,w,h);
  if(this.art.complete&&this.art.naturalWidth){const scale=Math.max(w/this.art.width,h/this.art.height);p.globalAlpha=emerge*.83;p.drawImage(this.art,(w-this.art.width*scale)/2,(h-this.art.height*scale)/2,this.art.width*scale,this.art.height*scale);}
  p.globalAlpha=emerge;
  p.drawImage(this.haze,Math.sin(t*.025)*2,0);
  for(let i=0;i<3;i++){p.globalAlpha=emerge*(.37+i*.13);p.drawImage(this.layers[i],-12+Math.sin(t*.025+i)*3*(i+1),-8+Math.cos(t*.018+i)*2);}
  p.save();p.globalCompositeOperation='screen';
  // Very faint auroral silk stays along the sky's edges, away from the words.
  for(let i=0;i<3;i++){
   p.globalAlpha=emerge*(.022+i*.004);p.strokeStyle=['#88b4ff','#aa8de1','#c1dfec'][i];p.lineWidth=14+i*12;
   p.beginPath();p.moveTo(-w*.15,h*(.12+i*.03));p.bezierCurveTo(w*.22,h*(.01+Math.sin(t*.07+i)*.03),w*.65,h*.31,w*1.1,h*(.04+i*.05));p.stroke();
  }
  for(const star of this.twinkles){const pulse=this.reduced?.55:Math.pow(.5+.5*Math.sin(t*star.speed+star.phase),5);p.globalAlpha=emerge*(.08+pulse*.5);p.fillStyle='#dfecff';p.beginPath();p.arc(star.x*w,star.y*this.horizon,star.r,0,TAU);p.fill();}
  if(!this.reduced)for(let i=0;i<2;i++){
   const age=(t+i*4.6)%10,life=1.6;if(age>life||t<2.8)continue;
   const x=w*(.24+i*.5)+age*w*.16,y=h*(.06+i*.1)+age*h*.085;
   const trail=p.createLinearGradient(x-92,y-32,x,y);trail.addColorStop(0,'#a9c3ff00');trail.addColorStop(1,'#dceaff');
   p.globalAlpha=emerge*Math.sin(age/life*Math.PI)*.6;p.strokeStyle=trail;p.lineWidth=1.1;p.beginPath();p.moveTo(x-92,y-32);p.lineTo(x,y);p.stroke();p.fillStyle='#eff8ff';p.beginPath();p.arc(x,y,1.35,0,TAU);p.fill();
  }
  // One unhurried gold comet; its tail is part of the distant sky.
  p.globalAlpha=emerge*.34;const cometX=w*(.78-t*.003),cometY=h*(.09+t*.0012);
  const tail=p.createLinearGradient(cometX+70,cometY-16,cometX,cometY);tail.addColorStop(0,'#e5c58e00');tail.addColorStop(1,'#e5cfab');p.strokeStyle=tail;p.lineWidth=1.5;p.beginPath();p.moveTo(cometX+70,cometY-16);p.quadraticCurveTo(cometX+33,cometY-9,cometX,cometY);p.stroke();
  p.fillStyle='#f6dfb9';p.beginPath();p.arc(cometX,cometY,1.5,0,TAU);p.fill();
  // Silhouettes drift only a few pixels over the whole narration.
  const placements=w<600?[[.14,.12,.14],[.86,.17,.11],[.78,.075,.08]]:[[.13,.22,.16],[.87,.32,.12],[.79,.12,.09]];
  for(let i=0;i<3;i++){const [x,y,size]=placements[i],cw=Math.min(w,h*1.6)*size+32;p.globalAlpha=emerge*(i===2?.15:.19);p.drawImage(this.creatures[i],x*w-cw/2+Math.sin(t*.09+i)*cw*.09,y*h-cw*.23+Math.sin(t*.13+i)*4,cw,cw*.5);}
  p.restore();
  p.globalAlpha=emerge;p.fillStyle=this.water;p.fillRect(0,this.horizon,w,h-this.horizon);
  // Narrow reflected bands spread toward the viewer, with no texture reallocation.
  for(let i=0;i<48;i++){
   const depth=i/48,y=this.horizon+Math.pow(depth,1.8)*(h-this.horizon),span=3+depth*depth*w*.19,x=w*.5+Math.sin(i*2.1+t*.5)*depth*14;
   p.globalAlpha=emerge*(.045+Math.sin(i*1.7+t*.6)*.022)*(1-depth*.6);p.strokeStyle=i%4===0?'#d6bb8b':'#80b2ce';p.lineWidth=.6+depth*1.2;
   p.beginPath();p.moveTo(x-span,y);p.quadraticCurveTo(x,y+Math.sin(t*.5+i)*2,x+span,y);p.stroke();
  }
  for(let i=0;i<20;i++){const x=((i*.618)%1)*w,y=h*(.75+(i%7)*.035);p.globalAlpha=emerge*(.05+(.5+.5*Math.sin(t*.4+i))*.1);p.fillStyle=i%4?'#8ebbd5':'#e3c28b';p.beginPath();p.arc(x+Math.sin(t*.13+i)*3,y+Math.cos(t*.15+i)*2,i%4?.65:1.1,0,TAU);p.fill();}
  p.globalAlpha=emerge;p.fillStyle=this.vignette;p.fillRect(0,0,w,h);p.restore();
 }
 destroy(){this.layers=[];this.twinkles=[];this.creatures=[];this.canvas.width=this.canvas.height=1;}
}
