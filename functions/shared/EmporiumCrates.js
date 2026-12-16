// EmporiumCrates.js — Shared authoritative catalog, transparent drop rates, server/client roll engine,
// and duplicate-conversion rules for the Starlight Emporium Mystery Crates.
import { COSMETICS } from './GemShopCatalog.js';
import { COLLECTION_BY_ID, COLLECTIONS } from './CelestialCollections.js';

export const EMPORIUM_RARITY_TIERS = Object.freeze({
  nothing: { id: 'nothing', label: 'Empty / Scrap', color: '#94a3b8', dupGems: 0 },
  common: { id: 'common', label: 'Common', color: '#cbd5e1', dupGems: 4 },
  rare: { id: 'rare', label: 'Rare', color: '#38bdf8', dupGems: 8 },
  epic: { id: 'epic', label: 'Epic', color: '#c084fc', dupGems: 14 },
  legendary: { id: 'legendary', label: 'Legendary', color: '#fbbf24', dupGems: 35 },
  mythic: { id: 'mythic', label: 'Mythic Jackpot', color: '#f472b6', dupGems: 90 },
});

const COMPANION_FAMILIAR_IDS = Object.freeze(
  COLLECTIONS.filter(c => c.companionCollection && c.pieces?.familiar).map(c => c.pieces.familiar)
);
const SIGNATURE_COLLECTION_IDS = Object.freeze(
  COLLECTIONS.filter(c => c.signature).map(c => c.id)
);
const REALM_COLLECTION_IDS = Object.freeze(
  COLLECTIONS.filter(c => c.realm).map(c => c.id)
);
const COMPANION_BUNDLE_IDS = Object.freeze(
  COLLECTIONS.filter(c => c.companionCollection).map(c => c.id)
);

const COSMETIC_BY_SLOT = (slots) => Object.freeze(
  Object.values(COSMETICS)
    .filter(c => slots.includes(c.slot) && !c.derbyOnly && c.collectionId !== 'dawn-navigator' && c.collectionId !== 'tideglass')
    .map(c => c.id)
);

const MOMENT_COSMETICS = COSMETIC_BY_SLOT(['catch', 'line', 'transition', 'treasure', 'sky']);
const DECOR_AND_STYLE_COSMETICS = COSMETIC_BY_SLOT(['aquarium', 'profile', 'title', 'water', 'fishing']);
const SKIN_AND_HOOK_COSMETICS = COSMETIC_BY_SLOT(['vessel', 'hook', 'companion']);

const BOAT_SKINS_POOL = Object.freeze([
  'coral', 'indigo', 'emerald', 'gold', 'celestial', 'obsidian',
  'pearl', 'crimson', 'amethyst', 'midnight', 'rose_gold',
]);
const BOAT_TRINKETS_POOL = Object.freeze([
  'lucky_cat', 'rubber_duck', 'wind_chime', 'ship_bell', 'pirate_parrot', 'crystal_orb',
]);

const TREASURE_POOLS = Object.freeze({
  coastal: [
    { id: 'emp_tr_pearl', name: 'Lustrous Sun-Pearl', rarity: 'rare', value: 1100, lore: 'A warm coastal pearl gleaming like dawn spray.' },
    { id: 'emp_tr_amber', name: 'Star-Flecked Amber', rarity: 'rare', value: 1350, lore: 'Ancient sea resin holding tiny constellations of air.' },
  ],
  galleon: [
    { id: 'emp_tr_doubloon', name: 'Sovereign Gold Doubloon', rarity: 'epic', value: 3200, lore: 'Minted for a sunken armada and polished by centuries of current.' },
    { id: 'emp_tr_astrolabe', name: 'Gilded Brass Astrolabe', rarity: 'epic', value: 3900, lore: 'Used by corsair navigators to chart starlit straits.' },
  ],
  astral: [
    { id: 'emp_tr_meteor', name: 'Fallen Starlight Shard', rarity: 'legendary', value: 8500, lore: 'Still humming softly from its plunge into the abyss.' },
    { id: 'emp_tr_prism', name: 'Celestial Sea-Prism', rarity: 'legendary', value: 10500, lore: 'Splits moonlight into seven realm-colored ribbons.' },
  ],
});

/**
 * 6 unique themed Emporium Crates with exact probability weights summing to 10000 basis points (100.00%).
 * Premium items (exclusive skins, companions, full Emporium bundles) are genuinely obtainable yet rare.
 */
export const EMPORIUM_CRATES = Object.freeze([
  Object.freeze({
    id: 'emp_tidepool',
    name: 'Tidepool Curio Crate',
    tagline: 'Sunlit coastal salvage & hidden keepsakes',
    theme: 'tidepool',
    rarity: 'uncommon',
    gemPrice: 6,
    accent: '#2dd4bf',
    colors: ['#164e63', '#2dd4bf', '#fef08a'],
    description: 'An affordable timber-and-glass curio box washed in from Dawnkissed Shores. Holds gold, treasures, boat styles, and a slim shot at a full Realm bundle.',
    tiers: Object.freeze([
      {
        tier: 'nothing', weight: 2400, // 24.00%
        label: 'Soggy Driftwood & Empty Shells',
        kind: 'nothing',
        goldRange: [0, 60],
        headline: 'Nothing but wet driftwood and a rattle of empty shells.',
      },
      {
        tier: 'common', weight: 4200, // 42.00%
        label: 'Harbor Coin Pouch',
        kind: 'gold',
        goldRange: [650, 1450],
        headline: 'A dry canvas pouch of coastal gold coins!',
      },
      {
        tier: 'rare', weight: 2150, // 21.50%
        label: 'Gem Shards or Coastal Treasure',
        kind: 'mixed_rare',
        gemRange: [3, 7],
        treasurePool: 'coastal',
        headline: 'Starlight glint tucked beneath the packing straw!',
      },
      {
        tier: 'epic', weight: 1050, // 10.50%
        label: 'Boat Skin, Deck Trinket, or Decor Piece',
        kind: 'style_or_decor',
        boatSkins: BOAT_SKINS_POOL,
        trinkets: BOAT_TRINKETS_POOL,
        cosmetics: DECOR_AND_STYLE_COSMETICS,
        headline: 'An artisan mariner style tucked in velvet!',
      },
      {
        tier: 'legendary', weight: 185, // 1.85%
        label: '20 Starlight Gems or Premium Cosmetic',
        kind: 'gems_or_cosmetic',
        gemRange: [18, 24],
        cosmetics: SKIN_AND_HOOK_COSMETICS,
        headline: 'A radiant Emporium treasure gleams inside!',
      },
      {
        tier: 'mythic', weight: 15, // 0.15%
        label: 'Full Realm Collection Bundle (8 Cosmetics)',
        kind: 'bundle',
        bundleIds: ['sunlit-court', 'luminous-nocturne'],
        headline: 'MYTHIC JACKPOT! An entire Emporium Collection Bundle!',
      },
    ]),
  }),
  Object.freeze({
    id: 'emp_galleon',
    name: 'Sunken Galleon Coffer',
    tagline: 'Brass-bound corsair hoard & rare relics',
    theme: 'galleon',
    rarity: 'rare',
    gemPrice: 14,
    accent: '#f59e0b',
    colors: ['#78350f', '#f59e0b', '#fef08a'],
    description: 'Hoisted from forgotten trade routes. Richer gold hoards, gleaming gem caches, exclusive vessel skins, and a chance at a companion beast or full bundle.',
    tiers: Object.freeze([
      {
        tier: 'nothing', weight: 1600, // 16.00%
        label: 'Rusted Bilge Key & Brine',
        kind: 'nothing',
        goldRange: [0, 120],
        headline: 'Just seawater, a rusted key, and a dramatic puff of brine.',
      },
      {
        tier: 'common', weight: 3700, // 37.00%
        label: 'Corsair Gold Hoard',
        kind: 'gold',
        goldRange: [1900, 4000],
        headline: 'Stamped gold doubloons spill across the deck!',
      },
      {
        tier: 'rare', weight: 2800, // 28.00%
        label: 'Gem Cache (8-15 Gems) or Galleon Relic',
        kind: 'mixed_rare',
        gemRange: [8, 15],
        treasurePool: 'galleon',
        headline: 'Recovered treasures from the captain’s private locker!',
      },
      {
        tier: 'epic', weight: 1480, // 14.80%
        label: 'Exclusive Skin, Hook, or Aquarium Decor',
        kind: 'cosmetic',
        cosmetics: [...DECOR_AND_STYLE_COSMETICS, ...SKIN_AND_HOOK_COSMETICS],
        headline: 'A permanent Emporium cosmetic preserved in waxed silk!',
      },
      {
        tier: 'legendary', weight: 380, // 3.80%
        label: 'Companion Beast or 40 Starlight Gems',
        kind: 'companion_or_gems',
        gemRange: [36, 46],
        companions: COMPANION_FAMILIAR_IDS,
        headline: 'A legendary treasure answers the galleon’s seal!',
      },
      {
        tier: 'mythic', weight: 40, // 0.40%
        label: 'Full Realm or Abyssal Sovereign Bundle',
        kind: 'bundle',
        bundleIds: ['drowned-crown', 'emberglass-covenant', 'abyssal-sovereign'],
        headline: 'MYTHIC JACKPOT! An entire Starlight Emporium Bundle!',
      },
    ]),
  }),
  Object.freeze({
    id: 'emp_astral',
    name: 'Astral Reliquary',
    tagline: 'Star-forged effects, cosmetics & celestial fortunes',
    theme: 'astral',
    rarity: 'epic',
    gemPrice: 28,
    accent: '#818cf8',
    colors: ['#1e1b4b', '#818cf8', '#e0e7ff'],
    description: 'Etched with silver ephemeris rings. High odds for Moments & Atmosphere effects, permanent vessel skins, companion beasts, and Signature Collection bundles.',
    tiers: Object.freeze([
      {
        tier: 'nothing', weight: 1000, // 10.00%
        label: 'Faded Stardust Vial',
        kind: 'nothing',
        goldRange: [50, 250],
        headline: 'A pinch of cold star-ash drifts away on the breeze.',
      },
      {
        tier: 'common', weight: 3000, // 30.00%
        label: 'Astral Treasury Gold',
        kind: 'gold',
        goldRange: [4800, 9600],
        headline: 'A heavy reserve of star-stamped harbor gold!',
      },
      {
        tier: 'rare', weight: 3150, // 31.50%
        label: '18-32 Gems or Celestial Treasure',
        kind: 'mixed_rare',
        gemRange: [18, 32],
        treasurePool: 'astral',
        headline: 'Luminous starlight crystals chime inside the reliquary!',
      },
      {
        tier: 'epic', weight: 2100, // 21.00%
        label: 'Moments Effect or Vessel/Hook Cosmetic',
        kind: 'cosmetic',
        cosmetics: [...MOMENT_COSMETICS, ...SKIN_AND_HOOK_COSMETICS],
        headline: 'An enchanted Starlight Emporium cosmetic unfolds!',
      },
      {
        tier: 'legendary', weight: 660, // 6.60%
        label: 'Emporium Companion Beast or 75 Gems',
        kind: 'companion_or_gems',
        gemRange: [65, 85],
        companions: COMPANION_FAMILIAR_IDS,
        headline: 'A celestial companion or radiant gem cache emerges!',
      },
      {
        tier: 'mythic', weight: 90, // 0.90%
        label: 'Full Signature Collection Bundle (8 Pieces)',
        kind: 'bundle',
        bundleIds: SIGNATURE_COLLECTION_IDS,
        headline: 'MYTHIC JACKPOT! Complete Signature Collection unlocked!',
      },
    ]),
  }),
  Object.freeze({
    id: 'emp_companion',
    name: 'Sovereign Menagerie Coffer',
    tagline: 'Companion beasts, living decor & regalia',
    theme: 'menagerie',
    rarity: 'legendary',
    gemPrice: 42,
    accent: '#f472b6',
    colors: ['#4a1d3d', '#f472b6', '#fde68a'],
    description: 'Tailored for collectors of companions and decorations. Boosted probability for bundle-exclusive companion beasts, aquarium sanctuaries, and full Companion Bundles.',
    tiers: Object.freeze([
      {
        tier: 'nothing', weight: 700, // 7.00%
        label: 'Tangled Pearl Ribbon',
        kind: 'nothing',
        goldRange: [100, 300],
        headline: 'Only a silk ribbon and a faint pawprint remain inside.',
      },
      {
        tier: 'common', weight: 2500, // 25.00%
        label: 'Sanctuary Endowment Gold',
        kind: 'gold',
        goldRange: [8000, 15000],
        headline: 'A generous grant of royal aquarium gold!',
      },
      {
        tier: 'rare', weight: 3200, // 32.00%
        label: '28-46 Starlight Gems',
        kind: 'gems',
        gemRange: [28, 46],
        headline: 'A velvet tray lined with cut Starlight Gems!',
      },
      {
        tier: 'epic', weight: 2450, // 24.50%
        label: 'Aquarium Backdrop, Companion Regalia, or Profile Decor',
        kind: 'cosmetic',
        cosmetics: [...DECOR_AND_STYLE_COSMETICS, ...COSMETIC_BY_SLOT(['companion'])],
        headline: 'Exquisite sanctuary decor & companion regalia!',
      },
      {
        tier: 'legendary', weight: 970, // 9.70%
        label: 'Exclusive Emporium Companion Beast',
        kind: 'companion',
        companions: COMPANION_FAMILIAR_IDS,
        headline: 'A rare Companion Beast leaps out to join your Vessel Crew!',
      },
      {
        tier: 'mythic', weight: 180, // 1.80%
        label: 'Full Companion Bundle or Heaven’s Embrace Set',
        kind: 'bundle',
        bundleIds: [...COMPANION_BUNDLE_IDS, 'heavens-embrace', 'eternal-sakura'],
        headline: 'MYTHIC JACKPOT! An entire Emporium Bundle is yours!',
      },
    ]),
  }),
  Object.freeze({
    id: 'emp_celestial_vault',
    name: 'Celestial Grand Vault',
    tagline: 'Highest odds for Signature Bundles & Mythic rewards',
    theme: 'grand_vault',
    rarity: 'mythic',
    gemPrice: 68,
    accent: '#fde047',
    colors: ['#1e1038', '#fde047', '#38bdf8'],
    description: 'The crown jewel of the Starlight Emporium. Exceptional gem payouts, permanent cosmetics, companion beasts, and our highest chance at an entire Signature Collection.',
    tiers: Object.freeze([
      {
        tier: 'nothing', weight: 450, // 4.50%
        label: 'Hollow Echo of Starlight',
        kind: 'nothing',
        goldRange: [200, 450],
        headline: 'A quiet chime rings from an almost-empty vault.',
      },
      {
        tier: 'common', weight: 2150, // 21.50%
        label: 'Sovereign Gold Reserve',
        kind: 'gold',
        goldRange: [14000, 26000],
        headline: 'Vault-sealed gold bullion glitters under the stars!',
      },
      {
        tier: 'rare', weight: 3200, // 32.00%
        label: '48-74 Starlight Gems',
        kind: 'gems',
        gemRange: [48, 74],
        headline: 'A dazzling cluster of sovereign Starlight Gems!',
      },
      {
        tier: 'epic', weight: 2650, // 26.50%
        label: 'Premium Vessel, Hook, Moment, or Sanctuary Piece',
        kind: 'cosmetic',
        cosmetics: [...SKIN_AND_HOOK_COSMETICS, ...MOMENT_COSMETICS, ...DECOR_AND_STYLE_COSMETICS],
        headline: 'A coveted permanent piece from the Emporium archives!',
      },
      {
        tier: 'legendary', weight: 1250, // 12.50%
        label: 'Companion Beast or 140-180 Starlight Gems',
        kind: 'companion_or_gems',
        gemRange: [140, 180],
        companions: COMPANION_FAMILIAR_IDS,
        headline: 'LEGENDARY PULL! A rare companion or grand gem treasury!',
      },
      {
        tier: 'mythic', weight: 300, // 3.00%
        label: 'Complete Emporium Signature or Realm Bundle',
        kind: 'bundle',
        bundleIds: [...SIGNATURE_COLLECTION_IDS, ...REALM_COLLECTION_IDS.slice(0, 3)],
        headline: 'MYTHIC JACKPOT! An entire Starlight Emporium Collection!',
      },
    ]),
  }),
  Object.freeze({
    id: 'emp_eternal',
    name: 'Eternal Horizon Starvault',
    tagline: 'Void-forged artifact vault & apex collection odds',
    theme: 'eternal',
    rarity: 'mythic',
    gemPrice: 120,
    accent: '#67e8f9',
    colors: ['#090d1f', '#67e8f9', '#f472b6'],
    description: 'Recovered from the edge of the Godless Expanse. Forged around a singularity prism with boosted pulls toward rare companions, radiant gem troves, and full Emporium Collections.',
    tiers: Object.freeze([
      {
        tier: 'nothing', weight: 250, // 2.50%
        label: 'Void-Washed Shard Dust',
        kind: 'nothing',
        goldRange: [350, 700],
        headline: 'Only iridescent horizon dust drifts across the open latch.',
      },
      {
        tier: 'common', weight: 1650, // 16.50%
        label: 'Abyssal Horizon Bullion',
        kind: 'gold',
        goldRange: [24000, 42000],
        headline: 'Star-etched bullion pours forth from the void coffer!',
      },
      {
        tier: 'rare', weight: 3100, // 31.00%
        label: '85-130 Starlight Gems',
        kind: 'gems',
        gemRange: [85, 130],
        headline: 'Faceted Eternal Horizon gems chime like distant bells!',
      },
      {
        tier: 'epic', weight: 2800, // 28.00%
        label: 'Exclusive Moment, Vessel, Hook, or Sanctuary Decor',
        kind: 'cosmetic',
        cosmetics: [...SKIN_AND_HOOK_COSMETICS, ...MOMENT_COSMETICS, ...DECOR_AND_STYLE_COSMETICS],
        headline: 'A coveted eternal artifact leaves the Starvault!',
      },
      {
        tier: 'legendary', weight: 1680, // 16.80%
        label: 'Exclusive Companion Beast or 220-285 Gems',
        kind: 'companion_or_gems',
        gemRange: [220, 285],
        companions: COMPANION_FAMILIAR_IDS,
        headline: 'A transcendent Companion Beast or sovereign treasury awaits!',
      },
      {
        tier: 'mythic', weight: 520, // 5.20%
        label: 'Full Signature, Realm, or Companion Collection Bundle',
        kind: 'bundle',
        bundleIds: [...SIGNATURE_COLLECTION_IDS, ...COMPANION_BUNDLE_IDS, ...REALM_COLLECTION_IDS],
        headline: 'ETERNAL MYTHIC JACKPOT! An entire Emporium Collection unlocked!',
      },
    ]),
  }),
]);

export const EMPORIUM_CRATE_BY_ID = Object.freeze(
  Object.fromEntries(EMPORIUM_CRATES.map(crate => [crate.id, crate]))
);

export function getEmporiumCrateOdds(crateId) {
  const crate = EMPORIUM_CRATE_BY_ID[crateId];
  if (!crate) return null;
  const totalWeight = crate.tiers.reduce((sum, t) => sum + t.weight, 0);
  return {
    crate,
    totalWeight,
    rows: crate.tiers.map(t => ({
      ...t,
      meta: EMPORIUM_RARITY_TIERS[t.tier],
      percent: Number(((t.weight / totalWeight) * 100).toFixed(2)),
    })),
  };
}

function pickFrom(list, randFloat) {
  if (!Array.isArray(list) || list.length === 0) return null;
  const idx = Math.min(list.length - 1, Math.floor(randFloat() * list.length));
  return list[idx];
}

function randIntInRange([min, max], randFloat) {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return lo + Math.floor(randFloat() * (hi - lo + 1));
}

/**
 * Resolves a single authoritative Emporium Crate roll with full duplicate protection/conversion.
 * @param {string} crateId
 * @param {{ ownedCosmetics?: Set<string>|string[], ownedBoatSkins?: string[], ownedTrinkets?: string[] }} ownership
 * @param {() => number} randFloat — uniform [0, 1); server supplies crypto-backed RNG
 */
export function resolveEmporiumCrateRoll(crateId, ownership = {}, randFloat = Math.random) {
  const crate = EMPORIUM_CRATE_BY_ID[crateId];
  if (!crate) throw new Error('invalid-argument');

  const ownedPremium = new Set(
    Array.isArray(ownership.ownedCosmetics)
      ? ownership.ownedCosmetics
      : ownership.ownedCosmetics instanceof Set
      ? [...ownership.ownedCosmetics]
      : []
  );
  const ownedBoatSkins = new Set(Array.isArray(ownership.ownedBoatSkins) ? ownership.ownedBoatSkins : []);
  const ownedTrinkets = new Set(Array.isArray(ownership.ownedTrinkets) ? ownership.ownedTrinkets : []);

  const totalWeight = crate.tiers.reduce((sum, t) => sum + t.weight, 0);
  let cursor = randFloat() * totalWeight;
  let chosen = crate.tiers[crate.tiers.length - 1];
  for (const tier of crate.tiers) {
    cursor -= tier.weight;
    if (cursor < 0) {
      chosen = tier;
      break;
    }
  }

  const tierMeta = EMPORIUM_RARITY_TIERS[chosen.tier];
  const baseResult = {
    crateId: crate.id,
    crateName: crate.name,
    tier: chosen.tier,
    tierLabel: tierMeta.label,
    tierColor: tierMeta.color,
    headline: chosen.headline,
    rewardName: chosen.label,
    rewardKind: chosen.kind,
    gold: 0,
    gems: 0,
    cosmetics: [],
    boatSkins: [],
    boatTrinkets: [],
    treasure: null,
    bundleId: null,
    bundleName: null,
    duplicateConverted: false,
    duplicateGems: 0,
    duplicateCount: 0,
  };

  if (chosen.kind === 'nothing') {
    const scrapGold = randIntInRange(chosen.goldRange || [0, 0], randFloat);
    baseResult.gold = scrapGold;
    baseResult.rewardName = scrapGold > 0 ? `${chosen.label} (+${scrapGold} Gold)` : chosen.label;
    return baseResult;
  }

  if (chosen.kind === 'gold') {
    baseResult.gold = randIntInRange(chosen.goldRange, randFloat);
    baseResult.rewardName = `${baseResult.gold.toLocaleString('en-US')} Gold`;
    return baseResult;
  }

  if (chosen.kind === 'gems') {
    baseResult.gems = randIntInRange(chosen.gemRange, randFloat);
    baseResult.rewardName = `${baseResult.gems} Starlight Gems`;
    return baseResult;
  }

  if (chosen.kind === 'mixed_rare') {
    if (randFloat() < 0.58) {
      baseResult.gems = randIntInRange(chosen.gemRange, randFloat);
      baseResult.rewardKind = 'gems';
      baseResult.rewardName = `${baseResult.gems} Starlight Gems`;
    } else {
      const pool = TREASURE_POOLS[chosen.treasurePool] || TREASURE_POOLS.coastal;
      const tr = pickFrom(pool, randFloat);
      baseResult.rewardKind = 'treasure';
      baseResult.treasure = { ...tr };
      baseResult.gold = tr.value;
      baseResult.rewardName = tr.name;
    }
    return baseResult;
  }

  const awardCosmetic = (poolIds) => {
    const valid = (poolIds || []).filter(id => Object.hasOwn(COSMETICS, id));
    const unowned = valid.filter(id => !ownedPremium.has(id) && !ownedPremium.has(`premium:${id}`));
    const picked = unowned.length ? pickFrom(unowned, randFloat) : pickFrom(valid, randFloat);
    if (!picked) {
      baseResult.gems = tierMeta.dupGems;
      baseResult.rewardName = `${baseResult.gems} Starlight Gems`;
      return baseResult;
    }
    const alreadyOwned = ownedPremium.has(picked) || ownedPremium.has(`premium:${picked}`);
    if (alreadyOwned) {
      baseResult.duplicateConverted = true;
      baseResult.duplicateCount = 1;
      baseResult.duplicateGems = tierMeta.dupGems;
      baseResult.gems = tierMeta.dupGems;
      baseResult.rewardName = COSMETICS[picked].name;
    } else {
      baseResult.cosmetics = [picked];
      baseResult.rewardName = COSMETICS[picked].name;
    }
    return baseResult;
  };

  if (chosen.kind === 'style_or_decor') {
    const roll = randFloat();
    if (roll < 0.35 && chosen.boatSkins?.length) {
      const unowned = chosen.boatSkins.filter(id => !ownedBoatSkins.has(id));
      const skin = unowned.length ? pickFrom(unowned, randFloat) : pickFrom(chosen.boatSkins, randFloat);
      if (ownedBoatSkins.has(skin)) {
        baseResult.duplicateConverted = true;
        baseResult.duplicateCount = 1;
        baseResult.duplicateGems = tierMeta.dupGems;
        baseResult.gems = tierMeta.dupGems;
      } else {
        baseResult.boatSkins = [skin];
      }
      baseResult.rewardKind = 'boatSkin';
      baseResult.rewardName = `${skin.replace(/_/g, ' ').replace(/\b\w/g, m => m.toUpperCase())} Hull Finish`;
      return baseResult;
    }
    if (roll < 0.65 && chosen.trinkets?.length) {
      const unowned = chosen.trinkets.filter(id => !ownedTrinkets.has(id));
      const trinket = unowned.length ? pickFrom(unowned, randFloat) : pickFrom(chosen.trinkets, randFloat);
      if (ownedTrinkets.has(trinket)) {
        baseResult.duplicateConverted = true;
        baseResult.duplicateCount = 1;
        baseResult.duplicateGems = tierMeta.dupGems;
        baseResult.gems = tierMeta.dupGems;
      } else {
        baseResult.boatTrinkets = [trinket];
      }
      baseResult.rewardKind = 'boatTrinket';
      baseResult.rewardName = `${trinket.replace(/_/g, ' ').replace(/\b\w/g, m => m.toUpperCase())} Trinket`;
      return baseResult;
    }
    baseResult.rewardKind = 'cosmetic';
    return awardCosmetic(chosen.cosmetics);
  }

  if (chosen.kind === 'cosmetic') {
    return awardCosmetic(chosen.cosmetics);
  }

  if (chosen.kind === 'gems_or_cosmetic') {
    if (randFloat() < 0.5) {
      baseResult.rewardKind = 'gems';
      baseResult.gems = randIntInRange(chosen.gemRange, randFloat);
      baseResult.rewardName = `${baseResult.gems} Starlight Gems`;
      return baseResult;
    }
    baseResult.rewardKind = 'cosmetic';
    return awardCosmetic(chosen.cosmetics);
  }

  if (chosen.kind === 'companion') {
    baseResult.rewardKind = 'companion';
    return awardCosmetic(chosen.companions || COMPANION_FAMILIAR_IDS);
  }

  if (chosen.kind === 'companion_or_gems') {
    const unownedCompanions = (chosen.companions || COMPANION_FAMILIAR_IDS).filter(
      id => !ownedPremium.has(id) && !ownedPremium.has(`premium:${id}`)
    );
    if (unownedCompanions.length && randFloat() < 0.55) {
      baseResult.rewardKind = 'companion';
      return awardCosmetic(unownedCompanions);
    }
    baseResult.rewardKind = 'gems';
    baseResult.gems = randIntInRange(chosen.gemRange, randFloat);
    baseResult.rewardName = `${baseResult.gems} Starlight Gems`;
    return baseResult;
  }

  if (chosen.kind === 'bundle') {
    const validBundles = (chosen.bundleIds || []).filter(id => Object.hasOwn(COLLECTION_BY_ID, id));
    const scored = validBundles.map(id => {
      const col = COLLECTION_BY_ID[id];
      const pieces = Object.values(col.pieces);
      const missing = pieces.filter(pid => !ownedPremium.has(pid) && !ownedPremium.has(`premium:${pid}`));
      return { id, col, pieces, missing };
    });
    const incomplete = scored.filter(entry => entry.missing.length > 0);
    const selected = incomplete.length ? pickFrom(incomplete, randFloat) : pickFrom(scored, randFloat);
    if (!selected) {
      baseResult.gems = tierMeta.dupGems;
      baseResult.rewardName = `${baseResult.gems} Starlight Gems`;
      return baseResult;
    }
    baseResult.bundleId = selected.id;
    baseResult.bundleName = selected.col.name;
    baseResult.rewardName = selected.col.name;
    if (selected.missing.length === 0) {
      // Complete duplicate bundle -> generous gem payout
      baseResult.duplicateConverted = true;
      baseResult.duplicateCount = selected.pieces.length;
      baseResult.duplicateGems = tierMeta.dupGems;
      baseResult.gems = tierMeta.dupGems;
    } else {
      baseResult.cosmetics = [...selected.missing];
      const ownedCount = selected.pieces.length - selected.missing.length;
      if (ownedCount > 0) {
        baseResult.duplicateConverted = true;
        baseResult.duplicateCount = ownedCount;
        baseResult.duplicateGems = ownedCount * 10;
        baseResult.gems = baseResult.duplicateGems;
      }
    }
    return baseResult;
  }

  return baseResult;
}
