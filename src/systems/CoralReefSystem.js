import {
  CORAL_REEF_CREATURES, BLOOM_TREASURES,
  generateCoralReef,
  coralReefBounds,
  coralReefRandom,
  constrainCoralReefHook,
  normalizeCoralReefState,
} from '../../functions/shared/CoralReefModel.js';
import {reefBloom} from '../rendering/ReefGarden.js';
import { Fish } from '../entities/Fish.js';
import { Treasure } from '../entities/Treasure.js';
import { CoralReefArtwork } from '../rendering/CoralReefArtwork.js';
import { soundManager } from '../audio/SoundManager.js';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export class CoralReefSystem {
  constructor(world) {
    this.world = world;
    this.region = null;
    this.art = null;
    this.timer = 0;
    this.clamHarvested = false;
    this.entered = false;
    this._currentToastCooldown = 0;
    this._reefFish = [];
  }

  prepare(save, lineDepth) {
    this.save = save;
    this.lineDepth = lineDepth;
    this.region = null;
    this.art = null;
    this.timer = 0;
    this.clamHarvested = false;
    this.entered = false;
    this._currentToastCooldown = 0;
    this._reefFish = [];

    if (!save || (this.world.currentSeaId || 1) !== 1) return;

    const state = normalizeCoralReefState(save.data?.coralReefs, save.data?.hollow?.seed || 23);
    this.seed = (state.seed + Math.imul(++state.serial, 0x9e3779b1)) >>> 0;
    save.data.coralReefs = state;

    // 20% spawn chance per Realm 1 fishing run at depths between 1-1,000m (boosted by blessings)
    let h = (this.seed ^ 0x517cc1b7) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
    const roll = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    const reefChance = save.hasActiveBuff?.('chronos_prism') ? 0.90 : save.hasActiveBuff?.('cavern_beacon') ? 0.65 : 0.20;
    if (roll < reefChance) {
      this.install();
    }
  }

  spawnInMap() {
    if (!this.save) return false;
    if ((this.world.currentSeaId || 1) !== 1) return false;
    if (!this.region) this.install();
    this.save.save?.();
    return true;
  }

  install() {
    const w = this.world;
    const caveRegion = w.caverns?.region || null;
    const avoidRange = caveRegion ? { topY: caveRegion.topY, bottomY: caveRegion.bottomY } : null;
    this.region = generateCoralReef(this.seed || 29, {
      width: w.worldWidth,
      surfaceY: w.surfaceY,
      lineDepth: this.lineDepth || 60,
      seaId: 1,
      avoidRange,
    });
    this.art = new CoralReefArtwork(this.region);
    this.clamHarvested = false;
    this.entered = false;

    const rng = coralReefRandom((this.seed || 29) ^ 0x42aa11);

    // Keep open-water hazards clear of the reef center and out of coral reef shelves
    if (Array.isArray(w.entities.hazards)) {
      const centerX = (this.region.width || w.worldWidth) * 0.5;
      for (const haz of w.entities.hazards) {
        if (!haz || haz.behavior?.expedition || haz.y < this.region.topY - 24 || haz.y > this.region.bottomY + 24) continue;
        const { left, right } = coralReefBounds(this.region, clamp(haz.y, this.region.topY, this.region.bottomY));
        const pad = Math.min(44, (haz.radius || 20) + 12);
        haz.x = clamp(haz.x, left + pad, right - pad);
        if (Math.abs(haz.x - centerX) < 58) {
          haz.x = haz.x < centerX ? Math.max(left + pad, centerX - 64) : Math.min(right - pad, centerX + 64);
          if ('homeX' in haz) haz.homeX = haz.x;
        }
      }
    }

    // Populate unique Coral Reef Creatures
    this._reefFish = [];
    for (const spot of this.region.fish || []) {
      const sp = CORAL_REEF_CREATURES.find(s => s.id === spot.speciesId);
      if (!sp) continue;
      const fish = new Fish(sp, spot.x, spot.y, { disableSpecialRolls: true });
      fish.reefResident = true;
      fish.minY = Math.max(w.surfaceY + 12, this.region.topY + 24);
      fish.maxY = Math.min(w.surfaceY + Math.min(1000, this.lineDepth || 60) * (w.pixelsPerMeter || 15), this.region.bottomY - 24);
      fish.phase = spot.phase || 0;
      fish.direction = rng() < 0.5 ? -1 : 1;
      this._reefFish.push(fish);
      w.entities.fish.push(fish);
    }

    // Populate unique Coral Reef Loot items
    for (const spot of this.region.treasures || []) {
      if (!spot.item) continue;
      const t = new Treasure(spot.item, spot.x, spot.y);
      t.isCoralReef = true;
      w.entities.treasures.push(t);
    }
  }

  update(dt, hook, particles) {
    if (!this.region) return;
    const sec = Math.max(0, Math.min(0.05, (dt || 16) / 1000));
    this.timer += sec * (this.world.silentShoal ? .17 : 1);
    this._currentToastCooldown = Math.max(0, this._currentToastCooldown - sec);

    const activeHook = hook && ['DESCENDING', 'REELING'].includes(hook.state);

    // Keep reef residents smoothly inside coral reef lagoon walls
    const reefFish = this._reefFish?.length ? this._reefFish : (this.world.entities.fish || []);
    for (const fish of reefFish) {
      if (!fish || fish.state !== 'SWIMMING' || !fish.reefResident) continue;
      const b = coralReefBounds(this.region, clamp(fish.y, this.region.topY, this.region.bottomY));
      const pad = Math.min(44, (fish.radius || 14) + 12);
      const innerL = b.left + pad;
      const innerR = b.right - pad;
      if (innerR <= innerL) {
        fish.x = (b.left + b.right) * 0.5;
        continue;
      }
      if (fish.x <= innerL + 14 && fish.direction < 0) fish.direction = 1;
      else if (fish.x >= innerR - 14 && fish.direction > 0) fish.direction = -1;
      fish.x = clamp(fish.x, innerL, innerR);
      fish.y = clamp(fish.y, fish.minY, fish.maxY);
    }

    if (!activeHook) return;

    for(const bloom of this.region.blooms){
      if(bloom.spent)continue;
      const bdx=hook.x-bloom.x,bdy=hook.y-bloom.y;
      if(bdx*bdx+bdy*bdy>1024)continue;
      bloom.spent=true;
      particles?.emitSparkles?.(bloom.x,bloom.y,12,'#ffeabb');
      if(this.region.blooms.every(b=>b.spent)){
        const item=BLOOM_TREASURES.find(t=>t.habitat===this.region.style.id);
        const y=clamp(bloom.y+(hook.state==='REELING'?-50:50),this.region.topY+24,this.region.bottomY-24);
        const {left,right}=coralReefBounds(this.region,y);
        const reward=new Treasure(item,clamp(bloom.x,left+25,right-25),y);
        reward.isCoralReef=true;
        this.world.entities.treasures.push(reward);
        particles?.addFloatingText?.(item.name,bloom.x,bloom.y-34,item.color,14,null,'Hook the heirloom!');
      }else particles?.addFloatingText?.('Sun polyp 1 / 2',bloom.x,bloom.y-32,'#fff0bb',14,null,'Brush the other golden flower');
    }

    // 1. Environmental Anemone Updraft Currents (buoys hook cleanly & speeds reeling!)
    for (const cur of this.region.currents || []) {
      if (Math.abs(hook.x - cur.x) <= cur.width * 0.6 && Math.abs(hook.y - cur.y) <= cur.height * 0.52) {
        const strength=Math.sin(Math.PI*clamp(.5+(hook.y-cur.y)/cur.height,0,1))**2;
        if (hook.state === 'REELING') {
          hook.y = Math.max(this.world.surfaceY + 12, hook.y - 54 * sec * strength);
        } else if (hook.state === 'DESCENDING') {
          hook.vy = Math.max(28, (hook.vy || 100) - 95 * sec * strength);
        }
        if (strength>.25&&this._currentToastCooldown <= 0) {
          this._currentToastCooldown = 2.8;
          particles?.emitSparkles?.(hook.x, hook.y, 8, '#5eead4');
          particles?.addFloatingText?.('REEF UPDRAFT!', hook.x, hook.y - 24, '#5eead4', 13);
        }
      }
    }

    // 2. Giant Pearl Clam interactive harvest node
    const clam = this.region.clamSpot;
    if (clam && !this.clamHarvested) {
      const cdx = hook.x - clam.x, cdy = hook.y - clam.y;
      if (cdx * cdx + cdy * cdy >= 1156) { /* outside clam trigger radius */ } else {
      this.clamHarvested = true;
      const gold = clam.gold || 180;
      const xp = 65;
      this.save?.addCoins?.(gold);
      this.save?.addXp?.(xp);
      let gotGem = false;
      if (Math.random() < 0.25 && this.save?.addGems) {
        this.save.addGems(1);
        gotGem = true;
      }
      soundManager.playTreasure?.();
      particles?.emitSparkles?.(clam.x, clam.y, 22, '#fef08a');
      particles?.addFloatingText?.(
        `REEF PEARL CLAM! +$${gold}`,
        clam.x,
        clam.y - 28,
        '#fde047',
        16,
        null,
        `+${xp} XP${gotGem ? ' · +1 Starlight Gem!' : ''}`
      );
      }
    }

    // 3. Spiny Reef Urchins
    if (!(hook.hazardCooldown > 0)) {
      for (const u of this.region.urchins || []) {
        const udx = hook.x - u.x, udy = hook.y - u.y, uLim = (u.radius || 18) + 13;
        if (udx * udx + udy * udy < uLim * uLim) {
          hook.takeHazardHit?.({ name: 'Spiny Reef Urchin', radius: u.radius, isHazard: true, damage: 1 }, particles);
          break;
        }
      }
    }
  }

  constrainHook(hook, particles) {
    if (!this.region) return;
    constrainCoralReefHook(this.region, hook);
    if (!this.entered && ['DESCENDING', 'REELING'].includes(hook.state) && hook.y > this.region.topY && hook.y < this.region.bottomY) {
      this.entered = true;
      if (this.save?.data?.coralReefs) {
        this.save.data.coralReefs.visits = (this.save.data.coralReefs.visits || 0) + 1;
      }
      soundManager.playRareChime?.();
      particles?.addFloatingText?.(
        this.region.style?.name || 'Sunbeam Coral Reef',
        hook.x,
        hook.y - 42,
        this.region.style?.coralA || '#67e8f9',
        16,
        null,
        `Touch both sun polyps · ${Math.round(this.region.topMeters)}m–${Math.round(this.region.bottomMeters)}m`
      );
    }
  }

  render(c, cameraY, height) {
    if (!this.region) return;
    this.art?.render(c, cameraY, height, this.timer, !!this.world.silentShoal);
    const reduced = !!globalThis.__starlightSettings?.reducedMotion;
    const t = reduced ? 0 : this.timer;

    for(const node of this.region.blooms){
      const y=node.y-cameraY;
      if(y>-50&&y<height+50)reefBloom(c,node,y,t);
    }
    // Render Giant Pearl Clam node
    const clam = this.region.clamSpot;
    if (clam) {
      const cy = clam.y - cameraY;
      if (cy > -50 && cy < height + 50) {
        c.save();
        c.translate(clam.x, cy);
        if (clam.side === 'right') c.scale(-1, 1);
        const openGap = this.clamHarvested ? 0.15 : 0.72 + Math.sin(t * 1.8) * 0.08;
        c.fillStyle = '#d97706';
        c.strokeStyle = '#fef3c7';
        c.lineWidth = 1.4;
        // Lower shell
        c.beginPath(); c.ellipse(0, 6, 18, 9, 0.12, 0, Math.PI * 2); c.fill(); c.stroke();
        // Upper fluted lid
        c.save();
        c.translate(-12, 2);
        c.rotate(-openGap);
        c.fillStyle = '#f472b6';
        c.beginPath(); c.ellipse(12, -3, 18, 8.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();
        if (!this.clamHarvested) {
          const glow = c.createRadialGradient(2, 0, 2, 2, 0, 14);
          glow.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
          glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
          c.fillStyle = glow;
          c.beginPath(); c.arc(2, 0, 14, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#fffbeb';
          c.beginPath(); c.arc(2, 0, 5.2, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
    }

    // Render Spiny Reef Sea-Urchins (zero face-eyes; tapered organic spines!)
    for (const u of this.region.urchins || []) {
      const uy = u.y - cameraY;
      if (uy < -45 || uy > height + 45) continue;
      c.save();
      c.translate(u.x, uy);
      const pulse = 1 + Math.sin(t * 2.2 + u.phase) * 0.06;
      c.fillStyle = '#3b0764';
      c.strokeStyle = '#c084fc';
      c.lineWidth = 1.1;
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + (t * 0.15);
        const len = (i % 2 ? 20 : 15) * pulse;
        c.beginPath();
        c.moveTo(Math.cos(ang - 0.12) * 7, Math.sin(ang - 0.12) * 7);
        c.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
        c.lineTo(Math.cos(ang + 0.12) * 7, Math.sin(ang + 0.12) * 7);
        c.closePath();
        c.fill();
        c.stroke();
      }
      c.fillStyle = '#581c87';
      c.beginPath(); c.arc(0, 0, 9.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f472b6';
      c.beginPath(); c.arc(0, 0, 4.2, 0, Math.PI * 2); c.fill();
      c.restore();
    }
  }

  resize(width) {
    if (!this.region || !Number.isFinite(width) || width <= 200) return;
    const ratio = width / this.region.width;
    this.region.width = width;
    for (const key of ['corals', 'currents', 'urchins', 'treasures','blooms']) {
      for (const p of this.region[key] || []) p.x *= ratio;
    }
    if (this.region.clamSpot) this.region.clamSpot.x *= ratio;
    for (const list of Object.values(this.world.entities || {})) {
      if (Array.isArray(list)) for (const e of list) if (e.reefResident || e.isCoralReef) e.x *= ratio;
    }
    this.art = new CoralReefArtwork(this.region);
  }
}
