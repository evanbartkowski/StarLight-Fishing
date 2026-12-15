import { drawMermaid } from '../rendering/MermaidArtwork.js';
import {updateCreatureRadiance,drawCreatureWake,drawCreatureAccent,isAlbinoCreature} from '../rendering/CreatureRadiance.js';
import {drawHollowFish} from '../rendering/HollowCreatureArtwork.js';
import {drawCavernFish} from '../rendering/CavernCreatureArtwork.js';
import {drawCoralReefCreature} from '../rendering/CoralReefArtwork.js';
import { SANCTUARY_GENES } from '../../functions/shared/SanctuaryCatalog.js';
import { drawMoonlitKoi } from '../rendering/MoonlitKoiArtwork.js';
import { intersectsFishSweep } from './FishHitGeometry.js';
import { getMermaidDesign, MERMAID_PREVIEW_BOUNDS } from '../data/MermaidDesigns.js';
import {drawSeahorse} from '../rendering/SeahorseArtwork.js';
import {drawExoticFishArtwork,hasExoticArtwork} from '../rendering/ExoticFishArtwork.js';
import {drawTrenchFishArtwork} from '../rendering/TrenchRevivalArtwork.js';
import { rollCloudkissed, drawCloudkissedMantle } from '../systems/Cloudkissed.js';
import {rollCelestial,drawCelestialMantle} from '../systems/CelestialFish.js';
import { rollAberration } from '../systems/Aberrations.js';
import { drawAberrationFish } from '../rendering/AberrationArtwork.js';
import { drawAura } from '../rendering/AuraRenderer.js';
import { shinyPalette, reserveGold, hasFantasyTrail } from '../rendering/FishAppearance.js';
import { RARITY_CONFIG, isLanternFish } from '../data/FishData.js';
import { calculateCrown, getCrownMultiplier } from '../data/legendaries.js';
import { soundManager } from '../audio/SoundManager.js';
import { rollCatchTraits, depthRewardMultiplier } from '../systems/CatchTraits.js';
import { computeCatchSpecialMultiplier } from '../data/BalanceConfig.js';
import { drawMarineCreature } from '../rendering/MarineCreatureSilhouettes.js';
import { getFishAnatomy, drawDistinctFish } from '../rendering/FishAnatomy.js';
import { renderFishEasterEggOverlay } from '../systems/EasterEggs.js';
import { positionLineAttachment } from './LineAttachment.js';
import { drawPipProjection } from '../rendering/LanternPipArtwork.js';
import { drawShoalsFish, SHOALS_FISH_DESIGNS } from '../rendering/ShoalsFishArtwork.js';
import { ENHANCED_FISH_VISUALS, isEnhancedFishShape, drawEnhancedFish, renderCalderaEnhancedAccent } from '../rendering/FishVisualUpgrade.js';
import { isChronoVoidSpecial, drawChronoVoidFish, isRareEncounterShape, drawRareEncounterCreature } from '../rendering/ChronoVoidArtwork.js';
import { isBespokeSpecies, drawBespokeSpecies } from '../rendering/BespokeSpeciesArtwork.js';
import { isSalamanderSpecies, drawSalamanderArtwork } from '../rendering/SalamanderArtwork.js';
import { drawThiefFish } from '../rendering/ThiefArtwork.js';
import { getRareTraitMeta, rollRareVisualTrait } from '../data/RareVisualTraits.js';
import { applyRareTraitAppearance, drawRareTraitOverlay } from '../rendering/FishTraitOverlay.js';

/**
 * Draws a brilliant faceted 4-point diamond star sparkle with needle flares,
 * luminous rainbow chromatic aura, and pure white diamond core.
 */
export function drawRainbowStarSparkle(ctx, x, y, size, rotation, hue, alpha = 1.0) {
  if (size <= 0.2 || alpha <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha *= Math.min(1.0, Math.max(0, alpha));

  const color = `hsl(${Math.round(hue) % 360}, 100%, 75%)`;
  const coreColor = '#ffffff';

  // Fast luminous chromatic halo without heavy GPU shadowBlur pipeline raster stall
  ctx.fillStyle = `hsla(${Math.round(hue) % 360}, 100%, 75%, 0.32)`;
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.4, 0, Math.PI * 2);
  ctx.fill();

  // 4-pointed radiant diamond star
  ctx.fillStyle = color;
  ctx.beginPath();
  const innerR = size * 0.22;
  const outerR = size;
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const nextAng = ang + Math.PI / 4;
    if (i === 0) {
      ctx.moveTo(Math.cos(ang) * outerR, Math.sin(ang) * outerR);
    } else {
      ctx.lineTo(Math.cos(ang) * outerR, Math.sin(ang) * outerR);
    }
    ctx.lineTo(Math.cos(nextAng) * innerR, Math.sin(nextAng) * innerR);
  }
  ctx.closePath();
  ctx.fill();

  // Fine cardinal needle flares along horizontal and vertical axes
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.75, size * 0.16);
  ctx.beginPath();
  ctx.moveTo(-outerR * 1.35, 0);
  ctx.lineTo(outerR * 1.35, 0);
  ctx.moveTo(0, -outerR * 1.35);
  ctx.lineTo(0, outerR * 1.35);
  ctx.stroke();

  // Brilliant bright white diamond glint center
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  const centerR = size * 0.35;
  ctx.moveTo(0, -centerR);
  ctx.lineTo(centerR, 0);
  ctx.lineTo(0, centerR);
  ctx.lineTo(-centerR, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export class Fish {
  constructor(species, x, y, options = {}) {
    this.options = options;
    this.species = species;
    this.speciesId = species.id;
    this.artworkBounds = species.previewBounds || (species.shape === 'mermaid' ? MERMAID_PREVIEW_BOUNDS
      : species.shape === 'seahorse' ? { width: 60, height: 84 }
      : species.shape === 'salp' ? {width:90,height:40}
      : species.shape === 'tardigrade' ? {width:66,height:50} : null);
    this.isMisleadingMonster = species.id === 'easter_misleading_monster';
    this.isIllusion = !!species.isIllusion || species.id === 'moonlit_koi';
    this.name = species.name.replace(/^(?:sea|realm)[_ ]*\d+[_ :?-]+/i, '');
    this.zone = species.zone;
    this.rarity = species.rarity;
    this.rarityColor = RARITY_CONFIG[species.rarity]?.color || '#ffffff';
    this.rarityGlow = RARITY_CONFIG[species.rarity]?.glow || '#ffffff';
    this.isGodTier = !!species.isGodTier;
    this.gemValue = Number.isFinite(species.gemValue) ? species.gemValue : 0;
    this.isMythic = !!species.isMythic;
    this.isSpecialDeep = !!species.isSpecialDeep;
    this.isBioluminescent = !!species.isBioluminescent || species.zone === 2 || Boolean(species.cavernShape);
    this.isLanternFish = isLanternFish(species);
    this.isTreasureMimic = !!species.isTreasureMimic;
    this.disguised = !!options.disguised;
    this.isLegendary = species.rarity === 'legendary' || !!species.isLegendary || this.isMythic || this.isGodTier || !!species.isLeviathan;

    this.x = x;
    this.y = y;
    this.depthMeters = options.depthMeters ?? Math.max(0, (y - (options.surfaceY ?? 220)) / 15);

    // Roll random size and weight within species parameters
    const [minCm, maxCm] = species.sizeRange;
    const avgCm = (minCm + maxCm) / 2;
    this.size = Math.round((minCm + Math.random() * (maxCm - minCm)) * 10) / 10;
    const sizeRatio = this.size / avgCm;
    this.weight = Math.round((species.baseWeight * Math.pow(sizeRatio, 2.2)) * 100) / 100;

    // Crowns: Gold Crown (Giant) or Silver Crown (Mini)
    this.crown = calculateCrown(species, this.size);
    const crownMult = getCrownMultiplier(this.crown);

    this.shinyColors = shinyPalette(species.id);
    // Natural orange bands and yellow fins stay intact; rarity still owns auras.
    this.bodyColors = [species.primaryColor || '#38bdf8', species.secondaryColor || '#93c5fd', species.finColor || '#0284c7'].map(color => reserveGold(color, species.rarity === 'legendary' || !!SHOALS_FISH_DESIGNS[species.id]));
    // Rare alternate coloring; shiny status never changes rarity or aura.
    const shinyRoll = Math.random();
    const shinyThreshold = options.shinyChance ?? 0.002;
    this.isShiny = shinyRoll < shinyThreshold;

    if (species.shape === 'mermaid') {
      const design = getMermaidDesign(species);
      const hairPalette = species.hairColors || design.hairColors;
      const tailPalette = species.tailColors || design.tailColors || [design.tail];
      const seed = Math.abs((Math.round(this.x * 13 + this.y * 29) || (species.name?.length || 1) * 7) % hairPalette.length);
      const tailSeed = Math.abs((Math.round(this.x * 19 + this.y * 37 + 3) || (species.name?.length || 1) * 11) % tailPalette.length);
      this.hairColor = options.hairColor || hairPalette[seed];
      this.tailColor = options.tailColor || tailPalette[tailSeed];
    }

    if (species.shape === 'unicorn' || species.shape === 'sea_unicorn') {
      const manePalette = ['#e9d5ff', '#c084fc', '#fbcfe8', '#a5f3fc', '#fef08a', '#e0e7ff'];
      const seed = Math.abs((Math.round(this.x * 17 + this.y * 31) || (species.name?.length || 1) * 5) % manePalette.length);
      this.maneColor = options.maneColor || manePalette[seed];
    }

    const pickedTrait = options.rareTrait
      ? getRareTraitMeta(options.rareTrait)
      : (!options.disableSpecialRolls && !species.isThief && !species.isGodTier && !species.isLeviathan && !species.isMythic && species.rarity !== 'legendary'
        ? rollRareVisualTrait(Math.random, species.rarity, options.rareTraitChance || 0)
        : null);
    this.rareTrait = pickedTrait?.id || null;
    this.rareTraitLabel = pickedTrait?.label || null;
    this.rareTraitMult = pickedTrait?.valueMult || 1;

    // Bigger fish sell for more + crown/shiny/rare-trait bonuses compressed smoothly against runaway stacking
    const sizeMultiplier = Math.pow(sizeRatio, 1.85);
    const rawSpecial = Math.min(1.8, sizeMultiplier) * Math.min(1.5, crownMult) * (this.isShiny ? 2 : 1) * (this.rareTraitMult || 1);
    this._rawSpecialMult = rawSpecial;
    this._appliedSpecialMult = computeCatchSpecialMultiplier(rawSpecial);
    let val = Math.round(species.baseValue * this._appliedSpecialMult);
    // Depth scaling: deeper catches yield higher reward multipliers (sub-exponential cap)
    const depthBonusMult = depthRewardMultiplier(this.depthMeters);
    this.value = Math.max(2, Math.round(val * (options.valueMultiplier || 1) * depthBonusMult));
    const isCaldera = this.zone === 6 || species.zone === 6 || species.realmId === 6 || (species.id && species.id.startsWith('realm_6_')) || (species.id && species.id.includes('caldera'));
    this.isCaldera = isCaldera;
    const isVoidRealm = this.zone === 7 || species.zone === 7 || species.realmId === 7 || (species.id && species.id.startsWith('realm_7_')) || (species.id && species.id.includes('chrono'));
    this.isVoidRealm = isVoidRealm;
    // Select rare+ Chrono Void fish carry orbiting cosmic stardust motes; casual common/uncommon ones swim calmly
    const starSeed = Math.abs(Math.sin((this.x * 12.9898 + this.y * 78.233)) * 43758.5453);
    const isRareOrHigherSpecies = ['rare', 'epic', 'legendary'].includes(species.rarity) || this.isMythic || this.isGodTier || !!species.isLeviathan;
    this.hasOrbitingStars = isVoidRealm
      ? (isRareOrHigherSpecies ? (starSeed % 1) < 0.65 : (starSeed % 1) < 0.25)
      : (isRareOrHigherSpecies && (starSeed % 1) < 0.35);
    // Only a small portion (~18%) of fish carry subtle trailing bubble/sparkle dots behind them
    this.hasDotTrail = (starSeed % 1) < 0.18;
    const calderaFishMult = isCaldera ? 1.6 : 1.0;

    const isFirst3Realms = (this.zone >= 1 && this.zone <= 3) || (species.zone >= 1 && species.zone <= 3) || (species.realmId >= 1 && species.realmId <= 3);
    const earlyRealmMult = isFirst3Realms ? 1.25 : 1.0;

    const realmSize = (options.sizeMultiplier || 1) * calderaFishMult * earlyRealmMult;
    this.size = Math.round(this.size * realmSize * 10) / 10;
    this.weight = Math.round(this.weight * realmSize ** 2.2 * 100) / 100;

    // Realm presentation only; Trench fish are 12% larger without changing their catch size or value.
    const baseScale = species.scaleFactor || 1.0;
    const isBioluminescentRealm = this.zone === 2 || species.zone === 2 || species.realmId === 2 || (species.id && species.id.startsWith('realm_2_'));
    const isAtlantisRealm = this.zone === 4 || species.zone === 4 || species.realmId === 4 || (species.id && species.id.startsWith('realm_4_'));
    const isAetherRealm = this.zone === 5 || species.zone === 5 || species.realmId === 5 || (species.id && species.id.startsWith('realm_5_'));
    const realmVisualBoost = (species.isLeviathan
      ? 1.0
      : isAetherRealm
      ? (baseScale <= 0.85 ? 1.78 : baseScale <= 1.2 ? 1.56 : 1.34)
      : isCaldera
      ? 1.15
      : isAtlantisRealm
      ? 1.66
      : 1.28) * (isBioluminescentRealm ? 1.12 : 1);
    this.realmVisualBoost = realmVisualBoost;
    const maxScaleCap = (species.isLeviathan || baseScale >= 3.8 || realmSize > 1.5) ? 6.5 : 5.2;
    this.scale = Math.min(maxScaleCap, Math.max(0.55, baseScale * (0.8 + (sizeRatio - 1) * 0.55) * realmSize * realmVisualBoost));
    if (species.id === 'eldritch_epoch_devourer') this.scale *= 1.21;
    if (species.shape === 'tardigrade') this.scale *= .87;
    if (species.shape === 'seahorse' && ['common', 'uncommon'].includes(species.rarity)) this.scale *= .86;

    // Special species classifications & behaviors
    this.isCephalopod = ['squid', 'octopus', 'flying_squid', 'cuttlefish'].includes(species.shape) || species.movementType === 'jet_burst';
    this.jetTimer = Math.random() * 2.2;
    this.isJetting = false;
    this.isAbyssalPredator = !!species.isAbyssalPredator || ['deep_anglerfish', 'gulper_eel', 'viperfish', 'cyan_viperfish'].includes(species.id) || (species.name && /anglerfish|viperfish|gulper/i.test(species.name));
    this.isNocturnal = !!species.isNocturnal || ['squid', 'flying_squid', 'octopus', 'cuttlefish'].includes(species.shape) || (species.name && /squid|moray|tarpon|fangtooth|sleeper|shadowfish/i.test(species.name));
    this.isFilterFeeder = !!species.isFilterFeeder || (species.name && /whale|basking|manta|filter|megamouth/i.test(species.name)) || species.shape === 'ray' && (species.scaleFactor || 1) >= 2.0;
    this.schoolId = options.schoolId || null;
    this.schoolOffset = options.schoolOffset || { x: 0, y: 0 };
    this.schoolScatter = 0;
    this.schoolBurstVx = 0;
    this.schoolBurstVy = 0;
    this.spookAlertTimer = 0;

    // Movement & direction
    this.direction = Math.random() < 0.5 ? 1 : -1; // 1 = right, -1 = left
    this.facingScale = this.direction;
    this.turnTilt = 0;
    this.wakeProgress = 0.25;
    this.baseSpeed = species.swimSpeed * (0.85 + Math.random() * 0.35);
    if (species.shape === 'tardigrade') this.baseSpeed *= .82;
    this.speed = this.baseSpeed;
    this.wiggleTimer = Math.random() * Math.PI * 2;
    this.auraTime = this.wiggleTimer;
    this._radiancePhase = ((species.id?.length || 1) * .53 + Math.abs(x) * .013) % 7.8;
    this.wiggleFreq = species.wiggleSpeed;
    const shape = species.shape || '';
    if (shape === 'sea_snake' || species.name?.includes('Sea Snake')) {
      this.wiggleFreq = Math.min(this.wiggleFreq, 1.35);
      this.baseSpeed = Math.min(this.baseSpeed, 0.38);
      this.speed = this.baseSpeed;
    } else if (shape === 'mermaid') {
      // Smooth real-time swim cadence so mermaid animation never shakes rapidly
      this.wiggleFreq = 1.0;
    }

    // Entity state
    this.state = 'SWIMMING'; // 'SWIMMING' | 'HOOKED'
    this.hook = null;
    this.hookOffset = { x: 0, y: -22 };
    this.hookIndex = 0;
    this.isAquarium = false;
    this._inTank = false;

    // Collision radius (generous and responsive for big leviathans and caldera monsters)
    this.radius = Math.max(14, Math.min(58, 16 * this.scale));

    this.isThief = !!species.isThief;
    this.thiefPhase = options.thiefPhase || 'patrol';
    this.thiefFleeTimer = 0;
    this.thiefStealCooldown = 0;
    this.stolenLootVisual = null;

    // Elusive / Evasive abilities for rare, epic, and mythical fish
    this.evasion = this.isThief ? null : (species.evasion || null);
    if (!this.isThief && !this.evasion && (this.rarity === 'rare' || this.rarity === 'epic' || this.rarity === 'legendary' || this.isMythic || this.isSpecialDeep)) {
      const defaultTypes = ['teleport', 'dash', 'camouflage', 'repel', 'zigzag'];
      const pick = defaultTypes[Math.floor(Math.random() * defaultTypes.length)];
      this.evasion = {
        type: pick,
        cooldown: pick === 'camouflage' ? 3.0 : 2.2,
        range: 115,
        label: pick.toUpperCase() + '!',
      };
    }

    this.evasionCooldown = 0.4 + Math.random() * 0.8;
    this.isDashing = false;
    this.dashTimer = 0;
    this.isCamouflaged = false;
    this.camoTimer = 0;
    this.deflectWave = 0;
    this.deflectColor = this.rarityGlow || '#38bdf8';
    this.teleportFlash = 0;
    this._smokeClouds = [];
    this._warpRings = [];
    this._evadeUses = 0;

    // Determine 2D swimming movement pattern for unusual fish
    const id = species.id || '';
    if (species.movementType) {
      this.movementType = species.movementType;
    } else if (shape === 'seahorse') {
      this.movementType = 'vertical_drift'; // Seahorse bobbing upright
    } else if (shape === 'jellyfish' || shape === 'squid') {
      this.movementType = 'vertical_pulse'; // Jellyfish/squid rhythmic upward pulse & drift
    } else if (shape === 'ray' || id.includes('ray') || shape === 'siren_ray') {
      this.movementType = 'diagonal_glide'; // Graceful ray swooping & gliding along diagonals
    } else if (shape === 'eel' || shape === 'ribbon_eel' || shape === 'sea_snake' || id.includes('serpent') || id.includes('ribbon') || id.includes('sea_snake') || shape === 'star_ribbon') {
      this.movementType = 'sine_wave'; // Undulating sinusoidal oceanic wave curves
    } else if (shape === 'angler' || shape === 'blobfish' || shape === 'scorpionfish' || id.includes('turtle') || id.includes('coelacanth') || species.isStationary) {
      this.movementType = 'hover'; // Ambush predator / ancient relic staying virtually still
    } else if (species.isAberrant || (id.includes('abyss') && Math.random() < 0.35)) {
      this.movementType = 'erratic'; // Deep anomaly darting unpredictably in 2D with pauses
    } else {
      this.movementType = 'horizontal'; // Standard horizontal cruising
    }

    this.pulseTimer = Math.random() * 2.5;
    this.glideTimer = Math.random() * Math.PI * 2;
    this.erraticTimer = 1.0 + Math.random() * 2.0;
    this.erraticVx = 0;
    this.erraticVy = 0;
    this.swimAngle = 0;
    const effectiveMinDepth = options.overrideMinDepth !== undefined ? options.overrideMinDepth : (species.minDepth || 0);
    this.minY = (options.surfaceY ?? 220) + Math.max(this.radius + 16, effectiveMinDepth * 15);
    this.maxY = Math.max(this.minY, (options.surfaceY ?? 220) + (species.maxDepth || 9999) * 15);
    // Keep resident fish near their spawn shelf, including vertically moving species.
    this.minY = Math.max(this.minY, y - 120);
    this.maxY = Math.max(this.minY, Math.min(this.maxY, y + 120));
    this.y = Math.max(this.minY, Math.min(this.maxY, this.y));
    rollAberration(this, options.aberrationChance || 0, Math.random, { specialWeather: Boolean(options.specialWeather), minDepthOverride: options.aberrationMinDepth });
    rollCloudkissed(this, options.cloudChance || 0);
    if (!options.disableSpecialRolls) rollCelestial(this, options.celestialChance || 0);
  }

  intersectsHookSweep(ax, ay, bx, by, hookRadius = 36) {
    if (this.isThief && this.thiefPhase === 'flee') return false;
    return intersectsFishSweep(this, ax, ay, bx, by, hookRadius);
  }

  update(dt, worldWidth, hook, particles = null, environment = null) {
    updateCreatureRadiance(this, dt);
    const deltaSec = dt / 1000 * (this.state==='HOOKED' ? (hook?.chronoDilation || 1) : 1);
    if (this.isGodTier && !this.announced && hook && ['DESCENDING', 'REELING'].includes(hook.state) && Math.abs(hook.y - this.y) < 420) {
      this.announced = true;
      soundManager.playDivineChime();
      particles?.emitSparkles(this.x, this.y, 55, '#fff4bd');
      particles?.addFloatingText('A DIVINE PRESENCE', hook.x, hook.y - 110, '#fff4bd', 24);
      particles?.addTrauma(.25);
    }
    this.wiggleTimer += this.wiggleFreq * deltaSec;
    this.auraTime += deltaSec;

    // Tick evasion cooldowns & active timers
    if (this.evasionCooldown > 0) this.evasionCooldown -= deltaSec;
    if (this.teleportFlash > 0) this.teleportFlash -= deltaSec;
    for (let i = this._smokeClouds.length - 1; i >= 0; i--) {
      const puff = this._smokeClouds[i];
      puff.x += puff.vx * deltaSec;
      puff.y += puff.vy * deltaSec;
      puff.r += 16 * deltaSec;
      puff.life -= deltaSec;
      if (puff.life <= 0) this._smokeClouds.splice(i, 1);
    }
    for (let i = this._warpRings.length - 1; i >= 0; i--) {
      const ring = this._warpRings[i];
      ring.r += 95 * deltaSec;
      ring.life -= deltaSec;
      if (ring.life <= 0) this._warpRings.splice(i, 1);
    }

    if (this.isDashing) {
      this.dashTimer -= deltaSec;
      if (this.dashTimer <= 0) {
        this.isDashing = false;
        this.speed = this.baseSpeed;
      } else if (particles && Math.random() < 0.35) {
        particles.emitBubbles(this.x, this.y, 2, 4);
      }
    }

    if (this.isCamouflaged) {
      this.camoTimer -= deltaSec;
      if (this.camoTimer <= 0) {
        this.isCamouflaged = false;
        if (particles) {
          particles.emitSparkles(this.x, this.y, 8, this.rarityGlow || '#94a3b8');
        }
      }
    }

    if (this.deflectWave > 0) {
      this.deflectWave += 180 * deltaSec;
      if (this.deflectWave > 75) {
        this.deflectWave = 0;
      }
    }

    if (this.state === 'SWIMMING') {
      // Disguised cavern treasure mimics sit quietly glinting on their ledge until uncovered by the hook
      if (this.disguised) {
        const baseY = Number.isFinite(this.cavernHomeY) ? this.cavernHomeY : this.y;
        this.y = baseY + Math.sin(this.auraTime * 2.2) * 1.4;
        this.swimAngle = 0;
        this.turnTilt = 0;
        this.facingScale = this.direction || 1;
        return;
      }
      let vx = 0;
      let vy = 0;

      // Living Shipwreck & Coral Guardian slowly awaken as the hook approaches
      if (['living_shipwreck', 'coral_guardian'].includes(this.species.shape)) {
        const hookDist = hook && ['DESCENDING', 'REELING', 'CASTING'].includes(hook.state)
          ? Math.hypot((hook.x || 0) - this.x, (hook.y || 0) - this.y)
          : 9999;
        const targetWake = hookDist < 220 ? 1.0 : 0.2;
        this.wakeProgress += (targetWake - this.wakeProgress) * Math.min(1, deltaSec * 2.2);
      }

      // Trailing sparkles for swimming legendary / mythical creatures + reactive mythical showcase abilities
      const hideRainbowParticles = Boolean(this.options?.disableRainbowLights ?? globalThis.__starlightSettings?.disableLegendaryRainbowLights);
      if ((this.isLegendary || this.species.secretEncounter) && !hideRainbowParticles && particles && Math.random() < (this.species.secretEncounter ? 0.28 : 0.20)) {
        particles.emitSparkles(this.x - this.direction * 18, this.y + (Math.random() - 0.5) * 10, 1, this.species.secretEncounter ? (this.rarityGlow || '#67e8f9') : 'rainbow');
      }
      if ((this.species.secretEncounter || (this.isMythic && this.evasion)) && this.evasion && hook && ['DESCENDING', 'REELING'].includes(hook.state) && this.evasionCooldown <= 0 && this._evadeUses < 2) {
        const dHook = Math.hypot((hook.x || 0) - this.x, (hook.y || 0) - this.y);
        if (dHook < 130 && dHook > this.radius + 42) {
          this._evadeUses++;
          this.executeEvasion(hook, particles, worldWidth);
        }
      }

      // Jet-Propelled Bursts: Squids and octopuses moving with sudden horizontal/diagonal impulses followed by gentle decelerations
      if(this.species.shape==='seahorse'){
        const isRealm1 = this.species.zone === 1 || this.species.id === 'golden_seahorse' || this.species.id === 'realm_1_crested_seahorse';
        const realmBoost = isRealm1 ? 1.42 : 1.14;
        this.glideTimer += deltaSec * (isRealm1 ? 1.55 : 1.18);
        const surge = 0.68 + 0.52 * Math.sin(this.glideTimer * 1.45);
        vx = this.direction * Math.max(0.55, this.speed) * 28 * realmBoost * surge * deltaSec;
        vy = (Math.sin(this.glideTimer * 1.35) * 26 + Math.cos(this.glideTimer * 0.62) * 11) * realmBoost * deltaSec;
        this.swimAngle = Math.sin(this.glideTimer * 1.1) * 0.11;
      }else if(this.species.shape==='mermaid'){
        // Ultra-calm horizontal swimming with smooth vertical damping and soft bounds so she never shakes up & down
        this._mermaidMode = this._mermaidMode || 'cruise';
        this._mermaidStateTimer = (this._mermaidStateTimer ?? (3.6 + Math.random() * 3.6)) - deltaSec;
        if (this._mermaidStateTimer <= 0) {
          const modes = ['cruise', 'arch_glide', 'playful_wave', 'serene_drift'].filter(m => m !== this._mermaidMode);
          this._mermaidMode = modes[Math.floor(Math.random() * modes.length)];
          this._mermaidStateTimer = this._mermaidMode === 'serene_drift' ? (2.8 + Math.random() * 2.0) : (4.2 + Math.random() * 3.8);
        }
        const mode = this._mermaidMode || 'cruise';
        const targetEffort = mode === 'arch_glide' ? 1.16 : mode === 'playful_wave' ? 1.08 : mode === 'serene_drift' ? 0.68 : 0.96;
        this._mermaidEffort = (this._mermaidEffort ?? 1) + (targetEffort - (this._mermaidEffort ?? 1)) * Math.min(1, deltaSec * 1.4);
        this.glideTimer += deltaSec * (0.76 * this._mermaidEffort);
        const kickSurge = 0.94 + 0.10 * Math.pow(0.5 + 0.5 * Math.sin(this.auraTime * 1.35 * this._mermaidEffort - 0.5), 1.4);
        const speedPx = Math.min(68, Math.max(18, this.speed * 38)) * this._mermaidEffort * kickSurge;
        vx = this.direction * speedPx * deltaSec;
        const vertAmp = mode === 'arch_glide' ? 10 : mode === 'playful_wave' ? 8.5 : mode === 'serene_drift' ? 3.5 : 6.0;
        const waveFreq = mode === 'playful_wave' ? 0.95 : 0.68;
        let rawVy = Math.cos(this.glideTimer * waveFreq) * vertAmp;
        // Gently bias away from depth ceiling/floor before hitting hard clamp (prevents boundary shudder)
        if (this.maxY > this.minY + 30) {
          if (this.y < this.minY + 18 && rawVy < 0) rawVy *= 0.25;
          if (this.y > this.maxY - 18 && rawVy > 0) rawVy *= 0.25;
        } else {
          rawVy *= 0.25;
        }
        vy = rawVy * deltaSec;
        const desiredAngle = Math.max(-0.065, Math.min(0.065, Math.atan2(vy, Math.max(0.01, Math.abs(vx))) * 0.24));
        this.swimAngle = (this.swimAngle || 0) + (desiredAngle - (this.swimAngle || 0)) * Math.min(1, deltaSec * 2.4);
      }else if (this.isCephalopod || this.movementType === 'jet_burst') {
        this.jetTimer = (this.jetTimer || (Math.random() * 2.2)) + deltaSec;
        const cycle = 2.2;
        const phase = (this.jetTimer % cycle) / cycle;
        if (phase < 0.20) {
          // Mantle inhalation / prep: gentle hovering deceleration
          vx = this.direction * 12 * deltaSec;
          vy = -6 * deltaSec;
          this.swimAngle = -0.06;
          this.isJetting = false;
        } else if (phase < 0.44) {
          // Explosive jet impulse! Siphon discharges sudden powerful thrust
          const impulse = 1 - (phase - 0.20) / 0.24;
          const diag = Math.sin(this.wiggleTimer * 0.8) > 0 ? 0.35 : -0.22;
          vx = this.direction * (this.speed * 88 * impulse + 35) * deltaSec;
          vy = (diag * this.speed * 45 * impulse - 12 * impulse) * deltaSec;
          this.swimAngle = diag * 0.45;
          this.isJetting = true;
          if (particles && Math.random() < 0.22) {
            particles.emitBubbles(this.x - this.direction * 16, this.y, 1, 2);
          }
        } else {
          // Gentle exponential deceleration & coasting glide
          const glide = Math.exp(-2.2 * (phase - 0.44));
          vx = this.direction * (this.speed * 22 * glide + 6) * deltaSec;
          vy = (Math.sin(this.wiggleTimer * 0.7) * 8 * glide) * deltaSec;
          this.swimAngle = Math.sin(this.wiggleTimer * 0.5) * 0.08;
          this.isJetting = false;
        }
      } else {
        switch (this.movementType) {
          case 'figure_eight': {
            this.glideTimer += deltaSec * 1.15;
            vx = (this.direction * this.speed * 36 + Math.cos(this.glideTimer) * 32) * deltaSec;
            vy = Math.sin(this.glideTimer * 2) * 38 * deltaSec;
            this.swimAngle = Math.sin(this.glideTimer * 2) * 0.22;
            break;
          }
          case 'spiral': {
            vx = (this.direction * 25 + Math.cos(this.wiggleTimer) * 45) * deltaSec;
            vy = Math.sin(this.wiggleTimer) * 45 * deltaSec;
            break;
          }
          case 'lunge': {
            const pursuing = hook && ['DESCENDING', 'REELING'].includes(hook.state) && Math.hypot(hook.x - this.x, hook.y - this.y) < 185;
            if (pursuing) {
              const ldx = hook.x - this.x;
              const ldy = hook.y - this.y;
              if (Math.abs(ldx) > 6) this.direction = Math.sign(ldx);
              vx = Math.sign(ldx || this.direction) * 115 * deltaSec;
              vy = Math.sign(ldy) * 58 * deltaSec;
              this.swimAngle = Math.max(-0.35, Math.min(0.35, Math.atan2(ldy, Math.abs(ldx) || 1) * 0.45));
            } else {
              vx = this.direction * Math.max(26, this.speed * 42) * deltaSec;
              vy = Math.sin(this.wiggleTimer * 0.9) * 12 * deltaSec;
              this.swimAngle = Math.sin(this.wiggleTimer * 0.9) * 0.1;
            }
            break;
          }
          case 'bottom_feeder': {
            this.glideTimer += deltaSec * 0.95;
            vx = this.direction * Math.max(20, this.speed * 44) * deltaSec;
            vy = Math.sin(this.glideTimer * 1.35) * 16 * deltaSec;
            this.swimAngle = Math.sin(this.glideTimer * 1.35) * 0.12;
            break;
          }
          case 'hover': {
            // Lively reef cruising drift with gentle undulating bobbing
            vx = this.direction * (this.speed * 20) * deltaSec;
            vy = Math.sin(this.wiggleTimer * 0.8) * 16 * deltaSec;
            this.swimAngle = Math.sin(this.wiggleTimer * 0.6) * 0.12;
            break;
          }

          case 'vertical_pulse': {
            // Rhythmic jellyfish upward pulse and gentle downward float
            this.pulseTimer += deltaSec;
            const cycle = 2.4;
            const phase = (this.pulseTimer % cycle) / cycle;
            if (phase < 0.35) {
              const push = (1 - phase / 0.35);
              vx = this.direction * (this.speed * 26 + push * 22) * deltaSec;
              vy = -54 * push * deltaSec;
              this.swimAngle = -0.32 * push;
            } else {
              vx = this.direction * (this.speed * 7) * deltaSec;
              vy = 16 * deltaSec;
              this.swimAngle = 0.08 * (phase - 0.35);
            }
            break;
          }

          case 'vertical_drift': {
            // Seahorse upright bobbing and slow vertical navigation
            this.glideTimer += deltaSec * 0.9;
            vx = this.direction * (this.speed * 12) * deltaSec;
            vy = Math.sin(this.glideTimer) * 30 * deltaSec;
            this.swimAngle = -0.42 + Math.sin(this.glideTimer * 1.4) * 0.08;
            break;
          }

          case 'diagonal_glide': {
            // Graceful rays banking and swooping on sweeping diagonal arcs
            this.glideTimer += deltaSec * 0.75;
            const swoop = Math.sin(this.glideTimer);
            vx = this.direction * (this.speed * 46) * deltaSec;
            vy = swoop * 34 * deltaSec;
            this.swimAngle = swoop * 0.28;
            break;
          }

          case 'sine_wave': {
            // Eel / serpent / sea snake undulating oceanic wave
            const isSeaSnake = this.species.shape === 'sea_snake' || this.name.includes('Sea Snake');
            if (isSeaSnake) {
              // Fluid forward slither matching body undulation phase (keeps speed <= 0.45 while avoiding twitchy bobbing)
              const glidePhase = this.wiggleTimer * 1.45;
              vx = this.direction * (this.speed * 54) * deltaSec;
              vy = Math.cos(glidePhase) * 9.5 * deltaSec;
              this.swimAngle = Math.cos(glidePhase) * 0.14;
            } else {
              vx = this.direction * (this.speed * 50) * deltaSec;
              vy = Math.cos(this.wiggleTimer * 1.2) * 38 * deltaSec;
              this.swimAngle = Math.cos(this.wiggleTimer * 1.2) * 0.25;
            }
            break;
          }

          case 'erratic': {
            // Unpredictable abyss anomaly: bursts in 2D directions, pauses, then bolts
            this.erraticTimer -= deltaSec;
            if (this.erraticTimer <= 0) {
              this.erraticTimer = 1.2 + Math.random() * 2.2;
              const angle = Math.random() * Math.PI * 2;
              const spd = this.speed * (28 + Math.random() * 42);
              this.erraticVx = Math.cos(angle) * spd;
              this.erraticVy = Math.sin(angle) * spd * 0.6;
              if (this.erraticVx < 0) this.direction = -1;
              else if (this.erraticVx > 0) this.direction = 1;
            }
            vx = this.erraticVx * deltaSec;
            vy = this.erraticVy * deltaSec;
            this.erraticVx *= Math.max(0, 1 - 0.85 * deltaSec);
            this.erraticVy *= Math.max(0, 1 - 0.85 * deltaSec);
            this.swimAngle = Math.atan2(this.erraticVy, Math.abs(this.erraticVx) || 1) * 0.55;
            break;
          }

          case 'tidal_glide': {
            this.glideTimer = (this.glideTimer || 0) + deltaSec * .42;
            vx = this.direction * this.speed * 42 * deltaSec;
            vy = Math.sin(this.glideTimer) * 7 * deltaSec;
            this.swimAngle = Math.sin(this.glideTimer) * .07;
            break;
          }
          case 'horizontal':
          default: {
            vx = this.direction * this.speed * 55 * deltaSec;
            vy = Math.sin(this.wiggleTimer * 0.7) * 20 * deltaSec;
            this.swimAngle = Math.sin(this.wiggleTimer * 0.7) * 0.06;
            break;
          }
        }
      }

      // Abyssal / Trench Predators: Drawn to glowing lures, repelled by bright lights
      if (this.isAbyssalPredator && hook && ['DESCENDING', 'REELING'].includes(hook.state)) {
        const distToHook = Math.hypot(hook.x - this.x, hook.y - this.y);
        const isBrightLight = (hook.lanternRadius || 50) >= 70;
        if (isBrightLight && distToHook < ((hook.lanternRadius || 80) * 1.6)) {
          // Repelled by bright light glare: agitated recoil away from hook
          const fleeX = this.x - hook.x;
          const fleeY = this.y - hook.y;
          const fLen = Math.hypot(fleeX, fleeY) || 1;
          vx += (fleeX / fLen) * (this.speed * 48) * deltaSec;
          vy += (fleeY / fLen) * (this.speed * 26) * deltaSec;
          this.direction = Math.sign(fleeX) || this.direction;
          this.swimAngle = Math.atan2(fleeY, Math.abs(fleeX) || 1) * 0.4;
        } else if (distToHook < 340) {
          // Drawn to glowing lure
          const hasGlowingLure = (hook.lureGlow || hook.isMagnetic || (hook.lureLuckLevel && hook.lureLuckLevel > 0) || !isBrightLight);
          if (hasGlowingLure) {
            const stalkX = hook.x - this.x;
            const stalkY = hook.y - this.y;
            const sLen = Math.hypot(stalkX, stalkY) || 1;
            vx += (stalkX / sLen) * (this.speed * 36) * deltaSec;
            vy += (stalkY / sLen) * (this.speed * 22) * deltaSec;
            this.direction = Math.sign(stalkX) || this.direction;
          }
        }
      }

      // Thief Fish: Lurk calmly until the line carries too many catches, then rush in to snatch one item
      if (this.isThief) {
        if (this.thiefStealCooldown > 0) this.thiefStealCooldown = Math.max(0, this.thiefStealCooldown - deltaSec);
        const hookActive = hook && ['DESCENDING', 'REELING'].includes(hook.state);
        if (this.thiefPhase === 'flee') {
          this.thiefFleeTimer = Math.max(0, this.thiefFleeTimer - deltaSec);
          vx = this.direction * 305 * deltaSec;
          vy = Math.sin(this.wiggleTimer * 2.8) * 42 * deltaSec;
          this.swimAngle = Math.sin(this.wiggleTimer * 2.8) * 0.14;
          if (this.thiefFleeTimer <= 0) {
            this.thiefPhase = 'patrol';
            this.stolenLootVisual = null;
          }
        } else if (hookActive && environment?.overloadedLine && hook.caughtItems?.length >= 2 && Math.abs(hook.y - this.y) < 760) {
          this.thiefPhase = 'raid';
          const targetX = hook.x;
          const targetY = hook.y - 24;
          const dx = targetX - this.x;
          const dy = targetY - this.y;
          const dist = Math.hypot(dx, dy) || 1;
          const raidSpd = 215 + Math.min(45, (this.zone || 1) * 6);
          vx = (dx / dist) * raidSpd * deltaSec;
          vy = (dy / dist) * raidSpd * deltaSec;
          if (Math.abs(dx) > 4) this.direction = Math.sign(dx);
          this.swimAngle = Math.atan2(dy, Math.abs(dx) || 1) * 0.45;
          this.wiggleTimer += this.wiggleFreq * deltaSec * 1.3;

          if (this.thiefStealCooldown <= 0 && dist < (this.radius || 20) + 18 && hook.caughtItems.length >= 1) {
            if (hook.saveSystem?.hasActiveBuff?.('phantom_net') && Math.random() < 0.80) {
              this.thiefPhase = 'flee';
              this.thiefFleeTimer = 4.6;
              this.thiefStealCooldown = 8.0;
              this.direction = this.x >= (worldWidth * 0.5) ? 1 : -1;
              particles?.emitSparkles?.(this.x, this.y, 12, '#67e8f9');
              particles?.addFloatingText?.('👻 SPECTRAL WARD REPELLED THIEF!', this.x, this.y - 24, '#67e8f9', 15);
            } else {
              const stealableIdx = hook.caughtItems.findLastIndex
                ? hook.caughtItems.findLastIndex(it => it && it.speciesId && !it.isTreasure && !it.isRelic && !it.isSunkenPage && !it.isGodTier && !it.species?.isGodTier)
                : -1;
              const stolen = stealableIdx >= 0 ? hook.caughtItems.splice(stealableIdx, 1)[0] : null;
              if (stolen) {
                stolen.state = 'SWIMMING';
                stolen.hook = null;
                if ('evasionCooldown' in stolen) stolen.evasionCooldown = 2.0;
                this.stolenLootVisual = { name: stolen.name || 'Catch', color: stolen.rarityColor || '#fde047' };
                this.thiefPhase = 'flee';
                this.thiefFleeTimer = 4.6;
                this.thiefStealCooldown = 6.0;
                this.direction = this.x >= (worldWidth * 0.5) ? 1 : -1;
                hook.caughtItems.forEach((item, idx) => item?.hookTo?.(hook, idx));
                soundManager.playFishEscape();
                particles?.emitSparkles?.(this.x, this.y, 16, '#ef4444');
                particles?.addFloatingText?.(`🦹 YOINK! Stole ${stolen.name}!`, this.x, this.y - 26, '#fca5a5', 16, '#991b1b');
                particles?.addTrauma?.(0.24);
              }
            }
          }
        } else if (this.thiefPhase === 'raid') {
          this.thiefPhase = 'patrol';
        }
      }

      // Special World Event behavioral shifts
      const weatherEvent = environment?.weatherEvent;
      if (weatherEvent === 'biolume_bloom' && this.isLanternFish && !this.isGodTier && !this.isLeviathan && !this.cavernResident) {
        const surfY = (environment?.surfaceY ?? 220) + 120;
        if (this.minY > surfY) this.minY = Math.max(surfY, this.minY - 220);
        if (this.y > (environment?.surfaceY ?? 220) + 900) {
          vy -= 18 * deltaSec;
        }
      } else if (weatherEvent === 'dead_calm' && !this.isAbyssalPredator && !this.isLegendary) {
        vx *= 0.65;
        vy *= 0.65;
      }

      // Day / Night / Dawn Transitions (subterranean cavern & sheltered reef residents stay active around the clock)
      const tod = environment?.timeOfDay;
      if (!this.cavernResident && !this.species.caveExclusive && !this.reefResident) {
        if (tod === 'NIGHT') {
          if (this.isNocturnal) {
            // Nocturnal predators rise to shallow waters at night to hunt
            vy -= 14 * deltaSec;
            vx *= 1.25;
          } else if (!this.isAbyssalPredator) {
            // Daytime schools retreat or settle into reef pockets / seabed
            vy += 10 * deltaSec;
            vx *= 0.38;
          }
        } else if (tod === 'DAY') {
          if (this.isNocturnal) {
            // Nocturnal predators retreat to deep crevices or bottom shadows during daylight
            vy += 12 * deltaSec;
            vx *= 0.65;
          }
        }
      }

      // School flocking: cohesion, directional alignment, gentle separation, and explosive burst scatter on fast hook movement
      if (this.spookAlertTimer > 0) this.spookAlertTimer = Math.max(0, this.spookAlertTimer - deltaSec);
      if (this.schoolId) {
        const school = environment?.schools?.[this.schoolId];
        const hookActive = hook && ['DESCENDING', 'REELING'].includes(hook.state);
        const hSpeed = Number.isFinite(environment?.hookSpeed)
          ? environment.hookSpeed
          : (hookActive ? Math.hypot(hook.vx || 0, hook.vy || 0) : 0);
        const hHoriz = Number.isFinite(environment?.hookHorizSpeed)
          ? environment.hookHorizSpeed
          : (hookActive ? Math.abs(hook.vx || 0) : 0);
        const distHook = hookActive ? Math.hypot(hook.x - this.x, hook.y - this.y) : Infinity;
        const fastClose = hookActive && (hHoriz >= 290 || hSpeed >= 455) && distHook < 175;
        const spookSource = school?.spookOrigin || (fastClose ? { x: hook.x, y: hook.y, power: Math.min(2.1, Math.max(1.0, hSpeed / 455)) } : null);

        if (spookSource && this.schoolScatter <= 1.2) {
          this.schoolScatter = 2.0;
          this.spookAlertTimer = 0.85;
          const dx = this.x - spookSource.x;
          const dy = this.y - spookSource.y;
          const baseAng = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.85;
          const burstSpd = (210 + Math.random() * 90) * (spookSource.power || 1);
          this.schoolBurstVx = Math.cos(baseAng) * burstSpd;
          this.schoolBurstVy = Math.sin(baseAng) * burstSpd * 0.85;
          if (Math.abs(this.schoolBurstVx) > 8) this.direction = this.schoolBurstVx >= 0 ? 1 : -1;
          particles?.emitBubbles?.(this.x, this.y, 1, 5);
        } else if (hookActive && distHook < 68) {
          this.schoolScatter = Math.max(this.schoolScatter, 1.1);
          const sLen = distHook || 1;
          vx += ((this.x - hook.x) / sLen) * 95 * deltaSec;
          vy += ((this.y - hook.y) / sLen) * 78 * deltaSec;
          if (Math.abs(this.x - hook.x) > 4) this.direction = this.x >= hook.x ? 1 : -1;
        } else {
          if (this.schoolScatter > 0) {
            this.schoolScatter = Math.max(0, this.schoolScatter - deltaSec);
          }
          if (school && school.count > 1 && this.schoolScatter <= 0.3) {
            const cx = school.sumX / school.count;
            const cy = school.sumY / school.count;
            const majDir = school.sumDir >= 0 ? 1 : -1;
            // Align swim direction smoothly with the school
            if (this.x > 80 && this.x < worldWidth - 80) {
              this.direction = majDir;
            }
            const targetX = cx + (this.schoolOffset?.x || 0) * majDir;
            const targetY = cy + (this.schoolOffset?.y || 0);
            vx += Math.max(-28, Math.min(28, (targetX - this.x) * 1.4)) * deltaSec;
            vy += Math.max(-22, Math.min(22, (targetY - this.y) * 1.4)) * deltaSec;
            // Soft separation from neighbors
            for (const mate of school.members) {
              if (mate === this) continue;
              const dx = this.x - mate.x;
              const dy = this.y - mate.y;
              const d = Math.hypot(dx, dy);
              if (d > 0.1 && d < 18) {
                vx += (dx / d) * 24 * deltaSec;
                vy += (dy / d) * 18 * deltaSec;
              }
            }
          }
        }
        if (Math.abs(this.schoolBurstVx) > 1 || Math.abs(this.schoolBurstVy) > 1) {
          vx += this.schoolBurstVx * deltaSec;
          vy += this.schoolBurstVy * deltaSec;
          const damp = Math.pow(0.16, deltaSec);
          this.schoolBurstVx *= damp;
          this.schoolBurstVy *= damp;
          this.wiggleTimer += this.wiggleFreq * deltaSec * 1.8;
        }
      }

      // Ocean Currents & Thermoclines: Pull filter feeders (whales, basking sharks, manta rays) along current bands
      if (this.isFilterFeeder && environment?.currentBands) {
        const currentMeters = (this.y - (environment.surfaceY || 220)) / (environment.pixelsPerMeter || 15);
        for (const band of environment.currentBands) {
          if (currentMeters >= band.minMeters && currentMeters <= band.maxMeters) {
            vx += band.direction * band.speed * deltaSec * 0.75;
            break;
          }
        }
      }

      this.x += vx;
      this.y += vy;

      // Larger fins and hair turn inside the tank glass; ocean depth rules stay shared.
      const tankBounds = (this.isAquarium || this._inTank) && this.artworkBounds;
      const tankPadY = tankBounds ? tankBounds.height * this.scale / 2 + 4 : 0;
      const lowerY = this.minY + tankPadY, upperY = Math.max(lowerY, this.maxY - tankPadY);
      // Depth boundary constraints so fish remain in their natural ocean zone
      if (this.y < lowerY) {
        this.y = lowerY;
        if (vy < 0) {
          if (this.movementType === 'vertical_pulse') this.pulseTimer += 1.0;
          this.erraticVy *= -0.5;
        }
      } else if (this.y > upperY) {
        this.y = upperY;
        if (vy > 0) {
          this.erraticVy *= -0.5;
        }
      }

      // Turn around at world boundaries with smooth padding
      const margin = tankBounds ? Math.min(worldWidth / 2, Math.max(50, tankBounds.width * this.scale / 2 + 4)) : 50;
      if (tankBounds) this.x = Math.max(margin, Math.min(worldWidth - margin, this.x));
      if (this.x <= margin && this.direction < 0) {
        this.direction = 1;
        this.erraticVx = Math.abs(this.erraticVx);
      } else if (this.x >= worldWidth - margin && this.direction > 0) {
        this.direction = -1;
        this.erraticVx = -Math.abs(this.erraticVx);
      }

      // Random spontaneous direction turn (except for hover)
      if (this.movementType !== 'hover' && Math.random() < (this.movementType === 'tidal_glide' ? .00012 : .002)) {
        this.direction *= -1;
      }

      // Smooth visual turn pivot (natural turn easing + banking tilt without instant 1-frame snap)
      const targetFacing = this.direction || 1;
      if (!Number.isFinite(this.facingScale)) this.facingScale = targetFacing;
      const turnDiff = targetFacing - this.facingScale;
      if (Math.abs(turnDiff) > 0.02) {
        this.facingScale += turnDiff * Math.min(1, deltaSec * (this.species.shape === 'mermaid' ? 4.2 : 6.5));
        this.turnTilt = (1 - Math.abs(this.facingScale)) * (this.species.shape === 'mermaid' ? 0.05 : 0.22) * -targetFacing;
        if (this.species.shape !== 'mermaid') this.wiggleTimer += this.wiggleFreq * deltaSec * 0.7; // Brisker fin beat while turning
      } else {
        this.facingScale = targetFacing;
        this.turnTilt *= Math.max(0, 1 - deltaSec * 8);
      }
    } else if (this.state === 'HOOKED' && hook) {
      this.isDashing = false;
      this.isCamouflaged = false;
      this.deflectWave = 0;

      positionLineAttachment(this);
      this.wiggleFreq = this.species.shape === 'mermaid' ? 1.35 : this.species.wiggleSpeed * 2.2;
    }
  }

  executeEvasion(hook, particles, worldWidth) {
    const type = this.evasion.type;

    if (type === 'teleport') {
      soundManager.playTeleportWarp();
      if (particles) {
        particles.emitSparkles(this.x, this.y, 18, this.rarityGlow || '#38bdf8');
      }

      const blinkDist = Math.min(135, this.evasion.blinkDist || 130);
      this._warpRings.push({ x: this.x, y: this.y, r: 8, life: 0.75, maxLife: 0.75, color: this.rarityGlow || '#c084fc' });
      const awayAngle = Math.atan2(this.y - hook.y, this.x - hook.x) + (Math.random() - 0.5) * 0.7;
      let newX = this.x + Math.cos(awayAngle) * blinkDist;
      let newY = this.y + Math.sin(awayAngle) * (blinkDist * 0.65);

      if (this.cavernResident && Number.isFinite(this.cavernLeft) && Number.isFinite(this.cavernRight)) {
        newX = Math.max(this.cavernLeft, Math.min(this.cavernRight, newX));
      } else {
        newX = Math.max(70, Math.min(worldWidth - 70, newX));
      }
      const minDepthY = this.minY;
      const maxDepthY = this.maxY;
      newY = Math.max(minDepthY, Math.min(maxDepthY, newY));

      this.x = newX;
      this.y = newY;
      this.direction = this.x < hook.x ? -1 : 1;
      this.teleportFlash = 0.35;
      this._warpRings.push({ x: this.x, y: this.y, r: 10, life: 0.85, maxLife: 0.85, color: '#67e8f9' });
      this.evasionCooldown = Math.max(4.0, this.evasion.cooldown || 4.4);

      if (particles) {
        particles.emitSparkles(this.x, this.y, 22, '#ffffff');
        particles.addFloatingText(this.evasion.label || '⚡ PHASE BLINK!', this.x, this.y - 20, this.rarityColor, 16, '#38bdf8');
      }
    } else if (type === 'dash') {
      soundManager.playDashWhoosh();
      this.isDashing = true;
      this.dashTimer = 0.8;
      this.direction = this.x < hook.x ? -1 : 1;
      this.speed = this.baseSpeed * (this.evasion.speedMult || 4.2);
      this.evasionCooldown = this.evasion.cooldown || 2.2;

      if (particles) {
        particles.emitBubbles(this.x, this.y, 6, 8);
        particles.emitSparkles(this.x, this.y, 12, this.rarityGlow || '#38bdf8');
        particles.addFloatingText(this.evasion.label || '💨 SPEED DASH!', this.x, this.y - 20, '#38bdf8', 16, '#60a5fa');
      }
    } else if (type === 'camouflage') {
      soundManager.playCloakVanish();
      this.isCamouflaged = true;
      this.camoTimer = this.evasion.duration || 1.8;
      this.evasionCooldown = this.evasion.cooldown || 3.0;

      if (particles) {
        particles.emitBubbles(this.x, this.y, 8, 12);
        particles.emitSparkles(this.x, this.y, 14, '#94a3b8');
        particles.addFloatingText(this.evasion.label || '🌫️ SHADOW CLOAK!', this.x, this.y - 20, '#cbd5e1', 16, '#64748b');
      }
    } else if (type === 'smoke') {
      soundManager.playCloakVanish?.();
      const sCol = this.evasion.smokeColor || '#475569';
      for (let i = 0; i < 11; i++) {
        const ang = (i / 11) * Math.PI * 2 + Math.random() * 0.3;
        const spd = 18 + Math.random() * 34;
        this._smokeClouds.push({
          x: this.x + Math.cos(ang) * 8,
          y: this.y + Math.sin(ang) * 8,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 12,
          r: 14 + Math.random() * 14,
          life: 1.35 + Math.random() * 0.45,
          maxLife: 1.8,
          color: sCol,
        });
      }
      this.direction = this.x < hook.x ? -1 : 1;
      this.isDashing = true;
      this.dashTimer = 0.55;
      this.speed = this.baseSpeed * 2.4;
      this.evasionCooldown = Math.max(4.0, this.evasion.cooldown || 4.4);
      if (particles) {
        particles.emitBubbles(this.x, this.y, 10, 14);
        particles.emitSparkles(this.x, this.y, 14, this.rarityGlow || '#cbd5e1');
        particles.addFloatingText(this.evasion.label || '💨 MYSTIC SMOKE SCREEN!', this.x, this.y - 24, '#e2e8f0', 16, sCol);
      }
    } else if (type === 'repel') {
      soundManager.playAuraDeflect();
      const recoilAngle = Math.atan2(this.y - hook.y, this.x - hook.x);
      this.direction = Math.cos(recoilAngle) >= 0 ? 1 : -1;
      this.isDashing = true;
      this.dashTimer = 0.5;
      this.speed = this.baseSpeed * 3.2;
      this.y += Math.sin(recoilAngle) * 18;

      this.deflectWave = 14;
      this.deflectColor = this.rarityGlow || '#38bdf8';
      this.evasionCooldown = this.evasion.cooldown || 2.4;

      if (particles) {
        particles.emitSparkles(this.x, this.y, 16, this.deflectColor);
        particles.addFloatingText(this.evasion.label || '🛡️ FORCE DEFLECTION!', this.x, this.y - 20, '#fde047', 16, '#eab308');
        particles.addTrauma(0.18);
      }
    } else if (type === 'zigzag') {
      soundManager.playDashWhoosh();
      this.direction *= -1;
      this.y += (Math.random() < 0.5 ? -35 : 35);
      this.isDashing = true;
      this.dashTimer = 0.6;
      this.speed = this.baseSpeed * 3.4;
      this.evasionCooldown = this.evasion.cooldown || 2.0;

      if (particles) {
        particles.emitBubbles(this.x, this.y, 6, 8);
        particles.addFloatingText(this.evasion.label || '🌀 SLITHER EVADE!', this.x, this.y - 20, '#a855f7', 16, '#d8b4fe');
      }
    }
  }

  hookTo(hook, slotIndex) {
    // Roll once; reindexing attached fish or re-catching an escape cannot reroll.
    if (!this.weightClass) {
      const traits = rollCatchTraits(Math.random,{glowBoost:this.options.glowMutationBoost||0});
      this.weightClass = traits.weightClass;
      this.mutation = traits.mutation;
      this.weight = Math.round(this.weight * traits.weightMultiplier * 100) / 100;
      const baseSpecial = this._rawSpecialMult || 1;
      const prevApplied = this._appliedSpecialMult || computeCatchSpecialMultiplier(baseSpecial);
      const nextApplied = computeCatchSpecialMultiplier(baseSpecial * traits.weightMultiplier * traits.sellMultiplier);
      const effectiveTraitRatio = prevApplied > 0 ? nextApplied / prevApplied : (traits.weightMultiplier * traits.sellMultiplier);
      this.value = Math.max(1, Math.round(this.value * effectiveTraitRatio));
    }
    this.state = 'HOOKED';
    this.hook = hook;
    this.hookIndex = slotIndex;
    this.isDashing = false;
    this.isCamouflaged = false;
    this.deflectWave = 0;

    this.hookIndex = slotIndex;
    positionLineAttachment(this);
  }

  render(ctx, cameraY = 0, hook = null) {
    drawCreatureWake(ctx, this, cameraY);
    const gene = SANCTUARY_GENES[this.geneticMutation];
    if (!gene) {this.renderSpecies(ctx, cameraY, hook);drawCreatureAccent(ctx,this,cameraY);return;}
    ctx.save();
    ctx.filter = gene.id === 'iridescent' ? `hue-rotate(${Math.round((this.wiggleTimer || 0) * 20) % 360}deg) saturate(1.5)` : gene.filter;
    if (gene.id === 'translucent') ctx.globalAlpha *= .48;
    if (['celestial', 'bioluminescent'].includes(gene.id)) {
      ctx.globalAlpha *= 0.94;
    }
    this.renderSpecies(ctx, cameraY, hook);
    ctx.restore();
    if(gene.id==='albino'){drawCreatureAccent(ctx,this,cameraY);return;}
    ctx.save();ctx.translate(this.x, this.y-cameraY);ctx.fillStyle=gene.color;
    for(let i=0;i<7;i++){const x=Math.sin(i*2.3)*22*this.scale,y=Math.cos(i*1.7)*10*this.scale;ctx.globalAlpha=.55+(i%3)*.15;ctx.beginPath();if(gene.id==='celestial'){ctx.moveTo(x,y-3);ctx.lineTo(x+1,y-1);ctx.lineTo(x+3,y);ctx.lineTo(x,y+3);ctx.lineTo(x-3,y);}else ctx.arc(x,y,gene.id==='bioluminescent'?1.6:.8,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }

  renderSpecies(ctx, cameraY = 0, hook = null) {
    const isHooked = this.state === 'HOOKED';

    // When hooked, position is locked onto the line directly above the hook
    let posX = this.x;
    let posY = this.y;
    if (isHooked && this.hook) {
      positionLineAttachment(this);
      posX = this.x;
      posY = this.y;
    }

    if (!Number.isFinite(posX) || !Number.isFinite(posY)) return;
    const drawY = posY - (Number.isFinite(cameraY) ? cameraY : 0);
    const s = this.species;
    if (!s) return;
    if(s.cavernShape){
      const rawFace = Number.isFinite(this.facingScale) ? this.facingScale : (this.direction || 1);
      const safeFace = Math.abs(rawFace) < 0.08 ? (this.direction || 1) * 0.08 : rawFace;
      ctx.save();
      ctx.translate(posX,drawY);
      if (!this.disguised) ctx.rotate((this.swimAngle || 0) * Math.sign(safeFace) + (this.turnTilt || 0));
      ctx.scale(this.scale * safeFace, this.scale);
      drawCavernFish(ctx,s,this.wiggleTimer||0,this);
      if(this.rareTrait)drawRareTraitOverlay(ctx,this,this.wiggleTimer||0);
      ctx.restore();
      return;
    }
    if(String(s.id).startsWith('hollow_')){
      const rawFace = Number.isFinite(this.facingScale) ? this.facingScale : (this.direction || 1);
      const safeFace = Math.abs(rawFace) < 0.08 ? (this.direction || 1) * 0.08 : rawFace;
      ctx.save();
      ctx.translate(posX,drawY);
      ctx.rotate((this.swimAngle || 0) * Math.sign(safeFace) + (this.turnTilt || 0));
      ctx.scale(this.scale * safeFace, this.scale);
      drawHollowFish(ctx,s,this.wiggleTimer||0,this);
      if(this.rareTrait)drawRareTraitOverlay(ctx,this,this.wiggleTimer||0);
      ctx.restore();
      return;
    }

    // Render expanding kinetic forcefield ripple when repelling
    if (this.deflectWave > 0) {
      ctx.save();
      ctx.strokeStyle = this.deflectColor || '#38bdf8';
      ctx.lineWidth = Math.max(1, 3.5 * (1 - this.deflectWave / 75));
      ctx.globalAlpha = Math.max(0, 1 - this.deflectWave / 75);
      ctx.beginPath();
      ctx.arc(posX, drawY, this.deflectWave, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Render smoke clouds & warp rings emitted by Mythical Wonders
    if (this._smokeClouds?.length) {
      ctx.save();
      for (const puff of this._smokeClouds) {
        const a = Math.max(0, Math.min(0.68, (puff.life / puff.maxLife) * 0.68));
        ctx.globalAlpha = a;
        ctx.fillStyle = puff.color || '#475569';
        ctx.beginPath();
        ctx.arc(puff.x, puff.y - (Number.isFinite(cameraY) ? cameraY : 0), puff.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (this._warpRings?.length) {
      ctx.save();
      for (const ring of this._warpRings) {
        ctx.globalAlpha = Math.max(0, ring.life / ring.maxLife);
        ctx.strokeStyle = ring.color || '#67e8f9';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y - (Number.isFinite(cameraY) ? cameraY : 0), ring.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // A clip on the shared curve; no extra wire branching toward the hook axis.
    if (isHooked && this.hook) {
      ctx.save();
      // Shiny silver tackle clip where fish's mouth is secured to the line
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(posX, drawY, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    try {
    ctx.translate(posX, drawY);

    // Apply camouflage opacity if cloaked
    if (this.isCamouflaged) {
      ctx.globalAlpha = 0.22;
    }

    if (isHooked) {
      // Fish is hooked by its mouth at the tackle clip, body angling naturally with lively wiggle (mermaids sway gently)
      const side = this.hookIndex % 2 === 0 ? 1 : -1;
      const hangAngle = s.shape === 'mermaid'
        ? -Math.PI / 2 + side * 0.16 + Math.sin(this.wiggleTimer * 1.1) * 0.04
        : -Math.PI / 2 + side * 0.22 + Math.sin(this.wiggleTimer * 2.5) * 0.12;
      ctx.rotate(hangAngle);
      ctx.translate(-16, 0); // Aligns fish mouth directly at (posX, drawY)
    } else {
      const rawFacing = Number.isFinite(this.facingScale) ? this.facingScale : (this.direction || 1);
      const visualFacing = Math.abs(rawFacing) < 0.28 ? Math.sign(rawFacing || this.direction || 1) * 0.28 : rawFacing;
      ctx.scale(visualFacing, 1);
      if (this.swimAngle || this.turnTilt) {
        ctx.rotate((this.swimAngle || 0) + (this.turnTilt || 0));
      }
    }

    if (this.isMisleadingMonster && drawPipProjection(ctx, this, hook)) return;

    const renderScale = isHooked
      ? Math.min(1.35, this.scale * (s.isLeviathan || this.scale > 2.2 ? 0.36 : 0.72))
      : this.scale;
    ctx.scale(renderScale, renderScale);

    // Speed lines if currently dashing
    if (this.isDashing) {
      ctx.save();
      ctx.strokeStyle = this.rarityGlow || 'rgba(56, 189, 248, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-28, -6);
      ctx.lineTo(-50, -6);
      ctx.moveTo(-30, 6);
      ctx.lineTo(-55, 6);
      ctx.stroke();
      ctx.restore();
    }

    // Teleport star flash (layered radial halo instead of shadowBlur)
    if (this.teleportFlash > 0) {
      ctx.save();
      const flashAlpha = Math.min(1.0, this.teleportFlash / 0.35);
      ctx.fillStyle = '#38bdf8';
      ctx.globalAlpha = flashAlpha * 0.35;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = flashAlpha;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Flashy visual auras & particles for rarer fish (rare, epic, legendary, leviathan, shiny)
    const isRainbow = s.isRainbow;
    const isEpic = s.rarity === 'epic';
    const isRare = s.rarity === 'rare';
    const isMythicFish = Boolean(this.isMythic || s.isMythic);
    const isGodFish = Boolean(this.isGodTier || s.isGodTier);
    const isLegendary = this.isLegendary || s.rarity === 'legendary' || this.rarity === 'legendary' || !!s.isLegendary || isMythicFish || isGodFish || !!s.isLeviathan;
    const isVoidFish = this.isVoidRealm || s.zone === 7 || this.zone === 7 || s.realmId === 7 || (s.id && s.id.startsWith('realm_7_'));
    const isRareOrHigher = isRare || isEpic || isLegendary || isRainbow || isMythicFish;

    if (!this.options.cardPortrait && !isHooked && !isLegendary && (!isVoidFish ? (s.rarity !== 'common' || isRainbow || isMythicFish || this.isSpecialDeep || s.glowColor) : isRareOrHigher)) {
      const color = RARITY_CONFIG[s.rarity]?.color || '#a78bfa';
      const auraRadius = s.isLeviathan ? (isLegendary ? 115 : 77) : (isLegendary ? 90 : 60);
      drawAura(ctx, this.auraTime, isLegendary ? '#facc15' : color, auraRadius, 0.64);
    }

    // Tiered background auras: standard legendaries keep warm gold; Mythic gets astral prism nebula; God Tier gets celestial solar sanctuary halo.
    const hideRainbow = Boolean(this.options?.disableRainbowLights ?? globalThis.__starlightSettings?.disableLegendaryRainbowLights);
    if (!this.options.cardPortrait && isLegendary && !isHooked) {
      const t = this.auraTime;
      if (isGodFish) {
        drawAura(ctx, t, '#fcd34d', 74, 0.78, '#fff7d6');
        ctx.save();
        ctx.scale(1, 0.64);
        const godGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 68);
        godGrad.addColorStop(0, 'rgba(255, 251, 235, 0.42)');
        godGrad.addColorStop(0.42, 'rgba(251, 191, 36, 0.24)');
        godGrad.addColorStop(0.75, 'rgba(244, 114, 182, 0.14)');
        godGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = godGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 68, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (!hideRainbow) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          // Delicate celestial sun-petals behind sprite
          for (let i = 0; i < 10; i++) {
            const rayAngle = (i * Math.PI * 2) / 10 + t * 0.16;
            const innerR = i % 2 === 0 ? 22 : 28;
            const outerR = i % 2 === 0 ? 60 : 48;
            const grad = ctx.createLinearGradient(
              Math.cos(rayAngle) * innerR,
              Math.sin(rayAngle) * innerR * 0.64,
              Math.cos(rayAngle) * outerR,
              Math.sin(rayAngle) * outerR * 0.64
            );
            grad.addColorStop(0, i % 2 === 0 ? 'rgba(254, 249, 195, 0.34)' : 'rgba(251, 207, 232, 0.28)');
            grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
            ctx.strokeStyle = grad;
            ctx.lineWidth = i % 2 === 0 ? 3.2 : 2.1;
            ctx.beginPath();
            ctx.moveTo(Math.cos(rayAngle) * innerR, Math.sin(rayAngle) * innerR * 0.64);
            ctx.lineTo(Math.cos(rayAngle) * outerR, Math.sin(rayAngle) * outerR * 0.64);
            ctx.stroke();
          }
          // Twin luminous sanctuary halo ellipses + orbiting pearl motes
          ctx.save();
          ctx.scale(1, 0.62);
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.36)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, 56, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(249, 168, 212, 0.32)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(0, 0, 44, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          for (let i = 0; i < 8; i++) {
            const pAngle = i * (Math.PI / 4) - t * 0.32;
            const rx = i % 2 === 0 ? 56 : 44;
            const ry = rx * 0.62;
            const px = Math.cos(pAngle) * rx;
            const py = Math.sin(pAngle) * ry;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 251, 235, 0.85)' : 'rgba(251, 207, 232, 0.8)';
            ctx.beginPath();
            ctx.arc(px, py, i % 2 === 0 ? 2.1 : 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      } else if (isMythicFish) {
        const isGoldMythic = s.id === 'golden_coelacanth';
        drawAura(ctx, t, isGoldMythic ? '#f59e0b' : '#c084fc', 72, isGoldMythic ? 0.78 : 0.80, isGoldMythic ? '#fef9c3' : '#e0f2fe');
        ctx.save();
        ctx.scale(1, 0.62);
        const hueShift = (t * 24) % 360;
        const mythGrad = ctx.createRadialGradient(0, 0, 3, 0, 0, 64);
        if (isGoldMythic) {
          mythGrad.addColorStop(0, 'rgba(255, 251, 235, 0.42)');
          mythGrad.addColorStop(0.45, 'rgba(253, 224, 71, 0.26)');
          mythGrad.addColorStop(0.78, 'rgba(245, 158, 11, 0.14)');
          mythGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        } else {
          mythGrad.addColorStop(0, 'rgba(236, 254, 255, 0.42)');
          mythGrad.addColorStop(0.32, `hsla(${(192 + hueShift * 0.25) % 360}, 94%, 74%, 0.28)`);
          mythGrad.addColorStop(0.66, `hsla(${(292 + hueShift * 0.25) % 360}, 88%, 68%, 0.20)`);
          mythGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
        }
        ctx.fillStyle = mythGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 64, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (isGoldMythic && !isHooked && !this.isAquarium && !this._inTank) {
          // Shimmering golden dust motes & trailing gilded particles (replacing the old blue dots)
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (let g = 0; g < 7; g++) {
            const p = ((t * 0.42 + g * 0.143) % 1 + 1) % 1;
            const gx = -12 - p * 44 + Math.sin(t * 2.1 + g * 1.9) * 5;
            const gy = Math.sin(g * 1.4 + t * 1.5) * 18 - p * 6;
            const alpha = Math.sin(p * Math.PI) * 0.85;
            const r = 1.4 + (g % 3) * 0.65;
            ctx.fillStyle = g % 2 === 0 ? `rgba(254, 249, 195, ${alpha})` : `rgba(251, 191, 36, ${alpha * 0.9})`;
            ctx.beginPath();
            ctx.arc(gx, gy, r, 0, Math.PI * 2);
            ctx.fill();
            if (!hideRainbow && g % 2 === 0) {
              drawRainbowStarSparkle(ctx, gx, gy, 1.45, t * 0.9 + g, 45 + (g % 3) * 5, alpha * 0.9);
            }
          }
          ctx.restore();
        }

        if (!hideRainbow && !this.isAquarium && !this._inTank) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          if (!isGoldMythic) {
            // Ethereal astral veil rays for Mythic entities
            for (let ray = 0; ray < 8; ray++) {
              const ang = (ray * Math.PI) / 4 + t * 0.22;
              const rayGrad = ctx.createLinearGradient(0, 0, Math.cos(ang) * 58, Math.sin(ang) * 36);
              rayGrad.addColorStop(0, ray % 2 === 0 ? 'rgba(165, 243, 252, 0.34)' : 'rgba(244, 114, 182, 0.30)');
              rayGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
              ctx.strokeStyle = rayGrad;
              ctx.lineWidth = ray % 2 === 0 ? 2.6 : 1.8;
              ctx.beginPath();
              ctx.moveTo(Math.cos(ang) * 18, Math.sin(ang) * 11);
              ctx.lineTo(Math.cos(ang) * 58, Math.sin(ang) * 36);
              ctx.stroke();
            }
          }
          for (let ring = 0; ring < 2; ring++) {
            ctx.save();
            ctx.rotate(ring === 0 ? 0.22 : -0.24);
            ctx.scale(1, 0.56);
            ctx.strokeStyle = isGoldMythic
              ? (ring === 0 ? 'rgba(253, 224, 71, 0.42)' : 'rgba(251, 191, 36, 0.32)')
              : (ring === 0 ? 'rgba(103, 232, 249, 0.44)' : 'rgba(244, 114, 182, 0.38)');
            ctx.lineWidth = 1.45;
            ctx.beginPath();
            ctx.arc(0, 0, isGoldMythic ? (ring === 0 ? 44 : 36) : (ring === 0 ? 54 : 43), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          for (let i = 0; i < 6; i++) {
            const angle = i * (Math.PI / 3) + t * 0.28;
            const px = Math.cos(angle) * (isGoldMythic ? 40 : 50);
            const py = Math.sin(angle) * (isGoldMythic ? 23 : 28);
            drawRainbowStarSparkle(ctx, px, py, i % 2 === 0 ? 2.2 : 1.6, t * 0.8 + i, isGoldMythic ? 44 + (i % 3) * 5 : 185 + i * 28, isGoldMythic ? 0.72 : 0.76);
          }
          ctx.restore();
        }
      } else {
        drawAura(ctx, t, '#e8bb60', 52, 0.68, '#fff0be');
      }
    }
    if (isLegendary && !isMythicFish && !isGodFish && !isHooked && !this.isAquarium && !this._inTank) {
      ctx.save();
      if (!hideRainbow) for (let i = 0; i < 3; i++) {
        const angle = i * 2.1 + this.auraTime * .12;
        drawRainbowStarSparkle(ctx, Math.cos(angle) * 34, Math.sin(angle) * 23, 1.7, 0, 190 + i * 35, .55);
      }
      ctx.restore();
    }

    // Elegant compact tackle glint for hooked legendary or void fish
    if (!hideRainbow && isHooked && (isLegendary || isVoidFish || this.isMythic)) {
      ctx.save();
      const t = this.wiggleTimer;
      const glintHue = (t * 80) % 360;
      drawRainbowStarSparkle(ctx, 0, -4, 4.2, t * 1.5, glintHue, 0.85);
      ctx.restore();
    }

    // Ethereal celestial aura and selective orbiting stardust motes reserved for rarer Eternal Horizon species
    if (!hideRainbow && isVoidFish && isRareOrHigher && !isLegendary && !isHooked) {
      ctx.save();
      const auraRadius = s.isLeviathan ? 88 : 44;
      const t = this.wiggleTimer;

      // 1. Subtle cosmic bloom
      const voidGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, auraRadius);
      const cycleHue = (t * 28) % 360;
      voidGrad.addColorStop(0, `hsla(${cycleHue}, 90%, 85%, 0.34)`);
      voidGrad.addColorStop(0.4, `hsla(${(cycleHue + 60) % 360}, 95%, 70%, 0.18)`);
      voidGrad.addColorStop(0.8, `hsla(${(cycleHue + 140) % 360}, 85%, 60%, 0.08)`);
      voidGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');

      ctx.save();
      ctx.scale(1, 0.65);
      ctx.fillStyle = voidGrad;
      ctx.beginPath();
      ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Orbiting stardust motes for rare+ selected void fish
      if (this.hasOrbitingStars && !this.isAquarium && !this._inTank) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let m = 0; m < 3; m++) {
          const moteAngle = m * (Math.PI * 2 / 3) + t * 0.7;
          const moteDistX = (auraRadius * 0.72) + Math.sin(t * 1.6 + m) * 5;
          const moteDistY = (auraRadius * 0.42) + Math.cos(t * 1.4 + m) * 3.5;
          const mx = Math.cos(moteAngle) * moteDistX;
          const my = Math.sin(moteAngle) * moteDistY;
          const mHue = (t * 60 + m * 110) % 360;
          const mSize = 2.4 + Math.sin(t * 3 + m) * 0.7;
          drawRainbowStarSparkle(ctx, mx, my, mSize, t * 1.0 + m, mHue, 0.75);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    if (this.isGodTier && !hideRainbow) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.shadowColor = '#fff4bd'; ctx.shadowBlur = 0;
      for (let i = 0; i < 7; i++) {
        const angle = i * Math.PI * 2 / 7 + this.wiggleTimer * .22;
        const x = Math.cos(angle) * 48, y = Math.sin(angle) * 26;
        ctx.fillStyle = i % 2 ? '#fff7dc' : this.species.primaryColor;
        ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 2, y); ctx.lineTo(x, y + 4); ctx.lineTo(x - 2, y); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    const suppressTrailingDots = s.shape === 'puffin' || s.id === 'realm_1_atlantic_puffin' || s.shape === 'eel' || s.shape === 'ribbon_eel' || s.shape === 'star_ribbon' || /\beel\b/i.test(s.name || '') || s.shape === 'nautilus' || /nautilus/i.test(s.name || '');
    // Trailing rainbow stars reserved for legendary/rainbow; only a select few other fish show subtle dots
    if (!hideRainbow && !isHooked && (isRainbow || isLegendary)) {
      ctx.save();
      const t = this.wiggleTimer;
      for (let p = 0; p < 2; p++) {
        const px = -28 - p * 10 + Math.sin(t * 3 + p) * 3;
        const py = Math.sin(t * 4 + p * 2) * 6;
        const sparkHue = (this.wiggleTimer * 80 + p * 70) % 360;
        const pSize = 1.5 + Math.sin(t + p) * .3;
        const pRot = t * 1.5 + p;
        drawRainbowStarSparkle(ctx, px, py, pSize, pRot, sparkHue, 0.85);
      }
      ctx.restore();
    } else if (!isHooked && !suppressTrailingDots && this.hasDotTrail && isRareOrHigher) {
      ctx.save();
      const t = this.wiggleTimer;
      ctx.fillStyle = isEpic ? '#f472b6' : '#67e8f9';
      for (let p = 0; p < 2; p++) {
        const px = -26 - p * 8 + Math.sin(t * 2.4 + p) * 2.5;
        const py = Math.sin(t * 2.8 + p) * 4.5;
        ctx.beginPath();
        ctx.arc(px, py, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Fantasy species particle trail (only select showcase species)
    if (!isHooked && !suppressTrailingDots && this.hasDotTrail && hasFantasyTrail(s)) {
      ctx.save();
      const trail = s.fantasyTrail;
      const t = this.wiggleTimer;
      if (trail === 'starlight' || trail === 'sparkle' || trail === 'rainbow') {
        ctx.fillStyle = trail === 'rainbow' ? '#f43f5e' : (s.rarity === 'legendary' ? '#fef08a' : '#c4b5fd');
        for (let p = 0; p < 2; p++) {
          const px = -25 - p * 9 + Math.sin(t * 2 + p) * 2.5;
          const py = Math.sin(t * 3 + p) * 4;
          ctx.beginPath();
          ctx.arc(px, py, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (trail === 'biolum' || trail === 'neon' || trail === 'embers' || trail === 'aether' || trail === 'aurora' || trail === 'emerald') {
        ctx.fillStyle = trail === 'embers' ? '#f97316' : trail === 'aether' ? '#e879f9' : trail === 'emerald' ? '#34d399' : '#38bdf8';
        for (let p = 0; p < 2; p++) {
          const px = -24 - p * 8;
          const py = Math.sin(t * 2.2 + p * 1.5) * 4.5;
          ctx.beginPath();
          ctx.arc(px, py, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Crown floating icon above fish if crowned
    const isSunfireEel = s.id === 'sunfire_eel' || s.name === 'Sunfire Eel' || s.name?.includes('Sunfire');
    if (this.crown && !isSunfireEel && !isLegendary) {
      ctx.save();
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = s.rarity === 'legendary' ? '#eab308' : '#c4b5fd';
      ctx.fillText(this.crown === 'gold' && s.rarity === 'legendary' ? '👑' : '◇', 0, -18);
      ctx.restore();
    }

    // Dynamic vibrant color gradients (rainbow for legendary, neon for epic, iridescent for rare)
    let [primary, secondary, finColor] = this.isShiny ? this.shinyColors : this.bodyColors;
    if (this.mutation) {
      primary = { Albino: '#fff1f2', Bioluminescent: '#22d3ee', Gold: s.rarity === 'legendary' ? '#fbbf24' : '#c084fc' }[this.mutation] || primary;
      finColor = { Albino: '#fda4af', Bioluminescent: '#a5f3fc', Gold: s.rarity === 'legendary' ? '#f59e0b' : '#7c3aed' }[this.mutation] || finColor;
    }
    if (this.rareTrait) {
      const shifted = applyRareTraitAppearance(ctx, this.rareTrait, primary, secondary, finColor);
      primary = shifted.primary;
      secondary = shifted.secondary;
      finColor = shifted.finColor;
    }

    if (isRainbow && !this.mutation && !this.isShiny) {
      const hue = (((this.wiggleTimer || 0) * 65 + (this.x || 0) * 0.15) % 360 + 360) % 360;
      const rainbowGrad = ctx.createLinearGradient(-30, -15, 30, 15);
      rainbowGrad.addColorStop(0, `hsl(${hue}, 95%, 60%)`);
      rainbowGrad.addColorStop(0.2, `hsl(${(hue + 55) % 360}, 95%, 62%)`);
      rainbowGrad.addColorStop(0.4, `hsl(${(hue + 110) % 360}, 95%, 65%)`);
      rainbowGrad.addColorStop(0.6, `hsl(${(hue + 175) % 360}, 95%, 62%)`);
      rainbowGrad.addColorStop(0.8, `hsl(${(hue + 235) % 360}, 95%, 65%)`);
      rainbowGrad.addColorStop(1, `hsl(${(hue + 300) % 360}, 95%, 60%)`);
      primary = rainbowGrad;
      secondary = `hsl(${(hue + 180) % 360}, 90%, 75%)`;
      finColor = `hsl(${(hue + 75) % 360}, 95%, 65%)`;
    } else if (isEpic && !s.isLeviathan && !this.mutation && !this.isShiny) {
      const gradient = ctx.createLinearGradient(-25, -12, 25, 12);
      gradient.addColorStop(0, this.bodyColors[0]);
      gradient.addColorStop(.5, '#ec4899');
      gradient.addColorStop(1, this.bodyColors[1]);
      primary = gradient;
    } else if (isRare && !s.isLeviathan && !this.mutation && !this.isShiny) {
      const gradient = ctx.createLinearGradient(-22, -10, 22, 10);
      gradient.addColorStop(0, this.bodyColors[0]);
      gradient.addColorStop(.5, '#38bdf8');
      gradient.addColorStop(1, this.bodyColors[1]);
      primary = gradient;
    } else if (isVoidFish && isRareOrHigher && !s.isLeviathan && !this.mutation && !this.isShiny) {
      const vHue = (((this.wiggleTimer || 0) * 32 + (this.x || 0) * 0.12) % 360 + 360) % 360;
      const gradient = ctx.createLinearGradient(-28, -14, 28, 14);
      gradient.addColorStop(0.0, `hsl(${vHue}, 92%, 56%)`);
      gradient.addColorStop(0.2, `hsl(${(vHue + 60) % 360}, 95%, 62%)`);
      gradient.addColorStop(0.4, `hsl(${(vHue + 120) % 360}, 92%, 56%)`);
      gradient.addColorStop(0.6, `hsl(${(vHue + 180) % 360}, 95%, 62%)`);
      gradient.addColorStop(0.8, `hsl(${(vHue + 240) % 360}, 92%, 58%)`);
      gradient.addColorStop(1.0, `hsl(${(vHue + 300) % 360}, 90%, 56%)`);
      primary = gradient;
      secondary = `hsl(${(vHue + 180) % 360}, 95%, 78%)`;
      finColor = `hsla(${(vHue + 80) % 360}, 95%, 72%, 0.85)`;
    } else if (isVoidFish && !s.isLeviathan && !this.mutation && !this.isShiny) {
      // Calm cosmic sheen for casual common/uncommon Eternal Horizon fish (no rapid swirl)
      primary = this.bodyColors[0] || '#4f46e5';
      secondary = this.bodyColors[1] || '#818cf8';
      finColor = this.bodyColors[2] || '#38bdf8';
    }

    const isCustomTailLeviathan = [
      'colossal_kraken',
      'world_serpent',
      'megalodon_behemoth',
      'gargantuan_angler',
      'void_wyrm',
    ].includes(s.shape);

    const anatomy = getFishAnatomy(s);
    const hasOwnAppendages = this.isAberration || hasExoticArtwork(s) || !!SHOALS_FISH_DESIGNS[s.id] || isBespokeSpecies(s) || Boolean(anatomy) || isEnhancedFishShape(s) || isChronoVoidSpecial(s) || isRareEncounterShape(s) || isCustomTailLeviathan || isSalamanderSpecies(s) || s.isThief || s.shape === 'thief_bandit' || [
      'mossback_turtle', 'sea_turtle', 'nautilus', 'dolphin', 'whale',
      'cuttlefish', 'salp', 'krill', 'copepod', 'seal', 'sea_lion', 'walrus',
      'sea_snake', 'manatee', 'dugong', 'sea_otter', 'penguin', 'albatross',
      'puffin', 'cormorant', 'marine_iguana', 'man_o_war', 'siphonophore',
      'flying_squid', 'velella', 'starfish', 'angelfish', 'sea_butterfly', 'arrow_worm', 'tardigrade',
      'marine_worm', 'octopus', 'squid', 'jellyfish', 'plankton', 'seahorse', 'mermaid',
      'unicorn', 'sea_unicorn'
    ].includes(s.shape);

    const wiggle = Math.sin(this.wiggleTimer) * 4;

    // Tail fin (custom marine creatures and leviathans draw their own distinct appendages/flukes)
    if (!hasOwnAppendages) {
      ctx.save();
      ctx.translate(-16, 0);
      ctx.rotate(wiggle * (s.shape === 'magikart' ? 0.12 : 0.08));
      ctx.fillStyle = finColor;
      ctx.beginPath();
      if (s.shape === 'magikart') {
        ctx.moveTo(0, 0);
        ctx.lineTo(-14, -14);
        ctx.quadraticCurveTo(-18, -4, -22, -10);
        ctx.quadraticCurveTo(-15, 0, -22, 10);
        ctx.quadraticCurveTo(-18, 4, -14, 14);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.moveTo(0, 0);
        ctx.lineTo(-12, -8);
        ctx.quadraticCurveTo(-7, 0, -14, 8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    drawCloudkissedMantle(ctx, this, this.wiggleTimer);
    drawCelestialMantle(ctx, this, this.wiggleTimer);
    if (this.isCelestial) { primary='#8a93d4'; secondary='#d7e9fc'; finColor='#c8b7e8'; }
    if(isAlbinoCreature(this)){primary='#f4f4ee';secondary='#e5d5dc';finColor='#ead0d9';}

    // Body based on shape
    ctx.fillStyle = primary;
    ctx.beginPath();

    const isCustomMarine = drawAberrationFish(ctx, this, this.wiggleTimer) || drawMoonlitKoi(ctx,s,this.wiggleTimer,this) || drawExoticFishArtwork(ctx,s,this.wiggleTimer,this) || drawTrenchFishArtwork(ctx,s,this.wiggleTimer) || drawMermaid(ctx, s, this.wiggleTimer, this) || drawSeahorse(ctx,s,this.wiggleTimer,this) || drawShoalsFish(ctx, s, primary, secondary, finColor, this.wiggleTimer, this) ||
      drawCoralReefCreature(ctx, s, primary, secondary, finColor, this.wiggleTimer, this) ||
      drawBespokeSpecies(ctx, s, primary, secondary, finColor, this.wiggleTimer, this) ||
      drawChronoVoidFish(ctx, s, primary, secondary, finColor, this.wiggleTimer, this) ||
      drawRareEncounterCreature(ctx, s, primary, secondary, finColor, this.wiggleTimer, this) ||
      drawThiefFish(ctx, s, primary, secondary, finColor, this.wiggleTimer, this) ||
      (isSalamanderSpecies(s) && drawSalamanderArtwork(ctx, s, primary, secondary, finColor, this.wiggleTimer)) ||
      drawDistinctFish(ctx, anatomy, primary, secondary, finColor, this.wiggleTimer) ||
      drawMarineCreature(ctx, s.shape, primary, secondary, finColor, wiggle, this.wiggleTimer, s, this) ||
      drawEnhancedFish(ctx, s, primary, secondary, finColor, this.wiggleTimer, this);
    if (isCustomMarine) {
      // Specialized marine creature silhouette rendered
    } else if (s.name === 'Rainbow Narwhal') {
      const rainbow = ctx.createLinearGradient(-28, 0, 28, 0);
      rainbow.addColorStop(0, '#f472b6'); rainbow.addColorStop(.5, '#a78bfa'); rainbow.addColorStop(1, '#67e8f9');
      ctx.fillStyle = this.mutation ? primary : rainbow;
      ctx.ellipse(0, 0, 29, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.moveTo(23, -4); ctx.lineTo(50, -7); ctx.lineTo(23, 1); ctx.closePath(); ctx.fill();
    } else if (s.name === 'Sunken Poseidon Emperor') {
      // Ancient mythological ocean titan: Greek royal mantle, trident crown, laurel leaf scales & sea-god beard
      const titanWave = Math.sin(this.wiggleTimer * 2.8) * 3;
      ctx.fillStyle = primary || '#0284c7';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      // Golden Poseidon Trident Crown fin (Dorsal)
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, -15);
      ctx.lineTo(-2, -32 + titanWave * 0.4);
      ctx.lineTo(2, -32 + titanWave * 0.4);
      ctx.lineTo(4, -15);
      ctx.moveTo(-3, -20);
      ctx.quadraticCurveTo(-14, -22, -12, -30 + titanWave * 0.3);
      ctx.lineTo(-9, -29 + titanWave * 0.3);
      ctx.quadraticCurveTo(-10, -18, -3, -16);
      ctx.moveTo(3, -20);
      ctx.quadraticCurveTo(14, -22, 12, -30 + titanWave * 0.3);
      ctx.lineTo(9, -29 + titanWave * 0.3);
      ctx.quadraticCurveTo(10, -18, 3, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flowing mythical Sea-God beard fin (Ventral)
      ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(12, 6);
      ctx.quadraticCurveTo(10 + titanWave, 24, 4 + titanWave * 1.5, 30);
      ctx.quadraticCurveTo(2, 22, 6, 12);
      ctx.quadraticCurveTo(0 + titanWave * 0.5, 26, -4 + titanWave, 28);
      ctx.quadraticCurveTo(-4, 18, -2, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Classical Greek meander motif flank line
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let m = -14; m <= 8; m += 7) {
        ctx.moveTo(m, -2);
        ctx.lineTo(m + 3, -2);
        ctx.lineTo(m + 3, 2);
        ctx.lineTo(m + 6, 2);
      }
      ctx.stroke();

      // Golden laurel wreath scales along back
      ctx.fillStyle = '#fbbf24';
      for (let l = -12; l <= 10; l += 6) {
        ctx.beginPath();
        ctx.ellipse(l, -8, 2.5, 1.3, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stern Olympian golden eye
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(14, -4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(14.8, -4, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(14.2, -4.8, 1, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.name === 'Atlantean Mer-Knight Fish') {
      // Mythological Corinthian Hoplite warrior fish with helmet crest, Aspis shield & bronze trident spear
      const hopliteWiggle = Math.sin(this.wiggleTimer * 4) * 2;
      ctx.fillStyle = primary || '#0d9488';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bronze Corinthian Helmet on head
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(10, -9);
      ctx.quadraticCurveTo(24, -10, 26, 0);
      ctx.lineTo(16, 7);
      ctx.quadraticCurveTo(10, 4, 10, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flowing red horsehair crest (Plume) on helmet
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(12, -9);
      ctx.quadraticCurveTo(18, -26 + hopliteWiggle, 26, -22 + hopliteWiggle);
      ctx.quadraticCurveTo(22, -14, 24, -8);
      ctx.quadraticCurveTo(17, -12, 12, -9);
      ctx.closePath();
      ctx.fill();

      // Bronze Trident-Spear rostrum extending forward
      ctx.strokeStyle = '#f59e0b';
      ctx.fillStyle = '#f59e0b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(25, 0);
      ctx.lineTo(46, -1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(42, -5); ctx.lineTo(47, -5); ctx.lineTo(44, -1);
      ctx.moveTo(42, 3); ctx.lineTo(47, 3); ctx.lineTo(44, -1);
      ctx.moveTo(43, -1); ctx.lineTo(49, -1);
      ctx.stroke();

      // Golden Aspis hoplite shield emblem on flank
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-2, 0, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-5, 4);
      ctx.lineTo(-2, -4);
      ctx.lineTo(1, 4);
      ctx.stroke();

      // Fierce warrior eye under helmet brow
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(19, -2, 2.8, 1.8, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(19.8, -2, 1.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.name === 'Atlantean Oracle') {
      // Mythological Pythian Oracle: Sacred laurel halo, glowing third eye & prophetic ribbons
      const oraclePulse = Math.sin(this.wiggleTimer * 2.5);
      ctx.fillStyle = primary || '#0284c7';
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sacred golden laurel wreath halo encircling the oracle
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 26 + oraclePulse * 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      for (let leaf = 0; leaf < 8; leaf++) {
        const la = (leaf / 8) * Math.PI * 2 + this.wiggleTimer * 0.2;
        const lx = Math.cos(la) * (26 + oraclePulse * 1.5);
        const ly = Math.sin(la) * (26 + oraclePulse * 1.5);
        ctx.beginPath();
        ctx.ellipse(lx, ly, 3.5, 1.8, la, 0, Math.PI * 2);
        ctx.fill();
      }

      // Prophetic temple ribbon tails
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 1.8;
      for (let r = -1; r <= 1; r++) {
        const rWave = Math.sin(this.wiggleTimer * 3 + r) * 5;
        ctx.beginPath();
        ctx.moveTo(-18, r * 5);
        ctx.quadraticCurveTo(-30, r * 9 + rWave, -42, r * 6 + rWave * 1.4);
        ctx.stroke();
      }

      // Glowing mystical Third Eye of Prophecy on forehead
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(6, -8, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6d28d9';
      ctx.beginPath();
      ctx.arc(6, -8, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Serene all-knowing main eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(12, -2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(12.5, -2, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(12, -2.7, 0.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.name === 'Poseidon Crested Swordfish') {
      // Ancient mythological royal swordfish: Golden three-pronged Trident rostrum & Olympian fin crest
      const swordWiggle = Math.sin(this.wiggleTimer * 3.5) * 3;
      ctx.fillStyle = primary || '#0284c7';
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flaring Olympian crested dorsal fin
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.quadraticCurveTo(0, -28 + swordWiggle, 16, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Three-pronged golden Trident rostrum
      ctx.strokeStyle = '#fbbf24';
      ctx.fillStyle = '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(52, -1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(48, -5); ctx.lineTo(53, -5); ctx.lineTo(50, -1);
      ctx.moveTo(48, 3); ctx.lineTo(53, 3); ctx.lineTo(50, -1);
      ctx.stroke();

      // Royal eye
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(18, -2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(18.5, -2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.shape === 'star_ribbon') {
      // Abyssal Star-Weaver: Celestial translucent ribbon eel
      ctx.ellipse(0, 0, 36, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.quadraticCurveTo(0, Math.sin(this.wiggleTimer * 1.6) * 2.2, 28, 0);
      ctx.stroke();
    } else if (s.shape === 'mossback_turtle') {
      // Kelpback Turtle / Mossback Turtle: Adorable leafy sea turtle with gentle rowing flippers & sparkling eyes
      const turtleWiggle = Math.sin(this.wiggleTimer * 2.2);

      // 1. Rear flippers & tiny pointed tail
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(-18, 0); ctx.lineTo(-24, 0); ctx.lineTo(-18, 2); ctx.closePath();
      ctx.ellipse(-14, -10, 4, 8, -0.4 + turtleWiggle * 0.1, 0, Math.PI * 2);
      ctx.ellipse(-14, 10, 4, 8, 0.4 - turtleWiggle * 0.1, 0, Math.PI * 2);
      ctx.fill();

      // 2. Front paddle flippers (smooth rowing motion)
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(6, side * 11);
        ctx.rotate(side * (0.35 + turtleWiggle * 0.22));
        ctx.beginPath();
        ctx.ellipse(0, side * 6, 4.2, 13, side * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = '#22c55e';
        ctx.fill();
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // 3. Cute rounded head extending forward
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(22, 0, 7.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Cute big dark eye with sparkling white highlights
      const eyeX = 23, eyeY = -2;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(eyeX - 0.7, eyeY - 0.7, 1.0, 0, Math.PI * 2);
      ctx.arc(eyeX + 0.8, eyeY + 0.6, 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Sweet blushing cheek & smiling mouth
      ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
      ctx.beginPath();
      ctx.arc(20, 2.5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(25, 1, 2, 0.1, Math.PI * 0.7);
      ctx.stroke();

      // 4. Carapace Shell (Plump dome with mossy kelp fronds)
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shell dome countershading
      const shellGrad = ctx.createRadialGradient(-2, -3, 3, 0, 0, 18);
      shellGrad.addColorStop(0, '#4ade80');
      shellGrad.addColorStop(0.5, '#22c55e');
      shellGrad.addColorStop(1, '#15803d');
      ctx.fillStyle = shellGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Scute markings (hexagonal plates pattern)
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-2, 0, 6, 0, Math.PI * 2);
      ctx.stroke();
      for (let sc = 0; sc < 5; sc++) {
        const scAng = (sc / 5) * Math.PI * 2 + 0.3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(scAng) * 6 - 2, Math.sin(scAng) * 6);
        ctx.lineTo(Math.cos(scAng) * 16 - 2, Math.sin(scAng) * 12);
        ctx.stroke();
      }

    } else if (s.shape === 'aurora_billfish') {
      // Aurora Sailfin: Polar billfish with aurora dorsal fin
      ctx.ellipse(0, 0, 30, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(6, 182, 212, 0.85)';
      ctx.beginPath();
      ctx.moveTo(-16, -6);
      ctx.quadraticCurveTo(0, -28 + Math.sin(this.wiggleTimer) * 4, 14, -6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(25, 0);
      ctx.lineTo(46, -1);
      ctx.stroke();
    } else if (s.shape === 'golden_coelacanth') {
      // Golden Coelacanth: Heavy prehistoric armor plates
      ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2;
      for (let sc = -14; sc <= 14; sc += 7) {
        ctx.beginPath();
        ctx.arc(sc, 0, 6, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
    } else if (s.shape === 'magikart') {
      // Magikart: Iconic orange-red carp with 3-pointed golden crown fin, yellow whiskers & derpy eyes!
      // 1. Chunky orange-red carp body
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flank scale pattern (cream diamond scales)
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(-2, -3);
      ctx.lineTo(-6, 2);
      ctx.lineTo(-10, -3);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(3, -7);
      ctx.lineTo(7, -2);
      ctx.lineTo(3, 3);
      ctx.lineTo(-1, -2);
      ctx.closePath();
      ctx.fill();

      // 2. 3-Pointed Golden Royal Crown Fin on Back (Dorsal)
      ctx.fillStyle = finColor;
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-14, -12);
      ctx.lineTo(-11, -24);
      ctx.lineTo(-6, -15);
      ctx.lineTo(0, -27);
      ctx.lineTo(6, -15);
      ctx.lineTo(11, -24);
      ctx.lineTo(14, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 3. 3-Pointed Golden Ventral Fin on Belly
      ctx.beginPath();
      ctx.moveTo(-10, 12);
      ctx.lineTo(-8, 22);
      ctx.lineTo(-4, 15);
      ctx.lineTo(0, 24);
      ctx.lineTo(4, 15);
      ctx.lineTo(8, 22);
      ctx.lineTo(10, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 4. Pectoral Fin (white/cream flapping fin)
      const flap = Math.sin(this.wiggleTimer * 1.5) * 6;
      ctx.fillStyle = '#fef9c3';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-2, 4, 8, 5, 0.4 + flap * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 5. Open Pink 'O' Gasping Mouth at front
      ctx.fillStyle = '#fb7185';
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(22, 2, 4.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 6. Long Golden Wavy Whiskers (Barbels) streaming from cheek
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      const whiskerWiggle = Math.sin(this.wiggleTimer * 1.2) * 5;
      // Top whisker
      ctx.beginPath();
      ctx.moveTo(14, 5);
      ctx.bezierCurveTo(24, 12 + whiskerWiggle, 28, 22 - whiskerWiggle, 36, 28 + whiskerWiggle);
      ctx.stroke();
      // Bottom whisker
      ctx.beginPath();
      ctx.moveTo(11, 8);
      ctx.bezierCurveTo(18, 18 - whiskerWiggle, 22, 28 + whiskerWiggle, 28, 36 - whiskerWiggle);
      ctx.stroke();
    } else if (s.shape === 'siren_ray') {
      // The Whispering Siren Ray: Royal manta ray
      ctx.moveTo(0, -22);
      ctx.lineTo(24, 0);
      ctx.lineTo(0, 22);
      ctx.lineTo(-20, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.arc(20, -6, 3, 0, Math.PI * 2);
      ctx.arc(20, 6, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = finColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(-44, 0);
      ctx.stroke();
    } else if (s.shape === 'clockwork_nautilus') {
      // Clockwork Nautilus: Spiral shell with exposed gear-work
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2.5;
      for (let arm = 0; arm < 4; arm++) {
        const startAngle = (arm / 4) * Math.PI * 2 + this.wiggleTimer * 0.15;
        const r1 = 5 + arm * 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, r1, startAngle, startAngle + Math.PI * 0.8);
        ctx.stroke();
      }

      ctx.strokeStyle = finColor;
      ctx.lineWidth = 2;
      const gearCount = 10;
      for (let g = 0; g < gearCount; g++) {
        const ga = (g / gearCount) * Math.PI * 2 + this.wiggleTimer * 0.25;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ga) * 18, Math.sin(ga) * 18);
        ctx.lineTo(Math.cos(ga) * 23, Math.sin(ga) * 23);
        ctx.stroke();
      }

      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.shape === 'eclipse_moon_jelly') {
      // Eclipse Moon-Jelly: Dark celestial bell with radiant corona
      const pulse = 0.88 + Math.abs(Math.sin(this.wiggleTimer * 0.9)) * 0.15;

      ctx.strokeStyle = `rgba(196, 181, 253, 0.7)`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 21 * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = finColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      // Trailing luminous tentacles
      ctx.strokeStyle = `rgba(167, 139, 250, 0.65)`;
      ctx.lineWidth = 1.5;
      for (let t = -3; t <= 3; t++) {
        const tx = t * 5;
        ctx.beginPath();
        ctx.moveTo(tx, 16);
        ctx.quadraticCurveTo(
          tx + Math.sin(this.wiggleTimer + t) * 7,
          24 + t * 2,
          tx + Math.cos(this.wiggleTimer * 0.7 + t) * 5,
          36 + Math.abs(t) * 3
        );
        ctx.stroke();
      }
    } else if (s.shape === 'eel') {
      ctx.ellipse(0, 0, 30, 6, 0, 0, Math.PI * 2);
    } else if (s.shape === 'disc' || s.shape === 'oval') {
      ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2);
    } else if (s.shape === 'seahorse') {
      ctx.ellipse(0, -6, 7, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(0, 8, 5, 10, 0, 0, Math.PI * 2);
    } else if (s.shape === 'octopus') {
      ctx.ellipse(-2, 0, 16, 13, 0, 0, Math.PI * 2);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 3;
      for (let t = -8; t <= 8; t += 4) {
        ctx.beginPath();
        ctx.moveTo(10, t);
        ctx.quadraticCurveTo(20, t + wiggle, 26, t * 1.3);
        ctx.stroke();
      }
    } else if (s.shape === 'squid') {
      ctx.moveTo(-18, 0);
      ctx.lineTo(8, -10);
      ctx.lineTo(16, 0);
      ctx.lineTo(8, 10);
      ctx.closePath();
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 2;
      for (let t = -6; t <= 6; t += 3) {
        ctx.beginPath();
        ctx.moveTo(14, t);
        ctx.quadraticCurveTo(24, t + wiggle, 30, t * 1.4);
        ctx.stroke();
      }
    } else if (['shark', 'whale', 'swordfish', 'narwhal'].includes(s.shape)) {
      ctx.beginPath(); ctx.ellipse(0, 0, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = finColor;
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.lineTo(2, -22);
      ctx.lineTo(12, -10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = primary;

      if (s.shape === 'swordfish' || s.shape === 'narwhal') {
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(44, 0);
        ctx.stroke();
      }
    } else if (s.shape === 'colossal_kraken') {
      // 1. Colossal Abyssal Kraken: Giant undulating mantle, 8 waving bioluminescent tentacles with suckers & hypnotic golden eye
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(-6, -22);
      ctx.bezierCurveTo(-36, -26, -58, -14, -58, 0);
      ctx.bezierCurveTo(-58, 14, -36, 26, -6, 22);
      ctx.bezierCurveTo(8, 18, 14, 10, 14, 0);
      ctx.bezierCurveTo(14, -10, 8, -18, -6, -22);
      ctx.closePath();
      ctx.fill();

      // Glowing bio-luminescent mantle runes
      ctx.strokeStyle = s.glowColor || '#e879f9';
      ctx.lineWidth = 1.8;
      ctx.shadowColor = s.glowColor || '#e879f9';
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(-22, -8, 5, 0, Math.PI * 2);
      ctx.arc(-36, 0, 7, 0, Math.PI * 2);
      ctx.arc(-22, 8, 5, 0, Math.PI * 2);
      ctx.stroke();

      // 8 Undulating tentacles with glowing suction cups
      for (let t = 0; t < 8; t++) {
        const spreadY = (t - 3.5) * 6;
        const tWave = Math.sin(this.wiggleTimer * 1.6 + t * 0.7) * 10;
        const tLen = 46 + (t % 2 === 0 ? 14 : 0);

        ctx.strokeStyle = primary;
        ctx.lineWidth = Math.max(2, 4.5 - Math.abs(t - 3.5) * 0.4);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(10, spreadY * 0.5);
        ctx.bezierCurveTo(
          24, spreadY + tWave * 0.5,
          36, spreadY * 1.2 + tWave,
          10 + tLen, spreadY * 1.3 - tWave
        );
        ctx.stroke();

        // Glowing suction cups
        ctx.fillStyle = s.glowColor || '#38bdf8';
        for (let sIdx = 1; sIdx <= 3; sIdx++) {
          const sx = 10 + (tLen * sIdx) / 3.8;
          const sy = spreadY * 0.8 + tWave * (sIdx / 3);
          ctx.beginPath();
          ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Massive hypnotic golden kraken eye
      const eyeX = -4;
      const eyeY = -5;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, 9.5, 7.2, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, 6.5, 4.8, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, 1.8, 4.2, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(eyeX + 1.8, eyeY - 1.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.shape === 'world_serpent') {
      // 2. Jörmungandr the Void Serpent: Undulating multi-segment sea dragon with rainbow dorsal spines
      const segmentCount = 6;
      for (let seg = segmentCount; seg >= 0; seg--) {
        const segT = seg / segmentCount;
        const segX = 22 - seg * 13;
        const wave = Math.sin(this.wiggleTimer * 2.2 - seg * 0.55) * 11;
        const radiusX = 13 * (1 - segT * 0.4);
        const radiusY = 10 * (1 - segT * 0.4);

        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.ellipse(segX, wave, radiusX, radiusY, wave * 0.04, 0, Math.PI * 2);
        ctx.fill();

        // Glowing dorsal spines
        if (seg > 0) {
          ctx.fillStyle = s.glowColor || '#818cf8';
          ctx.beginPath();
          ctx.moveTo(segX - 3, wave - radiusY);
          ctx.lineTo(segX, wave - radiusY - 9 * (1 - segT * 0.3));
          ctx.lineTo(segX + 3, wave - radiusY);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Dragon head with horns, whiskers and glowing eye
      const headWave = Math.sin(this.wiggleTimer * 2.2) * 11;
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(18, headWave - 9);
      ctx.lineTo(38, headWave - 4);
      ctx.lineTo(36, headWave + 5);
      ctx.lineTo(18, headWave + 10);
      ctx.closePath();
      ctx.fill();

      // Dragon horns sweeping back
      ctx.fillStyle = s.finColor || '#6366f1';
      ctx.beginPath();
      ctx.moveTo(20, headWave - 8);
      ctx.quadraticCurveTo(8, headWave - 22, -4, headWave - 18);
      ctx.quadraticCurveTo(10, headWave - 13, 24, headWave - 6);
      ctx.closePath();
      ctx.fill();

      // Cosmic whiskers
      ctx.strokeStyle = s.secondaryColor || '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(34, headWave + 2);
      ctx.quadraticCurveTo(46, headWave + 10 + Math.sin(this.wiggleTimer * 2) * 6, 56, headWave + 7);
      ctx.stroke();

      // Sharp fangs
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(28, headWave + 3);
      ctx.lineTo(31, headWave + 8);
      ctx.lineTo(34, headWave + 3);
      ctx.closePath();
      ctx.fill();

      // Radiant void eye
      ctx.fillStyle = s.eyeColor || '#a5f3fc';
      ctx.shadowColor = s.glowColor || '#818cf8';
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(26, headWave - 3, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(27, headWave - 3, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.shape === 'megalodon_behemoth') {
      // 3. Apex Abyssal Megalodon: Colossal apex shark with volcanic magma fissures and serrated jaws
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Giant apex dorsal fin with battle scar notches
      ctx.fillStyle = finColor;
      ctx.beginPath();
      ctx.moveTo(-6, -14);
      ctx.lineTo(4, -36);
      ctx.lineTo(12, -26);
      ctx.lineTo(10, -22);
      ctx.lineTo(18, -14);
      ctx.closePath();
      ctx.fill();

      // Huge crescent caudal tail
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.quadraticCurveTo(-46, -26, -58, -32);
      ctx.quadraticCurveTo(-48, 0, -58, 28);
      ctx.quadraticCurveTo(-44, 20, -36, 0);
      ctx.closePath();
      ctx.fill();

      // Volcanic magma scars pulsing across flanks
      ctx.save();
      ctx.strokeStyle = s.secondaryColor || '#f97316';
      ctx.lineWidth = 2.4;
      const pulseMagma = 0.8 + Math.sin(this.wiggleTimer * 3) * 0.2;
      ctx.globalAlpha = pulseMagma;
      ctx.beginPath();
      ctx.moveTo(-16, -6);
      ctx.lineTo(-4, 2);
      ctx.lineTo(8, -4);
      ctx.lineTo(20, 3);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.lineTo(4, 10);
      ctx.lineTo(14, 5);
      ctx.stroke();
      ctx.restore();

      // Glowing volcanic gill slits
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        ctx.moveTo(10 + g * 4, -4);
        ctx.lineTo(8 + g * 4, 8);
        ctx.stroke();
      }

      // Cavernous jaw with triangular razor teeth
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      for (let tooth = 0; tooth < 4; tooth++) {
        const tx = 25 + tooth * 4;
        ctx.moveTo(tx, 3);
        ctx.lineTo(tx + 2, 8);
        ctx.lineTo(tx + 4, 3);
      }
      ctx.closePath();
      ctx.fill();

      // Glowing red predatory eye with heavy armored brow
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(28, -6, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = s.eyeColor || '#ef4444';
      ctx.beginPath();
      ctx.arc(28, -6, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.shape === 'gargantuan_angler') {
      // 4. Gargantuan Abyssal Dreadnought: Bulky armored angler with giant celestial star lure & crystal needle fangs
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.ellipse(0, 2, 34, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      // Armored dorsal spines
      ctx.fillStyle = finColor;
      for (let sp = -18; sp <= 10; sp += 7) {
        ctx.beginPath();
        ctx.moveTo(sp - 3, -18);
        ctx.lineTo(sp, -27);
        ctx.lineTo(sp + 3, -18);
        ctx.closePath();
        ctx.fill();
      }

      // Wide fan tail fin
      ctx.fillStyle = finColor;
      ctx.beginPath();
      ctx.moveTo(-30, 2);
      ctx.lineTo(-48, -16);
      ctx.quadraticCurveTo(-42, 2, -48, 20);
      ctx.closePath();
      ctx.fill();

      // Cavernous undershot jaw with needle crystal fangs
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.moveTo(14, 2);
      ctx.lineTo(34, 4);
      ctx.lineTo(32, 18);
      ctx.lineTo(14, 16);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#a5f3fc';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      for (let f = 0; f < 5; f++) {
        const fx = 16 + f * 4;
        ctx.beginPath();
        ctx.moveTo(fx, 16);
        ctx.lineTo(fx + 1.5, 5);
        ctx.lineTo(fx + 3, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Massive arching illicium lure stalk with glowing celestial star lantern
      const lureWiggle = Math.sin(this.wiggleTimer * 2) * 5;
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(6, -20);
      ctx.bezierCurveTo(12, -42, 32, -44 + lureWiggle, 36, -30 + lureWiggle);
      ctx.stroke();

      const lanternX = 36;
      const lanternY = -30 + lureWiggle;
      const bulbPulse = 1.0 + Math.sin(this.wiggleTimer * 4) * 0.25;

      ctx.fillStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.beginPath();
      ctx.arc(lanternX, lanternY, 14 * bulbPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lanternX, lanternY, 5 * bulbPulse, 0, Math.PI * 2);
      ctx.fill();

      // Lateral line photophores
      ctx.fillStyle = s.secondaryColor || '#22d3ee';
      ctx.shadowColor = s.secondaryColor || '#22d3ee';
      ctx.shadowBlur = 0;
      for (let p = -18; p <= 12; p += 6) {
        ctx.beginPath();
        ctx.arc(p, 4, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Piercing pale cyan eye
      ctx.fillStyle = s.eyeColor || '#67e8f9';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(20, -6, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(20, -6, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.shape === 'void_wyrm') {
      // 5. Astral Void Wyrm: Celestial dragon with 4 flapping nebula wings & constellation scales
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      // Astral tail frills
      const tailWiggle = Math.sin(this.wiggleTimer * 2.5) * 8;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.quadraticCurveTo(-54, tailWiggle - 14, -68, tailWiggle - 22);
      ctx.quadraticCurveTo(-58, tailWiggle, -68, tailWiggle + 18);
      ctx.quadraticCurveTo(-50, tailWiggle + 8, -36, 0);
      ctx.closePath();
      ctx.fillStyle = finColor;
      ctx.fill();

      // 4 Flapping glowing translucent nebula wings
      const wingFlap = Math.sin(this.wiggleTimer * 2.8) * 16;
      ctx.save();
      ctx.fillStyle = 'rgba(236, 72, 153, 0.75)';
      ctx.shadowColor = '#f472b6';
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(-6, -10);
      ctx.quadraticCurveTo(8, -36 + wingFlap, 24, -42 + wingFlap);
      ctx.quadraticCurveTo(14, -20 + wingFlap * 0.5, 8, -10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(168, 85, 247, 0.7)';
      ctx.beginPath();
      ctx.moveTo(-22, -8);
      ctx.quadraticCurveTo(-14, -28 + wingFlap * 0.8, -2, -32 + wingFlap * 0.8);
      ctx.quadraticCurveTo(-10, -18 + wingFlap * 0.4, -12, -8);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.beginPath();
      ctx.moveTo(-4, 10);
      ctx.quadraticCurveTo(6, 28 - wingFlap * 0.6, 18, 32 - wingFlap * 0.6);
      ctx.quadraticCurveTo(10, 18 - wingFlap * 0.3, 6, 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Constellation stars across body
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 0;
      const stars = [
        [-22, -2], [-14, 4], [-4, -3], [6, 2], [16, -4], [26, 1]
      ];
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(stars[0][0], stars[0][1]);
      for (let sIdx = 1; sIdx < stars.length; sIdx++) {
        ctx.lineTo(stars[sIdx][0], stars[sIdx][1]);
      }
      ctx.stroke();
      for (const [sx, sy] of stars) {
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Astral horns
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.moveTo(24, -10);
      ctx.quadraticCurveTo(12, -26, 0, -24);
      ctx.quadraticCurveTo(16, -16, 28, -8);
      ctx.closePath();
      ctx.fill();

      // Starlight whiskers
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(36, 0);
      ctx.quadraticCurveTo(50, 8 + Math.sin(this.wiggleTimer * 2) * 5, 58, 4);
      ctx.stroke();

      // Radiant celestial eye
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(30, -4, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4c0519';
      ctx.beginPath();
      ctx.arc(30.5, -4, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (s.shape === 'ray') {
      ctx.moveTo(0, -18);
      ctx.lineTo(20, 0);
      ctx.lineTo(0, 18);
      ctx.lineTo(-18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = finColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.quadraticCurveTo(-28, wiggle, -40, 0);
      ctx.stroke();
    } else {
      ctx.ellipse(0, 0, 20, 10, 0, 0, Math.PI * 2);
    }
    if (!isCustomMarine) {
      ctx.fill();

      // Belly stripe accent (skip for magikart and custom leviathans which have custom flank art)
      if (s.shape !== 'magikart' && !isCustomTailLeviathan) {
        ctx.fillStyle = secondary;
        ctx.beginPath();
        ctx.ellipse(0, 4, 14, 5, 0, 0, Math.PI);
        ctx.fill();
      }

      // Species markings make members of a realm distinguishable at a glance.
      if (s.pattern && !isSunfireEel) {
        ctx.save();
        ctx.globalAlpha *= 0.7;
        ctx.strokeStyle = secondary;
        ctx.fillStyle = secondary;
        ctx.lineWidth = 2;
        if (s.pattern === 'stripe') {
          ctx.beginPath(); ctx.moveTo(-12, -1); ctx.lineTo(10, -1); ctx.stroke();
        } else {
          for (let n = 0; n < 4; n++) {
            const x = -10 + n * 5;
            ctx.beginPath();
            if (s.pattern === 'spots') ctx.arc(x, -3 + n % 2 * 4, 1.8, 0, Math.PI * 2);
            else if (s.pattern === 'bands') ctx.rect(x, -6, 2, 11);
            else { ctx.moveTo(x, -5); ctx.lineTo(x + 2, -2); ctx.lineTo(x, 1); ctx.lineTo(x - 2, -2); ctx.closePath(); }
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Eye (custom leviathans already rendered their unique eyes)
      if (s.shape === 'magikart') {
        const eyeX = 12;
        const eyeY = -4;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(eyeX + 0.5, eyeY, 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Eye catchlight
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(eyeX + 1.8, eyeY - 1.5, 1.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (!isCustomTailLeviathan) {
        const eyeX = s.shape === 'squid' ? 6 : s.shape === 'octopus' ? 4 : 11;
        const eyeY = -3;
        ctx.fillStyle = s.eyeColor || '#ffffff';
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(eyeX + 0.5, eyeY, 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Eye catchlight
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(eyeX + 1.2, eyeY - 1, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Hellfire Abyss: Unique, species-tailored volcanic and lava monster artwork
    if (this.isCaldera && !isHooked) {
      if (ENHANCED_FISH_VISUALS && renderCalderaEnhancedAccent(ctx, this, primary, secondary, finColor)) {
        // Enhanced Caldera glow/veins already keep eyes & silhouettes sharp
      } else {
      ctx.save();
      const s = this.species;
      const sh = s.shape || 'oval';
      const name = s.name || '';
      const t = this.wiggleTimer;

      if (sh === 'shark' || sh === 'whale') {
        // 1. Obsidian Armored Apex Hunter (Plated basalt scales & glowing thermal gill slits)
        ctx.fillStyle = 'rgba(28, 25, 23, 0.85)';
        for (let p = -2; p <= 1; p++) {
          const px = p * 12;
          ctx.beginPath();
          ctx.moveTo(px, -8);
          ctx.lineTo(px + 9, -2);
          ctx.lineTo(px + 4, 6);
          ctx.lineTo(px - 5, 2);
          ctx.closePath();
          ctx.fill();
        }
        // Thermal gill slits
        ctx.strokeStyle = '#f97316';
        ctx.shadowColor = '#ea580c';
        ctx.shadowBlur = 5;
        ctx.lineWidth = 1.4;
        for (let g = 0; g < 3; g++) {
          ctx.beginPath();
          ctx.moveTo(8 + g * 3.5, -4);
          ctx.lineTo(6 + g * 3.5, 3);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      } else if (sh === 'eel' || sh === 'serpent' || name.includes('Serpent') || name.includes('Oarfish') || name.includes('Loach')) {
        // 2. Molten Wyrm & Rift Serpent (Segmented glowing molten magma core beneath basalt ribs)
        ctx.strokeStyle = '#ea580c';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 6;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(14, 0);
        ctx.stroke();

        ctx.strokeStyle = '#1c1917';
        ctx.shadowBlur = 0;
        ctx.lineWidth = 2.0;
        for (let r = -4; r <= 3; r++) {
          const rx = r * 5;
          ctx.beginPath();
          ctx.moveTo(rx, -5);
          ctx.lineTo(rx, 5);
          ctx.stroke();
        }
      } else if (sh === 'swordfish' || sh === 'predator' || name.includes('Pike') || name.includes('Needlefish') || name.includes('Marlin')) {
        // 3. Magma-Tempered Rostrum Blade & Ember Crest
        ctx.strokeStyle = '#fef08a';
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 8;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(14, -2);
        ctx.lineTo(34, -2);
        ctx.stroke();

        ctx.fillStyle = '#dc2626';
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(-8, -9);
        ctx.lineTo(4, -15);
        ctx.lineTo(10, -8);
        ctx.closePath();
        ctx.fill();
      } else if (sh === 'squid' || sh === 'octopus') {
        // 4. Fire Opal Cephalopod (Prismatic incandescent fire-opal jewel mantle & smoky basalt tips)
        ctx.fillStyle = '#f97316';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(2, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(3, -0.5, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#1c1917';
        for (let tent = -2; tent <= 2; tent++) {
          ctx.fillRect(-18 + Math.abs(tent), tent * 3 - 1, 4, 2);
        }
      } else if (sh === 'ray') {
        // 5. Volcanic Glass Ray & Throne Manta (Obsidian glass wing bevels & liquid gold molten rim)
        ctx.strokeStyle = '#facc15';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 6;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-8, -14);
        ctx.quadraticCurveTo(6, -10, 10, 0);
        ctx.quadraticCurveTo(6, 10, -8, 14);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Spiracle vents
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.arc(4, -4, 1.8, 0, Math.PI * 2);
        ctx.arc(4, 4, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (sh === 'disc' || sh === 'boxfish') {
        // 6. Smoldering Hearth Opah / Scoria Puffer (Porous volcanic basalt crust & smoldering hearth core)
        ctx.fillStyle = 'rgba(234, 88, 12, 0.45)';
        ctx.shadowColor = '#ea580c';
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Vesicular basalt pores
        ctx.fillStyle = '#1c1917';
        for (let p = 0; p < 4; p++) {
          const ang = (p * Math.PI) / 2 + 0.4;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * 5, Math.sin(ang) * 5, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // 7. Hydrothermal Vent & Floor Dweller (Sulfur deposits, geothermal mineral crests)
        ctx.fillStyle = '#eab308';
        ctx.shadowColor = '#ca8a04';
        ctx.shadowBlur = 5;
        for (let d = 0; d < 3; d++) {
          ctx.beginPath();
          ctx.arc(-6 + d * 6, 5, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;

        // Geothermal vent chimney fin
        ctx.strokeStyle = '#44403c';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-4, -7);
        ctx.lineTo(-2, -12);
        ctx.lineTo(2, -12);
        ctx.lineTo(4, -7);
        ctx.stroke();
      }

      ctx.restore();
      }
    }

    // Eternal Horizon: Super mythical celestial constellation artwork for select Realm 7 fish
    if (!hideRainbow && isVoidFish && !isHooked && this.hasOrbitingStars) {
      ctx.save();
      const t = this.wiggleTimer;

      // 1. Shimmering celestial constellation stars along the flank
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const constelPts = [
        { x: -14, y: -2 },
        { x: -6, y: -4 },
        { x: 2, y: 1 },
        { x: 10, y: -2 }
      ];
      ctx.strokeStyle = 'rgba(224, 231, 255, 0.4)';
      ctx.lineWidth = 0.9;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(constelPts[0].x, constelPts[0].y);
      for (let i = 1; i < constelPts.length; i++) {
        ctx.lineTo(constelPts[i].x, constelPts[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < constelPts.length; i++) {
        const pt = constelPts[i];
        const starHue = (t * 60 + i * 80) % 360;
        const starSize = 2.8 + Math.sin(t * 3 + i * 1.5) * 1.0;
        drawRainbowStarSparkle(ctx, pt.x, pt.y, starSize, t * 0.8 + i, starHue, 0.85);
      }
      ctx.restore();

      // 2. Ethereal radiant star eye glint for non-legendary void fish
      if (!isLegendary) {
        const eyeX = s.shape === 'squid' ? 6 : s.shape === 'octopus' ? 4 : 11;
        const eyeY = -3;
        const eyeHue = (t * 90) % 360;
        drawRainbowStarSparkle(ctx, eyeX, eyeY, 3.2 + Math.sin(t * 4) * 0.8, t * 1.5, eyeHue, 0.9);
      }

      ctx.restore();
    }

    if (this.rareTrait) {
      drawRareTraitOverlay(ctx, this, this.wiggleTimer || 0);
    }
    if (this.spookAlertTimer > 0 && !isHooked && !this.isAquarium && !this._inTank) {
      ctx.save();
      ctx.scale(Math.sign(this.facingScale || this.direction || 1), 1);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, -16);
      ctx.restore();
    }
    if (this.isFishingFish || this.isUnionFish) {
      renderFishEasterEggOverlay(ctx, this, hook, cameraY);
    }
    } finally {
      ctx.restore();
    }
  }
}
