import test from 'node:test';
import assert from 'node:assert/strict';
import { DriftBottle, DriftWood, DriftItemManager } from '../src/entities/DriftItems.js';
import { COMPANION_RARITIES, rollCompanion } from '../functions/shared/CompanionCatalog.js';

test('hovering collectible drift items uses the pickup hitbox without collecting or reordering them', () => {
  const manager = new DriftItemManager(1000, 220);
  manager.items = [new DriftBottle(120, 220), new DriftWood(220, 220)];
  assert.equal(typeof manager.hoveredItem, 'function', 'drift hover lookup exists');
  assert.equal(manager.hoveredItem(120, 220).type, 'bottle');
  assert.equal(manager.hoveredItem(220, 220).type, 'driftwood');
  assert.equal(manager.hoveredItem(244, 220), null);
  assert.equal(manager.items.length, 2);
  assert.equal(manager.checkPickup(220, 220).type, 'driftwood');
  assert.equal(manager.hoveredItem(220, 220), null);
});

test('generous companion odds use the same probabilities the guide displays', () => {
  const counts = {};
  for (let i = 0; i < 10000; i++) {
    const rarity = rollCompanion((i + .5) / 10000).rarity;
    counts[rarity] = (counts[rarity] || 0) + 1;
  }
  for (const [rarity, info] of Object.entries(COMPANION_RARITIES)) assert.equal(counts[rarity], info.weight);
  assert.ok(counts.epic + counts.legendary + counts.mythical >= 2700, 'at least 27% of new eggs are Epic or better');
});

test('surface cursor only advertises actions available at the current state', async () => {
  const { surfaceInteractionAt } = await import('../src/systems/SurfaceInteractions.js').catch(() => ({}));
  assert.equal(typeof surfaceInteractionAt, 'function');
  const items = new DriftItemManager(1000, 220); items.items = [new DriftBottle(120, 220)];
  const world = { driftItems: items, boat: { x: 500, y: 200, angle: 0 } };
  const save = { isPetEquipped: () => false, getUpgradeLevel: () => 0, getBoatHull: () => 'standard' };
  const input = { world, save, x: 120, y: 200, cameraY: 20, width: 1000, atSurface: true };
  assert.equal(surfaceInteractionAt(input), 'bottle');
  assert.equal(surfaceInteractionAt({ ...input, atSurface: false }), null);
  assert.equal(surfaceInteractionAt({ ...input, x: 300 }), null);
  assert.equal(items.items.length, 1);
});
