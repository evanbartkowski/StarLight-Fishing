import { onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, onSnapshot } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getCloudClient } from './CloudAccounts.js';
import { ITCH_BUILD, requireOfficialSite } from '../platform/itchHost.js';

export function watchWallet(receive, onError) {
  if (ITCH_BUILD) { receive(null); return () => {}; }
  const { auth } = getCloudClient();
  const db = getFirestore(auth.app);
  let stopSnapshot;
  const stopAuth = onAuthStateChanged(auth, user => {
    stopSnapshot?.();
    receive(null);
    if (!user || user.isAnonymous) return;
    stopSnapshot = onSnapshot(doc(db, 'players', user.uid), { includeMetadataChanges: true }, snapshot => {
      receive({ ...snapshot.data(), uid: user.uid, ready: !snapshot.metadata.fromCache });
    }, onError);
  });
  return () => { stopAuth(); stopSnapshot?.(); };
}

const callables = new Map();
function callableFor(auth, name) {
  let fn = callables.get(name);
  if (!fn) {
    fn = httpsCallable(getFunctions(auth.app, 'us-central1'), name);
    callables.set(name, fn);
  }
  return fn;
}

export async function startCheckout(offerId, userId, requestId, quoteId) {
  requireOfficialSite('Gem purchases');
  const { auth } = getCloudClient();
  if (!auth.currentUser) await auth.authStateReady();
  if (!auth.currentUser || auth.currentUser.uid !== userId || auth.currentUser.isAnonymous) throw new Error('Sign in to purchase gems.');
  const callable = callableFor(auth, 'createGemCheckoutSession');
  const result = await callable({ offerId, userId, requestId, quoteId });
  const url = new URL(result.data.url);
  if (url.protocol !== 'https:' || url.hostname !== 'checkout.stripe.com') throw new Error('Invalid checkout URL.');
  return url.href;
}

export async function shopCall(name, data = {}) {
  requireOfficialSite('Gem purchases');
  const { auth } = getCloudClient();
  if (!auth.currentUser) await auth.authStateReady();
  return (await callableFor(auth, name)(data)).data;
}
