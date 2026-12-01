import {
  ALL_CAVERN_CREATURES,
  CAVERN_FLORA,
  CAVE_JOURNAL_PAGES,
  CAVE_MASTERY_REWARDS,
  CAVERN_MYTHICAL_FISH,
} from '../../functions/shared/CavernCatalog.js';
import {
  generateCavern,
  cavernBounds,
  constrainCavernHook,
  inCavernWater,
  normalizeCavernState,
} from '../../functions/shared/CavernModel.js';
import { Fish } from '../entities/Fish.js';
import { Treasure } from '../entities/Treasure.js';
import { CavernFlora } from '../entities/CavernFlora.js';
import { CavernLivingObstacle, CavernDiscoveryNode } from '../entities/CavernObstacles.js';
import { CavernArtwork } from '../rendering/CavernArtwork.js';
import { soundManager } from '../audio/SoundManager.js';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const RARE_CAVE_DECOR_IDS = ['cave_pearl_altar', 'cave_crimson_carnivore', 'cave_prism_geode', 'cave_crown_clam'];

export class CavernSystem {
  constructor(world) {
    this.world = world;
    this.region = null;
    this.art = null;
    this.timer = 0;
    this.flora = [];
    this.obstacles = [];
    this.nodes = [];
    this.entered = false;
  }

  prepare(save, lineDepth) {
    this.save = save;
    this.lineDepth = lineDepth;
    this.region = null;
    this.art = null;
    this.timer = 0;
    this.flora = [];
    this.obstacles = [];
    this.nodes = [];
    this.entered = false;

    if (save.data.hollow?.expedition) save.data.hollow.expedition = null;
    const prev = save.data.caverns || {};
    const state = normalizeCavernState(
      { ...prev, masteredRealms: prev.masteredRealms || [], journalPages: prev.journalPages || [], completed: !!prev.completed, eggs: prev.eggs || [] },
      save.data.hollow?.seed
    );
    save.data.caverns = state;
    this.seed = (state.seed + Math.imul(++state.serial, 0x9e3779b1)) >>> 0;

    // 100% cave spawn chance across all 7 realms!
    this.install();
  }

  spawnInMap() {
    if (this.world.currentSeaId !== 1 || !this.save) return false;
    if (!this.region) this.install();
    this.save.save();
    return true;
  }

  install() {
    const w = this.world;
    const seaId = w.currentSeaId || 1;
    this.region = generateCavern(this.seed, {
      width: w.worldWidth,
      surfaceY: w.surfaceY,
      lineDepth: this.lineDepth,
      seaId,
    });
    this.art = new CavernArtwork(this.region);
    this.flora = [];
    this.flora = [];
    this.obstacles = [];
    this.nodes = [];
    this.entered = false;

    // Nudge open-water entities inside the cavern depth span away from solid walls, and keep hazards off the center descent lane
    const centerX = (this.region.width || w.worldWidth) * 0.5;
    for (const key of ['fish', 'hazards', 'treasures', 'relics']) {
      for (const e of w.entities[key] || []) {
        if (e.y >= this.region.topY - 40 && e.y <= this.region.bottomY + 40) {
          const { left, right } = cavernBounds(this.region, clamp(e.y, this.region.topY, this.region.bottomY));
          const pad = Math.min(48, (e.radius || 18) + 14);
          e.x = clamp(e.x, left + pad, right - pad);
          if (key === 'hazards' && Math.abs(e.x - centerX) < (e.radius || 26) + 52) {
            e.x = e.x < centerX ? clamp(left + 20, 18, centerX - (e.radius || 26) - 54) : clamp(right - 20, centerX + (e.radius || 26) + 54, (this.region.width || w.worldWidth) - 18);
          }
        }
      }
    }

    const surfaceLimitY = w.surfaceY + 50 * (w.pixelsPerMeter || 15);
    const sizeMultiplier = seaId === 5 ? 2.3 : 1;
    let shallowAdded = 0;
    const currentSurfaceCount = () => w.entities.fish.filter(f => f.y < surfaceLimitY).length;
    for (const point of this.region.fish) {
      if (point.y < surfaceLimitY && (currentSurfaceCount() >= 5 || shallowAdded >= 2)) {
        // Keep starter surface waters uncrowded while preserving deep cave residents
        continue;
      }
      const species = ALL_CAVERN_CREATURES.find(s => s.id === point.speciesId) || ALL_CAVERN_CREATURES[0];
      const fish = new Fish(species, point.x, point.y, { surfaceY: w.surfaceY, disableSpecialRolls: true, shinyChance: 0.008, sizeMultiplier });
      fish.cavernResident = true;
      fish.cavernHomeY = point.y;
      fish.minY = Math.max(this.region.topY + 35, point.y - 70);
      fish.maxY = Math.min(this.region.bottomY - 35, point.y + 70);
      fish.y = clamp(point.y, fish.minY, fish.maxY);
      if (fish.y < surfaceLimitY) shallowAdded++;
      w.entities.fish.push(fish);
    }

    // Disguised Treasure Mimic Creatures (appear as glowing treasure until hook draws close!)
    for (const m of this.region.mimics || []) {
      const mimicSp = ALL_CAVERN_CREATURES.find(s => s.id === m.speciesId);
      if (!mimicSp) continue;
      const mimicFish = new Fish(mimicSp, m.x, m.y, { surfaceY: w.surfaceY, disableSpecialRolls: true, disguised: true, sizeMultiplier });
      mimicFish.cavernResident = true;
      mimicFish.cavernHomeY = m.y;
      mimicFish.minY = Math.max(this.region.topY + 35, m.y - 60);
      mimicFish.maxY = Math.min(this.region.bottomY - 35, m.y + 60);
      mimicFish.y = clamp(m.y, mimicFish.minY, mimicFish.maxY);
      w.entities.fish.push(mimicFish);
    }

    const sharedFloraId = w.entities.flora?.[0]?.id;
    for (const point of this.region.flora) {
      const f = new CavernFlora(this.getFloraCfg(point.floraId), point);
      if (sharedFloraId) f.id = sharedFloraId;
      this.flora.push(f);
      w.entities.flora.push(f);
    }

    for (const point of this.region.treasures) {
      const item = new Treasure({
        ...point,
        zone: seaId,
        realm: seaId,
        isTreasure: true,
        category: 'treasure',
        color: this.region.style.light,
        glow: this.region.style.crystal || this.region.style.light,
      }, point.x, point.y);
      item.cavernResident = true;
      w.entities.treasures.push(item);
    }

    for (const obs of this.region.obstacles || []) {
      this.obstacles.push(new CavernLivingObstacle(obs));
    }

    if (this.region.journalSpot) {
      this.nodes.push(new CavernDiscoveryNode({ kind: 'journal', ...this.region.journalSpot }));
    }
    if (this.region.eggSpot) {
      this.nodes.push(new CavernDiscoveryNode({ kind: 'egg', ...this.region.eggSpot }));
    }
  }

  getFloraCfg(id) {
    return CAVERN_FLORA.find(f => f.id === id) || CAVERN_FLORA[0];
  }

  isHookInside(hook) {
    return Boolean(this.region && hook && ['DESCENDING', 'REELING'].includes(hook.state) && inCavernWater(this.region, hook.x, hook.y, -12));
  }

  update(dt, hook, particles = null) {
    this.timer += dt / 1000;
    if (!this.region) {
      soundManager.setCaveAmbience?.(false);
      return;
    }
    const region = this.region;
    const insideCave = this.isHookInside(hook);
    soundManager.setCaveAmbience?.(insideCave, region.seaId || 1);

    for (const f of this.flora || []) {
      f.update?.(dt, hook);
    }
    const flowers = (this.flora || []).filter(f => f.isCavern && f.spores > 0);
    for (const fish of this.world.entities.fish || []) {
      if (!fish.cavernResident || fish.state !== 'SWIMMING') continue;
      // Reveal disguised mimic treasure creature when hook draws close!
      if (fish.disguised && hook && ['DESCENDING', 'REELING'].includes(hook.state)) {
        if (Math.hypot(hook.x - fish.x, hook.y - fish.y) < 86) {
          fish.disguised = false;
          soundManager.playRareChime?.();
          soundManager.playCaveEchoDrop?.();
          particles?.emitSparkles?.(fish.x, fish.y, 18, '#fde047');
          particles?.addFloatingText?.('💎 DISGUISED MIMIC!', fish.x, fish.y - 26, '#fb7185', 16);
          if (this.save?.data?.caverns) {
            this.save.data.caverns.mimicsUncovered = (this.save.data.caverns.mimicsUncovered || 0) + 1;
          }
        }
      }
      const flower = flowers.find(p => Math.hypot(p.x - fish.x, p.y - fish.y) < 150);
      if (flower) {
        const step = Math.min(1, (dt / 1000) * 0.2);
        fish.x += (flower.x - fish.x) * step;
        fish.y += (flower.y - fish.y) * step;
      }
      fish.y = clamp(fish.y, fish.minY, fish.maxY);
      const { left, right } = cavernBounds(region, fish.y);
      const padding = Math.min(45, (fish.radius || 14) + 8);
      const x = clamp(fish.x, left + padding, right - padding);
      if (x !== fish.x) fish.direction = x > fish.x ? 1 : -1;
      fish.x = x;
    }

    for (const obs of this.obstacles) {
      obs.update(dt, hook);
      const res = obs.checkHookInteraction(hook, particles, soundManager, this.save, this.save?.data?.caverns);
      if (res?.type === 'clam_reward' && Math.random() < 0.08 && this.save?.unlockRareCaveDecor) {
        const decorId = RARE_CAVE_DECOR_IDS[Math.floor(Math.random() * RARE_CAVE_DECOR_IDS.length)];
        const unlocked = this.save.unlockRareCaveDecor(decorId);
        if (unlocked) {
          particles?.addFloatingText?.('🏺 ULTRA-RARE SANCTUARY DECOR!', hook.x, hook.y - 48, '#f0abfc', 17);
        }
      }
    }

    for (const node of this.nodes) {
      node.update(dt);
      if (!node.collected && hook && ['DESCENDING', 'REELING'].includes(hook.state) && Math.hypot(hook.x - node.x, hook.y - node.y) < 34) {
        node.collected = true;
        if (node.kind === 'journal') {
          const unlocked = this.save?.unlockNextCaveJournalPage?.();
          soundManager.playCrystalChime?.();
          particles?.emitSparkles?.(node.x, node.y, 16, '#fef08a');
          particles?.addFloatingText?.(
            unlocked ? `📜 JOURNAL PAGE ${unlocked.chapter}/${CAVE_JOURNAL_PAGES.length}!` : '📜 EXPLORER MEMORY (+500g)',
            node.x, node.y - 26, '#fef08a', 16
          );
          if (!unlocked && this.save) this.save.addCoins?.(500);
        } else if (node.kind === 'egg') {
          const egg = this.save?.awardCaveEgg?.(region.seaId || 1, node.tier);
          soundManager.playEggDiscover?.();
          particles?.emitSparkles?.(node.x, node.y, 26, node.tier === 'godTier' ? '#f0abfc' : '#67e8f9');
          particles?.addFloatingText?.(
            node.tier === 'godTier' ? '🌟 CELESTIAL GOD-TIER EGG!' : '🥚 MYSTERIOUS CAVE EGG!',
            node.x, node.y - 30, node.tier === 'godTier' ? '#f0abfc' : '#67e8f9', 18
          );
        }
      }
    }

    // Track deep cave exploration for Realm Cave Mastery!
    if (this.entered && hook && ['DESCENDING', 'REELING'].includes(hook.state) && hook.y >= region.topY + (region.bottomY - region.topY) * 0.65) {
      const newlyMastered = this.save?.recordCaveRealmMastery?.(region.seaId || 1);
      if (newlyMastered?.masteryUnlocked) {
        soundManager.playRareChime?.();
        particles?.addFloatingText?.('🏆 CAVE MASTERY COMPLETED!', hook.x, hook.y - 52, '#fde047', 20);
      } else if (newlyMastered?.isNew) {
        soundManager.playCrystalChime?.();
        particles?.addFloatingText?.(`✨ REALM ${region.seaId} CAVE MASTERED!`, hook.x, hook.y - 44, '#6ee7b7', 17);
      }
    }
  }

  constrainHook(hook, particles) {
    if (!this.region) return;
    constrainCavernHook(this.region, hook);
    if (!this.entered && ['DESCENDING', 'REELING'].includes(hook.state) && hook.y > this.region.topY && hook.y < this.region.bottomY) {
      this.entered = true;
      if (this.save?.data?.caverns) {
        this.save.data.caverns.visits = (this.save.data.caverns.visits || 0) + 1;
        if (Math.random() < 0.035 && this.save.unlockRareCaveDecor) {
          const id = RARE_CAVE_DECOR_IDS[Math.floor(Math.random() * RARE_CAVE_DECOR_IDS.length)];
          this.save.unlockRareCaveDecor(id);
        }
      }
      soundManager.playCaveEchoDrop?.();
      particles?.addFloatingText?.(this.region.style.name, hook.x, hook.y - 45, this.region.style.light, 15);
    }
  }

  render(c, cameraY, height) {
    this.art?.render(c, cameraY, height, this.timer);
    if (!this.region) return;
    for (const f of this.flora || []) {
      const dy = f.y - cameraY;
      if (dy > -90 && dy < height + 90) f.render?.(c, cameraY);
    }
    for (const obs of this.obstacles) {
      const dy = obs.y - cameraY;
      if (dy > -90 && dy < height + 90) obs.render(c, cameraY);
    }
    for (const node of this.nodes) {
      if (node.collected) continue;
      const dy = node.y - cameraY;
      if (dy > -60 && dy < height + 60) node.render(c, cameraY);
    }
  }

  resize(width) {
    if (!this.region || !Number.isFinite(width) || width <= 200) return;
    const ratio = width / this.region.width;
    this.region.width = width;
    if (Number.isFinite(this.region.entranceX)) this.region.entranceX *= ratio;
    for (const key of ['fish', 'flora', 'treasures', 'features', 'crystals', 'obstacles', 'mimics']) {
      for (const p of this.region[key] || []) p.x *= ratio;
    }
    for (const obs of this.obstacles) { obs.x *= ratio; obs.homeX *= ratio; }
    for (const node of this.nodes) { node.x *= ratio; }
    for (const list of Object.values(this.world.entities)) {
      if (Array.isArray(list)) for (const e of list) if (e.cavernResident || e.isCavern) e.x *= ratio;
    }
  }
}
