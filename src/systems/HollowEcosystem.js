import { hollowRandom, hollowSeed, isHollowWater } from '../../functions/shared/HollowModel.js';

const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const clamp = n => Math.max(0,Math.min(1,n));
export const HOLLOW_LIFE_NAMES = {
  plant:'Shy ribbon fern', anemone:'Velvet snare anemone', flower:'Starlily spore flower',
  bubbleVent:'Rising bubble vent', clam:'Giant moon clam', jellyfish:'Anchored veil jellyfish',
  crab:'Nestkeeper crab', carnivore:'Snapjaw pitcher', wallDen:'A watchful wall den',
  crevice:'A glimmer inside the wall', sandfall:'Falling silver sand', guardian:'Ancient Hollow guardian',
};
export const HOLLOW_ECOLOGY_ROLES = {
  pebble_minnow:'cowardly', blind_cavefish:'camouflaged', mossback_loach:'burrowing',
  hollow_guppy:'curious', lantern_shrimp:'parasitic', crystalfin:'curious', echo_eel:'predator',
  moonstone_koi:'hoarding', ghostscale_perch:'camouflaged', silverveil_salamander:'territorial',
  amethyst_angler:'predator', phantom_axolotl:'curious', runeclaw_crab:'territorial',
  obsidian_serpent:'predator', luminous_cave_ray:'gliding', celestial_nautilus:'hoarding',
  sapphire_leviathan:'predator', forgotten_wispfish:'trickster', hollowstar_dragonfish:'guardian',
  crystal_crown_guardian:'guardian', first_fallen_star:'curious',
};

// Keep habitats on the water side of the wall, including irregular seeded pillars.
function habitatPoint(cave,room,angle,radius) {
  for (let r=radius;r>=0;r-=.06) {
    const p={x:room.x+Math.cos(angle)*room.rx*r,y:room.y+Math.sin(angle)*room.ry*r};
    if (isHollowWater(cave,p.x,p.y,12)) return p;
  }
  return {x:room.x,y:room.y};
}
export function createHollowLife(cave) {
  const rng=hollowRandom(hollowSeed(cave.seed,'living-habitats-v1')),life=[];
  const kinds=['plant','anemone','flower','bubbleVent','clam','jellyfish','crab','carnivore','wallDen','crevice','sandfall'];
  for (const room of cave.rooms.filter(r=>!r.optional)) {
    kinds.forEach((kind,i)=>{
      const angle=[-2.6,2.4,-1.9,1.4,.65,-.55,2.9,1.95,-.95,3.6,-1.2][i];
      let p=habitatPoint(cave,room,angle+(rng()-.5)*.16,kind==='jellyfish'?.46:.79);
      if(kind==='bubbleVent') {
        // A seeded pillar must not sit inside the rising stream.
        const offsets=[0,.12,-.12,.24,-.24,.36,-.36,.48,-.48,.6,-.6];
        const clear=offsets.map(x=>({x:room.x+x*room.rx,y:room.y+room.ry*.58}))
          .find(p=>Array.from({length:14},(_,i)=>i*12).every(rise=>isHollowWater(cave,p.x,p.y-rise,10)));
        if(clear) p=clear;
      }
      const n={...p,id:`life:${room.id}:${kind}`,kind,room:room.id,seed:hollowSeed(cave.seed,`${room.id}:${kind}`),
        phase:rng(),home:{...p},retraction:0,sporesUntil:0,trapUntil:0,cooldownUntil:0};
      if (kind==='crab') {
        const guarded=cave.nodes.find(n=>n.room===room.id&&n.kind==='egg')||cave.nodes.find(n=>n.room===room.id&&n.kind==='treasure');
        if (guarded) Object.assign(n,{x:guarded.x-30,y:guarded.y+18,home:{x:guarded.x,y:guarded.y}});
        if(!isHollowWater(cave,n.x,n.y,5)) Object.assign(n,p,{home:{...p}});
      }
      life.push(n);
    });
    for (let i=0;i<3;i++) life.push({...habitatPoint(cave,room,i*2.1,.43),
      id:`life:${room.id}:shine:${i}`,kind:'shiny',room:room.id,phase:rng(),seed:hollowSeed(cave.seed,room.id+i)});
  }
  if(rng()<.018) {
    const room=cave.rooms.find(r=>r.id==='abyss');
    life.push({x:room.x,y:room.y-60,home:{x:room.x,y:room.y-60},kind:'guardian',
      id:'life:ancient-guardian',room:room.id,phase:rng(),seed:cave.seed,awareness:0});
  }
  return life;
}

export function clamOpenness(clam,time) {
  const phase=(time/12+clam.phase)%1;
  return Math.min(clamp((phase-.22)/.1),clamp((.72-phase)/.12));
}
export function hollowLifeReward(n) {
  const rng=hollowRandom(n.seed),roll=rng();
  const hollowReward=roll<.6?'pearl':roll<.91?'gemstone':'treasure';
  const rewards={pearl:['hollow_moon_pearl','Moonlit cave pearl','uncommon',32],
    gemstone:['hollow_clam_amethyst','Tide-polished amethyst','rare',68],
    treasure:['hollow_clam_crown','Crown of the lost tide','epic',180]};
  const [id,name,rarity,value]=rewards[hollowReward];
  return {id,name,rarity,value:value+Math.floor(rng()*18),hollowReward,isTreasure:true,category:'treasure',
    lore:n.kind==='clam'?'Recovered between the opening valves of a giant moon clam.':'Recovered from a narrow crack in the Hollow wall.'};
}

export function updateHollowLife(life,{player,time,dt,recalling=false,water=()=>true}) {
  const effect={vx:0,vy:0,snag:0,held:false,message:''};
  for(const n of life) {
    const near=distance(n,player);
    if(n.kind==='clam') n.openness=clamOpenness(n,time);
    if(n.kind==='plant') n.retraction=clamp(n.retraction+(near<36?dt*12:-dt*.8));
    if(n.kind==='guardian') {
      n.awareness=clamp((n.awareness||0)+(near<230?dt*.45:-dt*.16));
      n.facing=player.x<n.x?-1:1;
    }
    if(recalling) { n.trapUntil=0; continue; }
    if(n.kind==='flower'&&near<40&&time>=n.cooldownUntil) {
      n.sporesUntil=time+7;n.cooldownUntil=time+11;
      effect.message='The starlily releases luminous spores. Small fish gather in the glow.';
    }
    if(n.kind==='bubbleVent') {
      n.burst=(time/9+n.phase)%1;
      if(n.burst>.76&&Math.abs(player.x-n.x)<35&&player.y<n.y+15&&player.y>n.y-190) {
        effect.vy-=235;
      }
    }
    if(n.kind==='anemone') {
      if(near<24&&time>=n.cooldownUntil) {
        n.trapUntil=time+1.6;n.cooldownUntil=time+9;
        effect.message='The anemone holds the hook briefly. It will let go, or press R to recall.';
      }
      if(time<n.trapUntil) effect.held=true;
    }
    if(n.kind==='sandfall'&&Math.abs(player.x-n.x)<24&&player.y>=n.y&&player.y<n.y+155) effect.vy+=48;
    if(n.kind==='crab') {
      const intruding=distance(player,n.home)<85;
      n.guarding=intruding;
      const to=intruding?player:{x:n.home.x+Math.sin(time*.3+n.phase)*24,y:n.home.y+14};
      const d=distance(n,to),step=Math.min(d,dt*42);
      const next={x:n.x+(to.x-n.x)/(d||1)*step,y:n.y+(to.y-n.y)/(d||1)*step};
      if(distance(next,n.home)<90&&water(next)) Object.assign(n,next);
    }
    const danger=['jellyfish','crab','carnivore','wallDen'].includes(n.kind);
    const range=n.kind==='wallDen'?55:n.kind==='carnivore'?42:30;
    if(danger&&near<range&&time>=n.cooldownUntil) {
      n.warningAt??=time;
      const delay=n.kind==='jellyfish'?.55:.85;
      n.warning=clamp((time-n.warningAt)/delay);
      if(n.warning>=1) {
        effect.snag=Math.max(effect.snag,1.4);
        effect.message=n.kind==='wallDen'?'A cave dweller darts out of the crack. Ease away from its den.':
          n.kind==='crab'?'The crab snaps at the line beside its guarded nest.':
          n.kind==='jellyfish'?'The anchored jelly brushes the line. Steer around its tentacles.':'The pitcher closes around the line. Its jaws will relax.';
        n.cooldownUntil=time+7;n.warningAt=null;n.warning=0;n.snapUntil=time+.6;
      }
    } else {n.warningAt=null;n.warning=0;}
  }
  return effect;
}

export function prepareHollowFish(f,cave,life) {
  const key=f.species.id.replace('hollow_','');
  f.ecologyRole=HOLLOW_ECOLOGY_ROLES[key]||'gliding';
  const rng=hollowRandom(hollowSeed(cave.seed,f.slot));
  const room=cave.rooms.find(r=>r.id===f.room);
  f.den=habitatPoint(cave,room,Math.PI*(.8+rng()*.6),.86);
  f.nest={...f.home};
  if(['territorial','hoarding'].includes(f.ecologyRole)) {
    const guarded=cave.nodes.find(n=>n.room===f.room&&n.kind==='egg')||cave.nodes.find(n=>n.room===f.room&&['treasure','relic'].includes(n.kind));
    if(guarded) f.nest={x:guarded.x,y:guarded.y};
  }
  if(f.ecologyRole==='camouflaged') Object.assign(f,f.den,{home:{...f.den}});
  if(key==='amethyst_angler'&&rng()<.22) {f.ecologyRole='mimic';f.disguised=true;}
  f.opacity=1;f.catchable=true;
}

// Decisions produce a target; the controller owns collision and path following.
export function hollowFishIntent(f,{fish,life,player,hookSpeed=0,time,dt=.016,visible=()=>true}) {
  const role=f.ecologyRole,near=distance(f,player),home=f.home;
  let target={x:home.x+Math.sin(time*.25+f.phase)*55,y:home.y+Math.cos(time*.18+f.phase)*30};
  let state='wandering',speed=25,opacity=1,catchable=true,teleport=null;
  const canSense=near<260&&visible(f,player);
  if(role==='predator'||(role==='mimic'&&!f.disguised)) {
    const prey=fish.filter(p=>p!==f&&p.catchable!==false&&!p.disguised&&p.room===f.room&&
      (p.item.size||0)<(f.item.size||0)*.65&&distance(p,f)<220&&visible(f,p))
      .sort((a,b)=>distance(a,f)-distance(b,f))[0];
    if(prey) {target=prey;state='hunting';speed=73;prey.scaredUntil=time+1.1;prey.scaredOf={x:f.x,y:f.y};}
  }
  if(role==='territorial') {
    target={x:f.nest.x+Math.sin(time*.6+f.phase)*38,y:f.nest.y+Math.cos(time*.6+f.phase)*23};
    state='patrolling';
    if(canSense&&distance(player,f.nest)<105) {target=player;state='guarding';speed=67;}
  }
  if(role==='camouflaged') {
    if(canSense&&near<82) f.revealUntil=time+4;
    const revealed=time<(f.revealUntil||0);
    opacity=revealed?1:.13;catchable=revealed;state=revealed?'revealed':'camouflaged';
    target=revealed?{x:home.x+Math.sin(time)*25,y:home.y-18}:f.den;
  }
  if(role==='burrowing') {
    const hidden=(time+f.phase*2)%16>8&&(time+f.phase*2)%16<13;
    state=hidden?'buried':'emerging';opacity=hidden?0:1;catchable=!hidden;
    if(f.wasBuried&&!hidden) {
      const den=life.find(n=>n.kind==='crevice'&&n.room===f.room);
      teleport=f.burrowSide?f.home:(den?{x:den.x+14,y:den.y-12}:f.den);
      f.burrowSide=!f.burrowSide;
    }
    f.wasBuried=hidden;
    target={x:home.x+Math.sin(time*.4)*70,y:home.y+18};speed=32;
  }
  if(role==='curious'&&canSense&&near<200) {
    target={x:player.x+Math.cos(time+f.phase)*30,y:player.y+Math.sin(time+f.phase)*22};
    state='following';speed=39;
  }
  if(role==='cowardly') {
    if(canSense&&near<145&&hookSpeed>85) f.fleeUntil=time+2.7;
    if(time<(f.fleeUntil||0)) {target=f.den;state='fleeing';speed=105;
      if(distance(f,f.den)<18) {opacity=.12;catchable=false;}}
  }
  if(role==='parasitic') {
    const host=fish.filter(p=>p!==f&&p.catchable!==false&&p.room===f.room&&(p.item.size||0)>(f.item.size||0)*1.8)
      .sort((a,b)=>distance(a,f)-distance(b,f))[0];
    if(host) {target={x:host.x-(host.vx<0?-1:1)*12,y:host.y-7};state=distance(f,host)<24?'attached':'seeking host';speed=80;f.hostSlot=host.slot;}
    else {f.hostSlot=null;state='seeking host';}
  }
  if(role==='trickster') {
    state='misleading';speed=48;f.illusionStrength=canSense?clamp((210-near)/150):.1;
    if(canSense&&near<120) target={x:home.x+Math.cos(time*.8)*90,y:home.y+Math.sin(time*.8)*55};
  }
  if(role==='hoarding') {
    state='gathering';speed=37;
    if(f.carryingShiny) {
      const token=life.find(n=>n.id===f.carryingShiny);
      target=f.nest;
      if(token) Object.assign(token,{x:f.x,y:f.y+7});
      if(distance(f,f.nest)<18) {
        if(token) Object.assign(token,{stashed:true,x:f.nest.x+(f.shinyCount||0)*5,y:f.nest.y+14});
        f.carryingShiny=null;f.shinyCount=(f.shinyCount||0)+1;
      }
    } else {
      const token=life.filter(n=>n.kind==='shiny'&&n.room===f.room&&!n.carriedBy&&!n.stashed)
        .sort((a,b)=>distance(a,f)-distance(b,f))[0];
      if(token) {target=token;if(distance(f,token)<16) {f.carryingShiny=token.id;token.carriedBy=f.slot;}}
      else {target=f.nest;state='guarding hoard';}
    }
  }
  if(role==='guardian') {
    state=canSense?'watching':'resting';speed=canSense?14:8;
    target={x:home.x+(canSense?Math.sign(player.x-home.x)*60:0),y:home.y+Math.sin(time*.15)*20};
    f.awareness=clamp((f.awareness||0)+(canSense?dt*.4:-dt*.2));
  }
  if(role==='mimic'&&f.disguised) {
    state='disguised';target=home;catchable=false;
    if(canSense&&near<70) {f.disguised=false;f.revealUntil=time+1;state='revealing';}
  }
  const flower=life.find(n=>n.kind==='flower'&&n.sporesUntil>time&&distance(n,f)<230&&visible(f,n));
  if(flower&&!['predator','mimic','guardian','territorial'].includes(role)&&state!=='fleeing'&&state!=='buried') {
    target={x:flower.x+Math.sin(f.phase)*18,y:flower.y-25};state='foraging';speed=42;
  }
  if(time<(f.scaredUntil||0)&&f.scaredOf&&role!=='guardian') {
    const d=distance(f,f.scaredOf)||1;
    target={x:f.x+(f.x-f.scaredOf.x)/d*65,y:f.y+(f.y-f.scaredOf.y)/d*65};
    state='fleeing predator';speed=86;
  }
  return {target,state,speed,opacity,catchable,teleport};
}
