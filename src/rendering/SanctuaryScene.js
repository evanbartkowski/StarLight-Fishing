import {aquariumDaylight,paintAquariumDaylight} from './AquariumDaylight.js';
import {fishBehavior,fishBehaviorProfile} from './SanctuaryFishBehavior.js';
import { premiumLook } from './GemShopArt.js';
import { drawCollectionAquarium } from './CollectionArtwork.js';
import { sanctuaryVistaRevision, drawSanctuaryHabitatMotion } from './SanctuaryVistas.js';
import { drawSanctuaryReward } from './SanctuaryRewardArtwork.js';
import { SanctuaryWater } from './SanctuaryWater.js';
import { drawFoodMorsel } from './SanctuaryFoodArtwork.js';
import { specimen } from '../ui/CatchCard.js';
import { drawRelicArtifact } from './RelicArtwork.js';
import { RELIC_TYPES } from '../data/RelicsData.js';
import { drawTreasureArtwork } from './TreasureArtwork.js';
import { SANCTUARY_DECOR, SANCTUARY_BACKGROUNDS, SANCTUARY_GENES, SANCTUARY_FOODS } from '../../functions/shared/SanctuaryCatalog.js';
import { growthFraction, speciesInfo, isResidentFish } from '../../functions/shared/SanctuaryModel.js';
import { drawSanctuaryDecor, drawSanctuaryBackground } from './SanctuaryArtwork.js';
import { oval, line, TAU } from './CreatureInk.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class SanctuaryScene {
 constructor(canvas,source,callbacks={}){
  this.canvas=canvas;this.c=canvas.getContext('2d');this.source=source;this.callbacks=callbacks;this.actors=new Map();this.food=[];this.flashes=[];this.labels=[];this.awakenings=new Map();this.water=new SanctuaryWater();this.motion=matchMedia('(prefers-reduced-motion: reduce)');this.reduced=this.motion.matches||!!globalThis.__starlightSettings?.reducedMotion;this.last=performance.now();this.frame=0;
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas);this.resize();this.sync();this.draw(performance.now()/1000);this.loop=this.loop.bind(this);this.raf=requestAnimationFrame(this.loop);
 }
 resize(){const box=this.canvas.getBoundingClientRect();this.displayWidth=box.width;this.w=Math.max(640,box.width);this.h=Math.max(260,box.height)*this.w/Math.max(1,box.width);this.dpr=Math.min(2,devicePixelRatio||1);this.canvas.width=Math.round(box.width*this.dpr);this.canvas.height=Math.round(box.height*this.dpr);this.cacheKey=null;}
 setSource(source){const positions=new Map([...this.actors].map(([id,a])=>[id,{x:a.x,y:a.y}]));this.source=source;this.cacheKey=null;this.actors.clear();this.sync();for(const[id,a]of this.actors){const p=positions.get(id);if(p){a.x=p.x;a.y=p.y;}}}
 get state(){return this.source.state;}
 get items(){return this.source.residents||this.source.items||[];}
 now(){return this.source.now?.()||Date.now();}
 point(event){const r=this.canvas.getBoundingClientRect();return{x:(event.clientX-r.left)*this.w/r.width,y:(event.clientY-r.top)*this.h/r.height};}
 nearest(point,count=1){return [...this.actors.values()].filter(a=>a.fish).sort((a,b)=>Math.hypot(a.x-point.x,a.y-point.y)-Math.hypot(b.x-point.x,b.y-point.y)).slice(0,count);}
 rewardAt(point){return(this.state.rewards||[]).find(r=>Math.hypot(r.x*this.w-point.x,r.y*this.h-point.y)<Math.max(27,24*this.w/Math.max(1,this.displayWidth)));}
 residentAt(point){return [...this.actors.values()].sort((a,b)=>Math.hypot(a.x-point.x,a.y-point.y)-Math.hypot(b.x-point.x,b.y-point.y)).find(a=>Math.hypot(a.x-point.x,a.y-point.y)<Math.max(26,a.radius));}
 fishAt(point){return this.nearest(point,1).find(a=>Math.hypot(a.x-point.x,a.y-point.y)<Math.max(25,a.radius));}
 releaseFood(x,y,foodId='basic'){const food=SANCTUARY_FOODS[foodId]||SANCTUARY_FOODS.basic;this.water.splash(x,y,food.color);const batch=Array.from({length:18},(_,i)=>({x:x+Math.cos(i*2.4)*Math.sqrt(i)*2.8,y:y-Math.sin(i*1.7)*8,vx:Math.cos(i*2.4)*18,vy:8+(i%5)*2,angle:i*1.8,life:11,seed:i,kind:food.id,color:food.color}));this.food=[...this.food,...batch].slice(-160);}
 reposition(id,x,y){const a=this.actors.get(String(id));if(!a)return;a.x=x*this.w;a.y=y*this.h;if(a.fish){a.fish.x=a.x;a.fish.y=a.y;}}

 flash(x,y,color='#e6d1a2'){this.flashes.push({x,y,color,life:1});if(this.flashes.length>12)this.flashes.shift();}
 celebrate(x,y,text,color='#f5df9f'){this.flash(x,y,color);this.water.ripple?.(x,y,performance.now()/1000);this.labels.push({x,y,text,color,life:1.5});if(this.labels.length>8)this.labels.shift();}
 interact(point){const hit=[...(this.state.placements||[])].sort((a,b)=>b.layer-a.layer).find(p=>{const item=SANCTUARY_DECOR[p.catalogId],s=p.scale*Math.min(1.4,Math.max(.9,this.w/1000));return Math.abs(point.x-p.x*this.w)<item.width*s*.5&&point.y>p.y*this.h-item.height*s&&point.y<p.y*this.h+8;});if(!hit)return null;this.awakenings.set(hit.id,performance.now()/1000+4);this.flash(point.x,point.y,'#d4e7c8');return SANCTUARY_DECOR[hit.catalogId];}
 sync(){const ids=new Set();this.items.forEach((item,i)=>{const id=String(item.instanceId);ids.add(id);if(!this.actors.has(id)){const fish=isResidentFish(item)?specimen(item,this.w*(.2+(i*.147)% .6),this.h*(.25+(i*.119)% .48)):null;const anchor=this.state.anchors?.[id],x=this.w*(anchor?.x??(fish?(.2+(i*.147)%.6):(.25+(i*.17)%.5))),y=this.h*(anchor?.y??(fish?(.25+(i*.119)%.48):.89));this.actors.set(id,{id,item,fish,x,y,vx:(i%2?1:-1)*(14+(i%5)*3),vy:0,seed:i,baseScale:fish?.scale||1,radius:30});}});for(const id of this.actors.keys())if(!ids.has(id))this.actors.delete(id);}
 update(dt,t){this.reduced=this.motion.matches||!!globalThis.__starlightSettings?.reducedMotion;this.sync();const actors=[...this.actors.values()],night=aquariumDaylight(this.now()).night;
  for(const a of actors){if(!a.fish)continue;const care=this.state.fish?.[a.id],growth=growthFraction(a.item,care,this.now());a.fish.scale=clamp(a.baseScale,.4,1.35*(a.fish.species.shape==='seahorse'&&['common','uncommon'].includes(a.fish.rarity)?.86:1))*growth;const bounds=a.fish.artworkBounds||{width:85,height:60};a.radius=Math.max(15,bounds.width*a.fish.scale*.38);const profile=fishBehaviorProfile(a);const margin=Math.min(this.w*.32,Math.max(38,a.radius+18));let ax=0,ay=Math.sin(t*.5+a.seed)*3;
   for(const b of actors){if(b===a||!b.fish)continue;const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy)||1,space=a.radius+b.radius;if(d<space){ax+=dx/d*(space-d)*.4;ay+=dy/d*(space-d)*.45;}else if(d<210&&speciesInfo(a.item).id===speciesInfo(b.item).id){ax+=(b.vx-a.vx)*.07*profile.school;ay+=(b.y-a.y)*.025*profile.school;}}
   if(this.food.length){const target=this.food.reduce((best,f)=>Math.hypot(f.x-a.x,f.y-a.y)<Math.hypot(best.x-a.x,best.y-a.y)?f:best,this.food[0]);const dx=target.x-a.x,dy=target.y-a.y,d=Math.hypot(dx,dy)||1;ax+=dx/d*35;ay+=dy/d*28;if(d<15){target.life=0;this.flash(target.x,target.y,'#bddeb9');}}
   const behavior=fishBehavior(a,actors,t,this.w,this.h,{reduced:this.reduced,feeding:this.food.length>0,editing:this.editorMode,placements:this.state.placements||[],night});ax+=behavior.ax;ay+=behavior.ay;if(behavior.nearDecor)this.awakenings.set(behavior.decorId,t+1);if(a.behavior&&t-(a.lastWake||0)>.55){a.lastWake=t;this.water.fishWake(a.x,a.y,a.behavior.kind,t);}
   if(a.x<margin)ax+=60;if(a.x>this.w-margin)ax-=60;if(a.y<this.h*.16)ay+=28;if(a.y>this.h*.82)ay-=28;
   if(!this.editorMode&&(!this.reduced||this.food.length)){const targetSpeed=behavior.maxSpeed*behavior.speedScale;a.speedLimit??=profile.speed;a.speedLimit+=(targetSpeed-a.speedLimit)*(1-Math.exp(-dt*2));const speed=a.speedLimit;a.vx=clamp((a.vx+ax*dt)*(behavior.resting?Math.exp(-dt*2.2):1),-speed,speed);a.vy=clamp((a.vy+ay*dt)*Math.exp(-dt*(behavior.resting?2:.32)),-speed*.65,speed*.65);if(Math.abs(a.vx)<6&&!this.food.length&&!behavior.resting)a.vx+=Math.sign(a.vx||1)*dt*3;a.x=clamp(a.x+a.vx*dt,margin*.7,this.w-margin*.7);a.y=clamp(a.y+a.vy*dt,this.h*.14,this.h*.84);}
   a.fish.x=a.x;a.fish.y=a.y;a.fish.direction=a.vx>=0?1:-1;a.fish.facingScale+=(a.fish.direction-a.fish.facingScale)*Math.min(1,dt*4);a.fish.wiggleTimer+=dt*(behavior.resting?.7:2.2+Math.abs(a.vx)*.035);a.fish.auraTime+=dt;a.fish.swimAngle=clamp(a.vy*.004,-.12,.12);
  }
  for(const f of this.food){f.y+=dt*(f.vy||12);f.x+=dt*((f.vx||0)+Math.sin(t*.7+f.seed)*3);f.vx*=Math.max(0,1-dt*1.5);f.angle+=dt*.6;f.life-=dt;}this.food=this.food.filter(f=>f.life>0&&f.y<this.h*.9);
  for(const label of this.labels)label.life-=dt;this.labels=this.labels.filter(label=>label.life>0);
  for(const f of this.flashes)f.life-=dt;this.flashes=this.flashes.filter(f=>f.life>0);
 }
 draw(t){const c=this.c,w=this.w,h=this.h,bg=SANCTUARY_BACKGROUNDS[this.state.backgroundId]||SANCTUARY_BACKGROUNDS.shoals_dawn;const key=`${w}:${h}:${bg.id}:${this.state.tier}:${this.state.comfort?.substrate}:${sanctuaryVistaRevision()}`;
  c.setTransform(this.canvas.width/w,0,0,this.canvas.height/h,0,0);
  if(this.cacheKey!==key){this.background=document.createElement('canvas');this.background.width=Math.ceil(w);this.background.height=Math.ceil(h);drawSanctuaryBackground(this.background.getContext('2d'),bg,w,h,this.state.tier);const bc=this.background.getContext('2d'),floor=this.state.comfort?.substrate;if(floor&&floor!=='sand'){bc.save();bc.fillStyle=({pebbles:'#8c929c',obsidian:'#303b50',pearl:'#d3d4c3'})[floor]||'#a2b3b0';bc.globalAlpha=.7;bc.beginPath();bc.moveTo(0,h);bc.lineTo(0,h*.93);bc.quadraticCurveTo(w*.5,h*.86,w,h*.94);bc.lineTo(w,h);bc.fill();bc.globalAlpha=.8;for(let i=0;i<95;i++)oval(bc,(i*43.73)%w,h*(.94+(i%6)*.008),floor==='pebbles'?3:1.4,floor==='pebbles'?2:1, i%3?'#e0dcc5':'#586d7d');bc.restore();}this.cacheKey=key;}
  c.drawImage(this.background,0,0,w,h);drawCollectionAquarium(c,premiumLook(this.source.save,'aquarium')||this.source.premiumAppearance?.aquarium,w,h,this.reduced?0:t);drawSanctuaryHabitatMotion(c,bg,w,h,t,this.reduced);const cycle=aquariumDaylight(this.now()),night=cycle.night;
  paintAquariumDaylight(c,w,h,t,cycle,{reduced:this.reduced});const light=this.state.comfort?.lighting;if(light&&light!=='daylight'){c.fillStyle=({moonlight:'#849bdc16',sunset:'#e6b77718',rose:'#d7a3c81a'})[light]||'#00000000';c.fillRect(0,0,w,h);}
  this.water.drawCurrent(c,w,h,t,night,this.reduced);this.water.drawLife(c,w,h,t,this.reduced);
  const placements=this.draft||this.state.placements||[];
  const drawLayer=layer=>{for(const p of placements.filter(p=>p.layer===layer)){const item=SANCTUARY_DECOR[p.catalogId];if(!item)continue;c.save();c.translate(p.x*w,p.y*h);const s=p.scale*Math.min(1.4,Math.max(.9,w/1000));c.scale(p.flip?-s:s,s);const awake=(this.awakenings.get(p.id)||0)>t;drawSanctuaryDecor(c,item,this.reduced?0:t*(awake?3:1),awake?1:night);if(p.id===this.selected){c.strokeStyle='#e6d29a';c.lineWidth=1/s;c.setLineDash([4/s,4/s]);c.strokeRect(-item.width*.5,-item.height,item.width,item.height+8);c.setLineDash([]);}c.restore();}};
  drawLayer(0);drawLayer(1);
  const isDarkAq=night>0.12||light==='moonlight'||bg.id==='cavern_star_sanctum'||bg.id==='hollow_grotto'||bg.realm>=5;
  if(isDarkAq){
   c.save();c.globalCompositeOperation='lighter';
   for(const a of this.actors.values()){
    if(!a.fish)continue;
    const sp=a.fish.species||a.species||{};
    const isBio=Boolean(a.fish.isBioluminescent||sp.isBioluminescent||sp.cavernShape||sp.hollowShape||sp.zone===2||a.fish.isMythic||a.fish.isGodTier||a.item?.geneticMutation==='bioluminescent');
    if(!isBio)continue;
    const rad=(46+38*Math.max(0.5,a.fish.scale||1))*(a.fish.isGodTier?1.45:1);
    const glowHex=sp.crystalColor||a.fish.rarityColor||'#38bdf8';
    const gr=c.createRadialGradient(a.x,a.y,3,a.x,a.y,rad);
    gr.addColorStop(0,`${glowHex}66`);gr.addColorStop(.45,`${glowHex}24`);gr.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=gr;c.beginPath();c.arc(a.x,a.y,rad,0,TAU);c.fill();
   }
   c.restore();
  }
  for(const a of this.actors.values()){
   if(a.fish){if(a.fish.isLegendary||a.fish.isMythic){const color=a.fish.isMythic?'#cdb3eb':'#ead6a0';for(let i=0;i<7;i++)oval(c,a.x-a.fish.direction*(18+i*9)*a.fish.scale,a.y+Math.sin(t+i)*5,(7-i)*.45,(7-i)*.45,`${color}${Math.round((7-i)*13).toString(16).padStart(2,'0')}`);oval(c,a.x,a.y,42*a.fish.scale,24*a.fish.scale,null,`${color}22`,1);}a.fish.render(c);}else{c.save();const index=[...this.actors.keys()].indexOf(a.id);c.translate(a.x,a.y);c.scale(.65,.65);if(a.item.isRelic){const relic=a.item.relicType||RELIC_TYPES.find(r=>r.id===a.item.id);if(relic)drawRelicArtifact(c,relic,t,!a.item.restored);}else drawTreasureArtwork(c,a.item,.8);c.restore();}
  }
  drawLayer(2);drawLayer(3);
  if(this.selectedResident){const a=this.actors.get(this.selectedResident);if(a)oval(c,a.x,a.y,Math.max(25,a.radius+8),Math.max(18,a.radius*.6),null,'#dfdfbca0',1);}
  if(this.placementPreview){const p=this.placementPreview,x=p.x*w,y=p.y*h;c.save();c.globalAlpha=.65;if(p.kind==='decor'&&SANCTUARY_DECOR[p.id]){c.translate(x,y);c.scale(Math.min(1.4,Math.max(.9,w/1000)),Math.min(1.4,Math.max(.9,w/1000)));drawSanctuaryDecor(c,SANCTUARY_DECOR[p.id],t,night);}else{oval(c,x,y,30,18,'#b7dfcd20','#c8e5c9',1);}c.restore();}

  for(const [i,nest]of(this.state.nests||[]).entries()){
   const x=w*(.28+i*.09),y=h*.91;
   const shell=nest.tier==='godTier'?'#1e1b4b':nest.tier==='legendary'?'#fef08a':nest.caveEgg?'#0f766e':'#ebe3bf';
   const rim=nest.tier==='godTier'?'#e879f9':nest.tier==='legendary'?'#f59e0b':nest.caveEgg?'#5eead4':'#c2c69d';
   if(nest.tier==='godTier'||nest.tier==='legendary'||nest.caveEgg)oval(c,x,y-8,15,16,nest.tier==='godTier'?'rgba(232,121,249,0.22)':nest.tier==='legendary'?'rgba(250,204,21,0.2)':'rgba(94,234,212,0.18)');
   oval(c,x,y,18,6,'#9cb5a4');oval(c,x,y-8,8,11,shell,rim);oval(c,x-2,y-11,2.5,3.5,nest.tier==='godTier'?'#f5d0fe':'#fff8e8');
  }
  for(const reward of this.state.rewards||[]){const x=reward.x*w,y=reward.y*h+(this.reduced?0:Math.sin(t*1.5+reward.x)*3);c.save();c.translate(x,y);const size=Math.max(1,Math.min(1.45,w/Math.max(1,this.displayWidth)));c.scale(size,size);drawSanctuaryReward(c,reward,this.reduced?0:t);c.restore();}
  for(const f of this.food)drawFoodMorsel(c,f.kind,f.x,f.y,1.2,f.angle);
  this.water.drawBubbles(c,w,h,t,this.state.comfort?.bubbles||'normal',this.reduced);
  this.water.drawRipples(c,t);
  for(const f of this.flashes)for(let i=0;i<8;i++){const a=i*TAU/8,d=(1-f.life)*36;oval(c,f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,f.life*2,f.life*2,f.color);}
  for(let i=0;i<12;i++){const x=(i*113.7+t*2)%w,y=h*(.07+(i%4)*.025);line(c,q=>{q.moveTo(x,y);q.quadraticCurveTo(x+18,y+Math.sin(t*.3+i)*4,x+55,y);},'#d9f3e51a',.8);}
  for(const label of this.labels){c.save();c.globalAlpha=Math.min(1,label.life*2);c.textAlign='center';c.font='700 '+Math.max(18,18*w/Math.max(1,this.displayWidth))+'px Outfit, sans-serif';c.strokeStyle='#0a233edd';c.lineWidth=4;const y=label.y-(this.reduced?0:(1.5-label.life)*27);const half=c.measureText(label.text).width/2+10,x=Math.max(half,Math.min(w-half,label.x));c.strokeText(label.text,x,y);c.fillStyle=label.color;c.fillText(label.text,x,y);c.restore();}
  this.onHoverFrame?.();this.water.drawSurface(c,w,h,t,night,this.reduced);paintAquariumDaylight(c,w,h,t,cycle,{foreground:true,reduced:this.reduced});
  const surface=c.createLinearGradient(0,0,0,h*.15);surface.addColorStop(0,'#d5f4f025');surface.addColorStop(1,'#d5f4f000');c.fillStyle=surface;c.fillRect(0,0,w,h*.15);
 }
 loop(stamp){if(!document.hidden&&stamp-this.frame>32){const dt=Math.min(.05,(stamp-this.last)/1000);this.last=stamp;this.frame=stamp;this.update(dt,stamp/1000);this.draw(stamp/1000);}else if(document.hidden)this.last=stamp;this.raf=requestAnimationFrame(this.loop);}
 destroy(){cancelAnimationFrame(this.raf);this.observer.disconnect();this.actors.clear();this.food=[];}
}
