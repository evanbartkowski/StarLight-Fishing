import { PET_DEFINITIONS } from '../data/PetsData.js';
import {merchantPrice} from '../data/MerchantPrices.js';
import { createHollowState, normalizeHollow } from '../../functions/shared/HollowModel.js';
import { normalizeCavernState } from '../../functions/shared/CavernModel.js';
import { SANCTUARY_DECOR } from '../../functions/shared/SanctuaryCatalog.js';
import { ALL_CAVERN_CREATURES, CAVERN_MYTHICAL_FISH, CAVE_JOURNAL_PAGES, CAVE_JOURNAL_PERK, CAVE_MASTERY_REWARDS } from '../../functions/shared/CavernCatalog.js';
import { PET_SKINS, normalizePetLooks } from '../data/PetSkins.js';
import { recoverCasinoRound } from './CasinoTable.js';
import { DAILY_GEMS, DAILY_REWARDS, DAILY_MYSTERY_POOL, APPEARANCE_PRICES, achievementGems, utcDay } from '../data/GemEconomy.js';
import { CRATE_RANKS } from '../data/CrateData.js';
import { ANGLER_OPTIONS, AQUARIUM_OPTIONS, AQUARIUM_PRICES, normalizeCustomization, normalizeBoatColors, BOAT_TRINKETS, BOAT_SKIN_OPTIONS, EXOTIC_BOAT_HULLS, MERCHANT_EXCLUSIVE_HATS, MERCHANT_HAT_COSTS, ROD_SKINS, PLAYER_TITLES } from '../data/CustomizationData.js';
import { FANTASY_SEAS, canUnlockSea } from '../entities/SeasData.js';
import { TREASURE_ITEMS } from '../data/TreasureData.js';
import { FOSSIL_COLLECTIONS } from '../data/Fossils.js';
import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';
import {isSalvageSpecies} from '../data/RealmContent.js';
import { ACHIEVEMENTS } from '../data/AchievementsData.js';
import { FISH_SPECIES, getSpeciesIcon } from '../data/FishData.js';
import { LEGENDARY_SPECIES } from '../data/legendaries.js';
import { getRandomBottleMessage, normalizeBottleMessage, archiveBottleMessages, SEA_ECHO_IDS, SEA_ECHOES } from '../data/DriftMessages.js';
import { calculateGradeTier, claimZonePerk } from '../data/almanac.config.js';
import {normalizeRealmMastery,reconcileRealmMastery,claimRealmCinematic,realmSaleMultiplier} from './RealmMastery.js';
import { accountManager } from './AccountManager.js';
import { normalizeNPCMemories } from './NPCMemory.js';
import { SUNKEN_PAGE_BY_ID, normalizeSunkenPages, normalizeSunkenPageRolls } from '../data/SunkenPages.js';
import { normalizePremium } from '../../functions/shared/GemShopCatalog.js';
import { syncBlessingRotation, purchaseShopBlessing } from '../../functions/shared/ShopBlessings.js';
import {PROFILE_COSMETICS} from '../../functions/shared/ProfileCosmetics.js';
import {syncProgression,progressionEntries} from './ProgressionNotices.js';
import {
  XP_BALANCE,
  computeXpRequired,
  computeEffectiveXpMultiplier,
  computeDepthExplorationXp,
  computeEffectiveSellMultiplier,
} from '../data/BalanceConfig.js';

const STORAGE_KEY = 'seven_seas_fishing_save_v2';
const LEGACY_STORAGE_KEY = 'fishing_game_save_v1';
const CRATE_TREASURES_BY_ID = new Map(
  TREASURE_ITEMS.filter(entry => entry.isCrate).map(entry => [entry.id, entry])
);

export class SaveSystem {
  constructor() {
    this.storageKey = accountManager.getActiveSaveKey();
    this.data = this.getDefaultData();
    this.onAchievementUnlocked = null; // Callback for toast notification
    this.onLevelUp = null; // Callback for level up notification
    this.applyRuntimeSettings();
  }

  getDefaultData() {
    const upgrades = {};
    Object.keys(UPGRADE_DEFINITIONS).forEach((k) => {
      upgrades[k] = 0;
    });

    return {
      level: 0,
      gems: 0,
      dailyLogin: { lastDay: null, streak: 0, totalClaims: 0 },
      profileCosmetics: [],
      profileCustomization: {border:'matching',background:null},
      progressionNotices: null,
      ownedAppearance: [],
      gemEconomyVersion: 1,
      achievementClaimVersion: 1,
      appearance: normalizeCustomization(ANGLER_OPTIONS),
      boatSkin: 'default',
      boatColors: { hull: 'default', trim: 'default', sails: 'default' },
      ownedBoatSkins: ['default'],
      boatHullStyle: 'standard',
      ownedBoatHulls: ['standard'],
      boatTrinket: 'none',
      ownedBoatTrinkets: ['none'],
      rodSkin: 'classic',
      ownedRodSkins: ['classic'],
      playerTitle: 'none',
      unlockedTitles: ['none'],
      derbyBadges: [],
      ...normalizePetLooks(),
      xp: 0,
      coins: 0,
      upgrades,
      traps: {
        count: 0, // Starts at 0 until bought in the Tackle Shop
        items: [],
        maxStorage: 0,
      },
      pets: {
        cat: false,
        pelican: false,
        dolphin: false,
        shark: false,
      },
      museumDisplays: [],
      skeletons: {
        megalodonJaw: 0, // 0 / 4 pieces
        dunkleosteus: 0, // 0 / 4 pieces
        plesiosaur: 0,   // 0 / 4 pieces
      },
      currentSea: 1,
      hollow: createHollowState(globalThis.crypto?.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Math.floor(Math.random()*4294967296)),
      caverns: {seed:0,serial:0,visits:0},
      unlockedSeas: [1],
      currentZone: 'sunken_shallows',
      unlockedZones: ['sunken_shallows'],
      buffs: {},
      shopBlessings: null,
      stats: {
        totalFishCaught: 0,
        maxDepthReached: 0,
        totalGoldEarned: 0,
        totalTreasureCollected: 0,
        totalFossilsCollected: 0,
        rareFishCaught: 0,
        epicFishCaught: 0,
        legendaryFishCaught: 0,
        mythicsCaught: 0,
        shinyFishCaught: 0,
        goldCrowns: 0,
        silverCrowns: 0,
        totalTrapsHarvested: 0,
        fullHauls: 0,
        perfectDives: 0,
        uniqueSpeciesCaught: 0,
        totalCasts: 0,
        totalCratesOpened: 0,
        biggestCatchCm: 0,
        heaviestCatchKg: 0,
        biggestCatchName: 'None',
        npcInteractionsCount: 0,
        perfectReelsInARow: 0,
        maxPerfectReelStreak: 0,
        seasUnlockedCount: 1,
        legendariesPerSea: {},
      },
      inventory: [],
      bottleMessages: [],
      ownedPremiumCosmetics: [],
      dawnNavigatorClaimed: false,
      premiumLoadout: { vessel: null, hook: null, companion: null, fishing: null, water:null, title:null, profile:null, aquarium:null, catch:null, line:null, transition:null, treasure:null, sky:null },
      sunkenPages: {},
      lastSunkenPageCast: 0,
      sunkenPageRolls: {},
      npcMemories: normalizeNPCMemories(),
      echoesRewardUnlocked: false,
      aquarium: {
        isUnlocked: false,
        tier: 0,
        maxCapacity: 0,
        theme: 'reef',
        unlockedThemes: ['reef'],
        slottedItemIds: [],
        lastTipCollectedAt: Date.now(),
      },
      unlockedBobbers: ['pelican_bobber'],
      discoveredFrequency777: false,
      easterEggsFound: [],
      worldTime: 600,
      currentWeather: 'CLEAR',
      zonePerks: {}, // perkId -> true
      realmMastery: {}, // realmId -> completion and one-time cinematic receipts
      aberrations: {}, // speciesId -> count
      journal: {}, // speciesId -> { count, maxSize, minSize, maxWeight, shinyCount, goldCrown, silverCrown, firstCaughtAt, bestGrade, aberrationCount }
      fossils: {}, // fossilId -> { count, firstFoundAt }
      fossilCollectionsRewarded: {}, // collectionId -> true
      relics: {}, // relicId -> { count, restored: boolean, restoredAt: number, gemsAwarded: boolean }
      achievements: {}, // achId -> { unlocked: boolean, unlockedAt: number }
      settings: {
        musicVolume: 0.5,
        sfxVolume: 0.7,
        isMuted: false,
        hasSeenTutorial: false,
        hasSeenOpeningVoyage: false,
        openingVoyagePending: false,
        hasStartedAdventure: false,
        hasSeenCaptainWelcome: false,
        alwaysAskOnCatch: true,
        hideSeabedTraps: false,
        showHoverNames: true,
        disableLegendaryRainbowLights: false,
        echoesAuraEnabled: false,
        showShopRecommendation: true,
      },
      shownLevelTips: [],
      hasSeenEndgame: false,
    };
  }

  applyRuntimeSettings() {
    if (!globalThis.__starlightSettings || typeof globalThis.__starlightSettings !== 'object') {
      globalThis.__starlightSettings = {};
    }
    const settings = this.data?.settings || {};
    globalThis.__starlightSettings.disableLegendaryRainbowLights = Boolean(settings.disableLegendaryRainbowLights);
    globalThis.__starlightSettings.showHoverNames = settings.showHoverNames !== false;
  }

  getXpRequired(level) {
    return computeXpRequired(level);
  }

  addXp(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    const xpMult = this.getXpBonusMultiplier();
    this.data.xp += Math.round(amount * xpMult);

    let xpReq = this.getXpRequired(this.data.level);
    let leveledUp = false;

    while (this.data.xp >= xpReq) {
      this.data.xp -= xpReq;
      this.data.level += 1;
      leveledUp = true;

      if (this.data.level >= PET_DEFINITIONS.shark.reqLevel) this.unlockPet('shark');

      // Level up cash reward
      const bonusGold = Math.min(750, this.data.level * 100);
      this.data.coins += bonusGold;
      this.data.stats.totalGoldEarned += bonusGold;

      if (this.onLevelUp) {
        this.onLevelUp(this.data.level);
      }
      xpReq = this.getXpRequired(this.data.level);
    }

    if (leveledUp) {
      this.checkAchievements();
    }
    this.save();
  }

  addXP(amount) {
    return this.addXp(amount);
  }

  getActiveStorageKey() {
    return this.storageKey;
  }

  getSaveDataForUser(username) {
    try {
      const key = accountManager.getSaveKeyForUser(username);
      let raw = localStorage.getItem(key);
      if (!raw && !username) {
        raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      }
      if (!raw) {
        return { level: 0, coins: 0, speciesCount: 0 };
      }
      const parsed = JSON.parse(raw);
      const journal = parsed.journal || {};
      const speciesCount = Object.keys(journal).filter(k => (journal[k]?.count > 0 || journal[k]?.timesCaught > 0)).length;
      return {
        level: (parsed.level === 1 && (!parsed.xp || parsed.xp === 0) && (!parsed.stats?.totalFishCaught || parsed.stats.totalFishCaught === 0)) ? 0 : Math.max(0, parsed.level ?? 0),
        coins: Math.max(0, parsed.coins || 0),
        speciesCount,
      };
    } catch (e) {
      return { level: 0, coins: 0, speciesCount: 0 };
    }
  }

  getScoreboardData() {
    const registered = accountManager.getRegisteredAccounts();
    const activeUsername = (accountManager.getCurrentUser() || '').toLowerCase();

    return registered.map((acc) => {
      const isCurrent = acc.username.toLowerCase() === activeUsername;
      let level = 0;
      let xp = 0;
      let coins = 0;
      let totalGoldEarned = 0;
      let totalFishCaught = 0;
      let maxDepthReached = 0;
      let goldCrowns = 0;
      let currentSea = 1;

      if (isCurrent) {
        level = Math.max(0, this.data.level ?? 0);
        xp = Math.max(0, this.data.xp || 0);
        coins = Math.max(0, this.data.coins || 0);
        totalGoldEarned = Math.max(0, this.data.stats?.totalGoldEarned ?? coins);
        totalFishCaught = Math.max(0, this.data.stats?.totalFishCaught || 0);
        maxDepthReached = Math.max(0, this.data.stats?.maxDepthReached || 0);
        goldCrowns = Math.max(0, this.data.stats?.goldCrowns || 0);
        currentSea = this.data.currentSea || 1;
      } else {
        try {
          const key = accountManager.getSaveKeyForUser(acc.username);
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            level = Math.max(0, parsed.level ?? 0);
            xp = Math.max(0, parsed.xp || 0);
            coins = Math.max(0, parsed.coins || 0);
            totalGoldEarned = Math.max(0, parsed.stats?.totalGoldEarned ?? coins);
            totalFishCaught = Math.max(0, parsed.stats?.totalFishCaught || 0);
            maxDepthReached = Math.max(0, parsed.stats?.maxDepthReached || 0);
            goldCrowns = Math.max(0, parsed.stats?.goldCrowns || 0);
            currentSea = parsed.currentSea || 1;
          }
        } catch (e) {
          console.warn('Error reading score data for user', acc.username, e);
        }
      }

      return {
        username: acc.username,
        level,
        xp,
        coins,
        totalGoldEarned,
        totalFishCaught,
        maxDepthReached,
        goldCrowns,
        currentSea,
        createdAt: acc.createdAt || Date.now(),
        isCurrent,
      };
    });
  }

  switchToAccount(username) {
    if (username) {
      accountManager.activeUser = username;
      accountManager.saveActiveSession(username);
    } else {
      accountManager.continueAsGuest();
    }
    return this.load();
  }

  load() {
    try {
      this.storageKey = accountManager.getActiveSaveKey();
      const storageKey = this.getActiveStorageKey();
      let raw = localStorage.getItem(storageKey);
      if (!raw && accountManager.isGuest()) {
        // Try importing legacy save if present for guest
        raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      }

      if (!raw) {
        this.data = this.getDefaultData();
        syncProgression(this.data);
        this.onProgressionChange?.();
        return this.data;
      }

      const parsed = JSON.parse(raw);
      const def = this.getDefaultData();
      const recoveredUpgrades={...def.upgrades,...parsed.upgrades};
      for(const [id,definition] of Object.entries(UPGRADE_DEFINITIONS)){
        const tier=recoveredUpgrades[id];
        recoveredUpgrades[id]=Number.isFinite(tier)?Math.max(0,Math.min(definition.tiers.length-1,Math.floor(tier))):0;
      }

      // Deep merge with defaults to avoid null references
      this.data = {
        ...def,
        ...parsed,
        level: (parsed.level === 1 && (!parsed.xp || parsed.xp === 0) && (!parsed.stats?.totalFishCaught || parsed.stats.totalFishCaught === 0)) ? 0 : Number.isFinite(parsed.level)?Math.max(0,Math.floor(parsed.level)):0,
        gems: Number.isFinite(parsed.gems) ? Math.max(0, Math.floor(parsed.gems)) : 0,
        dailyLogin: { ...def.dailyLogin, ...(parsed.dailyLogin || {}) },
        ownedAppearance: Array.isArray(parsed.ownedAppearance) ? parsed.ownedAppearance : [],
        boatSkin: parsed.boatSkin || 'default',
        boatColors: normalizeBoatColors(parsed.boatColors),
        ownedBoatSkins: Array.isArray(parsed.ownedBoatSkins) ? parsed.ownedBoatSkins : ['default'],
        boatHullStyle: parsed.boatHullStyle || 'standard',
        ownedBoatHulls: Array.isArray(parsed.ownedBoatHulls) ? parsed.ownedBoatHulls : ['standard'],
        boatTrinket: parsed.boatTrinket || 'none',
        ownedBoatTrinkets: Array.isArray(parsed.ownedBoatTrinkets) ? parsed.ownedBoatTrinkets : ['none'],
        rodSkin: ROD_SKINS[parsed.rodSkin] ? parsed.rodSkin : 'classic',
        ownedRodSkins: Array.isArray(parsed.ownedRodSkins) ? [...new Set(['classic', ...parsed.ownedRodSkins])] : ['classic'],
        playerTitle: PLAYER_TITLES[parsed.playerTitle] ? parsed.playerTitle : 'none',
        unlockedTitles: Array.isArray(parsed.unlockedTitles) ? [...new Set(['none', ...parsed.unlockedTitles])] : ['none'],
        derbyBadges: Array.isArray(parsed.derbyBadges) ? [...new Set(parsed.derbyBadges)] : [],
        xp: Number.isFinite(parsed.xp)?Math.max(0,parsed.xp):0,
        coins: Number.isFinite(parsed.coins)?Math.max(0,parsed.coins):0,
        upgrades: recoveredUpgrades,
        traps: { ...def.traps, ...(parsed.traps || {}) },
        pets: { ...def.pets, ...(parsed.pets || {}) },
        ...normalizePetLooks(parsed.ownedPetSkins, parsed.petSkins),
        skeletons: { ...def.skeletons, ...(parsed.skeletons || {}) },
        stats: { ...def.stats, ...(parsed.stats || {}) },
        unlockedBobbers: parsed.unlockedBobbers || def.unlockedBobbers || ['pelican_bobber'],
        discoveredFrequency777: Boolean(parsed.discoveredFrequency777),
        easterEggsFound: Array.isArray(parsed.easterEggsFound) ? parsed.easterEggsFound : [],
        inventory: (Array.isArray(parsed.inventory) ? parsed.inventory : []).map(item => {
          if(isSalvageSpecies({id:item.speciesId||item.species?.id||item.id})){item.speciesId||=item.species?.id||item.id;item.type='trinket';item.category='treasure';item.isTreasure=true;}
          if (item.isSunkenSafe || item.speciesId === 'sunken_safe' || String(item.id || '').startsWith('sunken_safe')) {
            item.type = 'trinket'; item.isSunkenSafe = true; item.category = 'treasure';
          }
          if (item.isBottle || item.id === 'bottle' || item.category === 'bottle') {
            item.type = 'bottle'; item.isBottle = true;
            item.bottleMessage = normalizeBottleMessage(item.bottleMessage || getRandomBottleMessage());
          }
          if (!item.type) {
            item.type = item.isRelic ? 'relic' : (item.isCrate ? 'crate' : (item.isTreasure || item.category === 'fossil' || item.category === 'treasure' ? 'trinket' : 'fish'));
          }
          return item;
        }),
        aquarium: {
          ...def.aquarium,
          decor: { substrate: 'sand', decoration: 'kelp', lighting: 'daylight', bubbles: 'normal' },
          ...(parsed.aquarium || {}),
          decor: { substrate: 'sand', decoration: 'kelp', lighting: 'daylight', bubbles: 'normal', ...(parsed.aquarium?.decor || {}) },
          slottedItemIds: Array.isArray(parsed.aquarium?.slottedItemIds) ? parsed.aquarium.slottedItemIds : [],
          unlockedThemes: Array.isArray(parsed.aquarium?.unlockedThemes) ? parsed.aquarium.unlockedThemes : ['reef'],
        },
        journal: parsed.journal || {},
        ...normalizePremium({ownedPremiumCosmetics:parsed.ownedPremiumCosmetics,premiumLoadout:parsed.premiumLoadout}),
        dawnNavigatorClaimed: Boolean(parsed.dawnNavigatorClaimed),
        sunkenPages: normalizeSunkenPages(parsed.sunkenPages),
        lastSunkenPageCast: Math.max(0, Math.floor(Number(parsed.lastSunkenPageCast) || 0)),
        sunkenPageRolls: normalizeSunkenPageRolls(parsed.sunkenPageRolls),
        npcMemories: normalizeNPCMemories(parsed.npcMemories),
        hollow: normalizeHollow(parsed.hollow, def.hollow.seed),
        caverns: normalizeCavernState(parsed.caverns,parsed.hollow?.seed||def.hollow.seed),
        fossils: parsed.fossils || {},
        fossilCollectionsRewarded: parsed.fossilCollectionsRewarded || {},
        relics: parsed.relics || {},
        achievements: parsed.achievements || {},
        currentZone: parsed.currentZone || 'sunken_shallows',
        unlockedZones: (Array.isArray(parsed.unlockedZones) && parsed.unlockedZones.length > 0) ? parsed.unlockedZones : ['sunken_shallows'],
        worldTime: typeof parsed.worldTime === 'number' ? parsed.worldTime : 600,
        currentWeather: parsed.currentWeather || 'CLEAR',
        zonePerks: parsed.zonePerks || {},
        realmMastery: normalizeRealmMastery(parsed.realmMastery),
        aberrations: parsed.aberrations || {},
        settings: { ...def.settings, ...(parsed.settings || {}) },
        casinoRound: parsed.casinoRound || null,
        coralReefs: parsed.coralReefs || { seed: 23, serial: 0, visits: 0 },
        shopBlessings: syncBlessingRotation(parsed.shopBlessings, { ...parsed, level: parsed.level || 1 }, Math.max(Date.now(), Number(parsed.shopBlessings?.lastTimestamp) || 0)).state,
        shownLevelTips: Array.isArray(parsed.shownLevelTips) ? parsed.shownLevelTips : [],
        hasSeenEndgame: Boolean(parsed.hasSeenEndgame),
      };

      // Older versions kept the letter only inside an owned bottle. Recover it
      // into the journal as well, without replacing its original text.
      const letters = [...(Array.isArray(parsed.bottleMessages) ? parsed.bottleMessages : []),
        ...this.data.inventory.filter(item => item.isBottle).map(item => item.bottleMessage)];
      this.data.bottleMessages = archiveBottleMessages(letters);
      syncProgression(this.data,{legacy:!parsed.progressionNotices});
      this.syncEchoesCollection();

      let migratedEconomy = false;
      if (!parsed.gemEconomyVersion) {
        this.data.ownedAppearance = Object.entries(normalizeCustomization(ANGLER_OPTIONS, this.data.appearance)).map(([key, value]) => `${key}:${value}`);
        this.data.gems += ACHIEVEMENTS.filter(ach => this.isAchievementUnlocked(ach.id)).reduce((sum, ach) => sum + achievementGems(ach), 0);
        this.data.gemEconomyVersion = 1;
        migratedEconomy = true;
      }

      if (!parsed.achievementClaimVersion) {
        // Earlier releases paid immediately at unlock. Never offer those rewards
        // again. Explicit pending records remain pending if a save lost its tag.
        for (const record of Object.values(this.data.achievements || {})) {
          if (record?.unlocked && typeof record.claimed !== 'boolean') {
            record.claimed = true;
            record.claimedAt = record.unlockedAt || Date.now();
          }
        }
        this.data.achievementClaimVersion = 1;
        migratedEconomy = true;
      }
      if (migratedEconomy) this.save();

      if (this.data.level >= PET_DEFINITIONS.shark.reqLevel) this.data.pets.shark = true;

      // Recalculate unique species count and fossils count
      this.data.stats.uniqueSpeciesCaught = Object.keys(this.data.journal).length;
      this.data.stats.totalFossilsCollected = Object.keys(this.data.fossils).length;

      // Sync traps count & capacity strictly with seabedTraps upgrade level
      const trapLvl = this.getUpgradeLevel('seabedTraps');
      const trapTier = UPGRADE_DEFINITIONS.seabedTraps.tiers[trapLvl] || UPGRADE_DEFINITIONS.seabedTraps.tiers[0];
      this.data.traps.count = trapTier.trapCount || 0;
      this.data.traps.maxStorage = trapTier.maxStorage || 0;

      // Sync aquarium capacity & unlocked state with personalAquarium upgrade
      const aqLvl = this.getUpgradeLevel('personalAquarium');
      const aqTier = UPGRADE_DEFINITIONS.personalAquarium?.tiers[aqLvl] || UPGRADE_DEFINITIONS.personalAquarium?.tiers[0];
      this.data.aquarium.isUnlocked = aqLvl > 0;
      this.data.aquarium.tier = aqLvl;
      this.data.aquarium.maxCapacity = aqTier?.capacity || 0;
      this.reconcileRealmMastery({legacy:!parsed.realmMastery});
      if(!parsed.progressionNotices){
        this.data.progressionNotices=null;syncProgression(this.data,{legacy:true});
        const previousCosmetics=new Set([...(Array.isArray(parsed.profileCosmetics)?parsed.profileCosmetics:[]),parsed.profileCustomization?.border]);
        this.data.progressionNotices.unseen=this.data.profileCosmetics.filter(id=>!previousCosmetics.has(id)).map(id=>'profile:'+id);
      }
    } catch (e) {
      console.error('Failed to load save game:', e);
      this.data = this.getDefaultData();
    }
    recoverCasinoRound(this);
    this.applyRuntimeSettings();
    this.onProgressionChange?.();
    return this.data;
  }

  save() {
    this.applyRuntimeSettings();
    if (this._batchSave) return;
    syncProgression(this.data);
    try {
      const storageKey = this.getActiveStorageKey();
      localStorage.setItem(storageKey, JSON.stringify(this.data));
    } catch (e) {
      console.error('Failed to save game to localStorage:', e);
    }
    this.onProgressionChange?.();
  }

  getUnseenProgression() {
    const unseen=new Set(this.data.progressionNotices?.unseen||[]);
    return progressionEntries(this.data).filter(entry=>unseen.has(entry.id));
  }

  markProgressionSeen(ids=[]) {
    const seen=new Set(ids),old=this.data.progressionNotices;
    if(!old?.unseen?.some(id=>seen.has(id)))return false;
    old.unseen=old.unseen.filter(id=>!seen.has(id));this.save();return true;
  }

  setProfileCosmetic(slot,id) {
    if(!['border','background'].includes(slot))return false;
    syncProgression(this.data);
    if(id&&!(['matching','none'].includes(id)&&slot==='border')&&(!this.data.profileCosmetics.includes(id)||PROFILE_COSMETICS[id]?.slot!==slot))return false;
    this.data.profileCustomization[slot]=id||(slot==='border'?'matching':null);
    if(slot==='background')this.data.premiumLoadout.profile=null;
    this.save();return true;
  }

  mutateAtomically(mutator) {
    if (this._batchSave) return mutator();
    const previous = JSON.stringify(this.data);
    this._batchSave = true;
    try {
      const result = mutator();
      this._batchSave = false;
      this.save();
      return result;
    } catch (error) {
      this.data = JSON.parse(previous);
      this._batchSave = false;
      throw error;
    }
  }

  reset() {
    try {
      const storageKey = this.getActiveStorageKey();
      localStorage.removeItem(storageKey);
      if (accountManager.isGuest()) {
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
      this.data = this.getDefaultData();
      this.data.settings.characterIntroductionPending = true;
      this.save();
    } catch (e) {
      console.error('Failed to reset save game:', e);
    }
  }

  addCoins(amount) {
    if (!Number.isFinite(amount) || amount < 0) return;
    const val = Math.max(0, Math.round(amount));
    this.data.coins += val;
    this.data.stats.totalGoldEarned += val;
    this.checkAchievements();
    this.save();
  }

  adjustCoins(amount) {
    const val = Math.round(amount || 0);
    if (val >= 0) {
      this.addCoins(val);
    } else {
      this.data.coins = Math.max(0, this.data.coins + val);
      this.save();
    }
  }

  toggleMuseumDisplay(id) {
    const fossil = TREASURE_ITEMS.find(item => item.id === id && item.category === 'fossil');
    if (!(fossil && this.data.fossils[id]?.count > 0) && !(this.data.skeletons[id] >= 4)) return false;
    const displays = new Set(this.data.museumDisplays || []);
    if (displays.has(id)) displays.delete(id);
    else if (displays.size < 6) displays.add(id);
    else return false;
    this.data.museumDisplays = [...displays];
    this.save();
    return true;
  }

  _unlockSanctuaryExhibit(decorId) {
    if (!decorId || !SANCTUARY_DECOR[decorId]) return false;
    const cav = this._ensureCavernsData();
    if (!cav.unlocks.includes(decorId)) cav.unlocks.push(decorId);
    const sq = this.data.aquarium?.sanctuary;
    if (sq) {
      sq.ownedDecor ||= {};
      sq.ownedDecor[decorId] = Math.max(1, sq.ownedDecor[decorId] || 0);
      sq.milestones ||= [];
      if (!sq.milestones.includes(decorId)) sq.milestones.push(decorId);
    }
    return true;
  }

  checkFossilCollections() {
    this.data.fossilCollectionsRewarded ||= {};
    const unlocked = [];
    for (const col of FOSSIL_COLLECTIONS) {
      const complete = this.data.fossilCollectionsRewarded[col.id] || col.fossilIds.every(fid => (this.data.fossils?.[fid]?.count || 0) > 0);
      if (complete) {
        this._unlockSanctuaryExhibit(col.exhibitId);
        if (!this.data.fossilCollectionsRewarded[col.id]) {
          this.data.fossilCollectionsRewarded[col.id] = true;
          this.data.gems = (this.data.gems || 0) + (col.rewardGems || 3);
          unlocked.push(col);
        }
      }
    }
    return unlocked;
  }

  getCompletedFossilCollectionsCount() {
    let count = 0;
    for (const col of FOSSIL_COLLECTIONS) {
      if (this.data.fossilCollectionsRewarded?.[col.id] || col.fossilIds.every(fid => (this.data.fossils?.[fid]?.count || 0) > 0)) count++;
    }
    for (const key of ['megalodonJaw', 'dunkleosteus', 'plesiosaur']) {
      if ((this.data.skeletons?.[key] || 0) >= 4) count++;
    }
    return count;
  }

  isExhibitInAquarium(decorId) {
    const placements = this.data.aquarium?.sanctuary?.placements || [];
    return placements.some(p => p.catalogId === decorId);
  }

  placeExhibitInAquarium(decorId) {
    const item = SANCTUARY_DECOR[decorId];
    if (!item) return { ok: false, reason: 'invalid' };
    if (!this.hasAquarium() && (this.data.aquarium?.sanctuary?.tier || 0) < 1) {
      return { ok: false, reason: 'no_aquarium' };
    }
    this._unlockSanctuaryExhibit(decorId);
    const aq = (this.data.aquarium ||= {});
    if (!aq.sanctuary) {
      aq.sanctuary = {
        version: 1, revision: 0, tier: Math.max(1, this.getUpgradeLevel('personalAquarium') || 1),
        createdAt: Date.now(), lastAt: Date.now(), lastRewardAt: Date.now(),
        backgroundId: 'shoals_dawn', ownedBackgrounds: ['shoals_dawn'],
        ownedDecor: { shoals_eelgrass: 2, shoals_rose_coral: 1 }, placements: [],
        fish: {}, offspring: [], nests: [],
        food: { basic: 10, premium: 0, growth: 0, breeding: 0 }, rewards: [],
        discoveredGenes: [], pairAttempts: {},
        stats: { born: 0, mutations: 0, raised: 0, collectedGold: 0, collectedGems: 0, lastGemAt: 0, visitors: 0, likes: 0 },
        milestones: [], events: [], nextId: 0, legacyTips: 0,
      };
    }
    const sq = aq.sanctuary;
    sq.ownedDecor ||= {};
    sq.ownedDecor[decorId] = Math.max(1, sq.ownedDecor[decorId] || 0);
    sq.placements ||= [];
    const existingIdx = sq.placements.findIndex(p => p.catalogId === decorId);
    if (existingIdx >= 0) {
      sq.placements.splice(existingIdx, 1);
      sq.revision = (sq.revision || 0) + 1;
      this.save();
      return { ok: true, placed: false, item };
    }
    const tier = Math.max(1, sq.tier || this.getUpgradeLevel('personalAquarium') || 1);
    const limits = [0, 8, 14, 22, 34, 50, 72];
    const limit = limits[Math.min(6, tier)] || 8;
    if (sq.placements.length >= limit) {
      return { ok: false, reason: 'full', limit };
    }
    const slotIdx = sq.placements.length;
    sq.placements.push({
      id: `exhibit-${decorId}-${Date.now().toString(36)}`,
      catalogId: decorId,
      x: 0.16 + ((slotIdx * 0.17) % 0.68),
      y: 0.87 + ((slotIdx % 2) * 0.03),
      scale: 0.95,
      flip: false,
      layer: 1,
    });
    sq.revision = (sq.revision || 0) + 1;
    this.checkAchievements();
    this.save();
    return { ok: true, placed: true, item };
  }

  awardSkeletonPiece(targetKey = null) {
    if (!this.data.skeletons) {
      this.data.skeletons = { megalodonJaw: 0, dunkleosteus: 0, plesiosaur: 0 };
    }
    const keys = ['megalodonJaw', 'dunkleosteus', 'plesiosaur'];
    let chosen = targetKey && keys.includes(targetKey) ? targetKey : null;
    if (!chosen) {
      const incomplete = keys.filter((k) => (this.data.skeletons[k] || 0) < 4);
      chosen = incomplete.length > 0 ? incomplete[Math.floor(Math.random() * incomplete.length)] : keys[0];
    }
    if ((this.data.skeletons[chosen] || 0) < 4) {
      this.data.skeletons[chosen] = (this.data.skeletons[chosen] || 0) + 1;
      if (this.data.skeletons[chosen] >= 4) {
        this._unlockSanctuaryExhibit(`fossil_set_${chosen}`);
      }
      this.checkAchievements();
      this.save();
      return { target: chosen, count: this.data.skeletons[chosen], completed: this.data.skeletons[chosen] >= 4 };
    }
    return { target: chosen, count: 4, completed: true };
  }

  spendCoins(amount) {
    if (!Number.isSafeInteger(amount) || amount < 0) return false;
    if (this.data.coins >= amount) {
      this.data.coins -= amount;
      this.save();
      return true;
    }
    return false;
  }

  getUpgradeLevel(key) {
    const val = this.data.upgrades?.[key];
    if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
    if (val && typeof val === 'object' && typeof val.level === 'number') return Number.isFinite(val.level) ? val.level : 0;
    if (typeof val === 'string') {
      const parsed = parseInt(val, 10);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  }

  setUpgradeLevel(key, level) {
    this.data.upgrades[key] = level;
    if (key === 'personalAquarium') {
      const tier = UPGRADE_DEFINITIONS.personalAquarium?.tiers[level] || UPGRADE_DEFINITIONS.personalAquarium?.tiers[0];
      if (!this.data.aquarium) {
        this.data.aquarium = { theme: 'reef', unlockedThemes: ['reef'], slottedItemIds: [] };
      }
      this.data.aquarium.isUnlocked = level > 0;
      this.data.aquarium.tier = level;
      this.data.aquarium.maxCapacity = tier?.capacity || 0;
    }
    this.save();
  }

  recordDiveStats({ maxDepth, tookDamage }) {
    if (maxDepth > this.data.stats.maxDepthReached) {
      this.data.stats.maxDepthReached = Math.round(maxDepth);
    }
    this.data.stats.totalCasts += 1;
    if (maxDepth >= 80 && !tookDamage) {
      this.data.stats.perfectDives += 1;
    }

    if (!tookDamage) {
      this.recordPerfectReel();
    } else {
      this.breakPerfectReelStreak();
    }

    // Award depth exploration XP (logarithmic curve prevents deep casts trivializing leveling)
    const rawDepthXp = computeDepthExplorationXp(maxDepth);
    const depthXp = Math.round(rawDepthXp * (this.hasActiveBuff('scholars_astrolabe') ? 1.15 : 1));
    this.addXp(depthXp);

    this.checkAchievements();
    this.save();
  }

  recordCatchItem(item) {
    if (item.isSunkenPage) { this.keepSunkenPage(item); return; }
    if (item.isBottle || item.id === 'bottle' || item.category === 'bottle') {
      // A letter belongs in the journal even when the player skips the haul popup.
      item.bottleMessage = normalizeBottleMessage(item.bottleMessage);
      this.keepBottleMessage(item.bottleMessage);
    }
    if (item.isCrate || item.category === 'crate') {
      return;
    }

    const isFossil = item.category === 'fossil';
    const isTreasure = item.isTreasure || item.category === 'treasure';

    if (item.isRelic) {
      if (!this.data.relics) this.data.relics = {};
      if (!this.data.relics[item.id]) {
        this.data.relics[item.id] = {
          count: 1,
          restored: item.restored || false,
          firstFoundAt: Date.now(),
        };
      }
      this.data.relics[item.id].count = Math.max(1, this.data.relics[item.id].count || 1);
      if (item.restored) {
        this.data.relics[item.id].restored = true;
      }
      this._unlockSanctuaryExhibit(`relic_decor_${item.id}`);
      this.addXp(180);
      this.checkAchievements();
    } else if (isFossil) {
      if (!this.data.fossils[item.id]) {
        this.data.fossils[item.id] = {
          count: 1,
          firstFoundAt: Date.now(),
        };
        this.data.stats.totalFossilsCollected = Object.keys(this.data.fossils).length;
        if (Math.random() < 0.35) this.awardSkeletonPiece();
        this.checkFossilCollections();
        this.addXp(140);
        this.checkAchievements();
      }
    } else if (isTreasure) {
      this.data.stats.totalTreasureCollected += 1;
      this.addXp(40);
    } else {
      if (item.isGodTier || item.species?.isGodTier) this.data.stats.godTierCaught = (this.data.stats.godTierCaught || 0) + 1;
      // Fish catch
      this.data.stats.totalFishCaught += 1;

      let xpGain = 25;
      if (item.rarity === 'uncommon') {
        xpGain = 45;
      } else if (item.rarity === 'rare') {
        this.data.stats.rareFishCaught += 1;
        xpGain = 90;
      } else if (item.rarity === 'epic') {
        this.data.stats.epicFishCaught += 1;
        xpGain = 200;
      } else if (item.rarity === 'legendary') {
        this.data.stats.legendaryFishCaught += 1;
        xpGain = 600;
      }

      if (item.isMythic) {
        this.data.stats.mythicsCaught = (this.data.stats.mythicsCaught || 0) + 1;
        xpGain += 400;
      }

      if (item.isShiny) {
        this.data.stats.shinyFishCaught += 1;
        xpGain += 120;
      }

      if (item.crown === 'gold') {
        this.data.stats.goldCrowns = (this.data.stats.goldCrowns || 0) + 1;
        xpGain += 150;
      } else if (item.crown === 'silver') {
        this.data.stats.silverCrowns = (this.data.stats.silverCrowns || 0) + 1;
        xpGain += 75;
      }

      this.addXp(Math.round(xpGain * Math.pow(item.species?.xpMultiplier || 1, XP_BALANCE.realmXpExponent)));

      // Grade evaluation
      if (!item.gradeTier && item.species) {
        item.gradeTier = calculateGradeTier(item.species, item.size, item.weight);
      }

      // Aberration & Rare Morph trait tracking
      if (item.isAberration) {
        if (!this.data.aberrations) this.data.aberrations = {};
        this.data.aberrations[item.speciesId] = (this.data.aberrations[item.speciesId] || 0) + 1;
      }
      if (item.rareTrait) {
        this.data.stats.rareTraitsCaught = (this.data.stats.rareTraitsCaught || 0) + 1;
      }

      // Journal entry
      const id = item.speciesId || item.id;
      if (!this.data.journal[id]) {
        this.data.journal[id] = {
          count: 0,
          timesCaught: 0,
          maxSize: item.size || 0,
          minSize: item.size || 0,
          maxWeight: item.weight || 0,
          recordWeight: item.weight || 0,
          recordLength: item.size || 0,
          shinyCount: 0,
          goldCrown: false,
          silverCrown: false,
          bestGrade: item.gradeTier?.id || 'Average',
          aberrationCount: 0,
          firstCaughtAt: Date.now(),
        };
      }

      const entry = this.data.journal[id];
      entry.count += 1;
      entry.timesCaught = entry.count;

      if (!entry.maxSize || item.size > entry.maxSize) {
        entry.maxSize = item.size;
        entry.recordLength = item.size;
      }
      if (!entry.minSize || item.size < entry.minSize) entry.minSize = item.size;
      if (!entry.maxWeight || item.weight > entry.maxWeight) {
        entry.maxWeight = item.weight;
        entry.recordWeight = item.weight;
      }
      if (item.isShiny) entry.shinyCount += 1;
      if (item.isCelestial) entry.celestialCount = (entry.celestialCount || 0) + 1;
      if (item.crown === 'gold') entry.goldCrown = true;
      if (item.crown === 'silver') entry.silverCrown = true;
      if (item.isAberration) entry.aberrationCount = (entry.aberrationCount || 0) + 1;

      // Grade hierarchy: Monster > Trophy > Average > Small
      const gradeRank = { Monster: 4, Trophy: 3, Average: 2, Small: 1 };
      const currentRank = gradeRank[entry.bestGrade] || 2;
      const newRank = gradeRank[item.gradeTier?.id] || 2;
      if (newRank > currentRank) {
        entry.bestGrade = item.gradeTier?.id || 'Average';
      }

      this.data.stats.uniqueSpeciesCaught = Object.keys(this.data.journal).length;

      // Record biggest catch record
      if (item.size > this.data.stats.biggestCatchCm) {
        this.data.stats.biggestCatchCm = item.size;
        this.data.stats.biggestCatchName = item.name;
      }
      if (item.weight > this.data.stats.heaviestCatchKg) {
        this.data.stats.heaviestCatchKg = item.weight;
      }
    }

    this.reconcileRealmMastery();
    this.checkAchievements();
    this.save();
  }

  reconcileRealmMastery(options) { return reconcileRealmMastery(this,options); }

  claimRealmCinematic(realmId) { return claimRealmCinematic(this,realmId); }
  getRealmSaleMultiplier(item) { return realmSaleMultiplier(this,item); }

  hasZonePerk(perkId) {
    return !!(this.data.zonePerks && this.data.zonePerks[perkId]);
  }

  claimZonePerk(zoneId) {
    return claimZonePerk(zoneId, this);
  }

  recordFullHaul() {
    this.data.stats.fullHauls += 1;
    this.addXp(60);
    this.checkAchievements();
    this.save();
  }

  checkAchievements() {
    let changed = false;
    const companion = this.companion?.verified ? this.companion.state : null;
    ACHIEVEMENTS.forEach((ach) => {
      if (!this.isAchievementUnlocked(ach.id)) {
        if (ach.check(this.data.stats, this.data, companion)) {
          this.data.achievements[ach.id] = {
            unlocked: true,
            unlockedAt: Date.now(),
            claimed: false,
          };
          changed = true;
          if (this.onAchievementUnlocked) {
            this.onAchievementUnlocked(ach);
          }
        }
      }
    });
    if (changed) this.save();
  }

  isAchievementClaimed(id) { return this.data.achievements[id]?.claimed === true; }

  getAchievementProgress(achievement) {
    return achievement.progress(this.data.stats, this.data, this.companion?.verified ? this.companion.state : null);
  }

  claimAchievement(id) {
    const achievement = ACHIEVEMENTS.find(item => item.id === id);
    const record = this.data.achievements[id];
    if (!achievement || !record?.unlocked || record.claimed) return false;
    return this.mutateAtomically(() => {
      // Mark first so repeated clicks and re-entrant callbacks cannot pay again.
      record.claimed = true; record.claimedAt = Date.now();
      const gold = achievement.reward, gems = achievementGems(achievement);
      this.data.coins += gold; this.data.gems += gems;
      return { id, gold, gems };
    });
  }

  isAchievementUnlocked(id) {
    return !!this.data.achievements[id]?.unlocked;
  }

  isSpeciesCaught(id) {
    return !!this.data.journal[id];
  }

  getSpeciesJournalEntry(id) {
    return this.data.journal[id] || null;
  }

  hasPet(petId) {
    return !!this.data.pets?.[petId];
  }

  hasPetSkin(petId, skinId) {
    return Object.hasOwn(PET_SKINS, petId) && Object.hasOwn(PET_SKINS[petId], skinId) && (skinId === 'default' || this.data.ownedPetSkins?.[petId]?.includes(skinId));
  }

  getPetSkin(petId) {
    const id = this.data.petSkins?.[petId];
    return this.hasPetSkin(petId, id) ? id : 'default';
  }

  setPetSkin(petId, skinId) {
    if (!this.hasPet(petId) || !this.hasPetSkin(petId, skinId)) return false;
    this.data.petSkins ||= {};
    this.data.petSkins[petId] = skinId;
    this.save(); return true;
  }

  purchasePetSkin(petId, skinId) {
    const look = Object.hasOwn(PET_SKINS[petId] || {}, skinId) ? PET_SKINS[petId][skinId] : null;
    if (!look || !this.hasPet(petId)) return false;
    const owned = this.hasPetSkin(petId, skinId);
    if (!owned && (!Number.isFinite(this.data.gems) || this.data.gems < look.cost)) return false;
    if (!owned) {
      this.data.gems -= look.cost;
      this.data.ownedPetSkins ||= {};
      (this.data.ownedPetSkins[petId] ||= ['default']).push(skinId);
    }
    return this.setPetSkin(petId, skinId);
  }

  isPetEquipped(petId) {
    return this.hasPet(petId) && this.data.petEquipment?.[petId] !== false;
  }

  setPetEquipped(petId, equipped) {
    if (!this.hasPet(petId)) return false;
    this.data.petEquipment ||= {};
    this.data.petEquipment[petId] = !!equipped;
    this.save();
    return true;
  }

  unlockPet(petId) {
    if (!this.data.pets) {
      this.data.pets = { cat: false, pelican: false, dolphin: false, shark: false };
    }
    if (!this.data.pets[petId]) {
      this.data.pets[petId] = true;
      this.save();
      if (typeof this.onPetUnlocked === 'function') {
        try { this.onPetUnlocked(petId); } catch (err) { console.warn('onPetUnlocked error:', err); }
      }
      return true;
    }
    return false;
  }

  // --- Fantasy Seas & Chart Navigation ---
  getCurrentSea() {
    return this.data.currentSea || 1;
  }

  setCurrentSea(seaId) {
    const id = parseInt(seaId, 10) || 1;
    if (this.isSeaUnlocked(id)) {
      this.data.currentSea = id;
      this.save();
      return true;
    }
    return false;
  }

  isSeaUnlocked(seaId) {
    const id = parseInt(seaId, 10) || 1;
    if (id === 1) return true;
    return Array.isArray(this.data.unlockedSeas) && this.data.unlockedSeas.includes(id);
  }

  unlockSea(seaId) {
    const id = parseInt(seaId, 10) || 1;
    if (this.isSeaUnlocked(id)) return true;
    const sea = FANTASY_SEAS.find(entry => entry.id === id);
    if (!sea || !canUnlockSea(sea, this).canUnlock) return false;
    if (!this.spendCoins(sea.gates.unlockFee)) return false;
    if (!Array.isArray(this.data.unlockedSeas)) {
      this.data.unlockedSeas = [1];
    }
    this.data.unlockedSeas.push(id);
    this.data.stats.seasUnlockedCount = this.data.unlockedSeas.length;
    this.checkAchievements();
    this.save();
    return true;
  }

  isMinimapUnlocked() {
    return (this.data.level >= 4) && (this.getUpgradeLevel('nauticalAstrolabe') >= 1);
  }

  isChatUnlocked() {
    return this.getUpgradeLevel('maritimeRadio') >= 1;
  }

  recordNPCInteraction() {
    this.data.stats.npcInteractionsCount = (this.data.stats.npcInteractionsCount || 0) + 1;
    this.checkAchievements();
    this.save();
  }

  recordPerfectReel() {
    this.data.stats.perfectReelsInARow = (this.data.stats.perfectReelsInARow || 0) + 1;
    if (this.data.stats.perfectReelsInARow > (this.data.stats.maxPerfectReelStreak || 0)) {
      this.data.stats.maxPerfectReelStreak = this.data.stats.perfectReelsInARow;
    }
    this.checkAchievements();
    this.save();
  }

  breakPerfectReelStreak() {
    this.data.stats.perfectReelsInARow = 0;
  }

  getCoinBonusMultiplier() {
    const surgeBonus = this.hasActiveBuff('goldSurge') ? 1 : 0;
    const compBonus = Math.max(0, this.getCompanionBonus('gold') || 0);
    const blessingBonus = (this.hasActiveBuff('gilded_midas_wake') ? 0.45 : 0)
      + (this.hasActiveBuff('astral_confluence') ? 0.30 : 0)
      + (this.hasActiveBuff('lantern_wick') ? 0.15 : 0);
    return 1 + surgeBonus + compBonus + blessingBonus;
  }

  getEffectiveSellMultiplier(rodMultiplier = 1, item = null) {
    const realmMult = item ? this.getRealmSaleMultiplier(item) : 1;
    return computeEffectiveSellMultiplier(rodMultiplier, this.getCoinBonusMultiplier(), realmMult);
  }

  getXpBonusMultiplier() {
    const vesselLvl = this.getUpgradeLevel('boatVessel') || 0;
    const vesselTier = UPGRADE_DEFINITIONS.boatVessel?.tiers?.[vesselLvl] || { xpBonus: 0 };
    const blessingXpBonus = (this.hasActiveBuff('scholars_astrolabe') ? 0.40 : 0)
      + (this.hasActiveBuff('astral_confluence') ? 0.30 : 0)
      + (this.hasActiveBuff('tidal_drift_charter') ? 0.20 : 0);
    return computeEffectiveXpMultiplier(
      vesselTier.xpBonus || 0,
      this.getCompanionBonus('xp') || 0,
      this.hasActiveBuff('xpSurge'),
      blessingXpBonus
    );
  }

  getCompanionBonus(stat) { return this.companion?.getBonus(stat) || 0; }

  addBuff(buffId, durationMs) {
    if (!this.data.buffs) this.data.buffs = {};
    const existing = this.hasActiveBuff(buffId) ? this.data.buffs[buffId] : Date.now();
    this.data.buffs[buffId] = Math.max(Date.now(), existing) + durationMs;
    this.save();
  }

  hasActiveBuff(buffId) {
    if (!this.data.buffs || !this.data.buffs[buffId]) return false;
    return Date.now() < this.data.buffs[buffId];
  }

  getBuffRemainingSeconds(buffId) {
    if (!this.hasActiveBuff(buffId)) return 0;
    return Math.max(0, Math.ceil((this.data.buffs[buffId] - Date.now()) / 1000));
  }

  clearDebuffs() {
    if (!this.data.buffs) return false;
    let cleared = false;
    for (const id of ['cursedBarnacles', 'foggedLens']) {
      if (this.data.buffs[id]) {
        delete this.data.buffs[id];
        cleared = true;
      }
    }
    if (cleared) this.save();
    return cleared;
  }

  getShowShopRecommendation() {
    return this.data?.settings?.showShopRecommendation !== false;
  }

  setShowShopRecommendation(enabled) {
    if (!this.data.settings) this.data.settings = {};
    this.data.settings.showShopRecommendation = Boolean(enabled);
    this.save();
  }

  getBlessingNow() {
    return this.gemShop?.clock ? Math.max(Date.now(), this.gemShop.serverTime()) : Date.now();
  }

  getShopBlessingsRotation() {
    const prevIdx = this.data.shopBlessings?.rotationIndex;
    const prevSalt = this.data.shopBlessings?.salt;
    const sync = syncBlessingRotation(this.data.shopBlessings, this.data, this.getBlessingNow());
    if (!this.data.shopBlessings || sync.state.rotationIndex !== prevIdx || sync.state.salt !== prevSalt) {
      this.data.shopBlessings = sync.state;
      this.save();
    }
    return sync;
  }

  purchaseTemporaryBlessing(blessingId) {
    let outcome = null;
    this.mutateAtomically(() => {
      outcome = purchaseShopBlessing(this.data, blessingId, this.getBlessingNow());
    });
    if (outcome?.ok) {
      this.save();
      this.onCurrencyChange?.();
    }
    return outcome || { ok: false, reason: 'invalid-save' };
  }

  awardSealedCrate(crateRank = 2) {
    const rankCfg = CRATE_RANKS.find(r => r.rank === crateRank) || CRATE_RANKS[1] || CRATE_RANKS[0];
    return this.addItemToInventory(this.createInventoryItem({
      id: rankCfg.id,
      name: rankCfg.name,
      crateRank: rankCfg.rank,
      isCrate: true,
      category: 'crate',
      rarity: rankCfg.rarity || 'uncommon',
      value: 0,
    }));
  }

  // --- Inventory Management ---
  getInventory() {
    if (!Array.isArray(this.data.inventory)) {
      this.data.inventory = [];
    }
    // Recover crate metadata for catches saved before inventory supported opening.
    for (const item of this.data.inventory) {
      if (item.isCrate !== undefined) continue;
      const definition = CRATE_TREASURES_BY_ID.get(item.id);
      if (definition) {
        item.isCrate = true;
        item.crateRank = definition.crateRank;
        item.unboxed = item.value === 0;
      }
    }
    return this.data.inventory;
  }

  createInventoryItem(item) {
    const instanceId = 'inv_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
    const isCrate = !!item.isCrate || item.category === 'crate';
    const isRelic = !!item.isRelic;
    const isFossil = item.category === 'fossil';
    const isBottle = !!item.isBottle || item.id === 'bottle' || item.category === 'bottle';
    const isSunkenSafe = !!item.isSunkenSafe || item.speciesId === 'sunken_safe' || String(item.id || '').startsWith('sunken_safe');
    const isTreasure = (item.isTreasure || item.category === 'treasure') && !isCrate && !isBottle;

    let type = 'fish';
    if (isRelic) type = 'relic';
    else if (isBottle) type = 'bottle';
    else if (isFossil || isTreasure || isCrate || isSunkenSafe) type = 'trinket';

    return {
      instanceId,
      isCrate,
      isBottle,
      isRelic,
      nonSellable: isRelic || !!item.nonSellable,
      isSunkenSafe,
      bottleMessage: item.bottleMessage || null,
      category: item.category,
      fossilShape: item.fossilShape || item.itemConfig?.fossilShape || null,
      crateRank: item.crateRank || 1,
      rewardMultiplier: item.rewardMultiplier || 1,
      zone: item.zone || item.species?.zone,
      unboxed: !!item.unboxed,
      id: item.id || item.speciesId || 'item',
      speciesId: item.species?.id || item.speciesId || item.id || null,
      name: item.name || 'Mysterious Catch',
      type,
      rarity: item.rarity || 'common',
      size: item.size || 0,
      weight: item.weight || 0,
      value: (isBottle || isRelic) ? 0 : (item.value || 0),
      sellValue: (isBottle || isRelic) ? 0 : (item.sellValue || item.value || 0),
      gemValue: Number.isFinite(item.gemValue) ? item.gemValue : (Number.isFinite(item.species?.gemValue) ? item.species.gemValue : (item.isGodTier ? Math.max(8, 5 + (item.zone || item.species?.zone || 1) * 4) : 0)),
      icon: getSpeciesIcon(item),
      primaryColor: item.primaryColor || item.species?.primaryColor || '#38bdf8',
      finColor: item.finColor || item.species?.finColor || '#0284c7',
      scaleFactor: item.scaleFactor || item.scale || 1.0,
      isShiny: !!item.isShiny,
      isCelestial: !!item.isCelestial,
      celestialValueMultiplier: item.celestialValueMultiplier || 1,
      isAncient: !!item.isAncient,
      isEcho: !!item.isEcho,
      hairColor: item.hairColor || null,
      tailColor: item.tailColor || null,
      isAberration: !!item.isAberration,
      isCloudkissed: !!item.isCloudkissed,
      cloudValueMultiplier: item.cloudValueMultiplier || 1,
      aberrationId: item.aberrationId || null,
      aberrationMult: item.aberrationMult || 1,
      rareTrait: item.rareTrait || null,
      rareTraitLabel: item.rareTraitLabel || null,
      rareTraitMult: item.rareTraitMult || 1,
      baseSpeciesId: item.baseSpeciesId || null,
      crown: item.crown || null,
      isMythic: !!item.isMythic,
      isGodTier: !!item.isGodTier,
      lore: item.lore || item.species?.lore || '',
      isLocked: item.isLocked !== undefined ? !!item.isLocked : (item.rarity === 'legendary' || item.rarity === 'mythic' || !!item.isMythic),
      caughtAt: Date.now(),
      era: item.relicType?.era || item.era || null,
      restored: !!item.restored,
    };
  }

  getInventoryCapacity() {
    const lvl = this.getUpgradeLevel('tackleBox') || 0;
    const tier = UPGRADE_DEFINITIONS.tackleBox?.tiers[lvl] || UPGRADE_DEFINITIONS.tackleBox?.tiers[0];
    return tier?.capacity || 15;
  }

  isInventoryFull() {
    return this.getInventory().length >= this.getInventoryCapacity();
  }

  addItemToInventory(item) {
    if (item.isSunkenPage) return this.keepSunkenPage(item);
    if (!Array.isArray(this.data.inventory)) {
      this.data.inventory = [];
    }
    const cap = this.getInventoryCapacity();
    if (this.data.inventory.length >= cap) {
      return null;
    }
    const existing = item.instanceId && this.data.inventory.find(entry => entry.instanceId === item.instanceId);
    if (existing) return existing;
    const invItem = item.instanceId ? item : this.createInventoryItem(item);
    if (invItem.rarity === 'legendary' || invItem.rarity === 'mythic' || invItem.isMythic) {
      invItem.isLocked = true;
    }
    this.data.inventory.push(invItem);
    this.save();
    return invItem;
  }

  keepSunkenPage(item) {
    const id = item.pageId || item.id;
    if (!SUNKEN_PAGE_BY_ID.has(id)) return null;
    this.data.sunkenPages ||= {};
    if (!this.data.sunkenPages[id]) {
      this.data.sunkenPages[id] = { id, foundAt: Date.now(), realmId: item.foundRealmId || this.getCurrentSea(), depth: item.foundDepth || 0, read: false };
      this.data.lastSunkenPageCast = this.data.stats.totalCasts || 0;
      if (id === 'issara_unwritten_song' && this.data.npcMemories) this.data.npcMemories.issara.letterPending = false;
      this.addXp(40);
      this.save();
    }
    return this.data.sunkenPages[id];
  }

  getSunkenPages() { return Object.values(this.data.sunkenPages || {}).sort((a,b) => b.foundAt - a.foundAt); }

  markSunkenPageRead(id) {
    const page = this.data.sunkenPages?.[id];
    if (page && !page.read) { page.read = true; this.save(); }
  }

  removeItemFromInventory(instanceId) {
    const inv = this.getInventory();
    const idx = inv.findIndex((i) => i.instanceId === instanceId);
    if (idx !== -1) {
      if (this.isItemInAquarium(instanceId)) this.accrueVisitorTips();
      const removed = inv.splice(idx, 1)[0];
      // Also remove from aquarium if it was slotted
      if (this.data.aquarium?.slottedItemIds) {
        this.data.aquarium.slottedItemIds = this.data.aquarium.slottedItemIds.filter((id) => id !== instanceId);
      }
      this.save();
      return removed;
    }
    return null;
  }

  toggleItemLock(instanceId) {
    const item = this.getInventory().find((i) => i.instanceId === instanceId);
    if (item) {
      item.isLocked = !item.isLocked;
      this.save();
      return item.isLocked;
    }
    return false;
  }

  getItemGemValue(item) {
    if (!item || (!item.isGodTier && !(item.gemValue > 0))) return 0;
    const baseGems = Number.isFinite(item.gemValue) && item.gemValue > 0
      ? item.gemValue
      : (Number.isFinite(item.species?.gemValue) && item.species.gemValue > 0
        ? item.species.gemValue
        : (item.isGodTier ? Math.max(8, 5 + (item.zone || item.species?.zone || 1) * 4) : 0));
    const bonus = item.isShiny ? Math.ceil(baseGems * 0.25) : 0;
    return Math.max(0, Math.round(baseGems + bonus));
  }

  isItemSellable(item) {
    if (!item) return false;
    return !(item.isSunkenPage || item.category === 'sunken_page' || item.isRelic || item.type === 'relic' || item.nonSellable);
  }

  sellInventoryItem(instanceId, multiplier = 1) {
    const item = this.getInventory().find((i) => i.instanceId === instanceId);
    if (!item) return null;
    if (item.isLocked || !this.isItemSellable(item)) return null;
    if (this.isItemInAquarium(instanceId)) return null;

    const gems = this.getItemGemValue(item);
    const totalMult = this.getEffectiveSellMultiplier(multiplier, item);
    const gold = gems > 0 ? 0 : (item.value > 0 ? Math.max(1, Math.round(item.value * totalMult)) : 0);
    this.removeItemFromInventory(instanceId);
    if (gems > 0) this.addGems(gems);
    if (gold > 0) this.addCoins(gold);
    this.onInventorySold?.();
    return { item, gold, gems };
  }

  sellAllItems(multiplier = 1) {
    const inv = this.getInventory();
    const itemsToSell = inv.filter((item) =>
      !item.isLocked && this.isItemSellable(item) && !(item.isCrate && !item.unboxed) && !this.isItemInAquarium(item.instanceId)
    );

    if (itemsToSell.length === 0) {
      return { count: 0, totalGold: 0, totalGems: 0 };
    }

    let totalGold = 0;
    let totalGems = 0;
    const sellIds = new Set(itemsToSell.map((f) => f.instanceId));

    itemsToSell.forEach((f) => {
      const g = this.getItemGemValue(f);
      if (g > 0) totalGems += g;
      else totalGold += Math.max(1, Math.round(f.value * this.getEffectiveSellMultiplier(multiplier, f)));
    });

    this.data.inventory = inv.filter((i) => !sellIds.has(i.instanceId));
    if (totalGems > 0) this.addGems(totalGems);
    if (totalGold > 0) this.addCoins(totalGold);
    this.save();
    this.onInventorySold?.();
    return { count: itemsToSell.length, totalGold, totalGems };
  }

  sellAllFish(multiplier = 1) {
    return this.sellAllItems(multiplier);
  }

  // --- Aquarium Management ---
  keepBottleMessage(message, realmId = this.getCurrentSea()) {
    const entry = normalizeBottleMessage(message);
    const messages = this.getBottleMessages();
    if (messages.some(saved => entry.id ? saved.id === entry.id : saved.text === entry.text)) return false;
    const origin = Number(entry.foundRealmId || realmId);
    entry.foundRealmId = Number.isInteger(origin) && origin >= 1 && origin <= 7 ? origin : this.getCurrentSea();
    entry.discoveredAt = Number.isFinite(entry.discoveredAt) && entry.discoveredAt > 0 ? entry.discoveredAt : Date.now();
    this.data.bottleMessages = archiveBottleMessages([entry, ...messages]);
    this.syncEchoesCollection();
    this.checkAchievements();
    this.save();
    return true;
  }

  getBottleMessages() {
    return Array.isArray(this.data.bottleMessages) ? this.data.bottleMessages : [];
  }

  getEchoesProgress() {
    const count = new Set(this.getBottleMessages().filter(message => SEA_ECHO_IDS.has(message.id)).map(message => message.id)).size;
    return { count, total: SEA_ECHOES.length, complete: count === SEA_ECHOES.length };
  }

  syncEchoesCollection() {
    const progress = this.getEchoesProgress();
    this.data.stats.echoesDiscovered = progress.count;
    this.data.echoesRewardUnlocked = progress.complete;
    if (!progress.complete) this.data.settings.echoesAuraEnabled = false;
  }

  setEchoesAuraEnabled(enabled) {
    this.syncEchoesCollection();
    if (enabled && !this.data.echoesRewardUnlocked) return false;
    this.data.settings.echoesAuraEnabled = Boolean(enabled);
    this.save();
    return true;
  }

  hasAquarium() {
    return this.getUpgradeLevel('personalAquarium') > 0 || !!this.data.aquarium?.isUnlocked;
  }

  getAquariumCapacity() {
    const lvl = this.getUpgradeLevel('personalAquarium');
    const tier = UPGRADE_DEFINITIONS.personalAquarium?.tiers[lvl] || UPGRADE_DEFINITIONS.personalAquarium?.tiers[0];
    return tier?.capacity || this.data.aquarium?.maxCapacity || 0;
  }

  isItemInAquarium(instanceId) {
    if (instanceId === undefined || instanceId === null) return false;
    return !!(this.data.aquarium?.slottedItemIds?.some((id) => String(id) === String(instanceId)));
  }

  getAquariumItems() {
    const ids = this.data.aquarium?.slottedItemIds || [];
    const inv = this.getInventory();
    return [...ids.map((id) => inv.find((item) => String(item.instanceId) === String(id))).filter(Boolean), ...(this.data.aquarium?.sanctuary?.offspring || [])];
  }

  moveItemToAquarium(instanceId) {
    if (!this.hasAquarium()) return { success: false, reason: 'unlocked' };
    const capacity = this.getAquariumCapacity();
    if (!this.data.aquarium.slottedItemIds) this.data.aquarium.slottedItemIds = [];
    const inv = this.getInventory();
    this.data.aquarium.slottedItemIds = this.data.aquarium.slottedItemIds.filter((id) =>
      inv.some((item) => String(item.instanceId) === String(id))
    );
    if (this.getAquariumItems().length + (this.data.aquarium.sanctuary?.nests?.length || 0) >= capacity) {
      return { success: false, reason: 'full' };
    }
    if (this.isItemInAquarium(instanceId)) {
      return { success: false, reason: 'already_slotted' };
    }
    const item = this.getInventory().find((i) => String(i.instanceId) === String(instanceId));
    if (!item) return { success: false, reason: 'not_found' };
    if (item.isCrate) return { success: false, reason: 'Open or sell this crate first' };

    this.accrueVisitorTips();
    this.data.aquarium.slottedItemIds.push(item.instanceId);
    this.save();
    return { success: true, item };
  }

  removeItemFromAquarium(instanceId) {
    if (!this.data.aquarium?.slottedItemIds) return false;
    this.accrueVisitorTips();
    const initialLen = this.data.aquarium.slottedItemIds.length;
    this.data.aquarium.slottedItemIds = this.data.aquarium.slottedItemIds.filter((id) => String(id) !== String(instanceId));
    if (this.data.aquarium.slottedItemIds.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  getDailyLoginStatus(now = Date.now()) {
    const today = utcDay(now);
    const { lastDay, streak } = this.data.dailyLogin;
    const nextStreak = lastDay === today - 1 ? streak % DAILY_GEMS.length + 1 : 1;
    return { ...DAILY_REWARDS[nextStreak - 1], available: !accountManager.isGuest() && (lastDay === null || today > lastDay), nextStreak, claimed: lastDay === today };
  }

  getGemBalance() {
    return this.data.gems + (this.gemShop?.getBalance() || 0);
  }

  addGems(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return this.data.gems || 0;
    const val = Math.round(amount);
    this.data.gems = (this.data.gems || 0) + val;
    this.save();
    return this.data.gems;
  }

  spendGems(amount) {
    if (!Number.isSafeInteger(amount) || amount < 0) return false;
    if (amount === 0) return true;
    if ((this.data.gems || 0) >= amount) {
      this.data.gems -= amount;
      this.save();
      return true;
    }
    return false;
  }

  claimDailyLogin(now = Date.now()) {
    const status = this.getDailyLoginStatus(now);
    if (!status.available) return 0;
    const reward = { gems: status.gems, xp: status.xp, crates: [...status.crates], extraGems: 0, coins: 0, mysteryPrize: null };
    if (!status.weekly && !status.monthly) {
      if (Math.random() < 0.08) reward.xp += 200;
      if (Math.random() < 0.03) reward.crates.push(1);
    }
    if (status.mystery) {
      const idx = Math.floor(Math.random() * DAILY_MYSTERY_POOL.length);
      const prize = DAILY_MYSTERY_POOL[idx];
      if (prize) {
        reward.mysteryPrize = { ...prize };
        if (prize.coins) reward.coins += prize.coins;
        if (prize.extraXp) reward.xp += prize.extraXp;
        if (prize.extraGems) reward.extraGems += prize.extraGems;
        if (prize.crateRank) reward.crates.push(prize.crateRank);
      }
    }
    this.mutateAtomically(() => {
      this.data.dailyLogin = {
        ...this.data.dailyLogin,
        lastDay: utcDay(now),
        streak: status.nextStreak,
        totalClaims: Math.max(this.data.dailyLogin.totalClaims||0,this.data.dailyLogin.streak||0)+1,
        lastReward: reward,
        pendingCrates: [...(this.data.dailyLogin.pendingCrates || []), ...reward.crates],
      };
      const month=new Date(now).getUTCMonth();
      if(month===11||month===0)this.data.profileEvents={...this.data.profileEvents,winter:true};
      this.data.gems += reward.gems + (reward.extraGems || 0);
      if (reward.coins) this.data.coins = (this.data.coins || 0) + reward.coins;
      if (reward.xp) this.addXp(reward.xp);
      if (reward.mysteryPrize?.buffId) {
        this.data.buffs ||= {};
        this.data.buffs[reward.mysteryPrize.buffId] = now + (reward.mysteryPrize.durationMs || 240000);
      }
      this.collectDailyCrates();
    });
    return status.gems;
  }

  collectDailyCrates() {
    if (!this._batchSave) return this.mutateAtomically(() => this.collectDailyCrates());
    const pending = this.data.dailyLogin.pendingCrates ||= [];
    let delivered = 0;
    while (pending.length && !this.isInventoryFull()) {
      const rank = pending[0], crate = CRATE_RANKS.find(item => item.rank === rank);
      if (!crate) break;
      if (!this.addItemToInventory({ ...crate, isCrate: true, category: 'crate', crateRank: rank, value: 0 })) break;
      pending.shift();
      delivered++;
    }
    this.save();
    return delivered;
  }

  isAppearanceUnlocked(key, value) {
    if (key === 'hat' && MERCHANT_EXCLUSIVE_HATS.has(value)) {
      return (this.data.ownedAppearance || []).includes(`hat:${value}`) || this.data.appearance?.hat === value;
    }
    return true;
  }

  getAppearanceCost(values) {
    const look = normalizeCustomization(ANGLER_OPTIONS, values);
    return Object.entries(look).reduce((total, [key, value]) => total +
      (value === ANGLER_OPTIONS[key].default || this.data.appearance[key] === value || this.data.ownedAppearance.includes(`${key}:${value}`) ? 0 : APPEARANCE_PRICES[key]), 0);
  }

  purchaseAppearance(values) {
    const look = normalizeCustomization(ANGLER_OPTIONS, values);
    if (!this.isAppearanceUnlocked('hat', look.hat)) return false;
    const cost = this.getAppearanceCost(look);
    if (this.data.gems < cost) return false;
    this.data.gems -= cost;
    this.data.ownedAppearance = [...new Set([...this.data.ownedAppearance, ...Object.entries(this.data.appearance).map(([key, value]) => `${key}:${value}`), ...Object.entries(look).map(([key, value]) => `${key}:${value}`)])];
    this.data.appearance = look;
    this.save();
    return true;
  }

  purchaseMerchantHat(hatId) {
    if (!MERCHANT_EXCLUSIVE_HATS.has(hatId)) {
      return { success: false, reason: 'Unknown hat style.' };
    }
    this.data.ownedAppearance ||= [];
    if (this.isAppearanceUnlocked('hat', hatId)) {
      this.data.appearance = normalizeCustomization(ANGLER_OPTIONS, { ...this.data.appearance, hat: hatId });
      this.save();
      return { success: true, alreadyOwned: true };
    }
    const payment = merchantPrice('hat',hatId);
    const cost = payment.price;
    if (!(payment.currency === 'gems' ? this.spendGems(cost) : this.spendCoins(cost))) {
      return { success: false, reason: `Need ${cost.toLocaleString()} ${payment.currency} for this item.` };
    }
    this.data.ownedAppearance.push(`hat:${hatId}`);
    this.data.appearance = normalizeCustomization(ANGLER_OPTIONS, { ...this.data.appearance, hat: hatId });
    this.save();
    return { success: true };
  }

  setAppearance(key, value) {
    return this.purchaseAppearance({ ...this.data.appearance, [key]: value });
  }

  hasRodSkin(skinId) {
    if (!skinId || skinId === 'classic') return true;
    return (this.data.ownedRodSkins || ['classic']).includes(skinId);
  }

  getRodSkin() {
    return ROD_SKINS[this.data.rodSkin] ? this.data.rodSkin : 'classic';
  }

  setRodSkin(skinId) {
    if (!ROD_SKINS[skinId] || !this.hasRodSkin(skinId)) return false;
    this.data.rodSkin = skinId;
    this.save();
    return true;
  }

  purchaseMerchantRodSkin(skinId, coinPrice = null) {
    const meta = ROD_SKINS[skinId];
    if (!meta || skinId === 'classic') return { success: false, reason: 'Unknown fishing rod skin.' };
    if (meta.derbyOnly && !this.hasRodSkin(skinId)) return { success: false, reason: 'Earned exclusively through Weekly Derby Top 3 placements.' };
    this.data.ownedRodSkins ||= ['classic'];
    if (this.hasRodSkin(skinId)) {
      this.data.rodSkin = skinId;
      this.save();
      return { success: true, alreadyOwned: true };
    }
    const payment = merchantPrice('rod', skinId);
    const cost = payment.currency === 'gems'
      ? payment.price
      : (Number.isFinite(coinPrice) && coinPrice > 0
        ? Math.max(Math.round(payment.price * 0.4), Math.min(Math.round(payment.price * 2), Math.round(coinPrice)))
        : payment.price);
    if (!(payment.currency === 'gems' ? this.spendGems(cost) : this.spendCoins(cost))) {
      return { success: false, reason: `Need ${cost.toLocaleString()} ${payment.currency} for this item.` };
    }
    this.data.ownedRodSkins.push(skinId);
    this.data.rodSkin = skinId;
    this.save();
    return { success: true };
  }

  hasBoatTrinket(trinketId) {
    if (trinketId === 'none') return true;
    return (this.data.ownedBoatTrinkets || ['none']).includes(trinketId);
  }

  getBoatTrinket() {
    return this.data.boatTrinket || 'none';
  }

  getBoatTrinketCost(trinketId) {
    if (!BOAT_TRINKETS[trinketId]) return null;
    const owned = this.data.ownedBoatTrinkets || ['none'];
    if (trinketId === 'none' || owned.includes(trinketId)) return 0;
    return BOAT_TRINKETS[trinketId].cost;
  }

  purchaseBoatTrinket(trinketId) {
    const meta = BOAT_TRINKETS[trinketId];
    const cost = this.getBoatTrinketCost(trinketId);
    if (!meta || cost === null) return false;
    if (meta.merchantOnly && !this.hasBoatTrinket(trinketId)) return false;
    if (this.data.gems < cost) return false;
    this.data.ownedBoatTrinkets ||= ['none'];
    if (!this.data.ownedBoatTrinkets.includes(trinketId)) {
      this.data.ownedBoatTrinkets.push(trinketId);
    }
    this.data.gems -= cost;
    this.data.boatTrinket = trinketId;
    this.save();
    return true;
  }

  purchaseMerchantTrinket(trinketId, coinPrice = null) {
    const meta = BOAT_TRINKETS[trinketId];
    if (!meta || trinketId === 'none') return { success: false, reason: 'Unknown deck trinket.' };
    this.data.ownedBoatTrinkets ||= ['none'];
    if (this.hasBoatTrinket(trinketId)) {
      this.data.boatTrinket = trinketId;
      this.save();
      return { success: true, alreadyOwned: true };
    }
    const payment = merchantPrice('trinket', trinketId);
    const cost = payment.currency === 'gems'
      ? payment.price
      : (Number.isFinite(coinPrice) && coinPrice > 0
        ? Math.max(Math.round(payment.price * 0.4), Math.min(Math.round(payment.price * 2), Math.round(coinPrice)))
        : payment.price);
    if (!(payment.currency === 'gems' ? this.spendGems(cost) : this.spendCoins(cost))) {
      return { success: false, reason: `Need ${cost.toLocaleString()} ${payment.currency} for this item.` };
    }
    this.data.ownedBoatTrinkets.push(trinketId);
    this.data.boatTrinket = trinketId;
    this.save();
    return { success: true };
  }

  setBoatTrinket(trinketId) {
    return this.purchaseBoatTrinket(trinketId);
  }

  hasBoatSkin(skinId) {
    if (skinId === 'default') return true;
    return (this.data.ownedBoatSkins || ['default']).includes(skinId);
  }

  getBoatSkin() {
    return this.data.boatSkin || 'default';
  }

  getBoatSkinCost(skinId) {
    if (!BOAT_SKIN_OPTIONS[skinId]) return null;
    const owned = this.data.ownedBoatSkins || ['default'];
    if (skinId === 'default' || owned.includes(skinId)) return 0;
    return BOAT_SKIN_OPTIONS[skinId].cost;
  }

  purchaseBoatSkin(skinId) {
    const meta = BOAT_SKIN_OPTIONS[skinId];
    const cost = this.getBoatSkinCost(skinId);
    if (!meta || cost === null) return false;
    if ((meta.merchantOnly || meta.caveUnlocked || meta.derbyOnly) && !this.hasBoatSkin(skinId)) return false;
    if (this.data.gems < cost) return false;
    this.data.ownedBoatSkins ||= ['default'];
    if (!this.data.ownedBoatSkins.includes(skinId)) {
      this.data.ownedBoatSkins.push(skinId);
    }
    this.data.gems -= cost;
    this.data.boatSkin = skinId;
    this.save();
    return true;
  }

  purchaseMerchantSkin(skinId, coinPrice = null) {
    const meta = BOAT_SKIN_OPTIONS[skinId];
    if (!meta || skinId === 'default') return { success: false, reason: 'Unknown ship finish.' };
    if (meta.derbyOnly && !this.hasBoatSkin(skinId)) return { success: false, reason: 'Earned exclusively through Weekly Derby Top 3 placements.' };
    this.data.ownedBoatSkins ||= ['default'];
    if (this.hasBoatSkin(skinId)) {
      this.data.boatSkin = skinId;
      this.save();
      return { success: true, alreadyOwned: true };
    }
    const payment = merchantPrice('skin', skinId);
    const cost = payment.currency === 'gems'
      ? payment.price
      : (Number.isFinite(coinPrice) && coinPrice > 0
        ? Math.max(Math.round(payment.price * 0.4), Math.min(Math.round(payment.price * 2), Math.round(coinPrice)))
        : payment.price);
    if (!(payment.currency === 'gems' ? this.spendGems(cost) : this.spendCoins(cost))) {
      return { success: false, reason: `Need ${cost.toLocaleString()} ${payment.currency} for this item.` };
    }
    this.data.ownedBoatSkins.push(skinId);
    this.data.boatSkin = skinId;
    this.save();
    return { success: true };
  }

  setBoatSkin(skinId) {
    return this.purchaseBoatSkin(skinId);
  }

  getBoatColors() {
    this.data.boatColors = normalizeBoatColors(this.data.boatColors);
    return this.data.boatColors;
  }

  setBoatColors(colors) {
    this.data.boatColors = normalizeBoatColors(colors);
    this.save();
    return this.data.boatColors;
  }

  isMaxVessel() {
    const maxTier = (UPGRADE_DEFINITIONS.boatVessel?.tiers?.length || 9) - 1;
    return this.getUpgradeLevel('boatVessel') >= maxTier;
  }

  hasBoatHull(hullId) {
    if (!hullId || hullId === 'standard') return true;
    return (this.data.ownedBoatHulls || ['standard']).includes(hullId);
  }

  getBoatHull() {
    return this.data.boatHullStyle || 'standard';
  }

  getBoatHullCost(hullId) {
    if (!EXOTIC_BOAT_HULLS[hullId]) return null;
    if (hullId === 'standard' || this.hasBoatHull(hullId)) return 0;
    return EXOTIC_BOAT_HULLS[hullId].cost;
  }

  purchaseBoatHull(hullId, { fromMerchant = false, coinPrice = null } = {}) {
    const hull = EXOTIC_BOAT_HULLS[hullId];
    if (!hull) return { success: false, reason: 'Unknown hull design.' };
    if (hullId === 'standard') {
      this.data.boatHullStyle = 'standard';
      this.save();
      return { success: true };
    }
    if (this.hasBoatHull(hullId)) {
      this.data.boatHullStyle = hullId;
      this.save();
      return { success: true };
    }
    if (!fromMerchant) {
      return { success: false, reason: hull.caveUnlocked ? 'Unlocked exclusively via Cave Mastery!' : 'Special boat hulls can only be bought from the rare Traveling Merchant!' };
    }
    const resolvedCost = hull.cost > 0 && Number.isFinite(coinPrice) && coinPrice > 0
      ? Math.max(Math.round(hull.cost * 0.4), Math.min(Math.round(hull.cost * 2), Math.round(coinPrice)))
      : hull.cost;
    if (!this.spendCoins(resolvedCost)) {
      return { success: false, reason: `Need $${resolvedCost.toLocaleString()} coins to commission ${hull.label}.` };
    }
    this.data.ownedBoatHulls ||= ['standard'];
    if (!this.data.ownedBoatHulls.includes(hullId)) {
      this.data.ownedBoatHulls.push(hullId);
    }
    this.data.boatHullStyle = hullId;
    this.save();
    return { success: true };
  }

  unlockBobber(bobberId) {
    if (!bobberId) return false;
    this.data.unlockedBobbers ||= ['pelican_bobber'];
    if (!this.data.unlockedBobbers.includes(bobberId)) {
      this.data.unlockedBobbers.push(bobberId);
      this.save();
      return true;
    }
    return false;
  }

  unlockFrequency777() {
    const first = !this.data.discoveredFrequency777;
    this.data.discoveredFrequency777 = true;
    this.save();
    return first;
  }

  hasFrequency777() {
    return Boolean(this.data.discoveredFrequency777);
  }

  recordEasterEgg(eggId) {
    if (!eggId) return false;
    this.data.easterEggsFound ||= [];
    if (!this.data.easterEggsFound.includes(eggId)) {
      this.data.easterEggsFound.push(eggId);
      this.save();
      return true;
    }
    return false;
  }

  setBoatHull(hullId) {
    return this.purchaseBoatHull(hullId);
  }

  setAquariumDecoration(key, value) {
    if (!this.purchaseAquariumStyle(key, value)) return false;
    this.data.aquarium.decor = normalizeCustomization(AQUARIUM_OPTIONS, { ...this.data.aquarium.decor, [key]: value });
    this.save();
    return true;
  }

  getAquariumStyleCost(key, value) {
    if (!Object.hasOwn(AQUARIUM_PRICES, key) || !Object.hasOwn(AQUARIUM_PRICES[key], value)) return null;
    const aquarium = this.data.aquarium;
    const current = key === 'theme' ? aquarium.theme || 'reef' : aquarium.decor?.[key] || AQUARIUM_OPTIONS[key]?.default;
    return current === value || aquarium.ownedStyles?.includes(`${key}:${value}`) ? 0 : AQUARIUM_PRICES[key][value];
  }

  purchaseAquariumStyle(key, value) {
    const cost = this.getAquariumStyleCost(key, value);
    if (cost === null || !this.hasAquarium() || this.data.gems < cost) return false;
    const aquarium = this.data.aquarium;
    aquarium.ownedStyles ||= [];
    const previous = key === 'theme' ? aquarium.theme || 'reef' : aquarium.decor?.[key] || AQUARIUM_OPTIONS[key]?.default;
    for (const item of [`${key}:${previous}`, `${key}:${value}`]) {
      if (!aquarium.ownedStyles.includes(item)) aquarium.ownedStyles.push(item);
    }
    this.data.gems -= cost;
    return true;
  }

  feedAquarium() {
    if (!this.hasAquarium() || this.data.coins < 1) return false;
    this.data.coins -= 1;
    this.save();
    return true;
  }

  setAquariumTheme(themeId) {
    if (!this.purchaseAquariumStyle('theme', themeId)) return false;
    this.data.aquarium.theme = themeId;
    this.save();
    return true;
  }

  getVisitorTipRate() {
    if (!this.hasAquarium()) return 0;
    const rates = { common: 3, uncommon: 5, rare: 9, epic: 18, legendary: 32, mythic: 52 };
    return this.getAquariumItems().reduce((total, fish) => {
      if (fish.type !== 'fish') return total;
      let rate = rates[fish.rarity] ?? rates.common;
      if (fish.isMythic) rate = Math.max(rate, rates.mythic);
      if (fish.isShiny) rate += 10;
      return total + rate;
    }, 0);
  }

  getPendingVisitorTips() {
    if (this.data.aquarium?.sanctuary?.version) return 0;
    if (!this.hasAquarium()) return 0;
    return this.data.aquarium?.bankedVisitorTips || 0;
  }

  getVisitorTipCapacity() {
    const tier = Math.max(1, this.getUpgradeLevel('personalAquarium') || 1);
    const unlocked = Array.isArray(this.data.unlockedSeas) ? this.data.unlockedSeas : [1];
    const highestSea = Math.max(1, ...unlocked.map(s => parseInt(s, 10) || 1));
    // Scales with both aquarium upgrade tier and highest unlocked realm
    // Base 750 per tier, multiplied by realm prestige (+50% capacity per realm beyond Realm 1)
    const realmMultiplier = 1 + (highestSea - 1) * 0.5;
    return Math.round(tier * 750 * realmMultiplier);
  }

  accrueVisitorTips() {
    if (!this.hasAquarium()) return;
    const maxTipCap = this.getVisitorTipCapacity();
    if ((this.data.aquarium.bankedVisitorTips || 0) > maxTipCap) {
      this.data.aquarium.bankedVisitorTips = maxTipCap;
    }
  }

  updateAquariumPlaytime(deltaSec) {
    if (this.data.aquarium?.sanctuary?.version) return;
    if (!this.hasAquarium() || !deltaSec || deltaSec <= 0) return;
    const ratePerMin = this.getVisitorTipRate();
    if (ratePerMin <= 0) return;
    const maxTipCap = this.getVisitorTipCapacity();

    const current = this.data.aquarium.bankedVisitorTips || 0;
    if (current >= maxTipCap) return;

    // Tips accumulate strictly while playing the game; integer-bank to avoid invalidating cloud snapshots every 0.25s
    const tipsToAdd = (ratePerMin / 60) * deltaSec;
    this._pendingTipFraction = (this._pendingTipFraction || 0) + tipsToAdd;
    const whole = Math.floor(this._pendingTipFraction);
    if (whole >= 1) {
      this._pendingTipFraction -= whole;
      this.data.aquarium.bankedVisitorTips = Math.min(maxTipCap, current + whole);
    }
  }

  calculatePendingVisitorTips() {
    return Math.floor(this.getPendingVisitorTips());
  }

  collectVisitorTips() {
    const tips = this.calculatePendingVisitorTips();
    if (tips > 0) {
      this.data.aquarium.bankedVisitorTips = Math.max(0, (this.data.aquarium.bankedVisitorTips || 0) - tips);
      this.addCoins(tips);
      this.save();
    }
    return tips;
  }

  hasSeenEndgame() {
    return Boolean(this.data?.hasSeenEndgame);
  }

  markEndgameSeen() {
    if (!this.data) return;
    this.data.hasSeenEndgame = true;
    this.save();
  }

  hasPlayerTitle(titleId) {
    if (!titleId || titleId === 'none') return true;
    const meta = PLAYER_TITLES[titleId];
    if (!meta) return false;
    if (!meta.caveUnlocked) return true;
    return (this.data.unlockedTitles || ['none']).includes(titleId);
  }

  getPlayerTitle() {
    const id = this.data?.playerTitle || 'none';
    return PLAYER_TITLES[id] ? id : 'none';
  }

  unlockPlayerTitle(titleId) {
    if (!titleId || !PLAYER_TITLES[titleId]) return false;
    this.data.unlockedTitles ||= ['none'];
    if (!this.data.unlockedTitles.includes(titleId)) {
      this.data.unlockedTitles.push(titleId);
      this.save();
      return true;
    }
    return false;
  }

  setPlayerTitle(titleId) {
    if (!PLAYER_TITLES[titleId] || !this.hasPlayerTitle(titleId)) return false;
    this.data.playerTitle = titleId;
    this.save();
    return true;
  }

  _ensureCavernsData() {
    this.data.caverns = normalizeCavernState(this.data.caverns, this.data.hollow?.seed || 17);
    if (!Array.isArray(this.data.caverns.unlocks)) this.data.caverns.unlocks = [];
    if (!Array.isArray(this.data.caverns.eggs)) this.data.caverns.eggs = [];
    if (!Array.isArray(this.data.caverns.journalPages)) this.data.caverns.journalPages = [];
    if (!Array.isArray(this.data.caverns.masteredRealms)) this.data.caverns.masteredRealms = [];
    return this.data.caverns;
  }

  unlockRareCaveDecor(decorId) {
    if (!decorId || !SANCTUARY_DECOR[decorId]) return null;
    const cav = this._ensureCavernsData();
    if (cav.unlocks.includes(decorId)) return null;
    cav.unlocks.push(decorId);
    const aq = this.data.aquarium?.sanctuary;
    if (aq) {
      aq.ownedDecor ||= {};
      aq.ownedDecor[decorId] = Math.max(1, aq.ownedDecor[decorId] || 0);
    }
    this.save();
    return SANCTUARY_DECOR[decorId];
  }

  hasCaveJournalPageForRealm(seaId) {
    const id = Math.max(1, Math.min(7, Number(seaId) || 1));
    const cav = this._ensureCavernsData();
    const target = CAVE_JOURNAL_PAGES.find(pg => (pg.realm || pg.num) === id);
    return Boolean(target && cav.journalPages.includes(target.id));
  }

  hasCaveJournalPerk() {
    const cav = this._ensureCavernsData();
    return Boolean(cav.journalPerkUnlocked || cav.journalPages.length >= CAVE_JOURNAL_PAGES.length);
  }

  unlockNextCaveJournalPage(realmId = null) {
    const cav = this._ensureCavernsData();
    const targetRealm = realmId == null ? null : Math.max(1, Math.min(7, Number(realmId) || 1));
    const next = targetRealm == null
      ? CAVE_JOURNAL_PAGES.find(pg => !cav.journalPages.includes(pg.id))
      : CAVE_JOURNAL_PAGES.find(pg => (pg.realm || pg.num) === targetRealm && !cav.journalPages.includes(pg.id));
    if (!next) return null;
    cav.journalPages.push(next.id);
    if (cav.journalPages.length >= 2) this.unlockPlayerTitle('crystal_seeker');
    const perkJustUnlocked = !cav.journalPerkUnlocked && cav.journalPages.length >= CAVE_JOURNAL_PAGES.length;
    if (cav.journalPages.length >= CAVE_JOURNAL_PAGES.length) {
      cav.journalPerkUnlocked = true;
    }
    this.save();
    return { ...next, perkUnlockedNow: perkJustUnlocked, totalFound: cav.journalPages.length };
  }

  awardCaveEgg(seaId = 1, tier = 'cave') {
    const cav = this._ensureCavernsData();
    const resolvedTier = tier === 'godTier' || tier === 'legendary' ? tier : 'cave';
    let pool = [];
    if (resolvedTier === 'godTier') {
      pool = FISH_SPECIES.filter(f => f.isGodTier);
    } else if (resolvedTier === 'legendary') {
      pool = [...LEGENDARY_SPECIES, ...CAVERN_MYTHICAL_FISH];
    } else {
      pool = ALL_CAVERN_CREATURES.filter(f => f.zone === seaId);
      if (!pool.length) pool = ALL_CAVERN_CREATURES;
    }
    // Keep the normal cave egg and legendary egg from bypassing mythical rarity.
    if (pool.some(f => f.isMythic) && Math.random() >= .01) pool = pool.filter(f => !f.isMythic);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || ALL_CAVERN_CREATURES[0];
    if (!chosen) return null;
    const eggId = 'cave_egg_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const egg = {
      id: eggId,
      speciesId: chosen.id,
      speciesName: chosen.name,
      tier: resolvedTier,
      isGodTier: Boolean(chosen.isGodTier),
      caveEgg: true,
      seaId,
      foundAt: Date.now(),
      hatched: false,
    };
    cav.eggs.push(egg);
    this.save();
    return egg;
  }

  unlockCaveMasteryRewards() {
    const cav = this._ensureCavernsData();
    const firstUnlock = !cav.completed;
    cav.completed = true;
    this.data.ownedBoatHulls ||= ['standard'];
    if (!this.data.ownedBoatHulls.includes(CAVE_MASTERY_REWARDS.boatHullId)) {
      this.data.ownedBoatHulls.push(CAVE_MASTERY_REWARDS.boatHullId);
    }
    this.data.ownedBoatSkins ||= ['default'];
    if (!this.data.ownedBoatSkins.includes(CAVE_MASTERY_REWARDS.boatSkinId)) {
      this.data.ownedBoatSkins.push(CAVE_MASTERY_REWARDS.boatSkinId);
    }
    this.data.ownedRodSkins ||= ['classic'];
    if (!this.data.ownedRodSkins.includes(CAVE_MASTERY_REWARDS.rodSkinId)) {
      this.data.ownedRodSkins.push(CAVE_MASTERY_REWARDS.rodSkinId);
    }
    if (!cav.unlocks.includes(CAVE_MASTERY_REWARDS.aquariumBgId)) {
      cav.unlocks.push(CAVE_MASTERY_REWARDS.aquariumBgId);
    }
    const aq = this.data.aquarium?.sanctuary;
    if (aq) {
      aq.ownedBackgrounds ||= [];
      if (!aq.ownedBackgrounds.includes(CAVE_MASTERY_REWARDS.aquariumBgId)) {
        aq.ownedBackgrounds.push(CAVE_MASTERY_REWARDS.aquariumBgId);
      }
    }
    this.unlockPlayerTitle(CAVE_MASTERY_REWARDS.titleId);
    this.save();
    return { unlockedNow: firstUnlock, rewards: CAVE_MASTERY_REWARDS };
  }

  recordCaveRealmMastery(seaId = 1) {
    const cav = this._ensureCavernsData();
    const id = Math.max(1, Math.min(7, Number(seaId) || 1));
    const isNew = !cav.masteredRealms.includes(id);
    if (isNew) {
      cav.masteredRealms.push(id);
      cav.masteredRealms.sort((a, b) => a - b);
    }
    const unlockedTitle = !this.hasPlayerTitle('cave_spelunker') && this.unlockPlayerTitle('cave_spelunker');
    let bundle = null;
    if (cav.masteredRealms.length >= 7 && !cav.completed) {
      bundle = this.unlockCaveMasteryRewards();
    } else if (isNew || unlockedTitle) {
      this.save();
    }
    return { isNew, masteredCount: cav.masteredRealms.length, masteryUnlocked: Boolean(bundle?.unlockedNow), bundle };
  }
}

export const saveSystem = new SaveSystem();

