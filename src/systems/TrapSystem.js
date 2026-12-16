import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';
import { CRATE_RANKS } from '../data/CrateData.js';

// Idle / Low-Attention Traps (Drift Pots & Seabed Longlines)
// Allows players to passively accumulate coastal crabs, pearls, shells, fossil fragments, treasures, crates & rare gems

export const TRAP_LOOT_TABLE = [
  { id: 'dungeness_crab', name: 'Coastal Dungeness Crab', icon: '🦀', value: 90, xp: 30, type: 'catch', minBait: 0 },
  { id: 'blue_king_crab', name: 'Giant Blue King Crab', icon: '🦀', value: 260, xp: 60, type: 'catch', minBait: 0 },
  { id: 'spiny_lobster', name: 'Deepsea Spiny Lobster', icon: '🦞', value: 480, xp: 90, type: 'catch', minBait: 0 },
  { id: 'pearl_oyster', name: 'Shimmering Pearl Oyster', icon: '🦪', value: 320, xp: 55, type: 'catch', minBait: 0 },
  { id: 'ancient_nautilus', name: 'Ancient Spiral Shell', icon: '🐚', value: 180, xp: 40, type: 'catch', minBait: 0 },
  { id: 'gold_doubloon_cluster', name: 'Barnacled Coin Cluster', icon: '🪙', value: 400, xp: 50, type: 'currency', minBait: 0 },
  { id: 'fossil_fragment_megalodon', name: 'Megalodon Jaw Fragment', icon: '🦴', value: 900, xp: 120, type: 'skeleton', target: 'megalodonJaw', minBait: 0 },
  { id: 'fossil_fragment_dunkleosteus', name: 'Dunkleosteus Armor Plate', icon: '🦴', value: 1000, xp: 130, type: 'skeleton', target: 'dunkleosteus', minBait: 0 },
  { id: 'fossil_fragment_plesiosaur', name: 'Plesiosaur Vertebra', icon: '🦴', value: 1200, xp: 150, type: 'skeleton', target: 'plesiosaur', minBait: 0 },
  // Tier 1+: Brine & Kelp Lure
  { id: 'gilded_spiny_lobster', name: 'Gilded Crown Lobster', icon: '🦞', value: 680, xp: 110, type: 'catch', minBait: 1 },
  { id: 'abalone_pearl', name: 'Radiant Abalone Pearl', icon: '🦪', value: 580, xp: 95, type: 'catch', minBait: 1 },
  // Tier 2+: Luminous Chum Mesh
  { id: 'trench_lantern_crab', name: 'Bioluminescent Lantern Crab', icon: '🦀', value: 960, xp: 140, type: 'catch', minBait: 2 },
  { id: 'abyssal_star_crystal', name: 'Abyssal Starlight Crystal', icon: '💠', value: 1250, xp: 165, type: 'treasure', minBait: 2 },
  { id: 'trap_crate_wood', name: 'Weathered Driftwood Crate', icon: '📦', value: 550, xp: 95, type: 'crate', crateRank: 1, minBait: 2 },
  // Tier 3+: Sunken Relic Hooks
  { id: 'relic_amphora_shard', name: 'Ancient Atlantean Amphora', icon: '🏺', value: 1750, xp: 205, type: 'treasure', minBait: 3 },
  { id: 'sunken_sapphire_cluster', name: 'Sunken Sapphire Cluster', icon: '💎', value: 2150, xp: 230, type: 'treasure', minBait: 3 },
  { id: 'trap_crate_iron', name: 'Sunken Ironbound Strongbox', icon: '🧰', value: 1100, xp: 145, type: 'crate', crateRank: 2, minBait: 3 },
  // Tier 4+: Celestial Pheromone Cage
  { id: 'astral_moonpearl', name: 'Astral Moonpearl Cluster', icon: '🌙', value: 3100, xp: 290, type: 'treasure', minBait: 4 },
  { id: 'trap_crate_gold', name: "Gilded Corsair's Treasure Chest", icon: '🪙', value: 1900, xp: 210, type: 'crate', crateRank: 3, minBait: 4 },
  { id: 'trap_starlight_gem', name: 'Radiant Starlight Gem', icon: '✨', value: 950, gems: 1, xp: 160, type: 'gem', minBait: 4 },
  // Tier 5: Abyssal Sovereign Dredge
  { id: 'ancient_golden_idol', name: 'Sovereign Abyssal Idol', icon: '👑', value: 4600, xp: 390, type: 'treasure', minBait: 5 },
  { id: 'trap_crate_abyssal', name: 'Abyssal Leviathan Coffer', icon: '🔮', value: 3200, xp: 300, type: 'crate', crateRank: 4, minBait: 5 },
  { id: 'trap_astral_gem_cluster', name: 'Dual Starlight Gem Geode', icon: '💎', value: 1850, gems: 2, xp: 250, type: 'gem', minBait: 5 },
];

export class TrapSystem {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.cycleTimeSeconds = 300; // 5 minutes per trap roll
    this.cycleTimer = 0;
    this.lastTickTime = Date.now();

    // Visual buoys coordinates relative to boat
    this.buoyOffsets = [
      { x: -90, depth: 32, bobTimer: 0 },
      { x: 105, depth: 40, bobTimer: 1.5 },
      { x: -140, depth: 48, bobTimer: 2.8 },
    ];
  }

  getTrapCount() {
    const lvl = this.saveSystem.getUpgradeLevel('seabedTraps');
    const tier = UPGRADE_DEFINITIONS.seabedTraps.tiers[lvl] || UPGRADE_DEFINITIONS.seabedTraps.tiers[0];
    return tier.trapCount || 0;
  }

  getBaitLevel() {
    const raw = this.saveSystem?.data?.upgrades?.seabedTrapBait;
    if (Number.isFinite(raw)) return Math.max(0, Math.min(5, Math.floor(raw)));
    const fallback = this.saveSystem?.getUpgradeLevel?.('seabedTrapBait') || 0;
    return Math.max(0, Math.min(5, Math.floor(fallback)));
  }

  getBaitTier() {
    const lvl = this.getBaitLevel();
    return UPGRADE_DEFINITIONS.seabedTrapBait?.tiers?.[lvl] || UPGRADE_DEFINITIONS.seabedTrapBait?.tiers?.[0] || { level: 0, label: 'Standard Bait' };
  }

  getStorageCapacity() {
    const lvl = this.saveSystem.getUpgradeLevel('seabedTraps');
    const tier = UPGRADE_DEFINITIONS.seabedTraps.tiers[lvl] || UPGRADE_DEFINITIONS.seabedTraps.tiers[0];
    return tier.maxStorage || 0;
  }

  getMaxCapacity() {
    return this.getStorageCapacity();
  }

  getStoredItems() {
    return this.saveSystem.data.traps?.items || [];
  }

  update(dt, boatX, surfaceY) {
    const trapCount = this.getTrapCount();
    if (trapCount <= 0) return; // Traps only exist once purchased in the shop!

    const now = Date.now();
    const elapsedSeconds = Math.max(0, (now - this.lastTickTime) / 1000);
    this.lastTickTime = now;

    const capacity = this.getStorageCapacity();
    const items = this.getStoredItems();

    // A full holding net cannot bank more catches while the player is away.
    this.cycleTimer = items.length >= capacity ? 0 : this.cycleTimer + elapsedSeconds;

    const cyclesToRun = Math.floor(this.cycleTimer / this.cycleTimeSeconds);
    if (cyclesToRun > 0 && items.length < capacity) {
      this.cycleTimer -= cyclesToRun * this.cycleTimeSeconds;

      // Each deployed trap rolls a catch per completed cycle
      const totalRolls = cyclesToRun * trapCount;
      for (let r = 0; r < totalRolls; r++) {
        if (items.length >= capacity) break;
        const loot = this.rollTrapLoot();
        items.push({
          ...loot,
          caughtAt: Date.now(),
        });
      }
      if (items.length >= capacity) this.cycleTimer = 0;
      this.saveSystem.save();
    }

    // Animate visual buoys
    const deltaSec = dt / 1000;
    this.buoyOffsets.forEach((b) => {
      b.bobTimer += deltaSec * 2;
    });
  }

  rollTrapLoot() {
    const baitLvl = this.getBaitLevel();
    const eligible = TRAP_LOOT_TABLE.filter(item => (item.minBait || 0) <= baitLvl);
    const pick = list => list[Math.floor(Math.random() * list.length)];
    const roll = Math.random();

    if (baitLvl === 0) {
      if (roll < 0.12) {
        const fragIndex = Math.floor(Math.random() * 3);
        if (fragIndex === 0) return TRAP_LOOT_TABLE[6];
        if (fragIndex === 1) return TRAP_LOOT_TABLE[7];
        return TRAP_LOOT_TABLE[8];
      } else if (roll < 0.35) {
        const r = Math.floor(Math.random() * 3);
        if (r === 0) return TRAP_LOOT_TABLE[2];
        if (r === 1) return TRAP_LOOT_TABLE[3];
        return TRAP_LOOT_TABLE[5];
      } else {
        const c = Math.floor(Math.random() * 3);
        if (c === 0) return TRAP_LOOT_TABLE[0];
        if (c === 1) return TRAP_LOOT_TABLE[1];
        return TRAP_LOOT_TABLE[4];
      }
    }

    const gemsPool = eligible.filter(item => item.type === 'gem');
    const cratesPool = eligible.filter(item => item.type === 'crate');
    const fossilsPool = eligible.filter(item => item.type === 'skeleton');
    const treasuresPool = eligible.filter(item => item.type === 'treasure');
    const rareCatchPool = eligible.filter(item => item.type === 'catch' && item.value >= 260);
    const commonCatchPool = eligible.filter(item => item.type === 'catch' || item.type === 'currency');

    const gemChance = baitLvl >= 5 ? 0.08 : baitLvl >= 4 ? 0.05 : 0;
    const crateChance = baitLvl >= 5 ? 0.14 : baitLvl >= 4 ? 0.11 : baitLvl >= 3 ? 0.08 : baitLvl >= 2 ? 0.06 : 0;
    const fossilChance = Math.min(0.20, 0.12 + baitLvl * 0.016);
    const treasureChance = treasuresPool.length ? Math.min(0.28, 0.10 + baitLvl * 0.036) : 0;

    if (gemsPool.length && roll < gemChance) return pick(gemsPool);
    if (cratesPool.length && roll < gemChance + crateChance) return pick(cratesPool);
    if (fossilsPool.length && roll < gemChance + crateChance + fossilChance) return pick(fossilsPool);
    if (treasuresPool.length && roll < gemChance + crateChance + fossilChance + treasureChance) return pick(treasuresPool);
    if (rareCatchPool.length && roll < 0.80) return pick(rareCatchPool);
    return pick(commonCatchPool.length ? commonCatchPool : TRAP_LOOT_TABLE.slice(0, 6));
  }

  getRealmMultiplier() {
    const unlocked = Array.isArray(this.saveSystem?.data?.unlockedSeas) ? this.saveSystem.data.unlockedSeas : [1];
    const highestSea = Math.max(1, ...unlocked.map(s => parseInt(s, 10) || 1));
    return 1 + (highestSea - 1) * 0.75;
  }

  harvest() {
    const items = this.getStoredItems();
    if (items.length === 0) {
      return { count: 0, gold: 0, xp: 0, skeletonPieces: 0, gems: 0, crates: 0, items: [] };
    }

    const realmMultiplier = this.getRealmMultiplier();
    let totalGold = 0;
    let totalXp = 0;
    let skeletonPieces = 0;
    let gemsEarned = 0;
    let cratesAdded = 0;
    const harvestedList = [...items];

    const applyHarvest = () => {
      harvestedList.forEach((item) => {
        const ref = TRAP_LOOT_TABLE.find(l => l.id === item.id);
        const val = ref ? ref.value : ((item.value && item.value >= 90) ? item.value : (item.value || 45) * 2);
        const scaledVal = Math.round(val * realmMultiplier);

        if (item.type === 'gem') {
          const g = Math.max(1, item.gems || ref?.gems || 1);
          gemsEarned += g;
          totalXp += item.xp || 0;
          return;
        }

        if (item.type === 'crate') {
          const rank = item.crateRank || ref?.crateRank || 1;
          const crateDef = CRATE_RANKS.find(c => c.rank === rank) || CRATE_RANKS[0];
          const added = typeof this.saveSystem.addItemToInventory === 'function'
            ? this.saveSystem.addItemToInventory({ ...crateDef, isCrate: true, category: 'crate', crateRank: rank, value: 0 })
            : null;
          if (added) {
            cratesAdded += 1;
          } else {
            totalGold += scaledVal;
          }
          totalXp += item.xp || 0;
          return;
        }

        totalGold += scaledVal;
        totalXp += item.xp;

        if (item.type === 'skeleton' && item.target) {
          if (!this.saveSystem.data.skeletons) {
            this.saveSystem.data.skeletons = { megalodonJaw: 0, dunkleosteus: 0, plesiosaur: 0 };
          }
          if (this.saveSystem.data.skeletons[item.target] < 4) {
            this.saveSystem.awardSkeletonPiece(item.target);
            skeletonPieces++;
          }
        }
      });

      if (gemsEarned > 0) {
        if (typeof this.saveSystem.addGems === 'function') {
          this.saveSystem.addGems(gemsEarned);
        } else {
          this.saveSystem.data.gems = (this.saveSystem.data.gems || 0) + gemsEarned;
        }
      }

      // Clear holding net atomically alongside payouts
      this.saveSystem.data.traps.items = [];
      this.cycleTimer = 0;
      this.lastTickTime = Date.now();
      this.saveSystem.addCoins(totalGold);
      this.saveSystem.addXp(totalXp);
      this.saveSystem.data.stats.totalTrapsHarvested = (this.saveSystem.data.stats.totalTrapsHarvested || 0) + harvestedList.length;
      this.saveSystem.checkAchievements?.();
      this.saveSystem.save();
    };

    if (typeof this.saveSystem.mutateAtomically === 'function') {
      this.saveSystem.mutateAtomically(applyHarvest);
    } else {
      applyHarvest();
    }

    return {
      count: harvestedList.length,
      gold: totalGold,
      xp: totalXp,
      skeletonPieces,
      gems: gemsEarned,
      crates: cratesAdded,
      items: harvestedList,
    };
  }

  renderBuoys(ctx, boatX, surfaceY, cameraY) {
    if (this.saveSystem?.data?.settings?.hideSeabedTraps) return;
    if (cameraY > surfaceY + 100) return;

    const trapCount = this.getTrapCount();
    if (trapCount <= 0) return;

    const capacity = this.getStorageCapacity();
    const storedCount = this.getStoredItems().length;
    const isFull = capacity > 0 && storedCount >= capacity;

    ctx.save();
    for (let i = 0; i < trapCount; i++) {
      const b = this.buoyOffsets[i];
      const bx = boatX + b.x;
      const waveBob = Math.sin(b.bobTimer) * 4;
      const by = surfaceY - cameraY + waveBob;

      // Buoy Body (Clean spherical float with quest-like radiance when full, no lines or flags)
      if (isFull) {
        const pulse = 3 + Math.sin(b.bobTimer * 3) * 1.5;
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = '#2dd4bf';
        ctx.beginPath();
        ctx.ellipse(bx, by - 4, 10 + pulse, 13 + pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = i === 0 ? '#ea580c' : i === 1 ? '#eab308' : '#0284c7';
      ctx.beginPath();
      ctx.ellipse(bx, by - 4, 10, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // White reflective center band
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - 10, by - 6, 20, 4);
    }
    ctx.restore();
  }
}
