import { randomInt } from 'node:crypto';
import { advanceCompanion, publicCompanion } from './shared/CompanionModel.js';

export async function companionAction(db, uid, input, random = () => randomInt(0, 1000000000) / 1000000000) {
  if (!uid || typeof uid !== 'string' || uid.includes('/')) throw new Error('unauthenticated');
  if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).some(k => !['action', 'name', 'visible'].includes(k))) throw new Error('invalid-argument');
  const bondRef = db.doc(`companionBonds/${uid}`), saveRef = db.doc(`captainSaves/${uid}`);
  return db.runTransaction(async tx => {
    const [bond, save] = await Promise.all([tx.get(bondRef), tx.get(saveRef)]);
    let level = 0;
    if (save.exists) {
      let snapshot;
      try { snapshot = JSON.parse(save.data().snapshot); } catch { throw new Error('failed-precondition'); }
      if (!snapshot || !Number.isSafeInteger(snapshot.level) || snapshot.level < 0 || snapshot.level > 1000000) throw new Error('failed-precondition');
      level = snapshot.level;
    }
    const previous = bond.exists ? bond.data() : null;
    const next = advanceCompanion(previous, level, input.action, random, input);
    if (JSON.stringify(next) !== JSON.stringify(previous)) {
      next.revision = (previous?.revision || 0) + 1;
      tx.set(bondRef, next);
    }
    return publicCompanion(next);
  });
}
