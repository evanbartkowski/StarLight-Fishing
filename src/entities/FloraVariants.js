// FloraVariants.js — Additional realm-distinct aquatic plantlife species (variants 1 and 2 per sea)
// Zero shadowBlur, balanced save/restore, reduced-motion freeze, and organic silhouettes distinct per sea.
import { TAU, drawRootedBase, drawTaperedBlade } from '../rendering/FloraHelpers.js';

function drawCupSpore(ctx, x, y, t, seed, reduced, color, rise = 15) {
  const cycle = reduced ? 0 : (((t * 0.36 + seed) % 1) + 1) % 1;
  const sx = x + (reduced ? 0 : Math.sin(cycle * TAU + seed * 3) * 3);
  const sy = y - 1.5 - cycle * rise;
  const alpha = reduced ? 0.72 : Math.sin(cycle * Math.PI) * 0.86;
  if (alpha <= 0.04) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(sx, sy, 1.5, 2.0, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// =========================================================================
// SEA 1 — DAWNKISSED SHORES (no stone rock base)
// =========================================================================
function drawShoalsSeaFan(ctx, r, motion, seed) {
  const baseY = r * 0.72;
  const sway = motion.reduced ? 0 : motion.sway * r * 0.14;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Warm rose-coral & amber lacy gorgonian branches fanning from organic holdfast fibers
  const branches = [
    { dx: -0.68, h: 1.05, c1: -0.28, c2: -0.58 },
    { dx: -0.36, h: 1.38, c1: -0.14, c2: -0.32 },
    { dx: 0.02,  h: 1.52, c1: 0.06,  c2: -0.04 },
    { dx: 0.38,  h: 1.34, c1: 0.16,  c2: 0.34 },
    { dx: 0.66,  h: 1.02, c1: 0.28,  c2: 0.56 },
  ];

  // Cross-webbing filigree connecting adjacent coral fan arms
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.52)';
  ctx.lineWidth = Math.max(0.85, r * 0.026);
  for (let ring = 1; ring <= 3; ring++) {
    const u = ring * 0.27;
    ctx.beginPath();
    branches.forEach((b, idx) => {
      const px = b.dx * r * u + sway * u * u;
      const py = baseY - b.h * r * u;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.quadraticCurveTo(px * 0.9, py + r * 0.06, px, py);
    });
    ctx.stroke();
  }

  for (let i = 0; i < branches.length; i++) {
    const b = branches[i];
    const tipX = b.dx * r + sway;
    const tipY = baseY - b.h * r;
    const grad = ctx.createLinearGradient(0, baseY, tipX, tipY);
    grad.addColorStop(0, '#9f1239');
    grad.addColorStop(0.55, '#fb7185');
    grad.addColorStop(1, '#fdba74');
    ctx.strokeStyle = grad;
    ctx.lineWidth = Math.max(2.6, r * (i === 2 ? 0.095 : 0.078));
    ctx.beginPath();
    ctx.moveTo(0, baseY - r * 0.08);
    ctx.bezierCurveTo(b.c1 * r, baseY - b.h * r * 0.42, b.c2 * r + sway * 0.5, baseY - b.h * r * 0.74, tipX, tipY);
    ctx.stroke();

    // Forked coral branchlets & sunlit polyp buds
    for (const side of [-1, 1]) {
      const mx = b.dx * r * 0.64 + sway * 0.55;
      const my = baseY - b.h * r * 0.64;
      const fx = mx + side * r * 0.16 + sway * 0.3;
      const fy = my - r * 0.24;
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = Math.max(1.3, r * 0.042);
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.quadraticCurveTo(mx + side * r * 0.1, my - r * 0.1, fx, fy);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(fx, fy, Math.max(1.4, r * 0.042), 0, TAU);
      ctx.fill();
    }
  }

  // Organic coral holdfast rootlets (no rock base)
  ctx.strokeStyle = '#881337';
  ctx.lineWidth = Math.max(2.0, r * 0.065);
  for (const dx of [-0.38, -0.16, 0.16, 0.38]) {
    ctx.beginPath();
    ctx.moveTo(0, baseY - r * 0.08);
    ctx.quadraticCurveTo(dx * r * 0.5, baseY + r * 0.04, dx * r, baseY + r * 0.12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawShoalsSeagrassAnemone(ctx, r, motion, seed) {
  const baseY = r * 0.74;
  ctx.save();
  // Lush swaying emerald-teal ribbon seagrass blades framing a blooming reef anemone crown
  const blades = [
    { bx: -r * 0.42, h: r * 1.44, w: r * 0.13, lean: -0.34, phase: 0.4 },
    { bx: -r * 0.22, h: r * 1.62, w: r * 0.14, lean: -0.14, phase: 1.3 },
    { bx: r * 0.02,  h: r * 1.54, w: r * 0.13, lean: 0.08,  phase: 2.2 },
    { bx: r * 0.24,  h: r * 1.60, w: r * 0.14, lean: 0.22,  phase: 0.9 },
    { bx: r * 0.44,  h: r * 1.32, w: r * 0.12, lean: 0.38,  phase: 3.1 },
  ];
  for (const b of blades) {
    const sw = motion.reduced ? 0 : Math.sin(motion.t * 1.2 + b.phase) * r * 0.22;
    const grad = ctx.createLinearGradient(b.bx, baseY, b.bx + sw, baseY - b.h);
    grad.addColorStop(0, '#0f5132');
    grad.addColorStop(0.55, '#10b981');
    grad.addColorStop(1, '#a7f3d0');
    drawTaperedBlade(ctx, {
      baseX: b.bx, baseY: baseY - r * 0.08, height: b.h, baseWidth: b.w, lean: b.lean,
      sway: sw, sway2: sw * 0.3, segments: 12, ruffleAmp: r * 0.03, ruffleFreq: 4, rufflePhase: seed,
      fillStyle: grad, strokeStyle: '#064e3b', lineWidth: 0.85, midribColor: '#d1fae599', midribWidth: 0.8,
    });
  }

  // Soft fleshy sea anemone foot & waving golden-pink petal tentacles nestled in front
  ctx.fillStyle = '#be185d';
  ctx.strokeStyle = '#500724';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-r * 0.24, baseY + r * 0.04);
  ctx.quadraticCurveTo(-r * 0.28, baseY - r * 0.22, -r * 0.20, baseY - r * 0.34);
  ctx.lineTo(r * 0.20, baseY - r * 0.34);
  ctx.quadraticCurveTo(r * 0.28, baseY - r * 0.22, r * 0.24, baseY + r * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    const tSway = motion.reduced ? 0 : Math.sin(motion.t * 1.7 + i * 0.8) * r * 0.08;
    const tx = i * r * 0.095 + tSway;
    const ty = baseY - r * (0.64 + (3 - Math.abs(i)) * 0.05);
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = Math.max(2.2, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(i * r * 0.055, baseY - r * 0.32);
    ctx.quadraticCurveTo(i * r * 0.085, baseY - r * 0.50, tx, ty);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(tx, ty, Math.max(1.5, r * 0.045), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// SEA 2 — BIOLUMINESCENT EXPANSE (Bioluminescent)
// =========================================================================
function drawTrenchLanternCaps(ctx, r, motion, seed) {
  const baseY = r * 0.72;
  drawRootedBase(ctx, { type: 'silt', x: 0, y: baseY, width: r * 1.42, height: r * 0.30, light: '#312e81', mid: '#1e1b4b', dark: '#0f172a', seed });
  const caps = [
    { x: -r * 0.42, h: r * 0.92, rx: r * 0.34, ry: r * 0.20, p: 0.4 },
    { x: r * 0.38,  h: r * 1.05, rx: r * 0.36, ry: r * 0.21, p: 1.9 },
    { x: 0,         h: r * 1.42, rx: r * 0.48, ry: r * 0.26, p: 1.1 },
  ];
  ctx.save();
  for (const cap of caps) {
    const sw = motion.reduced ? 0 : Math.sin(motion.t + cap.p) * r * 0.12;
    const cx = cap.x + sw;
    const cy = baseY - cap.h;
    // Curved glowing stipe
    ctx.strokeStyle = '#4c1d95';
    ctx.lineWidth = Math.max(3.2, r * 0.11);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cap.x * 0.45, baseY - r * 0.08);
    ctx.quadraticCurveTo(cap.x * 0.85, baseY - cap.h * 0.52, cx, cy + cap.ry * 0.4);
    ctx.stroke();
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = Math.max(1.2, r * 0.04);
    ctx.stroke();

    // Glowing aqua gills under parasol cap
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.ellipse(cx, cy + cap.ry * 0.35, cap.rx * 0.88, cap.ry * 0.42, 0, 0, TAU);
    ctx.fill();

    // Domed translucent violet mushroom cap
    const grad = ctx.createRadialGradient(cx - cap.rx * 0.2, cy - cap.ry * 0.4, cap.rx * 0.1, cx, cy, cap.rx);
    grad.addColorStop(0, '#ddd6fe');
    grad.addColorStop(0.45, '#7c3aed');
    grad.addColorStop(1, '#2e1065');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(cx, cy + cap.ry * 0.25, cap.rx, cap.ry * 1.15, 0, Math.PI, TAU);
    ctx.quadraticCurveTo(cx, cy + cap.ry * 0.55, cx - cap.rx, cy + cap.ry * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawCupSpore(ctx, cx, cy - cap.ry * 0.7, motion.t, seed + cap.p, motion.reduced, '#67e8f9', 16);
  }
  ctx.restore();
}

function drawTrenchTubeSponges(ctx, r, motion, seed) {
  const baseY = r * 0.72;
  drawRootedBase(ctx, { type: 'rock', x: 0, y: baseY, width: r * 1.38, height: r * 0.34, light: '#3b4a6b', mid: '#1e293b', dark: '#0f172a', seed });
  const tubes = [
    { x: -r * 0.42, h: r * 0.96, w: r * 0.18, tilt: -0.18, p: 0.2 },
    { x: -r * 0.14, h: r * 1.38, w: r * 0.22, tilt: -0.06, p: 1.4 },
    { x: r * 0.16,  h: r * 1.26, w: r * 0.21, tilt: 0.08,  p: 2.3 },
    { x: r * 0.44,  h: r * 0.88, w: r * 0.17, tilt: 0.22,  p: 3.1 },
  ];
  ctx.save();
  for (const tb of tubes) {
    const sw = motion.reduced ? 0 : Math.sin(motion.t + tb.p) * r * 0.08;
    const tx = tb.x + tb.tilt * tb.h + sw;
    const ty = baseY - tb.h;
    const g = ctx.createLinearGradient(tb.x - tb.w, baseY, tx + tb.w, ty);
    g.addColorStop(0, '#1e1b4b');
    g.addColorStop(0.55, '#4338ca');
    g.addColorStop(1, '#38bdf8');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(tb.x - tb.w * 0.7, baseY - r * 0.06);
    ctx.quadraticCurveTo(tb.x - tb.w, baseY - tb.h * 0.55, tx - tb.w * 0.85, ty);
    ctx.lineTo(tx + tb.w * 0.85, ty);
    ctx.quadraticCurveTo(tb.x + tb.w, baseY - tb.h * 0.55, tb.x + tb.w * 0.7, baseY - r * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Luminous fluted chimney mouth
    ctx.fillStyle = '#083344';
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(tx, ty, tb.w * 0.86, tb.w * 0.34, tb.tilt * 0.4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    drawCupSpore(ctx, tx, ty, motion.t, seed + tb.p, motion.reduced, '#a5f3fc', 18);
  }
  ctx.restore();
}

// =========================================================================
// SEA 3 — ASTRAL SHIMMERFALL
// =========================================================================
function drawAstralPrismFern(ctx, r, motion, seed) {
  const baseY = r * 0.74;
  drawRootedBase(ctx, { type: 'crust', x: 0, y: baseY, width: r * 1.36, height: r * 0.34, light: '#6366f1', mid: '#312e81', dark: '#0f172a', accent: '#c4b5fd', seed });
  ctx.save();
  for (const f of [{ dx: -0.46, h: 1.28, p: 0.4 }, { dx: 0.04, h: 1.62, p: 1.5 }, { dx: 0.48, h: 1.22, p: 2.7 }]) {
    const sw = motion.reduced ? 0 : Math.sin(motion.t + f.p) * r * 0.14;
    const tipX = f.dx * r + sw;
    const tipY = baseY - f.h * r;
    ctx.strokeStyle = '#c4b5fd';
    ctx.lineWidth = Math.max(1.8, r * 0.055);
    ctx.beginPath();
    ctx.moveTo(0, baseY - r * 0.1);
    ctx.quadraticCurveTo(f.dx * r * 0.4, baseY - f.h * r * 0.55, tipX, tipY);
    ctx.stroke();

    // Paired crystalline leaflet plates along rachis
    for (let k = 1; k <= 5; k++) {
      const u = k / 6;
      const mx = f.dx * r * u + sw * u * u;
      const my = baseY - f.h * r * u;
      const ls = r * (0.20 - u * 0.08);
      for (const s of [-1, 1]) {
        ctx.fillStyle = k % 2 ? '#818cf8' : '#a5b4fc';
        ctx.strokeStyle = '#e0e7ff';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + s * ls * 0.7, my - ls * 0.45);
        ctx.lineTo(mx + s * ls * 1.15, my - ls * 0.1);
        ctx.lineTo(mx + s * ls * 0.45, my + ls * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    // Single 4-point star glint at frond tip
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY - r * 0.14);
    ctx.lineTo(tipX + r * 0.04, tipY - r * 0.04);
    ctx.lineTo(tipX + r * 0.14, tipY);
    ctx.lineTo(tipX + r * 0.04, tipY + r * 0.04);
    ctx.lineTo(tipX, tipY + r * 0.14);
    ctx.lineTo(tipX - r * 0.04, tipY + r * 0.04);
    ctx.lineTo(tipX - r * 0.14, tipY);
    ctx.lineTo(tipX - r * 0.04, tipY - r * 0.04);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawAstralGeodeLotus(ctx, r, motion, seed) {
  const baseY = r * 0.70;
  drawRootedBase(ctx, { type: 'crust', x: 0, y: baseY, width: r * 1.48, height: r * 0.36, light: '#4338ca', mid: '#1e1b4b', dark: '#090b1a', accent: '#f0abfc', seed });
  const pulse = motion.reduced ? 0 : Math.sin(motion.t * 1.3 + seed) * r * 0.06;
  ctx.save();
  // Cupped opalescent amethyst petals blooming open
  for (const p of [{ a: -0.78, len: 1.05, c: '#6366f1' }, { a: 0.78, len: 1.05, c: '#6366f1' }, { a: -0.38, len: 1.24, c: '#a855f7' }, { a: 0.38, len: 1.24, c: '#a855f7' }, { a: 0, len: 1.36, c: '#e879f9' }]) {
    ctx.save();
    ctx.translate(0, baseY - r * 0.14);
    ctx.rotate(p.a + (motion.reduced ? 0 : motion.sway * 0.06 * Math.sign(p.a || 1)));
    ctx.fillStyle = p.c;
    ctx.strokeStyle = '#f5f3ff';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-r * 0.24, -r * p.len * 0.55, 0, -r * p.len);
    ctx.quadraticCurveTo(r * 0.24, -r * p.len * 0.55, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Floating luminous star-pearl suspended in the lotus heart
  ctx.fillStyle = '#fef9c3';
  ctx.strokeStyle = '#c4b5fd';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, baseY - r * 0.72 + pulse, r * 0.16, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// SEA 4 — FORGOTTEN THRONE OF ATLANTIS
// =========================================================================
function drawAtlantisStaghorn(ctx, r, motion, seed) {
  const baseY = r * 0.74;
  drawRootedBase(ctx, { type: 'rock', x: 0, y: baseY, width: r * 1.44, height: r * 0.34, light: '#839b92', mid: '#485f59', dark: '#1e2f2c', seed });
  const sway = motion.reduced ? 0 : motion.sway * r * 0.08;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const antlers = [
    [[-0.22, -0.10], [-0.52, -0.68], [-0.74, -1.16]],
    [[0.22, -0.10],  [0.54, -0.66],  [0.72, -1.14]],
    [[0, -0.12],     [-0.08, -0.78], [0.06, -1.48]],
  ];
  for (const [p0, p1, p2] of antlers) {
    ctx.strokeStyle = '#1e3a34';
    ctx.lineWidth = Math.max(5.0, r * 0.16);
    ctx.beginPath();
    ctx.moveTo(p0[0] * r, baseY + p0[1] * r);
    ctx.quadraticCurveTo(p1[0] * r + sway * 0.4, baseY + p1[1] * r, p2[0] * r + sway, baseY + p2[1] * r);
    ctx.stroke();
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = Math.max(2.6, r * 0.09);
    ctx.stroke();
    // Tarnished Atlantean gold collar rings around the coral joints
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = Math.max(1.8, r * 0.052);
    ctx.beginPath();
    ctx.moveTo(p1[0] * r - r * 0.09 + sway * 0.4, baseY + p1[1] * r);
    ctx.lineTo(p1[0] * r + r * 0.09 + sway * 0.4, baseY + p1[1] * r);
    ctx.stroke();
  }
  drawCupSpore(ctx, sway, baseY - r * 1.48, motion.t, seed, motion.reduced, '#fde68a', 14);
  ctx.restore();
}

function drawAtlantisMarbleAnemone(ctx, r, motion, seed) {
  const baseY = r * 0.72;
  drawRootedBase(ctx, { type: 'ledge', x: 0, y: baseY, width: r * 1.48, height: r * 0.34, light: '#99b8ad', mid: '#4b6b62', dark: '#1c2d29', seed });
  ctx.save();
  for (const col of [{ x: -r * 0.36, h: r * 0.88 }, { x: 0, h: r * 1.18 }, { x: r * 0.36, h: r * 0.94 }]) {
    // Fluted weathered marble column stalk
    ctx.fillStyle = '#6f8f86';
    ctx.strokeStyle = '#1e322d';
    ctx.lineWidth = 1.1;
    ctx.fillRect(col.x - r * 0.13, baseY - col.h, r * 0.26, col.h - r * 0.08);
    ctx.strokeRect(col.x - r * 0.13, baseY - col.h, r * 0.26, col.h - r * 0.08);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(col.x - r * 0.16, baseY - col.h);
    ctx.lineTo(col.x + r * 0.16, baseY - col.h);
    ctx.stroke();

    // Waving emerald anemone tendrils crowning each pillar
    for (let t = -2; t <= 2; t++) {
      const sw = motion.reduced ? 0 : Math.sin(motion.t * 1.5 + t + col.x) * r * 0.08;
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = Math.max(1.8, r * 0.055);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(col.x + t * r * 0.05, baseY - col.h);
      ctx.quadraticCurveTo(col.x + t * r * 0.10, baseY - col.h - r * 0.24, col.x + t * r * 0.13 + sw, baseY - col.h - r * 0.42);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// =========================================================================
// SEA 5 — DIVINE AETHER SEA
// =========================================================================
function drawAetherSkyLilies(ctx, r, motion, seed) {
  const baseY = r * 0.72;
  ctx.save();
  ctx.lineCap = 'round';
  const lilies = [
    { x: -r * 0.42, h: r * 1.16, s: 0.78, p: 0.4 },
    { x: r * 0.40,  h: r * 1.12, s: 0.80, p: 2.1 },
    { x: 0,         h: r * 1.48, s: 1.0,  p: 1.2 },
  ];
  for (const li of lilies) {
    const sw = motion.reduced ? 0 : Math.sin(motion.t + li.p) * r * 0.16;
    const cx = li.x + sw;
    const cy = baseY - li.h;
    // Gossamer silver-lilac stem
    ctx.strokeStyle = '#c4b5fd';
    ctx.lineWidth = Math.max(1.5, r * 0.045);
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.quadraticCurveTo(li.x * 0.6, baseY - li.h * 0.45, cx, cy + r * 0.14);
    ctx.stroke();
    // Buoyant pearlescent lily trumpet blossom
    const bg = ctx.createLinearGradient(cx, cy - r * 0.26 * li.s, cx, cy + r * 0.22 * li.s);
    bg.addColorStop(0, '#fdf4ff');
    bg.addColorStop(0.55, '#e879f9');
    bg.addColorStop(1, '#7e22ce');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#f5d0fe';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy + r * 0.18 * li.s);
    ctx.bezierCurveTo(cx - r * 0.34 * li.s, cy + r * 0.06 * li.s, cx - r * 0.38 * li.s, cy - r * 0.24 * li.s, cx - r * 0.16 * li.s, cy - r * 0.28 * li.s);
    ctx.quadraticCurveTo(cx, cy - r * 0.14 * li.s, cx + r * 0.16 * li.s, cy - r * 0.28 * li.s);
    ctx.bezierCurveTo(cx + r * 0.38 * li.s, cy - r * 0.24 * li.s, cx + r * 0.34 * li.s, cy + r * 0.06 * li.s, cx, cy + r * 0.18 * li.s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glowing golden stamen
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.06 * li.s, r * 0.065 * li.s, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawAetherFeatherStar(ctx, r, motion, seed) {
  const baseY = r * 0.72;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const sw = motion.reduced ? 0 : Math.sin(motion.t * 1.2 + i * 0.9) * r * 0.16;
    const len = r * (1.52 - Math.abs(i) * 0.16);
    const tipX = i * r * 0.34 + sw;
    const tipY = baseY - len;
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = Math.max(1.8, r * 0.052);
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.quadraticCurveTo(i * r * 0.16, baseY - len * 0.55, tipX, tipY);
    ctx.stroke();
    // Fine plumed pinnules radiating like celestial feathers
    ctx.strokeStyle = 'rgba(245, 208, 254, 0.72)';
    ctx.lineWidth = 0.9;
    for (let k = 1; k <= 6; k++) {
      const u = k / 7;
      const px = i * r * 0.34 * u + sw * u * u;
      const py = baseY - len * u;
      const pLen = r * (0.16 - u * 0.06);
      ctx.beginPath();
      ctx.moveTo(px - pLen, py - pLen * 0.45);
      ctx.lineTo(px, py);
      ctx.lineTo(px + pLen, py - pLen * 0.45);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// =========================================================================
// SEA 6 — HELLFIRE ABYSS
// =========================================================================
function drawMagmaObsidianCoral(ctx, r, motion, seed) {
  const baseY = r * 0.74;
  drawRootedBase(ctx, { type: 'vent', x: 0, y: baseY, width: r * 1.46, height: r * 0.36, light: '#44403c', mid: '#292524', dark: '#0c0a09', accent: '#f97316', seed });
  const glow = motion.reduced ? 0.75 : 0.65 + motion.pulse * 0.35;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'miter';
  const limbs = [
    [[-0.14, -0.10], [-0.46, -0.58], [-0.62, -1.18]],
    [[0.14, -0.10],  [0.48, -0.54],  [0.60, -1.14]],
    [[0, -0.12],     [0.04, -0.80],  [-0.04, -1.50]],
  ];
  for (const [p0, p1, p2] of limbs) {
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = Math.max(5.2, r * 0.16);
    ctx.beginPath();
    ctx.moveTo(p0[0] * r, baseY + p0[1] * r);
    ctx.lineTo(p1[0] * r, baseY + p1[1] * r);
    ctx.lineTo(p2[0] * r, baseY + p2[1] * r);
    ctx.stroke();
    // Glowing molten magma fissure cracked inside the obsidian
    ctx.strokeStyle = `rgba(251, 146, 60, ${glow.toFixed(2)})`;
    ctx.lineWidth = Math.max(1.5, r * 0.046);
    ctx.stroke();
    // Incandescent cinder bud at limb tip
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(p2[0] * r, baseY + p2[1] * r, r * 0.085, 0, TAU);
    ctx.fill();
  }
  drawCupSpore(ctx, 0, baseY - r * 1.50, motion.t, seed, motion.reduced, '#fb923c', 18);
  ctx.restore();
}

function drawMagmaLanternBrambles(ctx, r, motion, seed) {
  const baseY = r * 0.74;
  drawRootedBase(ctx, { type: 'vent', x: 0, y: baseY, width: r * 1.4, height: r * 0.34, light: '#3f3f46', mid: '#18181b', dark: '#09090b', accent: '#ef4444', seed });
  ctx.save();
  for (const b of [{ dx: -0.48, h: 1.18, p: 0.3 }, { dx: 0.02, h: 1.48, p: 1.6 }, { dx: 0.46, h: 1.14, p: 2.8 }]) {
    const sw = motion.reduced ? 0 : Math.sin(motion.t * 1.2 + b.p) * r * 0.11;
    const tipX = b.dx * r + sw;
    const tipY = baseY - b.h * r;
    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = Math.max(2.6, r * 0.082);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, baseY - r * 0.08);
    ctx.bezierCurveTo(b.dx * r * 0.3, baseY - b.h * r * 0.7, b.dx * r * 0.95, baseY - b.h * r * 1.05, tipX, tipY + r * 0.14);
    ctx.stroke();
    // Hanging glowing ember-lantern pod
    ctx.fillStyle = '#ea580c';
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(tipX, tipY + r * 0.24, r * 0.12, r * 0.16, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(tipX, tipY + r * 0.24, r * 0.055, r * 0.09, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// =========================================================================
// SEA 7 — ETERNAL HORIZON
// =========================================================================
function drawVoidSundialLilies(ctx, r, motion, seed) {
  const baseY = r * 0.74;
  drawRootedBase(ctx, { type: 'crack', x: 0, y: baseY, width: r * 1.44, height: r * 0.30, light: '#6366f1', mid: '#312e81', dark: '#0b0a1f', accent: '#e0e7ff', seed });
  ctx.save();
  for (const s of [{ x: -r * 0.36, h: r * 1.18, p: 0.5 }, { x: 0.04 * r, h: r * 1.54, p: 1.7 }, { x: r * 0.40, h: r * 1.12, p: 2.9 }]) {
    const sw = motion.reduced ? 0 : Math.sin(motion.t + s.p) * r * 0.12;
    const cx = s.x + sw;
    const cy = baseY - s.h;
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = Math.max(2.0, r * 0.062);
    ctx.beginPath();
    ctx.moveTo(s.x * 0.4, baseY - r * 0.06);
    ctx.quadraticCurveTo(s.x * 0.8, baseY - s.h * 0.55, cx, cy);
    ctx.stroke();
    // Concentric chronal time-ring crown + starburst petals
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.22, 0, TAU);
    ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const a = k * (TAU / 6) + (motion.reduced ? 0 : motion.t * 0.35);
      ctx.fillStyle = k % 2 ? '#a5b4fc' : '#c084fc';
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * r * 0.16, cy + Math.sin(a) * r * 0.16, r * 0.11, r * 0.05, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.06, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawVoidAstrolabeFern(ctx, r, motion, seed) {
  const baseY = r * 0.74;
  drawRootedBase(ctx, { type: 'crack', x: 0, y: baseY, width: r * 1.36, height: r * 0.28, light: '#4f46e5', mid: '#1e1b4b', dark: '#09091a', accent: '#c4b5fd', seed });
  ctx.save();
  const drawPass = (tOff, ghost) => {
    ctx.save();
    if (ghost) ctx.globalAlpha *= 0.26;
    const sw = motion.reduced ? 0 : Math.sin(motion.t + tOff) * r * 0.16;
    for (const side of [-1, 1]) {
      ctx.strokeStyle = ghost ? '#c4b5fd' : '#818cf8';
      ctx.lineWidth = Math.max(2.0, r * 0.065);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, baseY - r * 0.08);
      ctx.bezierCurveTo(side * r * 0.56, baseY - r * 0.45, side * r * 0.72 + sw, baseY - r * 1.24, side * r * 0.22 + sw, baseY - r * 1.46);
      ctx.stroke();
      // Astrolabe crescent ring suspended at tip
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(side * r * 0.22 + sw, baseY - r * 1.46, r * 0.12, 0.4, TAU - 0.8);
      ctx.stroke();
    }
    ctx.restore();
  };
  drawPass(-0.55, true);
  drawPass(0, false);
  ctx.restore();
}

export function drawFloraVariant(ctx, id, variant, r, motion, seed) {
  if (variant === 0) return false;
  switch (id) {
    case 'tangled_kelp':
      if (variant === 1) drawShoalsSeaFan(ctx, r, motion, seed);
      else drawShoalsSeagrassAnemone(ctx, r, motion, seed);
      return true;
    case 'spore_flora':
      if (variant === 1) drawTrenchLanternCaps(ctx, r, motion, seed);
      else drawTrenchTubeSponges(ctx, r, motion, seed);
      return true;
    case 'astral_stardust_weed':
      if (variant === 1) drawAstralPrismFern(ctx, r, motion, seed);
      else drawAstralGeodeLotus(ctx, r, motion, seed);
      return true;
    case 'grasping_coral':
      if (variant === 1) drawAtlantisStaghorn(ctx, r, motion, seed);
      else drawAtlantisMarbleAnemone(ctx, r, motion, seed);
      return true;
    case 'siphonophore_web':
      if (variant === 1) drawAetherSkyLilies(ctx, r, motion, seed);
      else drawAetherFeatherStar(ctx, r, motion, seed);
      return true;
    case 'magma_vent_weed':
      if (variant === 1) drawMagmaObsidianCoral(ctx, r, motion, seed);
      else drawMagmaLanternBrambles(ctx, r, motion, seed);
      return true;
    case 'chronal_tendril':
      if (variant === 1) drawVoidSundialLilies(ctx, r, motion, seed);
      else drawVoidAstrolabeFern(ctx, r, motion, seed);
      return true;
    default:
      return false;
  }
}
