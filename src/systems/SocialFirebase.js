import { ITCH_BUILD, requireOfficialSite } from '../platform/itchHost.js';

async function callable(name, data) {
  requireOfficialSite('Online accounts, aquarium visits, and purchases');
  const [{ getFunctions, httpsCallable }, { getCloudClient }] = await Promise.all([import('firebase/functions'), import('./CloudAccounts.js')]);
  const { auth } = getCloudClient();
  await auth.authStateReady();
  return (await httpsCallable(getFunctions(auth.app, 'us-central1'), name)(data)).data;
}

export async function aquariumAction(data) {
  return callable('aquariumAction', data);
}

export async function serverOffset() {
  if (ITCH_BUILD) return 0;
  const start = Date.now();
  const result = await callable('serverClock', {});
  return result.now - (start + Date.now()) / 2;
}

export async function buyPremium(data) {
  return callable('buyPremium', data);
}
