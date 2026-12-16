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
  cavernRandom,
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
    this.sporingFlora = [];
    this.obstacles = [];
    this.nodes = [];
    this.entered = false;
    this._masteryRecorded = false;
  }

  prepare(save, lineDepth) {
    this.save = save;
    this.lineDepth = lineDepth;
    this.region = null;
    this.art = null;
    this.timer = 0;
    this.flora = [];
    this.sporingFlora = [];
    this.obstacles = [];
    this.nodes = [];
    this.entered = false;
    this._masteryRecorded = false;

    if (save.data.hollow?.expedition) save.data.hollow.expedition = null;
    const prev = save.data.caverns || {};
    const state = normalizeCavernState(
      { ...prev, masteredRealms: prev.masteredRealms || [], journalPages: prev.journalPages || [], completed: !!prev.completed, eggs: prev.eggs || [] },
      save.data.hollow?.seed
    );
    save.data.caverns = state;
    this.seed = (state.seed + Math.imul(++state.serial, 0x9e3779b1)) >>> 0;

    // The opening dives and starter line belong to open water. Discoveries are
    // spaced apart, and natural entrances stay well below the start of a cast.
    const hasBeacon = Boolean(save.hasActiveBuff?.('cavern_beacon'));
    const hasChronos = Boolean(save.hasActiveBuff?.('chronos_prism'));
    const blessedDepthOk = (hasBeacon || hasChronos) && lineDepth >= 75;
    if (!blessedDepthOk && (lineDepth < 120 || state.serial <= 2 || state.serial - (state.lastNaturalSerial || -2) < 2)) return;

    // ~25% natural cave spawn chance per dive (elevated by Deep Cavern Resonance / Infinite Flow blessings)
    let h = (this.seed ^ 0x45d9f3b) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
    const roll = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    const caveChance = hasChronos ? 0.95 : hasBeacon ? 0.70 : 0.25;
    if (roll < caveChance) {
      state.lastNaturalSerial = state.serial;
      this.install(!blessedDepthOk);
    }
  }

  spawnInMap() {
    if (!this.save) return false;
    if (!this.region) this.install();
    this.save.save();
    return true;
  }

  install(natural = false) {
    const w = this.world;
    const seaId = w.currentSeaId || 1;
    this.region = generateCavern(this.seed, {
      width: w.worldWidth,
      surfaceY: w.surfaceY,
      lineDepth: this.lineDepth,
      seaId,
      minTopMeters: natural ? 55 : 7,
      journalAlreadyFound: Boolean(this.save?.hasCaveJournalPageForRealm?.(seaId)),
    });
    this.art = new CavernArtwork(this.region);
    this.flora = [];
    this.sporingFlora = [];
    this.obstacles = [];
    this.nodes = [];
    this.entered = false;
    this._masteryRecorded = false;

    const surfaceLimitY = w.surfaceY + 55 * (w.pixelsPerMeter || 15);

    // Reduce ordinary open-water creature spawns inside the cave span (~38%) while never leaving any 95m depth band barren
    if (Array.isArray(w.entities.fish)) {
      const filterRng = cavernRandom((this.seed ^ 0x4b1d29) >>> 0);
      const pxPerM = w.pixelsPerMeter || 15;
      const bandCounts = new Map();
      for (const f of w.entities.fish) {
        if (!f || f.cavernResident) continue;
        const b = Math.floor((f.y - w.surfaceY) / (95 * pxPerM));
        bandCounts.set(b, (bandCounts.get(b) || 0) + 1);
      }
      w.entities.fish = w.entities.fish.filter(f => {
        if (!f || f.cavernResident) return true;
        if (f.y < this.region.topY + 28 || f.y > this.region.bottomY - 28) return true;
        const sp = f.species || {};
        if (f.y < surfaceLimitY || sp.isGodTier || sp.isSpecialDeep || sp.isMythic || sp.secretEncounter || sp.conditions?.event || sp.conditions?.time) return true;
        const b = Math.floor((f.y - w.surfaceY) / (95 * pxPerM));
        const remainingInBand = bandCounts.get(b) || 0;
        if (remainingInBand <= 1) return true;
        if (filterRng() < 0.38) return true;
        bandCounts.set(b, remainingInBand - 1);
        return false;
      });
    }

    // Reduce normal open-water enemy/hazard spawns inside caves and nudge displaced marine
    // enemies cleanly into open-water bands outside the cave (keeping jellyfish smacks cohesive).
    const centerX = (this.region.width || w.worldWidth) * 0.5;
    if (Array.isArray(w.entities.hazards)) {
      const hazRng = cavernRandom((this.seed ^ 0x6f9a13) >>> 0);
      const pxPerM = w.pixelsPerMeter || 15;
      const maxWorldY = w.surfaceY + Math.max(20, (this.lineDepth || 60) - 4) * pxPerM;
      const keepJellyInside = hazRng() < 0.28;
      let jellyShiftY = null;

      const findDeeperOpenOceanY = (h, rng) => {
        const minCfgY = w.surfaceY + Math.max(6, (h.behavior?.minDepth ?? 20)) * pxPerM + (h.radius || 20);
        const maxCfgY = Math.min(maxWorldY, w.surfaceY + (h.behavior?.maxDepth ?? 3000) * pxPerM) - (h.radius || 20);
        const belowBottom = Math.max(minCfgY, this.region.bottomY + 64);
        if (maxCfgY - belowBottom >= 40) {
          return belowBottom + rng() * (maxCfgY - belowBottom);
        }
        return null;
      };

      const keptHazards = [];
      for (const h of w.entities.hazards) {
        if (!h || h.y < this.region.topY - 50 || h.y > this.region.bottomY + 50) {
          keptHazards.push(h);
          continue;
        }
        const { left, right } = cavernBounds(this.region, clamp(h.y, this.region.topY, this.region.bottomY));
        const blocksChannel = ((h.radius || 20) * 2) > (right - left) * 0.45;
        const insideBand = h.y >= this.region.topY + 24 && h.y <= this.region.bottomY - 24;
        const isJelly = h.marineKind === 'jelly';
        const isDeepBottom = h.y >= w.surfaceY + 1900 * pxPerM;
        const keepProb = h.marineKind ? (isDeepBottom ? 0.68 : 0.25) : 0.32;
        const keepInside = !blocksChannel && (!insideBand || (isJelly ? keepJellyInside : hazRng() < keepProb));

        if (!keepInside) {
          if (h.marineKind) {
            if (isJelly && jellyShiftY !== null) {
              const offset = (hazRng() - 0.5) * 32;
              h.y = Math.min(maxWorldY - (h.radius || 16), Math.max(w.surfaceY + (h.behavior?.minDepth ?? 20) * pxPerM + (h.radius || 16), jellyShiftY + offset));
              h.homeY = h.y;
              keptHazards.push(h);
              continue;
            }
            const openY = findDeeperOpenOceanY(h, hazRng);
            if (openY !== null) {
              if (isJelly) jellyShiftY = openY;
              h.y = openY;
              h.homeY = openY;
              keptHazards.push(h);
            } else if (!blocksChannel && (isDeepBottom || isJelly)) {
              const pad = Math.min(48, (h.radius || 20) + 14);
              const innerLeft = left + pad;
              const innerRight = right - pad;
              if (innerRight > innerLeft) {
                const onLeft = h.x < centerX;
                h.x = onLeft ? innerLeft : innerRight;
                if ('homeX' in h) h.homeX = h.x;
                keptHazards.push(h);
              }
            }
          }
          continue;
        }

        const pad = Math.min(48, (h.radius || 20) + 14);
        const innerLeft = left + pad;
        const innerRight = right - pad;
        if (innerRight <= innerLeft) continue;
        h.x = clamp(h.x, innerLeft, innerRight);
        if (Math.abs(h.x - centerX) < (h.radius || 28) + 96 || h.marineKind) {
          const onLeft = h.x < centerX;
          const wallSideX = onLeft ? innerLeft : innerRight;
          if (Math.abs(wallSideX - centerX) < (h.radius || 24) + 68) {
            if (h.marineKind) {
              const openY = findDeeperOpenOceanY(h, hazRng);
              if (openY !== null) {
                h.y = openY;
                h.homeY = openY;
                keptHazards.push(h);
              }
            }
            continue;
          }
          h.x = wallSideX;
          if ('homeX' in h) h.homeX = h.x;
          if ('driftX' in h) h.driftX = 0;
          if ('facing' in h) h.facing = onLeft ? -1 : 1;
          if ('restTime' in h) h.restTime = Math.max(h.restTime || 0, 2.5);
          if ('timer' in h && (Math.sin(h.timer * 0.26) > 0) === onLeft) {
            h.timer += Math.PI / 0.26;
          }
        }
        keptHazards.push(h);
      }
      w.entities.hazards = keptHazards;
    }

    for (const key of ['fish', 'treasures', 'relics']) {
      for (const e of w.entities[key] || []) {
        if (e.y >= this.region.topY - 40 && e.y <= this.region.bottomY + 40) {
          const { left, right } = cavernBounds(this.region, clamp(e.y, this.region.topY, this.region.bottomY));
          const pad = Math.min(48, (e.radius || 18) + 14);
          e.x = clamp(e.x, left + pad, right - pad);
          if (key === 'fish') {
            e.cavernLeft = left + pad;
            e.cavernRight = right - pad;
          }
        }
      }
    }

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
      fish.minY = Math.max(this.region.topY + 32, point.y - 110);
      fish.maxY = Math.min(this.region.bottomY - 32, point.y + 110);
      fish.y = clamp(point.y, fish.minY, fish.maxY);
      const b0 = cavernBounds(this.region, fish.y);
      const pad0 = Math.min(44, (fish.radius || 14) + 10);
      fish.cavernLeft = b0.left + pad0;
      fish.cavernRight = b0.right - pad0;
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
      mimicFish.minY = Math.max(this.region.topY + 32, m.y - 80);
      mimicFish.maxY = Math.min(this.region.bottomY - 32, m.y + 80);
      mimicFish.y = clamp(m.y, mimicFish.minY, mimicFish.maxY);
      const mb0 = cavernBounds(this.region, mimicFish.y);
      const mpad0 = Math.min(44, (mimicFish.radius || 16) + 10);
      mimicFish.cavernLeft = mb0.left + mpad0;
      mimicFish.cavernRight = mb0.right - mpad0;
      if (mimicFish.cavernRight > mimicFish.cavernLeft) {
        mimicFish.x = clamp(mimicFish.x, mimicFish.cavernLeft, mimicFish.cavernRight);
      }
      w.entities.fish.push(mimicFish);
    }

    const sharedFloraId = w.entities.flora?.[0]?.id;
    for (const point of this.region.flora) {
      const f = new CavernFlora(this.getFloraCfg(point.floraId), point);
      if (sharedFloraId) f.id = sharedFloraId;
      this.flora.push(f);
      if (f.isCavern && f.spores > 0) this.sporingFlora.push(f);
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

    if (this.region.journalSpot && !this.save?.hasCaveJournalPageForRealm?.(seaId)) {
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

    // Note: this.flora are also pushed to w.entities.flora (updated by OceanWorld and rendered by main.js).
    const flowers = this.sporingFlora || [];
    const topPad = region.topY - 12;
    const bottomPad = region.bottomY + 12;
    const crystals = region.crystals || [];
    const stepMul = Math.min(1, (dt / 1000) * 0.2);
    const crystalMul = Math.min(1, (dt / 1000) * 0.08);
    for (const fish of this.world.entities.fish || []) {
      if (fish.state !== 'SWIMMING') continue;
      if (!fish.cavernResident && (fish.y < topPad || fish.y > bottomPad)) continue;

      // Reveal disguised mimic treasure creature when hook draws close!
      if (fish.cavernResident && fish.disguised && hook && ['DESCENDING', 'REELING'].includes(hook.state)) {
        const hdx = hook.x - fish.x, hdy = hook.y - fish.y;
        if (hdx * hdx + hdy * hdy < 7396) {
          fish.disguised = false;
          fish.direction = hdx >= 0 ? 1 : -1;
          fish.facingScale = fish.direction;
          fish.isDashing = true;
          fish.dashTimer = 0.65;
          fish.speed = (fish.baseSpeed || 0.85) * 1.65;
          soundManager.playRareChime?.();
          soundManager.playCaveEchoDrop?.();
          particles?.emitSparkles?.(fish.x, fish.y, 18, '#fde047');
          particles?.addFloatingText?.('💎 DISGUISED MIMIC!', fish.x, fish.y - 26, '#fb7185', 16);
          if (this.save?.data?.caverns) {
            this.save.data.caverns.mimicsUncovered = (this.save.data.caverns.mimicsUncovered || 0) + 1;
          }
        }
      }
      const { left, right } = cavernBounds(region, clamp(fish.y, region.topY, region.bottomY));
      const padding = Math.min(48, (fish.radius || 14) + 12);
      const innerLeft = left + padding;
      const innerRight = right - padding;
      if (innerRight <= innerLeft) {
        fish.x = (left + right) * 0.5;
        fish.cavernLeft = fish.x;
        fish.cavernRight = fish.x;
        continue;
      }
      if (fish.cavernResident && !fish.disguised) {
        // Gently attract cave fish to an interior water point beside glowing flowers/crystals (never pulling them into rock walls)
        const safeL = innerLeft + 18;
        const safeR = innerRight - 18;
        let flower = null;
        for (let i = 0; i < flowers.length; i++) {
          const p = flowers[i];
          const dx = p.x - fish.x, dy = p.y - fish.y;
          if (dx * dx + dy * dy < 22500) { flower = p; break; }
        }
        if (flower && safeR > safeL) {
          const targetX = clamp(flower.x + (flower.side === 'right' ? -52 : 52), safeL, safeR);
          const dtx = targetX - fish.x;
          if (Math.abs(dtx) > 16) fish.x += dtx * stepMul * 0.6;
          fish.y += (flower.y - fish.y) * stepMul * 0.6;
        } else if (crystals.length && safeR > safeL) {
          for (let i = 0; i < crystals.length; i++) {
            const cr = crystals[i];
            const dx = cr.x - fish.x, dy = cr.y - fish.y;
            const d2 = dx * dx + dy * dy;
            const r = cr.radius || 145;
            if (d2 < r * r && d2 > 2800) {
              const targetX = clamp(cr.x + (cr.side === 'right' ? -56 : 56), safeL, safeR);
              const dtx = targetX - fish.x;
              if (Math.abs(dtx) > 18) fish.x += dtx * crystalMul * 0.65;
              fish.y += dy * crystalMul * 0.65;
              break;
            }
          }
        }
        fish.y = clamp(fish.y, fish.minY, fish.maxY);
      }
      fish.cavernLeft = innerLeft;
      fish.cavernRight = innerRight;
      if (!fish.disguised) {
        if (fish.x <= innerLeft + 16 && fish.direction < 0) fish.direction = 1;
        else if (fish.x >= innerRight - 16 && fish.direction > 0) fish.direction = -1;
      }
      fish.x = clamp(fish.x, innerLeft, innerRight);
    }

    // Keep open-water hazards & marine enemies strictly out of cave stone walls (and keep rocks/narrow corridors off the drop centerline)
    const cavCenterX = (region.width || this.world.worldWidth) * 0.5;
    for (const haz of this.world.entities.hazards || []) {
      if (!haz || haz.behavior?.expedition || haz.y < region.topY - 16 || haz.y > region.bottomY + 16) continue;
      if (!haz.marineKind && 'driftX' in haz) haz.driftX = 0;
      const { left, right } = cavernBounds(region, clamp(haz.y, region.topY, region.bottomY));
      const pad = Math.min(48, (haz.radius || 20) + 12);
      const innerLeft = left + pad;
      const innerRight = right - pad;
      if (innerRight <= innerLeft) continue;
      if (haz.x < innerLeft) {
        haz.x = innerLeft;
        if ('facing' in haz) haz.facing = 1;
        if ('homeX' in haz) haz.homeX = Math.max(haz.homeX || innerLeft, innerLeft + 24);
      } else if (haz.x > innerRight) {
        haz.x = innerRight;
        if ('facing' in haz) haz.facing = -1;
        if ('homeX' in haz) haz.homeX = Math.min(haz.homeX || innerRight, innerRight - 24);
      }
      if ((innerRight - innerLeft) < 380) {
        const minCenterKeepout = (haz.radius || 20) + 48;
        if (Math.abs(haz.x - cavCenterX) < minCenterKeepout) {
          const onLeft = haz.x < cavCenterX;
          haz.x = onLeft
            ? Math.max(innerLeft, cavCenterX - minCenterKeepout)
            : Math.min(innerRight, cavCenterX + minCenterKeepout);
          if ('homeX' in haz) haz.homeX = haz.x;
        }
      }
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
      if (!node.collected && hook && ['DESCENDING', 'REELING'].includes(hook.state)) {
        const ndx = hook.x - node.x, ndy = hook.y - node.y;
        if (ndx * ndx + ndy * ndy >= 1156) continue;
        node.collected = true;
        if (node.kind === 'journal') {
          const unlocked = this.save?.unlockNextCaveJournalPage?.(region.seaId || 1);
          soundManager.playCrystalChime?.();
          if (unlocked?.perkUnlockedNow) {
            soundManager.playRareChime?.();
            particles?.emitSparkles?.(node.x, node.y, 28, '#fde047');
            particles?.addFloatingText?.('📜 EXPLORER PERK UNLOCKED! +12% Gold & +15% Discovery', node.x, node.y - 36, '#fde047', 17);
          } else {
            particles?.emitSparkles?.(node.x, node.y, 16, '#fef08a');
            particles?.addFloatingText?.(
              unlocked ? `📜 ${unlocked.realmName || 'REALM'} JOURNAL FOUND (${unlocked.totalFound || unlocked.chapter}/${CAVE_JOURNAL_PAGES.length})` : '📜 EXPLORER MEMORY (+500g)',
              node.x, node.y - 26, '#fef08a', 16
            );
          }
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

    // Track deep cave exploration for Realm Cave Mastery (once per dive to avoid 60 Hz saves)!
    if (!this._masteryRecorded && this.entered && hook && ['DESCENDING', 'REELING'].includes(hook.state) && hook.y >= region.topY + (region.bottomY - region.topY) * 0.65) {
      this._masteryRecorded = true;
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
    for (const obs of this.obstacles) {
      const dy = obs.y - cameraY;
      const pad = obs.projectiles?.length ? 280 : 90;
      if (dy > -pad && dy < height + pad) obs.render(c, cameraY);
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
    for (const obs of this.obstacles) {
      obs.x *= ratio;
      obs.homeX *= ratio;
      if (Number.isFinite(obs.headX)) obs.headX *= ratio;
      if (Number.isFinite(obs.strikeX)) obs.strikeX *= ratio;
      if (Number.isFinite(obs.strikeStartX)) obs.strikeStartX *= ratio;
      if (Array.isArray(obs.projectiles)) {
        for (const pr of obs.projectiles) if (Number.isFinite(pr.x)) pr.x *= ratio;
      }
    }
    for (const node of this.nodes) { node.x *= ratio; }
    for (const list of Object.values(this.world.entities)) {
      if (Array.isArray(list)) for (const e of list) if (e.cavernResident || e.isCavern) e.x *= ratio;
    }
  }
}
