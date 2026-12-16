import { randomBytes } from 'node:crypto';
import { normalizePremium } from './shared/GemShopCatalog.js';
import { applyWeeklyDerbyRewardToSaveAndWallet, rollWeeklyDerbyReward, weeklyDerbyPrng } from './shared/WeeklyDerbyRewards.js';

const WEEK_MS = 7 * 86400000;
const CHALLENGE_IDS = ['heaviest_catch', 'crown_collector', 'deep_voyager', 'golden_haul'];
const CHALLENGE_MAX_SCORES = {
  heaviest_catch: 1_000_000,
  crown_collector: 100_000,
  deep_voyager: 50_000,
  golden_haul: 1_000_000_000_000,
};
const settledWeeksCache = new Map();

export function derbyWeekId(now = Date.now()) {
  return Math.floor(now / WEEK_MS);
}

export function challengeForWeek(weekId) {
  const idx = ((weekId % CHALLENGE_IDS.length) + CHALLENGE_IDS.length) % CHALLENGE_IDS.length;
  return CHALLENGE_IDS[idx];
}

function cryptoFloat() {
  return randomBytes(4).readUInt32BE(0) / 4294967296;
}

const number = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;

export async function recordWeeklyDerbyEntry(db, uid, input = {}, fields, now = Date.now()) {
  if (!uid) throw Object.assign(new Error('unauthenticated'), { code: 'unauthenticated' });
  const currentWeek = derbyWeekId(now);
  const weekId = Number(input.weekId);
  const challengeId = challengeForWeek(currentWeek);
  const maxScore = CHALLENGE_MAX_SCORES[challengeId] || 1e12;
  const rawScore = Number(input.score);
  if (!Number.isSafeInteger(weekId) || weekId !== currentWeek || input.challengeId !== challengeId || !Number.isFinite(rawScore) || rawScore <= 0) {
    return { recorded: false, weekId: currentWeek };
  }
  const score = Math.round(Math.min(maxScore, Math.max(0, rawScore)) * 10) / 10;

  const profileSnap = await db.doc(`captainProfiles/${uid}`).get();
  const profile = profileSnap.exists ? profileSnap.data() : {};
  const username = String(profile?.username || input.username || 'Captain').trim().slice(0, 20);
  const bestCatchName = input.bestCatchName ? String(input.bestCatchName).slice(0, 60) : null;
  const entryRef = db.doc(`weeklyDerbyArchives/${weekId}/entries/${uid}`);

  await db.runTransaction(async tx => {
    const existing = await tx.get(entryRef);
    const prev = existing.exists ? existing.data() : null;
    if (prev && prev.score > score) return;
    const isSame = prev && prev.score === score;
    if (isSame && (!bestCatchName || prev.bestCatchName === bestCatchName)) return;
    if (prev && Number.isFinite(prev.updatedAtMs) && now - prev.updatedAtMs < 10000 && score <= (prev.score || 0)) return;
    tx.set(entryRef, {
      uid,
      username,
      weekId,
      challengeId,
      score,
      bestCatchName: bestCatchName || prev?.bestCatchName || null,
      createdAt: prev?.createdAt || profile?.createdAt || now,
      updatedAtMs: now,
      updatedAt: fields.serverTimestamp(),
    }, { merge: true });
  });

  return { recorded: true, weekId, challengeId, score };
}

export async function settleCompletedDerbyWeeks(db, now = Date.now(), fields, lookback = 4) {
  const currentWeek = derbyWeekId(now);
  const settled = [];
  for (let offset = 1; offset <= lookback; offset++) {
    const weekId = currentWeek - offset;
    if (weekId < 0) break;
    const cached = settledWeeksCache.get(weekId);
    if (cached && cached.finalized && cached.settledByDb === db) {
      settled.push(cached.data);
      continue;
    }
    const winnerRef = db.doc(`weeklyDerbyWinners/${weekId}`);
    const existing = await winnerRef.get();
    if (existing.exists) {
      const data = existing.data();
      settledWeeksCache.set(weekId, { finalized: true, settledByDb: db, data });
      if (settledWeeksCache.size > 16) settledWeeksCache.delete(settledWeeksCache.keys().next().value);
      settled.push(data);
      continue;
    }
    const challengeId = challengeForWeek(weekId);
    const candidates = new Map();

    // 1. Archive submissions for that week
    const archSnap = await db.collection(`weeklyDerbyArchives/${weekId}/entries`)
      .orderBy('score', 'desc')
      .limit(12)
      .get();
    for (const doc of archSnap.docs) {
      const d = doc.data();
      if (d && Number(d.score) > 0) {
        candidates.set(doc.id, {
          uid: doc.id,
          username: String(d.username || 'Captain').slice(0, 20),
          score: Number(d.score) || 0,
          bestCatchName: d.bestCatchName || null,
          createdAt: Number.isFinite(d.createdAt) ? d.createdAt : now,
        });
      }
    }

    // 2. Merge /leaderboard rows matching that completed week (for captains without archive entry)
    try {
      const lbSnap = await db.collection('leaderboard')
        .where('weeklyDerby.weekId', '==', weekId)
        .where('weeklyDerby.challengeId', '==', challengeId)
        .orderBy('weeklyDerby.score', 'desc')
        .orderBy('createdAt', 'asc')
        .limit(12)
        .get();
      for (const doc of lbSnap.docs) {
        const d = doc.data();
        const sc = Math.min(CHALLENGE_MAX_SCORES[challengeId] || 1e12, Number(d?.weeklyDerby?.score) || 0);
        if (sc <= 0) continue;
        const prev = candidates.get(doc.id);
        if (!prev || sc > prev.score) {
          candidates.set(doc.id, {
            uid: doc.id,
            username: String(d.username || 'Captain').slice(0, 20),
            score: sc,
            bestCatchName: d.weeklyDerby?.bestCatchName || prev?.bestCatchName || null,
            createdAt: Number.isFinite(d.createdAt) ? d.createdAt : now,
          });
        }
      }
    } catch {}

    const top3 = [...candidates.values()]
      .sort((a, b) => (b.score - a.score) || (a.createdAt - b.createdAt))
      .slice(0, 3)
      .map((row, idx) => ({ ...row, rank: idx + 1 }));

    const record = {
      weekId,
      challengeId,
      finalized: true,
      finalizedAt: now,
      winners: top3,
      createdAt: fields?.serverTimestamp ? fields.serverTimestamp() : now,
    };
    try {
      await winnerRef.create(record);
    } catch {}
    const latest = (await winnerRef.get()).data() || record;
    settledWeeksCache.set(weekId, { finalized: true, settledByDb: db, data: latest });
    if (settledWeeksCache.size > 16) settledWeeksCache.delete(settledWeeksCache.keys().next().value);
    settled.push(latest);
  }
  return settled;
}

export async function getWeeklyDerbyRewardStatus(db, uid, now = Date.now(), fields = null) {
  const currentWeek = derbyWeekId(now);
  const settled = await settleCompletedDerbyWeeks(db, now, fields);
  const pendingClaims = [];
  const claimedWeeks = [];

  for (const wk of settled) {
    if (!uid) continue;
    const match = (wk.winners || []).find(w => w.uid === uid);
    if (!match) continue;
    const receiptSnap = await db.doc(`weeklyDerbyReceipts/${uid}_${wk.weekId}`).get();
    if (receiptSnap.exists) {
      claimedWeeks.push({
        weekId: wk.weekId,
        challengeId: wk.challengeId,
        rank: match.rank,
        score: match.score,
        reward: receiptSnap.data().reward,
      });
    } else {
      pendingClaims.push({
        weekId: wk.weekId,
        challengeId: wk.challengeId,
        rank: match.rank,
        score: match.score,
        bestCatchName: match.bestCatchName || null,
      });
    }
  }

  return {
    serverWeekId: currentWeek,
    settledWeeks: settled.map(wk => ({
      weekId: wk.weekId,
      challengeId: wk.challengeId,
      winners: (wk.winners || []).map(({ rank, username, score, bestCatchName, uid: wUid }) => ({
        rank,
        username,
        score,
        bestCatchName,
        isCurrent: Boolean(uid && wUid === uid),
      })),
    })),
    pendingClaims,
    claimedWeeks,
  };
}

export async function claimWeeklyDerbyReward(db, uid, input = {}, fields, randFloat = cryptoFloat, now = Date.now()) {
  if (!uid) throw Object.assign(new Error('unauthenticated'), { code: 'unauthenticated' });
  const weekId = Number(input.weekId);
  const currentWeek = derbyWeekId(now);
  if (!Number.isSafeInteger(weekId) || weekId < 0 || weekId >= currentWeek) {
    throw Object.assign(new Error('failed-precondition'), { code: 'failed-precondition' });
  }

  await settleCompletedDerbyWeeks(db, now, fields);

  return db.runTransaction(async tx => {
    const winnerRef = db.doc(`weeklyDerbyWinners/${weekId}`);
    const receiptRef = db.doc(`weeklyDerbyReceipts/${uid}_${weekId}`);
    const saveRef = db.doc(`captainSaves/${uid}`);
    const walletRef = db.doc(`players/${uid}`);
    const [winnerSnap, receiptSnap, saveSnap, walletSnap] = await Promise.all([
      tx.get(winnerRef),
      tx.get(receiptRef),
      tx.get(saveRef),
      tx.get(walletRef),
    ]);

    if (!winnerSnap.exists) throw Object.assign(new Error('failed-precondition'), { code: 'failed-precondition' });
    const winnerData = winnerSnap.data();
    const placement = (winnerData.winners || []).find(w => w.uid === uid);
    if (!placement) throw Object.assign(new Error('permission-denied'), { code: 'permission-denied' });

    const wallet = walletSnap.data() || {};
    const record = saveSnap.data();
    if (!record) throw Object.assign(new Error('failed-precondition'), { code: 'failed-precondition' });

    if (receiptSnap.exists) {
      const prior = receiptSnap.data();
      return {
        granted: false,
        alreadyClaimed: true,
        weekId,
        rank: placement.rank,
        reward: prior.reward,
        snapshot: record.snapshot,
        revision: record.revision,
        gems: number(wallet.gems),
        cosmetics: wallet.cosmetics || [],
        derbyBadges: wallet.derbyBadges || [],
      };
    }

    let state;
    try {
      state = JSON.parse(record.snapshot);
      if (!state || typeof state !== 'object' || Array.isArray(state)) throw new Error('bad snapshot');
    } catch {
      throw Object.assign(new Error('failed-precondition'), { code: 'failed-precondition' });
    }
    normalizePremium(state);

    const ownedPetSkins = [];
    for (const [petId, skins] of Object.entries(state.ownedPetSkins || {})) {
      for (const sk of Array.isArray(skins) ? skins : []) ownedPetSkins.push(`petSkin:${petId}:${sk}`);
    }
    for (const token of Array.isArray(wallet.cosmetics) ? wallet.cosmetics : []) {
      if (typeof token === 'string' && token.startsWith('petSkin:')) ownedPetSkins.push(token);
    }

    const rollSource = randFloat === cryptoFloat
      ? weeklyDerbyPrng(weekId, winnerData.challengeId, placement.rank)
      : randFloat;

    const reward = rollWeeklyDerbyReward({
      rank: placement.rank,
      weekId,
      challengeId: winnerData.challengeId,
      owned: {
        cosmetics: [...(wallet.cosmetics || []), ...(state.ownedPremiumCosmetics || [])],
        boatSkins: state.ownedBoatSkins || ['default'],
        rodSkins: state.ownedRodSkins || ['classic'],
        profileCosmetics: state.profileCosmetics || [],
        petSkins: ownedPetSkins,
        derbyBadges: [...(state.derbyBadges || []), ...(wallet.derbyBadges || [])],
        bundleProducts: wallet.bundleProducts || [],
      },
    }, rollSource);

    const walletUpdates = applyWeeklyDerbyRewardToSaveAndWallet(state, wallet, reward);
    normalizePremium(state);
    const nextPaidGems = number(wallet.gems) + number(reward.gems);
    const nextRevision = number(record.revision) + 1;
    const nextSnapshot = JSON.stringify(state);

    tx.update(saveRef, {
      snapshot: nextSnapshot,
      revision: nextRevision,
      updatedAt: fields.serverTimestamp(),
    });
    tx.set(walletRef, {
      gems: nextPaidGems,
      cosmetics: walletUpdates.cosmetics,
      bundleProducts: walletUpdates.bundleProducts,
      derbyBadges: walletUpdates.derbyBadges,
      updatedAt: fields.serverTimestamp(),
    }, { merge: true });
    tx.create(receiptRef, {
      uid,
      weekId,
      challengeId: winnerData.challengeId,
      rank: placement.rank,
      reward,
      claimedAt: fields.serverTimestamp(),
    });

    return {
      granted: true,
      alreadyClaimed: false,
      weekId,
      rank: placement.rank,
      reward,
      snapshot: nextSnapshot,
      revision: nextRevision,
      gems: nextPaidGems,
      cosmetics: walletUpdates.cosmetics,
      derbyBadges: walletUpdates.derbyBadges,
    };
  });
}
