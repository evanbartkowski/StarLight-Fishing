import {fishHitProfile} from '../entities/FishHitGeometry.js';
import {RARITY_CONFIG} from '../data/FishData.js';
export function fishRarityColor(fish){return fish.isGodTier?'#f0abfc':fish.isMythic?'#c4b5fd':(RARITY_CONFIG[fish.rarity]?.color||RARITY_CONFIG.common.color);}
export function fishContainsPoint(fish,x,y){
 if(!fish?.species||fish.isCamouflaged||![fish.x,fish.y,x,y].every(Number.isFinite))return false;
 const profile=fishHitProfile(fish.species),s=Math.max(.1,fish.scale||1);
 if(Math.hypot(x-fish.x,y-fish.y)>profile.extent*s+4)return false;
 const a=(fish.swimAngle||0)+(fish.turnTilt||0),cos=Math.cos(a),sin=Math.sin(a),facing=fish.facingScale??fish.direction??1;
 const dx=(x-fish.x)/(s*(Math.abs(facing)<.28?Math.sign(facing||1)*.28:facing)),dy=(y-fish.y)/s;
 const px=dx*cos+dy*sin,py=-dx*sin+dy*cos;
 return profile.parts.some(([ax,ay,bx,by,r])=>{const vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy,t=l?Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/l)):0;return Math.hypot(px-ax-t*vx,py-ay-t*vy)<=r+2;});
}
export const hoveredFish=(fish,x,y)=>[...fish].reverse().find(f=>fishContainsPoint(f,x,y));
// Lists follow drawing order so overlapping names belong to the frontmost entity.
export function hoveredEntity(entities, x, y) {
 for (let i = entities.length - 1; i >= 0; i--) {
  const entity = entities[i];
  if (!entity || entity.active === false || entity.isCamouflaged || ['COLLECTED', 'DESTROYED', 'ABDUCTED'].includes(entity.state)) continue;
  if (entity.species) {
   if (fishContainsPoint(entity, x, y)) return entity;
  } else if (entity.name && [entity.x, entity.y, x, y].every(Number.isFinite)) {
   const radius = Math.max(8, entity.radius || 18);
   if (entity.config?.effect) {
    if (((x - entity.x) / radius) ** 2 + ((y - entity.y + radius * .25) / (radius * 1.6)) ** 2 <= 1) return entity;
   } else if (Math.hypot(x - entity.x, y - entity.y) <= radius + 4) return entity;
  }
 }
}
export class FishNameplate{
 constructor(canvas,{container=document.body,id='fish-nameplate'}={}){this.canvas=canvas;this.container=container;this.root=document.createElement('div');this.root.id=id;this.root.className='fish-nameplate';this.root.setAttribute('role','tooltip');this.root.hidden=true;this.root.innerHTML='<span class="fish-nameplate-mark" aria-hidden="true"></span><span><strong></strong><small></small></span>';container.appendChild(this.root);this.root.style.position=container===document.body?'fixed':'absolute';}
 show(entity, { cameraY = 0, width, height, name } = {}) {
  if (!entity || globalThis.__starlightSettings?.showHoverNames === false) {
   this.hide();
   return;
  }
  const box = this.canvas.getBoundingClientRect();
  const parent = this.container === document.body ? { left: 0, top: 0 } : this.container.getBoundingClientRect();
  const sx = box.width / (width || box.width), sy = box.height / (height || box.height);
  const isPlant = Boolean(entity.config?.effect);
  const top = entity.species
   ? Math.min(...fishHitProfile(entity.species).parts.map(([ax, ay, bx, by, r]) => Math.min(ay, by) - r)) * (entity.scale || 1)
   : -(entity.radius || 18) * (isPlant ? 1.85 : 1.2);
  const label = name || entity.name || entity.species?.name;
  let rank = entity.isGodTier ? 'God-tier' : entity.isMythic ? 'Mythic' : RARITY_CONFIG[entity.rarity]?.name || 'Object';
  let color = fishRarityColor(entity);
  if (entity.behavior) {
   rank = entity.marineKind ? 'Enemy' : 'Hazard';
   color = '#fb7185';
  } else if (isPlant || entity.isPositive) {
   rank = isPlant ? 'Plant' : 'Power-up';
   color = entity.color || '#86efac';
  }
  const subtitle = rank + (name && name !== entity.name ? ' · ' + entity.name : '');
  const key = label + '|' + subtitle + '|' + color;
  if (this.key !== key) {
   this.key = key;
   this.root.querySelector('strong').textContent = label;
   this.root.querySelector('small').textContent = subtitle;
   this.root.style.setProperty('--fish-rarity', color);
  }
  this.root.hidden = false;
  const half = Math.min((this.root.offsetWidth || 210) / 2 + 8, box.width / 2);
  this.root.style.left = Math.max(half, Math.min(box.width - half, entity.x * sx)) + box.left - parent.left + 'px';
  this.root.style.top = Math.max(box.top - parent.top + 55, (entity.y - cameraY + top) * sy + box.top - parent.top - 9) + 'px';
  this.canvas.setAttribute('aria-describedby', this.root.id);
 }
 hide(){this.root.hidden=true;if(this.canvas.getAttribute('aria-describedby')===this.root.id)this.canvas.removeAttribute('aria-describedby');}
 destroy(){this.hide();this.root.remove();}
}
