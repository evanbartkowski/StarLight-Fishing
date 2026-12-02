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
  const hairTip = d.fin || '#a855f7';
  // Flowing, rounded colorful waves with an exotic jewel-toned sheen.
  shape(c, q => {
    q.moveTo(34, -19 + p.head); q.bezierCurveTo(29, -33, 12, -33, 6, -28);
    q.bezierCurveTo(-3, -30, -10, -23 + h, -20, -24 + h);
    q.quadraticCurveTo(-30, -28 + h, -34, -23 + h); q.quadraticCurveTo(-30, -17 + h, -20, -19 + h);
    q.bezierCurveTo(-24, -12 + h, -32, -10 + h, -26, -8 + h);
    q.quadraticCurveTo(-18, -4 + h, -7, -16 + h);
    q.bezierCurveTo(-12, -3, -6, 2 + h, 3, -4 + h);
    q.quadraticCurveTo(12, -8, 16, -5); q.lineTo(28, -3); q.closePath();
  }, linear(c, 20, -32, -14, 2, hair, hairTip), '#31234d99', .75);
  for (let i = 0; i < 5; i++) {
    line(c, q => { q.moveTo(21 - i * 2, -26 + i * 1.2);
      q.bezierCurveTo(7 - i * 2, -34 + i * 2, -7, -12 - i + h, -25 + i * 2, -20 + i * 1.8 + h); },
    i % 2 ? '#ffffff66' : '#fef08a38', .7);
  }
  if (['royal', 'roseveil'].includes(style)) {
    oval(c, 14, -32, 7.8, 6.9, linear(c, 10, -39, 19, -25, hair, hairTip), '#31234d99', .7);
    line(c, q => { q.moveTo(8, -33); q.quadraticCurveTo(13, -39, 18, -34); q.quadraticCurveTo(20, -30, 13, -28); }, '#ffffff80', .9);
    line(c, q => { q.moveTo(10, -26); q.quadraticCurveTo(15, -29, 20, -26); }, style === 'roseveil' ? '#54c3d2' : '#fbbf24', 2.2);
  } else if (style === 'song') {
    shape(c, q => { q.moveTo(16, -24); q.bezierCurveTo(4, -38, -8, -33 + h, -12, -26 + h);
      q.bezierCurveTo(-18, -19 + h, -9, -18 + h, -16, -10 + h); q.quadraticCurveTo(-1, -11 + h, 1, -23 + h);
      q.quadraticCurveTo(4, -30, 16, -24); }, linear(c, -8, -34, 9, -12, '#ffe4f2', hair), '#4c2d6e88', .65);
    oval(c, 11, -25, 2.1, 2, '#f0abfc', '#fff0dc', .5);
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
    q.moveTo(-2, 10.5); q.bezierCurveTo(-12, 12, -18, 19 + ty * .2, -30, 16 + ty * .5);
    q.quadraticCurveTo(-38, 12 + ty, -46, 5 + ty);
    q.quadraticCurveTo(-49, 4 + ty, -48, 10 + ty);
    q.bezierCurveTo(-43, 23 + ty, -27, 29 + ty * .3, -12, 23);
    q.quadraticCurveTo(-1, 22, 5.5, 15); q.closePath();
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
  line(c, q => { q.moveTo(-1, 12); q.bezierCurveTo(-17, 14, -26, 23 + ty, -44, 10 + ty); }, '#fff8e9a0', .7);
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

function drawBody(c, d, tail, special) {
  // One continuous neck-to-hip contour, with the tail overlapping the hip seam.
  shape(c, q => {
    q.moveTo(22, -13); q.bezierCurveTo(22, -10, 21, -8, 18, -7);
    q.bezierCurveTo(12, -8, 10, -4, 9, 0);
    q.bezierCurveTo(7, 4, 4, 6, 0, 8); q.quadraticCurveTo(-2, 10, -3, 12);
    q.quadraticCurveTo(0, 16, 4, 16);
    q.bezierCurveTo(8, 12, 9, 9, 13, 7);
    q.bezierCurveTo(17, 5, 21, 3, 23, -1);
    q.quadraticCurveTo(25, -4, 27, -6); q.quadraticCurveTo(28, -8, 28.5, -10);
    q.bezierCurveTo(26, -11, 24, -12, 22, -13); q.closePath();
  }, linear(c, 12, -8, 19, 12, '#ffead7', d.skin), '#a7767b', .55);
  line(c, q => { q.moveTo(23.5, -9); q.quadraticCurveTo(21.5, -5.2, 18, -4.9); }, '#b47f7d65', .6);
  line(c, q => { q.moveTo(14.5, 4.6); q.quadraticCurveTo(11, 6.9, 7.5, 8.2); }, '#ba8a812c', .7);

  // Fitted scalloped shell bodice follows the ribcage instead of floating over it.
  shape(c, q => {
    q.moveTo(11.3, -4.2); q.quadraticCurveTo(13.7, -8, 16.8, -4.2);
    q.quadraticCurveTo(20.6, -7.2, 23.6, -2.4);
    q.quadraticCurveTo(22.3, 1.2, 19, 2.5); q.quadraticCurveTo(16, 5, 12, 4);
    q.quadraticCurveTo(10.1, 1, 10.8, -1.2); q.closePath();
  }, linear(c, 14, -6, 18, 4, '#fff0dd', d.bodice), '#806078', .55);
  for (const [x, y] of [[11.9, -3.5], [14, -5.4], [16.3, -3.9], [19.2, -4.6], [22.1, -2.8]]) {
    line(c, q => { q.moveTo(16.8, 2.5); q.quadraticCurveTo(x + .4, -.5, x, y); }, '#fff5dfb3', .42);
  }
  oval(c, 17.4, 1.8, 1, 1.15, special ? '#88d6dc' : '#fff0c9', '#c0a480', .3);

  // A curved high-waist scale cuff conceals the skin/tail overlap in every pose.
  shape(c, q => {
    q.moveTo(-3.1, 10.9); q.quadraticCurveTo(1, 14.8, 6, 14);
    q.quadraticCurveTo(4.2, 18.3, -.1, 18.1); q.quadraticCurveTo(-3.1, 15.6, -3.1, 10.9);
  }, linear(c, 0, 11, 2, 19, d.light, tail), '#4e778575', .4);
  line(c, q => { q.moveTo(-2.8, 11.2); q.quadraticCurveTo(1, 14.9, 5.7, 14.2); },
    special || d.style === 'royal' ? '#e6bd71' : '#f1e8d1', .85);
  oval(c, 2.5, 14.2, 1.05, .8, '#fff0d2', '#b0957d', .3);
}

function drawForwardArm(c, d, p) {
  const a = p.arm * .75;
  // Shoulder, elbow and wrist share a tapered contour, avoiding a uniform tube.
  shape(c, q => {
    q.moveTo(20.5, -5); q.bezierCurveTo(23, -5.6, 24.3, -2.3, 26.5, .4 + a);
    q.bezierCurveTo(28.5, 3.2 + a, 30.2, 5 + a, 32.7, 4.2 + a);
    q.bezierCurveTo(36, 3, 38.7, -.1 + a, 42, -1.6 + a);
    q.quadraticCurveTo(44, -2.8 + a, 46, -3 + a);
    q.quadraticCurveTo(47.3, -2.6 + a, 45.7, -1.3 + a);
    q.bezierCurveTo(42.8, .9 + a, 39.9, 2.5 + a, 36.6, 5.2 + a);
    q.bezierCurveTo(33.3, 8.1 + a, 30, 7.8 + a, 27, 5.5 + a);
    q.bezierCurveTo(23.3, 2.7, 22, -.1, 19.5, -1.7);
    q.quadraticCurveTo(19.1, -3.7, 20.5, -5); q.closePath();
  }, linear(c, 28, 0, 30, 7, '#ffe7d1', d.skin), '#a9797c', .45);
  line(c, q => { q.moveTo(24, -1.5); q.quadraticCurveTo(28, 5.3 + a, 32, 5.9 + a); }, '#fff1dc99', .65);
  for (let i = 0; i < 3; i++) {
    line(c, q => { q.moveTo(44.3, -1.8 + a + i * .4);
      q.quadraticCurveTo(47.3, -2.1 + a - i * .15, 49.8 - i * .65, -3.9 + a + i * .7); }, d.skin, .7);
  }
  line(c, q => { q.moveTo(43.8, -2.7 + a); q.quadraticCurveTo(43.8, -4.5 + a, 45.3, -4.5 + a); }, d.skin, .8);
}

function drawAlmondEye(c, x, y, scale, iris) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  const contour = q => {
    q.moveTo(-2.55, .15); q.bezierCurveTo(-1.55, -2.05, 1.35, -2.1, 2.55, -.1);
    q.quadraticCurveTo(.6, 2.05, -1.55, 1.35); q.quadraticCurveTo(-2.15, .9, -2.55, .15);
  };
  shape(c, contour, '#fffaf7');
  c.save(); c.beginPath(); contour(c); c.clip();
  oval(c, .35, .12, 1.48, 1.78, iris);
  oval(c, .45, .35, .72, 1.08, '#1e1b4b');
  oval(c, -.22, -.62, .56, .62, '#ffffff');
  oval(c, .95, .75, .28, .28, '#f0fdff');
  c.restore();
  // Graceful upper lash arc with a sweet outer flick; skip muddy lower lid shadow.
  line(c, q => { q.moveTo(-2.65, .05); q.bezierCurveTo(-1.55, -2.15, 1.35, -2.15, 2.65, -.1); }, '#3b234a', .82);
  line(c, q => { q.moveTo(-2.25, -.35); q.quadraticCurveTo(-2.95, -.75, -3.35, -1.25); }, '#3b234a', .62);
  line(c, q => { q.moveTo(2.25, -.45); q.quadraticCurveTo(2.75, -.85, 3.05, -1.15); }, '#3b234a', .48);
  c.restore();
}

function drawFace(c, d, hair, p) {
  const hx = 30, hy = -16 + p.head;
  // Soft, graceful 3/4 oval face silhouette without harsh angular/pointed protrusions.
  const outline = q => {
    q.moveTo(hx - 7.1, hy - 3.6);
    q.bezierCurveTo(hx - 6.2, hy - 11.8, hx + 2.8, hy - 13.4, hx + 6.9, hy - 7.8);
    q.bezierCurveTo(hx + 8.7, hy - 4.5, hx + 8.6, hy - .5, hx + 8.4, hy + 2.0);
    q.bezierCurveTo(hx + 8.1, hy + 5.1, hx + 6.3, hy + 7.6, hx + 3.2, hy + 8.4);
    q.bezierCurveTo(hx + 1.0, hy + 8.9, hx - 1.3, hy + 8.1, hx - 2.4, hy + 6.9);
    q.bezierCurveTo(hx - 5.4, hy + 4.3, hx - 7.3, hy + .6, hx - 7.1, hy - 3.6);
  };
  shape(c, outline, linear(c, hx - 3.5, hy - 7.5, hx + 4.5, hy + 8, '#fff1e6', d.skin), '#b37b86', .45);
  // Warm rosy blush across both cheeks.
  oval(c, hx + 2.5, hy + 3.3, 2.5, 1.35, '#ff6e9c48');
  oval(c, hx + 6.9, hy + 2.5, 1.25, .85, '#ff6e9c33');
  const eyeColor = d.style === 'roseveil' ? '#fb7185'
    : d.style === 'chrono' ? '#a855f7'
    : d.style === 'song' ? '#38bdf8'
    : d.style === 'moon' ? '#c084fc'
    : d.style === 'royal' ? '#22d3ee'
    : '#2dd4bf';
  drawAlmondEye(c, hx + 6.0, hy - .2, .68, eyeColor);
  drawAlmondEye(c, hx + 1.4, hy + .05, 1.06, eyeColor);
  // Gentle expressive brows & a tiny delicate nose accent.
  line(c, q => { q.moveTo(hx - 1.1, hy - 3.2); q.quadraticCurveTo(hx + 1.1, hy - 4.3, hx + 3.4, hy - 3.3); }, '#86536b', .48);
  line(c, q => { q.moveTo(hx + 5.1, hy - 3.3); q.quadraticCurveTo(hx + 6.1, hy - 3.7, hx + 7.1, hy - 3.1); }, '#86536b99', .38);
  oval(c, hx + 5.0, hy + 1.8, .48, .35, '#c7858d88');
  // Sweet coral-rose smile with a tiny pearl gloss highlight.
  shape(c, q => {
    q.moveTo(hx + 3.7, hy + 4.9);
    q.quadraticCurveTo(hx + 5.4, hy + 4.3, hx + 6.8, hy + 4.65);
    q.quadraticCurveTo(hx + 5.4, hy + 6.25, hx + 3.7, hy + 4.9);
    q.closePath();
  }, '#f47296');
  line(c, q => { q.moveTo(hx + 3.8, hy + 4.85); q.quadraticCurveTo(hx + 5.3, hy + 5.45, hx + 6.75, hy + 4.65); }, '#9d4365', .42);
  oval(c, hx + 5.2, hy + 5.45, .65, .28, '#fff5f8cc');

  // Swept colorful side locks framing the forehead and cheek softly.
  const hairDeep = d.fin || '#7c3aed';
  shape(c, q => {
    q.moveTo(hx - 7.2, hy + 1.8);
    q.bezierCurveTo(hx - 13, hy - 7, hx - 7.8, hy - 17, hx + 1.6, hy - 14.5);
    q.quadraticCurveTo(hx + 10.6, hy - 13.5, hx + 7.3, hy - 6.2);
    q.quadraticCurveTo(hx + 3.0, hy - 10.8, hx - 2.8, hy - 7.4);
    q.quadraticCurveTo(hx - 3.8, hy - 2, hx - 7.2, hy + 1.8);
  }, linear(c, hx, hy - 14, hx - 8, hy + 2, hair, hairDeep), '#3b255955', .5);
  line(c, q => { q.moveTo(hx - 8, hy - 2); q.quadraticCurveTo(hx - 9, hy - 12, hx + 1.5, hy - 12); }, '#ffffff80', .75);
  for (const [x, len] of [[hx - 7, d.style === 'roseveil' ? 16 : 11], [hx - 10, d.style === 'roseveil' ? 12 : 8]]) {
    line(c, q => { q.moveTo(x, hy - 3); q.bezierCurveTo(x - 5, hy + 2, x + 1, hy + len - 3, x - 5, hy + len); }, '#3b255966', 2.4);
    line(c, q => { q.moveTo(x, hy - 3); q.bezierCurveTo(x - 5, hy + 2, x + 1, hy + len - 3, x - 5, hy + len); }, hair, 1.8);
  }
  oval(c, hx - 6.1, hy + 2.5, 1.3, 1.85, d.skin, '#b37b8699', .3);
  oval(c, hx - 6.1, hy + 4.8, .75, 1.05, '#fff5cc', '#c49680', .35);
  drawAccessory(c, d, hx, hy);
}

export function drawMermaid(c, s, t = 0, fish = null) {
  if (s.shape !== 'mermaid' && s.id !== 'chrono_void_mermaid') return false;
  const d = getMermaidDesign(s), p = mermaidPose(fish?.options?.reducedMotion || globalThis.__starlightSettings?.reducedMotion ? .9 : t);
  const special = d.style === 'roseveil', shiny = fish?.isShiny;
  const hair = fish?.hairColor || s.hairColors?.[0] || d.hairColors[0];
  const tail = shiny ? fish.shinyColors[0] : d.tail, fin = shiny ? fish.shinyColors[2] : d.fin;
  c.save();
  try {
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.translate(special ? 16 : 12, 0);
    drawHair(c, d, hair, p);
    // The far arm stays behind the torso and is attached at the same shoulder.
    line(c, q => { q.moveTo(15, -5); q.bezierCurveTo(11, -1, 5, -.6, 2, -1.8 + p.arm * .8);
      q.lineTo(-3, -4 + p.arm * .8); }, '#a9797c', 3.5);
    line(c, q => { q.moveTo(15, -5); q.bezierCurveTo(11, -1, 5, -.6, 2, -1.8 + p.arm * .8);
      q.lineTo(-3, -4 + p.arm * .8); }, d.skin, 2.6);
    for (let i = 0; i < 3; i++) line(c, q => { q.moveTo(-2.8, -3.8 + p.arm * .8);
      q.lineTo(-6.8 - i * .45, -4.2 + i * .8 + p.arm * .8); }, d.skin, .65);
    drawTail(c, d, p, tail, fin, special);
    drawBody(c, d, tail, special);
    drawForwardArm(c, d, p);
    drawFace(c, d, hair, p);
    if (special) {
      diamond(c, 20, -1, 1.3, 2, '#72d4df', '#fff5d6');
      diamond(c, -32, -5, 1.5, 2.6, '#fff2bf'); diamond(c, -63, 31 + p.fluke, 1.3, 2.2, '#c2edf3');
    }
  } finally { c.restore(); }
  return true;
}
