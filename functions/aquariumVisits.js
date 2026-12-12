import { captainEmail, publicAquarium } from './aquarium.js';
import {resolveCaptain} from './captainAccounts.js';
import { publicPremiumAppearance } from './shared/GemShopCatalog.js';
async function premiumExhibit(db,uid,snapshot,exhibit){
  const wallet=(await db.doc(`players/${uid}`).get()).data();
  const premiumAppearance=publicPremiumAppearance(snapshot,wallet?.cosmetics||[]);
  return Object.keys(premiumAppearance).length?{...exhibit,premiumAppearance}:exhibit;
}

async function accountLookup(lookup) {
  try { return await lookup(); }
  catch (error) {
    if (['auth/user-not-found', 'auth/invalid-uid', 'auth/invalid-email'].includes(error.code)) return null;
    throw error;
  }
}

// Sharing must publish the exact cloud revision the owner just synchronized.
export async function publishAquarium(db, auth, uid, expectedRevision, fieldValue) {
  const [save, profile] = await Promise.all([
    db.doc(`captainSaves/${uid}`).get(), db.doc(`leaderboard/${uid}`).get(),
  ]);
  const saved = save.data();
  if (!save.exists || (expectedRevision !== undefined && (!Number.isSafeInteger(expectedRevision) || expectedRevision < 1 || saved.revision !== expectedRevision))) {
    throw new Error('failed-precondition');
  }
  let snapshot;
  try { snapshot = JSON.parse(saved.snapshot); } catch { throw new Error('failed-precondition'); }
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) throw new Error('failed-precondition');
  const username = profile.data()?.username || (await auth.getUser(uid)).displayName;
  const exhibit = await premiumExhibit(db,uid,snapshot,publicAquarium(snapshot, username));
  await db.doc(`aquariums/${uid}`).set({ ...exhibit, saveRevision: saved.revision, updatedAt: fieldValue.serverTimestamp() }, { merge: true });
  return { host: uid, displayCount: exhibit.items.length, revision: saved.revision };
}

// Resolve identity before projecting an exhibit, including newly registered
// accounts with no cloud save and older leaderboard IDs with a newer Auth UID.
export async function resolveAquariumVisit(db, auth, rawHost) {
  const host = String(rawHost || '').trim();
  if (!/^[\w -]{1,128}$/.test(host)) throw new Error('invalid-argument');
  const read = async uid => {
    const [save, profile, published] = await Promise.all([
      db.doc(`captainSaves/${uid}`).get(), db.doc(`leaderboard/${uid}`).get(), db.doc(`aquariums/${uid}`).get(),
    ]);
    return { uid, save, profile, published };
  };
  let target = await read(host);
  // Old leaderboard IDs can still have a valid but outdated save/public tank.
  // Resolve their registered identity before deciding which exhibit to serve.
  let user = await accountLookup(() => auth.getUser(host));
  // An old anonymous UID can still exist in Auth after the captain registers.
  // Resolve the registered username as well, instead of treating that empty
  // anonymous save as the captain's current display.
  const registeredName=target.profile.data()?.username || target.published.data()?.username || user?.displayName || (!user?host:null);
  if(registeredName&&user?.email!==captainEmail(registeredName)){const registered=await resolveCaptain(db,auth,registeredName);if(registered)user=registered;}
  if (user && user.uid !== target.uid) target = await read(user.uid);
  if (!user && !target.save.exists && !target.published.exists) {
    if (!target.profile.exists) {
      for (const collection of ['leaderboard', 'aquariums']) {
        const matches = await db.collection(collection).where('username', '==', host).limit(1).get();
        if (!matches.empty) { target = await read(matches.docs[0].id); break; }
      }
    }
  }
  if (!user && !target.save.exists && !target.profile.exists && !target.published.exists) throw new Error('not-found');

  let snapshot;
  if (target.save.exists) {
    try {
      const parsed = JSON.parse(target.save.data().snapshot);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) snapshot = parsed;
    } catch { /* An older published display can still be visited. */ }
  }
  const published = target.published.data() || {};
  const millis = value => typeof value?.toMillis === 'function' ? value.toMillis() : value instanceof Date ? value.getTime() : Number(value) || 0;
  const hasSelection = Array.isArray(snapshot?.aquarium?.slottedItemIds);
  const saveTime = millis(target.save.data()?.updatedAt), publishedTime = millis(published.updatedAt);
  const publishedIsNewer = Number.isFinite(published.saveRevision)
    ? published.saveRevision > (target.save.data()?.revision || 0)
    : saveTime > 0 && publishedTime > saveTime;
  if (target.published.exists && (!snapshot || !hasSelection || publishedIsNewer)) {
    const items = (Array.isArray(published.items) ? published.items : []).slice(0, 50).filter(item => item && typeof item === 'object')
      .map((item, index) => ({ ...item, instanceId: item.instanceId || `display-${index}` }));
    snapshot = { premiumLoadout:published.premiumAppearance||{}, aquarium: { theme: published.theme, decor: published.decor, sanctuary: published.sanctuary, slottedItemIds: items.map(item => item.instanceId) }, inventory: items };
  }
  if (!user && !target.profile.data()?.username && !published.username && !target.save.data()?.username) user = await accountLookup(() => auth.getUser(target.uid));
  const username = target.profile.data()?.username || user?.displayName || published.username || target.save.data()?.username || host;
  const sanctuary = await db.doc(`aquariumSanctuaries/${target.uid}`).get();
  if (sanctuary.exists && snapshot) { snapshot.aquarium ||= {}; snapshot.aquarium.sanctuary = sanctuary.data(); }
  const exhibit = await premiumExhibit(db,target.uid,snapshot||{},publicAquarium(snapshot || {}, username));
  const tips = Math.max(published.tipCount || 0, sanctuary.data()?.stats?.tips || 0, exhibit.sanctuary?.stats?.tips || 0);
  exhibit.tipCount = tips;
  if (exhibit.sanctuary?.stats) exhibit.sanctuary.stats.tips = tips;
  return { targetUid: target.uid, exhibit, hasPublished: target.published.exists };
}
