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
    summary: '150–220 Gems · Exclusive Title & Gold Crest · Rare Skin / Living Background / Border · High-Tier Mystery Crate · Shot at Unpurchasable Astral Crown Jackpot & Full Emporium Bundle',
  }),
  2: Object.freeze({
    rank: 2,
    label: '2nd Place',
    medal: 'Silver Podium',
    color: '#e2e8f0',
    gemRange: [85, 130],
    badgeId: 'derby_silver_crest',
    jackpotChance: 0.018,
    summary: '85–130 Gems · Exclusive Title & Silver Crest · Boat/Rod Skin, Living Scene or Companion Skin · Sealed Abyssal/Sunken Crate · Shot at Rare Emporium Reward',
  }),
  3: Object.freeze({
    rank: 3,
    label: '3rd Place',
    medal: 'Bronze Podium',
    color: '#fdba74',
    gemRange: [45, 75],
    badgeId: 'derby_bronze_crest',
    jackpotChance: 0.008,
    summary: '45–75 Gems · Tidebreaker Crest & Title · Rare Skin, Border, or Emporium Piece · Corsair/Gilded Crate · Small Chance at Exclusive Podium Jackpot',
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

function pickUnowned(pool, isOwned, randFloat) {
  const unowned = pool.filter(id => !isOwned(id));
  return unowned.length ? pick(unowned, randFloat) : null;
}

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

  let gems = intRange(tier.gemRange, randFloat);
  let bonusGems = 0;
  const jackpotRoll = randFloat();
  const isJackpot = jackpotRoll < tier.jackpotChance;

  const badgeId = (isJackpot && safeRank === 1) ? 'derby_mythic_emblem' : tier.badgeId;
  const titleId = safeRank === 1 ? 'derby-sovereign' : safeRank === 2 ? 'derby-champion' : 'derby-tidebreaker';
  const crateRank = safeRank === 1 ? 5 : safeRank === 2 ? (randFloat() < 0.55 ? 5 : 4) : (randFloat() < 0.45 ? 4 : 3);
  const crateCount = safeRank === 1 ? 2 : 1;

  const boatSkins = [];
  const rodSkins = [];
  const cosmetics = [titleId];
  const profileCosmetics = [];
  const petSkins = [];
  const badges = [badgeId];
  const crates = [{ rank: crateRank, count: crateCount }];
  let bundleId = null;

  if (isJackpot) {
    // Ultra-rare unpurchasable exclusive podium trove
    boatSkins.push('derby_starsteel');
    rodSkins.push('derby_voidgold');
    profileCosmetics.push('derby-halls-of-starlight', 'derby-sovereign-halo');
    cosmetics.push('derby-sovereign');
    badges.push('derby_mythic_emblem');
    gems += safeRank === 1 ? 140 : safeRank === 2 ? 90 : 50;
  } else {
    // 1st always rolls a rare boat/rod skin + living background/border + Emporium reward (or bundle on high roll)
    if (safeRank === 1 || randFloat() < (safeRank === 2 ? 0.78 : 0.48)) {
      const wantBoat = randFloat() < 0.55;
      if (wantBoat) {
        const skin = pickUnowned(RARE_BOAT_SKINS, id => ownedBoats.has(id), randFloat) || (randFloat() < 0.35 && !ownedBoats.has('derby_starsteel') ? 'derby_starsteel' : null);
        if (skin) boatSkins.push(skin); else bonusGems += 28;
      } else {
        const rod = pickUnowned(RARE_ROD_SKINS, id => ownedRods.has(id), randFloat) || (randFloat() < 0.35 && !ownedRods.has('derby_voidgold') ? 'derby_voidgold' : null);
        if (rod) rodSkins.push(rod); else bonusGems += 24;
      }
    }

    if (safeRank <= 2 || randFloat() < 0.55) {
      const scenePool = safeRank === 1 ? ['derby-halls-of-starlight', ...LIVING_BACKGROUNDS] : LIVING_BACKGROUNDS;
      const borderPool = safeRank === 1 ? ['derby-sovereign-halo', ...PROFILE_BORDERS] : PROFILE_BORDERS;
      const rollProfile = randFloat() < 0.5
        ? pickUnowned(scenePool, id => ownedProfile.has(id), randFloat)
        : pickUnowned(borderPool, id => ownedProfile.has(id), randFloat);
      if (rollProfile) profileCosmetics.push(rollProfile);
      else bonusGems += 22;
    }

    // Starlight Emporium item / rare full bundle / companion skin
    const bundleChance = safeRank === 1 ? 0.16 : safeRank === 2 ? 0.06 : 0.02;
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
      else bonusGems += 20;
    }

    if (randFloat() < (safeRank === 1 ? 0.45 : safeRank === 2 ? 0.3 : 0.18)) {
      const comp = pickUnowned(COMPANION_SKINS, id => ownedPetSkins.has(id), randFloat);
      if (comp) petSkins.push(comp);
    }
  }

  // Convert already-owned exclusives cleanly to Gems
  const uniqueBadges = [...new Set(badges)];
  const newBadges = uniqueBadges.filter(b => !ownedBadges.has(b));
  const uniqueCosmetics = [...new Set(cosmetics)].filter(id => Object.hasOwn(COSMETICS, id));
  const newCosmetics = uniqueCosmetics.filter(id => !ownedCosmetics.has(`premium:${id}`) && !ownedCosmetics.has(id));
  if (newCosmetics.length < uniqueCosmetics.length) {
    bonusGems += (uniqueCosmetics.length - newCosmetics.length) * 14;
  }

  const newProfile = [...new Set(profileCosmetics)].filter(id => Object.hasOwn(PROFILE_COSMETICS, id) && !ownedProfile.has(id));
  if (newProfile.length < profileCosmetics.length) {
    bonusGems += (profileCosmetics.length - newProfile.length) * 18;
  }

  const totalGems = gems + bonusGems;
  const crateMeta = CRATE_RANKS.find(c => c.rank === crateRank) || CRATE_RANKS[Math.min(2, CRATE_RANKS.length - 1)];

  const displayItems = [];
  displayItems.push({ kind: 'gems', label: `${totalGems.toLocaleString()} Starlight Gems`, rarity: isJackpot ? 'mythic' : 'legendary', detail: bonusGems > 0 ? `Includes +${bonusGems} duplicate bonus Gems` : `${tier.label} Gem Treasury` });
  for (const b of newBadges) {
    const meta = DERBY_BADGES[b];
    if (meta) displayItems.push({ kind: 'badge', id: b, label: meta.name, rarity: meta.rarity, detail: 'Prestigious Profile Crest Badge' });
  }
  if (!newBadges.length && uniqueBadges[0]) {
    const meta = DERBY_BADGES[uniqueBadges[0]];
    if (meta) displayItems.push({ kind: 'badge', id: meta.id, label: `${meta.name} (Honor)`, rarity: meta.rarity, detail: 'Podium Honor Crest retained' });
  }
  if (bundleId && COLLECTION_BY_ID[bundleId]) {
    displayItems.push({ kind: 'bundle', id: bundleId, label: `${COLLECTION_BY_ID[bundleId].name} (Full Bundle)`, rarity: 'mythic', detail: 'Complete Starlight Emporium Collection unlocked!' });
  }
  for (const skinId of boatSkins) {
    displayItems.push({ kind: 'boatSkin', id: skinId, label: skinId === 'derby_starsteel' ? 'Astral Sovereign Steel (Exclusive)' : `Boat Finish: ${skinId.replaceAll('_', ' ')}`, rarity: skinId === 'derby_starsteel' ? 'mythic' : 'rare', detail: 'Ship Hull Finish' });
  }
  for (const rodId of rodSkins) {
    displayItems.push({ kind: 'rodSkin', id: rodId, label: rodId === 'derby_voidgold' ? 'Sovereign Voidgold Rod (Exclusive)' : `Rod Skin: ${rodId.replaceAll('_', ' ')}`, rarity: rodId === 'derby_voidgold' ? 'mythic' : 'epic', detail: 'Fishing Rod Skin' });
  }
  for (const profId of newProfile) {
    const meta = PROFILE_COSMETICS[profId];
    if (meta) displayItems.push({ kind: meta.slot === 'border' ? 'border' : 'background', id: profId, label: meta.name, rarity: meta.rarity, detail: meta.slot === 'border' ? 'Profile Border' : 'Living Profile Background' });
  }
  for (const cid of newCosmetics) {
    const meta = COSMETICS[cid];
    if (meta && !bundleId) displayItems.push({ kind: 'cosmetic', id: cid, label: meta.name, rarity: meta.rarity || (meta.derbyOnly ? 'mythic' : 'epic'), detail: meta.slot === 'title' ? 'Exclusive Captain Title' : `Emporium ${meta.slot}` });
  }
  for (const token of petSkins) {
    const [, petId, skinName] = token.split(':');
    displayItems.push({ kind: 'petSkin', id: token, label: `${petId[0].toUpperCase() + petId.slice(1)} Skin: ${skinName}`, rarity: 'rare', detail: 'Companion Coat Cosmetic' });
  }
  displayItems.push({ kind: 'crate', id: crateMeta.id, rank: crateRank, count: crateCount, label: `${crateCount}× ${crateMeta.name}`, rarity: crateMeta.rarity || 'epic', detail: 'Added directly to Inventory Vault' });

  return {
    weekId,
    challengeId,
    rank: safeRank,
    jackpot: isJackpot,
    gems: totalGems,
    baseGems: gems,
    bonusGems,
    badges: uniqueBadges,
    newBadges,
    cosmetics: newCosmetics,
    profileCosmetics: newProfile,
    boatSkins: [...new Set(boatSkins)],
    rodSkins: [...new Set(rodSkins)],
    petSkins: [...new Set(petSkins)],
    crates,
    bundleId,
    items: displayItems,
  };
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
    if (Object.hasOwn(PROFILE_COSMETICS, pid) && !state.profileCosmetics.includes(pid)) {
      state.profileCosmetics.push(pid);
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
