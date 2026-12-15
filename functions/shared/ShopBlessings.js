// ShopBlessings.js — Rotating Temporary Blessings catalog, 12-hour rotation engine,
// 5 rarity tiers (Common..Legendary), per-rotation randomized market pricing, level/realm scaling,
// purchase-limit validation, and HUD formatting.

export const BLESSING_ROTATION_MS = 12 * 60 * 60 * 1000; // 12 hours

export const BLESSING_RARITIES = Object.freeze({
  common: Object.freeze({
    id: 'common',
    label: 'Common',
    accent: '#94c5e8',
    glow: '#e0f2fe',
    bg: 'radial-gradient(circle at 85% 15%, #38bdf818, transparent 52%), linear-gradient(152deg, #162a3e, #0d1b2c)',
    priceMult: 0.72,
    weight: 1.35,
  }),
  uncommon: Object.freeze({
    id: 'uncommon',
    label: 'Uncommon',
    accent: '#34d399',
    glow: '#a7f3d0',
    bg: 'radial-gradient(circle at 85% 15%, #34d39920, transparent 52%), linear-gradient(152deg, #11332c, #0c1d25)',
    priceMult: 0.96,
    weight: 1.12,
  }),
  rare: Object.freeze({
    id: 'rare',
    label: 'Rare',
    accent: '#38bdf8',
    glow: '#bae6fd',
    bg: 'radial-gradient(circle at 82% 16%, #38bdf826, transparent 54%), linear-gradient(152deg, #102d4a, #0a1c33)',
    priceMult: 1.24,
    weight: 0.86,
  }),
  epic: Object.freeze({
    id: 'epic',
    label: 'Epic',
    accent: '#c084fc',
    glow: '#f3e8ff',
    bg: 'radial-gradient(circle at 82% 16%, #c084fc29, transparent 54%), linear-gradient(152deg, #251748, #121530)',
    priceMult: 1.58,
    weight: 0.56,
  }),
  legendary: Object.freeze({
    id: 'legendary',
    label: 'Legendary',
    accent: '#fbbf24',
    glow: '#fef08a',
    bg: 'radial-gradient(circle at 82% 16%, #fbbf2430, transparent 50%), radial-gradient(circle at 18% 84%, #f472b61c, transparent 50%), linear-gradient(152deg, #3b2410, #1c1831 60%, #10243a)',
    priceMult: 2.05,
    weight: 0.28,
  }),
});

export const TEMPORARY_BLESSINGS = Object.freeze([
  // --- COMMON (longer steady utility charms, generous stock, affordable baseline) ---
  Object.freeze({
    id: 'lantern_wick',
    name: 'Luminous Lantern Oil',
    rarity: 'common',
    reqLevel: 1,
    durationMs: 10 * 60 * 1000,
    maxPurchases: 4,
    costFactor: 0.44,
    icon: 'lantern',
    shortLabel: '+25% Lantern & Gold',
    lore: 'Filtered star-wax burns steady through murky currents, guiding extra coin to the net.',
    effects: Object.freeze([
      '+25% Abyssal Lantern illumination radius',
      '+15% Bonus Gold earned when selling catches',
    ]),
    summary: 'Widens underwater lantern visibility by +25% and grants +15% sale Gold for 10m.',
  }),
  Object.freeze({
    id: 'calm_current',
    name: 'Steadying Tide Knot',
    rarity: 'common',
    reqLevel: 1,
    durationMs: 8 * 60 * 1000,
    maxPurchases: 4,
    costFactor: 0.46,
    icon: 'wave_knot',
    shortLabel: '+15% Reel & Agility',
    lore: 'An old harbor splice that keeps the line supple and agile around shoal rocks.',
    effects: Object.freeze([
      '+15% Reel Winch speed & +15% Hook Agility',
      '+10% Obstacle knockback resistance',
    ]),
    summary: 'Improves hook agility, winch recovery speed, and hazard stability for 8m.',
  }),
  Object.freeze({
    id: 'scholars_astrolabe',
    name: "Tidal Scholar's Astrolabe",
    rarity: 'common',
    reqLevel: 1,
    durationMs: 8 * 60 * 1000,
    maxPurchases: 3,
    costFactor: 0.52,
    icon: 'astrolabe',
    shortLabel: '+40% XP Insight',
    lore: 'Turns every cast, catch, and salvaged specimen into lasting mariner mastery.',
    effects: Object.freeze([
      '+40% Captain XP earned from catches & salvage',
      '+15% Dive depth exploration XP bonus',
    ]),
    summary: 'Grants +40% bonus Captain Experience from fishing and depth dives for 8m.',
  }),

  // --- UNCOMMON (6–7 minute versatile buffs) ---
  Object.freeze({
    id: 'tidal_drift_charter',
    name: "Drifter's Bounty Tideglass",
    rarity: 'uncommon',
    reqLevel: 2,
    durationMs: 7 * 60 * 1000,
    maxPurchases: 3,
    costFactor: 0.58,
    icon: 'tideglass',
    shortLabel: 'Tideglass Bounty',
    lore: 'Drift sands betray forgotten lockboxes and fossils to watchful captains.',
    effects: Object.freeze([
      '+25% Underwater Treasure discovery rate',
      '+20% Fossil & Ancient Relic find chance',
      '+20% Bonus Captain XP earned',
    ]),
    summary: 'Boosts Treasure, Fossil/Relic finds, and XP gain across all depths for 7m.',
  }),
  Object.freeze({
    id: 'sunken_fortune',
    name: "Sunken Explorer's Charter",
    rarity: 'uncommon',
    reqLevel: 3,
    durationMs: 6 * 60 * 1000,
    maxPurchases: 3,
    costFactor: 0.64,
    icon: 'compass',
    shortLabel: "Explorer's Charter",
    lore: 'Pinpoints lost coffers, fossil seams, and sunken crates hidden in reef silt.',
    effects: Object.freeze([
      '+45% Underwater Treasure discovery rate',
      '+30% Mystery Crate drop multiplier',
      '+35% Fossil & Ancient Relic discovery chance',
    ]),
    summary: '+45% Treasures, +30% Crates & +35% Fossils/Relics across all dives for 6m.',
  }),
  Object.freeze({
    id: 'ironclad_bulwark',
    name: 'Abyssal Aegis Charm',
    rarity: 'uncommon',
    reqLevel: 4,
    durationMs: 6 * 60 * 1000,
    maxPurchases: 3,
    costFactor: 0.68,
    icon: 'shield',
    shortLabel: 'Abyssal Aegis',
    lore: 'Weaves woven ironlight around the hook to turn aside reefs and stings.',
    effects: Object.freeze([
      '45% chance per hazard impact to deflect without shield loss',
      'Heavy 2-shield impacts reduced to 1 shield cost',
      '55% lower chance to lose fish on unprotected hits',
    ]),
    summary: 'Reduces obstacle damage, softens heavy hits & protects catches for 6m.',
  }),

  // --- RARE (5–7 minute focused multipliers) ---
  Object.freeze({
    id: 'chromatic_tide',
    name: 'Prismatic Mutagen Blessing',
    rarity: 'rare',
    reqLevel: 5,
    durationMs: 5 * 60 * 1000,
    maxPurchases: 3,
    costFactor: 0.78,
    icon: 'mutagen',
    shortLabel: 'Prismatic Tide',
    lore: 'Mutated currents ripple across every depth band, waking rare fin pigments.',
    effects: Object.freeze([
      '+85% Gold, Bioluminescent & Albino mutation rate',
      '+6% Rare Visual Trait rate (Crystal, Gilded, Starforged)',
      '+4% Weather Aberration encounter rate',
    ]),
    summary: 'Significantly elevates mutated, rare-trait & aberrant fish spawns for 5m.',
  }),
  Object.freeze({
    id: 'companions_bounty',
    name: "Familiar's Golden Favor",
    rarity: 'rare',
    reqLevel: 6,
    durationMs: 7 * 60 * 1000,
    maxPurchases: 2,
    costFactor: 0.86,
    icon: 'crown_paw',
    shortLabel: '2x Companion Gifts',
    lore: 'Calls fortune to your crewmates—Angela, Evan, and your bonded companion.',
    effects: Object.freeze([
      '2x Gold & Treasure value from Angela & Evan deliveries',
      'Extra Starlight Gem on companion gem finds & faster checks',
      '+100% Bonus gold payout on Bonded Companion discoveries',
    ]),
    summary: 'Doubles companion gift gold rewards & boosts gem/treasure finds for 7m.',
  }),
  Object.freeze({
    id: 'gilded_midas_wake',
    name: 'Gilded Wake Incantation',
    rarity: 'rare',
    reqLevel: 8,
    durationMs: 5 * 60 * 1000,
    maxPurchases: 2,
    costFactor: 0.94,
    icon: 'sun_coin',
    shortLabel: '+45% Gold',
    lore: 'Laces your haul net with solstice filigree so every catch glitters.',
    effects: Object.freeze([
      '+45% Gold earned when selling caught fish & treasures',
      'Stacks cleanly alongside rods, companions & realm perks',
    ]),
    summary: 'Boosts Gold earned from fish and treasure sales by +45% for 5m.',
  }),

  // --- EPIC (4–6 minute reality-warping expedition charms) ---
  Object.freeze({
    id: 'cavern_beacon',
    name: 'Deep Cavern Resonance',
    rarity: 'epic',
    reqLevel: 12,
    durationMs: 6 * 60 * 1000,
    maxPurchases: 2,
    costFactor: 1.04,
    icon: 'cavern',
    shortLabel: 'Cavern Beacon',
    lore: 'Sends resonant chimes down to secret sea grottos and coral sanctuaries.',
    effects: Object.freeze([
      '70% chance to spawn an explorable Sea Cavern on eligible dives',
      '65% Coral Reef Sanctuary spawn chance in Dawnkissed Shores',
      'Overrides cavern cooldown between consecutive dives',
    ]),
    summary: 'Dramatically increases Sea Cavern & Coral Reef discoveries for 6m.',
  }),
  Object.freeze({
    id: 'abyssal_alchemy',
    name: 'Tide-Transmutation Phial',
    rarity: 'epic',
    reqLevel: 16,
    durationMs: 4 * 60 * 1000,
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
    summary: 'Unique: Transmutes ordinary fish mid-reel & awakens weatherless Aberrations for 4m.',
  }),
  Object.freeze({
    id: 'leviathan_lure',
    name: 'Apex Tidecaller Horn',
    rarity: 'epic',
    reqLevel: 20,
    durationMs: 4 * 60 * 1000,
    maxPurchases: 2,
    costFactor: 1.32,
    icon: 'leviathan',
    shortLabel: 'Apex Tidecaller',
    lore: 'Carved from a kraken spire to summon crowned titans from the abyss.',
    effects: Object.freeze([
      '+85% Legendary luck weight & higher deep apex spawn odds',
      '1.75x Mythic encounter rate during eligible conditions',
      '+50% Shiny creature appearance rate',
    ]),
    summary: 'Strongly elevates Legendary, Mythic & Shiny encounter rates for 4m.',
  }),

  // --- LEGENDARY (2.5–3 minute apex bursts, strict 1 per rotation) ---
  Object.freeze({
    id: 'phantom_net',
    name: 'Spectral Twin-Line',
    rarity: 'legendary',
    reqLevel: 26,
    durationMs: 3 * 60 * 1000,
    maxPurchases: 1,
    costFactor: 1.56,
    icon: 'spectral_net',
    shortLabel: 'Spectral Twin-Line',
    lore: 'A ghostly silver filament mirrors every third landed catch beside your hook.',
    effects: Object.freeze([
      'Unique: Every 3rd fish caught spawns a free Spectral Twin beyond capacity',
      '80% Thief Fish ambush & theft resistance',
    ]),
    summary: 'Unique: Every 3rd catch spawns a duplicate Spectral Twin + fends off thieves for 3m.',
  }),
  Object.freeze({
    id: 'astral_confluence',
    name: 'Celestial Confluence',
    rarity: 'legendary',
    reqLevel: 35,
    durationMs: 3 * 60 * 1000,
    maxPurchases: 1,
    costFactor: 1.92,
    icon: 'orrery',
    shortLabel: 'Celestial Confluence',
    lore: 'All seven constellations align overhead, blessing every cast with star-mantles.',
    effects: Object.freeze([
      'Unique: 10% chance any caught fish awakens as Celestial (2x value)',
      '+2 Bonus tackle capacity & +60% Legendary luck lift',
      '+30% Bonus Gold & +30% Bonus Captain XP',
    ]),
    summary: 'Legendary Synergy: 10% Celestial catch chance, +2 Capacity, +30% Gold & XP for 3m.',
  }),
  Object.freeze({
    id: 'chronos_prism',
    name: 'Hourglass of Infinite Flow',
    rarity: 'legendary',
    reqLevel: 45,
    durationMs: 150 * 1000, // 2m 30s
    maxPurchases: 1,
    costFactor: 2.25,
    icon: 'chronos',
    shortLabel: 'Infinite Flow',
    lore: 'Freezes hazard chaos in amber while gems crystallize around sunken relics.',
    effects: Object.freeze([
      'Unique: Obstacles NEVER knock hooked fish off your line (0% catch loss)',
      '15% chance per Treasure/Relic catch to grant +1 Starlight Gem',
      '+25% Reel Winch speed, +25% Agility & 95% Cavern/Reef discovery rate',
    ]),
    summary: 'Legendary Relic: Zero fish loss on hits, +25% Speed/Agility & Gem strikes on treasure for 2m 30s.',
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

function roundMarketPrice(raw) {
  if (raw < 10000) return Math.max(120, Math.round(raw / 50) * 50);
  if (raw < 100000) return Math.round(raw / 250) * 250;
  return Math.round(raw / 1000) * 1000;
}

export function computeBlessingMarketFactor(salt, rotationIndex, blessingId) {
  let h = hashSeed(salt, rotationIndex);
  const str = String(blessingId || '');
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
  }
  const rng = xorshift32(h || 1);
  const bandRoll = rng();
  const fineRoll = rng();
  if (bandRoll < 0.28) {
    const mult = 0.56 + fineRoll * 0.16; // 0.56 .. 0.72 (-28% to -44%)
    return { marketTier: 'bargain', varianceMult: mult };
  }
  if (bandRoll > 0.74) {
    const mult = 1.24 + fineRoll * 0.24; // 1.24 .. 1.48 (+24% to +48%)
    return { marketTier: 'surge', varianceMult: mult };
  }
  const mult = 0.90 + fineRoll * 0.22; // 0.90 .. 1.12
  return { marketTier: 'standard', varianceMult: mult };
}

export function computeBlessingBasePrice(blessingOrId, state = {}) {
  const b = typeof blessingOrId === 'string' ? BLESSING_BY_ID[blessingOrId] : blessingOrId;
  if (!b) return 0;
  const level = Math.max(1, Math.min(150, Math.floor(Number(state?.level) || 1)));
  const unlockedSeas = Array.isArray(state?.unlockedSeas) ? state.unlockedSeas : [1];
  const realmCount = Math.max(1, Math.min(7, new Set(unlockedSeas.filter(n => Number.isInteger(n) && n >= 1 && n <= 7)).size || 1));
  const levelAnchor = 720 + level * 210 + Math.pow(level, 1.92) * 31;
  const realmMult = 1 + (realmCount - 1) * 0.28;
  const rarityMult = BLESSING_RARITIES[b.rarity]?.priceMult || 1.0;
  const raw = levelAnchor * realmMult * rarityMult * (b.costFactor || 1);
  return roundMarketPrice(raw);
}

export function computeBlessingPrice(blessingOrId, state = {}, { salt = null, rotationIndex = null, forceMarket = null } = {}) {
  const b = typeof blessingOrId === 'string' ? BLESSING_BY_ID[blessingOrId] : blessingOrId;
  if (!b) return 0;
  const basePrice = computeBlessingBasePrice(b, state);
  const market = forceMarket || (salt != null && rotationIndex != null
    ? computeBlessingMarketFactor(salt, rotationIndex, b.id)
    : { marketTier: 'standard', varianceMult: 1.0 });
  return roundMarketPrice(basePrice * (market.varianceMult || 1.0));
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
  const targetCount = lvl >= 6 ? (rng() < 0.72 ? 4 : 3) : 3;
  const picked = [];
  const pickedIds = new Set();

  // Always guarantee at least 2 unlocked blessings so players never face an empty/locked shop
  const unlockedPool = eligible.length ? eligible : TEMPORARY_BLESSINGS.filter(b => b.reqLevel <= 1);
  for (let i = 0; i < Math.min(2, targetCount); i++) {
    const pick = pickWeightedBlessing(unlockedPool, rng, pickedIds);
    if (pick) { picked.push(pick); pickedIds.add(pick.id); }
  }

  // Mix remaining slots across unlocked blessings and occasional aspirational next-level preview
  const previewIncluded = upcoming.length > 0 && rng() < 0.40 && picked.length < targetCount - 1;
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

  const rarityOrder = { legendary: 0, epic: 1, rare: 2, uncommon: 3, common: 4 };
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
  // Compute per-rotation market modifiers; guarantee at least 1 standout bargain each rotation
  const markets = state.offerIds.map(id => computeBlessingMarketFactor(state.salt, state.rotationIndex, id));
  if (markets.length >= 2 && !markets.some(m => m.marketTier === 'bargain')) {
    const dealSlot = hashSeed(state.salt, state.rotationIndex + 7) % markets.length;
    const dealFrac = ((hashSeed(state.salt, state.rotationIndex + 13) % 100) / 100);
    markets[dealSlot] = { marketTier: 'bargain', varianceMult: 0.58 + dealFrac * 0.14 };
  }

  const offers = state.offerIds.map((id, idx) => {
    const blessing = BLESSING_BY_ID[id];
    const bought = state.purchased[id] || 0;
    const remaining = Math.max(0, blessing.maxPurchases - bought);
    const market = markets[idx];
    const basePrice = computeBlessingBasePrice(blessing, playerData);
    const price = computeBlessingPrice(blessing, playerData, { forceMarket: market });
    const unlocked = level >= blessing.reqLevel;
    const deltaPct = Math.round(((price - basePrice) / Math.max(1, basePrice)) * 100);
    return {
      ...blessing,
      rarityMeta: BLESSING_RARITIES[blessing.rarity],
      basePrice,
      price,
      marketTier: deltaPct <= -15 ? 'bargain' : deltaPct >= 15 ? 'surge' : 'standard',
      marketDeltaPct: deltaPct,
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
    basePrice: offer.basePrice,
    marketTier: offer.marketTier,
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
