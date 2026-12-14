const TAU = Math.PI * 2;
export function drawAberrationFish(ctx, fish, time) {
  if (!fish.isAberration) return false;
  ctx.save();
  const reduced = !!globalThis.__starlightSettings?.reducedMotion;
  const t = reduced ? 0 : (Number.isFinite(time) ? time : 0);
  const wave = Math.sin(t * 1.35);
  const twitch = Math.sin(t * 4.2);

  // Scary unsettling abyssal void-eye with crimson-violet sclera, slit pupil & erratic dilation
  const eldritchEye = (x, y, r = 2.2, lookOffset = 0) => {
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.48, r * 1.12, -0.15, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = Math.max(0.55, r * 0.22);
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.25, r * 0.92, -0.15, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#090d16';
    const pupilW = Math.max(0.45, r * (0.28 + Math.abs(Math.sin(t * 1.7 + lookOffset)) * 0.14));
    ctx.beginPath(); ctx.ellipse(x + 0.35, y, pupilW, r * 0.82, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, Math.max(0.45, r * 0.22), 0, TAU); ctx.fill();
  };

  // Sharp asymmetrical chitin fangs
  const fangRow = (x0, y0, count, stepX, len, dirY) => {
    ctx.fillStyle = '#fef2f2';
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 0.55;
    for (let i = 0; i < count; i++) {
      const fx = x0 + i * stepX;
      ctx.beginPath();
      ctx.moveTo(fx - 1.3, y0);
      ctx.lineTo(fx + 0.2, y0 + len * dirY);
      ctx.lineTo(fx + 1.5, y0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  };

  const style = fish.aberrationStyle;
  if (style === 'ribbon') {
    // Twinned split-reality worm-serpent fused at jagged exposed neural vertebrae & dripping void eyes
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-42, wave * 4); ctx.bezierCurveTo(-18, -19, 8, 17, 24, 0); ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.strokeStyle = side < 0 ? '#7e22ce' : '#0f766e';
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      ctx.moveTo(-42, side * 9 + wave * 3.5);
      ctx.bezierCurveTo(-20, -24 * side + twitch * 1.1, 6, 22 * side, 26, side * 2);
      ctx.stroke();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-38, side * 9 + wave * 3);
      ctx.bezierCurveTo(-18, -20 * side, 7, 19 * side, 25, side * 1.5);
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        eldritchEye(-24 + i * 10, Math.sin(i * 1.4 + t * 0.9) * 5 + side * 4.5, i === 4 ? 2.1 : 1.45, i);
      }
    }
    // Split snapping lamprey maw at front
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(25, 0, 5.2, 6.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    fangRow(22, -4, 3, 2.2, 3.0, 1);
    fangRow(22, 4, 3, 2.2, 3.0, -1);
  } else if (style === 'tentacle') {
    // Writhing clawed void-kraken of severed nerve-arms sprouting jagged thorns and blinking eyes
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9 + wave * 0.04;
      const tipX = Math.cos(a) * 32 + Math.sin(t * 2.1 + i) * 3;
      const tipY = Math.sin(a) * 23 + wave * 2.2;
      ctx.strokeStyle = i % 2 ? '#581c87' : '#0f172a';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
      ctx.bezierCurveTo(Math.cos(a + 0.55) * 25, Math.sin(a + 0.55) * 23, Math.cos(a - 0.45) * 35, Math.sin(a - 0.45) * 24, tipX, tipY);
      ctx.stroke();
      ctx.strokeStyle = i % 2 ? '#c084fc' : '#2dd4bf';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      eldritchEye(Math.cos(a + 0.18) * 16.5, Math.sin(a + 0.18) * 13.5, 1.55, i);
    }
    ctx.fillStyle = '#050814';
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 9.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    // Glowing rift gash & giant central iris
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-7, 5); ctx.lineTo(1, 3); ctx.lineTo(8, 6); ctx.stroke();
    eldritchEye(1, -1.5, 4.4, 0.5);
  } else if (style === 'ray') {
    // Shattered glass-membrane phantom ray whose wing shards drift detached around an exposed spine
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const shardDrift = Math.sin(t * 1.9 + i * 1.3) * 1.8;
        ctx.fillStyle = i % 2 ? 'rgba(88, 28, 135, 0.62)' : 'rgba(15, 118, 110, 0.55)';
        ctx.strokeStyle = i % 2 ? '#e879f9' : '#67e8f9';
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(-9 + i * 6, side * (4 + shardDrift * 0.4));
        ctx.lineTo(-21 + i * 9, side * (25 - i * 3.5) + wave + shardDrift);
        ctx.lineTo(13 + i * 4.5, side * (8 + shardDrift * 0.3));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    // Exposed barbed scorpion tail
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-26, 13 + twitch, -45, wave * 4.5); ctx.stroke();
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.15;
    ctx.beginPath(); ctx.ellipse(5, 0, 15, 5.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    eldritchEye(14, -2, 2.2, 1);
    eldritchEye(-2, 2, 1.5, 3);
  } else {
    // Exposed fractured ribcage, detached chitin bone-plates, hinged abyssal jaw & unblinking cluster eyes
    const armored = style === 'armored';
    const rx = armored ? 24 : 17;
    const bodyGrad = ctx.createLinearGradient(-rx, -12, rx, 12);
    bodyGrad.addColorStop(0, '#070b18');
    bodyGrad.addColorStop(0.55, '#1e1b4b');
    bodyGrad.addColorStop(1, '#3b0764');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.bezierCurveTo(-rx * 0.6, -15, rx * 0.5, -14, rx, -3);
    ctx.lineTo(rx - 4, 2);
    ctx.lineTo(rx + 2, 7);
    ctx.bezierCurveTo(rx * 0.4, 15, -rx * 0.5, 13, -rx, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jagged glowing rib fractures + hovering detached bone scutes above spine
    for (let i = 0; i < 5; i++) {
      const x = -16 + i * 7.2;
      const hover = Math.sin(t * 2.2 + i * 1.1) * 1.4;
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(x, 0, 3.2, 9.5 - Math.abs(i - 2) * 1.1, -0.22, -1.3, 1.3); ctx.stroke();
      ctx.fillStyle = i % 2 ? '#e9d5ff' : '#fca5a5';
      ctx.strokeStyle = '#581c87';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x - 3.5, -14 - hover);
      ctx.lineTo(x + 1.2, -22 - (i % 2) * 3 - hover);
      ctx.lineTo(x + 4.5, -13 - hover);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Gaping toothed jaw & erratic barbed tail
    fangRow(rx - 9, 2.2, 4, 2.3, 3.2, 1);
    fangRow(rx - 8, 7.2, 3, 2.4, 2.8, -1);
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.bezierCurveTo(-rx - 10, -11, -rx - 17, 13, -rx - 25, wave * 3.8);
    ctx.stroke();

    eldritchEye(rx - 4, -3.2, 2.9, 0.2);
    eldritchEye(rx - 10, 4.2, 1.65, 1.7);
    if (style === 'orb') {
      eldritchEye(-6, -3.5, 2.2, 2.8);
      eldritchEye(1, 5.2, 1.75, 4.1);
      eldritchEye(-12, 3.8, 1.35, 5.2);
    }
  }
  ctx.restore();
  return true;
}
