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
      // Storm Courier vs Sunset Voyager: tailored headwear/crest, layered scarf & wing plumage
      if (look.motif === 'scarf') {
        // Fitted slate aviator strap + brass-rimmed sky-cyan goggles on brow
        shape(c, q => {
          q.moveTo(2.4, -7.6); q.quadraticCurveTo(6.8, -12.6, 11.4, -7.8);
          q.quadraticCurveTo(8.0, -9.4, 2.4, -7.6); q.closePath();
        }, '#1e293b', '#475569', 0.45);
        line(c, q => { q.moveTo(2.6, -8.3); q.quadraticCurveTo(6.4, -11.3, 10.6, -8.5); }, '#334155', 1.45);
        shape(c, q => q.arc(8.4, -8.1, 2.0, 0, Math.PI * 2), '#67e8f9', '#d97706', 0.85);
        oval(c, 7.8, -8.7, 0.72, 0.52, '#ffffffcc');
        // Draped copper courier collar scarf & twin fluttering swallowtail ends
        shape(c, q => {
          q.moveTo(3.4, -2.9); q.quadraticCurveTo(7.4, -0.4, 11.4, -2.9);
          q.quadraticCurveTo(10.8, 0.4, 6.2, 1.5);
          q.quadraticCurveTo(2.6, 1.6, 2.2, -0.8); q.closePath();
        }, p.accent, '#7c2d12', 0.5);
        shape(c, q => {
          q.moveTo(4.0, -0.4); q.quadraticCurveTo(-1.0, 2.2, -5.8, 1.8);
          q.lineTo(-3.4, 3.3); q.lineTo(-6.2, 4.9);
          q.quadraticCurveTo(-0.5, 4.4, 5.2, 1.2); q.closePath();
        }, p.accent, '#7c2d12', 0.45);
        oval(c, 7.6, 0.1, 0.9, 0.75, '#fde68a', '#92400e', 0.4);
        // Silver-white courier wing stripes & compass star badge
        for (let i = 0; i < 3; i++) {
          line(c, q => { q.moveTo(-7.2 + i * 2.1, -2.2 + i * 0.3); q.lineTo(-3.0 + i * 1.9, 0.3 + i * 0.4); }, '#f1f5f9', 1.15);
        }
        star(c, -4.4, -2.0, 1.6, '#bae6fd');
      } else {
        // Sunset Voyager: rose-gold crest plume, seafoam silk neckerchief with sun-pearl medallion & sunset wing bars
        shape(c, q => { q.moveTo(4.4, -10.4); q.quadraticCurveTo(-0.4, -14.2, 2.8, -8.2); q.closePath(); }, '#fda4af', '#9d174d', 0.4);
        shape(c, q => { q.moveTo(5.6, -10.8); q.quadraticCurveTo(2.0, -14.6, 4.0, -8.8); q.closePath(); }, p.accent, '#0f766e', 0.4);
        shape(c, q => {
          q.moveTo(3.2, -2.6); q.quadraticCurveTo(7.4, 0.4, 10.9, -2.4);
          q.quadraticCurveTo(10.0, 0.9, 6.2, 1.7);
          q.quadraticCurveTo(2.9, 1.2, 2.5, -0.8); q.closePath();
        }, p.accent, '#115e59', 0.48);
        shape(c, q => {
          q.moveTo(5.8, -0.6); q.quadraticCurveTo(1.8, 4.4, -4.4, 5.4);
          q.lineTo(-1.4, 2.6); q.lineTo(-5.2, 2.9);
          q.quadraticCurveTo(1.2, 1.0, 4.2, -1.0); q.closePath();
        }, p.accent, '#134e4a', 0.45);
        // Golden sun-pearl collar medallion
        shape(c, q => q.arc(7.3, -0.4, 1.35, 0, Math.PI * 2), '#fbbf24', '#92400e', 0.45);
        oval(c, 7.3, -0.4, 0.72, 0.72, '#fffbeb');
        for (let i = 0; i < 3; i++) {
          line(c, q => {
            q.moveTo(-7.2 + i * 2.0, -2.8); q.quadraticCurveTo(-4.8 + i * 2.0, -0.2, -3.2 + i * 2.0, 2.1);
          }, i === 0 ? '#fef08a' : i === 1 ? '#fbcfe8' : '#99f6e4', 1.1);
        }
        star(c, -4.0, -1.1, 1.7, '#fffbeb');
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
