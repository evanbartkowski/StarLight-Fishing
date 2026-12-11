import {Fish} from '../entities/Fish.js';
import {FISH_SPECIES} from '../data/FishData.js';
import {LEGENDARY_SPECIES} from '../data/legendaries.js';
import {REALM_CINEMATICS} from '../data/RealmCinematics.js';
import {paintRealmHero} from './RealmCeremonyFauna.js';
const TAU=Math.PI*2;
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c;};
function glow(p,x,y,r,color,alpha=1){
 const g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'ae');g.addColorStop(.25,color+'45');g.addColorStop(1,color+'00');
 p.save();p.globalAlpha*=alpha;p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2);p.restore();
}
function line(p,d,color,width=1){p.strokeStyle=color;p.lineWidth=width;p.stroke(new Path2D(d));}
function star(p,x,y,r,color){p.fillStyle=color;p.beginPath();p.moveTo(x,y-r);p.lineTo(x+r*.28,y-r*.28);p.lineTo(x+r,y);p.lineTo(x+r*.28,y+r*.28);p.lineTo(x,y+r);p.lineTo(x-r*.28,y+r*.28);p.lineTo(x-r,y);p.lineTo(x-r*.28,y-r*.28);p.closePath();p.fill();}
function moon(p,x,y,r,color,{dark=false,rings=false}={}){
 glow(p,x,y,r*3.7,color,.65);const g=p.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);g.addColorStop(0,dark?'#162039':color);g.addColorStop(1,dark?'#070b17':'#8d94b34d');p.fillStyle=g;p.beginPath();p.arc(x,y,r,0,TAU);p.fill();
 p.strokeStyle=color+'a0';p.lineWidth=.8;p.beginPath();p.arc(x,y,r,0,TAU);p.stroke();
 if(rings){p.strokeStyle=color+'58';p.lineWidth=1.1;p.beginPath();p.ellipse(x,y,r*1.8,r*.38,-.35,0,TAU);p.stroke();p.beginPath();p.ellipse(x,y,r*1.95,r*.42,-.35,0,TAU);p.stroke();}
}
function island(p,x,y,s,light){
 const g=p.createLinearGradient(0,y,0,y+s*.8);g.addColorStop(0,'#596079');g.addColorStop(.35,'#272d48');g.addColorStop(1,'#171f3c00');p.fillStyle=g;
 p.beginPath();p.moveTo(x-s,y);p.lineTo(x-s*.45,y+s*.22);p.lineTo(x-s*.15,y+s*.75);p.lineTo(x+s*.2,y+s*.48);p.lineTo(x+s*.7,y+s*.12);p.lineTo(x+s,y);p.closePath();p.fill();
 p.fillStyle=light+'42';p.beginPath();p.ellipse(x,y,s,s*.09,0,0,TAU);p.fill();
 p.strokeStyle=light+'38';p.lineWidth=1;for(let i=0;i<5;i++){p.beginPath();p.moveTo(x-s*.7+i*s*.31,y+s*.03);p.lineTo(x-s*.37+i*s*.18,y+s*(.3+ i%2*.2));p.stroke();}
}
function crystal(p,x,y,w,h,color){
 const g=p.createLinearGradient(x-w,y-h,x+w,y);g.addColorStop(0,color+'9c');g.addColorStop(.45,'#29345c');g.addColorStop(.5,color+'a0');g.addColorStop(1,'#263355');p.fillStyle=g;p.strokeStyle=color+'99';p.lineWidth=.8;
 p.beginPath();p.moveTo(x,y-h);p.lineTo(x+w,y-h*.58);p.lineTo(x+w*.67,y);p.lineTo(x-w*.62,y);p.lineTo(x-w,y-h*.61);p.closePath();p.fill();p.stroke();line(p,`M${x} ${y-h}V${y}M${x-w} ${y-h*.61}L${x} ${y-h*.45}L${x+w} ${y-h*.58}`,color+'65',.8);
}
function column(p,x,y,h,w,color,broken=false){
 const g=p.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#102d31');g.addColorStop(.38,color+'60');g.addColorStop(.6,color+'31');g.addColorStop(1,'#123035');p.fillStyle=g;p.fillRect(x-w/2,y-h,w,h);
 p.strokeStyle=color+'45';p.lineWidth=.8;for(let i=1;i<5;i++){const xx=x-w/2+i*w/5;p.beginPath();p.moveTo(xx,y-h+7);p.lineTo(xx,y);p.stroke();}
 p.fillStyle=color+'52';p.fillRect(x-w*.68,y-h,w*1.36,5);p.fillRect(x-w*.62,y-h+7,w*1.24,3);p.fillRect(x-w*.72,y-5,w*1.44,5);
 if(broken)line(p,`M${x-w/2} ${y-h*.71}l${w*.6} 8l${-w*.25} 8l${w*.7} 5`,'#081e29',2);
}
function atmosphere(p,w,h,config){
 const[a,b,gold,light]=config.colors,rand=random(314+config.id*101);
 const bg=p.createLinearGradient(0,0,0,h);bg.addColorStop(0,a);bg.addColorStop(.7,a);bg.addColorStop(1,b);p.fillStyle=bg;p.fillRect(0,0,w,h);
 // Soft, irregular clouds are cached once, then advected as entire layers.
 for(let i=0;i<42;i++){const x=rand()*w,y=rand()*h*.8,r=(.03+rand()*.12)*w;glow(p,x,y,r,i%3?light:b,.015+rand()*.045);}
 p.save();p.globalAlpha=.8;
 if(config.scene==='shoals'){
  moon(p,w*.73,h*.68,h*.12,gold);glow(p,w*.7,h,w*.6,'#d8b183',.3);
  p.fillStyle='#0a293448';p.beginPath();p.moveTo(0,h);p.bezierCurveTo(w*.05,h*.7,w*.18,h*.75,w*.31,h);p.fill();
  p.fillStyle='#123b4144';p.beginPath();p.moveTo(w,h);p.bezierCurveTo(w*.89,h*.74,w*.83,h*.82,w*.74,h);p.fill();
  for(let i=0;i<8;i++){const x=w*(.02+i*.024);line(p,`M${x} ${h}Q${x+10} ${h*.85} ${x-12} ${h*.75+i%3*8}`,light+'25',1.1);}
 }else if(config.scene==='bioluminescence'){
  glow(p,w*.5,h*.87,w*.52,light,.27);
  for(const side of[-1,1]){p.save();p.translate(side<0?0:w,0);p.scale(-side,1);p.fillStyle='#020d16';p.beginPath();p.moveTo(0,0);p.lineTo(w*.21,0);p.bezierCurveTo(w*.35,h*.12,w*.07,h*.28,w*.16,h*.49);p.bezierCurveTo(w*.02,h*.53,w*.09,h*.78,w*.12,h);p.lineTo(0,h);p.closePath();p.fill();
   for(let i=0;i<16;i++){const y=h*(.17+i*.048),x=w*(.07+Math.sin(i*.7)*.035);glow(p,x,y,w*.015,i%2?light:'#a77dee',.32);p.fillStyle=light+'55';p.beginPath();p.ellipse(x,y,3+i%3,1.7,0,0,TAU);p.fill();}p.restore();}
  for(let i=0;i<7;i++){const x=w*(.1+i*.14);line(p,`M${x} ${h}C${x-26} ${h*.78} ${x+31} ${h*.67} ${x-8} ${h*.5}`,light+'18',2);}
 }else if(config.scene==='shimmerfall'){
  moon(p,w*.76,h*.27,h*.105,gold,{rings:true});
  for(let i=0;i<12;i++){const side=i<6?i:12-i,x=i<6?w*(-.02+side*.045):w*(1.02-side*.045),height=h*(.2+rand()*.45);crystal(p,x,h,w*(.018+rand()*.025),height,i%2?light:'#bca6e5');}
  for(let i=0;i<6;i++){const x=w*(.15+i*.14);glow(p,x,h*.68,w*.045,light,.07);}
 }else if(config.scene==='atlantis'){
  moon(p,w*.73,h*.31,h*.073,gold,{rings:true});
  for(const side of[-1,1]){p.save();p.translate(side<0?0:w,0);p.scale(-side,1);
   for(let i=0;i<4;i++){const x=w*(.025+i*.065),height=h*(.65-i*.11);column(p,x,h,height,w*.025,gold,i===2);}
   p.strokeStyle=gold+'42';p.lineWidth=4;p.beginPath();p.moveTo(w*.023,h*.35);p.quadraticCurveTo(w*.12,h*.06,w*.22,h*.67);p.stroke();
   for(let i=0;i<7;i++)line(p,`M${w*(.01+i*.018)} ${h}q18 -40 2 -70t8 -50`,light+'25',1);p.restore();}
  p.strokeStyle=gold+'26';p.lineWidth=.8;for(let i=0;i<6;i++)p.strokeRect(w*.43+i*3,h*.78+i*2,w*.14-i*6,h*.22);
 }else if(config.scene==='aether'){
  moon(p,w*.72,h*.2,h*.09,gold);glow(p,w*.5,h*.9,w*.7,light,.15);
  island(p,w*.1,h*.48,w*.13,light);island(p,w*.87,h*.34,w*.14,gold);island(p,w*.61,h*.1,w*.06,light);
  for(const[x,y]of[[.08,.49],[.14,.49],[.84,.35],[.89,.35]]){const g=p.createLinearGradient(0,h*y,0,h);g.addColorStop(0,light+'62');g.addColorStop(1,light+'00');p.fillStyle=g;p.fillRect(x*w,y*h,w*.008,h*(1-y));}
 }else if(config.scene==='hellfire'){
  moon(p,w*.72,h*.26,h*.09,gold,{dark:true});glow(p,w*.5,h,w*.58,'#e98d51',.45);
  for(const side of[-1,1]){p.save();p.translate(side<0?0:w,0);p.scale(-side,1);for(let i=0;i<8;i++){const x=w*(-.02+i*.027),height=h*(.2+rand()*.5);p.fillStyle=i%2?'#201722':'#281e2b';p.beginPath();p.moveTo(x,h);p.lineTo(x-w*.015,h-height);p.lineTo(x+w*.008,h-height-12);p.lineTo(x+w*.025,h-height*.75);p.lineTo(x+w*.026,h);p.closePath();p.fill();line(p,`M${x+w*.008} ${h-height+6}L${x+w*.014} ${h-height*.45}l-3 20`,gold+'49',.8);}p.restore();}
 }else{
  moon(p,w*.5,h*.45,h*.18,gold,{dark:true});
  p.save();p.translate(w*.5,h*.45);p.rotate(-.28);p.scale(1,.4);
  for(let i=0;i<4;i++){p.strokeStyle=[light+'70',gold+'55','#af89d353','#d19fbe42'][i];p.lineWidth=i===0?2:1;p.beginPath();p.arc(0,0,h*(.35+i*.017),0,TAU);p.stroke();}p.restore();
  for(let i=0;i<9;i++)glow(p,rand()*w,rand()*h,w*.1,i%2?light:'#9569ae',.04);
 }
 p.restore();
 // Horizon scatter provides a shared physical waterline without flattening palettes.
 const rim=p.createLinearGradient(0,h-25,0,h);rim.addColorStop(0,light+'00');rim.addColorStop(1,light+'29');p.fillStyle=rim;p.fillRect(0,h-25,w,25);
}
async function actorAtlas(species,reduced,heroConfig=null){
 const fish=new Fish(species,256,192,{disableSpecialRolls:true,shinyChance:0});fish.x=256;fish.y=192;fish.scale=2;fish.facingScale=1;fish.direction=1;fish.crown=null;fish.isAquarium=true;fish._inTank=true;
 const frames=[];let left=512,top=384,right=0,bottom=0;
 for(let i=0;i<(reduced?1:8);i++){
  const c=canvas(512,384),p=c.getContext('2d',{willReadFrequently:true});fish.wiggleTimer=i*TAU/8;fish.auraTime=i*.25;
  if(heroConfig)paintRealmHero(p,heroConfig.id,i*TAU/8,heroConfig.colors);else fish.render(p);
  p.save();p.globalCompositeOperation='source-atop';p.globalAlpha=.16;p.fillStyle=heroConfig?.colors?.[3]||'#bddbea';p.fillRect(0,0,512,384);p.restore();
  const pixels=p.getImageData(0,0,512,384).data;
  for(let y=0;y<384;y+=2)for(let x=0;x<512;x+=2)if(pixels[(y*512+x)*4+3]>8){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}
  frames.push(c);
  if(i%2===1)await new Promise(requestAnimationFrame);
 }
 const bounds={x:Math.max(0,left-10),y:Math.max(0,top-10),w:Math.min(512,right-left+22),h:Math.min(384,bottom-top+22)};
 return{frames,bounds};
}
export class RealmCinematicScene{
 constructor(target,{realmId,reducedMotion=false}={}){
  this.canvas=target;this.ctx=target.getContext('2d',{alpha:false});this.config=REALM_CINEMATICS[realmId];this.reduced=reducedMotion;this.actors=[];this.disposed=false;this.resize();
  this.ready=this.prepareActors();
 }
 async prepareActors(){
  const catalog=[...FISH_SPECIES,...LEGENDARY_SPECIES];
  for(const[index,id]of this.config.creatures.entries()){if(this.disposed)return;const species=catalog.find(s=>s.id===id);if(!species)continue;const atlas=await actorAtlas(species,this.reduced,index===0?this.config:null);if(this.disposed){atlas.frames.forEach(c=>c.width=1);return;}this.actors.push(atlas);}
 }
 resize(){
  const r=this.canvas.getBoundingClientRect();this.w=Math.max(1,r.width);this.h=Math.max(1,r.height);this.horizon=this.h*(this.w<600?.71:.68);
  this.ratio=Math.min(devicePixelRatio||1,this.w<600?1.25:1.5);this.canvas.width=Math.ceil(this.w*this.ratio);this.canvas.height=Math.ceil(this.h*this.ratio);
  const scale=Math.min(1,1280/this.w);this.skyLayer=canvas(this.w*scale,this.horizon*scale);this.backdrop=canvas(this.w*scale,this.horizon*scale);this.reflectionLayer=canvas(this.w*scale,this.horizon*scale);
  const p=this.backdrop.getContext('2d');p.scale(scale,scale);atmosphere(p,this.w,this.horizon,this.config);
  const rand=random(916+this.config.id);this.stars=Array.from({length:this.w<600?150:320},()=>({x:rand(),y:rand(),r:.3+rand()*.85,phase:rand()*TAU,speed:.35+rand()*.45}));
  this.glints=Array.from({length:72},(_,i)=>({x:rand(),z:(i+rand())/72,span:.007+rand()*.052,phase:rand()*TAU}));
 }
 sky(time){
  const p=this.skyLayer.getContext('2d'),w=this.w,hh=this.horizon,t=this.reduced?0:time,[,mid,gold,light]=this.config.colors,s=this.skyLayer.width/w;
  p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,this.skyLayer.width,this.skyLayer.height);p.drawImage(this.backdrop,0,0);p.setTransform(s,0,0,s,0,0);
  p.save();p.globalCompositeOperation='screen';
  for(const point of this.stars){const pulse=.5+.5*Math.sin(t*point.speed+point.phase);p.globalAlpha=.1+pulse*pulse*.55;p.fillStyle=point.r>.95?gold:light;p.beginPath();p.arc(point.x*w,point.y*hh,point.r,0,TAU);p.fill();if(point.r>1)star(p,point.x*w,point.y*hh,2.3,light);}
  p.globalAlpha=1;
  if(['shimmerfall','aether','chrono'].includes(this.config.scene)){
   for(let i=0;i<4;i++){const y=hh*(.14+i*.145),phase=t*.17+i*1.4;p.globalAlpha=.045;p.strokeStyle=i%2?gold:light;
    for(let j=0;j<5;j++){p.lineWidth=j===2?.7:2;p.beginPath();p.moveTo(-w*.1,y+Math.sin(phase)*hh*.05+j*2);p.bezierCurveTo(w*.2,y-hh*.15+Math.sin(phase+1)*hh*.03,w*.47,y+hh*.2,w*.63,y+Math.sin(phase+2)*hh*.05);p.bezierCurveTo(w*.81,y-hh*.15,w*.93,y+hh*.13,w*1.1,y+hh*.02);p.stroke();}}
  }
  const falling=this.config.scene==='shimmerfall',embers=this.config.scene==='hellfire';
  for(let i=0;i<(falling?27:12);i++){
   const phase=((t*(falling?.065:.017)+i*.173)%1+1)%1,x=((i*.61803)%1)*w,y=(embers?1-phase:phase)*hh;
   p.globalAlpha=Math.sin(phase*Math.PI)*.4;
   if(falling){p.strokeStyle=light+'5c';p.lineWidth=.6;p.beginPath();p.moveTo(x,y-24);p.lineTo(x-4,y);p.stroke();star(p,x-4,y,1.8,gold);}
   else{glow(p,x+Math.sin(t*.2+i)*20,y,2+i%2,embers?'#f0b371':light,.8);}
  }
  if(this.config.scene==='chrono'){
   p.save();p.translate(w*.5,hh*.45);p.rotate(-.28);p.scale(1,.4);p.rotate(t*.018);
   for(let i=0;i<36;i++){const a=i*TAU/36,r=hh*.39;p.globalAlpha=i%3?.23:.55;p.strokeStyle=i%3?light:gold;p.lineWidth=.8;p.beginPath();p.moveTo(Math.cos(a)*r,Math.sin(a)*r);p.lineTo(Math.cos(a)*(r+ (i%3?5:13)),Math.sin(a)*(r+(i%3?5:13)));p.stroke();}p.restore();
  }

  // Slow celestial pulses and meteors are atmospheric light, never creatures.
  glow(p,w*.48,hh*.55,w*.4,light,.035+.018*Math.sin(t*.65));
  for(let i=0;i<2;i++){const phase=((t-1.7-i*3.9)%8+8)%8;if(phase<1.8){const f=phase/1.8,x=w*(.18+i*.35+f*.25),y=hh*(.12+i*.1+f*.22);p.save();p.globalAlpha=Math.sin(f*Math.PI)*.65;const tail=p.createLinearGradient(x-85,y-33,x,y);tail.addColorStop(0,light+'00');tail.addColorStop(1,gold);p.strokeStyle=tail;p.lineWidth=1.3;p.beginPath();p.moveTo(x-85,y-33);p.lineTo(x,y);p.stroke();star(p,x,y,2,gold);p.restore();}}
  p.restore();
 }
 reflections(time){
  const p=this.reflectionLayer.getContext('2d'),w=this.w,hh=this.horizon,t=this.reduced?0:time,s=this.reflectionLayer.width/w;
  p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,this.reflectionLayer.width,this.reflectionLayer.height);p.drawImage(this.skyLayer,0,0);p.setTransform(s,0,0,s,0,0);
  for(const[ i,actor]of this.actors.entries()){
   const x=w*([.22,.8,.62][i])+Math.sin(t*.073+i*2)*w*.055,y=hh*([.78,.78,.9][i])+Math.sin(t*.22+i)*this.h*.014;
   const dw=Math.min(w*[.38,.13,.09][i],[470,185,130][i]),dh=dw*actor.bounds.h/actor.bounds.w,index=this.reduced?0:(t*.7+i)%actor.frames.length,base=Math.floor(index),blend=index-base;
   p.save();p.translate(x,y);if(i===1)p.scale(-1,1);p.globalAlpha=[.72,.58,.46][i]*(1-blend);const b=actor.bounds;p.drawImage(actor.frames[base],b.x,b.y,b.w,b.h,-dw/2,-dh/2,dw,dh);
   if(blend>0){p.globalAlpha=[.72,.58,.46][i]*blend;p.drawImage(actor.frames[(base+1)%actor.frames.length],b.x,b.y,b.w,b.h,-dw/2,-dh/2,dw,dh);}p.restore();
  }
 }
 render(time=0){
  if(this.disposed)return;const p=this.ctx,w=this.w,h=this.h,hh=this.horizon,water=h-hh,t=this.reduced?0:time,[dark,mid,gold,light]=this.config.colors;
  this.sky(time);this.reflections(time);p.setTransform(this.ratio,0,0,this.ratio,0,0);p.fillStyle=dark;p.fillRect(0,0,w,h);p.drawImage(this.skyLayer,0,0,w,hh);
  const sea=p.createLinearGradient(0,hh,0,h);sea.addColorStop(0,mid);sea.addColorStop(.12,dark);sea.addColorStop(1,'#020711');p.fillStyle=sea;p.fillRect(0,hh,w,water);
  p.save();p.globalCompositeOperation='screen';
  // A genuine mirrored scene, refracted into moving horizontal ribbons.
  const ratio=this.skyLayer.width/w,bands=this.w<600?54:78;
  for(let i=0;i<bands;i++){const z=i/bands,dy=water/bands+.3,sourceY=hh-(z*water+dy)*1.45,sourceH=dy*1.45;if(sourceY<0)continue;
   const drift=Math.sin(t*.65+z*33)*(1.2+z*14)+Math.sin(t*.31+z*12)*z*7;p.globalAlpha=.4*Math.pow(1-z,1.2);p.drawImage(this.reflectionLayer,0,sourceY*ratio,this.reflectionLayer.width,sourceH*ratio,drift,hh+z*water,w,dy);
  }
  const swell=ease((time-6)/1.6)*(1-ease((time-12)/2));glow(p,w*.5,hh+10,w*.26,gold,.08+swell*.13);
  for(const g of this.glints){const z=g.z,x=g.x*w+Math.sin(t*.23+g.phase)*w*.018,y=hh+Math.pow(z,1.55)*water,span=w*g.span*(.15+z*1.7),fold=Math.sin(t*.8+g.phase);
   p.globalAlpha=(.055+.12*(.5+.5*fold))*(1-z*.4);p.strokeStyle=g.z>.7?light:(g.phase>3?gold:light);p.lineWidth=.5+z*.7;p.beginPath();p.moveTo(x-span,y);p.bezierCurveTo(x-span*.2,y+fold*(1+z*2),x+span*.4,y-fold*(1+z),x+span,y);p.stroke();
  }
  p.globalAlpha=.45;p.strokeStyle=light;p.lineWidth=.65;p.beginPath();p.moveTo(0,hh);p.bezierCurveTo(w*.3,hh+Math.sin(t*.45)*1.3,w*.65,hh-1,w,hh);p.stroke();p.restore();

  const impact=Math.max(0,time-this.config.revealAt);if(!this.reduced&&time>=this.config.revealAt&&impact<1.7){p.save();p.globalCompositeOperation='screen';const strength=(1-impact/1.7)**2;glow(p,w*.5,h*.33,Math.min(w,h)*(.2+impact*.5),gold,strength*.19);p.strokeStyle=light+'55';p.globalAlpha=strength*.6;p.lineWidth=1.4;p.beginPath();p.ellipse(w*.5,hh+5,w*(.06+impact*.45),8+impact*25,0,0,TAU);p.stroke();for(let i=0;i<28;i++){const a=i*TAU/28,r=(15+impact*150)*(1+i%3*.2);star(p,w*.5+Math.cos(a)*r,h*.3+Math.sin(a)*r*.6,1.2+i%2,gold);}p.restore();}
  const shade=p.createRadialGradient(w*.5,h*.41,Math.min(w,h)*.16,w*.5,h*.45,Math.max(w,h)*.74);shade.addColorStop(0,'#00000000');shade.addColorStop(.55,'#00000012');shade.addColorStop(1,'#000000b3');p.fillStyle=shade;p.fillRect(0,0,w,h);
 }
 destroy(){this.disposed=true;for(const a of this.actors)for(const c of a.frames)c.width=1;this.actors=[];this.skyLayer.width=1;this.backdrop.width=1;this.reflectionLayer.width=1;}
}
