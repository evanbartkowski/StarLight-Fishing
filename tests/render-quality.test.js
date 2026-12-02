import test from 'node:test';
import assert from 'node:assert/strict';

test('automatic quality bounds large HiDPI canvases to three million pixels', async () => {
  const { getRenderQuality } = await import('../src/rendering/RenderQuality.js');
  const quality = getRenderQuality(3840, 2160, 2, false, 'auto');
  assert.ok(3840 * 2160 * quality.dpr ** 2 <= 3000001);
  assert.equal(quality.fps, 60);
});

test('battery saver reduces resolution and redraws but preserves readable mobile canvases', async () => {
  const { getRenderQuality } = await import('../src/rendering/RenderQuality.js');
  assert.deepEqual(getRenderQuality(390, 844, 3, true, 'low'), { dpr: 1, fps: 30 });
  assert.deepEqual(getRenderQuality(390, 844, 3, true, 'auto'), { dpr: 1.5, fps: 60 });
  assert.deepEqual(getRenderQuality(1280, 800, 2, false, 'high'), { dpr: 2, fps: 60 });
});
