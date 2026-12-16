const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export const CORAL_REEF_STYLES = Object.freeze([
  Object.freeze({
    id: 'lagoon_atoll',
    name: 'Sunbeam Lagoon Atoll',
    water: '#0891b2',
    deepWater: '#0e7490',
    rock: '#1e4e5f',
    edge: '#388e9c',
    coralA: '#fb7185',
    coralB: '#f59e0b',
    coralC: '#2dd4bf',
    sand: '#fde68a',
    ray: '#fef3c7',
  }),
  Object.freeze({
    id: 'staghorn_garden',
    name: 'Staghorn Garden Ridge',
    water: '#0d9488',
    deepWater: '#115e59',
    rock: '#1a4948',
    edge: '#2f7e77',
    coralA: '#f472b6',
    coralB: '#fb923c',
    coralC: '#38bdf8',
    sand: '#fef08a',
    ray: '#ccfbf1',
  }),
  Object.freeze({
    id: 'pearl_archipelago',
    name: 'Mother-of-Pearl Reef',
    water: '#0284c7',
    deepWater: '#075985',
    rock: '#244761',
    edge: '#477c9c',
    coralA: '#c084fc',
    coralB: '#fda4af',
    coralC: '#67e8f9',
    sand: '#f5e6c8',
    ray: '#e0f2fe',
  }),
]);

const reefSpecialists=[
  ['lagoon_atoll','manta','Honeyveil Manta','rare','#21758b','#ffd495','#41c6c5','Sails over the sand with rippling wings, filtering the gold dust of lagoon blossoms.'],
  ['staghorn_garden','dancer','Velvet Ribbon Dancer','uncommon','#e34b69','#ffdc88','#ac234d','A scarlet sea slug that undulates like a silk scarf among the staghorns.'],
  ['pearl_archipelago','seadragon','Nacre Leaf Dragon','epic','#9382ed','#fff5df','#67f2cf','Pearlescent fins imitate drifting leaves in the quiet gardens of the pearl reef.'],
].map(([habitat,reefShape,name,rarity,primaryColor,secondaryColor,finColor,lore],i)=>Object.freeze({
  id:'reef_'+reefShape,habitat,reefShape,name,rarity,primaryColor,secondaryColor,finColor,lore,
  zone:1,reefExclusive:true,shape:'oval',eyeColor:'#ffffff',scaleFactor:[1.45,1.18,1.38][i],
  baseValue:[90,40,175][i],baseWeight:[8,1,2][i],sizeRange:[[61,94],[13,21],[26,46]][i],
  movementType:['diagonal_glide','sine_wave','hover'][i],minDepth:1,maxDepth:1000,swimSpeed:.6,wiggleSpeed:2.4,xpMultiplier:1.65
}));

export const CORAL_REEF_CREATURES = Object.freeze([
  ...reefSpecialists,
  Object.freeze({
    id: 'reef_sunburst_trigger',
    name: 'Sunburst Triggerfish',
    zone: 1,
    reefExclusive: true,
    rarity: 'common',
    reefShape: 'triggerfish',
    shape: 'disc',
    scaleFactor: 1.08,
    baseValue: 22,
    baseWeight: 1.4,
    sizeRange: [18, 34],
    primaryColor: '#f59e0b',
    secondaryColor: '#38bdf8',
    finColor: '#fef08a',
    eyeColor: '#ffffff',
    movementType: 'horizontal',
    minDepth: 1,
    maxDepth: 1000,
    swimSpeed: 0.72,
    wiggleSpeed: 3.4,
    xpMultiplier: 1.25,
    lore: 'A bold reef-dweller striped in molten gold and lagoon azure that darts between sun-warmed staghorn arches.',
  }),
  Object.freeze({
    id: 'reef_mandarin_goby',
    name: 'Mandarin Reef Dragonet',
    zone: 1,
    reefExclusive: true,
    rarity: 'uncommon',
    reefShape: 'dragonet',
    shape: 'oval',
    scaleFactor: 1.15,
    baseValue: 40,
    baseWeight: 0.65,
    sizeRange: [12, 24],
    primaryColor: '#2563eb',
    secondaryColor: '#fb923c',
    finColor: '#2dd4bf',
    eyeColor: '#fef08a',
    movementType: 'hover',
    minDepth: 1,
    maxDepth: 1000,
    swimSpeed: 0.56,
    wiggleSpeed: 2.8,
    xpMultiplier: 1.4,
    lore: 'Painted in vibrant cobalt and tangerine calligraphy, hovering delicately above velvet sea anemones.',
  }),
  Object.freeze({
    id: 'reef_jewel_moray',
    name: 'Jewel Reef Moray',
    zone: 1,
    reefExclusive: true,
    rarity: 'rare',
    reefShape: 'moray',
    shape: 'eel',
    scaleFactor: 1.38,
    baseValue: 90,
    baseWeight: 6.2,
    sizeRange: [65, 118],
    primaryColor: '#0284c7',
    secondaryColor: '#facc15',
    finColor: '#67e8f9',
    eyeColor: '#fef08a',
    movementType: 'sine_wave',
    minDepth: 1,
    maxDepth: 1000,
    swimSpeed: 0.68,
    wiggleSpeed: 2.2,
    xpMultiplier: 1.75,
    lore: 'An emerald-and-gold crested moray ribboning smoothly between sunlit coral columns.',
  }),
  Object.freeze({
    id: 'reef_atoll_nautilus',
    name: 'Atoll Gold Nautilus',
    zone: 1,
    reefExclusive: true,
    rarity: 'epic',
    reefShape: 'reef_nautilus',
    shape: 'nautilus',
    scaleFactor: 1.48,
    baseValue: 180,
    baseWeight: 11.5,
    sizeRange: [44, 78],
    primaryColor: '#fb7185',
    secondaryColor: '#fef3c7',
    finColor: '#fbbf24',
    eyeColor: '#0f172a',
    movementType: 'vertical_drift',
    minDepth: 1,
    maxDepth: 1000,
    swimSpeed: 0.48,
    wiggleSpeed: 2.0,
    xpMultiplier: 2.2,
    lore: 'An heirloom reef nautilus carrying bands of pink nacre and sunlit gold filigree across its spiral shell.',
  }),
  Object.freeze({
    id: 'reef_lion_phoenix',
    name: 'Sunfire Lion-Phoenix',
    zone: 1,
    reefExclusive: true,
    isMythic: true,
    rarity: 'legendary',
    reefShape: 'lion_phoenix',
    shape: 'disc',
    scaleFactor: 2.15,
    baseValue: 2900,
    baseWeight: 32.0,
    sizeRange: [115, 195],
    primaryColor: '#f43f5e',
    secondaryColor: '#fde047',
    finColor: '#fb923c',
    eyeColor: '#ffffff',
    movementType: 'diagonal_glide',
    minDepth: 1,
    maxDepth: 1000,
    swimSpeed: 0.78,
    wiggleSpeed: 2.6,
    xpMultiplier: 3.1,
    evasion: { type: 'dash', cooldown: 2.2, speedMult: 3.0, label: 'SUNFIRE SURGE!' },
    lore: 'A legendary plumage-finned sovereign of sunlit coral reefs whose feathered spines scatter ribbons of amber light.',
  }),
]);

export const CORAL_REEF_CREATURES_BY_ID = Object.freeze(
  Object.fromEntries(CORAL_REEF_CREATURES.map(s => [s.id, s]))
);

export const BLOOM_TREASURES = Object.freeze([
  ['lagoon_atoll','reef_solar_brooch','Sunbeam Filigree Brooch','#ffb941'],
  ['staghorn_garden','reef_rose_crown','Staghorn Circlet','#ff9081'],
  ['pearl_archipelago','reef_nacre_lyre','Mother-of-Pearl Lyre','#aab7ff'],
].map(([habitat,id,name,color])=>Object.freeze({habitat,id,name,color,glow:'#fff0be',category:'treasure',zone:1,value:620,rarity:'epic'})));

export const CORAL_REEF_LOOT = Object.freeze([
  Object.freeze({ id: 'reef_conch_pearl', name: 'Golden Conch Pearl', category: 'treasure', zone: 1, value: 160, rarity: 'uncommon', color: '#fef08a', glow: '#fde047' }),
  Object.freeze({ id: 'reef_coral_comb', name: 'Carved Coral Haircomb', category: 'treasure', zone: 1, value: 290, rarity: 'rare', color: '#fb7185', glow: '#fda4af' }),
  Object.freeze({ id: 'reef_brass_astrolabe', name: 'Atoll Brass Compass', category: 'treasure', zone: 1, value: 520, rarity: 'epic', color: '#f59e0b', glow: '#fef08a' }),
  Object.freeze({ id: 'reef_sun_amber', name: 'Sunlit Ambergris Sphere', category: 'treasure', zone: 1, value: 890, rarity: 'legendary', color: '#fb923c', glow: '#fde68a' }),
]);

export function coralReefRandom(seed = 1) {
  let t = (seed >>> 0) || 1;
  return () => {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeCoralReefState(raw, fallbackSeed = 23) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const seed = Number.isFinite(src.seed) && src.seed > 0 ? (src.seed >>> 0) : ((fallbackSeed >>> 0) || 23);
  const serial = Number.isFinite(src.serial) && src.serial >= 0 ? Math.floor(src.serial) : 0;
  const visits = Number.isFinite(src.visits) && src.visits >= 0 ? Math.floor(src.visits) : 0;
  return { seed, serial, visits };
}

export function reefBlend(reef,y){
 const length=reef.bottomY-reef.topY;
 const u=clamp(Math.min(y-reef.topY,reef.bottomY-y)/Math.min(480,length*.24),0,1);
 return u*u*(3-2*u);
}
export function coralReefBounds(reef, y) {
  if (!reef || !Array.isArray(reef.knots) || !reef.knots.length) {
    return { left: 0, right: reef?.width || 1200 };
  }
  const u = clamp((y - reef.topY) / Math.max(1, reef.bottomY - reef.topY), 0, 1);
  const f = u * (reef.knots.length - 1);
  const i = Math.min(reef.knots.length - 2, Math.floor(f));
  const t = f - i;
  const a = reef.knots[i], b = reef.knots[i + 1];
  const left = reef.width * (a.left + (b.left - a.left) * t);
  const right = reef.width * (a.right + (b.right - a.right) * t);
  const mix=reefBlend(reef,y);
  return {left:left*mix,right:reef.width-(reef.width-right)*mix};
}

export function inCoralReefWater(reef, x, y, pad = 10) {
  if (!reef || y < reef.topY || y > reef.bottomY) return false;
  const { left, right } = coralReefBounds(reef, y);
  return x >= left + pad && x <= right - pad;
}

export function constrainCoralReefHook(reef, hook) {
  if (!reef || !hook || hook.y <= reef.topY || hook.y >= reef.bottomY) return;
  const { left, right } = coralReefBounds(reef, hook.y);
  const minX = left + 12;
  const maxX = right - 12;
  if (minX >= maxX) return;
  if (hook.x < minX) {
    hook.x = minX;
    hook.vx = Math.max(0, hook.vx || 0);
  } else if (hook.x > maxX) {
    hook.x = maxX;
    hook.vx = Math.min(0, hook.vx || 0);
  }
  hook.targetX = clamp(hook.targetX ?? hook.x, minX, maxX);
}

export function generateCoralReef(seed, { width = 1280, surfaceY = 220, lineDepth = 60, seaId = 1, avoidRange = null } = {}) {
  const rng = coralReefRandom(seed);
  const safeWidth = Math.max(260, width);
  const activeDepth = clamp(lineDepth || 60, 18, 3000);
  // Coral reefs span depths between 1m and 1,000m (inclusive).
  const ceilingEndM = Math.min(1000, Math.max(16, activeDepth - 3));
  let windowMinM = 1;
  let windowMaxM = ceilingEndM;

  if (avoidRange && Number.isFinite(avoidRange.topY) && Number.isFinite(avoidRange.bottomY)) {
    const caveTopM = (avoidRange.topY - surfaceY) / 15;
    const caveBottomM = (avoidRange.bottomY - surfaceY) / 15;
    const aboveSpan = caveTopM - 10 - windowMinM;
    const belowSpan = windowMaxM - (caveBottomM + 10);
    if (aboveSpan >= 20 && (belowSpan < 20 || rng() < 0.72)) {
      windowMaxM = Math.min(1000, Math.floor(caveTopM - 8));
    } else if (belowSpan >= 20) {
      windowMinM = Math.max(1, Math.ceil(caveBottomM + 8));
    }
  }

  const totalAvail = Math.max(10, windowMaxM - windowMinM);
  const minSpan = Math.min(totalAvail, Math.max(32, Math.round(totalAvail * (totalAvail <= 60 ? .70 : .38))));
  const maxSpan = Math.min(totalAvail, Math.max(minSpan + 4, totalAvail <= 60 ? totalAvail : Math.min(520, Math.round(totalAvail * .74))));
  const spanM = Math.round(minSpan + rng() * Math.max(0, maxSpan - minSpan));
  const maxTopM = Math.max(windowMinM, windowMaxM - spanM);
  const topM = clamp(Math.round((windowMinM + rng() * Math.max(0, maxTopM - windowMinM)) * 10) / 10, 1, 985);
  const bottomM = clamp(Math.round((topM + spanM) * 10) / 10, topM + 10, 1000);

  const style = CORAL_REEF_STYLES[Math.floor(rng() * CORAL_REEF_STYLES.length)] || CORAL_REEF_STYLES[0];
  const horizBias = (rng() * 2 - 1) * 0.1;

  const reef = {
    version: 1,
    seed: seed >>> 0,
    seaId: seaId || 1,
    width: safeWidth,
    lineDepth: activeDepth,
    topMeters: topM,
    bottomMeters: bottomM,
    topY: surfaceY + topM * 15,
    bottomY: surfaceY + bottomM * 15,
    style,
    horizBias,
    knots: [],
    corals: [],
    anemones: [],
    currents: [],
    fish: [],
    treasures: [],
    urchins: [],
    clamSpot: null,
  };

  const height = reef.bottomY - reef.topY;
  const count = clamp(Math.ceil(height / 140), 5, 18);
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1);
    const envelope = Math.sin(u * Math.PI);
    const sway = (horizBias + Math.sin(u * Math.PI * 2 + rng() * 1.4) * 0.045) * envelope;
    const minOpen = 0.68 + rng() * 0.07; // >= 66% open central lagoon channel
    const maxWall = 1 - minOpen;
    let left = clamp((0.06 + rng() * 0.06) * envelope + sway, 0.02 * envelope, maxWall * 0.82 * envelope);
    let rightOffset = clamp(maxWall * envelope - left, 0.02 * envelope, maxWall * 0.82 * envelope);
    let right = 1 - rightOffset;
    if (right - left < 0.66) {
      const center = clamp((left + right) / 2, 0.35, 0.65);
      left = center - 0.335;
      right = center + 0.335;
    }
    reef.knots.push({ left: clamp(left, 0, 0.33), right: clamp(right, 0.67, 1) });
  }

  const point = (t, fraction, pad = 28) => {
    const y = reef.topY + height * t;
    const b = coralReefBounds(reef, y);
    return { x: b.left + pad + Math.max(0, b.right - b.left - pad * 2) * fraction, y };
  };

  // Decorative Coral Ledges & Swaying Anemone Clusters along walls
  const coralCount = clamp(Math.ceil(height / 170), 3, 16);
  const coralKinds = ['staghorn', 'brain', 'sea_fan', 'tube_sponge', 'anemone'];
  for (let i = 0; i < coralCount; i++) {
    const side = i % 2 ? 'right' : 'left';
    const pt = point(0.08 + ((i + 0.5) / coralCount) * 0.84, side === 'left' ? 0 : 1, 6);
    const kind = coralKinds[(i + Math.floor(rng() * coralKinds.length)) % coralKinds.length];
    reef.corals.push({
      ...pt,
      side,
      kind,
      size: 20 + rng() * 18,
      color: [style.coralA, style.coralB, style.coralC][i % 3],
      phase: rng() * 6.28,
    });
  }

  // Unique Environmental Feature: Warm Updraft Anemone Currents (buoy upward ascent!)
  const currentCount = clamp(Math.floor(height / 500) + 1, 1, 9);
  for (let i = 0; i < currentCount; i++) {
    const tCenter = 0.25 + ((i + 0.5) / currentCount) * 0.55;
    const pt = point(tCenter, 0.22 + rng() * 0.56, 48);
    reef.currents.push({
      x: pt.x,
      y: pt.y,
      width: 48 + rng() * 18,
      height: clamp(height * 0.34, 110, 230),
      phase: rng() * 6.28,
    });
  }

  // Unique Coral Reef Fish + occasional Legendary Sunfire Lion-Phoenix
  const fishCount = clamp(Math.round(height / 220), 5, 26);
  const commonPool = CORAL_REEF_CREATURES.filter(c => !c.isMythic&&!c.habitat);
  const mythic = CORAL_REEF_CREATURES.find(c => c.isMythic);
  const weights = { common: 12, uncommon: 7, rare: 2.6, epic: 1.0 };
  let spawnedMythic = false;
  for (let i = 0; i < fishCount; i++) {
    let sp;
    if(i===0 && rng()<.65){
      sp=reefSpecialists.find(f=>f.habitat===style.id);
    }else if (!spawnedMythic && mythic && i === fishCount - 1 && rng() < 0.01) {
      sp = mythic;
      spawnedMythic = true;
    } else {
      const totalW = commonPool.reduce((sum, f) => sum + (weights[f.rarity] || 1), 0);
      let r = rng() * totalW;
      sp = commonPool.find(f => (r -= (weights[f.rarity] || 1)) <= 0) || commonPool[0];
    }
    reef.fish.push({
      ...point(0.1 + ((i + 0.35 + rng() * 0.45) / fishCount) * 0.8, 0.16 + rng() * 0.68),
      speciesId: sp.id,
      phase: rng() * 6.28,
    });
  }

  // Unique Coral Reef Loot floating gently near terraces
  const treasureCount = clamp(Math.floor(height / 520) + 2, 2, 9);
  for (let i = 0; i < treasureCount; i++) {
    const item = CORAL_REEF_LOOT[(i + Math.floor(rng() * CORAL_REEF_LOOT.length)) % CORAL_REEF_LOOT.length];
    const sideFrac = i % 2 === 0 ? (0.14 + rng() * 0.14) : (0.72 + rng() * 0.14);
    reef.treasures.push({
      ...point(0.18 + ((i + 0.5) / treasureCount) * 0.66, sideFrac, 22),
      item,
    });
  }

  // Giant Reef Pearl Clam interactive harvest node
  const clamSide = rng() < 0.5 ? 'left' : 'right';
  const clamPt = point(0.52 + (rng() - 0.5) * 0.16, clamSide === 'left' ? 0.08 : 0.92, 16);
  reef.clamSpot = { ...clamPt, side: clamSide, phase: rng() * 6.28, gold: Math.round(140 + rng() * 220) };

  // Spiny Reef Sea-Urchins anchored along outer shelves (clear of center drop line)
  const urchinCount = clamp(Math.floor(height / 530) + 1, 1, 9);
  const centerKeepout = Math.min(88, Math.max(50, Math.round(safeWidth * 0.22)));
  for (let i = 0; i < urchinCount; i++) {
    const side = i % 2 ? 'right' : 'left';
    const y = reef.topY + height * (0.24 + ((i + 0.5) / urchinCount) * 0.58);
    const b = coralReefBounds(reef, y);
    let ux = side === 'left' ? b.left + 18 : b.right - 18;
    if (Math.abs(ux - safeWidth * 0.5) < centerKeepout) {
      ux = side === 'left' ? Math.max(12, safeWidth * 0.5 - centerKeepout) : Math.min(safeWidth - 12, safeWidth * 0.5 + centerKeepout);
    }
    reef.urchins.push({ x: ux, y, side, radius: 18, phase: rng() * 6.28 });
  }

  // Touching both sun polyps in a single dive releases the local heirloom.
  reef.blooms=[point(.18,.32),point(.78,.68)];
  return reef;
}
