import {drawDominionAura} from '../rendering/DominionArtwork.js';
import {COSMETICS} from '../../functions/shared/GemShopCatalog.js';
import {drawCosmeticMoment,drawLineParticles} from '../rendering/CosmeticEffects.js';
import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';
import { soundManager } from '../audio/SoundManager.js';
import {awakenAncientTreasure,createCatchEcho,echoLandedHaul,hasSevenfoldDominion} from '../systems/EndgameUpgrades.js';
import {realmPerkBonuses} from '../systems/RealmMastery.js';
import {
  EQUIPMENT_BALANCE,
  computeCollisionFishLossChance,
  computeDiveComboMultiplier,
} from '../data/BalanceConfig.js';
import { premiumLook, drawPremiumHook, drawFishingEffect } from '../rendering/GemShopArt.js';

export class Hook {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.targetX = 0;

    this.state = 'SURFACE_IDLE'; // 'SURFACE_IDLE' | 'CASTING' | 'DESCENDING' | 'REELING' | 'SURFACED'
    this.depthMeters = 0;
    this.maxDepthReachedThisDive = 0;

    // Upgraded stats
    this.maxDepthMeters = 40;
    this.capacity = 3;
    this.reelSpeed = 1.0;
    this.agility = 1.0;
    this.lanternRadius = 50;
    this.sonarLevel = 'None';
    this.shields = 0;
    this.initialShields = 0;

    // Caught items
    this.caughtItems = [];
    this.diveCombo = 0;
    this.cleanCatchStreak = 0;
    this.tookDamage = false;

    // Previous position for continuous collision sweep
    this.prevX = 0;
    this.prevY = 0;

    // Visuals & animation
    this.tiltAngle = 0;
    this.sonarTimer = 0;
    this.sonarPulseRadius = 0;
    this.bubbleTimer = 0;

    // Tension & Durability mechanics
    this.tension = 0;
    this.maxTension = 100;

    // Instant bite readiness - can hook fish immediately going downwards or reeling
    this.initialBiteWait = 0;
    this.biteTimer = 0;
    this.hasBitten = true;

    // Relaxed rhythm-based legend reel mechanic
    this.rhythmTimer = 0;
    this.rhythmRatio = 0.5;
    this.rhythmPhase = 'LULL'; // 'LULL' (calm optimal window) | 'SWELL' (gentle resistance)
    this.isLegendaryOnLine = false;
    this.lastSweetSpotPlayTime = 0;
  }

  applyUpgrades(saveSystem) {
    this.saveSystem = saveSystem;
    const mastery = realmPerkBonuses(saveSystem);
    this.chronoDilation = mastery.chronoDilation;
    const getLvl = (key) => (saveSystem?.getUpgradeLevel ? saveSystem.getUpgradeLevel(key) : 0);

    const lineTier = UPGRADE_DEFINITIONS.lineLength?.tiers?.[getLvl('lineLength')] || { depth: 50 };
    this.maxDepthMeters = lineTier.depth || 50;

    const hasConfluence = Boolean(saveSystem?.hasActiveBuff?.('astral_confluence'));
    const hasChronosPrism = Boolean(saveSystem?.hasActiveBuff?.('chronos_prism'));
    const hasCalmCurrent = Boolean(saveSystem?.hasActiveBuff?.('calm_current'));
    const hasLanternWick = Boolean(saveSystem?.hasActiveBuff?.('lantern_wick'));

    const capTier = UPGRADE_DEFINITIONS.hookCapacity?.tiers?.[getLvl('hookCapacity')] || { capacity: 3 };
    this.capacity = (capTier.capacity || 3) + (hasConfluence ? 2 : 0);

    const reelTier = UPGRADE_DEFINITIONS.reelPower?.tiers?.[getLvl('reelPower')] || { multiplier: 1.0 };
    const barnacleMult = saveSystem.hasActiveBuff?.('cursedBarnacles') ? 0.85 : 1.0;
    const rawReelSpeed = (reelTier.multiplier || 1.0) * barnacleMult * (1 + (saveSystem.getCompanionBonus?.('reel') || 0)) * mastery.reel * (hasChronosPrism ? 1.25 : 1) * (hasCalmCurrent ? 1.15 : 1);
    this.reelSpeed = Math.min(EQUIPMENT_BALANCE.maxReelMultiplier, rawReelSpeed);

    const armorLvl = getLvl('lineArmor') || 0;
    const armorTier = UPGRADE_DEFINITIONS.lineArmor?.tiers?.[armorLvl] || { shields: 0, impactGuard: 0 };
    const baseResistance = Math.min(0.4, (getLvl('highTensionLine') || 0) * 0.05);
    const guardResistance = Math.min(0.4, armorTier.impactGuard || 0);
    this.knockbackResistance = 1 - (1 - baseResistance) * (1 - guardResistance * 0.5) * (1 - (saveSystem.getCompanionBonus?.('resistance') || 0)) * (hasCalmCurrent ? 0.90 : 1);

    const luckLvl = getLvl('lureLuck') || 0;
    this.lureLuckLevel = luckLvl;
    const reelLvl = getLvl('reelPower') || 0;
    this.initialBiteWait = Math.max(1.5, 7.5 - luckLvl * 1.0 - reelLvl * 0.5);

    const agilTier = UPGRADE_DEFINITIONS.hookAgility?.tiers?.[getLvl('hookAgility')] || { speedMult: 1.0 };
    const rawAgility = (agilTier.speedMult || 1.0) * (1 + (saveSystem.getCompanionBonus?.('agility') || 0)) * mastery.agility * (hasChronosPrism ? 1.25 : 1) * (hasCalmCurrent ? 1.15 : 1);
    this.agility = Math.min(EQUIPMENT_BALANCE.maxAgilityMultiplier, rawAgility);

    const lanternTier = UPGRADE_DEFINITIONS.abyssalLantern?.tiers?.[getLvl('abyssalLantern')] || { radius: 100 };
    const fogLensMult = saveSystem.hasActiveBuff?.('foggedLens') ? 0.72 : 1.0;
    this.lanternRadius = Math.round((lanternTier.radius || 100) * fogLensMult * (1 + (saveSystem.getCompanionBonus?.('lantern') || 0)) * (hasLanternWick ? 1.25 : 1));

    const sonarTier = UPGRADE_DEFINITIONS.treasureSonar?.tiers?.[getLvl('treasureSonar')] || { levelName: 'None' };
    this.sonarLevel = sonarTier.levelName || 'None';

    this.armorTierLevel = armorLvl;
    this.initialShields = armorTier.shields || 0;
    this.shields = this.initialShields;
    this.cleanCatchStreak = 0;
    this.hasDominion=hasSevenfoldDominion(saveSystem);
    this.hasChronosFavor = getLvl('chronosFavor') > 0;
  }

  reset(surfaceX, surfaceY) {
    this.hazardCooldown = 0;
    this.x = surfaceX;
    this.y = surfaceY;
    this.prevX = surfaceX;
    this.prevY = surfaceY;
    this.vx = 0;
    this.vy = 0;
    this.targetX = surfaceX;
    this.state = 'SURFACE_IDLE';
    this.depthMeters = 0;
    this.maxDepthReachedThisDive = 0;
    this.caughtItems = [];
    this.diveCombo = 0;
    this.cleanCatchStreak = 0;
    this._seenNewSpeciesThisDive = null;
    this._phantomNetCount = 0;
    this._astralConfluenceSparked = false;
    this.tookDamage = false;
    this.tension = 0;
    this.maxTension = 100;
    this.shields = this.initialShields;
    this.tiltAngle = 0;
    this.sonarPulseRadius = 0;
    this.rhythmTimer = 0;
    this.isLegendaryOnLine = false;
    this.biteTimer = 0;
    this.hasBitten = true;
    this.overdriveTimer = 0;
    this.magnetTimer = 0;
    this.capacityBoost = 0;
    this.weightTrapTimer = 0;
    this.kelpSlowTimer = 0;
    this.kelpSlowMultiplier = 1.0;
    this.stingSlowTimer = 0;
    this.stingSlowMultiplier = 0.48;
    this.stingSlowCooldown = 0;
  }

  applyStingSlow(duration = 2.5, mult = 0.48, particles = null) {
    this.stingSlowTimer = Math.max(this.stingSlowTimer || 0, duration);
    this.stingSlowMultiplier = Math.min(this.stingSlowMultiplier || 0.48, mult);
    this.stingSlowCooldown = 0.85;
    if (particles) {
      particles.emitSparkles?.(this.x, this.y, 12, '#c084fc');
      particles.addFloatingText?.('⚡ JELLY STING SLOW!', this.x, this.y - 26, '#e879f9', 15);
    }
  }

  cast(startX, startY, velocityX, velocityY) {
    this.chronosUsed = false;
    this.endgameHaulResolved = false;this.dominionWardNotified=false;
    this.x = startX;
    this.y = startY;
    this.prevX = startX;
    this.prevY = startY;
    this.vx = velocityX;
    this.vy = velocityY;
    this.state = 'CASTING';
    this.targetX = startX;
    this.caughtItems = [];
    this.diveCombo = 0;
    this.cleanCatchStreak = 0;
    this._seenNewSpeciesThisDive = null;
    this._phantomNetCount = 0;
    this._astralConfluenceSparked = false;
    this.tookDamage = false;
    this.tension = 0;
    this.maxTension = 100;
    this.shields = this.initialShields;
    this.maxDepthReachedThisDive = 0;
    this.rhythmTimer = 0;
    this.isLegendaryOnLine = false;
    this.biteTimer = 0;
    this.hasBitten = true;
    this.overdriveTimer = 0;
    this.magnetTimer = 0;
    this.capacityBoost = 0;
    this.weightTrapTimer = 0;
    this.kelpSlowTimer = 0;
    this.kelpSlowMultiplier = 1.0;
    this.stingSlowTimer = 0;
    this.stingSlowMultiplier = 0.48;
    this.stingSlowCooldown = 0;

    soundManager.playCast();
  }

  startReel() {
    if (this.state === 'DESCENDING') {
      this.state = 'REELING';
      this.vy = -180 * this.reelSpeed;
    }
  }

  steer(dir, deltaSec = 0.016, worldWidth = 1200) {
    const steerForce = 560 * this.agility;
    this.vx += dir * steerForce * 4 * deltaSec;
    const maxSteer = 950 * this.agility;
    this.vx = Math.max(-maxSteer, Math.min(maxSteer, this.vx));
    this.x += dir * steerForce * deltaSec;
    const maxX = Math.max(50, (worldWidth || 1200) - 30);
    this.x = Math.max(30, Math.min(maxX, this.x));
    this.targetX = this.x;
  }

  setTargetX(targetX, worldWidth) {
    if (Number.isFinite(targetX)) {
      const w = (Number.isFinite(worldWidth) && worldWidth > 50)
        ? worldWidth
        : (typeof window !== 'undefined' && window.innerWidth > 50 ? window.innerWidth : 1200);
      const maxX = Math.max(50, w - 12);
      this.targetX = Math.max(12, Math.min(maxX, targetX));
    }
  }

  getComboMultiplier() {
    return computeDiveComboMultiplier(this.diveCombo || 0);
  }

  addCatch(entity, particles) {
    const effectiveCapacity = this.capacity + (this.capacityBoost || 0);
    if (this.caughtItems.length >= effectiveCapacity) return false;
    if (awakenAncientTreasure(entity, this.saveSystem)) {
      particles?.addFloatingText?.('ANCIENT TREASURE AWAKENS', this.x, this.y - 48, '#eed8a4', 17);
    }

    // Dampen abrupt horizontal jerk on catch while preserving active target tracking
    this.vx *= 0.25;

    if (entity.species) particles?.emitHitMarker?.(entity.x, entity.y, entity.rarity === 'legendary' ? '#ece3ff' : '#d6f4ff');

    const catchStyle=entity.species&&premiumLook(this.saveSystem,'catch');
    if(catchStyle)this.cosmeticCatches=[...(this.cosmeticCatches||[]).slice(-3),{id:catchStyle,x:this.x,y:this.y,at:performance.now()/1000}];
    this.caughtItems.push(entity);
    this.diveCombo = (this.diveCombo || 0) + 1;
    // Reward skilled hazard-free fishing with periodic 1-shield recovery for Diamond Plated armor (Tier 4+)
    if ((this.armorTierLevel || 0) >= EQUIPMENT_BALANCE.shieldRechargeMinTier && this.shields < this.initialShields) {
      this.cleanCatchStreak = (this.cleanCatchStreak || 0) + 1;
      if (this.cleanCatchStreak >= EQUIPMENT_BALANCE.shieldRechargeStreak) {
        this.cleanCatchStreak = 0;
        this.shields = Math.min(this.initialShields, this.shields + 1);
        particles?.addFloatingText?.(`🛡️ CLEAN STREAK! +1 SHIELD (${this.shields}/${this.initialShields})`, this.x, this.y - 68, '#38bdf8', 15);
      }
    }
    entity.hookTo(this, this.caughtItems.length - 1);

    const saveSystem = this.saveSystem;
    if (saveSystem?.hasActiveBuff?.('abyssal_alchemy') && entity.speciesId && !entity.isTreasure && !entity.isRelic && !entity.isCrate) {
      if (!entity.mutation && !entity.isMythic && !entity.isGodTier && !entity.species?.isLeviathan && !entity.isAberration && Math.random() < 0.12) {
        const roll = Math.random();
        const nextMut = roll < 0.25 ? 'Gold' : roll < 0.68 ? 'Bioluminescent' : 'Albino';
        const mutMult = nextMut === 'Gold' ? 4 : nextMut === 'Bioluminescent' ? 3 : 2;
        entity.mutation = nextMut;
        if (Number.isFinite(entity.value)) entity.value = Math.round(entity.value * mutMult);
        particles?.addFloatingText?.(`⚗️ TRANSMUTED: ${nextMut.toUpperCase()}!`, this.x, this.y - 46, '#e9d5ff', 16, '#7e22ce');
      }
      if (entity.mutation && !entity._alchemyValueApplied && Number.isFinite(entity.value)) {
        entity._alchemyValueApplied = true;
        entity.value = Math.round(entity.value * 1.25);
      }
    }

    if (saveSystem?.hasActiveBuff?.('astral_confluence') && !this._astralConfluenceSparked) {
      this._astralConfluenceSparked = true;
      saveSystem.addXp?.(15);
      particles?.addFloatingText?.('✨ +15 CONFLUENCE XP!', this.x, this.y - 56, '#f472b6', 14);
    }

    if (saveSystem?.hasActiveBuff?.('chronos_prism') && (entity.isTreasure || entity.isRelic) && !entity.isCrate && !entity.isBottle && Math.random() < 0.15) {
      saveSystem.addGems?.(1);
      particles?.emitSparkles?.(this.x, this.y, 18, '#a5f3fc');
      particles?.addFloatingText?.('⏳ +1 STARLIGHT GEM!', this.x, this.y - 52, '#a5f3fc', 16, '#0284c7');
    }

    if (saveSystem?.hasActiveBuff?.('phantom_net') && entity.speciesId && !entity.isTreasure && !entity.isRelic && !entity.isCrate && !entity.isSpectralEcho) {
      this._phantomNetCount = (this._phantomNetCount || 0) + 1;
      if (this._phantomNetCount % 3 === 0) {
        const spectralTwin = createCatchEcho(entity, this, { spectral: true });
        if (spectralTwin) {
          particles?.emitSparkles?.(this.x, this.y, 18, '#bae6fd');
          particles?.addFloatingText?.('🪞 SPECTRAL TWIN CAUGHT!', this.x, this.y - 72, '#bae6fd', 15, '#38bdf8');
        }
      }
    }

    if (entity.isGodTier) {
      soundManager.playDivineChime();
      particles?.emitSparkles(this.x, this.y, 90, '#fff1a8');
      particles?.addFloatingText('GOD-TIER CATCH!', this.x, this.y - 85, '#fff1a8', 28);
      particles?.addTrauma(.6);
    }
    const rarity = entity.rarity || 'common';
    soundManager.playCatch(rarity);

    // If rare, legendary, or special deep titan, play the two-tone chime!
    if (rarity === 'rare' || rarity === 'epic' || rarity === 'legendary' || entity.isMythic || entity.isSpecialDeep) {
      soundManager.playRareChime();
    }

    if (particles) {
      const glow = entity.isShiny ? '#fef08a' : (entity.rarityGlow || (entity.isSpecialDeep ? '#38bdf8' : '#fde047'));
      if (rarity === 'legendary' || entity.isMythic || entity.isLegendary) {
        particles.emitSparkles(this.x, this.y, 36, 'rainbow');
      } else {
        particles.emitSparkles(this.x, this.y, entity.isShiny ? 26 : (entity.isSpecialDeep ? 22 : 16), glow);
      }

      const crownTag = entity.crown === 'gold' ? ' 👑' : entity.crown === 'silver' ? ' 🥈' : '';
      const deepTitanTag = entity.isSpecialDeep ? ' [DEEP TITAN]' : '';
      particles.addFloatingText(
        `+${entity.name}${entity.isShiny ? ' (SHINY!)' : ''}${deepTitanTag}${crownTag}`,
        this.x,
        this.y - 15,
        entity.rarityColor || '#ffffff',
        16,
        glow
      );
      if (entity.rareTraitLabel) {
        particles.addFloatingText(`✨ RARE TRAIT: ${entity.rareTraitLabel.toUpperCase()}!`, this.x, this.y - 34, '#67e8f9', 17, '#0e7490');
        particles.addTrauma(0.28);
      } else if (entity.evasion) {
        particles.addFloatingText('🎯 ELUSIVE CATCH!', this.x, this.y - 32, '#facc15', 18, '#ca8a04');
        particles.addTrauma(0.3);
      } else if (entity.isShiny || rarity === 'epic' || rarity === 'legendary' || entity.isMythic || entity.isSpecialDeep) {
        particles.addTrauma(0.35);
      }
      if (this.diveCombo >= 3) {
        const pct = Math.round((this.getComboMultiplier() - 1) * 100);
        particles.addFloatingText(`🔥 ${this.diveCombo}x DIVE COMBO (+${pct}%)`, this.x, this.y - 54, '#38bdf8', 14);
      }
    }

    if (this.caughtItems.length >= effectiveCapacity && this.state === 'DESCENDING') {
      this.startReel();
      if (particles) {
        particles.addFloatingText('BASKET FULL! REELING UP!', this.x, this.y - 35, '#f59e0b', 18);
      }
    }
    return true;
  }

  resolveEndgameHaul(particles,random=Math.random) {
    return echoLandedHaul(this,this.saveSystem,particles,random);
  }

  takeHazardHit(hazard, particles) {
    if (this.hazardCooldown > 0 && !hazard.piercesCooldown) return;
    if(this.hasDominion){if(!this.dominionWardNotified){particles?.addFloatingText?.('THE SEVEN SEAS BOW',this.x,this.y-35,'#fff0b5',19);this.dominionWardNotified=true;}return false;}
    if (this.hasChronosFavor && !this.chronosUsed) {
      this.chronosUsed = true;
      this.hazardCooldown = 1.2;
      hazard.restTime = 3;
      this.x = Number.isFinite(this.prevX) ? this.prevX : this.x;
      this.y = Number.isFinite(this.prevY) ? this.prevY : this.y;
      particles?.emitSparkles?.(this.x, this.y, 28, '#d5c5ff');
      particles?.addFloatingText?.('CHRONOS REWINDS THE TIDE', this.x, this.y - 35, '#e7d9ff', 17, '#8063bf');
      soundManager.playRareChime();
      return false;
    }
    this.hazardCooldown = 1.2;
    hazard.restTime = 3;
    this.tookDamage = true;
    this.diveCombo = 0;
    this.cleanCatchStreak = 0;
    soundManager.playHazardShock();

    if (particles) {
      particles.addTrauma(0.4);
      particles.emitBubbles(this.x, this.y, 14, 22);
    }

    const hasBulwark = Boolean(this.saveSystem?.hasActiveBuff?.('ironclad_bulwark'));
    const hasChronosPrism = Boolean(this.saveSystem?.hasActiveBuff?.('chronos_prism'));
    if (hasBulwark && Math.random() < 0.45) {
      particles?.emitSparkles?.(this.x, this.y, 16, '#7dd3fc');
      particles?.addFloatingText?.('🛡️ ABYSSAL AEGIS DEFLECTED!', this.x, this.y - 24, '#7dd3fc', 16, '#0369a1');
      return false;
    }

    const rawShieldCost = hazard.shieldCost || 1;
    const shieldCost = hasBulwark ? Math.max(1, rawShieldCost - 1) : rawShieldCost;
    if (this.shields >= shieldCost) {
      this.shields -= shieldCost;
      if (particles) {
        particles.addFloatingText(`SHIELD DEFLECTED! (${this.shields} left)`, this.x, this.y - 20, '#38bdf8', 15);
      }
    } else {
      this.shields = Math.max(0, this.shields - shieldCost);
      // Heavy impacts break two shields or always dislodge fish; normal impacts scale with realm & depth.
      if (this.state === 'REELING' && this.caughtItems.length > 0 && !hazard.skipFishLoss) {
        const fishIndexes = this.caughtItems.map((item, index) => item.speciesId && !item.isTreasure && !item.isRelic ? index : -1).filter(index => index >= 0);
        const realmZone = hazard.zone || this.saveSystem?.getCurrentSea?.() || 1;
        let dropChance = computeCollisionFishLossChance(realmZone, this.depthMeters || 0, shieldCost);
        if (hasChronosPrism) dropChance = 0;
        else if (hasBulwark) dropChance *= 0.45;
        if (fishIndexes.length && Math.random() < dropChance) {
          const dropCount = (
            shieldCost >= 2
            && realmZone >= EQUIPMENT_BALANCE.heavySecondDropMinRealm
            && fishIndexes.length >= EQUIPMENT_BALANCE.heavySecondDropMinFish
            && Math.random() < EQUIPMENT_BALANCE.heavySecondDropChance
          ) ? 2 : 1;
          const droppedNames = [];
          for (let d = 0; d < dropCount; d++) {
            const currentFishIndexes = this.caughtItems.map((item, index) => item.speciesId && !item.isTreasure && !item.isRelic ? index : -1).filter(index => index >= 0);
            if (!currentFishIndexes.length) break;
            const lostIdx = currentFishIndexes[Math.floor(Math.random() * currentFishIndexes.length)];
            const lostFish = this.caughtItems.splice(lostIdx, 1)[0];
            if (lostFish) {
              lostFish.state = 'SWIMMING';
              lostFish.hook = null;
              lostFish.evasionCooldown = 2;
              droppedNames.push(lostFish.name);
            }
          }
          if (droppedNames.length) {
            soundManager.playFishEscape();
            if (particles) {
              const msg = droppedNames.length > 1
                ? `💥 ${droppedNames.length} fish knocked off the line!`
                : `💥 ${droppedNames[0]} slipped off the line!`;
              particles.addFloatingText(msg, this.x, this.y - 35, '#ef4444', 17);
              particles.emitSplash(this.x, this.y, 22, 1.2);
              particles.addTrauma(0.35);
            }
            // Re-tether remaining items cleanly along the line
            this.caughtItems.forEach((item, idx) => {
              if (typeof item.hookTo === 'function') {
                item.hookTo(this, idx);
              }
            });
          }
        } else {
          if (particles) {
            particles.addFloatingText(
              hasChronosPrism && fishIndexes.length > 0 ? '⏳ INFINITE FLOW HELD CATCH!' : `TANGLED IMPACT!`,
              this.x,
              this.y - 20,
              hasChronosPrism && fishIndexes.length > 0 ? '#a5f3fc' : '#fbbf24',
              15
            );
          }
        }
      } else {
        if (particles) {
          particles.addFloatingText(`OBSTACLE BUMP!`, this.x, this.y - 20, '#fbbf24', 15);
        }
        if (this.state === 'DESCENDING') {
          this.startReel();
        }
      }
    }

    const kb = Math.min(180, (hazard.knockback || 120) * 0.45);
    this.vx = (Math.random() < 0.5 ? -1 : 1) * kb * (1 - (this.knockbackResistance || 0));
    return true;
  }

  update(dt, surfaceY, worldWidth, particles, isReelingInput = true, zoneManager = null) {
    const deltaSec = dt / 1000;
    this.lineWaveTimer = (this.lineWaveTimer || 0) + deltaSec;
    this.hazardCooldown = Math.max(0, (this.hazardCooldown || 0) - deltaSec);
    this.stingSlowCooldown = Math.max(0, (this.stingSlowCooldown || 0) - deltaSec);
    this.prevX = this.x;
    this.prevY = this.y;

    if (this.state === 'CASTING') {
      this.vy += 650 * deltaSec;
      this.x += this.vx * deltaSec;
      this.y += this.vy * deltaSec;

      if (this.y >= surfaceY) {
        this.state = 'DESCENDING';
        this.y = surfaceY + 2;
        this.vy = 220;
        this.vx *= 0.4;
        this.targetX = this.x;
        soundManager.playSplash();
        if (particles) {
          particles.emitSplash(this.x, surfaceY, 28, 1.2);
          particles.emitBubbles(this.x, surfaceY + 10, 14, 15);
        }
      }
    } else if (this.state === 'DESCENDING') {
      const stingMult = this.stingSlowTimer > 0 ? (this.stingSlowTimer = Math.max(0, this.stingSlowTimer - deltaSec), this.stingSlowMultiplier || 0.48) : 1.0;
      const targetSinkSpeed = (240 + this.caughtItems.length * 10) * 1.1 * stingMult;
      this.vy += (targetSinkSpeed - this.vy) * 4 * deltaSec;

      const steerDiff = this.targetX - this.x;
      const maxSteerSpeed = 950 * this.agility * (this.stingSlowTimer > 0 ? (this.stingSlowMultiplier || 0.48) : 1);
      const desiredVx = Math.max(-maxSteerSpeed, Math.min(maxSteerSpeed, steerDiff * 12 * Math.sqrt(this.agility)));
      this.vx += (desiredVx - this.vx) * Math.min(1, 26 * deltaSec);
      this.vx = Math.max(-maxSteerSpeed, Math.min(maxSteerSpeed, this.vx));

      const nextX = this.x + this.vx * deltaSec;
      if ((this.targetX - this.x) * (this.targetX - nextX) <= 0 && Math.abs(steerDiff) < 36) {
        this.x = this.targetX;
        this.vx = 0;
      } else {
        this.x = nextX;
      }
      this.y += this.vy * deltaSec;
      const maxX = Math.max(50, (worldWidth || 1200) - 12);
      this.x = Math.max(12, Math.min(maxX, this.x));

      this.depthMeters = Math.max(0, (this.y - surfaceY) / 15);
      if (this.depthMeters > this.maxDepthReachedThisDive) {
        this.maxDepthReachedThisDive = this.depthMeters;
      }

      if (this.depthMeters >= this.maxDepthMeters) {
        this.startReel();
        if (particles) {
          particles.addFloatingText('MAX DEPTH REACHED! REELING UP!', this.x, this.y - 30, '#38bdf8', 17);
        }
      }

      this.bubbleTimer += deltaSec;
      if (this.bubbleTimer > 0.14) {
        this.bubbleTimer = 0;
        if (particles) {
          particles.emitBubbles(this.x, this.y + 10, 2, 4);
        }
      }
    } else if (this.state === 'REELING') {
      // Automatic retrieve upward!

      // Base auto reel speed is responsive and scales with reelSpeed upgrades
      const baseAutoReelSpeed = -420;
      let speedMult = Math.max(1.0, this.reelSpeed);

      // Power-up Overdrive (+100% speed)
      if (this.overdriveTimer > 0) {
        this.overdriveTimer = Math.max(0, this.overdriveTimer - deltaSec);
        speedMult *= 2.0;
      }
      // Reactive Flora Kelp Slow
      if (this.kelpSlowTimer > 0) {
        this.kelpSlowTimer = Math.max(0, this.kelpSlowTimer - deltaSec);
        speedMult *= (this.kelpSlowMultiplier || 0.5);
      }
      // Weight Trap Curse (drastic slowdown)
      if (this.weightTrapTimer > 0) {
        this.weightTrapTimer = Math.max(0, this.weightTrapTimer - deltaSec);
        speedMult *= 0.35;
      }
      if (this.magnetTimer > 0) {
        this.magnetTimer = Math.max(0, this.magnetTimer - deltaSec);
      }

      const stingReelMult = this.stingSlowTimer > 0 ? (this.stingSlowTimer = Math.max(0, this.stingSlowTimer - deltaSec), this.stingSlowMultiplier || 0.48) : 1.0;
      const snagMult = zoneManager?.isSnagged ? 0.15 : 1.0;
      const surgeMult = zoneManager?.isSurging ? 0.72 : 1.0;
      if (zoneManager && Number.isFinite(this.tension) && this.tension >= (this.maxTension || 100)) {
        this.tension = Math.round((this.maxTension || 100) * 0.35);
        this.kelpSlowTimer = Math.max(this.kelpSlowTimer || 0, 1.2);
        this.kelpSlowMultiplier = 0.55;
      } else if (Number.isFinite(this.tension)) {
        this.tension = Math.max(0, this.tension - 8 * deltaSec);
      }
      const targetReelSpeed = baseAutoReelSpeed * speedMult * stingReelMult * snagMult * surgeMult;

      this.vy += (targetReelSpeed - this.vy) * 8 * deltaSec;

      // Agile steering during auto-reel (critically damped without overshoot)
      const steerDiff = this.targetX - this.x;
      const maxSteerSpeed = 950 * this.agility * (this.stingSlowTimer > 0 ? (this.stingSlowMultiplier || 0.48) : 1);
      const desiredVx = Math.max(-maxSteerSpeed, Math.min(maxSteerSpeed, steerDiff * 12 * Math.sqrt(this.agility)));
      this.vx += (desiredVx - this.vx) * Math.min(1, 26 * deltaSec);
      this.vx = Math.max(-maxSteerSpeed, Math.min(maxSteerSpeed, this.vx));

      const nextX = this.x + this.vx * deltaSec;
      if ((this.targetX - this.x) * (this.targetX - nextX) <= 0 && Math.abs(steerDiff) < 36) {
        this.x = this.targetX;
        this.vx = 0;
      } else {
        this.x = nextX;
      }
      this.y += this.vy * deltaSec;
      const maxX = Math.max(50, (worldWidth || 1200) - 12);
      this.x = Math.max(12, Math.min(maxX, this.x));

      this.depthMeters = Math.max(0, (this.y - surfaceY) / 15);

      if (Math.random() < 0.22) {
        soundManager.playReelClick(this.reelSpeed);
      }

      if (this.y <= surfaceY) {
        this.y = surfaceY;
        this.state = 'SURFACED';
        soundManager.playSplash();
        if (particles) {
          particles.emitSplash(this.x, surfaceY, 30, 1.4);
          particles.emitSparkles(this.x, surfaceY, 20, '#fef08a');
          particles.addTrauma(0.35);
        }
      }
    }

    this.tiltAngle = Math.max(-0.4, Math.min(0.4, this.vx * 0.003));

    if (this.sonarLevel !== 'None') {
      this.sonarTimer += deltaSec;
      this.sonarPulseRadius = (this.sonarPulseRadius + 180 * deltaSec) % 240;
      if (this.sonarTimer > 2.2) {
        this.sonarTimer = 0;
        soundManager.playSonarPing();
      }
    }

    // Always update all caught items so they stay on the line a bit above the hook and follow the hook
    this.updateCaughtItems(dt, worldWidth);
  }

  updateCaughtItems(dt, worldWidth) {
    for (let i = 0; i < this.caughtItems.length; i++) {
      const item = this.caughtItems[i];
      if (item && typeof item.update === 'function') {
        item.update(dt, worldWidth, this);
      }
    }
  }

  getLinePointAbove(distanceAboveHook = 28, rodTipX = this.rodTip?.x ?? this.x, rodTipY = this.rodTip?.y ?? (this.y - 400)) {
    const hookX = Number.isFinite(this.x) ? this.x : 0;
    const hookY = Number.isFinite(this.y) ? this.y : 0;
    const tipX = Number.isFinite(rodTipX) ? rodTipX : hookX;
    const tipY = Number.isFinite(rodTipY) ? rodTipY : (hookY - 400);
    const dx = tipX - hookX;
    const dy = tipY - hookY;
    const lineLen = Math.hypot(dx, dy);
    if (!Number.isFinite(lineLen) || lineLen < 1) {
      return { x: hookX, y: hookY - Math.max(0, distanceAboveHook) };
    }
    const clampedDist = Math.max(0, Math.min(lineLen, distanceAboveHook));
    const u = clampedDist / lineLen; // 0 = hook, 1 = rod tip
    const dragOffset = Math.max(-45, Math.min(45, -(this.vx || 0) * 0.035));
    const microSway = Math.sin((this.lineWaveTimer || 0) * 2.2) * 2.5;
    const sagX = (tipX + hookX) * 0.5 + dragOffset + microSway;
    const sagY = (tipY + hookY) * 0.5;
    // Evaluate quadratic Bezier from hook (u=0) through control point (sagX, sagY) toward rodTip (u=1)
    const oneMinusU = 1 - u;
    const px = oneMinusU * oneMinusU * hookX + 2 * oneMinusU * u * sagX + u * u * tipX;
    const py = oneMinusU * oneMinusU * hookY + 2 * oneMinusU * u * sagY + u * u * tipY;
    return {
      x: Number.isFinite(px) ? px : hookX,
      y: Number.isFinite(py) ? py : (hookY - clampedDist),
    };
  }

  renderLine(ctx, rodTipX, rodTipY, cameraY = 0) {
    const hookX = Number.isFinite(this.x) ? this.x : rodTipX;
    const hookY = Number.isFinite(this.y) ? this.y : rodTipY;
    const tipX = Number.isFinite(rodTipX) ? rodTipX : hookX;
    const tipY = Number.isFinite(rodTipY) ? rodTipY : hookY;
    const camY = Number.isFinite(cameraY) ? cameraY : 0;
    const drawHookY = hookY - camY;
    const drawRodY = tipY - camY;

    ctx.save();
    try {
      const from={x:tipX,y:drawRodY},to={x:hookX,y:drawHookY};let control;
      ctx.beginPath();

      if (this.state === 'CASTING') {
        const midX = (tipX + hookX) / 2;
        const midY = Math.min(drawRodY, drawHookY) - 30;
        ctx.moveTo(tipX, drawRodY);
        control={x:midX,y:midY};ctx.quadraticCurveTo(midX, midY, hookX, drawHookY);
      } else {
        // Natural fluid hydrodynamics: curve smoothly against velocity with gentle micro-drift
        const dragOffset = Math.max(-45, Math.min(45, -(this.vx || 0) * 0.035));
        const microSway = Math.sin((this.lineWaveTimer || 0) * 2.2) * 2.5;

        // Canvas clips the original curve itself. Clamping its entry point changes
        // the curve and separates catches from the wire on narrow screens.
        const sagX = (tipX + hookX) / 2 + dragOffset + microSway;
        const sagY = (drawRodY + drawHookY) / 2;
        ctx.moveTo(tipX, drawRodY);
        control={x:sagX,y:sagY};ctx.quadraticCurveTo(sagX, sagY, hookX, drawHookY);
      }

      // High-visibility braided line with subtle clean sheen
      const lineStyle=premiumLook(this.saveSystem,'line');
      ctx.strokeStyle = lineStyle?COSMETICS[lineStyle].colors[0]:'rgba(240, 249, 255, 0.9)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      if(lineStyle)drawLineParticles(ctx,lineStyle,from,control,to,globalThis.__starlightSettings?.reducedMotion?0:performance.now()/1000);
    } finally {
      ctx.restore();
    }
  }

  render(ctx, cameraY = 0) {
    const now=performance.now()/1000,reduced=globalThis.__starlightSettings?.reducedMotion;
    if (this.cosmeticCatches?.length) {
      this.cosmeticCatches = this.cosmeticCatches.filter(b => now - b.at < (reduced ? 0.4 : 1.35));
      for (const b of this.cosmeticCatches) drawCosmeticMoment(ctx, b.id, 'catch', b.x, b.y - cameraY, 48, reduced ? 0.4 : (now - b.at) / 1.35);
    }
    const drawY = this.y - cameraY;
    if(this.hasDominion)drawDominionAura(ctx,this.x,drawY,reduced?0:now);
    const deployed = !['SURFACE_IDLE', 'AIMING'].includes(this.state);
    const cosmeticTime = globalThis.__starlightSettings?.reducedMotion ? 0 : performance.now() / 1000;
    const fishingEffect = premiumLook(this.saveSystem, 'fishing');
    if (deployed && fishingEffect) drawFishingEffect(ctx, fishingEffect, this.x, drawY, cosmeticTime, this.tiltAngle);

    // 4. Hook body
    ctx.save();
    ctx.translate(this.x, drawY);
    ctx.rotate(this.tiltAngle);

    const premiumHook = premiumLook(this.saveSystem, 'hook');
    if (!premiumHook || !drawPremiumHook(ctx, premiumHook, cosmeticTime)) {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 16);
    ctx.arc(-8, 16, 8, 0, Math.PI);
    ctx.lineTo(-16, 8);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.ellipse(0, 6, 4, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    }

    ctx.restore();
  }
}

