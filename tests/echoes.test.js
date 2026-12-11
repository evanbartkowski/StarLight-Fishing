import test from 'node:test';
import assert from 'node:assert/strict';
import * as letters from '../src/data/DriftMessages.js';
import { DriftItemManager } from '../src/entities/DriftItems.js';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, String(value)),
  removeItem: key => storage.delete(key),
};
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { accountManager, AccountManager } = await import('../src/systems/AccountManager.js');
const { ACHIEVEMENTS } = await import('../src/data/AchievementsData.js');

function freshSave() {
  storage.clear();
  accountManager.activeUser = null;
  return new SaveSystem();
}

test('every realm offers its own unread echoes before repeating poems, and old letters remain available', () => {
  assert.ok(Array.isArray(letters.SEA_ECHOES), 'the twenty poems belong to the existing bottle catalog');
  assert.equal(letters.SEA_ECHOES.length, 20);
  assert.equal(new Set(letters.SEA_ECHOES.map(poem => poem.id)).size, 20);
  const discoveredIds = [];
  for (let realmId = 1; realmId <= 7; realmId++) {
    for (let i = 0; i < [3, 3, 3, 3, 3, 2, 3][realmId - 1]; i++) {
      const message = letters.getRandomBottleMessage({ realmId, discoveredIds, random: () => 0 });
      assert.equal(message.collection, 'echoes');
      assert.equal(message.realmId, realmId);
      assert.ok(!discoveredIds.includes(message.id));
      assert.equal(message.text, message.lines.join('\n'));
      discoveredIds.push(message.id);
    }
    const oldLetter = letters.getRandomBottleMessage({ realmId, discoveredIds, random: () => 0 });
    assert.notEqual(oldLetter.collection, 'echoes', 'finishing a realm still leaves its older bottle letters obtainable');
  }
  assert.equal(discoveredIds.length, 20);
  assert.ok(letters.DRIFT_MESSAGES.some(message => message.unlocksFrequency === '7.77'));
});

test('an echo keeps its first discovery realm and survives guest and captain save switching', () => {
  const save = freshSave();
  const poem = { id: 'echo_forgotten_heavens' };
  assert.equal(save.keepBottleMessage(poem, 2), true);
  assert.equal(save.getEchoesProgress().count, 1);
  const first = save.getBottleMessages()[0];
  assert.equal(first.foundRealmId, 2);
  assert.equal(first.text, 'The ocean remembers what the heavens have forgotten. Those who venture deep enough may discover why.');
  const coins = save.data.coins;
  assert.equal(save.keepBottleMessage(poem, 7), false);
  assert.equal(save.data.coins, coins, 'rereading never awards another achievement reward');
  assert.equal(save.getBottleMessages()[0].foundRealmId, 2);
  save.load();
  assert.equal(save.getBottleMessages()[0].discoveredAt, first.discoveredAt);
  accountManager.activeUser = 'EchoCaptain';
  save.load();
  assert.equal(save.getEchoesProgress().count, 0);
  save.keepBottleMessage({ id: 'echo_where_stars_rest' }, 7);
  save.load();
  assert.equal(save.getEchoesProgress().count, 1);
  accountManager.activeUser = null;
  save.load();
  assert.equal(save.getBottleMessages()[0].id, 'echo_forgotten_heavens');
  assert.equal(save.data.coins, coins);
});

test('five existing-system achievements award once and all twenty echoes unlock an optional cosmetic wake', () => {
  const save = freshSave();
  assert.equal(save.setEchoesAuraEnabled(true), false);
  const thresholds = [1, 5, 10, 15, 20];
  const milestones = ['echoes_first', 'echoes_five', 'echoes_ten', 'echoes_fifteen', 'echoes_complete'];
  for (const id of milestones) assert.ok(ACHIEVEMENTS.some(achievement => achievement.id === id));
  letters.SEA_ECHOES.forEach((poem, index) => {
    save.keepBottleMessage(poem, poem.realmId);
    milestones.forEach((id, milestone) => assert.equal(save.isAchievementUnlocked(id), index + 1 >= thresholds[milestone]));
    assert.equal(save.data.echoesRewardUnlocked, index === 19);
  });
  assert.equal(save.data.settings.echoesAuraEnabled, false, 'earning the reward preserves the chosen boat appearance');
  assert.equal(save.setEchoesAuraEnabled(true), true);
  const coins = save.data.coins, gems = save.data.gems;
  save.load();
  save.checkAchievements();
  assert.equal(save.data.echoesRewardUnlocked, true);
  assert.equal(save.data.settings.echoesAuraEnabled, true);
  assert.equal(save.data.coins, coins);
  assert.equal(save.data.gems, gems);
  assert.equal(save.setEchoesAuraEnabled(false), true);
});

test('older letters and owned bottles migrate without inventing an origin or losing collected echoes', () => {
  const save = freshSave();
  save.data.bottleMessages = [{ id: 'haiku_lantern_tide' }, { text: 'Old first line\\nOld second line' }];
  save.data.inventory = [{ id: 'bottle', instanceId: 'old-owned-bottle', bottleMessage: { id: 'echo_fallen_wishes' } }];
  save.save(); save.load();
  assert.equal(save.getBottleMessages().length, 3);
  assert.equal(save.getEchoesProgress().count, 1);
  assert.equal(save.getBottleMessages().find(message => message.id === 'haiku_lantern_tide').foundRealmId, undefined);
  assert.ok(save.getBottleMessages().some(message => message.text === 'Old first line\nOld second line'));
  for (let i = 0; i < 150; i++) save.keepBottleMessage({ id: `old-custom-${i}`, text: `Older sailor note ${i}` });
  save.load();
  assert.equal(save.getEchoesProgress().count, 1, 'legacy letter storage limits must not erase a collectible');
});

test('surface bottles use the current realm, drift inward, pause during fishing, and reset across realms and accounts', () => {
  const save = freshSave();
  const drift = new DriftItemManager(800, 220, { random: () => 0 });
  drift.setContext(1, save);
  drift.spawnTimer = 0;
  drift.update(16, 220, true);
  assert.equal(drift.items.length, 1);
  assert.equal(drift.items[0].type, 'bottle');
  assert.equal(drift.items[0].message.realmId, 1);
  assert.ok(drift.items[0].speed > 0, 'a bottle entering from the left must drift into view');
  assert.ok(drift.spawnTimer >= 150 && drift.spawnTimer <= 300);
  const x = drift.items[0].x, timer = drift.spawnTimer;
  drift.update(5000, 220, false);
  assert.equal(drift.items[0].x, x);
  assert.equal(drift.spawnTimer, timer);
  drift.setContext(1, save);
  assert.equal(drift.items.length, 1, 'starting another dive must not discard the waiting bottle');
  drift.setContext(7, save);
  assert.equal(drift.items.length, 0);
  drift.spawnTimer = 0; drift.update(16, 220, true);
  assert.equal(drift.items[0].message.realmId, 7);
  accountManager.activeUser = 'OtherEchoCaptain'; save.load();
  drift.setContext(7, save);
  assert.equal(drift.items.length, 0, 'surface discoveries must not cross captain saves');
});

test('authenticated cloud snapshots retain the complete poem collection, found realms and equipped reward', async () => {
  const save = freshSave();
  accountManager.activeUser = 'EchoCaptain'; save.load();
  for (const poem of letters.SEA_ECHOES) save.keepBottleMessage(poem, poem.realmId);
  save.setEchoesAuraEnabled(true);
  let remote = { snapshot: storage.get('ssf_save_user_echocaptain'), revision: 1 };
  const cloud = {
    authenticate: async () => ({ username: 'EchoCaptain', uid: 'echo-test-uid', createdAt: 1 }),
    readCloudSave: async () => remote,
    writeCloudSave: async (uid, snapshot, revision) => {
      assert.equal(uid, 'echo-test-uid');
      assert.equal(revision, remote.revision);
      remote = { snapshot, revision: revision + 1 }; return remote.revision;
    }, logoutCloud: async () => {},
  };
  const firstDevice = new AccountManager(); firstDevice.loadCloud = async () => cloud;
  assert.equal((await firstDevice.login('EchoCaptain', 'test-only')).success, true);
  save.setEchoesAuraEnabled(false);
  await firstDevice.syncCloudSave();
  storage.clear(); // A second device has no prior local saves.
  const secondDevice = new AccountManager(); secondDevice.loadCloud = async () => cloud;
  assert.equal((await secondDevice.login('EchoCaptain', 'test-only')).success, true);
  accountManager.activeUser = secondDevice.activeUser; save.load();
  assert.equal(save.getEchoesProgress().count, 20);
  assert.equal(save.data.echoesRewardUnlocked, true);
  assert.equal(save.data.settings.echoesAuraEnabled, false);
  assert.equal(save.getBottleMessages().find(message => message.id === 'echo_where_stars_rest').foundRealmId, 7);
  assert.equal(save.isAchievementUnlocked('echoes_complete'), true);
});

test('drift intervals vary and driftwood remains available without filling the surface with items', () => {
  const save = freshSave(), intervals = [];
  for (const roll of [0, .5, .99]) {
    const drift = new DriftItemManager(800, 220, { random: () => roll });
    drift.setContext(1, save); drift.spawnTimer = 0; drift.update(16, 220, true);
    intervals.push(drift.spawnTimer);
    assert.equal(drift.items.length, 1);
    drift.spawnTimer = 0; drift.update(16, 220, true);
    assert.equal(drift.items.length, 1, 'only one surface pickup may be active');
    if (roll === .99) assert.equal(drift.items[0].type, 'driftwood');
  }
  assert.equal(new Set(intervals).size, 3);
});
