// Bound fill-rate on large/HiDPI screens without changing world or input coordinates.
export function getRenderQuality(width, height, devicePixelRatio, touch, mode = 'auto') {
  const pixelBudget = mode === 'low' ? 1500000 : mode === 'high' ? 8000000 : 3000000;
  const ratioLimit = mode === 'low' ? 1 : touch && mode !== 'high' ? 1.5 : 2;
  return {
    dpr: Math.min(devicePixelRatio || 1, ratioLimit, Math.sqrt(pixelBudget / Math.max(1, width * height))),
    fps: mode === 'low' ? 30 : 60,
  };
}
