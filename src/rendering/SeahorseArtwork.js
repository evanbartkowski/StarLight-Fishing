import { shape, oval, line, linear } from './CreatureInk.js';

// Original reference-inspired artwork in the existing 60 x 84 local frame.
// Fish owns facing and scale; every appendage remains attached to its joint.
const PALETTES = {
  golden_seahorse: ['#efa62f', '#ffe5a1', '#c96c24'],
  realm_1_crested_seahorse: ['#e7a539', '#ffe7a6', '#cb752c'],
  realm_2_glowroot_horsesea: ['#459e94', '#c8eed0', '#287d78'],
  realm_2_visitor_2: ['#8098f4', '#d6e0ff', '#4569d2'],
  realm_3_sundial_seahorse: ['#ad95d8', '#ffdf9b', '#8a67b2'],
  realm_4_corinthian_seahorse: ['#62ac98', '#e5e7b9', '#b6924c'],
  realm_5_cloudlace_seahorse: ['#8b9df1', '#e4e9ff', '#5874d6'],
  realm_6_brimstone_seahorse: ['#db7940', '#ffdc83', '#a84229'],
  realm_7_hourglass_seahorse: ['#768ff0', '#d7e3ff', '#4763bc'],
  realm_7_visitor_2: ['#9d7bd3', '#ead4fa', '#6158a9'],
};

export function seahorsePose(time = 0, reducedMotion = false) {
  const t = reducedMotion ? .9 : Number.isFinite(time) ? time : 0;
  return {
    head: Math.sin(t * .6) * .035,
    curl: Math.sin(t * .55) * 2.1,
    flutter: Math.sin(t * 5.5),
    frond: Math.sin(t * 1.2 + .7) * 1.25,
  };
}

export function drawSeahorse(c, s, t = 0, fish = null) {
  if (s.shape !== 'seahorse' || s.id === 'realm_7_deep_1') return false;
  const palette = PALETTES[s.id] || [s.primaryColor || '#8098ed', s.secondaryColor || '#dce6ff', s.finColor || '#516cc3'];
  const primary = fish?.isShiny ? fish.shinyColors[0] : palette[0];
  const light = palette[1], fin = fish?.isShiny ? fish.shinyColors[2] : palette[2];
  const gold = /golden|crested|brimstone/.test(s.id), ink = gold ? '#462d25' : '#1e304c';
  const { head, curl, flutter, frond } = seahorsePose(t, fish?.options?.reducedMotion || globalThis.__starlightSettings?.reducedMotion);
  const leafy = /glowroot/.test(s.id), cloud = /cloudlace/.test(s.id), sundial = /sundial/.test(s.id);
  c.save();
  try {
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (s.id === 'realm_7_visitor_2') c.scale(1, -1);
    if (sundial) {
      line(c, q => q.arc(-4, -3, 20, -2.2, 1.65), '#dcc17f', .7);
      for (let i = 0; i < 9; i++) {
        const a = -2.1 + i * .45;
        line(c, q => { q.moveTo(-4 + Math.cos(a) * 18, -3 + Math.sin(a) * 18); q.lineTo(-4 + Math.cos(a) * 22, -3 + Math.sin(a) * 22); }, '#e6d19b', .8);
      }
    }
    // Fast dorsal propulsion behind a stable upright torso.
    c.save(); c.translate(-13, -5); c.scale(.8 + flutter * .18, 1);
    shape(c, q => { q.moveTo(1, -8); q.lineTo(-5, -11); q.quadraticCurveTo(-12, -10, -9, -5);
      q.quadraticCurveTo(-15, -1, -10, 2); q.quadraticCurveTo(-13, 7, -7, 10); q.lineTo(0, 9); q.closePath(); }, fin + 'bb', ink, 1.1);
    for (let i = 0; i < 5; i++) line(c, q => { q.moveTo(1, -5 + i * 2.5); q.lineTo(-8 - Math.sin(i * .8) * 2, -8 + i * 4); }, light + 'c9', .7);
    c.restore();
    // A thick continuous tail spirals inward; the tip slowly tightens its grip.
    shape(c, q => { q.moveTo(-11, 7); q.bezierCurveTo(-14, 20, -4, 34, 9, 31);
      q.bezierCurveTo(21 + curl, 29, 22 + curl, 13, 12 + curl, 13);
      q.bezierCurveTo(3 + curl, 12, 2 + curl, 24, 11 + curl, 24);
      q.lineTo(12 + curl, 21); q.bezierCurveTo(7 + curl, 22, 8 + curl, 17, 12 + curl, 17);
      q.bezierCurveTo(17 + curl, 18, 16 + curl, 26, 8, 27);
      q.bezierCurveTo(1, 28, -2, 17, 2, 11); q.closePath(); }, primary, ink, 1.7);
    shape(c, q => { q.moveTo(-9, 14); q.quadraticCurveTo(-7, 29, 8, 29);
      q.quadraticCurveTo(17 + curl, 28, 18 + curl, 20); q.quadraticCurveTo(15 + curl, 27, 7, 26);
      q.quadraticCurveTo(0, 26, -5, 13); q.closePath(); }, light);
    for (const [x, y, dx, dy] of [[-9,17,5,-2],[-6,23,5,-3],[0,28,1,-4],[8,29,-1,-3],[15,26,-3,-2],[18,20,-4,0]]) {
      const shift = x > 10 ? curl : 0;
      line(c, q => { q.moveTo(x + shift, y); q.lineTo(x + dx + shift, y + dy); }, fin, 1.3);
    }
    // Round chest, angular back and pale, individually separated belly plates.
    shape(c, q => { q.moveTo(-5, -19); q.lineTo(-12, -14); q.lineTo(-16, -4);
      q.quadraticCurveTo(-18, 7, -8, 15); q.quadraticCurveTo(-1, 18, 4, 9);
      q.quadraticCurveTo(10, 0, 1, -7); q.lineTo(-1, -14); q.closePath(); }, linear(c, -13, -5, 7, 5, fin, primary), ink, 1.7);
    shape(c, q => { q.moveTo(-2, -12); q.lineTo(2, -7); q.quadraticCurveTo(9, 0, 3, 10);
      q.lineTo(-2, 14); q.lineTo(-8, 11); q.lineTo(-10, 6); q.lineTo(-8, 0); q.closePath(); }, light, ink, .9);
    for (let i = 0; i < 5; i++) {
      const y = -7 + i * 4;
      line(c, q => { q.moveTo(-10 + Math.abs(i - 2) * 1.2, y); q.quadraticCurveTo(-3, y + 3, 4 - Math.abs(i - 2) * 1.4, y + 1); }, fin, 1.15);
      shape(c, q => { q.moveTo(-14, y - 1); q.lineTo(-10, y); q.lineTo(-10, y + 3); q.lineTo(-14, y + 2); q.closePath(); }, primary);
    }
    for (const [x, y, reach] of [[-9,-17,9],[-14,-9,8],[-15,0,6]]) {
      shape(c, q => { q.moveTo(x + 3, y + 3); q.lineTo(x - reach, y - 5 + frond * .35);
        q.lineTo(x - reach + 1, y + 1); q.lineTo(x - 2, y + 6); q.closePath(); }, primary, ink, 1.2);
      line(c, q => { q.moveTo(x - 1, y + 2); q.lineTo(x - reach + 2, y - 2 + frond * .35); }, light, 1);
    }
    // The horse-like head nods about the neck joint; the long muzzle stays rigid.
    c.save(); c.translate(-4, -13); c.rotate(head); c.translate(4, 13);
    shape(c, q => { q.moveTo(-9, -10); q.lineTo(-9, -18); q.lineTo(-5, -24);
      q.lineTo(-3, -31); q.lineTo(1, -35); q.lineTo(9, -34); q.lineTo(13, -29);
      q.lineTo(12, -24); q.lineTo(26, -21); q.lineTo(26, -16); q.lineTo(12, -18);
      q.lineTo(7, -16); q.lineTo(2, -19); q.lineTo(-2, -12); q.lineTo(-2, -7); q.closePath(); }, primary, ink, 1.7);
    shape(c, q => { q.moveTo(-4, -26); q.lineTo(-5, -34); q.lineTo(-2, -40);
      q.lineTo(8, -40); q.lineTo(6, -36); q.lineTo(0, -31); q.closePath(); }, primary, ink, 1.5);
    line(c, q => { q.moveTo(-3, -34); q.lineTo(0, -38); q.lineTo(6, -38); }, light, 1.5);
    shape(c, q => { q.moveTo(-4, -27); q.lineTo(-11, -34); q.lineTo(-14, -31);
      q.lineTo(-12, -25); q.lineTo(-7, -22); q.closePath(); }, fin, ink, 1.2);
    line(c, q => { q.moveTo(0, -32); q.lineTo(7, -32); q.lineTo(10, -29); }, light, 1.6);
    shape(c, q => { q.moveTo(0, -22); q.lineTo(5, -18); q.lineTo(11, -20); q.lineTo(25, -18);
      q.lineTo(25, -20); q.lineTo(10, -23); q.closePath(); }, light);
    line(c, q => { q.moveTo(25, -20); q.lineTo(25, -17); }, ink, 1.4);
    oval(c, 6, -27, 2, 2.1, ink); oval(c, 6.6, -27.6, .75, .85, '#fff9e9');
    line(c, q => { q.moveTo(2.5, -29.5); q.lineTo(6, -30); q.lineTo(8.5, -29); }, fin, .9);
    line(c, q => { q.moveTo(-5, -20); q.lineTo(-2, -23); }, light, 1.1);
    c.restore();
    // Pectoral strokes use their own anchored, fast beat.
    c.save(); c.translate(-1, -6); c.scale(1, .7 + flutter * .22);
    shape(c, q => { q.moveTo(0, 0); q.lineTo(6, -5); q.lineTo(12, -3);
      q.lineTo(14, 1); q.lineTo(10, 5); q.lineTo(4, 4); q.closePath(); }, primary + 'd9', ink, 1);
    for (let i = 0; i < 3; i++) line(c, q => { q.moveTo(1, 0); q.lineTo(10 + i, -2 + i * 2.3); }, light, .7);
    c.restore();
    if (leafy || cloud) for (const [x, y] of [[-14,-11],[-15,1],[-7,17]]) {
      shape(c, q => { q.moveTo(x, y); q.quadraticCurveTo(x - 10 - frond, y - 5, x - 8, y + 4);
        q.quadraticCurveTo(x - 4, y + 7, x, y); }, light + 'a8', fin, .8);
    }
    if (/hourglass/.test(s.id) || s.id === 'realm_7_visitor_2') {
      line(c, q => { q.moveTo(-6, -2); q.lineTo(-1, -2); q.lineTo(-6, 6); q.lineTo(-1, 6); q.closePath(); }, '#faf0ff', .85);
    }
  } finally { c.restore(); }
  return true;
}
