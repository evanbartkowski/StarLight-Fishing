// Centralized progression, economy, XP, rarity, luck, and hazard difficulty configuration.
// Shared by client runtime and Firebase Functions validation to guarantee a single source of truth.

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

/**
 * Smooth exponential diminishing returns above a knee threshold toward an asymptotic ceiling.
 * Preserves exact linear values at or below `knee`.
 */
export function softCap(value, knee, ceiling) {
  if (!Number.isFinite(value)) return knee;
  if (value <= knee || ceiling <= knee) return value;
  const span = ceiling - knee;
  return knee + span * (1 - Math.exp(-(value - knee) / span));
}

export const REALM_PROGRESSION = Object.freeze({
  1: Object.freeze({ commonValue: 10, unlockFee: 0,       reqLevel: 1,  xpMultiplier: 1.00, hazardDensity: 0.85, ecologyValue: 1.00, ecologyRarity: 1.00 }),
  2: Object.freeze({ commonValue: 22, unlockFee: 4000,    reqLevel: 10, xpMultiplier: 1.25, hazardDensity: 0.98, ecologyValue: 1.00, ecologyRarity: 1.05 }),
  3: Object.freeze({ commonValue: 42, unlockFee: 18000,   reqLevel: 18, xpMultiplier: 1.55, hazardDensity: 1.08, ecologyValue: 1.00, ecologyRarity: 1.30 }),
  4: Object.freeze({ commonValue: 68, unlockFee: 55000,   reqLevel: 26, xpMultiplier: 1.90, hazardDensity: 1.15, ecologyValue: 1.05, ecologyRarity: 1.15 }),
  5: Object.freeze({ commonValue: 103, unlockFee: 165000, reqLevel: 34, xpMultiplier: 2.35, hazardDensity: 1.10, ecologyValue: 1.55, ecologyRarity: 1.25 }),
  6: Object.freeze({ commonValue: 190, unlockFee: 450000, reqLevel: 42, xpMultiplier: 2.85, hazardDensity: 1.15, ecologyValue: 1.18, ecologyRarity: 1.22 }),
  7: Object.freeze({ commonValue: 310, unlockFee: 1150000, reqLevel: 50, xpMultiplier: 3.40, hazardDensity: 1.20, ecologyValue: 1.22, ecologyRarity: 1.45 }),
});

export const ECONOMY_BALANCE = Object.freeze({
  // Sub-exponential depth multiplier: ~1.0x surface, ~1.92x at 900m, ~4.04x at 1800m, ~5.46x at 3000m (down from 20.09x).
  depthLinearSlope: 0.35,
  depthCurveScale: 3.8,
  depthCurvePower: 3.2,
  depthCurveHalfSat: 3.8,
  depthMaxMeters: 3000,

  // Catch-time trait & appearance bonus compression (size/crown/shiny/rareTrait * weightClass * mutation).
  catchSpecialKnee: 3.4,
  catchSpecialCeiling: 7.2,

  // Sale-time bonus compression (rod + realm mastery + companion + goldSurge combined additively then soft-capped).
  saleBonusKnee: 2.45,
  saleBonusCeiling: 3.85,

  // Dive combo bonus curve: smooth diminishing returns up to +50% (down from +100% linear).
  comboMaxBonus: 0.50,
  comboDecayRate: 8.0,
});

export const XP_BALANCE = Object.freeze({
  levelBase: 82,
  levelExponent: 1.46,
  lateRampStart: 18,
  lateRampStep: 0.018,

  // Catch XP scales cleanly with realm xpMultiplier^0.72 instead of runaway stacking.
  realmXpExponent: 0.72,

  // Effective XP multiplier combines boat vessel + companion + xpSurge additively, then soft-caps.
  xpBonusKnee: 2.10,
  xpBonusCeiling: 2.95,

  // Depth exploration XP per dive uses logarithmic scaling so deep drops don't grant thousands of free XP.
  depthXpScale: 95,
  depthXpNormMeters: 90,
});

export const RARITY_BALANCE = Object.freeze({
  baseWeights: Object.freeze({
    common: 1.0,
    uncommon: 0.52,
    rare: 0.145,
    epic: 0.036,
    legendary: 0.0012,
  }),

  // Diminishing-return slope on combined luck lift above 1.0.
  luckDiminishingFactor: 0.42,
  rareEpicLuckCap: 2.55,
  legendaryLuckCap: 2.05,

  // Normalized per-band probability ceilings at surface (0m); scales smoothly with depth.
  bandCeilings: Object.freeze({
    rare: 0.145,
    epic: 0.035,
    legendary: 0.0040,
    combinedPremium: 0.18,
  }),

  // Controlled shiny chance scaling & hard cap (1.85%).
  shinySoftKnee: 0.0135,
  shinyHardCap: 0.0185,
});

export const EQUIPMENT_BALANCE = Object.freeze({
  maxReelMultiplier: 3.25,
  maxAgilityMultiplier: 2.35,
  // Skill reward: landing N consecutive catches without taking damage restores 1 depleted shield (if lineArmor >= 4).
  shieldRechargeMinTier: 4,
  shieldRechargeStreak: 6,
  // Base unprotected fish loss chance (Sea 1 / default = 0.50), scaling with realm & depth.
  baseFishLossChance: 0.50,
  fishLossPerRealmStep: 0.04,
  fishLossDepthBonus: 0.08,
  maxNormalFishLossChance: 0.78,
  // Heavy unprotected impacts in Sea 5+ with >=4 fish can dislodge a second fish.
  heavySecondDropMinRealm: 5,
  heavySecondDropMinFish: 4,
  heavySecondDropChance: 0.35,
  // Minimum open horizontal corridor width preserved per depth slice when spawning open-ocean hazards.
  navigableCorridorMinPx: 175,
});

export function computeDepthRewardMultiplier(depth) {
  const safeDepth = clamp(Number(depth) || 0, 0, ECONOMY_BALANCE.depthMaxMeters);
  if (safeDepth <= 0) return 1;
  const t = safeDepth / 1000;
  const tp = Math.pow(t, ECONOMY_BALANCE.depthCurvePower);
  return 1 + ECONOMY_BALANCE.depthLinearSlope * t
    + (ECONOMY_BALANCE.depthCurveScale * tp) / (tp + ECONOMY_BALANCE.depthCurveHalfSat);
}

export function computeCatchSpecialMultiplier(rawSpecialMultiplier) {
  const raw = Math.max(0.25, Number(rawSpecialMultiplier) || 1);
  if (raw <= 1) return raw;
  return softCap(raw, ECONOMY_BALANCE.catchSpecialKnee, ECONOMY_BALANCE.catchSpecialCeiling);
}

/**
 * Combines rod sell bonus, coin bonus (Gold Surge + companion gold), and realm mastery sale bonus
 * additively first, then applies smooth diminishing returns above the knee.
 * Any single active source retains its exact standalone value.
 */
export function computeEffectiveSellMultiplier(rodMultiplier = 1, coinBonusMultiplier = 1, realmSaleMultiplier = 1) {
  const rodBonus = Math.max(0, (Number(rodMultiplier) || 1) - 1);
  const coinBonus = Math.max(0, (Number(coinBonusMultiplier) || 1) - 1);
  const realmBonus = Math.max(0, (Number(realmSaleMultiplier) || 1) - 1);
  const additive = 1 + rodBonus + coinBonus + realmBonus;
  return softCap(additive, ECONOMY_BALANCE.saleBonusKnee, ECONOMY_BALANCE.saleBonusCeiling);
}

export function computeDiveComboMultiplier(comboCount) {
  const n = Math.max(0, Math.floor(Number(comboCount) || 0));
  if (n < 2) return 1;
  if (n <= 3) return 1 + (n - 1) * 0.05;
  return 1.10 + (ECONOMY_BALANCE.comboMaxBonus - 0.10) * (1 - Math.exp(-(n - 3) / ECONOMY_BALANCE.comboDecayRate));
}

export function computeXpRequired(level) {
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  return Math.floor(
    XP_BALANCE.levelBase
    * Math.pow(lvl, XP_BALANCE.levelExponent)
    * (1 + Math.max(0, lvl - XP_BALANCE.lateRampStart) * XP_BALANCE.lateRampStep)
  );
}

export function computeEffectiveXpMultiplier(boatXpBonus = 0, companionXpBonus = 0, hasXpSurge = false, extraXpBonus = 0) {
  const boat = Math.max(0, Number(boatXpBonus) || 0);
  const comp = Math.max(0, Number(companionXpBonus) || 0);
  const surge = hasXpSurge ? 1.0 : 0;
  const extra = Math.max(0, Number(extraXpBonus) || 0);
  const additive = 1 + boat + comp + surge + extra;
  return softCap(additive, XP_BALANCE.xpBonusKnee, XP_BALANCE.xpBonusCeiling);
}

export function computeDepthExplorationXp(maxDepthMeters) {
  const d = Math.max(0, Number(maxDepthMeters) || 0);
  if (d <= 0) return 0;
  return Math.round(XP_BALANCE.depthXpScale * Math.log1p(d / XP_BALANCE.depthXpNormMeters));
}

export function computeDepthRarityFactor(rarity, depthMeters) {
  const d = Math.max(0, Number(depthMeters) || 0);
  switch (rarity) {
    case 'common': return 1 / (1 + d / 650);
    case 'uncommon': return 1 / (1 + d / 1450);
    case 'rare': return 1 + Math.min(2.8, d / 720);
    case 'epic': return 1 + Math.min(5.2, d / 450);
    case 'legendary': return 1 + Math.min(3.4, d / 720);
    default: return 1;
  }
}

export function computeEffectiveLuckBoost(lureRareBoost = 1, {
  weatherMult = 1,
  buffMult = 1,
  endgameLuck = 1,
  ecologyRarity = 1,
  companionBonus = 0,
  tier = 'rare',
} = {}) {
  const rawMult = Math.max(1, Number(lureRareBoost) || 1)
    * Math.max(1, Number(weatherMult) || 1)
    * Math.max(1, Number(buffMult) || 1)
    * Math.max(1, Number(endgameLuck) || 1)
    * Math.max(0.5, Number(ecologyRarity) || 1)
    * (1 + Math.max(0, Number(companionBonus) || 0));
  if (rawMult <= 1) return rawMult;
  const rawBonus = rawMult - 1;
  const diminished = 1 + rawBonus / (1 + rawBonus * RARITY_BALANCE.luckDiminishingFactor);
  const cap = tier === 'legendary' ? RARITY_BALANCE.legendaryLuckCap : RARITY_BALANCE.rareEpicLuckCap;
  return Math.min(cap, diminished);
}

export function computeEffectiveShinyChance(baseShinyChance = 0.002, companionShinyBonus = 0, masteryShinyMult = 1) {
  const base = Math.max(0, Number(baseShinyChance) || 0);
  const comp = Math.max(0, Number(companionShinyBonus) || 0);
  const mastery = Math.max(1, Number(masteryShinyMult) || 1);
  // Dampen stacked relative bonuses modestly and apply asymptotic cap.
  const combinedRelative = 1 + comp + (mastery - 1) * 0.6;
  const raw = base * combinedRelative;
  return Math.min(RARITY_BALANCE.shinyHardCap, softCap(raw, RARITY_BALANCE.shinySoftKnee, RARITY_BALANCE.shinyHardCap));
}

/**
 * Normalizes species spawn weights in a depth band and enforces per-rarity probability ceilings
 * whenever common/uncommon residents are present, preventing late-game rarity inversion.
 */
export function normalizeBandRarityWeights(candidates, rawWeights, bandDepthMeters = 0) {
  const n = candidates.length;
  if (n === 0) return [];
  const totalRaw = rawWeights.reduce((sum, w) => sum + (Number.isFinite(w) && w > 0 ? w : 0), 0);
  if (totalRaw <= 0) return rawWeights.map(() => 0);

  const tierTotals = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0, other: 0 };
  for (let i = 0; i < n; i++) {
    const r = candidates[i]?.item?.rarity;
    const w = Number.isFinite(rawWeights[i]) && rawWeights[i] > 0 ? rawWeights[i] : 0;
    if (r in tierTotals) tierTotals[r] += w;
    else tierTotals.other += w;
  }

  // Depth-aware probability ceilings: shallow waters stay relaxed and common-rich while deep waters
  // reliably reward depth exploration with higher Rare/Epic/Legendary odds without inverting rarity.
  const depthFrac = clamp((Number(bandDepthMeters) || 0) / 2000, 0, 1);
  const rareCap = RARITY_BALANCE.bandCeilings.rare + depthFrac * 0.19;
  const epicCap = RARITY_BALANCE.bandCeilings.epic + depthFrac * 0.19;
  const legCap = RARITY_BALANCE.bandCeilings.legendary + depthFrac * 0.0080;
  const combinedCap = RARITY_BALANCE.bandCeilings.combinedPremium + depthFrac * 0.325;

  const baseShare = (tierTotals.common + tierTotals.uncommon) / totalRaw;
  if (baseShare <= 0) {
    // Only premium tiers exist in this band (e.g., deep specialist niche): still enforce legCap
    // whenever non-legendary residents exist so legendaries never flood specialist depth bands.
    const nonLegRaw = totalRaw - tierTotals.legendary;
    const legShareRaw = tierTotals.legendary / totalRaw;
    if (tierTotals.legendary > 0 && nonLegRaw > 0 && legShareRaw > legCap) {
      const remShare = 1 - legCap;
      return rawWeights.map((w, i) => {
        const safeW = Number.isFinite(w) && w > 0 ? w : 0;
        return candidates[i]?.item?.rarity === 'legendary'
          ? legCap * (safeW / tierTotals.legendary)
          : remShare * (safeW / nonLegRaw);
      });
    }
    return rawWeights.map(w => Math.max(0, w) / totalRaw);
  }

  const shares = {
    common: tierTotals.common / totalRaw,
    uncommon: tierTotals.uncommon / totalRaw,
    rare: Math.min(rareCap, tierTotals.rare / totalRaw),
    epic: Math.min(epicCap, tierTotals.epic / totalRaw),
    legendary: Math.min(legCap, tierTotals.legendary / totalRaw),
    other: tierTotals.other / totalRaw,
  };

  const premiumSum = shares.rare + shares.epic + shares.legendary;
  if (premiumSum > combinedCap) {
    const scale = combinedCap / premiumSum;
    shares.rare *= scale;
    shares.epic *= scale;
    shares.legendary *= scale;
  }

  const remainingForBase = Math.max(0, 1 - (shares.rare + shares.epic + shares.legendary + shares.other));
  const baseRawSum = tierTotals.common + tierTotals.uncommon;
  shares.common = remainingForBase * (tierTotals.common / baseRawSum);
  shares.uncommon = remainingForBase * (tierTotals.uncommon / baseRawSum);

  const normalized = new Array(n);
  let sumCheck = 0;
  for (let i = 0; i < n; i++) {
    const r = candidates[i]?.item?.rarity;
    const key = (r in tierTotals) ? r : 'other';
    const tierTotal = tierTotals[key];
    const w = Number.isFinite(rawWeights[i]) && rawWeights[i] > 0 ? rawWeights[i] : 0;
    const val = tierTotal > 0 ? shares[key] * (w / tierTotal) : 0;
    normalized[i] = val;
    sumCheck += val;
  }
  if (sumCheck > 0 && Math.abs(sumCheck - 1) > 1e-9) {
    for (let i = 0; i < n; i++) normalized[i] /= sumCheck;
  }
  return normalized;
}

export function computeCollisionFishLossChance(zone = 1, depthMeters = 0, shieldCost = 1) {
  if (shieldCost >= 2) return 1.0;
  const safeZone = Math.max(1, Number(zone) || 1);
  if (safeZone === 1 && (!depthMeters || depthMeters <= 120)) {
    return EQUIPMENT_BALANCE.baseFishLossChance;
  }
  const realmBonus = Math.max(0, safeZone - 1) * EQUIPMENT_BALANCE.fishLossPerRealmStep;
  const depthBonus = clamp(Number(depthMeters) || 0, 0, 2500) / 2500 * EQUIPMENT_BALANCE.fishLossDepthBonus;
  return clamp(EQUIPMENT_BALANCE.baseFishLossChance + realmBonus + depthBonus, EQUIPMENT_BALANCE.baseFishLossChance, EQUIPMENT_BALANCE.maxNormalFishLossChance);
}
