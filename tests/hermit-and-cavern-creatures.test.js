import test from 'node:test';
import assert from 'node:assert/strict';
import { drawRareEncounterCreature } from '../src/rendering/ChronoVoidArtwork.js';
import { drawCavernFish } from '../src/rendering/CavernCreatureArtwork.js';
import { ALL_CAVERN_CREATURES } from '../functions/shared/CavernCatalog.js';
import { CavernSystem } from '../src/systems/CavernSystem.js';
import { CavernLivingObstacle } from '../src/entities/CavernObstacles.js';
import { MYTHICAL_RARE_CREATURES } from '../src/data/RareCreaturesData.js';

function traceCtx() {
  let depth = 0, blurUsed = false, ops = 0;
  const grad = () => ({ addColorStop() {} });
  const ctx = {
    canvas: { width: 400, height: 300 },
    save() { depth++; },
    restore() { depth--; },
    beginPath() {}, closePath() {}, clip() {},
    moveTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); ops++; },
    lineTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); ops++; },
    quadraticCurveTo(a, b, c, d) { assert.ok([a, b, c, d].every(Number.isFinite)); ops++; },
    bezierCurveTo(a, b, c, d, e, f) { assert.ok([a, b, c, d, e, f].every(Number.isFinite)); ops++; },
    arc(x, y, r) { assert.ok([x, y, r].every(Number.isFinite)); ops++; },
    ellipse(x, y, rx, ry) { assert.ok([x, y, rx, ry].every(Number.isFinite)); ops++; },
    rect() { ops++; }, roundRect() { ops++; }, fillRect() { ops++; }, strokeRect() { ops++; },
    fill() { ops++; }, stroke() { ops++; },
    translate() {}, rotate() {}, scale() {},
    createLinearGradient: grad, createRadialGradient: grad,
    set shadowBlur(v) { if (v > 0) blurUsed = true; },
    get shadowBlur() { return 0; },
    set fillStyle(_) {}, set strokeStyle(_) {}, set lineWidth(_) {},
    set lineCap(_) {}, set lineJoin(_) {}, set globalAlpha(_) {},
    get globalAlpha() { return 1; },
    set globalCompositeOperation(_) {},
  };
  return { ctx, depth: () => depth, blurUsed: () => blurUsed, ops: () => ops };
}

test('redesigned Hermit-Crab Village draws rich finite geometry across animation phases without shadowBlur', () => {
  const sp = MYTHICAL_RARE_CREATURES.find(s => s.id === 'hermit_crab_village');
  assert.ok(sp, 'hermit_crab_village species must exist');
  for (const t of [0, 0.7, 2.2, 4.1]) {
    const mock = traceCtx();
    const ok = drawRareEncounterCreature(mock.ctx, sp, sp.primaryColor, sp.secondaryColor, sp.finColor, t, {});
    assert.equal(ok, true);
    assert.equal(mock.depth(), 0, 'Hermit-Crab Village must balance save/restore');
    assert.equal(mock.blurUsed(), false, 'Hermit-Crab Village must not use shadowBlur');
    assert.ok(mock.ops() > 80, `expected rich multi-part village rendering, got ${mock.ops()} ops`);
  }
});

test('all cavern creatures including every mimic variant render cleanly with finite geometry and balanced transforms', () => {
  for (const sp of ALL_CAVERN_CREATURES) {
    for (const disguised of sp.isTreasureMimic ? [true, false] : [false]) {
      const mock = traceCtx();
      drawCavernFish(mock.ctx, sp, 1.8, { disguised, speciesId: sp.id, name: sp.name });
      assert.equal(mock.depth(), 0, `${sp.id} (disguised=${disguised}) leaked canvas transform`);
      assert.equal(mock.blurUsed(), false, `${sp.id} used shadowBlur`);
      assert.ok(mock.ops() >= 6, `${sp.id} rendered empty (${mock.ops()} ops)`);
    }
  }
});

test('cave fish swim smoothly inside cavern bounds day and night, mimics stay perched until uncovered, and cave obstacles move', () => {
  for (const seaId of [1, 3, 6, 7]) {
    const world = {
      currentSeaId: seaId,
      worldWidth: 1200,
      surfaceY: 220,
      pixelsPerMeter: 15,
      entities: { fish: [], hazards: [], treasures: [], relics: [], flora: [] },
    };
    const caverns = new CavernSystem(world);
    const save = { data: { caverns: { seed: 42 + seaId * 17, serial: 5 } }, save() {} };
    caverns.save = save;
    caverns.lineDepth = 450;
    caverns.seed = (12345 + seaId * 777) >>> 0;
    caverns.install(false);

    const caveFish = world.entities.fish.filter(f => f.cavernResident);
    assert.ok(caveFish.length >= 4, `realm ${seaId} cave should spawn cave fish`);

    const activeSwimmers = caveFish.filter(f => !f.disguised);
    const disguisedMimics = caveFish.filter(f => f.disguised);
    const moved = new Map(activeSwimmers.map(f => [f, 0]));
    const mimicStartX = new Map(disguisedMimics.map(f => [f, f.x]));

    const hook = { state: 'IDLE', x: 600, y: 180 };
    const env = { timeOfDay: 'NIGHT', surfaceY: 220, pixelsPerMeter: 15 };

    for (let step = 0; step < 180; step++) {
      for (const f of world.entities.fish) {
        const px = f.x, py = f.y;
        f.update(33, world.worldWidth, hook, null, env);
        if (moved.has(f)) moved.set(f, moved.get(f) + Math.hypot(f.x - px, f.y - py));
      }
      caverns.update(33, hook, null);
      for (const f of caveFish) {
        assert.ok(Number.isFinite(f.x) && Number.isFinite(f.y), `realm ${seaId} fish ${f.speciesId} coordinates became NaN`);
        assert.ok(f.x >= f.cavernLeft - 1 && f.x <= f.cavernRight + 1, `realm ${seaId} fish ${f.speciesId} escaped cavern bounds`);
      }
    }

    for (const f of activeSwimmers) {
      assert.ok(moved.get(f) > 35, `realm ${seaId} cave swimmer ${f.speciesId} (${f.movementType}) should swim actively even at night (moved ${moved.get(f).toFixed(1)}px)`);
    }
    for (const m of disguisedMimics) {
      assert.equal(m.disguised, true, 'disguised mimic stays disguised while hook is idle');
      assert.ok(Math.abs(m.x - mimicStartX.get(m)) < 1, 'disguised mimic should stay perched on its ledge until uncovered');
      // Bring hook close inside the open cave channel to uncover the mimic and verify it bursts into movement
      const midX = (m.cavernLeft + m.cavernRight) * 0.5;
      const closeHook = { state: 'DESCENDING', x: m.x + (m.x <= midX ? 25 : -25), y: m.y };
      caverns.update(33, closeHook, null);
      assert.equal(m.disguised, false, 'mimic must uncover when hook approaches');
      let mimicMoved = 0;
      for (let k = 0; k < 35; k++) {
        const px = m.x, py = m.y;
        m.update(33, world.worldWidth, closeHook, null, env);
        mimicMoved += Math.hypot(m.x - px, m.y - py);
      }
      assert.ok(mimicMoved > 15, `uncovered mimic must actively swim/lunge (moved ${mimicMoved.toFixed(1)}px)`);
    }

    // Verify cave living obstacles move cleanly over time
    for (const kind of ['jellyfish', 'crab', 'carnivore', 'lurker', 'stalker_worm', 'clam']) {
      const obs = new CavernLivingObstacle({ kind, x: 240, y: 800, side: 'left', seaId, phase: 0.4 });
      const startX = obs.x, startY = obs.y, startOpen = obs.openAmount;
      let delta = 0;
      for (let i = 0; i < 120; i++) {
        obs.update(50, { state: 'IDLE', x: 600, y: 200 });
        delta += Math.abs(obs.x - startX) + Math.abs(obs.y - startY) + Math.abs((obs.openAmount ?? 0) - (startOpen ?? 0));
      }
      assert.ok(delta > 0.05, `cave obstacle ${kind} must animate/move cleanly`);
    }
  }
});
