import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import path from 'node:path';

const storage = new Map();
globalThis.localStorage = {
  getItem: k => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: k => storage.delete(k),
};

const { MERMAID_DESIGNS } = await import('../src/data/MermaidDesigns.js');
const { MERMAID_ASSET_MANIFEST, registerMermaidAsset, getMermaidAssetConfig } = await import('../src/data/MermaidAssetManifest.js');
const { drawAssetMermaid:drawMermaid, setMermaidAssetImage, isMermaidAssetReady } = await import('../src/rendering/MermaidAssetRenderer.js');
const { FISH_SPECIES } = await import('../src/data/FishData.js');
const { LEGENDARY_SPECIES } = await import('../src/data/legendaries.js');
const { Fish } = await import('../src/entities/Fish.js');

function recordingCtx() {
  let saveDepth = 0;
  let maxShadowBlur = 0;
  const drawImages = [];
  const ops = [];
  const target = {
    globalAlpha: 1,
    shadowBlur: 0,
    lineWidth: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
    save() { saveDepth++; ops.push('save'); },
    restore() { saveDepth--; assert.ok(saveDepth >= 0, 'save/restore underflow'); ops.push('restore'); },
    drawImage(...args) {
      drawImages.push(args);
      for (let i = 1; i < args.length; i++) assert.ok(Number.isFinite(args[i]), `drawImage finite arg ${i}`);
      ops.push('drawImage');
    },
  };
  const ctx = new Proxy(target, {
    get(obj, prop) {
      if (prop in obj) return obj[prop];
      return (...args) => {
        for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), `non-finite ${String(prop)}: ${a}`);
        ops.push(String(prop));
      };
    },
    set(obj, prop, val) {
      if (prop === 'shadowBlur' && Number(val) > maxShadowBlur) maxShadowBlur = Number(val);
      obj[prop] = val;
      return true;
    },
  });
  return { ctx, ops, drawImages, getSaveDepth: () => saveDepth, getMaxShadowBlur: () => maxShadowBlur };
}

test('every mermaid species has an external transparent WebP asset on disk and manifest rig', async () => {
  const mermaids = [...FISH_SPECIES, ...LEGENDARY_SPECIES].filter(s => s.shape === 'mermaid');
  assert.ok(mermaids.length >= 7, 'all mermaid species present');
  for (const sp of mermaids) {
    assert.ok(MERMAID_DESIGNS[sp.id], `${sp.id} has MERMAID_DESIGNS entry`);
    const cfg = MERMAID_ASSET_MANIFEST[sp.id];
    assert.ok(cfg && cfg.src && cfg.src.endsWith('.webp'), `${sp.id} has external WebP manifest entry`);
    const diskPath = path.resolve('public', cfg.src.replace(/^\//, ''));
    await access(diskPath);
  }
  for (const [id, cfg] of Object.entries(MERMAID_ASSET_MANIFEST)) {
    const diskPath = path.resolve('public', cfg.src.replace(/^\//, ''));
    await access(diskPath);
    assert.ok(MERMAID_DESIGNS[id], `${id} in manifest has matching design metadata`);
  }
});

test('asset renderer supports mesh skeletal strip animation, layered bone packs, and sprite sheets cleanly', () => {
  // 1. Mesh mode with injected decoded image (simulating loaded WebP)
  const sp = FISH_SPECIES.find(s => s.id === 'realm_4_sunken_coral_mermaid');
  const meshCfg = getMermaidAssetConfig(sp.id);
  const fakeImg = { naturalWidth: 640, naturalHeight: 384, width: 640, height: 384 };
  setMermaidAssetImage(meshCfg.src, fakeImg);
  assert.equal(isMermaidAssetReady(sp.id), true);

  const recMesh = recordingCtx();
  assert.equal(drawMermaid(recMesh.ctx, sp, 1.8, { _mermaidEffort: 1.1 }), true);
  assert.equal(recMesh.getSaveDepth(), 0);
  assert.equal(recMesh.getMaxShadowBlur(), 0);
  assert.ok(recMesh.drawImages.length >= 22, `mesh deformation slices sprite into smooth skeletal + hair strips (got ${recMesh.drawImages.length})`);

  // Reduced motion freezes mesh pose deterministically
  const prevSettings = globalThis.__starlightSettings;
  globalThis.__starlightSettings = { reducedMotion: true };
  try {
    const r1 = recordingCtx(), r2 = recordingCtx();
    drawMermaid(r1.ctx, sp, 0.2, {});
    drawMermaid(r2.ctx, sp, 9.4, {});
    assert.deepEqual(r1.drawImages, r2.drawImages, 'reduced motion freezes mesh slices identically');
  } finally {
    globalThis.__starlightSettings = prevSettings;
  }

  // 2. External layered skeletal pack override (zero gameplay code change)
  const layeredId = 'custom_layered_mermaid_test';
  setMermaidAssetImage('/custom/hairBack.webp', fakeImg);
  setMermaidAssetImage('/custom/tail.webp', fakeImg);
  setMermaidAssetImage('/custom/body.webp', fakeImg);
  setMermaidAssetImage('/custom/hairFront.webp', fakeImg);
  registerMermaidAsset(layeredId, {
    mode: 'layered',
    layers: {
      hairBack: { src: '/custom/hairBack.webp', pivotX: 0.72, pivotY: 0.28 },
      tail: { src: '/custom/tail.webp', pivotX: 0.52, pivotY: 0.56 },
      body: { src: '/custom/body.webp', pivotX: 0.64, pivotY: 0.45 },
      hairFront: { src: '/custom/hairFront.webp', pivotX: 0.74, pivotY: 0.24 },
    },
  });
  const recLayered = recordingCtx();
  assert.equal(drawMermaid(recLayered.ctx, { id: layeredId, shape: 'mermaid' }, 2.1, {}), true);
  assert.equal(recLayered.getSaveDepth(), 0);
  assert.equal(recLayered.drawImages.length, 4, 'layered skeletal mode draws all 4 bone-rigged PNG/WebP layers');

  // 3. External sprite-sheet override via global override hook
  const ssId = 'custom_sheet_mermaid_test';
  setMermaidAssetImage('/custom/sheet.webp', { naturalWidth: 1280, naturalHeight: 768, width: 1280, height: 768 });
  globalThis.__STARLIGHT_MERMAID_ASSETS__ = {
    [ssId]: {
      mode: 'spritesheet',
      spritesheet: { src: '/custom/sheet.webp', frames: 8, cols: 4, rows: 2, fps: 8, frameWidth: 320, frameHeight: 384 },
    },
  };
  try {
    const recSS = recordingCtx();
    assert.equal(drawMermaid(recSS.ctx, { id: ssId, shape: 'mermaid' }, 0.65, {}), true);
    assert.equal(recSS.getSaveDepth(), 0);
    assert.equal(recSS.drawImages.length, 1);
    // Frame floor(0.65 * 8) % 8 = 5 -> col 1 (x=320), row 1 (y=384)
    assert.equal(recSS.drawImages[0][1], 320);
    assert.equal(recSS.drawImages[0][2], 384);
  } finally {
    delete globalThis.__STARLIGHT_MERMAID_ASSETS__;
  }
});

test('mermaids swim horizontally with smooth behavioral shifts while staying upright and graceful', () => {
  const mermaids = [...FISH_SPECIES, ...LEGENDARY_SPECIES].filter(s => s.shape === 'mermaid');
  for (const sp of mermaids) {
    const f = new Fish(sp, 800, 3200, { shinyChance: 0 });
    f.evasion = null;
    f.isDashing = false;
    const seenModes = new Set();
    let maxPitch = 0, maxStep = 0;
    for (let i = 0; i < 900; i++) {
      const px = f.x, py = f.y;
      f.update(1000 / 60, 2400, null);
      if (f._mermaidMode) seenModes.add(f._mermaidMode);
      maxPitch = Math.max(maxPitch, Math.abs(f.swimAngle));
      maxStep = Math.max(maxStep, Math.hypot(f.x - px, f.y - py));
      assert.ok(Number.isFinite(f.x) && Number.isFinite(f.y));
    }
    assert.ok(maxPitch < 0.18, `${sp.name} keeps horizontal swimming angle (max=${maxPitch.toFixed(3)})`);
    assert.ok(maxStep < 3, `${sp.name} glides smoothly without jumps (maxStep=${maxStep.toFixed(2)})`);
    assert.ok(seenModes.size >= 2, `${sp.name} varies swimming behavior organically`);
  }
});
