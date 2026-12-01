import { getPetLook } from '../data/PetSkins.js';
import { shape, oval, line } from './CreatureInk.js';

function star(c, x, y, r, color) {
  shape(c, q => { q.moveTo(x, y - r); q.lineTo(x + r * .3, y - r * .25); q.lineTo(x + r, y);
    q.lineTo(x + r * .3, y + r * .25); q.lineTo(x, y + r); q.lineTo(x - r * .3, y + r * .25);
    q.lineTo(x - r, y); q.lineTo(x - r * .3, y - r * .25); q.closePath(); }, color);
}

/** Marks are drawn in the existing pet's local coordinates, preserving every pose. */
export function drawPetSkinMarkings(c, kind, skinId) {
  const look = getPetLook(kind, skinId);
  if (!look || look.motif === 'none') return;
  const p = look.colors;
  c.save();
  try {
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (kind === 'cat') {
      line(c, q => { q.moveTo(3, 1); q.quadraticCurveTo(7, 4, 11, 1); }, p.accent, 1.4);
      if (look.motif === 'stars') {
        star(c, -3, -3, 2.1, '#dce5ff'); star(c, 0, -5, .8, p.accent);
        star(c, 7, 3.6, 1.4, '#e7f6ff'); oval(c, -6, 0, .6, .6, p.accent);
      } else {
        for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4;
          oval(c, -3 + Math.cos(a) * 1.5, -2 + Math.sin(a) * 1.5, .95, .85, '#f6b8cf'); }
        oval(c, -3, -2, .5, .5, '#fff4cf');
        shape(c, q => { q.moveTo(6, 2); q.lineTo(2, 0); q.lineTo(2, 4); q.lineTo(6, 2); q.lineTo(10, 0); q.lineTo(10, 4); q.closePath(); }, p.accent, '#4a8e8d', .35);
      }
    } else if (kind === 'pelican') {
      // Storm Courier vs Coral Tide distinctive crest/wing/scarf styling
      if (look.motif === 'scarf') {
        // Aviator brass-and-cyan courier goggles on forehead + stitched scarf & wing chevrons
        shape(c, q => {
          q.moveTo(5.2, -10.3); q.lineTo(10.6, -9.8); q.lineTo(10.4, -7.8); q.lineTo(5.0, -8.3); q.closePath();
        }, '#475569', '#1e293b', 0.45);
        shape(c, q => q.arc(8.8, -8.9, 1.55, 0, Math.PI * 2), '#a5f3fc', p.accent, 0.75);
        oval(c, 8.3, -9.3, 0.55, 0.55, '#ffffff');
        line(c, q => { q.moveTo(4, -2); q.quadraticCurveTo(9, 2.2, 13.2, -2); }, p.accent, 2.7);
        shape(c, q => {
          q.moveTo(7, 0); q.lineTo(-1.5, 7.2); q.lineTo(0.8, 3.3); q.lineTo(-4.2, 4.4); q.lineTo(4.2, -0.5); q.closePath();
        }, p.accent, '#244459', 0.45);
        line(c, q => { q.moveTo(5.2, 1.2); q.lineTo(0.2, 5.4); }, '#fce7d2', 0.65);
        line(c, q => { q.moveTo(-6, -2.5); q.lineTo(-1, -1.0); q.lineTo(-5.5, 1.2); }, '#e2e8f0', 0.85);
      } else {
        // Coral Tide flowing teal sea-ribbon + sunset ombre feather arcs + star crest
        line(c, q => { q.moveTo(4, -2); q.quadraticCurveTo(9, 2.3, 13.2, -1.8); }, p.accent, 2.6);
        shape(c, q => {
          q.moveTo(7.2, 0.1); q.quadraticCurveTo(2.5, 5.8, -3.5, 6.8); q.lineTo(-0.5, 3.4);
          q.lineTo(-5.2, 3.6); q.quadraticCurveTo(1.5, 1.2, 5.0, -0.6); q.closePath();
        }, p.accent, '#164e63', 0.4);
        shape(c, q => q.arc(8.2, 0.4, 1.15, 0, Math.PI * 2), '#fff1dc', '#d97706', 0.45);
        for (let i = 0; i < 3; i++) {
          line(c, q => {
            q.moveTo(-7.2 + i * 2.1, -3.1); q.quadraticCurveTo(-5.2 + i * 2.1, -0.5, -3.8 + i * 2.1, 2.1);
          }, i === 0 ? '#ffd6be' : p.belly, 0.85);
        }
        star(c, -4.3, -1.2, 1.55, '#fff1dc');
      }
    } else if (look.motif === 'tiger') {
      for (const x of [-25, -16, -7, 2]) shape(c, q => {
        q.moveTo(x - 2, -13); q.bezierCurveTo(x + 1, -8, x + 4, -5, x + 2, 3);
        q.quadraticCurveTo(x - 1, -3, x - 5, -7); q.closePath();
      }, p.patch);
      line(c, q => { q.moveTo(-10, -8); q.quadraticCurveTo(-2, -12, 1, -20); }, p.accent, 1);
    } else if (look.motif === 'abyss') {
      line(c, q => { q.moveTo(-34, -1); q.bezierCurveTo(-15, -10, -4, -4, 1, -20); }, p.accent, .85);
      for (const [x, y, r] of [[-22, -2, .65], [-15, -4, .8], [-9, -1, .6], [9, -5, .6]]) star(c, x, y, r, '#bbf2f2');
      line(c, q => { q.moveTo(-26, 2); q.quadraticCurveTo(-13, 6, -4, 3); }, '#8eaad0', .65);
    } else {
      shape(c, q => { q.moveTo(-31, 0); q.bezierCurveTo(-16, -12, 2, 3, 13, -7);
        q.bezierCurveTo(5, 3, -10, -4, -26, 3); q.closePath(); }, p.patch);
      line(c, q => { q.moveTo(-24, -1); q.bezierCurveTo(-10, -6, 1, 1, 9, -4); }, p.accent, .8);
      if (look.motif === 'aurora') for (const [x, y] of [[-17, -4], [-8, -3], [1, -5]]) star(c, x, y, 1, '#edf6ff');
    }
  } finally { c.restore(); }
}
