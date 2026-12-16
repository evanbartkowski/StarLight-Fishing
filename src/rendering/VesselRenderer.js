import { drawHullCraftsmanship, drawSailCloth, drawVesselFittings } from './VesselCraftsmanship.js';
import {drawVesselSignature,drawDeckIllumination} from './VesselAtmosphere.js';

// VesselRenderer.js — Modular, high-fidelity boat & ship rendering for all 9 Vessel Tiers
// Shared between OceanWorld (surface open water) and UIManager (Custom Boat Yard studio preview)

export const VESSEL_NAMES = [
  'Weathered Dinghy',
  'Reinforced Skiff',
  'Coastal Dory',
  'Harbor Cutter',
  'Expedition Trawler',
  'Grand Schooner',
  'Gilded Brigantine',
  'Mythic Celestial Ketch',
  'Poseidon Sovereign Galleon',
];

/**
 * Shared deck, bow, stern, trinket, and pet layout per vessel tier (0..8)
 * so boats, trinkets, and companions (cat, pelican) align cleanly across all vessels.
 */
const EXOTIC_TIER_WIDTH = [0.76, 0.79, 0.82, 0.85, 0.88, 0.91, 0.94, 0.97, 1.0];
const EXOTIC_TIER_HEIGHT = [0.76, 0.79, 0.82, 0.85, 0.88, 0.91, 0.94, 0.97, 1.0];

const seats = [[0, -10], [-2, -11], [-4, -12], [0, -11], [8, -12], [12, -14], [18, -14], [18, -14], [10, -15]];

const exoticSeats = { pirate: [6, -16], chinese_junk: [20, -12], viking: [-22, -10], ghost_ship: [18, -14], steampunk: [8, -14], cavern_geode: [4, -14] };

const standardPerches = [[-24, -10, 26, -10], [-26, -11, 29, -11], [-29, -12, 33, -12],
  [-34, -12, 38, -12], [-35, -14, 42, -14], [-51, -14, 76, -18],
  [-34, -27, 84, -18], [-38, -29, 91, -18], [-48, -45, 100, -22]];

const getExoticPerch = (hullStyle, tier) => {
  if (hullStyle === 'pirate') {
    const catY = tier >= 5 ? -46 : tier >= 2 ? -28 : -16;
    return [-49, catY, 106, -27];
  }
  if (hullStyle === 'chinese_junk') {
    const catY = tier >= 5 ? -51 : tier >= 2 ? -29 : -15;
    return [-49, catY, 94, -25];
  }
  if (hullStyle === 'submarine') {
    const catY = tier >= 3 ? -38 : -20;
    return [-36, catY, 79, -13];
  }
  if (hullStyle === 'viking') return [-62, -15, 79, -23];
  if (hullStyle === 'ghost_ship') return [-59, -16, 94, -16];
  if (hullStyle === 'steampunk') return [-79, -14, 85, -16];
  if (hullStyle === 'cavern_geode') return [-78, -16, 86, -16];
  return standardPerches[tier] || standardPerches[0];
};

const catScales = [.6, .64, .68, .72, .75, .84, .85, .87, .9];
const pelicanScales = [.62, .64, .68, .72, .75, .82, .84, .86, .9];
const exoticCatScales = [.62, .65, .68, .71, .74, .77, .79, .80, .80];
const exoticPelicanScales = [.62, .65, .68, .71, .74, .77, .79, .80, .80];

export function getSubmarineCockpit(bW = 140, v = 8) {
  const tier = Math.max(0, Math.min(8, Math.floor(Number(v) || 0)));
  const exW = EXOTIC_TIER_WIDTH[tier] ?? 1;
  const exH = EXOTIC_TIER_HEIGHT[tier] ?? 1;
  const scale = Number.isFinite(bW) && bW > 0 ? bW / 140 : 1;
  return {
    x: 26 * scale * exW,
    y: -18 * exH,
    radius: 22 + (tier / 8) * 7,
    seatY: -15 * exH,
    anglerScale: 0.50 + (tier / 8) * 0.14,
  };
}

export function getVesselLayout(vessel = 0, bW = 140, bH = 40, hullStyle = 'standard') {
  const layout = getDeckLayout(vessel, bW, bH, hullStyle);
  const tier = layout.tier;
  const isExotic = hullStyle && hullStyle !== 'standard';
  const exW = isExotic ? (EXOTIC_TIER_WIDTH[tier] ?? 1) : 1;
  const exH = isExotic ? (EXOTIC_TIER_HEIGHT[tier] ?? 1) : 1;

  const seat = hullStyle === 'standard' ? seats[tier] : exoticSeats[hullStyle];
  if (seat) {
    layout.anglerPos = { x: seat[0] * layout.scale * exW, y: seat[1] * exH };
    if (isExotic) layout.anglerScale = 0.78 + (tier / 8) * 0.18;
  }
  if (hullStyle === 'submarine') {
    const cockpit = getSubmarineCockpit(bW, tier);
    layout.anglerPos = { x: cockpit.x, y: cockpit.seatY };
    layout.anglerScale = cockpit.anglerScale;
    layout.trinketRight = { x: cockpit.x + cockpit.radius + 10 * exW, y: -13 * exH };
  }
  // Perches describe the supporting deck/roof, not the animal's center. The
  // cushion and webbed feet are then placed directly on that surface.

  const perch = isExotic ? getExoticPerch(hullStyle, tier) : standardPerches[tier];
  layout.catFacing = hullStyle === 'submarine' ? 1 : -1;
  layout.catScale = hullStyle === 'submarine'
    ? 0.58 + (tier / 8) * 0.10
    : isExotic ? exoticCatScales[tier] : catScales[tier];
  layout.pelicanScale = hullStyle === 'submarine'
    ? 0.60 + (tier / 8) * 0.10
    : isExotic ? exoticPelicanScales[tier] : pelicanScales[tier];
  // Cushion artwork spans y=1..11; its bottom is the contact with the deck.
  layout.catPos = {
    x: perch[0] * layout.scale * exW,
    y: hullStyle === 'ghost_ship' ? (perch[1] - 11 * layout.catScale) : (perch[1] * exH - 11 * layout.catScale),
  };
  const bowX = hullStyle === 'submarine'
    ? Math.max(66 * layout.scale, getSubmarineCockpit(bW, tier).x + getSubmarineCockpit(bW, tier).radius + 18 * exW)
    : perch[2] * layout.scale * exW;
  layout.pelicanPos = {
    x: bowX,
    y: perch[3] * exH - 10.8 * layout.pelicanScale,
  };
  return layout;
}

export function getVesselRig(vessel = 0, bW = 140, bH = 40, hullStyle = 'standard', aimDirection = 1) {
  const layout = getVesselLayout(vessel, bW, bH, hullStyle);
  const dir = aimDirection < 0 ? -1 : 1;
  const scale = layout.anglerScale || 1;
  const point = (x, y) => ({ x: layout.anglerPos.x + dir * x * scale, y: layout.anglerPos.y + y * scale });
  if (hullStyle === 'submarine') {
    const cockpit = getSubmarineCockpit(bW, layout.tier);
    const mountX = cockpit.x + dir * (cockpit.radius + 6);
    const mountY = -16 * (EXOTIC_TIER_HEIGHT[layout.tier] ?? 1);
    return {
      ...layout,
      rodStart: { x: mountX, y: mountY },
      rodControl: { x: mountX + dir * 8, y: mountY - 22 },
      rodTip: { x: mountX + dir * 18, y: mountY - 43 },
      rodSpool: { x: mountX, y: mountY },
    };
  }
  return { ...layout, rodStart: point(16, -14), rodControl: point(38, -38), rodTip: point(54, -56), rodSpool: point(14, -12) };
}

function getDeckLayout(vessel = 0, bW = 140, bH = 40, hullStyle = 'standard') {
  const v = Math.max(0, Math.min(8, Math.floor(Number(vessel) || 0)));
  const hw = (bW > 0 ? bW : 140) * 0.5;
  const scale = hw / 70;
  const style = hullStyle || 'standard';
  const exW = EXOTIC_TIER_WIDTH[v] ?? 1;
  const exH = EXOTIC_TIER_HEIGHT[v] ?? 1;

  if (style === 'pirate') {
    return {
      tier: v, hullStyle: style, scale, halfWidth: hw * 1.38 * exW,
      catPos: { x: -50 * scale * exW, y: -44 * exH },
      pelicanPos: { x: 108 * scale * exW, y: -26 * exH },
      trinketLeft: { x: -72 * scale * exW, y: -16 * exH },
      trinketRight: { x: 60 * scale * exW, y: -16 * exH },
      anglerPos: { x: -4 * exW, y: -14 * exH },
      anglerScale: 0.78 + (v / 8) * 0.18,
      previewScale: 0.67 + (1 - exW) * 0.45, previewOffsetY: Math.round(18 * exH),
    };
  }
  if (style === 'submarine') {
    return {
      tier: v, hullStyle: style, scale, halfWidth: hw * 1.34 * exW,
      catPos: { x: -34 * scale * exW, y: -38 * exH },
      pelicanPos: { x: 64 * scale * exW, y: -13 * exH },
      trinketLeft: { x: -64 * scale * exW, y: -13 * exH },
      trinketRight: { x: 46 * scale * exW, y: -15 * exH },
      anglerPos: { x: 16 * exW, y: -6 * exH },
      anglerScale: 0.62 + (v / 8) * 0.16,
      previewScale: 0.72 + (1 - exW) * 0.40, previewOffsetY: Math.round(12 * exH),
    };
  }
  if (style === 'chinese_junk') {
    return {
      tier: v, hullStyle: style, scale, halfWidth: hw * 1.38 * exW,
      catPos: { x: -52 * scale * exW, y: -42 * exH },
      pelicanPos: { x: 100 * scale * exW, y: -26 * exH },
      trinketLeft: { x: -70 * scale * exW, y: -16 * exH },
      trinketRight: { x: 56 * scale * exW, y: -16 * exH },
      anglerPos: { x: -4 * exW, y: -11 * exH },
      anglerScale: 0.78 + (v / 8) * 0.18,
      previewScale: 0.68 + (1 - exW) * 0.42, previewOffsetY: Math.round(16 * exH),
    };
  }
  if (style === 'viking') {
    return {
      tier: v, hullStyle: style, scale, halfWidth: hw * 1.35 * exW,
      catPos: { x: -52 * scale * exW, y: -18 * exH },
      pelicanPos: { x: 96 * scale * exW, y: -34 * exH },
      trinketLeft: { x: -68 * scale * exW, y: -16 * exH },
      trinketRight: { x: 54 * scale * exW, y: -15 * exH },
      anglerPos: { x: -18 * exW, y: -8 * exH },
      anglerScale: 0.78 + (v / 8) * 0.18,
      previewScale: 0.70 + (1 - exW) * 0.40, previewOffsetY: Math.round(14 * exH),
    };
  }
  if (style === 'ghost_ship') {
    return {
      tier: v, hullStyle: style, scale, halfWidth: hw * 1.36 * exW,
      catPos: { x: -48 * scale * exW, y: -44 * exH },
      pelicanPos: { x: 102 * scale * exW, y: -26 * exH },
      trinketLeft: { x: -70 * scale * exW, y: -16 * exH },
      trinketRight: { x: 58 * scale * exW, y: -16 * exH },
      anglerPos: { x: -4 * exW, y: -14 * exH },
      anglerScale: 0.78 + (v / 8) * 0.18,
      previewScale: 0.68 + (1 - exW) * 0.42, previewOffsetY: Math.round(18 * exH),
    };
  }
  if (style === 'steampunk') {
    return {
      tier: v, hullStyle: style, scale, halfWidth: hw * 1.36 * exW,
      catPos: { x: -50 * scale * exW, y: -38 * exH },
      pelicanPos: { x: 96 * scale * exW, y: -22 * exH },
      trinketLeft: { x: -68 * scale * exW, y: -16 * exH },
      trinketRight: { x: 56 * scale * exW, y: -16 * exH },
      anglerPos: { x: -8 * exW, y: -14 * exH },
      anglerScale: 0.78 + (v / 8) * 0.18,
      previewScale: 0.69 + (1 - exW) * 0.42, previewOffsetY: Math.round(16 * exH),
    };
  }
  if (style === 'cavern_geode') {
    return {
      tier: v, hullStyle: style, scale, halfWidth: hw * 1.38 * exW,
      catPos: { x: -50 * scale * exW, y: -36 * exH },
      pelicanPos: { x: 95 * scale * exW, y: -22 * exH },
      trinketLeft: { x: -66 * scale * exW, y: -16 * exH },
      trinketRight: { x: 56 * scale * exW, y: -16 * exH },
      anglerPos: { x: -8 * exW, y: -14 * exH },
      anglerScale: 0.78 + (v / 8) * 0.18,
      previewScale: 0.68 + (1 - exW) * 0.42, previewOffsetY: Math.round(17 * exH),
    };
  }

  switch (v) {
    case 0:
      return {
        tier: 0, scale, halfWidth: hw * 0.92 * 0.52,
        catPos: { x: -23 * scale, y: -12 },
        pelicanPos: { x: 27 * scale, y: -12 },
        trinketLeft: { x: -30 * scale, y: -8 },
        trinketRight: { x: 20 * scale, y: -8 },
        anglerPos: { x: -2, y: -12 },
        previewScale: 1.05, previewOffsetY: 6,
      };
    case 1:
      return {
        tier: 1, scale, halfWidth: hw * 0.96 * 0.52,
        catPos: { x: -25 * scale, y: -12 },
        pelicanPos: { x: 30 * scale, y: -12 },
        trinketLeft: { x: -32 * scale, y: -8 },
        trinketRight: { x: 22 * scale, y: -8 },
        anglerPos: { x: -2, y: -12 },
        previewScale: 1.05, previewOffsetY: 6,
      };
    case 2:
      return {
        tier: 2, scale, halfWidth: hw * 1.0 * 0.54,
        catPos: { x: -27 * scale, y: -13 },
        pelicanPos: { x: 33 * scale, y: -14 },
        trinketLeft: { x: -34 * scale, y: -9 },
        trinketRight: { x: 24 * scale, y: -9 },
        anglerPos: { x: -2, y: -12 },
        previewScale: 1.0, previewOffsetY: 4,
      };
    case 3:
      return {
        tier: 3, scale, halfWidth: hw * 1.04 * 0.54,
        catPos: { x: -32 * scale, y: -13 },
        pelicanPos: { x: 36 * scale, y: -14 },
        trinketLeft: { x: -30 * scale, y: -32 },
        trinketRight: { x: 26 * scale, y: -9 },
        anglerPos: { x: -2, y: -12 },
        previewScale: 0.98, previewOffsetY: 4,
      };
    case 4:
      return {
        tier: 4, scale, halfWidth: hw * 1.08 * 0.58,
        catPos: { x: -33 * scale, y: -16 },
        pelicanPos: { x: 40 * scale, y: -16 },
        trinketLeft: { x: -12 * scale, y: -34 },
        trinketRight: { x: 31 * scale, y: -11 },
        anglerPos: { x: -2, y: -12 },
        previewScale: 0.95, previewOffsetY: 4,
      };
    case 5:
      return {
        tier: 5, scale, halfWidth: hw * 1.15,
        catPos: { x: -49 * scale, y: -21 },
        pelicanPos: { x: 76 * scale, y: -22 },
        trinketLeft: { x: -64 * scale, y: -18 },
        trinketRight: { x: 44 * scale, y: -12 },
        anglerPos: { x: -2, y: -12 },
        previewScale: 0.82, previewOffsetY: 10,
      };
    case 6:
      return {
        tier: 6, scale, halfWidth: hw * 1.2,
        catPos: { x: -34 * scale, y: -29 },
        pelicanPos: { x: 84 * scale, y: -21 },
        trinketLeft: { x: -58 * scale, y: -14 },
        trinketRight: { x: 48 * scale, y: -14 },
        anglerPos: { x: -2, y: -12 },
        previewScale: 0.8, previewOffsetY: 12,
      };
    case 7:
      return {
        tier: 7, scale, halfWidth: hw * 1.25,
        catPos: { x: -38 * scale, y: -31 },
        pelicanPos: { x: 92 * scale, y: -21 },
        trinketLeft: { x: -62 * scale, y: -14 },
        trinketRight: { x: 52 * scale, y: -14 },
        anglerPos: { x: -2, y: -12 },
        previewScale: 0.76, previewOffsetY: 14,
      };
    default:
      return {
        tier: 8, scale, halfWidth: hw * 1.35,
        catPos: { x: -48 * scale, y: -47 },
        pelicanPos: { x: 104 * scale, y: -26 },
        trinketLeft: { x: -72 * scale, y: -16 },
        trinketRight: { x: 60 * scale, y: -16 },
        anglerPos: { x: -2, y: -12 },
        previewScale: 0.68, previewOffsetY: 18,
      };
  }
}

function resolvePalette(v, skinOrOpts, customColors) {
  const defaults = [
    { hull: '#835335', trim: '#b89b72', sail: '#f8fafc', secondary: '#593f2d', cabin: '#5c412e', glow: '#f3cf8a' },
    { hull: '#78350f', trim: '#fef08a', sail: '#f8fafc', secondary: '#b45309', cabin: '#b45309', glow: '#fbbf24' },
    { hull: '#1e3a8a', trim: '#38bdf8', sail: '#f8fafc', secondary: '#f8fafc', cabin: '#78350f', glow: '#fbbf24' },
    { hull: '#0f3a5d', trim: '#38bdf8', sail: '#0f172a', secondary: '#f8fafc', cabin: '#f1f5f9', glow: '#fbbf24' },
    { hull: '#1e293b', trim: '#0284c7', sail: '#334155', secondary: '#cbd5e1', cabin: '#334155', glow: '#fde047' },
    { hull: '#451a03', trim: '#d97706', sail: 'rgba(248, 250, 252, 0.94)', secondary: '#78350f', cabin: '#92400e', glow: '#fbbf24' },
    { hull: '#0a192f', trim: '#f59e0b', sail: 'rgba(254, 249, 195, 0.96)', secondary: '#fde047', cabin: '#1e293b', glow: '#fbbf24' },
    { hull: '#1e1b4b', trim: '#38bdf8', sail: 'rgba(224, 231, 255, 0.94)', secondary: '#c7d2fe', cabin: '#312e81', glow: '#38bdf8' },
    { hull: '#1c1917', trim: '#fbbf24', sail: 'rgba(255, 251, 235, 0.97)', secondary: '#7f1d1d', cabin: '#292524', glow: '#fde047' },
  ][v] || {};

  let skinColor = null;
  let skinMeta = null;
  let skinId = 'default';
  let hullStyle = 'standard';
  let partColors = customColors || null;

  if (typeof skinOrOpts === 'string') {
    skinColor = skinOrOpts;
  } else if (skinOrOpts && typeof skinOrOpts === 'object') {
    skinColor = skinOrOpts.skinColor || skinOrOpts.color || null;
    skinMeta = skinOrOpts.skinMeta || null;
    skinId = skinOrOpts.skinId || skinMeta?.id || 'default';
    hullStyle = skinOrOpts.hullStyle || 'standard';
    if (!partColors && skinOrOpts.boatColors) partColors = skinOrOpts.boatColors;
  }

  const hullCustom = partColors?.hull && partColors.hull !== 'default' ? partColors.hull : null;
  const trimCustom = partColors?.trim && partColors.trim !== 'default' ? partColors.trim : null;
  const sailCustom = partColors?.sails && partColors.sails !== 'default' ? partColors.sails : null;
  // Exotic craft keep their own materials as the ship level grows. Finishes
  // and player paint still override these defaults, just as on standard boats.
  const themed = {
    pirate: { hull:'#191e2b',trim:'#d9ac5b',sail:'#273144',secondary:'#8e3440',glow:'#ffc875' },
    submarine: { hull:'#22434d',trim:'#d6ac66',sail:'#cbd5e1',secondary:'#8dc5c8',glow:'#e9f1a9' },
    chinese_junk: { hull:'#742d2e',trim:'#e6c06a',sail:'#b63c43',secondary:'#b1654d',glow:'#ffcd79' },
    viking: { hull:'#714327',trim:'#d7b37a',sail:'#eee5d3',secondary:'#bb8d58',glow:'#93d5ec' },
    ghost_ship: { hull:'#0f292e',trim:'#66cdbb',sail:'rgba(153,246,228,.36)',secondary:'#235654',glow:'#9cfbe3' },
    steampunk: { hull:'#51312c',trim:'#dca657',sail:'#dfc599',secondary:'#a37550',glow:'#7edce9' },
    cavern_geode: { hull:'#152635',trim:'#65dac8',sail:'#c4b5fd',secondary:'#546588',glow:'#b8a2fc' },
  }[hullStyle];
  const classic = skinId === 'default' && !themed && !hullCustom;
  const base = { ...defaults, ...(classic ? {hull:'#88502d',trim:'#dca765',secondary:'#59301c',cabin:'#613b27',glow:'#ffcb8b'} : themed) };
  if (themed && skinMeta?.id === 'default') { skinMeta = null; skinColor = null; }

  return {
    hull: hullCustom || (skinMeta?.hullTint || base.hull),
    trim: trimCustom || skinColor || base.trim,
    sail: sailCustom || (skinMeta?.sailTint || base.sail),
    secondary: trimCustom || skinMeta?.secondaryColor || skinColor || base.secondary,
    cabin: base.cabin,
    glow: trimCustom || skinMeta?.glow || skinColor || base.glow,
    hasCustomAccent: Boolean((skinColor && !classic) || trimCustom || hullCustom),
    classic,
    skinId,
    skinEffect: skinMeta?.effect || 'classic',
    hullStyle,
  };
}

function drawGlowDot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Renders the boat hull, deck structures, masts, sails, and trim for any vessel tier (0 to 8+).
 * Coordinates are centered at (0, 0) relative to the boat transform.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} vessel - Vessel tier integer (0 to 8)
 * @param {number} bW - Boat width
 * @param {number} bH - Boat height
 * @param {number} time - Animation wave timer
 * @param {string|object|null} skinColor - Optional cosmetic hull stripe color or customization object
 * @param {object|null} customColors - Optional { hull, trim, sails } overrides
 */
export function drawVesselHull(ctx, vessel = 0, bW = 140, bH = 40, time = 0, skinColor = null, customColors = null) {
  const v = Math.max(0, Math.min(8, Math.floor(Number(vessel) || 0)));
  const hw = (bW > 0 ? bW : 140) * 0.5;
  const h = (bH > 0 ? bH : 40);
  const pal = resolvePalette(v, skinColor, customColors);
  const exW = EXOTIC_TIER_WIDTH[v] ?? 1;
  const exH = EXOTIC_TIER_HEIGHT[v] ?? 1;

  ctx.save();
  try {
    if (pal.hullStyle === 'pirate') {
      // ==========================================
      // EXOTIC HULL: BLACKBEARD'S DREAD GALLEON (evolves cleanly across tier 0..8)
      // ==========================================
      ctx.save();
      ctx.scale(exW, exH);
      const gw = hw * 1.38;
      // Dread crimson/black lower hull
      ctx.fillStyle = pal.hull === '#1c1917' ? '#18181b' : pal.hull;
      ctx.beginPath();
      ctx.moveTo(-gw, -16);
      ctx.lineTo(-gw * 0.88, h * 0.74);
      ctx.quadraticCurveTo(0, h * 1.0, gw * 0.92, h * 0.64);
      ctx.lineTo(gw * 1.04, -16);
      ctx.closePath();
      ctx.fill();
      drawHullCraftsmanship(ctx, pal, gw, h, time, v);

      // Blood crimson waterline stripe
      ctx.fillStyle = 'rgba(127,29,29,.32)';
      ctx.beginPath();
      ctx.moveTo(-gw * 0.93, 2);
      ctx.lineTo(-gw * 0.88, h * 0.74);
      ctx.quadraticCurveTo(0, h * 1.0, gw * 0.92, h * 0.64);
      ctx.lineTo(gw * 0.98, 2);
      ctx.quadraticCurveTo(0, 17, -gw * 0.93, 2);
      ctx.closePath();
      ctx.fill();

      // Gunwale & Broadside protruding brass cannons (scales 1..5 with vessel tier)
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-gw, -16); ctx.lineTo(gw * 1.04, -16); ctx.stroke();

      const cannons = v < 2 ? 1 : v < 5 ? 3 : 5;
      for (let c = 0; c < cannons; c++) {
        const cx = cannons === 1 ? 0 : (-gw * 0.56 + (c / Math.max(1, cannons - 1)) * gw * 1.12);
        ctx.fillStyle = '#09090b';
        ctx.fillRect(cx - 5, 4, 10, 8);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(cx - 3, 6, 8, 4);
      }

      // Stern Structure evolves: Tier 0-1 bench, Tier 2-4 mid deckhouse, Tier 5-8 tall Dread Quarterdeck + braziers
      if (v >= 5) {
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-gw * 0.74, -44, gw * 0.45, 30);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(-gw * 0.74, -46, gw * 0.45, 4);
        drawGlowDot(ctx, -gw * 0.72, -50, 5.5, '#f97316');
      } else if (v >= 2) {
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-gw * 0.70, -28, gw * 0.40, 14);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(-gw * 0.70, -30, gw * 0.40, 3);
        drawGlowDot(ctx, -gw * 0.68, -33, 4.2, '#f97316');
      }

      // Spiked Pirate Bowsprit & Bone Skull Figurehead (Tier 2+)
      ctx.strokeStyle = '#292524';
      ctx.lineWidth = v >= 3 ? 5.5 : 4;
      ctx.beginPath(); ctx.moveTo(gw * 0.88, -14); ctx.lineTo(gw + (v >= 3 ? 46 : 26), v >= 3 ? -34 : -24); ctx.stroke();
      if (v >= 2) {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(gw * 1.03 + 7, -14, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(gw * 1.03 + 5, -15, 1.8, 0, Math.PI * 2); ctx.arc(gw * 1.03 + 10, -15, 1.8, 0, Math.PI * 2); ctx.fill();
      }

      // Masts & Tattered Dark Jolly Roger Sails (single sail low tiers, twin masts tier 5+)
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 5;
      if (v >= 5) {
        ctx.beginPath(); ctx.moveTo(-gw * 0.36, -18); ctx.lineTo(-gw * 0.38, -125); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(gw * 0.25, -18); ctx.lineTo(gw * 0.24, v < 2 ? -95 : -142); ctx.stroke();

      const pBillow = Math.sin(time * 1.1) * 14;
      const sailShade = pal.sail === 'rgba(255, 251, 235, 0.97)' ? '#1e293b' : pal.sail;
      ctx.fillStyle = sailShade;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.6;
      if (v >= 5) {
        ctx.beginPath();
        ctx.moveTo(-gw * 0.38, -120); ctx.lineTo(-gw * 0.04, -114);
        ctx.quadraticCurveTo(-gw * 0.12 + pBillow, -68, -gw * 0.06, -26);
        ctx.lineTo(-gw * 0.38, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      // Main Sail with Skull & Crossbones Emblem
      const mTop = v < 2 ? -90 : -138;
      ctx.beginPath();
      ctx.moveTo(gw * 0.24, mTop); ctx.lineTo(gw * 0.72, mTop + 10);
      ctx.quadraticCurveTo(gw * 0.56 + pBillow, (mTop - 26) * 0.5, gw * 0.66, -26);
      ctx.lineTo(gw * 0.24, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawSailCloth(ctx, gw * .24, gw * .76, mTop, -26, time,pal.skinEffect);
      if (v >= 2) {
        const skX = gw * 0.48, skY = (mTop - 26) * 0.52;
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(skX - 11, skY - 9); ctx.lineTo(skX + 11, skY + 9); ctx.moveTo(skX + 11, skY - 9); ctx.lineTo(skX - 11, skY + 9); ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(skX, skY - 2, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(skX - 3, skY - 3, 1.8, 0, Math.PI * 2); ctx.arc(skX + 3, skY - 3, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      // Jolly Roger Masthead Flag
      const flap = Math.sin(time * 4.5) * 4;
      const flagTop = v < 2 ? -102 : -152;
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.moveTo(gw * 0.24, flagTop); ctx.quadraticCurveTo(gw * 0.06, flagTop - 6 + flap, -gw * 0.08, flagTop + 2 - flap * 0.5);
      ctx.lineTo(gw * 0.24, flagTop + 10); ctx.closePath(); ctx.fill();
      ctx.restore();

    } else if (pal.hullStyle === 'submarine') {
      // ==========================================
      // EXOTIC HULL: ABYSSAL NAUTILUS SUBMERSIBLE (evolves smoothly across tier 0..8)
      // ==========================================
      const sw = Math.max(hw * 1.34 * exW, 74 * (hw / 70));
      const cockpit = getSubmarineCockpit(bW, v);
      // Searchlight Flood Beam ahead & below (Tier 2+)
      if (v >= 2) {
        try {
          const beamGrad = ctx.createRadialGradient(sw * 0.9, 6, 4, sw * 1.45, 50, 140 * exW);
          beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
          beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.moveTo(sw * 0.9, 2); ctx.lineTo(sw + 145 * exW, -18); ctx.lineTo(sw + 145 * exW, 110); ctx.closePath(); ctx.fill();
        } catch (e) {}
      }

      // Aft Spinning Bronze Propeller blades
      const bladeScale = Math.cos(time * 12);
      ctx.fillStyle = pal.trim;
      ctx.beginPath(); ctx.ellipse(-sw * 1.03, 4 * exH, 5 * exW, (16 * Math.abs(bladeScale) + 3) * exH, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.fillRect(-sw * 0.98, -10 * exH, 10 * exW, 28 * exH);

      // Pressurized Riveted Cylindrical Hull
      ctx.fillStyle = pal.hull === '#1c1917' ? '#1e293b' : pal.hull;
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 2, sw * 0.98, 22 * exH, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawHullCraftsmanship(ctx, pal, sw, h, time, v);

      // Aft Conning Tower / Sail Fin + Brass Periscope (Tier 3+, compact dorsal hatch on Tier 0-2)
      ctx.fillStyle = pal.hull === '#1c1917' ? '#0f172a' : pal.hull;
      if (v >= 3) {
        ctx.fillRect(-sw * 0.56, -38 * exH, sw * 0.36, 24 * exH);
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-sw * 0.56, -38 * exH, sw * 0.36, 24 * exH);

        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-sw * 0.42, -38 * exH); ctx.lineTo(-sw * 0.42, -60 * exH); ctx.lineTo(-sw * 0.30, -60 * exH);
        ctx.stroke();
        drawGlowDot(ctx, -sw * 0.29, -60 * exH, 3, '#38bdf8');
      } else {
        ctx.fillRect(-sw * 0.46, -20 * exH, sw * 0.26, 8 * exH);
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 2;
        ctx.strokeRect(-sw * 0.46, -20 * exH, sw * 0.26, 8 * exH);
      }

      // Recessed Submarine Pilot Cockpit Chamber & Captain Seat Collar (behind angler)
      ctx.fillStyle = '#090f1d';
      ctx.beginPath();
      ctx.arc(cockpit.x, cockpit.y, cockpit.radius, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(cockpit.x - cockpit.radius - 2, cockpit.y, cockpit.radius * 2 + 4, 8);
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cockpit.x - cockpit.radius - 2, cockpit.y);
      ctx.lineTo(cockpit.x + cockpit.radius + 2, cockpit.y);
      ctx.stroke();

      // Glowing Porthole Windows (1 -> 3 -> 5 across tier 0..8)
      const pCount = v < 2 ? 1 : v < 5 ? 3 : 5;
      const pHalf = (pCount - 1) / 2;
      for (let p = -pHalf; p <= pHalf; p++) {
        const px = p * sw * 0.32;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(px, 3, 6.2 * exH, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(px, 3, 4 * exH, 0, Math.PI * 2); ctx.fill();
      }
      drawGlowDot(ctx, sw * 0.96, 2, 5.0 * exH, '#fef08a');

    } else if (pal.hullStyle === 'chinese_junk') {
      // ==========================================
      // EXOTIC HULL: IMPERIAL DRAGON JUNK (evolves cleanly across tier 0..8)
      // ==========================================
      ctx.save();
      ctx.scale(exW, exH);
      const jw = hw * 1.38;
      ctx.fillStyle = pal.hull === '#1c1917' ? '#7c2d12' : pal.hull;
      ctx.beginPath();
      ctx.moveTo(-jw * 1.04, -28);
      ctx.quadraticCurveTo(-jw * 0.85, h * 0.85, 0, h * 0.92);
      ctx.quadraticCurveTo(jw * 0.82, h * 0.82, jw * 1.06, -24);
      ctx.quadraticCurveTo(jw * 0.5, -10, 0, -12);
      ctx.quadraticCurveTo(-jw * 0.6, -12, -jw * 1.04, -28);
      ctx.closePath();
      ctx.fill();
      drawHullCraftsmanship(ctx, pal, jw, h, time, v);

      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-jw * 1.04, -28);
      ctx.quadraticCurveTo(-jw * 0.5, -11, jw * 1.06, -24);
      ctx.stroke();

      // Pagoda Aft Cabin evolves from open bamboo awning (Tier 2+) to ornate multi-eave pagoda (Tier 5+)
      if (v >= 5) {
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(-jw * 0.72, -46, jw * 0.42, 24);
        ctx.fillStyle = pal.trim;
        ctx.beginPath();
        ctx.moveTo(-jw * 0.8, -46);
        ctx.quadraticCurveTo(-jw * 0.51, -58, -jw * 0.22, -46);
        ctx.lineTo(-jw * 0.28, -43);
        ctx.lineTo(-jw * 0.74, -43);
        ctx.closePath();
        ctx.fill();
      } else if (v >= 2) {
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(-jw * 0.68, -28, jw * 0.36, 12);
        ctx.fillStyle = pal.trim;
        ctx.fillRect(-jw * 0.72, -30, jw * 0.44, 3.5);
      }

      // Golden/Jade Imperial Dragon Prow Head (Tier 3+)
      if (v >= 3) {
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.moveTo(jw * 0.98, -22);
        ctx.quadraticCurveTo(jw + 22, -40, jw + 32, -30);
        ctx.quadraticCurveTo(jw + 28, -16, jw + 14, -14);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = pal.trim;
        ctx.beginPath(); ctx.arc(jw + 24, -29, 2.5, 0, Math.PI * 2); ctx.fill();
      }

      const jSails = v >= 5
        ? [
            { mx: -jw * 0.16, hTop: -124, wSail: 44, sway: Math.sin(time * 1.1) * 5 },
            { mx: jw * 0.34, hTop: -140, wSail: 54, sway: Math.sin(time * 0.95 + 1) * 7 },
          ]
        : [{ mx: jw * 0.28, hTop: v < 2 ? -96 : -124, wSail: v < 2 ? 36 : 48, sway: Math.sin(time * 0.95 + 1) * 6 }];
      for (const s of jSails) {
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(s.mx, -16); ctx.lineTo(s.mx, s.hTop); ctx.stroke();

        const sailTone = pal.sail === 'rgba(255, 251, 235, 0.97)' ? '#b91c1c' : pal.sail;
        ctx.fillStyle = sailTone;
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.mx - 6, s.hTop + 6);
        ctx.quadraticCurveTo(s.mx + s.wSail + s.sway, s.hTop + 18, s.mx + s.wSail * 0.92 + s.sway, -26);
        ctx.lineTo(s.mx - 8, -26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Keep the billowing sail as the clip. Canvas save/restore does not
        // preserve the current path once cloth embroidery starts drawing.
        ctx.save();
        ctx.clip();
        drawSailCloth(ctx, s.mx - 8, s.mx + s.wSail + s.sway, s.hTop + 6, -26, time,pal.skinEffect);

        ctx.strokeStyle = '#ffe1a0';
        ctx.lineWidth = 1.25;
        const bCount = v < 2 ? 3 : 5;
        for (let b = 0; b < bCount; b++) {
          const by = s.hTop + 6 + (-32 - s.hTop) * (b + 1) / (bCount + 1);
          ctx.beginPath();
          ctx.moveTo(s.mx - 9, by);
          ctx.quadraticCurveTo(s.mx + s.wSail * .38, by + 1.4, s.mx + s.wSail + s.sway, by - 4);
          ctx.stroke();
        }
        ctx.restore();
      }

      const swayL = Math.sin(time * 2.5) * 2.5;
      const lPositions = v < 2 ? [jw * 0.86] : [-jw * 0.82, jw * 0.86];
      for (const lx of lPositions) {
        ctx.strokeStyle = pal.trim; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(lx, -34); ctx.lineTo(lx + swayL, -22); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.ellipse(lx + swayL, -16, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
        drawGlowDot(ctx, lx + swayL, -16, 3.5, '#fde047');
      }
      ctx.restore();

    } else if (pal.hullStyle === 'viking') {
      // ==========================================
      // EXOTIC HULL: FROSTFANG NORSE LONGSHIP (evolves cleanly across tier 0..8)
      // ==========================================
      ctx.save();
      ctx.scale(exW, exH);
      const vw = hw * 1.35;
      ctx.fillStyle = pal.hull === '#1c1917' ? '#78350f' : pal.hull;
      ctx.beginPath();
      ctx.moveTo(-vw * 0.96, -24);
      ctx.quadraticCurveTo(-vw * 0.72, h * 0.78, 0, h * 0.84);
      ctx.quadraticCurveTo(vw * 0.72, h * 0.78, vw * 0.98, -26);
      ctx.quadraticCurveTo(0, -4, -vw * 0.96, -24);
      ctx.closePath();
      ctx.fill();
      drawHullCraftsmanship(ctx, pal, vw, h, time, v);

      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-vw * 0.88, -8); ctx.quadraticCurveTo(0, 12, vw * 0.88, -8);
      ctx.moveTo(-vw * 0.82, 2); ctx.quadraticCurveTo(0, 22, vw * 0.82, 2);
      ctx.stroke();

      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-vw * 0.94, -22); ctx.quadraticCurveTo(-vw * 1.08, -46, -vw * 0.92, -52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(vw * 0.94, -22); ctx.quadraticCurveTo(vw * 1.12, -54, vw * 0.95, -58); ctx.stroke();
      if (v >= 2) {
        ctx.fillStyle = pal.trim;
        ctx.beginPath();
        ctx.moveTo(vw * 0.92, -62); ctx.lineTo(vw + 24, -56); ctx.lineTo(vw + 14, -46); ctx.lineTo(vw * 0.92, -52); ctx.closePath(); ctx.fill();
        if (v >= 5) drawGlowDot(ctx, vw + 14, -55, 2.5, '#38bdf8');
      }

      // Shield count scales with vessel tier (2 -> 4 -> 6)
      const shieldCount = v < 2 ? 2 : v < 5 ? 4 : 6;
      for (let s = 0; s < shieldCount; s++) {
        const sx = -vw * 0.56 + (s / Math.max(1, shieldCount - 1)) * (vw * 1.12);
        const sy = -6 + Math.abs(s - (shieldCount - 1) / 2) * 0.6;
        ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#2563eb';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(sx, sy, 9.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
      }

      const mastTop = v < 2 ? -96 : v < 5 ? -118 : -135;
      ctx.strokeStyle = '#451a03'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(4, -14); ctx.lineTo(4, mastTop); ctx.stroke();
      const vBillow = Math.sin(time * 1.2) * 14;
      const sailSpan = v < 2 ? 38 : 56;
      const sailLeft = 4 - sailSpan, sailRight = 4 + sailSpan, sailTop = mastTop + 9, sailBot = -32;
      ctx.fillStyle = pal.sail === 'rgba(255, 251, 235, 0.97)' ? '#f8fafc' : pal.sail;
      ctx.strokeStyle = pal.trim; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sailLeft, sailTop); ctx.lineTo(sailRight, sailTop);
      ctx.quadraticCurveTo(sailRight + vBillow, (sailTop + sailBot) * 0.5, sailRight - 6, sailBot);
      ctx.quadraticCurveTo(4 + vBillow, sailBot - 8, sailLeft + 6, sailBot);
      ctx.quadraticCurveTo(sailLeft + vBillow * 0.7, (sailTop + sailBot) * 0.5, sailLeft, sailTop);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawSailCloth(ctx, sailLeft, sailRight + vBillow, sailTop, sailBot, time,pal.skinEffect);

      ctx.fillStyle = 'rgba(220, 38, 38, 0.82)';
      for (let k = -1; k <= 1; k += 2) {
        const sx = 4 + k * (sailSpan * 0.42);
        ctx.fillRect(sx - 5, sailTop + 5, 10, sailBot - sailTop - 14);
      }
      ctx.restore();

    } else if (pal.hullStyle === 'ghost_ship') {
      // ==========================================
      // EXOTIC HULL: FLYING DUTCHMAN SPECTER (evolves cleanly across tier 0..8)
      // ==========================================
      ctx.save();
      ctx.scale(exW, exH);
      const dw = hw * 1.36;
      ctx.globalAlpha = 0.86;
      try {
        const gGrad = ctx.createRadialGradient(0, -10, 15, 0, -10, dw * 1.2);
        gGrad.addColorStop(0, 'rgba(45, 212, 191, 0.25)');
        gGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.fillStyle = gGrad;
        ctx.fillRect(-dw * 1.3, -150, dw * 2.6, 220);
      } catch (e) {}

      ctx.fillStyle = pal.hull;
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-dw, -16); ctx.lineTo(-dw * 0.88, h * 0.72);
      ctx.quadraticCurveTo(0, h * 0.96, dw * 0.92, h * 0.6);
      ctx.lineTo(dw * 1.04, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawHullCraftsmanship(ctx, pal, dw, h, time, v);

      // Aft Spectral Deckhouse (Tier 5+)
      if (v >= 5) {
        ctx.fillStyle = '#0a1f24';
        ctx.strokeStyle = '#5eead4';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-dw * 0.74, -38, dw * 0.44, 22);
        ctx.strokeRect(-dw * 0.74, -38, dw * 0.44, 22);
      }

      const ribHalf = v < 2 ? 1 : v < 5 ? 2 : 3;
      for (let r = -ribHalf; r <= ribHalf; r++) {
        ctx.strokeStyle = 'rgba(94, 234, 212, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(r * dw * 0.25, -14); ctx.quadraticCurveTo(r * dw * 0.22, 12, r * dw * 0.2, h * 0.65); ctx.stroke();
      }
      drawGlowDot(ctx, -dw * 0.7, v >= 5 ? -44 : -24, 5.2, '#5eead4');
      drawGlowDot(ctx, dw * 1.04, -22, 4.5, '#5eead4');

      ctx.strokeStyle = '#134e4a'; ctx.lineWidth = 4.5;
      if (v >= 5) {
        ctx.beginPath(); ctx.moveTo(-dw * 0.34, -18); ctx.lineTo(-dw * 0.36, -120); ctx.stroke();
      }
      const gTop = v < 2 ? -92 : -138;
      ctx.beginPath(); ctx.moveTo(dw * 0.24, -18); ctx.lineTo(dw * 0.22, gTop); ctx.stroke();

      const gBillow = Math.sin(time * 1.4) * 15;
      ctx.fillStyle = pal.sail;
      ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(dw * 0.22, gTop + 4); ctx.lineTo(dw * 0.72, gTop + 14);
      ctx.quadraticCurveTo(dw * 0.56 + gBillow, (gTop - 30) * 0.52, dw * 0.62, -30);
      ctx.lineTo(dw * 0.46, -24); ctx.lineTo(dw * 0.34, -36); ctx.lineTo(dw * 0.22, -26);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawSailCloth(ctx, dw * .22, dw * .75, gTop + 4, -24, time,pal.skinEffect);
      ctx.restore();

    } else if (pal.hullStyle === 'steampunk') {
      // ==========================================
      // EXOTIC HULL: AETHER CHRONOS IRONCLAD (evolves cleanly across tier 0..8)
      // ==========================================
      ctx.save();
      ctx.scale(exW, exH);
      const aw = hw * 1.36;
      ctx.fillStyle = pal.hull === '#1c1917' ? '#431407' : pal.hull;
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-aw * 0.96, -16);
      ctx.lineTo(-aw * 0.88, h * 0.72);
      ctx.quadraticCurveTo(0, h * 0.96, aw * 0.94, h * 0.58);
      ctx.lineTo(aw * 1.18, 2);
      ctx.lineTo(aw * 0.98, -16);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawHullCraftsmanship(ctx, pal, aw, h, time, v);

      // Aft Brass Cabin (Tier 3+)
      if (v >= 3) {
        ctx.fillStyle = '#292524';
        ctx.fillRect(-aw * 0.72, -38, aw * 0.44, 24);
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2;
        ctx.strokeRect(-aw * 0.72, -38, aw * 0.44, 24);
      }

      // Animated Spinning Paddlewheel
      const wheelX = -aw * 0.02, wheelY = 6;
      ctx.save();
      ctx.translate(wheelX, wheelY);
      ctx.rotate(time * 2.6);
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, v < 2 ? 12 : 17, 0, Math.PI * 2); ctx.stroke();
      for (let sp = 0; sp < 8; sp++) {
        const ang = (sp / 8) * Math.PI * 2;
        const rLen = v < 2 ? 14 : 19;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * rLen, Math.sin(ang) * rLen); ctx.stroke();
      }
      ctx.restore();

      // Smokestacks (1 on early tiers, 2 on tier 5+)
      const stackCount = v >= 5 ? 2 : 1;
      for (let st = 0; st < stackCount; st++) {
        const sx = -aw * 0.56 + st * 22;
        const sTop = v >= 3 ? -72 : -52;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(sx - 5, sTop, 10, (v >= 3 ? -36 : -16) - sTop);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(sx - 7, sTop - 3, 14, 5);
        for (let p = 0; p < 3; p++) {
          const cycle = (time * 0.85 + st * 0.4 + p * 0.33) % 1;
          ctx.fillStyle = `rgba(226, 232, 240, ${(1 - cycle) * 0.55})`;
          ctx.beginPath();
          ctx.arc(sx - cycle * 26, (sTop - 8) - cycle * 32, 5 + cycle * 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Forward Tesla Coil Beacon Mast (Tier 2+)
      if (v >= 2) {
        const tTop = v >= 5 ? -88 : -64;
        ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(aw * 0.52, -16); ctx.lineTo(aw * 0.52, tTop); ctx.stroke();
        drawGlowDot(ctx, aw * 0.52, tTop - 4, 5.5, '#38bdf8');
      }
      ctx.restore();

    } else if (pal.hullStyle === 'cavern_geode') {
      // EXOTIC HULL: SPELAEAN GEODE DREADNOUGHT (Cave Mastery exclusive)
      ctx.save();
      ctx.scale(exW, exH);
      const cw = hw * 1.38;
      ctx.fillStyle = pal.hull === '#1c1917' ? '#0f172a' : pal.hull;
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.96, -15);
      ctx.lineTo(-cw * 0.88, h * 0.74);
      ctx.quadraticCurveTo(0, h * 0.98, cw * 0.94, h * 0.62);
      ctx.lineTo(cw * 1.18, -2);
      ctx.lineTo(cw * 0.98, -15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawHullCraftsmanship(ctx, pal, cw, h, time, v);
      // Faceted glowing amethyst + teal geode spires on prow & aft
      const spireCoords = [[-cw * 0.7, -38, '#a855f7'], [-cw * 0.52, -46, '#2dd4bf'], [cw * 0.64, -34, '#38bdf8'], [cw * 0.82, -28, '#c084fc']];
      for (const [sx, topY, col] of spireCoords) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(sx - 8, -14);
        ctx.lineTo(sx, topY);
        ctx.lineTo(sx + 8, -14);
        ctx.closePath();
        ctx.fill();
      }
      // Illuminated rune waterline
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.86, 4);
      ctx.quadraticCurveTo(0, 14, cw * 0.88, 3);
      ctx.stroke();
      drawGlowDot(ctx, cw * 0.96, -8, 5, '#5eead4');
      if (v >= 4) {
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-cw * 0.14, -14);
        ctx.lineTo(-cw * 0.14, -76);
        ctx.stroke();
        drawGlowDot(ctx, -cw * 0.14, -80, 6, '#e879f9');
      }
      ctx.restore();

    } else if (v >= 8) {
      // ==========================================
      // TIER 8: POSEIDON SOVEREIGN GALLEON
      // ==========================================
      const gw = hw * 1.35;

      try {
        const floodGrad = ctx.createRadialGradient(0, 24, 10, 0, 30, 150);
        floodGrad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
        floodGrad.addColorStop(0.6, 'rgba(30, 58, 138, 0.15)');
        floodGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = floodGrad;
        ctx.beginPath();
        ctx.moveTo(-gw * 0.7, 18);
        ctx.lineTo(-gw * 1.05, 170);
        ctx.lineTo(gw * 1.05, 170);
        ctx.lineTo(gw * 0.7, 18);
        ctx.closePath();
        ctx.fill();
      } catch (e) {}

      // Heavy keel shadow
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.moveTo(-gw * 0.9, h * 0.65);
      ctx.quadraticCurveTo(0, h * 1.05, gw * 0.9, h * 0.55);
      ctx.lineTo(gw * 0.85, h * 0.75);
      ctx.quadraticCurveTo(0, h * 1.15, -gw * 0.85, h * 0.82);
      ctx.closePath();
      ctx.fill();

      // Main Hull (customizable hull paint)
      ctx.fillStyle = pal.hull;
      ctx.beginPath();
      ctx.moveTo(-gw, -16);
      ctx.lineTo(-gw * 0.88, h * 0.72);
      ctx.quadraticCurveTo(0, h * 0.98, gw * 0.92, h * 0.62);
      ctx.lineTo(gw * 1.04, -16);
      ctx.closePath();
      ctx.fill();
      drawHullCraftsmanship(ctx, pal, gw, h, time, v);

      // Lower waterline band
      ctx.fillStyle = 'rgba(127, 29, 29, 0.28)';
      ctx.beginPath();
      ctx.moveTo(-gw * 0.93, 3);
      ctx.lineTo(-gw * 0.88, h * 0.72);
      ctx.quadraticCurveTo(0, h * 0.98, gw * 0.92, h * 0.62);
      ctx.lineTo(gw * 0.98, 3);
      ctx.quadraticCurveTo(0, 17, -gw * 0.93, 3);
      ctx.closePath();
      ctx.fill();

      // Gunwale rail & double sheer strakes
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-gw, -16);
      ctx.lineTo(gw * 1.04, -16);
      ctx.stroke();

      ctx.strokeStyle = pal.secondary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-gw * 0.96, -6);
      ctx.quadraticCurveTo(0, 6, gw * 0.98, -6);
      ctx.moveTo(-gw * 0.94, 1);
      ctx.quadraticCurveTo(0, 12, gw * 0.96, 1);
      ctx.stroke();

      // Cannon port covers with studs
      for (let c = 0; c < 5; c++) {
        const cx = -gw * 0.55 + c * (gw * 0.28);
        ctx.fillStyle = '#27272a';
        ctx.fillRect(cx - 5, 5, 10, 8);
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(cx - 5, 5, 10, 8);
        ctx.fillStyle = pal.trim;
        ctx.beginPath();
        ctx.arc(cx, 9, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stern Castle (aft palace)
      ctx.fillStyle = '#292524';
      ctx.fillRect(-gw * 0.72, -44, gw * 0.44, 30);
      ctx.fillStyle = pal.trim;
      ctx.fillRect(-gw * 0.72, -45, gw * 0.44, 4);

      // Stern Castle windows
      for (let w = 0; w < 3; w++) {
        const wx = -gw * 0.66 + w * 13;
        ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
        ctx.fillRect(wx - 2, -36, 13, 18);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(wx, -34, 9, 14);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1;
        ctx.strokeRect(wx, -34, 9, 14);
      }

      // Stern Lantern
      drawGlowDot(ctx, -gw * 0.72, -48, 4.5, pal.glow);

      // Ship Wheel
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-gw * 0.2, -26, 10, 0, Math.PI * 2);
      ctx.stroke();
      for (let spoke = 0; spoke < 8; spoke++) {
        const a = (spoke / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(-gw * 0.2, -26);
        ctx.lineTo(-gw * 0.2 + Math.cos(a) * 10, -26 + Math.sin(a) * 10);
        ctx.stroke();
      }
      ctx.fillStyle = pal.trim;
      ctx.beginPath();
      ctx.arc(-gw * 0.2, -26, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Dragon Figurehead & Bowsprit
      ctx.fillStyle = pal.trim;
      ctx.beginPath();
      ctx.moveTo(gw * 0.98, -16);
      ctx.quadraticCurveTo(gw + 25, -28, gw + 35, -22);
      ctx.quadraticCurveTo(gw + 38, -14, gw + 24, -8);
      ctx.lineTo(gw * 0.94, -6);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(gw * 0.88, -14);
      ctx.lineTo(gw + 48, -32);
      ctx.stroke();

      // Standing rigging stays
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-gw * 0.72, -44); ctx.lineTo(-gw * 0.44, -115);
      ctx.moveTo(-gw * 0.44, -115); ctx.lineTo(-10, -145);
      ctx.moveTo(-10, -145); ctx.lineTo(gw * 0.36, -135);
      ctx.moveTo(gw * 0.36, -135); ctx.lineTo(gw + 46, -32);
      ctx.stroke();

      // Triple Masts
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-gw * 0.42, -20); ctx.lineTo(-gw * 0.44, -115); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -20); ctx.lineTo(-10, -145); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gw * 0.38, -20); ctx.lineTo(gw * 0.36, -135); ctx.stroke();

      const billow1 = Math.sin(time * 1.1) * 12;
      const billow2 = Math.sin(time * 0.9 + 0.8) * 16;
      const billow3 = Math.sin(time * 1.2 + 1.5) * 10;

      // Mizzen Sail
      ctx.fillStyle = pal.sail;
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-gw * 0.44, -110);
      ctx.lineTo(-gw * 0.14, -104);
      ctx.quadraticCurveTo(-gw * 0.22 + billow3, -65, -gw * 0.16, -26);
      ctx.lineTo(-gw * 0.44, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSailCloth(ctx, -gw * .44, -gw * .04, -110, -26, time,pal.skinEffect);

      // Main Sail
      ctx.beginPath();
      ctx.moveTo(-10, -140);
      ctx.lineTo(gw * 0.32, -132);
      ctx.quadraticCurveTo(gw * 0.14 + billow2, -75, gw * 0.28, -26);
      ctx.lineTo(-10, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSailCloth(ctx, -10, gw * .42, -140, -26, time,pal.skinEffect);

      // Royal Emblem on Mainsail
      ctx.fillStyle = pal.hull;
      ctx.beginPath();
      ctx.arc(gw * 0.12, -80, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.trim;
      ctx.beginPath();
      ctx.arc(gw * 0.12, -80, 5, 0, Math.PI * 2);
      ctx.fill();

      // Fore Sail
      ctx.fillStyle = pal.sail;
      ctx.beginPath();
      ctx.moveTo(gw * 0.36, -130);
      ctx.lineTo(gw * 0.74, -122);
      ctx.quadraticCurveTo(gw * 0.6 + billow1, -70, gw * 0.68, -26);
      ctx.lineTo(gw * 0.36, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSailCloth(ctx, gw * .36, gw * .85, -130, -26, time,pal.skinEffect);

      // Fluttering Masthead Pennant
      const flap = Math.sin(time * 4) * 4;
      ctx.fillStyle = pal.trim;
      ctx.beginPath();
      ctx.moveTo(-10, -153);
      ctx.quadraticCurveTo(-24, -158 + flap, -38, -152 - flap * 0.5);
      ctx.lineTo(-10, -147);
      ctx.closePath();
      ctx.fill();

      // Crow's Nest + Beacon Lantern
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-16, -148, 16, 8);
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-16, -148, 16, 8);
      drawGlowDot(ctx, -10, -150, 4.5, pal.glow);

    } else if (v === 7) {
      // ==========================================
      // TIER 7: MYTHIC CELESTIAL KETCH
      // ==========================================
      const kw = hw * 1.25;

      try {
        const floodGrad = ctx.createRadialGradient(0, 24, 5, 0, 28, 130);
        floodGrad.addColorStop(0, 'rgba(129, 140, 248, 0.4)');
        floodGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.2)');
        floodGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = floodGrad;
        ctx.beginPath();
        ctx.moveTo(-kw * 0.6, 16);
        ctx.lineTo(-kw * 0.9, 140);
        ctx.lineTo(kw * 0.9, 140);
        ctx.lineTo(kw * 0.6, 16);
        ctx.closePath();
        ctx.fill();
      } catch (e) {}

      // Astral Crystalline Hull
      ctx.fillStyle = pal.hull;
      ctx.beginPath();
      ctx.moveTo(-kw, -14);
      ctx.lineTo(-kw * 0.9, h * 0.68);
      ctx.quadraticCurveTo(0, h * 0.96, kw * 0.92, h * 0.6);
      ctx.lineTo(kw * 1.02, -14);
      ctx.closePath();
      ctx.fill();
      drawHullCraftsmanship(ctx, pal, kw, h, time, v);

      // Runic Celestial Waterline Stripe (soft outer halo + core)
      ctx.strokeStyle = pal.trim;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-kw * 0.94, -3);
      ctx.quadraticCurveTo(0, 8, kw * 0.96, -3);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-kw * 0.94, -3);
      ctx.quadraticCurveTo(0, 8, kw * 0.96, -3);
      ctx.stroke();

      // Crystalline Gunwale Rim
      ctx.strokeStyle = pal.secondary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-kw, -14);
      ctx.lineTo(kw * 1.02, -14);
      ctx.stroke();

      // Aft Observation Deck
      ctx.fillStyle = '#312e81';
      ctx.fillRect(-kw * 0.55, -28, kw * 0.36, 18);
      ctx.fillStyle = pal.trim;
      ctx.fillRect(-kw * 0.55, -29, kw * 0.36, 3.5);
      drawGlowDot(ctx, -kw * 0.44, -18, 4, '#e0e7ff');
      drawGlowDot(ctx, -kw * 0.3, -18, 4, '#e0e7ff');

      // Star-metal Ship Wheel
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-kw * 0.14, -22, 9, 0, Math.PI * 2);
      ctx.stroke();
      for (let spoke = 0; spoke < 6; spoke++) {
        const a = (spoke / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(-kw * 0.14, -22);
        ctx.lineTo(-kw * 0.14 + Math.cos(a) * 9, -22 + Math.sin(a) * 9);
        ctx.stroke();
      }
      ctx.fillStyle = pal.glow;
      ctx.beginPath();
      ctx.arc(-kw * 0.14, -22, 3, 0, Math.PI * 2);
      ctx.fill();

      // Refractive Crystal Bowsprit & Rigging
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(kw * 0.88, -14);
      ctx.lineTo(kw + 38, -28);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(199, 210, 254, 0.35)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-kw * 0.55, -28); ctx.lineTo(-18, -112);
      ctx.moveTo(-18, -112); ctx.lineTo(24, -132);
      ctx.moveTo(24, -132); ctx.lineTo(kw + 36, -28);
      ctx.stroke();

      // Dual Astral Masts
      ctx.strokeStyle = '#4338ca';
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-16, -18); ctx.lineTo(-18, -112); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(22, -20); ctx.lineTo(24, -132); ctx.stroke();

      const kBillow1 = Math.sin(time * 1.1) * 12;
      const kBillow2 = Math.sin(time * 0.9 + 0.8) * 16;

      ctx.fillStyle = pal.sail;
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-18, -106);
      ctx.lineTo(18, -100);
      ctx.quadraticCurveTo(0 + kBillow1, -62, 16, -24);
      ctx.lineTo(-18, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSailCloth(ctx, -18, 20, -106, -24, time,pal.skinEffect);

      ctx.beginPath();
      ctx.moveTo(24, -128);
      ctx.lineTo(kw * 0.72, -120);
      ctx.quadraticCurveTo(kw * 0.86 + kBillow2, -72, kw * 0.68, -26);
      ctx.lineTo(24, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSailCloth(ctx, 24, kw, -128, -26, time,pal.skinEffect);

      // Constellation Sigil on Main Sail
      ctx.fillStyle = pal.hull;
      ctx.beginPath();
      ctx.arc(kw * 0.44, -75, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(kw * 0.44, -75, 3, 0, Math.PI * 2);
      ctx.fill();

      // Crow's Nest & Beacon
      ctx.fillStyle = '#312e81';
      ctx.fillRect(18, -134, 13, 7);
      drawGlowDot(ctx, -18, -114, 4.5, pal.glow);

    } else if (v === 6) {
      // ==========================================
      // TIER 6: GILDED BRIGANTINE
      // ==========================================
      const bw = hw * 1.2;

      ctx.fillStyle = '#090f1d';
      ctx.beginPath();
      ctx.moveTo(-bw * 0.88, h * 0.66);
      ctx.quadraticCurveTo(0, h * 1.0, bw * 0.9, h * 0.58);
      ctx.lineTo(bw * 0.85, h * 0.72);
      ctx.quadraticCurveTo(0, h * 1.08, -bw * 0.84, h * 0.78);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.hull;
      ctx.beginPath();
      ctx.moveTo(-bw, -14);
      ctx.lineTo(-bw * 0.88, h * 0.7);
      ctx.quadraticCurveTo(0, h * 0.95, bw * 0.92, h * 0.62);
      ctx.lineTo(bw * 1.02, -14);
      ctx.closePath();
      ctx.fill();
      drawHullCraftsmanship(ctx, pal, bw, h, time, v);

      // Double Gilded Waterline Trim
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.94, -4);
      ctx.quadraticCurveTo(0, 7, bw * 0.96, -3);
      ctx.moveTo(-bw * 0.92, 1);
      ctx.quadraticCurveTo(0, 12, bw * 0.94, 2);
      ctx.stroke();

      // Gunwale rim
      ctx.strokeStyle = pal.secondary;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-bw, -14);
      ctx.lineTo(bw * 1.02, -14);
      ctx.stroke();

      // Raised Aft Quarterdeck & Cabin
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-bw * 0.52, -26, bw * 0.38, 16);
      ctx.fillStyle = pal.trim;
      ctx.fillRect(-bw * 0.52, -27, bw * 0.38, 3.5);
      drawGlowDot(ctx, -bw * 0.4, -17, 3.5, '#fbbf24');
      drawGlowDot(ctx, -bw * 0.26, -17, 3.5, '#fbbf24');

      // Brass Ship Wheel
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-bw * 0.1, -20, 8.5, 0, Math.PI * 2);
      ctx.stroke();
      for (let spoke = 0; spoke < 8; spoke++) {
        const a = (spoke / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(-bw * 0.1, -20);
        ctx.lineTo(-bw * 0.1 + Math.cos(a) * 8.5, -20 + Math.sin(a) * 8.5);
        ctx.stroke();
      }
      ctx.fillStyle = pal.trim;
      ctx.beginPath();
      ctx.arc(-bw * 0.1, -20, 3, 0, Math.PI * 2);
      ctx.fill();

      // Gilded Bowsprit + Gold Figurine
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(bw * 0.88, -14);
      ctx.lineTo(bw + 36, -26);
      ctx.stroke();
      ctx.fillStyle = pal.trim;
      ctx.beginPath();
      ctx.arc(bw + 34, -26, 4, 0, Math.PI * 2);
      ctx.fill();

      // Rigging
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.52, -26); ctx.lineTo(-20, -108);
      ctx.moveTo(-20, -108); ctx.lineTo(22, -128);
      ctx.moveTo(22, -128); ctx.lineTo(bw + 34, -26);
      ctx.stroke();

      // Dual Masts
      ctx.strokeStyle = '#5c2d0a';
      ctx.lineWidth = 4.8;
      ctx.beginPath(); ctx.moveTo(-18, -18); ctx.lineTo(-20, -108); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, -20); ctx.lineTo(22, -128); ctx.stroke();

      const bBillow1 = Math.sin(time * 1.1) * 12;
      const bBillow2 = Math.sin(time * 0.9 + 0.8) * 16;

      ctx.fillStyle = pal.sail;
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-20, -102);
      ctx.lineTo(18, -96);
      ctx.quadraticCurveTo(0 + bBillow1, -60, 16, -24);
      ctx.lineTo(-20, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSailCloth(ctx, -20, 20, -102, -24, time,pal.skinEffect);

      ctx.beginPath();
      ctx.moveTo(22, -124);
      ctx.lineTo(bw * 0.72, -116);
      ctx.quadraticCurveTo(bw * 0.84 + bBillow2, -70, bw * 0.66, -26);
      ctx.lineTo(22, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSailCloth(ctx, 22, bw, -124, -26, time,pal.skinEffect);

      // Crow's Nest + Lantern
      ctx.fillStyle = '#78350f';
      ctx.fillRect(16, -130, 13, 7);
      drawGlowDot(ctx, -20, -110, 4.5, pal.glow);

    } else if (v === 5) {
      // ==========================================
      // TIER 5: GRAND SCHOONER
      // ==========================================
      const sw = hw * 1.15;

      ctx.fillStyle = pal.hull;
      ctx.beginPath();
      ctx.moveTo(-sw, -12);
      ctx.lineTo(-sw * 0.9, h * 0.7);
      ctx.quadraticCurveTo(0, h * 0.95, sw * 0.92, h * 0.62);
      ctx.lineTo(sw, -12);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#5c2d0a';
      ctx.lineWidth = 2;
      ctx.stroke();
      drawHullCraftsmanship(ctx, pal, sw, h, time, v);

      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-sw * 0.94, -4);
      ctx.quadraticCurveTo(0, 8, sw * 0.96, -2);
      ctx.stroke();

      // Wide rear deck
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-sw * 0.64, -18, sw * 1.18, 10);

      // Cabin structure
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-26, -32, 52, 18);
      ctx.fillStyle = pal.trim;
      ctx.fillRect(-26, -33, 52, 4);

      drawGlowDot(ctx, -10, -22, 4, '#fbbf24');
      drawGlowDot(ctx, 12, -22, 4, '#fbbf24');

      // Brass ship wheel on deck
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-34, -22, 8, 0, Math.PI * 2);
      ctx.stroke();
      for (let spoke = 0; spoke < 8; spoke++) {
        const a = (spoke / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(-34, -22);
        ctx.lineTo(-34 + Math.cos(a) * 8, -22 + Math.sin(a) * 8);
        ctx.stroke();
      }
      ctx.fillStyle = pal.trim;
      ctx.beginPath();
      ctx.arc(-34, -22, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Standing stays
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-22, -105); ctx.lineTo(20, -130);
      ctx.moveTo(20, -130); ctx.lineTo(sw + 34, -30);
      ctx.stroke();

      // Foremast & Mainmast
      ctx.strokeStyle = '#5c2d0a';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-20, -18); ctx.lineTo(-22, -105); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, -22); ctx.lineTo(20, -130); ctx.stroke();

      const sBillow1 = Math.sin(time * 1.1) * 12;
      ctx.fillStyle = pal.sail;
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-22, -100);
      ctx.lineTo(16, -95);
      ctx.quadraticCurveTo(0 + sBillow1, -60, 14, -24);
      ctx.lineTo(-22, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSailCloth(ctx, -22, 18, -100, -24, time,pal.skinEffect);

      const sBillow2 = Math.sin(time * 0.9 + 0.8) * 18;
      ctx.beginPath();
      ctx.moveTo(18, -125);
      ctx.lineTo(sw * 0.7, -118);
      ctx.quadraticCurveTo(sw * 0.85 + sBillow2, -70, sw * 0.65, -26);
      ctx.lineTo(18, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawSailCloth(ctx, 18, sw, -125, -26, time,pal.skinEffect);

      ctx.fillStyle = '#78350f';
      ctx.fillRect(14, -132, 14, 8);

      ctx.strokeStyle = '#5c2d0a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sw * 0.88, -14);
      ctx.lineTo(sw + 36, -30);
      ctx.stroke();

      drawGlowDot(ctx, -22, -107, 4.5, pal.glow);

    } else if (v === 4) {
      // ==========================================
      // TIER 4: EXPEDITION TRAWLER
      // ==========================================
      const tw = hw * 1.08;

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-tw * 0.56, h * 0.65);
      ctx.quadraticCurveTo(0, h * 0.95, tw * 0.58, h * 0.55);
      ctx.lineTo(tw * 0.54, h * 0.75);
      ctx.quadraticCurveTo(0, h * 1.05, -tw * 0.52, h * 0.78);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.hull;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.58, -12);
      ctx.lineTo(-tw * 0.52, h * 0.65);
      ctx.quadraticCurveTo(0, h * 0.85, tw * 0.54, h * 0.55);
      ctx.lineTo(tw * 0.6, -12);
      ctx.closePath();
      ctx.fill();
      drawHullCraftsmanship(ctx, pal, tw * .6, h, time, v);

      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.54, 2);
      ctx.quadraticCurveTo(0, 14, tw * 0.56, 2);
      ctx.stroke();

      // Safety Gunwale Railings
      ctx.strokeStyle = pal.secondary;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.58, -12);
      ctx.lineTo(tw * 0.6, -12);
      ctx.stroke();

      // Raised Aft Work Deck
      ctx.fillStyle = '#334155';
      ctx.fillRect(-tw * 0.54, -15, tw * 0.4, 5);

      // Forward Wheelhouse
      ctx.fillStyle = pal.sail;
      ctx.fillRect(-16, -34, 44, 22);
      ctx.fillStyle = pal.trim;
      ctx.fillRect(-16, -35, 44, 4);

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-12, -28, 15, 10);
      ctx.fillRect(7, -28, 15, 10);

      drawGlowDot(ctx, -6, -37, 3.8, pal.glow);
      drawGlowDot(ctx, 14, -37, 3.8, pal.glow);

      // Stern Gantry A-Frame Hoist
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.54, -12);
      ctx.lineTo(-tw * 0.46, -34);
      ctx.lineTo(-tw * 0.36, -12);
      ctx.stroke();

      // Radar Mast
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(22, -34); ctx.lineTo(22, -48);
      ctx.arc(22, -50, 4, 0, Math.PI * 2);
      ctx.stroke();

    } else if (v === 3) {
      // ==========================================
      // TIER 3: HARBOR CUTTER
      // ==========================================
      const cw = hw * 1.04;

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-cw * 0.48, h * 0.65);
      ctx.quadraticCurveTo(0, h * 0.95, cw * 0.5, h * 0.55);
      ctx.lineTo(cw * 0.46, h * 0.72);
      ctx.quadraticCurveTo(0, h * 1.02, -cw * 0.44, h * 0.75);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.hull;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.54, -10);
      ctx.lineTo(-cw * 0.46, h * 0.65);
      ctx.quadraticCurveTo(0, h * 0.85, cw * 0.48, h * 0.55);
      ctx.lineTo(cw * 0.56, -10);
      ctx.closePath();
      ctx.fill();
      drawHullCraftsmanship(ctx, pal, cw * .56, h, time, v);

      // Gunwale rim + waterline trim
      ctx.strokeStyle = pal.secondary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.54, -10);
      ctx.lineTo(cw * 0.56, -10);
      ctx.stroke();

      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.5, 2);
      ctx.quadraticCurveTo(0, 14, cw * 0.51, 1);
      ctx.stroke();

      // Cabin house (cleanly framed center)
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(-18, -24, 38, 16);
      ctx.fillStyle = pal.trim;
      ctx.fillRect(-18, -24, 38, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-13, -19, 11, 8);
      ctx.fillRect(3, -19, 11, 8);

      // Shade canopy roof & supports
      ctx.fillStyle = pal.sail;
      ctx.fillRect(-cw * 0.44, -32, cw * 0.88, 7);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.36, -10); ctx.lineTo(-cw * 0.36, -32);
      ctx.moveTo(cw * 0.36, -10); ctx.lineTo(cw * 0.36, -32);
      ctx.stroke();

    } else if (v === 2) {
      // ==========================================
      // TIER 2: COASTAL DORY
      // ==========================================
      const dw = hw * 1.0;

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-dw * 0.44, h * 0.65);
      ctx.quadraticCurveTo(0, h * 0.95, dw * 0.46, h * 0.55);
      ctx.lineTo(dw * 0.42, h * 0.72);
      ctx.quadraticCurveTo(0, h * 1.02, -dw * 0.4, h * 0.75);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.hull;
      ctx.beginPath();
      ctx.moveTo(-dw * 0.52, -10);
      ctx.lineTo(-dw * 0.44, h * 0.65);
      ctx.quadraticCurveTo(0, h * 0.85, dw * 0.46, h * 0.55);
      ctx.lineTo(dw * 0.54, -10);
      ctx.closePath();
      ctx.fill();
      drawHullCraftsmanship(ctx, pal, dw * .54, h, time, v);

      ctx.strokeStyle = pal.secondary;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-dw * 0.52, -10);
      ctx.lineTo(dw * 0.54, -10);
      ctx.stroke();

      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-dw * 0.48, 2);
      ctx.quadraticCurveTo(0, 14, dw * 0.49, 1);
      ctx.stroke();

      ctx.fillStyle = '#78350f';
      ctx.fillRect(-26, -13, 52, 6);
      ctx.fillStyle = pal.trim;
      ctx.fillRect(-dw * 0.25, -10, 5, 3);
      ctx.fillRect(dw * 0.25, -10, 5, 3);

    } else if (v === 1) {
      // ==========================================
      // TIER 1: REINFORCED SKIFF
      // ==========================================
      const rw = hw * 0.96;

      ctx.fillStyle = '#271004';
      ctx.beginPath();
      ctx.moveTo(-rw * 0.42, h * 0.58);
      ctx.quadraticCurveTo(0, h * 0.88, rw * 0.44, h * 0.48);
      ctx.lineTo(rw * 0.42, h * 0.58);
      ctx.quadraticCurveTo(0, h * 0.98, -rw * 0.4, h * 0.68);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.hull;
      ctx.beginPath();
      ctx.moveTo(-rw * 0.5, -8);
      ctx.lineTo(-rw * 0.42, h * 0.6);
      ctx.quadraticCurveTo(0, h * 0.8, rw * 0.44, h * 0.5);
      ctx.lineTo(rw * 0.52, -8);
      ctx.closePath();
      ctx.fill();
      drawHullCraftsmanship(ctx, pal, rw * .52, h, time, v);

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-rw * 0.46, 0);
      ctx.quadraticCurveTo(0, 10, rw * 0.48, 0);
      ctx.moveTo(-rw * 0.44, 7);
      ctx.quadraticCurveTo(0, 17, rw * 0.46, 6);
      ctx.stroke();

      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-rw * 0.5, -8);
      ctx.lineTo(rw * 0.52, -8);
      ctx.stroke();

      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-rw * 0.46, -2);
      ctx.quadraticCurveTo(0, 5, rw * 0.48, -2);
      ctx.stroke();

      ctx.fillStyle = '#b45309';
      ctx.fillRect(-26, -9, 52, 7);
      ctx.fillStyle = pal.trim;
      ctx.fillRect(-28, -12, 8, 4);
      ctx.fillRect(20, -12, 8, 4);
      ctx.fillRect(rw * 0.44, -11, 7, 3);

    } else {
      // ==========================================
      // TIER 0: WEATHERED DINGHY (Simple beaten-up wooden starter rowboat)
      // ==========================================
      const ow = hw * 0.96;
      const sternX = -ow * 0.50;
      const bowX = ow * 0.56;

      // Subtle inner hull hollow & tucked wooden oar behind front gunwale
      ctx.fillStyle = '#3b281c';
      ctx.beginPath();
      ctx.moveTo(sternX + 2, -10.2);
      ctx.quadraticCurveTo(0, -6.5, bowX - 3, -11.8);
      ctx.lineTo(bowX - 7, -6.5);
      ctx.quadraticCurveTo(0, -3.5, sternX + 5, -5.5);
      ctx.closePath();
      ctx.fill();

      // Simple tucked weathered wooden oar resting inside the gunwale
      ctx.save();
      ctx.strokeStyle = '#9c7c58';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-ow * 0.30, -11.5);
      ctx.lineTo(ow * 0.16, -8.5);
      ctx.stroke();
      ctx.fillStyle = '#8b6a48';
      ctx.strokeStyle = '#473121';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(-ow * 0.35, -12.0, 5.2, 2.0, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Simple worn middle wooden thwart bench
      ctx.fillStyle = '#6c4d36';
      ctx.fillRect(-17, -11.2, 32, 4.4);
      ctx.fillStyle = 'rgba(232, 210, 178, 0.22)';
      ctx.fillRect(-16, -11.0, 30, 1.1);
      ctx.strokeStyle = '#382518';
      ctx.lineWidth = 0.9;
      ctx.strokeRect(-17, -11.2, 32, 4.4);

      // Humble worn tarred keel strip along the shallow hull bottom
      ctx.fillStyle = '#241810';
      ctx.beginPath();
      ctx.moveTo(-ow * 0.41, 14.5);
      ctx.quadraticCurveTo(0, 22.8, ow * 0.42, 12.2);
      ctx.lineTo(ow * 0.40, 15.2);
      ctx.quadraticCurveTo(0, 25.4, -ow * 0.39, 17.4);
      ctx.closePath();
      ctx.fill();

      // A chipped stern and a sprung bow retain the two pet perches.
      const traceDinghyHull=()=>{
        ctx.beginPath();ctx.moveTo(sternX,-10.2);
        ctx.lineTo(-ow*.47,-2);ctx.lineTo(-ow*.42,-.8);ctx.lineTo(-ow*.46,1);
        ctx.lineTo(-ow*.4,14);ctx.quadraticCurveTo(0,22,ow*.4,13);
        ctx.quadraticCurveTo(ow*.52,4,bowX,-12.2);
        ctx.lineTo(ow*.32,-10);ctx.lineTo(ow*.28,-8);ctx.lineTo(ow*.25,-10);
        ctx.quadraticCurveTo(-ow*.1,-7.5,sternX,-10.2);ctx.closePath();
      };

      ctx.fillStyle = pal.hull;
      traceDinghyHull();
      ctx.fill();

      // Clipped weathered timber shading, lapstrake seams, patch planks, waterline stain & iron nails
      ctx.save();
      traceDinghyHull();
      ctx.clip();

      // Natural sun-faded upper hull to damp darker waterline gradient
      const woodGrad = ctx.createLinearGradient(0, -12, 0, 23);
      woodGrad.addColorStop(0, 'rgba(235, 212, 178, 0.24)');
      woodGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
      woodGrad.addColorStop(0.78, 'rgba(28, 38, 34, 0.28)');
      woodGrad.addColorStop(1, 'rgba(14, 20, 22, 0.56)');
      ctx.fillStyle = woodGrad;
      ctx.fillRect(-ow * 0.65, -16, ow * 1.35, 44);

      // Apply any equipped cosmetic finish cleanly inside the hull silhouette
      if (pal.skinEffect && pal.skinEffect !== 'classic') {
        drawHullCraftsmanship(ctx, pal, ow * 0.54, h, time, v);
      }

      // Salt-bleached boards. All marks are fixed in hull space.
      for(let row=0;row<4;row++){
        const y=-9+row*6.6;
        if(!pal.hasCustomAccent&&pal.skinId==='default'){
          ctx.fillStyle=['#a26c40','#75442c','#955c36','#523b2a'][row];
          ctx.beginPath();ctx.moveTo(-ow*.52,y);ctx.quadraticCurveTo(0,y+4,ow*.56,y-1);
          ctx.lineTo(ow*.56,y+5);ctx.quadraticCurveTo(0,y+11,-ow*.52,y+6);ctx.fill();
        }
        for(let i=0;i<9;i++){
          const x=ow*(-.48+((i*31+row*11)%86)*.011);
          const yy=y+1.6+(i%3)*1.55;
          ctx.strokeStyle=i%3?'#32180485':'#ffd399a6';ctx.lineWidth=i%3?.55:.82;
          ctx.beginPath();ctx.moveTo(x,yy);ctx.quadraticCurveTo(x+5,yy+(i%2?1:-1),x+7+i%7,yy-.35);ctx.stroke();
        }
      }
      for(const [x,y] of [[-19,-5],[2,6],[23,8]]){
        ctx.strokeStyle='#3e2319';ctx.lineWidth=.85;
        ctx.beginPath();ctx.ellipse(x,y,3.5,1.4,-.12,0,Math.PI*2);ctx.stroke();
        ctx.fillStyle='#412720';ctx.fillRect(x-1,y-.5,2,1);
      }
      // Three uneven hand-built lapstrake plank seams with faint weathered edge catchlight
      for (let i = 0; i < 3; i++) {
        const py = -3.2 + i * 6.4;
        ctx.strokeStyle = 'rgba(26, 17, 11, 0.52)';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(-ow * 0.54, py);
        ctx.quadraticCurveTo(0, py + 5.2, ow * 0.58, py - 1.4);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(236, 214, 182, 0.16)';
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(-ow * 0.54, py + 1.0);
        ctx.quadraticCurveTo(0, py + 6.2, ow * 0.58, py - 0.4);
        ctx.stroke();
      }

      // Vertical plank butt joints
      ctx.strokeStyle = 'rgba(24, 15, 9, 0.42)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-ow * 0.18, -2.5); ctx.lineTo(-ow * 0.17, 4.0);
      ctx.moveTo(ow * 0.14, 3.8); ctx.lineTo(ow * 0.15, 10.5);
      ctx.moveTo(-ow * 0.05, 10.6); ctx.lineTo(-ow * 0.04, 17.5);
      ctx.stroke();

      // Two mismatched nailed repair patch boards for honest beaten-up character
      const drawPatch = (px, py, pw, ph, rot, fill) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.fillStyle = fill;
        ctx.strokeStyle = 'rgba(26, 16, 10, 0.62)';
        ctx.lineWidth = 0.85;
        ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
        ctx.strokeRect(-pw * 0.5, -ph * 0.5, pw, ph);
        // Four tiny rusted iron nail heads
        ctx.fillStyle = '#201916';
        for (const [nx, ny] of [[-pw * 0.36, -ph * 0.25], [pw * 0.36, -ph * 0.25], [-pw * 0.36, ph * 0.25], [pw * 0.36, ph * 0.25]]) {
          ctx.beginPath();
          ctx.arc(nx, ny, 0.72, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };
      drawPatch(-ow * 0.26, 5.4, 14, 6, -0.34, '#b7885c');
      drawPatch(ow * 0.22, -0.8, 10.0, 4.6, -0.07, '#967657');

      // Subtle weathered wood-grain hairline checks & scuffs
      ctx.strokeStyle = 'rgba(24, 15, 10, 0.36)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(-ow * 0.04, -5.0); ctx.lineTo(ow * 0.06, -3.5); ctx.lineTo(ow * 0.09, -4.1);
      ctx.moveTo(ow * 0.04, 8.2); ctx.lineTo(ow * 0.16, 7.6);
      ctx.stroke();

      // Subtle damp salt/moss waterline band near the bottom
      ctx.fillStyle = 'rgba(32, 54, 48, 0.28)';
      ctx.fillRect(-ow * 0.56, 11.5, ow * 1.15, 14);

      // Optional thin hand-painted accent stripe only if the player equipped custom paint/skin
      if (pal.hasCustomAccent) {
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-ow * 0.49, -5.2);
        ctx.quadraticCurveTo(0, -0.6, ow * 0.54, -6.5);
        ctx.stroke();
      }
      ctx.restore();

      // Crisp dark weathered hull outline
      ctx.strokeStyle = '#332217';
      ctx.lineWidth = 1.25;
      traceDinghyHull();
      ctx.stroke();

      // Rough-hewn dark oak gunwale cap rail with small worn pale scuffs
      ctx.strokeStyle = '#3f2a1c';
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sternX, -10.2);
      ctx.quadraticCurveTo(ow * 0.08, -7.8, bowX, -12.2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(220, 198, 166, 0.34)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(sternX + 4, -10.5);
      ctx.quadraticCurveTo(-ow * 0.12, -9.2, -ow * 0.02, -9.0);
      ctx.moveTo(ow * 0.16, -9.5);
      ctx.quadraticCurveTo(ow * 0.36, -10.4, bowX - 3, -12.4);
      ctx.stroke();

      for(let i=0;i<4;i++){
        const x=sternX+4+i*1.6;
        ctx.lineWidth=1.2;ctx.strokeStyle=i%2?'#e0bd87':'#b58b59';
        ctx.beginPath();ctx.moveTo(x,-12);ctx.lineTo(x+2.2,-6);ctx.stroke();
      }
      ctx.strokeStyle='#3c2016';ctx.lineWidth=1.3;
      ctx.beginPath();ctx.moveTo(bowX-4,-7);ctx.lineTo(bowX-12,-3);
      ctx.lineTo(bowX-10,-1);ctx.lineTo(bowX-18,3);ctx.stroke();

      // Small worn notch chip in the gunwale timber
      ctx.fillStyle = '#251810';
      ctx.beginPath();
      ctx.moveTo(ow * 0.08, -9.5);
      ctx.lineTo(ow * 0.11, -8.1);
      ctx.lineTo(ow * 0.14, -9.4);
      ctx.closePath();
      ctx.fill();
    }

    // Fine fittings stay behind the angler, trinkets, and all companion families.
    drawVesselFittings(ctx, pal, v, hw, h, time, exW, exH);
    const atmosphereLayout=getVesselLayout(v,bW,bH,pal.hullStyle);
    drawVesselSignature(ctx,atmosphereLayout,pal,time);
    const ashfallHaze = typeof skinColor === 'object' ? (Number(skinColor?.ashfall) || 0) : 0;
    drawDeckIllumination(ctx, atmosphereLayout, pal, typeof skinColor === 'object' ? skinColor?.night || 0 : 0, time, { ashfall: ashfallHaze });

    // Lantern accent for upgraded small craft (tiers 1 through 4); Tier 0 uses its humble low bow lantern only.
    if (pal.hullStyle === 'standard' && v >= 1 && v < 5) {
      const lanternX = v >= 3 ? 16 : 0;
      const lanternY = v >= 3 ? -24 : -24;
      if (ashfallHaze > 0.1) {
        ctx.save();
        ctx.globalAlpha *= 0.56;
        drawGlowDot(ctx, lanternX, lanternY, 4.4, '#a38360');
        ctx.restore();
      } else {
        drawGlowDot(ctx, lanternX, lanternY, 3.8, pal.glow);
      }
    }
  } catch (err) {
    console.error('Fatal drawVesselHull error:', err);
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(-hw, -8);
    ctx.lineTo(-hw * 0.84, h * 0.6);
    ctx.quadraticCurveTo(0, h * 0.8, hw * 0.88, h * 0.5);
    ctx.lineTo(hw, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 3;
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

/**
 * Foreground cockpit / glass dome layer drawn after the angler so pressurized
 * canopies (like the submarine observation bubble) cleanly enclose the captain.
 */
export function drawVesselForeground(ctx, vessel = 0, bW = 140, bH = 40, time = 0, skinColor = null, customColors = null) {
  const v = Math.max(0, Math.min(8, Math.floor(Number(vessel) || 0)));
  const pal = resolvePalette(v, skinColor, customColors);
  if (pal.hullStyle !== 'submarine') return;
  const { x, y, radius } = getSubmarineCockpit(bW, v);

  ctx.save();
  try {
    // The glass and hull recess share the same seated cockpit geometry.
    const domeGrad = ctx.createRadialGradient(x - 7, y - 20, 3, x, y - 8, radius + 2);
    domeGrad.addColorStop(0, 'rgba(224, 242, 254, 0.42)');
    domeGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.22)');
    domeGrad.addColorStop(1, 'rgba(14, 165, 233, 0.34)');
    ctx.fillStyle = domeGrad;
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(x, y, radius, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular curved glass shine highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, radius - 5, Math.PI * 1.15, Math.PI * 1.48);
    ctx.stroke();

    // Bolted brass hatch collar rim
    ctx.fillStyle = pal.trim;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.fillRect(x - radius - 2, y - 1, radius * 2 + 4, 7);
    ctx.strokeRect(x - radius - 2, y - 1, radius * 2 + 4, 7);
  } catch (err) {
    console.warn('drawVesselForeground error:', err);
  } finally {
    ctx.restore();
  }
}
