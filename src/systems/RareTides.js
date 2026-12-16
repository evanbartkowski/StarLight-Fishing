import {Fish} from '../entities/Fish.js';
import {Treasure} from '../entities/Treasure.js';
import {Relic} from '../entities/Relic.js';
import {FISH_SPECIES} from '../data/FishData.js';
import {TREASURE_ITEMS} from '../data/TreasureData.js';
import {RELIC_TYPES} from '../data/RelicsData.js';

const machines=FISH_SPECIES.filter(f=>f.zone===4&&!f.caveExclusive&&/automaton|gear|cog|clockwork|clocktower/i.test(f.name)&&!f.id.startsWith('cavern_'));
const cog=TREASURE_ITEMS.find(t=>t.id==='realm_4_treasure_1');
function windClock(world,depth){
 const {entities:e,surfaceY,pixelsPerMeter:ppm,worldWidth:w,saveSystem:save}=world;
 const x=()=>50+Math.random()*(w-100),y=d=>surfaceY+ppm*d;
 const pick=pool=>pool[Math.floor(Math.random()*pool.length)];
 // Clockwork fish rise out of their normal depth bands while the clock runs.
 for(let i=0;i<6;i++){
  const d=(i+.45+Math.random()*.3)*depth/6;
  const pool=machines.filter(f=>f.minDepth<=d&&f.maxDepth>=d);
  e.fish.push(new Fish(pick(pool.length?pool:machines.filter(f=>f.rarity==='uncommon')),x(),y(d),{overrideMinDepth:0}));
 }
 for(let i=0;i<4;i++)e.treasures.push(new Treasure(cog,x(),y(depth*(i+.15+Math.random()*.6)/4)));
 const available=RELIC_TYPES.filter(r=>r.zone===4&&r.minDepth<depth&&!save.data.relics?.[r.id]&&
  !save.data.inventory?.some(v=>v?.id===r.id)&&!e.relics.some(v=>v.id===r.id));
 if(available.length&&Math.random()<.68){
  const brass=available.filter(r=>['astrolabe','ship_chronometer'].includes(r.id));
  const relic=pick(brass.length?brass:available);
  e.relics.push(new Relic(relic,x(),y(relic.minDepth+Math.random()*(Math.min(relic.maxDepth,depth)-relic.minDepth))));
 }
}

// Keep the original entities, so an event ending never rerolls the dive.
// The set also admits late arrivals (summons, reef residents) only once.
export function syncRareTide(world,event){
 const e=world.entities;
 if(event!=='godless_water'&&world.silentShoal){
  e.fish.push(...world.silentShoal.hidden);
  world.silentShoal=null;
 }
 if(event==='godless_water'){
  const {seen,hidden}=world.silentShoal??={seen:new WeakSet(),hidden:[]};
  for(let i=e.fish.length-1;i>=0;i--){
   const f=e.fish[i];
   if(f.state!=='SWIMMING'||seen.has(f))continue;
   seen.add(f);
   if(f.rarity==='common'||f.schoolId||Math.random()>.21){
    hidden.push(f);e.fish.splice(i,1);
   }
  }
 }
 const brass=event==='brass_hour'&&world.currentSeaId===4;
 if(brass&&!world.clockStopped&&world.lineReach)windClock(world,world.lineReach);
 world.clockStopped=brass;
}
