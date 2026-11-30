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
export class FishNameplate{
 constructor(canvas,{container=document.body,id='fish-nameplate'}={}){this.canvas=canvas;this.container=container;this.root=document.createElement('div');this.root.id=id;this.root.className='fish-nameplate';this.root.setAttribute('role','tooltip');this.root.hidden=true;this.root.innerHTML='<span class="fish-nameplate-mark" aria-hidden="true"></span><span><strong></strong><small></small></span>';container.appendChild(this.root);this.root.style.position=container===document.body?'fixed':'absolute';}
 show(fish,{cameraY=0,width,height,name}={}){
  if(!fish){this.hide();return;}
  const box=this.canvas.getBoundingClientRect(),parent=this.container===document.body?{left:0,top:0}:this.container.getBoundingClientRect(),sx=box.width/(width||box.width),sy=box.height/(height||box.height);
  const top=Math.min(...fishHitProfile(fish.species).parts.map(([ax,ay,bx,by,r])=>Math.min(ay,by)-r));
  const label=name||fish.name||fish.species.name,rank=fish.isGodTier?'God-tier':fish.isMythic?'Mythic':RARITY_CONFIG[fish.rarity]?.name||'Common';
  const key=label+'|'+rank;if(this.key!==key){this.key=key;this.root.querySelector('strong').textContent=label;this.root.querySelector('small').textContent=rank+(name&&name!==fish.name?' · '+fish.name:'');this.root.style.setProperty('--fish-rarity',fishRarityColor(fish));}
  this.root.hidden=false;const half=Math.min((this.root.offsetWidth||210)/2+8,box.width/2);this.root.style.left=Math.max(half,Math.min(box.width-half,fish.x*sx))+box.left-parent.left+'px';this.root.style.top=Math.max(box.top-parent.top+55,(fish.y-cameraY+top*(fish.scale||1))*sy+box.top-parent.top-9)+'px';
  this.canvas.setAttribute('aria-describedby',this.root.id);
 }
 hide(){this.root.hidden=true;if(this.canvas.getAttribute('aria-describedby')===this.root.id)this.canvas.removeAttribute('aria-describedby');}
 destroy(){this.hide();this.root.remove();}
}
