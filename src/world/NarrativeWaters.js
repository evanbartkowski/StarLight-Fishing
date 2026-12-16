import { SUNKEN_PAGE_BY_ID, availableSunkenPages } from '../data/SunkenPages.js';
import { SunkenPage } from '../entities/SunkenPage.js';
import { Fish } from '../entities/Fish.js';
import { FISH_SPECIES } from '../data/FishData.js';
import { npcMemory, isQuietTide, activeAldenMark } from '../systems/NPCMemory.js';

export function applyNarrativeWaters(world,save,maxDepth=60){
  const memory=npcMemory(save),sea=world.currentSeaId;
  const tip=memory.nell.tip;
  if(tip&&!tip.visited&&tip.realmId===sea){
    if(tip.wrong){
      // One unreliable sounding, not a globally empty ocean. Check throughout
      // the dive too: free-swimming schools must not refill the false lead.
      world.entities.fish=world.entities.fish.filter(f=>Math.abs((f.y-world.surfaceY)/world.pixelsPerMeter-tip.depth)>9);
    }else{
      const species=FISH_SPECIES.find(f=>f.id===tip.speciesId);
      if(species&&!world.entities.fish.some(f=>f._nellTip)){
        for(let i=0;i<3;i++){
          const fish=new Fish(species,world.boat.x+(i-1)*32,world.surfaceY+(tip.depth+(i-1)*2)*world.pixelsPerMeter,{surfaceY:world.surfaceY,disableSpecialRolls:true});
          fish._nellTip=true;world.entities.fish.push(fish);
        }
      }
    }
  }
  const cast=save.data.stats?.totalCasts||0;
  if(world.entities.treasures.some(t=>t.isSunkenPage))return;
  const pool=availableSunkenPages(save.data,sea,maxDepth);
  if(!pool.length)return;
  const letter=pool.find(page=>page.id==='issara_unwritten_song');
  const force=!!letter&&isQuietTide(save)&&memory.issara.letterPending;
  // Keep one result per realm and completed voyage, including failed searches.
  // Reopening a menu, changing equipment or reloading cannot roll another chance.
  const rolls=save.data.sunkenPageRolls||={};
  let selected=rolls[sea]?.cast===cast?rolls[sea]:null;
  if(!selected||(force&&!selected.pageId)){
    const since=cast-(save.data.lastSunkenPageCast||0);
    const find=force||(cast>=6&&since>=6&&Math.random()<.03);
    const page=force?letter:find?pool[Math.floor(Math.random()*pool.length)]:null;
    const depth=page?page.minDepth+Math.random()*Math.max(0,Math.min(maxDepth-8,page.minDepth+90+sea*12)-page.minDepth):0;
    selected={cast,pageId:page?.id||null,depth};rolls[sea]=selected;save.save?.();
  }
  const page=SUNKEN_PAGE_BY_ID.get(selected.pageId);
  if(page&&page.realmId===sea&&selected.depth>=page.minDepth&&selected.depth<=maxDepth-8&&!save.data.sunkenPages?.[page.id]){
    const x=world.boat.x+(Math.random()-.5)*Math.min(world.worldWidth*.6,320);
    world.entities.treasures.push(new SunkenPage(page,Math.max(32,Math.min(world.worldWidth-32,x)),world.surfaceY+selected.depth*world.pixelsPerMeter,sea,selected.depth));
  }
}

export function keepNellSoundingEmpty(world,save){
  const tip=save.data.npcMemories?.nell?.tip;
  if(!tip||tip.visited||!tip.wrong||tip.realmId!==world.currentSeaId)return;
  // Push intruding fish gently to the nearest edge instead of deleting a hooked catch.
  for(const fish of world.entities.fish){
    if(fish.state==='HOOKED'||fish.isHooked)continue;
    const depth=(fish.y-world.surfaceY)/world.pixelsPerMeter,delta=depth-tip.depth;
    if(Math.abs(delta)<9)fish.y=world.surfaceY+(tip.depth+(delta<0?-9:9))*world.pixelsPerMeter;
  }
}

export function renderNarrativeSoundings(c,world,cameraY,save,storm=false){
  const memory=save?.data?.npcMemories;if(!memory)return;
  const marks=[storm?null:activeAldenMark(save,world.currentSeaId),memory.nell?.tip];
  c.save();
  try{
    marks.forEach((mark,i)=>{
      if(!mark||mark.realmId!==world.currentSeaId||mark.visited)return;
      const y=world.surfaceY+mark.depth*world.pixelsPerMeter-cameraY;
      if(y<Math.max(25,world.surfaceY-cameraY+25)||y>(world.worldHeight||1000)-25)return;
      c.font='11px Georgia';c.fillStyle=i?'#a7d4ce':'#dfcca0';c.globalAlpha=.8;
      c.fillText(`${i?"Nell’s sounding":"Alden’s mark"} · ${mark.depth}m`,28,y-9);
      c.strokeStyle=i?'#8ebdbb80':'#d4b77f70';c.lineWidth=1;c.setLineDash([3,7]);
      c.beginPath();c.moveTo(28,y);c.lineTo(Math.min(world.worldWidth-28,240),y);c.stroke();c.setLineDash([]);
    });
    if(isQuietTide(save)){
      c.globalAlpha=.5;c.strokeStyle='#bbc8df';c.lineWidth=.8;
      for(let i=0;i<3;i++){
        const t=world.waveTimer*.3+i*1.8,y=world.surfaceY-cameraY+8+i*5;
        c.beginPath();c.ellipse(world.boat.x+Math.sin(t)*10,y,28+i*14+Math.sin(t)*3,2.2,0,0,Math.PI*2);c.stroke();
      }
    }
  }finally{c.restore();}
}
