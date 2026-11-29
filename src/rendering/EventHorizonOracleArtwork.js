import { TAU, shape, oval, line, linear } from './CreatureInk.js';

const motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

function star(c, x, y, size, color) {
  shape(c, p => {
    p.moveTo(x, y - size); p.lineTo(x + size * .25, y - size * .25);
    p.lineTo(x + size, y); p.lineTo(x + size * .25, y + size * .25);
    p.lineTo(x, y + size); p.lineTo(x - size * .25, y + size * .25);
    p.lineTo(x - size, y); p.lineTo(x - size * .25, y - size * .25); p.closePath();
  }, color);
}

/** A crowned singularity in a living nebula mantle. Bounds: 82 by 64 game pixels. */
export function drawEventHorizonOracle(c, time = 0, appearance = null) {
  const t = motion?.matches || !Number.isFinite(time) ? 0 : time;
  const sway = Math.sin(t * .8), breath = Math.sin(t * 1.25);
  const shiny = Boolean(appearance?.isShiny);
  const gold = shiny ? '#f7f0dc' : '#edcb83', light = '#fff3cb';
  const cyan = shiny ? (appearance.shinyColors?.[2] || '#f7a6e4') : '#8ce5ed';
  const violet = shiny ? (appearance.shinyColors?.[0] || '#9cdddb') : '#6d67ad';
  c.save();
  try {
    c.lineJoin = 'round'; c.lineCap = 'round';

    // A broad, connected cloak: the silhouette belongs to this creature at any scale.
    for (const side of [-1, 1]) {
      shape(c, p => {
        p.moveTo(side * 9, -8);
        p.bezierCurveTo(side * 19, -18, side * 28, -15 + breath, side * 37, -22 + sway);
        p.bezierCurveTo(side * 34, -8, side * 39, 1, side * 30, 10);
        p.quadraticCurveTo(side * 35, 18 + breath, side * 39, 23 + sway);
        p.bezierCurveTo(side * 22, 22, side * 19, 14, side * 9, 11);
        p.quadraticCurveTo(side * 3, 1, side * 9, -8);
      }, linear(c, side * 8, -15, side * 37, 21, '#272749', violet), '#acb4e3', .65);
      // Filament veins and delicate breaks of pale light on the membrane.
      for (let fin = 0; fin < 3; fin++) {
        line(c, p => {
          p.moveTo(side * 11, -2 + fin * 4);
          p.bezierCurveTo(side * 21, -5 + fin * 6, side * (27 + fin * 2), fin * 6 + sway, side * (35 + fin), 17 + fin * 2 + breath);
        }, fin === 1 ? cyan : '#c5c4e0', .45);
      }
      // Suspended lower ribbons end in tiny star tips, rather than loose circles.
      for (let ribbon = 0; ribbon < 2; ribbon++) {
        const endX = side * (15 + ribbon * 10), endY = 28 + Math.sin(t + ribbon) * 2;
        line(c, p => {
          p.moveTo(side * (8 + ribbon * 4), 9);
          p.bezierCurveTo(side * 3, 23, endX - side * 8, 20, endX, endY);
        }, ribbon ? '#ac9bc6' : cyan, ribbon ? .6 : 1);
        star(c, endX, endY, ribbon ? 1.2 : 1.6, light);
      }
    }

    const tilt = -.31 + Math.sin(t * .3) * .07;
    c.save(); c.rotate(tilt);
    // The rear half of an engraved astrolabe passes behind the living core.
    line(c, p => p.ellipse(0, 0, 33, 11, 0, Math.PI, TAU), '#a28651', 1.6);
    for (let i = 0; i < 18; i++) {
      const angle = i * TAU / 18;
      const x = Math.cos(angle) * 33, y = Math.sin(angle) * 11;
      line(c, p => { p.moveTo(x, y - 1.3); p.lineTo(x, y + 1.3); }, gold, .65);
    }
    c.restore();
    line(c, p => p.ellipse(0, -1, 21, 21, .55, Math.PI * 1.1, Math.PI * 1.92), '#7dcbdc', .7);

    // Obsidian carapace, ceremonial gilded plates and a single gravitational eye.
    shape(c, p => {
      p.moveTo(-18, 0); p.bezierCurveTo(-14, -17, 11, -18, 18, -1);
      p.bezierCurveTo(14, 16, -11, 18, -18, 0); p.closePath();
    }, linear(c, -12, -14, 10, 14, '#414d75', '#100f26'), gold, 1.15);
    for (const side of [-1, 1]) {
      shape(c, p => {
        p.moveTo(side * 10, -10); p.lineTo(side * 16, -4); p.lineTo(side * 14, 5);
        p.lineTo(side * 8, 12); p.lineTo(side * 6, 8); p.lineTo(side * 10, 2); p.closePath();
      }, '#a18a5d', light, .45);
    }
    oval(c, 0, 0, 11.8, 10.4, '#070d1b', '#c9edf1', 1.2);
    oval(c, 0, 0, 9.2, 8.2, linear(c, -8, -7, 8, 7, cyan, '#596394'), '#b4f6f4', .6);
    for (let i = 0; i < 16; i++) {
      const angle = i * TAU / 16 + t * .05;
      line(c, p => {
        p.moveTo(Math.cos(angle) * 6, Math.sin(angle) * 5.3);
        p.lineTo(Math.cos(angle) * 8.6, Math.sin(angle) * 7.5);
      }, i % 2 ? '#a9edf2' : gold, .65);
    }
    oval(c, 0, 0, 4.5, 6.3, '#050911', '#fff2bd', .9);
    star(c, 0, -.4, 2.9 + breath * .15, light);
    oval(c, -3.5, -4.4, 1.5, 1, '#f6fcff');

    // A five-spired crown makes the legendary rank readable without particle noise.
    shape(c, p => {
      p.moveTo(-12, -10); p.lineTo(-15, -23); p.lineTo(-7, -17);
      p.lineTo(-6, -27); p.lineTo(0, -20); p.lineTo(6, -27);
      p.lineTo(7, -17); p.lineTo(15, -23); p.lineTo(12, -10);
      p.quadraticCurveTo(0, -15, -12, -10); p.closePath();
    }, linear(c, 0, -27, 0, -10, light, '#a27e45'), gold, .8);
    line(c, p => { p.moveTo(-10, -12); p.quadraticCurveTo(0, -17, 10, -12); }, '#685777', .8);
    star(c, 0, -17, 3, cyan);
    for (const side of [-1, 1]) oval(c, side * 7, -16.2, 1.1, 1.3, '#eefbff');

    // The front arc occludes the lower plates and gives the orbit real depth.
    c.save(); c.rotate(tilt);
    line(c, p => p.ellipse(0, 0, 33, 11, 0, 0, Math.PI), gold, 1.7);
    line(c, p => p.ellipse(0, .4, 31, 10, 0, .2, Math.PI - .2), light, .45);
    const moonAngle = t * .2 + .35;
    const mx = Math.cos(moonAngle) * 33, my = Math.sin(moonAngle) * 11;
    oval(c, mx, my, 2.3, 2.3, '#e7dec5', '#8fcfdc', .5);
    star(c, -30, -5, 2.1, cyan);
    c.restore();
    star(c, 34, -21 + sway, 2.4, light);
    star(c, -34, 17 - sway, 1.7, cyan);
    return true;
  } finally { c.restore(); }
}
