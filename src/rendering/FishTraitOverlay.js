// Visual appearance transformations & structural overlays for rare fish traits.

const TAU = Math.PI * 2;

export function applyRareTraitAppearance(ctx, traitId, primary, secondary, finColor) {
  if (!traitId) return { primary, secondary, finColor };
  if (traitId === 'ghostly') {
    ctx.globalAlpha *= 0.62;
    return { primary: '#93c5fd', secondary: '#f0f9ff', finColor: '#bae6fd' };
  }
  if (traitId === 'albino_pearl') {
    return { primary: '#f8fafc', secondary: '#fce7f3', finColor: '#fbcfe8' };
  }
  if (traitId === 'gilded') {
    return { primary: '#d97706', secondary: '#fef3c7', finColor: '#fbbf24' };
  }
  if (traitId === 'starforged') {
    return { primary: '#1e1b4b', secondary: '#c4b5fd', finColor: '#818cf8' };
  }
  return { primary, secondary, finColor };
}

export function drawRareTraitOverlay(ctx, fish, time = 0) {
  const traitId = fish?.rareTrait;
  if (!ctx || !traitId) return false;
  const t = Number.isFinite(time) ? time : 0;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (traitId === 'crystallized') {
    // Translucent prism dorsal crystal cluster + refractive facet sparkle
    const shards = [
      { x: 6, y: -9, w: 3.8, h: 9.5, rot: 0.22 },
      { x: 0, y: -10.5, w: 4.4, h: 12.0, rot: 0.04 },
      { x: -7, y: -9.5, w: 3.8, h: 10.0, rot: -0.18 },
      { x: -13, y: -7.5, w: 3.0, h: 7.5, rot: -0.35 },
    ];
    for (const s of shards) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.78)';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, -s.h);
      ctx.lineTo(s.w, 0);
      ctx.lineTo(0, 3);
      ctx.lineTo(-s.w, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.moveTo(0, -s.h);
      ctx.lineTo(s.w * 0.75, -s.h * 0.15);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (traitId === 'ghostly') {
    // Floating ectoplasm spirit ribbons trailing smoothly behind + pale spirit ring eye
    const wag = Math.sin(t * 2.5) * 4;
    for (let r = 0; r < 3; r++) {
      ctx.strokeStyle = r % 2 ? 'rgba(224, 242, 254, 0.65)' : 'rgba(103, 232, 249, 0.55)';
      ctx.lineWidth = 2.2 - r * 0.4;
      const ry = (r - 1) * 5;
      ctx.beginPath();
      ctx.moveTo(-14, ry);
      ctx.quadraticCurveTo(-28, ry + wag * (r === 1 ? -1 : 1), -42 - r * 3, ry * 1.4 - wag);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(11, -3, 4.4, 0, TAU);
    ctx.stroke();
  } else if (traitId === 'gilded') {
    // Burnished gold gill plate & floating gold flecks
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(7, 0, 7.5, -0.7, 0.7);
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    for (let i = 0; i < 4; i++) {
      const gx = -12 + i * 7;
      const gy = Math.sin(t * 2.6 + i * 1.7) * 6;
      ctx.beginPath();
      ctx.arc(gx, gy, 1.6, 0, TAU);
      ctx.fill();
    }
  } else if (traitId === 'albino_pearl') {
    // Iridescent cheek sheen + luminous jewel-ruby eye
    ctx.fillStyle = 'rgba(244, 114, 182, 0.36)';
    ctx.beginPath();
    ctx.ellipse(6, 2, 5.5, 3, 0, 0, TAU);
    ctx.fill();
    if(fish._radianceEyes?.length){ctx.restore();return true;}
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(11.5, -3, 2.7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(12.3, -3.9, 1.0, 0, TAU);
    ctx.fill();
  } else if (traitId === 'starforged') {
    // Golden flank constellation lines + glowing 4-point star nodes
    const pts = [[-13, -1], [-5, 3.5], [3, -3.5], [10, 1]];
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    for (const [x, y] of pts) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x, y, 1.8 + Math.sin(t * 3 + x) * 0.4, 0, TAU);
      ctx.fill();
    }
  } else if (traitId === 'thorned') {
    // Regal coral-pearl brow crest horns & trailing royal streamers
    ctx.fillStyle = '#fbcfe8';
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.1;
    for (const [bx, by, len, ang] of [[9, -8, 9, -0.3], [14, -7.5, 7, 0.2]]) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-2, 1);
      ctx.quadraticCurveTo(0, -len, 3, -len * 0.9);
      ctx.lineTo(2, 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    const flow = Math.sin(t * 2.4) * 3.5;
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-16, -3);
    ctx.quadraticCurveTo(-28, -9 + flow, -40, -5 - flow);
    ctx.moveTo(-16, 4);
    ctx.quadraticCurveTo(-28, 10 - flow, -40, 6 + flow);
    ctx.stroke();
  }

  ctx.restore();
  return true;
}
