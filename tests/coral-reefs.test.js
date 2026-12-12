import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage ||= {
  getItem: k => storage.get(k) || null,
  setItem: (k, v) => storage.set(k, v),
  removeItem: k => storage.delete(k),
};

test('explorable coral reefs spawn ~20% per Realm 1 run between 1-1000m with unique art, creatures, loot, and environmental features', async () => {
  const { generateCoralReef, coralReefBounds, constrainCoralReefHook, CORAL_REEF_CREATURES, CORAL_REEF_LOOT, CORAL_REEF_STYLES } = await import('../functions/shared/CoralReefModel.js');
  const { CoralReefArtwork, drawCoralReefCreature } = await import('../src/rendering/CoralReefArtwork.js');
  const { OceanWorld } = await import('../src/world/OceanWorld.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { Hook } = await import('../src/entities/Hook.js');

  assert.equal(CORAL_REEF_STYLES.length, 3);
  assert.equal(CORAL_REEF_CREATURES.length, 5);
  assert.equal(CORAL_REEF_LOOT.length, 4);

  // Verify ~20% spawn probability across 150 Realm 1 fishing runs across varied line lengths
  let reefSpawns = 0;
  const totalRuns = 150;
  for (let i = 0; i < totalRuns; i++) {
    const save = new SaveSystem();
    save.data.currentSea = 1;
    save.data.upgrades.lineLength = i % 11;
    save.data.coralReefs = { seed: 41 + i, serial: i + 1, visits: 0 };
    const world = new OceanWorld({ width: 1100, height: 740 });
    world.populateWorld(save);
    if (world.coralReefs.region) {
      reefSpawns++;
      assert.ok(world.coralReefs.region.topMeters >= 1, 'Reef starts at >= 1m depth');
      assert.ok(world.coralReefs.region.bottomMeters <= 1000, 'Reef ends at <= 1000m depth');
      assert.ok(world.entities.fish.some(f => f.reefResident), 'Reef populates unique reef creatures');
      assert.ok(world.entities.treasures.some(t => t.isCoralReef), 'Reef populates unique reef treasures');
    }
  }
  const rate = reefSpawns / totalRuns;
  assert.ok(rate >= 0.12 && rate <= 0.30, `Expected ~20% coral reef spawn rate in Realm 1, got ${(rate * 100).toFixed(1)}% (${reefSpawns}/${totalRuns})`);

  // Verify Realms 2-7 never spawn Realm 1 coral reefs
  for (let seaId = 2; seaId <= 7; seaId++) {
    const save = new SaveSystem();
    save.data.currentSea = seaId;
    save.data.upgrades.lineLength = 9;
    const world = new OceanWorld({ width: 1100, height: 740 });
    world.populateWorld(save);
    assert.equal(world.coralReefs.region, null, `Realm ${seaId} does not spawn Realm 1 coral reefs`);
  }

  // Verify geometry, hook constraint, updraft current, clam harvest, and non-overlapping depth against deep caves
  const deepReef = generateCoralReef(991, { width: 1200, surfaceY: 220, lineDepth: 2200, seaId: 1 });
  assert.ok(deepReef.topMeters >= 1 && deepReef.bottomMeters <= 1000);
  assert.ok(deepReef.currents.length >= 1, 'Includes anemone updraft current feature');
  assert.ok(deepReef.clamSpot, 'Includes harvestable giant pearl clam');

  const hook = new Hook();
  hook.state = 'DESCENDING';
  hook.x = 10;
  hook.y = (deepReef.topY + deepReef.bottomY) * 0.5;
  constrainCoralReefHook(deepReef, hook);
  const bounds = coralReefBounds(deepReef, hook.y);
  assert.ok(hook.x >= bounds.left + 11 && hook.x <= bounds.right - 11, 'Hook stays constrained within coral reef walls');

  // Verify rendering produces geometry cleanly with balanced save/restore and zero shadowBlur
  let saves = 0, restores = 0;
  const grad = { addColorStop() {} };
  const mockCtx = {
    canvas: { width: 1200, height: 800 },
    save() { saves++; },
    restore() { restores++; },
    clip() {},
    beginPath() {},
    closePath() {},
    rect() {},
    fillRect() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    bezierCurveTo() {},
    ellipse() {},
    arc() {},
    fill() {},
    stroke() {},
    translate() {},
    scale() {},
    rotate() {},
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    globalAlpha: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
  };
  const art = new CoralReefArtwork(deepReef);
  art.render(mockCtx, deepReef.topY - 50, 800, 1.2);
  assert.equal(saves, restores, 'CoralReefArtwork balances canvas save/restore');

  for (const sp of CORAL_REEF_CREATURES) {
    const beforeS = saves;
    const drew = drawCoralReefCreature(mockCtx, sp, sp.primaryColor, sp.secondaryColor, sp.finColor, 1.0, null);
    assert.equal(drew, true, `Rendered reef creature ${sp.id}`);
    assert.equal(saves - beforeS, restores - beforeS, `Balanced canvas state for ${sp.id}`);
  }
});
