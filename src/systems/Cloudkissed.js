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

/** A single flowing cloud mantle, with open space around the face and fins. */
export function drawCloudkissedMantle(ctx, fish, time = 0) {
  if (!fish.isCloudkissed) return;
  ctx.save();
  try {
    ctx.translate(-5, Math.sin(time * .6) * .8);
    const silk = ctx.createLinearGradient(-38, -19, 9, 12);
    silk.addColorStop(0, 'rgba(202,213,255,.08)');
    silk.addColorStop(.5, 'rgba(237,237,255,.68)');
    silk.addColorStop(1, 'rgba(188,229,255,.18)');
    ctx.fillStyle = silk; ctx.strokeStyle = 'rgba(248,251,255,.8)'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(-38, 4);
    ctx.bezierCurveTo(-25, 4, -28, -7, -19, -7);
    ctx.bezierCurveTo(-23, -16, -11, -21, -7, -13);
    ctx.bezierCurveTo(-1, -19, 8, -11, 4, -6);
    ctx.bezierCurveTo(-2, -3, -13, -2, -17, 3);
    ctx.bezierCurveTo(-24, 11, -32, 11, -38, 4); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(224,241,255,.72)'; ctx.lineWidth = .7;
    ctx.beginPath(); ctx.moveTo(-39, 13); ctx.bezierCurveTo(-22, 19, -19, 5, -9, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-31, -5); ctx.bezierCurveTo(-41, -7, -39, 1, -46, 0); ctx.stroke();
    ctx.fillStyle = '#edfaff';
    for (const [x, y, r] of [[-27, -16, 2], [-41, 9, 1.4]]) {
      ctx.beginPath(); ctx.moveTo(x, y-r); ctx.lineTo(x+.55, y-.5); ctx.lineTo(x+r, y);
      ctx.lineTo(x+.55, y+.5); ctx.lineTo(x, y+r); ctx.lineTo(x-.55, y+.5);
      ctx.lineTo(x-r, y); ctx.lineTo(x-.55, y-.5); ctx.closePath(); ctx.fill();
    }
  } finally { ctx.restore(); }
}
