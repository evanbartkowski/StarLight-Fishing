import test from 'node:test';
import assert from 'node:assert/strict';
import * as names from '../src/ui/FishNameplate.js';
import { Fish } from '../src/entities/Fish.js';
import { Hazard } from '../src/entities/Hazard.js';
import { Treasure } from '../src/entities/Treasure.js';
import { Relic } from '../src/entities/Relic.js';
import { InteractiveFlora, FLORA_TYPES } from '../src/entities/InteractiveFlora.js';
import { Powerup, POWERUP_TYPES } from '../src/entities/Powerup.js';
import { FISH_SPECIES } from '../src/data/FishData.js';
import { TREASURE_ITEMS } from '../src/data/TreasureData.js';
import { RELIC_TYPES } from '../src/data/RelicsData.js';

const storage = new Map();
globalThis.localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
const { SaveSystem } = await import('../src/systems/SaveSystem.js');

test('hover names find fish, enemies and each collectible object at their world position', () => {
  const entities = [
    new Fish(FISH_SPECIES.find(s => s.id === 'minnow'), 300, 900, { shinyChance: 0 }),
    new Hazard({ id: 'shark', name: 'Reef Shark', marineKind: 'shark', radius: 30 }, 300, 900),
    new Treasure(TREASURE_ITEMS[0], 300, 900),
    new Relic(RELIC_TYPES[0], 300, 900),
    new InteractiveFlora(FLORA_TYPES[1], 300, 900),
    new Powerup(POWERUP_TYPES[0], 300, 900),
  ];
  for (const entity of entities) {
    entity.x = 300; entity.y = 900;
    assert.equal(names.hoveredEntity?.([entity], 300, 900), entity, entity.name);
    assert.equal(names.hoveredEntity?.([entity], 300, 1200), undefined, 'empty water has no name');
  }
  assert.equal(names.hoveredEntity?.(entities, 300, 900), entities.at(-1), 'frontmost item wins');
  entities.at(-1).state = 'COLLECTED';
  assert.equal(names.hoveredEntity?.(entities, 300, 900), entities.at(-2), 'collected items cannot obscure a visible object');
  assert.equal(names.hoveredEntity?.([{ ...entities[0], isCamouflaged: true }], 300, 900), undefined);
});

test('hover name preference survives a save/load and old saves keep names enabled', () => {
  storage.clear();
  const save = new SaveSystem();
  save.data.settings.showHoverNames = false;
  save.save();
  const restored = new SaveSystem();
  restored.load();
  assert.equal(restored.data.settings.showHoverNames, false);
  assert.equal(globalThis.__starlightSettings.showHoverNames, false, 'the renderer receives the saved preference');
  delete restored.data.settings.showHoverNames;
  restored.save();
  const legacy = new SaveSystem(); legacy.load();
  assert.equal(legacy.data.settings.showHoverNames, true);
  assert.equal(globalThis.__starlightSettings.showHoverNames, true);
});
