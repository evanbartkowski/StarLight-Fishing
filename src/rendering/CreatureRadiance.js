import {waterLight} from './WaterLight.js';
const TAU=Math.PI*2,types=new WeakMap(),SHADOW_RARITIES=new Set(['legendary','mythic','ancient','god']);
const mutationName=fish=>String(fish.mutation?.id||fish.mutation?.label||fish.mutation||'').toLowerCase();
export const isAlbinoCreature=fish=>fish.geneticMutation==='albino'||fish.rareTrait==='albino_pearl'||mutationName(fish)==='albino';
export function hasDistinctiveFishShadow(fish){
 if(!fish||isAlbinoCreature(fish))return false;
 const sp=fish.species||{};
 const rarity=String(fish.rarity||sp.rarity||'').toLowerCase();
 if(SHADOW_RARITIES.has(rarity))return true;
 return !!(
  fish.isLegendary||fish.isMythic||fish.isGodTier||fish.isLeviathan||
  fish.isSpecialDeep||fish.isCelestial||fish.isCloudkissed||fish.isAberration||
  sp.isLegendary||sp.isMythic||sp.isGodTier||sp.isLeviathan||
  sp.isSpecialDeep||sp.isRareEncounter||sp.isSecret
 );
}
function speciesLook(species){
 if(!species||typeof species!=='object')return{angler:false,eel:false,emission:null};if(types.has(species))return types.get(species);
 const text=`${species.id||''} ${species.name||''} ${species.shape||''}`,angler=/angler|lanternfish/i.test(text),eel=/eel|moray|oarfish|ribbonfish/i.test(text);
 const result={angler,eel,emission:species.glowColor||(angler?'#a9eee2':/biolum|luminous|neon|lantern|glow/i.test(text)?'#87dfdc':null)};types.set(species,result);return result;
}
export function creatureAppearance(fish){
 const base=speciesLook(fish.species),albino=isAlbinoCreature(fish);
 return{...base,albino,shadow:hasDistinctiveFishShadow(fish),eye:albino?'#e64965':null,emission:albino?null:fish.geneticMutation==='bioluminescent'||['glow','bioluminescent'].includes(mutationName(fish))?'#91eee1':base.emission};
}
export function lureIntensity(time=0,phase=0,reduced=false){
 if(reduced)return .58;const p=((time+phase)%7.8+7.8)%7.8;
 return .16+.84*Math.exp(-Math.pow((p-3.8)/.62,2));
}
export class EelRibbon{
 constructor(){this.points=[];this.clock=0;}
 update(dt,x,y,active=true){
  const step=Math.max(0,Number.isFinite(dt)?dt:0);this.clock+=step;
  for(let i=this.points.length-1;i>=0;i--){this.points[i].life-=step;if(this.points[i].life<=0)this.points.splice(i,1);}
  if(!active||!Number.isFinite(x+y))return;
  const last=this.points[this.points.length-1];if(last&&Math.hypot(x-last.x,y-last.y)>220)this.points.length=0;
  if(this.clock<.09&&this.points.length)return;this.clock=0;
  if(this.points.length>=12)this.points.shift();this.points.push({x,y,life:1.15});
 }
}
export function updateCreatureRadiance(fish,dt){
 if(!speciesLook(fish.species).eel)return;
 fish._waterRibbon ||= new EelRibbon();fish._waterRibbon.update(dt/1000,fish.x,fish.y,fish.state==='SWIMMING'&&!fish._inTank&&!globalThis.__starlightSettings?.reducedMotion);
}
export function drawCreatureWake(c,fish,cameraY){
 if(fish._inTank||fish.isAquarium||fish.state==='HOOKED')return;
 const p=creatureAppearance(fish),scale=Math.max(.4,Math.min(3,fish.scale||1)),y=fish.y-cameraY;
 c.save();
 if(p.shadow){
  const rx=24*scale,ry=4.6*scale,sy=y+13*scale,ang=fish.swimAngle||0;
  c.fillStyle='#03111f';
  c.globalAlpha=.055;c.beginPath();c.ellipse(fish.x-4,sy,rx*1.28,ry*1.38,ang,0,TAU);c.fill();
  c.globalAlpha=.095;c.beginPath();c.ellipse(fish.x-4,sy,rx*.9,ry*.9,ang,0,TAU);c.fill();
 }
 const points=fish._waterRibbon?.points;if(p.eel&&points?.length>1){c.lineCap='round';for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];c.globalAlpha=b.life/1.15*.23;c.strokeStyle=p.emission||fish.finColor||fish.species.finColor||'#a5c9de';c.lineWidth=(1+i/points.length)*scale;c.beginPath();c.moveTo(a.x,a.y-cameraY);c.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-cameraY+Math.sin(i+(fish.auraTime||0))*.8,b.x,b.y-cameraY);c.stroke();}}
 c.restore();
}
export function drawCreatureAccent(c,fish,cameraY){
 const look=creatureAppearance(fish);if(!look.angler&&!look.albino)return;
 if(look.albino&&fish.rareTrait==='albino_pearl'&&!fish._radianceEyes?.length)return; // Other bespoke art owns its trait eye.
 if(look.angler&&!look.albino&&fish.species?.shape!=='gargantuan_angler')return;
 const hooked=fish.state==='HOOKED',scale=hooked?Math.min(1.35,(fish.scale||1)*(fish.isLeviathan||fish.scale>2.2?.36:.72)):(fish.scale||1),dir=Number.isFinite(fish.facingScale)?fish.facingScale:fish.direction||1;
 c.save();c.translate(fish.x,fish.y-cameraY);
 if(hooked){c.rotate(-Math.PI/2+(fish.hookIndex%2===0?1:-1)*.22+Math.sin((fish.wiggleTimer||0)*2.5)*.12);c.translate(-16,0);}
 else{c.scale(Math.abs(dir)<.28?Math.sign(dir||fish.direction||1)*.28:dir,1);c.rotate((fish.swimAngle||0)+(fish.turnTilt||0));}c.scale(scale,scale);
 if(look.albino){c.shadowColor='transparent';c.shadowBlur=0;for(const eye of fish._radianceEyes?.length?fish._radianceEyes:[{x:11.5,y:-3,r:2.6}]){c.fillStyle=look.eye;c.beginPath();c.arc(eye.x,eye.y,eye.r+.15,0,TAU);c.fill();c.fillStyle='#fff4ef';c.beginPath();c.arc(eye.x+.6,eye.y-.8,.75,0,TAU);c.fill();}}
 else if(look.angler){const t=fish.auraTime||0,p=lureIntensity(t,fish._radiancePhase||0,!!globalThis.__starlightSettings?.reducedMotion),x=36,y=-30+Math.sin((fish.wiggleTimer||0)*2)*5;waterLight(c,x,y,17,look.emission,p*.46);}
 c.restore();
}
