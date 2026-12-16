import test from 'node:test';
import assert from 'node:assert/strict';

const {
  createSanctuary,
  applySanctuaryAction,
} = await import('../shared/SanctuaryModel.js');
const {
  readCaptainAppearances,
  reconcileProfileCosmetics,
} = await import('../profileAppearance.js');
const {
  MONTHLY_GEM_PASS,
} = await import('../shared/MonthlyGemPass.js');

test('SanctuaryModel rejects Prototype Pollution instanceId keys', () => {
  const saveData = {
    level: 20,
    inventory: [
      { instanceId: '__proto__', id: 'minnow', name: 'Test Minnow', zone: 1 },
      { instanceId: 'constructor', id: 'minnow', name: 'Test Minnow 2', zone: 1 },
      { instanceId: 'fish-1', id: 'minnow', name: 'Safe Fish', zone: 1 },
    ],
    aquarium: { unlocked: true, sanctuary: { residents: [], placements: [] } },
  };
  const state = createSanctuary(saveData, Date.now());
  assert.equal(({}).polluted, undefined);
  assert.equal(Object.hasOwn(state.fish, '__proto__'), false);
  assert.equal(Object.hasOwn(state.fish, 'constructor'), false);
  assert.throws(
    () => applySanctuaryAction(saveData, state, { op: 'rename', instanceId: '__proto__', nickname: 'Hack' }, Date.now()),
    /living in this aquarium/i,
  );
  assert.equal(({}).nickname, undefined);
});

test('readCaptainAppearances and reconcileProfileCosmetics prevent Derby badge and profile spoofing', async () => {
  const forgedSave = JSON.stringify({
    premiumAppearance: {
      profile: 'derby_gold_crest',
      title: 'derby_king',
      borderStyle: 'starlight',
      derbyBadges: ['derby_gold_crest', 'derby_mythic_emblem'],
    },
    ownedPremiumCosmetics: ['derby_gold_crest'],
  });
  const fakeDb = {
    doc(colPath) {
      return { _path: colPath };
    },
    async getAll(...refs) {
      return refs.map(ref => {
        if (ref._path === 'leaderboard/uid1') {
          return { exists: true, data: () => ({ username: 'Captain1', gold: 500 }) };
        }
        if (ref._path === 'captainSaves/uid1') {
          return { exists: true, data: () => ({ snapshot: forgedSave }) };
        }
        if (ref._path === 'players/uid1') {
          return { exists: true, data: () => ({ cosmetics: [], derbyBadges: [] }) };
        }
        return { exists: false, data: () => ({}) };
      });
    },
  };

  const appearances = await readCaptainAppearances(fakeDb, { ids: ['uid1'] });
  assert.equal(appearances.uid1.derbyBadges, undefined);
  assert.equal(appearances.uid1.profile, undefined);
});

test('Monthly Gem Pass constants match server and Terms 180-day stack cap', () => {
  assert.equal(MONTHLY_GEM_PASS.maxStackDays, 180);
  assert.equal(MONTHLY_GEM_PASS.durationDays, 30);
  assert.equal(MONTHLY_GEM_PASS.instantGems, 30);
  assert.equal(MONTHLY_GEM_PASS.dailyGems, 5);
});
