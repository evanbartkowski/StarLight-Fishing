import test from 'node:test';
import assert from 'node:assert/strict';
import { InteractiveFlora, FLORA_TYPES } from '../src/entities/InteractiveFlora.js';
import { drawNaturalHazard } from '../src/entities/NaturalHazardArt.js';
import { floraMotionPhase, drawRootedBase, drawTaperedBlade } from '../src/rendering/FloraHelpers.js';
import { OceanWorld } from '../src/world/OceanWorld.js';

function recordingCtx() {
  let depth = 0;
  let maxShadowBlur = 0;
  const ops = [];
  const grad = { addColorStop() {} };
  const target = {
    globalAlpha: 1,
    shadowBlur: 0,
    save() { depth++; ops.push(['save']); },
    restore() { depth--; assert.ok(depth >= 0, 'canvas restore underflow'); ops.push(['restore']); },
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    setLineDash() {},
  };
  const ctx = new Proxy(target, {
    get(obj, key) {
      if (key in obj) return obj[key];
      return (...args) => {
        for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), `non-finite ${String(key)}: ${a}`);
        ops.push([String(key), ...args.map(a => (typeof a === 'number' ? Math.round(a * 100) / 100 : a))]);
      };
    },
    set(obj, key, val) {
      if (key === 'shadowBlur' && Number(val) > maxShadowBlur) maxShadowBlur = Number(val);
      obj[key] = val;
      return true;
    },
  });
  return { ctx, ops, getDepth: () => depth, getMaxShadowBlur: () => maxShadowBlur };
}

test('FLORA_TYPES preserves all gameplay numbers, collision radii, and gives each sea its own organism kind', () => {
  const expected = {
    1: { id: 'tangled_kelp', effect: 'slow', slowFactor: 0.45, radius: 36, minDepth: 35, maxDepth: 3000 },
    2: { id: 'spore_flora', effect: 'slip', slipChance: 0.35, radius: 32, minDepth: 25, maxDepth: 3000 },
    3: { id: 'astral_stardust_weed', effect: 'slow', slowFactor: 0.4, radius: 38, minDepth: 40, maxDepth: 3000 },
    4: { id: 'grasping_coral', effect: 'slip', slipChance: 0.4, radius: 35, minDepth: 60, maxDepth: 3000 },
    5: { id: 'siphonophore_web', effect: 'slow', slowFactor: 0.35, radius: 42, minDepth: 100, maxDepth: 3000 },
    6: { id: 'magma_vent_weed', effect: 'slip', slipChance: 0.45, radius: 36, minDepth: 150, maxDepth: 3000 },
    7: { id: 'chronal_tendril', effect: 'slow', slowFactor: 0.3, radius: 44, minDepth: 200, maxDepth: 3000 },
  };
  const kinds = new Set();
  for (let sea = 1; sea <= 7; sea++) {
    const f = FLORA_TYPES[sea];
    assert.ok(f, `missing FLORA_TYPES[${sea}]`);
    for (const [k, v] of Object.entries(expected[sea])) assert.equal(f[k], v, `Sea ${sea} ${k} must remain unchanged`);
    kinds.add(f.kind);
  }
  assert.equal(kinds.size, 7, 'every sea must have its own distinct organism kind');
});

test('all 7 interactive flora render cleanly with balanced canvas stacks, zero shadowBlur, and distinct silhouettes', () => {
  const prev = globalThis.__starlightSettings;
  globalThis.__starlightSettings = { reducedMotion: false };
  try {
    const signatures = new Set();
    for (let sea = 1; sea <= 7; sea++) {
      const flora = new InteractiveFlora(FLORA_TYPES[sea], 320, 640);
      flora.timer = 1.4;
      const rec = recordingCtx();
      flora.render(rec.ctx, 200);
      assert.equal(rec.getDepth(), 0, `Sea ${sea} flora leaked canvas save`);
      assert.equal(rec.getMaxShadowBlur(), 0, `Sea ${sea} flora must not use shadowBlur`);
      assert.ok(rec.ops.length > 25, `Sea ${sea} flora drew too little geometry (${rec.ops.length} ops)`);
      // Structural op-name sequence distinguishes every sea silhouette even without colors
      const opSeq = rec.ops.map(o => o[0]).join(',');
      signatures.add(opSeq);
    }
    assert.equal(signatures.size, 7, 'all 7 seas must render distinct structural silhouettes');
  } finally {
    globalThis.__starlightSettings = prev;
  }
});

test('reduced motion freezes sway and pulsing to a deterministic resting pose across flora, razor kelp, and trench scenery', () => {
  const prev = globalThis.__starlightSettings;
  globalThis.__starlightSettings = { reducedMotion: true };
  try {
    const mA = floraMotionPhase(0.2, { phase: 1.5, speed: 1.3 });
    const mB = floraMotionPhase(8.9, { phase: 1.5, speed: 1.3 });
    assert.deepEqual(mA, { reduced: true, t: 0, sway: 0, sway2: 0, pulse: 0 });
    assert.deepEqual(mB, mA);

    for (let sea = 1; sea <= 7; sea++) {
      const flora = new InteractiveFlora(FLORA_TYPES[sea], 280, 520);
      const t0 = flora.timer;
      flora.update(1000);
      assert.equal(flora.timer, t0, `Sea ${sea} flora timer must not advance under reduced motion`);
      const r1 = recordingCtx();
      flora.timer = 0.3; flora.render(r1.ctx, 100);
      const r2 = recordingCtx();
      flora.timer = 5.7; flora.render(r2.ctx, 100);
      assert.deepEqual(r1.ops, r2.ops, `Sea ${sea} flora must draw identical resting pose under reduced motion`);
    }

    // Razor kelp hazard freezes cleanly under reduced motion
    const k1 = recordingCtx(), k2 = recordingCtx();
    drawNaturalHazard(k1.ctx, 'plant', 32, 0.2, 1, 1);
    drawNaturalHazard(k2.ctx, 'plant', 32, 4.9, 1, 1);
    assert.equal(k1.getDepth(), 0);
    assert.equal(k1.getMaxShadowBlur(), 0);
    assert.deepEqual(k1.ops, k2.ops, 'Razor kelp must hold resting pose under reduced motion');

    // Background trench flora freezes cleanly under reduced motion
    const world = new OceanWorld(1280, 720);
    world.currentSeaId = 2;
    const b1 = recordingCtx(), b2 = recordingCtx();
    world.causticTimer = 0.5; world.renderBioluminescentFlora(b1.ctx, 900, 720);
    world.causticTimer = 7.4; world.renderBioluminescentFlora(b2.ctx, 900, 720);
    assert.equal(b1.getDepth(), 0);
    assert.equal(b1.getMaxShadowBlur(), 0);
    assert.ok(b1.ops.length > 40, 'Background trench flora should render rooted clusters');
    assert.deepEqual(b1.ops, b2.ops, 'Background trench flora must not sway or pulse under reduced motion');
  } finally {
    globalThis.__starlightSettings = prev;
  }
});

test('shared flora helpers draw rooted substrates and tapered serrated blades cleanly', () => {
  for (const type of ['rock', 'silt', 'crust', 'vent', 'crack', 'ledge']) {
    const rec = recordingCtx();
    drawRootedBase(rec.ctx, { type, x: 0, y: 20, width: 48, height: 16, accent: '#fb923c', holdfast: { count: 4 } });
    assert.equal(rec.getDepth(), 0);
    assert.ok(rec.ops.length > 8);
  }
  const bladeRec = recordingCtx();
  const sample = drawTaperedBlade(bladeRec.ctx, {
    baseX: 0, baseY: 20, height: 50, baseWidth: 8, serration: 0.44, midribColor: '#eef', serrationHighlight: '#fff',
  });
  assert.equal(bladeRec.getDepth(), 0);
  assert.deepEqual(sample(0), { x: 0, y: 20 });
  assert.equal(sample(1).y, -30);
});
