import { shape, oval, line, linear, eye } from './CreatureInk.js';

// A moon-white butterfly koi, with translucent veils and an offset silver echo.
export function drawMoonlitKoi(c, s, time = 0, fish = null) {
  if (s.id !== 'moonlit_koi') return false;
  const t = fish?.options?.reducedMotion || globalThis.__starlightSettings?.reducedMotion ? .9 : time;
  const sway = Math.sin(t * .8) * 2.4, lag = Math.sin(t * .8 - .8) * 3;
  const body = fish?.isShiny ? fish.shinyColors[1] : '#edf0ff';
  const shade = fish?.isShiny ? fish.shinyColors[0] : '#a9b4dd';
  const fin = fish?.isShiny ? fish.shinyColors[2] : '#b8c9f0';
  const tail = q => { q.moveTo(-18, -3); q.bezierCurveTo(-34, -8, -44, -28 + lag, -59, -23 + lag);
    q.quadraticCurveTo(-52, -12, -44, -6 + sway); q.quadraticCurveTo(-61, -9, -60, 1 + lag);
    q.quadraticCurveTo(-50, 4, -38, 3 + sway); q.bezierCurveTo(-45, 10, -53, 27 + lag, -61, 21 + lag);
    q.quadraticCurveTo(-43, 30 + lag, -29, 10 + sway); q.lineTo(-17, 4); q.closePath(); };
  c.save();
  try {
    c.translate(12, 0); c.lineCap = 'round'; c.lineJoin = 'round';
    // Deliberately bounded, translucent afterimage rather than a large glowing circle.
    c.save(); c.translate(-3.5, -2); shape(c, tail, '#c5d5ff16', '#dee8ff55', .8); c.restore();
    shape(c, tail, linear(c, -20, 0, -59, 17, '#e8efffb0', fin + '65'), '#dce7fa', .65);
    for (const sign of [-1, 1]) for (let i = 0; i < 4; i++) line(c, q => {
      q.moveTo(-19, sign * 1.5); q.bezierCurveTo(-34, sign * (2 + i * 1.5), -45, sign * (8 + i * 3) + lag, -55, sign * (9 + i * 4) + lag);
    }, '#e6edffb5', .45);
    // Long pearlescent pectoral fins and a swept dorsal veil.
    for (const sign of [-1, 1]) {
      shape(c, q => { q.moveTo(6, sign * 5); q.bezierCurveTo(1, sign * 17, -15, sign * 28 + sway, -25, sign * 21 + sway);
        q.quadraticCurveTo(-8, sign * 19, -2, sign * 5); q.closePath(); }, '#c4d4f865', '#dce7f7b5', .65);
      for (let i = 0; i < 4; i++) line(c, q => { q.moveTo(3 - i, sign * 7); q.quadraticCurveTo(-4, sign * 18, -21 + i * 3, sign * 21 + sway); }, '#f1f5ff9c', .4);
    }
    shape(c, q => { q.moveTo(-14, -7); q.quadraticCurveTo(-7, -27 + sway, 11, -17); q.lineTo(18, -7); q.closePath(); }, '#c2c7ee7c', '#e8ecffcc', .7);
    const outline = q => { q.moveTo(-23, 0); q.bezierCurveTo(-18, -12, 8, -16, 24, -5);
      q.quadraticCurveTo(33, -1, 27, 4); q.bezierCurveTo(17, 14, -12, 13, -23, 0); q.closePath(); };
    shape(c, outline, linear(c, 0, -12, 0, 12, body, shade), '#7483b0', .85);
    c.save(); c.beginPath(); outline(c); c.clip();
    // Indigo-lavender koi patches leave broad moon-white areas between them.
    shape(c, q => { q.moveTo(-17, -7); q.quadraticCurveTo(-8, -14, -2, -8); q.quadraticCurveTo(5, -4, -5, -1);
      q.quadraticCurveTo(-12, 2, -12, 8); q.lineTo(-21, 4); q.closePath(); }, '#8e9ecb');
    shape(c, q => { q.moveTo(7, -12); q.quadraticCurveTo(15, -6, 11, -1); q.quadraticCurveTo(6, 1, 9, 8);
      q.lineTo(20, 10); q.quadraticCurveTo(12, 1, 23, -6); q.closePath(); }, '#b9b3d9');
    for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) {
      const x = -16 + i * 5 + row % 2 * 2.5, y = -6 + row * 4;
      line(c, q => { q.moveTo(x - 2, y); q.quadraticCurveTo(x, y + 3, x + 2, y); }, '#f1f5ff6e', .45);
    }
    // A crescent moon marking made without erasing the body beneath it.
    shape(c, q => { q.moveTo(3, -8); q.bezierCurveTo(-5, -9, -6, 1, 1, 4);
      q.bezierCurveTo(-2, 0, 0, -5, 3, -8); }, '#f8f4e8', '#d8d9f1', .4);
    c.restore();
    line(c, q => { q.moveTo(15, -7); q.quadraticCurveTo(11, 0, 17, 7); }, '#8392ba', .65);
    eye(c, 23, -2.4, 2.1, '#8799d1');
    line(c, q => { q.moveTo(29, 1); q.quadraticCurveTo(34, 4, 30, 8 + sway); }, '#dce5fa', .65);
    line(c, q => { q.moveTo(27, 3); q.quadraticCurveTo(31, 8, 25, 11 + sway); }, '#bdcceb', .55);
    line(c, q => { q.moveTo(-13, -6); q.quadraticCurveTo(3, -14, 20, -6); }, '#ffffffa8', .7);
  } finally { c.restore(); }
  return true;
}
