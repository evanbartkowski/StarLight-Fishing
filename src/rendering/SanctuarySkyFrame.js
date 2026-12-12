const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = n => { const c = clamp(n, 0, 1); return c * c * (3 - 2 * c); };

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function roundedPath(c, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  c.beginPath();
  c.roundRect(x, y, w, h, rad);
}

// Reuses VoyageSky's domain-warped fBM nebula recipe at lightweight cached resolution for the outer cosmos.
function createNebulaCanvas(seed, colors) {
  const width = 360, height = 204;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(width, height);
  const rand = random(seed);
  const hash = (x, y) => {
    let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = smooth(x - ix), fy = smooth(y - iy);
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const d = hash(ix, iy + 1), e = hash(ix + 1, iy + 1);
    return a + (b - a) * fx + (d - a) * fy + (a - b - d + e) * fx * fy;
  };
  const fbm = (x, y) => {
    let v = 0, amp = 0.53;
    for (let i = 0; i < 4; i++) {
      v += noise(x, y) * amp;
      x = x * 2.07 + 13.7;
      y = y * 2.07 - 8.1;
      amp *= 0.48;
    }
    return v;
  };
  const palette = colors.map(hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x - width * 0.5) / (width * 0.41);
      const ny = (y - height * 0.5) / (height * 0.27);
      const warp = fbm(nx * 1.7 + 9, ny * 1.7 + 5);
      const n = fbm(nx * 3 + warp * 3, ny * 2.4 + warp * 2);
      const lane = ny + Math.sin(nx * 3 + warp) * 0.24;
      const density = clamp((n - 0.26) * 3.15, 0, 1) * Math.exp(-nx * nx * 1.45 - lane * lane * 1.9) * (1 - 0.7 * Math.exp(-lane * lane / 0.025));
      const hue = clamp(fbm(nx * 2 - 7, ny * 2 + 1) * 2, 0, 1);
      const a = palette[0], b = palette[hue > 0.62 ? 1 : 2];
      const mix = clamp((hue - 0.28) * 1.7, 0, 1);
      const i = (y * width + x) * 4;
      for (let ch = 0; ch < 3; ch++) pixels.data[i + ch] = a[ch] * (1 - mix) + b[ch] * mix;
      pixels.data[i + 3] = clamp(density * 224 + (rand() - 0.5) * 2, 0, 255);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

function softGlow(c, x, y, r, hex, alpha = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hex);
  g.addColorStop(0.22, hex + '96');
  g.addColorStop(0.55, hex + '29');
  g.addColorStop(1, hex + '00');
  c.save();
  c.globalAlpha *= alpha;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}

// Physical tank dimensions grow progressively with each sanctuary upgrade from Tier 1 up to full max size at Tier 6.
export const TANK_TIER_SCALES = Object.freeze([
  Object.freeze({ w: 0.58, h: 0.62 }), // tier 0 (pre-unlock preview)
  Object.freeze({ w: 0.58, h: 0.62 }), // tier 1: Tidepool refuge
  Object.freeze({ w: 0.67, h: 0.70 }), // tier 2: Coral conservatory
  Object.freeze({ w: 0.76, h: 0.78 }), // tier 3: Moonwater gallery
  Object.freeze({ w: 0.85, h: 0.86 }), // tier 4: Grand ocean sanctuary
  Object.freeze({ w: 0.93, h: 0.93 }), // tier 5: Leviathan lagoon
  Object.freeze({ w: 1.00, h: 1.00 }), // tier 6: Celestial oceanarium
]);

export function tankTierScale(tier = 6) {
  const numeric = Number.isFinite(Number(tier)) ? clamp(Number(tier), 0, 6) : 6;
  const lo = Math.floor(numeric);
  const hi = Math.min(6, Math.ceil(numeric));
  const f = numeric - lo;
  const a = TANK_TIER_SCALES[lo] || TANK_TIER_SCALES[6];
  const b = TANK_TIER_SCALES[hi] || a;
  return {
    w: a.w + (b.w - a.w) * f,
    h: a.h + (b.h - a.h) * f,
  };
}

export function aquariumTankRect(w, h, tier = 6, insets = null) {
  const safeW = Math.max(320, w || 640);
  const safeH = Math.max(260, h || 480);
  const desktop = safeW >= 760;

  // Max-tier outer starry margins sized cleanly so external header & bottom dock live in the cosmos without overlapping the glass.
  const basePadX = desktop ? Math.round(clamp(safeW * 0.028, 28, 44)) : Math.round(clamp(safeW * 0.036, 18, 28));
  const basePadTop = desktop ? Math.round(clamp(safeH * 0.076, 66, 78)) : Math.round(clamp(safeH * 0.073, 72, 114));
  const basePadBottom = desktop ? Math.round(clamp(safeH * 0.082, 72, 84)) : Math.round(clamp(safeH * 0.064, 68, 98));

  let padX = basePadX;
  let padTop = basePadTop;
  let padBottom = basePadBottom;

  if (insets && typeof insets === 'object') {
    if (Number.isFinite(insets.top) && insets.top > 0) padTop = Math.max(padTop, Math.ceil(insets.top));
    if (Number.isFinite(insets.bottom) && insets.bottom > 0) padBottom = Math.max(padBottom, Math.ceil(insets.bottom));
    if (Number.isFinite(insets.left) && insets.left > 0) padX = Math.max(padX, Math.ceil(insets.left));
    if (Number.isFinite(insets.right) && insets.right > 0) padX = Math.max(padX, Math.ceil(insets.right));
    // Guard against extreme small viewports crushing the water area below playable height
    const maxVerticalPad = Math.max(40, safeH - 170);
    if (padTop + padBottom > maxVerticalPad) {
      const ratio = maxVerticalPad / Math.max(1, padTop + padBottom);
      padTop = Math.round(padTop * ratio);
      padBottom = Math.round(padBottom * ratio);
    }
    padX = Math.min(padX, Math.max(12, Math.floor((safeW - 220) * 0.5)));
  }

  const maxW = Math.max(220, safeW - padX * 2);
  const maxH = Math.max(160, safeH - padTop - padBottom);
  const scale = tankTierScale(tier);
  const tw = Math.max(220, Math.round(maxW * scale.w));
  const th = Math.max(160, Math.round(maxH * scale.h));
  const x = Math.round(padX + (maxW - tw) * 0.5);
  const y = Math.round(padTop + (maxH - th) * 0.5);

  return {
    x,
    y,
    w: tw,
    h: th,
    r: clamp(Math.round(Math.min(tw, th) * 0.026), 12, 24),
    maxW,
    maxH,
    padTop,
    padBottom,
    padX,
    scaleW: scale.w,
    scaleH: scale.h,
  };
}

export class SanctuarySkyFrame {
  constructor() {
    this.clouds = [
      createNebulaCanvas(815, ['#5866b6', '#a45ca8', '#4784ac']),
      createNebulaCanvas(192, ['#417dab', '#6977d2', '#b89063']),
      createNebulaCanvas(463, ['#386b99', '#7d5db5', '#d0a978']),
    ];
    this.seedW = 0;
    this.seedH = 0;
    this.stars = [];
    this.lights = [];
    this.ripples = [];
  }

  ensureLayout(w, h) {
    if (this.seedW === w && this.seedH === h && this.stars.length) return;
    this.seedW = w;
    this.seedH = h;
    const rand = random(2719);
    const starCount = w < 700 ? 220 : 380;
    this.stars = Array.from({ length: starCount }, (_, idx) => {
      const hero = idx < (w < 700 ? 16 : 28);
      return {
        x: rand(),
        y: rand(),
        r: hero ? 1.05 + rand() * 0.65 : 0.32 + rand() * 0.85,
        phase: rand() * TAU,
        speed: hero ? 0.55 + rand() * 0.7 : 0.35 + rand() * 1.15,
        tint: rand() < 0.22 ? '#f7e1ad' : rand() < 0.44 ? '#d9ccff' : '#cee9ff',
        hero,
      };
    });
    // Drifting celestial lights / firefly motes gliding smoothly around the tank cosmos
    const lightCount = w < 700 ? 26 : 44;
    this.lights = Array.from({ length: lightCount }, (_, i) => ({
      x: rand(),
      y: rand(),
      r: 0.9 + rand() * 1.45,
      phase: rand() * TAU,
      driftX: (rand() - 0.5) * 0.0085,
      driftY: (rand() - 0.5) * 0.006,
      speed: 0.42 + rand() * 0.72,
      color: ['#f4d694', '#8fd6ff', '#c9b2fa', '#8de5d6'][i % 4],
    }));
    this.ripples = Array.from({ length: 30 }, (_, i) => ({
      x: rand(),
      z: (i + rand()) / 30,
      span: 0.014 + rand() * 0.052,
      phase: rand() * TAU,
      color: i % 4,
    }));
  }

  drawOuterSky(c, w, h, tank, bg, cycle, t, reduced = false) {
    this.ensureLayout(w, h);
    const time = reduced ? 8 : t;

    // Deep Starlight Night Sky Base matching OpeningVoyage
    const skyBg = c.createLinearGradient(0, 0, 0, h);
    skyBg.addColorStop(0, '#02050d');
    skyBg.addColorStop(0.38, '#050f22');
    skyBg.addColorStop(0.76, '#06152c');
    skyBg.addColorStop(1, '#020713');
    c.fillStyle = skyBg;
    c.fillRect(0, 0, w, h);

    // Subtle atmospheric tank bounce light behind frame perimeter
    const glowColor = (cycle?.night || 0) > 0.45 ? '#5897e6' : (bg?.topColor || bg?.colors?.[0] || '#4ec6d8');
    const cx = tank.x + tank.w * 0.5, cy = tank.y + tank.h * 0.5;
    const ambient = c.createRadialGradient(cx, cy, Math.min(tank.w, tank.h) * 0.22, cx, cy, Math.max(w, h) * 0.74);
    ambient.addColorStop(0, 'rgba(72, 154, 212, 0.24)');
    ambient.addColorStop(0.58, 'rgba(42, 86, 152, 0.14)');
    ambient.addColorStop(1, 'rgba(3, 8, 22, 0)');
    c.fillStyle = ambient;
    c.fillRect(0, 0, w, h);

    c.save();
    c.globalCompositeOperation = 'screen';

    // Slowly breathing & drifting multi-layer domain-warped nebulae framing all four borders
    const nebulae = [
      [w * 0.17, h * 0.11, 0.24, 0.72, 0, 0.72],
      [w * 0.83, h * 0.14, -0.28, 0.68, 1, 0.74],
      [w * 0.08, h * 0.56, -0.44, 0.58, 2, 0.66],
      [w * 0.92, h * 0.58, 0.38, 0.56, 0, 0.64],
      [w * 0.28, h * 0.91, 0.16, 0.52, 1, 0.62],
      [w * 0.74, h * 0.90, -0.18, 0.50, 2, 0.62],
    ];
    for (let i = 0; i < nebulae.length; i++) {
      const [bx, by, rot, baseAlpha, cloudIdx, scaleMult] = nebulae[i];
      const breathe = reduced ? 1 : 1 + Math.sin(time * 0.12 + i * 1.3) * 0.055;
      const size = Math.min(w * scaleMult, h * 0.92) * breathe;
      const dx = reduced ? 0 : Math.sin(time * 0.075 + i * 1.7) * w * 0.022;
      const dy = reduced ? 0 : Math.cos(time * 0.062 + i * 1.1) * h * 0.016;
      const rotDrift = reduced ? 0 : Math.sin(time * 0.05 + i) * 0.06;
      c.save();
      c.globalAlpha = baseAlpha * (0.88 + 0.12 * Math.sin(time * 0.18 + i * 2.1));
      c.translate(bx + dx, by + dy);
      c.rotate(rot + rotDrift);
      c.drawImage(this.clouds[cloudIdx], -size * 0.5, -size * 0.27, size, size * 0.54);
      c.restore();
    }

    // Silk starlight aurora ribbons flowing gracefully across upper cosmos, sides, and bottom horizon (matching VoyageSky)
    const ribbonColors = ['#72b8ec', '#baa0f1', '#edcfa2', '#7fdad0'];
    const ribbonHeights = [0.032, 0.075, 0.50, 0.945];
    for (let band = 0; band < ribbonHeights.length; band++) {
      const yBase = h * ribbonHeights[band];
      const phase = time * 0.28 + band * 1.48;
      for (let j = 0; j < 7; j++) {
        const spread = (j - 3) * h * 0.0021;
        c.globalAlpha = (1 - Math.abs(j - 3) / 4.5) * (band === 2 ? 0.036 : 0.058);
        c.strokeStyle = ribbonColors[band % ribbonColors.length];
        c.lineWidth = j === 3 ? 1.0 : 2.6;
        c.beginPath();
        c.moveTo(-w * 0.08, yBase + Math.sin(phase) * h * 0.022 + spread);
        c.bezierCurveTo(
          w * 0.26, yBase - h * 0.048 + Math.sin(phase + 0.85) * h * 0.03 + spread,
          w * 0.68, yBase + h * 0.038 + Math.sin(phase + 2.05) * h * 0.028 - spread,
          w * 1.08, yBase + Math.cos(phase * 0.7) * h * 0.015 + spread,
        );
        c.stroke();
      }
    }

    // Crisp outer twinkling starfield with diffraction cross-flares on hero stars
    const innerLeft = tank.x + 8, innerRight = tank.x + tank.w - 8;
    const innerTop = tank.y + 8, innerBottom = tank.y + tank.h - 8;
    for (const star of this.stars) {
      const sx = star.x * w, sy = star.y * h;
      if (sx > innerLeft && sx < innerRight && sy > innerTop && sy < innerBottom) continue;
      const pulse = 0.5 + 0.5 * Math.sin(time * star.speed + star.phase);
      const twinkle = 0.2 + Math.pow(pulse, 2.3) * 0.78;
      c.globalAlpha = twinkle;
      c.fillStyle = star.tint;
      c.beginPath();
      c.arc(sx, sy, star.r * (0.95 + pulse * 0.25), 0, TAU);
      c.fill();
      if (star.hero && pulse > 0.42) {
        const flare = 4.2 + pulse * 4.4;
        c.globalAlpha = twinkle * 0.55;
        c.fillRect(sx - flare, sy - 0.35, flare * 2, 0.7);
        c.fillRect(sx - 0.35, sy - flare, 0.7, flare * 2);
        softGlow(c, sx, sy, 4.5 + pulse * 3, star.tint, 0.42);
      } else if (star.r > 0.9 && pulse > 0.62) {
        c.globalAlpha = twinkle * 0.5;
        c.fillRect(sx - 3.2, sy - 0.3, 6.4, 0.6);
        c.fillRect(sx - 0.3, sy - 3.2, 0.6, 6.4);
      }
    }

    // Hairline constellations framing the upper sky and side margins
    const constellations = [
      [[0.14, 0.044], [0.19, 0.022], [0.24, 0.042], [0.29, 0.018]],
      [[0.68, 0.022], [0.73, 0.045], [0.78, 0.025], [0.83, 0.048]],
      [[0.045, 0.32], [0.085, 0.38], [0.055, 0.47], [0.095, 0.54]],
      [[0.955, 0.36], [0.915, 0.43], [0.945, 0.52], [0.905, 0.59]],
    ];
    for (let idx = 0; idx < constellations.length; idx++) {
      const pts = constellations[idx];
      // Skip side constellations if fully covered by max-tier tank
      const visible = pts.some(([px, py]) => {
        const x = px * w, y = py * h;
        return x < tank.x - 4 || x > tank.x + tank.w + 4 || y < tank.y - 4 || y > tank.y + tank.h + 4;
      });
      if (!visible) continue;
      c.globalAlpha = 0.24 + Math.sin(time * 0.28 + idx) * 0.06;
      c.strokeStyle = idx % 2 ? '#efd6a9' : '#a2cef4';
      c.lineWidth = 0.8;
      c.beginPath();
      pts.forEach(([px, py], j) => c[j ? 'lineTo' : 'moveTo'](px * w, py * h));
      c.stroke();
      c.globalAlpha = 0.72;
      for (const [px, py] of pts) softGlow(c, px * w, py * h, 4.5, idx % 2 ? '#f3e1bc' : '#c0e1fa');
    }

    // Slow, long-tailed comets gliding serenely across the starry backdrop (inspired by VoyageSky)
    for (let i = 0; i < 2; i++) {
      const travel = reduced ? 0.35 : ((time * (i ? 0.0042 : 0.0031) + i * 0.52) % 1.24) - 0.12;
      const x = i ? w * (1 - travel) : w * (0.08 + travel * 0.92);
      const y = h * (i ? 0.935 - travel * 0.05 : 0.048 + travel * 0.045);
      const tailLen = Math.min(130, w * 0.16);
      const dx = i ? tailLen : -tailLen;
      const dy = i ? tailLen * 0.14 : -tailLen * 0.16;
      const color = i ? '#98c4f4' : '#edd099';
      const tail = c.createLinearGradient(x + dx, y + dy, x, y);
      tail.addColorStop(0, color + '00');
      tail.addColorStop(0.68, color + '44');
      tail.addColorStop(1, color);
      c.strokeStyle = tail;
      for (let j = 0; j < 3; j++) {
        c.lineWidth = 1 + j * 1.4;
        c.globalAlpha = 0.28 / (j + 1);
        c.beginPath();
        c.moveTo(x + dx, y + dy);
        c.quadraticCurveTo(x + dx * 0.38, y + dy * 0.18, x, y);
        c.stroke();
      }
      c.globalAlpha = 0.82;
      softGlow(c, x, y, 7, color);
      c.fillStyle = '#fff9ec';
      c.beginPath();
      c.arc(x, y, 1.15, 0, TAU);
      c.fill();
    }

    // Staggered shooting stars streaking gracefully across the top & flank cosmos
    if (!reduced) {
      const meteors = [
        { period: 9.2, offset: 1.6, sx: 0.09, sy: 0.025, vx: 0.22, vy: 0.055, color: '#e4f2ff', glow: '#b8dcff' },
        { period: 11.4, offset: 5.8, sx: 0.62, sy: 0.022, vx: 0.20, vy: 0.068, color: '#fff0cc', glow: '#f3d18d' },
        { period: 13.6, offset: 9.1, sx: 0.88, sy: 0.20, vx: -0.14, vy: 0.18, color: '#dff1ff', glow: '#a9d0ff' },
      ];
      for (const m of meteors) {
        const age = (time + m.offset) % m.period;
        if (age > 1.35) continue;
        const p = age / 1.35;
        const x = w * (m.sx + p * m.vx);
        const y = h * (m.sy + p * m.vy);
        const tailScale = 0.095;
        const tx = x - w * m.vx * tailScale * 4.2;
        const ty = y - h * m.vy * tailScale * 4.2;
        const env = Math.sin(p * Math.PI);
        const tail = c.createLinearGradient(tx, ty, x, y);
        tail.addColorStop(0, m.glow + '00');
        tail.addColorStop(0.7, m.glow + '66');
        tail.addColorStop(1, m.color);
        c.strokeStyle = tail;
        c.lineWidth = 1.25;
        c.globalAlpha = env * 0.82;
        c.beginPath();
        c.moveTo(tx, ty);
        c.lineTo(x, y);
        c.stroke();
        softGlow(c, x, y, 5.5, m.glow, env * 0.9);
      }
    }

    // Drifting celestial lights / glowing stardust motes floating gently around the tank
    for (const light of this.lights) {
      const wrapX = ((light.x + time * light.driftX) % 1 + 1) % 1;
      const wrapY = ((light.y + time * light.driftY) % 1 + 1) % 1;
      const sx = wrapX * w + Math.sin(time * 0.32 + light.phase) * 14;
      const sy = wrapY * h + Math.cos(time * 0.26 + light.phase) * 9;
      if (sx > innerLeft && sx < innerRight && sy > innerTop && sy < innerBottom) continue;
      const pulse = 0.5 + 0.5 * Math.sin(time * light.speed + light.phase);
      const alpha = 0.16 + Math.pow(pulse, 2.2) * 0.56;
      c.globalAlpha = alpha;
      softGlow(c, sx, sy, light.r * (3.6 + pulse * 1.8), light.color);
      c.fillStyle = '#fffdf6';
      c.globalAlpha = alpha * 0.85;
      c.beginPath();
      c.arc(sx, sy, light.r * 0.52, 0, TAU);
      c.fill();
    }

    // Waterline reflection glints resting on the starry shelf beneath the tank
    const floorY = tank.y + tank.h + 4;
    const floorSpan = Math.max(10, h - floorY);
    const floorColors = ['#92cafa', '#b9a6ef', '#e8ce9b', glowColor];
    for (const wave of this.ripples) {
      const rx = tank.x + wave.x * tank.w + Math.sin(time * 0.7 + wave.phase) * 8;
      const ry = floorY + wave.z * floorSpan * 0.82;
      const span = 12 + wave.z * tank.w * wave.span;
      const col = floorColors[wave.color % floorColors.length];
      c.globalAlpha = 0.18 * (1 - wave.z * 0.45) * (0.5 + 0.5 * Math.sin(time * 0.9 + wave.phase));
      const glint = c.createLinearGradient(rx - span, 0, rx + span, 0);
      glint.addColorStop(0, col + '00');
      glint.addColorStop(0.5, col);
      glint.addColorStop(1, col + '00');
      c.strokeStyle = glint;
      c.lineWidth = 0.8 + wave.z * 0.7;
      c.beginPath();
      c.moveTo(rx - span, ry);
      c.quadraticCurveTo(rx, ry + 1.5, rx + span, ry);
      c.stroke();
    }

    c.restore();
  }

  drawTankFrame(c, w, h, tank, cycle, tier = 1, t = 0, reduced = false) {
    const { x, y, w: tw, h: th, r } = tank;
    const night = cycle?.night || 0;

    c.save();

    // Subtle interior glass pane specular sheen along upper corners (keeps creatures vivid)
    c.save();
    roundedPath(c, x, y, tw, th, r);
    c.clip();
    const glassGlint = c.createLinearGradient(x, y, x + tw * 0.55, y + th * 0.65);
    glassGlint.addColorStop(0, 'rgba(218, 246, 255, 0.09)');
    glassGlint.addColorStop(0.18, 'rgba(180, 232, 248, 0.025)');
    glassGlint.addColorStop(0.5, 'rgba(180, 232, 248, 0)');
    glassGlint.addColorStop(1, 'rgba(145, 200, 238, 0.035)');
    c.fillStyle = glassGlint;
    c.fillRect(x, y, tw, th);

    // Subtle crisp diagonal glass highlight ribbon near upper-left pane
    const paneRay = c.createLinearGradient(x + tw * 0.04, y, x + tw * 0.22, y + th * 0.34);
    paneRay.addColorStop(0, 'rgba(235, 250, 255, 0)');
    paneRay.addColorStop(0.5, 'rgba(235, 250, 255, 0.055)');
    paneRay.addColorStop(1, 'rgba(235, 250, 255, 0)');
    c.fillStyle = paneRay;
    c.beginPath();
    c.moveTo(x + tw * 0.04, y);
    c.lineTo(x + tw * 0.11, y);
    c.lineTo(x + tw * 0.27, y + th * 0.36);
    c.lineTo(x + tw * 0.19, y + th * 0.36);
    c.closePath();
    c.fill();
    c.restore();

    // Outer ambient underwater refraction aura hugging the tank border
    c.save();
    c.globalCompositeOperation = 'screen';
    const rimAura = c.createLinearGradient(x, y, x, y + th);
    rimAura.addColorStop(0, `rgba(146, 218, 244, ${(0.20 + (1 - night) * 0.08).toFixed(2)})`);
    rimAura.addColorStop(0.5, 'rgba(110, 174, 232, 0.12)');
    rimAura.addColorStop(1, 'rgba(222, 198, 138, 0.18)');
    c.strokeStyle = rimAura;
    c.lineWidth = 7.5;
    roundedPath(c, x - 2, y - 2, tw + 4, th + 4, r + 2);
    c.stroke();
    c.restore();

    // Sculpted dark obsidian-bronze & frosted glass border casing
    const brassRim = c.createLinearGradient(x, y, x + tw, y + th);
    brassRim.addColorStop(0, '#4d6f89');
    brassRim.addColorStop(0.28, '#28455d');
    brassRim.addColorStop(0.52, '#7d9db4');
    brassRim.addColorStop(0.78, '#243d54');
    brassRim.addColorStop(1, '#4c6d84');
    c.strokeStyle = brassRim;
    c.lineWidth = 4.6;
    roundedPath(c, x - 1.5, y - 1.5, tw + 3, th + 3, r + 1.5);
    c.stroke();

    // Warm champagne-gold celestial hairline molding on outer tank crest
    const goldEdge = c.createLinearGradient(x, y, x + tw, y + th);
    goldEdge.addColorStop(0, '#f3dfa7aa');
    goldEdge.addColorStop(0.3, '#8fb8d677');
    goldEdge.addColorStop(0.5, '#fae9bcbb');
    goldEdge.addColorStop(0.75, '#7ba4c466');
    goldEdge.addColorStop(1, '#e6cb8faa');
    c.strokeStyle = goldEdge;
    c.lineWidth = 1.25;
    roundedPath(c, x - 3.6, y - 3.6, tw + 7.2, th + 7.2, r + 3.5);
    c.stroke();

    // Crisp inner bright crystal bevel edge where water meets glass
    const innerEdge = c.createLinearGradient(x, y, x, y + th);
    innerEdge.addColorStop(0, 'rgba(226, 248, 255, 0.54)');
    innerEdge.addColorStop(0.4, 'rgba(170, 224, 245, 0.24)');
    innerEdge.addColorStop(1, 'rgba(130, 192, 225, 0.36)');
    c.strokeStyle = innerEdge;
    c.lineWidth = 1.4;
    roundedPath(c, x + 0.7, y + 0.7, tw - 1.4, th - 1.4, Math.max(4, r - 1));
    c.stroke();

    // Illuminated corner brackets & celestial rivets (richer on expanded sanctuary tiers)
    const bracketLen = Math.min(26, 13 + Math.max(0, tier - 1) * 2);
    const corners = [
      [x - 2, y - 2, 1, 1],
      [x + tw + 2, y - 2, -1, 1],
      [x - 2, y + th + 2, 1, -1],
      [x + tw + 2, y + th + 2, -1, -1],
    ];
    for (const [cx0, cy0, dx, dy] of corners) {
      c.strokeStyle = '#ead29ac8';
      c.lineWidth = 1.75;
      c.beginPath();
      c.moveTo(cx0 + dx * bracketLen, cy0);
      c.lineTo(cx0 + dx * (r * 0.45), cy0);
      c.quadraticCurveTo(cx0, cy0, cx0, cy0 + dy * (r * 0.45));
      c.lineTo(cx0, cy0 + dy * bracketLen);
      c.stroke();

      const gemX = cx0 + dx * 4.5, gemY = cy0 + dy * 4.5;
      c.fillStyle = '#0d263a';
      c.beginPath();
      c.arc(gemX, gemY, 2.8, 0, TAU);
      c.fill();
      c.strokeStyle = '#efd89ecc';
      c.lineWidth = 0.85;
      c.stroke();
      const pulse = reduced ? 0.85 : 0.7 + 0.3 * Math.sin(t * 1.4 + gemX);
      c.fillStyle = `rgba(175, 236, 255, ${pulse.toFixed(2)})`;
      c.beginPath();
      c.arc(gemX, gemY, 1.3, 0, TAU);
      c.fill();
    }

    // Subtle dark brushed pedestal sill under bottom border for anchored tank depth
    const sill = c.createLinearGradient(x + tw * 0.08, y + th, x + tw * 0.08, y + th + 10);
    sill.addColorStop(0, 'rgba(6, 17, 34, 0.88)');
    sill.addColorStop(1, 'rgba(6, 17, 34, 0)');
    c.fillStyle = sill;
    c.fillRect(x + tw * 0.05, y + th + 2, tw * 0.9, 8);

    c.restore();
  }
}
