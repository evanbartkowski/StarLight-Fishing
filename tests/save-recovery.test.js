import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
const { SaveSystem } = await import('../src/systems/SaveSystem.js');

test('one damaged inventory entry cannot erase a returning captain progress', () => {
  const save = new SaveSystem();
  const data = save.getDefaultData();
  data.level = 50; data.coins = 123456;
  data.inventory = [null, { instanceId: 'saved-fish', name: 'Minnow', value: 7 }];
  storage.set(save.storageKey, JSON.stringify(data));
  save.load();
  assert.equal(save.data.level, 50);
  assert.equal(save.data.coins, 123456);
  assert.equal(save.data.inventory.length, 1);
  assert.equal(save.data.inventory[0].instanceId, 'saved-fish');
});

test('old string and object upgrades resolve to valid supported integer tiers', () => {
  const save = new SaveSystem();
  for (const [raw, expected] of [[-1, 0], [8.5, 8], [999, 8], ['8', 8], [{level: '8'}, 8]]) {
    save.data.upgrades.boatVessel = raw;
    assert.equal(save.getUpgradeLevel('boatVessel'), expected);
  }
});

test('invalid realm IDs recover to an available sea without breaking world population', () => {
  const save = new SaveSystem();
  for (const [raw, expected] of [[999, 1], ['7', 7], [null, 1]]) {
    save.data.currentSea = raw;
    assert.equal(save.getCurrentSea(), expected);
  }
});
