const TAU = Math.PI * 2;

export function drawCrabAmbush(ctx, threat, r, t) {
  const amb = threat.ambushState;
  const isHidden = amb === 'hidden';
  const isTel = amb === 'telegraph';
  const isLunge = amb === 'lunge';
  ctx.save();
  if (isHidden) {
    ctx.globalAlpha *= 0.84;
    ctx.translate(0, r * 0.12);
    ctx.scale(0.95, 0.74);
  } else if (isTel) {
    ctx.translate(Math.sin(t * 40) * 2.5, -r * 0.08);
  } else if (isLunge) {
    ctx.translate(r * 0.08, 0);
    ctx.scale(1.08, 0.94);
  }
  for (const side of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo((k - 1.5) * r * 0.28, side * r * 0.2);
      ctx.lineTo((k - 1.5) * r * 0.5, side * r * ((isHidden ? 0.45 : 0.6) + Math.sin(t * (isLunge ? 3.2 : 1) + k) * 0.1));
      ctx.lineTo((k - 1.5) * r * 0.7, side * r * (isHidden ? 0.58 : 0.8));
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.65, r * 0.42, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  for (const side of [-1, 1]) {
    const reachX = isHidden ? r * 0.58 : isLunge ? r * 1.15 : isTel ? r * 0.98 : r * 0.9;
    const reachY = side * r * (isHidden ? 0.26 : isTel ? 0.62 : 0.5);
    ctx.beginPath();
    ctx.moveTo(r * 0.3, side * r * 0.2);
    ctx.lineTo(reachX, reachY);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(reachX, reachY, r * 0.22, isLunge || isTel ? 0.65 : 0.4, isLunge || isTel ? Math.PI * 1.55 : Math.PI * 1.8);
    ctx.lineTo(reachX, reachY);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = isTel ? '#ef4444' : isLunge ? '#fef08a' : '#fde047';
  for (const sy of [-0.14, 0.14]) {
    ctx.beginPath();
    ctx.arc(r * 0.42, sy * r, isTel ? 3.2 : 2.3, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function drawJellyStingBellAccents(ctx, threat, r, t) {
  if (!threat.hasStingTrail) return;
  ctx.save();
  ctx.fillStyle = threat.glow || '#e879f9';
  ctx.globalAlpha *= 0.85;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(i * r * 0.18, -r * 0.28 + Math.abs(i) * 1.6 + Math.sin(t * 3 + i) * 1.2, 2.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
