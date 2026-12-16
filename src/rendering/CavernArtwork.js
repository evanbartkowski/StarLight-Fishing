import { cavernBounds, cavernRandom } from '../../functions/shared/CavernModel.js';
import { drawStalactiteFormation, drawStarglassCluster } from '../entities/NaturalHazardArt.js';
const TAU = Math.PI * 2;
const oval = (c, x, y, rx, ry, color) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
function stroke(c, color, width, draw) { c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.beginPath(); draw(); c.stroke(); }

const crystalGlowSprites = new Map();
function crystalGlowCanvas(color) {
  if (typeof document === 'undefined') return null;
  let img = crystalGlowSprites.get(color);
  if (img) return img;
  try {
    const cv = document.createElement('canvas');
    cv.width = 96; cv.height = 96;
    const g = cv.getContext('2d');
    if (!g) return null;
    const rad = g.createRadialGradient(48, 48, 2, 48, 48, 48);
    rad.addColorStop(0, `${color}58`);
    rad.addColorStop(1, `${color}00`);
    g.fillStyle = rad;
    g.beginPath(); g.arc(48, 48, 48, 0, TAU); g.fill();
    if (crystalGlowSprites.size > 32) crystalGlowSprites.clear();
    crystalGlowSprites.set(color, cv);
    return cv;
  } catch {
    return null;
  }
}

function drawCachedGlow(c, x, y, radius, color) {
  const sprite = crystalGlowCanvas(color);
  if (sprite) {
    c.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
    return;
  }
  const halo = c.createRadialGradient(x, y, radius * 0.05, x, y, radius);
  halo.addColorStop(0, `${color}55`);
  halo.addColorStop(1, `${color}00`);
  c.fillStyle = halo;
  c.beginPath(); c.arc(x, y, radius, 0, TAU); c.fill();
}

function crystal(c, x, y, size, color, glow = false) {
  if (glow) {
    drawCachedGlow(c, x, y - size * 0.4, size * 2.1, color);
  }
  const g = c.createLinearGradient(x - size * 0.5, y - size, x + size * 0.5, y + size * 0.3);
  g.addColorStop(0, '#eef6ff'); g.addColorStop(0.45, color); g.addColorStop(1, '#1e2c44');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x, y - size); c.lineTo(x + size * 0.36, y - size * 0.62); c.lineTo(x + size * 0.28, y + size * 0.32);
  c.lineTo(x - size * 0.28, y + size * 0.32); c.lineTo(x - size * 0.38, y - size * 0.54); c.closePath(); c.fill();
  // Sunlit left facet & shaded right facet + internal fracture lines
  c.fillStyle = 'rgba(255, 255, 255, 0.28)';
  c.beginPath(); c.moveTo(x, y - size); c.lineTo(x - size * 0.38, y - size * 0.54); c.lineTo(x - size * 0.28, y + size * 0.32); c.lineTo(x - size * 0.04, y + size * 0.24); c.closePath(); c.fill();
  stroke(c, '#ebf5e9bb', 0.85, () => { c.moveTo(x, y - size); c.lineTo(x - size * 0.04, y + size * 0.24); });
  stroke(c, 'rgba(255,255,255,0.45)', 0.6, () => { c.moveTo(x - size * 0.22, y - size * 0.34); c.lineTo(x + size * 0.16, y - size * 0.22); });
}

export class CavernArtwork {
  constructor(cave) {
    this.cave = cave;
    const rng = cavernRandom(cave.seed ^ 0x57da21);
    this.stones = Array.from({ length: Math.min(140, Math.ceil((cave.bottomY - cave.topY) / 55)) }, () => {
      const t = rng(), side = rng() < 0.5 ? 'left' : 'right', rx = 12 + rng() * 34, ry = 8 + rng() * 24, offset = rng() * 45, angle = rng() * 0.7;
      const y = cave.topY + t * (cave.bottomY - cave.topY);
      return { t, side, rx, ry, offset, angle, y, uFrac: cavernBounds(cave, y)[side] / Math.max(1, cave.width) };
    }).sort((a, b) => a.y - b.y);
    this.sortedFeatures = [...(cave.features || [])].filter(f => f.kind !== 'stone_arch').sort((a, b) => a.y - b.y);
    this.sortedCrystals = [...(cave.crystals || [])].sort((a, b) => a.y - b.y);
    // Precompute wall stars once instead of calling cavernBounds per star per frame.
    this.wallStars = [];
    if (cave.seaId === 3 || cave.seaId === 7) {
      const starSpacing = 54;
      const maxIdx = Math.floor((cave.bottomY - cave.topY) / starSpacing);
      for (const side of ['left', 'right']) {
        const sign = side === 'left' ? -1 : 1;
        for (let starIdx = 1; starIdx <= maxIdx; starIdx++) {
          const worldY = cave.topY + starIdx * starSpacing + 18;
          if (worldY <= cave.topY + 8 || worldY >= cave.bottomY - 8) continue;
          const wallX = cavernBounds(cave, worldY)[side];
          const sx = wallX + sign * (12 + (((starIdx * 3 + 1) * 17) % 34));
          if (sx < 4 || sx > cave.width - 4) continue;
          this.wallStars.push({
            y: worldY,
            uX: sx / Math.max(1, cave.width),
            r: starIdx % 2 === 0 ? 5.2 : 3.2,
            fill: starIdx % 2 ? '#fef08a' : (cave.style?.crystal || cave.style?.light || '#e0e7ff'),
            phase: starIdx * 1.7,
          });
        }
      }
      this.wallStars.sort((a, b) => a.y - b.y);
    }
    this._ptsX = new Float32Array(256);
    this._ptsY = new Float32Array(256);
    this._rockGrad = null;
    this._rockWidth = -1;
  }

  render(c, cameraY, height, time = 0) {
    const cave = this.cave, top = cave.topY - cameraY, bottom = cave.bottomY - cameraY;
    if (bottom < -80 || top > height + 80) return;
    const reduced = globalThis.__starlightSettings?.reducedMotion, t = reduced ? 0 : time;
    const visTopWorld = Math.max(cave.topY, cameraY - 24);
    const visBottomWorld = Math.min(cave.bottomY, cameraY + height + 24);
    const visTop = visTopWorld - cameraY;
    const visBottom = visBottomWorld - cameraY;
    if (visBottom <= visTop) return;
    c.save();
    c.beginPath(); c.rect(0, top, cave.width, bottom - top); c.clip();
    const water = c.createLinearGradient(0, top, 0, bottom);
    const safeWater = /^#[0-9a-f]{6}$/i.test(cave.style?.water || '') ? cave.style.water : '#163d4c';
    water.addColorStop(0, '#102b3300'); water.addColorStop(0.12, safeWater + 'e8'); water.addColorStop(0.86, safeWater + 'e8'); water.addColorStop(1, '#102b3300');
    const waterTop = Math.max(-10, top);
    const waterHeight = Math.min(height + 20, bottom) - waterTop;
    if (waterHeight > 0) {
      c.fillStyle = water; c.fillRect(0, waterTop, cave.width, waterHeight);
    }

    if (!this._rockGrad || this._rockWidth !== cave.width) {
      const rock = c.createLinearGradient(0, 0, cave.width, 0);
      rock.addColorStop(0, cave.style.rock); rock.addColorStop(0.5, cave.style.edge); rock.addColorStop(1, cave.style.rock);
      this._rockGrad = rock;
      this._rockWidth = cave.width;
    }
    const rock = this._rockGrad;
    for (const side of ['left', 'right']) {
      let nPts = 0;
      for (let y = visTopWorld; y <= visBottomWorld + 1 && nPts < 254; y += 18) {
        const q = Math.min(visBottomWorld, y);
        this._ptsX[nPts] = cavernBounds(cave, q)[side];
        this._ptsY[nPts] = q - cameraY;
        nPts++;
      }
      c.fillStyle = rock; c.beginPath(); c.moveTo(side === 'left' ? -1 : cave.width + 1, visTop);
      for (let i = 0; i < nPts; i++) c.lineTo(this._ptsX[i], this._ptsY[i]);
      c.lineTo(cave.width * (side === 'left' ? 0 : 1), visBottom);
      c.lineTo(side === 'left' ? -1 : cave.width + 1, visBottom);
      c.closePath(); c.fill();
      c.globalAlpha = 0.26;
      stroke(c, cave.style.light, 1.6, () => {
        if (nPts > 0) c.moveTo(this._ptsX[0], this._ptsY[0]);
        for (let i = 1; i < nPts; i++) c.lineTo(this._ptsX[i], this._ptsY[i]);
      });
      c.globalAlpha = 1;
    }

    if (this.wallStars.length) {
      for (let i = 0; i < this.wallStars.length; i++) {
        const ws = this.wallStars[i];
        const sy = ws.y - cameraY;
        if (sy < -30) continue;
        if (sy > height + 30) break;
        const sx = ws.uX * cave.width;
        const twinkle = 0.45 + 0.55 * Math.sin(t * 2.4 + ws.phase);
        const r = ws.r;
        c.globalAlpha = twinkle * 0.92;
        c.fillStyle = ws.fill;
        c.beginPath();
        c.moveTo(sx, sy - r); c.lineTo(sx + r * 0.35, sy - r * 0.35);
        c.lineTo(sx + r, sy); c.lineTo(sx + r * 0.35, sy + r * 0.35);
        c.lineTo(sx, sy + r); c.lineTo(sx - r * 0.35, sy + r * 0.35);
        c.lineTo(sx - r, sy); c.lineTo(sx - r * 0.35, sy - r * 0.35);
        c.closePath();
        c.fill();
      }
      c.globalAlpha = 1;
    }

    // Seamless natural upper transition into the cavern chamber (no doorway portal silhouette).

    for (const s of this.stones) {
      const drawY = s.y - cameraY;
      if (drawY < -70) continue;
      if (drawY > height + 70) break;
      const sign = s.side === 'left' ? -1 : 1;
      const x = s.uFrac * cave.width + sign * (s.rx * 0.8 + s.offset);
      c.save(); c.translate(x, drawY); c.rotate(s.angle * sign);
      oval(c, 0, 0, s.rx, s.ry, cave.style.rock);
      stroke(c, cave.style.edge + '70', 0.8, () => { c.moveTo(-s.rx * 0.5, -s.ry * 0.4); c.quadraticCurveTo(0, -s.ry * 0.6, s.rx * 0.6, -s.ry * 0.1); });
      c.restore();
    }

    for (const f of this.sortedFeatures) {
      const fy = f.y - cameraY;
      if (fy < -200) continue;
      if (fy > height + 150) break;
      c.save(); c.translate(f.x, fy); c.scale(f.side === 'right' ? -1 : 1, 1);
      // Stone outcrop socket grounding cave wall features directly into the rock wall
      oval(c, -10, 4, 15, 11, cave.style.rock);
      oval(c, -6, 2, 10, 7, cave.style.edge + '88');
      const color = cave.style.crystal || cave.style.light;
      if (f.kind === 'crystal_fan') {
        for (let i = 0; i < 5; i++) { c.save(); c.rotate((i - 2) * 0.28 + 0.6); crystal(c, i * 5, 0, f.size * (0.45 + (i % 3) * 0.14), color, i === 2); c.restore(); }
      } else if (f.kind === 'fossil_ribs') {
        stroke(c, '#b9b5a988', 2, () => { c.moveTo(-5, -40); c.quadraticCurveTo(30, 0, -6, 65); });
        for (let i = 0; i < 8; i++) stroke(c, '#c4bfae99', 2.5, () => { c.moveTo(8 + Math.sin(i * 0.5) * 10, -35 + i * 12); c.bezierCurveTo(49, -39 + i * 12, 60, -20 + i * 12, 31, -20 + i * 12); });
      } else if (f.kind === 'hanging_roots') {
        for (let i = 0; i < 8; i++) stroke(c, i % 2 ? '#7b8d7d' : '#577869', 1 + (i % 2), () => { c.moveTo(-12 + i * 3, -45); c.bezierCurveTo(16 + i * 4, -12, 3 + i * 4, 25, 19 + i * 3 + Math.sin(t * 0.3 + i) * 2, 55 - (i % 3) * 8); });
      } else if (f.kind === 'sandfall') {
        for (let i = 0; i < 29; i++) { const y = (t * 32 + i * 19) % 150, x = Math.sin(i * 7) * 13 + 8; c.globalAlpha = 0.18 + (1 - y / 160) * 0.26; stroke(c, '#d8d1b5', 0.8, () => { c.moveTo(x, y - 50); c.lineTo(x, y - 47); }); }
      } else if (f.kind === 'bubble_seep') {
        oval(c, 0, 12, 21, 7, '#233c4b'); oval(c, 5, 9, 12, 5, cave.style.edge);
        for (let i = 0; i < 9; i++) { const y = (t * 29 + i * 15) % 135; c.globalAlpha = (1 - y / 150) * 0.38; stroke(c, color, 1, () => c.ellipse(10 + Math.sin(i * 3 + t * 0.4) * 10, -y, 2 + (i % 3), 3 + (i % 3), 0, 0, TAU)); }
      } else if (f.kind === 'pearl_shelf') {
        oval(c, 5, 10, 25, 7, cave.style.edge); oval(c, 8, 5, 19, 4, '#afbdac55');
        for (let i = 0; i < 4; i++) { oval(c, -3 + i * 8, 3 - (i % 2) * 3, 3, 3.1, '#cfd2c0'); oval(c, -4 + i * 8, 2 - (i % 2) * 3, 1, 1, '#edf1dd'); }
      } else if (f.kind === 'wall_stars') {
        // Astral Constellation Stars & Shooting Star Streaking in Rock Wall
        const coords = [[-14, -22], [10, -8], [26, -24], [38, -4], [18, 18]];
        stroke(c, `${color}55`, 1.1, () => {
          coords.forEach(([sx, sy], i) => (i === 0 ? c.moveTo(sx, sy) : c.lineTo(sx, sy)));
        });
        coords.forEach(([sx, sy], i) => {
          const tw = 0.55 + 0.45 * Math.sin(t * 2.8 + f.phase + i * 1.4);
          const sz = (i % 2 === 0 ? 5.5 : 4.0) * tw;
          c.save();
          c.translate(sx, sy);
          c.fillStyle = i % 2 === 0 ? '#fef08a' : '#e0e7ff';
          c.beginPath();
          c.moveTo(0, -sz * 1.3); c.lineTo(sz * 0.35, -sz * 0.35);
          c.lineTo(sz * 1.3, 0); c.lineTo(sz * 0.35, sz * 0.35);
          c.lineTo(0, sz * 1.3); c.lineTo(-sz * 0.35, sz * 0.35);
          c.lineTo(-sz * 1.3, 0); c.lineTo(-sz * 0.35, -sz * 0.35);
          c.closePath();
          c.fill();
          c.restore();
        });
      } else if (f.kind === 'star_crystal') {
        c.save();
        c.translate(4, 2);
        c.rotate(0.75);
        drawStarglassCluster(c, Math.max(18, f.size * 0.72), t, Math.round(f.phase * 10), cave.seaId || 3, { attached: true });
        c.restore();
        oval(c, 18 + Math.cos(t * 1.8 + f.phase) * 7, -14 + Math.sin(t * 1.8 + f.phase) * 7, 2.2, 2.2, '#fef08a');
      } else if (f.kind === 'glow_fungi') {
        for (let i = 0; i < 3; i++) {
          const fx = 6 + i * 11, fy = 10 - i * 14, r = 9 - i * 1.5;
          stroke(c, '#94a3b8', 2.4, () => { c.moveTo(-4, fy + 10); c.quadraticCurveTo(fx * 0.4, fy + 8, fx, fy); });
          drawCachedGlow(c, fx, fy - 2, r * 2.2, color);
          oval(c, fx, fy - 2, r, r * 0.55, i % 2 ? '#22d3ee' : '#c084fc');
        }
      } else if (f.kind === 'atlantis_pillar') {
        c.fillStyle = '#475569'; c.fillRect(-10, -34, 24, 68);
        c.fillStyle = '#fbbf24'; c.fillRect(-13, -36, 30, 5); c.fillRect(-13, 30, 30, 5);
        stroke(c, '#2dd4bf', 1.5, () => {
          c.moveTo(-2, -24); c.lineTo(8, -14); c.lineTo(-2, -4); c.lineTo(8, 8); c.lineTo(-2, 20);
        });
      } else if (f.kind === 'aether_wisps') {
        for (let i = 0; i < 3; i++) {
          const wx = 8 + i * 11, wy = -12 + Math.sin(t * 1.6 + i + f.phase) * 8;
          oval(c, wx, wy, 12 - i * 2, 5.5, 'rgba(224, 242, 254, 0.35)');
          oval(c, wx, wy, 4.5, 4.5, i % 2 ? '#f5d0fe' : '#bae6fd');
        }
      } else if (f.kind === 'magma_vein') {
        stroke(c, '#ea580c', 3.5, () => { c.moveTo(-14, -36); c.lineTo(6, -12); c.lineTo(18, 6); c.lineTo(-4, 34); });
        stroke(c, '#fde047', 1.4, () => { c.moveTo(-14, -36); c.lineTo(6, -12); c.lineTo(18, 6); c.lineTo(-4, 34); });
        for (let i = 0; i < 4; i++) oval(c, 4 + i * 6, -((t * 18 + i * 14) % 44) + 12, 2.2, 2.2, '#facc15');
      } else if (f.kind === 'chrono_gear') {
        c.save(); c.translate(10, 0); c.rotate(t * 0.7);
        c.strokeStyle = '#c084fc'; c.lineWidth = 2;
        c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.stroke();
        for (let g = 0; g < 6; g++) {
          const a = (g / 6) * TAU;
          stroke(c, '#22d3ee', 2, () => { c.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); c.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); });
        }
        c.restore();
      } else {
        for (let i = 0; i < 5; i++) stroke(c, color + '55', 0.8, () => { c.moveTo(-20, -45 + i * 19); c.lineTo(4, -28 + i * 16); c.lineTo(12, -14 + i * 14); c.lineTo(31, -2 + i * 13); });
      }
      c.restore();
    }

    // Dedicated Glowing Illumination Crystals anchored into cavern rock walls
    for (const cr of this.sortedCrystals) {
      const drawY = cr.y - cameraY;
      if (drawY < -140) continue;
      if (drawY > height + 140) break;
      c.save();
      c.translate(cr.x, drawY);
      if (cr.side === 'right') c.scale(-1, 1);
      const pulse = 0.85 + 0.15 * Math.sin(t * 2.1 + cr.phase);
      drawCachedGlow(c, 2, 0, cr.radius * 0.65 * pulse, cr.color);
      // Rock crystal-bed socket jutting from wall
      oval(c, -10, 6, 14, 9, cave.style.rock);
      c.save();
      c.rotate(0.45);
      crystal(c, -4, 2, cr.size * 0.72, cr.color, true);
      crystal(c, 4, 5, cr.size * 0.54, cave.style.light, false);
      c.restore();
      c.restore();
    }

    // Restrained suspended mineral motes
    c.globalAlpha = 0.3;
    for (let i = 0; i < 22; i++) {
      const y = cave.topY + (i / 22) * (cave.bottomY - cave.topY), drawY = y - cameraY;
      if (drawY < 0 || drawY > height) continue;
      const { left, right } = cavernBounds(cave, y), x = left + (right - left) * (0.15 + ((i * 0.618) % 1) * 0.7);
      oval(c, x + Math.sin(t * 0.2 + i) * 5, drawY + Math.sin(t * 0.3 + i) * 4, 0.9, 0.9, cave.style.light);
    }
    c.restore();
  }
}
