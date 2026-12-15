import { geodeCrown } from './DeepMythicArt.js';
import {drawEelAnatomy,drawRayAnatomy,drawJellyAnatomy} from './AquaticAnatomy.js';
import { drawSalamanderArtwork } from './SalamanderArtwork.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function oval(c, x, y, rx, ry, color, rot = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, TAU);
  c.fill();
}

function line(c, color, width, draw) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  draw();
  c.stroke();
}

function diamondStar(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y - r);
  c.lineTo(x + r * 0.34, y - r * 0.34);
  c.lineTo(x + r, y);
  c.lineTo(x + r * 0.34, y + r * 0.34);
  c.lineTo(x, y + r);
  c.lineTo(x - r * 0.34, y + r * 0.34);
  c.lineTo(x - r, y);
  c.lineTo(x - r * 0.34, y - r * 0.34);
  c.closePath();
  c.fill();
}

function fin(c, x, y, sx, sy, color, veinColor, t) {
  c.save();
  c.translate(x, y);
  c.scale(sx, sy);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-8, -15, -25, -19 + Math.sin(t) * 3.2, -27, -4);
  c.quadraticCurveTo(-23, 13, 0, 0);
  c.fill();
  line(c, veinColor || '#dcecf066', 0.75, () => {
    c.moveTo(0, 0); c.lineTo(-22, -6 + Math.sin(t) * 2);
    c.moveTo(-2, 1); c.lineTo(-19, 3);
    c.moveTo(-2, -2); c.lineTo(-17, -11 + Math.sin(t) * 1.6);
  });
  c.restore();
}

function drawCuteEye(c, x, y, r = 2.6, iris = '#0f172a', ring = '#fef3c7') {
  oval(c, x, y, r * 1.18, r * 1.18, ring);
  oval(c, x + r * 0.14, y, r * 0.72, r * 0.8, iris);
  oval(c, x - r * 0.12, y - r * 0.28, r * 0.32, r * 0.32, '#ffffff');
}

export function drawCavernFish(c, s, time = 0, item = {}) {
  const t = globalThis.__starlightSettings?.reducedMotion ? 0 : time;
  const primary = item.isShiny ? '#99f6e4' : s.primaryColor;
  const light = item.isShiny ? '#fef08a' : s.secondaryColor;
  const edge = s.finColor;
  const shape = s.cavernShape;
  const body = c.createLinearGradient(0, -18, 0, 18);
  body.addColorStop(0, light);
  body.addColorStop(0.38, primary);
  body.addColorStop(1, edge);

  c.save();

  // Soft bioluminescent aura for subterranean swimmers
  if (s.isBioluminescent && !(shape && shape.startsWith('mimic_') && item.disguised)) {
    const auraR = shape && shape.startsWith('mythic_') ? 44 : 28;
    const aura = c.createRadialGradient(0, 0, 2, 0, 0, auraR);
    aura.addColorStop(0, `${light}36`);
    aura.addColorStop(1, `${light}00`);
    c.fillStyle = aura;
    c.beginPath();
    c.arc(0, 0, auraR, 0, TAU);
    c.fill();
  }

  // Exclusive Mythological Cave Creatures
  if (shape && shape.startsWith('mythic_')) {
    // Soft continuous spectral glow behind mythicals (no dashed rings)
    c.save();
    c.globalAlpha = 0.28 + Math.sin(t * 2.1) * 0.08;
    c.fillStyle = `${light}33`;
    c.beginPath();
    c.ellipse(-2, 0, 32, 19, Math.sin(t * 0.5) * 0.1, 0, TAU);
    c.fill();
    c.restore();

    if (shape === 'mythic_kitsune') {
      // Nine fanned foxfire tails billowing smoothly behind body
      for (let i = -4; i <= 4; i++) {
        const ang = i * 0.17 + Math.sin(t * 2.2 + i * 0.6) * 0.08;
        c.save();
        c.translate(-16, 0);
        c.rotate(ang);
        const tailGrad = c.createLinearGradient(0, 0, -28, 0);
        tailGrad.addColorStop(0, primary);
        tailGrad.addColorStop(0.65, light);
        tailGrad.addColorStop(1, '#ffffff');
        c.fillStyle = tailGrad;
        c.beginPath();
        c.moveTo(0, -2.5);
        c.quadraticCurveTo(-15, -6, -26, Math.sin(t * 2.8 + i) * 2.5);
        c.quadraticCurveTo(-15, 6, 0, 2.5);
        c.closePath();
        c.fill();
        if (i % 2 === 0) oval(c, -26, Math.sin(t * 2.8 + i) * 2.5, 2.4, 2.4, edge);
        c.restore();
      }
      // Side silk fins
      for (const side of [-1, 1]) fin(c, -2, side * 9, 0.9, -side * 0.95, edge, light, t + side);
      // Sleek koi-fox torso & pointed pearl ears
      oval(c, 2, 0, 24, 12, body);
      oval(c, 18, -1, 10, 8.5, light);
      for (const side of [-1, 1]) {
        c.fillStyle = primary;
        c.beginPath();
        c.moveTo(11, side * 5);
        c.lineTo(7, side * 16);
        c.lineTo(17, side * 8);
        c.closePath();
        c.fill();
      }
      // Golden shrine collar & crystal bell
      line(c, '#fbbf24', 2.2, () => { c.moveTo(12, -8); c.quadraticCurveTo(10, 0, 12, 8); });
      oval(c, 13, 8, 2.6, 2.6, '#fef08a');
      // Foxfire markings & luminous eyes
      diamondStar(c, 19, -5.5, 2.6, edge);
      drawCuteEye(c, 21, -2.5, 2.6, '#0f172a', '#fffbeb');
      c.restore();
      return;
    }

    if (shape === 'mythic_sphinx') {
      // Twin temple-wing silk mantas & golden oracle ribbons
      for (const side of [-1, 1]) {
        c.fillStyle = body;
        c.beginPath();
        c.moveTo(23, 0);
        c.bezierCurveTo(10, side * 16, -8, side * (36 + Math.sin(t * 1.9) * 3.5), -26, side * 24);
        c.quadraticCurveTo(-16, side * 9, -20, 0);
        c.closePath();
        c.fill();
        // Ornate filigree gold & turquoise wing pattern
        line(c, light, 1.6, () => {
          c.moveTo(14, side * 5);
          c.lineTo(2, side * 15);
          c.lineTo(-10, side * 13);
          c.lineTo(-21, side * 22);
        });
        line(c, edge, 1.2, () => {
          c.moveTo(-18, side * 6);
          c.quadraticCurveTo(-34, side * (12 + Math.sin(t * 2 + side) * 4), -48, side * 6);
        });
      }
      oval(c, 6, 0, 21, 9.5, body);
      // Striped oracle nemes crown & sun disc
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.moveTo(10, -9);
      c.lineTo(4, -18);
      c.lineTo(18, -14);
      c.lineTo(25, -4);
      c.closePath();
      c.fill();
      line(c, '#0f766e', 1.2, () => {
        c.moveTo(8, -15); c.lineTo(14, -7);
        c.moveTo(13, -15); c.lineTo(19, -6);
      });
      oval(c, 12, -19, 3.8, 3.8, '#fef08a');
      diamondStar(c, 19, -6, 2.3, '#2dd4bf');
      drawCuteEye(c, 20, -2, 2.5, '#134e4a', '#fef9c3');
      c.restore();
      return;
    }

    if (shape === 'mythic_phoenix') {
      const pts = Array.from({ length: 20 }, (_, i) => ({ x: -44 + i * 4.2, y: Math.sin(i * 0.45 - t * 2.7) * 6.5 }));
      // Ember plumage tail ribbons
      for (const offset of [-4, 0, 4]) {
        line(c, offset ? edge : light, 2.4, () => {
          c.moveTo(pts[0].x, pts[0].y);
          c.quadraticCurveTo(pts[0].x - 16, pts[0].y + offset * 2.5 + Math.sin(t * 3 + offset) * 4, pts[0].x - 28, pts[0].y + offset * 1.8);
        });
      }
      line(c, edge, 14, () => pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))));
      line(c, body, 9.5, () => pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))));
      line(c, light, 2.4, () => pts.slice(2).forEach((p, i) => (i ? c.lineTo(p.x, p.y - 1.2) : c.moveTo(p.x, p.y - 1.2))));
      // Sweeping twin flame wings behind shoulders
      for (const side of [-1, 1]) {
        fin(c, 10, side * 5, 1.15, -side * (1.1 + Math.sin(t * 3) * 0.12), edge, light, t + side);
      }
      // Crowned solar head + floating ember sparks
      oval(c, 28, pts[19].y * 0.5, 10.5, 6.8, body);
      for (let cIdx = 0; cIdx < 3; cIdx++) {
        line(c, cIdx === 1 ? '#fef08a' : primary, 2.1, () => {
          c.moveTo(25, -4);
          c.quadraticCurveTo(17 - cIdx * 3, -14 - cIdx * 2, 10 - cIdx * 4, -10 - cIdx * 2);
        });
      }
      for (let sp = 0; sp < 4; sp++) {
        oval(c, -22 + sp * 14 + Math.cos(t * 2 + sp) * 4, -13 + Math.sin(t * 3 + sp * 1.4) * 4, 1.8, 1.8, '#fef08a');
      }
      drawCuteEye(c, 32.5, pts[19].y * 0.5 - 2, 2.3, '#450a0a', '#fef08a');
      c.restore();
      return;
    }

    if (shape === 'mythic_wyrm') {
      const pts = Array.from({ length: 20 }, (_, i) => ({ x: -42 + i * 4.4, y: Math.sin(i * 0.48 - t * 2.4) * 6 }));
      line(c, edge, 15, () => pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))));
      line(c, body, 10, () => pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))));
      for (let i = -3; i <= 2; i++) {
        c.fillStyle = i % 2 ? light : edge;
        c.beginPath();
        c.moveTo(i * 10, -5);
        c.lineTo(i * 10 - 3, -15 + Math.sin(t * 2 + i) * 2);
        c.lineTo(i * 10 + 4, -5);
        c.closePath();
        c.fill();
      }
      line(c, light, 1.2, () => {
        c.moveTo(35, -3); c.quadraticCurveTo(44, -9 + Math.sin(t * 2) * 3, 48, -2);
        c.moveTo(35, 2); c.quadraticCurveTo(43, 8 + Math.cos(t * 2) * 3, 47, 4);
      });
      oval(c, 29, -1, 10.5, 6.8, body);
      drawCuteEye(c, 34, -2.5, 2.4, '#0f172a', '#a5f3fc');
      c.restore();
      return;
    }

    if (shape === 'mythic_geode' || shape === 'mythic_oracle') {
      for (let i = 0; i < 7; i++) {
        if (shape === 'mythic_geode') {
          const phase = t * 1.6 - i * .5;
          const x = 41 + 2 * Math.sin(phase), y = -5 + i * 3 + 3 * Math.sin(phase - .9);
          c.beginPath();
          c.moveTo(6, 4);
          c.quadraticCurveTo(24, 7 + i * 3 + 5 * Math.sin(phase), x, y);
          c.quadraticCurveTo(24, 12 + i * 3 + 5 * Math.sin(phase), 6, 7);
          c.fillStyle = i % 2 ? light : edge;
          c.fill();
          continue;
        }
        line(c, i % 2 ? light : edge, 2.1, () => {
          c.moveTo(6, 5);
          c.quadraticCurveTo(22, 8 + i * 2.6 + Math.sin(t + i) * 5, 35, -3 + i * 2.6);
        });
      }
      oval(c, -6, -2, 24, 22, body);
      line(c, '#ffffff66', 1.1, () => {
        for (let k = 0; k <= 60; k++) {
          const a = (k / 60) * Math.PI * 4, r = 2 + k * 0.28;
          const x = -7 + Math.cos(a) * r, y = -2 + Math.sin(a) * r;
          k ? c.lineTo(x, y) : c.moveTo(x, y);
        }
      });
      if (shape === 'mythic_geode') geodeCrown(c,globalThis.__starlightSettings?.reducedMotion?0:t);
      else for (let i = 0; i < 6; i++) {
        c.save();
        c.translate(-8, -3);
        c.rotate((i - 2.5) * 0.36);
        c.fillStyle = i % 2 ? light : edge;
        c.beginPath();
        c.moveTo(0, -21); c.lineTo(4.5, -8); c.lineTo(-4.5, -8); c.closePath();
        c.fill();
        c.restore();
      }
      oval(c, 17, 7, 8.5, 6.2, edge);
      drawCuteEye(c, 20, 5, 2.5, '#0f172a', '#fef08a');
      c.restore();
      return;
    }

    if (shape === 'mythic_seraph') {
      for (const side of [-1, 1]) {
        c.fillStyle = body;
        c.beginPath();
        c.moveTo(22, 0);
        c.bezierCurveTo(6, side * 16, -10, side * (36 + Math.sin(t * 2) * 3), -26, side * 26);
        c.quadraticCurveTo(-15, side * 8, -18, 0);
        c.closePath();
        c.fill();
        line(c, light, 1.4, () => { c.moveTo(10, side * 5); c.quadraticCurveTo(-6, side * 14, -20, side * 25); });
        diamondStar(c, -10, side * 19, 2.3, '#fef9c3');
      }
      c.strokeStyle = '#fde047';
      c.lineWidth = 1.6;
      c.beginPath();
      c.ellipse(6, -18, 11, 3.5, 0, 0, TAU);
      c.stroke();
      oval(c, 7, 0, 21, 9.2, body);
      drawCuteEye(c, 18, -3.5, 2.4, '#0f172a', '#fef9c3');
      c.restore();
      return;
    }

    if (shape === 'mythic_salamander' || shape === 'mythic_axolotl') {
      drawSalamanderArtwork(c, { ...s, id: item?.speciesId || s.id, name: s.name || item?.name || '' }, primary, light, edge, t);
      c.restore();
      return;
    }

    // mythic_koi
    fin(c, -26, 0, 1.35, 1.35, edge, light, t);
    for (const side of [-1, 1]) fin(c, -4, side * 10, 1.0, -side * 1.15, light, '#ffffff88', t + side);
    oval(c, 0, 0, 28, 14, body);
    for (let k = -2; k <= 1; k++) diamondStar(c, k * 8, Math.sin(k * 1.4) * 3, 2.2, '#ffffffcc');
    c.fillStyle = '#fde047';
    c.beginPath(); c.moveTo(4, -14); c.lineTo(7, -22); c.lineTo(11, -14); c.closePath(); c.fill();
    drawCuteEye(c, 20, -3, 2.8, '#0f172a', '#ffffff');
    c.restore();
    return;
  }

  // Disguised Treasure Mimic Creatures
  if (shape && shape.startsWith('mimic_')) {
    if (item.disguised) {
      const sh = 0.7 + 0.3 * Math.sin(t * 4);
      oval(c, 0, 0, 18, 18, `rgba(253, 224, 71, ${0.3 * sh})`);
      c.fillStyle = primary;
      c.strokeStyle = '#fef08a';
      c.lineWidth = 1.8;
      if (s.id === 'cavern_mimic_cloud') {
        oval(c, -6, 6, 13, 6, 'rgba(241, 245, 255, 0.85)');
        oval(c, 5, 7, 11, 5.5, 'rgba(224, 231, 255, 0.82)');
        c.beginPath(); c.arc(0, -1, 11, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = '#fbbf24'; c.lineWidth = 1.2;
        c.beginPath(); c.arc(0, -1, 7.5, 0, TAU); c.stroke();
      } else if (s.disguiseKind === 'crown') {
        c.beginPath(); c.moveTo(-15, 8); c.lineTo(-13, -8); c.lineTo(-5, 0); c.lineTo(0, -14); c.lineTo(5, 0); c.lineTo(13, -8); c.lineTo(15, 8); c.closePath(); c.fill(); c.stroke();
      } else {
        c.beginPath(); c.moveTo(0, -15); c.lineTo(13, 0); c.lineTo(0, 15); c.lineTo(-13, 0); c.closePath(); c.fill(); c.stroke();
      }
      oval(c, -4, -4, 3, 3, '#ffffff');
      c.restore();
      return;
    }
    if (shape === 'mimic_ray') {
      const wingLift = Math.sin(t * 2.4) * 5.2;
      const tailWave = Math.sin(t * 1.9 - 0.8) * 3.8;
      const isCloudRay = s.id === 'cavern_mimic_cloud';

      // Flowing whip tail with celestial lure medallion
      const tailGrad = c.createLinearGradient(-12, 0, -45, tailWave);
      tailGrad.addColorStop(0, primary);
      tailGrad.addColorStop(1, edge);
      c.fillStyle = tailGrad;
      c.beginPath();
      c.moveTo(-11, -3.2);
      c.bezierCurveTo(-24, -2.5, -34, tailWave - 2, -45, tailWave);
      c.bezierCurveTo(-34, tailWave + 2, -24, 2.5, -11, 3.2);
      c.closePath();
      c.fill();
      if (isCloudRay) {
        oval(c, -45, tailWave, 4.2, 4.2, '#fde047');
        oval(c, -45, tailWave, 2.3, 2.3, '#fef9c3');
      }

      // Billowing cloud/mist tufts drifting off trailing edges
      if (isCloudRay) {
        for (const [cx, cy, rx, ry, alpha] of [[-18, -11, 8, 5, 0.45], [-21, 10, 7.5, 4.8, 0.42], [-27, -2, 6.5, 4.2, 0.35]]) {
          c.fillStyle = `rgba(241, 245, 255, ${alpha})`;
          c.beginPath();
          c.ellipse(cx + Math.sin(t * 1.2 + cy) * 1.2, cy + wingLift * 0.25, rx, ry, 0, 0, TAU);
          c.fill();
        }
      }

      // Broad swept manta/eagle-ray wings
      const wingSpan = 28 + wingLift * 0.55;
      const wingGrad = c.createLinearGradient(-16, -wingSpan, 24, wingSpan);
      wingGrad.addColorStop(0, primary);
      wingGrad.addColorStop(0.55, light);
      wingGrad.addColorStop(1, edge);
      c.fillStyle = wingGrad;
      c.beginPath();
      c.moveTo(22, 0);
      c.bezierCurveTo(15, -7, 5, -wingSpan * 0.88, -11, -wingSpan);
      c.bezierCurveTo(-15, -wingSpan * 0.55, -18, -10, -15, -4);
      c.lineTo(-17, 0);
      c.lineTo(-15, 4);
      c.bezierCurveTo(-18, 10, -15, wingSpan * 0.55, -11, wingSpan);
      c.bezierCurveTo(5, wingSpan * 0.88, 15, 7, 22, 0);
      c.closePath();
      c.fill();
      c.strokeStyle = isCloudRay ? '#f8fafc' : '#fef08a';
      c.lineWidth = 1.15;
      c.stroke();

      // Ornate filigree wing ribs & nimbus crown / gold coin crest
      c.save();
      c.clip();
      for (const side of [-1, 1]) {
        line(c, isCloudRay ? 'rgba(255, 255, 255, 0.55)' : 'rgba(254, 240, 138, 0.55)', 1.0, () => {
          c.moveTo(9, side * 3);
          c.quadraticCurveTo(-2, side * 12, -10, side * (wingSpan - 3));
          c.moveTo(2, side * 5);
          c.quadraticCurveTo(-6, side * 14, -12, side * (wingSpan - 7));
        });
      }
      c.restore();

      // Golden mimic crown crest on dorsal midline + translucent cloud cheeks
      if (isCloudRay) {
        oval(c, -2, 0, 12, 7.5, 'rgba(248, 250, 252, 0.42)');
        c.fillStyle = '#fde047';
        c.beginPath();
        c.moveTo(-4, 4); c.lineTo(-3, -4); c.lineTo(0, -1); c.lineTo(3, -5.5); c.lineTo(6, -1); c.lineTo(9, -4); c.lineTo(10, 4); c.closePath();
        c.fill();
      } else {
        oval(c, 2, 0, 6.5, 4.5, '#fde047');
      }

      // Expressive forward ray eyes & serene smile line
      drawCuteEye(c, 13, -5.2, 2.5, '#0f172a', '#fef08a');
      drawCuteEye(c, 13, 5.2, 2.5, '#0f172a', '#fef08a');
      c.restore();
      return;
    }
    if (shape === 'mimic_crab') {
      const scuttle = Math.sin(t * 4.2);
      // Articulated scuttling crab legs
      for (let i = 0; i < 3; i++) {
        const lift = (i % 2 === 0 ? 1 : -1) * scuttle * 2.4;
        for (const side of [-1, 1]) {
          line(c, edge, 2.2, () => {
            c.moveTo(-6 + i * 6, side * 9);
            c.lineTo(-4 + i * 6, side * (16 + lift));
            c.lineTo(-9 + i * 6, side * (21 + lift * 0.8));
          });
        }
      }
      // Snapping jeweled front pincers
      const snap = Math.max(0, Math.sin(t * 3.4)) * 0.25;
      for (const side of [-1, 1]) {
        c.save();
        c.translate(14, side * 8);
        c.rotate(side * (0.28 + snap));
        oval(c, 7, 0, 7.5, 4.2, primary);
        line(c, '#fef08a', 1.1, () => { c.moveTo(9, 0); c.lineTo(14.5, side * -1.8); });
        c.restore();
      }
      // Armored shell crowned with its golden mimic disguise
      oval(c, 0, 0, 17, 13, body);
      c.fillStyle = '#fde047';
      c.strokeStyle = '#b45309';
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(-10, -4); c.lineTo(-8, -14); c.lineTo(-3, -8); c.lineTo(1, -16); c.lineTo(5, -8); c.lineTo(10, -14); c.lineTo(11, -4); c.closePath();
      c.fill();
      c.stroke();
      drawCuteEye(c, 12, -5.5, 2.5, '#0f172a', '#fef08a');
      drawCuteEye(c, 12, 5.5, 2.5, '#0f172a', '#fef08a');
      c.restore();
      return;
    }
    if (shape === 'mimic_angler') {
      const wag = Math.sin(t * 3.4) * 3.6;
      fin(c, -21, wag * 0.25, 1.0, 1.1, edge, light, t * 1.2);
      for (const side of [-1, 1]) fin(c, -4, side * 11, 0.75, -side * 0.85, edge, light, t + side);
      // Glowing dangling gemstone lure arcing over the brow
      const lureX = 24 + Math.sin(t * 2.6) * 2.2;
      const lureY = -14 + Math.cos(t * 3.1) * 2.4;
      line(c, '#fef08a', 1.35, () => { c.moveTo(6, -12); c.quadraticCurveTo(16, -24, lureX, lureY); });
      oval(c, lureX, lureY, 7, 7, `${light}44`);
      diamondStar(c, lureX, lureY, 4.2, '#fef08a');
      // Sculpted cavern anglerfish body & open toothy jaw
      oval(c, 0, 0, 21, 13.5, body);
      c.fillStyle = '#0f172a';
      c.beginPath();
      c.moveTo(10, 2); c.quadraticCurveTo(21, 3, 21, 7.5); c.quadraticCurveTo(14, 11, 9, 7); c.closePath();
      c.fill();
      // Gleaming fang teeth
      c.fillStyle = '#f8fafc';
      for (const tx of [12, 15.5, 19]) {
        c.beginPath(); c.moveTo(tx - 1, 3.2); c.lineTo(tx, 6.2); c.lineTo(tx + 1, 3.2); c.closePath(); c.fill();
      }
      drawCuteEye(c, 12, -4.5, 2.7, '#0f172a', '#fef08a');
      c.restore();
      return;
    }
    // mimic_octopus (chalice-mantle ambush octopus with 6 flowing tentacles)
    for (let i = 0; i < 6; i++) {
      const spread = (i - 2.5) * 4.4;
      const wave = Math.sin(t * 3.1 + i * 0.9) * 5.2;
      line(c, i % 2 ? light : edge, 2.5, () => {
        c.moveTo(-4, spread * 0.65);
        c.bezierCurveTo(-15, spread * 1.1 + wave, -25, spread * 0.9 - wave, -34, spread * 0.8 + wave * 0.6);
      });
    }
    // Ornate chalice-crested octopus mantle
    oval(c, 7, 0, 17, 13, body);
    oval(c, 10, -2, 11, 7.5, `${light}55`);
    c.strokeStyle = '#fef08a';
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(9, 0, 10, -0.7, 0.7);
    c.stroke();
    drawCuteEye(c, 15, -4.8, 2.6, '#0f172a', '#fef08a');
    drawCuteEye(c, 15, 4.8, 2.6, '#0f172a', '#fef08a');
    c.restore();
    return;
  }

  // Unique New Non-Mythic Grotto Species Shapes
  if (shape === 'axolotl') {
    drawSalamanderArtwork(c, { ...s, id: item?.speciesId || s.id, name: s.name || item?.name || 'Crystal Whisker Axolotl' }, primary, light, edge, t);
    c.restore();
    return;
  }

  if (shape === 'stained_angel') {
    // Gothic diamond silhouette with trailing veil ribbons
    line(c, edge, 1.5, () => {
      c.moveTo(-4, -22); c.quadraticCurveTo(-20, -34 + Math.sin(t * 2) * 3, -34, -25);
      c.moveTo(-4, 22); c.quadraticCurveTo(-20, 34 - Math.sin(t * 2) * 3, -34, 25);
    });
    fin(c, -18, 0, 1.0, 1.25, edge, light, t);
    c.fillStyle = primary;
    c.beginPath();
    c.moveTo(22, 0);
    c.bezierCurveTo(10, -14, -2, -26, -10, -24);
    c.lineTo(-18, 0);
    c.lineTo(-10, 24);
    c.bezierCurveTo(-2, 26, 10, 14, 22, 0);
    c.closePath();
    c.fill();
    // Stained-glass mosaic panes & gold leading lines
    oval(c, -1, -7, 8, 6, light);
    oval(c, -2, 7, 7, 5.5, edge);
    line(c, '#fef08a99', 1.0, () => {
      c.moveTo(14, -4); c.lineTo(-12, -4);
      c.moveTo(14, 4); c.lineTo(-12, 4);
      c.moveTo(4, -14); c.lineTo(0, 14);
    });
    drawCuteEye(c, 14, -3, 2.5, '#0f172a', '#fef9c3');
    c.restore();
    return;
  }

  if (shape === 'geode_nautilus') {
    for (let i = 0; i < 7; i++) {
      const u = i / 6 - 0.5;
      const bx = 17 - Math.abs(u) * 2.2, by = 9.5 + u * 8.2, len = 17.5 - Math.abs(u) * 3.2;
      const sway = Math.sin(t * 1.5 - i * 0.55) * 2.4;
      const tipX = bx + len, tipY = by + u * 7.5 + sway;
      c.fillStyle = i % 2 ? edge : light;
      c.strokeStyle = 'rgba(30, 27, 75, 0.55)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(bx, by - 1.25);
      c.bezierCurveTo(bx + len * 0.42, by - 0.9 + u * 2.5 + sway * 0.35, tipX - 3.5, tipY - 0.85, tipX, tipY);
      c.bezierCurveTo(tipX - 3.3, tipY + 0.85, bx + len * 0.4, by + 1.15 + u * 2.7 + sway * 0.35, bx, by + 1.25);
      c.closePath();
      c.fill();
      c.stroke();
    }
    oval(c, -6, -2, 23, 22, body);
    // Sparkling amethyst geode crystal cluster along top ridge
    for (let i = 0; i < 5; i++) {
      c.save();
      c.translate(-7, -8);
      c.rotate((i - 2) * 0.32);
      c.fillStyle = i % 2 ? '#e0e7ff' : '#c084fc';
      c.beginPath(); c.moveTo(0, -22); c.lineTo(3.8, -11); c.lineTo(-3.8, -11); c.closePath(); c.fill();
      c.restore();
    }
    oval(c, -6, 1, 13, 12, '#3b0764');
    diamondStar(c, -8, 0, 4.2, '#e0e7ff');
    diamondStar(c, -2, 4, 2.6, '#f0abfc');
    oval(c, 17, 9, 7.5, 5.5, edge);
    drawCuteEye(c, 21, 7, 2.3, '#0f172a', '#f5d0fe');
    c.restore();
    return;
  }

  const anatomical = {eel:drawEelAnatomy,ray:drawRayAnatomy,cave_jelly:drawJellyAnatomy}[shape];
  if(anatomical){anatomical(c,{...s,shape:shape==='cave_jelly'?'jellyfish':shape},primary,light,edge,t,item);c.restore();return;}

  // Upgraded Classic Cavern Shapes

  if (shape === 'shrimp') {
    for (let i = 0; i < 7; i++) {
      const x = -18 + i * 6, y = Math.sin(i * 0.5) * 4;
      oval(c, x, y, 6.2, 7.2, body);
      line(c, light, 0.85, () => { c.moveTo(x - 3, y - 5); c.lineTo(x - 3, y + 4); });
      line(c, edge, 0.85, () => { c.moveTo(x, y + 4); c.lineTo(x - 4, y + 13 + Math.sin(t * 2 + i) * 2); c.lineTo(x + 2, y + 15); });
    }
    fin(c, -22, 0, 0.75, 0.65, edge, light, t);
    oval(c, 22, -2, 8.2, 6.2, body);
    drawCuteEye(c, 27, -5.5, 2.1, '#25475a', '#f0fdf4');
    for (let i = 0; i < 2; i++) {
      line(c, light, 0.85, () => { c.moveTo(27, -5); c.quadraticCurveTo(40, -22 - i * 5, 48, -13 - i * 5); });
      oval(c, 48, -13 - i * 5, 1.4, 1.4, '#ffffff');
    }
    c.restore();
    return;
  }

  if (shape === 'cuttlefish') {
    c.fillStyle = edge;
    c.beginPath();
    c.moveTo(17, -10);
    for (let i = 0; i < 17; i++) c.lineTo(17 - i * 3, Math.sin(i * 0.8 + t * 3) * 3 - 14);
    c.quadraticCurveTo(-40, 0, -29, 11);
    for (let i = 0; i < 16; i++) c.lineTo(-29 + i * 3, Math.sin(i * 0.8 + t * 3) * 3 + 14);
    c.closePath();
    c.fill();
    oval(c, -6, 0, 29, 13.5, body);
    oval(c, 20, 0, 11, 10, body);
    for (let i = 0; i < 5; i++) {
      line(c, i % 2 ? light : primary, 2.1, () => {
        c.moveTo(25, 1 + i * 2);
        c.bezierCurveTo(37, 8 + i * 3, 40, -8 + Math.sin(t + i) * 3, 48, 2 + i * 3);
      });
    }
    for (let i = 0; i < 7; i++) oval(c, -26 + i * 5, -2 + Math.sin(i) * 4, 1.4, 1.4, light);
    oval(c, 23, -4, 3.1, 3.1, '#233b50');
    line(c, '#eef6e3', 0.9, () => { c.moveTo(20, -5); c.lineTo(24, -3); c.lineTo(27, -5); });
    c.restore();
    return;
  }

  if (shape === 'nautilus') {
    for (let i = 0; i < 7; i++) {
      const u = i / 6 - 0.5;
      const bx = 17 - Math.abs(u) * 2.0, by = 10 + u * 8.0, len = 16.5 - Math.abs(u) * 3.0;
      const sway = Math.sin(t * 1.45 - i * 0.58) * 2.2;
      const tipX = bx + len, tipY = by + u * 7.0 + sway;
      c.fillStyle = i % 2 ? edge : light;
      c.strokeStyle = 'rgba(30, 41, 59, 0.5)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(bx, by - 1.2);
      c.bezierCurveTo(bx + len * 0.42, by - 0.9 + u * 2.4 + sway * 0.35, tipX - 3.4, tipY - 0.8, tipX, tipY);
      c.bezierCurveTo(tipX - 3.2, tipY + 0.8, bx + len * 0.4, by + 1.1 + u * 2.6 + sway * 0.35, bx, by + 1.2);
      c.closePath();
      c.fill();
      c.stroke();
    }
    oval(c, -7, -3, 24, 23, body);
    line(c, '#665c68', 1.25, () => {
      for (let i = 0; i <= 100; i++) {
        const a = (i / 100) * Math.PI * 5, r = 1 + i * 0.21, x = -7 + Math.cos(a) * r, y = -3 + Math.sin(a) * r;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      line(c, '#e8dccc99', 0.9, () => {
        c.moveTo(-7 + Math.cos(a) * 18, -3 + Math.sin(a) * 18);
        c.lineTo(-7 + Math.cos(a) * 23, -3 + Math.sin(a) * 23);
      });
    }
    oval(c, 17, 10, 7.2, 5.2, edge);
    drawCuteEye(c, 21, 8, 2.2, '#173445', '#fef3c7');
    c.restore();
    return;
  }

  const moth = shape === 'mothfin';
  const loach = shape === 'loach';
  const coel = shape === 'coelacanth';
  const tetra = shape === 'tetra';
  const rx = coel ? 29 : loach ? 30 : 22;
  const ry = loach ? 7.2 : tetra ? 15 : coel ? 14 : 11.2;
  fin(c, -rx + 4, 0, 1.05, moth ? 1.55 : 1.05, edge, light, t);
  for (const side of [-1, 1]) {
    fin(c, -6, side * ry * 0.6, moth ? 1.25 : 0.72, -side * (moth ? 1.55 : 0.65), edge, light, t + side);
    if (coel) fin(c, 11, side * 10, 0.68, -side * 0.75, primary, light, t);
  }
  if (moth) {
    for (const side of [-1, 1]) {
      c.fillStyle = `${light}dd`;
      c.beginPath();
      c.moveTo(-12, 0);
      c.bezierCurveTo(-38, side * 35, 8, side * 41, 13, side * 10);
      c.quadraticCurveTo(4, side * 4, -12, 0);
      c.fill();
      for (let i = 0; i < 4; i++) {
        line(c, `${edge}99`, 0.85, () => {
          c.moveTo(1, side * 6);
          c.quadraticCurveTo(-8 - i * 3, side * (13 + i * 3), -20 + i * 6, side * (25 + (i % 2) * 4));
        });
      }
      oval(c, -8, side * 23, 3.8, 3.0, primary);
      oval(c, -8, side * 23, 1.6, 1.4, '#ffffffcc');
    }
  }
  oval(c, 0, 0, rx, ry, body);
  // Pearlescent belly sheen
  oval(c, -2, ry * 0.35, rx * 0.62, ry * 0.34, `${light}55`);
  if (tetra) {
    c.fillStyle = edge;
    c.beginPath(); c.moveTo(-9, -12); c.lineTo(2, -25); c.lineTo(7, -10); c.closePath(); c.fill();
    line(c, light, 0.8, () => { c.moveTo(-5, -12); c.lineTo(2, -22); });
  }
  if (coel) {
    for (let row = -1; row <= 1; row++) {
      for (let i = 0; i < 6; i++) {
        line(c, '#d0d8ba77', 0.8, () => c.arc(-18 + i * 6 + (row % 2) * 3, row * 6, 3, -0.7, 1.2));
      }
    }
  } else {
    for (let i = 0; i < 6; i++) oval(c, -16 + i * 5, -1 + Math.sin(i) * 2, loach ? 2.1 : 1.5, 1.2, light);
  }
  if (shape === 'darter') {
    line(c, edge, 1.2, () => { c.moveTo(0, -ry); c.quadraticCurveTo(-10, -22, -15, -10); });
    oval(c, 6, 4, 3.2, 1.8, '#d1edb8');
  }
  line(c, '#56748099', 0.9, () => { c.moveTo(rx - 9, -ry * 0.6); c.quadraticCurveTo(rx - 14, 0, rx - 9, ry * 0.7); });
  drawCuteEye(c, rx - 5, -3, 2.7, '#183342', '#e0c798');
  line(c, '#476274', 0.8, () => { c.moveTo(rx - 3, 3); c.lineTo(rx, 2); });
  c.restore();
}
