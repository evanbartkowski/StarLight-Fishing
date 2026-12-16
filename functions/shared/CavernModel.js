import {
  CAVERN_FISH,
  REALM_CAVERN_FISH,
  CAVERN_MYTHICAL_FISH,
  CAVERN_MIMIC_FISH,
  CAVERN_FLORA,
  CAVERN_STYLES,
  CAVERN_STYLES_BY_REALM,
  CAVE_JOURNAL_PAGES,
} from './CavernCatalog.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function normalizeCavernState(raw, seed = 1) {
  const bounded = v => Number.isFinite(v) ? clamp(Math.floor(v), 0, 1e9) : 0;
  const list = (val, limit = 64) => [...new Set(Array.isArray(val) ? val.filter(v => typeof v === 'string') : [])].slice(0, limit);
  const hasRichFields = raw && typeof raw === 'object' && ('masteredRealms' in raw || 'journalPages' in raw || 'completed' in raw || 'eggs' in raw || 'unlocks' in raw);
  const base = {
    seed: Number(raw?.seed) >>> 0 || Number(seed) >>> 0 || 1,
    serial: bounded(raw?.serial),
    visits: bounded(raw?.visits),
    ...(Number.isFinite(raw?.lastNaturalSerial)?{lastNaturalSerial:bounded(raw.lastNaturalSerial)}:{}),
  };
  if (!hasRichFields) return base;
  return {
    ...base,
    masteredRealms: Array.isArray(raw.masteredRealms)
      ? [...new Set(raw.masteredRealms.map(Number).filter(n => n >= 1 && n <= 7))].sort((a, b) => a - b)
      : [],
    journalPages: list(raw.journalPages, CAVE_JOURNAL_PAGES.length),
    unlocks: list(raw.unlocks, 64),
    completed: Boolean(raw.completed),
    eggsFound: bounded(raw.eggsFound),
    clamsHarvested: bounded(raw.clamsHarvested),
    mimicsUncovered: bounded(raw.mimicsUncovered),
    eggs: Array.isArray(raw.eggs)
      ? raw.eggs
        .filter(e => e && typeof e.id === 'string' && typeof e.speciesId === 'string')
        .slice(0, 40)
        .map(e => ({
          id: e.id.slice(0, 100),
          speciesId: e.speciesId.slice(0, 100),
          tier: typeof e.tier === 'string' ? e.tier : 'cave',
          isGodTier: Boolean(e.isGodTier),
          caveEgg: Boolean(e.caveEgg),
          hatched: Boolean(e.hatched),
        }))
      : [],
  };
}

export function cavernRandom(seed) {
  let n = seed >>> 0;
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let x = Math.imul(n ^ (n >>> 15), 1 | n);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function cavernBounds(cave, y) {
  const t = clamp((y - cave.topY) / Math.max(1, cave.bottomY - cave.topY), 0, 1);
  const p = t * (cave.knots.length - 1);
  const i = Math.min(cave.knots.length - 2, Math.floor(p));
  const a = cave.knots[i], b = cave.knots[i + 1];
  const u = p - i, s = u * u * (3 - 2 * u);
  return {
    left: (a.left + (b.left - a.left) * s) * cave.width,
    right: (a.right + (b.right - a.right) * s) * cave.width,
  };
}

export function inCavernWater(cave, x, y, padding = 0) {
  if (!cave || y < cave.topY || y > cave.bottomY) return false;
  const { left, right } = cavernBounds(cave, y);
  return x >= left + padding && x <= right - padding;
}

export function constrainCavernHook(cave, hook) {
  if (!cave || !['DESCENDING', 'REELING'].includes(hook.state) || hook.y < cave.topY || hook.y > cave.bottomY) return;
  const { left, right } = cavernBounds(cave, hook.y);
  const x = clamp(hook.x, left + 10, right - 10);
  if (x !== hook.x) { hook.x = x; hook.vx = 0; }
  hook.targetX = clamp(hook.targetX, left + 10, right - 10);
}

export function generateCavern(seed, { width = 1280, surfaceY = 220, lineDepth = 60, seaId = 1, minTopMeters = 7, journalAlreadyFound = false } = {}) {
  const rng = cavernRandom(seed);
  const depth = clamp(lineDepth, 30, 3000);
  const safeSeaId = clamp(Math.floor(seaId || 1), 1, 7);
  const stylePool = CAVERN_STYLES_BY_REALM[safeSeaId] || CAVERN_STYLES;
  const style = stylePool[Math.floor(rng() * stylePool.length)] || CAVERN_STYLES[0];

  // Random cave lengths with a generous minimum floor so caves are substantial while still spanning compact caverns to 1350m megacaverns
  const maxAllowedEnd = Math.min(depth - 2, Math.max(28, depth - 3));
  const minPossibleTop = Math.max(7, Math.min(depth - 27, minTopMeters), Math.min(18, depth * 0.05));
  const totalAvail = Math.max(18, maxAllowedEnd - minPossibleTop);
  const floorMeters = depth <= 75
    ? Math.min(totalAvail, Math.max(32, Math.round(depth * 0.56)))
    : Math.min(totalAvail, Math.max(115, Math.round(Math.min(depth, 720) * 0.28)));
  const sizeRoll = rng();
  const sizeFraction = sizeRoll < 0.22
    ? (0.24 + rng() * 0.14)
    : sizeRoll < 0.64
    ? (0.42 + rng() * 0.24)
    : (0.64 + rng() * 0.30);
  const spanMeters = clamp(Math.round(depth * sizeFraction), floorMeters, 1350);
  if (maxAllowedEnd <= 45) {
    // Starter line compatibility: keep inside (surfaceY, surfaceY + depth * 15]
    const maxTopStarter = Math.max(minPossibleTop, maxAllowedEnd - floorMeters);
    const topM = clamp(depth * (0.18 + rng() * 0.22), minPossibleTop, maxTopStarter);
    var top = topM;
    var end = clamp(topM + spanMeters, Math.min(maxAllowedEnd, topM + floorMeters), maxAllowedEnd);
  } else {
    // Spawn caves across shallow/mid/deep bands while reserving full headroom for the minimum/rolled cave size
    const shallowRoll = rng() < 0.35;
    const neededHeadroom = Math.min(totalAvail, Math.max(floorMeters, spanMeters));
    const maxHeadroomTop = Math.max(minPossibleTop, maxAllowedEnd - neededHeadroom);
    const bias = shallowRoll ? rng() * 0.35 : Math.pow(rng(), 0.72);
    const chosenTop = minPossibleTop + bias * (maxHeadroomTop - minPossibleTop);
    const availSpan = Math.max(1, maxAllowedEnd - chosenTop);
    const actualSpan = clamp(spanMeters, Math.min(floorMeters, availSpan), Math.min(1350, availSpan));
    var top = chosenTop;
    var end = clamp(chosenTop + actualSpan, Math.min(maxAllowedEnd, chosenTop + floorMeters), maxAllowedEnd);
  }

  // Randomize horizontal corridor center offset & entrance x position while preserving >= 64% navigable channel width
  const horizBias = (rng() * 2 - 1) * 0.12; // Shifts channel toward left or right up to 12% while keeping width >= 0.64
  const entranceRatio = clamp(0.5 + horizBias * 1.4 + (rng() - 0.5) * 0.16, 0.22, 0.78);
  const safeWidth = Math.max(240, width);
  const entranceX = Math.round(safeWidth * entranceRatio);

  const cave = {
    version: 2,
    seed: seed >>> 0,
    seaId: safeSeaId,
    width: safeWidth,
    lineDepth: depth,
    topMeters: Math.round(top * 10) / 10,
    bottomMeters: Math.round(end * 10) / 10,
    topY: surfaceY + top * 15,
    bottomY: surfaceY + end * 15,
    entranceX,
    horizBias,
    style,
    knots: [],
    features: [],
    crystals: [],
    fish: [],
    flora: [],
    treasures: [],
    obstacles: [],
    mimics: [],
    journalSpot: null,
    eggSpot: null,
  };

  const height = cave.bottomY - cave.topY;
  const count = clamp(Math.ceil(height / 190), 5, 22);
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1);
    const envelope = Math.sin(u * Math.PI);
    const sway = (horizBias + Math.sin(u * Math.PI * 2 + rng() * 1.2) * 0.05) * envelope;
    const minOpen = 0.67 + rng() * 0.07; // Strictly >= 0.64 width at every depth
    const maxWallSum = 1 - minOpen;
    let left = clamp((0.065 + rng() * 0.065) * envelope + sway, 0.02 * envelope, maxWallSum * 0.85 * envelope);
    let rightOffset = clamp(maxWallSum * envelope - left, 0.02 * envelope, maxWallSum * 0.85 * envelope);
    let right = 1 - rightOffset;
    if (right - left < 0.65) {
      const center = clamp((left + right) / 2, 0.34, 0.66);
      left = center - 0.335;
      right = center + 0.335;
    }
    cave.knots.push({ left: clamp(left, 0, 0.34), right: clamp(right, 0.66, 1) });
  }

  const point = (t, fraction, pad = 32) => {
    const y = cave.topY + height * t;
    const { left, right } = cavernBounds(cave, y);
    return { x: left + pad + (right - left - pad * 2) * fraction, y };
  };

  // Realm + Unique Grotto + Exclusive Cave Mythicals (strictly zone-matched, bounded <= 14)
  const realmNatives = REALM_CAVERN_FISH.filter(f => f.zone === safeSeaId && !f.caveMythic);
  const guardians = CAVERN_MYTHICAL_FISH.filter(f => f.zone === safeSeaId);
  const legend = guardians.find(f => !f.isMythic);
  const mythic = guardians.find(f => f.isMythic);
  const fishPool = safeSeaId === 1
    ? [...CAVERN_FISH, ...realmNatives]
    : [...realmNatives];
  const fishCount = safeSeaId === 5 ? clamp(Math.round(height / 640), 3, 5) : clamp(Math.round(height / 380), 5, 11);
  const weights = { common: 14, uncommon: 8, rare: 2.8, epic: 0.9, legendary: 0.18 };
  for (let i = 0; i < fishCount; i++) {
    // One reserved encounter roll per cave. Only the three grotto guardians are Mythical.
    const roll = i === fishCount - 1 ? rng() : 1;
    let species = mythic && roll < (top > 120 ? .01 : .005) ? mythic
      : roll < (top > 120 ? .16 : .09) ? legend : null;
    if (!species) {
      const totalW = fishPool.reduce((sum, f) => sum + (weights[f.rarity] || 1) * (f.zone === safeSeaId ? 1.65 : 1), 0);
      let roll = rng() * totalW;
      species = fishPool.find(f => (roll -= (weights[f.rarity] || 1) * (f.zone === safeSeaId ? 1.65 : 1)) <= 0) || fishPool[0];
    }
    cave.fish.push({
      ...point(0.12 + ((i + 0.2 + rng() * 0.6) / fishCount) * 0.76, 0.16 + rng() * 0.68),
      speciesId: species.id,
      phase: rng() * 6.28,
    });
  }

  // Wall-mounted Flora (spaced more cleanly so passages remain open and breathable)
  const floraCount = clamp(Math.ceil(height / 290), 4, 14);
  for (let i = 0; i < floraCount; i++) {
    const side = i % 2 ? 'right' : 'left';
    cave.flora.push({
      ...point(0.1 + ((i + 0.5) / floraCount) * 0.8, side === 'left' ? 0 : 1, 18),
      side,
      floraId: CAVERN_FLORA[Math.floor(rng() * CAVERN_FLORA.length)].id,
      phase: rng() * 6.28,
    });
  }

  // Wall-fitted Features + Embedded Glowing Illumination Crystals
  const featureCount = clamp(Math.ceil(height / 380), 4, 12);
  const pool = style.features;
  for (let i = 0; i < featureCount; i++) {
    const side = i % 2 ? 'right' : 'left';
    const pt = point(0.08 + ((i + 0.5) / featureCount) * 0.84, side === 'right' ? 1 : 0, 3);
    const kind = pool[(i + Math.floor(rng() * pool.length)) % pool.length];
    cave.features.push({ ...pt, kind, side, size: 25 + rng() * 25, phase: rng() * 6.28 });
    if (kind === 'crystal_fan' || i % 3 === 1) {
      cave.crystals.push({
        x: pt.x + (side === 'left' ? 8 : -8),
        y: pt.y,
        side,
        size: 16 + rng() * 14,
        radius: 145 + rng() * 45,
        color: style.crystal || style.light,
        phase: rng() * 6.28,
      });
    }
  }
  if (cave.crystals.length === 0) {
    const pt = point(0.5, 0, 9);
    cave.crystals.push({ x: pt.x, y: pt.y, side: 'left', size: 22, radius: 155, color: style.crystal || style.light, phase: 0 });
  }

  // Unique Living Cavern Enemies & Obstacles: Jellies, Crabs, Launching Flytrap Carnivores, Crystal Lurkers, Geode Urchins, Fissure Wyrms & Sideways Clams
  const obsCount = clamp(Math.floor(height / 400) + 1, 3, 8);
  const kinds = ['jellyfish', 'crab', 'carnivore', 'lurker', 'urchin_mine', 'stalker_worm'];
  for (let i = 0; i < obsCount; i++) {
    const kind = i === obsCount - 1 ? 'clam' : (i === 0 ? 'carnivore' : kinds[(i + Math.floor(rng() * kinds.length)) % kinds.length]);
    const side = i % 2 ? 'right' : 'left';
    let y = cave.topY + height * (0.18 + ((i + 0.4) / obsCount) * 0.68);
    // Avoid overlapping wall-mounted flora vertically so flora & wall creatures stay distinct and cleanly reachable
    for (let shift = 0; shift < 4; shift++) {
      if (!cave.flora.some(f => f.side === side && Math.abs(f.y - y) < 46)) break;
      y = clamp(y + (shift % 2 === 0 ? 48 : -96), cave.topY + height * 0.14, cave.bottomY - height * 0.14);
    }
    const b = cavernBounds(cave, y);
    const isWallAttached = kind !== 'jellyfish' && kind !== 'lurker';
    let x = isWallAttached
      ? (side === 'left' ? b.left + 6 : b.right - 6)
      : (side === 'left' ? b.left + (b.right - b.left) * (0.11 + rng() * 0.08) : b.right - (b.right - b.left) * (0.11 + rng() * 0.08));
    // Keep living obstacles off the straight center drop line even on narrow mobile screens
    const centerKeepout = Math.min(92, Math.max(54, Math.round(safeWidth * 0.24)));
    if (Math.abs(x - safeWidth * 0.5) < centerKeepout) {
      x = side === 'left'
        ? Math.max(8, Math.min(b.left + 6, safeWidth * 0.5 - centerKeepout))
        : Math.min(safeWidth - 8, Math.max(b.right - 6, safeWidth * 0.5 + centerKeepout));
    }
    cave.obstacles.push({
      x,
      y,
      kind,
      side,
      seaId: safeSeaId,
      color: style.light,
      accent: style.crystal || style.edge,
      phase: rng() * 6.28,
    });
  }

  // Treasures inside cave ledges
  const loot = [
    ['cavern_pearl', 'Cavern Moon Pearl', 45 * safeSeaId, 'uncommon'],
    ['cavern_opal', 'Tide-Washed Opal', 80 * safeSeaId, 'rare'],
    ['cavern_fossil_tooth', 'Fossilized Cave Tooth', 60 * safeSeaId, 'uncommon'],
  ];
  const trCount = clamp(Math.floor(height / 950), 1, 3);
  for (let i = 0; i < trCount; i++) {
    const [id, name, value, rarity] = loot[Math.floor(rng() * loot.length)];
    cave.treasures.push({ ...point(0.2 + ((i + 0.5) / trCount) * 0.65, 0.2 + rng() * 0.6), id, name, value, rarity });
  }

  // Disguised Treasure Mimic Creatures (0–1 per deeper cavern, ~42% chance)
  const mimicPool = CAVERN_MIMIC_FISH.filter(m => m.zone === safeSeaId);
  if (mimicPool.length && rng() < 0.45) {
    const mimicSp = mimicPool[Math.floor(rng() * mimicPool.length)];
    cave.mimics.push({
      ...point(0.35 + rng() * 0.45, 0.25 + rng() * 0.5),
      speciesId: mimicSp.id,
      disguiseKind: mimicSp.disguiseKind,
      phase: rng() * 6.28,
    });
  }

  // Rare Forgotten Explorer's Journal page unique to this realm (~18% chance, never respawns once found)
  if (!journalAlreadyFound && rng() < 0.18) {
    cave.journalSpot = {
      ...point(0.25 + rng() * 0.55, 0.25 + rng() * 0.5),
      pageId: `page_${safeSeaId}`,
      realm: safeSeaId,
      phase: rng() * 6.28,
    };
  } else {
    cave.journalSpot = null;
  }

  // Extremely rare Mysterious Cave Egg discovery (~6% roll for cave creature/legendary, tiny slice for God-tier!)
  if (rng() < 0.065) {
    const tierRoll = rng();
    const tier = tierRoll < 0.05 ? 'godTier' : tierRoll < 0.30 ? 'legendary' : 'cave';
    cave.eggSpot = { ...point(0.45 + rng() * 0.42, 0.25 + rng() * 0.5), tier, phase: rng() * 6.28 };
  }

  return cave;
}
