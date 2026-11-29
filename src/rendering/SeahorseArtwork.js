import { shape, oval, line, linear, eye } from './CreatureInk.js';

const PALETTES = {
  golden_seahorse: ['#d5a34f', '#ffe6a1', '#bd783e'],
  realm_2_glowroot_horsesea: ['#43988b', '#b2e7bb', '#61c8be'],
  realm_2_visitor_2: ['#6867a3', '#b9d6e8', '#7cdccf'],
  realm_3_sundial_seahorse: ['#a299c4', '#f7dfb0', '#d4b46c'],
  realm_4_corinthian_seahorse: ['#4d9f91', '#d0e4bb', '#bda469'],
  realm_5_cloudlace_seahorse: ['#9ca9d4', '#e5e5f5', '#d7bce5'],
  realm_6_brimstone_seahorse: ['#bb6652', '#f7d391', '#e79558'],
  realm_7_hourglass_seahorse: ['#6b86af', '#b6d9e0', '#b6afd8'],
  realm_7_visitor_2: ['#8e76b7', '#e3ccef', '#80c9cd'],
};

export function drawSeahorse(c, s, t = 0, fish = null) {
  if (s.shape !== 'seahorse' || s.id === 'realm_7_deep_1') return false;
  const palette = PALETTES[s.id] || [s.primaryColor || '#a899bd', s.secondaryColor || '#e6dec1', s.finColor || '#83c3c5'];
  const primary = fish?.isShiny ? fish.shinyColors[0] : palette[0], light = palette[1], fin = fish?.isShiny ? fish.shinyColors[2] : palette[2];
  const reduced = fish?.options?.reducedMotion || globalThis.__starlightSettings?.reducedMotion;
  const clock = reduced ? .9 : t, curl = Math.sin(clock * .45) * .9, flutter = Math.sin(clock * 2.8) * 1.1;
  const sundial = s.id === 'realm_3_sundial_seahorse', inverted = s.id === 'realm_7_visitor_2';
  const leafy = /glowroot|visitor_2/.test(s.id) && s.zone === 2, cloud = s.id === 'realm_5_cloudlace_seahorse';
  c.save();
  try {
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (inverted) c.scale(1, -1);
    if (sundial) {
      line(c, q => q.arc(-4, -4, 19, -2.25, 1.5), '#cfb57a', .65);
      for (let i = 0; i < 9; i++) { const a = -2.2 + i * .45;
        line(c, q => { q.moveTo(-4 + Math.cos(a) * 18, -4 + Math.sin(a) * 18); q.lineTo(-4 + Math.cos(a) * 21, -4 + Math.sin(a) * 21); }, '#e0c78d', .65); }
    }
    // A pleated dorsal fan built from curved lobes, with attached fin rays.
    shape(c, q => { q.moveTo(-10, -12); q.bezierCurveTo(-18, -15, -24 - flutter, -14, -23, -8);
      q.quadraticCurveTo(-28, -4, -22, -1); q.quadraticCurveTo(-27, 4, -21, 6);
      q.quadraticCurveTo(-22, 12, -12, 10); q.lineTo(-6, 2); q.closePath(); },
    linear(c, -8, -8, -25, 5, light + 'ba', fin + '50'), fin + 'ce', .6);
    for (let i = 0; i < 6; i++) line(c, q => { q.moveTo(-9, -5 + i * 1.8); q.quadraticCurveTo(-15, -5 + i * 2, -22 - flutter * .7, -12 + i * 4.1); }, light + 'b5', .45);
    // Uninterrupted taper into a prehensile curl, instead of a separate tail loop.
    shape(c, q => { q.moveTo(-7, 9); q.bezierCurveTo(-13, 19, -8, 32, 4 + curl, 32);
      q.bezierCurveTo(16 + curl, 32, 19 + curl, 18, 9 + curl, 17);
      q.bezierCurveTo(2, 15, 0, 24, 7, 25); q.bezierCurveTo(4, 22, 7, 19, 10, 21);
      q.bezierCurveTo(16, 25, 10, 31, 4, 28); q.bezierCurveTo(-3, 26, -4, 18, 1, 13); q.closePath(); },
    linear(c, -7, 12, 10, 30, light, primary), '#314e63', .75);
    line(c, q => { q.moveTo(-6, 15); q.bezierCurveTo(-10, 27, 5, 34, 13, 25); }, light + 'b0', .65);
    // Coral-shaped coronet follows the back of the curved neck.
    for (const [x, y, a] of [[-3, -29, -.3], [-8, -25, -.5], [-13, -18, -.7], [-15, -10, -1], [-15, -1, -1.2]]) {
      shape(c, q => { q.moveTo(x + 2, y + 3); q.quadraticCurveTo(x - 2, y - 2, x - (leafy ? 7 : 4), y - 6 + a);
        q.quadraticCurveTo(x - 6, y + 3, x, y + 5); q.closePath(); }, linear(c, x, y, x - 5, y - 5, primary, fin), '#426075', .5);
    }
    // Arched neck, rounded chest and a horse-like forehead.
    shape(c, q => { q.moveTo(-5, 17); q.bezierCurveTo(-17, 13, -19, 0, -11, -11);
      q.bezierCurveTo(-7, -16, -2, -18, -4, -23); q.quadraticCurveTo(-7, -28, -1, -31);
      q.quadraticCurveTo(5, -35, 10, -29); q.quadraticCurveTo(13, -24, 10, -21);
      q.lineTo(22, -17); q.quadraticCurveTo(25, -15, 21, -12); q.lineTo(10, -15);
      q.quadraticCurveTo(6, -13, 3, -15); q.quadraticCurveTo(-5, -10, -1, -5);
      q.bezierCurveTo(6, 2, 4, 12, -5, 17); q.closePath(); },
    linear(c, -15, -23, 7, 12, primary, light), '#34566a', .8);
    // Light belly plates, ringed armor and pearl markings.
    shape(c, q => { q.moveTo(-2, -9); q.bezierCurveTo(-4, -2, 6, 4, -3, 14);
      q.quadraticCurveTo(-8, 13, -9, 10); q.quadraticCurveTo(-4, 0, -7, -6); q.closePath(); }, light + '99');
    for (let i = 0; i < 7; i++) {
      const y = -7 + i * 3;
      line(c, q => { q.moveTo(-11 - Math.sin(i * .5) * 2, y); q.quadraticCurveTo(-4, y + 4, i < 2 ? -2 : 2 - i * .45, y + 1.4); }, '#355d705b', .6);
      line(c, q => { q.moveTo(-10 - Math.sin(i * .5) * 2, y - .7); q.quadraticCurveTo(-4, y + 2.5, i < 2 ? -2 : 2 - i * .45, y + .5); }, light + 'cb', .55);
      oval(c, -10.5, y + .3, .6, .65, light);
    }
    // Cheek, tubular muzzle and calm, bright eye.
    oval(c, 3.5, -24, 6.7, 5.7, linear(c, 0, -30, 7, -20, light, primary));
    line(c, q => { q.moveTo(9, -19); q.lineTo(21, -15); }, light + 'cc', 1.7);
    oval(c, 21.7, -14.7, 1.3, 1.9, light, '#456075', .6);
    oval(c, 22.1, -14.6, .45, 1, '#294556');
    eye(c, 5, -24.5, 2.5, '#447e88');
    line(c, q => { q.moveTo(2, -27.4); q.quadraticCurveTo(5, -29.2, 7.7, -26.8); }, '#436176', .6);
    line(c, q => { q.moveTo(1, -20.5); q.quadraticCurveTo(4, -18.2, 7, -20); }, light + 'c0', .6);
    shape(c, q => { q.moveTo(-1, -29); q.quadraticCurveTo(-3, -38, 2, -35); q.quadraticCurveTo(5, -33, 4, -30); }, fin, '#446278', .6);
    line(c, q => { q.moveTo(0, -31); q.lineTo(0, -34); }, light, .65);
    shape(c, q => { q.moveTo(-1, -6); q.quadraticCurveTo(10 + flutter, -9, 12, -3);
      q.quadraticCurveTo(9, 2, 2, 0); q.closePath(); }, fin + '75', light + 'ba', .5);
    for (let i = 0; i < 3; i++) line(c, q => { q.moveTo(0, -5); q.lineTo(9 + flutter, -6 + i * 2); }, light + 'bb', .4);
    if (leafy || cloud) {
      for (const [x, y] of [[-13, -14], [-14, 2], [-6, 18]]) {
        shape(c, q => { q.moveTo(x + 1, y); q.bezierCurveTo(x - 4, y - 5, x - 10 - flutter, y, x - 6, y + 6);
          q.quadraticCurveTo(x - 2, y + 5, x + 1, y); }, fin + 'a0', light + 'c0', .45);
        line(c, q => { q.moveTo(x, y + 1); q.lineTo(x - 6, y + 3); }, light, .4);
      }
    }
    if (s.id === 'realm_7_hourglass_seahorse' || inverted) {
      line(c, q => { q.moveTo(-8, -1); q.lineTo(-3, -1); q.lineTo(-7, 7); q.lineTo(-2, 7); q.closePath(); }, '#ebe0f3', .7);
    }
  } finally { c.restore(); }
  return true;
}
