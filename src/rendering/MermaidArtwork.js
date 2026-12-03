import { shape, oval, line, linear } from './CreatureInk.js';
import { getMermaidDesign } from '../data/MermaidDesigns.js';

// Sideways horizontal swim pose: wave travels head -> waist -> tail -> fluttering flukes & trailing hair.
export function mermaidPose(t) {
  return {
    tail: Math.sin(t * 0.72) * 3.1,
    fluke: Math.sin(t * 0.72 - 0.95) * 3.4,
    hair: Math.sin(t * 0.56 - 0.8) * 2.4,
    hairSec: Math.cos(t * 0.52 - 0.4) * 1.9,
    arm: Math.sin(t * 0.48 + 0.7) * 1.45,
    head: Math.sin(t * 0.44) * 0.45,
    bob: Math.sin(t * 0.6) * 0.9,
    t,
  };
}

function diamond(c, x, y, rx, ry, fill, stroke = null, lw = 0.45) {
  shape(c, q => {
    q.moveTo(x, y - ry);
    q.quadraticCurveTo(x + rx * 0.35, y - ry * 0.25, x + rx, y);
    q.quadraticCurveTo(x + rx * 0.35, y + ry * 0.25, x, y + ry);
    q.quadraticCurveTo(x - rx * 0.35, y + ry * 0.25, x - rx, y);
    q.quadraticCurveTo(x - rx * 0.35, y - ry * 0.25, x, y - ry);
  }, fill, stroke, lw);
}

function star5(c, cx, cy, r, fill, stroke = null) {
  shape(c, q => {
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.46;
      const x = cx + Math.cos(ang) * rad;
      const y = cy + Math.sin(ang) * rad;
      if (i === 0) q.moveTo(x, y); else q.lineTo(x, y);
    }
    q.closePath();
  }, fill, stroke, 0.45);
}

function drawBackHair(c, d, hair, p) {
  const h = p.hair, h2 = p.hairSec, style = d.style;
  const tipTint = d.fin || '#7c3aed';
  const outline = '#3b245288';

  // Long undulating main hair waterfall trailing sideways as she swims
  const len = style === 'roseveil' ? -41 : style === 'royal' ? -36 : style === 'chrono' ? -38 : -32;
  shape(c, q => {
    q.moveTo(31, -20 + p.head);
    q.bezierCurveTo(22, -33 + p.head * 0.5, 8, -32 + p.head, -2, -26 + h * 0.3);
    q.bezierCurveTo(-13, -24 + h * 0.65, len + 9, -29 + h, len, -20 + h);
    q.quadraticCurveTo(len + 6, -13 + h, len + 12, -15 + h2);
    q.bezierCurveTo(len + 2, -9 + h2, len + 3, -5 + h, len + 10, -4 + h);
    q.bezierCurveTo(len + 18, -2 + h2, -6, -9 + h * 0.4, 2, -3 + h2 * 0.5);
    q.bezierCurveTo(-2, 1 + h2, 7, 3 + h2 * 0.5, 13, -3);
    q.quadraticCurveTo(22, -6, 28, -5 + p.head);
    q.closePath();
  }, linear(c, 22, -31, len, -2, hair, tipTint), outline, 0.72);

  // Secondary lower billowing hair curl layer for lush volume
  shape(c, q => {
    q.moveTo(22, -19 + p.head);
    q.bezierCurveTo(8, -24, -6, -17 + h2, -19, -18 + h);
    q.quadraticCurveTo(-28, -17 + h, -24, -10 + h2);
    q.quadraticCurveTo(-11, -7 + h2, 6, -10);
    q.closePath();
  }, linear(c, 16, -22, -24, -10, hair, d.light || tipTint), null);

  // Silky specular highlight waves gliding down locks
  for (let i = 0; i < 4; i++) {
    line(c, q => {
      q.moveTo(22 - i * 2.5, -24 + i * 1.4 + p.head * 0.6);
      q.bezierCurveTo(8 - i * 2, -29 + i * 1.8, -6, -16 + i * 1.5 + h * 0.7, len + 12 + i * 3, -17 + i * 2.2 + h);
    }, i % 2 === 0 ? '#ffffff7a' : '#fef9c34a', 0.85);
  }

  // Distinct crown / silhouette ornaments per mermaid style
  if (style === 'royal') {
    // High regal chignon bun with pearl wrap & fluttering ribbons
    oval(c, 15, -30 + p.head, 7.2, 6.2, linear(c, 10, -36, 20, -24, hair, tipTint), outline, 0.7);
    line(c, q => { q.moveTo(10, -31 + p.head); q.quadraticCurveTo(15, -36 + p.head, 20, -30 + p.head); }, '#ffffff88', 0.85);
    line(c, q => { q.moveTo(10, -25 + p.head); q.quadraticCurveTo(15, -27.5 + p.head, 20, -25 + p.head); }, '#fbbf24', 1.8);
    line(c, q => { q.moveTo(9, -26 + p.head); q.quadraticCurveTo(-2, -31 + h, -12, -28 + h); }, d.fin || '#f472b6', 1.5);
  } else if (style === 'song') {
    // Sweeping billowing high crest lock with tiny glowing music pearl
    shape(c, q => {
      q.moveTo(17, -23 + p.head);
      q.bezierCurveTo(6, -37 + p.head, -8, -32 + h, -15, -24 + h);
      q.quadraticCurveTo(-8, -16 + h, 3, -21 + p.head * 0.5);
      q.closePath();
    }, linear(c, -12, -32, 14, -20, '#fce7f3', hair), outline, 0.6);
  } else if (style === 'chrono') {
    // Celestial floating star-streamer halo behind head
    line(c, q => {
      q.moveTo(18, -28 + p.head);
      q.bezierCurveTo(4, -37 + h * 0.5, -15, -34 + h, -28, -26 + h);
    }, '#e0e7ffaa', 1.25);
    star5(c, -28, -26 + h, 2.8, '#fef08a');
  }
}

function drawFlukes(c, d, p, fin, special) {
  const rootX = -43, rootY = 6.5 + p.tail, flutter = p.fluke;
  const style = d.style;

  c.save();
  if (special) {
    c.translate(rootX, rootY);
    c.scale(1.18, 1.12);
    c.translate(-rootX, -rootY);
  }

  for (const side of [-1, 1]) {
    if (style === 'royal') {
      // Triple-lobed royal translucent lotus-wing fluke (Ref 2 inspired!)
      shape(c, q => {
        q.moveTo(rootX + 2, rootY);
        q.bezierCurveTo(-52, rootY + side * 9, -59, rootY + side * 25 + flutter, -69, rootY + side * 21 + flutter);
        q.quadraticCurveTo(-71, rootY + side * 13 + flutter, -64, rootY + side * 10);
        q.quadraticCurveTo(-72, rootY + side * 11, -72, rootY + side * 5 + flutter);
        q.quadraticCurveTo(-63, rootY + side * 2, rootX + 2, rootY);
        q.closePath();
      }, linear(c, rootX, rootY, -71, rootY + side * 23, '#fce7f3', fin), '#be185d88', 0.8);
    } else if (style === 'pearl') {
      // Wide scalloped fan fluke
      shape(c, q => {
        q.moveTo(rootX + 2, rootY);
        q.bezierCurveTo(-51, rootY + side * 12, -62, rootY + side * 23 + flutter, -68, rootY + side * 16 + flutter);
        q.bezierCurveTo(-70, rootY + side * 9 + flutter, -63, rootY + side * 2, rootX + 2, rootY);
        q.closePath();
      }, linear(c, rootX, rootY, -68, rootY + side * 19, d.light, fin), '#2c5364', 0.72);
    } else if (style === 'moon') {
      // Sharp crescent lunar veil fluke
      shape(c, q => {
        q.moveTo(rootX + 2, rootY);
        q.bezierCurveTo(-51, rootY + side * 8, -56, rootY + side * 26 + flutter, -67, rootY + side * 23 + flutter);
        q.quadraticCurveTo(-60, rootY + side * 12, -63, rootY + side * 3 + flutter * 0.4);
        q.quadraticCurveTo(-52, rootY + side * 2, rootX + 2, rootY);
        q.closePath();
      }, linear(c, rootX, rootY, -66, rootY + side * 24, '#e0e7ff', fin), '#3730a399', 0.75);
    } else if (style === 'song' || style === 'chrono') {
      // Twin-petal butterfly/aurora ribbon fluke
      shape(c, q => {
        q.moveTo(rootX + 2, rootY);
        q.bezierCurveTo(-51, rootY + side * 11, -60, rootY + side * 26 + flutter, -71, rootY + side * 19 + flutter);
        q.quadraticCurveTo(-66, rootY + side * 10 + flutter * 0.5, -72, rootY + side * 6 + flutter);
        q.quadraticCurveTo(-60, rootY + side * 2, rootX + 2, rootY);
        q.closePath();
      }, linear(c, rootX, rootY, -71, rootY + side * 22, '#fce7f3', fin), '#4c1d9588', 0.75);
    } else {
      // Classic Ref 1 / Roseveil broad flowing mermaid fluke
      shape(c, q => {
        q.moveTo(rootX + 2, rootY);
        q.bezierCurveTo(-52, rootY + side * 9, -59, rootY + side * 24 + flutter, -70, rootY + side * 20 + flutter);
        q.quadraticCurveTo(-68, rootY + side * 11 + flutter * 0.6, -61, rootY + side * 5);
        q.quadraticCurveTo(-67, rootY + side * 5, -67, rootY + side * 1.5 + flutter * 0.4);
        q.quadraticCurveTo(-55, rootY - side * 1.5, rootX + 2, rootY);
        q.closePath();
      }, linear(c, rootX, rootY, -70, rootY + side * 22, special ? '#7fe0eb' : d.light, fin), special ? '#1e3a5f' : '#285266', special ? 1.0 : 0.75);
    }

    // Delicate translucent fin veins (Ref 2 inspired!)
    for (let rib = 0; rib < 4; rib++) {
      line(c, q => {
        q.moveTo(rootX + 1, rootY);
        q.quadraticCurveTo(-56, rootY + side * (3.5 + rib * 2.1), -66 - rib * 0.6, rootY + side * (3.5 + rib * 4.4) + flutter * 0.85);
      }, '#ffffff8c', 0.5);
    }
    if (special) {
      for (let i = 0; i < 3; i++) {
        diamond(c, -56 - i * 3.5, rootY + side * (4 + i * 4.6) + flutter * 0.5, 2.2, 3.2, '#f43f8e', '#1e3a5f');
      }
    }
  }
  c.restore();
}

function drawTail(c, d, p, tail, fin, special) {
  const ty = p.tail;
  drawFlukes(c, d, p, fin, special);

  // Sinuous S-curved waist-to-fluke mermaid tail silhouette
  const outline = q => {
    q.moveTo(2, 6);
    q.bezierCurveTo(-9, 8.5, -18, 13.5 + ty * 0.25, -29, 11 + ty * 0.55);
    q.quadraticCurveTo(-37, 8.5 + ty * 0.85, -43.5, 4.5 + ty);
    q.quadraticCurveTo(-45.5, 6.5 + ty, -44, 9.5 + ty);
    q.bezierCurveTo(-38, 19 + ty * 0.8, -24, 23 + ty * 0.35, -10, 18.5);
    q.quadraticCurveTo(0, 17, 6.5, 11.5);
    q.closePath();
  };
  shape(c, outline, linear(c, 3, 5, -20, 21, special ? '#fff4d4' : d.light, tail), '#244a5e', 0.8);

  c.save();
  c.beginPath();
  outline(c);
  c.clip();

  if (special) {
    // Roseveil mosaic jewel tail scales
    shape(c, q => {
      q.moveTo(-21, 9);
      q.bezierCurveTo(-25, 14, -22, 17, -29, 20);
      q.lineTo(-48, 22);
      q.lineTo(-47, -2);
      q.closePath();
    }, '#1f3654');
    for (const [x, y, rx, ry, col] of [
      [-25, 13.5, 3.1, 4.5, '#67d4e2'],
      [-31, 18.5, 3.5, 4.4, '#ec5e8c'],
      [-36, 10.5 + ty * 0.7, 3.0, 4.9, '#5ac9e0'],
      [-41, 15.5 + ty * 0.85, 2.7, 4.2, '#78d2e2'],
      [-18, 18.5, 2.8, 3.8, '#ec5e8c'],
    ]) {
      diamond(c, x, y, rx, ry, col);
    }
  } else {
    // Crisp scalloped scale sheen (Ref 1 & Ref 3 inspired) + tiny sparkles (Ref 2)
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 9; col++) {
        const x = 2 - col * 4.8 + (row % 2) * 2.4;
        const y = 7.5 + row * 3.1 + Math.sin(col * 0.4) * 1.6 + ty * (col * 0.025);
        line(c, q => {
          q.moveTo(x - 1.9, y);
          q.quadraticCurveTo(x, y + 2.5, x + 1.9, y);
        }, row % 2 ? '#ffffff68' : '#16354a36', 0.5);
      }
    }
    if (d.style === 'royal' || d.style === 'chrono' || d.style === 'moon') {
      for (const [sx, sy] of [[-12, 11], [-22, 14 + ty * 0.3], [-32, 12 + ty * 0.6]]) {
        star5(c, sx, sy, 1.5, '#fffdf0bb');
      }
    }
  }
  // Upper scale shimmer ridge
  line(c, q => {
    q.moveTo(1, 8.2);
    q.bezierCurveTo(-15, 11, -26, 16.5 + ty * 0.65, -42, 7.5 + ty);
  }, '#ffffff99', 0.75);
  c.restore();

  // Delicate translucent hip/spine fin on rare & mythic mermaids
  if (['royal', 'moon', 'chrono', 'song'].includes(d.style)) {
    shape(c, q => {
      q.moveTo(-4, 7);
      q.quadraticCurveTo(-11, -2.5, -23, 3.5 + ty * 0.5);
      q.quadraticCurveTo(-22, 10.5, -31, 10.5 + ty * 0.7);
      q.quadraticCurveTo(-14, 14, -4, 7);
    }, `${fin}98`, '#ffffff88', 0.45);
  }
}

function drawBackArm(c, d, p) {
  const a = p.arm * 0.85;
  // Softly curved rear swimming arm behind neck/shoulder reaching forward gracefully
  shape(c, q => {
    q.moveTo(22, -7 + p.head * 0.5);
    q.bezierCurveTo(26, -5 + a * 0.4, 31, -2 + a * 0.7, 36, -0.5 + a);
    q.quadraticCurveTo(39, 0.2 + a, 40.5, 1.3 + a);
    q.quadraticCurveTo(38, 2.4 + a, 35, 1.8 + a);
    q.bezierCurveTo(29, 0.6 + a * 0.6, 24, -1.8, 20, -3.5);
    q.closePath();
  }, d.skin, '#a9747a', 0.45);
}

function drawBody(c, d, tail, special) {
  // Slender graceful S-arched torso from neck to waist
  shape(c, q => {
    q.moveTo(20, -11);
    q.bezierCurveTo(20.5, -8.5, 18.5, -6.5, 16, -6);
    q.bezierCurveTo(11, -6.5, 8.5, -3.2, 7.2, 0.4);
    q.bezierCurveTo(5.6, 3.8, 3.2, 5.2, 0.8, 6.2);
    q.quadraticCurveTo(-0.5, 8.2, 0, 10.8);
    q.quadraticCurveTo(3, 13.5, 6.8, 12.2);
    q.bezierCurveTo(10, 9.5, 12.2, 6.5, 15.8, 4.4);
    q.bezierCurveTo(19.5, 2.2, 22, -0.4, 24, -3.8);
    q.quadraticCurveTo(25.2, -6.2, 24.8, -8.8);
    q.closePath();
  }, linear(c, 13, -7, 21, 9, '#fff1e8', d.skin), '#a6747a', 0.52);

  // Delicate collarbone & soft belly curve accent
  line(c, q => { q.moveTo(21.8, -7.2); q.quadraticCurveTo(19.6, -4.4, 16.5, -4.2); }, '#b9828466', 0.55);
  oval(c, 7.8, 6.2, 0.65, 0.45, '#b67d7e66');

  // Top piece: Ref 1 sleek sunlit bandeau vs Ref 2/3 scalloped seashell top
  if (d.bodiceType === 'bandeau') {
    shape(c, q => {
      q.moveTo(10.8, -4.4);
      q.quadraticCurveTo(16.8, -6.4, 22.8, -2.5);
      q.quadraticCurveTo(21.4, 1.4, 16.5, 2.2);
      q.quadraticCurveTo(11.4, 2.4, 9.8, -0.4);
      q.closePath();
    }, linear(c, 12, -5, 20, 3, d.bodiceTrim, d.bodice), '#8c5d1d', 0.55);
    line(c, q => { q.moveTo(11.4, -2.8); q.quadraticCurveTo(16.6, -4.2, 21.6, -1.2); }, '#ffffff88', 0.6);
  } else {
    shape(c, q => {
      q.moveTo(10.5, -4.0);
      q.quadraticCurveTo(13.2, -7.5, 16.2, -4.0);
      q.quadraticCurveTo(19.8, -7.0, 22.5, -2.4);
      q.quadraticCurveTo(21.2, 1.2, 18.0, 2.2);
      q.quadraticCurveTo(14.8, 4.0, 11.2, 2.8);
      q.quadraticCurveTo(9.4, 0.4, 10.5, -4.0);
      q.closePath();
    }, linear(c, 13, -6, 18, 3, d.bodiceTrim, d.bodice), '#7a4d6e', 0.52);
    for (const [x, y] of [[11.6, -3.4], [13.8, -5.1], [16.0, -3.8], [18.7, -4.5], [21.2, -2.6]]) {
      line(c, q => { q.moveTo(16.2, 2.2); q.quadraticCurveTo(x + 0.3, -0.8, x, y); }, '#ffffff9c', 0.42);
    }
    oval(c, 16.6, 1.6, 1.0, 1.05, special ? '#7dd3fc' : '#fff7dc', '#c29b78', 0.35);
  }

  // Scalloped waistbelt/hip cuff hiding the tail/torso join cleanly
  shape(c, q => {
    q.moveTo(-0.2, 6.2);
    q.quadraticCurveTo(3.5, 9.8, 7.6, 10.4);
    q.quadraticCurveTo(5.6, 14.2, 1.2, 13.8);
    q.quadraticCurveTo(-1.0, 10.6, -0.2, 6.2);
  }, linear(c, 0, 6, 4, 14, d.waistTrim, tail), '#3d647588', 0.45);
  line(c, q => { q.moveTo(0.1, 6.6); q.quadraticCurveTo(3.6, 10.0, 7.3, 10.5); },
    special || d.style === 'royal' ? '#fde047' : '#fff7e6cc', 0.85);
}

function drawForwardArm(c, d, p) {
  const a = p.arm * 0.72;
  // Smooth front swimming arm swept softly along torso & extended with graceful fingers
  shape(c, q => {
    q.moveTo(18.5, -4.4);
    q.bezierCurveTo(21, -4.6, 22.8, -1.6, 25, 0.8 + a * 0.6);
    q.bezierCurveTo(27.2, 3.2 + a * 0.8, 29.5, 4.4 + a, 32.5, 3.6 + a);
    q.bezierCurveTo(35.8, 2.4 + a, 38.6, -0.2 + a, 41.6, -1.2 + a);
    q.quadraticCurveTo(44.2, -2.0 + a, 45.6, -1.4 + a);
    q.quadraticCurveTo(45.8, -0.1 + a, 43.2, 0.8 + a);
    q.bezierCurveTo(39.8, 2.2 + a, 36.6, 4.8 + a, 33, 6.2 + a);
    q.bezierCurveTo(29.2, 7.4 + a, 26.2, 6.0 + a * 0.8, 23.2, 3.2 + a * 0.4);
    q.bezierCurveTo(20.6, 0.8, 19.2, -1.6, 17.6, -2.6);
    q.closePath();
  }, linear(c, 25, -2, 30, 6, '#ffefe3', d.skin), '#a6747a', 0.45);
  line(c, q => { q.moveTo(22.5, -1.2); q.quadraticCurveTo(26.5, 4.4 + a * 0.8, 31.2, 5.2 + a); }, '#ffffff88', 0.6);
  for (let i = 0; i < 3; i++) {
    line(c, q => {
      q.moveTo(43.8, -0.8 + a + i * 0.38);
      q.quadraticCurveTo(46.2, -1.0 + a - i * 0.12, 48.2 - i * 0.6, -2.1 + a + i * 0.55);
    }, d.skin, 0.65);
  }
}

function drawPrettyEye(c, x, y, sx, sy, irisColor) {
  c.save();
  c.translate(x, y);
  c.scale(sx, sy);
  // Crisp rounded anime/storybook almond sclera
  const contour = q => {
    q.moveTo(-2.7, 0.25);
    q.bezierCurveTo(-1.8, -2.35, 1.5, -2.35, 2.75, 0.05);
    q.quadraticCurveTo(0.8, 2.3, -1.5, 1.75);
    q.quadraticCurveTo(-2.25, 1.25, -2.7, 0.25);
  };
  shape(c, contour, '#fffdfb');
  c.save();
  c.beginPath();
  contour(c);
  c.clip();
  // Rich vibrant iris + deeper bottom gradient shadow + indigo pupil + dual bright catchlights
  oval(c, 0.25, 0.2, 1.65, 1.95, irisColor);
  oval(c, 0.3, 0.85, 1.35, 1.15, '#1e3a5f55');
  oval(c, 0.32, 0.35, 0.82, 1.12, '#1a153a');
  oval(c, -0.35, -0.68, 0.68, 0.72, '#ffffff');
  oval(c, 0.92, 0.72, 0.34, 0.34, '#ecfeff');
  c.restore();
  // Glossy dark upper lash arc with expressive outer curl
  line(c, q => { q.moveTo(-2.85, 0.15); q.bezierCurveTo(-1.8, -2.45, 1.55, -2.45, 2.85, 0.0); }, '#331d42', 0.92);
  line(c, q => { q.moveTo(-2.35, -0.35); q.quadraticCurveTo(-3.15, -0.9, -3.5, -1.45); }, '#331d42', 0.68);
  line(c, q => { q.moveTo(2.4, -0.45); q.quadraticCurveTo(2.95, -0.95, 3.25, -1.35); }, '#331d42', 0.54);
  c.restore();
}

function drawAccessory(c, d, hx, hy) {
  if (d.accessory === 'flower' || d.accessory === 'rose') {
    const petalColor = d.accessory === 'rose' ? '#ff6fa5' : d.style === 'royal' ? '#f9a8d4' : '#fef08a';
    const x = hx - 6.2, y = hy - 8.2;
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4;
      oval(c, x + Math.cos(a) * 2.35, y + Math.sin(a) * 2.35, 2.05, 1.85, petalColor, '#9d6b7c55', 0.4);
    }
    oval(c, x, y, 1.25, 1.25, '#f59e0b', '#fffbeb', 0.35);
    if (d.style === 'royal' || d.style === 'roseveil') {
      // Extra smaller side blossom tucked in flowing hair like Reference 2
      const bx = hx - 12.5, by = hy - 3.5;
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4;
        oval(c, bx + Math.cos(a) * 1.65, by + Math.sin(a) * 1.65, 1.4, 1.3, petalColor, null);
      }
      oval(c, bx, by, 0.9, 0.9, '#fde047');
    }
  } else if (d.accessory === 'diadem') {
    line(c, q => { q.moveTo(hx - 7.5, hy - 7.5); q.quadraticCurveTo(hx, hy - 10.5, hx + 6.8, hy - 8.2); }, '#fbbf24', 1.6);
    diamond(c, hx + 0.5, hy - 9.2, 2.0, 2.8, '#5eead4', '#fef08a');
  } else if (d.accessory === 'moon_crown') {
    line(c, q => { q.moveTo(hx - 6.8, hy - 8.0); q.quadraticCurveTo(hx + 0.5, hy - 11.2, hx + 6.5, hy - 8.0); }, '#cbd5e1', 1.2);
    shape(c, q => {
      q.moveTo(hx - 1.5, hy - 12.6);
      q.quadraticCurveTo(hx + 2.2, hy - 10.8, hx + 1.5, hy - 7.6);
      q.quadraticCurveTo(hx - 0.8, hy - 9.8, hx - 1.5, hy - 12.6);
    }, '#fef08a', '#f59e0b', 0.4);
  } else if (d.accessory === 'star' || d.accessory === 'star_tiara') {
    // Pink/gold starfish hairclip + glowing pearl accents (Ref 3 inspired!)
    star5(c, hx - 6.8, hy - 7.8, 3.6, d.accessory === 'star_tiara' ? '#fef08a' : '#f472b6', '#ffffffaa');
    oval(c, hx - 6.8, hy - 7.8, 0.9, 0.9, '#ffffff');
    oval(c, hx - 10.2, hy - 4.4, 1.0, 1.0, '#fffdf5', '#cbd5e1', 0.35);
    oval(c, hx - 11.2, hy - 1.6, 0.85, 0.85, '#fffdf5', '#cbd5e1', 0.35);
  } else {
    for (let i = 0; i < 4; i++) {
      oval(c, hx - 7.5 + i * 2.0, hy - 7.5 - Math.sin(i * 0.7) * 1.5, 1.05, 1.05, '#fffbeb', '#c084fc88', 0.35);
    }
  }
}

function drawFace(c, d, hair, p) {
  const hx = 28, hy = -14.5 + p.head;
  // Soft rounded 3/4 oval face without harsh chin spike
  const outline = q => {
    q.moveTo(hx - 7.2, hy - 3.4);
    q.bezierCurveTo(hx - 6.4, hy - 11.6, hx + 2.6, hy - 13.0, hx + 6.9, hy - 7.8);
    q.bezierCurveTo(hx + 8.6, hy - 4.6, hx + 8.7, -0.4 + hy, hx + 8.2, hy + 2.2);
    q.bezierCurveTo(hx + 7.7, hy + 5.2, hx + 5.6, hy + 7.6, hx + 2.4, hy + 8.2);
    q.bezierCurveTo(hx + 0.2, hy + 8.6, hx - 2.0, hy + 7.6, hx - 3.6, hy + 6.0);
    q.bezierCurveTo(hx - 5.8, hy + 3.8, hx - 7.4, hy + 0.5, hx - 7.2, hy - 3.4);
  };
  shape(c, outline, linear(c, hx - 3.5, hy - 7.5, hx + 4.5, hy + 8, '#fff4ea', d.skin), '#ad727c', 0.45);

  // Rosy cheek blush
  oval(c, hx + 1.8, hy + 3.2, 2.3, 1.2, '#ff77a34a');
  oval(c, hx + 6.5, hy + 2.4, 1.2, 0.8, '#ff77a338');

  // Harmonious paired expressive eyes (both legible and balanced at swim size & card size)
  drawPrettyEye(c, hx + 5.6, hy - 0.1, 0.84, 0.96, d.eye);
  drawPrettyEye(c, hx + 0.8, hy + 0.05, 1.02, 1.02, d.eye);

  // Gentle brows & tiny nose accent
  line(c, q => { q.moveTo(hx - 1.5, hy - 3.3); q.quadraticCurveTo(hx + 0.8, hy - 4.4, hx + 3.0, hy - 3.3); }, '#7c4c63', 0.48);
  line(c, q => { q.moveTo(hx + 4.6, hy - 3.3); q.quadraticCurveTo(hx + 5.7, hy - 3.8, hx + 6.8, hy - 3.1); }, '#7c4c63aa', 0.4);
  oval(c, hx + 4.6, hy + 1.9, 0.45, 0.32, '#c57e8688');

  // Sweet rosy smile with subtle pearl lip shine
  shape(c, q => {
    q.moveTo(hx + 3.1, hy + 4.6);
    q.quadraticCurveTo(hx + 4.8, hy + 4.1, hx + 6.3, hy + 4.5);
    q.quadraticCurveTo(hx + 4.8, hy + 6.1, hx + 3.1, hy + 4.6);
    q.closePath();
  }, '#f47296');
  line(c, q => { q.moveTo(hx + 3.2, hy + 4.55); q.quadraticCurveTo(hx + 4.8, hy + 5.2, hx + 6.25, hy + 4.5); }, '#9f3d62', 0.4);
  oval(c, hx + 4.7, hy + 5.2, 0.6, 0.25, '#ffffffcc');

  // Side-parted glossy bangs curving neatly over crown and cheek (Ref 1/2/3 parted waves)
  const hairTip = d.fin || '#7c3aed';
  shape(c, q => {
    q.moveTo(hx - 7.1, hy + 1.4);
    q.bezierCurveTo(hx - 12.6, hy - 6.8, hx - 7.5, hy - 16.2, hx + 1.6, hy - 14.0);
    q.quadraticCurveTo(hx + 10.4, hy - 13.0, hx + 7.2, hy - 6.2);
    q.quadraticCurveTo(hx + 2.8, hy - 10.5, hx - 2.6, hy - 7.0);
    q.quadraticCurveTo(hx - 3.8, hy - 2.2, hx - 7.1, hy + 1.4);
  }, linear(c, hx, hy - 13.5, hx - 8, hy + 2, hair, hairTip), '#3b245266', 0.52);

  // Glossy hair shine halo & soft cheek curl wisps
  line(c, q => { q.moveTo(hx - 7.6, hy - 2.2); q.quadraticCurveTo(hx - 8.5, hy - 11.4, hx + 1.8, hy - 11.4); }, '#ffffff8c', 0.85);
  for (const [x, len] of [[hx - 6.8, d.style === 'roseveil' ? 14 : 10], [hx - 9.6, d.style === 'roseveil' ? 11 : 7.5]]) {
    line(c, q => { q.moveTo(x, hy - 2.6); q.bezierCurveTo(x - 4.4, hy + 2, x + 0.8, hy + len - 2.5, x - 4.2, hy + len); }, '#3b245266', 2.2);
    line(c, q => { q.moveTo(x, hy - 2.6); q.bezierCurveTo(x - 4.4, hy + 2, x + 0.8, hy + len - 2.5, x - 4.2, hy + len); }, hair, 1.65);
  }

  // Soft ear + pearl stud earring
  oval(c, hx - 5.9, hy + 2.4, 1.2, 1.7, d.skin, '#ad727c88', 0.3);
  oval(c, hx - 5.9, hy + 4.4, 0.72, 0.95, '#fffbeb', '#c99780', 0.35);

  drawAccessory(c, d, hx, hy);
}

export function drawMermaid(c, s, t = 0, fish = null) {
  if (s.shape !== 'mermaid' && s.id !== 'chrono_void_mermaid') return false;
  const reduced = Boolean(fish?.options?.reducedMotion || globalThis.__starlightSettings?.reducedMotion);
  const effectiveT = reduced ? 0.9 : t;
  const d = getMermaidDesign(s);
  const p = mermaidPose(effectiveT);
  const special = d.style === 'roseveil';
  const shiny = Boolean(fish?.isShiny);
  const hair = fish?.hairColor || s.hairColors?.[0] || d.hairColors[0];
  const tail = shiny && Array.isArray(fish?.shinyColors) ? fish.shinyColors[0] : d.tail;
  const fin = shiny && Array.isArray(fish?.shinyColors) ? fish.shinyColors[2] : d.fin;

  c.save();
  try {
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.translate(special ? 14 : 10, p.bob);

    // Subtle animated water shimmer bubbles along swimming wake
    if (!reduced) {
      for (let b = 0; b < 3; b++) {
        const bx = -44 - b * 8 + Math.sin(effectiveT * 2.1 + b * 1.4) * 2.5;
        const by = 11 + p.fluke * 0.4 + Math.cos(effectiveT * 2.5 + b) * 3.5;
        oval(c, bx, by, 1.3 - b * 0.25, 1.3 - b * 0.25, '#e0f2fe75');
      }
    }

    drawBackHair(c, d, hair, p);
    drawBackArm(c, d, p);
    drawTail(c, d, p, tail, fin, special);
    drawBody(c, d, tail, special);
    drawForwardArm(c, d, p);
    drawFace(c, d, hair, p);

    if (special || d.style === 'royal' || d.style === 'chrono') {
      star5(c, 19, -0.5, 1.5, '#fef9c3cc');
      star5(c, -29, -3.5 + p.tail * 0.3, 1.7, '#ffffffbb');
      star5(c, -56, 25 + p.fluke * 0.6, 1.6, d.style === 'roseveil' ? '#bae6fdcc' : '#f0abfcbb');
    }
  } finally {
    c.restore();
  }
  return true;
}
