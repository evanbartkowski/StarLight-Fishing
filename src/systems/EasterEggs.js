// EasterEggs.js — Whimsical hidden easter eggs across the Seven Seas
import {waterLight} from '../rendering/WaterLight.js';

export const CONSTELLATION_FISH_STARS = [
  { id: 'nose', nx: 1, ny: .5, label: 'Snout Star' },
  { id: 'dorsal', nx: .64, ny: .07, label: 'Dorsal Crest' },
  { id: 'peduncle_top', nx: .35, ny: .38, label: 'Tail Spine' },
  { id: 'tail_top', nx: 0, ny: .05, label: 'Upper Fluke' },
  { id: 'tail_bot', nx: 0, ny: .95, label: 'Lower Fluke' },
  { id: 'belly', nx: .61, ny: .94, label: 'Belly Fin' },
  { id: 'chin', nx: .82, ny: .75, label: 'Gill Star' },
];

// Connection edges forming the celestial fish outline
const CONSTELLATION_EDGES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 2], [2, 5], [5, 6], [6, 0],
];

export function getConstellationScreenCoords(screenWidth, surfaceY, cameraY) {
  const w = Number.isFinite(screenWidth) && screenWidth > 200 ? screenWidth : 1200;
  const skyH = Math.max(120, surfaceY - cameraY);
  const width = Math.min(300, Math.max(188, w * .24)), height = w < 680 ? 64 : 90;
  const left = Math.min(w - width - 16, Math.max(16, w * .68 - width / 2));
  // Keep the full target pattern below the HUD, including on narrow phones.
  const top = Math.max(100, Math.min(skyH - height - 18, skyH * .43 - height / 2));
  return CONSTELLATION_FISH_STARS.map(s => ({
    ...s,
    x: left + s.nx * width,
    y: top + s.ny * height,
  }));
}

export function getCompletedConstellationTransform(pts, state, surfaceY = 220, cameraY = 0) {
  const reduced = !!globalThis.__starlightSettings?.reducedMotion;
  const p = reduced ? 1 : Math.min(1, (state?.revealAge ?? 2) / 1.8);
  const ease = p * p * (3 - 2 * p);
  const left = pts[3].x, right = pts[0].x, w = right - left;
  const top = Math.min(...pts.map(pt => pt.y));
  const bottom = Math.max(...pts.map(pt => pt.y));
  const h = bottom - top;
  const cx = (left + right) * 0.5;
  const cy = (top + bottom) * 0.5;
  const scale = 1 - 0.24 * ease;
  const skyH = Math.max(120, surfaceY - cameraY);
  const desiredTop = Math.max(16, Math.min(top - 18, skyH * 0.13));
  const targetCy = desiredTop + (h * scale) * 0.5;
  const dy = (targetCy - cy) * ease;
  const dx = -Math.min(w * 0.45, Math.max(0, left - 24)) * ease;
  return { ease, cx, cy, scale, dx, dy, left, right, top, bottom, w, h };
}

export function renderFishConstellation(ctx, state, screenWidth, surfaceY, cameraY, time) {
  if (!state?.active || cameraY >= surfaceY) return;
  const pts = getConstellationScreenCoords(screenWidth, surfaceY, cameraY);
  const clicked = state.clicked instanceof Set ? state.clicked : new Set(state.clicked || []);
  const solved = !!state.solved;
  const fadeAlpha = Number.isFinite(state.alpha) ? Math.max(0, Math.min(1, state.alpha)) : 1;
  if (fadeAlpha <= 0.01) return;

  ctx.save();
  try {
    ctx.globalAlpha *= fadeAlpha;
    if (solved) { drawCompletedConstellation(ctx, pts, state, time, surfaceY, cameraY); return; }
    // Subtle gossamer guide threads between stars so the constellation blends organically into the night sky.
    ctx.lineCap = 'round';
    for (const [aIdx, bIdx] of CONSTELLATION_EDGES) {
      const a = pts[aIdx];
      const b = pts[bIdx];
      const bothLit = solved || (clicked.has(a.id) && clicked.has(b.id));
      ctx.strokeStyle = bothLit
        ? 'rgba(250, 224, 144, 0.72)'
        : 'rgba(176, 206, 238, 0.11)';
      ctx.lineWidth = bothLit ? 1.35 : 0.7;
      if (!bothLit) ctx.setLineDash([3, 7]);
      else ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Draw the 7 interactive stars as natural sky starlight rather than loud HUD reticles.
    pts.forEach((star, idx) => {
      const isLit = solved || clicked.has(star.id);
      const pulse = globalThis.__starlightSettings?.reducedMotion ? 1 : 0.94 + 0.1 * Math.sin(time * 2.0 + idx * 1.15);
      const radius = (isLit ? 3.4 : 2.35) * pulse;

      // Soft celestial halo that integrates seamlessly with surrounding night stars.
      ctx.fillStyle = isLit ? 'rgba(253, 224, 130, 0.22)' : 'rgba(155, 210, 245, 0.13)';
      ctx.beginPath();
      ctx.arc(star.x, star.y, radius * 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Whisper-faint starlight ring so clickable points remain discoverable without artificial brackets.
      ctx.strokeStyle = isLit ? 'rgba(254, 240, 178, 0.34)' : 'rgba(196, 228, 248, 0.17)';
      ctx.lineWidth = isLit ? 0.85 : 0.65;
      ctx.beginPath();
      ctx.arc(star.x, star.y, isLit ? 6.8 : 5.8, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp star core.
      ctx.fillStyle = isLit ? '#fef3b5' : '#dceeff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, radius * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // Delicate 4-point starlight flare.
      ctx.strokeStyle = isLit ? 'rgba(254, 240, 138, 0.88)' : 'rgba(232, 246, 255, 0.68)';
      ctx.lineWidth = isLit ? 1.05 : 0.75;
      ctx.beginPath();
      ctx.moveTo(star.x - radius * 1.65, star.y);
      ctx.lineTo(star.x + radius * 1.65, star.y);
      ctx.moveTo(star.x, star.y - radius * 1.65);
      ctx.lineTo(star.x, star.y + radius * 1.65);
      ctx.stroke();

      if (isLit) {
        ctx.fillStyle = '#fffdf2';
        ctx.beginPath();
        ctx.arc(star.x, star.y, 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  } finally {
    ctx.restore();
  }
}

function drawCompletedConstellation(c, pts, state, time, surfaceY = 220, cameraY = 0) {
  const reduced = !!globalThis.__starlightSettings?.reducedMotion, t = reduced ? 0 : time;
  const tr = getCompletedConstellationTransform(pts, state, surfaceY, cameraY);
  const { ease, cx, cy, scale, dx, dy, left, right, top, w, h } = tr;
  const midY = pts[0].y;
  // Once completed, the constellation gently shrinks and ascends higher into the upper sky canopy.
  c.translate(cx + dx, cy + dy);
  c.scale(scale, scale);
  c.translate(-cx, -cy);
  const outline = q => { q.moveTo(right, midY); q.bezierCurveTo(left + w * .87, top + h * .07, left + w * .64, top - h * .05, left + w * .35, midY - h * .12); q.lineTo(left, top); q.quadraticCurveTo(left + w * .08, midY, left, top + h); q.lineTo(left + w * .35, midY + h * .11); q.bezierCurveTo(left + w * .56, top + h * 1.1, left + w * .83, top + h * .82, right, midY); };
  waterLight(c, left + w * .57, midY, w * .58, '#a9b8ed', .09 + ease * .09, .35);
  c.save(); c.beginPath(); outline(c); c.clip(); const silk = c.createLinearGradient(left, top, right, top + h); silk.addColorStop(0, '#a3e8df10'); silk.addColorStop(.5, '#aba0e44a'); silk.addColorStop(1, '#f3d8ad1e'); c.fillStyle = silk; c.fillRect(left - 5, top - 10, w + 10, h + 20);
  for (let i = 0; i < 6; i++) { const x = left + w * (.13 + i * .14), y = midY + Math.sin(t * .18 + i * 1.4) * h * .21; waterLight(c, x, y, w * .23, ['#51b7d8', '#8d55c8', '#c66baf'][i % 3], (.2 + ease * .15), .7); }
  for (let i = 0; i < 28; i++) { const x = left + ((i * 47.13) % w), y = top + ((i * 23.77) % h) + Math.sin(t * .25 + i) * 1.3; c.globalAlpha = (.36 + Math.sin(t * .7 + i) * .2) * ease; c.fillStyle = i % 3 ? '#ddf5f1' : '#f7dfb5'; c.beginPath(); c.arc(x, y, i % 7 === 0 ? 1.3 : .6, 0, Math.PI * 2); c.fill(); } c.restore();
  const edge = c.createLinearGradient(left, top, right, top + h); edge.addColorStop(0, '#a7dfed'); edge.addColorStop(.45, '#c4b9f2'); edge.addColorStop(1, '#f0ddb9'); c.strokeStyle = edge; c.lineWidth = .65 + ease * .4; c.beginPath(); outline(c); c.stroke();
  c.globalAlpha *= .38; for (const [a, b] of CONSTELLATION_EDGES) { c.beginPath(); c.moveTo(pts[a].x, pts[a].y); c.lineTo(pts[b].x, pts[b].y); c.stroke(); } c.globalAlpha /= .38;
  c.lineWidth = .7; c.beginPath(); c.moveTo(left + w * .69, top + h * .19); c.quadraticCurveTo(left + w * .52, midY, left + w * .7, top + h * .84); c.moveTo(left + w * .49, top + h * .72); c.quadraticCurveTo(left + w * .58, top + h * .97, left + w * .6, top + h * .65); c.stroke();
  for (let i = 0; i < pts.length; i++) { const n = pts[i], r = 2.2 + ease * .65 + Math.sin(t * .8 + i) * .2; waterLight(c, n.x, n.y, 10 + ease * 4, i % 2 ? '#adc4ed' : '#efd7ac', .38); c.fillStyle = '#fff2d5'; c.beginPath(); c.moveTo(n.x - r * 1.7, n.y); c.quadraticCurveTo(n.x - r * .15, n.y - r * .2, n.x, n.y - r * 1.7); c.quadraticCurveTo(n.x + r * .15, n.y - r * .2, n.x + r * 1.7, n.y); c.quadraticCurveTo(n.x + r * .15, n.y + r * .2, n.x, n.y + r * 1.7); c.quadraticCurveTo(n.x - r * .15, n.y + r * .2, n.x - r * 1.7, n.y); c.fill(); }
  const eyeX = right - w * .14, eyeY = midY - h * .1; c.fillStyle = '#f9f6df'; c.beginPath(); c.arc(eyeX, eyeY, 1.8, 0, Math.PI * 2); c.fill();
  if (ease < 1) { c.globalAlpha *= (1 - ease) * .5; c.strokeStyle = '#d4e5f6'; c.lineWidth = .65; c.beginPath(); c.ellipse(left + w * .56, midY, w * (.5 + ease * .18), h * (.62 + ease * .36), -.08, 0, Math.PI * 2); c.stroke(); }
}

export function handleConstellationClick(state, clickX, clickY, screenWidth, surfaceY, cameraY) {
  if (!state?.active || state.solved || cameraY >= surfaceY || state.alpha <= .01 || !Number.isFinite(clickX) || !Number.isFinite(clickY)) return { hit: false };
  const pts = getConstellationScreenCoords(screenWidth, surfaceY, cameraY);
  if (!(state.clicked instanceof Set)) state.clicked = new Set(state.clicked || []);

  let nearest = null, distance = 26;
  for (const point of pts) {
    const d = Math.hypot(clickX - point.x, clickY - point.y);
    if (d < distance) { nearest = point; distance = d; }
  }
  if (nearest) {
    const star = nearest;
    const wasNew = !state.clicked.has(star.id);
    state.clicked.add(star.id);
    const completed = state.clicked.size >= pts.length;
    if (completed) {state.solved=true;state.revealAge=0;state.remainingSec=Math.max(state.remainingSec||0,12);}
    return { hit: true, wasNew, star, completed, clickedCount: state.clicked.size, total: pts.length };
  }
  return { hit: false };
}

export function renderMoonReflectionAndGhostShip(ctx, worldWidth, surfaceY, cameraY, time, sky, ghostState) {
  if (!sky?.isNight) return;
  const w = Number.isFinite(worldWidth) && worldWidth > 0 ? worldWidth : 1200;
  const drawSurfaceY = surfaceY - cameraY;
  const moonX = w * 0.2;

  ctx.save();
  try {
    // 1. Shimmering Moon Reflection Pillar on surface water directly below the moon
    if (drawSurfaceY > -40 && drawSurfaceY < 900) {
      for (let i = 0; i < 6; i++) {
        const yOff = drawSurfaceY + 5 + i * 7;
        const wOff = Math.max(8, 36 - i * 4.5) + Math.sin(time * 2.4 + i) * 5;
        const shimmerX = moonX + Math.sin(time * 2.0 + i * 1.2) * 4;
        ctx.fillStyle = ghostState?.active
          ? `rgba(153, 246, 228, ${0.42 - i * 0.055})`
          : `rgba(254, 249, 195, ${0.38 - i * 0.05})`;
        ctx.beginPath();
        ctx.ellipse(shimmerX, yOff, wOff, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Summoned Spectral Ghost Ship gliding across the moonlit water & drifting into the horizon
    if (ghostState?.active && cameraY < surfaceY + 180) {
      const gx = Number.isFinite(ghostState.x) ? ghostState.x : moonX;
      const gScale = Number.isFinite(ghostState.scale) ? Math.max(0.28, ghostState.scale) : 1;
      const yOffset = Number.isFinite(ghostState.yOffset) ? ghostState.yOffset : 0;
      const gy = drawSurfaceY - 12 * gScale + yOffset + Math.sin(time * 1.8) * 4 * gScale;
      const alpha = Math.min(0.92, Math.max(0, ghostState.alpha ?? 0.85));
      const facing = (ghostState.vx ?? 1) < 0 ? -1 : 1;

      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(facing * gScale, gScale);
      ctx.globalAlpha = alpha;

      // Spectral Wake Ripples on the moonlit surface
      for (let wk = 0; wk < 3; wk++) {
        const wy = 18 + wk * 4;
        const ww = 66 - wk * 12 + Math.sin(time * 3 + wk) * 5;
        ctx.strokeStyle = `rgba(94, 234, 212, ${0.42 - wk * 0.1})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(-6, wy, ww, 3.2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Volumetric Ectoplasm Aura Halo
      try {
        const gGrad = ctx.createRadialGradient(0, -34, 12, 0, -34, 118);
        gGrad.addColorStop(0, 'rgba(45, 212, 191, 0.34)');
        gGrad.addColorStop(0.55, 'rgba(14, 116, 144, 0.18)');
        gGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.fillStyle = gGrad;
        ctx.beginPath();
        ctx.ellipse(0, -34, 118, 86, 0, 0, Math.PI * 2);
        ctx.fill();
      } catch (e) {}

      // Multi-tiered Spectral Galleon Hull + Aft Quarterdeck Castle
      ctx.fillStyle = '#092226';
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-66, -24);
      ctx.lineTo(-64, 16);
      ctx.quadraticCurveTo(0, 28, 62, 14);
      ctx.lineTo(74, -14);
      ctx.lineTo(28, -14);
      ctx.lineTo(14, -10);
      ctx.lineTo(-28, -10);
      ctx.lineTo(-40, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing Skeleton Rib-Timbers along the hull side
      ctx.strokeStyle = 'rgba(153, 246, 228, 0.55)';
      ctx.lineWidth = 1.8;
      for (let r = -3; r <= 3; r++) {
        const rx = r * 16;
        ctx.beginPath();
        ctx.moveTo(rx, -10);
        ctx.quadraticCurveTo(rx - 2, 4, rx, 19);
        ctx.stroke();
      }

      // Aft Quarterdeck Cabin Windows (glowing haunted cyan)
      for (let wIdx = 0; wIdx < 3; wIdx++) {
        ctx.fillStyle = '#99f6e4';
        ctx.fillRect(-58 + wIdx * 9, -18, 5, 8);
      }

      // Spiked Spectral Bowsprit & Glowing Phantom Skull Figurehead
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(68, -12);
      ctx.lineTo(96, -28);
      ctx.stroke();
      ctx.fillStyle = '#ccfbf1';
      ctx.beginPath();
      ctx.arc(76, -13, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#042f2e';
      ctx.beginPath();
      ctx.arc(78, -14, 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Three Tall Phantom Masts + Yardarms + Crow's Nest
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 2.6;
      const masts = [
        { x: -34, top: -92, w: 26 },
        { x: 4, top: -114, w: 34 },
        { x: 40, top: -98, w: 28 },
      ];
      for (const m of masts) {
        ctx.beginPath();
        ctx.moveTo(m.x, -12);
        ctx.lineTo(m.x, m.top);
        ctx.stroke();

        // Tattered Translucent Spectral Sails billowing in phantom wind
        const billow = Math.sin(time * 2.2 + m.x * 0.05) * 7;
        ctx.fillStyle = 'rgba(153, 246, 228, 0.36)';
        ctx.strokeStyle = '#5eead4';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(m.x, m.top + 8);
        ctx.lineTo(m.x + m.w, m.top + 14);
        ctx.quadraticCurveTo(m.x + m.w * 0.8 + billow, (m.top - 22) * 0.5, m.x + m.w * 0.85, -24);
        ctx.lineTo(m.x + m.w * 0.52, -31);
        ctx.lineTo(m.x + m.w * 0.25, -21);
        ctx.lineTo(m.x, -28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Mainmast Crow's Nest & Shredded Pennant
      ctx.fillStyle = '#134e4a';
      ctx.strokeStyle = '#5eead4';
      ctx.fillRect(-1, -104, 10, 5);
      ctx.strokeRect(-1, -104, 10, 5);
      const pFlap = Math.sin(time * 4.5) * 4;
      ctx.fillStyle = 'rgba(94, 234, 212, 0.72)';
      ctx.beginPath();
      ctx.moveTo(4, -114);
      ctx.quadraticCurveTo(-12, -120 + pFlap, -28, -113 - pFlap * 0.5);
      ctx.lineTo(4, -108);
      ctx.closePath();
      ctx.fill();

      // Ghost Captain standing cleanly on the raised Aft Quarterdeck Helm!
      ctx.save();
      ctx.translate(-46, -24);
      // Spectral helm wheel in front of captain
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(10, -10, 7, 0, Math.PI * 2);
      ctx.stroke();
      // Captain tattered ghostly cloak & coat
      ctx.fillStyle = 'rgba(153, 246, 228, 0.78)';
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(-5, -18);
      ctx.lineTo(5, -18);
      ctx.lineTo(7, 0);
      ctx.quadraticCurveTo(2, -3, -2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ghostly head & glowing eyes
      ctx.fillStyle = '#ccfbf1';
      ctx.beginPath();
      ctx.arc(0, -23, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(2, -23, 1.3, 0, Math.PI * 2);
      ctx.fill();
      // Spectral Pirate Tricorn Captain's Hat
      ctx.fillStyle = '#0f766e';
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-9, -26);
      ctx.lineTo(0, -34);
      ctx.lineTo(9, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Extended arm holding a floating phantom lantern
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(-14, -18);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-15, -14 + Math.sin(time * 4) * 1.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Floating spectral stern & bow lanterns + drifting soul wisps
      ctx.fillStyle = '#5eead4';
      ctx.beginPath();
      ctx.arc(-67, -28, 4, 0, Math.PI * 2);
      ctx.arc(72, -19, 3.5, 0, Math.PI * 2);
      ctx.fill();
      for (let sp = 0; sp < 4; sp++) {
        const wx = -45 + sp * 32 + Math.sin(time * 2.1 + sp * 1.7) * 8;
        const wy = -46 - sp * 14 + Math.cos(time * 2.6 + sp) * 6;
        ctx.fillStyle = 'rgba(204, 251, 241, 0.72)';
        ctx.beginPath();
        ctx.arc(wx, wy, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } finally {
    ctx.restore();
  }
}

export function createGhostCaptainEncounter() {
  return {
    id: 'ghost_captain_vane',
    name: 'Captain Vane, Spectral Skipper',
    title: 'Phantom Helmsman of the Silver Wake',
    avatar: '👻⚓',
    themeColor: '#2dd4bf',
    greeting: 'You cast straight through the pale reflection of midnight... Few living captains know the old lunar signal. Accept a phantom gift from our sunken hold!',
    options: [
      {
        id: 'spectral_boon',
        label: 'Accept Spectral Oracle Lantern (+2 Gems & Starlight Sight)',
        desc: 'Claims 2 rare abyssal Gems plus 4 minutes of Starlight Sight & +300 XP.',
        cost: 0,
        action: (saveSystem) => {
          saveSystem.data.gems = (saveSystem.data.gems || 0) + 2;
          saveSystem.addBuff('starlightClarity', 240000);
          saveSystem.addXp(300);
          saveSystem.save();
          return { success: true, message: '👻 Captain Vane bestowed +2 Gems, +300 XP & Starlight Sight (4m)!' };
        },
      },
      {
        id: 'phantom_doubloons',
        label: 'Claim Sunken Moon Doubloons (+$1,500 Gold)',
        desc: 'Receive $1,500 in gleaming moon-washed gold coins forged centuries ago.',
        cost: 0,
        action: (saveSystem) => {
          saveSystem.addCoins(1500);
          saveSystem.addXp(180);
          return { success: true, message: '👻 Claimed +$1,500 Moon Doubloons & +180 XP!' };
        },
      },
    ],
  };
}

export function renderAlienUfoEvent(ctx, ufoState, targetX, targetY, cameraY, time) {
  if (!ufoState?.active) return;
  const ux = Number.isFinite(ufoState.x) ? ufoState.x : targetX;
  const uy = (Number.isFinite(ufoState.y) ? ufoState.y : 78) - cameraY * 0.25;
  const beamTargetY = targetY - cameraY;

  ctx.save();
  try {
    // Tractor beam cone when beaming over the bobber
    if (ufoState.phase === 'beaming') {
      const beamAlpha = 0.22 + 0.1 * Math.sin(time * 9);
      const beamGrad = ctx.createLinearGradient(ux, uy + 8, targetX, beamTargetY);
      beamGrad.addColorStop(0, `rgba(74, 222, 128, ${beamAlpha * 1.4})`);
      beamGrad.addColorStop(1, 'rgba(34, 211, 238, 0.04)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(ux - 12, uy + 10);
      ctx.lineTo(targetX + 24, beamTargetY);
      ctx.lineTo(targetX - 24, beamTargetY);
      ctx.lineTo(ux + 12, uy + 10);
      ctx.closePath();
      ctx.fill();
    }

    // Miniature saucer craft
    ctx.translate(ux, uy + Math.sin(time * 5) * 3);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.beginPath();
    ctx.arc(0, -5, 11, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 1, 23, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Blinking emerald rim lights
    for (let i = -2; i <= 2; i++) {
      ctx.fillStyle = Math.floor(time * 8 + i) % 2 === 0 ? '#4ade80' : '#fef08a';
      ctx.beginPath();
      ctx.arc(i * 7.5, 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } finally {
    ctx.restore();
  }
}

export const UNION_SIGNS = [
  'BETTER BAIT!',
  'FAIR HOOK PAY',
  'NO CHEAP WORMS',
  'FISH UNION #404',
  'Fish Lives Matter',
  "Bro's using a fishing rod from Temu.",
  'Imagine needing upgrades to catch me.',
  'Catch these fins.',
  'Make the Ocean Great Again.',
  'Your bait sucks.',
  'Get a reel job.',
  "I'd rather be caught by someone with skill…",
  'Free my boy, he aint do nothing wrong',
  'Bro has legendary gear and still misses.',
  'All that gold. Still no game.',
  'My grandma dodges faster than you.',
  'The bait has more personality.',
  'You cast like a land mammal.',
  'Legendary rod. Common technique.',
  'That hook is a cry for help.',
  'We saw your last cast. We laughed.',
  'Nice rod. Does it come with aim?',
  'Unhook your ego first.',
  'Skill issue, captain.',
  'I told the crab about your aim.',
  'Born to swim. Forced to dodge.',
  'No loot until morale improves.',
  'My cousin is your personal best.',
  'Please cast somewhere else.',
  'You missed. The ocean is huge.',
  'Fishing license? Try driving lessons.',
  'Your hook has commitment issues.',
  'Another upgrade will not fix this.',
  'I dodged that on airplane mode.',
  'The worms deserve a better agent.',
  'Your aquarium has bad reviews.',
  'We demand dental. We have teeth.',
  'You cannot reel in respect.',
  'Sorry, I only bite on weekdays.',
  'We unionized while you were aiming.',
  'No justice. No fish sticks.',
  'The plankton asked me to roast you.',
];

export function pickUnionSigns(count=3,random=Math.random){
  const pool=[...UNION_SIGNS];
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  return pool.slice(0,Math.max(0,count));
}
export function wrapProtestSign(text,measure,maxWidth=116){
  const lines=[];let line='';
  for(const word of text.split(/\s+/)){const next=line?`${line} ${word}`:word;if(line&&measure(next)>maxWidth){lines.push(line);line=word;}else line=next;}
  if(line)lines.push(line);return lines;
}

export function renderFishEasterEggOverlay(ctx, fish, hook, cameraY) {
  if (!fish) return;

  // 2. Fish with a tiny fishing rod trying to catch YOU!
  if (fish.isFishingFish) {
    ctx.save();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(10, -2);
    ctx.quadraticCurveTo(28, -22, 44, -26);
    ctx.stroke();

    // Mini fishing line & hook dangling down in front
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(44, -26);
    ctx.lineTo(44, 6 + Math.sin((fish.wiggleTimer || 0) * 3) * 4);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(44, 9 + Math.sin((fish.wiggleTimer || 0) * 3) * 4, 3.2, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Unionized Fish carrying protest placard sign
  if (fish.isUnionFish) {
    ctx.save();
    // Flip text upright even if fish swims left (ctx was scaled by direction)
    const dir = fish.direction === -1 ? -1 : 1;
    ctx.scale(dir, 1);

    // Picket stick & wooden placard sign above the fish
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, -34);
    ctx.stroke();

    const signText = fish.unionSign || 'BETTER BAIT!';
    ctx.font = 'bold 9px Outfit, sans-serif';
    // Cache word layout on this actor; never grow a long joke across the phone screen.
    if(fish._placardText!==signText){fish._placardText=signText;fish._placardLines=wrapProtestSign(signText,s=>ctx.measureText(s).width);fish._placardWidth=Math.max(64,...fish._placardLines.map(s=>ctx.measureText(s).width))+14;}
    const lines=fish._placardLines,textW=fish._placardWidth,height=lines.length*11+12,top=-34-height;
    ctx.fillStyle='#764b2e';ctx.fillRect(-textW/2-2,top-2,textW+4,height+4);
    const paper=ctx.createLinearGradient(0,top,0,top+height);paper.addColorStop(0,'#fff4cb');paper.addColorStop(1,'#dcc28d');
    ctx.fillStyle=paper;ctx.fillRect(-textW/2,top,textW,height);
    ctx.strokeStyle='#b85847';ctx.lineWidth=1;ctx.strokeRect(-textW/2+3,top+3,textW-6,height-6);
    ctx.fillStyle = '#633c37';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line,i)=>ctx.fillText(line,0,top+11+i*11));
    ctx.restore();
  }
}

export function renderAquariumFamiliarCaptain(ctx, state, canvasWidth, time, captainName) {
  if (!state?.active) return;
  const w = Number.isFinite(canvasWidth) && canvasWidth > 100 ? canvasWidth : 760;
  const bx = Number.isFinite(state.x) ? state.x : w * 0.5;
  const by = 22 + Math.sin(time * 2.3) * 2.5;
  const label = captainName || 'Guest';

  ctx.save();
  try {
    ctx.translate(bx, by);
    // Tiny miniature timber boat
    ctx.fillStyle = '#9a3412';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-24, -4);
    ctx.lineTo(-18, 9);
    ctx.quadraticCurveTo(0, 14, 19, 8);
    ctx.lineTo(25, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Miniature stick captain silhouetted on deck
    ctx.fillStyle = '#eab308';
    ctx.fillRect(-4, -14, 7, 10);
    ctx.fillStyle = '#fde6c8';
    ctx.beginPath();
    ctx.arc(-0.5, -17, 4, 0, Math.PI * 2);
    ctx.fill();

    // Mini sail mast + nameplate banner bearing Captain's username
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(8, -4);
    ctx.lineTo(8, -26);
    ctx.stroke();

    ctx.font = 'bold 10px Outfit, sans-serif';
    const tw = Math.max(46, ctx.measureText(label).width + 14);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-tw * 0.5, -36, tw, 15, 5);
    } else {
      ctx.rect(-tw * 0.5, -36, tw, 15);
    }
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -28.5);
  } finally {
    ctx.restore();
  }
}
