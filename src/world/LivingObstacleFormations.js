import { Hazard } from '../entities/Hazard.js';
import { InteractiveFlora, FLORA_TYPES } from '../entities/InteractiveFlora.js';
import { Fish } from '../entities/Fish.js';
import { Treasure } from '../entities/Treasure.js';

// Leave room for the outer fronds as well as the interactive radius.
export function hasFloraSpace(world,x,y,radius){
  const width=world.worldWidth||1200;
  return x>=radius+4 && x<=width-radius-4 && !world.entities.flora.some(plant=>{
    const gap=plant.radius+radius+10;
    return Math.abs(plant.y-y)<gap && Math.hypot(plant.x-x,plant.y-y)<gap;
  });
}

function randRange(min, max, rng = Math.random) {
  return min + rng() * Math.max(0, max - min);
}

function pickRandom(list, rng = Math.random) {
  return list && list.length ? list[Math.floor(rng() * list.length)] : null;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function chooseFormationTypes(seaId, depth, activeMaxDepth, hasDriftwood, hasWreck) {
  if (seaId === 1) {
    const pool = ['plant_thicket', 'plant_thicket', 'logjam', 'boulder_reef'];
    if (hasDriftwood) pool.push('logjam');
    if (hasWreck && depth >= 105 && activeMaxDepth >= 130) pool.push('wreck_shoal');
    return pool;
  }
  const pool = ['plant_thicket', 'boulder_reef'];
  if (seaId === 4 && hasDriftwood) pool.push('logjam');
  if (hasWreck && depth >= 140 && [2, 4, 6].includes(seaId)) pool.push('wreck_shoal');
  return pool;
}

/**
 * Populates memorable, living obstacle groupings across the dive column:
 * - Overgrown Plant Thickets (spaced, varied flora + layered kelp/plant hazards + resident fish + shells)
 * - Tangled Driftwood Logjams (4-6 stacked logs + sprouting flora + sheltering fish)
 * - Sunken Wreckage Shoals (1 wreck/monolith + flanking boulders/logs + trailing flora + scavengers + treasure)
 * - Craggy Boulder Reef Piles (3-4 outcrops + dense crown flora + reef darting fish)
 * Keeps every cluster confined to one horizontal side band so _enforceHazardFairSpacing preserves wide navigation corridors.
 */
export function populateLivingObstacleFormations(world, {
  activeMaxDepth = 60,
  hazardPool = [],
  fishPool = [],
  treasurePool = [],
  fishOptions = {},
  rng = Math.random,
} = {}) {
  if (!world || !world.entities || activeMaxDepth < 48) return [];

  const seaId = world.currentSeaId || 1;
  const worldW = Math.max(360, world.worldWidth || 1200);
  const ppm = world.pixelsPerMeter || 14;
  const surfaceY = world.surfaceY || 220;
  const floraConfig = FLORA_TYPES[seaId] || FLORA_TYPES[1];

  const staticHazards = hazardPool.filter(h => !h.marineKind && !h.expedition);
  const plantCfg = staticHazards.find(h => h.variant === 0 || /kelp|plant|flora|bloom|fracture/i.test(h.name || '')) || staticHazards[0];
  const boulderCfg = staticHazards.find(h => h.variant === 1 || /boulder|anemone|arch|spikes/i.test(h.name || '')) || plantCfg;
  const logCfg = staticHazards.find(h => h.id === 'driftwood' || h.variant === 2 || /trunk|log/i.test(h.name || '')) || boulderCfg;
  const wreckCfg = staticHazards.find(h => h.variant === 3 || /wreck|gate|monolith|tower|spire|chimney/i.test(h.name || ''));

  const minBandDepth = Math.max(48, Math.min(activeMaxDepth - 14, 52));
  const maxBandDepth = Math.min(activeMaxDepth - 12, 2850);
  if (maxBandDepth - minBandDepth < 12) return [];

  const baseCount = activeMaxDepth < 95 ? 1
    : activeMaxDepth < 260 ? 2
    : activeMaxDepth < 900 ? 3
    : 4;
  const targetCount = seaId === 1 ? Math.min(2, baseCount) : baseCount;

  const created = [];
  const step = (maxBandDepth - minBandDepth) / targetCount;
  let sideToggle = rng() < 0.5 ? -1 : 1;

  for (let i = 0; i < targetCount; i++) {
    const bandStart = minBandDepth + i * step;
    const bandEnd = Math.min(maxBandDepth, bandStart + Math.max(10, step * 0.78));
    const depthM = randRange(bandStart + 2, Math.max(bandStart + 3, bandEnd), rng);
    const centerY = surfaceY + depthM * ppm;

    sideToggle *= -1;
    const side = sideToggle;
    const sideMargin = clamp(worldW * 0.21, 78, 220);
    const clusterX = side < 0
      ? randRange(74, Math.max(82, worldW * 0.31), rng)
      : randRange(Math.min(worldW - 82, worldW * 0.69), worldW - 74, rng);
    const sideMinX = side < 0 ? 40 : Math.max(worldW * 0.61, worldW - sideMargin * 1.45);
    const sideMaxX = side < 0 ? Math.min(worldW * 0.39, 40 + sideMargin * 1.45) : worldW - 40;
    const clampHazardX = (x) => clamp(x, sideMinX, sideMaxX);

    const choices = chooseFormationTypes(seaId, depthM, activeMaxDepth, Boolean(logCfg), Boolean(wreckCfg));
    const kind = pickRandom(choices, rng) || 'plant_thicket';
    const formationId = `formation_${seaId}_${kind}_${i}`;

    if (kind === 'plant_thicket') {
      // A staggered bed of interactive flora + 2-3 hefty plant/kelp hazards on one side
      const floraCount = 5 + Math.floor(rng() * 3);
      for (let f = 0; f < floraCount; f++) {
        const ang = (f / floraCount) * Math.PI * 2 + randRange(-0.25, 0.25, rng);
        const dist = randRange(65, 113, rng);
        const fx = clamp(clusterX + Math.cos(ang) * dist, 38, worldW - 38);
        const fy = centerY + Math.sin(ang) * dist * 0.85;
        const scale = randRange(0.69, 1.08, rng);
        const flora = new InteractiveFlora({ ...floraConfig, radius: Math.round((floraConfig.radius || 36) * scale) }, fx, fy);
        flora.formationId = formationId;
        if(hasFloraSpace(world,fx,fy,flora.radius))world.entities.flora.push(flora);
      }

      if (plantCfg) {
        const hazardCount = seaId === 1 ? (worldW >= 620 ? 2 : 1) : (worldW >= 620 ? 3 : 2);
        for (let h = 0; h < hazardCount; h++) {
          const hx = clampHazardX(clusterX + (h - (hazardCount - 1) / 2) * 52 + randRange(-12, 12, rng));
          const hy = centerY + (h % 2 === 0 ? -18 : 22) + randRange(-10, 10, rng);
          const haz = new Hazard({ ...plantCfg, zone: seaId, radius: plantCfg.radius || 22 }, hx, hy);
          haz.formationId = formationId;
          haz.formationKind = kind;
          world.entities.hazards.push(haz);
        }
      }
    } else if (kind === 'logjam') {
      // Tangled pile of 3-5 stacked logs bobbing together with mossy flora poking between trunks
      const logCount = seaId === 1 ? (worldW >= 620 ? 3 + Math.floor(rng() * 2) : 3) : (worldW >= 620 ? 4 + Math.floor(rng() * 2) : 3);
      const baseCfg = logCfg || hazardPool.find(h => h.id === 'driftwood') || plantCfg;
      if (baseCfg) {
        for (let l = 0; l < logCount; l++) {
          const col = (l % 2 === 0 ? -1 : 1) * randRange(10, 56, rng);
          const row = (l - (logCount - 1) / 2) * 26 + randRange(-8, 8, rng);
          const lx = clampHazardX(clusterX + col);
          const ly = centerY + row;
          const haz = new Hazard({
            ...baseCfg,
            naturalKind: 'log',
            variant: 2,
            zone: seaId,
            sizeScale: randRange(0.84, 1.24, rng),
          }, lx, ly);
          haz.formationId = formationId;
          haz.formationKind = kind;
          haz.timer = l * 0.9;
          world.entities.hazards.push(haz);
        }
      }
      const tuftCount = 3 + Math.floor(rng() * 3);
      for (let f = 0; f < tuftCount; f++) {
        const fx = clamp(clusterX + randRange(-74, 74, rng), 38, worldW - 38);
        const fy = centerY + randRange(-54, 54, rng);
        const flora = new InteractiveFlora({ ...floraConfig, radius: Math.round((floraConfig.radius || 35) * randRange(0.68, 1.0, rng)) }, fx, fy);
        flora.formationId = formationId;
        if(hasFloraSpace(world,fx,fy,flora.radius))world.entities.flora.push(flora);
      }
    } else if (kind === 'wreck_shoal' && wreckCfg) {
      // Centerpiece sunken wreck surrounded by logs/boulders and overgrown kelp
      const wreck = new Hazard({ ...wreckCfg, zone: seaId }, clampHazardX(clusterX), centerY);
      wreck.formationId = formationId;
      wreck.formationKind = kind;
      world.entities.hazards.push(wreck);

      const debrisCfgs = [boulderCfg, logCfg].filter(Boolean);
      for (let d = 0; d < Math.min(2, debrisCfgs.length); d++) {
        const cfg = debrisCfgs[d];
        const dx = d === 0 ? -54 : 54;
        const dy = d === 0 ? 34 : -28;
        const debris = new Hazard({ ...cfg, zone: seaId, sizeScale: randRange(0.85, 1.15, rng) }, clampHazardX(clusterX + dx), centerY + dy);
        debris.formationId = formationId;
        debris.formationKind = kind;
        world.entities.hazards.push(debris);
      }

      const floraCount = 5 + Math.floor(rng() * 3);
      for (let f = 0; f < floraCount; f++) {
        const ang = (f / floraCount) * Math.PI * 2;
        const fx = clamp(clusterX + Math.cos(ang) * randRange(36, 92, rng), 38, worldW - 38);
        const fy = centerY + Math.sin(ang) * randRange(22, 56, rng);
        const flora = new InteractiveFlora({ ...floraConfig, radius: Math.round((floraConfig.radius || 35) * randRange(0.75, 1.15, rng)) }, fx, fy);
        flora.formationId = formationId;
        if(hasFloraSpace(world,fx,fy,flora.radius))world.entities.flora.push(flora);
      }
    } else {
      // Craggy boulder outcrop crowned with dense reef plants
      const rockCount = worldW >= 620 ? 3 + Math.floor(rng() * 2) : 2;
      if (boulderCfg) {
        for (let rIdx = 0; rIdx < rockCount; rIdx++) {
          const rx = clampHazardX(clusterX + (rIdx - (rockCount - 1) / 2) * 48 + randRange(-10, 10, rng));
          const ry = centerY + (rIdx % 2 === 0 ? -16 : 20);
          const rock = new Hazard({ ...boulderCfg, zone: seaId, sizeScale: randRange(0.82, 1.20, rng) }, rx, ry);
          rock.formationId = formationId;
          rock.formationKind = 'boulder_reef';
          world.entities.hazards.push(rock);
        }
      }
      const floraCount = 5 + Math.floor(rng() * 4);
      for (let f = 0; f < floraCount; f++) {
        const fx = clamp(clusterX + randRange(-84, 84, rng), 38, worldW - 38);
        const fy = centerY + randRange(-58, 58, rng);
        const flora = new InteractiveFlora({ ...floraConfig, radius: Math.round((floraConfig.radius || 35) * randRange(0.74, 1.2, rng)) }, fx, fy);
        flora.formationId = formationId;
        if(hasFloraSpace(world,fx,fy,flora.radius))world.entities.flora.push(flora);
      }
    }

    // Populate 3-5 curious darting fish circling the shelter of the formation so it feels alive
    const eligibleFish = fishPool.filter(sp => ['common', 'uncommon', 'rare'].includes(sp.rarity)
      && sp.minDepth <= depthM + 35 && sp.maxDepth >= Math.max(0, depthM - 35));
    const sp = pickRandom(eligibleFish, rng) || pickRandom(fishPool.filter(s => ['common', 'uncommon'].includes(s.rarity)), rng);
    if (sp) {
      const residentCount = 3 + Math.floor(rng() * 3);
      const schoolDir = -side;
      for (let m = 0; m < residentCount; m++) {
        const fx = clamp(clusterX + schoolDir * randRange(36, 118, rng), 45, worldW - 45);
        const fy = centerY + randRange(-44, 44, rng);
        const fish = new Fish(sp, fx, fy, {
          ...fishOptions,
          schoolId: formationId,
          schoolOffset: { x: -(m % 3) * 18 * schoolDir, y: (m % 2 ? 1 : -1) * Math.ceil((m + 1) / 2) * 10 },
        });
        fish.direction = schoolDir;
        fish.facingScale = schoolDir;
        fish.formationId = formationId;
        world.entities.fish.push(fish);
      }
    }

    // Tuck 1 inviting treasure near deeper formations (kelp thicket / wreck shoal) so deeper dives stay more rewarding
    if ((kind === 'plant_thicket' || kind === 'wreck_shoal') && depthM >= activeMaxDepth * 0.5 && treasurePool.length && rng() < 0.75) {
      const trCandidates = treasurePool.filter(item => item.category !== 'fossil' && !item.isCrate
        && ['common', 'uncommon', 'rare'].includes(item.rarity)
        && item.minDepth <= activeMaxDepth);
      const trItem = pickRandom(trCandidates, rng);
      if (trItem) {
        const tx = clamp(clusterX - side * randRange(42, 92, rng), 48, worldW - 48);
        const ty = centerY + randRange(-26, 36, rng);
        const tr = new Treasure(trItem, tx, ty);
        tr.formationId = formationId;
        world.entities.treasures.push(tr);
      }
    }

    created.push({ id: formationId, kind, side, depthM, x: clusterX, y: centerY });
  }

  return created;
}
