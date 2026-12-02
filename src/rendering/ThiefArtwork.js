// Sleek masked bandit silhouettes for Thief Fish + stolen haul trophy & lock-on cue.

const TAU = Math.PI * 2;

export function drawThiefFish(ctx, species, primary, secondary, finColor, time = 0, instance = null) {
  if (!ctx || !species || (!species.isThief && species.shape !== 'thief_bandit')) return false;
  const t = Number.isFinite(time) ? time : 0;
  const wag = Math.sin(t * 2.8) * 3.8;
  const pCol = typeof primary === 'string' && primary ? primary : (species.primaryColor || '#1e293b');
  const sCol = typeof secondary === 'string' && secondary ? secondary : (species.secondaryColor || '#f8fafc');
  const fCol = typeof finColor === 'string' && finColor ? finColor : (species.finColor || '#f59e0b');
  const phase = instance?.thiefPhase || 'patrol';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Forked scythe tail fin (aerodynamic sprinter shape)
  ctx.fillStyle = fCol;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-24, -10 + wag * 0.4, -33, -13 + wag);
  ctx.quadraticCurveTo(-24, -1, -24, 0);
  ctx.quadraticCurveTo(-24, 2, -33, 13 + wag);
  ctx.quadraticCurveTo(-24, 10 + wag * 0.4, -16, 0);
  ctx.closePath();
  ctx.fill();

  // Sharp swept dorsal blade fin
  ctx.fillStyle = fCol;
  ctx.beginPath();
  ctx.moveTo(-1, -7.5);
  ctx.quadraticCurveTo(-8, -17, -15, -14 + wag * 0.15);
  ctx.quadraticCurveTo(-11, -8, -10, -6);
  ctx.closePath();
  ctx.fill();

  // Ventral stabilizer fins
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-12, 13);
  ctx.lineTo(-10, 5.5);
  ctx.closePath();
  ctx.fill();

  // Sleek tapered torpedo trunk
  ctx.fillStyle = pCol;
  ctx.strokeStyle = sCol;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.bezierCurveTo(18, -9.5, -2, -10.5, -19, -2.5);
  ctx.lineTo(-19, 2.5);
  ctx.bezierCurveTo(-2, 10.5, 18, 8.8, 24, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pale underside stripe + diagonal heist sash markings
  ctx.fillStyle = sCol;
  ctx.beginPath();
  ctx.ellipse(3, 4.4, 14, 3.0, -0.04, 0, Math.PI);
  ctx.fill();

  ctx.strokeStyle = fCol;
  ctx.lineWidth = 1.8;
  for (const bx of [-7, -1.5, 4]) {
    ctx.beginPath();
    ctx.moveTo(bx, -6.2);
    ctx.lineTo(bx - 3.2, 2.5);
    ctx.stroke();
  }

  // Swept pectoral fin
  const pecWave = Math.sin(t * 4.5) * 1.6;
  ctx.fillStyle = fCol;
  ctx.beginPath();
  ctx.moveTo(6, 2.5);
  ctx.quadraticCurveTo(0, 10 + pecWave, -6.5, 9.5 + pecWave);
  ctx.quadraticCurveTo(0, 5, 3, 2);
  ctx.closePath();
  ctx.fill();

  // Bandit Domino Eye-Mask band across head/brow
  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.ellipse(13.5, -1.8, 6.2, 4.0, -0.18, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Sly narrowed golden eye glowing inside the bandit mask
  ctx.fillStyle = phase === 'raid' ? '#ef4444' : (species.eyeColor || '#fde047');
  ctx.beginPath();
  ctx.ellipse(15.2, -2.1, 2.4, 1.5, -0.18, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.arc(15.7, -2.1, 0.9, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(16.2, -2.5, 0.45, 0, TAU);
  ctx.fill();

  // Mischievous smirk
  ctx.strokeStyle = sCol;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(22.5, 1.6);
  ctx.quadraticCurveTo(18.8, 3.2, 16.5, 1.8);
  ctx.stroke();

  // If carrying stolen catch trophy, render glinting prize in jaws
  if (instance?.stolenLootVisual) {
    ctx.fillStyle = instance.stolenLootVisual.color || '#fde047';
    ctx.beginPath();
    ctx.arc(26.5, 1.5, 3.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(29.5, 1.5);
    ctx.lineTo(32.5, -1.2);
    ctx.lineTo(32.5, 4.2);
    ctx.closePath();
    ctx.fill();
  }

  // Telegraph heist alert badge when stalking an overloaded line
  if (phase === 'raid' && !instance?.isAquarium && !instance?._inTank) {
    ctx.save();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
    ctx.beginPath();
    ctx.arc(12, -16, 6.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 12, -15.5);
    ctx.restore();
  }

  ctx.restore();
  return true;
}
