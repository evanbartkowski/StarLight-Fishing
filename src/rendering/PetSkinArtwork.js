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
      // Storm Courier vs Sunset Voyager distinctive crest, goggles/sash & wing plumage
      if (look.motif === 'scarf') {
        line(c, q => { q.moveTo(3.2, -9.2); q.quadraticCurveTo(6.4, -11.2, 10.2, -8.6); }, '#1e293b', 1.8);
        shape(c, q => q.arc(8.4, -8.2, 1.7, 0, Math.PI * 2), '#67e8f9', '#b45309', 0.7);
        oval(c, 8.0, -8.6, 0.5, 0.4, '#ffffff');
        shape(c, q => {
          q.moveTo(4.2, -3.2); q.quadraticCurveTo(8.4, -1.2, 11.2, -3.4);
          q.lineTo(8.6, 1.4); q.lineTo(2.2, 4.8); q.lineTo(0.4, 1.6); q.closePath();
        }, p.accent, '#7c2d12', 0.45);
        line(c, q => { q.moveTo(-7.4, -1.6); q.lineTo(-2.2, 0.2); q.lineTo(-6.6, 2.2); }, '#e2e8f0', 1.3);
        star(c, -4.2, -2.2, 1.5, '#bae6fd');
      } else {
        // Sunset Voyager flowing teal voyager ribbon, pearl brooch, sunset crown feather tips & golden wing bars
        shape(c, q => { q.moveTo(3.8, -10.8); q.quadraticCurveTo(1.2, -13.6, 3.4, -8.4); q.closePath(); }, p.accent, '#0f766e', 0.35);
        line(c, q => { q.moveTo(3.6, -2.4); q.quadraticCurveTo(7.4, 0.3, 10.6, -2.4); }, p.accent, 2.4);
        shape(c, q => {
          q.moveTo(6.5, -1.1); q.quadraticCurveTo(2.4, 4.6, -2.8, 5.8); q.lineTo(-0.2, 2.8);
          q.lineTo(-4.4, 3.0); q.quadraticCurveTo(1.6, 0.9, 4.5, -1.3); q.closePath();
        }, p.accent, '#164e63', 0.4);
        shape(c, q => q.arc(7.2, -0.9, 1.15, 0, Math.PI * 2), '#fffbeb', '#d97706', 0.5);
        for (let i = 0; i < 3; i++) {
          line(c, q => {
            q.moveTo(-7.2 + i * 2.0, -2.8); q.quadraticCurveTo(-5.0 + i * 2.0, -0.4, -3.5 + i * 2.0, 2.0);
          }, i === 0 ? '#fde68a' : '#fecdd3', 0.95);
        }
        star(c, -3.9, -1.0, 1.6, '#fff1dc');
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
