// emporiumCrates.js — Server-authoritative Emporium Crate purchase, CSPRNG roll, ownership validation & duplicate conversion.
import { randomBytes } from 'node:crypto';
import { EMPORIUM_CRATE_BY_ID, resolveEmporiumCrateRoll } from './shared/EmporiumCrates.js';
import { COSMETICS, normalizePremium } from './shared/GemShopCatalog.js';

const fail = (message, details = {}) => { throw Object.assign(new Error(message), details); };
const number = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
const validRequest = id => /^[\w-]{8,80}$/.test(id || '');

export function cryptoRandomFloat() {
  return randomBytes(4).readUInt32BE(0) / 4294967296;
}

export async function openEmporiumCrate(db, uid, input, fields, randFloat = cryptoRandomFloat) {
  if (!uid) fail('unauthenticated');
  if (!validRequest(input?.requestId) || typeof input?.crateId !== 'string') fail('invalid-argument');
  const crate = Object.hasOwn(EMPORIUM_CRATE_BY_ID, input.crateId) ? EMPORIUM_CRATE_BY_ID[input.crateId] : null;
  if (!crate) fail('invalid-argument');

  return db.runTransaction(async tx => {
    const saveRef = db.doc(`captainSaves/${uid}`);
    const walletRef = db.doc(`players/${uid}`);
    const receiptRef = db.doc(`emporiumCrateReceipts/${uid}_${input.requestId}`);
    const [saved, paid, receipt] = await Promise.all([tx.get(saveRef), tx.get(walletRef), tx.get(receiptRef)]);
    const record = saved.data();
    if (!record) fail('failed-precondition');
    const wallet = paid.data() || {};

    if (receipt.exists) {
      const prior = receipt.data();
      if (prior.crateId !== crate.id) fail('invalid-argument');
      return {
        duplicate: true,
        snapshot: record.snapshot,
        revision: record.revision,
        gems: number(wallet.gems),
        cosmetics: wallet.cosmetics || [],
        outcome: prior.outcome,
      };
    }

    if (record.revision !== input.revision) fail('aborted');

    let state;
    try {
      state = JSON.parse(record.snapshot);
      if (!state || typeof state !== 'object' || Array.isArray(state)) fail('failed-precondition');
    } catch {
      fail('failed-precondition');
    }
    normalizePremium(state);

    const cost = crate.gemPrice;
    const earned = number(state.gems);
    const paidGems = number(wallet.gems);
    const totalBalance = earned + paidGems;
    if (totalBalance < cost) {
      fail('insufficient-gems', { needed: cost - totalBalance, cost, balance: totalBalance });
    }

    const earnedSpent = Math.min(earned, cost);
    const paidSpent = cost - earnedSpent;
    state.gems = earned - earnedSpent;

    const walletCosmetics = new Set(Array.isArray(wallet.cosmetics) ? wallet.cosmetics : []);
    const allOwnedCosmetics = new Set([
      ...walletCosmetics,
      ...(Array.isArray(state.ownedPremiumCosmetics) ? state.ownedPremiumCosmetics : []),
    ]);
    const ownedBoatSkins = new Set(Array.isArray(state.ownedBoatSkins) ? state.ownedBoatSkins : ['default']);
    const ownedTrinkets = new Set(Array.isArray(state.ownedBoatTrinkets) ? state.ownedBoatTrinkets : ['none']);
    for (const token of walletCosmetics) {
      if (typeof token !== 'string') continue;
      if (token.startsWith('boatSkin:')) ownedBoatSkins.add(token.slice(9));
      else if (token.startsWith('boatTrinket:')) ownedTrinkets.add(token.slice(12));
    }
    const outcome = resolveEmporiumCrateRoll(crate.id, {
      ownedCosmetics: allOwnedCosmetics,
      ownedBoatSkins: [...ownedBoatSkins],
      ownedTrinkets: [...ownedTrinkets],
    }, randFloat);

    // Apply validated rewards atomically
    let finalPaidGems = paidGems - paidSpent;
    if (outcome.gems > 0) {
      finalPaidGems += outcome.gems;
    }
    if (outcome.gold > 0) {
      state.coins = Math.min(Number.MAX_SAFE_INTEGER, number(state.coins) + outcome.gold);
      state.stats ||= {};
      state.stats.totalGoldEarned = Math.min(Number.MAX_SAFE_INTEGER, number(state.stats.totalGoldEarned) + outcome.gold);
    }
    for (const cid of outcome.cosmetics || []) {
      if (!Object.hasOwn(COSMETICS, cid)) continue;
      if (!state.ownedPremiumCosmetics.includes(cid)) state.ownedPremiumCosmetics.push(cid);
      walletCosmetics.add(`premium:${cid}`);
    }
    for (const skin of outcome.boatSkins || []) {
      state.ownedBoatSkins ||= ['default'];
      if (!state.ownedBoatSkins.includes(skin)) state.ownedBoatSkins.push(skin);
      walletCosmetics.add(`boatSkin:${skin}`);
    }
    for (const trinket of outcome.boatTrinkets || []) {
      state.ownedBoatTrinkets ||= ['none'];
      if (!state.ownedBoatTrinkets.includes(trinket)) state.ownedBoatTrinkets.push(trinket);
      walletCosmetics.add(`boatTrinket:${trinket}`);
    }
    state.stats ||= {};
    state.stats.totalCratesOpened = number(state.stats.totalCratesOpened) + 1;
    normalizePremium(state);

    const snapshot = JSON.stringify(state);
    const revision = record.revision + 1;
    const nextCosmetics = [...walletCosmetics];
    const walletChanged = finalPaidGems !== paidGems || nextCosmetics.length !== (Array.isArray(wallet.cosmetics) ? wallet.cosmetics.length : 0);

    tx.update(saveRef, { snapshot, revision, updatedAt: fields.serverTimestamp() });
    if (walletChanged) {
      tx.set(walletRef, { gems: finalPaidGems, cosmetics: nextCosmetics, updatedAt: fields.serverTimestamp() }, { merge: true });
    }
    tx.create(receiptRef, {
      uid,
      crateId: crate.id,
      cost,
      earnedSpent,
      paidSpent,
      outcome,
      createdAt: fields.serverTimestamp(),
    });

    return {
      duplicate: false,
      snapshot,
      revision,
      gems: finalPaidGems,
      cosmetics: nextCosmetics,
      outcome,
    };
  });
}
