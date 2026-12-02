// Anatomical amphibian rendering shared across Ocean Realms, Hidden Hollow, and Caverns
// for all salamanders and axolotls (replacing stick-like legs with sculpted, pose-matched limbs
// and bespoke name-matched embellishments).

const TAU = Math.PI * 2;

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function parseHexRgb(color) {
  if (typeof color !== 'string') return null;
  const s = color.trim();
  const m6 = /^#([0-9a-f]{6})$/i.exec(s);
  if (m6) {
    const n = parseInt(m6[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m3 = /^#([0-9a-f]{3})$/i.exec(s);
  if (m3) {
    const h = m3[1];
    return [
      parseInt(h[0] + h[0], 16),
      parseInt(h[1] + h[1], 16),
      parseInt(h[2] + h[2], 16),
    ];
  }
  return null;
}

function tint(color, delta = 0, alpha = 1) {
  const rgb = parseHexRgb(color);
  if (!rgb) return color || '#64748b';
  const r = clamp(Math.round(rgb[0] + delta), 0, 255);
  const g = clamp(Math.round(rgb[1] + delta), 0, 255);
  const b = clamp(Math.round(rgb[2] + delta), 0, 255);
  return alpha < 1 ? `rgba(${r}, ${g}, ${b}, ${alpha})` : `rgb(${r}, ${g}, ${b})`;
}

export function isSalamanderSpecies(species) {
  if (!species) return false;
  const name = (species.name || '').toLowerCase();
  const shape = (species.shape || '').toLowerCase();
  if (name.includes('frog') || name.includes('radspine')) return false;
  if (name === 'giant cave salamander') return true;
  if (name.includes('salamander') || name.includes('axolotl')) return true;
  return shape === 'salamander' || shape === 'axolotl' || shape === 'mythic_salamander' || shape === 'mythic_axolotl';
}

function detectVariant(species) {
  const name = (species?.name || '').toLowerCase();
  const shape = (species?.shape || '').toLowerCase();
  const isAxolotl = name.includes('axolotl') || shape.includes('axolotl');
  if (name.includes('diamond') || name.includes('caldera') || shape === 'mythic_salamander') return { key: 'caldera_diamond', isAxolotl: false };
  if (name.includes('chronolith') || name.includes('void') || shape === 'mythic_axolotl') return { key: 'chronolith_axolotl', isAxolotl: true };
  if (name.includes('moon')) return { key: 'moon', isAxolotl: false };
  if (name.includes('giant cave')) return { key: 'giant_cave', isAxolotl: false };
  if (name.includes('silverveil')) return { key: 'silverveil', isAxolotl: false };
  if (name.includes('ember')) return { key: 'ember_axolotl', isAxolotl: true };
  if (name.includes('phantom')) return { key: 'phantom_axolotl', isAxolotl: true };
  if (name.includes('crystal')) return { key: 'crystal_axolotl', isAxolotl: true };
  return { key: isAxolotl ? 'generic_axolotl' : 'generic_salamander', isAxolotl };
}

/**
 * Draws a sculpted anatomical amphibian limb from socket -> elbow/knee -> ankle/wrist -> 4 splayed webbed toes.
 */
function drawLimb(ctx, {
  sx, sy,
  jx, jy,
  fx, fy,
  upperW, lowerW,
  toeSpread,
  toeLen,
  toeDir = 1,
  fillColor,
  outlineColor,
  padColor,
  far = false,
}) {
  ctx.save();
  if (far) ctx.globalAlpha *= 0.78;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft webbing membrane between splayed toes
  const angles = [-0.62, -0.18, 0.24, 0.68];
  const baseAngle = toeDir >= 0 ? 0.35 : Math.PI - 0.35;
  ctx.fillStyle = padColor || tint(fillColor, 18, 0.7);
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  for (let i = 0; i < angles.length; i++) {
    const a = baseAngle + angles[i] * toeSpread;
    ctx.lineTo(fx + Math.cos(a) * toeLen * 0.85, fy + Math.sin(a) * toeLen * 0.85);
  }
  ctx.closePath();
  ctx.fill();

  // Dark contour beneath limb segments
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = upperW + 1.4;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo((sx + jx) * 0.5 + (jx - sx) * 0.15, (sy + jy) * 0.5 - 0.5, jx, jy);
  ctx.stroke();

  ctx.lineWidth = lowerW + 1.4;
  ctx.beginPath();
  ctx.moveTo(jx, jy);
  ctx.lineTo(fx, fy);
  ctx.stroke();

  // Inner muscular upper arm / thigh
  ctx.strokeStyle = fillColor;
  ctx.lineWidth = upperW;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo((sx + jx) * 0.5 + (jx - sx) * 0.15, (sy + jy) * 0.5 - 0.5, jx, jy);
  ctx.stroke();

  // Inner forearm / shin
  ctx.lineWidth = lowerW;
  ctx.beginPath();
  ctx.moveTo(jx, jy);
  ctx.lineTo(fx, fy);
  ctx.stroke();

  // Individual 4 articulated amphibian toes
  for (let i = 0; i < angles.length; i++) {
    const a = baseAngle + angles[i] * toeSpread;
    const len = toeLen * (i === 1 || i === 2 ? 1.0 : 0.82);
    const tx = fx + Math.cos(a) * len;
    const ty = fy + Math.sin(a) * len;
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = Math.max(1.5, lowerW * 0.48) + 0.9;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    ctx.strokeStyle = fillColor;
    ctx.lineWidth = Math.max(1.2, lowerW * 0.44);
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    // Cute rounded toe pad tip
    ctx.fillStyle = padColor || tint(fillColor, 34);
    ctx.beginPath();
    ctx.arc(tx, ty, Math.max(0.95, lowerW * 0.25), 0, TAU);
    ctx.fill();
  }

  // Subtle dorsal highlight on near limb
  if (!far) {
    ctx.strokeStyle = tint(fillColor, 38, 0.45);
    ctx.lineWidth = Math.max(1, upperW * 0.3);
    ctx.beginPath();
    ctx.moveTo(sx + 0.5, sy - upperW * 0.18);
    ctx.lineTo(jx + 0.3, jy - lowerW * 0.15);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFacetedDiamond(ctx, x, y, w, h, fill, edge = '#e0f2fe') {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x, y + h * 0.55);
  ctx.lineTo(x - w, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Specular half-facet
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x + w * 0.72, y - h * 0.08);
  ctx.lineTo(x, y - h * 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCrescentMoon(ctx, x, y, r, fill, glow = 'rgba(254, 243, 199, 0.35)') {
  ctx.save();
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.45, 0, TAU);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0.35, Math.PI * 1.72, false);
  ctx.arc(x + r * 0.42, y - r * 0.12, r * 0.78, Math.PI * 1.65, 0.45, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAxolotlGillPlumes(ctx, t, baseColor, tipColor, { crystal = false, ghostly = false } = {}) {
  ctx.save();
  if (ghostly) ctx.globalAlpha *= 0.85;
  ctx.lineCap = 'round';
  // Drawn behind far collar + swept gracefully back on near neck collar
  const gillSpecs = [
    { angle: -2.55, len: 13.5, curve: -3.2 },
    { angle: -2.18, len: 15.2, curve: -1.8 },
    { angle: -1.82, len: 12.2, curve: -0.6 },
  ];
  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const isFar = sideIdx === 0;
    const anchorX = isFar ? 14.5 : 11.5;
    const anchorY = isFar ? -5.8 : -1.5;
    ctx.save();
    if (isFar) ctx.globalAlpha *= 0.65;
    for (let g = 0; g < gillSpecs.length; g++) {
      const spec = gillSpecs[g];
      const sway = Math.sin(t * 2.8 + g * 0.9 + sideIdx) * 0.14;
      const a = spec.angle + sway + (isFar ? -0.18 : 0.15);
      const len = spec.len * (isFar ? 0.88 : 1);
      const ex = anchorX + Math.cos(a) * len;
      const ey = anchorY + Math.sin(a) * len;
      const mx = (anchorX + ex) * 0.5 + spec.curve * 0.5;
      const my = (anchorY + ey) * 0.5 - 2.0;

      // Feathered side filaments along each stalk
      for (let f = 1; f <= 4; f++) {
        const u = f / 4.4;
        const bx = anchorX + (ex - anchorX) * u + spec.curve * 0.25 * Math.sin(u * Math.PI);
        const by = anchorY + (ey - anchorY) * u - 1.2 * Math.sin(u * Math.PI);
        const fLen = (2.6 + (1 - Math.abs(u - 0.55)) * 2.4) * (isFar ? 0.85 : 1);
        for (const dir of [-1, 1]) {
          const fa = a + dir * 0.85;
          if (crystal) {
            ctx.fillStyle = f % 2 ? tipColor : baseColor;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(fa) * fLen, by + Math.sin(fa) * fLen);
            ctx.lineTo(bx + Math.cos(a) * 1.4, by + Math.sin(a) * 1.4);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.strokeStyle = f >= 3 ? tipColor : baseColor;
            ctx.lineWidth = 1.45;
            ctx.beginPath();
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(fa) * fLen, by + Math.sin(fa) * fLen);
            ctx.stroke();
          }
        }
      }

      // Main curved gill rachis
      ctx.strokeStyle = tint(baseColor, -35);
      ctx.lineWidth = isFar ? 2.1 : 2.5;
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();

      ctx.strokeStyle = tipColor;
      ctx.lineWidth = isFar ? 1.2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawSalamanderArtwork(ctx, species, primary, secondary, finColor, time = 0) {
  if (!ctx || !species) return false;
  const variant = detectVariant(species);
  const t = Number.isFinite(time) ? time : 0;

  const pCol = typeof primary === 'string' && primary ? primary : (species.primaryColor || '#6366f1');
  const sCol = typeof secondary === 'string' && secondary ? secondary : (species.secondaryColor || '#e0e7ff');
  const fCol = typeof finColor === 'string' && finColor ? finColor : (species.finColor || '#38bdf8');

  const outline = tint(pCol, -52);
  const farLimbColor = tint(pCol, -28);
  const nearLimbColor = tint(pCol, 6);
  const scaleMod = variant.key === 'giant_cave' ? 1.1 : variant.key === 'caldera_diamond' || variant.key === 'chronolith_axolotl' ? 1.06 : 1.0;

  const w1 = Math.sin(t * 2.5) * 3.1;
  const w2 = Math.sin(t * 2.5 - 1.15) * 5.2;
  const gait = Math.sin(t * 2.3);

  ctx.save();
  ctx.scale(scaleMod, scaleMod);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (variant.key === 'phantom_axolotl') {
    ctx.globalAlpha *= 0.88;
  }

  // 1. Far limbs behind trunk (natural bent elbow/knee silhouette, tucked beneath body)
  drawLimb(ctx, {
    sx: 10.5, sy: 5.0,
    jx: 12.2 + gait * 1.4, jy: 10.8,
    fx: 8.2 + gait * 2.1, fy: 14.8,
    upperW: 3.1, lowerW: 2.3,
    toeSpread: 0.9, toeLen: 3.2, toeDir: 1,
    fillColor: farLimbColor, outlineColor: tint(pCol, -62), padColor: tint(sCol, -22, 0.7),
    far: true,
  });
  drawLimb(ctx, {
    sx: -10.5, sy: 4.5,
    jx: -13.0 - gait * 1.4, jy: 10.2,
    fx: -17.5 - gait * 2.0, fy: 14.5,
    upperW: 3.5, lowerW: 2.5,
    toeSpread: 0.95, toeLen: 3.5, toeDir: -1,
    fillColor: farLimbColor, outlineColor: tint(pCol, -62), padColor: tint(sCol, -22, 0.7),
    far: true,
  });

  // 2. Translucent undulating dorsal crest + broad swimming caudal tail fin
  const tailGrad = ctx.createLinearGradient(4, -12, -44, 6 + w2);
  tailGrad.addColorStop(0, tint(fCol, 12, 0.42));
  tailGrad.addColorStop(0.5, tint(fCol, 22, 0.76));
  tailGrad.addColorStop(1, tint(sCol, 10, 0.82));
  ctx.fillStyle = tailGrad;
  ctx.strokeStyle = tint(fCol, -18, 0.7);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(6, -6.5);
  ctx.bezierCurveTo(-4, -13.5, -18, -12.5 + w1 * 0.45, -30, -8.5 + w1);
  ctx.bezierCurveTo(-39, -5.5 + w2 * 0.75, -45, -1.5 + w2, -43, 1.8 + w2);
  ctx.bezierCurveTo(-36, 7.2 + w1 * 0.8, -22, 7.5 + w1 * 0.35, -12, 4.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Extra Silverveil gossamer trailing ribbon wisps
  if (variant.key === 'silverveil') {
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.72)';
    ctx.lineWidth = 1.3;
    for (const dy of [-5, 3]) {
      ctx.beginPath();
      ctx.moveTo(-16, dy + w1 * 0.3);
      ctx.quadraticCurveTo(-31, dy + w1 * 0.9, -46, dy + w2 * 1.15);
      ctx.stroke();
    }
  }

  // 3. Sculpted continuous head -> neck -> torso -> tapering sinuous amphibian tail
  const bodyGrad = ctx.createLinearGradient(0, -10, 0, 10);
  bodyGrad.addColorStop(0, tint(pCol, 16));
  bodyGrad.addColorStop(0.55, pCol);
  bodyGrad.addColorStop(1, sCol);

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  // Start at top of neck behind head
  ctx.moveTo(12.5, -6.4);
  // Cranial crown & wide blunt rounded amphibian snout
  ctx.bezierCurveTo(17.5, -8.8, 25.5, -7.2, 28.0, -1.6);
  ctx.bezierCurveTo(29.0, 1.8, 26.8, 5.8, 21.0, 6.2);
  // Soft jawline & throat pinch
  ctx.bezierCurveTo(17.2, 6.5, 14.8, 5.6, 12.2, 5.8);
  // Plump supple amphibian trunk + belly
  ctx.bezierCurveTo(5.0, 8.2, -5.5, 8.2, -13.0, 5.4);
  // Smooth taper along swimming tail to tip
  ctx.bezierCurveTo(-22.5, 4.4 + w1 * 0.45, -33.5, 3.0 + w1 * 0.85, -41.5, 1.2 + w2 * 0.95);
  ctx.bezierCurveTo(-34.0, -2.8 + w1 * 0.8, -23.0, -4.6 + w1 * 0.4, -13.5, -5.6);
  // Arched muscular back up to neck
  ctx.bezierCurveTo(-5.0, -7.6, 5.5, -7.6, 12.5, -6.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pale belly underside sheen (keeps lower profile clearly three-dimensional)
  ctx.fillStyle = tint(sCol, 15, 0.65);
  ctx.beginPath();
  ctx.ellipse(1.5, 4.7, 13.0, 2.3, -0.03, 0, TAU);
  ctx.fill();

  // 4. Name-matched dorsal / flank patterns & bespoke armor
  if (variant.key === 'caldera_diamond') {
    // Magma vein glowing ribs & faceted diamond scute armor along spine
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      const rx = 5 - i * 6.5;
      ctx.beginPath();
      ctx.moveTo(rx, -4.5);
      ctx.quadraticCurveTo(rx - 2.2, 0.5, rx - 0.6, 4.2);
      ctx.stroke();
    }
    drawFacetedDiamond(ctx, 18.5, -7.5, 3.6, 4.4, '#38bdf8', '#e0f2fe');
    drawFacetedDiamond(ctx, 5.5, -7.6, 4.4, 5.2, '#22d3ee', '#cffafe');
    drawFacetedDiamond(ctx, -4.5, -7.2, 4.0, 4.8, '#38bdf8', '#e0f2fe');
    drawFacetedDiamond(ctx, -14.0, -5.8 + w1 * 0.25, 3.2, 3.9, '#67e8f9', '#ffffff');
    // Glowing diamond flanks
    drawFacetedDiamond(ctx, 1.5, -0.5, 2.5, 2.2, '#fef08a', '#f97316');
    drawFacetedDiamond(ctx, -8.5, -0.2, 2.1, 1.9, '#fef08a', '#f97316');
  } else if (variant.key === 'moon') {
    // Glowing crescent moon markings & silver starlight spots along dark body
    drawCrescentMoon(ctx, 3.0, -1.2, 3.2, '#fef08a');
    drawCrescentMoon(ctx, -6.5, -0.8, 2.7, '#fde68a');
    drawCrescentMoon(ctx, -15.5, -0.2 + w1 * 0.22, 2.1, '#fef9c3');
    ctx.fillStyle = '#e0f2fe';
    for (const [sx, sy, sr] of [[11, -3.5, 1.1], [-1.5, -4.2, 1.3], [-11, -3.5, 1.1], [-24, -1.8 + w1 * 0.5, 1.2]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, TAU);
      ctx.fill();
    }
  } else if (variant.key === 'giant_cave') {
    // Tactile river-salamander skin folds & bioluminescent cave pearl mottling
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.1;
    for (const cx of [-6, -1, 4, 9]) {
      ctx.beginPath();
      ctx.moveTo(cx, -3.6);
      ctx.quadraticCurveTo(cx - 1.5, 0.5, cx, 3.8);
      ctx.stroke();
    }
    for (const [sx, sy, sr] of [[8, -3.5, 1.7], [1, -4.2, 2.0], [-5, -3.3, 1.8], [-12, -2.5, 1.5], [-21, -1 + w1 * 0.4, 1.4]]) {
      ctx.fillStyle = tint(fCol, 30, 0.85);
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(sx - 0.4, sy - 0.5, sr * 0.42, 0, TAU);
      ctx.fill();
    }
  } else if (variant.key === 'chronolith_axolotl') {
    // Void-cyan & starlight gold constellation rings along flank
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 1.15;
    for (const [cx, cy, cr] of [[2, -1, 3.0], [-7, -0.5, 2.4]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = '#fef08a';
    for (const [dx, dy] of [[2, -1], [-7, -0.5], [-19, -1 + w1 * 0.4], [-28, 0 + w1 * 0.8]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 1.35, 0, TAU);
      ctx.fill();
    }
  } else if (variant.key === 'ember_axolotl') {
    // Glowing volcanic coal speckles along back & glowing warm cheek embers
    for (const [ex, ey, er] of [[6, -3.6, 1.7], [-2, -4.0, 2.0], [-10, -3.1, 1.6], [-20, -1.5 + w1 * 0.45, 1.5]]) {
      ctx.fillStyle = 'rgba(251, 146, 60, 0.42)';
      ctx.beginPath();
      ctx.arc(ex, ey, er * 1.65, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(ex, ey, er * 0.8, 0, TAU);
      ctx.fill();
    }
  } else if (variant.key === 'phantom_axolotl') {
    // Delicate translucent bioluminescent rib arcs inside misty body
    ctx.strokeStyle = tint(sCol, 30, 0.55);
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 4; i++) {
      const rx = 5 - i * 4.8;
      ctx.beginPath();
      ctx.arc(rx, 0.5, 4.2, -1.1, 1.1);
      ctx.stroke();
    }
  } else {
    // Classic dorsal speckles
    ctx.fillStyle = tint(sCol, 22, 0.82);
    for (const [sx, sy, sr] of [[6, -3.8, 1.4], [-1, -4.3, 1.7], [-8, -3.4, 1.5], [-16, -2.0 + w1 * 0.3, 1.2]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, TAU);
      ctx.fill();
    }
  }

  // 5. External gill plumes for Axolotl variants (soft curved feathered fronds from neck collar)
  if (variant.isAxolotl) {
    const gillBase = variant.key === 'ember_axolotl' ? '#f97316'
      : variant.key === 'chronolith_axolotl' ? '#c084fc'
        : variant.key === 'crystal_axolotl' ? '#f472b6'
          : fCol;
    const gillTip = variant.key === 'ember_axolotl' ? '#fef08a'
      : variant.key === 'chronolith_axolotl' ? '#67e8f9'
        : variant.key === 'crystal_axolotl' ? '#bae6fd'
          : sCol;
    drawAxolotlGillPlumes(ctx, t, gillBase, gillTip, {
      crystal: variant.key === 'crystal_axolotl',
      ghostly: variant.key === 'phantom_axolotl',
    });
  } else if (variant.key === 'caldera_diamond') {
    // Sleek volcanic diamond horn-frills curving back behind jaw (distinct from axolotl plumes)
    for (let f = 0; f < 2; f++) {
      ctx.fillStyle = f === 0 ? '#f97316' : '#fef08a';
      ctx.beginPath();
      ctx.moveTo(13.5, -2.5 + f * 2.2);
      ctx.quadraticCurveTo(7.5, -8.5 + f * 3.0, 4.5, -10.0 + f * 4.5);
      ctx.quadraticCurveTo(9.0, -5.0 + f * 2.2, 13.0, -0.5 + f * 2.0);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 6. Near limbs cleanly overlapping lower trunk/belly with muscular shoulder/hip anchor
  drawLimb(ctx, {
    sx: 7.2, sy: 3.6,
    jx: 5.8 - gait * 1.6, jy: 10.2,
    fx: 11.8 - gait * 2.2, fy: 14.4,
    upperW: 3.6, lowerW: 2.6,
    toeSpread: 1.0, toeLen: 3.7, toeDir: 1,
    fillColor: nearLimbColor, outlineColor: outline, padColor: tint(sCol, 12),
    far: false,
  });
  drawLimb(ctx, {
    sx: -10.8, sy: 2.8,
    jx: -7.5 + gait * 1.5, jy: 9.8,
    fx: -13.5 + gait * 2.2, fy: 14.2,
    upperW: 4.1, lowerW: 2.8,
    toeSpread: 1.05, toeLen: 4.0, toeDir: -1,
    fillColor: nearLimbColor, outlineColor: outline, padColor: tint(sCol, 12),
    far: false,
  });

  // 7. Expressive face: cheek blush, gentle mouth smile, nostril & layered glossy eye
  ctx.fillStyle = variant.key === 'ember_axolotl' ? 'rgba(251, 146, 60, 0.55)' : 'rgba(244, 114, 182, 0.35)';
  ctx.beginPath();
  ctx.ellipse(19.2, 2.6, 2.4, 1.4, 0, 0, TAU);
  ctx.fill();

  // Gentle smile & nostril
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(27.2, 1.8);
  ctx.quadraticCurveTo(23.8, 3.6, 20.5, 2.8);
  ctx.stroke();

  ctx.fillStyle = outline;
  ctx.beginPath();
  ctx.arc(26.4, -1.6, 0.75, 0, TAU);
  ctx.fill();

  // Raised brow highlight + glossy eye
  const eyeX = 21.8;
  const eyeY = -3.0;
  const eyeR = variant.key === 'giant_cave' ? 2.15 : 2.55;
  ctx.fillStyle = tint(pCol, 28, 0.7);
  ctx.beginPath();
  ctx.arc(eyeX, eyeY - 0.8, eyeR + 1.0, Math.PI, TAU);
  ctx.fill();

  ctx.fillStyle = species.eyeColor || '#fef9c3';
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, eyeR, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(eyeX + 0.45, eyeY, eyeR * 0.58, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(eyeX + eyeR * 0.32, eyeY - eyeR * 0.34, eyeR * 0.28, 0, TAU);
  ctx.fill();

  ctx.restore();
  return true;
}
