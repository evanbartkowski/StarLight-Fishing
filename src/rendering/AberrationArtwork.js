const TAU = Math.PI * 2;
export function drawAberrationFish(ctx, fish, time) {
  if (!fish.isAberration) return false;
  ctx.save();
  ctx.fillStyle = '#25334d'; ctx.strokeStyle = '#aacfc9'; ctx.lineWidth = 1;
  const wave = Math.sin(time * .7);
  const eye = (x, y, r = 2) => {
    ctx.fillStyle = '#d5f7df'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, -.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#131b30'; ctx.beginPath(); ctx.ellipse(x + .3, y, .6, r * .8, 0, 0, TAU); ctx.fill();
  };
  const style = fish.aberrationStyle;
  if (style === 'ribbon') {
    for (const side of [-1, 1]) {
      ctx.strokeStyle = side < 0 ? '#9d91cd' : '#a1d4c4'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-39, side * 8 + wave * 3); ctx.bezierCurveTo(-22, -22 * side, 4, 20 * side, 25, 0); ctx.stroke();
      for (let i = 0; i < 4; i++) eye(-18 + i * 10, Math.sin(i + time * .5) * 4 + side * 4, 1.3);
    }
  } else if (style === 'tentacle') {
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      ctx.strokeStyle = i % 2 ? '#897da9' : '#a1c3ba'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7);
      ctx.bezierCurveTo(Math.cos(a + .5) * 25, Math.sin(a + .5) * 25, Math.cos(a - .4) * 34, Math.sin(a - .4) * 24, Math.cos(a) * 30, Math.sin(a) * 20 + wave * 2); ctx.stroke();
      eye(Math.cos(a + .2) * 16, Math.sin(a + .2) * 13, 1.5);
    }
    ctx.fillStyle = '#080e20'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
    eye(1, -1, 4);
  } else if (style === 'ray') {
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 ? '#7c82a477' : '#a4c7c855'; ctx.beginPath();
      ctx.moveTo(-7 + i * 7, side * 4); ctx.lineTo(-19 + i * 10, side * (23 - i * 3) + wave); ctx.lineTo(12 + i * 5, side * 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = '#b1cfce'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-24, 13, -42, wave * 4); ctx.stroke();
    ctx.fillStyle = '#29344f'; ctx.beginPath(); ctx.ellipse(5, 0, 14, 5, 0, 0, TAU); ctx.fill(); ctx.stroke(); eye(14, -2);
  } else {
    ctx.fillStyle = '#0b1428'; ctx.beginPath(); ctx.ellipse(0, 0, style === 'armored' ? 23 : 15, 11, 0, 0, TAU); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const x = -17 + i * 7;
      ctx.strokeStyle = '#9cc4b9'; ctx.beginPath(); ctx.ellipse(x, 0, 3, 9 - Math.abs(i - 2), -.18, -1.4, 1.4); ctx.stroke();
      ctx.fillStyle = '#aaabd1'; ctx.beginPath(); ctx.moveTo(x - 3, -15 - wave); ctx.lineTo(x + 1, -20 + i % 2 * 3); ctx.lineTo(x + 4, -14); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#a1bfba'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.bezierCurveTo(-30, -10, -35, 12, -42, wave * 3); ctx.stroke();
    eye(17, -2, 3); if (style === 'orb') { eye(-5, -3, 2); eye(1, 5, 1.5); }
  }
  ctx.restore(); return true;
}
