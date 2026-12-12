// FloraHelpers.js — Shared organic drawing primitives for underwater flora across all realms.
// Keeps vector style crisp, zero shadowBlur, rooted substrates, holdfast-anchored sway, and reduced-motion freeze.

export const TAU = Math.PI * 2;

export function isFloraReducedMotion(override = null) {
  if (typeof override === 'boolean') return override;
  return !!globalThis.__starlightSettings?.reducedMotion;
}

/**
 * Computes per-plant staggered motion from an independent phase and speed.
 * Returns a quiet resting pose (sway = 0, pulse = 0) whenever reduced motion is enabled.
 */
export function floraMotionPhase(timer = 0, { phase = 0, speed = 1, reducedMotion = null } = {}) {
  const reduced = isFloraReducedMotion(reducedMotion);
  if (reduced) {
    return { reduced: true, t: 0, sway: 0, sway2: 0, pulse: 0 };
  }
  const t = (Number.isFinite(timer) ? timer : 0) * speed + phase;
  return {
    reduced: false,
    t,
    sway: Math.sin(t),
    sway2: Math.sin(t * 1.43 + 1.15),
    pulse: 0.5 + 0.5 * Math.sin(t * 1.65 + 0.4),
  };
}

/**
 * Draws an anchored substrate beneath or behind a plant so no organism floats in open water.
 * Types: 'rock', 'silt', 'crust', 'vent', 'crack', 'ledge'
 */
export function drawRootedBase(ctx, {
  type = 'rock',
  x = 0,
  y = 0,
  width = 40,
  height = 14,
  light = '#64748b',
  mid = '#3b4a59',
  dark = '#18222e',
  accent = null,
  holdfast = null,
  seed = 0,
} = {}) {
  ctx.save();
  ctx.translate(x, y);
  const hw = width * 0.5;
  const h = height;
  const skew = Math.sin(seed * 3.1) * hw * 0.12;

  if (type === 'rock') {
    const grad = ctx.createLinearGradient(-hw, -h, hw, h * 0.65);
    grad.addColorStop(0, light);
    grad.addColorStop(0.55, mid);
    grad.addColorStop(1, dark);
    ctx.fillStyle = grad;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1.25;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-hw, h * 0.35);
    ctx.lineTo(-hw * 0.82, -h * 0.28);
    ctx.lineTo(-hw * 0.34 + skew, -h * 0.68);
    ctx.lineTo(hw * 0.24 + skew * 0.5, -h * 0.62);
    ctx.lineTo(hw * 0.78, -h * 0.22);
    ctx.lineTo(hw, h * 0.36);
    ctx.quadraticCurveTo(0, h * 0.68, -hw, h * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle sunlit upper bevel ridge
    ctx.fillStyle = `${light}55`;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.72, -h * 0.2);
    ctx.lineTo(-hw * 0.32 + skew, -h * 0.6);
    ctx.lineTo(hw * 0.22 + skew * 0.5, -h * 0.54);
    ctx.lineTo(hw * 0.12, -h * 0.12);
    ctx.lineTo(-hw * 0.45, -h * 0.05);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'silt') {
    const grad = ctx.createLinearGradient(0, -h * 0.7, 0, h * 0.75);
    grad.addColorStop(0, light);
    grad.addColorStop(0.5, mid);
    grad.addColorStop(1, dark);
    ctx.fillStyle = grad;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-hw * 1.05, h * 0.38);
    ctx.quadraticCurveTo(-hw * 0.42 + skew, -h * 0.65, 0, -h * 0.45);
    ctx.quadraticCurveTo(hw * 0.52, -h * 0.62, hw * 1.05, h * 0.38);
    ctx.quadraticCurveTo(0, h * 0.7, -hw * 1.05, h * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Small anchored anchor-pebble tucked into the silt
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(-hw * 0.28, h * 0.08, hw * 0.22, h * 0.24, -0.15, 0, TAU);
    ctx.fill();
  } else if (type === 'crust') {
    // Dark fractured mineral crust with jagged crystalline shelf facets
    const grad = ctx.createLinearGradient(-hw, -h, hw, h * 0.7);
    grad.addColorStop(0, mid);
    grad.addColorStop(0.55, dark);
    grad.addColorStop(1, '#090b1a');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#090b1a';
    ctx.lineWidth = 1.3;
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(-hw * 1.04, h * 0.38);
    ctx.lineTo(-hw * 0.78, -h * 0.44);
    ctx.lineTo(-hw * 0.38, -h * 0.24);
    ctx.lineTo(-hw * 0.08 + skew, -h * 0.82);
    ctx.lineTo(hw * 0.26, -h * 0.36);
    ctx.lineTo(hw * 0.68, -h * 0.56);
    ctx.lineTo(hw * 1.02, h * 0.34);
    ctx.lineTo(hw * 0.48, h * 0.66);
    ctx.lineTo(-hw * 0.52, h * 0.64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (accent) {
      ctx.strokeStyle = `${accent}70`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.48, h * 0.14);
      ctx.lineTo(-hw * 0.08 + skew, -h * 0.48);
      ctx.lineTo(hw * 0.42, h * 0.04);
      ctx.stroke();
    }
  } else if (type === 'vent') {
    // Blackened basalt hydrothermal mound with recessed warm fissure
    const grad = ctx.createLinearGradient(-hw, -h, hw, h * 0.7);
    grad.addColorStop(0, mid);
    grad.addColorStop(0.5, dark);
    grad.addColorStop(1, '#0c0808');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#0c0808';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(-hw * 1.05, h * 0.45);
    ctx.lineTo(-hw * 0.72, -h * 0.18);
    ctx.lineTo(-hw * 0.36, -h * 0.78);
    ctx.lineTo(-hw * 0.14, -h * 0.55);
    ctx.lineTo(hw * 0.16, -h * 0.58);
    ctx.lineTo(hw * 0.38, -h * 0.76);
    ctx.lineTo(hw * 0.76, -h * 0.12);
    ctx.lineTo(hw * 1.05, h * 0.46);
    ctx.quadraticCurveTo(0, h * 0.72, -hw * 1.05, h * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (accent) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.16, -h * 0.48);
      ctx.lineTo(-hw * 0.03, -h * 0.04);
      ctx.lineTo(hw * 0.18, h * 0.22);
      ctx.stroke();
    }
  } else if (type === 'crack') {
    // Fractured craggy seabed slabs split open by a dark temporal cleft
    const grad = ctx.createLinearGradient(-hw, -h * 0.7, hw, h * 0.7);
    grad.addColorStop(0, mid);
    grad.addColorStop(0.6, dark);
    grad.addColorStop(1, '#090714');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#090714';
    ctx.lineWidth = 1.25;
    // Left craggy rock slab
    ctx.beginPath();
    ctx.moveTo(-hw * 1.08, h * 0.38);
    ctx.lineTo(-hw * 0.92, -h * 0.14);
    ctx.lineTo(-hw * 0.62, -h * 0.56);
    ctx.lineTo(-hw * 0.22, -h * 0.38);
    ctx.lineTo(-hw * 0.11, h * 0.50);
    ctx.quadraticCurveTo(-hw * 0.6, h * 0.62, -hw * 1.08, h * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right craggy rock slab
    ctx.beginPath();
    ctx.moveTo(hw * 0.11, h * 0.50);
    ctx.lineTo(hw * 0.22, -h * 0.42);
    ctx.lineTo(hw * 0.58, -h * 0.60);
    ctx.lineTo(hw * 0.94, -h * 0.12);
    ctx.lineTo(hw * 1.08, h * 0.40);
    ctx.quadraticCurveTo(hw * 0.6, h * 0.64, hw * 0.11, h * 0.50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Deep fissure slot between slabs
    ctx.fillStyle = '#05040d';
    ctx.beginPath();
    ctx.moveTo(-hw * 0.24, -h * 0.38);
    ctx.lineTo(hw * 0.24, -h * 0.40);
    ctx.lineTo(hw * 0.13, h * 0.52);
    ctx.lineTo(-hw * 0.13, h * 0.52);
    ctx.closePath();
    ctx.fill();
    if (accent) {
      ctx.strokeStyle = `${accent}77`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.20, -h * 0.36);
      ctx.lineTo(-hw * 0.09, h * 0.34);
      ctx.moveTo(hw * 0.20, -h * 0.38);
      ctx.lineTo(hw * 0.09, h * 0.34);
      ctx.stroke();
    }
  } else if (type === 'ledge') {
    // Steep trench rock wall or shelf backing for attached background shelves/tendrils
    const grad = ctx.createLinearGradient(-hw, -h, hw, h);
    grad.addColorStop(0, light);
    grad.addColorStop(0.5, mid);
    grad.addColorStop(1, dark);
    ctx.fillStyle = grad;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.72, h * 0.52);
    ctx.lineTo(-hw * 0.86, -h * 0.12);
    ctx.lineTo(-hw * 0.62, -h * 0.82);
    ctx.lineTo(hw * 0.14 + skew, -h * 0.96);
    ctx.lineTo(hw * 0.76, -h * 0.42);
    ctx.lineTo(hw * 0.88, h * 0.36);
    ctx.quadraticCurveTo(0, h * 0.68, -hw * 0.72, h * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Vertical strata fissure line
    ctx.strokeStyle = `${light}38`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.24, -h * 0.72);
    ctx.lineTo(-hw * 0.14, h * 0.28);
    ctx.moveTo(hw * 0.26, -h * 0.52);
    ctx.lineTo(hw * 0.32, h * 0.32);
    ctx.stroke();
  }

  // Optional holdfast root tendrils clasping down over the anchor rock
  if (holdfast) {
    const count = holdfast.count || 5;
    const hfDark = holdfast.dark || '#243018';
    const hfLight = holdfast.light || '#4b612e';
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const f = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      const sx = f * hw * 0.28;
      const sy = -h * 0.46;
      const cx = f * hw * 0.64;
      const cy = -h * 0.18 + Math.abs(f) * h * 0.15;
      const ex = f * hw * 0.88;
      const ey = h * (0.28 + (1 - Math.abs(f)) * 0.22);
      // Subtle contact shadow on stone beneath root
      ctx.strokeStyle = 'rgba(4, 10, 14, 0.35)';
      ctx.lineWidth = Math.max(2.2, holdfast.width || 2.8) + 1.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy + 1.2);
      ctx.quadraticCurveTo(cx, cy + 1.4, ex, ey + 1.2);
      ctx.stroke();
      // Main gnarled hapteron gripping the stone
      ctx.strokeStyle = hfDark;
      ctx.lineWidth = Math.max(2.0, holdfast.width || 2.6);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.stroke();
      ctx.strokeStyle = hfLight;
      ctx.lineWidth = Math.max(0.85, (holdfast.width || 2.6) * 0.42);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Draws a tapered botanical blade anchored strictly at (baseX, baseY) that bends progressively
 * from the holdfast toward the tip. Supports organic ruffled edges, razor sawtooth serrations,
 * and a pale central midrib. Returns a centerline evaluator sample(u) for attached features.
 */
export function drawTaperedBlade(ctx, {
  baseX = 0,
  baseY = 0,
  height = 48,
  baseWidth = 7,
  lean = 0,
  sway = 0,
  sway2 = 0,
  segments = 12,
  ruffleAmp = 0,
  ruffleFreq = 4.5,
  rufflePhase = 0,
  serration = 0,
  fillStyle = '#5a7a30',
  strokeStyle = '#2d4018',
  lineWidth = 1.0,
  midribColor = null,
  midribWidth = 0.9,
  serrationHighlight = null,
} = {}) {
  const sample = (u) => {
    const bend = u * u * 0.65 + Math.pow(u, 1.55) * 0.35;
    const x = baseX + lean * height * Math.pow(u, 1.15) + sway * bend + sway2 * Math.sin(u * Math.PI) * 0.35;
    const y = baseY - height * u;
    return { x, y };
  };

  const leftPts = [];
  const rightPts = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const c = sample(u);
    // Natural kelp/blade taper: sturdy stem neck at u=0, widest around u=0.22..0.38, fine taper to 0 at u=1
    const baseNeck = 0.34 + 0.66 * Math.sin(Math.min(1, u * 1.45) * Math.PI * 0.5);
    const tipTaper = Math.pow(Math.max(0, 1 - u), 0.78);
    let halfW = baseWidth * baseNeck * tipTaper;

    let leftOff = 0;
    let rightOff = 0;
    let toothDrop = 0;
    if (serration > 0 && i > 0 && i < segments) {
      const isTooth = i % 2 === 1;
      const mult = isTooth ? 1 + serration : 1 - serration * 0.42;
      halfW *= mult;
      if (isTooth) toothDrop = -height * 0.036;
    } else if (ruffleAmp > 0 && i > 0 && i < segments) {
      const env = Math.sin(u * Math.PI);
      leftOff = Math.sin(u * ruffleFreq * Math.PI + rufflePhase) * ruffleAmp * env;
      rightOff = Math.sin(u * ruffleFreq * Math.PI + rufflePhase + 1.9) * ruffleAmp * env;
    }

    leftPts.push({ x: c.x - Math.max(0.4, halfW + leftOff), y: c.y + toothDrop });
    rightPts.push({ x: c.x + Math.max(0.4, halfW + rightOff), y: c.y + toothDrop });
  }
  const tip = sample(1);

  ctx.save();
  ctx.lineJoin = serration > 0 ? 'miter' : 'round';
  ctx.fillStyle = fillStyle;
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;

  ctx.beginPath();
  ctx.moveTo(leftPts[0].x, leftPts[0].y);
  if (serration > 0) {
    for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
    ctx.lineTo(tip.x, tip.y);
    for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
  } else {
    for (let i = 1; i < leftPts.length; i++) {
      const prev = leftPts[i - 1], cur = leftPts[i];
      ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + cur.x) * 0.5, (prev.y + cur.y) * 0.5);
    }
    ctx.lineTo(tip.x, tip.y);
    for (let i = rightPts.length - 1; i >= 1; i--) {
      const cur = rightPts[i], prev = rightPts[i - 1];
      ctx.quadraticCurveTo(cur.x, cur.y, (cur.x + prev.x) * 0.5, (cur.y + prev.y) * 0.5);
    }
    ctx.lineTo(rightPts[0].x, rightPts[0].y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (serration > 0 && serrationHighlight) {
    ctx.strokeStyle = serrationHighlight;
    ctx.lineWidth = Math.max(0.8, lineWidth * 0.75);
    ctx.beginPath();
    for (let i = 1; i < leftPts.length; i += 2) {
      const prev = leftPts[i - 1], tooth = leftPts[i];
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(tooth.x, tooth.y);
      const rPrev = rightPts[i - 1], rTooth = rightPts[i];
      ctx.moveTo(rPrev.x, rPrev.y);
      ctx.lineTo(rTooth.x, rTooth.y);
    }
    ctx.stroke();
  }

  if (midribColor) {
    ctx.strokeStyle = midribColor;
    ctx.lineWidth = midribWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const ribSteps = 8;
    for (let i = 0; i <= ribSteps; i++) {
      const p = sample((i / ribSteps) * 0.86);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  ctx.restore();
  return sample;
}
