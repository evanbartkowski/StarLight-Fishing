import test from 'node:test';
import assert from 'node:assert/strict';
import { Fish } from '../src/entities/Fish.js';
import { FISH_SPECIES } from '../src/data/FishData.js';

function drawingContext() {
  const ellipses = [], gradient = { addColorStop() {} };
  let saves = 0;
  const ctx = new Proxy({
    globalAlpha: 1,
    save() { saves++; }, restore() { saves--; },
    ellipse(...args) { ellipses.push(args); },
    createLinearGradient: () => gradient, createRadialGradient: () => gradient,
    measureText: () => ({ width: 30 }),
  }, {
    get: (target, key) => key in target ? target[key] : (...args) => {
      for (const value of args) if (typeof value === 'number') assert.ok(Number.isFinite(value), `invalid ${key} geometry`);
    },
    set: (target, key, value) => { target[key] = value; return true; },
  });
  return { ctx, ellipses, balance: () => saves };
}

test('the Event Horizon Oracle renders its legendary astrolabe instead of the generic seahorse', () => {
  const species = FISH_SPECIES.find(entry => entry.id === 'realm_7_deep_1');
  const fish = new Fish(species, 100, 100, { shinyChance: 0 });
  Object.assign(fish, { x: 100, y: 100, isAquarium: true, scale: 1.2, facingScale: 1, direction: 1 });
  const { ctx, ellipses, balance } = drawingContext();
  fish.render(ctx);
  assert.ok(ellipses.some(args => args[2] >= 25 && args[3] >= 6), 'the Oracle needs its own broad temporal ring silhouette');
  assert.equal(balance(), 0, 'artwork must preserve the shared canvas state');
});

test('Oracle artwork preserves catch traits and finite geometry in normal, shiny and hooked poses', () => {
  const species = FISH_SPECIES.find(entry => entry.id === 'realm_7_deep_1');
  for (const isShiny of [false, true]) for (const direction of [-1, 1]) for (const state of ['SWIMMING', 'HOOKED']) {
    const fish = new Fish(species, 100, 100, { shinyChance: 0 });
    Object.assign(fish, { x: 100, y: 100, isAquarium: true, isShiny, state, direction, facingScale: direction });
    const original = { value: fish.value, size: fish.size, weight: fish.weight };
    const { ctx, balance } = drawingContext();
    for (const time of [0, 1.7, 8]) { fish.wiggleTimer = time; fish.render(ctx); }
    assert.deepEqual({ value: fish.value, size: fish.size, weight: fish.weight }, original);
    assert.equal(balance(), 0);
  }
});
