import { drawGodTierFish, drawCelestialLeviathan } from './CelestialArtwork.js';
import { drawEventHorizonOracle } from './EventHorizonOracleArtwork.js';
import { drawMermaid } from './MermaidArtwork.js';
import {drawQuasarSquid,drawMoonveilManta} from './CosmicCreatureArtwork.js';
// LegendaryArtwork.js — Bespoke, large, mythic and celestial artwork for every Legendary & God-Tier species
const TAU = Math.PI * 2;

function eye(ctx, x, y, r = 2.8, iris = '#38bdf8', glow = true) {
  ctx.save();
  if (glow) {
    ctx.fillStyle = `${iris}44`;
    ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = iris;
  ctx.beginPath(); ctx.arc(x + r * 0.16, y, r * 0.62, 0, TAU); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(x + r * 0.22, y, r * 0.34, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x + r * 0.28, y - r * 0.28, Math.max(0.6, r * 0.26), 0, TAU); ctx.fill();
  ctx.restore();
}


function halo(ctx, x, y, rx, ry, col = '#fde047', rot = 0, lw = 1.6) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}

function star(ctx, x, y, r, col = '#fef08a') {
  ctx.save();
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.34;
    const a = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    else ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function makeGrad(ctx, x0, y0, x1, y1, stops, fallback) {
  try {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [offset, col] of stops) g.addColorStop(offset, col);
    return g;
  } catch { return fallback; }
}

const ARCHETYPE_BY_ID = {
  // Named Realm Deep Legendaries (index 1)
  realm_1_deep_1: 'royal_glass_nautilus',
  realm_4_atlantean_oracle: 'event_horizon_oracle',
  realm_5_aetherian_water_unicorn: 'mythic_kirin',
  realm_7_world_end_serpent: 'lev_eternity_serpent',
  realm_2_deep_1: 'blacklight_phantom_ray',
  realm_3_deep_1: 'quasar_crown_squid',
  realm_4_deep_1: 'imperial_sapphire_sturgeon',
  realm_5_deep_1: 'moonveil_sky_manta',
  realm_6_deep_1: 'diamond_furnace_ray',
  realm_7_deep_1: 'event_horizon_oracle',
  // Seraphic Ribbon Eel & Celestial Seraph-Fish
  realm_5_seraphic_ribbon_eel: 'seraphic_ribbon_eel',
  seraphic_ribbon_eel: 'seraphic_ribbon_eel',
  seraph_fish: 'seraphic_ribbon_eel',
  // God-Tier Deities (1..7)
  realm_1_deity: 'deity_reef',
  realm_2_deity: 'deity_aurora',
  realm_3_deity: 'deity_star_forger',
  realm_4_deity: 'deity_atlantis',
  realm_5_deity: 'deity_seraph',
  realm_6_deity: 'deity_ignis',
  realm_7_deity: 'deity_aeon',
  // Colossal Leviathans (index 2)
  realm_1_deep_2: 'lev_crowned_reef',
  realm_2_deep_2: 'lev_abyssal_lantern',
  realm_3_deep_2: 'lev_starfall_serpent',
  realm_4_deep_2: 'lev_sovereign_palace',
  realm_5_deep_2: 'lev_celestial_cloud',
  realm_6_deep_2: 'lev_molten_crown',
  realm_7_deep_2: 'lev_eternity_serpent',
  // Mythic Roster (legendaries.js + FishData.js)
  star_weaver: 'mythic_serpent',
  mossback_leviathan: 'mythic_turtle',
  aurora_sailfin: 'mythic_sailfin',
  golden_coelacanth: 'mythic_coelacanth',
  whispering_siren_ray: 'mythic_ray',
  aether_sea_unicorn: 'mythic_kirin',
  chrono_void_mermaid: 'mythic_mermaid',
  roseveil_pearl_siren: 'mythic_mermaid',
  sunlit_pearl_kirin: 'mythic_kirin',
  stardust_pegasus_fish: 'mythic_kirin',
  pyroclast_phoenix_ray: 'mythic_ray',
  singularity_astral_drake: 'mythic_serpent',
  lagoon_sun_emperor: 'mythic_ray',
  abyssal_biolum_hydra: 'mythic_serpent',
  cosmic_nova_serpent: 'mythic_serpent',
  atlantean_sun_crown_leviathan: 'mythic_turtle',
  aetherial_zephyr_kirin: 'mythic_kirin',
  pyrostrom_smoldering_wyrm: 'mythic_serpent',
  eldritch_epoch_devourer: 'mythic_serpent',
  abyssal_chimera: 'mythic_chimera',
  cinder_coelacanth: 'mythic_coelacanth',
};

export const LEGENDARY_ARTWORK_IDS = new Set(Object.keys(ARCHETYPE_BY_ID));

export function hasLegendaryArtwork(species) {
  return Boolean(species && LEGENDARY_ARTWORK_IDS.has(species.id));
}

function drawRoyalRay(ctx, time, opts) {
  const wave = Math.sin(time * 2.3) * 3.5;
  const veilWave = Math.cos(time * 1.7) * 4.2;

  if (opts.isMoonveil) {
    // Ethereal translucent moonlit veil billowing softly behind & around wingtips
    ctx.save();
    const veilGrad = makeGrad(ctx, -40, -28, 22, 28, [
      [0, 'rgba(245, 208, 254, 0)'],
      [0.45, 'rgba(224, 231, 255, 0.24)'],
      [1, 'rgba(167, 139, 250, 0.34)'],
    ], 'rgba(192, 132, 252, 0.26)');
    ctx.fillStyle = veilGrad;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(8, s * 6);
      ctx.bezierCurveTo(-6, s * (28 + wave * 0.5), -26, s * (38 - veilWave * 0.45 * s), -40, s * (22 + veilWave * 0.6));
      ctx.quadraticCurveTo(-24, s * 10, -17, 0);
      ctx.closePath();
      ctx.fill();
      // Delicate gossamer trailing wing-ribbon filaments
      ctx.strokeStyle = s < 0 ? 'rgba(245, 208, 254, 0.62)' : 'rgba(186, 230, 253, 0.62)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-10, s * (29 - wave * 0.5 * s));
      ctx.bezierCurveTo(-24, s * (34 + veilWave * 0.55), -36, s * (24 - wave * 0.5), -49, s * (28 + veilWave * 0.4));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Long whip tail with glowing runes
  ctx.strokeStyle = opts.tailCol;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-30, wave * 0.9, -46, -wave * 0.6);
  ctx.stroke();
  star(ctx, -46, -wave * 0.6, 3.6, opts.glowCol);

  // Ethereal sweeping twin manta wings
  const bodyG = makeGrad(ctx, -18, -28, 22, 28, [[0, opts.wingEdge], [0.5, opts.primary], [1, opts.core]], opts.primary);
  ctx.fillStyle = bodyG;
  ctx.strokeStyle = opts.rim;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(25, 0);
  ctx.bezierCurveTo(17, -14, 4, -34 + wave, -9, -31 + wave * 0.6);
  ctx.bezierCurveTo(-18, -22, -21, -8, -17, 0);
  ctx.bezierCurveTo(-21, 8, -18, 22, -9, 31 - wave * 0.6);
  ctx.bezierCurveTo(4, 34 - wave, 17, 14, 25, 0);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  if (opts.isMoonveil) {
    // Pearlescent inner wing shimmer & drifting celestial stardust dots
    ctx.save();
    for (const s of [-1, 1]) {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.22)';
      ctx.beginPath();
      ctx.moveTo(16, s * 2);
      ctx.bezierCurveTo(6, s * 16, -5, s * (23 - wave * 0.3 * s), -12, s * (16 - wave * 0.25 * s));
      ctx.quadraticCurveTo(-4, s * 7, 16, s * 2);
      ctx.fill();
      for (let d = 0; d < 4; d++) {
        const px = -2 - d * 3.5;
        const py = s * (11 + d * 4.2 + wave * 0.18 * (d % 2 ? 1 : -1));
        ctx.fillStyle = d % 2 === 0 ? 'rgba(254, 249, 195, 0.85)' : 'rgba(186, 230, 253, 0.85)';
        ctx.beginPath();
        ctx.arc(px, py, d === 1 ? 1.5 : 1.0, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Translucent veil streamers / wing filigree ribs
  ctx.strokeStyle = opts.runeCol;
  ctx.lineWidth = 1.3;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(10, s * 3);
    ctx.quadraticCurveTo(-2, s * (16 - wave * 0.4 * s), -12, s * (23 - wave * 0.3 * s));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, s * 6);
    ctx.quadraticCurveTo(-10, s * 14, -22, s * (15 + wave * 0.4));
    ctx.stroke();
  }
  // Core crest + horn lobes + crown
  ctx.fillStyle = opts.core;
  ctx.beginPath(); ctx.ellipse(4, 0, 12, 5.5, 0, 0, TAU); ctx.fill();
  if (opts.hasMoonHalo) {
    halo(ctx, -2, -16 + wave * 0.3, 11, 3.5, '#fef9c3', -0.2, 1.5);
    star(ctx, -15, -18, 3.2, '#f5d0fe');
    if (opts.isMoonveil) {
      // Crescent moon crest tucked gently above the manta brow
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(5, 0, 3.3, -Math.PI * 0.72, Math.PI * 0.72);
      ctx.arc(6.6, 0, 2.5, Math.PI * 0.65, -Math.PI * 0.65, true);
      ctx.closePath();
      ctx.fill();
    }
  }
  eye(ctx, 14, -4.5, 2.5, opts.eyeCol, true);
  eye(ctx, 14, 4.5, 2.5, opts.eyeCol, true);
}

function drawRoyalSerpent(ctx, time, opts) {
  const wave = Math.sin(time * 2.5);
  // Flowing celestial serpent S-coil silhouette
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Ethereal dorsal plume ribbon behind coils
  ctx.fillStyle = opts.finAlpha;
  ctx.beginPath();
  ctx.moveTo(-36, wave * 5);
  ctx.bezierCurveTo(-24, -18 + wave * 4, -8, 12 - wave * 3, 14, -15);
  ctx.lineTo(14, 5);
  ctx.bezierCurveTo(-6, 16, -24, -6, -36, wave * 5);
  ctx.closePath(); ctx.fill();

  const bodyG = makeGrad(ctx, -38, -8, 26, 8, [[0, opts.tailCol], [0.5, opts.primary], [1, opts.headCol]], opts.primary);
  ctx.strokeStyle = opts.rim; ctx.lineWidth = 10.5;
  ctx.beginPath(); ctx.moveTo(-36, wave * 5); ctx.bezierCurveTo(-20, -13 + wave * 3, -4, 11 - wave * 3, 17, -2); ctx.stroke();
  ctx.strokeStyle = bodyG; ctx.lineWidth = 8.2;
  ctx.beginPath(); ctx.moveTo(-36, wave * 5); ctx.bezierCurveTo(-20, -13 + wave * 3, -4, 11 - wave * 3, 17, -2); ctx.stroke();

  // Glowing dorsal jewel spines
  for (let i = 0; i < 5; i++) {
    const sx = -26 + i * 9;
    const sy = Math.sin(i * 1.1 + time * 2.5) * 4 - 6;
    star(ctx, sx, sy, 2.6 + (i % 2) * 0.8, opts.glowCol);
  }
  // Ornate dragon/serpent head + antlers + whiskers
  ctx.fillStyle = opts.headCol; ctx.strokeStyle = opts.rim; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(11, -7); ctx.quadraticCurveTo(22, -9, 30, -2);
  ctx.quadraticCurveTo(24, 6, 11, 5); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = opts.glowCol; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.quadraticCurveTo(8, -16, 16, -19); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, 1); ctx.quadraticCurveTo(33, 7 + wave * 2, 27, 13); ctx.stroke();
  if (opts.haloRing) halo(ctx, 17, -14, 12, 4, opts.glowCol, -0.15, 1.5);
  eye(ctx, 21, -2.5, 2.5, opts.eyeCol, true);
}

function drawMythicKirin(ctx, time, pCol, sCol, fCol, glow) {
  const bob = Math.sin(time * 2.6) * 2.5;
  // Swirling starlight tail plume & feathered wings
  ctx.fillStyle = makeGrad(ctx, -28, -16, 0, 12, [[0, fCol], [1, sCol]], fCol);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.bezierCurveTo(-24, -14 + bob, -34, -8 - bob, -30, 6);
  ctx.bezierCurveTo(-22, 13, -15, 7, -12, 0);
  ctx.fill(); ctx.stroke();

  // Translucent angelic wing above back
  ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.beginPath();
  ctx.moveTo(-3, -4);
  ctx.bezierCurveTo(-14, -26 + bob * 0.6, 5, -27 + bob * 0.4, 9, -7);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Gracefully arched hippocampus/kirin body
  ctx.fillStyle = makeGrad(ctx, -16, -12, 20, 12, [[0, sCol], [1, pCol]], pCol);
  ctx.strokeStyle = glow; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-14, 3);
  ctx.bezierCurveTo(-8, -9, 6, -15, 16, -9);
  ctx.bezierCurveTo(23, -6, 26, -1, 22, 2);
  ctx.bezierCurveTo(16, 4, 11, 9, 1, 9);
  ctx.bezierCurveTo(-6, 9, -11, 6, -14, 3);
  ctx.fill(); ctx.stroke();

  // Fore-hoof fins
  ctx.fillStyle = fCol;
  ctx.beginPath(); ctx.moveTo(9, 6); ctx.quadraticCurveTo(16, 14 + bob * 0.4, 12, 17); ctx.quadraticCurveTo(6, 13, 6, 7); ctx.fill();

  // Spiraled glowing unicorn horn
  ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(17, -10); ctx.lineTo(31, -22); ctx.lineTo(20, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
  star(ctx, 31, -22, 3.2, '#ffffff');
  eye(ctx, 18, -6.5, 2.4, '#38bdf8', true);
}

export function drawLegendaryOrGodTier(ctx, species, primary, secondary, finColor, time = 0, appearance = null) {
  if (!hasLegendaryArtwork(species)) return false;
  if(species.id==='realm_3_deep_1')return drawQuasarSquid(ctx,time);
  if(species.id==='realm_5_deep_1')return drawMoonveilManta(ctx,time);
  if (species.shape === 'mermaid') return drawMermaid(ctx, species, time, appearance);
  if (species.id === 'realm_7_deep_1') return drawEventHorizonOracle(ctx, time, appearance);
  if (drawGodTierFish(ctx, species, time, appearance?.isShiny ? appearance.shinyColors : null) || drawCelestialLeviathan(ctx, species, time)) return true;
  const archetype = ARCHETYPE_BY_ID[species.id];
  const pCol = typeof primary === 'string' ? primary : (species.primaryColor || '#38bdf8');
  const sCol = typeof secondary === 'string' ? secondary : (species.secondaryColor || '#bae6fd');
  const fCol = typeof finColor === 'string' ? finColor : (species.finColor || '#fde047');
  const glow = species.glowColor || sCol;
  const wave = Math.sin(time * 2.4);

  ctx.save();
  try {
    switch (archetype) {
      case 'royal_glass_nautilus': {
        // Stained-glass iridescent prism shell with golden spire ribs & long squiggly dot-free swimming tentacles
        const shellG = makeGrad(ctx, -18, -18, 16, 16, [[0, appearance?.isShiny ? secondary : '#e0f2fe'], [0.45, appearance?.isShiny ? primary : '#38bdf8'], [1, appearance?.isShiny ? finColor : '#a855f7']], '#38bdf8');
        for (let i = 0; i < 7; i++) {
          const u = i / 6 - 0.5;
          const bx = 13, by = 1 + u * 11, len = 34 - Math.abs(u) * 8;
          ctx.fillStyle = i % 2 === 0 ? '#7dd3fc' : '#f0abfc';
          ctx.strokeStyle = 'rgba(30, 58, 138, 0.5)';
          ctx.lineWidth = 0.55;
          const pts = [];
          for (let s = 0; s <= 10; s++) {
            const f = s / 10;
            const sq = Math.sin(time * 2.6 - f * 4.4 - i * 0.75) * (1.4 + f * 3.8);
            pts.push({ x: bx + len * f, y: by + u * 10 * f + sq, w: Math.max(0.22, 1.45 * (1 - f * 0.85)) });
          }
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y - pts[0].w);
          for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s].x, pts[s].y - pts[s].w);
          for (let s = pts.length - 1; s >= 0; s--) ctx.lineTo(pts[s].x, pts[s].y + pts[s].w);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = shellG;
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(-2, 0, 17, 0, TAU); ctx.fill(); ctx.stroke();
        // Chambered stained-glass spiral divisions
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)'; ctx.lineWidth = 1.3;
        for (let a = 0; a < 7; a++) {
          const ang = a * 0.72 - 0.5;
          ctx.beginPath();
          ctx.moveTo(-2, 0);
          ctx.quadraticCurveTo(-2 + Math.cos(ang) * 9, Math.sin(ang) * 9, -2 + Math.cos(ang + 0.35) * 16.5, Math.sin(ang + 0.35) * 16.5);
          ctx.stroke();
        }
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.arc(-2, 0, 4.5, 0, TAU); ctx.fill();
        halo(ctx, -2, 0, 22, 22, 'rgba(125, 211, 252, 0.45)', 0, 1.2);
        eye(ctx, 11, -3, 2.8, '#38bdf8', true);
        return true;
      }

      case 'blacklight_phantom_ray':
        drawRoyalRay(ctx, time, {
          primary: '#1e1b4b', wingEdge: '#a855f7', core: '#22d3ee', rim: '#c084fc',
          tailCol: '#22d3ee', glowCol: '#f0abfc', runeCol: '#38bdf8', eyeCol: '#67e8f9',
          hasCrown: false, hasMoonHalo: false,
        });
        // UV glowing skeletal wing tracery
        star(ctx, 4, 0, 4.2, '#22d3ee');
        return true;

      case 'quasar_crown_squid': {
        // Cosmic galaxy mantle + diamond crown + blazing quasar jet plumes + star-beaded tentacles
        for (let t = -3; t <= 3; t++) {
          ctx.strokeStyle = t % 2 === 0 ? '#a855f7' : '#38bdf8';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(-8, t * 2.2);
          ctx.bezierCurveTo(-20, t * 3 + wave * 3, -28, t * 4 - wave * 3, -38, t * 4.5 + wave * 2);
          ctx.stroke();
          if (Math.abs(t) === 3 || t === 0) star(ctx, -38, t * 4.5 + wave * 2, 2.5, '#fef08a');
        }
        // Starlit collar fins
        ctx.fillStyle = '#6366f1'; ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(14, -7); ctx.lineTo(28, -17 + wave); ctx.lineTo(24, 0); ctx.lineTo(28, 17 - wave); ctx.lineTo(14, 7);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Cosmic nebula squid mantle
        const qG = makeGrad(ctx, -10, -10, 29, 10, [[0, '#312e81'], [0.5, '#7c3aed'], [1, '#ec4899']], '#7c3aed');
        ctx.fillStyle = qG; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(-10, -7); ctx.quadraticCurveTo(10, -13, 30, 0);
        ctx.quadraticCurveTo(10, 13, -10, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Inner quasar core + floating orbit crown
        star(ctx, 11, 0, 5.2, '#fef08a');
        halo(ctx, 11, 0, 13, 5, '#67e8f9', -0.25, 1.4);
        eye(ctx, -2, -3.5, 2.4, '#38bdf8', true);
        eye(ctx, -2, 3.5, 2.4, '#38bdf8', true);
        return true;
      }

      case 'imperial_sapphire_sturgeon': {
        // Regal armored sapphire sturgeon with gilded royal crown scutes & flowing Atlantean cape fins
        const sG = makeGrad(ctx, -28, -9, 28, 9, [[0, '#1d4ed8'], [0.5, '#38bdf8'], [1, '#e0f2fe']], '#2563eb');
        ctx.fillStyle = '#0284c7'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-37, -15 + wave); ctx.lineTo(-29, 0); ctx.lineTo(-35, 11 - wave); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-10, -7); ctx.quadraticCurveTo(0, -21, 10, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = sG; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-24, 0); ctx.bezierCurveTo(-12, -11, 10, -11, 29, -1);
        ctx.lineTo(19, 6); ctx.bezierCurveTo(4, 10, -14, 8, -24, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Gilded diamond scute plates along lateral line
        for (let sx = -14; sx <= 10; sx += 8) star(ctx, sx, -1, 3.0, '#fde047');
        eye(ctx, 17, -2.5, 2.4, '#fef08a', true);
        return true;
      }

      case 'moonveil_sky_manta':
        drawRoyalRay(ctx, time, {
          primary: '#7e22ce', wingEdge: '#f5d0fe', core: '#ede9fe', rim: '#f8fafc',
          tailCol: '#e879f9', glowCol: '#fef9c3', runeCol: '#bae6fd', eyeCol: '#38bdf8',
          hasCrown: false, hasMoonHalo: true, isMoonveil: true,
        });
        return true;

      case 'diamond_furnace_ray':
        drawRoyalRay(ctx, time, {
          primary: '#1c1917', wingEdge: '#ea580c', core: '#fef08a', rim: '#f97316',
          tailCol: '#f59e0b', glowCol: '#fde047', runeCol: '#fb923c', eyeCol: '#fef08a',
          hasCrown: true, hasMoonHalo: false,
        });
        // Faceted incandescent diamond furnace core in center
        ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(4, -7); ctx.lineTo(11, 0); ctx.lineTo(4, 7); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        return true;

      case 'event_horizon_oracle': {
        // Floating cosmic eye-oracle wrapped in twin golden-cyan temporal rings & starlight veils
        halo(ctx, 0, 0, 24, 10, '#38bdf8', time * 0.4, 2.0);
        halo(ctx, 0, 0, 20, 9, '#f43f5e', -time * 0.35 + 1.1, 1.7);
        halo(ctx, 0, 0, 15, 15, '#fde047', 0, 1.3);
        // Temporal veil ribbons
        for (const s of [-1, 1]) {
          ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(-10, s * 6); ctx.quadraticCurveTo(-24, s * (12 + wave * 3), -36, s * (6 - wave * 4)); ctx.stroke();
        }
        // Central singularity iris-oracle body
        ctx.fillStyle = '#090d16'; ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, TAU); ctx.fill(); ctx.stroke();
        star(ctx, 0, 0, 6.2, '#67e8f9');
        eye(ctx, 0, 0, 4.4, '#fde047', true);
        return true;
      }

      case 'seraphic_ribbon_eel': {
        // Six sculpted feathered angel wings firmly anchored directly to the exact cubic-bezier spine
        const reduced = !!globalThis.__starlightSettings?.reducedMotion;
        const tm = reduced ? 0 : time;
        const sw = Math.sin(tm * 2.1);
        const rG = makeGrad(ctx, -38, 0, 26, 0, [[0, '#f5d0fe'], [0.48, '#c084fc'], [1, '#fef08a']], '#e879f9');

        // Exact cubic bezier spine shared by BOTH the body stroke and every wing root (so wings NEVER detach!)
        const p0 = { x: -38, y: sw * 4.8 };
        const p1 = { x: -20, y: -10.5 + sw * 2.8 };
        const p2 = { x: -2, y: 9.5 - sw * 2.8 };
        const p3 = { x: 21, y: -1 };
        const sampleSpine = (u) => {
          const m = 1 - u;
          const x = m * m * m * p0.x + 3 * m * m * u * p1.x + 3 * m * u * u * p2.x + u * u * u * p3.x;
          const y = m * m * m * p0.y + 3 * m * m * u * p1.y + 3 * m * u * u * p2.y + u * u * u * p3.y;
          const dx = 3 * m * m * (p1.x - p0.x) + 6 * m * u * (p2.x - p1.x) + 3 * u * u * (p3.x - p2.x);
          const dy = 3 * m * m * (p1.y - p0.y) + 6 * m * u * (p2.y - p1.y) + 3 * u * u * (p3.y - p2.y);
          return { x, y, ang: Math.atan2(dy, dx) * 0.45 };
        };

        const drawAngelWing = (pt, dir, scaleW, phaseOff) => {
          const strokeBeat = Math.sin(tm * 2.4 - phaseOff);
          const sweepRot = -0.18 + strokeBeat * 0.20;
          const liftScaleY = 0.88 + 0.16 * Math.cos(tm * 2.4 - phaseOff);
          ctx.save();
          // Root embedded cleanly into the spine centerline so zero gap can ever appear
          ctx.translate(pt.x, pt.y + dir * 0.8);
          ctx.rotate(pt.ang);
          ctx.scale(scaleW, dir * scaleW * liftScaleY);
          ctx.rotate(sweepRot);
          const wingG = makeGrad(ctx, -24, 0, 8, 28, [[0, '#ffffff'], [0.45, '#fdf4ff'], [0.85, '#e9d5ff'], [1, '#d8b4fe']], '#ffffff');
          ctx.fillStyle = wingG;
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(2.4, -1.2);
          ctx.bezierCurveTo(6.4, 6.2, 3.4, 17.2, -4.6, 25.0);
          ctx.quadraticCurveTo(-8.2, 24.2, -7.8, 20.2);
          ctx.quadraticCurveTo(-11.8, 22.8, -14.2, 20.5);
          ctx.quadraticCurveTo(-13.4, 17.2, -12.6, 15.6);
          ctx.quadraticCurveTo(-17.4, 17.0, -19.2, 14.5);
          ctx.quadraticCurveTo(-17.5, 12.0, -15.8, 10.4);
          ctx.quadraticCurveTo(-20.4, 10.6, -21.2, 8.0);
          ctx.quadraticCurveTo(-16.8, 4.8, -11.2, 3.4);
          ctx.quadraticCurveTo(-5.2, 0.8, 2.4, -1.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
          ctx.lineWidth = 0.65;
          for (const [fx, fy, cx, cy, tx, ty] of [
            [0.8, 1.8, 1.6, 12.6, -4.5, 23.0],
            [-1.4, 2.6, -2.6, 12.6, -11.8, 19.5],
            [-3.6, 3.2, -7.2, 11.0, -16.8, 14.2],
            [-6.4, 3.6, -11.5, 8.0, -19.2, 8.2],
          ]) {
            ctx.beginPath();
            ctx.moveTo(fx, fy);
            ctx.quadraticCurveTo(cx, cy, tx, ty);
            ctx.stroke();
          }

          ctx.fillStyle = '#fffdf9';
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(2.4, -0.8);
          ctx.bezierCurveTo(4.0, 4.4, 0.5, 10.8, -4.8, 13.2);
          ctx.quadraticCurveTo(-7.2, 10.2, -10.8, 9.8);
          ctx.quadraticCurveTo(-11.8, 6.8, -14.0, 5.2);
          ctx.quadraticCurveTo(-6.2, 2.0, 2.4, -0.8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        };

        const wingPairs = [
          { pt: sampleSpine(0.79), s: 1.06, ph: 0 },
          { pt: sampleSpine(0.55), s: 0.80, ph: 0.65 },
          { pt: sampleSpine(0.32), s: 0.58, ph: 1.3 },
        ];
        // Upper wing row behind body
        for (const wp of wingPairs) drawAngelWing(wp.pt, -1, wp.s, wp.ph);

        // Translucent flowing ribbon fin veil hugging the exact spine
        ctx.fillStyle = 'rgba(245, 208, 254, 0.40)';
        ctx.beginPath();
        ctx.moveTo(p0.x - 2, p0.y);
        ctx.bezierCurveTo(p1.x - 2, p1.y - 4.5, p2.x, p2.y - 4.5, p3.x - 2, p3.y - 2);
        ctx.lineTo(p3.x - 2, p3.y + 3);
        ctx.bezierCurveTo(p2.x, p2.y + 6.5, p1.x - 2, p1.y + 5.5, p0.x - 2, p0.y);
        ctx.closePath();
        ctx.fill();

        // Luminous pearlescent seraphic ribbon eel body on the exact same bezier
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7.4; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
        ctx.stroke();
        ctx.strokeStyle = rG; ctx.lineWidth = 5.6;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
        ctx.stroke();

        // Foreground lower angel wings firmly rooted to the same spine points
        for (const wp of wingPairs) drawAngelWing(wp.pt, 1, wp.s * 0.90, wp.ph + 0.25);

        // Graceful pearlescent eel head & tilted golden halo
        ctx.fillStyle = '#fffbeb'; ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 1.15;
        ctx.beginPath(); ctx.ellipse(22, -1, 7.2, 4.6, 0, 0, TAU); ctx.fill(); ctx.stroke();
        halo(ctx, 21, -11.5, 8.5, 2.6, '#fde047', -0.1, 1.5);
        star(ctx, 13, -12, 2.2, '#fef08a');
        eye(ctx, 24.2, -1.6, 2.2, '#38bdf8', true);
        return true;
      }

      // ── GOD TIER DEITIES (massive celestial realm embodiments) ─────────
      case 'deity_reef': {
        // Aurelia, Heart of the Reef: Solar coral crown, glowing pearl orb heart, anemone aureole fins
        for (let r = 0; r < 6; r++) {
          const ang = (r / 6) * TAU + time * 0.45;
          star(ctx, Math.cos(ang) * 31, Math.sin(ang) * 19, 3.2, r % 2 ? '#fde047' : '#fda4af');
        }
        drawRoyalSerpent(ctx, time, {
          primary: '#f59e0b', tailCol: '#fb7185', headCol: '#fef08a', rim: '#fffbeb',
          finAlpha: 'rgba(253, 164, 175, 0.45)', glowCol: '#fde047', eyeCol: '#38bdf8', haloRing: true,
        });
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(4, 0, 4.5, 0, TAU); ctx.fill();
        return true;
      }
      case 'deity_aurora':
        // Lux, the Living Aurora: Ethereal celestial polar-light manta deity
        halo(ctx, 2, -22 + wave * 2, 17, 5, '#67e8f9', -0.1, 2.0);
        halo(ctx, 2, -22 + wave * 2, 11, 3.2, '#f0abfc', 0.15, 1.4);
        drawRoyalRay(ctx, time, {
          primary: '#0ea5e9', wingEdge: '#34d399', core: '#e0f2fe', rim: '#a7f3d0',
          tailCol: '#c084fc', glowCol: '#67e8f9', runeCol: '#a7f3d0', eyeCol: '#fef08a',
          hasCrown: true, hasMoonHalo: false,
        });
        return true;
      case 'deity_star_forger':
        // Asterion, Star Forger: Constellation dragon cradling mini glowing stars
        halo(ctx, 10, -2, 27, 11, '#38bdf8', time * 0.5, 1.7);
        halo(ctx, 10, -2, 22, 8, '#fde047', -time * 0.4, 1.4);
        drawRoyalSerpent(ctx, time, {
          primary: '#6366f1', tailCol: '#38bdf8', headCol: '#e0e7ff', rim: '#fef08a',
          finAlpha: 'rgba(99, 102, 241, 0.42)', glowCol: '#fef08a', eyeCol: '#38bdf8', haloRing: true,
        });
        star(ctx, -4, 3, 5.2, '#ffffff');
        return true;
      case 'deity_atlantis':
        // Thalassa, Crown of Atlantis: Sovereign orichalcum-emerald manta goddess with spinning astrolabe ring
        halo(ctx, 2, 0, 26, 26, 'rgba(250, 204, 21, 0.65)', time * 0.35, 1.8);
        drawRoyalRay(ctx, time, {
          primary: '#0d9488', wingEdge: '#fde047', core: '#fef3c7', rim: '#fbbf24',
          tailCol: '#2dd4bf', glowCol: '#fef08a', runeCol: '#fde047', eyeCol: '#67e8f9',
          hasCrown: true, hasMoonHalo: false,
        });
        return true;
      case 'deity_seraph':
        // Seraph, Heaven's Tide: Twin interlocked angel halos + six luminous feather wings
        halo(ctx, 16, -15, 14, 4.2, '#fef08a', -0.2, 2.0);
        halo(ctx, 16, -15, 11, 3.2, '#f0abfc', 0.25, 1.5);
        drawRoyalSerpent(ctx, time, {
          primary: '#e879f9', tailCol: '#bae6fd', headCol: '#ffffff', rim: '#fde047',
          finAlpha: 'rgba(245, 208, 254, 0.52)', glowCol: '#fef9c3', eyeCol: '#38bdf8', haloRing: false,
        });
        return true;
      case 'deity_ignis':
        // Ignis, Sun Devourer: Celestial eclipse corona around blazing molten star-ray
        ctx.fillStyle = '#0c0a09'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(4, -22, 8.5, 0, TAU); ctx.fill(); ctx.stroke();
        drawRoyalRay(ctx, time, {
          primary: '#dc2626', wingEdge: '#facc15', core: '#fef9c3', rim: '#fde047',
          tailCol: '#f97316', glowCol: '#fef08a', runeCol: '#f97316', eyeCol: '#ffffff',
          hasCrown: true, hasMoonHalo: false,
        });
        return true;
      case 'deity_aeon':
        // Aeon, Keeper of Eternity: Spinning cosmic clockwork halo & prismatic chronal serpent
        halo(ctx, 4, 0, 29, 29, 'rgba(56, 189, 248, 0.72)', time * 0.45, 2.0);
        halo(ctx, 4, 0, 23, 10, '#f43f5e', -time * 0.6, 1.7);
        drawRoyalSerpent(ctx, time, {
          primary: '#7c3aed', tailCol: '#22d3ee', headCol: '#f8fafc', rim: '#38bdf8',
          finAlpha: 'rgba(236, 72, 153, 0.45)', glowCol: '#67e8f9', eyeCol: '#fde047', haloRing: true,
        });
        return true;

      // ── COLOSSAL LEVIATHANS & MYTHIC ARCHETYPES ─────────────────────────
      case 'lev_crowned_reef': {
        // Crowned Reef Leviathan — terrifying abyssal reef-dragon tyrant with cavernous saber-fanged jaws, sunken hell-lit eyes, bone-coral antler crown & dark obsidian armor
        const reduced = !!globalThis.__starlightSettings?.reducedMotion;
        const tm = reduced ? 0 : time;
        const w = Math.sin(tm * 2.1);
        const jawOpen = 0.28 + Math.max(0, Math.sin(tm * 1.45)) * 0.22;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Tattered, spiked abyssal-crimson & obsidian dorsal/caudal war-fins + venomous barbed tail flail
        const finG = makeGrad(ctx, -56, -26, 18, 24, [[0, '#1c0510'], [0.45, '#7f1d1d'], [0.85, '#be123c'], [1, '#450a0a']], '#7f1d1d');
        ctx.fillStyle = finG;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-45, w * 4.5);
        ctx.lineTo(-61, -19 + w * 4.5);
        ctx.lineTo(-48, -10 + w * 3.8);
        ctx.lineTo(-55, -2 + w * 4.2);
        ctx.lineTo(-46, 5 + w * 3.5);
        ctx.lineTo(-60, 19 + w * 4.8);
        ctx.lineTo(-40, 11 + w * 3.2);
        ctx.lineTo(-30, 22 + w * 2.0);
        ctx.lineTo(-19, 13);
        ctx.lineTo(-7, 23 - w * 1.4);
        ctx.lineTo(12, 10);
        ctx.lineTo(14, -10);
        ctx.lineTo(5, -26 - w * 1.2);
        ctx.lineTo(-4, -15 - w * 1.5);
        ctx.lineTo(-16, -27 - w * 1.0);
        ctx.lineTo(-25, -14 + w * 1.6);
        ctx.lineTo(-36, -25 + w * 2.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Thick, menacing dark-obsidian & blood-reef armored serpentine trunk
        const bodyG = makeGrad(ctx, -46, -13, 22, 13, [[0, '#090d16'], [0.35, '#18181b'], [0.7, '#4c0519'], [1, '#7f1d1d']], '#18181b');
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 16.0;
        ctx.beginPath();
        ctx.moveTo(-46, w * 4.8);
        ctx.bezierCurveTo(-25, -16 + w * 3.2, -5, 14 - w * 3.2, 16, -2);
        ctx.stroke();
        ctx.strokeStyle = bodyG;
        ctx.lineWidth = 12.6;
        ctx.beginPath();
        ctx.moveTo(-46, w * 4.8);
        ctx.bezierCurveTo(-25, -16 + w * 3.2, -5, 14 - w * 3.2, 16, -2);
        ctx.stroke();

        // Jagged bone-coral & obsidian ridge blades + glowing volcanic-crimson gill scars along the flank
        for (let i = 0; i < 6; i++) {
          const sx = -34 + i * 8.2;
          const sy = Math.sin(i * 1.05 + tm * 2.1) * 3.8 - 7.2;
          ctx.fillStyle = i % 2 === 0 ? '#e7e5e4' : '#9f1239';
          ctx.strokeStyle = '#09090b';
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.moveTo(sx - 3.6, sy + 2.6);
          ctx.lineTo(sx - 2.6, sy - 11.8 - (i % 2) * 3.5);
          ctx.lineTo(sx + 3.4, sy + 2.0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Glowing crimson-orange abyssal battle-scar gill slits
          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(sx - 1.5, sy + 6.5);
          ctx.lineTo(sx + 2.2, sy + 9.2);
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(sx, sy + 7.6, 0.9, 0, TAU);
          ctx.fill();
        }

        // Clawed razor-spined pectoral fin
        ctx.fillStyle = '#4c0519';
        ctx.strokeStyle = '#e7e5e4';
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(8, 4);
        ctx.lineTo(-14, 22 + w * 2.4);
        ctx.lineTo(-4, 15 + w * 1.8);
        ctx.lineTo(-10, 26 + w * 2.4);
        ctx.lineTo(4, 15 + w * 1.2);
        ctx.lineTo(14, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // NIGHTMARE CROWNED APEX HEAD — cavernous gaping double-hinged jaws, saber fangs, sunken multi-eye pits & shattered bone-gold crown
        ctx.save();
        ctx.translate(14, -2);

        // Dark gaping inner abyssal maw + eerie crimson bio-glow throat
        ctx.fillStyle = '#140308';
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.lineTo(22, -2);
        ctx.lineTo(20, 12 + jawOpen * 14);
        ctx.lineTo(-4, 8);
        ctx.closePath();
        ctx.fill();
        const mawGrad = ctx.createRadialGradient(8, 5, 1, 8, 5, 11);
        mawGrad.addColorStop(0, 'rgba(239, 68, 68, 0.92)');
        mawGrad.addColorStop(0.55, 'rgba(153, 27, 27, 0.55)');
        mawGrad.addColorStop(1, 'rgba(20, 3, 8, 0)');
        ctx.fillStyle = mawGrad;
        ctx.beginPath();
        ctx.ellipse(9, 4.8, 9.5, 4.5 + jawOpen * 5, 0.08, 0, TAU);
        ctx.fill();

        // Hinged lower predator mandible bristling with needle-sharp curved lower fangs
        ctx.save();
        ctx.translate(0, 5.2);
        ctx.rotate(jawOpen);
        ctx.fillStyle = '#270a14';
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(22, 1.8);
        ctx.lineTo(24.5, -1.6); // hooked chin fang spur!
        ctx.lineTo(18, 7.6);
        ctx.quadraticCurveTo(4, 9.5, -6, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Long jagged upward-curving lower saber fangs (outer + inner jagged teeth)
        ctx.fillStyle = '#f8fafc';
        for (const [tx, h] of [[2.5, 4.5], [6.5, 5.8], [10.8, 6.4], [15.2, 7.2], [19.6, 8.2]]) {
          ctx.beginPath();
          ctx.moveTo(tx - 1.3, 1.8);
          ctx.quadraticCurveTo(tx + 0.6, 1.8 - h * 0.6, tx - 0.5, 1.8 - h);
          ctx.lineTo(tx + 1.4, 1.9);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Heavy scarred obsidian & crimson upper cranium with hooked predatory snout
        const skullG = makeGrad(ctx, -8, -14, 26, 6, [[0, '#0f172a'], [0.42, '#4c0519'], [0.8, '#881337'], [1, '#1c1917']], '#4c0519');
        ctx.fillStyle = skullG;
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-8, -9.5);
        ctx.lineTo(4, -13.2);
        ctx.lineTo(17, -9.2);
        ctx.lineTo(26.5, -3.5);
        ctx.lineTo(28.5, 1.8); // hooked raptor beak snout!
        ctx.lineTo(22.5, 2.2);
        ctx.lineTo(16, 1.2);
        ctx.lineTo(-5, 3.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Long razor-sharp curving upper saber fangs hanging across the dark gaping maw
        ctx.fillStyle = '#ffffff';
        for (const [tx, h] of [[3.0, 4.8], [7.2, 6.2], [11.8, 7.4], [16.6, 8.6], [21.4, 9.4], [25.2, 7.0]]) {
          ctx.beginPath();
          ctx.moveTo(tx - 1.35, 1.2);
          ctx.quadraticCurveTo(tx + 0.8, 1.2 + h * 0.55, tx - 0.6, 1.2 + h);
          ctx.lineTo(tx + 1.45, 1.0);
          ctx.closePath();
          ctx.fill();
        }

        // Jagged Shattered-Bone & Cursed Gold Sovereign Crown jutting violently backward from skull
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#1c1917';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(-6, -9.5);
        ctx.lineTo(-20, -26.5);
        ctx.lineTo(-8, -17.5);
        ctx.lineTo(-9, -31.5);
        ctx.lineTo(-1, -17.0);
        ctx.lineTo(5, -29.5);
        ctx.lineTo(6.5, -15.5);
        ctx.lineTo(15.5, -24.5);
        ctx.lineTo(11.5, -10.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Sharp blood-tipped bone crown inner spikes + burning ruby sovereign core
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath(); ctx.moveTo(-7, -28); ctx.lineTo(-4.5, -18); ctx.lineTo(-9, -18); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(4.2, -26.5); ctx.lineTo(5.8, -16.8); ctx.lineTo(1.8, -17.2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.moveTo(2, -15.5); ctx.lineTo(5.2, -12.2); ctx.lineTo(2, -8.8); ctx.lineTo(-1.2, -12.2); ctx.closePath(); ctx.fill();

        // Deep sunken burning abyssal predator eye + twin eerie secondary brow eye-pits
        ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
        ctx.beginPath(); ctx.arc(11.5, -5.2, 6.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.moveTo(6.2, -6.4);
        ctx.lineTo(16.6, -4.0);
        ctx.lineTo(11.2, -1.6);
        ctx.closePath();
        ctx.fill();
        // Glowing fiery yellow-crimson iris + razor vertical reptile slit pupil
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(7.4, -5.8);
        ctx.lineTo(15.2, -4.1);
        ctx.lineTo(11.2, -2.4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath(); ctx.ellipse(11.6, -4.2, 0.75, 2.0, 0.12, 0, TAU); ctx.fill();
        // Two eerie smaller glowing abyssal sensor eyes behind the brow
        ctx.fillStyle = '#fb923c';
        ctx.beginPath(); ctx.arc(4.2, -7.2, 1.35, 0, TAU); ctx.arc(0.4, -6.2, 1.05, 0, TAU); ctx.fill();
        // Heavy scarred brow armor ridge overhanging the eye
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(4.5, -8.4); ctx.lineTo(17.8, -4.4); ctx.stroke();

        // Trailing barbed abyssal jaw tendrils
        ctx.strokeStyle = '#be123c';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(14, 7.5);
        ctx.quadraticCurveTo(22, 15 + w * 2.2, 12, 22);
        ctx.moveTo(9, 8.2);
        ctx.quadraticCurveTo(14, 17 - w * 1.8, 5, 21);
        ctx.stroke();

        ctx.restore();
        return true;
      }
      case 'lev_starfall_serpent':
      case 'lev_celestial_cloud':
      case 'lev_eternity_serpent':
      case 'mythic_serpent':
        drawRoyalSerpent(ctx, time, {
          primary: pCol, tailCol: sCol, headCol: sCol, rim: glow,
          finAlpha: `${fCol}66`, glowCol: glow, eyeCol: species.eyeColor || '#fde047',
          haloRing: true,
        });
        // Species-specific anatomy and markings survive even at thumbnail scale.
        if (archetype === 'lev_celestial_cloud') {
          ctx.fillStyle = '#e8edff88'; ctx.strokeStyle = '#e3d7f5'; ctx.lineWidth = .6;
          for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-20 + i * 10, -8, 8, 4 + Math.sin(time + i), -.25, 0, TAU); ctx.fill(); ctx.stroke(); }
        } else if (archetype === 'lev_eternity_serpent' || species.id === 'eldritch_epoch_devourer') {
          halo(ctx, -13, 0, 15, 14, '#b7c6ef88', 0, .8);
          for (let i = 0; i < 8; i++) { const a = i * TAU / 8; star(ctx, -13 + Math.cos(a) * 15, Math.sin(a) * 14, 1.2, '#dce8fb'); }
          if (species.id === 'eldritch_epoch_devourer') {
            for (let i = 0; i < 3; i++) { ctx.strokeStyle = '#a5a8d6'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-20 + i * 10, 2); ctx.bezierCurveTo(-10 + i * 5, 18, -25 + i * 8, 18 + wave * 2, -21 + i * 9, 25); ctx.stroke(); eye(ctx, -10 + i * 10, 0, 1.3, '#c9f1d6'); }
          }
        } else if (species.id === 'abyssal_biolum_hydra') {
          for (const side of [-1, 1]) {
            ctx.strokeStyle = pCol; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, side * 18, 27, side * 13); ctx.stroke();
            ctx.fillStyle = sCol; ctx.beginPath(); ctx.ellipse(27, side * 13, 6, 3, 0, 0, TAU); ctx.fill(); eye(ctx, 29, side * 13 - 1, 1.5, '#c9f1d6');
          }
        } else if (species.id === 'pyrostrom_smoldering_wyrm') {
          ctx.fillStyle = '#d38a78'; ctx.strokeStyle = '#ffd2a2'; ctx.lineWidth = .6;
          for (let i = 0; i < 5; i++) { const x = -25 + i * 9; ctx.beginPath(); ctx.moveTo(x, -5); ctx.lineTo(x - 2, -15 + i % 2 * 3); ctx.lineTo(x + 5, -5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        } else if (species.id === 'star_weaver' || species.id === 'cosmic_nova_serpent') {
          const pts = [[-29,-3],[-17,1],[-7,-4],[4,1],[17,-3]];
          ctx.strokeStyle = '#e2ebf7'; ctx.lineWidth = .5; ctx.beginPath(); pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke();
          pts.forEach(([x,y])=>star(ctx,x,y,1.7,'#f7e9c3'));
        }
        return true;

      case 'lev_abyssal_lantern':
      case 'lev_sovereign_palace':
      case 'lev_molten_crown':
      case 'mythic_ray':
        drawRoyalRay(ctx, time, {
          primary: pCol, wingEdge: sCol, core: fCol, rim: glow,
          tailCol: sCol, glowCol: glow, runeCol: glow, eyeCol: species.eyeColor || '#ffffff',
          hasCrown: true, hasMoonHalo: false,
        });
        return true;

      case 'mythic_kirin':
        drawMythicKirin(ctx, time, pCol, sCol, fCol, glow);
        return true;

      case 'mythic_turtle': {
        // Armored mythic reef/orichalcum leviathan sea turtle with crown spire & floating coral/gears
        ctx.fillStyle = fCol; ctx.strokeStyle = glow; ctx.lineWidth = 1.4;
        for (const [fx, fy, rot] of [[9, 11, 0.5], [10, -11, -0.5], [-15, 10, -0.4], [-15, -10, 0.4]]) {
          ctx.beginPath(); ctx.ellipse(fx, fy + wave * 1.2, 8.5, 4.2, rot, 0, TAU); ctx.fill(); ctx.stroke();
        }
        const shellG = makeGrad(ctx, -18, -14, 16, 14, [[0, pCol], [0.55, sCol], [1, fCol]], pCol);
        ctx.fillStyle = shellG; ctx.strokeStyle = glow; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(-2, 0, 19, 13.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        star(ctx, -2, 0, 5.2, glow);
        ctx.fillStyle = sCol;
        ctx.beginPath(); ctx.ellipse(19, 0, 7.5, 5.2, 0, 0, TAU); ctx.fill(); ctx.stroke();
        eye(ctx, 21, -2, 2.3, species.eyeColor || '#facc15', true);
        return true;
      }

      case 'mythic_sailfin': {
        // Towering auroral crystal sailfin billfish
        const sailG = makeGrad(ctx, -16, -27, 12, -2, [[0, '#22d3ee'], [0.5, '#34d399'], [1, fCol]], fCol);
        ctx.fillStyle = sailG; ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-18, -5); ctx.bezierCurveTo(-19, -28 + wave * 2, 2, -29 + wave * 2, 11, -7);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = makeGrad(ctx, -22, 0, 28, 0, [[0, fCol], [0.5, pCol], [1, sCol]], pCol);
        ctx.beginPath();
        ctx.moveTo(-23, 0); ctx.lineTo(-34, -12); ctx.lineTo(-27, 0); ctx.lineTo(-34, 12); ctx.lineTo(-23, 0);
        ctx.bezierCurveTo(-12, -10, 12, -9, 32, -1); ctx.bezierCurveTo(12, 8, -12, 8, -23, 0);
        ctx.fill(); ctx.stroke();
        eye(ctx, 16, -2, 2.4, '#ffffff', true);
        return true;
      }

      case 'mythic_coelacanth': {
        // Gilded/molten armored ancient coelacanth with plated lobes & jeweled crown
        ctx.fillStyle = fCol; ctx.strokeStyle = glow; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-35, -13); ctx.lineTo(-30, 0); ctx.lineTo(-35, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = makeGrad(ctx, -20, -12, 24, 12, [[0, pCol], [0.5, sCol], [1, fCol]], pCol);
        ctx.beginPath(); ctx.ellipse(0, 0, 23, 12.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
        for (const sx of [-10, -2, 6]) star(ctx, sx, 0, 2.8, glow);
        eye(ctx, 14, -3, 2.7, '#fef08a', true);
        return true;
      }

      case 'mythic_chimera': {
        // Spectral deep-sea ghost shark chimera with translucent lantern wings & glowing spine
        ctx.fillStyle = 'rgba(147, 197, 253, 0.42)'; ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-4, -5); ctx.quadraticCurveTo(-8, -23, 4, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, 5); ctx.quadraticCurveTo(-6, 20 + wave * 2, 10, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = makeGrad(ctx, -24, -8, 24, 8, [[0, pCol], [0.6, sCol], [1, '#e0f2fe']], pCol);
        ctx.beginPath();
        ctx.moveTo(-36, wave * 3); ctx.quadraticCurveTo(-18, -6, 0, -9);
        ctx.bezierCurveTo(14, -10, 24, -4, 26, 1);
        ctx.bezierCurveTo(18, 8, -10, 8, -36, wave * 3);
        ctx.fill(); ctx.stroke();
        eye(ctx, 16, -2.5, 2.9, '#67e8f9', true);
        return true;
      }

      case 'mythic_mermaid': {
        // Celestial Chrono Mermaid: starlight flowing cosmic hair, galactic iridescent tail, singing harp aura
        ctx.fillStyle = makeGrad(ctx, -32, -8, 4, 10, [[0, '#ec4899'], [0.5, '#a855f7'], [1, '#38bdf8']], '#a855f7');
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-24, wave * 3); ctx.lineTo(-38, -11 + wave * 2); ctx.lineTo(-31, 0); ctx.lineTo(-37, 12 - wave * 2); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-25, 0); ctx.bezierCurveTo(-15, -8, -4, -7, 4, -4);
        ctx.bezierCurveTo(5, 6, -12, 8, -25, 0); ctx.fill(); ctx.stroke();
        // Flowing starlight hair + torso + celestial tiara
        ctx.fillStyle = '#fde6c8';
        ctx.beginPath(); ctx.ellipse(10, -2, 6, 4.5, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(17, -4, 5.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(15, -9); ctx.quadraticCurveTo(3, -15 + wave * 2, -6, -8); ctx.quadraticCurveTo(5, -6, 17, -4); ctx.fill();
        halo(ctx, 17, -4, 10, 4, '#f472b6', -0.25, 1.2);
        eye(ctx, 18.8, -4.5, 1.8, '#38bdf8', true);
        return true;
      }
    }
  } finally {
    ctx.restore();
  }
  return false;
}
