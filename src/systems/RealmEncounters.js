import { drawRadiationBarrel, drawMagmaGeyser, drawAbductor } from '../rendering/RealmEncounterArtwork.js';

const diving = hook => ['DESCENDING', 'REELING'].includes(hook?.state);
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const smooth = n => { n = clamp(n, 0, 1); return n * n * (3 - 2 * n); };

// Swept point versus a rectangle: fast steering cannot tunnel through a beam.
function crosses(x0, y0, x1, y1, left, top, right, bottom) {
  let near = 0, far = 1;
  for (const [origin, delta, min, max] of [[x0, x1-x0, left, right], [y0, y1-y0, top, bottom]]) {
    if (Math.abs(delta) < .0001) { if (origin < min || origin > max) return false; }
    else { let a=(min-origin)/delta, b=(max-origin)/delta; if(a>b)[a,b]=[b,a]; near=Math.max(near,a); far=Math.min(far,b); if(near>far)return false; }
  }
  return true;
}

/** Bounded realm events, advanced by the game's clock; no independent timers. */
export class RealmEncounters {
  constructor(rng = Math.random) {
    this.rng = rng; this.barrels = []; this.geyser = null; this.abduction = null;
    this.lavaDelay = null; this.ufoDelay = null; this.elapsed = 0; this.step = 0; this.checkedStep = -1;
  }

  reset(world = this.world) {
    const event = this.abduction;
    if (event?.fish.state === 'ABDUCTED' && world?.entities.fish.includes(event.fish)) {
      Object.assign(event.fish, { x: event.originalX, y: event.originalY, scale: event.originalScale, state: 'SWIMMING' });
    }
    this.abduction = null; this.geyser = null; this.barrels = [];
    this.world = world; this.sea = world?.currentSeaId;
  }

  populate(world, maxDepth) {
    this.reset(world);
    // About one dive in nine has a barrel site. Deeper sites occasionally have two.
    if (world.currentSeaId !== 2 || maxDepth < 100 || this.rng() >= .11) return;
    const count = maxDepth >= 400 && this.rng() < .18 ? 2 : 1;
    for (let i=0; i<count; i++) {
      const depth = 85 + this.rng() * Math.max(1, maxDepth - 110);
      this.barrels.push({ x: 100 + this.rng() * Math.max(1, world.worldWidth-200), y: world.surfaceY+depth*15,
        radius: 84, exposure: 0, nextHit: 0, phase: this.rng()*6.28 });
    }
  }

  spawnGeyser(world, hook) {
    if (world.currentSeaId !== 6 || !diving(hook) || hook.y < world.surfaceY+80*15 || this.geyser) return null;
    this.world = world; this.sea = world.currentSeaId;
    this.geyser = { x: clamp(hook.x, 45, world.worldWidth-45), sourceY:this.geyserSource(world,hook),
      topY: world.surfaceY+30, age: 0, phase: 'warning', halfWidth: 34, hit: false,viewportWidth:world.worldWidth };
    return this.geyser;
  }

  geyserSource(world,hook){
    const predictedCamera=hook.y-world.worldHeight*(hook.state==='REELING'?.76:.42);
    return Math.max(this.cameraY??0,predictedCamera)+world.worldHeight+80;
  }

  spawnAbduction(world, hook) {
    if (world.currentSeaId !== 3 || this.abduction || world.skyEncounters?.trader?.active || world.ufoState?.active) return null;
    const centerY = diving(hook) ? hook.y : world.surfaceY+world.worldHeight*.35;
    const candidates = world.entities.fish.filter(f => f.state === 'SWIMMING' && !f.isGodTier && !f.isMythic &&
      !f.isSpecialDeep && !f.species?.isLeviathan && !f.isMisleadingMonster && f.x>45 && f.x<world.worldWidth-45 && Math.abs(f.y-centerY)<world.worldHeight*.42);
    if (!candidates.length) return null;
    const fish = candidates[Math.min(candidates.length-1, Math.floor(this.rng()*candidates.length))];
    this.world = world; this.sea = world.currentSeaId;
    const startX = this.rng()<.5 ? -70 : world.worldWidth+70;
    this.abduction = { fish, age: 0, phase: 'approach', x: startX, y: fish.y-135, startX,
      originalX: fish.x, originalY: fish.y, originalScale: fish.scale, removed: false };
    return this.abduction;
  }

  update(dt, world, hook, active = true, cameraY = null) {
    if (this.sea !== undefined && this.sea !== world.currentSeaId) this.reset(this.world);
    this.world = world; this.sea = world.currentSeaId; this.active = active;
    this.cameraY=Number.isFinite(cameraY)?cameraY:null;
    this.delta = active ? clamp(dt/1000, 0, 1) : 0;
    if (!active) return;
    this.elapsed += this.delta; this.step++;
    if (world.currentSeaId === 6 && diving(hook) && hook.y>world.surfaceY+1200) {
      if (this.lavaDelay === null) this.lavaDelay = 480+this.rng()*480;
      if (!this.geyser && (this.lavaDelay -= this.delta) <= 0) {
        this.spawnGeyser(world, hook); this.lavaDelay = 480+this.rng()*480;
      }
    }
    if (this.geyser) {
      const g = this.geyser;
      if(g.phase==='warning')g.sourceY=this.geyserSource(world,hook);
      g.age += this.delta;
      g.phase = g.age < 2.6 ? 'warning' : g.age < 3.65 ? 'eruption' : 'fade';
      g.frontY = Math.max(g.topY, g.sourceY-Math.max(0, g.age-2.6)*8000);
      if (g.age >= 4.1 || !diving(hook)) this.geyser = null;
    }
    if (world.currentSeaId === 3 && ['SURFACE_IDLE','AIMING','DESCENDING','REELING'].includes(hook?.state)) {
      if (this.ufoDelay === null) this.ufoDelay = 420+this.rng()*480;
      if (!this.abduction && (this.ufoDelay -= this.delta) <= 0) {
        if (this.spawnAbduction(world,hook)) this.ufoDelay = 420+this.rng()*480;
        else this.ufoDelay = 15;
      }
    }
    this.updateAbduction(world);
  }

  updateAbduction(world) {
    const a = this.abduction; if (!a) return;
    const fish = a.fish;
    if (!a.removed && (!world.entities.fish.includes(fish) || !['SWIMMING','ABDUCTED'].includes(fish.state))) { this.abduction=null; return; }
    a.age += this.delta;
    if (a.age < 1.6) {
      a.x = a.startX+(fish.x-a.startX)*smooth(a.age/1.6); a.y = fish.y-135;
    } else if (a.age < 3.3) {
      if (a.phase === 'approach') {
        a.originalX=fish.x; a.originalY=fish.y; a.x=fish.x; a.y=fish.y-135; fish.state='ABDUCTED';
      }
      a.phase='beam'; const lift=smooth((a.age-1.6)/1.7);
      fish.x=a.x; fish.y=a.originalY+(a.y-9-a.originalY)*lift; fish.scale=a.originalScale*(1-lift*.78);
    } else {
      if (!a.removed) { world.entities.fish=world.entities.fish.filter(f=>f!==fish); fish.state='ABDUCTED'; a.removed=true; a.exitStartX=a.x; a.exitStartY=a.y; }
      a.phase='escape'; const exit=smooth((a.age-3.3)/2.2), end=a.startX<0 ? world.worldWidth+100 : -100;
      a.x=a.exitStartX+(end-a.exitStartX)*exit; a.y=a.exitStartY-exit*130;
      if (a.age>=5.5) this.abduction=null;
    }
  }

  checkHook(hook, particles = null) {
    if (!this.active || !diving(hook) || this.checkedStep===this.step) return;
    this.checkedStep=this.step;
    const g=this.geyser;
    if (g?.phase==='eruption' && !g.hit && crosses(hook.prevX??hook.x, hook.prevY??hook.y, hook.x, hook.y,
      g.x-g.halfWidth, g.frontY, g.x+g.halfWidth, g.sourceY)) {
      g.hit=true;
      if (hook.takeHazardHit({ shieldCost:2, knockback:100, skipFishLoss:true, piercesCooldown:true },particles) === false) return;
      const burned = new Set(hook.caughtItems.filter(item=>!item.isTreasure&&!item.isRelic&&!item.isCrate&&!item.isBottle && (item.speciesId||item.species||item.type==='fish')));
      for (const fish of burned) { fish.state='SCORCHED'; fish.hook=null; }
      hook.caughtItems=hook.caughtItems.filter(item=>!burned.has(item));
      hook.caughtItems.forEach((item,i)=>item.hookTo?.(hook,i));
      this.world.entities.fish=this.world.entities.fish.filter(f=>!burned.has(f));
      particles?.addFloatingText('MAGMA SURGE! HAUL SCORCHED',hook.x,hook.y-50,'#ffb08a',18);
    }
    for (const barrel of this.barrels) {
      if (Math.hypot(hook.x-barrel.x,hook.y-barrel.y)>barrel.radius) { barrel.exposure=0; continue; }
      barrel.exposure+=this.delta;
      if (barrel.exposure>=.25 && this.elapsed>=barrel.nextHit && !(hook.hazardCooldown>0)) {
        barrel.nextHit=this.elapsed+1.6;
        hook.takeHazardHit({shieldCost:1,knockback:20,skipFishLoss:true},particles);
        particles?.addFloatingText('RADIATION — MOVE AWAY',hook.x,hook.y-44,'#bef264',16);
      }
    }
  }

  renderUnderwater(ctx, cameraY, height) {
    for (const barrel of this.barrels) if (Math.abs(barrel.y-cameraY-height/2)<height/2+barrel.radius) drawRadiationBarrel(ctx,barrel,cameraY,this.elapsed);
  }
  renderHazardOverlay(ctx,cameraY,height){if(this.geyser)drawMagmaGeyser(ctx,this.geyser,cameraY,height);}
  renderAbduction(ctx,cameraY,height) {
    if(this.abduction && this.abduction.y-cameraY>-180 && this.abduction.y-cameraY<height+180) drawAbductor(ctx,this.abduction,cameraY);
  }
}
