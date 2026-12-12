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

// Reuses VoyageSky's domain-warped fBM cloud recipe at lightweight resolution for the outer celestial sky.
function createNebulaCanvas(seed, colors) {
  const width = 320, height = 180;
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
      const nx = (x - width * 0.5) / (width * 0.4);
      const ny = (y - height * 0.5) / (height * 0.26);
      const warp = fbm(nx * 1.7 + 9, ny * 1.7 + 5);
      const n = fbm(nx * 3 + warp * 3, ny * 2.4 + warp * 2);
      const lane = ny + Math.sin(nx * 3 + warp) * 0.24;
      const density = clamp((n - 0.28) * 3.1, 0, 1) * Math.exp(-nx * nx * 1.5 - lane * lane * 2.0) * (1 - 0.72 * Math.exp(-lane * lane / 0.025));
      const hue = clamp(fbm(nx * 2 - 7, ny * 2 + 1) * 2, 0, 1);
      const a = palette[0], b = palette[hue > 0.63 ? 1 : 2];
      const mix = clamp((hue - 0.3) * 1.7, 0, 1);
      const i = (y * width + x) * 4;
      for (let ch = 0; ch < 3; ch++) pixels.data[i + ch] = a[ch] * (1 - mix) + b[ch] * mix;
      pixels.data[i + 3] = clamp(density * 215 + (rand() - 0.5) * 2, 0, 255);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

function softGlow(c, x, y, r, hex, alpha = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hex);
  g.addColorStop(0.22, hex + '94');
  g.addColorStop(0.55, hex + '26');
  g.addColorStop(1, hex + '00');
  c.save();
  c.globalAlpha *= alpha;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}

export function aquariumTankRect(w, h) {
  const safeW = Math.max(320, w || 640);
  const safeH = Math.max(260, h || 480);
  const padX = Math.round(safeW * 0.036);
  const padTop = safeW >= 760 ? Math.round(clamp(safeH * 0.094, 68, 86)) : Math.round(clamp(safeH * 0.068, 54, 74));
  const padBottom = safeW >= 760 ? Math.round(clamp(safeH * 0.05, 38, 48)) : Math.round(clamp(safeH * 0.038, 32, 48));
  return {
    x: padX,
    y: padTop,
    w: Math.max(240, safeW - padX * 2),
    h: Math.max(180, safeH - padTop - padBottom),
    r: clamp(Math.round(Math.min(safeW, safeH) * 0.024), 14, 24),
  };
}

export class SanctuarySkyFrame {
  constructor() {
    this.clouds = [
      createNebulaCanvas(815, ['#5866b6', '#a45ca8', '#4784ac']),
      createNebulaCanvas(192, ['#417dab', '#6977d2', '#b89063']),
    ];
    this.seedW = 0;
    this.seedH = 0;
    this.stars = [];
    this.sparkles = [];
    this.ripples = [];
  }

  ensureLayout(w, h) {
    if (this.seedW === w && this.seedH === h && this.stars.length) return;
    this.seedW = w;
    this.seedH = h;
    const rand = random(2719);
    const starCount = w < 700 ? 180 : 320;
    this.stars = Array.from({ length: starCount }, () => ({
      x: rand(),
      y: rand(),
      r: 0.35 + rand() * 0.95,
      phase: rand() * TAU,
      speed: 0.4 + rand() * 0.95,
      gold: rand() < 0.2,
    }));
    this.sparkles = Array.from({ length: 24 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.7 + rand() * 1.1,
      phase: rand() * TAU,
    }));
    this.ripples = Array.from({ length: 26 }, (_, i) => ({
      x: rand(),
      z: (i + rand()) / 26,
      span: 0.015 + rand() * 0.055,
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
    skyBg.addColorStop(0.45, '#051024');
    skyBg.addColorStop(0.84, '#06152c');
    skyBg.addColorStop(1, '#020713');
    c.fillStyle = skyBg;
    c.fillRect(0, 0, w, h);

    // Subtle atmospheric tank bounce light behind frame perimeter
    const glowColor = (cycle?.night || 0) > 0.45 ? '#5897e6' : (bg?.topColor || '#4ec6d8');
    const cx = tank.x + tank.w * 0.5, cy = tank.y + tank.h * 0.52;
    const ambient = c.createRadialGradient(cx, cy, tank.w * 0.22, cx, cy, Math.max(w, h) * 0.72);
    ambient.addColorStop(0, 'rgba(65, 145, 198, 0.22)');
    ambient.addColorStop(0.68, 'rgba(32, 78, 138, 0.14)');
    ambient.addColorStop(1, 'rgba(3, 8, 22, 0)');
    c.fillStyle = ambient;
    c.fillRect(0, 0, w, h);

    c.save();
    c.globalCompositeOperation = 'screen';

    // Domain-warped nebulae in upper cosmos, flanks & lower frame horizon so the starry sky clearly glows around every border
    for (let i = 0; i < 4; i++) {
      const size = Math.min(w * 0.68, h * 0.9);
      const positions = [
        [w * 0.18, h * 0.08, 0.25, 0.68],
        [w * 0.82, h * 0.12, -0.28, 0.64],
        [w * 0.05, h * 0.68, -0.42, 0.45],
        [w * 0.95, h * 0.64, 0.36, 0.45],
      ];
      const [x, y, rot, alpha] = positions[i];
      c.save();
      c.globalAlpha = alpha;
      c.translate(x + Math.sin(time * 0.045 + i) * w * 0.01, y + Math.sin(time * 0.06 + i) * h * 0.008);
      c.rotate(rot);
      c.drawImage(this.clouds[i % 2], -size * 0.5, -size * 0.26, size, size * 0.52);
      c.restore();
    }

    // Silk starlight ribbons drifting gently across upper cosmos and lower floor horizon
    const ribbonColors = ['#72b8ec', '#baa0f1', '#edcfa2', '#7fdad0'];
    for (let band = 0; band < 3; band++) {
      const yBase = band === 2 ? h * 0.96 : h * (0.028 + band * 0.042);
      const phase = time * 0.25 + band * 1.5;
      for (let j = 0; j < 5; j++) {
        const spread = (j - 2) * h * 0.0018;
        c.globalAlpha = (1 - Math.abs(j - 2) / 3.5) * 0.058;
        c.strokeStyle = ribbonColors[band % ribbonColors.length];
        c.lineWidth = j === 2 ? 1.05 : 2.5;
        c.beginPath();
        c.moveTo(-w * 0.08, yBase + Math.sin(phase) * h * 0.018 + spread);
        c.bezierCurveTo(
          w * 0.28, yBase - h * 0.042 + Math.sin(phase + 0.9) * h * 0.024 + spread,
          w * 0.68, yBase + h * 0.032 + Math.sin(phase + 2.1) * h * 0.024 - spread,
          w * 1.08, yBase + spread,
        );
        c.stroke();
      }
    }

    // Crisp outer twinkling starfield (visible across top, side & bottom cosmic margins)
    for (const star of this.stars) {
      const sx = star.x * w, sy = star.y * h;
      if (sx > tank.x + 8 && sx < tank.x + tank.w - 8 && sy > tank.y + 8 && sy < tank.y + tank.h - 8) continue;
      const pulse = 0.5 + 0.5 * Math.sin(time * star.speed + star.phase);
      c.globalAlpha = 0.26 + Math.pow(pulse, 2.5) * 0.72;
      c.fillStyle = star.gold ? '#f6dfa8' : '#d2e8ff';
      c.beginPath();
      c.arc(sx, sy, star.r * 1.15, 0, TAU);
      c.fill();
      if (star.r > 0.92 && pulse > 0.56) {
        c.globalAlpha *= 0.62;
        c.fillRect(sx - 3.6, sy - 0.35, 7.2, 0.7);
        c.fillRect(sx - 0.35, sy - 3.6, 0.7, 7.2);
      }
    }

    // Subtle hairline constellations framing the upper cosmos & sides
    for (const [idx, pts] of [
      [[0.18, 0.048], [0.23, 0.026], [0.28, 0.045], [0.32, 0.02]],
      [[0.66, 0.024], [0.71, 0.046], [0.76, 0.028], [0.80, 0.052]],
    ].entries()) {
      c.globalAlpha = 0.28 + Math.sin(time * 0.25 + idx) * 0.05;
      c.strokeStyle = idx ? '#efd6a9' : '#a2cef4';
      c.lineWidth = 0.85;
      c.beginPath();
      pts.forEach(([px, py], j) => c[j ? 'lineTo' : 'moveTo'](px * w, py * h));
      c.stroke();
      c.globalAlpha = 0.72;
      for (const [px, py] of pts) softGlow(c, px * w, py * h, 5, idx ? '#f3e1bc' : '#c0e1fa');
    }

    // Occasional delicate shooting star above or beside the tank
    if (!reduced) {
      for (let i = 0; i < 2; i++) {
        const age = (time + 2.4 + i * 5.2) % 10;
        if (age > 1.25) continue;
        const x = w * (0.14 + i * 0.52) + age * w * 0.16;
        const y = h * (0.022 + i * 0.028) + age * h * 0.038;
        const tail = c.createLinearGradient(x - 75, y - 18, x, y);
        tail.addColorStop(0, '#8fb8ec00');
        tail.addColorStop(1, '#e4f1ff');
        c.strokeStyle = tail;
        c.lineWidth = 1.1;
        c.globalAlpha = Math.sin((age / 1.25) * Math.PI) * 0.72;
        c.beginPath();
        c.moveTo(x - 75, y - 18);
        c.lineTo(x, y);
        c.stroke();
        softGlow(c, x, y, 4.5, '#c4e3ff');
      }
    }

    // Waterline reflection glints resting on the starry shelf beneath the tank
    const floorY = tank.y + tank.h + 4;
    const floorSpan = Math.max(10, h - floorY);
    const floorColors = ['#92cafa', '#b9a6ef', '#e8ce9b', glowColor];
    for (const wave of this.ripples) {
      const rx = tank.x + wave.x * tank.w + Math.sin(time * 0.7 + wave.phase) * 8;
      const ry = floorY + wave.z * floorSpan * 0.85;
      const span = 12 + wave.z * w * wave.span;
      const col = floorColors[wave.color % floorColors.length];
      c.globalAlpha = 0.16 * (1 - wave.z * 0.45) * (0.5 + 0.5 * Math.sin(time * 0.9 + wave.phase));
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

    // Ambient floating stardust outside frame
    for (const part of this.sparkles) {
      const sx = part.x * w + Math.sin(time * 0.2 + part.phase) * 10;
      const sy = part.y * h + Math.cos(time * 0.16 + part.phase) * 5;
      if (sx > tank.x && sx < tank.x + tank.w && sy > tank.y && sy < tank.y + tank.h) continue;
      c.globalAlpha = 0.14 + Math.pow(0.5 + 0.5 * Math.sin(time * 0.7 + part.phase), 3) * 0.45;
      softGlow(c, sx, sy, part.r * 3.4, part.phase > 3 ? '#9dbcf2' : '#ecd095');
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
    rimAura.addColorStop(0, `rgba(146, 218, 244, ${(0.18 + (1 - night) * 0.08).toFixed(2)})`);
    rimAura.addColorStop(0.5, 'rgba(110, 174, 232, 0.10)');
    rimAura.addColorStop(1, 'rgba(222, 198, 138, 0.16)');
    c.strokeStyle = rimAura;
    c.lineWidth = 7;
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
    innerEdge.addColorStop(0, 'rgba(226, 248, 255, 0.52)');
    innerEdge.addColorStop(0.4, 'rgba(170, 224, 245, 0.24)');
    innerEdge.addColorStop(1, 'rgba(130, 192, 225, 0.36)');
    c.strokeStyle = innerEdge;
    c.lineWidth = 1.4;
    roundedPath(c, x + 0.7, y + 0.7, tw - 1.4, th - 1.4, Math.max(4, r - 1));
    c.stroke();

    // Subtle illuminated corner brackets & celestial rivets (richer on expanded sanctuary tiers)
    const bracketLen = Math.min(24, 14 + Math.max(0, tier - 1) * 1.5);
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
    sill.addColorStop(0, 'rgba(6, 17, 34, 0.85)');
    sill.addColorStop(1, 'rgba(6, 17, 34, 0)');
    c.fillStyle = sill;
    c.fillRect(x + tw * 0.05, y + th + 2, tw * 0.9, 8);

    c.restore();
  }
}
