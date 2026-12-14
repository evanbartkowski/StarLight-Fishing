// InteractiveFlora.js — Realm-specific reactive plant life.
// 'slow' flora (kelp/vines/webs) cuts reel speed; 'slip' flora (spores/coral/vent weed) can shake a hooked fish loose.
import { TAU, floraMotionPhase, drawRootedBase, drawTaperedBlade } from '../rendering/FloraHelpers.js';
import { drawFloraVariant } from './FloraVariants.js';

export const FLORA_TYPES = {
  1: { id: 'tangled_kelp', name: 'Tangled Canopy Kelp', kind: 'kelp', color: '#5f7d32', stalkColor: '#37481c', tipColor: '#d0d98f', effect: 'slow', slowFactor: 0.45, minDepth: 35, maxDepth: 3000, radius: 36 },
  2: { id: 'spore_flora', name: 'Bioluminescent Spore Coral', kind: 'trench_fan', color: '#6b3fa0', stalkColor: '#371d5c', tipColor: '#a8f0ea', effect: 'slip', slipChance: 0.35, minDepth: 25, maxDepth: 3000, radius: 32 },
  3: { id: 'astral_stardust_weed', name: 'Astral Crystal Bloom', kind: 'crystal', color: '#6366f1', stalkColor: '#3730a3', tipColor: '#dbe4ff', effect: 'slow', slowFactor: 0.4, minDepth: 40, maxDepth: 3000, radius: 38 },
  4: { id: 'grasping_coral', name: 'Atlantean Grasping Coral', kind: 'atlantis_coral', color: '#839b92', stalkColor: '#485f59', tipColor: '#52dba9', effect: 'slip', slipChance: 0.4, minDepth: 60, maxDepth: 3000, radius: 35 },
  5: { id: 'siphonophore_web', name: 'Aetherial Siphonophore Web', kind: 'siphonophore', color: '#dfaaee', stalkColor: '#7d5699', tipColor: '#f7ecff', effect: 'slow', slowFactor: 0.35, minDepth: 100, maxDepth: 3000, radius: 42 },
  6: { id: 'magma_vent_weed', name: 'Smoldering Vent Weed', kind: 'vent_weed', color: '#2b2224', stalkColor: '#171213', tipColor: '#fb923c', effect: 'slip', slipChance: 0.45, minDepth: 150, maxDepth: 3000, radius: 36 },
  7: { id: 'chronal_tendril', name: 'Temporal Stasis Vines', kind: 'tendril', color: '#5a56ad', stalkColor: '#2a2661', tipColor: '#d7ddff', effect: 'slow', slowFactor: 0.3, minDepth: 200, maxDepth: 3000, radius: 44 },
};

// Shared helper to sample a quadratic Bezier at parameter u in [0, 1]
function quadPt(x0, y0, cx, cy, x1, y1, u) {
  const m = 1 - u;
  return { x: m * m * x0 + 2 * m * u * cx + u * u * x1, y: m * m * y0 + 2 * m * u * cy + u * u * y1 };
}

// Draws a closed pointed floral bud anchored at (x, y) rotated along angle
function drawClosedBud(ctx, x, y, size, angle, sepalColor, budColor, rimColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Inner pale pointed bud
  ctx.fillStyle = budColor;
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, -size * 1.35);
  ctx.bezierCurveTo(size * 0.62, -size * 0.55, size * 0.46, size * 0.32, 0, size * 0.45);
  ctx.bezierCurveTo(-size * 0.46, size * 0.32, -size * 0.62, -size * 0.55, 0, -size * 1.35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Folded overlapping outer sepals hugging the lower bud
  ctx.fillStyle = sepalColor;
  ctx.beginPath();
  ctx.moveTo(-size * 0.52, -size * 0.12);
  ctx.quadraticCurveTo(-size * 0.18, -size * 0.65, 0, -size * 0.35);
  ctx.quadraticCurveTo(size * 0.18, -size * 0.65, size * 0.52, -size * 0.12);
  ctx.quadraticCurveTo(size * 0.36, size * 0.45, 0, size * 0.55);
  ctx.quadraticCurveTo(-size * 0.36, size * 0.45, -size * 0.52, -size * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Draws a tiny spore rising directly out of an open cup mouth (frozen inside the cup when reducedMotion is on)
function drawCupSpore(ctx, cupX, cupY, t, seed, reduced, color, rise = 16) {
  const cycle = reduced ? 0 : (((t * 0.38 + seed) % 1) + 1) % 1;
  const sx = cupX + (reduced ? 0 : Math.sin(cycle * Math.PI * 2 + seed * 3) * 3.2);
  const sy = cupY - 1.5 - cycle * rise;
  const alpha = reduced ? 0.72 : Math.sin(cycle * Math.PI) * 0.85;
  if (alpha <= 0.04) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(sx, sy, 1.55, 2.0, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// 1. Dawnkissed Shores — Warm olive canopy kelp anchored directly by organic branched holdfasts (no stone rock base)
function drawShoalsKelp(ctx, r, motion, seed) {
  const baseY = r * 0.72;
  const bladeCount = 5 + (Math.floor(seed * 7) % 2); // 5 or 6 blades
  const defs = [
    { bx: -r * 0.30, h: r * 1.18, w: r * 0.19, lean: -0.44, phase: 0.4, front: false, shade: 0 },
    { bx: r * 0.28,  h: r * 1.14, w: r * 0.19, lean: 0.42,  phase: 1.9, front: false, shade: 0 },
    { bx: -r * 0.15, h: r * 1.48, w: r * 0.22, lean: -0.20, phase: 1.1, front: false, shade: 1 },
    { bx: r * 0.14,  h: r * 1.42, w: r * 0.21, lean: 0.22,  phase: 2.7, front: false, shade: 1 },
    { bx: 0.02 * r,  h: r * 1.66, w: r * 0.24, lean: -0.05, phase: 0.0, front: true,  shade: 2 },
    { bx: -r * 0.05, h: r * 1.05, w: r * 0.17, lean: 0.28,  phase: 3.4, front: true,  shade: 2 },
  ].slice(0, bladeCount);

  const drawBlade = (d, idx) => {
    const localSway = motion.reduced ? 0 : Math.sin(motion.t + d.phase) * r * 0.26;
    const localSway2 = motion.reduced ? 0 : Math.cos(motion.t * 1.35 + d.phase) * r * 0.11;
    const anchorY = baseY - r * 0.15;
    const grad = ctx.createLinearGradient(d.bx, anchorY, d.bx + localSway, anchorY - d.h);
    if (d.shade === 0) {
      grad.addColorStop(0, '#2e3e19'); grad.addColorStop(0.55, '#465e23'); grad.addColorStop(1, '#667f34');
    } else if (d.shade === 1) {
      grad.addColorStop(0, '#3a4e1e'); grad.addColorStop(0.5, '#5f7b2e'); grad.addColorStop(1, '#8ca648');
    } else {
      grad.addColorStop(0, '#465b23'); grad.addColorStop(0.52, '#75923a'); grad.addColorStop(1, '#aab95d');
    }
    const sample = drawTaperedBlade(ctx, {
      baseX: d.bx,
      baseY: anchorY,
      height: d.h,
      baseWidth: d.w,
      lean: d.lean,
      sway: localSway,
      sway2: localSway2,
      segments: 14,
      ruffleAmp: r * 0.068,
      ruffleFreq: 5.0 + (idx % 2),
      rufflePhase: d.phase * 1.7 + seed,
      fillStyle: grad,
      strokeStyle: '#283615',
      lineWidth: 0.95,
      midribColor: d.front ? '#e2e6aa' : '#c6cf8d99',
      midribWidth: d.front ? 1.15 : 0.85,
    });
    // Small attached pear-shaped gas bladder nestled near the lower stipe of two blades
    if (idx === 1 || idx === 4) {
      const p = sample(0.22);
      const dir = idx === 1 ? 1 : -1;
      ctx.save();
      ctx.fillStyle = '#9db352';
      ctx.strokeStyle = '#33441a';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(p.x + dir * d.w * 0.56, p.y, r * 0.075, r * 0.105, dir * 0.42, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  };

  // Back blades
  defs.forEach((d, idx) => { if (!d.front) drawBlade(d, idx); });

  // Branched organic holdfast root fibers clasping directly beneath the stipe bundle (no stone base)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const roots = [
    [[-r * 0.08, baseY - r * 0.14], [-r * 0.34, baseY - r * 0.03], [-r * 0.56, baseY + r * 0.09]],
    [[-r * 0.05, baseY - r * 0.13], [-r * 0.22, baseY + r * 0.02], [-r * 0.31, baseY + r * 0.16]],
    [[0,         baseY - r * 0.12], [-r * 0.02, baseY + r * 0.04], [r * 0.04,  baseY + r * 0.18]],
    [[r * 0.06,  baseY - r * 0.13], [r * 0.23,  baseY + r * 0.02], [r * 0.33,  baseY + r * 0.15]],
    [[r * 0.09,  baseY - r * 0.14], [r * 0.36,  baseY - r * 0.02], [r * 0.54,  baseY + r * 0.08]],
  ];
  for (const [p0, p1, p2] of roots) {
    ctx.strokeStyle = '#243111';
    ctx.lineWidth = Math.max(2.2, r * 0.078);
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]);
    ctx.stroke();
    ctx.strokeStyle = '#627c2e';
    ctx.lineWidth = Math.max(0.9, r * 0.03);
    ctx.stroke();
  }
  ctx.fillStyle = '#334419';
  ctx.strokeStyle = '#1f2b0e';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, baseY - r * 0.14, r * 0.24, r * 0.08, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Prominent warm-olive foreground blade(s) overlapping across the center
  defs.forEach((d, idx) => { if (d.front) drawBlade(d, idx); });
}

// 2. Bioluminescent Expanse — Rooted gorgonian sea fan on a short trunk, reticulated ribs, attached cups & few lit polyps
function drawTrenchSporeFan(ctx, r, motion, seed) {
  const baseY = r * 0.78;
  drawRootedBase(ctx, {
    type: 'rock',
    x: 0,
    y: baseY,
    width: r * 1.35,
    height: r * 0.36,
    light: '#475570',
    mid: '#29334a',
    dark: '#121826',
    seed,
  });

  const sway = motion.reduced ? 0 : motion.sway * r * 0.16;
  const trunkTopX = sway * 0.22;
  const trunkTopY = baseY - r * 0.56;

  // Short sturdy forked coral trunk rising out of the trench rock
  const trunkGrad = ctx.createLinearGradient(-r * 0.18, baseY, r * 0.18, trunkTopY);
  trunkGrad.addColorStop(0, '#24143e');
  trunkGrad.addColorStop(0.55, '#4c267a');
  trunkGrad.addColorStop(1, '#6f3aa6');
  ctx.fillStyle = trunkGrad;
  ctx.strokeStyle = '#1b0e30';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-r * 0.19, baseY - r * 0.12);
  ctx.quadraticCurveTo(-r * 0.12, baseY - r * 0.36, trunkTopX - r * 0.11, trunkTopY);
  ctx.lineTo(trunkTopX + r * 0.11, trunkTopY);
  ctx.quadraticCurveTo(r * 0.12, baseY - r * 0.36, r * 0.19, baseY - r * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Asymmetric lacy sea-fan branches radiating from the trunk crown
  const branches = [
    { ang: -0.95, len: r * 0.92, ctrl: -0.35, lit: false, cup: true },
    { ang: -0.52, len: r * 1.18, ctrl: -0.18, lit: true,  cup: true },
    { ang: -0.10, len: r * 1.32, ctrl: -0.04, lit: false, cup: true },
    { ang: 0.34,  len: r * 1.24, ctrl: 0.15,  lit: true,  cup: true },
    { ang: 0.78,  len: r * 1.02, ctrl: 0.32,  lit: true,  cup: true },
    { ang: 1.08,  len: r * 0.78, ctrl: 0.42,  lit: false, cup: false },
  ];

  const tips = [];
  const midRing1 = [];
  const midRing2 = [];

  for (let i = 0; i < branches.length; i++) {
    const b = branches[i];
    const ex = trunkTopX + Math.sin(b.ang) * b.len + sway * (0.65 + (1 - Math.abs(b.ang) * 0.35) * 0.45);
    const ey = trunkTopY - Math.cos(b.ang) * b.len * 0.92;
    const cx = trunkTopX + Math.sin(b.ang + b.ctrl) * b.len * 0.56 + sway * 0.4;
    const cy = trunkTopY - Math.cos(b.ang + b.ctrl) * b.len * 0.52;
    tips.push({ x: ex, y: ey, lit: b.lit, cup: b.cup, idx: i });
    midRing1.push(quadPt(trunkTopX, trunkTopY, cx, cy, ex, ey, 0.42));
    midRing2.push(quadPt(trunkTopX, trunkTopY, cx, cy, ex, ey, 0.72));

    // Tapered primary rib
    ctx.strokeStyle = '#5c2d91';
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(trunkTopX, trunkTopY + 2);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();

    ctx.strokeStyle = '#8b57c4';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Small lateral fan sub-twigs
    const p1 = midRing1[i];
    const side = i % 2 === 0 ? -1 : 1;
    ctx.strokeStyle = '#6c3ca6';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p1.x + side * r * 0.22, p1.y - r * 0.16);
    ctx.stroke();
  }

  // Reticulated cross-webbing uniting the sea fan lattice
  ctx.strokeStyle = 'rgba(139, 92, 210, 0.55)';
  ctx.lineWidth = 0.95;
  for (const ring of [midRing1, midRing2]) {
    ctx.beginPath();
    ring.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  }

  // Attached polyp cups seated on branch tips; only select polyps gently lit, spores rising straight from cups
  const polypAlpha = motion.reduced ? 0.85 : 0.65 + 0.35 * motion.pulse;
  tips.forEach((tip, i) => {
    if (!tip.cup) return;
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.fillStyle = '#472175';
    ctx.strokeStyle = '#996ad6';
    ctx.lineWidth = 0.9;
    // Sculpted chalice cup
    ctx.beginPath();
    ctx.moveTo(-4.2, -3.2);
    ctx.quadraticCurveTo(-3.4, 2.8, 0, 3.4);
    ctx.quadraticCurveTo(3.4, 2.8, 4.2, -3.2);
    ctx.quadraticCurveTo(0, -1.2, -4.2, -3.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (tip.lit) {
      ctx.fillStyle = '#9bf4ec';
      ctx.globalAlpha = polypAlpha;
      ctx.beginPath();
      ctx.ellipse(0, -1.6, 2.2, 1.3, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // Only two open cups release rising spores (directly out of the cup, not orbiting!)
    if (i === 1 || i === 3) {
      drawCupSpore(ctx, tip.x, tip.y - 3, motion.t, seed + i * 0.47, motion.reduced, '#b5f7f0', r * 0.44);
    }
  });
}

// 3. Astral Shimmerfall — Dark mineral crust, faceted crystal stems, graduated thin crystal leaf plates, single tip glint
function drawAstralCrystalBloom(ctx, r, motion, seed) {
  const baseY = r * 0.78;
  drawRootedBase(ctx, {
    type: 'crust',
    x: 0,
    y: baseY,
    width: r * 1.46,
    height: r * 0.38,
    light: '#434a78',
    mid: '#262a4f',
    dark: '#13152e',
    accent: '#9aa8f5',
    seed,
  });

  // Small dark-embedded basal crystal spurs emerging straight out of the crust
  const spurs = [
    { x: -r * 0.42, y: baseY - r * 0.14, h: r * 0.34, w: r * 0.08, tilt: -0.52 },
    { x: r * 0.44,  y: baseY - r * 0.12, h: r * 0.30, w: r * 0.075, tilt: 0.48 },
  ];
  for (const sp of spurs) {
    ctx.save();
    ctx.translate(sp.x, sp.y);
    ctx.rotate(sp.tilt);
    ctx.fillStyle = '#383d82';
    ctx.strokeStyle = '#95a3f5';
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, -sp.h);
    ctx.lineTo(sp.w, -sp.h * 0.45);
    ctx.lineTo(sp.w * 0.75, 2);
    ctx.lineTo(-sp.w * 0.75, 2);
    ctx.lineTo(-sp.w, -sp.h * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const stems = [
    { bx: -r * 0.24, h: r * 1.18, lean: -0.22, phase: 1.2, plates: 4, main: false },
    { bx: r * 0.26,  h: r * 1.06, lean: 0.25,  phase: 2.5, plates: 3, main: false },
    { bx: -r * 0.02, h: r * 1.54, lean: 0.03,  phase: 0.0, plates: 5, main: true },
  ];

  let mainTip = null;
  for (const st of stems) {
    const localSway = motion.reduced ? 0 : Math.sin(motion.t * 0.9 + st.phase) * r * 0.12;
    const anchorY = baseY - r * 0.18;
    const tipX = st.bx + st.lean * st.h + localSway;
    const tipY = anchorY - st.h;
    const ctrlX = st.bx + st.lean * st.h * 0.45 + localSway * 0.4;
    const ctrlY = anchorY - st.h * 0.52;
    if (st.main) mainTip = { x: tipX, y: tipY };

    // Thin tapered faceted mineral stem (wider dark crystal collar at base, pointed crystalline growth tip)
    const stalkGrad = ctx.createLinearGradient(st.bx, anchorY, tipX, tipY);
    stalkGrad.addColorStop(0, '#222159');
    stalkGrad.addColorStop(0.55, '#545bc4');
    stalkGrad.addColorStop(1, '#c7d5ff');
    const baseW = st.main ? 3.8 : 2.9;
    ctx.fillStyle = stalkGrad;
    ctx.strokeStyle = '#1b1b47';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(st.bx - baseW, anchorY);
    ctx.quadraticCurveTo(ctrlX - baseW * 0.55, ctrlY, tipX - 1.1, tipY + 7);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(tipX + 1.1, tipY + 7);
    ctx.quadraticCurveTo(ctrlX + baseW * 0.55, ctrlY, st.bx + baseW, anchorY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thin plate-like crystal leaves along the stem, distinctly smaller toward the tip
    for (let k = 1; k <= st.plates; k++) {
      const u = 0.18 + (k / (st.plates + 0.6)) * 0.72;
      const pt = quadPt(st.bx, anchorY, ctrlX, ctrlY, tipX, tipY, u);
      const side = (k + (st.main ? 0 : 1)) % 2 === 0 ? 1 : -1;
      const taper = 1 - u * 0.64; // clearly shrinks toward the tip
      const plateLen = r * (st.main ? 0.36 : 0.28) * taper;
      const plateW = Math.max(1.8, plateLen * 0.24);

      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(side * (0.68 - u * 0.22) + localSway * 0.008);
      const pg = ctx.createLinearGradient(0, 0, side * plateLen, -plateLen * 0.5);
      pg.addColorStop(0, '#494fb5');
      pg.addColorStop(0.55, '#8c97f2');
      pg.addColorStop(1, '#e1e8ff');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#cad6ff';
      ctx.lineWidth = 0.75;
      // Thin asymmetric hexagonal crystalline blade plate (not a fat repeated diamond)
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(side * plateLen * 0.28, -plateW);
      ctx.lineTo(side * plateLen, -plateW * 0.45);
      ctx.lineTo(side * plateLen * 0.78, plateW * 0.52);
      ctx.lineTo(side * plateLen * 0.18, plateW * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Facet crease ridge
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(side * 1.5, 0);
      ctx.lineTo(side * plateLen * 0.85, -plateW * 0.2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Single crisp glint on the central crystal growth tip (no glow halos on every tip)
  if (mainTip) {
    const gl = motion.reduced ? 4.4 : 3.6 + motion.pulse * 2.2;
    ctx.save();
    ctx.translate(mainTip.x, mainTip.y);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-gl, 0); ctx.lineTo(gl, 0);
    ctx.moveTo(0, -gl * 1.25); ctx.lineTo(0, gl * 1.25);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 1.35, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

// 4. Forgotten Throne of Atlantis — Stone-fingered grasping coral rising from carved rock, linked by living green joints (no purple dots)
function drawAtlantisGraspingCoral(ctx, r, motion, seed) {
  const baseY = r * 0.78;
  drawRootedBase(ctx, {
    type: 'rock',
    x: 0,
    y: baseY,
    width: r * 1.44,
    height: r * 0.38,
    light: '#a4b3a8',
    mid: '#6f8279',
    dark: '#354540',
    seed,
  });

  // Sturdy calcified limestone trunk rising out of the Atlantean stone
  const trunkTopY = baseY - r * 0.46;
  const trunkGrad = ctx.createLinearGradient(-r * 0.24, baseY, r * 0.24, trunkTopY);
  trunkGrad.addColorStop(0, '#50635d');
  trunkGrad.addColorStop(0.5, '#8fa399');
  trunkGrad.addColorStop(1, '#b0c2b8');
  ctx.fillStyle = trunkGrad;
  ctx.strokeStyle = '#2d3d39';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-r * 0.26, baseY - r * 0.10);
  ctx.lineTo(-r * 0.21, trunkTopY);
  ctx.lineTo(r * 0.21, trunkTopY);
  ctx.lineTo(r * 0.26, baseY - r * 0.10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Five articulated calcified stone fingers bending subtly inward, connected by emerald living joints
  const fingers = [
    { bx: -r * 0.19, seg1Ang: -0.78, seg2Ang: -0.32, seg3Ang: 0.08,  len: r * 0.34, w: 4.5, phase: 0.4, cup: false },
    { bx: -r * 0.10, seg1Ang: -0.38, seg2Ang: -0.10, seg3Ang: 0.16,  len: r * 0.42, w: 5.0, phase: 1.3, cup: true },
    { bx: 0.0,       seg1Ang: -0.04, seg2Ang: 0.06,  seg3Ang: -0.06, len: r * 0.46, w: 5.4, phase: 2.1, cup: false },
    { bx: r * 0.11,  seg1Ang: 0.34,  seg2Ang: 0.10,  seg3Ang: -0.18, len: r * 0.41, w: 4.9, phase: 3.0, cup: true },
    { bx: r * 0.20,  seg1Ang: 0.72,  seg2Ang: 0.30,  seg3Ang: -0.10, len: r * 0.32, w: 4.3, phase: 3.9, cup: false },
  ];

  const drawStoneSegment = (x0, y0, x1, y1, w0, w1, cuppedTip = false) => {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const grad = ctx.createLinearGradient(x0 - nx * w0, y0 - ny * w0, x0 + nx * w0, y0 + ny * w0);
    grad.addColorStop(0, '#c2d1c6');
    grad.addColorStop(0.55, '#83988f');
    grad.addColorStop(1, '#475b55');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#2a3834';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(x0 + nx * w0, y0 + ny * w0);
    ctx.lineTo(x1 + nx * w1, y1 + ny * w1);
    if (cuppedTip) {
      // Recessed coral pore cup at tip
      ctx.quadraticCurveTo(x1 - dx * 0.12, y1 - dy * 0.12, x1 - nx * w1, y1 - ny * w1);
    } else {
      ctx.quadraticCurveTo(x1 + dx * 0.16, y1 + dy * 0.16, x1 - nx * w1, y1 - ny * w1);
    }
    ctx.lineTo(x0 - nx * w0, y0 - ny * w0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const drawGreenJoint = (jx, jy, jw, ang) => {
    ctx.save();
    ctx.translate(jx, jy);
    ctx.rotate(ang);
    ctx.fillStyle = '#22a878';
    ctx.strokeStyle = '#0e4d37';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.ellipse(0, 0, jw * 0.92, jw * 0.48, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7bf0c3';
    ctx.beginPath();
    ctx.ellipse(-jw * 0.22, -jw * 0.1, jw * 0.34, jw * 0.18, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  fingers.forEach((f, idx) => {
    const flex = motion.reduced ? 0 : Math.sin(motion.t * 0.95 + f.phase) * 0.085;
    const x0 = f.bx, y0 = trunkTopY + 1;
    const a1 = f.seg1Ang + flex * 0.6;
    const x1 = x0 + Math.sin(a1) * f.len;
    const y1 = y0 - Math.cos(a1) * f.len;
    const a2 = f.seg2Ang + flex * 1.1;
    const x2 = x1 + Math.sin(a2) * f.len * 0.88;
    const y2 = y1 - Math.cos(a2) * f.len * 0.88;
    const a3 = f.seg3Ang + flex * 1.4;
    const x3 = x2 + Math.sin(a3) * f.len * 0.72;
    const y3 = y2 - Math.cos(a3) * f.len * 0.72;

    drawStoneSegment(x0, y0, x1, y1, f.w, f.w * 0.82, false);
    drawGreenJoint(x1, y1, f.w * 0.96, a1);
    drawStoneSegment(x1, y1, x2, y2, f.w * 0.78, f.w * 0.62, false);
    drawGreenJoint(x2, y2, f.w * 0.76, a2);
    drawStoneSegment(x2, y2, x3, y3, f.w * 0.58, f.w * 0.46, f.cup);

    if (f.cup) {
      drawCupSpore(ctx, x3, y3 - 2, motion.t, seed + idx * 0.39, motion.reduced, '#76f2c4', r * 0.38);
    }
  });
}

// 5. Divine Aether Sea — Translucent siphonophore tubes suspended beneath a buoyant crested top float
function drawAetherSiphonophore(ctx, r, motion, seed) {
  const baseY = r * 0.72;
  const bob = motion.reduced ? 0 : Math.sin(motion.t * 0.9 + seed) * r * 0.08;
  const driftX = motion.reduced ? 0 : motion.sway * r * 0.16;
  const floatX = driftX;
  const floatY = -r * 0.86 + bob;

  // Slender branched holdfast filaments mooring the colony gently in open aether water (no opaque silt dome)
  ctx.save();
  ctx.strokeStyle = 'rgba(205, 188, 240, 0.52)';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  ctx.bezierCurveTo(driftX * 0.25 - r * 0.12, baseY - r * 0.45, driftX * 0.75 + r * 0.1, floatY + r * 0.56, floatX, floatY + r * 0.18);
  ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.strokeStyle = 'rgba(224, 198, 250, 0.48)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.quadraticCurveTo(s * r * 0.14, baseY + r * 0.1, s * r * 0.28, baseY + r * 0.2);
    ctx.stroke();
  }
  ctx.restore();

  // Five translucent hollow trailing siphonophore tubes hanging from under the float
  const tubes = [
    { ox: -r * 0.22, len: r * 1.28, w: 3.8, phase: 0.4, spread: -r * 0.36 },
    { ox: -r * 0.10, len: r * 1.46, w: 4.4, phase: 1.5, spread: -r * 0.16 },
    { ox: 0.0,       len: r * 1.54, w: 4.8, phase: 2.3, spread: 0.04 * r },
    { ox: r * 0.11,  len: r * 1.38, w: 4.1, phase: 3.2, spread: r * 0.22 },
    { ox: r * 0.22,  len: r * 1.16, w: 3.4, phase: 4.1, spread: r * 0.40 },
  ];

  for (const tb of tubes) {
    const startX = floatX + tb.ox;
    const startY = floatY + r * 0.16;
    const wave1 = motion.reduced ? 0 : Math.sin(motion.t * 1.15 + tb.phase) * r * 0.15;
    const wave2 = motion.reduced ? 0 : Math.cos(motion.t * 1.4 + tb.phase) * r * 0.14;
    const endX = startX + tb.spread + wave1;
    const endY = startY + tb.len;
    const c1x = startX + tb.spread * 0.32 + wave2 * 0.6;
    const c1y = startY + tb.len * 0.36;
    const c2x = startX + tb.spread * 0.78 - wave2 * 0.7;
    const c2y = startY + tb.len * 0.74;

    // Translucent tube interior fill (double-walled hollow look, tapering gently toward bottom tip)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(232, 180, 250, 0.26)';
    ctx.lineWidth = tb.w * 1.65;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, endX, endY);
    ctx.stroke();

    // Crisp outer glass wall rim
    ctx.strokeStyle = 'rgba(246, 224, 255, 0.78)';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(startX - tb.w * 0.52, startY);
    ctx.bezierCurveTo(c1x - tb.w * 0.44, c1y, c2x - tb.w * 0.28, c2y, endX, endY);
    ctx.moveTo(startX + tb.w * 0.52, startY);
    ctx.bezierCurveTo(c1x + tb.w * 0.44, c1y, c2x + tb.w * 0.28, c2y, endX, endY);
    ctx.stroke();

    // Small translucent nectophore bell-zooid attached mid-way on alternating tubes
    if (tb.w >= 4.0) {
      const m = 0.55, u = 0.45;
      const zx = m * m * m * startX + 3 * m * m * u * c1x + 3 * m * u * u * c2x + u * u * u * endX;
      const zy = m * m * m * startY + 3 * m * m * u * c1y + 3 * m * u * u * c2y + u * u * u * endY;
      ctx.fillStyle = 'rgba(202, 232, 255, 0.34)';
      ctx.strokeStyle = 'rgba(245, 228, 255, 0.72)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(zx, zy, tb.w * 0.95, tb.w * 1.15, 0.2 * Math.sign(tb.ox || 1), 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Sculpted buoyant top float (pneumatophore gas-sac with dorsal crest & internal air chamber)
  ctx.save();
  ctx.translate(floatX, floatY);
  ctx.rotate(motion.reduced ? 0 : motion.sway * 0.14);
  const fw = r * 0.44, fh = r * 0.31;
  // Translucent dorsal sail crest
  ctx.fillStyle = 'rgba(243, 214, 255, 0.42)';
  ctx.strokeStyle = 'rgba(255, 245, 255, 0.82)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-fw * 0.72, -fh * 0.22);
  ctx.bezierCurveTo(-fw * 0.45, -fh * 1.38, fw * 0.36, -fh * 1.42, fw * 0.74, -fh * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main translucent oval gas-float sac
  const fGrad = ctx.createLinearGradient(0, -fh, 0, fh);
  fGrad.addColorStop(0, 'rgba(255, 245, 255, 0.82)');
  fGrad.addColorStop(0.45, 'rgba(222, 168, 247, 0.56)');
  fGrad.addColorStop(1, 'rgba(138, 102, 186, 0.64)');
  ctx.fillStyle = fGrad;
  ctx.strokeStyle = '#f5e4ff';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.ellipse(0, 0, fw, fh, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Internal buoyant air-meniscus & fine longitudinal float ribs
  ctx.fillStyle = 'rgba(210, 240, 255, 0.58)';
  ctx.beginPath();
  ctx.ellipse(0, -fh * 0.24, fw * 0.56, fh * 0.34, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 250, 255, 0.5)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(-fw * 0.55, -fh * 0.3); ctx.quadraticCurveTo(0, fh * 0.42, fw * 0.55, -fh * 0.3);
  ctx.moveTo(-fw * 0.3, -fh * 0.82); ctx.quadraticCurveTo(-fw * 0.2, 0, -fw * 0.28, fh * 0.85);
  ctx.moveTo(fw * 0.3, -fh * 0.82);  ctx.quadraticCurveTo(fw * 0.2, 0, fw * 0.28, fh * 0.85);
  ctx.stroke();
  ctx.restore();
}

// 6. Pyroclast Caldera — Black crusted volcanic stalk on a vent mound that splits to reveal glowing ember & charred cups
function drawMagmaVentWeed(ctx, r, motion, seed) {
  const baseY = r * 0.78;
  drawRootedBase(ctx, {
    type: 'vent',
    x: 0,
    y: baseY,
    width: r * 1.5,
    height: r * 0.44,
    light: '#524644',
    mid: '#302627',
    dark: '#161011',
    accent: '#ea580c',
    seed,
  });

  const sway = motion.reduced ? 0 : motion.sway * r * 0.08;
  const emberBright = motion.reduced ? 0.82 : 0.68 + 0.32 * motion.pulse;
  const forkX = sway * 0.28;
  const forkY = baseY - r * 0.68;

  // Heavy gnarled black crusted main stalk rising out of the vent chimney
  ctx.fillStyle = '#1b1416';
  ctx.strokeStyle = '#0c0809';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-r * 0.26, baseY - r * 0.14);
  ctx.lineTo(-r * 0.20, baseY - r * 0.42);
  ctx.lineTo(forkX - r * 0.18, forkY);
  ctx.lineTo(forkX + r * 0.18, forkY);
  ctx.lineTo(r * 0.22, baseY - r * 0.40);
  ctx.lineTo(r * 0.25, baseY - r * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Three gnarled splitting volcanic branches with cracked dark crust exposing ember cores
  const limbs = [
    { ex: forkX - r * 0.56 + sway * 0.8, ey: forkY - r * 0.64, cx: forkX - r * 0.36, cy: forkY - r * 0.28, w0: 5.5, w1: 3.4, spore: true },
    { ex: forkX + r * 0.04 + sway,       ey: forkY - r * 0.88, cx: forkX - r * 0.04, cy: forkY - r * 0.46, w0: 6.2, w1: 3.8, spore: true },
    { ex: forkX + r * 0.58 + sway * 0.7, ey: forkY - r * 0.58, cx: forkX + r * 0.38, cy: forkY - r * 0.24, w0: 5.2, w1: 3.2, spore: false },
  ];

  // Molten ember fissure inside the main lower stalk split
  ctx.save();
  ctx.globalAlpha = emberBright;
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.03, baseY - r * 0.24);
  ctx.lineTo(forkX * 0.5 + 1.5, baseY - r * 0.48);
  ctx.lineTo(forkX, forkY + 2);
  ctx.stroke();
  ctx.strokeStyle = '#fde08d';
  ctx.lineWidth = 1.0;
  ctx.stroke();
  ctx.restore();

  limbs.forEach((l, idx) => {
    const dx = l.ex - forkX, dy = l.ey - forkY, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    // Black jagged basalt bark limb
    ctx.fillStyle = '#231b1d';
    ctx.strokeStyle = '#0d090a';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(forkX + nx * l.w0, forkY + ny * l.w0);
    ctx.quadraticCurveTo(l.cx + nx * (l.w0 * 0.8), l.cy + ny * (l.w0 * 0.8), l.ex + nx * l.w1, l.ey + ny * l.w1);
    ctx.lineTo(l.ex - nx * l.w1, l.ey - ny * l.w1);
    ctx.quadraticCurveTo(l.cx - nx * (l.w0 * 0.8), l.cy - ny * (l.w0 * 0.8), forkX - nx * l.w0, forkY - ny * l.w0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jagged bark ridge edge highlight
    ctx.strokeStyle = '#4c3b3c';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(forkX - nx * l.w0 * 0.8, forkY - ny * l.w0 * 0.8);
    ctx.quadraticCurveTo(l.cx - nx * l.w0 * 0.65, l.cy - ny * l.w0 * 0.65, l.ex - nx * l.w1 * 0.8, l.ey - ny * l.w1 * 0.8);
    ctx.stroke();

    // Split ember cleft glowing along the inner seam of each forked limb
    ctx.save();
    ctx.globalAlpha = emberBright;
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(forkX, forkY);
    ctx.quadraticCurveTo(l.cx, l.cy, l.ex, l.ey + 2);
    ctx.stroke();
    ctx.strokeStyle = '#fed7aa';
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();

    // Split charred chalice pod crowning each branch tip
    ctx.save();
    ctx.translate(l.ex, l.ey);
    ctx.fillStyle = '#1f1719';
    ctx.strokeStyle = '#0d090a';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-6.5, -5.5);
    ctx.lineTo(-4.8, 3.2);
    ctx.lineTo(4.8, 3.2);
    ctx.lineTo(6.5, -5.5);
    ctx.lineTo(2.4, -2.0);
    ctx.lineTo(-2.4, -2.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Recessed molten ember throat inside the split pod
    ctx.fillStyle = '#fb923c';
    ctx.globalAlpha = emberBright;
    ctx.beginPath();
    ctx.ellipse(0, -2.4, 3.2, 1.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(0, -2.5, 1.5, 0.9, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    if (l.spore) {
      drawCupSpore(ctx, l.ex, l.ey - 5, motion.t, seed + idx * 0.53, motion.reduced, '#fdba74', r * 0.42);
    }
  });
}

// 7. Eternal Horizon — Rooted in a fractured rock crack, 3 tapering branched vines, delayed temporal ghost & closed buds
function drawVoidTendrils(ctx, r, motion, seed) {
  const baseY = r * 0.78;
  drawRootedBase(ctx, {
    type: 'crack',
    x: 0,
    y: baseY,
    width: r * 1.48,
    height: r * 0.36,
    light: '#524d78',
    mid: '#312b54',
    dark: '#16132b',
    accent: '#9ba2f5',
    seed,
  });

  const vines = [
    { bx: -r * 0.14, h: r * 1.38, lean: -0.34, curl: 0.42,  w: 4.1, phase: 0.5, branchU: 0.56, branchDir: -1 },
    { bx: 0.0,       h: r * 1.66, lean: 0.05,  curl: -0.36, w: 4.8, phase: 1.8, branchU: 0.48, branchDir: 1 },
    { bx: r * 0.15,  h: r * 1.28, lean: 0.32,  curl: -0.40, w: 3.9, phase: 3.1, branchU: 0.60, branchDir: 1 },
  ];

  const drawVineSet = (phaseT, ghost) => {
    ctx.save();
    if (ghost) ctx.globalAlpha *= 0.28;
    const anchorY = baseY - r * 0.10;
    for (const v of vines) {
      const sway = motion.reduced
        ? (ghost ? r * 0.11 : 0)
        : Math.sin(phaseT + v.phase) * r * 0.24;
      const sway2 = motion.reduced
        ? (ghost ? -r * 0.05 : 0)
        : Math.cos(phaseT * 1.45 + v.phase) * r * 0.14;

      const sample = (u) => {
        const bend = u * u * 0.62 + Math.pow(u, 1.5) * 0.38;
        const spiral = Math.sin(u * Math.PI * 1.55) * v.curl * r * 0.24 * Math.sin(u * Math.PI);
        return {
          x: v.bx + v.lean * v.h * Math.pow(u, 1.15) + spiral + sway * bend + sway2 * Math.sin(u * Math.PI) * 0.35,
          y: anchorY - v.h * u,
        };
      };

      // Tapered curved vine polygon (thick rooted base inside crack -> slender vine neck at tip)
      const steps = 12;
      const left = [], right = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const p = sample(u);
        const hw = Math.max(0.75, v.w * Math.pow(1 - u * 0.84, 1.15));
        left.push({ x: p.x - hw, y: p.y });
        right.push({ x: p.x + hw, y: p.y });
      }
      const tip = sample(1);
      const preTip = sample(0.88);
      const tipAngle = Math.atan2(tip.x - preTip.x, -(tip.y - preTip.y));

      const grad = ctx.createLinearGradient(v.bx, anchorY, tip.x, tip.y);
      if (ghost) {
        grad.addColorStop(0, '#6c72cc');
        grad.addColorStop(1, '#c7d0ff');
      } else {
        grad.addColorStop(0, '#1e1948');
        grad.addColorStop(0.55, '#4c479c');
        grad.addColorStop(1, '#8f95f2');
      }
      ctx.fillStyle = grad;
      ctx.strokeStyle = ghost ? '#b6c0ff' : '#19143c';
      ctx.lineWidth = ghost ? 0.75 : 0.95;
      ctx.beginPath();
      ctx.moveTo(left[0].x, left[0].y);
      for (let i = 1; i <= steps; i++) ctx.lineTo(left[i].x, left[i].y);
      ctx.lineTo(tip.x, tip.y);
      for (let i = steps; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Delicate tapering secondary side-shoot branching from the main vine
      const bp = sample(v.branchU);
      const sideLen = r * 0.34;
      const bTipX = bp.x + v.branchDir * sideLen + sway * 0.25;
      const bTipY = bp.y - sideLen * 0.72;
      const bCtrlX = bp.x + v.branchDir * sideLen * 0.65;
      const bCtrlY = bp.y - sideLen * 0.14;
      ctx.strokeStyle = ghost ? '#a5b0ff' : '#6560ba';
      ctx.lineWidth = 1.85;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bp.x, bp.y);
      ctx.quadraticCurveTo(bCtrlX, bCtrlY, bTipX, bTipY);
      ctx.stroke();

      // Small closed secondary bud on the side branch
      drawClosedBud(ctx, bTipX, bTipY, 3.0, v.branchDir * 0.65, ghost ? '#8e96e8' : '#312b6e', ghost ? '#dbe2ff' : '#c3ccff', ghost ? '#e6ebff' : '#7c82d6');

      // Sculpted closed teardrop floral bud at the primary vine tip (not a dot)
      drawClosedBud(ctx, tip.x, tip.y, 5.2, tipAngle, ghost ? '#8890e6' : '#2f296b', ghost ? '#e2e8ff' : '#d8e0ff', ghost ? '#eef2ff' : '#969df0');
    }
    ctx.restore();
  };

  // Delayed temporal ghost of the previous pose (~0.62 rad behind) rendered first behind the present vines
  drawVineSet(motion.t - 0.62, true);
  drawVineSet(motion.t, false);
}

export class InteractiveFlora {
  constructor(config, x, y) {
    Object.assign(this, {
      config, id: config.id, name: config.name, kind: config.kind, effect: config.effect,
      slowFactor: config.slowFactor || 0.45, slipChance: config.slipChance || 0.35,
      x, y, radius: config.radius || 35, color: config.color, stalkColor: config.stalkColor, tipColor: config.tipColor,
    });
    this.phase = Math.random() * TAU;
    this.seed = Math.abs(Math.sin((x || 1) * 0.031 + (y || 1) * 0.017) * 9.7) + 0.15;
    this.floraVariant = config.floraVariant !== undefined
      ? Math.abs(Math.floor(config.floraVariant)) % 3
      : Math.floor(Math.abs(Math.sin((x || 1) * 0.137 + (y || 1) * 0.089) * 43758.5453)) % 3;
    this.timer = this.phase;
    this.swaySpeed = 0.85 + Math.random() * 0.65;
    this.cooldown = 0;
  }

  update(dt) {
    const deltaSec = dt / 1000;
    if (!globalThis.__starlightSettings?.reducedMotion) {
      this.timer += this.swaySpeed * deltaSec;
    }
    this.cooldown = Math.max(0, this.cooldown - deltaSec);
  }

  /** Applies this plant's effect when the hook passes through it. Returns true if triggered. */
  checkHookInteraction(hook, particles, soundManager) {
    if (this.cooldown > 0 || Math.hypot(hook.x - this.x, hook.y - this.y) > this.radius + 15) return false;
    this.cooldown = 2.5;

    if (this.effect === 'slow') {
      hook.kelpSlowTimer = Math.max(hook.kelpSlowTimer || 0, 2.2);
      hook.kelpSlowMultiplier = this.slowFactor;
      particles?.addFloatingText(`🌿 TANGLED IN ${this.name.toUpperCase()}!`, hook.x, hook.y - 25, '#86efac', 15);
      particles?.emitBubbles(this.x, this.y, 10, 16);
      return true;
    }

    // Slip: only fish (not treasure/relics) can escape
    const fishIndexes = (hook.caughtItems || []).map((item, i) => (item.speciesId && !item.isTreasure && !item.isRelic ? i : -1)).filter(i => i >= 0);
    if (fishIndexes.length && Math.random() < this.slipChance) {
      const lost = hook.caughtItems.splice(fishIndexes[Math.floor(Math.random() * fishIndexes.length)], 1)[0];
      lost.state = 'SWIMMING';
      lost.hook = null;
      lost.y = Math.max(lost.minY ?? lost.y, Math.min(lost.maxY ?? lost.y, lost.y));
      soundManager?.playFishEscape?.();
      particles?.addFloatingText(`☣️ SPORE SLIP! ${lost.name} escaped!`, hook.x, hook.y - 30, '#f472b6', 16);
      particles?.emitSplash?.(hook.x, hook.y, 18, 1.0);
      particles?.addTrauma?.(0.25);
      hook.caughtItems.forEach((item, i) => item.hookTo?.(hook, i));
    } else {
      particles?.addFloatingText(`☣️ ${this.name.toUpperCase()} SPORES!`, hook.x, hook.y - 25, '#c084fc', 15);
      particles?.emitSparkles(this.x, this.y, 12, this.tipColor);
    }
    return true;
  }

  render(ctx, cameraY = 0) {
    ctx.save();
    ctx.translate(this.x, this.y - cameraY);
    const r = this.radius;
    const motion = floraMotionPhase(this.timer, { phase: 0, speed: 1 });
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (drawFloraVariant(ctx, this.id, this.floraVariant || 0, r, motion, this.seed)) {
      ctx.restore();
      return;
    }

    switch (this.id) {
      case 'tangled_kelp':
        drawShoalsKelp(ctx, r, motion, this.seed);
        break;
      case 'spore_flora':
        drawTrenchSporeFan(ctx, r, motion, this.seed);
        break;
      case 'astral_stardust_weed':
        drawAstralCrystalBloom(ctx, r, motion, this.seed);
        break;
      case 'grasping_coral':
        drawAtlantisGraspingCoral(ctx, r, motion, this.seed);
        break;
      case 'siphonophore_web':
        drawAetherSiphonophore(ctx, r, motion, this.seed);
        break;
      case 'magma_vent_weed':
        drawMagmaVentWeed(ctx, r, motion, this.seed);
        break;
      case 'chronal_tendril':
        drawVoidTendrils(ctx, r, motion, this.seed);
        break;
      default:
        drawShoalsKelp(ctx, r, motion, this.seed);
        break;
    }

    ctx.restore();
  }
}
