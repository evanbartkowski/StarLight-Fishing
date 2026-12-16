import { COSMETICS } from './GemShopCatalog.js';
import { PROFILE_COSMETICS } from './ProfileCosmetics.js';
import { COLLECTIONS, COLLECTION_BY_ID } from './CelestialCollections.js';
import { CRATE_RANKS } from './CrateData.js';

export const DERBY_BADGES = Object.freeze({
  derby_gold_crest: Object.freeze({
    id: 'derby_gold_crest',
    name: 'First Tide Crest',
    rarity: 'legendary',
    rank: 1,
    color: '#fde047',
    glow: '#f59e0b',
    desc: 'Awarded to 1st Place Weekly Derby champions.',
  }),
  derby_silver_crest: Object.freeze({
    id: 'derby_silver_crest',
    name: 'Second Starlight Crest',
    rarity: 'epic',
    rank: 2,
    color: '#e2e8f0',
    glow: '#7dd3fc',
    desc: 'Awarded to 2nd Place Weekly Derby finalists.',
  }),
  derby_bronze_crest: Object.freeze({
    id: 'derby_bronze_crest',
    name: 'Third Horizon Crest',
    rarity: 'rare',
    rank: 3,
    color: '#fdba74',
    glow: '#ea580c',
    desc: 'Awarded to 3rd Place Weekly Derby finishers.',
  }),
  derby_mythic_emblem: Object.freeze({
    id: 'derby_mythic_emblem',
    name: 'Astral Crown Emblem',
    rarity: 'mythic',
    rank: 1,
    color: '#f5d0fe',
    glow: '#a855f7',
    desc: 'Unpurchasable Mythic Derby crest reserved for extraordinarily rare podium fortunes.',
  }),
});

export function derbyBadgeSvg(badgeId = 'derby_gold_crest') {
  const b = DERBY_BADGES[badgeId] || DERBY_BADGES.derby_gold_crest;
  return `<svg viewBox="0 0 36 36" class="derby-crest-svg" aria-label="${b.name}" role="img">
    <defs><radialGradient id="db_${b.id}" cx="50%" cy="38%" r="60%"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="${b.color}"/><stop offset="100%" stop-color="${b.glow}"/></radialGradient></defs>
    <path d="M18 3L29 8.5V18.5C29 25.5 24.3 30.8 18 33C11.7 30.8 7 25.5 7 18.5V8.5Z" fill="#0f1e33" stroke="${b.color}" stroke-width="1.8"/>
    <path d="M18 6.2L25.5 10V18.2C25.5 23.4 22.1 27.6 18 29.4C13.9 27.6 10.5 23.4 10.5 18.2V10Z" fill="url(#db_${b.id})" fill-opacity="0.22" stroke="${b.glow}" stroke-width="0.9"/>
    <path d="M18 9L20.1 14.3L25.8 14.8L21.4 18.5L22.8 24.1L18 21.1L13.2 24.1L14.6 18.5L10.2 14.8L15.9 14.3Z" fill="url(#db_${b.id})" stroke="#0f172a" stroke-width="0.8"/>
  </svg>`;
}

export const DERBY_PLACEMENT_TIERS = Object.freeze({
  1: Object.freeze({
    rank: 1,
    label: '1st Place',
    medal: 'Gold Podium',
    color: '#fde047',
    gemRange: [150, 220],
    badgeId: 'derby_gold_crest',
    jackpotChance: 0.04,
    summary: '2 Champion rewards rolled for the week.',
  }),
  2: Object.freeze({
    rank: 2,
    label: '2nd Place',
    medal: 'Silver Podium',
    color: '#e2e8f0',
    gemRange: [65, 95],
    badgeId: 'derby_silver_crest',
    jackpotChance: 0.012,
    summary: '1–2 Silver Podium rewards (smaller than 1st).',
  }),
  3: Object.freeze({
    rank: 3,
    label: '3rd Place',
    medal: 'Bronze Podium',
    color: '#fdba74',
    gemRange: [25, 45],
    badgeId: 'derby_bronze_crest',
    jackpotChance: 0.004,
    summary: '1–2 Bronze Podium rewards (smaller than 2nd).',
  }),
});

const RARE_BOAT_SKINS = Object.freeze(['celestial', 'gold', 'amethyst', 'rose_gold', 'pearl', 'crimson', 'obsidian', 'emerald', 'indigo']);
const RARE_ROD_SKINS = Object.freeze(['chrono_halberd', 'starlight_prism', 'gilded_sovereign', 'magma_forge', 'coral_trident']);
const LIVING_BACKGROUNDS = Object.freeze(['heart-of-aurora', 'winter-lanterns', 'keeper-of-wonders', 'eighth-sky', 'seven-tides', 'tideglass-vault', 'chart-of-stars']);
const PROFILE_BORDERS = Object.freeze(['aurora', 'starlight', 'silver', 'leviathan-crown', 'sevenfold', 'derby-champion-seal']);
const COMPANION_SKINS = Object.freeze(['petSkin:cat:sakura', 'petSkin:cat:midnight', 'petSkin:pelican:sunset', 'petSkin:pelican:storm', 'petSkin:dolphin:rose', 'petSkin:dolphin:aurora', 'petSkin:shark:abyss', 'petSkin:shark:tiger']);
const EMPORIUM_ITEMS = Object.freeze(
  Object.values(COSMETICS)
    .filter(c => !c.derbyOnly && c.collectionId !== 'dawn-navigator' && c.collectionId !== 'tideglass' && c.slot !== 'familiar')
    .map(c => c.id)
);
const EMPORIUM_BUNDLES = Object.freeze(
  COLLECTIONS.filter(c => !c.earned && !c.companionCollection).map(c => c.id)
);

const pick = (arr, randFloat) => arr.length ? arr[Math.min(arr.length - 1, Math.floor(randFloat() * arr.length))] : null;
const intRange = ([min, max], randFloat) => min + Math.floor(randFloat() * (max - min + 1));

/**
 * Deterministic seeded PRNG per week, challenge, and podium rank so weekly podium
 * previews and claims draw the same 1-2 randomized weekly rewards.
 */
export function weeklyDerbyPrng(weekId = 0, challengeId = 'derby', rank = 1) {
  const input = `${Number(weekId) || 0}:${String(challengeId || 'derby')}:${Number(rank) || 1}`;
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let state = (h || 0x9e3779b9) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickUnowned(pool, isOwned, randFloat) {
  const unowned = pool.filter(id => !isOwned(id));
  return unowned.length ? pick(unowned, randFloat) : null;
}

function pickWeightedKind(candidates, randFloat) {
  const total = candidates.reduce((sum, entry) => sum + entry.weight, 0);
  if (total <= 0) return 'gems';
  let roll = randFloat() * total;
  for (const entry of candidates) {
    roll -= entry.weight;
    if (roll <= 0) return entry.kind;
  }
  return candidates[candidates.length - 1].kind;
}

/**
 * Roll 1 or 2 randomized, placement-scaled rewards for a Weekly Derby Top 3 finish.
 */
export function rollWeeklyDerbyReward({ rank, weekId, challengeId = 'derby', owned = {} } = {}, randFloat = Math.random) {
  const safeRank = rank === 1 || rank === 2 || rank === 3 ? rank : 3;
  const tier = DERBY_PLACEMENT_TIERS[safeRank];
  const ownedCosmetics = new Set(owned.cosmetics || []);
  const ownedBoats = new Set(owned.boatSkins || ['default']);
  const ownedRods = new Set(owned.rodSkins || ['classic']);
  const ownedProfile = new Set(owned.profileCosmetics || []);
  const ownedPetSkins = new Set(owned.petSkins || []);
  const ownedBadges = new Set(owned.derbyBadges || []);
  const ownedBundles = new Set(owned.bundleProducts || []);

  const baseGems = intRange(tier.gemRange, randFloat);
  let bonusGems = 0;
  const jackpotRoll = randFloat();
  const isJackpot = jackpotRoll < tier.jackpotChance;

  const boatSkins = [];
  const rodSkins = [];
  const cosmetics = [];
  const profileCosmetics = [];
  const petSkins = [];
  const badges = [];
  const crates = [];
  let bundleId = null;

  const titleForRank = safeRank === 1 ? 'derby-sovereign' : safeRank === 2 ? 'derby-champion' : 'derby-tidebreaker';
  const crateRank = safeRank === 1 ? 5 : safeRank === 2 ? (randFloat() < 0.5 ? 4 : 3) : (randFloat() < 0.45 ? 3 : 2);
  const crateCount = safeRank === 1 ? 2 : 1;

  if (isJackpot) {
    // Ultra-rare unpurchasable jackpot grants boosted Gems + 1 unowned exclusive Mythic Derby trophy (2 items total)
    bonusGems += safeRank === 1 ? 140 : safeRank === 2 ? 75 : 35;
    const exclusiveCandidates = [];
    if (!ownedBadges.has('derby_mythic_emblem')) exclusiveCandidates.push({ kind: 'badge', id: 'derby_mythic_emblem' });
    if (!ownedBoats.has('derby_starsteel')) exclusiveCandidates.push({ kind: 'boatSkin', id: 'derby_starsteel' });
    if (!ownedRods.has('derby_voidgold')) exclusiveCandidates.push({ kind: 'rodSkin', id: 'derby_voidgold' });
    if (!ownedProfile.has('derby-halls-of-starlight')) exclusiveCandidates.push({ kind: 'profile', id: 'derby-halls-of-starlight' });
    if (!ownedProfile.has('derby-sovereign-halo')) exclusiveCandidates.push({ kind: 'profile', id: 'derby-sovereign-halo' });
    if (!ownedCosmetics.has('derby-sovereign') && !ownedCosmetics.has('premium:derby-sovereign')) {
      exclusiveCandidates.push({ kind: 'cosmetic', id: 'derby-sovereign' });
    }
    const chosen = pick(exclusiveCandidates, randFloat);
    if (chosen?.kind === 'badge') badges.push(chosen.id);
    else if (chosen?.kind === 'boatSkin') boatSkins.push(chosen.id);
    else if (chosen?.kind === 'rodSkin') rodSkins.push(chosen.id);
    else if (chosen?.kind === 'profile') profileCosmetics.push(chosen.id);
    else if (chosen?.kind === 'cosmetic') cosmetics.push(chosen.id);
    else bonusGems += 180;
  } else {
    // Strictly 1 or 2 items total, scaling progressively weaker from 1st -> 2nd -> 3rd
    const prizeWeights = safeRank === 1 ? [
      { kind: 'badge', weight: ownedBadges.has(tier.badgeId) ? 0 : 28 },
      { kind: 'title', weight: (!ownedCosmetics.has(titleForRank) && !ownedCosmetics.has(`premium:${titleForRank}`)) ? 22 : 0 },
      { kind: 'skin', weight: 26 },
      { kind: 'profile', weight: 24 },
      { kind: 'emporium', weight: 24 },
      { kind: 'crate', weight: 14 },
      { kind: 'petSkin', weight: 10 },
      { kind: 'gemsOnly', weight: 0 },
    ] : safeRank === 2 ? [
      { kind: 'badge', weight: ownedBadges.has(tier.badgeId) ? 0 : 24 },
      { kind: 'title', weight: (!ownedCosmetics.has(titleForRank) && !ownedCosmetics.has(`premium:${titleForRank}`)) ? 18 : 0 },
      { kind: 'skin', weight: 16 },
      { kind: 'profile', weight: 14 },
      { kind: 'emporium', weight: 12 },
      { kind: 'crate', weight: 22 },
      { kind: 'petSkin', weight: 14 },
      { kind: 'gemsOnly', weight: 24 },
    ] : [
      { kind: 'badge', weight: ownedBadges.has(tier.badgeId) ? 0 : 18 },
      { kind: 'title', weight: (!ownedCosmetics.has(titleForRank) && !ownedCosmetics.has(`premium:${titleForRank}`)) ? 14 : 0 },
      { kind: 'skin', weight: 8 },
      { kind: 'profile', weight: 0 },
      { kind: 'emporium', weight: 0 },
      { kind: 'crate', weight: 24 },
      { kind: 'petSkin', weight: 12 },
      { kind: 'gemsOnly', weight: 46 },
    ];
    const kind = pickWeightedKind(prizeWeights, randFloat);

    if (kind === 'badge') {
      badges.push(tier.badgeId);
    } else if (kind === 'title') {
      cosmetics.push(titleForRank);
    } else if (kind === 'skin') {
      const wantBoat = randFloat() < 0.55;
      if (wantBoat) {
        const boatPool = safeRank === 1 ? ['derby_starsteel', ...RARE_BOAT_SKINS] : safeRank === 2 ? RARE_BOAT_SKINS : RARE_BOAT_SKINS.slice(4);
        const skin = pickUnowned(boatPool, id => ownedBoats.has(id), randFloat);
        if (skin) boatSkins.push(skin);
        else crates.push({ rank: crateRank, count: crateCount });
      } else {
        const rodPool = safeRank === 1 ? ['derby_voidgold', ...RARE_ROD_SKINS] : safeRank === 2 ? RARE_ROD_SKINS : RARE_ROD_SKINS.slice(2);
        const rod = pickUnowned(rodPool, id => ownedRods.has(id), randFloat);
        if (rod) rodSkins.push(rod);
        else crates.push({ rank: crateRank, count: crateCount });
      }
    } else if (kind === 'profile') {
      const scenePool = safeRank === 1 ? ['derby-halls-of-starlight', ...LIVING_BACKGROUNDS] : [];
      const borderPool = safeRank === 1 ? ['derby-sovereign-halo', ...PROFILE_BORDERS] : PROFILE_BORDERS.slice(0, 3);
      const pickedProfile = (safeRank === 1 && scenePool.length && randFloat() < 0.58)
        ? pickUnowned(scenePool, id => ownedProfile.has(id), randFloat)
        : pickUnowned(borderPool, id => ownedProfile.has(id), randFloat);
      if (pickedProfile) profileCosmetics.push(pickedProfile);
      else crates.push({ rank: crateRank, count: crateCount });
    } else if (kind === 'emporium') {
      const bundleChance = safeRank === 1 ? 0.30 : 0;
      if (randFloat() < bundleChance) {
        const pickedBundle = pickUnowned(EMPORIUM_BUNDLES, id => ownedBundles.has(id), randFloat);
        if (pickedBundle && COLLECTION_BY_ID[pickedBundle]) {
          bundleId = pickedBundle;
          for (const cid of Object.values(COLLECTION_BY_ID[pickedBundle].pieces || {})) {
            if (Object.hasOwn(COSMETICS, cid) && !COSMETICS[cid].derbyOnly) cosmetics.push(cid);
          }
        }
      }
      if (!bundleId) {
        const empId = pickUnowned(EMPORIUM_ITEMS, id => ownedCosmetics.has(`premium:${id}`) || ownedCosmetics.has(id), randFloat);
        if (empId) cosmetics.push(empId);
        else crates.push({ rank: crateRank, count: crateCount });
      }
    } else if (kind === 'petSkin') {
      const comp = pickUnowned(COMPANION_SKINS, id => ownedPetSkins.has(id), randFloat);
      if (comp) petSkins.push(comp);
      else crates.push({ rank: crateRank, count: crateCount });
    } else if (kind === 'crate') {
      crates.push({ rank: crateRank, count: crateCount });
    } else {
      bonusGems += safeRank === 2 ? 30 : 12;
    }
  }

  const totalGems = baseGems + bonusGems;
  const uniqueBadges = [...new Set(badges)];
  const uniqueCosmetics = [...new Set(cosmetics)].filter(id => Object.hasOwn(COSMETICS, id));
  const uniqueProfile = [...new Set(profileCosmetics)].filter(id => Object.hasOwn(PROFILE_COSMETICS, id));

  const displayItems = [
    {
      kind: 'gems',
      label: `${totalGems.toLocaleString()} Starlight Gems`,
      rarity: safeRank === 1 ? (isJackpot ? 'mythic' : 'legendary') : safeRank === 2 ? 'epic' : 'rare',
      detail: bonusGems > 0 ? `Includes +${bonusGems} Bonus Gems` : `${tier.label} Gem Treasury`,
    },
  ];

  // Add the single rolled prize card (so displayItems is strictly 1 or 2 items)
  if (bundleId && COLLECTION_BY_ID[bundleId]) {
    displayItems.push({ kind: 'bundle', id: bundleId, label: `${COLLECTION_BY_ID[bundleId].name} (Full Bundle)`, rarity: 'mythic', detail: 'Complete Starlight Emporium Collection unlocked!' });
  } else if (uniqueBadges[0] && DERBY_BADGES[uniqueBadges[0]]) {
    const meta = DERBY_BADGES[uniqueBadges[0]];
    displayItems.push({ kind: 'badge', id: meta.id, label: meta.name, rarity: meta.rarity, detail: 'Prestigious Profile Crest Badge' });
  } else if (boatSkins[0]) {
    const skinId = boatSkins[0];
    displayItems.push({ kind: 'boatSkin', id: skinId, label: skinId === 'derby_starsteel' ? 'Astral Sovereign Steel (Exclusive)' : `Boat Finish: ${skinId.replaceAll('_', ' ')}`, rarity: skinId === 'derby_starsteel' ? 'mythic' : 'rare', detail: 'Ship Hull Finish' });
  } else if (rodSkins[0]) {
    const rodId = rodSkins[0];
    displayItems.push({ kind: 'rodSkin', id: rodId, label: rodId === 'derby_voidgold' ? 'Sovereign Voidgold Rod (Exclusive)' : `Rod Skin: ${rodId.replaceAll('_', ' ')}`, rarity: rodId === 'derby_voidgold' ? 'mythic' : 'epic', detail: 'Fishing Rod Skin' });
  } else if (uniqueProfile[0] && PROFILE_COSMETICS[uniqueProfile[0]]) {
    const meta = PROFILE_COSMETICS[uniqueProfile[0]];
    displayItems.push({ kind: meta.slot === 'border' ? 'border' : 'background', id: meta.id, label: meta.name, rarity: meta.rarity, detail: meta.slot === 'border' ? 'Profile Border' : 'Living Profile Background' });
  } else if (uniqueCosmetics[0] && COSMETICS[uniqueCosmetics[0]]) {
    const meta = COSMETICS[uniqueCosmetics[0]];
    displayItems.push({ kind: 'cosmetic', id: meta.id, label: meta.name, rarity: meta.rarity || (meta.derbyOnly ? 'mythic' : 'epic'), detail: meta.slot === 'title' ? 'Exclusive Captain Title' : `Emporium ${meta.slot}` });
  } else if (petSkins[0]) {
    const token = petSkins[0];
    const [, petId, skinName] = token.split(':');
    displayItems.push({ kind: 'petSkin', id: token, label: `${petId[0].toUpperCase() + petId.slice(1)} Skin: ${skinName}`, rarity: 'rare', detail: 'Companion Coat Cosmetic' });
  } else if (crates[0]) {
    const c = crates[0];
    const crateMeta = CRATE_RANKS.find(r => r.rank === c.rank) || CRATE_RANKS[Math.min(2, CRATE_RANKS.length - 1)];
    displayItems.push({ kind: 'crate', id: crateMeta.id, rank: c.rank, count: c.count, label: `${c.count}× ${crateMeta.name}`, rarity: crateMeta.rarity || 'epic', detail: 'Added directly to Inventory Vault' });
  }

  return {
    weekId,
    challengeId,
    rank: safeRank,
    jackpot: isJackpot,
    gems: totalGems,
    baseGems,
    bonusGems,
    badges: uniqueBadges,
    newBadges: uniqueBadges.filter(b => !ownedBadges.has(b)),
    cosmetics: uniqueCosmetics,
    profileCosmetics: uniqueProfile,
    boatSkins: [...new Set(boatSkins)],
    rodSkins: [...new Set(rodSkins)],
    petSkins: [...new Set(petSkins)],
    crates,
    bundleId,
    items: displayItems,
  };
}

/**
 * Return the concrete 1-2 randomized weekly rewards rolled for a given week, challenge, and placement.
 */
export function getWeeklyDerbyPodiumPreview({ weekId = 0, challengeId = 'derby', rank = 1 } = {}) {
  return rollWeeklyDerbyReward(
    { rank, weekId, challengeId, owned: {} },
    weeklyDerbyPrng(weekId, challengeId, rank),
  );
}

export function applyWeeklyDerbyRewardToSaveAndWallet(state, wallet = {}, reward = {}) {
  const nextCosmetics = new Set(Array.isArray(wallet.cosmetics) ? wallet.cosmetics : []);
  state.ownedPremiumCosmetics = Array.isArray(state.ownedPremiumCosmetics) ? [...state.ownedPremiumCosmetics] : [];
  state.profileCosmetics = Array.isArray(state.profileCosmetics) ? [...state.profileCosmetics] : [];
  state.ownedBoatSkins = Array.isArray(state.ownedBoatSkins) ? [...state.ownedBoatSkins] : ['default'];
  state.ownedRodSkins = Array.isArray(state.ownedRodSkins) ? [...state.ownedRodSkins] : ['classic'];
  state.derbyBadges = Array.isArray(state.derbyBadges) ? [...state.derbyBadges] : [];
  state.inventory = Array.isArray(state.inventory) ? [...state.inventory] : [];
  state.ownedPetSkins = state.ownedPetSkins && typeof state.ownedPetSkins === 'object' ? { ...state.ownedPetSkins } : {};

  for (const badgeId of reward.badges || []) {
    if (Object.hasOwn(DERBY_BADGES, badgeId) && !state.derbyBadges.includes(badgeId)) {
      state.derbyBadges.push(badgeId);
    }
  }
  for (const cid of reward.cosmetics || []) {
    if (!Object.hasOwn(COSMETICS, cid)) continue;
    if (!state.ownedPremiumCosmetics.includes(cid)) state.ownedPremiumCosmetics.push(cid);
    nextCosmetics.add(`premium:${cid}`);
  }
  for (const pid of reward.profileCosmetics || []) {
    if (Object.hasOwn(PROFILE_COSMETICS, pid)) {
      if (!state.profileCosmetics.includes(pid)) state.profileCosmetics.push(pid);
      nextCosmetics.add(`profile:${pid}`);
    }
  }
  for (const skinId of reward.boatSkins || []) {
    if (!state.ownedBoatSkins.includes(skinId)) state.ownedBoatSkins.push(skinId);
    nextCosmetics.add(`boatSkin:${skinId}`);
  }
  for (const rodId of reward.rodSkins || []) {
    if (!state.ownedRodSkins.includes(rodId)) state.ownedRodSkins.push(rodId);
    nextCosmetics.add(`rodSkin:${rodId}`);
  }
  for (const token of reward.petSkins || []) {
    const [, petId, skinName] = String(token).split(':');
    if (!petId || !skinName) continue;
    state.ownedPetSkins[petId] = Array.isArray(state.ownedPetSkins[petId]) ? [...state.ownedPetSkins[petId]] : ['default'];
    if (!state.ownedPetSkins[petId].includes(skinName)) state.ownedPetSkins[petId].push(skinName);
    nextCosmetics.add(token);
  }
  for (const crate of reward.crates || []) {
    const rankCfg = CRATE_RANKS.find(r => r.rank === crate.rank) || CRATE_RANKS[Math.min(2, CRATE_RANKS.length - 1)];
    const qty = Math.max(1, Math.min(5, Math.floor(crate.count || 1)));
    for (let i = 0; i < qty; i++) {
      state.inventory.push({
        instanceId: `derby_crate_${reward.weekId || Date.now()}_${i}`,
        id: rankCfg.id,
        name: rankCfg.name,
        type: 'trinket',
        category: 'crate',
        rarity: rankCfg.rarity || 'epic',
        isCrate: true,
        crateRank: rankCfg.rank,
        value: 0,
        caughtAt: Date.now(),
      });
    }
  }

  const nextWalletBadges = [...new Set([...(Array.isArray(wallet.derbyBadges) ? wallet.derbyBadges : []), ...state.derbyBadges])];
  const nextBundles = reward.bundleId
    ? [...new Set([...(Array.isArray(wallet.bundleProducts) ? wallet.bundleProducts : []), reward.bundleId])]
    : [...new Set(Array.isArray(wallet.bundleProducts) ? wallet.bundleProducts : [])];

  return {
    cosmetics: [...nextCosmetics],
    bundleProducts: nextBundles,
    derbyBadges: nextWalletBadges,
  };
}
