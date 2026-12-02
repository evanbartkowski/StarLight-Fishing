import test from 'node:test';
import assert from 'node:assert/strict';
import { TrapSystem } from '../src/systems/TrapSystem.js';
import { UPGRADE_DEFINITIONS } from '../src/data/UpgradesData.js';
import { OceanWorld } from '../src/world/OceanWorld.js';
import { GameLoop } from '../src/GameLoop.js';
import { worldCycle } from '../src/systems/WorldCycle.js';

function fixture(level = 0) {
  const save = {
    data: { traps: { items: [] }, settings: {} },
    getUpgradeLevel: () => level,
    save() {},
  };
  const traps = new TrapSystem(save);
  return { save, traps, setLevel(value) { level = value; } };
}

function canvasProbe() {
  let depth = 0, buoys = 0;
  const ctx = {
    save() { depth++; }, restore() { depth--; }, beginPath() {}, fill() {}, fillRect() {},
    ellipse(...args) { assert.ok(args.every(Number.isFinite)); buoys++; },
  };
  return { ctx, get depth() { return depth; }, get buoys() { return buoys; } };
}

test('returning captains render every purchased trap tier without interrupting the boat layer', () => {
  for (const tier of UPGRADE_DEFINITIONS.seabedTraps.tiers) {
    const { traps } = fixture(tier.level);
    const probe = canvasProbe();
    traps.update(1000 / 60, 640, 220);
    traps.renderBuoys(probe.ctx, 640, 220, 0);
    assert.equal(probe.buoys, tier.trapCount);
    assert.equal(probe.depth, 0);
  }
});

test('failed buoy drawing always restores the shared canvas state', () => {
  const { traps } = fixture(1);
  const probe = canvasProbe();
  probe.ctx.ellipse = () => { throw new Error('draw failed'); };
  assert.throws(() => traps.renderBuoys(probe.ctx, 640, 220, 0), /draw failed/);
  assert.equal(probe.depth, 0);
});

test('buying traps does not credit time spent without owning any', () => {
  const f = fixture();
  f.traps.lastTickTime -= 3600000;
  f.traps.update(1000 / 60, 640, 220);
  f.setLevel(1);
  f.traps.update(1000 / 60, 640, 220);
  assert.equal(f.save.data.traps.items.length, 0);
});

test('full traps discard elapsed rolls instead of banking instant refills', () => {
  const { save, traps } = fixture(1);
  save.data.traps.items = Array(4).fill({ id: 'crab' });
  traps.lastTickTime -= 3600000;
  traps.update(1000 / 60, 640, 220);
  save.data.traps.items = [];
  traps.update(1000 / 60, 640, 220);
  assert.equal(save.data.traps.items.length, 0);
});

test('a failing underwater effect releases its clip before the boat is drawn', () => {
  const world = new OceanWorld({ width: 1280, height: 800 });
  let depth = 0;
  const ctx = {
    save() { depth++; }, restore() { depth--; },
    beginPath() {}, rect() {}, clip() {}, fillRect() {},
    createLinearGradient() { return { addColorStop() {} }; },
  };
  world.renderAmbientWater = () => { ctx.save(); throw new Error('effect failed'); };
  assert.throws(() => world.renderUnderwaterBackground(ctx, 0, 800), /effect failed/);
  assert.equal(depth, 0, 'the sky and boat must not inherit the underwater clip');
});

test('trap timers cannot carry earnings from a different captain', () => {
  const { traps } = fixture(1);
  traps.cycleTimer = 299;
  traps.lastTickTime -= 3600000;
  traps.resetForAccount();
  traps.update(1000 / 60, 640, 220);
  assert.equal(traps.getStoredItems().length, 0);
  assert.ok(traps.cycleTimer < 1);
});

test('high refresh displays render at most 60 frames per second while simulation remains at 60', () => {
  let next;
  let updates = 0, renders = 0;
  globalThis.requestAnimationFrame = callback => { next = callback; return 1; };
  globalThis.cancelAnimationFrame = () => {};
  const loop = new GameLoop(() => updates++, () => renders++);
  try {
    loop.start();
    for (let i = 0; i <= 144; i++) next(i * 1000 / 144);
    assert.ok(updates >= 59 && updates <= 60, `updates: ${updates}`);
    assert.ok(renders >= 59 && renders <= 60, `renders: ${renders}`);
  } finally { loop.stop(); delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame; }
});

test('battery saver halves rendering without slowing fishing physics', () => {
  let next;
  let updates = 0, renders = 0;
  globalThis.requestAnimationFrame = callback => { next = callback; return 1; };
  globalThis.cancelAnimationFrame = () => {};
  const loop = new GameLoop(() => updates++, () => renders++);
  try {
    loop.setRenderRate(30);
    loop.start();
    for (let i = 0; i <= 120; i++) next(i * 1000 / 120);
    assert.ok(updates >= 59 && updates <= 60, `updates: ${updates}`);
    assert.ok(renders >= 29 && renders <= 30, `renders: ${renders}`);
  } finally { loop.stop(); delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame; }
});

test('account restoration recovers saved weather and normalizes the day timer', () => {
  const before = { timer: worldCycle.timer, weather: worldCycle.weather };
  try {
    worldCycle.deserialize({ timer: 1250, weather: 'RAIN' });
    assert.deepEqual(worldCycle.serialize(), { timer: 50, weather: 'RAIN' });
    worldCycle.deserialize({ timer: null, weather: 'invalid' });
    assert.deepEqual(worldCycle.serialize(), { timer: 0, weather: 'CLEAR' });
  } finally { Object.assign(worldCycle, before); }
});
