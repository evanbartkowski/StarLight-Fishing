import { drawAura } from './AuraRenderer.js';

const motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

/** An optional cosmetic wake, drawn behind the hull using the existing cached glow. */
export function drawCelestialWake(ctx, halfWidth, time = 0) {
  const t = motion?.matches ? 0 : time;
  const radius = Math.min(220, Math.max(48, halfWidth * 1.2));
  ctx.save();
  try {
    ctx.translate(0, 26);
    drawAura(ctx, t, '#e4c57e', radius, .16, '#acd8e6');
    ctx.strokeStyle = '#ffe7ae'; ctx.fillStyle = '#ffe7ae'; ctx.lineWidth = .8;
    ctx.globalAlpha = .3;
    ctx.beginPath(); ctx.ellipse(0, 1, radius * .86, 5, 0, .2, Math.PI - .2); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const phase = i * .73 + t * .12;
      const x = Math.cos(phase) * radius * .84, y = 2 + Math.sin(phase * 1.7) * 5;
      const size = i % 3 === 0 ? 2.4 : 1.3;
      ctx.globalAlpha = .32 + Math.sin(phase + t * .5) * .12;
      ctx.beginPath();ctx.moveTo(x - size, y);ctx.lineTo(x + size, y);ctx.moveTo(x, y - size);ctx.lineTo(x, y + size);ctx.stroke();
    }
  } finally { ctx.restore(); }
}
