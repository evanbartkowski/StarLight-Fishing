import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DERBY_BADGES,
  DERBY_PLACEMENT_TIERS,
  rollWeeklyDerbyReward,
  applyWeeklyDerbyRewardToSaveAndWallet,
} from '../shared/WeeklyDerbyRewards.js';
import {
  derbyWeekId,
  challengeForWeek,
  recordWeeklyDerbyEntry,
  getWeeklyDerbyRewardStatus,
  claimWeeklyDerbyReward,
} from '../weeklyDerby.js';

const NOW = Date.UTC(2026, 7, 10, 12, 0, 0);
const CURRENT_WEEK = derbyWeekId(NOW);
const LAST_WEEK = CURRENT_WEEK - 1;
const LAST_CHALLENGE = challengeForWeek(LAST_WEEK);
const CURRENT_CHALLENGE = challengeForWeek(CURRENT_WEEK);
const fields = { serverTimestamp: () => 'server-time' };

function makeDb(initialRecords = []) {
  const records = new Map(initialRecords);
  let queue = Promise.resolve();
  const snap = (id, value) => ({ id, exists: value !== undefined, data: () => value });

  const makeQuery = (prefix, filters = [], orders = [], max = null) => ({
    where(field, op, val) {
      return makeQuery(prefix, [...filters, { field, op, val }], orders, max);
    },
    orderBy(field, dir = 'asc') {
      return makeQuery(prefix, filters, [...orders, { field, dir }], max);
    },
    limit(n) {
      return makeQuery(prefix, filters, orders, n);
    },
    async get() {
      const normalized = prefix.endsWith('/') ? prefix : `${prefix}/`;
      const docs = [];
      for (const [path, value] of records.entries()) {
        if (!path.startsWith(normalized)) continue;
        const rel = path.slice(normalized.length);
        if (rel.includes('/')) continue;
        let match = true;
        for (const f of filters) {
          const cur = f.field.split('.').reduce((acc, k) => acc?.[k], value);
          if (f.op === '==' && cur !== f.val) {
            match = false;
            break;
          }
        }
        if (match) docs.push(snap(rel, structuredClone(value)));
      }
      if (orders.length) {
        docs.sort((a, b) => {
          for (const order of orders) {
            const av = Number(order.field.split('.').reduce((acc, k) => acc?.[k], a.data()) ?? 0);
            const bv = Number(order.field.split('.').reduce((acc, k) => acc?.[k], b.data()) ?? 0);
            const diff = order.dir === 'desc' ? bv - av : av - bv;
            if (diff !== 0) return diff;
          }
          return 0;
        });
      }
      const sliced = Number.isInteger(max) ? docs.slice(0, max) : docs;
      return { docs: sliced };
    },
  });

  return {
    records,
    doc: path => ({
      path,
      get: async () => snap(path.split('/').pop(), structuredClone(records.get(path))),
      create: async data => {
        if (records.has(path)) throw Object.assign(new Error('already-exists'), { code: 'already-exists' });
        records.set(path, structuredClone(data));
      },
      set: async (data, opts) => records.set(path, opts?.merge ? { ...records.get(path), ...structuredClone(data) } : structuredClone(data)),
    }),
    collection: prefix => makeQuery(prefix),
    runTransaction(fn) {
      const run = queue.then(async () => {
        const copy = new Map(structuredClone([...records]));
        const tx = {
          get: async ref => snap(ref.path.split('/').pop(), copy.get(ref.path)),
          create: (ref, data) => {
            assert.ok(!copy.has(ref.path), `Duplicate create on ${ref.path}`);
            copy.set(ref.path, data);
          },
          update: (ref, data) => {
            assert.ok(copy.has(ref.path), `Missing doc for update on ${ref.path}`);
            copy.set(ref.path, { ...copy.get(ref.path), ...data });
          },
          set: (ref, data, opts) => copy.set(ref.path, opts?.merge ? { ...copy.get(ref.path), ...data } : data),
        };
        const result = await fn(tx);
        records.clear();
        for (const [k, v] of copy) records.set(k, v);
        return result;
      });
      queue = run.catch(() => {});
      return run;
    },
  };
}

function makeSaveSnapshot(overrides = {}) {
  return JSON.stringify({
    level: 20,
    unlockedSeas: [1, 2, 3],
    gems: 50,
    gold: 1000,
    coins: 1000,
    ownedPremiumCosmetics: [],
    profileCosmetics: [],
    ownedBoatSkins: ['default'],
    ownedRodSkins: ['classic'],
    ownedPetSkins: {},
    inventory: [],
    derbyBadges: [],
    ...overrides,
  });
}

test('Weekly Derby rewards scale cleanly by Top 3 placement and can roll exclusive items & jackpots', () => {
  assert.ok(DERBY_PLACEMENT_TIERS[1].gemRange[0] > DERBY_PLACEMENT_TIERS[2].gemRange[0]);
  assert.ok(DERBY_PLACEMENT_TIERS[2].gemRange[0] > DERBY_PLACEMENT_TIERS[3].gemRange[0]);

  const first = rollWeeklyDerbyReward({
    rank: 1,
    weekId: LAST_WEEK,
    challengeId: LAST_CHALLENGE,
    owned: {},
  }, () => 0.01);
  const second = rollWeeklyDerbyReward({
    rank: 2,
    weekId: LAST_WEEK,
    challengeId: LAST_CHALLENGE,
    owned: {},
  }, () => 0.5);
  const third = rollWeeklyDerbyReward({
    rank: 3,
    weekId: LAST_WEEK,
    challengeId: LAST_CHALLENGE,
    owned: {},
  }, () => 0.9);

  assert.equal(first.badges[0], 'derby_mythic_emblem');
  assert.equal(second.badges[0], DERBY_PLACEMENT_TIERS[2].badgeId);
  assert.equal(third.badges[0], DERBY_PLACEMENT_TIERS[3].badgeId);
  assert.equal(first.jackpot, true, 'low roll on 1st place should unlock the rare Derby jackpot item');
  assert.ok(first.badges.includes('derby_mythic_emblem'));
  assert.ok(first.boatSkins.includes('derby_starsteel'));
  assert.ok(first.rodSkins.includes('derby_voidgold'));
  assert.ok(first.gems >= DERBY_PLACEMENT_TIERS[1].gemRange[0] + 140);
  assert.ok(second.gems >= DERBY_PLACEMENT_TIERS[2].gemRange[0]);
  assert.ok(third.gems >= DERBY_PLACEMENT_TIERS[3].gemRange[0]);
  assert.ok(first.items.length >= 4);
});

test('Weekly Derby settles past week deterministically and prevents duplicate or unauthorized claims', async () => {
  const db = makeDb([
    [`captainProfiles/u1`, { username: 'Alpha', createdAt: 100 }],
    [`captainSaves/u1`, { revision: 3, snapshot: makeSaveSnapshot({ gems: 100 }) }],
    [`players/u1`, { gems: 100, cosmetics: [], derbyBadges: [] }],
    [`captainSaves/u2`, { revision: 1, snapshot: makeSaveSnapshot({ gems: 40 }) }],
    [`players/u2`, { gems: 40, cosmetics: [], derbyBadges: [] }],
    [`captainSaves/u4`, { revision: 1, snapshot: makeSaveSnapshot({ gems: 10 }) }],
    [`players/u4`, { gems: 10, cosmetics: [], derbyBadges: [] }],
    [`weeklyDerbyArchives/${LAST_WEEK}/entries/u1`, {
      uid: 'u1', username: 'Alpha', weekId: LAST_WEEK, challengeId: LAST_CHALLENGE,
      score: 980, bestCatchName: 'Astral Leviathan', createdAt: 100,
    }],
    [`weeklyDerbyArchives/${LAST_WEEK}/entries/u2`, {
      uid: 'u2', username: 'Bravo', weekId: LAST_WEEK, challengeId: LAST_CHALLENGE,
      score: 740, bestCatchName: 'Void Koi', createdAt: 200,
    }],
    [`leaderboard/u3`, {
      uid: 'u3', username: 'Charlie', createdAt: 150,
      weeklyDerby: { weekId: LAST_WEEK, challengeId: LAST_CHALLENGE, score: 740, bestCatchName: 'Gilded Ray' },
    }],
    [`leaderboard/u4`, {
      uid: 'u4', username: 'Delta', createdAt: 300,
      weeklyDerby: { weekId: LAST_WEEK, challengeId: LAST_CHALLENGE, score: 300, bestCatchName: 'Sardine' },
    }],
  ]);

  const recordRes = await recordWeeklyDerbyEntry(db, 'u1', {
    weekId: CURRENT_WEEK,
    challengeId: CURRENT_CHALLENGE,
    score: 520,
    bestCatchName: 'Moon Jelly',
  }, fields, NOW);
  assert.equal(recordRes.recorded, true);

  const statusBefore = await getWeeklyDerbyRewardStatus(db, 'u1', NOW, fields);
  assert.equal(statusBefore.pendingClaims.length, 1);
  assert.equal(statusBefore.pendingClaims[0].rank, 1);
  assert.equal(statusBefore.settledWeeks[0].winners.map(w => w.username).join(','), 'Alpha,Charlie,Bravo');

  await assert.rejects(
    claimWeeklyDerbyReward(db, 'u4', { weekId: LAST_WEEK }, fields, () => 0.25, NOW),
    err => err.code === 'permission-denied'
  );

  await assert.rejects(
    claimWeeklyDerbyReward(db, 'u1', { weekId: CURRENT_WEEK }, fields, () => 0.25, NOW),
    err => err.code === 'failed-precondition'
  );

  const claim1 = await claimWeeklyDerbyReward(db, 'u1', { weekId: LAST_WEEK }, fields, () => 0.02, NOW);
  assert.equal(claim1.granted, true);
  assert.equal(claim1.alreadyClaimed, false);
  assert.equal(claim1.rank, 1);
  assert.ok(claim1.gems > 100);
  assert.ok(claim1.derbyBadges.includes('derby_mythic_emblem'));

  const savedAfter = JSON.parse(claim1.snapshot);
  assert.equal(savedAfter.gems, 100);
  assert.equal(claim1.gems, 100 + claim1.reward.gems);
  assert.ok(savedAfter.derbyBadges.includes('derby_mythic_emblem'));
  assert.equal(claim1.revision, 4);

  const claim2 = await claimWeeklyDerbyReward(db, 'u2', { weekId: LAST_WEEK }, fields, () => 0.5, NOW);
  assert.equal(claim2.granted, true);
  assert.equal(claim2.rank, 3);
  assert.ok(claim2.derbyBadges.includes('derby_bronze_crest'));

  const claimDup = await claimWeeklyDerbyReward(db, 'u1', { weekId: LAST_WEEK }, fields, () => 0.02, NOW);
  assert.equal(claimDup.granted, false);
  assert.equal(claimDup.alreadyClaimed, true);
  assert.equal(claimDup.gems, claim1.gems);

  const statusAfter = await getWeeklyDerbyRewardStatus(db, 'u1', NOW, fields);
  assert.equal(statusAfter.pendingClaims.length, 0);
  assert.equal(statusAfter.claimedWeeks.length, 1);
});

test('applyWeeklyDerbyRewardToSaveAndWallet grants exclusive skins, gems, titles, cosmetics, badges, and crates cleanly', () => {
  const state = JSON.parse(makeSaveSnapshot());
  const wallet = { gems: 50, cosmetics: [], derbyBadges: [] };
  const reward = {
    gems: 420,
    badges: ['derby_gold_crest', 'derby_mythic_emblem'],
    cosmetics: ['derby-sovereign'],
    profileCosmetics: ['derby-sovereign-halo', 'derby-halls-of-starlight'],
    boatSkins: ['derby_starsteel'],
    rodSkins: ['derby_voidgold'],
    petSkins: ['petSkin:cat:sakura'],
    crates: [{ rank: 5, count: 2 }],
  };
  const walletUpdates = applyWeeklyDerbyRewardToSaveAndWallet(state, wallet, reward);
  assert.ok(state.ownedBoatSkins.includes('derby_starsteel'));
  assert.ok(state.ownedRodSkins.includes('derby_voidgold'));
  assert.ok(state.ownedPremiumCosmetics.includes('derby-sovereign'));
  assert.ok(state.profileCosmetics.includes('derby-sovereign-halo'));
  assert.ok(state.profileCosmetics.includes('derby-halls-of-starlight'));
  assert.ok(state.ownedPetSkins.cat.includes('sakura'));
  assert.equal(state.inventory.filter(i => i.isCrate && i.crateRank === 5).length, 2);
  assert.ok(walletUpdates.derbyBadges.includes('derby_gold_crest'));
  assert.ok(walletUpdates.derbyBadges.includes('derby_mythic_emblem'));
  assert.ok(walletUpdates.cosmetics.includes('premium:derby-sovereign'));
  assert.ok(walletUpdates.cosmetics.includes('boatSkin:derby_starsteel'));
  assert.ok(walletUpdates.cosmetics.includes('rodSkin:derby_voidgold'));
  assert.ok(Object.hasOwn(DERBY_BADGES, 'derby_gold_crest'));
});
