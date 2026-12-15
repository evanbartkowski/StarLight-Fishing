// ShopBlessings.js — Rotating Temporary Blessings catalog, 12-hour rotation engine,
// dynamic level/realm price scaling, purchase-limit validation, and HUD formatting.

export const BLESSING_ROTATION_MS = 12 * 60 * 60 * 1000; // 12 hours

export const BLESSING_RARITIES = Object.freeze({
  rare: Object.freeze({
    id: 'rare',
    label: 'Rare',
    accent: '#38bdf8',
    glow: '#7dd3fc',
    bg: 'linear-gradient(150deg, #102a42, #0b1c30)',
    priceMult: 1.0,
    weight: 1.0,
  }),
  epic: Object.freeze({
    id: 'epic',
    label: 'Epic',
    accent: '#c084fc',
    glow: '#e9d5ff',
    bg: 'linear-gradient(150deg, #211942, #121530)',
    priceMult: 1.22,
    weight: 0.78,
  }),
  legendary: Object.freeze({
    id: 'legendary',
    label: 'Legendary',
    accent: '#fbbf24',
    glow: '#fef08a',
    bg: 'linear-gradient(150deg, #332415, #17182a)',
    priceMult: 1.52,
    weight: 0.45,
  }),
  mythic: Object.freeze({
    id: 'mythic',
    label: 'Mythic',
    accent: '#f472b6',
    glow: '#a5f3fc',
    bg: 'linear-gradient(150deg, #2d1636, #13253b 62%, #1d1438)',
    priceMult: 1.95,
    weight: 0.24,
  }),
});

export const TEMPORARY_BLESSINGS = Object.freeze([
  Object.freeze({
    id: 'chromatic_tide',
    name: 'Prismatic Mutagen Blessing',
    rarity: 'rare',
    reqLevel: 1,
    durationMs: 12 * 60 * 1000,
    maxPurchases: 3,
    costFactor: 0.56,
    icon: 'mutagen',
    shortLabel: 'Prismatic Tide',
    lore: 'Mutated currents ripple across every depth band, waking rare fin pigments.',
    effects: Object.freeze([
      '+85% Gold, Bioluminescent & Albino mutation rate',
      '+6% Rare Visual Trait rate (Crystal, Gilded, Starforged)',
      '+4% Weather Aberration encounter rate',
    ]),
    summary: 'Significantly increases mutated, rare-trait & aberrant fish spawns for 12m.',
  }),
  Object.freeze({
    id: 'sunken_fortune',
    name: "Sunken Explorer's Charter",
    rarity: 'rare',
    reqLevel: 1,
    durationMs: 12 * 60 * 1000,
    maxPurchases: 3,
    costFactor: 0.62,
    icon: 'compass',
    shortLabel: "Explorer's Charter",
    lore: 'Pinpoints lost coffers, fossil seams, and sunken crates hidden in reef silt.',
    effects: Object.freeze([
      '+45% Underwater Treasure discovery rate',
      '+30% Mystery Crate drop multiplier',
      '+35% Fossil & Ancient Relic discovery chance',
    ]),
    summary: '+45% Treasures, +30% Crates & +35% Fossils/Relics across all dives for 12m.',
  }),
  Object.freeze({
    id: 'scholars_astrolabe',
    name: "Tidal Scholar's Astrolabe",
    rarity: 'rare',
    reqLevel: 1,
    durationMs: 15 * 60 * 1000,
    maxPurchases: 3,
    costFactor: 0.58,
    icon: 'astrolabe',
    shortLabel: '+45% XP Insight',
    lore: 'Turns every cast, catch, and salvaged specimen into lasting mariner mastery.',
    effects: Object.freeze([
      '+45% Captain XP earned from catches & salvage',
      '+15% Dive depth exploration XP bonus',
    ]),
    summary: 'Grants +45% bonus Captain Experience from fishing and quests for 15m.',
  }),
  Object.freeze({
    id: 'ironclad_bulwark',
    name: 'Abyssal Aegis Charm',
    rarity: 'rare',
    reqLevel: 4,
    durationMs: 12 * 60 * 1000,
    maxPurchases: 2,
    costFactor: 0.66,
    icon: 'shield',
    shortLabel: 'Abyssal Aegis',
    lore: 'Weaves woven ironlight around the hook to turn aside reefs and stings.',
    effects: Object.freeze([
      '45% chance per hazard impact to deflect without shield loss',
      'Heavy 2-shield impacts reduced to 1 shield cost',
      '55% lower chance to lose fish on unprotected hits',
    ]),
    summary: 'Reduces obstacle damage, softens heavy hits & protects catches for 12m.',
  }),
  Object.freeze({
    id: 'companions_bounty',
    name: "Familiar's Golden Favor",
    rarity: 'epic',
    reqLevel: 6,
    durationMs: 18 * 60 * 1000,
    maxPurchases: 2,
    costFactor: 0.88,
    icon: 'crown_paw',
    shortLabel: '2x Companion Gifts',
    lore: 'Calls fortune to your crewmates—Angela, Evan, and your bonded companion.',
    effects: Object.freeze([
      '2x Gold & Treasure value from Angela & Evan deliveries',
      'Extra Starlight Gem on companion gem finds & faster checks',
      '+100% Bonus gold payout on Bonded Companion discoveries',
    ]),
    summary: 'Doubles companion gift gold rewards & boosts gem/treasure finds for 18m.',
  }),
  Object.freeze({
    id: 'gilded_midas_wake',
    name: 'Gilded Wake Incantation',
    rarity: 'epic',
    reqLevel: 8,
    durationMs: 15 * 60 * 1000,
    maxPurchases: 2,
    costFactor: 0.96,
    icon: 'sun_coin',
    shortLabel: '+45% Gold',
    lore: 'Laces your haul net with solstice filigree so every catch glitters.',
    effects: Object.freeze([
      '+45% Gold earned when selling caught fish & treasures',
      'Stacks cleanly alongside rods, companions & realm perks',
    ]),
    summary: 'Boosts Gold earned from fish and treasure sales by +45% for 15m.',
  }),
  Object.freeze({
    id: 'cavern_beacon',
    name: 'Deep Cavern Resonance',
    rarity: 'epic',
    reqLevel: 12,
    durationMs: 15 * 60 * 1000,
    maxPurchases: 2,
    costFactor: 1.06,
    icon: 'cavern',
    shortLabel: 'Cavern Beacon',
    lore: 'Sends resonant chimes down to secret sea grottos and coral sanctuaries.',
    effects: Object.freeze([
      '70% chance to spawn an explorable Sea Cavern on eligible dives',
      '65% Coral Reef Sanctuary spawn chance in Dawnkissed Shores',
      'Overrides cavern cooldown between consecutive dives',
    ]),
    summary: 'Dramatically increases Sea Cavern & Coral Reef discoveries for 15m.',
  }),
  Object.freeze({
    id: 'abyssal_alchemy',
    name: 'Tide-Transmutation Phial',
    rarity: 'epic',
    reqLevel: 16,
    durationMs: 14 * 60 * 1000,
    maxPurchases: 2,
    costFactor: 1.15,
    icon: 'alchemy',
    shortLabel: 'Tide Alchemy',
    lore: 'Alchemical brine transforms ordinary catches into rare mutations mid-reel.',
    effects: Object.freeze([
      '12% chance per ordinary fish caught to transmute mid-reel (Gold/Glow/Albino)',
      '+8% Aberration spawn chance across all realms regardless of weather',
      '+25% Sell value multiplier on mutated catches',
    ]),
    summary: 'Unique: Transmutes ordinary fish mid-reel & awakens weatherless Aberrations for 14m.',
  }),
  Object.freeze({
    id: 'leviathan_lure',
    name: 'Apex Tidecaller Horn',
    rarity: 'legendary',
    reqLevel: 20,
    durationMs: 15 * 60 * 1000,
    maxPurchases: 1,
    costFactor: 1.48,
    icon: 'leviathan',
    shortLabel: 'Apex Tidecaller',
    lore: 'Carved from a kraken spire to summon crowned titans from the abyss.',
    effects: Object.freeze([
      '+85% Legendary luck weight & higher deep apex spawn odds',
      '1.75x Mythic encounter rate during eligible conditions',
      '+50% Shiny creature appearance rate',
    ]),
    summary: 'Strongly elevates Legendary, Mythic & Shiny encounter rates for 15m.',
  }),
  Object.freeze({
    id: 'phantom_net',
    name: 'Spectral Twin-Line',
    rarity: 'legendary',
    reqLevel: 26,
    durationMs: 12 * 60 * 1000,
    maxPurchases: 1,
    costFactor: 1.62,
    icon: 'spectral_net',
    shortLabel: 'Spectral Twin-Line',
    lore: 'A ghostly silver filament mirrors every third landed catch beside your hook.',
    effects: Object.freeze([
      'Unique: Every 3rd fish caught spawns a free Spectral Twin beyond capacity',
      '80% Thief Fish ambush & theft resistance',
    ]),
    summary: 'Unique: Every 3rd catch spawns a duplicate Spectral Twin + fends off thieves for 12m.',
  }),
  Object.freeze({
    id: 'astral_confluence',
    name: 'Celestial Confluence',
    rarity: 'mythic',
    reqLevel: 35,
    durationMs: 10 * 60 * 1000,
    maxPurchases: 1,
    costFactor: 2.15,
    icon: 'orrery',
    shortLabel: 'Celestial Confluence',
    lore: 'All seven constellations align overhead, blessing every cast with star-mantles.',
    effects: Object.freeze([
      'Unique: 10% chance any caught fish awakens as Celestial (2x value)',
      '+2 Bonus tackle capacity & +60% Legendary luck lift',
      '+30% Bonus Gold & +30% Bonus Captain XP',
    ]),
    summary: 'Mythic Synergy: 10% Celestial catch chance, +2 Capacity, +30% Gold & XP for 10m.',
  }),
  Object.freeze({
    id: 'chronos_prism',
    name: 'Hourglass of Infinite Flow',
    rarity: 'mythic',
    reqLevel: 45,
    durationMs: 10 * 60 * 1000,
    maxPurchases: 1,
    costFactor: 2.50,
    icon: 'chronos',
    shortLabel: 'Infinite Flow',
    lore: 'Freezes hazard chaos in amber while gems crystallize around sunken relics.',
    effects: Object.freeze([
      'Unique: Obstacles NEVER knock hooked fish off your line (0% catch loss)',
      '15% chance per Treasure/Relic catch to grant +1 Starlight Gem',
      '+25% Reel Winch speed, +25% Agility & 95% Cavern/Reef discovery rate',
    ]),
    summary: 'Mythic Relic: Zero fish loss on hits, +25% Speed/Agility & Gem strikes on treasure for 10m.',
  }),
]);

export const BLESSING_BY_ID = Object.freeze(
  Object.fromEntries(TEMPORARY_BLESSINGS.map(b => [b.id, b]))
);

export const ALL_BLESSING_IDS = Object.freeze(TEMPORARY_BLESSINGS.map(b => b.id));

function xorshift32(seed) {
  let s = (Number(seed) || 0x9e3779b9) >>> 0;
  if (!s) s = 0x9e3779b9;
  return () => {
    s ^= (s << 13) >>> 0;
    s ^= (s >>> 17) >>> 0;
    s ^= (s << 5) >>> 0;
    return (s >>> 0) / 4294967296;
  };
}

function hashSeed(salt, index) {
  let h = ((Number(salt) || 1) ^ Math.imul((index | 0) + 1, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0xc2b2ae35) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0x27d4eb2f) >>> 0;
  return (h ^ (h >>> 16)) >>> 0 || 1;
}

export function computeBlessingPrice(blessingOrId, state = {}) {
  const b = typeof blessingOrId === 'string' ? BLESSING_BY_ID[blessingOrId] : blessingOrId;
  if (!b) return 0;
  const level = Math.max(1, Math.min(150, Math.floor(Number(state?.level) || 1)));
  const unlockedSeas = Array.isArray(state?.unlockedSeas) ? state.unlockedSeas : [1];
  const realmCount = Math.max(1, Math.min(7, new Set(unlockedSeas.filter(n => Number.isInteger(n) && n >= 1 && n <= 7)).size || 1));
  const levelAnchor = 750 + level * 220 + Math.pow(level, 1.92) * 32;
  const realmMult = 1 + (realmCount - 1) * 0.28;
  const rarityMult = BLESSING_RARITIES[b.rarity]?.priceMult || 1.0;
  const raw = levelAnchor * realmMult * rarityMult * (b.costFactor || 1);
  if (raw < 10000) return Math.max(150, Math.round(raw / 50) * 50);
  if (raw < 100000) return Math.round(raw / 250) * 250;
  return Math.round(raw / 1000) * 1000;
}

export function getRotationIndex(now = Date.now()) {
  return Math.max(0, Math.floor(Math.max(0, Number(now) || 0) / BLESSING_ROTATION_MS));
}

export function getRotationWindow(rotationIndex) {
  const idx = Math.max(0, Math.floor(Number(rotationIndex) || 0));
  return {
    rotationIndex: idx,
    startsAt: idx * BLESSING_ROTATION_MS,
    endsAt: (idx + 1) * BLESSING_ROTATION_MS,
  };
}

function pickWeightedBlessing(pool, rng, pickedIds) {
  const candidates = pool.filter(b => !pickedIds.has(b.id));
  if (!candidates.length) return null;
  const weights = candidates.map(b => Math.max(0.05, BLESSING_RARITIES[b.rarity]?.weight || 0.5));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

export function generateRotationOfferIds(salt, rotationIndex, level = 1) {
  const rng = xorshift32(hashSeed(salt, rotationIndex));
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  const eligible = TEMPORARY_BLESSINGS.filter(b => b.reqLevel <= lvl);
  const upcoming = TEMPORARY_BLESSINGS.filter(b => b.reqLevel > lvl && b.reqLevel <= Math.max(16, lvl + 14));
  const targetCount = lvl >= 8 ? (rng() < 0.72 ? 4 : 3) : 3;
  const picked = [];
  const pickedIds = new Set();

  // Always guarantee at least 2 unlocked blessings so players never face an empty/locked shop
  const unlockedPool = eligible.length ? eligible : TEMPORARY_BLESSINGS.filter(b => b.reqLevel <= 1);
  for (let i = 0; i < Math.min(2, targetCount); i++) {
    const pick = pickWeightedBlessing(unlockedPool, rng, pickedIds);
    if (pick) { picked.push(pick); pickedIds.add(pick.id); }
  }

  // Mix remaining slots across unlocked blessings and occasional aspirational next-level preview
  const previewIncluded = upcoming.length > 0 && rng() < 0.45 && picked.length < targetCount - 1;
  while (picked.length < targetCount) {
    if (previewIncluded && picked.length === targetCount - 1) {
      const nextUnlock = pickWeightedBlessing(upcoming, rng, pickedIds);
      if (nextUnlock) { picked.push(nextUnlock); pickedIds.add(nextUnlock.id); continue; }
    }
    const pool = unlockedPool.filter(b => !pickedIds.has(b.id));
    const fallbackPool = pool.length ? pool : TEMPORARY_BLESSINGS.filter(b => b.reqLevel <= lvl + 20 && !pickedIds.has(b.id));
    const pick = pickWeightedBlessing(fallbackPool.length ? fallbackPool : TEMPORARY_BLESSINGS, rng, pickedIds);
    if (!pick) break;
    picked.push(pick);
    pickedIds.add(pick.id);
  }

  const rarityOrder = { mythic: 0, legendary: 1, epic: 2, rare: 3 };
  return picked
    .sort((a, b) => (rarityOrder[a.rarity] ?? 9) - (rarityOrder[b.rarity] ?? 9) || a.reqLevel - b.reqLevel)
    .map(b => b.id);
}

export function syncBlessingRotation(rawState, playerData = {}, now = Date.now()) {
  const safeNow = Math.max(0, Number(now) || Date.now());
  const prev = rawState && typeof rawState === 'object' ? rawState : {};
  const fallbackSalt = (Number(prev.salt) || ((safeNow ^ 0x4f1bbcdc) >>> 0)) || 13371337;
  // Monotonic timestamp floor prevents rolling device clock backwards to exploit prior rotations
  const lastTimestamp = Math.max(Number(prev.lastTimestamp) || 0, safeNow);
  const currentRotation = getRotationIndex(lastTimestamp);
  const storedRotation = Number.isInteger(prev.rotationIndex) ? prev.rotationIndex : -1;
  const level = Math.max(1, Math.floor(Number(playerData?.level) || 1));

  let state;
  let rotated = false;
  if (storedRotation !== currentRotation || !Array.isArray(prev.offerIds) || prev.offerIds.length < 3 || prev.offerIds.some(id => !BLESSING_BY_ID[id])) {
    const activeRotation = Math.max(storedRotation, currentRotation);
    const offerIds = generateRotationOfferIds(fallbackSalt, activeRotation, level);
    state = {
      salt: fallbackSalt >>> 0,
      rotationIndex: activeRotation,
      offerIds,
      purchased: {},
      lastTimestamp,
    };
    rotated = storedRotation !== -1;
  } else {
    const cleanPurchased = {};
    for (const id of prev.offerIds) {
      const b = BLESSING_BY_ID[id];
      const count = Math.max(0, Math.min(b?.maxPurchases || 3, Math.floor(Number(prev.purchased?.[id]) || 0)));
      if (count > 0) cleanPurchased[id] = count;
    }
    state = {
      salt: prev.salt >>> 0,
      rotationIndex: storedRotation,
      offerIds: [...prev.offerIds],
      purchased: cleanPurchased,
      lastTimestamp,
    };
  }

  const window = getRotationWindow(state.rotationIndex);
  const offers = state.offerIds.map(id => {
    const blessing = BLESSING_BY_ID[id];
    const bought = state.purchased[id] || 0;
    const remaining = Math.max(0, blessing.maxPurchases - bought);
    const price = computeBlessingPrice(blessing, playerData);
    const unlocked = level >= blessing.reqLevel;
    return {
      ...blessing,
      rarityMeta: BLESSING_RARITIES[blessing.rarity],
      price,
      bought,
      remaining,
      unlocked,
      soldOut: remaining <= 0,
      rotationIndex: state.rotationIndex,
    };
  });

  return {
    state,
    offers,
    rotated,
    rotationIndex: state.rotationIndex,
    startsAt: window.startsAt,
    endsAt: window.endsAt,
    remainingMs: Math.max(0, window.endsAt - safeNow),
  };
}

export function purchaseShopBlessing(saveData, blessingId, now = Date.now()) {
  if (!saveData || typeof saveData !== 'object') return { ok: false, reason: 'invalid-save' };
  const blessing = BLESSING_BY_ID[blessingId];
  if (!blessing) return { ok: false, reason: 'unknown-blessing' };

  const sync = syncBlessingRotation(saveData.shopBlessings, saveData, now);
  saveData.shopBlessings = sync.state;
  const offer = sync.offers.find(o => o.id === blessingId);
  if (!offer) return { ok: false, reason: 'not-in-rotation' };
  if (!offer.unlocked) return { ok: false, reason: 'level-locked', reqLevel: blessing.reqLevel };
  if (offer.soldOut || offer.remaining <= 0) return { ok: false, reason: 'limit-reached' };

  const coins = Number(saveData.coins) || 0;
  if (coins < offer.price) return { ok: false, reason: 'insufficient-gold', needed: offer.price - coins, price: offer.price };

  const safeNow = Math.max(now, sync.state.lastTimestamp || 0);
  saveData.coins = Math.max(0, coins - offer.price);
  saveData.shopBlessings.purchased[blessingId] = (saveData.shopBlessings.purchased[blessingId] || 0) + 1;
  saveData.shopBlessings.lastTimestamp = safeNow;
  saveData.buffs ||= {};
  const existing = Number(saveData.buffs[blessingId]) || 0;
  saveData.buffs[blessingId] = Math.max(safeNow, existing) + blessing.durationMs;

  return {
    ok: true,
    blessing,
    price: offer.price,
    remainingPurchases: Math.max(0, blessing.maxPurchases - saveData.shopBlessings.purchased[blessingId]),
    expiresAt: saveData.buffs[blessingId],
    rotationEndsAt: sync.endsAt,
  };
}

export function activeShopBlessings(buffs = {}, now = Date.now()) {
  const active = [];
  for (const b of TEMPORARY_BLESSINGS) {
    const exp = Number(buffs?.[b.id]) || 0;
    if (exp > now) {
      active.push({
        ...b,
        rarityMeta: BLESSING_RARITIES[b.rarity],
        expiresAt: exp,
        remainingSeconds: Math.max(0, Math.ceil((exp - now) / 1000)),
      });
    }
  }
  return active;
}

export function formatBlessingDuration(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}
