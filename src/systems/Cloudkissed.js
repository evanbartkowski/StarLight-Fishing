export const CLOUD_CHANCE = .02;
export const CLOUD_VALUE_MULTIPLIER = 1.8;

// Public tanks intentionally expose only display fields. Their saved title is
// sufficient to restore this appearance without exposing private item prices.
export function hasCloudkissedAppearance(item) {
  return item?.isCloudkissed === true || (item?.isCloudkissed === undefined && String(item?.name || '').startsWith('Cloudkissed '));
}

export function applyCloudkissed(fish, { price = true } = {}) {
  if (fish.isCloudkissed) return true;
  fish.isCloudkissed = true;
  fish.cloudValueMultiplier = CLOUD_VALUE_MULTIPLIER;
  fish.name = `Cloudkissed ${fish.name}`;
  fish.lore = `${fish.lore || ''} A rare mantle of Aether cloudsilk trails its fins. Collectors pay 80% more.`.trim();
  if (price) fish.value = Math.round(fish.value * CLOUD_VALUE_MULTIPLIER);
  return true;
}

export function rollCloudkissed(fish, chance = 0, rng = Math.random) {
  return chance > 0 && fish.zone === 5 && !fish.isLeviathan && !fish.species?.isLeviathan &&
    !fish.isGodTier && !fish.isMythic && !fish.isSpecialDeep && rng() < chance && applyCloudkissed(fish);
}

/** Slowly drifting layered cumulus cloudsilk veil around Cloudkissed specimens. */
export function drawCloudkissedMantle(ctx, fish, time = 0) {
  if (!fish.isCloudkissed) return;
  const reduced = Boolean(fish?.options?.reducedMotion || globalThis.__starlightSettings?.reducedMotion);
  const drift = reduced ? 0 : time * 0.24;
  ctx.save();
  try {
    // 1. Soft pearlescent atmospheric mist behind the body
    const mist = ctx.createRadialGradient(-10, -1, 3, -10, -1, 36);
    mist.addColorStop(0, 'rgba(241, 245, 255, 0.34)');
    mist.addColorStop(0.55, 'rgba(221, 214, 254, 0.22)');
    mist.addColorStop(1, 'rgba(191, 219, 254, 0)');
    ctx.fillStyle = mist;
    ctx.beginPath();
    ctx.ellipse(-10, -1, 36, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Back slow-drifting cumulus billow
    const backDx = Math.sin(drift) * 2.4;
    const backDy = Math.cos(drift * 0.78) * 1.4;
    ctx.fillStyle = 'rgba(224, 231, 255, 0.5)';
    for (const [cx, cy, rx, ry] of [
      [-28 + backDx, -6 + backDy, 11, 6.5],
      [-17 + backDx * 0.8, -13 + backDy, 10, 6.5],
      [-7 + backDx * 0.5, -10 + backDy * 0.8, 8.5, 5.5],
      [-25 + backDx * 0.9, 6 - backDy * 0.7, 9.5, 5.5],
    ]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Main contoured luminous cloud mantle with gentle swell
    ctx.save();
    ctx.translate(-5, Math.sin(drift * 1.15) * 1.1);
    const silk = ctx.createLinearGradient(-40, -21, 10, 14);
    silk.addColorStop(0, 'rgba(219, 234, 254, 0.14)');
    silk.addColorStop(0.42, 'rgba(248, 250, 252, 0.78)');
    silk.addColorStop(0.78, 'rgba(233, 213, 255, 0.56)');
    silk.addColorStop(1, 'rgba(186, 230, 253, 0.22)');
    ctx.fillStyle = silk;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-40, 4);
    ctx.bezierCurveTo(-27, 4, -29, -8, -20, -8);
    ctx.bezierCurveTo(-23, -18, -10, -22, -6, -13);
    ctx.bezierCurveTo(0, -19, 9, -11, 4, -6);
    ctx.bezierCurveTo(-2, -3, -13, -2, -18, 4);
    ctx.bezierCurveTo(-25, 12, -34, 12, -40, 4);
    ctx.fill();
    ctx.stroke();

    // Soft internal cloud fold highlights & trailing mist ribbons
    ctx.strokeStyle = 'rgba(224, 241, 255, 0.76)';
    ctx.lineWidth = 0.75;
    const wave = Math.sin(drift * 1.3) * 1.8;
    ctx.beginPath();
    ctx.moveTo(-40, 13);
    ctx.bezierCurveTo(-24, 19 + wave, -19, 6 - wave * 0.5, -9, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-31, -5);
    ctx.bezierCurveTo(-41, -8 + wave * 0.6, -40, 2, -48, 1);
    ctx.stroke();
    ctx.restore();

    // 4. Slow trailing drifting cloudlet wisps behind the tail
    for (let i = 0; i < 3; i++) {
      const phase = drift * 0.65 + i * 2.1;
      const offset = ((drift * 4.5 + i * 6.5) % 16);
      const px = -30 - offset;
      const py = (i - 1) * 5.2 + Math.sin(phase) * 2.1;
      const alpha = Math.max(0.12, 0.58 * (1 - offset / 16));
      ctx.fillStyle = `rgba(244, 249, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(px, py, 5.2 - offset * 0.14, 3.1 - offset * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Crisp celestial sparkle pass (single #edfaff fillStyle assignment)
    ctx.fillStyle = '#edfaff';
    for (const [x, y, baseR, phaseOff] of [[-28, -16, 2.2, 0], [-42, 8, 1.5, 1.7], [-14, 12, 1.4, 3.1]]) {
      const r = baseR * (0.85 + 0.18 * Math.sin(drift * 2.2 + phaseOff));
      const sx = x + Math.sin(drift + phaseOff) * 0.9;
      const sy = y + Math.cos(drift * 0.9 + phaseOff) * 0.9;
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.lineTo(sx + r * 0.28, sy - r * 0.28);
      ctx.lineTo(sx + r, sy);
      ctx.lineTo(sx + r * 0.28, sy + r * 0.28);
      ctx.lineTo(sx, sy + r);
      ctx.lineTo(sx - r * 0.28, sy + r * 0.28);
      ctx.lineTo(sx - r, sy);
      ctx.lineTo(sx - r * 0.28, sy - r * 0.28);
      ctx.closePath();
      ctx.fill();
    }
  } finally { ctx.restore(); }
}
