import { randomInt } from 'node:crypto';
import { advanceCompanion, publicCompanion } from './shared/CompanionModel.js';
import { companionVariant, COMPANION_SPECIES, companionBonuses } from './shared/CompanionCatalog.js';
import { settleDiscovery } from './shared/CompanionLife.js';

export async function companionAction(db, uid, input, random = () => randomInt(0, 1000000000) / 1000000000, { now = Date.now(), timestamp = () => new Date(now) } = {}) {
  if (!uid || typeof uid !== 'string' || uid.includes('/')) throw new Error('unauthenticated');
  if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).some(k => !(input.action === 'collect' ? ['action', 'giftId', 'revision'] : ['action', 'name', 'visible']).includes(k))) throw new Error('invalid-argument');
  if (input.action === 'collect' && (typeof input.giftId !== 'string' || input.giftId.length > 100 || !Number.isSafeInteger(input.revision) || input.revision < 0)) throw new Error('invalid-argument');
  const bondRef = db.doc(`companionBonds/${uid}`), saveRef = db.doc(`captainSaves/${uid}`);
  return db.runTransaction(async tx => {
    const [bond, save] = await Promise.all([tx.get(bondRef), tx.get(saveRef)]);
    let level = 0, snapshot;
    if (save.exists) {
      try { snapshot = JSON.parse(save.data().snapshot); } catch { throw new Error('failed-precondition'); }
      if (!snapshot || !Number.isSafeInteger(snapshot.level) || snapshot.level < 0 || snapshot.level > 1000000) throw new Error('failed-precondition');
      level = snapshot.level;
    }
    const previous = bond.exists ? bond.data() : null;
    const next = advanceCompanion(previous, level, input.action, random, input, { now, seaId:snapshot?.currentSea || 1 });
    let settlement;
    if (input.action === 'collect') {
      const firstClaim = previous?.discovery?.id === input.giftId;
      if (!save.exists || (firstClaim && input.revision !== (save.data().revision || 0))) throw new Error('aborted');
      const updated = firstClaim ? settleDiscovery(snapshot, next.lastDiscovery, companionBonuses(next.outcome, next.growthStage).xp || 0) : snapshot;
      settlement = { snapshot:JSON.stringify(updated), revision:(save.data().revision || 0) + (firstClaim ? 1 : 0), reward:next.lastDiscovery, newlyCollected:firstClaim };
    }
    const variant = companionVariant(next.outcome);
    const announce = input.action === 'acknowledge' && !next.announced && (next.shiny || variant?.rarity === 'mythical');
    const profile = announce ? await tx.get(db.doc(`leaderboard/${uid}`)) : null;
    // All reads precede writes, including the server-only public announcement.
    if (announce) {
      const captain = String(profile.data()?.username || 'A captain').slice(0, 40);
      tx.set(db.doc(`fleetMessages/companion_${uid}`), { senderId:'server', sender:'Fleet Radio', kind:'event', text:`${captain} bonded with ${next.shiny ? 'a Shiny' : 'a Mythical'} ${COMPANION_SPECIES[variant.speciesId].name} (${variant.name})!`, createdAt:timestamp() });
      next.announced = true;
    }
    if (settlement?.newlyCollected) tx.set(saveRef, { ...save.data(), snapshot:settlement.snapshot, revision:settlement.revision, updatedAt:timestamp() });
    if (JSON.stringify(next) !== JSON.stringify(previous)) {
      next.revision = (previous?.revision || 0) + 1;
      tx.set(bondRef, next);
    }
    return { ...publicCompanion(next), ...(settlement ? { settlement } : {}) };
  });
}
