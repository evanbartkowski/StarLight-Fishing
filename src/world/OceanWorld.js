import {syncRareTide} from '../systems/RareTides.js';
import {drawSunlitRays} from '../rendering/SunlitRays.js';
import {blendColor} from '../rendering/AtmosphereBlend.js';
import {drawCosmeticSky} from '../rendering/CosmeticEffects.js';
import {OceanOptics,surfaceChop} from '../rendering/OceanOptics.js';
import {drawDriftingCasino,CASINO_VISIT_SECONDS} from '../rendering/DriftingCasinoArt.js';
import { drawShoalsGarden } from '../rendering/ShoalsGarden.js';
import { floraMotionPhase, drawRootedBase } from '../rendering/FloraHelpers.js';
import {drawCalderaThermalVents,calderaSmokeColor} from '../rendering/CalderaAtmosphere.js';
import { drawCelestialWake } from '../rendering/EchoesArtwork.js';
import { SkyEncounters } from '../systems/SkyEncounters.js';
import { RealmEncounters } from '../systems/RealmEncounters.js';
import { CLOUD_CHANCE } from '../systems/Cloudkissed.js';
import {endgameBonuses} from '../systems/EndgameUpgrades.js';
import {realmPerkBonuses} from '../systems/RealmMastery.js';
import { TRENCH_FAUNA, VOID_FAUNA, backgroundFaunaPose, drawBackgroundFauna } from '../rendering/BackgroundFauna.js';
import { depthWaterColor, getRealmDepthZone } from '../data/RealmDepths.js';
import { drawDepthScenery } from '../rendering/DepthScenery.js';
import { EXPEDITION_HAZARDS } from '../data/ExpeditionHazards.js';
import { REALM_ECOLOGY } from '../data/RealmEcology.js';
import { drawAngler, drawBoatTrinket, drawFishingRod, BOAT_SKIN_OPTIONS } from '../data/CustomizationData.js';
import { drawVesselHull, drawVesselForeground, getVesselLayout, getVesselRig } from '../rendering/VesselRenderer.js';
import { premiumLook, drawPremiumVessel } from '../rendering/GemShopArt.js';
import { COSMETICS } from '../../functions/shared/GemShopCatalog.js';
import { drawCollectionWater } from '../rendering/CollectionArtwork.js';
import { renderMoonReflectionAndGhostShip, renderAlienUfoEvent, pickUnionSigns } from '../systems/EasterEggs.js';
import {
  generateMerchantStock,
  hitTestTravelingMerchant,
  renderTravelingMerchantShip,
} from '../systems/TravelingMerchant.js';
import { REALM_RELICS, RELIC_TYPES, RELIC_SPAWN } from '../data/RelicsData.js';
import { Relic } from '../entities/Relic.js';
import { belongsToRealm, REALM_PROFILES } from '../data/RealmContent.js';
import {
  RARITY_BALANCE,
  EQUIPMENT_BALANCE,
  computeDepthRarityFactor,
  computeEffectiveLuckBoost,
  computeEffectiveShinyChance,
  normalizeBandRarityWeights,
} from '../data/BalanceConfig.js';
import { DEPTH_ZONES, FISH_SPECIES, TIME_EVENT_SPECIES, isLanternFish, isCrustFish, isMagmaThemedFish } from '../data/FishData.js';
import { THIEF_FISH_BY_ZONE } from '../data/ThiefSpecies.js';
import { FANTASY_SEAS, getSeaById } from '../entities/SeasData.js';
import { soundManager } from '../audio/SoundManager.js';
import { TREASURE_ITEMS, HAZARD_TYPES } from '../data/TreasureData.js';
import { LEGENDARY_SPECIES, checkMythicSpawn } from '../data/legendaries.js';
import { MYTHICAL_RARE_CREATURES } from '../data/RareCreaturesData.js';
import { Fish, drawRainbowStarSparkle } from '../entities/Fish.js';
import { drawEventAtmosphere } from '../rendering/EventAtmosphere.js';
import { Hazard } from '../entities/Hazard.js';
import { populateLivingObstacleFormations, hasFloraSpace } from './LivingObstacleFormations.js';
import { Treasure } from '../entities/Treasure.js';
import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';
import { worldCycle } from '../systems/WorldCycle.js';
import { applyNarrativeWaters, keepNellSoundingEmpty, renderNarrativeSoundings } from './NarrativeWaters.js';
import { ShipsCat, PerchingPelican, BackgroundDolphin, BoatShark } from '../entities/BoatCompanions.js';
import { DriftItemManager } from '../entities/DriftItems.js';
import { HotspotManager } from '../entities/Hotspots.js';
import { isConditionMet } from '../data/weather.config.js';
import { InteractiveFlora, FLORA_TYPES } from '../entities/InteractiveFlora.js';
import { Powerup, POWERUP_TYPES } from '../entities/Powerup.js';
import { LANTERN_PIP } from '../data/SecretFishData.js';
import { CavernSystem } from '../systems/CavernSystem.js';
import { CoralReefSystem } from '../systems/CoralReefSystem.js';
import { riftVisitors, riftProgress } from '../systems/Aberrations.js';
import { applyAberration } from '../systems/Aberrations.js';

export class OceanWorld {
  constructor(canvas, trapSystem = null) {
    this.optics = new OceanOptics();
    this.canvas = canvas;
    this.worldWidth = canvas.clientWidth || canvas.width || 800;
    this.worldHeight = canvas.clientHeight || canvas.height || 600;
    this.surfaceY = 220; // Y position of ocean surface
    this.pixelsPerMeter = 15;
    this.maxDepthMeters = 3050;
    this.totalWorldHeight = this.surfaceY + this.maxDepthMeters * this.pixelsPerMeter;
    this.trapSystem = trapSystem;
    this.currentSeaId = 1;

    this.entities = {
      fish: [],
      hazards: [],
      treasures: [],
      flora: [],
      powerups: [],
    };
    this.caverns = new CavernSystem(this);
    this.coralReefs = new CoralReefSystem(this);

    // Parallax background clouds
    this.clouds = [
      { x: 50, y: 50, scale: 1.0, speed: 12 },
      { x: 350, y: 80, scale: 0.8, speed: 8 },
      { x: 700, y: 40, scale: 1.2, speed: 15 },
      { x: 950, y: 100, scale: 0.7, speed: 6 },
    ];

    // Surface wave animation timer
    this.waveTimer = 0;
    this.causticTimer = 0;

    // Boat position & physics
    this.boat = {
      x: this.worldWidth * 0.5,
      y: this.surfaceY - 14,
      width: 140,
      height: 40,
      angle: 0,
      bobOffset: 0,
      vesselLevel: 0,
    };

    // Dual-sided casting orientation: 1 = right, -1 = left
    this.aimDirection = 1;

    // Fisherman rod tip coordinates
    this.rodTip = { x: this.boat.x + 56, y: this.boat.y - 54 };

    // Vessel companions
    this.shipsCat = new ShipsCat();
    this.pelican = new PerchingPelican();
    this.dolphin = new BackgroundDolphin(this.worldWidth);
    this.shark = new BoatShark();

    // Drift items (bottles + driftwood) floating on surface
    this.driftItems = new DriftItemManager(this.worldWidth, this.surfaceY);

    // Interactive surface hotspots
    this.hotspotManager = new HotspotManager(this.surfaceY, this.worldWidth);

    // Pending bottle message for UI to display
    this.pendingBottleMessage = null;
    this.pendingDriftwoodBobber = null;
    this.ghostShipState = { active: false, x: 240, alpha: 0, timer: 0 };
    this.ufoState = { active: false, x: -60, y: 78, phase: 'idle', timer: 0 };
    // Rare Drifting Casino visits every realm for ten minutes.
    this.gamblerIsland = {
      active: false,
      corner: 'right',
      x: 0,
      timer: 0,
      maxTimer: CASINO_VISIT_SECONDS,
      alpha: 0,
      checkCooldown: 120,
    };
    // Rare Traveling Merchant vessel sailing across all realms (docked for 4 min)
    this.travelingMerchant = {
      active: false,
      seaId: 1,
      corner: 'left',
      x: 0,
      timer: 0,
      maxTimer: 240,
      alpha: 0,
      checkCooldown: 110,
      stock: [],
    };
    this.onMerchantSpawn = null;
    this.skyEncounters = new SkyEncounters();
    this.realmEncounters = new RealmEncounters();
    this.isAnglerKnitting = false;
    this.spawnUnionPicket = false;
  }

  spawnGamblerIsland(corner = null) {
    const w = Number.isFinite(this.worldWidth) && this.worldWidth > 200 ? this.worldWidth : 1200;
    const chosenCorner = corner || (Math.random() < 0.72 ? 'right' : 'left');
    const margin = Math.max(90, Math.min(115, w * 0.11));
    this.gamblerIsland = {
      active: true,
      corner: chosenCorner,
      x: chosenCorner === 'left' ? margin : Math.max(220, w - margin),
      seaId: this.currentSeaId || 1,
      timer: CASINO_VISIT_SECONDS,
      maxTimer: CASINO_VISIT_SECONDS,
      alpha: 0.05,
      checkCooldown: 240,
    };
    return this.gamblerIsland;
  }

  updateGamblerIsland(deltaSec, seaId) {
    const island = this.gamblerIsland;
    if (!island || !Number.isFinite(deltaSec) || deltaSec <= 0) return;
    if (island.active) {
      island.seaId = seaId;
      island.timer = Math.max(0, island.timer - deltaSec);
      const elapsed = (island.maxTimer || CASINO_VISIT_SECONDS) - island.timer;
      if (elapsed < 1.5) {
        island.alpha = Math.min(1, elapsed / 1.5);
      } else if (island.timer < 8) {
        island.alpha = Math.max(0, island.timer / 8);
      } else {
        island.alpha = 1;
      }
      if (island.timer <= 0) {
        island.active = false;
        island.alpha = 0;
      }
    } else {
      island.checkCooldown = (island.checkCooldown ?? 120) - deltaSec;
      if (island.checkCooldown <= 0) {
        island.checkCooldown = 140 + Math.random() * 140;
        if (Math.random() < 0.06) {
          this.spawnGamblerIsland();
        }
      }
    }
  }

  hitTestGamblerIsland(worldX, worldY) {
    const island = this.gamblerIsland;
    if (!island?.active) return false;
    const w = Number.isFinite(this.worldWidth) && this.worldWidth > 200 ? this.worldWidth : 1200;
    const margin = Math.max(90, Math.min(115, w * 0.11));
    const ix = island.corner === 'left' ? margin : Math.max(220, w - margin);
    island.x = ix;
    const iy = this.surfaceY - 22;
    return Math.abs(worldX - ix) <= 83 && worldY >= iy - 90 && worldY <= this.surfaceY + 26;
  }

  spawnTravelingMerchant(seaId = null, corner = null) {
    const targetSea = Number.isFinite(seaId) ? seaId : (this.currentSeaId || 1);
    const chosenCorner = corner || (this.gamblerIsland?.active && this.gamblerIsland.corner === 'left'
      ? 'right'
      : this.gamblerIsland?.active && this.gamblerIsland.corner === 'right'
        ? 'left'
        : (Math.random() < 0.55 ? 'left' : 'right'));
    const w = Number.isFinite(this.worldWidth) && this.worldWidth > 200 ? this.worldWidth : 1200;
    const margin = Math.max(92, Math.min(138, w * 0.13));
    this.travelingMerchant = {
      active: true,
      seaId: targetSea,
      corner: chosenCorner,
      x: chosenCorner === 'left' ? margin : Math.max(240, w - margin),
      timer: 240,
      maxTimer: 240,
      alpha: 0.05,
      checkCooldown: 200,
      stock: generateMerchantStock(targetSea, this.saveSystem || null),
    };
    if (typeof this.onMerchantSpawn === 'function') {
      this.onMerchantSpawn(this.travelingMerchant);
    }
    return this.travelingMerchant;
  }

  updateTravelingMerchant(deltaSec, seaId) {
    const m = this.travelingMerchant;
    if (!m || !Number.isFinite(deltaSec) || deltaSec <= 0) return;
    if (m.active && m.seaId !== seaId) {
      m.active = false;
      m.timer = 0;
      m.alpha = 0;
      return;
    }
    if (m.active) {
      m.timer = Math.max(0, m.timer - deltaSec);
      const elapsed = (m.maxTimer || 240) - m.timer;
      if (elapsed < 1.5) {
        m.alpha = Math.min(1, elapsed / 1.5);
      } else if (m.timer < 8) {
        m.alpha = Math.max(0, m.timer / 8);
      } else {
        m.alpha = 1;
      }
      if (m.timer <= 0) {
        m.active = false;
        m.alpha = 0;
      }
    } else {
      m.checkCooldown = (m.checkCooldown ?? 110) - deltaSec;
      if (m.checkCooldown <= 0) {
        m.checkCooldown = 120 + Math.random() * 120;
        if (Math.random() < 0.08) {
          this.spawnTravelingMerchant(seaId);
        }
      }
    }
  }

  hitTestTravelingMerchant(worldX, worldY) {
    return hitTestTravelingMerchant(this.travelingMerchant, worldX, worldY, this.worldWidth, this.surfaceY);
  }

  renderGamblerIsland(ctx, cameraY = 0) {
    const island = this.gamblerIsland;
    if (!island?.active) return;
    const drawY = (this.surfaceY - cameraY) + 4;
    if (drawY < -90 || drawY > (this.worldHeight || 900) + 120) return;

    const w = Number.isFinite(this.worldWidth) && this.worldWidth > 200 ? this.worldWidth : 1200;
    const margin = Math.max(90, Math.min(115, w * 0.11));
    const ix = island.corner === 'left' ? margin : Math.max(220, w - margin);
    island.x = ix;
    const t = this.waveTimer || 0;
    const bob = Math.sin(t * 1.4) * 1.5;
    const alpha = Math.max(0, Math.min(1, Number.isFinite(island.alpha) ? island.alpha : 1));
    if (alpha <= 0.01) return;

    ctx.save();
    try {
      ctx.globalAlpha *= alpha;
      ctx.translate(ix, drawY + bob);

      drawDriftingCasino(ctx, this.currentSeaId, t, island.timer);
    } finally {
      ctx.restore();
    }
  }

  resize(width, height) {
    this.caverns?.resize(width);
    this.coralReefs?.resize(width);
    this.worldWidth = Number.isFinite(width) && width > 200 ? width : (this.canvas?.width || 800);
    if (Number.isFinite(height) && height > 100) {
      this.worldHeight = height;
    }
    if (!this.boat) {
      this.boat = { x: this.worldWidth * 0.5, y: this.surfaceY - 14, width: 140, height: 40, angle: 0, bobOffset: 0, vesselLevel: 0 };
    } else {
      this.boat.x = this.worldWidth * 0.5;
    }
    this.updateRodTip();
    if (this.driftItems) this.driftItems.resize(this.worldWidth);
    if (this.dolphin) this.dolphin.worldWidth = this.worldWidth;
    if (this.hotspotManager) this.hotspotManager.worldWidth = this.worldWidth;
  }

  setSaveSystem(saveSys) {
    this.saveSystem = saveSys;
    this.driftItems?.setContext(this.currentSeaId, saveSys);
  }

  setTrapSystem(trapSys) {
    this.trapSystem = trapSys;
  }

  setCurrentSea(seaId) {
    this.currentSeaId = parseInt(seaId, 10) || 1;
    worldCycle.setRealm?.(this.currentSeaId);
    this.hotspotManager?.setSea(this.currentSeaId);
    this.driftItems?.setContext(this.currentSeaId, this.saveSystem);
  }

  setZoneManager(zoneMgr) {
    this.zoneManager = zoneMgr;
  }

  setAimDirection(dir) {
    this.aimDirection = dir < 0 ? -1 : 1;
    this.updateRodTip();
  }

  updateRodTip() {
    const dir = this.aimDirection === -1 ? -1 : 1;
    const angle = Number.isFinite(this.boat?.angle) ? this.boat.angle : 0;
    const hullStyle = this.saveSystem?.getBoatHull?.() || this.saveSystem?.data?.boatHullStyle || 'standard';
    const rig = getVesselRig(this.saveSystem?.getUpgradeLevel?.('boatVessel') || 0, this.boat.width, this.boat.height, hullStyle, dir);
    const localX = rig.rodTip.x;
    const localY = rig.rodTip.y;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    this.rodTip = {
      x: this.boat.x + (localX * cos - localY * sin),
      y: this.boat.y + (localX * sin + localY * cos),
    };
  }

  // Wave height at given X
  // Wave height at given X
  getWaveHeight(x, timer) {
    const isDeadCalm = worldCycle.getWeatherEvent?.(this.currentSeaId)?.id === 'dead_calm';
    // When mocked directly in unit tests without running WorldCycle.update(), treat active dead_calm as full strength.
    const calm = (isDeadCalm && worldCycle.weatherEvent !== 'dead_calm')
      ? 1
      : (Number.isFinite(worldCycle.deadCalmMix) ? worldCycle.deadCalmMix : (isDeadCalm ? 1 : 0));
    const windScale = Math.max(0.06, 1 - calm * 0.94);
    return surfaceChop(x, globalThis.__starlightSettings?.reducedMotion ? 0 : timer, this.optics?.dramaticWater ? this.optics.storm : 0, windScale);
  }

  getWaveSlope(x, timer) {
    const dx = 2;
    const y1 = this.getWaveHeight(x - dx, timer);
    const y2 = this.getWaveHeight(x + dx, timer);
    return Math.atan2(y2 - y1, dx * 2);
  }

  populateWorld(saveSystem) {
    if (this.saveSystem !== saveSystem) this.setSaveSystem(saveSystem);
    this.setCurrentSea(saveSystem.getCurrentSea());
    this._calmRefuge = null;
    this._calmRestoreQueue = null;
    this._calmActive = false;
    this.silentShoal=null;this.clockStopped=false;
    this.entities.fish = [];
    this.entities.hazards = [];
    this.entities.treasures = [];
    this.entities.relics = [];
    this.entities.flora = [];
    this.entities.powerups = [];

    const activeWidth = (this.canvas?.clientWidth > 200) ? this.canvas.clientWidth : (this.worldWidth || 1200);
    this.boat.x = activeWidth * .5;
    this.boat.y = this.surfaceY - 14;
    this.boat.bobOffset = 0;
    this.boat.angle = 0;
    this.updateRodTip();
    this.boat.vesselLevel = saveSystem.getUpgradeLevel('boatVessel') || 0;

    const luckLevel = saveSystem.getUpgradeLevel('lureLuck');
    const endgame = endgameBonuses(saveSystem);
    const mastery = realmPerkBonuses(saveSystem,this.currentSeaId);
    const luckTier = UPGRADE_DEFINITIONS.lureLuck.tiers[luckLevel] || UPGRADE_DEFINITIONS.lureLuck.tiers[0];
    const weatherApexMult = worldCycle.getApexSpawnMultiplier ? worldCycle.getApexSpawnMultiplier() : 1.0;
    const explorerBonus = saveSystem.hasCaveJournalPerk?.() ? 1.15 : 1.0;
    const hasChromatic = Boolean(saveSystem.hasActiveBuff?.('chromatic_tide'));
    const hasAbyssalAlchemy = Boolean(saveSystem.hasActiveBuff?.('abyssal_alchemy'));
    const hasSunkenFortune = Boolean(saveSystem.hasActiveBuff?.('sunken_fortune'));
    const hasLeviathanLure = Boolean(saveSystem.hasActiveBuff?.('leviathan_lure'));
    const hasConfluence = Boolean(saveSystem.hasActiveBuff?.('astral_confluence'));
    const hasTidalDrift = Boolean(saveSystem.hasActiveBuff?.('tidal_drift_charter'));
    const buffRareMult = (saveSystem.hasActiveBuff?.('sirensGrace') ? 1.35 : 1.0)
      * (saveSystem.hasActiveBuff?.('cartographerMark') ? 1.25 : 1.0)
      * (hasConfluence ? 1.60 : 1.0)
      * explorerBonus;
    const ecology = REALM_ECOLOGY[this.currentSeaId];
    const rareEpicBoost = computeEffectiveLuckBoost(luckTier.rareBoost, {
      weatherMult: weatherApexMult,
      buffMult: buffRareMult,
      endgameLuck: endgame.luck,
      ecologyRarity: ecology.rarity,
      companionBonus: saveSystem.getCompanionBonus?.('luck') || 0,
      tier: 'rare',
    });
    const legendaryBoost = computeEffectiveLuckBoost(luckTier.rareBoost, {
      weatherMult: weatherApexMult,
      buffMult: buffRareMult * (hasLeviathanLure ? 1.85 : 1.0),
      endgameLuck: endgame.luck,
      ecologyRarity: ecology.rarity,
      companionBonus: saveSystem.getCompanionBonus?.('legendary') || 0,
      tier: 'legendary',
    });
    const rareBoost = rareEpicBoost;
    const surveyTreasureMult = (saveSystem.hasActiveBuff?.('cartographerMark') ? 1.35 : 1.0)
      * (hasSunkenFortune ? 1.45 : 1.0)
      * (hasTidalDrift ? 1.25 : 1.0);
    const baseShiny = computeEffectiveShinyChance(
      luckTier.shinyChance,
      saveSystem.getCompanionBonus?.('shiny') || 0,
      mastery.shiny
    );
    const shinyChance = Math.min(0.04, baseShiny * (hasLeviathanLure ? 1.5 : 1.0));

    const fossilLevel = saveSystem.getUpgradeLevel('fossilRadar') || 0;
    const fossilBonus = (UPGRADE_DEFINITIONS.fossilRadar.tiers[fossilLevel]?.fossilBonus || 1.0)
      * (hasSunkenFortune ? 1.35 : 1.0)
      * (hasTidalDrift ? 1.20 : 1.0);

    const maxLineTier = UPGRADE_DEFINITIONS.lineLength.tiers[saveSystem.getUpgradeLevel('lineLength')] || UPGRADE_DEFINITIONS.lineLength.tiers[0];
    const activeMaxDepth = Math.min(3000, this.maxDepthMeters, maxLineTier.depth + 30);

    const realmProfile = REALM_PROFILES[this.currentSeaId];
    worldCycle.setRealm?.(this.currentSeaId);
    const currentEvent = worldCycle.getGlobalEvent ? worldCycle.getGlobalEvent() : null;
    const localWeatherEvent = worldCycle.getWeatherEvent ? worldCycle.getWeatherEvent(this.currentSeaId) : null;
    const tideId=(!currentEvent?.active && localWeatherEvent?.active)?localWeatherEvent.id:null;
    // Neither tide confers event-only rare, mutation or visitor bonuses.
    const rawWeatherEventId=['godless_water','brass_hour'].includes(tideId)?null:tideId;
    const timeOfDay = worldCycle.getTimeOfDay();
    const weather = worldCycle.getWeather();
    // Enforce realm & time-of-day event spawn gates directly in the spawning system.
    const isBiolumeBloom = rawWeatherEventId === 'biolume_bloom' && this.currentSeaId === 2 && timeOfDay === 'NIGHT';
    const isAshfall = rawWeatherEventId === 'ashfall' && this.currentSeaId === 6;
    const isStarfall = rawWeatherEventId === 'starfall' && this.currentSeaId === 3;
    const isDeadCalm = rawWeatherEventId === 'dead_calm';
    const isHeatHaze = rawWeatherEventId === 'heat_haze' && timeOfDay === 'DAY';
    const weatherEventId = rawWeatherEventId === 'biolume_bloom' ? (isBiolumeBloom ? 'biolume_bloom' : null)
      : rawWeatherEventId === 'ashfall' ? (isAshfall ? 'ashfall' : null)
      : rawWeatherEventId === 'starfall' ? (isStarfall ? 'starfall' : null)
      : rawWeatherEventId === 'heat_haze' ? (isHeatHaze ? 'heat_haze' : null)
      : rawWeatherEventId;
    const specialWeatherActive = Boolean(currentEvent?.active || weatherEventId || weather === 'RAIN' || weather === 'FOG');
    const mutationWeather = /night|storm/i.test(`${timeOfDay} ${weather}`) || specialWeatherActive;
    const baseAberrationChance = this.currentSeaId === 7 ? (mutationWeather ? .016 : .004) : ((currentEvent?.active || weatherEventId) ? .008 : 0);
    const aberrationChance = riftProgress(saveSystem.data.level) * (Math.max(hasAbyssalAlchemy ? .018 : 0, baseAberrationChance) + (hasChromatic ? .008 : 0));
    const fishOptions = {
      shinyChance,
      glowMutationBoost: mastery.glowMutationBoost + (hasChromatic ? 0.85 : 0) + (hasAbyssalAlchemy ? 0.12 : 0),
      rareTraitChance: hasChromatic ? 0.06 : 0,
      surfaceY: this.surfaceY,
      sizeMultiplier: ecology.size,
      valueMultiplier: ecology.value * endgame.fishValue,
      celestialChance: Math.max(endgame.celestialChance || 0, hasConfluence ? 0.10 : 0),
      cloudChance: this.currentSeaId === 5 ? CLOUD_CHANCE : 0,
      specialWeather: specialWeatherActive,
      overrideMinDepth: isBiolumeBloom ? 5 : undefined,
      aberrationMinDepth: hasAbyssalAlchemy ? 15 : undefined,
      aberrationChance,
    };

    // Depth-band budgets prevent overlapping species habitats crowding the surface.
    const environment = { time: timeOfDay, weather, event: currentEvent, weatherEvent: weatherEventId, minZoneTier: this.currentSeaId };
    const rarityWeight = RARITY_BALANCE.baseWeights;
    const populateBands = (pool, density, weight, spawn, { normalizeRarity = false, effectiveRange = null } = {}) => {
      const limit = Math.min(activeMaxDepth, 3000);
      for (let start = 0; start < limit; start += 50) {
        const end = Math.min(start + 50, limit);
        const candidates = pool.map(item => {
          const range = effectiveRange ? effectiveRange(item) : null;
          const itemMin = range ? range[0] : item.minDepth;
          const itemMax = range ? range[1] : item.maxDepth;
          return { item, low: Math.max(start, itemMin), high: Math.min(end, itemMax) };
        }).filter(candidate => candidate.high > candidate.low);
        const rawWeights = candidates.map(({ item, low, high }) => weight(item, (low + high) / 2) * (high - low) / (end - start));
        const weights = normalizeRarity ? normalizeBandRarityWeights(candidates, rawWeights, (start + end) / 2) : rawWeights;
        const total = weights.reduce((sum, value) => sum + value, 0);
        if (!total) continue;
        const expected = density((start + end) / 2) * (end - start) / 50;
        const count = Math.floor(expected) + (Math.random() < expected % 1 ? 1 : 0);
        for (let i = 0; i < count; i++) {
          let roll = Math.random() * total;
          let index = 0;
          while (index < weights.length - 1 && (roll -= weights[index]) >= 0) index++;
          const { item, low, high } = candidates[index];
          const depth = low + ((i + Math.random()) / count) * (high - low);
          spawn(item, 70 + Math.random() * (this.worldWidth - 140), this.surfaceY + depth * this.pixelsPerMeter);
        }
      }
    };
    // Absolute depth keeps existing waters consistent when the line is upgraded.
    const depthProgress = depth => depth / (depth + 350);
    const fishPool = FISH_SPECIES.filter(species => !species.secretEncounter && !species.caveExclusive && belongsToRealm(species, this.currentSeaId)
      && !species.isSpecialDeep && (!species.conditions || isConditionMet(species.conditions, environment)));
    const earlyRealmSpawnMult = this.currentSeaId <= 3 ? 0.8 : 1.0;
    const eventDensityFactor = (depth) => {
      let factor = 1.0;
      // Keep a normal population in reserve so calm can lift mid-dive.
      if (isHeatHaze) {
        if (depth < 45) factor *= 0.16;
        else if (depth < 95) factor *= 0.42;
        else if (depth >= 120) factor *= 1.45;
      }
      return factor;
    };
    // Overall ~15% reduction across all realms; Realm 5 further thinned in REALM_ECOLOGY.
    // Normalized per-band rarity probabilities ensure rare/epic/legendary stay exciting at all gear levels.
    populateBands(fishPool, depth => (5 / (1 + depth / 1800)) * 0.98 * ecology.fish * earlyRealmSpawnMult * eventDensityFactor(depth),
      (species, depth) => {
        let w = (rarityWeight[species.rarity] || 0.01)
          * computeDepthRarityFactor(species.rarity, depth)
          * (species.rarity === 'legendary' ? legendaryBoost * (isDeadCalm ? 1.95 : 1) : (['rare', 'epic'].includes(species.rarity) ? rareEpicBoost : 1))
          * (species.conditions ? 1.85 : 1)
          * (species.zone === this.currentSeaId ? 1 : 0.03);
        if (isBiolumeBloom && isLanternFish(species)) {
          w *= depth <= 85 ? 3.2 : 2.1;
        }
        if (isAshfall) {
          if (isCrustFish(species)) w *= 3.1;
          else if (isMagmaThemedFish(species) && ['rare', 'epic', 'legendary'].includes(species.rarity)) w *= 2.5;
          else if (species.rarity === 'common') w *= 0.42;
          else if (species.rarity === 'uncommon') w *= 0.55;
        }
        if (isDeadCalm) {
          if (species.isMythic) w *= 2.2;
          else if (species.rarity === 'common') w *= 0.55;
        }
        if (isHeatHaze) {
          if (species.maxDepth <= 120) w *= 0.25;
          else if (species.minDepth >= 100) w *= 1.65;
        }
        return w;
      },
      (species, x, y) => this.entities.fish.push(new Fish(species, x, y,
        (isBiolumeBloom && isLanternFish(species) && !species.isGodTier && !species.isLeviathan)
          ? { ...fishOptions, overrideMinDepth: 5 }
          : { ...fishOptions, overrideMinDepth: undefined }
      )),
      {
        normalizeRarity: true,
        effectiveRange: isBiolumeBloom
          ? (species) => (isLanternFish(species) && !species.isGodTier && !species.isLeviathan
            ? [Math.min(species.minDepth, 6), Math.max(85, species.maxDepth)]
            : null)
          : null,
      });

    // Biolume Bloom guarantees several glowing lantern fish rise near the surface in Bioluminescent Expanse
    if (isBiolumeBloom) {
      const lanternCandidates = FISH_SPECIES.filter(s => belongsToRealm(s, 2) && isLanternFish(s) && !s.isGodTier && !s.isLeviathan && !s.caveExclusive);
      const shallowLanterns = this.entities.fish.filter(f => f.isLanternFish && (f.y - this.surfaceY) / this.pixelsPerMeter < 65).length;
      const needed = Math.max(0, 3 - shallowLanterns);
      for (let i = 0; i < needed && lanternCandidates.length; i++) {
        const sp = lanternCandidates[i % lanternCandidates.length];
        const riseDepth = 8 + Math.random() * Math.min(46, Math.max(12, activeMaxDepth - 10));
        const rx = 80 + Math.random() * Math.max(80, this.worldWidth - 160);
        const ry = this.surfaceY + riseDepth * this.pixelsPerMeter;
        this.entities.fish.push(new Fish(sp, rx, ry, { ...fishOptions, overrideMinDepth: 5 }));
      }
    }

    // Ashfall: thin normal common fish while surging crust fish & rarer magma-themed species
    if (isAshfall) {
      this.entities.fish = this.entities.fish.filter(f => !(f.rarity === 'common' && !isCrustFish(f.species) && Math.random() < 0.56));
      const rareMagmaPool = FISH_SPECIES.filter(s => belongsToRealm(s, 6) && !s.isGodTier && !s.isLeviathan && !s.caveExclusive && isMagmaThemedFish(s) && ['rare', 'epic', 'legendary'].includes(s.rarity) && s.minDepth < activeMaxDepth);
      const crustPool = FISH_SPECIES.filter(s => belongsToRealm(s, 6) && !s.isGodTier && !s.isLeviathan && !s.caveExclusive && isCrustFish(s) && s.minDepth < activeMaxDepth);
      for (let i = 0; i < 4 && rareMagmaPool.length; i++) {
        const sp = rareMagmaPool[Math.floor(Math.random() * rareMagmaPool.length)];
        const dMin = Math.max(8, sp.minDepth);
        const dMax = Math.max(dMin + 2, Math.min(activeMaxDepth, sp.maxDepth));
        const d = dMin + Math.random() * (dMax - dMin);
        this.entities.fish.push(new Fish(sp, 75 + Math.random() * Math.max(80, this.worldWidth - 150), this.surfaceY + d * this.pixelsPerMeter, fishOptions));
      }
      for (let i = 0; i < 3 && crustPool.length; i++) {
        const sp = crustPool[Math.floor(Math.random() * crustPool.length)];
        const dMin = Math.max(8, sp.minDepth);
        const dMax = Math.max(dMin + 2, Math.min(activeMaxDepth, sp.maxDepth));
        const d = dMin + Math.random() * (dMax - dMin);
        this.entities.fish.push(new Fish(sp, 75 + Math.random() * Math.max(80, this.worldWidth - 150), this.surfaceY + d * this.pixelsPerMeter, fishOptions));
      }
    }

    // Dead Calm adds Legendary visitors. Mythicals still use their individual encounter rolls.
    if (isDeadCalm) {
      const trophyPool = FISH_SPECIES.filter(s => belongsToRealm(s, this.currentSeaId) && !s.isGodTier && !s.caveExclusive && !s.isMythic && s.rarity === 'legendary' && s.minDepth < activeMaxDepth);
      for (let i = 0; i < 2 && trophyPool.length; i++) {
        if (Math.random() < 0.72) {
          const sp = trophyPool[Math.floor(Math.random() * trophyPool.length)];
          const dMin = Math.max(25, sp.minDepth);
          const dMax = Math.max(dMin + 5, Math.min(activeMaxDepth, sp.maxDepth));
          const d = dMin + Math.random() * (dMax - dMin);
          this.entities.fish.push(new Fish(sp, 80 + Math.random() * Math.max(80, this.worldWidth - 160), this.surfaceY + d * this.pixelsPerMeter, fishOptions));
        }
      }
    }

    // Ensure active time-of-day or event-exclusive species spawn cleanly during their matching window
    const conditionalNatives = [...fishPool, ...TIME_EVENT_SPECIES].filter(s => s.zone === this.currentSeaId && s.conditions && s.minDepth < activeMaxDepth && isConditionMet(s.conditions, environment));
    for (const cSp of conditionalNatives) {
      const alreadyPresent = this.entities.fish.some(f => f.speciesId === cSp.id);
      const isEventSp = !!(cSp.conditions.event || cSp.conditions.events);
      if (!alreadyPresent && (isEventSp || Math.random() < 0.72)) {
        const minD = Math.max(2, cSp.minDepth);
        const maxD = Math.max(minD + 2, Math.min(activeMaxDepth, cSp.maxDepth));
        const d = minD + Math.random() * (maxD - minD);
        this.entities.fish.push(new Fish(cSp, 80 + Math.random() * Math.max(40, this.worldWidth - 160), this.surfaceY + d * this.pixelsPerMeter, fishOptions));
      }
    }

    // Sparse realms still need one reachable resident in deep bands if random rolls leave a >=160m gap
    for (let checkDepth = 600; checkDepth <= Math.min(activeMaxDepth - 40, 2900); checkDepth += 200) {
      if (isDeadCalm && Math.random() < 0.55) continue;
      const hasResident = this.entities.fish.some(f => f.zone === this.currentSeaId && Math.abs((f.y - this.surfaceY) / this.pixelsPerMeter - checkDepth) < 82);
      if (hasResident) continue;
      const bandPool = fishPool.filter(s => s.zone === this.currentSeaId && !s.isGodTier && !s.isSpecialDeep && s.minDepth <= checkDepth + 50 && s.maxDepth >= checkDepth - 50);
      const fillerPool = bandPool.filter(s => s.rarity !== 'legendary');
      const pickPool = fillerPool.length ? fillerPool : bandPool;
      if (pickPool.length) {
        const sp = pickPool[Math.floor(Math.random() * pickPool.length)];
        this.entities.fish.push(new Fish(sp, 70 + Math.random() * (this.worldWidth - 140), this.surfaceY + (checkDepth + (Math.random() - 0.5) * 60) * this.pixelsPerMeter, fishOptions));
      }
    }

    // Sparse realms still need one reachable resident in the first 30m (omitted during Heat Haze & Dead Calm so shallow waters feel genuinely sparse).
    if (!isHeatHaze && !isDeadCalm && !this.entities.fish.some(fish => fish.y < this.surfaceY + 30 * this.pixelsPerMeter)) {
      const shallow = fishPool.filter(species => species.minDepth < 25 && species.maxDepth > species.minDepth);
      if (shallow.length) {
        const species = shallow[Math.floor(Math.random() * shallow.length)];
        const depth = (species.minDepth + Math.min(25, species.maxDepth, activeMaxDepth)) / 2;
        this.entities.fish.push(new Fish(species, this.worldWidth / 2, this.surfaceY + depth * this.pixelsPerMeter, fishOptions));
      }
    }

    // Easter Egg Fish: Role-Reversal Fishing Fish (~1.2%), Misleading Monster (~1.2%), & Unionized Fish picket line
    if (Math.random() < 0.012) {
      const fDepth = Math.min(activeMaxDepth * 0.7, 14 + Math.random() * 45);
      const anglerFish = new Fish({
        id: 'easter_fishing_fish',
        name: 'Tackle-Toting Trout',
        zone: this.currentSeaId,
        rarity: 'rare',
        minDepth: 8,
        maxDepth: 120,
        baseValue: 420,
        baseWeight: 3.4,
        sizeRange: [32, 48],
        scaleFactor: 1.05,
        primaryColor: '#38bdf8',
        secondaryColor: '#bae6fd',
        finColor: '#fbbf24',
        eyeColor: '#ffffff',
        swimSpeed: 0.75,
        wiggleSpeed: 4,
        lore: 'A bizarrely clever fish spotted casting a bamboo pole back at unsuspecting captains!',
      }, 90 + Math.random() * Math.max(100, this.worldWidth - 180), this.surfaceY + fDepth * this.pixelsPerMeter, fishOptions);
      anglerFish.isFishingFish = true;
      this.entities.fish.push(anglerFish);
    }

    if (Math.random() < 0.012) {
      const mDepth = Math.min(activeMaxDepth * 0.85, 22 + Math.random() * 75);
      const shadowPip = new Fish({ ...LANTERN_PIP, zone: this.currentSeaId },
        110 + Math.random() * Math.max(100, this.worldWidth - 220),
        this.surfaceY + mDepth * this.pixelsPerMeter, fishOptions);
      shadowPip.isMisleadingMonster = true;
      shadowPip._revealedSmall = false;
      this.entities.fish.push(shadowPip);
    }

    // Rare mythical world wonders (Kelp Dragon, Arctic Bluetide Fox, Hermit-Crab Village, Djinn, Living Shipwreck, Mirror Creature, Coral Guardian, Origami Koi, Deep-Sea Witch)
    const rareCreatures = MYTHICAL_RARE_CREATURES.filter(c => (c.seas || [c.zone]).includes(this.currentSeaId) && c.minDepth < activeMaxDepth);
    for (const creature of rareCreatures) {
      const rollChance = (creature.spawnChance || 0.02) * Math.min(1.8, 1 + Math.max(0, rareBoost - 1) * 0.45);
      if (Math.random() < rollChance) {
        const maxD = Math.min(activeMaxDepth, creature.maxDepth);
        const depth = creature.minDepth + Math.random() * Math.max(2, maxD - creature.minDepth);
        const cx = 95 + Math.random() * Math.max(80, this.worldWidth - 190);
        const cy = this.surfaceY + depth * this.pixelsPerMeter;
        this.entities.fish.push(new Fish({ ...creature, zone: this.currentSeaId }, cx, cy, fishOptions));
      }
    }

    if (this.spawnUnionPicket) {
      this.spawnUnionPicket = false;
      const basePickX = this.worldWidth * (0.28 + Math.random() * 0.44);
      const basePickY = this.surfaceY + Math.min(activeMaxDepth * 0.5, 16) * this.pixelsPerMeter;
      const protestSigns = pickUnionSigns(3);
      for (let u = 0; u < 3; u++) {
        const unionSign = protestSigns[u];
        const picketer = new Fish({
          id: `easter_union_fish_${u}`,
          name: 'Striking Union Perch',
          zone: this.currentSeaId,
          rarity: 'uncommon',
          minDepth: 5,
          maxDepth: 80,
          baseValue: 185,
          baseWeight: 1.6,
          sizeRange: [22, 30],
          scaleFactor: 0.95,
          primaryColor: '#f97316',
          secondaryColor: '#fef3c7',
          finColor: '#ef4444',
          eyeColor: '#ffffff',
          swimSpeed: 0.65,
          wiggleSpeed: 4,
          lore: `Picketed the surface reef waving a miniature sign reading "${unionSign}".`,
        }, Math.max(82,Math.min(this.worldWidth-82,basePickX+(u-1)*100)), basePickY+(u-1)*76, fishOptions);
        picketer.isUnionFish = true;
        picketer.unionSign = unionSign;
        this.entities.fish.push(picketer);
      }
    }

    const reachableDepth = Math.min(activeMaxDepth, maxLineTier.depth) * .9;
    for (const entry of riftVisitors({
      event: currentEvent?.active, weather: mutationWeather, horizon: this.currentSeaId === 7,
      alchemy: hasAbyssalAlchemy, chromatic: hasChromatic, level: saveSystem.data.level,
    })) {
      const host = FISH_SPECIES.find(s => s.id === entry.baseSpeciesId);
      if (!host) continue;
      const depth = reachableDepth * (.28 + .72 * Math.random());
      const species = { ...host, minDepth: 2, maxDepth: reachableDepth, zone: this.currentSeaId, seas: [this.currentSeaId], isSpecialEventSpawn: true };
      const visitor = new Fish(species, this.worldWidth * (.18 + .64 * Math.random()),
        this.surfaceY + depth * this.pixelsPerMeter, { ...fishOptions, overrideMinDepth: 2, depthMeters: depth, aberrationChance: 0 });
      applyAberration(visitor);
      visitor.isSpecialEventSpawn = true;
      this.entities.fish.push(visitor);
    }

    // Special deep fish remain solitary and retain their environmental conditions.
    FISH_SPECIES.filter(species => species.isSpecialDeep && belongsToRealm(species, this.currentSeaId)).forEach(species => {
      const end = Math.min(activeMaxDepth, species.maxDepth);
      if (species.isGodTier && (species.zone !== this.currentSeaId || activeMaxDepth < species.minDepth + 20)) return;
      const rawDeepChance = species.spawnChance ?? (species.rarity === 'legendary' ? 0.18 : 0.85);
      const calmBoost = isDeadCalm ? (species.isMythic || species.rarity === 'legendary' ? 2.1 : 1.0) : 1.0;
      const magmaRareBoost = isAshfall && isMagmaThemedFish(species) && ['rare', 'epic', 'legendary'].includes(species.rarity) ? 2.0 : 1.0;
      const deepChance = (species.isGodTier ? rawDeepChance : species.isMythic ? rawDeepChance * 0.22 : rawDeepChance * (species.rarity === 'legendary' ? 0.45 : 1)) * calmBoost * magmaRareBoost * (hasLeviathanLure ? 1.75 : 1.0);
      if (end <= species.minDepth || (species.conditions && !isConditionMet(species.conditions, environment)) || Math.random() >= deepChance) return;
      const y = this.surfaceY + (species.minDepth + Math.random() * (end - species.minDepth)) * this.pixelsPerMeter;
      this.entities.fish.push(new Fish(species, 70 + Math.random() * (this.worldWidth - 140), y, fishOptions));
    });

    // Populate active Mythic & Legendary species based on atmospheric world cycle
    LEGENDARY_SPECIES.forEach((mythic) => {
      if (!belongsToRealm(mythic, this.currentSeaId)) return;
      if (mythic.minDepth > activeMaxDepth) return;
      if (checkMythicSpawn(mythic, timeOfDay, weather, activeMaxDepth, currentEvent, weatherEventId, hasLeviathanLure)) {
        const minSpawnY = this.surfaceY + mythic.minDepth * this.pixelsPerMeter;
        const maxSpawnY = this.surfaceY + Math.min(activeMaxDepth, mythic.maxDepth) * this.pixelsPerMeter;
        if (minSpawnY < maxSpawnY) {
          const x = 70 + Math.random() * (this.worldWidth - 140);
          const y = minSpawnY + Math.random() * (maxSpawnY - minSpawnY);
          const mythicFish = new Fish(mythic, x, y, fishOptions);
          this.entities.fish.push(mythicFish);
        }
      }
    });

    const schoolSpecies = fishPool.filter(species => ['common', 'uncommon'].includes(species.rarity));
    const schoolSpawnProb = isDeadCalm ? 0.001 : 0.004;
    for (let start = 50; start < Math.min(activeMaxDepth, 3000); start += 50) {
      if (Math.random() >= schoolSpawnProb) continue;
      const end = Math.min(start + 50, activeMaxDepth, 3000);
      const candidates = schoolSpecies.filter(species => species.minDepth < end && species.maxDepth > start);
      if (!candidates.length) continue;
      const species = candidates[Math.floor(Math.random() * candidates.length)];
      const low = Math.max(start, species.minDepth), high = Math.min(end, species.maxDepth);
      const depth = low + Math.random() * (high - low);
      const centerX = 110 + Math.random() * Math.max(1, this.worldWidth - 220);
      const schoolSize = 10 + Math.floor(Math.random() * 7);
      const schoolId = `school_${this.currentSeaId}_${start}_${Math.floor(Math.random() * 1e6)}`;
      const schoolDir = Math.random() < 0.5 ? 1 : -1;
      for (let member = 0; member < schoolSize; member++) {
        const col = Math.floor(member / 2);
        const row = (member % 2 === 0 ? 1 : -1) * Math.ceil(member / 2);
        const offsetX = -col * 18 * schoolDir + (Math.random() - 0.5) * 6;
        const offsetY = row * 10 + (Math.random() - 0.5) * 4;
        const x = Math.max(70, Math.min(this.worldWidth - 70, centerX + offsetX));
        const memberDepth = Math.max(0, Math.min(Math.min(activeMaxDepth, 3000), depth + ((Math.random() - .5) * 44) / this.pixelsPerMeter));
        const y = this.surfaceY + memberDepth * this.pixelsPerMeter;
        const f = new Fish(species, x, y, {
          ...fishOptions,
          schoolId,
          schoolOffset: { x: offsetX, y: offsetY },
        });
        f.direction = schoolDir;
        f.facingScale = schoolDir;
        this.entities.fish.push(f);
      }
    }

    // Group nearby resident common/uncommon swimmers of the same species into coordinated schools without inflating counts
    const bySpecies = new Map();
    for (const f of this.entities.fish) {
      if (f.schoolId || !['common', 'uncommon'].includes(f.rarity)) continue;
      const list = bySpecies.get(f.speciesId);
      if (list) list.push(f);
      else bySpecies.set(f.speciesId, [f]);
    }
    let autoSchoolIdx = 0;
    for (const list of bySpecies.values()) {
      for (let i = 0; i < list.length; i++) {
        if (list[i].schoolId) continue;
        const group = [list[i]];
        for (let j = i + 1; j < list.length && group.length < 5; j++) {
          if (!list[j].schoolId && Math.abs(list[j].y - list[i].y) < 130 && Math.abs(list[j].x - list[i].x) < 260) {
            group.push(list[j]);
          }
        }
        if (group.length >= 2) {
          const sid = `reef_school_${this.currentSeaId}_${autoSchoolIdx++}`;
          const dir = group[0].direction || 1;
          group.forEach((member, idx) => {
            member.schoolId = sid;
            member.direction = dir;
            member.facingScale = dir;
            member.schoolOffset = { x: -(idx % 3) * 20 * dir, y: ((idx % 2) ? 1 : -1) * Math.floor((idx + 1) / 2) * 11 };
          });
        }
      }
    }

    populateBands(TREASURE_ITEMS.filter(item => item.category !== 'fossil' && belongsToRealm(item, this.currentSeaId)),
      depth => (0.06 + 0.45 * depthProgress(depth)) * (realmProfile.treasureChance * surveyTreasureMult) / 0.2 * ecology.treasure * endgame.treasure * (1 + (saveSystem.getCompanionBonus?.('treasure') || 0)),
      item => (rarityWeight[item.rarity] || 0.01) * (item.category === 'fossil' ? fossilBonus : item.isCrate ? .3 * worldCycle.getCrateDropMultiplier() * (hasSunkenFortune ? 1.30 : 1) * (isStarfall && (item.id === 'crate_celestial' || item.id === 'realm_3_cache') ? 2.4 : 1) : (item.id === 'bottle' ? 0.018 : 1)),
      (item, x, y) => this.entities.treasures.push(new Treasure(item, x, y)));

    // Fossils only spawn in realms the captain has already unlocked and never duplicate previously found specimens.
    const unlockedSeas = Array.isArray(saveSystem.data.unlockedSeas) ? saveSystem.data.unlockedSeas : [1];
    const ownedInventory = Array.isArray(saveSystem.data.inventory) ? saveSystem.data.inventory : [];
    const ownedFossilIds = new Set([
      ...Object.keys(saveSystem.data.fossils || {}),
      ...ownedInventory.filter(owned => owned.category === 'fossil' || owned.type === 'fossil').map(owned => owned.id),
    ]);
    const fossilPool = TREASURE_ITEMS.filter(item => item.category === 'fossil'
      && unlockedSeas.includes(this.currentSeaId)
      && belongsToRealm(item, this.currentSeaId)
      && unlockedSeas.includes(item.zone || (item.seas?.[0] || 1))
      && item.minDepth < activeMaxDepth
      && !ownedFossilIds.has(item.id));
    if (fossilPool.length && Math.random() < Math.min(.14, .042 * fossilBonus)) {
      const item = fossilPool[Math.floor(Math.random() * fossilPool.length)];
      const maxD = Math.max(item.minDepth + 4, Math.min(activeMaxDepth, item.maxDepth));
      const depth = item.minDepth + Math.random() * (maxD - item.minDepth);
      this.entities.treasures.push(new Treasure(item, 50 + Math.random() * Math.max(1, this.worldWidth - 100), this.surfaceY + depth * this.pixelsPerMeter));
    }

    // Relics are rare, unique, non-sellable collectibles: exclude previously discovered or already carried relics.
    const discoveredRelicIds = new Set([
      ...Object.keys(saveSystem.data.relics || {}),
      ...ownedInventory.filter(owned => owned.isRelic || owned.type === 'relic').map(owned => owned.id),
    ]);
    const eligibleRelics = RELIC_TYPES.filter(relic =>
      relic.zone === this.currentSeaId
      && unlockedSeas.includes(relic.zone)
      && !discoveredRelicIds.has(relic.id)
      && relic.minDepth < activeMaxDepth
    );
    if (eligibleRelics.length && Math.random() < Math.min(0.12, (RELIC_SPAWN.spawnChance || 0.06) * fossilBonus * ecology.treasure)) {
      const relic = eligibleRelics[Math.floor(Math.random() * eligibleRelics.length)];
      const reachableDepth = Math.min(activeMaxDepth, relic.maxDepth);
      if (relic.minDepth < reachableDepth) {
        const x = 70 + Math.random() * Math.max(1, this.worldWidth - 140);
        const y = this.surfaceY + (relic.minDepth + Math.random() * (reachableDepth - relic.minDepth)) * this.pixelsPerMeter;
        this.entities.relics.push(new Relic(relic, x, y));
      }
    }

    const calmObstacleMult = isDeadCalm ? 1.75 : 1.0;
    const calmEnemyMult = isDeadCalm ? 1.85 : 1.0;
    populateBands(HAZARD_TYPES.filter(hazard => !hazard.marineKind && !hazard.expedition && belongsToRealm(hazard, this.currentSeaId)),
      depth => (0.25 + 1.8 * depthProgress(depth)) * realmProfile.hazardDensity * 1.04 * ecology.hazards * calmObstacleMult,
      hazard => {
        const isVolcano = this.currentSeaId === 6 && (/volcan|chimney|sulfur vent|lava pillar/i.test(hazard.name || '') || hazard.id === 'caldera_lava_pillar');
        if (isVolcano) return 0.20;
        return hazard.isColossal ? 0.55 : (this.currentSeaId === 1 && hazard.naturalKind === 'plant' ? 0.22 : 0.9);
      },
      (hazard, x, y) => this.entities.hazards.push(new Hazard({ ...hazard, zone: hazard.zone || this.currentSeaId }, x, y)));
    populateBands(EXPEDITION_HAZARDS.filter(h => !h.expedition && h.seas.includes(this.currentSeaId)),
      depth => (0.06 + 0.16 * depthProgress(depth)) * (this.currentSeaId >= 4 ? 1.15 : 1.0) * (isDeadCalm ? 1.55 : 1.0), () => 1,
      (hazard, x, y) => this.entities.hazards.push(new Hazard({ ...hazard, zone: this.currentSeaId }, x, y)));
    // Occasional salvage diver exploring Forgotten Throne of Atlantis ruins (keeps Realm 1 purely natural coastal hazards)
    const diverCfg = EXPEDITION_HAZARDS.find(h => h.id === 'human_diver');
    if (diverCfg && this.currentSeaId === 4 && activeMaxDepth >= 160 && Math.random() < (isDeadCalm ? 0.55 : 0.35)) {
      const dDepth = 120 + Math.random() * Math.min(720, activeMaxDepth - 140);
      const diver = new Hazard({ ...diverCfg, zone: this.currentSeaId, minDepth: 120, maxDepth: 950 },
        110 + Math.random() * Math.max(80, this.worldWidth - 220),
        this.surfaceY + dDepth * this.pixelsPerMeter);
      diver.facing = Math.random() < 0.5 ? 1 : -1;
      this.entities.hazards.push(diver);
    }
    // Creature encounters are sparse groups, separate from static obstacles (modestly lowered density across all realms).
    let mutantCount=0;
    for (const creature of HAZARD_TYPES.filter(h => h.marineKind && h.zone === this.currentSeaId)) {
      const end = Math.min(activeMaxDepth, creature.maxDepth);
      const populationBoost = (this.currentSeaId >= 5 ? 1.25 : 1.5) * (isDeadCalm ? 1.28 : 1.0);
      const spacing = (creature.isColossal ? 750 : 250) / populationBoost;
      for (let depth = creature.minDepth; depth + 20 < end; depth += spacing) {
        if(creature.mutant && mutantCount>=(isDeadCalm ? 4 : 3))break;
        const baseChance = creature.spawnChance ?? (creature.isColossal ? .22 : creature.marineKind === 'jelly' ? .3 : .22);
        const realmEnemyDampener = this.currentSeaId >= 5 ? 0.72 : 1.0;
        const depthDampener = depth > 1000 ? 0.88 : 1.0;
        const chance = baseChance * realmEnemyDampener * depthDampener * calmEnemyMult;
        if (Math.random() >= Math.min(isDeadCalm ? .94 : .85, chance * ecology.enemies * (1 + depthProgress(depth) * 1.28))) continue;
        const centerDepth = depth + 10 + Math.random() * Math.min(spacing - 20, end - depth - 20);
        const centerX = 120 + Math.random() * Math.max(1, this.worldWidth - 240);
        const count = creature.marineKind === 'jelly' ? (3 + Math.floor(Math.random() * 3) + (isDeadCalm ? 1 : 0)) : 1;
        for (let member = 0; member < count; member++) {
          const x = Math.max(50, Math.min(this.worldWidth - 50, centerX + (member - (count - 1) / 2) * 55));
          const y = this.surfaceY + centerDepth * this.pixelsPerMeter + Math.sin(member * 2.4) * 45;
          const hazard = new Hazard(creature, x, y);
          hazard.minY = this.surfaceY + creature.minDepth * this.pixelsPerMeter;
          hazard.maxY = this.surfaceY + end * this.pixelsPerMeter;
          this.entities.hazards.push(hazard);
          if(creature.mutant)mutantCount++;
        }
      }
    }

    // Realm 1 has natural coastal hazards only (no human swimmers).

    // Deep-Sea Submarine Hazards (Abyssal Depths in marine/void realms: minDepth >= 1350m, 6 distinct hull varieties & colors)
    if (EXPEDITION_HAZARDS[1].seas.includes(this.currentSeaId) && activeMaxDepth >= 1400 && Math.random() < 0.075) {
      const subVarieties = [
        { subVariant: 0, name: 'Deep Abyssal Research Submarine', color: '#334155', glow: '#38bdf8', moveSpeed: 16 },
        { subVariant: 1, name: 'Golden Abyss Bathyscaphe', color: '#ca8a04', glow: '#fde047', moveSpeed: 13 },
        { subVariant: 2, name: 'Obsidian Trench Interceptor', color: '#0f172a', glow: '#ef4444', moveSpeed: 22 },
        { subVariant: 3, name: 'Clockwork Nautilus Submersible', color: '#b45309', glow: '#2dd4bf', moveSpeed: 18 },
        { subVariant: 4, name: 'Cryo-Glacier Research Sub', color: '#1e3a8a', glow: '#7dd3fc', moveSpeed: 15 },
        { subVariant: 5, name: 'Bio-Lume Deep Drifter', color: '#4c1d95', glow: '#e879f9', moveSpeed: 19 },
      ];
      const chosen = subVarieties[Math.floor(Math.random() * subVarieties.length)];
      const minSub = 1350;
      const subDepth = minSub + Math.random() * (activeMaxDepth - minSub);
      const subY = this.surfaceY + subDepth * this.pixelsPerMeter;
      const subHazard = new Hazard({
        ...EXPEDITION_HAZARDS[1],
        ...chosen,
        id: 'deep_submarine',
        seas: [1, 2, 3, 4, 7],
        minDepth: 1350,
        maxDepth: 3500,
        damage: 2,
        knockback: 75,
        radius: 240,
        sizeScale: 2.4,
        isColossal: true,
      }, this.worldWidth * (0.25 + Math.random() * 0.5), subY);
      subHazard.subVariant = chosen.subVariant;
      subHazard.homeY = subY;
      subHazard.facing = Math.random() < 0.5 ? 1 : -1;
      this.entities.hazards.push(subHazard);
    }

    populateLivingObstacleFormations(this, {
      activeMaxDepth,
      hazardPool: HAZARD_TYPES.filter(hazard => !hazard.marineKind && !hazard.expedition && belongsToRealm(hazard, this.currentSeaId)),
      fishPool,
      treasurePool: TREASURE_ITEMS.filter(item => item.category !== 'fossil' && belongsToRealm(item, this.currentSeaId)),
      fishOptions,
    });

    // Guarantee navigable steering corridors: no horizontal depth slice may be sealed off by overlapping static/falling hazards,
    // and the immediate drop zone directly below the boat stays clear for fair reaction time.
    this._enforceHazardFairSpacing();

    // Populate Interactive Realm Flora (Ashfall boosts Smoldering Vent Weed abundance in Realm 6)
    const floraConfig = FLORA_TYPES[this.currentSeaId] || FLORA_TYPES[1];
    // Jittered patches across the entire realm, with open water between clusters.
    // In Realm 1 and 2, flora is sparse and spread out, keeping clear of the surface layer (>= 48m).
    const isStarterRealm = this.currentSeaId <= 2;
    const isVentWeedSurge = isAshfall && floraConfig.id === 'magma_vent_weed';
    const floraStart = isStarterRealm ? Math.max(floraConfig.minDepth, 48) : (isVentWeedSurge ? Math.min(floraConfig.minDepth, 80) : Math.min(floraConfig.minDepth, 20));
    const bandStep = isStarterRealm ? 80 : (isVentWeedSurge ? 52 : 110);
    for (let band = floraStart; band < activeMaxDepth - 8; band += bandStep) {
      const end = Math.min(band + bandStep, activeMaxDepth - 8);
      const depthM = band + Math.random() * (end - band);
      // A tilted bed follows a contour. Fit the whole bed before choosing
      // its origin, so the screen edge never stacks stems at one point.
      const roll=Math.random();
      const desired=isStarterRealm ? (roll<.78?1:2) : (roll<.42?1:roll<.84?2:3)+(isVentWeedSurge?1:0);
      const radius=floraConfig.radius, spacing=radius*(2.15+Math.random()*.45);
      const span=Math.max(0,this.worldWidth-2*(radius+10));
      const count=Math.min(desired,1+Math.floor(span/spacing));
      const start=radius+10+Math.random()*(span-spacing*(count-1));
      const slope=Math.random()-.5,variant=Math.floor(Math.random()*3);
      for(let f=0;f<count;f++){
        const fx=start+spacing*f;
        const dy=Math.max(0,(depthM-floraStart)*this.pixelsPerMeter+slope*spacing*(f-(count-1)/2)+Math.random()*14-7);
        const fy=this.surfaceY+floraStart*this.pixelsPerMeter+dy;
        const r=radius*(.74+.30*Math.random());
        if(!hasFloraSpace(this,fx,fy,r))continue;
        this.entities.flora.push(new InteractiveFlora({...floraConfig,radius:r,floraVariant:(variant+f)%3},fx,fy));
      }
    }

    // Populate Underwater Power-ups (Rare Spawns: significantly rarer rewards)
    const powerupCount = Math.random() < 0.25 ? 1 : 0;
    for (let p = 0; p < powerupCount; p++) {
      const pDepth = 15 + Math.random() * Math.max(20, activeMaxDepth - 25);
      const px = 60 + Math.random() * (this.worldWidth - 120);
      const py = this.surfaceY + pDepth * this.pixelsPerMeter;
      const pConfig = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
      this.entities.powerups.push(new Powerup(pConfig, px, py));
    }
    this.realmEncounters.populate(this, activeMaxDepth);
    this._thiefRaidSpawnedThisDive = false;
    this._thiefWarnedThisDive = false;

    const prowlingThief = THIEF_FISH_BY_ZONE.get(this.currentSeaId);
    if (prowlingThief && activeMaxDepth >= 100 && Math.random() < 0.38) {
      const tx = 80 + Math.random() * Math.max(100, this.worldWidth - 160);
      const tDepth = Math.min(activeMaxDepth - 10, Math.max(85, 85 + Math.random() * Math.max(40, activeMaxDepth - 110)));
      const ty = this.surfaceY + tDepth * this.pixelsPerMeter;
      const thiefFish = new Fish(prowlingThief, tx, ty, { ...fishOptions, disableSpecialRolls: true });
      this.entities.fish.push(thiefFish);
    }
    applyNarrativeWaters(this, saveSystem, Math.min(maxLineTier.depth, activeMaxDepth));
    this.caverns.prepare(saveSystem,maxLineTier.depth);
    this.coralReefs.prepare(saveSystem,maxLineTier.depth);
    this.setCalmRefuge(isDeadCalm);
    this.lineReach=Math.min(activeMaxDepth,maxLineTier.depth);
    syncRareTide(this,tideId);
  }

  setCalmRefuge(calm, { gradual = false } = {}) {
    if (gradual) {
      if (Boolean(this._calmActive) === calm) return;
      this._calmActive = calm;
      if (!calm) {
        for (const f of this.entities.fish) {
          if (f._calmRetreating) {
            f._calmRetreating = false;
            f._calmExitDir = 0;
          }
        }
        const pending = [];
        if (Array.isArray(this._calmRefuge) && this._calmRefuge.length) {
          pending.push(...this._calmRefuge);
        }
        if (Array.isArray(this._calmRestoreQueue) && this._calmRestoreQueue.length) {
          pending.push(...this._calmRestoreQueue);
        }
        this._calmRefuge = null;
        this._calmRestoreQueue = pending.length ? pending : null;
        return;
      }
      if (Array.isArray(this._calmRestoreQueue) && this._calmRestoreQueue.length) {
        this._calmRefuge = this._calmRefuge || [];
        for (const f of this._calmRestoreQueue) {
          f._calmRetreating = false;
          f._calmExitDir = 0;
          f._calmFade = 1;
          this._calmRefuge.push(f);
        }
        this._calmRestoreQueue = null;
      } else {
        this._calmRefuge = this._calmRefuge || [];
      }
      const midX = (this.worldWidth || 1200) * 0.5;
      for (const f of this.entities.fish) {
        if (f.state !== 'SWIMMING' || f.isLegendary || f.isThief || f.isMythic ||
            f.isGodTier || f.isTreasureMimic || f.species?.secretEncounter || f.isShiny ||
            f.isSpecialEventSpawn || f.isMisleadingMonster || f.isUnionFish || f.isFishingFish) continue;
        const chance = f.rarity === 'common' ? .012 : f.rarity === 'uncommon' ? .055 :
          f.rarity === 'rare' ? .52 : .88;
        if (Math.random() < chance) continue;
        f._calmRetreating = true;
        f._calmExitDir = f.x < midX ? -1 : 1;
        f._calmFade = Number.isFinite(f._calmFade) ? f._calmFade : 1;
      }
      return;
    }

    if (!!this._calmRefuge === calm) return;
    this._calmActive = calm;
    if (!calm) {
      if (Array.isArray(this._calmRestoreQueue) && this._calmRestoreQueue.length) {
        for (const f of this._calmRestoreQueue) {
          f._calmRetreating = false;
          f._calmExitDir = 0;
          f._calmFade = 1;
          this.entities.fish.push(f);
        }
        this._calmRestoreQueue = null;
      }
      for (const f of this._calmRefuge) {
        f._calmRetreating = false;
        f._calmExitDir = 0;
        f._calmFade = 1;
        this.entities.fish.push(f);
      }
      this._calmRefuge = null;
      return;
    }
    // Remove retreating residents from collisions, hover, schools and rendering together.
    // Roll once at onset. Keep catches, unique encounters and hazards intact.
    this._calmRefuge = [];
    this.entities.fish = this.entities.fish.filter(f => {
      if (f.state !== 'SWIMMING' || f.isLegendary || f.isThief || f.isMythic ||
          f.isGodTier || f.isTreasureMimic || f.species?.secretEncounter || f.isShiny ||
          f.isSpecialEventSpawn || f.isMisleadingMonster || f.isUnionFish || f.isFishingFish) return true;
      const chance = f.rarity === 'common' ? .012 : f.rarity === 'uncommon' ? .055 :
        f.rarity === 'rare' ? .52 : .88;
      if (Math.random() < chance) return true;
      this._calmRefuge.push(f);
      return false;
    });
  }

  _enforceHazardFairSpacing() {
    const hazards = this.entities.hazards;
    if (!Array.isArray(hazards) || hazards.length === 0) return;

    // 1. Keep the immediate plunge zone below the surface clear so players never take instant hits.
    const safeTopM = this.currentSeaId === 1 ? 14 : 10;
    const minSafeY = this.surfaceY + safeTopM * this.pixelsPerMeter;
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      if (!h || h.y < minSafeY) hazards.splice(i, 1);
    }

    // 2. Guarantee at least one navigable horizontal corridor per 110px depth slice so no obstacle wall is unavoidable.
    const worldW = Math.max(320, this.worldWidth || 1200);
    const minCorridor = Math.min(worldW * 0.42, EQUIPMENT_BALANCE.navigableCorridorMinPx || 175);
    const bandHeight = 110;
    const bands = new Map();
    for (const h of hazards) {
      if (h.marineKind || h.behavior?.expedition) continue;
      const bIdx = Math.floor((h.y - this.surfaceY) / bandHeight);
      if (!bands.has(bIdx)) bands.set(bIdx, []);
      bands.get(bIdx).push(h);
    }

    const removed = new Set();
    const largestGap = (items) => {
      const spans = items
        .filter(h => !removed.has(h))
        .map(h => {
          const pad = (h.radius || 24) + 18;
          return [Math.max(24, h.x - pad), Math.min(worldW - 24, h.x + pad)];
        })
        .sort((a, b) => a[0] - b[0]);
      let cursor = 24;
      let best = 0;
      for (const [start, end] of spans) {
        if (start > cursor) best = Math.max(best, start - cursor);
        cursor = Math.max(cursor, end);
      }
      best = Math.max(best, (worldW - 24) - cursor);
      return best;
    };

    for (const items of bands.values()) {
      if (items.length < 2) continue;
      let guard = 0;
      while (largestGap(items) < minCorridor && guard < items.length) {
        guard++;
        // Prefer trimming the most central or largest overlapping hazard in this crowded slice.
        let victim = null;
        let victimScore = -Infinity;
        for (const h of items) {
          if (removed.has(h)) continue;
          const centerProximity = 1 - Math.abs(h.x - worldW * 0.5) / (worldW * 0.5);
          const score = (h.radius || 24) + centerProximity * 60;
          if (score > victimScore) {
            victimScore = score;
            victim = h;
          }
        }
        if (!victim) break;
        removed.add(victim);
      }
    }
    if (removed.size > 0) {
      this.entities.hazards = hazards.filter(h => !removed.has(h));
    }
  }

  refreshNarrativeWater(saveSystem) {
    const tier = UPGRADE_DEFINITIONS.lineLength.tiers[saveSystem.getUpgradeLevel('lineLength') || 0];
    applyNarrativeWaters(this, saveSystem, tier?.depth || 60);
  }

  renderNarrativeWater(ctx, cameraY) { const ev=worldCycle.getGlobalEvent();renderNarrativeSoundings(ctx, this, cameraY, this.saveSystem, ev?.active && ev.id==='abyssal_storm'); }

  update(dt, hook, particles = null, surfaceEncountersVisible = true, encountersActive = true, cameraY = null) {
    const deltaSec = dt / 1000;
    const motion=1-worldCycle.godlessMix*.87;
    this.waveTimer += deltaSec*motion;
    this.causticTimer += deltaSec*1.5*motion;

    // Update world atmospheric cycle
    worldCycle.update(dt, this.worldWidth, this.surfaceY, this.currentSeaId,encountersActive);
    const activeWeatherEv = worldCycle.getWeatherEvent?.(this.currentSeaId);
    const weatherEventId = activeWeatherEv?.active ? activeWeatherEv.id : null;
    // Gradually retreat & restore residents during Dead Calm transitions instead of popping instantaneously.
    if (weatherEventId !== 'dead_calm') this.setCalmRefuge(false, { gradual: true });
    syncRareTide(this,weatherEventId);
    if (weatherEventId === 'dead_calm') this.setCalmRefuge(true, { gradual: true });
    this.optics.update(this,dt*motion,hook,worldCycle);
    this.skyEncounters.update(dt, this.currentSeaId, surfaceEncountersVisible && !this.ufoState.active && !this.realmEncounters.abduction && ['SURFACE_IDLE', 'AIMING'].includes(hook?.state), this.saveSystem);

    // Update surface hotspots
    if (this.hotspotManager) {
      this.hotspotManager.update(dt, this.boat.x);
    }

    // Update idle traps
    if (this.trapSystem) {
      this.trapSystem.update(dt, this.boat.x, this.surfaceY);
    }

    // Update clouds (smoothly stills during Dead Calm)
    const deadCalmMix = Number.isFinite(worldCycle.deadCalmMix) ? worldCycle.deadCalmMix : (weatherEventId === 'dead_calm' ? 1 : 0);
    const cloudWindScale = Math.max(0.06, 1 - deadCalmMix * 0.94) * motion;
    this.clouds.forEach((cloud) => {
      cloud.x += cloud.speed * cloudWindScale * deltaSec;
      if (cloud.x > this.worldWidth + 120) {
        cloud.x = -120;
      }
    });

    // Boat wave physics
    const activeWidth = (this.canvas?.clientWidth > 200) ? this.canvas.clientWidth : (this.worldWidth || 1200);
    if (!Number.isFinite(this.boat.x) || this.boat.x <= 40 || this.boat.x >= activeWidth - 40) {
      this.boat.x = activeWidth * 0.5;
    }
    this.boat.x = Math.max(80, Math.min(activeWidth - 80, this.boat.x));
    const waveY = this.getWaveHeight(this.boat.x, this.waveTimer);
    const waveSlope = this.getWaveSlope(this.boat.x, this.waveTimer);
    this.boat.bobOffset = Number.isFinite(waveY) ? waveY : 0;
    this.boat.y = this.surfaceY - 14 + (Number.isFinite(waveY) ? waveY : 0);
    this.boat.angle = Number.isFinite(waveSlope) ? waveSlope * 0.6 : 0;

    this.updateRodTip();

    // Coordinate active fish schools & detect fast hook sweeps that burst schools apart
    const schools = Object.create(null);
    const activeHookMoving = hook && ['DESCENDING', 'REELING'].includes(hook.state);
    const hookSpeed = activeHookMoving ? Math.hypot(hook.vx || 0, hook.vy || 0) : 0;
    const hookHorizSpeed = activeHookMoving ? Math.abs(hook.vx || 0) : 0;
    const isHookTooFast = activeHookMoving && (hookHorizSpeed >= 290 || hookSpeed >= 455);
    for (const f of this.entities.fish) {
      if (f.schoolId && f.state === 'SWIMMING') {
        const bucket = (schools[f.schoolId] ??= { sumX: 0, sumY: 0, sumDir: 0, count: 0, members: [], spookOrigin: null });
        bucket.sumX += f.x;
        bucket.sumY += f.y;
        bucket.sumDir += f.direction || 1;
        bucket.count++;
        bucket.members.push(f);
        if (isHookTooFast && !bucket.spookOrigin && Math.hypot(hook.x - f.x, hook.y - f.y) < 175) {
          bucket.spookOrigin = {
            x: hook.x,
            y: hook.y,
            power: Math.min(2.1, Math.max(1.0, hookSpeed / 455)),
          };
        }
      }
    }
    const overloadedLine = Boolean(
      activeHookMoving &&
      Array.isArray(hook.caughtItems) &&
      hook.caughtItems.length >= Math.max(3, Math.min(4, Math.ceil((hook.capacity || 3) * 0.75)))
    );

    if (overloadedLine && !this._thiefRaidSpawnedThisDive) {
      const hookDepthM = (hook.y - this.surfaceY) / this.pixelsPerMeter;
      if (hookDepthM >= 75) {
        const nearbyThief = this.entities.fish.some(
          f => f.isThief && f.state === 'SWIMMING' && f.thiefPhase !== 'flee' && Math.abs(f.y - hook.y) < 520
        );
        if (!nearbyThief) {
          const thiefSp = THIEF_FISH_BY_ZONE.get(this.currentSeaId);
          if (thiefSp) {
            this._thiefRaidSpawnedThisDive = true;
            const spawnRight = hook.x < this.worldWidth * 0.5;
            const spawnX = spawnRight ? this.worldWidth - 36 : 36;
            const spawnY = Math.max(this.surfaceY + 90, Math.min(this.surfaceY + this.maxDepthMeters * this.pixelsPerMeter - 40, hook.y + (Math.random() - 0.5) * 140));
            const attractedThief = new Fish(thiefSp, spawnX, spawnY, { surfaceY: this.surfaceY, thiefPhase: 'raid', disableSpecialRolls: true });
            attractedThief.direction = spawnRight ? -1 : 1;
            attractedThief.facingScale = attractedThief.direction;
            this.entities.fish.push(attractedThief);
            particles?.addFloatingText?.('🦹 OVERLOADED LINE! THIEF APPROACHING!', hook.x, hook.y - 38, '#fb923c', 16);
          }
        } else if (!this._thiefWarnedThisDive) {
          this._thiefWarnedThisDive = true;
          particles?.addFloatingText?.('🦹 THIEF SPOTTED YOUR FULL LINE!', hook.x, hook.y - 38, '#fb923c', 16);
        }
      }
    }

    const fishEnv = {
      seaId: this.currentSeaId,
      timeOfDay: worldCycle.getTimeOfDay(),
      weatherEvent: weatherEventId,
      deadCalmMix,
      surfaceY: this.surfaceY,
      pixelsPerMeter: this.pixelsPerMeter,
      hookSpeed,
      hookHorizSpeed,
      overloadedLine,
      schools,
    };

    // Update active entities & smoothly advance Dead Calm retreat / gradual return
    const edgeMargin = 45;
    for (let fi = this.entities.fish.length - 1; fi >= 0; fi--) {
      const fish = this.entities.fish[fi];
      if (!this.clockStopped || fish.state !== 'SWIMMING') fish.update(dt, this.worldWidth, hook, particles, fishEnv);
      if (fish.state === 'SWIMMING' && fish._calmRetreating) {
        fish._calmFade = Math.max(0, (fish._calmFade ?? 1) - deltaSec / 3.4);
        if (fish._calmFade <= 0.015 || fish.x < -edgeMargin || fish.x > (this.worldWidth || 1200) + edgeMargin) {
          fish._calmRetreating = false;
          fish._calmExitDir = 0;
          fish._calmFade = 1;
          fish.x = Math.max(70, Math.min((this.worldWidth || 1200) - 70, fish.x));
          this._calmRefuge = this._calmRefuge || [];
          this._calmRefuge.push(fish);
          this.entities.fish.splice(fi, 1);
        }
      } else if (Number.isFinite(fish._calmFade) && fish._calmFade < 1) {
        fish._calmFade = Math.min(1, fish._calmFade + deltaSec / 2.6);
      }
    }
    if (!this._calmActive && Array.isArray(this._calmRestoreQueue) && this._calmRestoreQueue.length) {
      // Drip returning residents back across ~4 seconds so population recovers organically.
      this._calmRestoreBudget = (this._calmRestoreBudget || 0) + Math.max(2, this._calmRestoreQueue.length * 0.35) * deltaSec;
      const releaseCount = Math.min(this._calmRestoreQueue.length, Math.floor(this._calmRestoreBudget));
      if (releaseCount > 0) {
        this._calmRestoreBudget -= releaseCount;
        for (let r = 0; r < releaseCount; r++) {
          const rf = this._calmRestoreQueue.pop();
          rf._calmRetreating = false;
          rf._calmExitDir = 0;
          rf._calmFade = 0;
          rf.x = rf.x < (this.worldWidth || 1200) * 0.5 ? 24 : Math.max(24, (this.worldWidth || 1200) - 24);
          rf.direction = rf.x < (this.worldWidth || 1200) * 0.5 ? 1 : -1;
          rf.facingScale = rf.direction;
          this.entities.fish.push(rf);
        }
        if (!this._calmRestoreQueue.length) this._calmRestoreQueue = null;
      }
    }
    this.realmEncounters.update(dt, this, hook, encountersActive,cameraY);
    if (this.saveSystem) keepNellSoundingEmpty(this, this.saveSystem);
    const fallView = {
      cameraY: Number.isFinite(cameraY) ? cameraY : null,
      viewportHeight: this.canvas?.clientHeight || this.canvas?.height || 900,
      maxWorldY: this.surfaceY + (this.maxDepthMeters + 60) * this.pixelsPerMeter,
    };
    this.entities.hazards.forEach((hazard) => hazard.update(dt, this.worldWidth, hook, fallView));
    if (this.entities.hazards.some(h => h.expired)) {
      this.entities.hazards = this.entities.hazards.filter(h => !h.expired);
    }
    this.entities.treasures.forEach((treasure) => treasure.update(dt, this.worldWidth, hook, particles, soundManager));
    if (this.entities.treasures.some(t => t.mimicState === 'GONE')) {
      this.entities.treasures = this.entities.treasures.filter(t => t.mimicState !== 'GONE');
    }
    this.entities.flora?.forEach((flora) => flora.update(dt));
    this.caverns.update(dt, hook, particles);
    this.coralReefs.update(dt, hook, particles);
    if(this.silentShoal)syncRareTide(this,weatherEventId);
    this.entities.powerups?.forEach((powerup) => powerup.update(dt, this.worldWidth));

    // Update vessel companions (only if unlocked)
    const companionLevel = this.saveSystem?.data?.level || 1;
    const companionSeas = this.saveSystem?.data?.unlockedSeas || [1];
    const companionDt = this.saveSystem?.hasActiveBuff?.('companions_bounty') ? dt * 2 : dt;
    if (this.shipsCat && this.saveSystem?.isPetEquipped('cat')) {
      this.shipsCat.update(companionDt);
      const tod = worldCycle.getTimeOfDay();
      const dayCount = worldCycle._dayCount || 0;
      this.shipsCat.checkMorningGift(tod, dayCount, companionLevel, companionSeas);
    }
    if (this.pelican && this.saveSystem?.isPetEquipped('pelican')) {
      const pelicanResult = this.pelican.update(companionDt, companionLevel, companionSeas);
      if (pelicanResult && pelicanResult.type === 'retrieve') {
        this.pendingBottleMessage = { type: 'pelican_retrieve', ...pelicanResult };
      }
    }
    if (this.shark && this.saveSystem?.isPetEquipped('shark')) this.shark.update(dt, this.boat, this.surfaceY,this.worldWidth);
    if (this.dolphin && this.saveSystem?.isPetEquipped('dolphin')) {
      const layout = getVesselLayout(this.saveSystem?.getUpgradeLevel?.('boatVessel') || 0,
        this.boat.width, this.boat.height, this.saveSystem?.getBoatHull?.() || 'standard');
      this.dolphin.update(dt, this.surfaceY, worldCycle.getWeather(), { x: this.boat.x, halfWidth: layout.halfWidth });
    }

    // Update drift items
    if (this.driftItems) {
      this.driftItems.update(dt, this.surfaceY, surfaceEncountersVisible);
    }
    this.updateGamblerIsland(deltaSec, this.currentSeaId);
    this.updateTravelingMerchant(deltaSec, this.currentSeaId);
  }

  renderSky(ctx, cameraY = 0) {
    if (cameraY >= this.surfaceY + 40) return;

    const skyHeight = Math.max(0, this.surfaceY - cameraY);
    if (skyHeight <= 0) return;
    const sky = worldCycle.getSkyColors();
    const sea = getSeaById(this.currentSeaId) || FANTASY_SEAS[0];
    const activeGlobal = worldCycle.getGlobalEvent?.();
    const activeLocal = worldCycle.getWeatherEvent?.(this.currentSeaId);
    const activeEvent = activeGlobal?.active ? activeGlobal : (activeLocal?.active ? activeLocal : null);
    const eventActive = Boolean(activeEvent && activeEvent.active);
    const weather = worldCycle.getWeather?.() || 'CLEAR';
    const isStormySky = (eventActive && activeEvent.id === 'abyssal_storm') || (!eventActive && weather === 'RAIN');

    // Dynamic Atmospheric Sky Gradient adapting to Active Global Event, Weather, Fantasy Sea Realm & Time of Day
    try {
      const skyGrad = ctx.createLinearGradient(0, -cameraY, 0, this.surfaceY - cameraY);
      const night=sky.nightMix??(sky.isNight?1:0),eventBlend=sky.eventMix||0;
      skyGrad.addColorStop(0,blendColor(blendColor(sea.skyTop||sky.top,sky.top,night),sky.top,eventBlend));
      skyGrad.addColorStop(.6,blendColor(blendColor(sea.skyMiddle||sky.middle,sea.skyTop||sky.middle,night),sky.middle,eventBlend));
      skyGrad.addColorStop(1,blendColor(sea.skyHorizon||sky.horizon,sky.horizon,eventBlend));
      ctx.fillStyle = skyGrad;
    } catch (e) {
      ctx.fillStyle = eventActive ? sky.top : (sea.skyTop || sky.top);
    }
    ctx.fillRect(-48, -48, this.worldWidth + 96, skyHeight + 52);

    // Weather sky veil (overcast slate for Rain, pearlescent coastal mist for Fog)
    for(const visualWeather of ['RAIN','FOG']){
    const weatherVeil=worldCycle.weatherMix[visualWeather];
    if (weatherVeil>.005) {
      ctx.save();ctx.globalAlpha*=weatherVeil*(1-(sky.eventMix||0));
      try {
        const wVeil = ctx.createLinearGradient(0, -cameraY, 0, this.surfaceY - cameraY);
        if (visualWeather==='RAIN') {
          wVeil.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
          wVeil.addColorStop(0.65, 'rgba(30, 41, 59, 0.34)');
          wVeil.addColorStop(1, 'rgba(71, 85, 105, 0.24)');
        } else {
          wVeil.addColorStop(0, 'rgba(203, 213, 225, 0.14)');
          wVeil.addColorStop(0.6, 'rgba(226, 232, 240, 0.28)');
          wVeil.addColorStop(1, 'rgba(241, 245, 249, 0.42)');
        }
        ctx.fillStyle = wVeil;
        ctx.fillRect(-48, -48, this.worldWidth + 96, skyHeight + 52);
      } catch (e) {}
      ctx.restore();
    }
    }

    // Sun / Moon Orb (softly obscured during Abyssal Storm or thick Fog; replaced by sculpted Blood Moon during Blood Moon event)
    const orbY = 70 - cameraY * 0.4;
    if (!(eventActive && activeEvent.id === 'blood_moon')) {
      ctx.save();
      const orbAlpha = 1-worldCycle.weatherMix.RAIN*.66-worldCycle.weatherMix.FOG*.54;
      ctx.globalAlpha = orbAlpha;
      const orbR = 32-(sky.nightMix||0)*8;
      const orbGlow = ctx.createRadialGradient(this.worldWidth * 0.2, orbY, orbR * 0.4, this.worldWidth * 0.2, orbY, orbR * 2.6);
      orbGlow.addColorStop(0, sky.sunGlow || sky.sunColor);
      orbGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = orbGlow;
      ctx.beginPath();
      ctx.arc(this.worldWidth * 0.2, orbY, orbR * 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = sky.sunColor;
      ctx.beginPath();
      ctx.arc(this.worldWidth * 0.2, orbY, orbR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Clouds tinted by active Event, Weather, and current Sea Realm palette
    ctx.save();
    if (sea.id === 7 && !isStormySky) {
      // Rainbow colored clouds for the last realm
      const t = this.waveTimer || 0;
      this.clouds.forEach((cloud, idx) => {
        const cy = cloud.y - cameraY * 0.3;
        const cloudHue = (t * 25 + idx * 60) % 360;
        try {
          const cloudGrad = ctx.createLinearGradient(cloud.x - 30 * cloud.scale, cy, cloud.x + 60 * cloud.scale, cy);
          cloudGrad.addColorStop(0, `hsla(${cloudHue}, 90%, 75%, 0.85)`);
          cloudGrad.addColorStop(0.33, `hsla(${(cloudHue + 50) % 360}, 92%, 78%, 0.85)`);
          cloudGrad.addColorStop(0.66, `hsla(${(cloudHue + 110) % 360}, 95%, 76%, 0.85)`);
          cloudGrad.addColorStop(1, `hsla(${(cloudHue + 170) % 360}, 90%, 78%, 0.85)`);
          ctx.fillStyle = cloudGrad;
        } catch (e) {
          ctx.fillStyle = `hsla(${cloudHue}, 90%, 75%, 0.85)`;
        }

        ctx.beginPath();
        ctx.arc(cloud.x, cy, 22 * cloud.scale, 0, Math.PI * 2);
        ctx.arc(cloud.x + 20 * cloud.scale, cy - 8 * cloud.scale, 28 * cloud.scale, 0, Math.PI * 2);
        ctx.arc(cloud.x + 44 * cloud.scale, cy, 20 * cloud.scale, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      const nightMix=sky.nightMix||0,rainMix=worldCycle.weatherMix.RAIN,fogMix=worldCycle.weatherMix.FOG;
      const dayCloud=sea.id===6?'#fed7aa':sea.id===2?'#e9d5ff':sea.id===4?'#ccfbf1':sea.id===5?'#f3e8ff':'#ffffff';
      const normalCloudBase=blendColor(blendColor(blendColor(dayCloud,sea.id===6?'#461414':'#1e293b',nightMix),'#334155',rainMix),'#e2e8f0',fogMix);
      const calmMix=Math.max(0,Math.min(1,worldCycle.deadCalmMix||0));
      const normalCloud=calmMix>0.01?blendColor(normalCloudBase,'#94a3b8',calmMix):normalCloudBase;
      const normalAlpha=((.85-nightMix*.4)*(1-rainMix-fogMix)+rainMix*.76+fogMix*.56)*(1-calmMix)+0.44*calmMix;
      const cloudColor = eventActive && activeEvent.id === 'abyssal_storm'
        ? 'rgba(30, 27, 75, 0.78)'
        : eventActive && activeEvent.id === 'blood_moon'
          ? 'rgba(127, 29, 29, 0.56)'
          : eventActive && activeEvent.id === 'aurora_borealis'
            ? 'rgba(15, 65, 62, 0.52)'
            : eventActive && activeEvent.id === 'ashfall'
              ? 'rgba(87, 83, 78, 0.72)'
              : eventActive && activeEvent.id === 'biolume_bloom'
                ? 'rgba(20, 83, 99, 0.50)'
                : eventActive && activeEvent.id === 'starfall'
                  ? 'rgba(49, 46, 129, 0.52)'
                  : eventActive && activeEvent.id === 'heat_haze'
                    ? 'rgba(254, 243, 199, 0.62)'
                    : normalCloud+Math.round(Math.max(0,Math.min(1,normalAlpha))*255).toString(16).padStart(2,'0');
      const rimColor = eventActive && activeEvent.id === 'abyssal_storm'
        ? 'rgba(129, 140, 248, 0.34)'
        : eventActive && activeEvent.id === 'blood_moon'
          ? 'rgba(251, 113, 133, 0.34)'
          : rainMix>.005
            ? `rgba(148, 163, 184, ${.32*rainMix})`
            : null;
      this.clouds.forEach((cloud) => {
        const cy = cloud.y - cameraY * 0.3;
        const s = cloud.scale * (1+.24*rainMix);
        if (rimColor) {
          ctx.fillStyle = rimColor;
          ctx.beginPath();
          ctx.arc(cloud.x, cy - 3 * s, 22 * s, 0, Math.PI * 2);
          ctx.arc(cloud.x + 20 * s, cy - 11 * s, 28 * s, 0, Math.PI * 2);
          ctx.arc(cloud.x + 44 * s, cy - 3 * s, 20 * s, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = cloudColor;
        ctx.beginPath();
        ctx.arc(cloud.x, cy, 22 * s, 0, Math.PI * 2);
        ctx.arc(cloud.x + 20 * s, cy - 8 * s, 28 * s, 0, Math.PI * 2);
        ctx.arc(cloud.x + 44 * s, cy, 20 * s, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();

    ctx.save();ctx.translate(0,-cameraY);drawCosmeticSky(ctx,premiumLook(this.saveSystem,'sky'),this.worldWidth,this.surfaceY,globalThis.__starlightSettings?.reducedMotion?0:this.waveTimer||0,sky.isNight);ctx.restore();

    // Realm-specific surface atmospheric effects
    this.renderSeaAtmosphere(ctx, sea, skyHeight, cameraY);
    this.optics.drawAstralRing(ctx, this, cameraY);
  }

  // Atmospheric features unique to the active Sea
  renderSeaAtmosphere(ctx, sea, skyHeight, cameraY) {
    if (sea.id === 6) {
      // Magma Caldera: Distant surface volcanoes shooting smoke and molten lava periodically
      ctx.save();
      const t = this.waveTimer || 0;
      const vY = this.surfaceY - cameraY; // Anchored to water surface horizon

      // Volcano positions across the horizon
      const volcanoes = [
        { x: this.worldWidth * 0.18, w: 140, h: 65, cr: 16, eruptCycle: 0 },
        { x: this.worldWidth * 0.58, w: 220, h: 95, cr: 26, eruptCycle: 2.2 },
        { x: this.worldWidth * 0.88, w: 160, h: 72, cr: 18, eruptCycle: 4.4 },
      ];

      for (const v of volcanoes) {
        // 1. Distant volcanic mountain silhouette
        const mGrad = ctx.createLinearGradient(v.x, vY - v.h, v.x, vY);
        mGrad.addColorStop(0, '#27272a');
        mGrad.addColorStop(0.6, '#18181b');
        mGrad.addColorStop(1, '#09090b');
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.moveTo(v.x - v.w * 0.5, vY + 4);
        ctx.lineTo(v.x - v.cr, vY - v.h);
        ctx.lineTo(v.x + v.cr, vY - v.h);
        ctx.lineTo(v.x + v.w * 0.5, vY + 4);
        ctx.closePath();
        ctx.fill();

        // Glowing molten crater rim (layered glow avoids shadowBlur overhead)
        ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
        ctx.beginPath();
        ctx.ellipse(v.x, vY - v.h, v.cr + 4, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f3412c';
        ctx.beginPath();
        ctx.ellipse(v.x, vY - v.h, v.cr, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(v.x, vY - v.h, v.cr * 0.55, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Periodic eruption state (every ~7 seconds per volcano with staggering)
        const eruptPhase = ((t + v.eruptCycle) % 7.5);
        const isErupting = eruptPhase < 3.2; // Erupts for 3.2 seconds every 7.5 seconds
        const eruptPower = isErupting ? Math.sin((eruptPhase / 3.2) * Math.PI) : 0;

        // Erupting lava burst fountains
        if (eruptPower > 0.05) {
          ctx.fillStyle = '#ff4d31';
          for (let p = 0; p < 7; p++) {
            const spread = (p - 3) * (v.cr * 0.45);
            const burstH = eruptPower * (v.h * 0.85 + (p % 3) * 15);
            const bx = v.x + spread + Math.sin(t * 8 + p) * 4;
            const by = vY - v.h - burstH * (0.6 + 0.4 * Math.sin(t * 5 + p));
            ctx.beginPath();
            ctx.arc(bx, by, 2 + (p % 3), 0, Math.PI * 2);
            ctx.fill();
          }

          // Molten lava cascades down the mountain flanks during eruption
          ctx.strokeStyle = '#f33b27';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(v.x - v.cr * 0.4, vY - v.h);
          ctx.lineTo(v.x - v.cr * 0.8, vY - v.h * 0.5);
          ctx.lineTo(v.x - v.w * 0.2, vY);
          ctx.moveTo(v.x + v.cr * 0.4, vY - v.h);
          ctx.lineTo(v.x + v.cr * 0.7, vY - v.h * 0.4);
          ctx.lineTo(v.x + v.w * 0.18, vY);
          ctx.stroke();
        }

        // Billowing volcanic smoke & ash plumes
        const smokeCount = 8;
        for (let s = 0; s < smokeCount; s++) {
          const sAge = ((t * 7 + s * 22) % 150);
          const sy = vY - v.h - sAge;
          const sx = v.x + Math.sin(t * .14 + s) * (12 + sAge * 0.25) + (sAge * 0.18);
          const sRad = 10 + sAge * 0.28;
          const tint = calderaSmokeColor(t,v.eruptCycle,sAge);
          ctx.fillStyle = `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${tint.alpha})`;
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(sx, sy, sRad, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Rising ambient volcanic embers & ash
      for (let i = 0; i < 24; i++) {
        const seed = i * 47.3;
        const emberX = (seed * 19 + this.waveTimer * (15 + (i % 5) * 8)) % this.worldWidth;
        const emberY = (this.surfaceY - 20) - ((this.waveTimer * 30 + seed * 23) % (skyHeight + 40)) - cameraY;
        const alpha = .18 + .12 * Math.sin(this.waveTimer * .35 + seed);
        ctx.fillStyle = i % 2 === 0 ? `rgba(255, 89, 56, ${alpha})` : `rgba(255, 196, 120, ${alpha})`;
        ctx.beginPath();
        ctx.arc(emberX, emberY, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (sea.id === 2) {
      // Bioluminescent Expanse: Floating neon plankton spores in twilight air
      ctx.save();
      for (let i = 0; i < 20; i++) {
        const seed = i * 31.7;
        const px = (seed * 23 + Math.sin(this.waveTimer + seed) * 35) % this.worldWidth;
        const py = (this.surfaceY - 15) - ((this.waveTimer * 14 + seed * 17) % (skyHeight + 30)) - cameraY;
        const alpha = 0.35 + 0.45 * Math.sin(this.waveTimer * 2 + seed);
        ctx.fillStyle = i % 2 === 0 ? `rgba(168, 85, 247, ${alpha})` : `rgba(56, 189, 248, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (sea.id === 3) {
      // Astral Shimmerfall: Drifting fallen starlight sparkles & rare surface constellations
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const seed = i * 53.1;
        const sx = (seed * 37 + this.waveTimer * 10) % this.worldWidth;
        const sy = (this.waveTimer * 20 + seed * 29) % skyHeight - cameraY;
        const alpha = 0.4 + 0.5 * Math.sin(this.waveTimer * 4 + seed);
        ctx.fillStyle = `rgba(224, 231, 255, ${alpha})`;
        ctx.font = `${8 + (i % 4) * 2}px sans-serif`;
        ctx.fillText('✦', sx, sy);
      }
      ctx.restore();
      this.renderShimmerfallConstellations(ctx, skyHeight, cameraY);
    } else if (sea.id === 4) {
      // Forgotten Throne of Atlantis: Classical Atlantean architecture emerging from the horizon in ruins
      this.renderAtlantisSurfaceRuins(ctx, skyHeight, cameraY);
    } else if (sea.id === 5) {
      // Divine Aether Sea: Floating celestial palace on a luminous cloud in the surface background
      this.renderAetherSurfaceFloatingPalace(ctx, skyHeight, cameraY);
    } else if (sea.id === 7) {
      // Eternal Horizon: Surface background Black Vortex and Tornados that periodically spawn and leave
      this.renderVoidSurfaceAnomalies(ctx, skyHeight, cameraY);
    }
  }

  // Astral Shimmerfall: Rare celestial surface sky constellations with starlight filaments and glowing nodes
  renderShimmerfallConstellations(ctx, skyHeight, cameraY) {
    const vY = this.surfaceY - cameraY;
    if (vY < -200 || vY > (skyHeight || 600) + 120) return;

    ctx.save();
    const t = this.waveTimer || 0;
    const w = this.worldWidth || 1200;

    // Rare periodic apparition: cycle through celestial star figures
    // Each constellation cycle lasts 36 seconds:
    // 0-4s: fade in, 4-18s: fully visible & shimmering, 18-24s: gentle fade out, 24-36s: dormant
    const cycleDuration = 36;
    const phase = (t % cycleDuration);
    const constIndex = Math.floor(t / cycleDuration) % 3;

    let visibility = 0;
    if (phase < 4) {
      visibility = phase / 4;
    } else if (phase < 18) {
      visibility = 1.0;
    } else if (phase < 24) {
      visibility = (24 - phase) / 6;
    } else {
      visibility = 0;
    }

    if (visibility > 0.01) {
      // 3 mythical oceanic/astral constellations:
      // 0: Delphinus the Starlight Dolphin
      // 1: Cygnus the Astral Swan
      // 2: Pisces / Oceanus the Twin Celestial Fish
      const constellations = [
        {
          name: 'Delphinus the Celestial Dolphin',
          baseX: w * 0.48,
          baseY: vY - 180,
          scale: 1.15,
          stars: [
            { x: 45, y: -15, r: 3.2, primary: true, col: '#fef08a' }, // Snout
            { x: 20, y: -35, r: 2.8, col: '#67e8f9' }, // Head / Crown
            { x: -10, y: -45, r: 3.5, primary: true, col: '#ffffff' }, // Dorsal spine
            { x: -45, y: -30, r: 2.8, col: '#c4b5fd' }, // Flank
            { x: -75, y: -10, r: 3.0, primary: true, col: '#f0abfc' }, // Peduncle
            { x: -105, y: -25, r: 2.6, col: '#93c5fd' }, // Upper Fluke
            { x: -100, y: 10, r: 2.6, col: '#93c5fd' }, // Lower Fluke
            { x: 5, y: -10, r: 2.4, col: '#c4b5fd' }, // Ventral throat
            { x: -25, y: -5, r: 2.5, col: '#67e8f9' }, // Pectoral star
          ],
          lines: [
            [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [5, 6],
            [0, 7], [7, 8], [8, 4], [1, 7], [2, 8]
          ]
        },
        {
          name: 'Cygnus the Starlight Swan',
          baseX: w * 0.65,
          baseY: vY - 195,
          scale: 1.1,
          stars: [
            { x: 0, y: -20, r: 4.0, primary: true, col: '#ffffff' }, // Heart (Sadr)
            { x: 60, y: -10, r: 3.2, col: '#fef08a' }, // Head (Albireo)
            { x: -65, y: -30, r: 3.6, primary: true, col: '#67e8f9' }, // Tail (Deneb)
            { x: -25, y: -75, r: 3.0, col: '#c4b5fd' }, // Northern Wing Tip
            { x: -10, y: -48, r: 2.6, col: '#93c5fd' }, // Wing Joint North
            { x: 25, y: 35, r: 2.6, col: '#93c5fd' }, // Wing Joint South
            { x: 45, y: 65, r: 3.0, col: '#f0abfc' }, // Southern Wing Tip
          ],
          lines: [
            [2, 0], [0, 1],
            [3, 4], [4, 0], [0, 5], [5, 6]
          ]
        },
        {
          name: 'Oceanus the Twin Celestial Fish',
          baseX: w * 0.32,
          baseY: vY - 175,
          scale: 1.1,
          stars: [
            { x: -70, y: -35, r: 3.4, primary: true, col: '#67e8f9' }, // Fish 1 Mouth
            { x: -50, y: -50, r: 2.7, col: '#c4b5fd' },
            { x: -35, y: -30, r: 3.0, col: '#ffffff' },
            { x: -55, y: -15, r: 2.6, col: '#93c5fd' },
            { x: -10, y: -15, r: 2.4, col: '#fef08a' }, // Ribbon knot
            { x: 20, y: -10, r: 2.5, col: '#fbcfe8' },
            { x: 45, y: 15, r: 2.8, col: '#c4b5fd' },
            { x: 60, y: -5, r: 3.5, primary: true, col: '#ffffff' }, // Fish 2 Heart
            { x: 80, y: 10, r: 2.9, col: '#67e8f9' },
            { x: 65, y: 35, r: 2.6, col: '#93c5fd' },
          ],
          lines: [
            [0, 1], [1, 2], [2, 3], [3, 0], // Fish 1 body
            [2, 4], [4, 5], [5, 6], // Celestial ribbon
            [6, 7], [7, 8], [8, 9], [9, 6] // Fish 2 body
          ]
        }
      ];

      const cData = constellations[constIndex];
      const baseAlpha = visibility * 0.65;

      ctx.save();
      ctx.translate(cData.baseX, cData.baseY);
      ctx.scale(cData.scale, cData.scale);

      // 1. Starlight filament connecting lines
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = `rgba(196, 181, 253, ${baseAlpha * 0.65})`;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (const [fromIdx, toIdx] of cData.lines) {
        const s1 = cData.stars[fromIdx];
        const s2 = cData.stars[toIdx];
        if (s1 && s2) {
          ctx.moveTo(s1.x, s1.y);
          ctx.lineTo(s2.x, s2.y);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Subtle radiant outer glow line
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = `rgba(103, 232, 249, ${baseAlpha * 0.22})`;
      ctx.stroke();

      // 2. Star nodes with pulsating celestial halos and diamond diffraction spikes
      for (let i = 0; i < cData.stars.length; i++) {
        const star = cData.stars[i];
        const pulse = Math.sin(t * 3.0 + i * 1.5) * 0.25;
        const currentR = Math.max(1, (star.r + pulse));
        const sAlpha = Math.min(1.0, baseAlpha * (star.primary ? 1.0 : 0.8));

        // Soft starlight halo
        try {
          const haloGrad = ctx.createRadialGradient(star.x, star.y, 0.5, star.x, star.y, currentR * 3.5);
          haloGrad.addColorStop(0, star.col);
          haloGrad.addColorStop(0.4, `rgba(196, 181, 253, ${sAlpha * 0.45})`);
          haloGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(star.x, star.y, currentR * 3.5, 0, Math.PI * 2);
          ctx.fill();
        } catch (_) {}

        // Brilliant star core
        ctx.fillStyle = star.col;
        ctx.beginPath();
        ctx.arc(star.x, star.y, currentR, 0, Math.PI * 2);
        ctx.fill();

        // Diamond diffraction spikes for primary stars
        if (star.primary) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${sAlpha * 0.75})`;
          ctx.lineWidth = 1.0;
          const spikeLen = currentR * 2.8;
          ctx.beginPath();
          ctx.moveTo(star.x - spikeLen, star.y);
          ctx.lineTo(star.x + spikeLen, star.y);
          ctx.moveTo(star.x, star.y - spikeLen);
          ctx.lineTo(star.x, star.y + spikeLen);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    ctx.restore();
  }

  // Forgotten Throne of Atlantis Surface Background: Grand Classical temples, shattered aqueducts, and fluted marble pillars in ruins
  renderAtlantisSurfaceRuins(ctx, skyHeight, cameraY) {
    const vY = this.surfaceY - cameraY;
    if (!Number.isFinite(vY)) return;

    ctx.save();
    const t = this.waveTimer || 0;
    const w = this.worldWidth || 1200;

    // 1. Distant Turquoise Sea Haze & Ancient Orichalcum Aura along horizon
    try {
      const mistGrad = ctx.createLinearGradient(0, vY - 95, 0, vY + 8);
      mistGrad.addColorStop(0, 'rgba(13, 148, 136, 0)');
      mistGrad.addColorStop(0.5, 'rgba(45, 212, 191, 0.12)');
      mistGrad.addColorStop(1, 'rgba(20, 184, 166, 0.28)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, vY - 95, w, 103);
    } catch (e) {
      ctx.fillStyle = 'rgba(20, 184, 166, 0.15)';
      ctx.fillRect(0, vY - 95, w, 103);
    }

    // 2. Far Background: Distant Sunken Acropolis & Shattered Temple Silhouettes
    ctx.fillStyle = 'rgba(19, 78, 74, 0.55)';

    // Distant Temple 1 (Far Left Acropolis with broken pediment)
    const t1X = w * 0.12;
    ctx.beginPath();
    ctx.moveTo(t1X - 70, vY);
    ctx.lineTo(t1X - 60, vY - 24);
    ctx.lineTo(t1X - 45, vY - 24);
    ctx.lineTo(t1X - 10, vY - 58);
    ctx.lineTo(t1X + 8, vY - 42); // Fractured summit
    ctx.lineTo(t1X + 45, vY - 24);
    ctx.lineTo(t1X + 65, vY);
    ctx.closePath();
    ctx.fill();

    // Colonnade gaps on distant temple 1
    ctx.fillStyle = 'rgba(15, 118, 110, 0.65)';
    for (let c = -3; c <= 3; c++) {
      ctx.fillRect(t1X + c * 14 - 3, vY - 24, 6, 24);
    }

    // Distant Sunken Aqueduct Spans (Center Horizon)
    const aqX = w * 0.44;
    ctx.fillStyle = 'rgba(19, 78, 74, 0.45)';
    ctx.fillRect(aqX - 120, vY - 32, 240, 8);
    for (let a = -3; a <= 3; a++) {
      if (a === 1) continue; // Gap where aqueduct broke and collapsed
      const archX = aqX + a * 32;
      ctx.fillRect(archX - 4, vY - 32, 8, 32);
      ctx.beginPath();
      ctx.arc(archX + 16, vY - 14, 11, Math.PI, 0);
      ctx.fill();
    }

    // Leaning ancient obelisk (Far Right Horizon)
    const obX = w * 0.86;
    ctx.save();
    ctx.translate(obX, vY);
    ctx.rotate(0.14); // Leaning in the water
    ctx.fillStyle = 'rgba(15, 118, 110, 0.5)';
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(-4, -75);
    ctx.lineTo(0, -84);
    ctx.lineTo(4, -75);
    ctx.lineTo(7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3. Midground: Grand Classical Ruined Marble Pillars Breaching the Water
    const leftPillars = [
      { x: w * 0.05, h: 62, broken: false, lean: -0.04 },
      { x: w * 0.08, h: 42, broken: true, lean: 0.06 },
      { x: w * 0.22, h: 78, broken: false, lean: 0 },
      { x: w * 0.26, h: 54, broken: true, lean: -0.05 },
    ];

    for (const p of leftPillars) {
      ctx.save();
      ctx.translate(p.x, vY);
      if (p.lean) ctx.rotate(p.lean);

      let grad = '#cbd5e1';
      try {
        const pGrad = ctx.createLinearGradient(-10, -p.h, 10, 0);
        pGrad.addColorStop(0, '#e2e8f0');
        pGrad.addColorStop(0.3, '#cbd5e1');
        pGrad.addColorStop(0.7, '#94a3b8');
        pGrad.addColorStop(1, '#64748b');
        grad = pGrad;
      } catch (e) {}

      ctx.fillStyle = grad;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.2;

      ctx.beginPath();
      if (p.broken) {
        ctx.moveTo(-9, 0);
        ctx.lineTo(-9, -p.h + 8);
        ctx.lineTo(-4, -p.h);
        ctx.lineTo(2, -p.h + 12);
        ctx.lineTo(7, -p.h + 4);
        ctx.lineTo(9, -p.h + 10);
        ctx.lineTo(9, 0);
      } else {
        ctx.moveTo(-9, 0);
        ctx.lineTo(-9, -p.h);
        ctx.lineTo(9, -p.h);
        ctx.lineTo(9, 0);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fluted grooves
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.4)';
      ctx.lineWidth = 1;
      for (let g = -1; g <= 1; g++) {
        const gx = g * 4.5;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, p.broken ? -p.h + 14 : -p.h);
        ctx.stroke();
      }

      // Ornate Capital (if intact)
      if (!p.broken) {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-13, -p.h - 6, 26, 6);
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(-11, -p.h - 3, 3.5, 0, Math.PI * 2);
        ctx.arc(11, -p.h - 3, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Verdigris sea moss / hanging seaweed draped on marble
      ctx.fillStyle = '#0d9488';
      ctx.beginPath();
      ctx.ellipse(-7, -p.h * 0.45, 3.5, 8, 0.2, 0, Math.PI * 2);
      ctx.ellipse(8, -p.h * 0.3, 3, 6, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Pedestal base at waterline
      ctx.fillStyle = '#475569';
      ctx.fillRect(-12, -4, 24, 6);

      ctx.restore();
    }

    // Colossal Sunken Triumphal Arch of Atlantis (Right Horizon)
    const archX = w * 0.68;
    const archH = 88;
    ctx.save();
    ctx.translate(archX, vY);

    let pierGrad = '#cbd5e1';
    try {
      const g = ctx.createLinearGradient(-35, -archH, 35, 0);
      g.addColorStop(0, '#f1f5f9');
      g.addColorStop(0.5, '#cbd5e1');
      g.addColorStop(1, '#64748b');
      pierGrad = g;
    } catch (e) {}

    // Left and Right Arch Piers
    ctx.fillStyle = pierGrad;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-38, -archH, 18, archH + 4);
    ctx.strokeRect(-38, -archH, 18, archH + 4);
    ctx.fillRect(20, -archH, 18, archH + 4);
    ctx.strokeRect(20, -archH, 18, archH + 4);

    // Archway vaulted ceiling span
    ctx.beginPath();
    ctx.moveTo(-20, -archH * 0.6);
    ctx.bezierCurveTo(-20, -archH * 0.92, 20, -archH * 0.92, 20, -archH * 0.6);
    ctx.lineTo(20, -archH * 0.6 + 6);
    ctx.bezierCurveTo(20, -archH * 0.86, -20, -archH * 0.86, -20, -archH * 0.6 + 6);
    ctx.closePath();
    ctx.fillStyle = '#94a3b8';
    ctx.fill();
    ctx.stroke();

    // Broken Attica / Entablature atop the Arch
    ctx.fillStyle = pierGrad;
    ctx.beginPath();
    ctx.moveTo(-44, -archH);
    ctx.lineTo(44, -archH);
    ctx.lineTo(44, -archH - 18);
    ctx.lineTo(22, -archH - 22);
    ctx.lineTo(14, -archH - 14); // Jagged crack fissure
    ctx.lineTo(-44, -archH - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ancient glowing Orichalcum Atlantean inscription / runes on the frieze
    const runePulse = 0.6 + 0.4 * Math.sin(t * 2.2);
    ctx.fillStyle = `rgba(250, 204, 21, ${runePulse})`;
    ctx.fillRect(-28, -archH - 14, 8, 3.5);
    ctx.fillRect(-14, -archH - 15, 6, 5);
    ctx.fillRect(-2, -archH - 14, 10, 3.5);

    // Hanging ivy & sea vines drooping from the ruined archway
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 2;
    for (let v = 0; v < 4; v++) {
      const vx = -14 + v * 10;
      const vy = -archH * 0.65;
      const vLen = 14 + ((v * 7) % 18);
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(vx + Math.sin(t * 1.5 + v) * 4, vy + vLen * 0.5, vx + Math.sin(t * 2 + v) * 2, vy + vLen);
      ctx.stroke();
    }

    ctx.restore();

    // 4. Floating Orichalcum & Turquoise Motes drifting into the air from the ruins
    for (let m = 0; m < 14; m++) {
      const seed = m * 61.9;
      const mx = (seed * 19 + t * (12 + (m % 4) * 6)) % w;
      const my = (this.surfaceY - 10) - ((t * 22 + seed * 23) % (skyHeight + 30)) - cameraY;
      const alpha = 0.35 + 0.45 * Math.sin(t * 2.8 + seed);
      ctx.fillStyle = m % 2 === 0 ? `rgba(45, 212, 191, ${alpha})` : `rgba(251, 191, 36, ${alpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2 + (m % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Divine Aether Sea Surface Background: Dreamy floating palace on a luminous celestial cloud
  renderAetherSurfaceFloatingPalace(ctx, skyHeight, cameraY) {
    const vY = this.surfaceY - cameraY;
    if (!Number.isFinite(vY)) return;

    ctx.save();
    const t = this.waveTimer || 0;
    const w = this.worldWidth || 1200;

    // 1. Dreamy Ethereal Horizon Mist & Pastel Twilight Radiance
    try {
      const mistGrad = ctx.createLinearGradient(0, vY - 140, 0, vY + 12);
      mistGrad.addColorStop(0, 'rgba(192, 132, 252, 0)');
      mistGrad.addColorStop(0.5, 'rgba(232, 121, 249, 0.14)');
      mistGrad.addColorStop(0.85, 'rgba(251, 207, 232, 0.22)');
      mistGrad.addColorStop(1, 'rgba(216, 180, 254, 0.35)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, vY - 140, w, 152);
    } catch (_) {}

    // 2. Distant Soft Floating Cloud-Islands in the far background
    ctx.save();
    ctx.fillStyle = 'rgba(147, 51, 234, 0.22)';
    const farIsland1Y = vY - 80;
    const farIsland2Y = vY - 105;
    ctx.beginPath();
    ctx.ellipse(w * 0.18, farIsland1Y, 75, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.88, farIsland2Y, 95, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. The Grand Floating Celestial Palace atop a Majestic Luminous Cloud
    // Positioned in the upper right sky clear of boat (at w*0.5) and upper GUI, and scaled smaller (0.35) to appear further away
    const palaceParallax = vY - 105 + Math.sin(t * 0.65) * 3;
    const px = Math.max(w * 0.74, Math.min(w - 95, w * 0.82));
    const py = palaceParallax;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(0.35, 0.35);
    ctx.globalAlpha = 0.76;

    // Distant Ethereal Celestial Halo behind the palace
    try {
      const haloGrad = ctx.createRadialGradient(0, -55, 25, 0, -55, 210);
      haloGrad.addColorStop(0, 'rgba(254, 240, 138, 0.25)');
      haloGrad.addColorStop(0.45, 'rgba(244, 114, 182, 0.15)');
      haloGrad.addColorStop(0.75, 'rgba(192, 132, 252, 0.08)');
      haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(0, -55, 210, 0, Math.PI * 2);
      ctx.fill();
    } catch (_) {}

    // A. Cascading Cloud Waterfalls: pour from the bottom of the cloud into mist
    ctx.save();
    ctx.globalAlpha = 0.58;
    try {
      const waterGrad = ctx.createLinearGradient(0, 35, 0, 175);
      waterGrad.addColorStop(0, 'rgba(240, 249, 255, 0.92)');
      waterGrad.addColorStop(0.4, 'rgba(199, 210, 254, 0.7)');
      waterGrad.addColorStop(0.8, 'rgba(244, 114, 182, 0.35)');
      waterGrad.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.fillStyle = waterGrad;
    } catch (_) {
      ctx.fillStyle = 'rgba(224, 231, 255, 0.6)';
    }

    // Main central waterfall
    ctx.beginPath();
    ctx.moveTo(-18, 30);
    ctx.lineTo(18, 30);
    ctx.lineTo(26, 170);
    ctx.lineTo(-26, 170);
    ctx.closePath();
    ctx.fill();

    // Twin delicate flanking secondary cascades
    [-65, 65].forEach(ox => {
      ctx.beginPath();
      ctx.moveTo(ox - 8, 28);
      ctx.lineTo(ox + 8, 28);
      ctx.lineTo(ox + 12, 115);
      ctx.lineTo(ox - 12, 115);
      ctx.closePath();
      ctx.fill();
    });

    // Water mist clouds at the bottom of the waterfalls
    ctx.fillStyle = 'rgba(253, 242, 248, 0.55)';
    for (let m = 0; m < 7; m++) {
      const mx = Math.sin(t * 1.8 + m) * 32;
      const my = 158 + Math.cos(t * 1.4 + m) * 12;
      ctx.beginPath();
      ctx.arc(mx, my, 5 + (m % 4) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // B. The Grand Luminous Cloud Foundation
    ctx.save();
    // Warm celestial underglow
    ctx.fillStyle = 'rgba(253, 224, 71, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 36, 155, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    // Multi-puff billowing cumulus cloud base with delicate pastel depth shading
    const cloudPuffs = [
      { x: 0, y: 22, rx: 145, ry: 40, col: 'rgba(245, 238, 255, 0.94)' },
      { x: -95, y: 26, rx: 65, ry: 32, col: 'rgba(240, 228, 255, 0.92)' },
      { x: 95, y: 26, rx: 65, ry: 32, col: 'rgba(240, 228, 255, 0.92)' },
      { x: -55, y: 12, rx: 60, ry: 30, col: 'rgba(255, 250, 255, 0.97)' },
      { x: 55, y: 12, rx: 60, ry: 30, col: 'rgba(255, 250, 255, 0.97)' },
      { x: 0, y: 6, rx: 80, ry: 34, col: 'rgba(255, 255, 255, 1.0)' },
    ];
    for (const p of cloudPuffs) {
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cloud golden-rose rim highlights
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-55, 6, 44, Math.PI * 0.7, Math.PI * 1.3);
    ctx.arc(0, 2, 56, Math.PI * 0.8, Math.PI * 1.2);
    ctx.arc(55, 6, 44, Math.PI * 0.7, Math.PI * 1.3);
    ctx.stroke();
    ctx.restore();

    // C. The Grand Palace Architecture
    // 1. Terrace Foundation & Balustrade
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-96, -2, 192, 9);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-98, 5, 196, 2.8);

    // Balustrade balusters
    ctx.fillStyle = '#cbd5e1';
    for (let b = -90; b <= 90; b += 10) {
      ctx.fillRect(b, -9, 3, 8);
    }
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(-96, -11, 192, 3);

    // 2. Side Wings & Colonnades
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(-80, -42, 36, 32);
    ctx.fillRect(44, -42, 36, 32);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-82, -44, 40, 3.5);
    ctx.fillRect(42, -44, 40, 3.5);

    // Side rotunda domes
    [-62, 62].forEach(rx => {
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(rx, -44, 15, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Mini spire finial
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(rx - 1, -66, 2, 8);
      ctx.beginPath();
      ctx.arc(rx, -67, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Wing windows with warm ambient lantern glow
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-72, -32, 8, 14);
    ctx.fillRect(-56, -32, 8, 14);
    ctx.fillRect(52, -32, 8, 14);
    ctx.fillRect(68, -32, 8, 14);

    // 3. Central Grand Palace Hall
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-38, -65, 76, 54);

    // Entrance arch & royal columns
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(0, -26, 12, Math.PI, 0);
    ctx.lineTo(12, -11);
    ctx.lineTo(-12, -11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, -26, 8.5, Math.PI, 0);
    ctx.lineTo(8.5, -11);
    ctx.lineTo(-8.5, -11);
    ctx.closePath();
    ctx.fill();

    // Palace front fluted columns
    ctx.fillStyle = '#e2e8f0';
    [-28, -18, 18, 28].forEach(cx => {
      ctx.fillRect(cx - 2.5, -50, 5, 39);
    });

    // Central balcony
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-22, -40, 44, 3);

    // Rose stained-glass window
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(0, -52, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 4. Soaring Grand Celestial Central Dome
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(0, -74, 30, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -74, 30, Math.PI, 0);
    ctx.stroke();

    // Gold filigree ribs on central dome
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
    ctx.lineWidth = 1.5;
    [-15, 0, 15].forEach(rx => {
      ctx.beginPath();
      ctx.moveTo(rx, -74);
      ctx.quadraticCurveTo(rx * 0.4, -98, 0, -104);
      ctx.stroke();
    });

    // Central Spire & Glowing Aetherial Star Finial
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-2.5, -118, 5, 16);
    const starGlint = 5.2 + Math.sin(t * 3.5) * 1.8;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -121, starGlint, 0, Math.PI * 2);
    ctx.fill();

    // 5. Left & Right Flanking Minaret Spire Towers
    [-88, 88].forEach((tx, idx) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(tx - 7.5, -72, 15, 62);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(tx - 9.5, -74, 19, 3.5);
      ctx.fillStyle = '#818cf8';
      ctx.beginPath();
      ctx.moveTo(tx - 9, -74);
      ctx.lineTo(tx, -112);
      ctx.lineTo(tx + 9, -74);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.fillRect(tx - 1.5, -122, 3, 10);
      ctx.beginPath();
      ctx.arc(tx, -123, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.fillRect(tx - 3, -60, 6, 12);

      // Fluttering silk pennant banner
      const bannerWave = Math.sin(t * 3.2 + idx * 1.8) * 9;
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(tx + 1, -119);
      ctx.lineTo(tx + 18 + bannerWave, -116 + bannerWave * 0.3);
      ctx.lineTo(tx + 1, -110);
      ctx.closePath();
      ctx.fill();
    });

    // 6. Floating Ascending Starlight / Sparkles above the palace
    ctx.fillStyle = '#fef08a';
    for (let s = 0; s < 6; s++) {
      const sPhase = (t * 1.8 + s * 1.4) % 4.0;
      const sx = -60 + s * 24 + Math.sin(t * 2 + s) * 8;
      const sy = -110 - sPhase * 16;
      const sAlpha = Math.max(0, 1 - sPhase / 4.0) * 0.75;
      ctx.globalAlpha = sAlpha;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
  }

  // Sea 7: Eternal Horizon Surface Background Anomalies
  // Periodically spawns a majestic Black Vortex and Cosmic Tornados at the horizon that eventually leave
  renderVoidSurfaceAnomalies(ctx, skyHeight, cameraY) {
    const vY = this.surfaceY - cameraY;
    if (!Number.isFinite(vY)) return;

    ctx.save();
    const t = this.waveTimer || 0;
    const w = this.worldWidth || 1200;

    // -------------------------------------------------------------
    // 1. BLACK VORTEX (Cosmic Singularity with relativistic accretion disk, Einstein ring & Doppler boosting)
    // Spawns less frequently: every 120s, active for 24s (enters, swirls, exits), absent 96s
    // -------------------------------------------------------------
    const vortexPeriod = 120;
    const vortexPhase = (t % vortexPeriod);
    const vortexActiveTime = 24;

    if (vortexPhase < vortexActiveTime) {
      let scale = 1;
      if (vortexPhase < 5) {
        scale = Math.sin((vortexPhase / 5) * (Math.PI / 2));
      } else if (vortexPhase > vortexActiveTime - 5) {
        scale = Math.cos(((vortexPhase - (vortexActiveTime - 5)) / 5) * (Math.PI / 2));
      }
      scale = Math.max(0.001, scale);

      const vx = w * 0.72 + Math.sin(t * 0.25) * 35;
      const vy = vY - 65 - Math.cos(t * 0.2) * 10;

      ctx.save();
      ctx.translate(vx, vy);
      ctx.scale(scale, scale);

      // 1-pre. Deep Cosmic Nebular Aura Halo around Singularity
      ctx.save();
      const nebHue = (t * 35) % 360;
      const nebulaBloom = ctx.createRadialGradient(0, 0, 16, 0, 0, 195);
      nebulaBloom.addColorStop(0, `hsla(${nebHue}, 95%, 75%, 0.38)`);
      nebulaBloom.addColorStop(0.3, `hsla(${(nebHue + 60) % 360}, 90%, 65%, 0.24)`);
      nebulaBloom.addColorStop(0.65, `hsla(${(nebHue + 140) % 360}, 85%, 45%, 0.12)`);
      nebulaBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = nebulaBloom;
      ctx.beginPath();
      ctx.arc(0, 0, 195, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 1a. Relativistic Astrophysical Plasma Jets (Helical collimated energy beams)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const dir of [-1, 1]) {
        const jetLen = 175;
        const jetGrad = ctx.createLinearGradient(0, 0, 0, dir * jetLen);
        const jetHue = (t * 50) % 360;
        jetGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        jetGrad.addColorStop(0.15, `hsla(${jetHue}, 100%, 75%, 0.8)`);
        jetGrad.addColorStop(0.5, `hsla(${(jetHue + 80) % 360}, 95%, 65%, 0.4)`);
        jetGrad.addColorStop(1, 'rgba(147, 51, 234, 0)');
        ctx.fillStyle = jetGrad;

        // Core plasma beam
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(5, 0);
        ctx.lineTo(dir * 14, dir * jetLen);
        ctx.lineTo(dir * -14, dir * jetLen);
        ctx.closePath();
        ctx.fill();

        // Synchrotron shock diamonds along the jet
        for (let j = 1; j <= 3; j++) {
          const jy = dir * (j * 40 + Math.sin(t * 4 + j) * 6);
          const jw = 7 + j * 3;
          ctx.strokeStyle = `hsla(${(jetHue + j * 40) % 360}, 100%, 85%, 0.7)`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, jy - dir * 8);
          ctx.lineTo(jw, jy);
          ctx.lineTo(0, jy + dir * 8);
          ctx.lineTo(-jw, jy);
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.restore();

      // 1b. Gravitational Lensing Einstein Ring (Curved starlight arc warped around event horizon)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let ring = 0; ring < 4; ring++) {
        const rRad = 48 + ring * 14 + Math.sin(t * 1.8 + ring * 1.2) * 3;
        const rHue = (t * 60 + ring * 55) % 360;
        ctx.strokeStyle = `hsla(${rHue}, 95%, 72%, ${0.35 - ring * 0.07})`;
        ctx.lineWidth = 2.4 - ring * 0.4;
        ctx.beginPath();
        // Upper warped arc (light bent from behind horizon)
        ctx.ellipse(0, -rRad * 0.28, rRad, rRad * 0.42, 0, Math.PI * 0.95, Math.PI * 2.05);
        ctx.stroke();
        // Lower warped counter-arc
        ctx.beginPath();
        ctx.ellipse(0, rRad * 0.28, rRad * 0.92, rRad * 0.38, 0, 0, Math.PI * 1.05);
        ctx.stroke();
      }
      ctx.restore();

      // 1c. Relativistic Accretion Disk (3D tilted matter ring with Doppler beaming)
      ctx.save();
      ctx.rotate(-0.28);

      // Back of accretion disk (warped upward by gravitational lensing)
      const backDiskGrad = ctx.createRadialGradient(0, 0, 22, 0, 0, 68);
      backDiskGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      backDiskGrad.addColorStop(0.3, 'rgba(168, 85, 247, 0.7)');
      backDiskGrad.addColorStop(0.7, 'rgba(239, 68, 68, 0.4)');
      backDiskGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = backDiskGrad;
      ctx.beginPath();
      ctx.ellipse(0, -6, 68, 26, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Main Front Accretion Disk with Doppler Asymmetry (left side brighter/hotter, right side dimmer/red-shifted)
      // Left side approaching matter (blue-shifted electric cyan-white)
      const leftDisk = ctx.createRadialGradient(-26, 0, 10, -26, 0, 52);
      leftDisk.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      leftDisk.addColorStop(0.3, 'rgba(56, 189, 248, 0.95)');
      leftDisk.addColorStop(0.7, 'rgba(99, 102, 241, 0.65)');
      leftDisk.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = leftDisk;
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 20, 0, Math.PI * 0.45, Math.PI * 1.55);
      ctx.fill();

      // Right side receding matter (red-shifted deep crimson-amber)
      const rightDisk = ctx.createRadialGradient(24, 0, 8, 24, 0, 48);
      rightDisk.addColorStop(0, 'rgba(254, 215, 170, 0.85)');
      rightDisk.addColorStop(0.35, 'rgba(239, 68, 68, 0.65)');
      rightDisk.addColorStop(0.8, 'rgba(126, 34, 206, 0.35)');
      rightDisk.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rightDisk;
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 20, 0, -Math.PI * 0.55, Math.PI * 0.45);
      ctx.fill();

      // Infalling relativistic matter spirals
      for (let s = 0; s < 8; s++) {
        const spiralAng = s * (Math.PI / 4) + t * 3.2;
        const sr = 24 + ((t * 32 + s * 11) % 40);
        const sx = Math.cos(spiralAng) * sr;
        const sy = Math.sin(spiralAng) * (sr * 0.30);
        const sHue = (t * 90 + s * 45) % 360;
        ctx.fillStyle = `hsl(${sHue}, 100%, 82%)`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 1d. Event Horizon & Photon Sphere (layered halo replaces shadowBlur)
      ctx.strokeStyle = `hsla(${(t * 80) % 360}, 100%, 75%, 0.35)`;
      ctx.lineWidth = 6.0;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();

      // Deep obsidian void shadow
      const voidGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 21);
      voidGrad.addColorStop(0, '#000000');
      voidGrad.addColorStop(0.75, '#020617');
      voidGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = voidGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();

      // Pitch-black core (consumes all light)
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
      ctx.fill();

      // Relativistic Chromatic Needle Glint at center
      drawRainbowStarSparkle(ctx, 0, 0, 5.5, t * 1.8, (t * 90) % 360, 0.95);

      // Ethereal water ripple reflection on ocean surface below the singularity
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const refY = (vY - vy);
      const refGrad = ctx.createRadialGradient(0, refY, 4, 0, refY, 110);
      refGrad.addColorStop(0, `hsla(${nebHue}, 95%, 75%, 0.35)`);
      refGrad.addColorStop(0.5, `hsla(${(nebHue + 80) % 360}, 85%, 60%, 0.16)`);
      refGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = refGrad;
      ctx.beginPath();
      ctx.ellipse(0, refY, 85, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }

    // -------------------------------------------------------------
    // 2. COSMIC TORNADOS (Swirling Waterspouts with stardust spray)
    // Spawns every 48s, active for 25s (funnel forms, roils & drifts, dissipates)
    // -------------------------------------------------------------
    const tornadoPeriod = 48;
    const tornadoPhase = ((t + 22) % tornadoPeriod);
    const tornadoActiveTime = 25;

    if (tornadoPhase < tornadoActiveTime) {
      let intensity = 1;
      if (tornadoPhase < 4) {
        intensity = Math.sin((tornadoPhase / 4) * (Math.PI / 2));
      } else if (tornadoPhase > tornadoActiveTime - 4) {
        intensity = Math.cos(((tornadoPhase - (tornadoActiveTime - 4)) / 4) * (Math.PI / 2));
      }
      intensity = Math.max(0.001, intensity);

      const tornados = [
        {
          startX: w * 0.18,
          travelX: 110,
          baseY: vY,
          height: 125,
          topWidth: 46,
          bottomWidth: 14,
          speedMult: 1.0,
          swirlDir: 1
        },
        {
          startX: w * 0.44,
          travelX: -90,
          baseY: vY,
          height: 110,
          topWidth: 38,
          bottomWidth: 11,
          speedMult: 0.85,
          swirlDir: -1
        }
      ];

      for (let i = 0; i < tornados.length; i++) {
        const tor = tornados[i];
        const progress = tornadoPhase / tornadoActiveTime;
        const curX = tor.startX + tor.travelX * progress;
        const curBaseY = tor.baseY;
        const curTopY = curBaseY - tor.height * Math.min(1, tornadoPhase / 2.5);
        const curTopW = tor.topWidth * intensity;
        const curBotW = tor.bottomWidth * intensity;

        ctx.save();
        ctx.globalAlpha = intensity;

        // Swirling wind funnel curves
        const slices = 16;
        for (let s = 0; s < slices; s++) {
          const sy = curTopY + (curBaseY - curTopY) * (s / slices);
          const nextY = curTopY + (curBaseY - curTopY) * ((s + 1) / slices);
          const ratio = s / slices;
          const nextRatio = (s + 1) / slices;

          const sway = Math.sin(t * 3.5 * tor.speedMult + s * 0.45) * (7 + ratio * 8);
          const nextSway = Math.sin(t * 3.5 * tor.speedMult + (s + 1) * 0.45) * (7 + nextRatio * 8);

          const w1 = (curTopW * (1 - ratio) + curBotW * ratio) * (1 + 0.15 * Math.sin(t * 5 + s));
          const w2 = (curTopW * (1 - nextRatio) + curBotW * nextRatio) * (1 + 0.15 * Math.sin(t * 5 + s + 1));

          const sliceHue = (t * 50 + s * 22) % 360;
          ctx.fillStyle = `rgba(15, 23, 42, ${0.45 + 0.25 * (1 - ratio)})`;
          ctx.beginPath();
          ctx.moveTo(curX + sway - w1 * 0.5, sy);
          ctx.lineTo(curX + sway + w1 * 0.5, sy);
          ctx.lineTo(curX + nextSway + w2 * 0.5, nextY);
          ctx.lineTo(curX + nextSway - w2 * 0.5, nextY);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = `hsla(${sliceHue}, 90%, 70%, 0.45)`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          const bandOffset = Math.sin(t * 6 * tor.swirlDir + s * 0.8) * (w1 * 0.4);
          ctx.moveTo(curX + sway + bandOffset, sy);
          ctx.lineTo(curX + nextSway + bandOffset * 0.9, nextY);
          ctx.stroke();
        }

        // Swirling stardust motes rotating around the tornado funnel
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let p = 0; p < 8; p++) {
          const pProgress = ((t * 22 + p * 15) % 100) / 100;
          const py = curTopY + (curBaseY - curTopY) * pProgress;
          const pRatio = pProgress;
          const pW = (curTopW * (1 - pRatio) + curBotW * pRatio) * 0.85;
          const pAngle = t * 6 * tor.swirlDir + p * (Math.PI / 4);
          const px = curX + Math.sin(t * 3.5 + pProgress * 3) * (7 + pRatio * 8) + Math.cos(pAngle) * pW;
          const pHue = (t * 80 + p * 45) % 360;
          ctx.fillStyle = `hsla(${pHue}, 100%, 75%, 0.8)`;
          ctx.beginPath();
          ctx.arc(px, py, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Churning sea spray & foam vortex at the touchdown point on water surface
        const touchY = curBaseY + this.getWaveHeight(curX, this.waveTimer);
        const sprayHue = (t * 70 + i * 120) % 360;
        ctx.fillStyle = `hsla(${sprayHue}, 90%, 75%, 0.6)`;
        ctx.beginPath();
        ctx.ellipse(curX, touchY, curBotW * 1.8, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        for (let sp = 0; sp < 6; sp++) {
          const spAng = sp * (Math.PI / 3) + t * 4 * tor.swirlDir;
          const spDist = curBotW * 1.2 + Math.sin(t * 5 + sp) * 4;
          const spX = curX + Math.cos(spAng) * spDist;
          const spY = touchY - 4 - Math.abs(Math.sin(t * 4 + sp)) * 8;
          ctx.fillStyle = `hsla(${(sprayHue + sp * 50) % 360}, 100%, 80%, 0.7)`;
          ctx.beginPath();
          ctx.arc(spX, spY, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
    }

    ctx.restore();
  }

  renderWaterSurface(ctx, cameraY = 0) {
    const drawSurfaceY = this.surfaceY - cameraY;
    const maxViewportH = (this.canvas?.clientHeight > 100 ? this.canvas.clientHeight : (this.worldHeight || 1000)) + 120;
    if (drawSurfaceY < -80 || drawSurfaceY > maxViewportH) return;
    const sea = getSeaById(this.currentSeaId) || FANTASY_SEAS[0];

    if(this.optics.enhancedSurface){this.optics.drawSurface(ctx,this,cameraY);}else{
    ctx.save();
    let surfaceStyle = sea.waterSurfaceColor || 'rgba(56, 189, 248, 0.45)';
    let crestStyle = sea.skyHorizon || '#e0f2fe';

    // Undulating rainbow colored water for Sea 7 (Eternal Horizon)
    if (sea.id === 7) {
      const t = globalThis.__starlightSettings?.reducedMotion ? 0 : this.waveTimer || 0;
      const baseHue = (t * 35) % 360;
      try {
        const rainbowWater = ctx.createLinearGradient(0, drawSurfaceY, this.worldWidth, drawSurfaceY);
        rainbowWater.addColorStop(0, `hsla(${baseHue}, 85%, 60%, 0.55)`);
        rainbowWater.addColorStop(0.25, `hsla(${(baseHue + 70) % 360}, 90%, 65%, 0.55)`);
        rainbowWater.addColorStop(0.5, `hsla(${(baseHue + 140) % 360}, 85%, 60%, 0.55)`);
        rainbowWater.addColorStop(0.75, `hsla(${(baseHue + 210) % 360}, 90%, 65%, 0.55)`);
        rainbowWater.addColorStop(1, `hsla(${(baseHue + 280) % 360}, 85%, 60%, 0.55)`);
        surfaceStyle = rainbowWater;

        const rainbowCrest = ctx.createLinearGradient(0, drawSurfaceY, this.worldWidth, drawSurfaceY);
        rainbowCrest.addColorStop(0, `hsla(${(baseHue + 30) % 360}, 100%, 80%, 0.95)`);
        rainbowCrest.addColorStop(0.33, `hsla(${(baseHue + 110) % 360}, 100%, 82%, 0.95)`);
        rainbowCrest.addColorStop(0.66, `hsla(${(baseHue + 200) % 360}, 100%, 82%, 0.95)`);
        rainbowCrest.addColorStop(1, `hsla(${(baseHue + 290) % 360}, 100%, 80%, 0.95)`);
        crestStyle = rainbowCrest;
      } catch (e) {}
    }

    ctx.fillStyle = surfaceStyle;
    ctx.beginPath();
    ctx.moveTo(0, drawSurfaceY);

    for (let x = 0; x <= this.worldWidth; x += 8) {
      const wy = drawSurfaceY + this.getWaveHeight(x, this.waveTimer);
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(this.worldWidth, drawSurfaceY + 14);
    ctx.lineTo(0, drawSurfaceY + 14);
    ctx.closePath();
    ctx.fill();

    // Subtle water surface reflections of sky & boat hull shimmer
    try {
      const reflSky = worldCycle.getSkyColors();
      const reflGrad = ctx.createLinearGradient(0, drawSurfaceY, 0, drawSurfaceY + 34);
      reflGrad.addColorStop(0, blendColor('#e0f2fe','#94a3b8',reflSky.nightMix||0)+'33');
      reflGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = reflGrad;
      ctx.fillRect(0, drawSurfaceY + 2, this.worldWidth, 32);

      const tWave = globalThis.__starlightSettings?.reducedMotion ? 0 : this.waveTimer || 0;
      ctx.fillStyle = blendColor('#ffffff','#bae6fd',reflSky.nightMix||0)+'24';
      for (let r = 0; r < 6; r++) {
        const rx = ((r * 210 + Math.sin(tWave * 0.9 + r) * 35) % (this.worldWidth + 100)) - 50;
        const ry = drawSurfaceY + 6 + (r % 3) * 7 + Math.sin(tWave * 1.8 + r) * 1.5;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 28 + (r % 2) * 18, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.boat && Number.isFinite(this.boat.x)) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
        for (let sh = 0; sh < 3; sh++) {
          ctx.beginPath();
          ctx.ellipse(this.boat.x + Math.sin(tWave * 2 + sh) * 8, drawSurfaceY + 8 + sh * 6, 48 - sh * 10, 2.4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } catch (e) {}

    // Crest line matching sea horizon tint or undulating rainbow
    ctx.strokeStyle = crestStyle;
    ctx.lineWidth = sea.id === 7 ? 4 : 3;
    ctx.beginPath();
    for (let x = 0; x <= this.worldWidth; x += 8) {
      const wy = drawSurfaceY + this.getWaveHeight(x, this.waveTimer);
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
    ctx.restore();

    }

    // Moon Reflection column & Summoned Spectral Ghost Ship on Night horizon
    renderMoonReflectionAndGhostShip(ctx, this.worldWidth, this.surfaceY, cameraY, this.waveTimer || 0, worldCycle.getSkyColors(), this.ghostShipState);

    // Render Seabed Traps Buoys bobbing on water
    if (this.trapSystem && !this.saveSystem?.data?.settings?.hideSeabedTraps) {
      this.trapSystem.renderBuoys(ctx, this.boat.x, this.surfaceY, cameraY);
    }

    // Render interactive surface hotspots
    if (this.hotspotManager) {
      this.hotspotManager.render(ctx, cameraY, this.worldWidth, this.worldHeight);
    }
    this.skyEncounters.render(ctx, this.worldWidth, this.surfaceY, cameraY);
    this.renderGamblerIsland(ctx, cameraY);
    renderTravelingMerchantShip(ctx, this.travelingMerchant, this.worldWidth, this.surfaceY, cameraY, this.worldHeight, this.waveTimer || 0);
  }

  renderBoatAndFisherman(ctx, cameraY = 0, isSurface = false) {
    if (!Number.isFinite(cameraY)) cameraY = 0;
    const surfaceY = Number.isFinite(this.surfaceY) ? this.surfaceY : 220;

    // Never cull the boat if on the surface!
    const effectiveCameraY = isSurface ? 0 : cameraY;
    if (!isSurface && effectiveCameraY > surfaceY + 220) return;

    if (!this.boat) {
      this.boat = { x: (this.worldWidth || 1200) * 0.5, y: surfaceY - 14, width: 140, height: 40, angle: 0, bobOffset: 0, vesselLevel: 0 };
    }
    const b = this.boat;
    b.width = Number.isFinite(b.width) && b.width > 0 ? b.width : 140;
    b.height = Number.isFinite(b.height) && b.height > 0 ? b.height : 40;
    const currentScreenWidth = (this.canvas?.clientWidth > 200) ? this.canvas.clientWidth : (this.worldWidth || 1200);
    if (!Number.isFinite(b.x) || b.x <= 40 || b.x >= currentScreenWidth - 40) {
      b.x = currentScreenWidth * 0.5;
    }
    b.x = Math.max(80, Math.min(currentScreenWidth - 80, b.x));
    if (!Number.isFinite(b.y)) b.y = surfaceY - 14;
    if (!Number.isFinite(b.angle)) b.angle = 0;
    const drawBoatY = isSurface ? (surfaceY - 14 + (Number.isFinite(b.bobOffset) ? b.bobOffset : 0)) : (b.y - effectiveCameraY);

    // If completely off-screen above or below, cull only when diving
    if (!isSurface && (drawBoatY < -280 || drawBoatY > (this.canvas?.height || 1200) + 160)) return;

    const vesselNum = Number(this.saveSystem?.getUpgradeLevel?.('boatVessel') ?? b.vesselLevel ?? 0);
    const vessel = Number.isFinite(vesselNum) ? Math.max(0, Math.floor(vesselNum)) : 0;
    b.vesselLevel = vessel;

    // Lazy instantiate companions if missing
    if (!this.shark) this.shark = new BoatShark();
    if (!this.dolphin) this.dolphin = new BackgroundDolphin(currentScreenWidth);
    if (!this.shipsCat) this.shipsCat = new ShipsCat();
    if (!this.pelican) this.pelican = new PerchingPelican();
    this.shipsCat.skinId = this.saveSystem?.getPetSkin?.('cat') || 'default';
    this.pelican.skinId = this.saveSystem?.getPetSkin?.('pelican') || 'default';
    this.dolphin.skinId = this.saveSystem?.getPetSkin?.('dolphin') || 'default';
    this.shark.skinId = this.saveSystem?.getPetSkin?.('shark') || 'default';
    const regalia = premiumLook(this.saveSystem, 'companion');
    for (const pet of [this.shipsCat, this.pelican, this.dolphin, this.shark]) if (pet) {
      pet.premiumRegalia = regalia;
      if (regalia) pet.skinId = `premium:${regalia}`;
    }

    try {
      if (this.saveSystem?.isPetEquipped('shark') && this.shark) this.shark.render(ctx, effectiveCameraY);
    } catch (e) { console.warn('Pet shark render error:', e); }

    try {
      if (this.dolphin && this.saveSystem?.isPetEquipped('dolphin')) this.dolphin.render(ctx, effectiveCameraY);
    } catch (e) { console.warn('Pet dolphin render error:', e); }

    ctx.save();
    try {
      ctx.translate(b.x, drawBoatY);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(b.angle);

      const rawSkin = this.saveSystem?.data?.boatSkin;
      let skinMeta = (typeof rawSkin === 'string' && BOAT_SKIN_OPTIONS[rawSkin]) ? BOAT_SKIN_OPTIONS[rawSkin] : null;
      let skinColor = typeof rawSkin === 'string'
        ? (skinMeta?.color || { coral: '#fb7185', indigo: '#818cf8', gold: '#fbbf24', emerald: '#34d399' }[rawSkin] || null)
        : null;
      let boatColors = this.saveSystem?.getBoatColors?.() || this.saveSystem?.data?.boatColors || null;
      const hullStyle = this.saveSystem?.getBoatHull?.() || this.saveSystem?.data?.boatHullStyle || 'standard';
      const vesselLayout = getVesselLayout(vessel, b.width, b.height, hullStyle);
      b.opticHalfWidth = vesselLayout.halfWidth;
      const premiumVessel = premiumLook(this.saveSystem, 'vessel');
      drawCollectionWater(ctx,premiumLook(this.saveSystem,'water'),vesselLayout.halfWidth,globalThis.__starlightSettings?.reducedMotion?0:this.waveTimer||0);
      if (premiumVessel) {
        const colors = COSMETICS[premiumVessel].colors;
        skinColor = colors[2];
        skinMeta = { hullTint: colors[1], sailTint: colors[0], secondaryColor: colors[2], glow: colors[0],effect:COSMETICS[premiumVessel].signature?COSMETICS[premiumVessel].motif:'classic' };
        boatColors = null;
      }

      if (this.saveSystem?.data?.echoesRewardUnlocked && this.saveSystem.data.settings?.echoesAuraEnabled) {
        drawCelestialWake(ctx, vesselLayout.halfWidth, this.waveTimer || 0);
      }

      try {
        drawVesselHull(ctx, vessel, b.width, b.height, this.waveTimer || 0, { skinColor, skinMeta, skinId: rawSkin || 'default', hullStyle, boatColors, night:this.optics.state.night, ashfall:this.optics.state.ashfall });
        if (premiumVessel) drawPremiumVessel(ctx, premiumVessel, vesselLayout, this.waveTimer || 0);
      } catch (hullErr) {
        console.error('Error drawing vessel hull:', hullErr);
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.moveTo(-b.width * 0.5, -8);
        ctx.lineTo(-b.width * 0.42, b.height * 0.6);
        ctx.quadraticCurveTo(0, b.height * 0.8, b.width * 0.44, b.height * 0.5);
        ctx.lineTo(b.width * 0.52, -8);
        ctx.closePath();
        ctx.fill();
      }

      // Equipped Boat Trinket
      try {
        const equippedTrinket = this.saveSystem?.data?.boatTrinket || 'none';
        if (equippedTrinket && equippedTrinket !== 'none') {
          drawBoatTrinket(ctx, equippedTrinket, vessel, this.waveTimer || 0, b.width, b.height, hullStyle);
        }
      } catch (e) { console.warn('Boat trinket render error:', e); }

      // Companions (rendered relative to boat transform - only if unlocked)
      try {
        if (this.shipsCat && this.saveSystem?.isPetEquipped('cat')) {
          this.shipsCat.render(ctx, vessel, hullStyle, {
            boatY: drawBoatY + effectiveCameraY, surfaceY, angle: b.angle, scale: 1,
          });
          if (this.hoveredCompanion === 'angela') {
            const catPos = this.shipsCat.getPose(vessel, hullStyle);
            ctx.save();
            try {
              ctx.translate(catPos.x - 55, catPos.y - 30);
              ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
              ctx.strokeStyle = '#f59e0b';
              ctx.lineWidth = 1.5;
              const text = '🐱 Angela the Cat';
              ctx.font = 'bold 11px Outfit, sans-serif';
              const tw = ctx.measureText(text).width;
              ctx.beginPath();
              if (typeof ctx.roundRect === 'function') {
                ctx.roundRect(-tw / 2 - 7, -10, tw + 14, 18, 6);
              } else {
                ctx.rect(-tw / 2 - 7, -10, tw + 14, 18);
              }
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#fef3c7';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(text, 0, 0);
            } catch (err) {
              console.warn('Angela tooltip error:', err);
            } finally {
              ctx.restore();
            }
          }
        }
      } catch (e) { console.warn('Cat render error:', e); }

      try {
        if (this.pelican && this.saveSystem?.isPetEquipped('pelican')) {
          this.pelican.render(ctx, vessel, hullStyle);
          if (this.hoveredCompanion === 'evan') {
            const birdPos = this.pelican.getBowspritPosition ? this.pelican.getBowspritPosition(vessel, hullStyle) : { x: 50, y: -20 };
            ctx.save();
            try {
              ctx.translate(birdPos.x + 55, birdPos.y - 32);
              ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 1.5;
              const text = '🦤 Evan the Bird';
              ctx.font = 'bold 11px Outfit, sans-serif';
              const tw = ctx.measureText(text).width;
              ctx.beginPath();
              if (typeof ctx.roundRect === 'function') {
                ctx.roundRect(-tw / 2 - 7, -10, tw + 14, 18, 6);
              } else {
                ctx.rect(-tw / 2 - 7, -10, tw + 14, 18);
              }
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#e0f2fe';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(text, 0, 0);
            } catch (err) {
              console.warn('Evan tooltip error:', err);
            } finally {
              ctx.restore();
            }
          }
        }
      } catch (e) { console.warn('Pelican render error:', e); }

      // 2. Fisherman (flips left or right based on aimDirection)
      ctx.save();
      try {
        const aimDir = this.aimDirection === -1 ? -1 : 1;
        const rig = getVesselRig(vessel, b.width, b.height, hullStyle, aimDir);

        const fX = vesselLayout.anglerPos?.x ?? -2;
        const fY = vesselLayout.anglerPos?.y ?? -12;
        const fScale = Number.isFinite(vesselLayout.anglerScale) ? vesselLayout.anglerScale : 1;

        ctx.save();
        ctx.translate(fX, fY);
        ctx.scale(aimDir * fScale, fScale);
        drawAngler(ctx, this.saveSystem?.data?.appearance, 0, 0, {
          isKnitting: Boolean(this.isAnglerKnitting),
          time: this.waveTimer || 0,
          state: this.fishingState || 'SURFACE_IDLE',
          tension: this.fishingTension || 0,
          isReeling: Boolean(this.isReelingInput),
        });
        ctx.restore();

        if (hullStyle === 'submarine') {
          drawVesselForeground(ctx, vessel, b.width, b.height, this.waveTimer || 0, { skinColor, skinMeta, skinId: rawSkin || 'default', hullStyle, boatColors });
        }

        // The visible rod and world-space line share the same vessel rig (with smooth flex under tension).
        if (!this.isAnglerKnitting) {
          const flexDip = (this.fishingState === 'REELING' ? (4 + (this.fishingTension || 0) * 10 + Math.sin((this.waveTimer || 0) * 10) * 1.8)
            : this.fishingState === 'CASTING' ? 5 : 0);
          drawFishingRod(ctx, rig, this.saveSystem?.getRodSkin?.() || 'classic', {
            flexDip,
            aimDir,
            hullStyle,
            time: this.waveTimer || 0,
          });
        }
      } catch (e) {
        console.warn('Angler render error:', e);
      } finally {
        ctx.restore();
      }
    } catch (renderBoatErr) {
      console.error('Fatal boat render error:', renderBoatErr);
    } finally {
      ctx.restore();
    }

    // Drift items on water surface (rendered in world space, not boat-relative)
    if (this.driftItems && effectiveCameraY <= this.surfaceY + 50) {
      this.driftItems.render(ctx, effectiveCameraY);
    }

    // Alien Saucer Abduction Easter Egg
    if (this.ufoState?.active && effectiveCameraY <= this.surfaceY + 80) {
      renderAlienUfoEvent(ctx, this.ufoState, this.rodTip?.x || this.boat.x, (this.rodTip?.y || this.surfaceY) + 12, effectiveCameraY, this.waveTimer || 0);
    }
  }

  // BULLETPROOF Underwater Background with 7 Ocean Seas
  renderUnderwaterBackground(ctx, cameraY = 0, screenHeight) {
    const topY = Math.max(0, this.surfaceY - cameraY);
    const bottomY = screenHeight;
    if (topY >= bottomY) return;

    const visibleTopM = Math.max(0, (cameraY - this.surfaceY) / this.pixelsPerMeter);
    const visibleBottomM = (cameraY + screenHeight - this.surfaceY) / this.pixelsPerMeter;
    const depthSpan = Math.max(1, visibleBottomM - visibleTopM);

    try {
      const sea = getSeaById(this.currentSeaId) || FANTASY_SEAS[0];
      const grad = ctx.createLinearGradient(0, topY, 0, bottomY);
      grad.addColorStop(0, depthWaterColor(visibleTopM, this.currentSeaId));
      grad.addColorStop(1, depthWaterColor(visibleBottomM, this.currentSeaId));
      ctx.fillStyle = grad;
    } catch (e) {
      ctx.fillStyle = '#0284c7';
    }

    ctx.fillRect(-48, topY - 2, this.worldWidth + 96, bottomY - topY + 64);

    // Subtle atmospheric depth shading as depth increases
    try {
      const midDepthRatio = Math.min(1, Math.max(0, ((visibleTopM + visibleBottomM) * 0.5) / 800));
      const depthWash = ctx.createLinearGradient(0, topY, 0, bottomY);
      depthWash.addColorStop(0, `rgba(2, 6, 23, ${(0.04 + midDepthRatio * 0.14).toFixed(3)})`);
      depthWash.addColorStop(1, `rgba(2, 6, 23, ${(0.16 + midDepthRatio * 0.24).toFixed(3)})`);
      ctx.fillStyle = depthWash;
      ctx.fillRect(-48, topY - 2, this.worldWidth + 96, bottomY - topY + 64);
    } catch (e) {}

    // Undulating rainbow water wash for Sea 7 (Eternal Horizon)
    if (this.currentSeaId === 7) {
      try {
        const t = this.waveTimer || 0;
        const rainbowShift = (t * 30) % 360;
        const waterRainbow = ctx.createLinearGradient(0, topY, this.worldWidth, bottomY);
        waterRainbow.addColorStop(0, `hsla(${rainbowShift}, 85%, 55%, 0.16)`);
        waterRainbow.addColorStop(0.33, `hsla(${(rainbowShift + 60) % 360}, 90%, 60%, 0.14)`);
        waterRainbow.addColorStop(0.66, `hsla(${(rainbowShift + 140) % 360}, 85%, 58%, 0.14)`);
        waterRainbow.addColorStop(1, `hsla(${(rainbowShift + 220) % 360}, 85%, 55%, 0.16)`);
        ctx.fillStyle = waterRainbow;
        ctx.fillRect(-48, topY - 2, this.worldWidth + 96, bottomY - topY + 64);
      } catch (e) {}
    }

    ctx.save();
    ctx.beginPath(); ctx.rect(0, topY, this.worldWidth, bottomY - topY); ctx.clip();

    this.renderAmbientWater(ctx, cameraY, screenHeight);
    drawDepthScenery(ctx, this.currentSeaId, cameraY, this.surfaceY, this.worldWidth, screenHeight, this.causticTimer || 0);

    if (getRealmDepthZone((visibleTopM + visibleBottomM) * .5, this.currentSeaId).index > 0) {
      this.renderUnderwaterStarlight(ctx, cameraY, screenHeight);
    }

    // Mystical Water Atmospheres for Fantasy Realms (Realm 2+)
    if (this.currentSeaId >= 2) {
      this.renderMysticalWaters(ctx, cameraY, screenHeight);
    }

    // Sea 1: Sunlit Caustics & Reef Flora (0 - 45m)
    if (this.currentSeaId === 1) {
      this.renderCaustics(ctx, this.surfaceY - cameraY);
      this.renderSunlitReefFlora(ctx, cameraY, screenHeight);
    }

    // Sea 2: Bioluminescent Expanse Plankton, Flora & Giant Background Titans (45 - 105m)
    if (this.currentSeaId === 2) {
      this.renderBioluminescentPlankton(ctx, cameraY, screenHeight);
      this.renderBioluminescentFlora(ctx, cameraY, screenHeight);
      this.renderBioluminescentTrenchTitans(ctx, cameraY, screenHeight);
    }

    // Sea 3: Astral Shimmerfall Starlight Cascades (105 - 180m)
    if (this.currentSeaId === 3) {
      this.renderAstralStarlightCascades(ctx, cameraY, screenHeight);
    }

    // Sea 4: Forgotten Throne of Atlantis Marble Pillars & Gears (180 - 280m)
    if (this.currentSeaId === 4) {
      this.renderSunkenAtlantisPillars(ctx, cameraY, screenHeight);
    }

    // Sea 5: Divine Aether Sea Sky-Islands & Lilac Winds (280 - 410m)
    if (this.currentSeaId === 5) {
      this.renderAetherSkyIslands(ctx, cameraY, screenHeight);
    }

    // Sea 6: Hellfire Abyss Embers & Volcanic Spire (410 - 530m)
    if (this.currentSeaId === 6) {
      this.renderThermalVentBackground(ctx, cameraY, screenHeight);
    }

    // Sea 7: Eternal Horizon Auroras & Space-Whales (530 - 660m+)
    if (this.currentSeaId === 7) {
      this.renderEldritchVoidWhales(ctx, cameraY, screenHeight);
    }

    ctx.restore();

    // Render Weather Effects: Rain ripples, fog drift, night stars, ashfall & starfall meteors/rings
    worldCycle.renderWeatherEffects(ctx, cameraY, this.worldWidth, screenHeight, this.surfaceY);
    const globalEv = worldCycle.getGlobalEvent?.();
    const displayEvent = globalEv?.active ? globalEv : worldCycle.getWeatherEvent?.(this.currentSeaId);
    drawEventAtmosphere(ctx, displayEvent, worldCycle.timer, this.worldWidth, screenHeight, this.surfaceY, cameraY, this.currentSeaId, { deadCalmMix: worldCycle.deadCalmMix });
    this.optics.drawDepthLight(ctx, this, cameraY, screenHeight);
  }

  renderAmbientWater(ctx, cameraY, screenHeight) {
    const palette = REALM_PROFILES[this.currentSeaId]?.colors || REALM_PROFILES[1].colors;
    const first = Math.floor((cameraY - this.surfaceY) / 230) - 1;
    const last = Math.ceil((cameraY + screenHeight - this.surfaceY) / 230);
    const time = this.causticTimer;
    ctx.save(); ctx.globalAlpha *= .14; ctx.lineWidth = 1.5;
    for (let band = first; band <= last; band++) {
      const y = this.surfaceY + band * 230 - cameraY;
      const x = ((band * 173) % (this.worldWidth + 220) + this.worldWidth + 220) % (this.worldWidth + 220) - 110;
      for (let strand = 0; strand < 3; strand++) {
        const offset = strand * 13;
        ctx.strokeStyle = palette[(band + strand + 10) % palette.length];
        ctx.beginPath(); ctx.moveTo(x - 90, y + offset);
        ctx.bezierCurveTo(x - 30, y - 18 + Math.sin(time + band + strand) * 8 + offset,
          x + 35, y + 18 + Math.cos(time * .8 + band) * 7 + offset, x + 105, y + Math.sin(time + strand) * 5 + offset);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  renderUnderwaterStarlight(ctx, cameraY, screenHeight) {
    const time = this.causticTimer;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let index = 0; index < 4; index++) {
      const period = 8 + index * 1.25;
      const phase = ((time + index * 2.7) % period) / period;
      if (phase > .2) continue;
      const cycle = Math.floor((time + index * 2.7) / period);
      const startX = ((index * 263 + cycle * 127) % (this.worldWidth + 180)) - 90;
      const startY = ((index * 173 + cycle * 97) % (screenHeight + 120)) - 60;
      const progress = phase / .2;
      const x = startX + progress * (150 + index * 25);
      const y = startY + progress * (85 + index * 12);
      const alpha = .75 * (1 - progress * .65);
      ctx.strokeStyle = `rgba(165, 243, 252, ${alpha * 0.25})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 27, y - 17); ctx.lineTo(x, y); ctx.stroke();
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha * .45})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - 27, y - 17); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = `rgba(240, 253, 250, ${alpha})`;
      ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // Mystical Water Visuals (Realm 2+)
  renderMysticalWaters(ctx, cameraY, screenHeight) {
    ctx.save();
    const time = this.causticTimer;
    const profile = REALM_PROFILES[this.currentSeaId] || REALM_PROFILES[2];
    const colors = profile.colors || ['#38bdf8', '#c084fc', '#f43f5e'];

    // 1. Ethereal mystical shimmer ribbons weaving vertically through the water column
    ctx.globalCompositeOperation = 'lighter';
    const ribbonCount = 5;
    for (let r = 0; r < ribbonCount; r++) {
      const xBase = ((r * 240 + Math.sin(time * 0.4 + r) * 60) % (this.worldWidth + 160)) - 80;
      const col = colors[r % colors.length];
      const alpha = 0.06 + Math.sin(time * 0.8 + r * 1.5) * 0.03;

      ctx.save();
      const ribbonWidth = 14 + (r % 3) * 6;
      ctx.beginPath();
      ctx.moveTo(xBase, -40);
      ctx.bezierCurveTo(
        xBase + Math.sin(time * 0.5 + r) * 70,
        screenHeight * 0.33,
        xBase - Math.cos(time * 0.6 + r) * 70,
        screenHeight * 0.66,
        xBase + Math.sin(time * 0.3 + r) * 40,
        screenHeight + 40
      );
      // Soft outer glow ribbon under lighter
      ctx.globalAlpha = Math.max(0.015, alpha * 0.45);
      ctx.strokeStyle = col;
      ctx.lineWidth = ribbonWidth * 2.2;
      ctx.stroke();
      // Vibrant core ribbon
      ctx.globalAlpha = Math.max(0.02, alpha);
      ctx.strokeStyle = col;
      ctx.lineWidth = ribbonWidth;
      ctx.stroke();
      ctx.restore();
    }

    // 2. Realm-specific floating mystical particulate motes (glow motes drifting naturally with the background)
    const moteSpacing = 64;
    const driftY = time * 14;
    const firstMote = Math.floor((cameraY - this.surfaceY - driftY - 40) / moteSpacing);
    const lastMote = Math.floor((cameraY + screenHeight - this.surfaceY - driftY + 40) / moteSpacing);
    for (let m = firstMote; m <= lastMote; m++) {
      const visibility=Math.abs(m)%5 ? 1-worldCycle.godlessMix : 1;
      if (!visibility) continue;
      const mx = (((m * 179 + Math.sin(time * 0.6 + m * 2) * 50 + time * 12) % (this.worldWidth + 100) + (this.worldWidth + 100)) % (this.worldWidth + 100)) - 50;
      const my = this.surfaceY + m * moteSpacing + driftY - cameraY + Math.cos(time * 0.5 + m) * 15;
      if (my < Math.max(0, this.surfaceY - cameraY) - 30 || my > screenHeight + 30) continue;
      const mSize = 1.8 + (Math.abs(m) % 3) * 1.2;
      const mCol = colors[(Math.abs(m) + 1) % colors.length];
      const pulse = visibility*(0.35 + Math.sin(time * 2.2 + m) * 0.25);

      ctx.save();
      // Outer soft glow halo
      ctx.globalAlpha = pulse * 0.4;
      ctx.fillStyle = mCol;
      ctx.beginPath();
      ctx.arc(mx, my, mSize * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Inner luminous mote core
      ctx.globalAlpha = pulse;
      ctx.fillStyle = mCol;
      ctx.beginPath();
      ctx.arc(mx, my, mSize, 0, Math.PI * 2);
      ctx.fill();

      // Delicate ethereal halo ring around some motes
      if (Math.abs(m) % 3 === 0) {
        ctx.strokeStyle = mCol;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(mx, my, mSize * 2.4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // Surface-anchored light fades out with real depth instead of restarting at the camera.
  renderCaustics(ctx, surfaceScreenY) {
    drawSunlitRays(ctx,{surfaceY:surfaceScreenY,width:this.worldWidth,height:this.worldHeight,
      time:this.causticTimer||0,nightMix:worldCycle.getSkyColors().nightMix,weatherMix:worldCycle.weatherMix,
      reduced:!!globalThis.__starlightSettings?.reducedMotion});
  }

  // Layered coastal gardens share the water's clipping and remain behind all game entities.
  renderSunlitReefFlora(ctx, cameraY, screenHeight) {
    drawShoalsGarden(ctx, {cameraY, surfaceY:this.surfaceY, width:this.worldWidth, height:screenHeight,
      time:this.causticTimer||0, reducedMotion:!!globalThis.__starlightSettings?.reducedMotion});
  }

  // Sea 2: Bioluminescent Expanse Luminous Flora, Rooted Gorgonian Fans, Wall Bracket Shelves & Shelf-Rooted Tendrils
  renderBioluminescentFlora(ctx, cameraY, screenHeight) {
    ctx.save();
    const time = this.causticTimer || 0;
    const w = this.worldWidth;

    // Depth clusters in Realm 2: sparse and spread out, well below the surface (50m+ depth)
    const clusterCount = 7;
    for (let c = 0; c < clusterCount; c++) {
      const worldX = ((c * 320 + 90) % (w - 140)) + 70;
      const worldY = this.surfaceY + 750 + (c * 160) % 1050;
      const screenY = worldY - cameraY;
      if (screenY < -130 || screenY > screenHeight + 130) continue;

      // Each background cluster gets its own staggered phase and slightly different sway speed;
      // reduced motion draws the quiet resting pose with no pulsing.
      const motion = floraMotionPhase(time, {
        phase: c * 2.13 + 0.55,
        speed: 0.72 + ((c * 31) % 7) * 0.065,
      });

      ctx.save();
      ctx.translate(worldX, screenY);
      ctx.globalAlpha = 0.44 + (c % 3) * 0.14;

      const floraType = c % 3;
      if (floraType === 0) {
        // Rooted Gorgonian Sea Fan: dark basalt mound -> sturdy tapered trunk -> reticulated fan branches
        drawRootedBase(ctx, {
          type: 'rock',
          x: 0,
          y: 6,
          width: 58,
          height: 16,
          light: '#3e526b',
          mid: '#233145',
          dark: '#101826',
          seed: c + 1.3,
        });

        const isCyan = c % 2 === 0;
        const trunkDark = isCyan ? '#14445e' : '#351b5c';
        const trunkLight = isCyan ? '#2c7ea1' : '#6c3ea6';
        const ribColor = isCyan ? '#42a5c9' : '#8d5bd4';
        const polypColor = isCyan ? '#9ef5ee' : '#e0b3ff';

        const sway = motion.reduced ? 0 : motion.sway * 7.5;
        const crownX = sway * 0.24;
        const crownY = -24;

        // Tapered coral trunk rising out of the rock mound
        ctx.fillStyle = trunkDark;
        ctx.strokeStyle = trunkLight;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-6.5, 1);
        ctx.quadraticCurveTo(-4.2, -12, crownX - 3.6, crownY);
        ctx.lineTo(crownX + 3.6, crownY);
        ctx.quadraticCurveTo(4.2, -12, 6.5, 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Five curved fan ribs radiating from the trunk crown + cross-webbing
        const ribs = [
          { ang: -0.92, len: 34, lit: false },
          { ang: -0.46, len: 44, lit: true },
          { ang: 0.02,  len: 48, lit: false },
          { ang: 0.48,  len: 42, lit: true },
          { ang: 0.90,  len: 32, lit: false },
        ];
        const innerArc = [];
        const outerArc = [];
        ctx.lineCap = 'round';
        for (let i = 0; i < ribs.length; i++) {
          const rb = ribs[i];
          const ex = crownX + Math.sin(rb.ang) * rb.len + sway * (0.7 + (1 - Math.abs(rb.ang) * 0.4) * 0.35);
          const ey = crownY - Math.cos(rb.ang) * rb.len * 0.92;
          const cx = crownX + Math.sin(rb.ang * 0.8) * rb.len * 0.52 + sway * 0.4;
          const cy = crownY - Math.cos(rb.ang * 0.8) * rb.len * 0.50;
          innerArc.push({ x: (crownX + 2 * cx + ex) * 0.25, y: (crownY + 2 * cy + ey) * 0.25 });
          outerArc.push({ x: crownX * 0.06 + cx * 0.36 + ex * 0.58, y: crownY * 0.06 + cy * 0.36 + ey * 0.58 });

          ctx.strokeStyle = trunkLight;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(crownX, crownY + 2);
          ctx.quadraticCurveTo(cx, cy, ex, ey);
          ctx.stroke();

          ctx.strokeStyle = ribColor;
          ctx.lineWidth = 1.0;
          ctx.stroke();

          // A few selectively lit polyps nestled on the branch mid-forks (not circles on every tip)
          if (rb.lit) {
            const p = outerArc[i];
            ctx.save();
            ctx.globalAlpha *= motion.reduced ? 0.85 : 0.65 + 0.35 * motion.pulse;
            ctx.fillStyle = polypColor;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, 2.2, 1.5, rb.ang * 0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
        // Reticulated cross-threads connecting the fan ribs
        ctx.strokeStyle = `${ribColor}88`;
        ctx.lineWidth = 0.85;
        for (const arc of [innerArc, outerArc]) {
          ctx.beginPath();
          arc.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.stroke();
        }
      } else if (floraType === 1) {
        // Wall-Anchored Shelf Bracket Coral: vertical rocky wall column behind scalloped terraced shelves
        const wallSide = c % 2 === 0 ? -1 : 1;
        drawRootedBase(ctx, {
          type: 'ledge',
          x: wallSide * 8,
          y: -16,
          width: 44,
          height: 76,
          light: '#3b4e66',
          mid: '#213044',
          dark: '#0f1825',
          seed: c * 1.9,
        });

        const shelfBase = c % 2 ? '#1f7a68' : '#4a4f96';
        const shelfTop = c % 2 ? '#45b89a' : '#7b82d6';
        const shelfRim = c % 2 ? '#a5f0dc' : '#c9ceff';
        const shelves = [
          { sy: 6,   dir: -wallSide, len: 28, thick: 8.5 },
          { sy: -14, dir: -wallSide, len: 24, thick: 7.5 },
          { sy: -33, dir: -wallSide, len: 19, thick: 6.5 },
          { sy: -4,  dir: wallSide,  len: 16, thick: 6.0 },
        ];
        for (const sh of shelves) {
          const sx0 = wallSide * 2;
          const sx1 = sx0 + sh.dir * sh.len;
          // Shaded ribbed bracket underside anchored into the wall crevice
          ctx.fillStyle = shelfBase;
          ctx.strokeStyle = '#111c2b';
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(sx0, sh.sy + sh.thick);
          ctx.quadraticCurveTo(sx0 + sh.dir * sh.len * 0.45, sh.sy + sh.thick * 0.72, sx1, sh.sy + 1);
          ctx.quadraticCurveTo(sx0 + sh.dir * sh.len * 0.55, sh.sy - sh.thick * 0.55, sx0, sh.sy - 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Scalloped upper plate ledge with fine pale margin
          ctx.fillStyle = shelfTop;
          ctx.beginPath();
          ctx.moveTo(sx0, sh.sy - 2);
          ctx.quadraticCurveTo(sx0 + sh.dir * sh.len * 0.42, sh.sy - sh.thick * 0.75, sx1, sh.sy + 1);
          ctx.quadraticCurveTo(sx0 + sh.dir * sh.len * 0.52, sh.sy + sh.thick * 0.25, sx0, sh.sy + 2.5);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = shelfRim;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(sx0 + sh.dir * 3, sh.sy - 1.2);
          ctx.quadraticCurveTo(sx0 + sh.dir * sh.len * 0.45, sh.sy - sh.thick * 0.58, sx1, sh.sy + 1);
          ctx.stroke();
        }
      } else {
        // Shelf-Rooted Abyssal Tendrils: rugged rock shelf anchoring tapered vines with closed pointed buds
        drawRootedBase(ctx, {
          type: 'ledge',
          x: 0,
          y: 4,
          width: 68,
          height: 22,
          light: '#3a4e66',
          mid: '#1f2e42',
          dark: '#0e1724',
          seed: c * 2.7,
        });

        const tendrils = [
          { bx: -16, h: 62, lean: -0.22, w: 3.6, phase: 0.4 },
          { bx: -5,  h: 80, lean: -0.06, w: 4.2, phase: 1.5 },
          { bx: 6,   h: 74, lean: 0.08,  w: 3.9, phase: 2.6 },
          { bx: 17,  h: 56, lean: 0.24,  w: 3.3, phase: 3.8 },
        ];
        for (const td of tendrils) {
          const localSway = motion.reduced ? 0 : Math.sin(motion.t * 1.15 + td.phase) * 11;
          const localSway2 = motion.reduced ? 0 : Math.cos(motion.t * 1.5 + td.phase) * 5;
          const anchorY = -5;
          const sample = (u) => {
            const bend = u * u * 0.65 + Math.pow(u, 1.5) * 0.35;
            return {
              x: td.bx + td.lean * td.h * u + localSway * bend + localSway2 * Math.sin(u * Math.PI) * 0.35,
              y: anchorY - td.h * u,
            };
          };
          const steps = 10;
          const left = [], right = [];
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const p = sample(u);
            const hw = Math.max(0.65, td.w * Math.pow(1 - u * 0.85, 1.1));
            left.push({ x: p.x - hw, y: p.y });
            right.push({ x: p.x + hw, y: p.y });
          }
          const tip = sample(1);
          const pre = sample(0.86);
          const tipAng = Math.atan2(tip.x - pre.x, -(tip.y - pre.y));

          const tGrad = ctx.createLinearGradient(td.bx, anchorY, tip.x, tip.y);
          tGrad.addColorStop(0, '#0f3f52');
          tGrad.addColorStop(0.6, '#13798c');
          tGrad.addColorStop(1, '#55bfd1');
          ctx.fillStyle = tGrad;
          ctx.strokeStyle = '#0a2b38';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(left[0].x, left[0].y);
          for (let i = 1; i <= steps; i++) ctx.lineTo(left[i].x, left[i].y);
          ctx.lineTo(tip.x, tip.y);
          for (let i = steps; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Small closed pointed photophore bud at tip (no pulsing glow halo)
          ctx.save();
          ctx.translate(tip.x, tip.y);
          ctx.rotate(tipAng);
          ctx.fillStyle = '#a8f0f5';
          ctx.strokeStyle = '#1d697a';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(0, -5.2);
          ctx.quadraticCurveTo(2.8, -1.2, 0, 2.0);
          ctx.quadraticCurveTo(-2.8, -1.2, 0, -5.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.restore();
    }
    ctx.restore();
  }

  // Sea 2: Bioluminescent Expanse Rare Giant Background Behemoths
  // Visual-only, uncatchable, scary & cool deep-sea titans that rarely swim across the trench background
  renderBioluminescentTrenchTitans(ctx, cameraY, screenHeight) {
    const time = this.causticTimer || 0;
    const w = this.worldWidth || 1200;
    const h = screenHeight || 800;

    const titanConfigs = TRENCH_FAUNA;

    for (let tIdx = 0; tIdx < titanConfigs.length; tIdx++) {
      const cfg = titanConfigs[tIdx];
      const pose = backgroundFaunaPose(cfg, time, w, this.surfaceY, cameraY, this.pixelsPerMeter);
      const tx = pose.x, ty = pose.y;

      // Cull if completely off screen
      if (ty < -220 || ty > h + 220 || tx < -450 || tx > w + 450) continue;

      const tPitch = pose.pitch;
      const tScale = cfg.scale;

      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(tPitch);
      ctx.scale(cfg.dir * tScale, tScale);
      if (cfg.type !== 'gulper' && cfg.type !== 'shadow') {
        drawBackgroundFauna(ctx, cfg.type, time, tIdx);
        ctx.restore();
        continue;
      }

      if (cfg.type === 'gulper') {
        // ==========================================
        // TITAN 1: COLOSSAL ABYSSAL GULPER LEVIATHAN
        // ==========================================
        ctx.globalAlpha = 0.38;

        // 1. Massive Cavernous Body Silhouette (Deep Abyssal Indigo/Cyan gradient)
        try {
          const bGrad = ctx.createLinearGradient(-140, -40, 160, 40);
          bGrad.addColorStop(0, '#020617');
          bGrad.addColorStop(0.3, '#0f172a');
          bGrad.addColorStop(0.65, '#082f49');
          bGrad.addColorStop(1, '#0e7490');
          ctx.fillStyle = bGrad;
        } catch (_) {
          ctx.fillStyle = '#082f49';
        }

        // Giant serpentine body undulating into a cavernous gaping gulper jaw
        ctx.beginPath();
        ctx.moveTo(150, -18);
        ctx.quadraticCurveTo(80, -45, -20, -38);
        ctx.quadraticCurveTo(-110, -28, -210, 0);
        ctx.quadraticCurveTo(-120, 32, -30, 36);
        ctx.quadraticCurveTo(60, 52, 140, 30);
        ctx.lineTo(85, -2);
        ctx.closePath();
        ctx.fill();

        // 2. Cavernous Gaping Jaws & Terrifying Needle Pharyngeal Fangs
        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.moveTo(148, -16);
        ctx.quadraticCurveTo(110, -2, 78, -2);
        ctx.quadraticCurveTo(105, 20, 138, 28);
        ctx.closePath();
        ctx.fill();

        // Translucent glowing needle fangs
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.75)';
        ctx.lineWidth = 1.4;
        const upperFangs = [142, 130, 118, 106, 94];
        upperFangs.forEach(fx => {
          ctx.beginPath();
          ctx.moveTo(fx, -14);
          ctx.lineTo(fx - 4, 2);
          ctx.stroke();
        });
        const lowerFangs = [134, 122, 110, 98, 86];
        lowerFangs.forEach(fx => {
          ctx.beginPath();
          ctx.moveTo(fx, 24);
          ctx.lineTo(fx - 3, 10);
          ctx.stroke();
        });

        // 3. Colossal Cranial Illicium Stalk & Glowing Bioluminescent Esca Lantern
        const lureSway = Math.sin(time * 1.8) * 8;
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(110, -32);
        ctx.bezierCurveTo(155, -75, 195, -55 + lureSway, 210, -30 + lureSway);
        ctx.stroke();

        // Glowing Bioluminescent Esca
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        try {
          const escaGlow = ctx.createRadialGradient(210, -30 + lureSway, 2, 210, -30 + lureSway, 32);
          escaGlow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          escaGlow.addColorStop(0.3, 'rgba(34, 211, 238, 0.8)');
          escaGlow.addColorStop(0.7, 'rgba(6, 182, 212, 0.35)');
          escaGlow.addColorStop(1, 'rgba(8, 47, 73, 0)');
          ctx.fillStyle = escaGlow;
        } catch (_) {
          ctx.fillStyle = 'rgba(34, 211, 238, 0.8)';
        }
        ctx.beginPath();
        ctx.arc(210, -30 + lureSway, 32, 0, Math.PI * 2);
        ctx.fill();

        // Esca lantern core bulb
        ctx.fillStyle = '#67e8f9';
        ctx.beginPath();
        ctx.arc(210, -30 + lureSway, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 4. Undulating Ghostly Caudal Flukes & Spiny Dorsal Fin Frills
        const flukeWave = Math.sin(time * 2.4) * 16;
        ctx.fillStyle = 'rgba(6, 182, 212, 0.35)';
        ctx.beginPath();
        ctx.moveTo(-205, 0);
        ctx.quadraticCurveTo(-245, -35 + flukeWave, -270, -45 + flukeWave);
        ctx.quadraticCurveTo(-250, flukeWave * 0.4, -285, flukeWave);
        ctx.quadraticCurveTo(-250, flukeWave * 0.4, -270, 45 + flukeWave);
        ctx.quadraticCurveTo(-245, 35 + flukeWave, -205, 0);
        ctx.closePath();
        ctx.fill();

        // 5. Bioluminescent Spine Photophores & Glowing Skeletal Ribs along flank
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let r = 0; r < 8; r++) {
          const rx = 50 - r * 28;
          const rCurv = Math.sin(time * 1.5 + r * 0.4) * 5;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(rx, -24 + rCurv * 0.5);
          ctx.quadraticCurveTo(rx + 6, 2, rx - 4, 26 + rCurv);
          ctx.stroke();

          // Luminous photophore node on each spine vertex
          ctx.fillStyle = r % 2 === 0 ? '#38bdf8' : '#a855f7';
          ctx.beginPath();
          ctx.arc(rx, -26 + rCurv * 0.5, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Pale, unblinking abyss eye with slit pupil
        ctx.fillStyle = 'rgba(240, 253, 250, 0.85)';
        ctx.beginPath();
        ctx.arc(116, -18, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.ellipse(116, -18, 1.4, 4.2, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

      } else {
        // ==========================================
        // TITAN 2: DREAD UMBRAL SHADOW BEHEMOTH
        // ==========================================
        ctx.globalAlpha = 0.36;

        // 1. Chitinous Armored Abyssal Serpent Body
        try {
          const sGrad = ctx.createLinearGradient(-160, -35, 170, 35);
          sGrad.addColorStop(0, '#020617');
          sGrad.addColorStop(0.35, '#1e1b4b');
          sGrad.addColorStop(0.7, '#312e81');
          sGrad.addColorStop(1, '#4c1d95');
          ctx.fillStyle = sGrad;
        } catch (_) {
          ctx.fillStyle = '#1e1b4b';
        }

        ctx.beginPath();
        ctx.moveTo(170, 0);
        ctx.quadraticCurveTo(110, -32, 20, -30);
        ctx.quadraticCurveTo(-80, -26, -220, 0);
        ctx.quadraticCurveTo(-110, 24, 0, 28);
        ctx.quadraticCurveTo(90, 28, 170, 0);
        ctx.closePath();
        ctx.fill();

        // 2. Chitinous Armored Dorsal Scutes / Spikes
        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.65)';
        ctx.lineWidth = 1.4;
        for (let sp = 0; sp < 7; sp++) {
          const spx = 120 - sp * 38;
          ctx.beginPath();
          ctx.moveTo(spx - 12, -26);
          ctx.lineTo(spx, -44 - (sp % 2) * 8);
          ctx.lineTo(spx + 10, -24);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // 3. Terrifying Multi-Tiered Predatory Eye Clusters
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const eyeCluster = [
          { x: 145, y: -8, r: 4.2, col: '#f43f5e' },
          { x: 154, y: -4, r: 3.4, col: '#fb7185' },
          { x: 140, y: -2, r: 2.8, col: '#a855f7' },
          { x: 148, y: 4, r: 3.6, col: '#e11d48' },
        ];
        eyeCluster.forEach(eye => {
          ctx.fillStyle = eye.col;
          ctx.beginPath();
          ctx.arc(eye.x, eye.y, eye.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // 4. Undulating Luminous Sensory Barbel Whisker Tendrils trailing from jaw
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.6)';
        ctx.lineWidth = 2.0;
        for (let barbel = 0; barbel < 3; barbel++) {
          const bWave = Math.sin(time * 2.5 + barbel * 1.2) * 14;
          ctx.beginPath();
          ctx.moveTo(135 - barbel * 14, 18);
          ctx.bezierCurveTo(70, 48 + bWave, -20, 68 - bWave, -90, 85 + bWave * 0.8);
          ctx.stroke();
        }

        // 5. Ventral Luminous Photophore Dots (Bioluminescent Expanse Lantern Constellation)
        for (let vp = 0; vp < 9; vp++) {
          const vpx = 120 - vp * 34;
          const vpy = 18 + Math.sin(time * 1.2 + vp * 0.5) * 4;
          ctx.fillStyle = vp % 2 === 0 ? '#22d3ee' : '#c084fc';
          ctx.beginPath();
          ctx.arc(vpx, vpy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();
    }
  }

  // Sea 2: Bioluminescent Expanse Plankton & Jellies
  renderBioluminescentPlankton(ctx, cameraY, screenHeight) {
    ctx.save();
    const time = this.causticTimer;
    ctx.globalCompositeOperation = 'lighter';
    for (let ribbon = 0; ribbon < 6; ribbon++) {
      const x = ((ribbon * 197 + Math.sin(time * .22 + ribbon) * 70) % (this.worldWidth + 100) + this.worldWidth + 100) % (this.worldWidth + 100) - 50;
      const hue = ribbon % 2 ? '91, 141, 255' : '83, 255, 218';
      const baseAlpha = .09 + (Math.sin(time * .5 + ribbon) + 1) * .035;
      const coreWidth = 10 + ribbon % 3 * 5;
      ctx.beginPath();
      ctx.moveTo(x, this.surfaceY - cameraY + 20);
      ctx.bezierCurveTo(x - 80, screenHeight * .32, x + 95, screenHeight * .62, x + Math.sin(time * .3 + ribbon) * 40, screenHeight + 40);

      // Outer soft glow stroke under lighter
      ctx.globalAlpha = baseAlpha * 0.45;
      ctx.strokeStyle = `rgba(${hue}, .5)`;
      ctx.lineWidth = coreWidth * 2.4;
      ctx.stroke();

      // Vibrant core ribbon stroke
      ctx.globalAlpha = baseAlpha;
      ctx.strokeStyle = `rgba(${hue}, .85)`;
      ctx.lineWidth = coreWidth;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const spacing = 48;
    const drift = time * 8;
    const first = Math.floor((cameraY - this.surfaceY - drift - 20) / spacing);
    const last = Math.floor((cameraY + screenHeight - this.surfaceY - drift + 20) / spacing);
    for (let i = first; i <= last; i++) {
      const px = (((i * 137 + time * 12) % Math.max(1, this.worldWidth - 40) + Math.max(1, this.worldWidth - 40)) % Math.max(1, this.worldWidth - 40)) + 20;
      const py = this.surfaceY + 20 + i * spacing + drift - cameraY;
      if (py < Math.max(0, this.surfaceY - cameraY) || py > screenHeight) continue;

      const pulse = 0.4 + Math.sin(time * 3 + i) * 0.4;
      const isCyan = i % 2 === 0;
      const rad = 2.5 + Math.sin(time + i) * 1.0;

      // Outer glowing halo (replaces costly Gaussian blur)
      ctx.fillStyle = isCyan ? `rgba(56, 189, 248, ${pulse * 0.35})` : `rgba(168, 85, 247, ${pulse * 0.35})`;
      ctx.beginPath();
      ctx.arc(px, py, rad * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Radiant incandescent core
      ctx.fillStyle = isCyan ? `rgba(224, 242, 254, ${pulse * 0.85})` : `rgba(243, 232, 255, ${pulse * 0.85})`;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();

      if (i % 5 === 0) {
        ctx.globalAlpha = .24 + pulse * .18;
        ctx.strokeStyle = isCyan ? '#67e8f9' : '#d8b4fe';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px, py + 5);
        ctx.bezierCurveTo(px - 12, py + 17, px + 12, py + 24, px + Math.sin(time + i) * 7, py + 36);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  // Sea 3: Astral Shimmerfall Starlight Cascades & Celestial Constellations
  renderAstralStarlightCascades(ctx, cameraY, screenHeight) {
    ctx.save();
    const time = this.causticTimer * 1.5;
    const spacing = 40;
    const drift = time * 45;
    const first = Math.floor((cameraY - this.surfaceY - drift - 20) / spacing);
    const last = Math.floor((cameraY + screenHeight - this.surfaceY - drift + 20) / spacing);
    for (let i = first; i <= last; i++) {
      const span = this.worldWidth + 100;
      const driftX = ((i * 179 + time * 25) % span + span) % span - 50;
      const driftY = this.surfaceY + 20 + i * spacing + drift - cameraY;
      if (driftY < Math.max(18, this.surfaceY - cameraY + 18) || driftY > screenHeight) continue;

      const alpha = 0.35 + Math.sin(time * 2 + i) * 0.35;
      const size = 3 + i % 4 * 1.2;

      // Faceted crystal star shard
      ctx.save(); ctx.translate(driftX, driftY); ctx.rotate(time * .45 + i * .8);
      const shard = ctx.createLinearGradient(0, -size * 1.5, 0, size * 1.5);
      shard.addColorStop(0, `rgba(255,255,255,${alpha})`);
      shard.addColorStop(.45, `rgba(191,219,254,${alpha * .85})`);
      shard.addColorStop(1, `rgba(192,132,252,${alpha * .4})`);
      ctx.fillStyle = shard; ctx.strokeStyle = `rgba(224,231,255,${alpha})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -size * 1.65); ctx.lineTo(size, size * .9); ctx.lineTo(0, size * .45); ctx.lineTo(-size, size * 1.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Glowing star core (world-anchored Y satisfies camera tests)
      ctx.globalAlpha = alpha * 0.25; ctx.fillStyle = '#c4b5fd';
      ctx.beginPath(); ctx.arc(driftX, driftY, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = alpha; ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(driftX, driftY, 1.4, 0, Math.PI * 2); ctx.fill();

      // Sparkling 4-point star glint for bright stars
      if (i % 2 === 0) {
        ctx.strokeStyle = `rgba(248, 250, 252, ${alpha * 0.6})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(driftX - 3.5, driftY); ctx.lineTo(driftX + 3.5, driftY);
        ctx.moveTo(driftX, driftY - 3.5); ctx.lineTo(driftX, driftY + 3.5);
        ctx.stroke();
      }

      // Constellation connecting filament with neighboring star node
      if (i % 3 === 0) {
        const partnerX = ((driftX + 38) % span + span) % span - 50;
        const partnerY = driftY + 18;
        ctx.strokeStyle = `rgba(199, 210, 254, ${alpha * 0.38})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(driftX, driftY);
        ctx.lineTo(partnerX, partnerY);
        ctx.stroke();
        ctx.fillStyle = '#e0e7ff';
        ctx.beginPath(); ctx.arc(partnerX, partnerY, 1.1, 0, Math.PI * 2); ctx.fill();
      }

      // Shooting star comet streaks
      if (i % 5 === 0) {
        const trailLen = 22 + (i % 4) * 6;
        ctx.strokeStyle = `rgba(167, 139, 250, ${alpha * 0.45})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(driftX - 3, driftY - 3);
        ctx.lineTo(driftX - trailLen * 0.7, driftY - trailLen);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Sea 4: Forgotten Throne of Atlantis Marble Pillars & Ancient Gilded Gears
  renderSunkenAtlantisPillars(ctx, cameraY, screenHeight) {
    // Ruins belong to a fixed world depth, independent of the moving camera.
    const basePillarY = this.surfaceY + 60 * this.pixelsPerMeter - cameraY;

    if (basePillarY < -300 || basePillarY > screenHeight + 300) return;

    ctx.save();
    // Marble Pillar 1 (Left flank)
    ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
    ctx.fillRect(80, basePillarY - 180, 28, 180);
    // Fluted lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2;
    for (let fl = 0; fl < 4; fl++) {
      ctx.beginPath();
      ctx.moveTo(85 + fl * 6, basePillarY - 180);
      ctx.lineTo(85 + fl * 6, basePillarY);
      ctx.stroke();
    }
    // Capital & base
    ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
    ctx.fillRect(72, basePillarY - 192, 44, 12);
    ctx.fillRect(72, basePillarY, 44, 14);

    const p2X = this.worldWidth - 120;
    ctx.globalAlpha = .72; ctx.strokeStyle = 'rgba(116, 232, 216, .5)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(116, basePillarY - 24);
    ctx.bezierCurveTo(this.worldWidth * .28, basePillarY - 170, this.worldWidth * .68, basePillarY - 170, p2X, basePillarY - 24); ctx.stroke();
    for (let tower = 0; tower < 7; tower++) {
      const tx = 80 + tower * (this.worldWidth - 160) / 6;
      const towerHeight = 65 + (tower % 3) * 24;
      ctx.fillStyle = tower % 2 ? 'rgba(39, 105, 112, .34)' : 'rgba(69, 111, 126, .3)';
      ctx.fillRect(tx, basePillarY - towerHeight, 24, towerHeight + 35);
      ctx.fillStyle = tower % 2 ? '#f6d994' : '#8cf2e0';
      for (let window = 0; window < 3; window++) {
        ctx.globalAlpha = .35 + .2 * Math.sin(this.causticTimer + tower + window);
        ctx.fillRect(tx + 6 + (window % 2) * 8, basePillarY - towerHeight + 13 + window * 19, 4, 8);
      }
    }

    // Marble Pillar 2 (Right flank)
    ctx.fillStyle = 'rgba(226, 232, 240, 0.4)';
    ctx.fillRect(p2X, basePillarY - 150, 26, 150);
    for (let fl = 0; fl < 4; fl++) {
      ctx.beginPath();
      ctx.moveTo(p2X + 5 + fl * 5, basePillarY - 150);
      ctx.lineTo(p2X + 5 + fl * 5, basePillarY);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(203, 213, 225, 0.5)';
    ctx.fillRect(p2X - 8, basePillarY - 162, 42, 12);
    ctx.fillRect(p2X - 8, basePillarY, 42, 14);

    // Sunken antique gear silhouette
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.4)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(p2X - 35, basePillarY - 20, 22, 0, Math.PI * 2);
    ctx.stroke();

    // Unique Atlantean Water Flow & Hydrodynamic Current Visuals
    const time = this.causticTimer || 0;
    const w = this.worldWidth;

    // 1. Laminar Aqueduct Surge Streams (flowing between pillars and through arches)
    for (let f = 0; f < 3; f++) {
      const flowY = basePillarY - 140 + f * 55;
      const flowAlpha = 0.28 + 0.12 * Math.sin(time * 2 + f);
      ctx.strokeStyle = f % 2 === 0 ? `rgba(45, 212, 191, ${flowAlpha})` : `rgba(56, 189, 248, ${flowAlpha})`;
      ctx.lineWidth = 3.5 - f * 0.5;
      ctx.lineCap = 'round';

      // Undulating current ribbon
      ctx.beginPath();
      ctx.moveTo(30, flowY + Math.sin(time * 2.2) * 8);
      ctx.bezierCurveTo(
        w * 0.3, flowY - 25 + Math.sin(time * 2.5 + f) * 12,
        w * 0.7, flowY + 25 + Math.cos(time * 2.5 + f) * 12,
        w - 30, flowY + Math.sin(time * 2.2 + 2) * 8
      );
      ctx.stroke();

      // Dashed rapid current streamlines with forward drift
      ctx.setLineDash([16, 26]);
      ctx.lineDashOffset = -time * (60 + f * 20);
      ctx.strokeStyle = `rgba(224, 242, 254, ${flowAlpha * 0.75})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 2. Swirling Hydrodynamic Eddies / Vortices near archways and antique cogs
    const eddyPositions = [
      { x: 180, y: basePillarY - 80, r: 18, dir: 1 },
      { x: p2X - 50, y: basePillarY - 45, r: 24, dir: -1 },
      { x: w * 0.52, y: basePillarY - 120, r: 22, dir: 1 },
    ];
    for (const eddy of eddyPositions) {
      ctx.save();
      ctx.translate(eddy.x, eddy.y);
      const eddyAngle = time * 2.2 * eddy.dir;
      ctx.rotate(eddyAngle);
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.32)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 2.5; a += 0.35) {
        const rad = (a / (Math.PI * 2.5)) * eddy.r;
        const ex = Math.cos(a) * rad;
        const ey = Math.sin(a) * rad;
        if (a === 0) ctx.moveTo(ex, ey);
        else ctx.lineTo(ex, ey);
      }
      ctx.stroke();

      // Trailing hydro-sparkle in eddy center
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(Math.cos(time * 3) * 6, Math.sin(time * 3) * 6, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // Sea 5: Divine Aether Sea Clouds & Sky-Islands
  renderAetherSkyIslands(ctx, cameraY, screenHeight) {
    // These islands sit in the world, never pinned to a screen corner.
    const aetherDrawY = this.surfaceY + 85 * this.pixelsPerMeter - cameraY;

    if (aetherDrawY < -200 || aetherDrawY > screenHeight + 200) return;

    ctx.save();
    const time = this.causticTimer;

    // Mystical ambient aether ribbon stream (soft translucent horizontal gradient)
    try {
      const streamGrad = ctx.createLinearGradient(0, aetherDrawY - 90, 0, aetherDrawY + 110);
      streamGrad.addColorStop(0, 'rgba(192, 132, 252, 0)');
      streamGrad.addColorStop(0.35, 'rgba(192, 132, 252, 0.12)');
      streamGrad.addColorStop(0.65, 'rgba(125, 211, 252, 0.12)');
      streamGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = streamGrad;
      ctx.fillRect(0, aetherDrawY - 90, this.worldWidth, 200);
    } catch (e) {}

    // Floating sky island silhouette (Left) - exactly 1st moveTo
    ctx.fillStyle = 'rgba(76, 29, 149, 0.52)';
    ctx.beginPath();
    ctx.moveTo(60, aetherDrawY);
    ctx.quadraticCurveTo(140, aetherDrawY - 30, 220, aetherDrawY);
    ctx.lineTo(190, aetherDrawY + 45);
    ctx.quadraticCurveTo(140, aetherDrawY + 80, 90, aetherDrawY + 45);
    ctx.closePath();
    ctx.fill();

    // Floating sky island silhouette (Right) - exactly 2nd moveTo
    const isle2X = this.worldWidth - 240;
    ctx.fillStyle = 'rgba(125, 157, 205, 0.42)';
    ctx.beginPath();
    ctx.moveTo(isle2X, aetherDrawY - 40);
    ctx.quadraticCurveTo(isle2X + 70, aetherDrawY - 65, isle2X + 150, aetherDrawY - 40);
    ctx.lineTo(isle2X + 125, aetherDrawY);
    ctx.quadraticCurveTo(isle2X + 70, aetherDrawY + 30, isle2X + 25, aetherDrawY);
    ctx.closePath();
    ctx.fill();

    // Island 1 Lush Cloudmoss Cap & Hanging Misty Veils
    ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
    ctx.beginPath();
    ctx.ellipse(140, aetherDrawY - 14, 65, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Island 2 Ethereal Amethyst Spire Cap
    ctx.fillStyle = 'rgba(232, 121, 249, 0.3)';
    ctx.beginPath();
    ctx.ellipse(isle2X + 75, aetherDrawY - 50, 55, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mystical Lilac & Cyan Floating Aether Wind Motes & Celestial Runic Sparks
    for (let w = 0; w < 16; w++) {
      const wx = ((w * 85 + time * 32) % (this.worldWidth + 60)) - 30;
      const wy = (aetherDrawY - 60 + Math.sin(time * 2 + w) * 42);
      const isCyan = w % 2 === 0;
      const moteRadius = 1.8 + (w % 3) * 0.8;
      ctx.fillStyle = isCyan ? 'rgba(125, 211, 252, 0.55)' : 'rgba(240, 171, 252, 0.55)';
      ctx.beginPath();
      ctx.arc(wx, wy, moteRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Sea 6: Hellfire Abyss Deep Ambient Thermal Heat & Vents
  renderThermalVentBackground(ctx, cameraY, screenHeight) {
    drawCalderaThermalVents(ctx,this.worldWidth,this.surfaceY,cameraY,screenHeight,this.causticTimer);
  }

  // Sea 7: Eternal Horizon Auroras, Cosmic Nebulas & Gliding Space-Whales
  renderEldritchVoidWhales(ctx, cameraY, screenHeight) {
    const seaStartY = Math.max(this.surfaceY, cameraY - 120);
    const voidY = seaStartY - cameraY;
    const w = this.worldWidth || 1200;

    ctx.save();
    const time = this.causticTimer * 0.75;
    const t = this.waveTimer || 0;

    // 1. Vast Deep-Space Chrono Void Rift Circles & Swirling Nebular Veils (Rare apparition)
    for (let rift = 0; rift < 3; rift++) {
      // Rare apparition cycle: each circle anomaly appears rarely on a long cycle and fades out smoothly
      const riftCycle = 80;
      const riftPhase = ((t + rift * 27) % riftCycle);
      let riftVisibility = 0;
      if (riftPhase < 58) {
        riftVisibility = 0; // Dormant / invisible for 58s
      } else if (riftPhase < 63) {
        riftVisibility = (riftPhase - 58) / 5; // Gentle fade in over 5s
      } else if (riftPhase < 72) {
        riftVisibility = 1.0; // Shimmers in the cosmic void for 9s
      } else {
        riftVisibility = (80 - riftPhase) / 8; // Fades out smoothly over 8s
      }

      if (riftVisibility <= 0.005) continue;

      const rx = ((rift * (w * 0.42) + Math.sin(time * 0.4 + rift * 1.5) * 60) % (w + 260) + w + 260) % (w + 260) - 130;
      const ry = voidY + 80 + rift * 190;
      try {
        const riftGrad = ctx.createRadialGradient(rx + 90, ry + 120, 20, rx + 90, ry + 120, 260);
        const hue = (t * 22 + rift * 70) % 360;
        riftGrad.addColorStop(0, `hsla(${hue}, 85%, 65%, ${0.16 * riftVisibility})`);
        riftGrad.addColorStop(0.35, `hsla(${(hue + 55) % 360}, 90%, 55%, ${0.11 * riftVisibility})`);
        riftGrad.addColorStop(0.7, `hsla(${(hue + 120) % 360}, 80%, 40%, ${0.06 * riftVisibility})`);
        riftGrad.addColorStop(1, 'rgba(3, 7, 18, 0)');
        ctx.fillStyle = riftGrad;
        ctx.beginPath();
        ctx.ellipse(rx + 90, ry + 120, 240, 160, Math.sin(time * 0.3 + rift) * 0.25, 0, Math.PI * 2);
        ctx.fill();
      } catch (e) {}
    }

    // 2. Weaving Iridescent Aurora Ribbons through the abyss
    for (let a = 0; a < 4; a++) {
      const aX = ((a * 290 + Math.sin(time * 0.8 + a) * 70) % (w + 240) + w + 240) % (w + 240) - 120;
      const aGrad = ctx.createLinearGradient(aX, voidY, aX + 220, voidY + screenHeight);
      const aHue = (t * 30 + a * 65) % 360;
      aGrad.addColorStop(0, `hsla(${aHue}, 90%, 70%, 0.14)`);
      aGrad.addColorStop(0.4, `hsla(${(aHue + 60) % 360}, 95%, 65%, 0.12)`);
      aGrad.addColorStop(0.75, `hsla(${(aHue + 130) % 360}, 85%, 55%, 0.08)`);
      aGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = aGrad;
      ctx.beginPath();
      ctx.moveTo(aX, voidY);
      ctx.bezierCurveTo(
        aX + 90 + Math.sin(time + a) * 50, voidY + screenHeight * 0.35,
        aX - 50 + Math.cos(time * 1.2 + a) * 60, voidY + screenHeight * 0.7,
        aX + 80, voidY + screenHeight
      );
      ctx.lineTo(aX + 180, voidY + screenHeight);
      ctx.bezierCurveTo(
        aX + 60 + Math.cos(time * 1.2 + a) * 60, voidY + screenHeight * 0.7,
        aX + 190 + Math.sin(time + a) * 50, voidY + screenHeight * 0.35,
        aX + 140, voidY
      );
      ctx.closePath();
      ctx.fill();
    }

    // 3. Rare, Majestic Background Celestial Space-Whales gracefully gliding forward through the deep cosmos
    const h = screenHeight || 800;
    const whaleConfigs = VOID_FAUNA;
    for (let wIdx = 0; wIdx < whaleConfigs.length; wIdx++) {
      const cfg = whaleConfigs[wIdx];
      // Snout is drawn at +125 (right) and tail flukes at -155 (left).
      // When dir === 1 (entering from left, moving right), scale(+wScale, wScale) so snout leads forward (+X).
      // When dir === -1 (entering from right, moving left), scale(-wScale, wScale) so snout leads forward (-X).
      const pose = backgroundFaunaPose(cfg, time, w, this.surfaceY, cameraY, this.pixelsPerMeter);
      const wx = pose.x, wy = pose.y;
      if (wy < -260 || wy > h + 260 || wx < -450 || wx > w + 450) continue;
      const wPitch = pose.pitch;
      const wScale = cfg.scale;

      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(wPitch);
      ctx.scale(cfg.dir * wScale, wScale);
      if (cfg.type !== 'whale') {
        drawBackgroundFauna(ctx, cfg.type, time, wIdx);
        ctx.restore();
        continue;
      }
      ctx.globalAlpha = 0.28;

      // Whale Body Silhouette (deep cosmic indigo with bioluminescent constellation)
      const wGrad = ctx.createLinearGradient(-110, -25, 110, 25);
      wGrad.addColorStop(0, '#0369a1');
      wGrad.addColorStop(0.35, '#38bdf8');
      wGrad.addColorStop(0.7, '#818cf8');
      wGrad.addColorStop(1, '#c084fc');
      ctx.fillStyle = wGrad;

      // Smooth whale body (tail at -115, snout at +125)
      ctx.beginPath();
      ctx.moveTo(-115, 0); // Tail junction
      ctx.quadraticCurveTo(-60, -32, 40, -30); // Dorsal curve
      ctx.quadraticCurveTo(110, -24, 125, 0); // Rostrum / snout (leading forward)
      ctx.quadraticCurveTo(110, 28, 40, 26); // Ventral jaw / throat
      ctx.quadraticCurveTo(-50, 24, -115, 0); // Belly to fluke
      ctx.closePath();
      ctx.fill();

      // Tail flukes undulating
      const flukeWave = Math.sin(time * 2.2 + wIdx) * 12;
      ctx.beginPath();
      ctx.moveTo(-115, 0);
      ctx.lineTo(-145, -26 + flukeWave);
      ctx.quadraticCurveTo(-132, flukeWave * 0.5, -155, 0 + flukeWave);
      ctx.quadraticCurveTo(-132, flukeWave * 0.5, -145, 26 + flukeWave);
      ctx.closePath();
      ctx.fill();

      // Pectoral fin wing
      ctx.beginPath();
      ctx.moveTo(25, 12);
      ctx.quadraticCurveTo(0, 48, -42, 54);
      ctx.quadraticCurveTo(5, 28, 32, 10);
      ctx.closePath();
      ctx.fill();

      // Starlight constellation line along whale flank
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 4]);
      const starNodes = [
        { x: -95, y: -2 },
        { x: -55, y: -6 },
        { x: -10, y: -8 },
        { x: 35, y: -5 },
        { x: 80, y: -2 },
        { x: 105, y: -6 }
      ];
      ctx.beginPath();
      ctx.moveTo(starNodes[0].x, starNodes[0].y);
      for (let s = 1; s < starNodes.length; s++) {
        ctx.lineTo(starNodes[s].x, starNodes[s].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Constellation star diamond glints
      for (let s = 0; s < starNodes.length; s++) {
        const node = starNodes[s];
        const sHue = (t * 60 + s * 55) % 360;
        ctx.fillStyle = `hsl(${sHue}, 100%, 85%)`;
        ctx.beginPath();
        const sSize = 2.4 + Math.sin(time * 3 + s) * 0.8;
        ctx.arc(node.x, node.y, sSize, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.restore();
    }

    // 4. Drifting stardust motes in the cosmic void abyss
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let d = 0; d < 12; d++) {
      const dx = ((d * 187 + Math.sin(time * 0.5 + d) * 40) % (w + 80) + w + 80) % (w + 80) - 40;
      const dy = voidY + 40 + ((d * 73 + time * 14) % (screenHeight - 80));
      const dHue = (t * 50 + d * 45) % 360;
      const dAlpha = 0.25 + 0.2 * Math.sin(time * 1.5 + d);
      ctx.fillStyle = `hsla(${dHue}, 100%, 80%, ${dAlpha})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 1.8 + Math.sin(time + d) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  renderAbyssalDarkness(ctx, cameraY, screenHeight, hook) {
    const crystals = this.caverns?.region?.crystals || [];
    const insideCave = Boolean(this.caverns?.region && hook.y >= this.caverns.region.topY && hook.y <= this.caverns.region.bottomY);
    const depthMeters = hook.depthMeters;
    if (depthMeters < 130 && !insideCave) return;

    // Softened darkness so deep waters remain visible and atmospheric
    const baseDarkness = depthMeters >= 130 ? Math.min(0.52, (depthMeters - 130) / 280) : 0;
    const darknessAlpha = insideCave ? Math.max(baseDarkness, 0.48) : baseDarkness;
    const hookDrawY = hook.y - cameraY;

    // Highlight fish illuminated near glowing cave crystals before the darkness overlay
    if (crystals.length > 0 && Array.isArray(this.entities?.fish)) {
      for (const fish of this.entities.fish) {
        const fy = fish.y - cameraY;
        if (fy < -80 || fy > screenHeight + 80) continue;
        let litBy = null;
        for (let i = 0; i < crystals.length; i++) {
          const cr = crystals[i];
          const dx = fish.x - cr.x, dy = fish.y - cr.y;
          const r = cr.radius;
          if (dx * dx + dy * dy <= r * r) { litBy = cr; break; }
        }
        if (litBy) {
          const r = 36 * (fish.scale || 1);
          const bloom = ctx.createRadialGradient(fish.x, fy, 4, fish.x, fy, r);
          bloom.addColorStop(0, `${litBy.color || '#67e8f9'}44`);
          bloom.addColorStop(1, `${litBy.color || '#67e8f9'}00`);
          ctx.fillStyle = bloom;
          ctx.beginPath(); ctx.arc(fish.x, fy, r, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    ctx.save();
    try {
      const hookX = Number.isFinite(hook?.x) ? hook.x : (this.worldWidth || 1200) * 0.5;
      const safeHookY = Number.isFinite(hookDrawY) ? hookDrawY : screenHeight * 0.5;
      const lanternRadius = Math.max(160, (hook.lanternRadius || 80) * 1.8);
      const grad = ctx.createRadialGradient(
        hookX,
        safeHookY,
        lanternRadius * 0.15,
        hookX,
        safeHookY,
        lanternRadius
      );
      const outerTint = this.currentSeaId === 6 ? `rgba(24, 6, 10, ${darknessAlpha})` : `rgba(4, 10, 30, ${darknessAlpha})`;
      const midTint = this.currentSeaId === 6 ? `rgba(32, 10, 14, ${darknessAlpha * 0.4})` : `rgba(6, 14, 38, ${darknessAlpha * 0.4})`;
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(0.85, midTint);
      grad.addColorStop(1, outerTint);

      ctx.fillStyle = grad;
      ctx.fillRect(-48, -48, this.worldWidth + 96, screenHeight + 96);

      // Punch warm/cool crystalline light pools around glowing cavern crystals
      ctx.globalCompositeOperation = 'lighter';
      for (const cr of crystals) {
        const cy = cr.y - cameraY;
        if (cy < -cr.radius || cy > screenHeight + cr.radius) continue;
        const cGlow = ctx.createRadialGradient(cr.x, cy, 4, cr.x, cy, cr.radius);
        cGlow.addColorStop(0, `${cr.color || '#67e8f9'}55`);
        cGlow.addColorStop(0.55, `${cr.color || '#67e8f9'}22`);
        cGlow.addColorStop(1, `${cr.color || '#67e8f9'}00`);
        ctx.fillStyle = cGlow;
        ctx.beginPath(); ctx.arc(cr.x, cy, cr.radius, 0, Math.PI * 2); ctx.fill();
      }
    } catch (e) {}
    ctx.restore();
  }

  renderAimingTrajectory(ctx, startX, startY, mouseX, mouseY, cameraY = 0, rodTier = null) {
    const boatX = Number.isFinite(this.boat?.x) ? this.boat.x : startX;
    const boatDx = mouseX - boatX;
    if (Math.abs(boatDx) > 10) {
      this.setAimDirection(boatDx < 0 ? -1 : 1);
    }
    const dir = this.aimDirection === -1 ? -1 : 1;
    this.updateRodTip();
    startX = this.rodTip.x;
    startY = this.rodTip.y;

    const drawStartY = startY - cameraY;
    const drawMouseY = mouseY - cameraY;

    const dx = mouseX - startX;
    const dy = drawMouseY - drawStartY;
    const castDx = Math.max(14, dir * dx);

    const dist = Math.sqrt(castDx * castDx + dy * dy);
    const minPower = 120;
    const maxPower = 340;
    const castRange = rodTier ? rodTier.castRange : 1.0;
    const power = Math.min(maxPower * castRange, Math.max(minPower, dist * 1.35));

    const angle = Math.atan2(Math.max(-50, dy), castDx);
    const vx = dir * Math.cos(angle) * power;
    const vy = Math.sin(angle) * power - 45;

    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);

    let simX = startX;
    let simY = startY;
    let simVx = vx;
    let simVy = vy;
    const dt = 0.035;

    ctx.beginPath();
    ctx.moveTo(simX, simY - cameraY);

    for (let step = 0; step < 26; step++) {
      simVy += 650 * dt;
      simX += simVx * dt;
      simY += simVy * dt;

      ctx.lineTo(simX, simY - cameraY);
      if (simY >= this.surfaceY) break;
    }
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.restore();
  }
}
