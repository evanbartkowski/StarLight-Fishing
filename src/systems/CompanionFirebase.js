import { getFunctions, httpsCallable } from 'firebase/functions';
import { getCloudClient } from './CloudAccounts.js';
import { accountManager } from './AccountManager.js';
import { requireOfficialSite } from '../platform/itchHost.js';

export async function invoke(input) {
  requireOfficialSite('Lifelong companions');
  const { auth } = getCloudClient();
  await auth.authStateReady();
  const uid = accountManager.cloudSession?.uid;
  if (!uid || auth.currentUser?.uid !== uid || auth.currentUser.isAnonymous) throw new Error('Sign in again to securely save your lifelong companion.');
  try { return (await httpsCallable(getFunctions(auth.app, 'us-central1'), 'companionAction', { timeout: 20000 })(input)).data; }
  catch (error) {
    if (error.code === 'functions/failed-precondition') throw new Error('Your progress has not synced yet. Reconnect, wait a moment, and try again.');
    throw new Error('The companion service is unavailable. Your egg and saved bond are safe. Reconnect and try again.');
  }
}
