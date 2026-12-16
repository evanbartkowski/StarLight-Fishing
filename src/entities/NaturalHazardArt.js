import {drawDrownedOak} from '../rendering/CoastalArt.js';
// Natural, Mechanical, and Realm-Integrated Underwater Obstacles
// Designed with organic silhouettes, dimensional shading, surface textures, realm material palettes,
// zero shadowBlur overhead, and geometry aligned to actual collision radii.

import { floraMotionPhase, drawRootedBase, drawTaperedBlade } from '../rendering/FloraHelpers.js';
import { drawWreckVariant, drawBoulderVariant, drawLogVariant, drawPlantVariant } from './NaturalHazardVariants.js';

const TAU = Math.PI * 2;

export function getRealmHazardTheme(seaId = 1) {
  const id = Math.max(1, Math.min(7, Math.floor(Number(seaId) || 1)));
  return ({
    1: {
      rockLight: '#7b8a97', rockMid: '#556573', rockDark: '#2b3844', rockDeep: '#16202a',
      mineral: '#bae6fd', vein: '#38bdf8', accent: '#fb7185',
      crystalTop: '#e0f2fe', crystalMid: '#38bdf8', crystalDeep: '#0c4a6e', crystalRim: '#bae6fd',
      woodLight: '#9c6b3b', woodMid: '#6f4723', woodDark: '#3f2612', woodCut: '#d8b482',
      moss: '#2f855a', mossLight: '#68d391', kelpDark: '#0f4c3a', kelpMid: '#1f7a5c', kelpLight: '#6ee7b7',
      hull: '#475569', hullTrim: '#d97706', beam: '#38bdf8', beamCore: '#e0f2fe',
    },
    2: {
      rockLight: '#4b5d73', rockMid: '#303f52', rockDark: '#1b2636', rockDeep: '#0d1420',
      mineral: '#67e8f9', vein: '#22d3ee', accent: '#a3e635',
      crystalTop: '#cffafe', crystalMid: '#22d3ee', crystalDeep: '#164e63', crystalRim: '#a5f3fc',
      woodLight: '#5a6b5f', woodMid: '#394840', woodDark: '#1e2824', woodCut: '#8ca69a',
      moss: '#0d9488', mossLight: '#2dd4bf', kelpDark: '#083344', kelpMid: '#0e7490', kelpLight: '#67e8f9',
      hull: '#1e293b', hullTrim: '#22d3ee', beam: '#22d3ee', beamCore: '#ecfeff',
    },
    3: {
      rockLight: '#5d678f', rockMid: '#3c446b', rockDark: '#222745', rockDeep: '#12152a',
      mineral: '#e0e7ff', vein: '#a5b4fc', accent: '#f0abfc',
      crystalTop: '#f5f3ff', crystalMid: '#818cf8', crystalDeep: '#312e81', crystalRim: '#e0e7ff',
      woodLight: '#736c8a', woodMid: '#4c4663', woodDark: '#29253b', woodCut: '#bfb8d6',
      moss: '#6366f1', mossLight: '#a5b4fc', kelpDark: '#1e1b4b', kelpMid: '#4338ca', kelpLight: '#c7d2fe',
      hull: '#312e81', hullTrim: '#c4b5fd', beam: '#a5b4fc', beamCore: '#eef2ff',
    },
    4: {
      rockLight: '#9ca89e', rockMid: '#6b7a72', rockDark: '#3f4c46', rockDeep: '#212b27',
      mineral: '#fde68a', vein: '#2dd4bf', accent: '#f59e0b',
      crystalTop: '#fef9c3', crystalMid: '#14b8a6', crystalDeep: '#115e59', crystalRim: '#99f6e4',
      woodLight: '#8c6943', woodMid: '#5e4429', woodDark: '#362616', woodCut: '#c9a97c',
      moss: '#0f766e', mossLight: '#2dd4bf', kelpDark: '#134e4a', kelpMid: '#0f766e', kelpLight: '#5eead4',
      hull: '#78562b', hullTrim: '#f59e0b', beam: '#2dd4bf', beamCore: '#f0fdfa',
    },
    5: {
      rockLight: '#a7b2c7', rockMid: '#76829e', rockDark: '#47516b', rockDeep: '#272f45',
      mineral: '#f5d0fe', vein: '#7dd3fc', accent: '#f9a8d4',
      crystalTop: '#fdf4ff', crystalMid: '#c084fc', crystalDeep: '#581c87', crystalRim: '#f5d0fe',
      woodLight: '#9d8fa6', woodMid: '#6e607a', woodDark: '#41374d', woodCut: '#d8cfe0',
      moss: '#7e5bef', mossLight: '#c4b5fd', kelpDark: '#3b2e5a', kelpMid: '#7c6aa8', kelpLight: '#ddd6fe',
      hull: '#4c4f6b', hullTrim: '#e9d5ff', beam: '#7dd3fc', beamCore: '#f0f9ff',
    },
    6: {
      rockLight: '#57534e', rockMid: '#373230', rockDark: '#1f1c1b', rockDeep: '#0f0d0d',
      mineral: '#fdba74', vein: '#f97316', accent: '#ef4444',
      crystalTop: '#fef08a', crystalMid: '#f97316', crystalDeep: '#7c2d12', crystalRim: '#fed7aa',
      woodLight: '#52443c', woodMid: '#332924', woodDark: '#1a1412', woodCut: '#7c5338',
      moss: '#b45309', mossLight: '#fb923c', kelpDark: '#291714', kelpMid: '#7c2d12', kelpLight: '#fb923c',
      hull: '#292524', hullTrim: '#f97316', beam: '#fb923c', beamCore: '#fef08a',
    },
    7: {
      rockLight: '#524b6b', rockMid: '#322b47', rockDark: '#1b1629', rockDeep: '#0d0917',
      mineral: '#f0abfc', vein: '#c084fc', accent: '#f43f5e',
      crystalTop: '#fae8ff', crystalMid: '#a855f7', crystalDeep: '#3b0764', crystalRim: '#67e8f9',
      woodLight: '#4e4163', woodMid: '#312642', woodDark: '#191326', woodCut: '#8474a1',
      moss: '#7e22ce', mossLight: '#c084fc', kelpDark: '#1e1033', kelpMid: '#6b21a8', kelpLight: '#f472b6',
      hull: '#1e1b2e', hullTrim: '#f43f5e', beam: '#f43f5e', beamCore: '#ffe4e6',
    },
  })[id];
}

function hash01(seed) {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function drawStalactiteFormation(ctx, r, time = 0, variant = 0, seaId = 1, state = null) {
  const theme = getRealmHazardTheme(seaId);
  const attached = Boolean(state?.attached);
  const telegraph = Number(state?.telegraph || 0);
  const fallSpin = Number(state?.fallSpin || 0);
  const v = Number(variant) || 0;
  const jitterX = telegraph > 0 ? Math.sin(time * 42 + v) * (1.8 * telegraph) : 0;

  ctx.save();
  ctx.translate(jitterX, 0);
  if (!attached && fallSpin) ctx.rotate(fallSpin);

  // Subtle falling debris pebbles & mineral dust when telegraphing or tumbling
  if (!attached && (telegraph > 0 || state?.motion === 'falling')) {
    const active = telegraph > 0 ? 1 : 0.72;
    for (let i = 0; i < 6; i++) {
      const cycle = ((time * (telegraph > 0 ? 1.9 : 1.35) + i * 0.27 + v * 0.19) % 1);
      const px = (hash01(i * 11 + v) - 0.5) * r * 0.9;
      const py = telegraph > 0
        ? (-r * 0.55 + cycle * r * 1.45)
        : (-r * 0.88 - cycle * r * 0.95);
      const pr = Math.max(1.2, r * (0.045 + (i % 3) * 0.022) * (1 - cycle * 0.55));
      ctx.save();
      ctx.globalAlpha = (1 - cycle) * 0.75 * active;
      ctx.translate(px, py);
      ctx.rotate(cycle * 3.2 + i);
      ctx.fillStyle = i % 2 === 0 ? theme.rockLight : theme.rockMid;
      ctx.beginPath();
      ctx.moveTo(-pr, -pr * 0.5);
      ctx.lineTo(pr * 0.8, -pr * 0.8);
      ctx.lineTo(pr, pr * 0.6);
      ctx.lineTo(-pr * 0.6, pr * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Attached stalactites grow from a wide organic ceiling collar fused into rock overhangs
  if (attached) {
    const crownGrad = ctx.createLinearGradient(-r * 0.85, -r * 1.02, r * 0.85, -r * 0.45);
    crownGrad.addColorStop(0, theme.rockDark);
    crownGrad.addColorStop(0.5, theme.rockMid);
    crownGrad.addColorStop(1, theme.rockDeep);
    ctx.fillStyle = crownGrad;
    ctx.beginPath();
    ctx.moveTo(-r * 0.96, -r * 1.02);
    ctx.lineTo(r * 0.96, -r * 1.02);
    ctx.lineTo(r * 0.76, -r * 0.68);
    ctx.lineTo(r * 0.46, -r * 0.52);
    ctx.lineTo(-r * 0.48, -r * 0.50);
    ctx.lineTo(-r * 0.78, -r * 0.72);
    ctx.closePath();
    ctx.fill();
  }

  // Main irregular fractured rock spire (asymmetrical stepped limestone/basalt ribs)
  const wTop = r * (attached ? 0.56 : 0.48);
  const bodyGrad = ctx.createLinearGradient(-wTop, -r * 0.4, wTop, r * 0.4);
  bodyGrad.addColorStop(0, theme.rockLight);
  bodyGrad.addColorStop(0.32, theme.rockMid);
  bodyGrad.addColorStop(0.74, theme.rockDark);
  bodyGrad.addColorStop(1, theme.rockDeep);
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = theme.rockDeep;
  ctx.lineWidth = Math.max(1.4, r * 0.055);
  ctx.lineJoin = 'round';

  const skew = (hash01(v + 3) - 0.5) * r * 0.14;
  ctx.beginPath();
  if (attached) {
    ctx.moveTo(-wTop, -r * 0.94);
    ctx.lineTo(wTop * 0.92, -r * 0.94);
  } else {
    // Visibly broken jagged fracture base on falling stalactites
    ctx.moveTo(-wTop, -r * 0.76);
    ctx.lineTo(-wTop * 0.56, -r * 0.96);
    ctx.lineTo(-wTop * 0.12, -r * 0.80);
    ctx.lineTo(wTop * 0.24, -r * 0.98);
    ctx.lineTo(wTop * 0.68, -r * 0.83);
    ctx.lineTo(wTop * 0.94, -r * 0.72);
  }
  ctx.lineTo(wTop * 0.82, -r * 0.34);
  ctx.lineTo(wTop * 0.60, -r * 0.08);
  ctx.lineTo(wTop * 0.46, r * 0.24);
  ctx.lineTo(wTop * 0.26 + skew * 0.5, r * 0.60);
  ctx.lineTo(skew, r * 0.98); // Tapered mineral tip
  ctx.lineTo(-wTop * 0.24 + skew * 0.4, r * 0.54);
  ctx.lineTo(-wTop * 0.42, r * 0.16);
  ctx.lineTo(-wTop * 0.66, -r * 0.18);
  ctx.lineTo(-wTop * 0.88, -r * 0.44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Exposed lighter freshly-sheared rock facets at the broken base (falling mode)
  if (!attached) {
    ctx.fillStyle = theme.rockLight;
    ctx.beginPath();
    ctx.moveTo(-wTop * 0.56, -r * 0.96);
    ctx.lineTo(-wTop * 0.12, -r * 0.80);
    ctx.lineTo(-wTop * 0.28, -r * 0.62);
    ctx.lineTo(-wTop * 0.72, -r * 0.72);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `${theme.mineral}55`;
    ctx.beginPath();
    ctx.moveTo(wTop * 0.24, -r * 0.98);
    ctx.lineTo(wTop * 0.68, -r * 0.83);
    ctx.lineTo(wTop * 0.36, -r * 0.66);
    ctx.lineTo(-wTop * 0.02, -r * 0.74);
    ctx.closePath();
    ctx.fill();
  }

  // Secondary flanking daughter-tip spire for natural geological cluster silhouette
  ctx.fillStyle = theme.rockDark;
  ctx.beginPath();
  ctx.moveTo(wTop * 0.44, -r * 0.66);
  ctx.lineTo(wTop * 0.96, -r * 0.54);
  ctx.lineTo(wTop * 0.78, -r * 0.08);
  ctx.lineTo(wTop * 0.54, r * 0.22);
  ctx.lineTo(wTop * 0.38, -r * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Directional lit facet plane on left flank + vertical flowstone ribs
  ctx.fillStyle = `${theme.rockLight}55`;
  ctx.beginPath();
  ctx.moveTo(-wTop * 0.66, -r * 0.68);
  ctx.lineTo(-wTop * 0.10, -r * 0.56);
  ctx.lineTo(-wTop * 0.16, r * 0.22);
  ctx.lineTo(skew * 0.4, r * 0.84);
  ctx.lineTo(-wTop * 0.36, r * 0.14);
  ctx.closePath();
  ctx.fill();

  // Geological strata cracks & subtle realm mineral veins
  ctx.strokeStyle = theme.rockDeep;
  ctx.lineWidth = Math.max(1.0, r * 0.04);
  ctx.beginPath();
  ctx.moveTo(-wTop * 0.52, -r * 0.28);
  ctx.lineTo(-wTop * 0.08, -r * 0.18);
  ctx.lineTo(wTop * 0.26, -r * 0.24);
  ctx.moveTo(-wTop * 0.30, r * 0.12);
  ctx.lineTo(wTop * 0.10, r * 0.22);
  ctx.stroke();

  ctx.strokeStyle = seaId === 6 ? `${theme.vein}cc` : `${theme.mineral}66`;
  ctx.lineWidth = Math.max(0.9, r * 0.036);
  ctx.beginPath();
  ctx.moveTo(-wTop * 0.14, -r * 0.54);
  ctx.lineTo(-wTop * 0.04, -r * 0.06);
  ctx.lineTo(skew * 0.45, r * 0.58);
  ctx.stroke();

  // Tiny mineral crystal encrustations & sheen specks
  ctx.fillStyle = `${theme.mineral}99`;
  for (let m = 0; m < 3; m++) {
    const mx = (-0.28 + m * 0.26) * wTop;
    const my = (-0.36 + m * 0.28) * r;
    ctx.beginPath();
    ctx.arc(mx, my, Math.max(1.0, r * 0.042), 0, TAU);
    ctx.fill();
  }

  ctx.restore();
}

export function drawStarglassCluster(ctx, r, time = 0, variant = 0, seaId = 3, state = null) {
  const theme = getRealmHazardTheme(seaId);
  const v = Number(variant) || 0;
  const attached = Boolean(state?.attached);
  const fallSpin = Number(state?.fallSpin || 0);
  const glint = 0.5 + 0.5 * Math.sin(time * 2.6 + v * 1.9);

  ctx.save();
  if (!attached && fallSpin) ctx.rotate(fallSpin * 0.7);

  // Host rock matrix chunk embedding the crystal bases naturally
  const rockGrad = ctx.createLinearGradient(-r * 0.6, r * 0.2, r * 0.6, r * 0.85);
  rockGrad.addColorStop(0, theme.rockMid);
  rockGrad.addColorStop(0.6, theme.rockDark);
  rockGrad.addColorStop(1, theme.rockDeep);
  ctx.fillStyle = rockGrad;
  ctx.strokeStyle = theme.rockDeep;
  ctx.lineWidth = Math.max(1.3, r * 0.05);
  ctx.beginPath();
  ctx.moveTo(-r * 0.58, r * 0.46);
  ctx.lineTo(-r * 0.42, r * 0.16);
  ctx.lineTo(r * 0.05, r * 0.10);
  ctx.lineTo(r * 0.48, r * 0.24);
  ctx.lineTo(r * 0.62, r * 0.54);
  ctx.lineTo(r * 0.34, r * 0.78);
  ctx.lineTo(-r * 0.28, r * 0.82);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Multi-spire prismatic crystal cluster (5 interlocking faceted shards)
  const spires = [
    { angle: -0.58, ox: -r * 0.22, oy: r * 0.34, len: r * 0.72, w: r * 0.16, depth: 0.72 },
    { angle: 0.62,  ox: r * 0.24,  oy: r * 0.36, len: r * 0.66, w: r * 0.15, depth: 0.68 },
    { angle: -0.24, ox: -r * 0.10, oy: r * 0.28, len: r * 1.02, w: r * 0.21, depth: 0.88 },
    { angle: 0.26,  ox: r * 0.12,  oy: r * 0.30, len: r * 0.94, w: r * 0.19, depth: 0.85 },
    { angle: 0.02 + (hash01(v) - 0.5) * 0.1, ox: 0, oy: r * 0.32, len: r * 1.24, w: r * 0.26, depth: 1.0 },
  ];

  for (let i = 0; i < spires.length; i++) {
    const sp = spires[i];
    ctx.save();
    ctx.translate(sp.ox, sp.oy);
    ctx.rotate(sp.angle);

    // Outer crystal silhouette (chiseled hexagonal prism tip)
    const cGrad = ctx.createLinearGradient(-sp.w, -sp.len, sp.w, 0);
    cGrad.addColorStop(0, theme.crystalTop);
    cGrad.addColorStop(0.38, theme.crystalMid);
    cGrad.addColorStop(0.85, theme.crystalDeep);
    cGrad.addColorStop(1, theme.rockDeep);

    ctx.fillStyle = cGrad;
    ctx.strokeStyle = theme.crystalDeep;
    ctx.lineWidth = Math.max(1.0, r * 0.038);
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(0, -sp.len);
    ctx.lineTo(sp.w * 0.92, -sp.len * 0.72);
    ctx.lineTo(sp.w * 0.76, 0);
    ctx.lineTo(-sp.w * 0.76, 0);
    ctx.lineTo(-sp.w * 0.92, -sp.len * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright sunlit left-bevel facet
    ctx.fillStyle = `${theme.crystalTop}88`;
    ctx.beginPath();
    ctx.moveTo(0, -sp.len);
    ctx.lineTo(-sp.w * 0.92, -sp.len * 0.68);
    ctx.lineTo(-sp.w * 0.76, 0);
    ctx.lineTo(-sp.w * 0.08, -sp.len * 0.10);
    ctx.lineTo(-sp.w * 0.12, -sp.len * 0.66);
    ctx.closePath();
    ctx.fill();

    // Shaded deep right-bevel facet
    ctx.fillStyle = `${theme.crystalDeep}70`;
    ctx.beginPath();
    ctx.moveTo(0, -sp.len);
    ctx.lineTo(sp.w * 0.92, -sp.len * 0.72);
    ctx.lineTo(sp.w * 0.76, 0);
    ctx.lineTo(sp.w * 0.16, -sp.len * 0.12);
    ctx.lineTo(sp.w * 0.14, -sp.len * 0.68);
    ctx.closePath();
    ctx.fill();

    // Crisp medial prism ridge + subtle internal cleavage fractures
    ctx.strokeStyle = `${theme.crystalRim}cc`;
    ctx.lineWidth = Math.max(0.8, r * 0.03);
    ctx.beginPath();
    ctx.moveTo(0, -sp.len);
    ctx.lineTo(-sp.w * 0.12, -sp.len * 0.66);
    ctx.lineTo(-sp.w * 0.06, -sp.len * 0.08);
    ctx.stroke();

    ctx.strokeStyle = `${theme.crystalTop}77`;
    ctx.lineWidth = Math.max(0.7, r * 0.025);
    ctx.beginPath();
    ctx.moveTo(-sp.w * 0.56, -sp.len * 0.44);
    ctx.lineTo(sp.w * 0.18, -sp.len * 0.34);
    ctx.lineTo(sp.w * 0.48, -sp.len * 0.48);
    ctx.moveTo(-sp.w * 0.34, -sp.len * 0.22);
    ctx.lineTo(sp.w * 0.38, -sp.len * 0.18);
    ctx.stroke();

    // Celestial refractive specular shimmer traveling up central spire
    if (i >= 3) {
      const bandY = -sp.len * (0.28 + 0.45 * glint);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.32 + 0.34 * glint})`;
      ctx.beginPath();
      ctx.moveTo(-sp.w * 0.65, bandY);
      ctx.lineTo(sp.w * 0.62, bandY - sp.len * 0.09);
      ctx.lineTo(sp.w * 0.55, bandY - sp.len * 0.02);
      ctx.lineTo(-sp.w * 0.68, bandY + sp.len * 0.07);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  // Sharp celestial 4-point reflection glint on primary crystal apex
  const starR = r * (0.14 + 0.06 * glint);
  const gx = r * 0.02, gy = -r * 0.88;
  ctx.fillStyle = `rgba(255, 255, 255, ${0.65 + 0.3 * glint})`;
  ctx.beginPath();
  ctx.moveTo(gx, gy - starR);
  ctx.lineTo(gx + starR * 0.24, gy - starR * 0.24);
  ctx.lineTo(gx + starR, gy);
  ctx.lineTo(gx + starR * 0.24, gy + starR * 0.24);
  ctx.lineTo(gx, gy + starR);
  ctx.lineTo(gx - starR * 0.24, gy + starR * 0.24);
  ctx.lineTo(gx - starR, gy);
  ctx.lineTo(gx - starR * 0.24, gy - starR * 0.24);
  ctx.closePath();
  ctx.fill();

  // Tiny detached micro-crystal fragments trailing behind falling shards
  if (!attached && state?.motion === 'falling') {
    for (let f = 0; f < 4; f++) {
      const p = ((time * 1.4 + f * 0.31 + v * 0.17) % 1);
      const fx = Math.sin(f * 2.4 + v) * r * 0.48;
      const fy = -r * 0.65 - p * r * 0.85;
      const fs = Math.max(1.4, r * 0.075 * (1 - p * 0.5));
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.82;
      ctx.translate(fx, fy);
      ctx.rotate(time * 2.4 + f);
      ctx.fillStyle = f % 2 === 0 ? theme.crystalTop : theme.crystalMid;
      ctx.beginPath();
      ctx.moveTo(0, -fs);
      ctx.lineTo(fs * 0.55, 0);
      ctx.lineTo(0, fs);
      ctx.lineTo(-fs * 0.55, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

export function drawNaturalHazard(ctx, kind, r, time, variant = 0, seaId = 1, state = null) {
  const theme = getRealmHazardTheme(seaId);
  const styleSeed = Math.abs(Math.floor(Number(state?.artVariant ?? variant) || 0));
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'stalactite') {
    drawStalactiteFormation(ctx, r, time, variant, seaId, state);
  } else if (kind === 'starglass') {
    drawStarglassCluster(ctx, r, time, variant, seaId, state);
  } else if (kind === 'probe') {
    // Detailed Mechanical Underwater ROV Drone with articulated claws, shrouded rotors,
    // bubble stream, telemetry strip, and real lens-originating scanning laser (zero shadowBlur).
    const hoverY = Math.sin(time * 2.6 + variant) * r * 0.05;
    const sweepAngle = Number.isFinite(state?.beamSweep) ? state.beamSweep : Math.sin(time * 1.85 + variant) * 0.26;
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
    ctx.translate(0, hoverY);

    // 1. Natural cavitation bubble stream rising from rear thruster duct
    for (let b = 0; b < 5; b++) {
      const cycle = ((time * 1.3 + b * 0.21 + variant * 0.13) % 1);
      const bx = -r * (0.86 + cycle * 0.52) + Math.sin(time * 5 + b) * r * 0.06;
      const by = -r * 0.04 - cycle * r * 0.48;
      const br = Math.max(1.2, r * (0.045 + (b % 3) * 0.02) * (1 - cycle * 0.35));
      ctx.save();
      ctx.globalAlpha = (1 - cycle) * 0.65;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.fill();
      ctx.restore();
    }

    // 2. Rear & top shrouded thruster ducts with spinning propeller blades
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = Math.max(1.2, r * 0.05);
    ctx.beginPath();
    ctx.roundRect?.(-r * 0.98, -r * 0.24, r * 0.32, r * 0.48, r * 0.08);
    if (!ctx.roundRect) ctx.rect(-r * 0.98, -r * 0.24, r * 0.32, r * 0.48);
    ctx.fill();
    ctx.stroke();

    // Spinning rotor blades inside rear duct
    const bladeSpin = Math.sin(time * 16 + variant);
    const bladeSpin2 = Math.cos(time * 16 + variant);
    ctx.strokeStyle = theme.hullTrim;
    ctx.lineWidth = Math.max(1.8, r * 0.075);
    ctx.beginPath();
    ctx.moveTo(-r * 0.86, -r * 0.19 * bladeSpin);
    ctx.lineTo(-r * 0.86, r * 0.19 * bladeSpin);
    ctx.stroke();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = Math.max(1.2, r * 0.045);
    ctx.beginPath();
    ctx.moveTo(-r * 0.92, -r * 0.16 * bladeSpin2);
    ctx.lineTo(-r * 0.92, r * 0.16 * bladeSpin2);
    ctx.stroke();

    // Top stabilizer fin & rotating vertical trim propeller
    ctx.fillStyle = theme.hull;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, -r * 0.44);
    ctx.lineTo(-r * 0.24, -r * 0.72);
    ctx.lineTo(r * 0.18, -r * 0.72);
    ctx.lineTo(r * 0.26, -r * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r * 0.03 - r * 0.18 * bladeSpin2, -r * 0.76);
    ctx.lineTo(-r * 0.03 + r * 0.18 * bladeSpin2, -r * 0.76);
    ctx.stroke();

    // 3. Articulated ventral mechanical manipulator arm & dual hinged pincers
    const armShift = Math.sin(time * 2.1 + variant) * r * 0.06;
    const clawOpen = 0.24 + 0.18 * (0.5 + 0.5 * Math.sin(time * 3.2 + variant));
    const shoulder = { x: r * 0.08, y: r * 0.42 };
    const elbow = { x: r * 0.36, y: r * 0.66 + armShift * 0.4 };
    const wrist = { x: r * 0.68, y: r * 0.56 + armShift };

    // Upper & lower hydraulic arm linkages
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(3.6, r * 0.14);
    ctx.beginPath();
    ctx.moveTo(shoulder.x, shoulder.y);
    ctx.lineTo(elbow.x, elbow.y);
    ctx.lineTo(wrist.x, wrist.y);
    ctx.stroke();

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = Math.max(1.6, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(shoulder.x, shoulder.y);
    ctx.lineTo(elbow.x, elbow.y);
    ctx.lineTo(wrist.x, wrist.y);
    ctx.stroke();

    // Hydraulic piston strut
    ctx.strokeStyle = theme.hullTrim;
    ctx.lineWidth = Math.max(1.1, r * 0.04);
    ctx.beginPath();
    ctx.moveTo(shoulder.x - r * 0.12, shoulder.y + r * 0.04);
    ctx.lineTo(elbow.x - r * 0.04, elbow.y - r * 0.04);
    ctx.stroke();

    // Pinned mechanical elbow & wrist joints
    for (const jt of [shoulder, elbow, wrist]) {
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(jt.x, jt.y, r * 0.085, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(jt.x, jt.y, r * 0.032, 0, TAU);
      ctx.fill();
    }

    // Articulated dual pincer jaws at wrist
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(wrist.x, wrist.y);
      ctx.rotate(s * clawOpen);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, s * r * 0.04);
      ctx.lineTo(r * 0.22, s * r * 0.15);
      ctx.lineTo(r * 0.32, s * r * 0.04);
      ctx.lineTo(r * 0.18, s * r * 0.07);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 4. Main Riveted Pressure Hull (3D metallic cylinder/capsule)
    const hullGrad = ctx.createLinearGradient(0, -r * 0.56, 0, r * 0.56);
    hullGrad.addColorStop(0, '#94a3b8');
    hullGrad.addColorStop(0.24, theme.hull);
    hullGrad.addColorStop(0.76, '#1e293b');
    hullGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = Math.max(1.8, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(-r * 0.68, -r * 0.34);
    ctx.quadraticCurveTo(-r * 0.25, -r * 0.56, r * 0.36, -r * 0.44);
    ctx.quadraticCurveTo(r * 0.72, -r * 0.32, r * 0.76, 0);
    ctx.quadraticCurveTo(r * 0.72, r * 0.34, r * 0.32, r * 0.46);
    ctx.quadraticCurveTo(-r * 0.28, r * 0.54, -r * 0.68, r * 0.34);
    ctx.quadraticCurveTo(-r * 0.78, 0, -r * 0.68, -r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Accent armor collar band & riveted hull panel seams
    ctx.strokeStyle = theme.hullTrim;
    ctx.lineWidth = Math.max(2.2, r * 0.09);
    ctx.beginPath();
    ctx.moveTo(-r * 0.12, -r * 0.46);
    ctx.quadraticCurveTo(-r * 0.04, 0, -r * 0.12, r * 0.46);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(r * 0.22, -r * 0.42);
    ctx.quadraticCurveTo(r * 0.30, 0, r * 0.22, r * 0.42);
    ctx.moveTo(-r * 0.56, 0);
    ctx.lineTo(r * 0.20, 0);
    ctx.stroke();

    // Hull rivets
    ctx.fillStyle = '#cbd5e1';
    for (const [rx, ry] of [[-0.45, -0.24], [-0.26, -0.28], [0.06, -0.30], [-0.45, 0.24], [-0.26, 0.28], [0.06, 0.30]]) {
      ctx.beginPath();
      ctx.arc(rx * r, ry * r, Math.max(1.0, r * 0.032), 0, TAU);
      ctx.fill();
    }

    // Illuminated telemetry status strip on flank
    for (let i = 0; i < 3; i++) {
      const lit = Math.floor(time * 4 + i) % 3 === 0;
      ctx.fillStyle = lit ? theme.beamCore : `${theme.beam}55`;
      ctx.beginPath();
      ctx.arc(-r * (0.48 - i * 0.11), -r * 0.08, Math.max(1.4, r * 0.045), 0, TAU);
      ctx.fill();
    }

    // 5. Recessed Optical Laser Emitter Housing & Curved Glass Lens
    const lensX = r * 0.74;
    const lensY = -r * 0.04;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(lensX - r * 0.04, lensY, r * 0.16, r * 0.22, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Curved glass emitter lens
    const lensGrad = ctx.createRadialGradient(lensX, lensY - r * 0.05, r * 0.02, lensX, lensY, r * 0.15);
    lensGrad.addColorStop(0, '#ffffff');
    lensGrad.addColorStop(0.45, theme.beam);
    lensGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = lensGrad;
    ctx.beginPath();
    ctx.ellipse(lensX, lensY, r * 0.11, r * 0.16, 0, 0, TAU);
    ctx.fill();

    // Real lens-originating scanning laser beam (originates cleanly at lens focal point!)
    ctx.save();
    ctx.translate(lensX + r * 0.06, lensY);
    ctx.rotate(sweepAngle);
    const beamLen = r * 2.65;
    const coneHalf = r * 0.44;
    // Soft outer volumetric underwater scatter cone
    const scatterGrad = ctx.createLinearGradient(0, 0, beamLen, 0);
    scatterGrad.addColorStop(0, `${theme.beam}66`);
    scatterGrad.addColorStop(0.55, `${theme.beam}24`);
    scatterGrad.addColorStop(1, `${theme.beam}00`);
    ctx.fillStyle = scatterGrad;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.055);
    ctx.lineTo(beamLen, -coneHalf);
    ctx.lineTo(beamLen, coneHalf);
    ctx.lineTo(0, r * 0.055);
    ctx.closePath();
    ctx.fill();

    // Concentrated coherent laser core ray emerging from exact center of emitter lens
    const coreGrad = ctx.createLinearGradient(0, 0, beamLen * 0.92, 0);
    coreGrad.addColorStop(0, theme.beamCore);
    coreGrad.addColorStop(0.4, `${theme.beam}dd`);
    coreGrad.addColorStop(1, `${theme.beam}00`);
    ctx.strokeStyle = coreGrad;
    ctx.lineWidth = Math.max(1.8, r * (0.065 + 0.02 * pulse));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(beamLen * 0.92, 0);
    ctx.stroke();

    // Crisp lens focal glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.055, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'diver') {
    // Recognizable Deep-Sea Diver in articulated wetsuit, copper/steel helmet,
    // twin oxygen tanks, corrugated hose, animated kicking flippers & atmospheric flashlight beam.
    const kickA = Math.sin(time * 5.2 + variant);
    const kickB = Math.sin(time * 5.2 + variant + Math.PI);
    const bob = Math.sin(time * 2.2 + variant) * r * 0.06;
    ctx.translate(0, bob);
    ctx.rotate(-0.14);

    // 1. Rising exhale bubbles from helmet exhaust valve
    for (let b = 0; b < 5; b++) {
      const p = ((time * 0.9 + b * 0.23 + variant * 0.17) % 1);
      const bx = r * 0.34 - p * r * 0.35 + Math.sin(time * 4 + b) * r * 0.07;
      const by = -r * 0.42 - p * r * 0.78;
      const br = Math.max(1.2, r * (0.045 + (b % 3) * 0.022));
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.7;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.32)';
      ctx.fill();
      ctx.restore();
    }

    // 2. Back leg & animated flipper (behind torso) with crisp diving-suit rim readability
    const drawLeg = (hipX, hipY, phase, darkSuit) => {
      const kneeX = hipX - r * 0.34;
      const kneeY = hipY + r * 0.08 + phase * r * 0.14;
      const ankleX = kneeX - r * 0.34;
      const ankleY = kneeY + r * 0.05 + phase * r * 0.22;
      // Outer dark contour + midtone wetsuit leg so thighs/calves connect crisply to flippers even in deep water
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = Math.max(4.6, r * 0.27);
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(ankleX, ankleY);
      ctx.stroke();

      ctx.strokeStyle = darkSuit ? '#334155' : '#475569';
      ctx.lineWidth = Math.max(3.0, r * 0.19);
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(ankleX, ankleY);
      ctx.stroke();

      // Subtle high-vis thigh/calf diving seam & knee pad
      ctx.strokeStyle = darkSuit ? '#64748b' : '#94a3b8';
      ctx.lineWidth = Math.max(1.0, r * 0.045);
      ctx.beginPath();
      ctx.moveTo(hipX, hipY - r * 0.04);
      ctx.lineTo(kneeX, kneeY - r * 0.04);
      ctx.lineTo(ankleX, ankleY - r * 0.03);
      ctx.stroke();
      ctx.fillStyle = darkSuit ? '#475569' : '#64748b';
      ctx.beginPath();
      ctx.arc(kneeX, kneeY, r * 0.09, 0, TAU);
      ctx.fill();
      // Boot heel cuff joining ankle smoothly to flipper blade
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ankleX, ankleY, r * 0.085, 0, TAU);
      ctx.fill();
      // Articulated swim flipper flexing with kick stroke
      const finTipX = ankleX - r * 0.42;
      const finTipY = ankleY + phase * r * 0.18;
      ctx.fillStyle = darkSuit ? '#0284c7' : '#38bdf8';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(ankleX, ankleY - r * 0.06);
      ctx.quadraticCurveTo(ankleX - r * 0.22, ankleY - r * 0.14 + phase * r * 0.08, finTipX, finTipY - r * 0.12);
      ctx.lineTo(finTipX - r * 0.05, finTipY + r * 0.12);
      ctx.quadraticCurveTo(ankleX - r * 0.22, ankleY + r * 0.14 + phase * r * 0.08, ankleX, ankleY + r * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    drawLeg(-r * 0.26, r * 0.08, kickB, true);

    // 3. Back-mounted Twin Oxygen Cylinders & Regulator Manifold
    const tankGrad = ctx.createLinearGradient(-r * 0.35, -r * 0.46, r * 0.25, -r * 0.14);
    tankGrad.addColorStop(0, '#fde047');
    tankGrad.addColorStop(0.5, '#eab308');
    tankGrad.addColorStop(1, '#a16207');
    ctx.fillStyle = tankGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-r * 0.06, -r * 0.30, r * 0.38, r * 0.14, -0.08, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Regulator valve cap
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(r * 0.24, -r * 0.36, r * 0.10, r * 0.12);

    // Corrugated breathing hose looping from tank manifold to helmet
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = Math.max(2.0, r * 0.085);
    ctx.beginPath();
    ctx.moveTo(r * 0.30, -r * 0.30);
    ctx.quadraticCurveTo(r * 0.48, -r * 0.46, r * 0.56, -r * 0.16);
    ctx.stroke();

    // 4. Articulated Wetsuit Torso & Weighted Utility Belt
    const torsoGrad = ctx.createLinearGradient(-r * 0.3, -r * 0.2, r * 0.4, r * 0.28);
    torsoGrad.addColorStop(0, '#334155');
    torsoGrad.addColorStop(0.55, '#1e293b');
    torsoGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = torsoGrad;
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.34, -r * 0.10);
    ctx.quadraticCurveTo(r * 0.04, -r * 0.26, r * 0.42, -r * 0.14);
    ctx.quadraticCurveTo(r * 0.50, r * 0.04, r * 0.38, r * 0.20);
    ctx.quadraticCurveTo(r * 0.02, r * 0.26, -r * 0.32, r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // High-vis shoulder harness & weighted waist belt
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = Math.max(1.8, r * 0.08);
    ctx.beginPath();
    ctx.moveTo(r * 0.14, -r * 0.20);
    ctx.lineTo(r * 0.08, r * 0.20);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(-r * 0.24, -r * 0.15, r * 0.12, r * 0.32);

    // Front leg & animated flipper
    drawLeg(-r * 0.22, r * 0.02, kickA, false);

    // 5. Bolted Diving Helmet with Curved Glass Faceplate
    const hx = r * 0.54, hy = -r * 0.08;
    // Collar breastplate
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(r * 0.38, -r * 0.04, r * 0.12, r * 0.22, 0.15, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Spherical helmet shell
    const helmGrad = ctx.createRadialGradient(hx - r * 0.06, hy - r * 0.08, r * 0.03, hx, hy, r * 0.26);
    helmGrad.addColorStop(0, '#fcd34d');
    helmGrad.addColorStop(0.55, '#d97706');
    helmGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = helmGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(hx, hy, r * 0.23, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Curved glass visor port + subtle reflection arc
    const visorGrad = ctx.createRadialGradient(hx + r * 0.10, hy - r * 0.04, r * 0.02, hx + r * 0.08, hy, r * 0.14);
    visorGrad.addColorStop(0, '#e0f2fe');
    visorGrad.addColorStop(0.55, '#38bdf8');
    visorGrad.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = visorGrad;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(hx + r * 0.09, hy, r * 0.11, r * 0.14, 0.08, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(hx + r * 0.08, hy - r * 0.02, r * 0.075, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.stroke();

    // 6. Articulated Extended Arm + Handheld Underwater Flashlight & Atmospheric Light Beam
    const handX = r * 0.74, handY = r * 0.24 + Math.sin(time * 1.8) * r * 0.04;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(3.0, r * 0.16);
    ctx.beginPath();
    ctx.moveTo(r * 0.24, r * 0.08);
    ctx.lineTo(r * 0.48, r * 0.26);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Flashlight body + reflector bezel
    const torchAngle = 0.08 + Math.sin(time * 1.6 + variant) * 0.14;
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(torchAngle);

    // Atmospheric volumetric underwater light cone emerging directly from flashlight lens
    const coneLen = r * 2.85;
    const coneW = r * 0.72;
    const beamGrad = ctx.createLinearGradient(r * 0.16, 0, coneLen, 0);
    beamGrad.addColorStop(0, 'rgba(254, 249, 195, 0.58)');
    beamGrad.addColorStop(0.45, 'rgba(186, 230, 253, 0.24)');
    beamGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(r * 0.16, -r * 0.06);
    ctx.lineTo(coneLen, -coneW);
    ctx.lineTo(coneLen, coneW);
    ctx.lineTo(r * 0.16, r * 0.06);
    ctx.closePath();
    ctx.fill();

    // Drifting illuminated plankton motes inside the flashlight beam
    for (let m = 0; m < 4; m++) {
      const mp = ((time * 0.45 + m * 0.29) % 1);
      const mx = r * 0.45 + mp * (coneLen * 0.72);
      const my = Math.sin(time * 2.2 + m * 3.1) * (coneW * 0.45 * mp);
      ctx.fillStyle = `rgba(254, 249, 195, ${(1 - mp) * 0.65})`;
      ctx.beginPath();
      ctx.arc(mx, my, Math.max(1.0, r * 0.032), 0, TAU);
      ctx.fill();
    }

    // Torch casing & glowing lens
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.fillRect(-r * 0.08, -r * 0.075, r * 0.24, r * 0.15);
    ctx.strokeRect(-r * 0.08, -r * 0.075, r * 0.24, r * 0.15);
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.ellipse(r * 0.16, 0, r * 0.045, r * 0.085, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'submarine') {
    // 6 distinct submarine varieties & colorways (preserved!)
    const subStyle = Math.abs(Math.floor(variant || 0)) % 6;
    const palettes = [
      { hull: '#334155', hull2: '#1e293b', trim: '#0284c7', stroke: '#94a3b8', glow: '#38bdf8' },
      { hull: '#ca8a04', hull2: '#854d0e', trim: '#fef08a', stroke: '#eab308', glow: '#fde047' },
      { hull: '#0f172a', hull2: '#020617', trim: '#b91c1c', stroke: '#475569', glow: '#ef4444' },
      { hull: '#b45309', hull2: '#78350f', trim: '#0d9488', stroke: '#fbbf24', glow: '#2dd4bf' },
      { hull: '#1e3a8a', hull2: '#172554', trim: '#bae6fd', stroke: '#60a5fa', glow: '#7dd3fc' },
      { hull: '#4c1d95', hull2: '#2e1065', trim: '#c084fc', stroke: '#a855f7', glow: '#e879f9' },
    ];
    const pal = palettes[subStyle];
    const hullGrad = ctx.createLinearGradient(0, -r * 0.55, 0, r * 0.55);
    hullGrad.addColorStop(0, pal.hull);
    hullGrad.addColorStop(1, pal.hull2);
    const hullFill = hullGrad;
    const hullStroke = pal.stroke;
    const trimFill = pal.trim;
    const glowFill = pal.glow;

    // Front spotlight cone
    const beam = ctx.createLinearGradient(r * 0.85, 0, r * 2.2, 0);
    beam.addColorStop(0, `${glowFill}55`);
    beam.addColorStop(1, `${glowFill}00`);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(r * 0.85, -r * 0.14);
    ctx.lineTo(r * 2.2, -r * 0.65);
    ctx.lineTo(r * 2.2, r * 0.65);
    ctx.lineTo(r * 0.85, r * 0.14);
    ctx.closePath();
    ctx.fill();

    if (subStyle === 1) {
      ctx.fillStyle = hullFill; ctx.strokeStyle = hullStroke; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.92, r * 0.52, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = trimFill;
      ctx.fillRect(-r * 0.25, -r * 0.72, r * 0.42, r * 0.22);
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.05, r * 0.28, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.4; ctx.stroke();
    } else if (subStyle === 2) {
      ctx.fillStyle = hullFill; ctx.strokeStyle = hullStroke; ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(r * 1.08, 0); ctx.lineTo(r * 0.55, -r * 0.42); ctx.lineTo(-r * 0.85, -r * 0.36);
      ctx.lineTo(-r * 1.02, 0); ctx.lineTo(-r * 0.85, r * 0.36); ctx.lineTo(r * 0.55, r * 0.42);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#991b1b';
      ctx.beginPath(); ctx.moveTo(-r * 0.25, -r * 0.38); ctx.lineTo(-r * 0.05, -r * 0.82); ctx.lineTo(r * 0.25, -r * 0.38); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.fillRect(-r * 0.65, -r * 0.05, r * 1.25, r * 0.09);
      ctx.fillStyle = '#fca5a5'; ctx.beginPath(); ctx.ellipse(r * 0.72, 0, r * 0.16, r * 0.11, 0, 0, TAU); ctx.fill();
    } else if (subStyle === 3) {
      ctx.fillStyle = hullFill; ctx.strokeStyle = hullStroke; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.96, r * 0.46, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = trimFill;
      ctx.beginPath(); ctx.moveTo(-r * 0.45, -r * 0.36); ctx.lineTo(-r * 0.15, -r * 0.72); ctx.lineTo(r * 0.25, -r * 0.38); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.moveTo(r * 0.9, -r * 0.12); ctx.lineTo(r * 1.2, 0); ctx.lineTo(r * 0.9, r * 0.12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2dd4bf'; ctx.beginPath(); ctx.arc(r * 0.52, -r * 0.02, r * 0.2, 0, TAU); ctx.fill();
      for (let i = -2; i <= 1; i++) {
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(i * r * 0.26, r * 0.02, r * 0.08, 0, TAU); ctx.fill();
        ctx.fillStyle = '#5eead4'; ctx.beginPath(); ctx.arc(i * r * 0.26, r * 0.02, r * 0.05, 0, TAU); ctx.fill();
      }
    } else if (subStyle === 4) {
      ctx.fillStyle = hullFill; ctx.strokeStyle = hullStroke; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.98, r * 0.46, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = trimFill; ctx.beginPath(); ctx.ellipse(0, -r * 0.14, r * 0.8, r * 0.24, 0, Math.PI, TAU); ctx.fill();
      ctx.fillStyle = '#0284c7'; ctx.fillRect(-r * 0.26, -r * 0.68, r * 0.48, r * 0.28); ctx.fillRect(-r * 0.42, r * 0.22, r * 0.72, r * 0.12);
      ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(r * 0.58, -r * 0.02, r * 0.24, 0, TAU); ctx.fill();
      for (let i = -2; i <= 1; i++) {
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(i * r * 0.25, r * 0.08, r * 0.075, 0, TAU); ctx.fill();
        ctx.fillStyle = glowFill; ctx.beginPath(); ctx.arc(i * r * 0.25, r * 0.08, r * 0.045, 0, TAU); ctx.fill();
      }
    } else if (subStyle === 5) {
      ctx.fillStyle = hullFill; ctx.strokeStyle = hullStroke; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.ellipse(0, r * 0.04, r * 0.94, r * 0.45, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = trimFill;
      ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.4, r * 0.24, r * 0.2, 0, Math.PI, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.25, -r * 0.4, r * 0.2, r * 0.18, 0, Math.PI, TAU); ctx.fill();
      ctx.fillStyle = glowFill; ctx.beginPath(); ctx.arc(r * 0.56, r * 0.02, r * 0.22, 0, TAU); ctx.fill();
      ctx.strokeStyle = hullStroke; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-r * 0.65, r * 0.04); ctx.lineTo(r * 0.35, r * 0.04); ctx.stroke();
    } else {
      ctx.fillStyle = hullFill; ctx.beginPath(); ctx.ellipse(0, 0, r, r * .48, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.arc(r * .6, 0, r * .22, 0, TAU); ctx.fill();
      ctx.fillStyle = trimFill;
      ctx.fillRect(-r * .3, -r * .7, r * .5, r * .35);
      ctx.fillRect(-r * .1, -r * .98, r * .06, r * .4);
      ctx.fillRect(-r * .1, -r * .98, r * .24, r * .06);
      ctx.strokeStyle = hullStroke; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * .48, 0, 0, TAU); ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(i * r * .25, 0, r * .085, 0, TAU); ctx.fill();
        ctx.fillStyle = glowFill; ctx.beginPath(); ctx.arc(i * r * .25, 0, r * .055, 0, TAU); ctx.fill();
      }
    }

    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.moveTo(-r * .8, 0); ctx.lineTo(-r * 1.15, -r * .48); ctx.lineTo(-r * 1.15, r * .48); ctx.closePath(); ctx.fill();
    const propAngle = time * 8;
    ctx.strokeStyle = subStyle === 3 ? '#fbbf24' : '#94a3b8'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r * 1.15, -Math.sin(propAngle) * r * 0.38);
    ctx.lineTo(-r * 1.15, Math.sin(propAngle) * r * 0.38);
    ctx.stroke();
  } else if (kind === 'plant') {
    if (styleSeed % 3 !== 0) {
      drawPlantVariant(ctx, r, time, styleSeed % 3, theme, seaId);
      ctx.restore();
      return;
    }
    // Razor Kelp / Swaying Kelp Bed: large, dense cluster of jagged serrated blades with sharp thorn spurs,
    // whipping barbed creeper tendrils, darker abyssal coloration, and heavy clasping holdfast claws.
    const motion = floraMotionPhase(time, { phase: (Number(variant) || 0) * 1.73, speed: 1.6 });
    const baseY = r * 0.54;

    // Jagged craggy reef stone beneath the dense kelp bed
    drawRootedBase(ctx, {
      type: 'rock',
      x: 0,
      y: r * 0.68,
      width: r * 1.72,
      height: r * 0.46,
      light: theme.rockLight,
      mid: theme.rockMid,
      dark: theme.rockDeep,
      seed: Number(variant) || 1,
    });

    // Seven tall, menacing razor-toothed blades (5 rear + 2 overlapping front) with spiked midribs & lateral thorns
    const stems = [
      { bx: -r * 0.48, tilt: -0.52, h: r * 1.26, w: r * 0.21, phase: 0.1, teeth: 7, front: false, thorns: true },
      { bx: r * 0.46,  tilt: 0.50,  h: r * 1.22, w: r * 0.20, phase: 1.6, teeth: 7, front: false, thorns: true },
      { bx: -r * 0.30, tilt: -0.34, h: r * 1.54, w: r * 0.23, phase: 2.3, teeth: 8, front: false, thorns: true },
      { bx: r * 0.28,  tilt: 0.32,  h: r * 1.50, w: r * 0.22, phase: 3.6, teeth: 8, front: false, thorns: true },
      { bx: 0.0,       tilt: -0.04, h: r * 1.84, w: r * 0.26, phase: 0.9, teeth: 9, front: false, thorns: true },
      { bx: -r * 0.14, tilt: -0.18, h: r * 1.66, w: r * 0.24, phase: 2.9, teeth: 9, front: true,  thorns: true },
      { bx: r * 0.13,  tilt: 0.16,  h: r * 1.60, w: r * 0.23, phase: 4.1, teeth: 8, front: true,  thorns: true },
    ];

    const thornAccent = seaId === 1 ? '#dc2626' : seaId === 6 ? '#f97316' : '#f43f5e';
    const renderRazorBlade = (st, idx) => {
      const sway = motion.reduced ? 0 : Math.sin(motion.t + st.phase) * r * 0.20;
      const sway2 = motion.reduced ? 0 : Math.cos(motion.t * 1.45 + st.phase) * r * 0.08;
      const tipX = st.bx + st.tilt * st.h + sway;
      const tipY = baseY - st.h;
      const bladeGrad = ctx.createLinearGradient(st.bx, baseY, tipX, tipY);
      bladeGrad.addColorStop(0, '#09150d');
      bladeGrad.addColorStop(0.45, theme.kelpDark);
      bladeGrad.addColorStop(0.84, theme.kelpMid);
      bladeGrad.addColorStop(1, theme.kelpLight);

      const sample = drawTaperedBlade(ctx, {
        baseX: st.bx,
        baseY,
        height: st.h,
        baseWidth: st.w,
        lean: st.tilt,
        sway,
        sway2,
        segments: st.teeth * 2 + 2,
        serration: 0.64,
        fillStyle: bladeGrad,
        strokeStyle: '#08100c',
        lineWidth: Math.max(1.2, r * 0.042),
        midribColor: `${theme.kelpLight}aa`,
        midribWidth: Math.max(1.0, r * 0.036),
        serrationHighlight: `${theme.mineral}dd`,
      });

      // Sharp protruding barbed thorns along the serrated edges
      if (st.thorns) {
        ctx.save();
        ctx.fillStyle = st.front ? thornAccent : theme.mineral;
        ctx.strokeStyle = '#09100d';
        ctx.lineWidth = Math.max(0.8, r * 0.024);
        for (const u of [0.36, 0.60, 0.80]) {
          const pt = sample(u);
          const side = (u === 0.60 ? -1 : 1) * (idx % 2 === 0 ? 1 : -1);
          const span = st.w * (1 - u * 0.55) * 0.9;
          ctx.beginPath();
          ctx.moveTo(pt.x + side * span * 0.35, pt.y + r * 0.055);
          ctx.lineTo(pt.x + side * (span + r * 0.14), pt.y - r * 0.065);
          ctx.lineTo(pt.x + side * span * 0.28, pt.y - r * 0.015);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    // Rear razor blades
    stems.forEach((st, idx) => { if (!st.front) renderRazorBlade(st, idx); });

    // Coiling barbed thorny whip-tendrils lashing out to the left & right flanks
    for (const side of [-1, 1]) {
      const lash = motion.reduced ? 0 : Math.sin(motion.t * 1.9 + side) * r * 0.16;
      ctx.save();
      ctx.strokeStyle = '#09110d';
      ctx.lineWidth = Math.max(2.6, r * 0.088);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(side * r * 0.20, baseY - r * 0.06);
      ctx.bezierCurveTo(
        side * r * 0.66, baseY - r * 0.54 + lash * 0.4,
        side * r * 1.06, baseY - r * 0.30 - lash * 0.5,
        side * r * 0.94, baseY - r * 0.96 + lash
      );
      ctx.stroke();
      ctx.strokeStyle = theme.kelpMid;
      ctx.lineWidth = Math.max(1.3, r * 0.044);
      ctx.stroke();
      // Wicked curved tip barb
      const tipX = side * r * 0.94;
      const tipY = baseY - r * 0.96 + lash;
      ctx.fillStyle = thornAccent;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX + side * r * 0.14, tipY - r * 0.18);
      ctx.lineTo(tipX - side * r * 0.05, tipY - r * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Gnarled branching holdfast haptera physically wrapping over the top, front, and side flanks of the rock
    const holdfastArms = [
      // Outer left wrap hugging the left shoulder and curling under the lower edge
      [[-r * 0.16, r * 0.48], [-r * 0.68, r * 0.46], [-r * 0.84, r * 0.66], [-r * 0.68, r * 0.88]],
      // Inner left clasping root + forked side rootlet
      [[-r * 0.12, r * 0.50], [-r * 0.36, r * 0.64], [-r * 0.46, r * 0.88], [-r * 0.32, r * 0.92]],
      // Central gripping claw down the rock face
      [[0,         r * 0.49], [r * 0.06,  r * 0.68], [-r * 0.04, r * 0.88], [r * 0.08,  r * 0.91]],
      // Inner right root clasping across the stone bevel
      [[r * 0.14,  r * 0.50], [r * 0.40,  r * 0.62], [r * 0.45,  r * 0.86], [r * 0.30,  r * 0.90]],
      // Outer right wrap curving tightly around the right edge of the rock
      [[r * 0.20,  r * 0.48], [r * 0.70,  r * 0.48], [r * 0.83,  r * 0.68], [r * 0.64,  r * 0.88]],
    ];
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [p0, p1, p2, p3] of holdfastArms) {
      // Contact shadow on the stone surface beneath the gripping root
      ctx.strokeStyle = 'rgba(4, 10, 16, 0.46)';
      ctx.lineWidth = Math.max(3.4, r * 0.12);
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1] + 1.5);
      ctx.bezierCurveTo(p1[0], p1[1] + 1.8, p2[0], p2[1] + 1.8, p3[0], p3[1] + 1.2);
      ctx.stroke();
      // Main woody dark holdfast root
      ctx.strokeStyle = theme.kelpDark;
      ctx.lineWidth = Math.max(2.7, r * 0.098);
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
      ctx.stroke();
      // Lit upper ridge along the root tendril
      ctx.strokeStyle = theme.kelpMid;
      ctx.lineWidth = Math.max(1.1, r * 0.04);
      ctx.stroke();
    }
    // Holdfast knot collar binding the blade stipes cleanly to the rock crown
    ctx.fillStyle = theme.kelpDark;
    ctx.strokeStyle = '#09100d';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.48, r * 0.40, r * 0.12, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Foreground thorny razor blades overlapping the front of the holdfast crown
    stems.forEach((st, idx) => { if (st.front) renderRazorBlade(st, idx); });
  } else if (kind === 'boulder') {
    if (styleSeed % 4 !== 0) {
      drawBoulderVariant(ctx, r, styleSeed % 4, theme, seaId);
      ctx.restore();
      return;
    }
    // Organic Craggy Eroded Stone Boulder with chiseled rock bevel planes, stepped ledges,
    // erosion pits, geometry-following fractures, and realm-native moss/minerals.
    const v = Number(variant) || 0;
    const baseOffsets = [
      [-0.96, 0.20], [-0.88, -0.34], [-0.54, -0.78], [-0.08, -0.92],
      [0.44, -0.80], [0.84, -0.38], [0.98, 0.14], [0.76, 0.64],
      [0.24, 0.86], [-0.42, 0.84], [-0.82, 0.56],
    ];
    const pts = baseOffsets.map(([ox, oy], i) => {
      const jitter = 0.88 + hash01(i * 19 + v * 7) * 0.20;
      return { x: ox * r * jitter, y: oy * r * jitter };
    });

    const stoneGrad = ctx.createLinearGradient(-r * 0.75, -r * 0.85, r * 0.75, r * 0.85);
    stoneGrad.addColorStop(0, theme.rockLight);
    stoneGrad.addColorStop(0.42, theme.rockMid);
    stoneGrad.addColorStop(0.80, theme.rockDark);
    stoneGrad.addColorStop(1, theme.rockDeep);

    ctx.fillStyle = stoneGrad;
    ctx.strokeStyle = theme.rockDeep;
    ctx.lineWidth = Math.max(1.8, r * 0.065);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Clip chiseled rock planes, weathering pits & fracture crevices cleanly inside boulder silhouette
    ctx.save();
    ctx.clip();

    // Upper-left chiseled sunlit rock facet plane
    ctx.fillStyle = `${theme.rockLight}72`;
    ctx.beginPath();
    ctx.moveTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.lineTo(pts[3].x, pts[3].y);
    ctx.lineTo(pts[4].x, pts[4].y);
    ctx.lineTo(r * 0.24, -r * 0.30);
    ctx.lineTo(-r * 0.28, -r * 0.20);
    ctx.lineTo(-r * 0.74, -r * 0.06);
    ctx.closePath();
    ctx.fill();

    // Mid-right angled shadow cliff face
    ctx.fillStyle = `${theme.rockDark}95`;
    ctx.beginPath();
    ctx.moveTo(r * 0.24, -r * 0.30);
    ctx.lineTo(pts[5].x, pts[5].y);
    ctx.lineTo(pts[6].x, pts[6].y);
    ctx.lineTo(pts[7].x, pts[7].y);
    ctx.lineTo(pts[8].x, pts[8].y);
    ctx.lineTo(r * 0.05, r * 0.24);
    ctx.closePath();
    ctx.fill();

    // Deep undercut underside shadow ledge
    ctx.fillStyle = `${theme.rockDeep}aa`;
    ctx.beginPath();
    ctx.moveTo(-r, r * 0.42);
    ctx.lineTo(-r * 0.35, r * 0.48);
    ctx.lineTo(r * 0.22, r * 0.34);
    ctx.lineTo(r, r * 0.56);
    ctx.lineTo(r, r);
    ctx.lineTo(-r, r);
    ctx.closePath();
    ctx.fill();

    // Subtle erosion pockmarks & mineral grain speckles
    for (let p = 0; p < 8; p++) {
      const px = (hash01(p * 31 + v) - 0.5) * r * 1.25;
      const py = (hash01(p * 47 + v) - 0.5) * r * 1.1;
      const pr = r * (0.032 + hash01(p * 13 + v) * 0.045);
      ctx.fillStyle = `${theme.rockDeep}55`;
      ctx.beginPath();
      ctx.ellipse(px, py, pr * 1.3, pr * 0.75, p * 0.6, 0, TAU);
      ctx.fill();
    }

    // Geometry-following geological fractures tracing the chiseled plane edges
    const crackPaths = [
      [[-r * 0.66, -r * 0.08], [-r * 0.26, -r * 0.19], [r * 0.22, -r * 0.30], [r * 0.72, -r * 0.28]],
      [[r * 0.22, -r * 0.30], [r * 0.06, r * 0.22], [r * 0.36, r * 0.64]],
      [[-r * 0.26, -r * 0.19], [-r * 0.44, r * 0.26], [-r * 0.18, r * 0.58]],
    ];
    for (const path of crackPaths) {
      ctx.strokeStyle = `${theme.rockLight}55`;
      ctx.lineWidth = Math.max(1.0, r * 0.036);
      ctx.beginPath();
      path.forEach(([cx, cy], idx) => (idx === 0 ? ctx.moveTo(cx, cy - 1.2) : ctx.lineTo(cx, cy - 1.2)));
      ctx.stroke();

      ctx.strokeStyle = seaId === 6 ? theme.vein : theme.rockDeep;
      ctx.lineWidth = Math.max(1.2, r * 0.046);
      ctx.beginPath();
      path.forEach(([cx, cy], idx) => (idx === 0 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy)));
      ctx.stroke();
    }

    // Realm-native organic moss mats hugging the upper rock shelf contour
    if (seaId !== 6) {
      ctx.fillStyle = `${theme.moss}cc`;
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, -r * 0.62);
      ctx.quadraticCurveTo(-r * 0.16, -r * 0.90, r * 0.38, -r * 0.68);
      ctx.quadraticCurveTo(r * 0.10, -r * 0.52, -r * 0.32, -r * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = `${theme.mossLight}88`;
      ctx.beginPath();
      ctx.ellipse(-r * 0.12, -r * 0.72, r * 0.24, r * 0.06, -0.1, 0, TAU);
      ctx.fill();
    } else {
      // Subtle cooling magma ember pocket inside Caldera fracture junction
      ctx.fillStyle = '#fef08a99';
      ctx.beginPath();
      ctx.arc(r * 0.22, -r * 0.30, r * 0.055, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // Small irregular encrusted mineral/barnacle ridges along lower shaded flank (no bullseye dots)
    ctx.fillStyle = seaId === 1 ? '#cbd5e1' : `${theme.mineral}cc`;
    for (const [bx, by, bw, bh] of [[-r * 0.50, r * 0.36, r * 0.11, r * 0.06], [-r * 0.38, r * 0.44, r * 0.08, r * 0.05], [r * 0.42, r * 0.26, r * 0.10, r * 0.055]]) {
      ctx.beginPath();
      ctx.moveTo(bx - bw, by + bh * 0.5);
      ctx.lineTo(bx - bw * 0.35, by - bh);
      ctx.lineTo(bx + bw * 0.4, by - bh * 0.8);
      ctx.lineTo(bx + bw, by + bh * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'log') {
    if (Number(seaId) === 1) {
      drawDrownedOak(ctx,r,time,styleSeed);
      ctx.restore();
      return;
    }
    if (styleSeed % 3 !== 0) {
      drawLogVariant(ctx, r, time, styleSeed % 3, theme);
      ctx.restore();
      return;
    }
    // Cylindrical Waterlogged Log: gentle underwater sway/rotation, cylindrical depth gradient,
    // exposed concentric growth rings on cut face, splintered opposite end, wrapping curved bark,
    // broken stubby branches, and draping underwater moss.
    const driftTilt = -0.14 + Math.sin(time * 0.65 + variant) * 0.075;
    ctx.rotate(driftTilt);

    const len = r * 0.92;
    const radY = r * 0.34;

    // 1. Broken secondary rear branch stub peeking behind trunk
    ctx.fillStyle = theme.woodDark;
    ctx.strokeStyle = theme.rockDeep;
    ctx.lineWidth = Math.max(1.3, r * 0.048);
    ctx.beginPath();
    ctx.moveTo(len * 0.10, -radY * 0.62);
    ctx.lineTo(len * 0.28, -radY * 1.85);
    ctx.lineTo(len * 0.42, -radY * 1.98);
    ctx.lineTo(len * 0.48, -radY * 1.72);
    ctx.lineTo(len * 0.34, -radY * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Main cylindrical trunk with splintered right end
    const woodGrad = ctx.createLinearGradient(0, -radY, 0, radY);
    woodGrad.addColorStop(0, theme.woodLight);
    woodGrad.addColorStop(0.34, theme.woodMid);
    woodGrad.addColorStop(0.76, theme.woodDark);
    woodGrad.addColorStop(1, '#180d07');
    ctx.fillStyle = woodGrad;
    ctx.strokeStyle = '#180d07';
    ctx.lineWidth = Math.max(1.6, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(-len * 0.86, -radY * 0.95);
    ctx.lineTo(len * 0.72, -radY * 0.86);
    // Splintered jagged broken timber right end
    ctx.lineTo(len * 0.98, -radY * 0.46);
    ctx.lineTo(len * 0.80, -radY * 0.12);
    ctx.lineTo(len * 1.04, radY * 0.24);
    ctx.lineTo(len * 0.78, radY * 0.56);
    ctx.lineTo(len * 0.88, radY * 0.84);
    ctx.lineTo(-len * 0.86, radY * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cylindrical wrapping bark furrows (curving subtly around the barrel contour)
    ctx.save();
    ctx.clip();
    const furrows = [-0.62, -0.26, 0.08, 0.42, 0.72];
    for (let f = 0; f < furrows.length; f++) {
      const fy = furrows[f] * radY;
      const arch = -furrows[f] * radY * 0.22;
      ctx.strokeStyle = f < 2 ? `${theme.woodLight}55` : '#180d0788';
      ctx.lineWidth = Math.max(1.0, r * 0.042);
      ctx.beginPath();
      ctx.moveTo(-len * 0.68, fy);
      ctx.quadraticCurveTo(0, fy + arch, len * 0.84, fy * 0.92);
      ctx.stroke();
    }
    // Bark knot whorl
    ctx.strokeStyle = '#180d07aa';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(len * 0.06, radY * 0.16, r * 0.11, r * 0.07, 0.12, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#180d07';
    ctx.beginPath();
    ctx.ellipse(len * 0.06, radY * 0.16, r * 0.045, r * 0.028, 0.12, 0, TAU);
    ctx.fill();
    ctx.restore();

    // 3. Exposed oval cut end with concentric growth rings & radial heartwood split
    const cutX = -len * 0.86;
    const cutGrad = ctx.createRadialGradient(cutX - r * 0.04, -r * 0.06, r * 0.02, cutX, 0, radY);
    cutGrad.addColorStop(0, theme.woodCut);
    cutGrad.addColorStop(0.7, theme.woodLight);
    cutGrad.addColorStop(1, theme.woodDark);
    ctx.fillStyle = cutGrad;
    ctx.strokeStyle = '#180d07';
    ctx.lineWidth = Math.max(1.5, r * 0.055);
    ctx.beginPath();
    ctx.ellipse(cutX, 0, r * 0.19, radY * 0.95, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Concentric annual growth rings
    ctx.strokeStyle = `${theme.woodDark}aa`;
    ctx.lineWidth = Math.max(0.85, r * 0.032);
    for (const frac of [0.70, 0.46, 0.22]) {
      ctx.beginPath();
      ctx.ellipse(cutX, 0, r * 0.19 * frac, radY * 0.95 * frac, 0, 0, TAU);
      ctx.stroke();
    }
    // Radial timber check/split from pith
    ctx.strokeStyle = '#180d07cc';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cutX, 0);
    ctx.lineTo(cutX + r * 0.11, radY * 0.65);
    ctx.stroke();

    // 4. Draping underwater moss mats & gently trailing algae threads
    ctx.fillStyle = `${theme.moss}dd`;
    ctx.beginPath();
    ctx.ellipse(-len * 0.18, -radY * 0.86, r * 0.30, r * 0.085, 0.06, 0, TAU);
    ctx.ellipse(len * 0.36, -radY * 0.80, r * 0.24, r * 0.075, -0.08, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = `${theme.mossLight}bb`;
    ctx.lineWidth = Math.max(1.1, r * 0.038);
    for (let m = 0; m < 4; m++) {
      const mx = (-0.32 + m * 0.22) * len;
      const sway = Math.sin(time * 2.1 + m * 1.3 + variant) * r * 0.08;
      ctx.beginPath();
      ctx.moveTo(mx, -radY * 0.78);
      ctx.quadraticCurveTo(mx + sway, -radY * 0.20, mx + sway * 1.4, radY * 0.38);
      ctx.stroke();
    }
  } else {
    if (styleSeed % 4 !== 0) {
      drawWreckVariant(ctx, r, time, styleSeed % 4, theme, seaId);
      ctx.restore();
      return;
    }
    // Broken Coastal Wreck: multi-plank curved timber galleon hull with shadowed breach revealing curved ribs,
    // broken mast + yardarm + ratline rigging, fluttering tattered sails, iron strapping, dangling anchor & kelp.
    const motion = floraMotionPhase(time, { phase: (Number(variant) || 0) * 1.4, speed: 1.15 });
    const sway = motion.reduced ? 0 : Math.sin(motion.t * 1.6) * r * 0.065;
    ctx.rotate(0.11 + (motion.reduced ? 0 : Math.sin(motion.t * 0.6) * 0.022));

    // 1. Dark interior stern & rear mast stays behind the hull
    ctx.strokeStyle = '#181411';
    ctx.lineWidth = Math.max(1.0, r * 0.025);
    ctx.beginPath();
    ctx.moveTo(r * 0.14, -r * 0.84);
    ctx.quadraticCurveTo(-r * 0.38, -r * 0.42, -r * 0.86, -r * 0.12);
    ctx.moveTo(r * 0.14, -r * 0.80);
    ctx.quadraticCurveTo(r * 0.54, -r * 0.52, r * 0.84, -r * 0.24);
    ctx.stroke();

    // Ratline horizontal shroud rungs along left stay
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.34)';
    ctx.lineWidth = Math.max(0.8, r * 0.018);
    for (let s = 1; s <= 4; s++) {
      const f = s / 5;
      ctx.beginPath();
      ctx.moveTo(r * (0.14 - f * 0.48), -r * (0.82 - f * 0.58));
      ctx.lineTo(r * (0.06 - f * 0.24), -r * (0.64 - f * 0.52));
      ctx.stroke();
    }

    // 2. Shadowed interior hull cavity behind the jagged midship breach
    ctx.fillStyle = '#0b0e14';
    ctx.strokeStyle = theme.woodDark;
    ctx.lineWidth = Math.max(1.4, r * 0.042);
    ctx.beginPath();
    ctx.moveTo(-r * 0.52, -r * 0.22);
    ctx.lineTo(-r * 0.36, -r * 0.02);
    ctx.lineTo(-r * 0.22, -r * 0.14);
    ctx.lineTo(-r * 0.05, r * 0.08);
    ctx.lineTo(r * 0.12, -r * 0.08);
    ctx.lineTo(r * 0.26, -r * 0.22);
    ctx.lineTo(r * 0.32, r * 0.28);
    ctx.lineTo(-r * 0.44, r * 0.24);
    ctx.closePath();
    ctx.fill();

    // Exposed dark oak structural hull ribs inside the breach
    ctx.strokeStyle = theme.woodMid;
    ctx.lineWidth = Math.max(1.8, r * 0.055);
    ctx.lineCap = 'round';
    for (const rx of [-0.32, -0.14, 0.05, 0.20]) {
      ctx.beginPath();
      ctx.moveTo(r * rx, -r * 0.22);
      ctx.quadraticCurveTo(r * (rx + 0.04), r * 0.04, r * rx, r * 0.24);
      ctx.stroke();
    }

    // 3. Multi-plank curved sunken outer hull with carved stern castle & broken splintered prow
    const hullGrad = ctx.createLinearGradient(0, -r * 0.34, 0, r * 0.62);
    hullGrad.addColorStop(0, theme.woodLight);
    hullGrad.addColorStop(0.45, theme.woodMid);
    hullGrad.addColorStop(0.84, theme.woodDark);
    hullGrad.addColorStop(1, '#120d0a');
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = '#120d0a';
    ctx.lineWidth = Math.max(1.8, r * 0.052);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.98, -r * 0.10);
    // Splintered bowsprit beak
    ctx.lineTo(-r * 0.72, -r * 0.19);
    ctx.lineTo(-r * 0.56, -r * 0.22);
    // Midship jagged rupture downward then back up to aft deck
    ctx.lineTo(-r * 0.40, -r * 0.04);
    ctx.lineTo(-r * 0.24, -r * 0.14);
    ctx.lineTo(-r * 0.06, r * 0.06);
    ctx.lineTo(r * 0.14, -r * 0.10);
    ctx.lineTo(r * 0.26, -r * 0.23);
    // Raised aft poop deck & carved stern taffrail
    ctx.lineTo(r * 0.56, -r * 0.26);
    ctx.lineTo(r * 0.94, -r * 0.36);
    ctx.lineTo(r * 0.88, -r * 0.06);
    ctx.quadraticCurveTo(r * 0.80, r * 0.50, r * 0.32, r * 0.60);
    ctx.quadraticCurveTo(-r * 0.16, r * 0.64, -r * 0.58, r * 0.46);
    ctx.quadraticCurveTo(-r * 0.84, r * 0.28, -r * 0.98, -r * 0.10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Horizontal longitudinal curved plank strakes & vertical iron strapping
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(18, 12, 8, 0.58)';
    ctx.lineWidth = Math.max(1.0, r * 0.028);
    for (const py of [0.02, 0.17, 0.32, 0.46]) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.96, r * py);
      ctx.quadraticCurveTo(0, r * (py + 0.14), r * 0.94, r * (py - 0.10));
      ctx.stroke();
    }
    // Warm top-edge deck highlight & dark keel shadow band
    ctx.strokeStyle = `${theme.woodCut}66`;
    ctx.lineWidth = Math.max(1.2, r * 0.032);
    ctx.beginPath();
    ctx.moveTo(r * 0.26, -r * 0.21);
    ctx.lineTo(r * 0.93, -r * 0.34);
    ctx.stroke();

    // Wrought-iron stern reinforcement strap & bronze rivets
    ctx.fillStyle = '#334155';
    ctx.fillRect(r * 0.54, -r * 0.28, r * 0.09, r * 0.82);
    ctx.fillStyle = '#94a3b8';
    for (const ry of [-0.14, 0.06, 0.26, 0.42]) {
      ctx.beginPath();
      ctx.arc(r * 0.585, r * ry, Math.max(1.0, r * 0.022), 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // 4. Splintered mainmast, slanted yardarm, and snapped forward bowsprit spar
    ctx.save();
    ctx.strokeStyle = theme.woodDark;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2.6, r * 0.088);
    ctx.beginPath();
    ctx.moveTo(r * 0.16, r * 0.08);
    ctx.lineTo(r * 0.14, -r * 0.88);
    // Cracked cross-yardarm
    ctx.moveTo(-r * 0.34, -r * 0.46);
    ctx.lineTo(r * 0.58, -r * 0.62);
    // Snapped bowsprit spar poking out of prow
    ctx.moveTo(-r * 0.72, -r * 0.12);
    ctx.lineTo(-r * 1.12, -r * 0.36);
    ctx.stroke();

    // Inner lit wood-grain highlight along the mast
    ctx.strokeStyle = theme.woodLight;
    ctx.lineWidth = Math.max(1.0, r * 0.032);
    ctx.beginPath();
    ctx.moveTo(r * 0.145, r * 0.02);
    ctx.lineTo(r * 0.13, -r * 0.84);
    ctx.stroke();

    // Splintered wood grain tip at top of snapped mast & bowsprit
    ctx.fillStyle = theme.woodCut;
    ctx.beginPath();
    ctx.moveTo(r * 0.10, -r * 0.86);
    ctx.lineTo(r * 0.14, -r * 1.00);
    ctx.lineTo(r * 0.18, -r * 0.86);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 5. Layered tattered billowing sails with frayed strips
    const sailGrad = ctx.createLinearGradient(0, -r * 0.86, r * 0.56, -r * 0.36);
    sailGrad.addColorStop(0, 'rgba(241, 245, 249, 0.82)');
    sailGrad.addColorStop(1, 'rgba(148, 163, 184, 0.58)');
    ctx.fillStyle = sailGrad;
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-r * 0.24, -r * 0.48);
    ctx.lineTo(r * 0.14, -r * 0.84);
    ctx.lineTo(r * 0.54, -r * 0.61);
    ctx.quadraticCurveTo(r * 0.56 + sway, -r * 0.44, r * 0.44 + sway, -r * 0.33);
    ctx.lineTo(r * 0.30 + sway * 0.6, -r * 0.42);
    ctx.lineTo(r * 0.22 + sway * 0.8, -r * 0.28);
    ctx.lineTo(r * 0.02 + sway * 0.5, -r * 0.38);
    ctx.lineTo(-r * 0.14 + sway * 0.7, -r * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Frayed trailing cloth ribbon & dark canvas patch stitches
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(r * 0.04, -r * 0.64);
    ctx.quadraticCurveTo(r * 0.24 + sway * 0.4, -r * 0.52, r * 0.38, -r * 0.55);
    ctx.stroke();

    // 6. Recessed oxidized bronze portholes with glass highlight arcs & tiny rivet ticks
    for (const [px, py, pr] of [[-r * 0.38, r * 0.26, r * 0.082], [-r * 0.02, r * 0.32, r * 0.088], [r * 0.34, r * 0.16, r * 0.085], [r * 0.72, -r * 0.04, r * 0.072]]) {
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(px, py, pr * 1.24, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(px, py, pr * 0.88, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.48)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(px, py, pr * 0.56, -Math.PI * 0.82, -Math.PI * 0.25);
      ctx.stroke();
    }

    // 7. Trailing kelp fronds & faceted barnacle crust on hull & dangling corroded bow anchor
    ctx.save();
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = Math.max(1.2, r * 0.035);
    ctx.beginPath();
    ctx.moveTo(-r * 0.74, r * 0.16);
    ctx.lineTo(-r * 0.78, r * 0.46 + sway * 0.4);
    ctx.moveTo(-r * 0.86, r * 0.48 + sway * 0.4);
    ctx.quadraticCurveTo(-r * 0.78, r * 0.62 + sway * 0.4, -r * 0.70, r * 0.48 + sway * 0.4);
    ctx.stroke();

    // Trailing weathered olive/kelp ribbons draping organically off the breach & keel
    ctx.strokeStyle = seaId === 1 ? 'rgba(77, 124, 15, 0.78)' : theme.mossLight;
    ctx.lineCap = 'round';
    for (const [kx, ky, kh, lw] of [
      [-r * 0.44, r * 0.42, 0.16, 0.036],
      [-r * 0.36, -r * 0.04, 0.15, 0.032],
      [r * 0.24, r * 0.56, 0.18, 0.038],
      [r * 0.72, r * 0.28, 0.14, 0.032],
    ]) {
      ctx.lineWidth = Math.max(1.2, r * lw);
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.bezierCurveTo(kx + sway * 0.5, ky + r * kh * 0.35, kx - sway * 0.4, ky + r * kh * 0.7, kx + sway * 1.1, ky + r * kh);
      ctx.stroke();
    }

    // Subdued weathered stone-grey barnacle encrustation hugging the shaded lower planks
    ctx.fillStyle = seaId === 1 ? '#94a3b8' : `${theme.mineral}99`;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.75;
    for (const [bx, by, bw, bh] of [[-r * 0.48, r * 0.36, 0.07, 0.038], [-r * 0.34, r * 0.43, 0.055, 0.032], [r * 0.24, r * 0.46, 0.065, 0.035], [r * 0.62, r * 0.26, 0.06, 0.032]]) {
      ctx.beginPath();
      ctx.moveTo(bx - r * bw, by + r * bh * 0.4);
      ctx.lineTo(bx - r * bw * 0.3, by - r * bh);
      ctx.lineTo(bx + r * bw * 0.4, by - r * bh * 0.7);
      ctx.lineTo(bx + r * bw, by + r * bh * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
