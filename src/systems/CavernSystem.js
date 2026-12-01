import {CAVERN_FISH,CAVERN_FLORA} from '../../functions/shared/CavernCatalog.js';
import {generateCavern,cavernBounds,constrainCavernHook,cavernRandom,normalizeCavernState} from '../../functions/shared/CavernModel.js';
import {Fish} from '../entities/Fish.js';
import {Treasure} from '../entities/Treasure.js';
import {CavernFlora} from '../entities/CavernFlora.js';
import {CavernArtwork} from '../rendering/CavernArtwork.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export class CavernSystem{
  constructor(world){this.world=world;this.region=null;this.art=null;this.timer=0;}
  prepare(save,lineDepth){
    this.save=save;this.lineDepth=lineDepth;this.region=null;this.art=null;this.timer=0;this.entered=false;
    // Retired expedition positions never reopen the old scene; owned catches stay in inventory.
    if(save.data.hollow?.expedition)save.data.hollow.expedition=null;
    const state=save.data.caverns=normalizeCavernState(save.data.caverns,save.data.hollow?.seed);
    this.seed=(state.seed+Math.imul(++state.serial,0x9e3779b1))>>>0;
    if(this.world.currentSeaId===1&&(save.data.stats?.totalCasts||0)>=3&&cavernRandom(this.seed^0x83157)()<.18)this.install();
  }
  forceSpawn(){
    if(this.world.currentSeaId!==1||!this.save)return false;
    if(!this.region)this.install();
    this.save?.save?.();return true;
  }
  install(){
    const w=this.world;
    this.region=generateCavern(this.seed,{width:w.worldWidth,surfaceY:w.surfaceY,lineDepth:this.lineDepth});
    this.art=new CavernArtwork(this.region);this.entered=false;
    // The cavern has its own sparse community instead of adding it over an ocean crowd.
    for(const key of ['fish','hazards','flora','treasures','relics','powerups'])
      w.entities[key]=(w.entities[key]||[]).filter(e=>e.y<this.region.topY-60||e.y>this.region.bottomY+60);
    for(const point of this.region.fish){
      const species=CAVERN_FISH.find(s=>s.id===point.speciesId);
      const fish=new Fish(species,point.x,point.y,{surfaceY:w.surfaceY,disableSpecialRolls:true,shinyChance:.004});
      fish.cavernResident=true;fish.cavernHomeY=point.y;
      fish.minY=Math.max(this.region.topY+35,point.y-70);fish.maxY=Math.min(this.region.bottomY-35,point.y+70);
      fish.y=clamp(point.y,fish.minY,fish.maxY);w.entities.fish.push(fish);
    }
    for(const point of this.region.flora)w.entities.flora.push(new CavernFlora(CAVERN_FLORA.find(f=>f.id===point.floraId),point));
    for(const point of this.region.treasures){
      const item=new Treasure({...point,isTreasure:true,category:'treasure',color:this.region.style.light,glow:this.region.style.light},point.x,point.y);
      item.cavernResident=true;w.entities.treasures.push(item);
    }
  }
  update(dt,hook){
    this.timer+=dt/1000;if(!this.region)return;
    const region=this.region;
    const flowers=this.world.entities.flora.filter(f=>f.isCavern&&f.spores>0);
    for(const fish of this.world.entities.fish){
      if(!fish.cavernResident||fish.state!=='SWIMMING')continue;
      const flower=flowers.find(p=>Math.hypot(p.x-fish.x,p.y-fish.y)<150);
      if(flower){const step=Math.min(1,dt/1000*.2);fish.x+=(flower.x-fish.x)*step;fish.y+=(flower.y-fish.y)*step;}
      fish.y=clamp(fish.y,fish.minY,fish.maxY);
      const {left,right}=cavernBounds(region,fish.y),padding=Math.min(45,fish.radius+8);
      const x=clamp(fish.x,left+padding,right-padding);
      if(x!==fish.x)fish.direction=x>fish.x?1:-1;
      fish.x=x;
    }
  }
  constrainHook(hook,particles){
    if(!this.region)return;
    constrainCavernHook(this.region,hook);
    if(!this.entered&&['DESCENDING','REELING'].includes(hook.state)&&hook.y>this.region.topY&&hook.y<this.region.bottomY){
      this.entered=true;this.save.data.caverns.visits++;
      particles?.addFloatingText?.(this.region.style.name,hook.x,hook.y-45,this.region.style.light,15);
    }
  }
  render(c,cameraY,height){this.art?.render(c,cameraY,height,this.timer);}
  resize(width){
    if(!this.region||!Number.isFinite(width)||width<=200)return;const ratio=width/this.region.width;this.region.width=width;
    for(const key of ['fish','flora','treasures','features'])for(const p of this.region[key])p.x*=ratio;
    for(const list of Object.values(this.world.entities))if(Array.isArray(list))for(const e of list)if(e.cavernResident||e.isCavern)e.x*=ratio;
  }
}
