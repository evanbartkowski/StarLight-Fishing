import {drawAnglerHeadwear} from '../rendering/AnglerHeadwear.js';
import { getVesselLayout } from '../rendering/VesselRenderer.js';

export const MERCHANT_EXCLUSIVE_HATS = new Set(['straw_hat', 'captain', 'tricorne', 'crown', 'star_witch']);
export const MERCHANT_HAT_COSTS = {
  straw_hat: 2200,
  captain: 5500,
  tricorne: 8800,
  crown: 14500,
  star_witch: 19500,
};

export const ANGLER_OPTIONS = {
  skin: { label: 'Skin tone', default: '#fde6c8', choices: [['#fde6c8', 'Ivory'], ['#e7b98a', 'Warm beige'], ['#c88c60', 'Golden tan'], ['#a66c47', 'Bronze'], ['#774a34', 'Chestnut'], ['#4c3028', 'Deep brown']] },
  coat: { label: 'Coat', default: '#eab308', choices: [['#eab308', 'Classic yellow'], ['#0d9488', 'Ocean teal'], ['#ef4444', 'Coral red'], ['#6366f1', 'Indigo'], ['#f472b6', 'Rose'], ['#334155', 'Slate']] },
  hatColor: { label: 'Hat color', default: '#ca8a04', choices: [['#ca8a04', 'Golden'], ['#f8fafc', 'Cloud white'], ['#0f172a', 'Midnight'], ['#14b8a6', 'Seafoam'], ['#f97316', 'Tangerine']] },
  hat: { label: 'Headwear', default: 'rainhat', choices: [['rainhat', 'Rain hat'], ['beanie', 'Beanie'], ['cap', 'Sailing cap'], ['none', 'No hat'], ['straw_hat', 'Sun Straw Hat'], ['captain', "Captain's Cap"], ['tricorne', 'Corsair Tricorne'], ['crown', 'Coral Crown'], ['star_witch', 'Astral Brim Hat']] },
  hair: { label: 'Hair', default: '#713f12', choices: [['#713f12', 'Brown'], ['#1c1917', 'Black'], ['#fcd34d', 'Blond'], ['#b45309', 'Auburn'], ['#d6d3d1', 'Silver']] },
};
export const AQUARIUM_OPTIONS = {
  substrate: { label: 'Seabed', default: 'sand', choices: [['sand', 'Golden sand'], ['pebbles', 'River pebbles'], ['obsidian', 'Black volcanic sand'], ['pearl', 'Pearl gravel']] },
  decoration: { label: 'Scenery', default: 'kelp', choices: [['kelp', 'Swaying kelp garden'], ['coral', 'Coral grove'], ['ruins', 'Ancient arches'], ['crystals', 'Crystal garden'], ['none', 'Open water']] },
  lighting: { label: 'Lighting', default: 'daylight', choices: [['daylight', 'Daylight'], ['moonlight', 'Moonlight blue'], ['sunset', 'Warm sunset'], ['rose', 'Rose glow']] },
  bubbles: { label: 'Bubbles', default: 'normal', choices: [['off', 'Off'], ['gentle', 'Gentle'], ['normal', 'Lively']] },
};
export const AQUARIUM_PRICES = {
  substrate: { sand: 0, pebbles: 2, obsidian: 4, pearl: 6 },
  decoration: { kelp: 0, coral: 3, ruins: 6, crystals: 8, none: 0 },
  lighting: { daylight: 0, moonlight: 2, sunset: 3, rose: 3 },
  bubbles: { normal: 0, off: 0, gentle: 1 },
  theme: { reef: 0, abyss: 4, atlantis: 6, nebula: 8 },
};
export function normalizeCustomization(options, values = {}) {
  const safeValues = (values && typeof values === 'object') ? values : {};
  return Object.fromEntries(
    Object.entries(options || {}).map(([key, config]) => [
      key,
      config?.choices?.some(([value]) => value === safeValues[key]) ? safeValues[key] : (config?.default || '#eab308')
    ])
  );
}
export function drawAngler(ctx, appearance, x = 0, y = 0, options = {}) {
  const safeX = Number.isFinite(x) ? x : 0;
  const safeY = Number.isFinite(y) ? y : 0;
  const time = Number.isFinite(options.time) ? options.time : 0;
  const state = options.state || 'SURFACE_IDLE';
  const tension = Number.isFinite(options.tension) ? Math.max(0, Math.min(1, options.tension)) : 0;
  const isReeling = state === 'REELING' || Boolean(options.isReeling);
  const isCasting = state === 'CASTING';
  const isAiming = state === 'AIMING';

  ctx.save();
  try {
    ctx.translate(safeX, safeY);
    const look = normalizeCustomization(ANGLER_OPTIONS, appearance);

    // Subtle living torso lean & breathing bob based on fishing state
    const breatheY = Math.sin(time * 2.1) * 0.9;
    let bodyTilt = Math.sin(time * 1.1) * 0.025;
    if (isAiming) bodyTilt = 0.06;
    else if (isCasting) bodyTilt = 0.14;
    else if (isReeling) bodyTilt = -0.07 - tension * 0.09 + Math.sin(time * 8) * 0.025;

    // Boots stay planted on the boat deck/seat anchor
    ctx.fillStyle = '#292524'; ctx.fillRect(-10, -3, 8, 5); ctx.fillRect(2, -3, 9, 5);

    ctx.save();
    ctx.translate(0, -2);
    ctx.rotate(bodyTilt);
    ctx.translate(0, 2 + breatheY);

    ctx.fillStyle = look.coat || '#eab308';
    ctx.beginPath(); ctx.moveTo(-9, -26); ctx.lineTo(9, -26); ctx.lineTo(11, -2); ctx.lineTo(-11, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = look.skin || '#fde6c8'; ctx.beginPath(); ctx.arc(0, -32, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = look.hair || '#713f12'; ctx.beginPath(); ctx.arc(0, -34, 7, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(-7, -34, 3, 7);
    drawAnglerHeadwear(ctx,look.hat,look.hatColor);
    // Natural occasional eye blink
    const blinkCycle = (time % 4.5);
    ctx.fillStyle = '#0f172a';
    if (blinkCycle > 4.35) {
      ctx.fillRect(1.5, -32, 3, 1);
    } else {
      ctx.beginPath(); ctx.arc(3, -32, 1, 0, Math.PI * 2); ctx.fill();
    }
    if (options.isKnitting) {
      const kTime = time;
      const needleBob = Math.sin(kTime * 8) * 2.5;
      // Arm folded forward knitting
      ctx.strokeStyle = look.coat || '#eab308';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(4, -18); ctx.lineTo(15, -14 + needleBob * 0.4); ctx.stroke();
      // Crossed knitting needles
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(10, -18 + needleBob); ctx.lineTo(22, -10 - needleBob);
      ctx.moveTo(11, -10 - needleBob); ctx.lineTo(22, -18 + needleBob);
      ctx.stroke();
      // Cozy coral-blue fish-shaped sweater draped from the needles!
      ctx.fillStyle = '#fb7185';
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(16, -9, 6.5, 4, 0.15, 0, Math.PI * 2);
      ctx.moveTo(9, -10); ctx.lineTo(5, -14); ctx.lineTo(6, -6); ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Yarn ball resting by boots
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.arc(14, -2, 3.2, 0, Math.PI * 2); ctx.fill();
    } else {
      // Forearm & second reeling hand articulated cleanly across cast, idle, and reel-up
      ctx.strokeStyle = look.coat || '#eab308';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      let handX = 22;
      let handY = -16 + Math.sin(time * 2.1) * 1.1;
      if (isAiming) {
        handX = 21;
        handY = -20;
      } else if (isCasting) {
        handX = 25;
        handY = -12;
      } else if (isReeling) {
        handX = 20 + Math.cos(time * 10) * 3.2;
        handY = -18 + Math.sin(time * 10) * 3.2;
      }
      ctx.beginPath();
      ctx.moveTo(4, -18);
      ctx.quadraticCurveTo(13, isReeling ? -14 : -17, handX, handY);
      ctx.stroke();

      // Secondary stabilizing / cranking hand
      ctx.fillStyle = look.skin || '#fde6c8';
      ctx.beginPath();
      ctx.arc(handX, handY, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } catch (err) {
    console.warn('drawAngler render error:', err);
  } finally {
    ctx.restore();
  }
}

export function drawAquariumDecor(ctx, width, height, options, time) {
  const look = normalizeCustomization(AQUARIUM_OPTIONS, options);
  const floor = height - 38;
  const colors = { sand: '#e9c46a', pebbles: '#64748b', obsidian: '#292524', pearl: '#e2e8f0' };
  ctx.save(); ctx.fillStyle = colors[look.substrate]; ctx.fillRect(0, floor, width, 38);
  for (let i = 0; i < 75; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.ellipse((i * 73) % width, floor + 6 + (i * 13) % 29, look.substrate === 'pebbles' ? 5 : 2, 2, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 6; i++) {
    const x = 32 + i * (width - 64) / 5;
    if (look.decoration === 'kelp') {
      // Lush multi-frond Giant Bull Kelp forest with stipes, gas bladders (pneumatocysts) & serrated undulating blades
      const kelpSway = Math.sin(time * 1.8 + i * 0.9) * 14;
      const kelpGrad = ctx.createLinearGradient(x, floor, x + kelpSway, floor - 140);
      kelpGrad.addColorStop(0, '#064e3b');
      kelpGrad.addColorStop(0.5, '#059669');
      kelpGrad.addColorStop(1, '#34d399');

      // Main flexible stipe
      ctx.strokeStyle = kelpGrad;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, floor);
      ctx.quadraticCurveTo(x + kelpSway * 0.4, floor - 50, x + kelpSway, floor - 110 - (i % 3) * 18);
      ctx.stroke();

      // Swaying ribbon blades & floating bulbs along the stalk
      for (let f = 1; f <= 4; f++) {
        const fy = floor - f * 24;
        const fx = x + kelpSway * (f / 4.2);
        const fSide = (f % 2 === 0 ? 1 : -1);
        const bladeWave = Math.sin(time * 2.2 + f + i) * 8;

        // Pneumatocyst bulb
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(fx + fSide * 3, fy, 3, 0, Math.PI * 2);
        ctx.fill();

        // Flowing serrated blade
        ctx.fillStyle = f % 2 === 0 ? '#10b981' : '#34d399';
        ctx.beginPath();
        ctx.moveTo(fx + fSide * 3, fy);
        ctx.quadraticCurveTo(fx + fSide * 18 + bladeWave * 0.5, fy - 8, fx + fSide * 32 + bladeWave, fy - 14);
        ctx.quadraticCurveTo(fx + fSide * 16 + bladeWave * 0.5, fy - 4, fx + fSide * 3, fy + 2);
        ctx.closePath();
        ctx.fill();
      }
    } else if (look.decoration === 'coral') {
      // Vibrant Staghorn & Table Coral Reef Grove with waving sea anemones and glowing polyps
      const colPalette = [
        { main: '#f43f5e', light: '#fda4af', dark: '#9f1239' },
        { main: '#a855f7', light: '#d8b4fe', dark: '#6b21a8' },
        { main: '#f97316', light: '#fed7aa', dark: '#9a3412' }
      ][i % 3];

      // Branching coral structure
      ctx.strokeStyle = colPalette.main;
      ctx.fillStyle = colPalette.dark;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, floor);
      ctx.lineTo(x, floor - 32);
      ctx.stroke();

      // Branching antler prongs
      ctx.lineWidth = 4;
      for (const side of [-1, 1]) {
        const bx = x + side * 14;
        const by = floor - 54 - (i % 2) * 12;
        ctx.beginPath();
        ctx.moveTo(x, floor - 24);
        ctx.quadraticCurveTo(x + side * 6, floor - 38, bx, by);
        ctx.stroke();

        // Secondary antler fork
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(x + side * 8, floor - 36);
        ctx.lineTo(x + side * 22, by + 6);
        ctx.stroke();

        // Glowing coral polyp tips
        ctx.fillStyle = colPalette.light;
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.arc(x + side * 22, by + 6, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Base sea anemone with gentle waving tentacles
      ctx.fillStyle = colPalette.main;
      ctx.beginPath();
      ctx.arc(x, floor - 6, 11, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = colPalette.light;
      ctx.lineWidth = 1.8;
      for (let t = -4; t <= 4; t++) {
        const tx = x + t * 2.4;
        const tWave = Math.sin(time * 2.8 + t + i) * 5;
        ctx.beginPath();
        ctx.moveTo(tx, floor - 10);
        ctx.quadraticCurveTo(tx + tWave * 0.4, floor - 18, tx + tWave, floor - 25);
        ctx.stroke();
      }
    } else if (look.decoration === 'ruins') {
      // Classical Greco-Roman Sunken Temple Arches & Corinthian Columns with verdigris vine creepers
      ctx.save();
      const colW = 10;
      const archH = 56 + (i % 2) * 14;
      const leftX = x - 18;
      const rightX = x + 18;

      // Weathered marble column shafts with fluting
      const marbleGrad = ctx.createLinearGradient(leftX, 0, rightX, 0);
      marbleGrad.addColorStop(0, '#94a3b8');
      marbleGrad.addColorStop(0.3, '#cbd5e1');
      marbleGrad.addColorStop(0.7, '#f1f5f9');
      marbleGrad.addColorStop(1, '#64748b');

      // Left & right pillars
      for (const px of [leftX, rightX]) {
        ctx.fillStyle = marbleGrad;
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.2;
        // Plinth base
        ctx.fillRect(px - 7, floor - 8, 14, 8);
        ctx.strokeRect(px - 7, floor - 8, 14, 8);
        // Column shaft
        ctx.fillRect(px - colW * 0.5, floor - archH, colW, archH - 8);
        ctx.strokeRect(px - colW * 0.5, floor - archH, colW, archH - 8);
        // Column fluting lines
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px - 2, floor - archH + 2); ctx.lineTo(px - 2, floor - 10);
        ctx.moveTo(px + 2, floor - archH + 2); ctx.lineTo(px + 2, floor - 10);
        ctx.stroke();
        // Capital
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px - 8, floor - archH - 5, 16, 5);
      }

      // Rounded classical roman archway lintel connecting columns
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, floor - archH, 20, Math.PI, 0);
      ctx.lineTo(rightX + 8, floor - archH);
      ctx.lineTo(rightX + 8, floor - archH - 7);
      ctx.arc(x, floor - archH - 7, 26, 0, Math.PI, true);
      ctx.lineTo(leftX - 8, floor - archH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Keystone carving
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x - 3.5, floor - archH - 12, 7, 8);

      // Verdigris seaweed / ivy vines clinging to the ruins
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(leftX - 3, floor);
      ctx.quadraticCurveTo(leftX + 4, floor - archH * 0.5, leftX - 1, floor - archH);
      ctx.quadraticCurveTo(x, floor - archH - 8, rightX + 2, floor - archH + 12);
      ctx.stroke();
      ctx.restore();
    } else if (look.decoration === 'crystals') {
      // Radiant Prismatic Geode Cluster with faceted quartz pillars & sparkling internal refraction
      ctx.save();
      const crystalColors = [
        { gem: '#a855f7', glow: '#c084fc', highlight: '#f3e8ff' },
        { gem: '#06b6d4', glow: '#38bdf8', highlight: '#e0f2fe' },
        { gem: '#f43f5e', glow: '#fb7185', highlight: '#ffe4e6' },
      ][i % 3];

      // Dark basalt geode matrix pedestal
      ctx.fillStyle = '#1c1917';
      ctx.strokeStyle = '#44403c';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(x, floor - 3, 24, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cluster of 3 faceted crystals (tall center, leaning left & right)
      const spires = [
        { ox: -11, h: 42, w: 9, rot: -0.22 },
        { ox: 0, h: 68, w: 12, rot: 0.05 },
        { ox: 12, h: 36, w: 8, rot: 0.28 },
      ];

      for (const sp of spires) {
        ctx.save();
        ctx.translate(x + sp.ox, floor - 4);
        ctx.rotate(sp.rot);

        // Radiant crystal body gradient
        const cGrad = ctx.createLinearGradient(-sp.w * 0.5, 0, sp.w * 0.5, 0);
        cGrad.addColorStop(0, crystalColors.gem);
        cGrad.addColorStop(0.5, crystalColors.highlight);
        cGrad.addColorStop(1, crystalColors.glow);
        ctx.fillStyle = cGrad;
        ctx.strokeStyle = crystalColors.glow;
        ctx.lineWidth = 1.2;

        // Faceted crystal spire
        ctx.beginPath();
        ctx.moveTo(-sp.w * 0.5, 0);
        ctx.lineTo(-sp.w * 0.5, -sp.h * 0.7);
        ctx.lineTo(0, -sp.h);
        ctx.lineTo(sp.w * 0.5, -sp.h * 0.7);
        ctx.lineTo(sp.w * 0.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Sharp interior facet ridge
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -sp.h);
        ctx.lineTo(0, 0);
        ctx.stroke();

        ctx.restore();
      }

      // Pulsating prismatic starlight starburst glint at apex (fast halo without shadowBlur)
      const glintPulse = 0.75 + 0.25 * Math.sin(time * 3.5 + i);
      ctx.fillStyle = crystalColors.glow;
      ctx.globalAlpha *= 0.32;
      ctx.beginPath();
      ctx.arc(x, floor - 70, 5.2 * glintPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, floor - 70, 2.5 * glintPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.fillStyle = { daylight: 'rgba(255,255,255,0.025)', moonlight: 'rgba(30,58,138,0.23)', sunset: 'rgba(251,146,60,0.16)', rose: 'rgba(236,72,153,0.13)' }[look.lighting];
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

export const BOAT_PART_PALETTES = {
  hull: {
    label: 'Hull Paint',
    default: 'default',
    choices: [
      ['default', 'Classic Wood / Steel'],
      ['#0f294a', 'Deep Navy'],
      ['#7f1d1d', 'Royal Crimson'],
      ['#064e3b', 'Emerald Timber'],
      ['#18181b', 'Obsidian Slate'],
      ['#92400e', 'Amber Oak'],
      ['#cbd5e1', 'Pearl Hull'],
      ['#3b0764', 'Abyssal Violet'],
      ['#9d174d', 'Coral Rose'],
    ],
  },
  trim: {
    label: 'Trim & Railings',
    default: 'default',
    choices: [
      ['default', 'Signature Trim'],
      ['#fbbf24', 'Imperial Gold'],
      ['#38bdf8', 'Starlight Cyan'],
      ['#f8fafc', 'Ivory White'],
      ['#34d399', 'Seafoam Mint'],
      ['#f97316', 'Volcanic Amber'],
      ['#e879f9', 'Astral Magenta'],
      ['#f43f5e', 'Crimson Stripe'],
    ],
  },
  sails: {
    label: 'Sails & Canopy',
    default: 'default',
    choices: [
      ['default', 'Classic Canvas'],
      ['#e0e7ff', 'Celestial Mist'],
      ['#fef08a', 'Sunset Gold'],
      ['#fda4af', 'Corsair Blush'],
      ['#a7f3d0', 'Emerald Breeze'],
      ['#334155', 'Shadow Stealth'],
      ['#e9d5ff', 'Aurora Lavender'],
    ],
  },
};

export function normalizeBoatColors(values = {}) {
  const safeValues = (values && typeof values === 'object') ? values : {};
  return Object.fromEntries(
    Object.entries(BOAT_PART_PALETTES).map(([key, config]) => {
      const val = safeValues[key];
      const validChoice = config.choices.some(([c]) => c === val);
      const isHex = typeof val === 'string' && /^#[0-9a-f]{6}$/i.test(val);
      return [key, (validChoice || isHex) ? val : config.default];
    })
  );
}

export const EXOTIC_BOAT_HULLS = {
  standard: {
    id: 'standard',
    label: 'Sovereign Standard Hull',
    subtitle: 'Upgraded Fleet Chassis',
    desc: 'Your classic tiered seafaring vessel geometry forged through shipyard upgrades.',
    cost: 0,
    requiresMax: false,
    merchantOnly: false,
    accent: '#fbbf24',
  },
  viking: {
    id: 'viking',
    label: 'Frostfang Norse Longship',
    subtitle: 'Dragon-Prow Drakkar',
    desc: 'Clinker-planked hull lined with painted shieldwall bosses, carved dragon stem, and striped sail. Evolves with every boat level.',
    cost: 35000,
    requiresMax: false,
    merchantOnly: true,
    accent: '#60a5fa',
  },
  pirate: {
    id: 'pirate',
    label: "Blackbeard's Dread Galleon",
    subtitle: 'Legendary Corsair Warship',
    desc: 'Broadside cannons, grim skull mainsail, spiked figurehead, and deck braziers. Evolves with every boat level.',
    cost: 48000,
    requiresMax: false,
    merchantOnly: true,
    accent: '#ef4444',
  },
  submarine: {
    id: 'submarine',
    label: 'Abyssal Nautilus Submersible',
    subtitle: 'Pressurized Bathyscaphe',
    desc: 'Riveted pressure hull, glowing observatory glass dome, brass periscope, and turbine screw. Evolves with every boat level.',
    cost: 65000,
    requiresMax: false,
    merchantOnly: true,
    accent: '#38bdf8',
  },
  chinese_junk: {
    id: 'chinese_junk',
    label: 'Imperial Dragon Junk',
    subtitle: 'Ancient Eastern Treasure Fleet',
    desc: 'Swept high teak stern, battened crimson fan sails, hanging silk lanterns, and jade dragon prow. Evolves with every boat level.',
    cost: 85000,
    requiresMax: false,
    merchantOnly: true,
    accent: '#f59e0b',
  },
  ghost_ship: {
    id: 'ghost_ship',
    label: 'Flying Dutchman Specter',
    subtitle: 'Spectral Phantom Vessel',
    desc: 'Ectoplasmic luminous ribs, tattered spirit sails, ghostly sea-fire lanterns, and drifting mist. Evolves with every boat level.',
    cost: 110000,
    requiresMax: false,
    merchantOnly: true,
    accent: '#2dd4bf',
  },
  steampunk: {
    id: 'steampunk',
    label: 'Aether Chronos Ironclad',
    subtitle: 'Clockwork Steam Dreadnought',
    desc: 'Copper-plated armored prow, spinning brass paddlewheel, puffing smokestacks, and lightning coil. Evolves with every boat level.',
    cost: 135000,
    requiresMax: false,
    merchantOnly: true,
    accent: '#fb923c',
  },
  cavern_geode: {
    id: 'cavern_geode',
    label: 'Spelaean Geode Dreadnought',
    subtitle: 'Exclusive Cave Mastery Flagship',
    desc: 'Raw basalt fortress inlaid with glowing teal & amethyst crystal spires and drifting bioluminescent spores. Unlocked by Cave Mastery.',
    cost: 0,
    requiresMax: false,
    merchantOnly: false,
    caveUnlocked: true,
    accent: '#2dd4bf',
  },
};

export const BOAT_SKIN_OPTIONS = {
  default: { id: 'default', label: 'Classic Oak', desc: 'Hand-rubbed brown oak with rippling grain and honey brass seams.', cost: 0, color: '#dca765', hullTint:'#88502d', secondaryColor:'#59301c', glow:'#ffcb8b', effect: 'classic' },
  coral: { id: 'coral', label: 'Living Reef Coral', desc: 'Sculpted coral blossoms, pearl waterline studs & sunlit rose wash.', cost: 15, coinCost: 4500, color: '#fb7185', hullTint: '#881337', secondaryColor: '#fda4af', glow: '#fb7185', effect: 'coral_bloom' },
  indigo: { id: 'indigo', label: 'Vortex Tide Indigo', desc: 'Twin crashing storm-wave chevron stripes & luminous sapphire compass sigil.', cost: 20, coinCost: 6500, color: '#818cf8', hullTint: '#1e1b4b', secondaryColor: '#38bdf8', glow: '#818cf8', effect: 'indigo_vortex' },
  emerald: { id: 'emerald', label: 'Bioluminescent Jade', desc: 'Glowing seafoam filigree patterns & enchanted emerald spirit lanterns.', cost: 25, coinCost: 9000, color: '#34d399', hullTint: '#064e3b', secondaryColor: '#a7f3d0', glow: '#10b981', effect: 'emerald_bio' },
  gold: { id: 'gold', label: 'Imperial Bullion Gold', desc: 'Mirror-hammered gold-leaf armor plates, filigree flourishes & radiant sparkle glints.', cost: 40, coinCost: 22000, color: '#fbbf24', hullTint: '#451a03', secondaryColor: '#fef08a', sailTint: '#fef3c7', glow: '#facc15', effect: 'gold_plate' },
  celestial: { id: 'celestial', label: 'Celestial Starlight', desc: 'Shimmering animated constellation stars & cosmic nebula aurora sheen across hull & sails.', cost: 45, coinCost: 28000, color: '#c084fc', secondaryColor: '#e0e7ff', glow: '#a855f7', hullTint: '#2e1065', sailTint: '#e9d5ff', effect: 'celestial_stars' },
  obsidian: { id: 'obsidian', label: 'Molten Caldera Magma', desc: 'Charred volcanic basalt armor cracked open with glowing pulsing lava veins & rising sparks.', cost: 40, coinCost: 24000, color: '#ea580c', secondaryColor: '#fde047', glow: '#f97316', hullTint: '#1c1917', sailTint: '#fed7aa', effect: 'magma_cracks' },
  pearl: { id: 'pearl', label: 'Prismatic Mother-of-Pearl', desc: 'Shifting rainbow iridescent nacre shimmer sweeping smoothly along every plank and sail.', cost: 35, coinCost: 18000, color: '#38bdf8', secondaryColor: '#f5d0fe', glow: '#7dd3fc', hullTint: '#475569', sailTint: '#f8fafc', effect: 'pearl_prism' },
  crimson: { id: 'crimson', label: 'Bloodmoon Specter', desc: 'Wraithlike obsidian hulls etched with glowing crimson rune bands and ember drift.', cost: 30, coinCost: 14000, color: '#f43f5e', secondaryColor: '#fda4af', glow: '#e11d48', hullTint: '#4c0519', sailTint: '#ffe4e6', effect: 'crimson_runes' },
  amethyst: { id: 'amethyst', label: 'Crystal Geode Amethyst', desc: 'Faceted royal quartz clusters & luminous violet crystal prism highlights.', cost: 35, coinCost: 17000, color: '#9333ea', secondaryColor: '#f3e8ff', glow: '#c084fc', hullTint: '#3b0764', sailTint: '#f3e8ff', effect: 'amethyst_facets' },
  midnight: { id: 'midnight', label: 'Abyssal Cyber Neon', desc: 'Matte tactical carbon planking traced by pulsing electric cyan circuit strips.', cost: 25, coinCost: 11000, color: '#22d3ee', secondaryColor: '#06b6d4', glow: '#22d3ee', hullTint: '#090d16', sailTint: '#cbd5e1', effect: 'neon_circuit' },
  rose_gold: { id: 'rose_gold', label: 'Champagne Rose Sunset', desc: 'Brushed copper-rose metallic gradient banded with warm sunset shimmer beams.', cost: 30, coinCost: 15000, color: '#fda4af', secondaryColor: '#fed7aa', glow: '#fb7185', hullTint: '#500724', sailTint: '#fce7f3', effect: 'rose_sheen' },
  twilight_aurora: { id: 'twilight_aurora', label: 'Merchant Twilight Aurora', desc: 'Exclusive Traveling Merchant finish with rippling emerald-violet northern lights.', cost: 0, coinCost: 26000, merchantOnly: true, color: '#5eead4', secondaryColor: '#c084fc', glow: '#2dd4bf', hullTint: '#0f172a', sailTint: '#ccfbf1', effect: 'pearl_prism' },
  gilded_void: { id: 'gilded_void', label: 'Sovereign Chrono Gilding', desc: 'Exclusive Traveling Merchant finish weaving star-gold clockwork filigree across obsidian planks.', cost: 0, coinCost: 42000, merchantOnly: true, color: '#fde047', secondaryColor: '#a855f7', glow: '#facc15', hullTint: '#1e1b4b', sailTint: '#fef9c3', effect: 'celestial_stars' },
  abyssal_geode: { id: 'abyssal_geode', label: 'Abyssal Crystal Enamel', desc: 'Exclusive Cave Mastery finish fused with bioluminescent tourmaline mineral veins.', cost: 0, coinCost: 0, caveUnlocked: true, color: '#2dd4bf', secondaryColor: '#c084fc', glow: '#5eead4', hullTint: '#0b2230', sailTint: '#ccfbf1', effect: 'pearl_prism' },
  derby_starsteel: { id: 'derby_starsteel', label: 'Astral Sovereign Steel', desc: 'Weekly Derby Exclusive finish forged from starlit platinum, sapphire inlay, and crowned gold filigree.', cost: 0, coinCost: 0, derbyOnly: true, color: '#fde047', secondaryColor: '#bae6fd', glow: '#facc15', hullTint: '#111c3d', sailTint: '#fef9c3', effect: 'celestial_stars' },
};

export const BOAT_TRINKETS = {
  none: { id: 'none', label: 'Bare Deck', desc: 'No deck trinket mounted.', cost: 0, icon: '⛵' },
  lucky_cat: { id: 'lucky_cat', label: 'Lucky Maneki-neko', desc: 'A porcelain bobbing cat waving its golden paw for lucky catches.', cost: 25, coinCost: 7500, icon: '🐱' },
  rubber_duck: { id: 'rubber_duck', label: 'Captain Rubber Ducky', desc: 'A cheerful yellow bath duck wearing a tiny sailor bicorne hat.', cost: 15, coinCost: 4200, icon: '🐤' },
  wind_chime: { id: 'wind_chime', label: 'Seashell Wind Chime', desc: 'Tinkling pearlescent shells swaying gently in the sea breeze.', cost: 20, coinCost: 6000, icon: '🐚' },
  ship_bell: { id: 'ship_bell', label: 'Brass Fog Bell', desc: 'Polished antique brass bell mounted upon the bow deck.', cost: 30, coinCost: 9500, icon: '🔔' },
  pirate_parrot: { id: 'pirate_parrot', label: 'Polly the Deck Parrot', desc: 'A colorful scarlet macaw perched loyally on a deck post.', cost: 35, coinCost: 12000, icon: '🦜' },
  crystal_orb: { id: 'crystal_orb', label: 'Arcane Divining Sphere', desc: 'A glowing sapphire orb hovering inside a brass cage.', cost: 45, coinCost: 16500, icon: '🔮' },
  imperial_sun: {id:'imperial_sun',label:'Imperial Sun Dial',desc:'A gold sun wheel turns above a black opal plinth.',coinCost:1500000,cost:0,merchantOnly:true,prestige:true,icon:'\u2600'},
  tide_diamond: {id:'tide_diamond',label:'Crown of Tides',desc:'A sea diamond floats between hand-cut silver prongs.',coinCost:2500000,cost:0,merchantOnly:true,prestige:true,icon:'\u2666'},
  star_mobile: {id:'star_mobile',label:'Orrery of the Last Star',desc:'A working model of three moons in a gilded orbit.',coinCost:5000000,cost:0,merchantOnly:true,prestige:true,icon:'\u2727'},
  golden_compass: { id: 'golden_compass', label: 'Gilded Star Astrolabe', desc: 'Exclusive Traveling Merchant brass astrolabe spinning gently on your bow.', cost: 0, coinCost: 14000, merchantOnly: true, icon: '🧭' },
  spirit_lantern: { id: 'spirit_lantern', label: 'Wisp-Flame Sea Lantern', desc: 'Exclusive Traveling Merchant floating azure sea-fire lantern on a carved stanchion.', cost: 0, coinCost: 18500, merchantOnly: true, icon: '🏮' },
};

export const ROD_SKINS = {
  classic: {
    id: 'classic',
    label: 'Classic Graphite',
    desc: 'Reliable oceanic graphite blank with brushed steel spool.',
    coinCost: 0,
    merchantOnly: false,
    shaft: '#38bdf8',
    highlight: '#bae6fd',
    spool: '#64748b',
    tipColor: '#f8fafc',
    effect: 'classic',
  },
  jade_bamboo: {
    id: 'jade_bamboo',
    label: 'Jade Emperor Bamboo',
    desc: 'Golden-lacquered bamboo segments wrapped in silk cord with an imperial jade reel.',
    coinCost: 4200,
    merchantOnly: true,
    shaft: '#eab308',
    highlight: '#34d399',
    spool: '#059669',
    tipColor: '#6ee7b7',
    effect: 'bamboo',
  },
  coral_trident: {
    id: 'coral_trident',
    label: 'Reef Coral Spear-Rod',
    desc: 'Living rose-coral rod crowned with a pearlescent pronged trident tip.',
    coinCost: 7800,
    merchantOnly: true,
    shaft: '#fb7185',
    highlight: '#fecdd3',
    spool: '#f59e0b',
    tipColor: '#fef9c3',
    effect: 'trident',
  },
  gilded_sovereign: {
    id: 'gilded_sovereign',
    label: 'Sovereign Gilded Rod',
    desc: 'Royal 24k gold filigree shaft fitted with a ruby-jeweled brass capstan reel.',
    coinCost: 12500,
    merchantOnly: true,
    shaft: '#facc15',
    highlight: '#fef08a',
    spool: '#dc2626',
    tipColor: '#fef08a',
    effect: 'sovereign',
  },
  starlight_prism: {
    id: 'starlight_prism',
    label: 'Astral Prism Wand',
    desc: 'Translucent amethyst-cyan crystal rod with a luminous faceted tip.',
    coinCost: 16500,
    merchantOnly: true,
    shaft: '#a855f7',
    highlight: '#67e8f9',
    spool: '#38bdf8',
    tipColor: '#f0abfc',
    effect: 'prism',
  },
  magma_forge: {
    id: 'magma_forge',
    label: 'Obsidian Magma Forger',
    desc: 'Charred volcanic basalt blank seared with pulsing molten ember veins.',
    coinCost: 22000,
    merchantOnly: true,
    shaft: '#292524',
    highlight: '#f97316',
    spool: '#ea580c',
    tipColor: '#fde047',
    effect: 'magma',
  },
  chrono_halberd: {
    id: 'chrono_halberd',
    label: 'Chrono-Void Halberd',
    desc: 'Celestial paradox staff with a faceted cyan time crystal at its finial.',
    coinCost: 29000,
    merchantOnly: true,
    shaft: '#312e81',
    highlight: '#22d3ee',
    spool: '#c084fc',
    tipColor: '#67e8f9',
    effect: 'chrono',
  },
  spelaean_crystal: {
    id: 'spelaean_crystal',
    label: 'Spelaean Crystal Rod',
    desc: 'Exclusive Cave Mastery rod carved from living luminescent cavern quartz with an echoing harmonic tip.',
    coinCost: 0,
    merchantOnly: false,
    caveUnlocked: true,
    shaft: '#0f766e',
    highlight: '#5eead4',
    spool: '#c084fc',
    tipColor: '#99f6e4',
    effect: 'prism',
  },
  derby_voidgold: {
    id: 'derby_voidgold',
    label: 'Sovereign Voidgold Rod',
    desc: 'Weekly Derby Exclusive celestial rod crowned with spun gold orbits and a radiant star-prism finial.',
    coinCost: 0,
    merchantOnly: false,
    derbyOnly: true,
    shaft: '#1e1b4b',
    highlight: '#fde047',
    spool: '#f59e0b',
    tipColor: '#fef08a',
    effect: 'chrono',
  },
};

export const PLAYER_TITLES = {
  none: { id: 'none', label: 'Voyager', desc: 'Open-sea title carried by every Starlight angler.', badge: '', motif: 'voyager-default' },
  tide_angler: { id: 'tide_angler', label: 'Tideborne Angler', desc: 'Awarded to seasoned explorers of the outer reefs.', badge: '', motif: 'wave', colors: ['#67e8f9', '#0e4c6b', '#e0f2fe'] },
  cave_spelunker: { id: 'cave_spelunker', label: 'Cavern Spelunker', desc: 'Unlocked after discovering your first submerged sea cave.', badge: '', motif: 'spelunker', colors: ['#7dd3fc', '#1e3a5f', '#d2f4ff'], caveUnlocked: true },
  crystal_seeker: { id: 'crystal_seeker', label: 'Crystal Chronicler', desc: 'Unlocked by recovering Forgotten Explorer Journal chapters.', badge: '', motif: 'crystal', colors: ['#d8b4fe', '#3b246b', '#fef08a'], caveUnlocked: true },
  cave_sovereign: { id: 'cave_sovereign', label: 'Sovereign of the Deep Caves', desc: 'Exclusive Cave Mastery title bestowed upon masters of every subterranean cavern.', badge: '', motif: 'crown', colors: ['#5eead4', '#0f3d3e', '#fde68a'], caveUnlocked: true },
};

export function drawFishingRod(ctx, rig, rodSkinId = 'classic', options = {}) {
  if (!rig || !rig.rodStart || !rig.rodControl || !rig.rodTip || !rig.rodSpool) return;
  const skin = ROD_SKINS[rodSkinId] || ROD_SKINS.classic;
  const flexDip = Number.isFinite(options.flexDip) ? options.flexDip : 0;
  const aimDir = options.aimDir < 0 ? -1 : 1;
  const hullStyle = options.hullStyle || 'standard';
  const t = Number.isFinite(options.time) ? options.time : 0;
  const ctrlY = rig.rodControl.y + flexDip * 0.45;
  const tipY = rig.rodTip.y + flexDip;
  const sx = rig.rodStart.x, sy = rig.rodStart.y;
  const cx = rig.rodControl.x, tx = rig.rodTip.x;

  const pt = u => {
    const m = 1 - u;
    return {
      x: m * m * sx + 2 * m * u * cx + u * u * tx,
      y: m * m * sy + 2 * m * u * ctrlY + u * u * tipY,
    };
  };
  const tangent = u => {
    const dx = 2 * (1 - u) * (cx - sx) + 2 * u * (tx - cx);
    const dy = 2 * (1 - u) * (ctrlY - sy) + 2 * u * (tipY - ctrlY);
    const len = Math.hypot(dx, dy) || 1;
    return { dx: dx / len, dy: dy / len };
  };

  ctx.save();
  try {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (hullStyle === 'submarine') {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(sx - aimDir * 10, sy + 5);
      ctx.lineTo(sx, sy);
      ctx.stroke();
    }

    // Tapered segmented blank (thick butt -> slim responsive tip)
    const blankColor = skin.id === 'magma_forge' ? '#1c1917' : skin.shaft;
    const baseThick = skin.id === 'chrono_halberd' || skin.id === 'gilded_sovereign' ? 4.3 : 3.7;
    const segs = 4;
    for (let i = 0; i < segs; i++) {
      const u0 = i / segs, u1 = (i + 1) / segs, um = (u0 + u1) * 0.5;
      const p0 = pt(u0), p1 = pt(u1), pm = pt(um);
      ctx.strokeStyle = blankColor;
      ctx.lineWidth = Math.max(1.4, baseThick * (1 - u0 * 0.54));
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(pm.x * 2 - (p0.x + p1.x) * 0.5, pm.y * 2 - (p0.y + p1.y) * 0.5, p1.x, p1.y);
      ctx.stroke();
    }

    // Cork / lacquered grip wrap + ferrule collar + butt pommel
    const gripEnd = pt(0.21);
    const gripMid = pt(0.105);
    ctx.strokeStyle = skin.id === 'classic' ? '#92400e' : skin.id === 'jade_bamboo' ? '#064e3b' : skin.id === 'gilded_sovereign' ? '#7f1d1d' : '#1e293b';
    ctx.lineWidth = baseThick + 1.8;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(gripMid.x * 2 - (sx + gripEnd.x) * 0.5, gripMid.y * 2 - (sy + gripEnd.y) * 0.5, gripEnd.x, gripEnd.y);
    ctx.stroke();

    ctx.fillStyle = skin.highlight;
    ctx.beginPath(); ctx.arc(sx, sy, baseThick * 0.62, 0, Math.PI * 2); ctx.fill();
    const ferruleT = tangent(0.21);
    ctx.strokeStyle = skin.tipColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gripEnd.x - ferruleT.dy * 2.6, gripEnd.y + ferruleT.dx * 2.6);
    ctx.lineTo(gripEnd.x + ferruleT.dy * 2.6, gripEnd.y - ferruleT.dx * 2.6);
    ctx.stroke();

    // Inner gleam, filigree, crystalline facet, or magma seam along shaft
    if (skin.id !== 'classic') {
      ctx.strokeStyle = skin.highlight;
      ctx.lineWidth = skin.id === 'starlight_prism' || skin.id === 'spelaean_crystal' ? 1.8 : 1.3;
      ctx.setLineDash(skin.effect === 'bamboo' ? [5, 4] : skin.effect === 'magma' ? [3, 4] : []);
      ctx.globalAlpha = skin.effect === 'magma' ? 0.72 + 0.25 * Math.sin(t * 3.4) : 0.9;
      ctx.beginPath();
      ctx.moveTo(gripEnd.x, gripEnd.y);
      ctx.quadraticCurveTo(cx, ctrlY, tx, tipY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    } else {
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.36)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(gripEnd.x, gripEnd.y);
      ctx.quadraticCurveTo(cx, ctrlY, tx, tipY);
      ctx.stroke();
    }

    if (skin.effect === 'bamboo') {
      for (const u of [0.34, 0.56, 0.78]) {
        const gp = pt(u), gt = tangent(u);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(gp.x - gt.dy * 2.5, gp.y + gt.dx * 2.5);
        ctx.lineTo(gp.x + gt.dy * 2.5, gp.y - gt.dx * 2.5);
        ctx.stroke();
      }
    }

    // Guide eyelets along the flex curve
    for (const u of [0.38, 0.62, 0.84]) {
      const gp = pt(u), gt = tangent(u);
      const gx = gp.x - gt.dy * 2.3 * aimDir, gy = gp.y + gt.dx * 2.3 * aimDir;
      ctx.strokeStyle = skin.id === 'classic' ? '#cbd5e1' : skin.tipColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Bespoke finial per rod skin
    const tipT = tangent(1);
    if (skin.effect === 'trident') {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      const nx = tipT.dx * 6, ny = tipT.dy * 6;
      const px = -tipT.dy * 3.8, py = tipT.dx * 3.8;
      ctx.beginPath();
      ctx.moveTo(tx + px * 0.85, tipY + py * 0.85); ctx.lineTo(tx + nx * 0.85 + px, tipY + ny * 0.85 + py);
      ctx.moveTo(tx, tipY); ctx.lineTo(tx + nx * 1.15, tipY + ny * 1.15);
      ctx.moveTo(tx - px * 0.85, tipY - py * 0.85); ctx.lineTo(tx + nx * 0.85 - px, tipY + ny * 0.85 - py);
      ctx.stroke();
      ctx.fillStyle = skin.tipColor;
      ctx.beginPath(); ctx.arc(tx, tipY, 2.1, 0, Math.PI * 2); ctx.fill();
    } else if (skin.effect === 'prism' || skin.effect === 'chrono') {
      if (skin.effect === 'chrono') {
        ctx.strokeStyle = skin.highlight;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(tx, tipY, 4.4, 0, Math.PI * 1.65);
        ctx.stroke();
      }
      ctx.fillStyle = skin.tipColor;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(tx, tipY - 4); ctx.lineTo(tx + 2.8, tipY); ctx.lineTo(tx, tipY + 4); ctx.lineTo(tx - 2.8, tipY); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (skin.effect === 'sovereign') {
      ctx.fillStyle = skin.tipColor;
      ctx.beginPath();
      ctx.moveTo(tx, tipY - 4); ctx.lineTo(tx + 1.4, tipY - 1.2); ctx.lineTo(tx + 4, tipY); ctx.lineTo(tx + 1.4, tipY + 1.2);
      ctx.lineTo(tx, tipY + 4); ctx.lineTo(tx - 1.4, tipY + 1.2); ctx.lineTo(tx - 4, tipY); ctx.lineTo(tx - 1.4, tipY - 1.2);
      ctx.closePath(); ctx.fill();
    } else if (skin.effect === 'magma') {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
      ctx.beginPath(); ctx.arc(tx, tipY, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(tx, tipY, 2.2, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = skin.id === 'classic' ? '#e2e8f0' : skin.tipColor;
      ctx.beginPath(); ctx.arc(tx, tipY, 2.3, 0, Math.PI * 2); ctx.fill();
    }

    // Small steel/anodized reel housing and crank (no circular ornament > r=3 at spool center)
    const rx = rig.rodSpool.x, ry = rig.rodSpool.y;
    ctx.fillStyle = skin.spool || '#334155';
    ctx.fillRect(rx - 3, ry - 2.2, 6, 4.4);
    ctx.strokeStyle = skin.highlight || '#94a3b8';
    ctx.lineWidth = 0.9;
    ctx.strokeRect(rx - 3, ry - 2.2, 6, 4.4);
    ctx.fillStyle = skin.tipColor || '#f8fafc';
    ctx.beginPath(); ctx.arc(rx, ry, 1.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + aimDir * 4.2, ry + 2.2);
    ctx.lineTo(rx + aimDir * 4.2, ry + 4.4);
    ctx.stroke();
  } finally {
    ctx.restore();
  }
}

export function drawBoatTrinket(ctx, trinketId, vessel = 0, time = 0, bW = 120, bH = 34, hullStyle = 'standard') {
  if (!trinketId || trinketId === 'none') return;
  const layout = getVesselLayout(vessel, bW, bH, hullStyle);
  ctx.save();
  try {
    if(BOAT_TRINKETS[trinketId]?.prestige){
      ctx.translate(layout.trinketLeft.x,layout.trinketLeft.y);
      const t=globalThis.__starlightSettings?.reducedMotion?0:time;
      ctx.fillStyle='#192744';ctx.strokeStyle='#edc478';ctx.lineWidth=1.3;
      ctx.fillRect(-7,-4,14,5);ctx.strokeRect(-7,-4,14,5);
      ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(0,-10);ctx.stroke();
      ctx.translate(0,-14);
      if(trinketId==='tide_diamond'){
        ctx.translate(0,Math.sin(t)*1.4);
        for(const side of [-1,1]){
          ctx.fillStyle=side===1?'#2bb9e1':'#e0fcff';ctx.strokeStyle='#bbf7ff';
          ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(side*7,-2);ctx.lineTo(0,8);ctx.fill();ctx.stroke();
          ctx.beginPath();ctx.moveTo(0,9);ctx.quadraticCurveTo(side*10,8,side*10,-3);ctx.stroke();
        }
      }else{
        const sun=trinketId==='imperial_sun';
        ctx.rotate(t*.4);ctx.fillStyle=sun?'#ffbd39':'#dac7ff';
        ctx.beginPath();ctx.arc(0,0,sun?6:4,0,Math.PI*2);ctx.fill();ctx.stroke();
        for(let i=0;i<(sun?12:3);i++){
          ctx.rotate(sun?Math.PI/6:Math.PI/3);
          if(sun){ctx.fillRect(-.8,-11,1.6,3);continue;}
          ctx.lineWidth=.75;ctx.beginPath();ctx.ellipse(0,0,11,5,0,0,Math.PI*2);ctx.stroke();
          ctx.fillStyle=['#7ddfff','#ffd875','#fca9cb'][i];ctx.beginPath();ctx.arc(11*Math.cos(t+i),5*Math.sin(t+i),2,0,Math.PI*2);ctx.fill();
        }
      }
    }else if (trinketId === 'lucky_cat') {
    const cx = layout.trinketRight.x;
    const cy = layout.trinketRight.y;
    ctx.translate(cx, cy);
    // Red cushion
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-8, -2, 16, 5, 2) : ctx.rect(-8, -2, 16, 5);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-9, 1, 2, 2);
    ctx.fillRect(7, 1, 2, 2);
    // Porcelain white cat body
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, -9, 7, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head & ears
    ctx.beginPath();
    ctx.arc(0, -17, 6, 0, Math.PI * 2);
    ctx.fill();
    // Ears
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-5, -20); ctx.lineTo(-2, -26); ctx.lineTo(0, -21); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(5, -20); ctx.lineTo(2, -26); ctx.lineTo(0, -21); ctx.fill();
    // Pink ear centers
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.moveTo(-4, -20); ctx.lineTo(-2, -24); ctx.lineTo(-1, -21); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -20); ctx.lineTo(2, -24); ctx.lineTo(1, -21); ctx.fill();
    // Red collar & bell
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-4, -13, 8, 2);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, -11, 2, 0, Math.PI * 2);
    ctx.fill();
    // Gold Koban coin
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(1, -7, 3, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // Face dots
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-3, -18, 1.5, 1.5);
    ctx.fillRect(2, -18, 1.5, 1.5);
    // Waving paw
    const pawAngle = Math.sin(time * 6) * 0.35 - 0.2;
    ctx.save();
    ctx.translate(-5, -14);
    ctx.rotate(pawAngle);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, -4, 2.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(0, -7, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (trinketId === 'rubber_duck') {
    const dx = layout.trinketRight.x;
    const dy = layout.trinketRight.y + Math.sin(time * 4) * 1.5;
    ctx.translate(dx, dy);
    // Yellow body
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(0, -6, 8, 6, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // Tail flip
    ctx.beginPath();
    ctx.moveTo(-6, -6); ctx.lineTo(-11, -11); ctx.lineTo(-6, -3); ctx.fill();
    // Head
    ctx.beginPath();
    ctx.arc(5, -12, 5.5, 0, Math.PI * 2);
    ctx.fill();
    // Orange beak
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(9, -13); ctx.lineTo(15, -11); ctx.lineTo(9, -9); ctx.closePath();
    ctx.fill();
    // Cute eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(6, -14, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6.2, -14.5, 0.7, 0.7);
    // Sailor bicorne hat
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.lineTo(10, -16); ctx.lineTo(8, -21); ctx.lineTo(2, -21); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(3, -18, 4, 1.5);
  } else if (trinketId === 'wind_chime') {
    const wx = layout.trinketLeft.x;
    const wy = layout.trinketLeft.y;
    ctx.translate(wx, wy);
    // Support pole & bracket
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -22); ctx.lineTo(8, -22); ctx.stroke();
    // Horizontal cross-rod
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(4, -22); ctx.lineTo(18, -22); ctx.stroke();
    // Hanging strings with swaying shells
    const sway1 = Math.sin(time * 3) * 3;
    const sway2 = Math.sin(time * 3.3 + 1.2) * 3.5;
    const sway3 = Math.sin(time * 2.8 + 2.5) * 2.8;
    ctx.lineWidth = 1;
    // Shell 1
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.moveTo(6, -21); ctx.lineTo(6 + sway1, -11); ctx.stroke();
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath(); ctx.ellipse(6 + sway1, -10, 2.5, 3.5, 0.2, 0, Math.PI * 2); ctx.fill();
    // Shell 2
    ctx.beginPath(); ctx.moveTo(11, -21); ctx.lineTo(11 + sway2, -8); ctx.stroke();
    ctx.fillStyle = '#c7d2fe';
    ctx.beginPath(); ctx.ellipse(11 + sway2, -7, 3, 4, -0.1, 0, Math.PI * 2); ctx.fill();
    // Shell 3
    ctx.beginPath(); ctx.moveTo(16, -21); ctx.lineTo(16 + sway3, -12); ctx.stroke();
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath(); ctx.ellipse(16 + sway3, -11, 2.5, 3.5, 0.15, 0, Math.PI * 2); ctx.fill();
  } else if (trinketId === 'ship_bell') {
    const bx = layout.trinketRight.x;
    const by = layout.trinketRight.y;
    ctx.translate(bx, by);
    // Brass bracket
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -18); ctx.lineTo(-6, -18); ctx.stroke();
    // Bell body with gentle swing
    const bellSway = Math.sin(time * 3.5) * 0.12;
    ctx.save();
    ctx.translate(-6, -18);
    ctx.rotate(bellSway);
    // Golden Bell
    const bellGrad = ctx.createLinearGradient(-5, 0, 5, 0);
    bellGrad.addColorStop(0, '#d97706');
    bellGrad.addColorStop(0.5, '#fde047');
    bellGrad.addColorStop(1, '#b45309');
    ctx.fillStyle = bellGrad;
    ctx.beginPath();
    ctx.moveTo(-1, 0); ctx.lineTo(1, 0); ctx.lineTo(5, 9); ctx.lineTo(-5, 9); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 9, 5, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Clapper
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 8); ctx.lineTo(Math.sin(time * 4) * 2, 12); ctx.stroke();
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.arc(Math.sin(time * 4) * 2, 12, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (trinketId === 'pirate_parrot') {
    const px = layout.trinketLeft.x;
    const py = layout.trinketLeft.y;
    ctx.translate(px, py);
    // Wood perch post
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-2, -18, 4, 18);
    ctx.fillRect(-6, -19, 12, 3);
    // Parrot body
    ctx.save();
    ctx.translate(0, -19);
    const tilt = Math.sin(time * 2) * 0.12;
    ctx.rotate(tilt);
    // Long tail feathers
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(-2, 0); ctx.lineTo(-5, 12); ctx.lineTo(-1, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-2, 15); ctx.lineTo(1, 11); ctx.closePath(); ctx.fill();
    // Plump red body
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(0, -7, 4.5, 7, 0.15, 0, Math.PI * 2);
    ctx.fill();
    // Royal blue wing
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.ellipse(-2, -6, 3, 5.5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Yellow feather accent
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.ellipse(-1, -8, 2, 2.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(1, -15, 4, 0, Math.PI * 2);
    ctx.fill();
    // White eye patch
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(2, -16, 2, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(2.5, -16, 0.8, 0, Math.PI * 2);
    ctx.fill();
    // Curved hooked beak
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(4, -16); ctx.lineTo(7, -15); ctx.lineTo(4, -13); ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (trinketId === 'crystal_orb') {
    const ox = layout.trinketRight.x;
    const oy = layout.trinketRight.y;
    ctx.translate(ox, oy);
    // Polished brass pedestal
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(3, -9); ctx.lineTo(-3, -9); ctx.closePath();
    ctx.fill();
    ctx.fillRect(-5, -11, 10, 2);
    // Levitating pulsating glowing crystal orb
    const hoverY = Number.isFinite(time) ? -18 + Math.sin(time * 3) * 2 : -18;
    // Outer magical aura
    const pulseRadius = Number.isFinite(time) ? 9 + Math.sin(time * 5) * 1.5 : 9;
    try {
      const auraGrad = ctx.createRadialGradient(0, hoverY, 1, 0, hoverY, pulseRadius);
      auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
      auraGrad.addColorStop(0.5, 'rgba(129, 140, 248, 0.4)');
      auraGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, hoverY, pulseRadius, 0, Math.PI * 2);
      ctx.fill();
    } catch (e) {}
    // Crystal sphere core
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, hoverY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Gleam highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-1.5, hoverY - 1.5, 1.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (trinketId === 'golden_compass') {
    const cx = layout.trinketRight.x;
    const cy = layout.trinketRight.y;
    ctx.translate(cx, cy);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-5, -3, 10, 4);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -11, 7.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.translate(0, -11);
    ctx.rotate((time || 0) * 1.4);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.2, 2.2, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (trinketId === 'spirit_lantern') {
    const lx = layout.trinketLeft.x;
    const ly = layout.trinketLeft.y;
    ctx.translate(lx, ly);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -19); ctx.lineTo(6, -19);
    ctx.stroke();
    const swing = Math.sin((time || 0) * 2.2) * 1.6;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(6, -19); ctx.lineTo(6 + swing, -14); ctx.stroke();
    ctx.fillStyle = 'rgba(45, 212, 191, 0.25)';
    ctx.beginPath(); ctx.arc(6 + swing, -10, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2dd4bf';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(6 + swing, -10, 3.8, 5.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f0fdfa';
    ctx.beginPath(); ctx.arc(6 + swing, -10, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  } catch (err) {
    console.warn('drawBoatTrinket error:', err);
  } finally {
    ctx.restore();
  }
}

