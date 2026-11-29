import { shape, oval, line, linear } from './CreatureInk.js';
import { getMermaidDesign } from '../data/MermaidDesigns.js';

// A horizontal swimming pose. Locks, hands and flukes share attached joints.
export function mermaidPose(t) {
  return { tail: Math.sin(t * .55) * 2.6, fluke: Math.sin(t * .55 - .8) * 2.8,
    hair: Math.sin(t * .42 - 1) * 2.1, arm: Math.sin(t * .4 + .8) * 1.2, head: Math.sin(t * .35) * .3 };
}

function diamond(c, x, y, rx, ry, fill, stroke = null) {
  shape(c, q => { q.moveTo(x, y - ry); q.quadraticCurveTo(x + rx * .4, y - ry * .3, x + rx, y);
    q.quadraticCurveTo(x + rx * .4, y + ry * .3, x, y + ry); q.quadraticCurveTo(x - rx * .4, y + ry * .3, x - rx, y);
    q.quadraticCurveTo(x - rx * .4, y - ry * .3, x, y - ry); }, fill, stroke, .45);
}

function drawHair(c, d, hair, p) {
  const h = p.hair, style = d.style;
  // Rounded, overlapping locks replace the old triangular cape of hair.
  shape(c, q => {
    q.moveTo(34, -19 + p.head); q.bezierCurveTo(29, -33, 12, -33, 6, -28);
    q.bezierCurveTo(-3, -30, -10, -23 + h, -20, -24 + h);
    q.quadraticCurveTo(-30, -28 + h, -34, -23 + h); q.quadraticCurveTo(-30, -17 + h, -20, -19 + h);
    q.bezierCurveTo(-24, -12 + h, -32, -10 + h, -26, -8 + h);
    q.quadraticCurveTo(-18, -4 + h, -7, -16 + h);
    q.bezierCurveTo(-12, -3, -6, 2 + h, 3, -4 + h);
    q.quadraticCurveTo(12, -8, 16, -5); q.lineTo(28, -3); q.closePath();
  }, linear(c, 20, -32, -12, 2, hair, '#28324f'), '#263449', .85);
  for (let i = 0; i < 5; i++) {
    line(c, q => { q.moveTo(21 - i * 2, -26 + i * 1.2);
      q.bezierCurveTo(7 - i * 2, -34 + i * 2, -7, -12 - i + h, -25 + i * 2, -20 + i * 1.8 + h); },
    i % 2 ? '#ffffff36' : '#142c4445', .65);
  }
  if (['royal', 'roseveil'].includes(style)) {
    oval(c, 14, -32, 7.8, 6.9, linear(c, 10, -39, 19, -25, hair, '#55324f'), '#293447', .8);
    line(c, q => { q.moveTo(8, -33); q.quadraticCurveTo(13, -39, 18, -34); q.quadraticCurveTo(20, -30, 13, -28); }, '#ffd0c85c', .85);
    line(c, q => { q.moveTo(10, -26); q.quadraticCurveTo(15, -29, 20, -26); }, style === 'roseveil' ? '#54c3d2' : '#e8bd65', 2.2);
  } else if (style === 'song') {
    shape(c, q => { q.moveTo(16, -24); q.bezierCurveTo(4, -38, -8, -33 + h, -12, -26 + h);
      q.bezierCurveTo(-18, -19 + h, -9, -18 + h, -16, -10 + h); q.quadraticCurveTo(-1, -11 + h, 1, -23 + h);
      q.quadraticCurveTo(4, -30, 16, -24); }, linear(c, -8, -34, 9, -12, '#ffe1ee', hair), '#594468', .7);
    oval(c, 11, -25, 2.1, 2, '#d3b8f5', '#fff0dc', .5);
  }
}

function drawFlukes(c, d, p, fin, special) {
  const rootX = -46, rootY = 8 + p.tail, flutter = p.fluke;
  const fancy = ['pearl', 'song', 'chrono', 'roseveil'].includes(d.style);
  c.save();
  if (special) { c.translate(rootX, rootY); c.scale(1.3, 1.2); c.translate(-rootX, -rootY); }
  for (const side of [-1, 1]) {
    shape(c, q => {
      q.moveTo(rootX + 2, rootY);
      q.bezierCurveTo(-54, rootY + side * 10, -62, rootY + side * (fancy ? 28 : 23) + flutter, -74, rootY + side * 22 + flutter);
      q.quadraticCurveTo(-73, rootY + side * 14 + flutter, -66, rootY + side * 11);
      q.quadraticCurveTo(-74, rootY + side * 14, -75, rootY + side * 8 + flutter);
      q.quadraticCurveTo(-64, rootY + side * 3, -69, rootY + side * 1 + flutter);
      q.quadraticCurveTo(-57, rootY - side * 3, rootX + 2, rootY); q.closePath();
    }, linear(c, -46, rootY, -75, rootY + side * 25, special ? '#75d1df' : d.light, fin), special ? '#283d57' : '#37516a', special ? 1.15 : .7);
    for (let rib = 0; rib < 4; rib++) {
      line(c, q => { q.moveTo(rootX + 1, rootY); q.quadraticCurveTo(-58, rootY + side * (4 + rib * 2), -69 - rib * .8, rootY + side * (4 + rib * 5) + flutter); }, '#f8f4e595', .45);
    }
    if (special) {
      for (let i = 0; i < 3; i++) diamond(c, -59 - i * 3.6, rootY + side * (4.5 + i * 5) + flutter * .5, 2.5, 3.8, '#de668c', '#273c55');
    }
  }
  c.restore();
}

function drawTail(c, d, p, tail, fin, special) {
  const ty = p.tail;
  drawFlukes(c, d, p, fin, special);
  const outline = q => {
    q.moveTo(-1, 5); q.bezierCurveTo(-11, 10, -17, 18 + ty * .2, -30, 15 + ty * .5);
    q.quadraticCurveTo(-38, 12 + ty, -46, 5 + ty);
    q.quadraticCurveTo(-49, 4 + ty, -48, 10 + ty);
    q.bezierCurveTo(-43, 23 + ty, -27, 29 + ty * .3, -12, 23);
    q.quadraticCurveTo(0, 20, 5, 12); q.closePath();
  };
  shape(c, outline, linear(c, 0, 6, -19, 26, special ? '#fff1d0' : d.light, tail), '#375268', .85);
  c.save(); c.beginPath(); outline(c); c.clip();
  if (special) {
    shape(c, q => { q.moveTo(-23, 12); q.bezierCurveTo(-26, 17, -22, 20, -31, 24);
      q.lineTo(-52, 27); q.lineTo(-51, -1); q.closePath(); }, '#263d55');
    for (const [x, y, rx, ry, color] of [
      [-27, 17, 3.4, 5.2, '#69c9d8'], [-34, 23, 3.9, 4.9, '#dc668a'],
      [-39, 13 + ty, 3.4, 5.8, '#5dc6dc'], [-44, 20 + ty, 3, 5, '#70cada'], [-21, 24, 3, 4.5, '#dc668a'],
    ]) diamond(c, x, y, rx, ry, color);
  } else {
    for (let row = 0; row < 4; row++) for (let col = 0; col < 10; col++) {
      const x = 2 - col * 4.7 + row % 2 * 2.35, y = 10 + row * 3.6 + Math.sin(col * .35) * 2 + ty * col * .018;
      line(c, q => { q.moveTo(x - 2, y); q.quadraticCurveTo(x, y + 3, x + 2, y); }, row % 2 ? '#f4f8ef7a' : '#243a5d3d', .48);
    }
  }
  line(c, q => { q.moveTo(0, 7); q.bezierCurveTo(-17, 14, -26, 23 + ty, -44, 10 + ty); }, '#fff8e9a0', .7);
  c.restore();
  if (['royal', 'moon', 'chrono', 'song'].includes(d.style)) {
    shape(c, q => { q.moveTo(-5, 9); q.quadraticCurveTo(-12, -3, -25, 4 + ty);
      q.quadraticCurveTo(-25, 13, -34, 13 + ty); q.quadraticCurveTo(-16, 18, -5, 9); }, fin + '9c', '#e5e9e9aa', .45);
    for (let i = 0; i < 4; i++) line(c, q => { q.moveTo(-6 - i * 3, 10 + i * .8); q.lineTo(-12 - i * 4, 3 + ty); }, '#fffae77a', .4);
  }
}

function drawAccessory(c, d, hx, hy) {
  if (d.accessory === 'flower' || d.accessory === 'rose') {
    const x = hx - 7, y = hy - 7;
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4;
      oval(c, x + Math.cos(a) * 2.3, y + Math.sin(a) * 2.3, 2, 1.9, d.accessory === 'rose' ? '#ed8caa' : '#fff0be', '#bc9e8055', .4); }
    oval(c, x, y, 1.3, 1.3, '#eac063', '#fff0c7', .4);
  } else if (d.accessory === 'diadem') {
    line(c, q => { q.moveTo(hx - 8, hy - 7); q.quadraticCurveTo(hx, hy - 10, hx + 7, hy - 8); }, '#e7c778', 1.7);
    diamond(c, hx + 1, hy - 9, 2, 3, '#9be4ca', '#f8e1a4');
  } else if (d.accessory === 'star') {
    diamond(c, hx - 7, hy - 7, 3, 4.3, '#fff0bc', '#c4b5df');
    oval(c, hx - 7, hy - 7, .8, .8, '#ffffff');
  } else {
    for (let i = 0; i < 4; i++) oval(c, hx - 8 + i * 1.9, hy - 7 - Math.sin(i * .65) * 1.4, .95, 1, '#fff0cd', '#bba4bb', .35);
  }
}

export function drawMermaid(c, s, t = 0, fish = null) {
  if (s.shape !== 'mermaid' && s.id !== 'chrono_void_mermaid') return false;
  const d = getMermaidDesign(s), p = mermaidPose(fish?.options?.reducedMotion || globalThis.__starlightSettings?.reducedMotion ? .9 : t);
  const special = d.style === 'roseveil', shiny = fish?.isShiny;
  const hair = fish?.hairColor || s.hairColors?.[0] || d.hairColors[0];
  const tail = shiny ? fish.shinyColors[0] : d.tail, fin = shiny ? fish.shinyColors[2] : d.fin;
  const skin = d.skin, shade = '#b88085', hx = 29, hy = -12 + p.head;
  c.save();
  try {
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.translate(special ? 16 : 12, 0);
    drawHair(c, d, hair, p);
    line(c, q => { q.moveTo(16, -6); q.quadraticCurveTo(10, 5, -2, 3 + p.arm); }, shade, 4);
    line(c, q => { q.moveTo(16, -6); q.quadraticCurveTo(10, 5, -2, 3 + p.arm); }, skin, 3);
    for (let i = 0; i < 3; i++) line(c, q => { q.moveTo(-1, 3 + p.arm); q.lineTo(-5 - i * .5, 1 + i * 1.2 + p.arm); }, skin, .65);
    drawTail(c, d, p, tail, fin, special);
    // Connected neck, shoulders and tapered torso.
    shape(c, q => { q.moveTo(24, -9); q.lineTo(29, -7); q.quadraticCurveTo(24, -2, 19, -1);
      q.quadraticCurveTo(13, 5, 5, 14); q.quadraticCurveTo(0, 15, -3, 9);
      q.quadraticCurveTo(7, 3, 8, -3); q.quadraticCurveTo(10, -10, 19, -10); q.closePath(); },
    linear(c, 9, -8, 20, 11, '#ffe3c8', skin), shade, .65);
    line(c, q => { q.moveTo(23, -7); q.quadraticCurveTo(18, -3, 15, -4); }, '#bc8a8655', .55);
    // Scalloped shell top, waist chain and pearl clasp.
    shape(c, q => { q.moveTo(9, -5); q.quadraticCurveTo(11, -10, 16, -5); q.quadraticCurveTo(21, -9, 23, -3);
      q.quadraticCurveTo(19, 1, 15, 4); q.quadraticCurveTo(10, 3, 8, 0); q.closePath(); },
    linear(c, 12, -7, 17, 4, '#fff0dc', d.bodice), '#76596e', .6);
    for (let i = 0; i < 4; i++) line(c, q => { q.moveTo(14 + i * .5, 2 - i * .2); q.quadraticCurveTo(11 + i * 2, -1, 11 + i * 2.7, -5); }, '#fff5dfbb', .45);
    line(c, q => { q.moveTo(-2, 9); q.quadraticCurveTo(2, 13, 6, 12); }, special || d.style === 'royal' ? '#e8c06b' : '#e6e2c4', 1);
    oval(c, 3, 12, 1.2, 1, '#fff0c9', '#a98b77', .35);
    // Forward arm with a relaxed wrist and readable fingers.
    line(c, q => { q.moveTo(22, -3); q.bezierCurveTo(29, 4 + p.arm, 32, 7 + p.arm, 38, 2 + p.arm); q.lineTo(45, -1 + p.arm); }, shade, 4.8);
    line(c, q => { q.moveTo(22, -3); q.bezierCurveTo(29, 4 + p.arm, 32, 7 + p.arm, 38, 2 + p.arm); q.lineTo(45, -1 + p.arm); }, skin, 3.5);
    for (let i = 0; i < 3; i++) line(c, q => { q.moveTo(44, -1 + p.arm); q.quadraticCurveTo(47, -1 + i * .65 + p.arm, 49 - i * .7, -2 + i * .9 + p.arm); }, skin, .75);
    // A larger, expressive three-quarter face reads on small catch cards.
    shape(c, q => { q.moveTo(hx - 8, hy - 5); q.quadraticCurveTo(hx - 3, hy - 12, hx + 5, hy - 8);
      q.quadraticCurveTo(hx + 9, hy - 4, hx + 8, hy); q.lineTo(hx + 10, hy + 3);
      q.quadraticCurveTo(hx + 9, hy + 4, hx + 7.5, hy + 4); q.quadraticCurveTo(hx + 7, hy + 10, hx, hy + 10);
      q.quadraticCurveTo(hx - 7, hy + 8, hx - 8, hy - 5); }, linear(c, hx - 5, hy - 8, hx + 4, hy + 9, '#ffe9d3', skin), shade, .65);
    oval(c, hx + 5.3, hy + 5.4, 2.4, 1.1, '#e89b9d66');
    oval(c, hx + 7.2, hy, 1, 2.15, '#fffbef'); oval(c, hx + 7.6, hy + .2, .7, 1.8, '#376d83');
    oval(c, hx + 1.7, hy + .7, 2.4, 3.1, '#fff9ed', '#624e68', .45);
    oval(c, hx + 2.3, hy + 1.1, 1.65, 2.5, special ? '#a35b82' : '#4c9ba8');
    oval(c, hx + 2.7, hy + 1.1, .8, 1.9, '#243952');
    oval(c, hx + 2.5, hy - .1, .75, .9, '#ffffff'); oval(c, hx + 1.5, hy + 2.2, .35, .35, '#ffffff');
    line(c, q => { q.moveTo(hx - .8, hy - .7); q.quadraticCurveTo(hx + 1.5, hy - 3.2, hx + 4, hy - .9); q.lineTo(hx + 4.6, hy - 2); }, '#443e57', .85);
    line(c, q => { q.moveTo(hx - .5, hy - 4.3); q.quadraticCurveTo(hx + 1.2, hy - 5.3, hx + 3.8, hy - 4); }, '#81546a', .6);
    line(c, q => { q.moveTo(hx + 3.3, hy + 7); q.quadraticCurveTo(hx + 5.3, hy + 8.1, hx + 6.8, hy + 6.6); }, '#b6657c', .65);
    // Side fringe frames the face and keeps the eyes unobscured.
    shape(c, q => { q.moveTo(hx - 8, hy + 3); q.bezierCurveTo(hx - 15, hy - 7, hx - 8, hy - 17, hx + 1, hy - 13);
      q.quadraticCurveTo(hx + 10, hy - 13, hx + 8, hy - 5); q.quadraticCurveTo(hx + 2, hy - 11, hx - 3, hy - 6);
      q.quadraticCurveTo(hx - 4, hy - 1, hx - 8, hy + 3); }, hair, '#3b3d5755', .6);
    line(c, q => { q.moveTo(hx - 8, hy - 2); q.quadraticCurveTo(hx - 9, hy - 12, hx + 1, hy - 11); }, '#fff1dc66', .85);
    for (const [x, len] of [[hx - 7, special ? 17 : 11], [hx - 11, special ? 13 : 8]]) {
      line(c, q => { q.moveTo(x, hy - 3); q.bezierCurveTo(x - 5, hy + 2, x + 1, hy + len - 3, x - 5, hy + len); }, '#42374f', 2.8);
      line(c, q => { q.moveTo(x, hy - 3); q.bezierCurveTo(x - 5, hy + 2, x + 1, hy + len - 3, x - 5, hy + len); }, hair, 1.9);
    }
    oval(c, hx - 6.5, hy + 4, 1.5, 2.1, skin, shade, .35); oval(c, hx - 6.5, hy + 6.5, .8, 1.2, '#fff1c9', '#af8b75', .4);
    drawAccessory(c, d, hx, hy);
    if (special) {
      diamond(c, 20, -1, 1.3, 2, '#72d4df', '#fff5d6');
      diamond(c, -32, -5, 1.5, 2.6, '#fff2bf'); diamond(c, -63, 31 + p.fluke, 1.3, 2.2, '#c2edf3');
    }
  } finally { c.restore(); }
  return true;
}
