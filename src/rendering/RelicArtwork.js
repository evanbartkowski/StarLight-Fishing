import { withCanvasState } from './CanvasState.js';
import { drawPremiumRelic } from './PremiumRelicArtwork.js';

// The same small vector artifact is used in the ocean and workshop.
export function drawRelicArtifact(ctx, relicType, time = 0, weathered = false) {
  withCanvasState(ctx, () => {
    relicType.drawRestored?.(ctx, time);
    if (!weathered) return;
    // Local patina flecks leave the actual silhouette legible beneath the grime.
    ctx.globalAlpha *= .45;
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? '#115e59' : '#a16207';
      ctx.beginPath(); ctx.arc(Math.sin(i * 2.4) * 10, Math.cos(i * 1.7) * 11, 1.2 + (i % 3) * .35, 0, Math.PI * 2); ctx.fill();
    }
  });
}

export function drawRealmRelic(ctx, kind, color = '#38bdf8', time = 0, id = '') {
  if (drawPremiumRelic(ctx, id, time)) return;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#d97706'; ctx.fillStyle = '#173b4b'; ctx.lineWidth = 2;
  if (kind === 'tablet' || kind === 'testament' || kind === 'star_map') {
    if (kind === 'star_map') {
      ctx.fillStyle = '#e7d7ad'; ctx.beginPath(); ctx.moveTo(-22, -17); ctx.lineTo(22, -14); ctx.lineTo(19, 20); ctx.lineTo(-21, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#315779'; ctx.lineWidth = 1;
      const points = [[-13, 6], [-5, -8], [3, 2], [15, -6], [11, 12]];
      ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      for (const [x, y] of points) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fillStyle = '#315779'; ctx.fill(); }
    } else {
      ctx.fillStyle = kind === 'tablet' ? '#292130' : '#4c4268';
      ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(13, -22); ctx.lineTo(21, -12); ctx.lineTo(17, 23); ctx.lineTo(-18, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 1.3;
      for (let row = 0; row < 4; row++) {
        ctx.beginPath(); ctx.moveTo(-10, -12 + row * 8); ctx.lineTo(-3, -16 + row * 8); ctx.lineTo(2, -10 + row * 8); ctx.lineTo(11, -13 + row * 8); ctx.stroke();
      }
    }
    return;
  }
  if (kind === 'harp') {
    ctx.lineWidth = 4; ctx.strokeStyle = '#d6b365';
    ctx.beginPath(); ctx.moveTo(-18, 19); ctx.quadraticCurveTo(-20, -10, -8, -23); ctx.quadraticCurveTo(4, -10, 19, -16); ctx.lineTo(13, 18); ctx.closePath(); ctx.stroke();
    ctx.lineWidth = .9; ctx.strokeStyle = color;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-9 + i * 5, -12); ctx.lineTo(-9 + i * 4, 16); ctx.stroke(); }
    return;
  }
  if (kind === 'memorial') {
    const floatT = Math.sin(time * 2.2) * 1.4;
    // Soft pearl-seafoam cushion & scalloped shell base
    ctx.fillStyle = '#5eead4'; ctx.strokeStyle = '#0f766e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 17, 25, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Fluted pink pearl clam back-shell framing the little memorial
    ctx.fillStyle = '#fbcfe8'; ctx.strokeStyle = '#9d174d'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-21, 14);
    ctx.bezierCurveTo(-27, -2, -16, -24, 0, -25);
    ctx.bezierCurveTo(16, -24, 27, -2, 21, 14);
    ctx.quadraticCurveTo(0, 19, -21, 14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Delicate shell ribs
    ctx.strokeStyle = 'rgba(219, 39, 119, 0.32)'; ctx.lineWidth = 1.1;
    for (const rx of [-11, -5, 0, 5, 11]) {
      ctx.beginPath(); ctx.moveTo(rx * 0.45, 13); ctx.lineTo(rx * 1.35, -17 + Math.abs(rx) * 0.35); ctx.stroke();
    }
    // Chibi antique rose-gold diver helmet resting peacefully on velvet cushion
    ctx.fillStyle = '#be185d';
    ctx.beginPath(); ctx.ellipse(-1, 12, 13.5, 4.8, 0, 0, Math.PI * 2); ctx.fill();
    const hGrad = ctx.createLinearGradient(-11, -13, 10, 10);
    hGrad.addColorStop(0, '#fde68a'); hGrad.addColorStop(0.55, '#f59e0b'); hGrad.addColorStop(1, '#b45309');
    ctx.fillStyle = hGrad; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-1, -1, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Collar shoulder rim & cute rivets
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.ellipse(-1, 9.5, 12.2, 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Glossy aquarium-blue porthole faceplate with cross-bars & heart twinkle
    ctx.fillStyle = '#7dd3fc'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(-1, -2, 6.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.45)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-7.5, -2); ctx.lineTo(5.5, -2); ctx.moveTo(-1, -8.5); ctx.lineTo(-1, 4.5); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-3.5, -4.5, 1.9, 0, Math.PI * 2); ctx.fill();
    // Gleaming pink-white tribute pearl + miniature coral blossoms at the foot
    ctx.fillStyle = '#fef9c3'; ctx.strokeStyle = '#eab308'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(13, 10, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(11.3, 8.2, 1.7, 0, Math.PI * 2); ctx.fill();
    // Cute tiny starfish buddy on left edge & floating memorial bubble
    ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#9f1239'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(-14.5, 13, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(224, 242, 254, 0.8)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(16, -12 + floatT, 2.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(19.5, -18 + floatT * 0.7, 1.7, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (kind === 'clock_heart') {
    ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.moveTo(0, 23); ctx.bezierCurveTo(-37, -1, -19, -28, 0, -12); ctx.bezierCurveTo(20, -29, 36, -1, 0, 23); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // Compass, seal, lens, dial and astrolabe have distinct faces and fittings.
  ctx.fillStyle = kind === 'lens' ? '#164e63' : '#b77926';
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = kind === 'seal' ? '#7f1d1d' : '#153b50';
  ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 1.5;
    if (kind === 'lens') {
    ctx.fillStyle = 'rgba(186,230,253,.7)'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-2, 1, 11, Math.PI * 1.1, Math.PI * 1.65); ctx.stroke();
    ctx.fillStyle = '#a16207'; ctx.fillRect(-8, 20, 16, 5);
  } else if (kind === 'seal') {
    ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(-10, -8); ctx.lineTo(-3, -2); ctx.lineTo(0, -11); ctx.lineTo(5, -2); ctx.lineTo(11, -8); ctx.lineTo(9, 6); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#a16207'; ctx.fillRect(-4, -28, 8, 8);
  } else if (kind === 'sextant') {
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(-17, 13); ctx.moveTo(0, -19); ctx.lineTo(17, 13); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -19, 34, Math.PI * 0.34, Math.PI * 0.66); ctx.stroke();
    ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -19); ctx.lineTo(6, 15); ctx.stroke();
    ctx.fillStyle = '#7dd3fc'; ctx.fillRect(-9, -9, 7, 5);
  } else if (kind === 'chronometer') {
    ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.roundRect(-22, -20, 44, 40, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -9); ctx.moveTo(0, 0); ctx.lineTo(7, 3); ctx.stroke();
  } else if (kind === 'spyglass') {
    ctx.save(); ctx.rotate(-0.42);
    ctx.fillStyle = '#92400e'; ctx.fillRect(-24, -6, 22, 12);
    ctx.fillStyle = '#d97706'; ctx.fillRect(-3, -5, 16, 10);
    ctx.fillStyle = '#fbbf24'; ctx.fillRect(12, -4, 13, 8);
    ctx.fillStyle = '#7dd3fc'; ctx.fillRect(24, -4.5, 4, 9);
    ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1; ctx.strokeRect(-24, -6, 49, 12);
    ctx.restore();
  } else {
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); ctx.stroke(); }
    const a = kind === 'astrolabe' ? time * .15 : -.8;
    ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 13, -Math.sin(a) * 13); ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); ctx.stroke();
    if (kind === 'astrolabe') { ctx.beginPath(); ctx.arc(0, -26, 5, 0, Math.PI * 2); ctx.stroke(); }
    if (kind === 'dial') { ctx.strokeStyle = '#ef4444'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, -6); ctx.stroke(); }
  }
}

const shelfPreviewCache = new Map();
export function relicThumbnail(relicType, weathered = false, locked = false) {
  if (!relicType) return '';
  const key = `${relicType.id}:${weathered ? 1 : 0}:${locked ? 1 : 0}`;
  if (shelfPreviewCache.has(key)) return shelfPreviewCache.get(key);
  const doc = globalThis.document;
  if (!doc) return '';
  const c = doc.createElement('canvas');
  c.width = 96; c.height = 96;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  ctx.save();
  ctx.translate(48, 48);
  ctx.scale(1.45, 1.45);
  if (locked) ctx.globalAlpha = 0.22;
  drawRelicArtifact(ctx, relicType, 0.4, weathered);
  ctx.restore();
  const url = c.toDataURL('image/png');
  shelfPreviewCache.set(key, url);
  return url;
}
