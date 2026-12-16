import { SCOREBOARD_LIMIT } from '../data/LeaderboardConfig.js';
import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, browserLocalPersistence, signInAnonymously } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, deleteDoc, getDocs, query, where, orderBy, limit, serverTimestamp } from 'firebase/firestore/lite';
import { requireOfficialSite } from '../platform/itchHost.js';
import {getFunctions,httpsCallable} from 'firebase/functions';

// Public web configuration. Access control lives in firestore.rules.
const config = {
  projectId: 'starlight-fishing',
  appId: '1:1092703473317:web:9da23a318f65f33233c74c',
  apiKey: 'AIzaSyAshP_PJhPYe_8Ug6eDRV_gUDw0LdEQ8bU',
  authDomain: 'starlight-fishing.firebaseapp.com',
};
const clients = new Map();
const migrated = new Set();
const appearanceCache=new Map();
let appearanceRetryAt=0;

function client(name) {
  if (!clients.has(name)) {
    const app = getApps().find(app => app.name === name) || initializeApp(config, name);
    const auth = initializeAuth(app, { persistence: browserLocalPersistence });
    clients.set(name, { auth, db: getFirestore(app) });
  }
  return clients.get(name);
}

export async function publishScore(accountKey, score, cloudUid = null) {
  requireOfficialSite('Leaderboards');
  if (cloudUid) {
    const { getCloudClient } = await import('./CloudAccounts.js');
    const { auth, db } = getCloudClient();
    await auth.authStateReady();
    if (auth.currentUser?.uid !== cloudUid) throw new Error('Please sign in to update your rank.');
    await setDoc(doc(db, 'leaderboard', cloudUid), { ...score, updatedAt: serverTimestamp() });
    const migratedKey = `sl_lb_migrated_${accountKey}`;
    let alreadyMigrated = migrated.has(accountKey);
    if (!alreadyMigrated) {
      try { alreadyMigrated = globalThis.localStorage?.getItem?.(migratedKey) === '1'; } catch {}
    }
    if (!alreadyMigrated) {
      const legacy = client(`captain:${accountKey}`);
      await legacy.auth.authStateReady();
      if (legacy.auth.currentUser) {
        try { await deleteDoc(doc(legacy.db, 'leaderboard', legacy.auth.currentUser.uid)); } catch {}
      }
      migrated.add(accountKey);
      try { globalThis.localStorage?.setItem?.(migratedKey, '1'); } catch {}
    }
    return cloudUid;
  }
  // A separate persisted identity for each local captain prevents account switches
  // from replacing another captain's score. Existing local passwords stay local.
  const { auth, db } = client(`captain:${accountKey}`);
  await auth.authStateReady();
  const user = auth.currentUser || (await signInAnonymously(auth)).user;
  await setDoc(doc(db, 'leaderboard', user.uid), { ...score, updatedAt: serverTimestamp() });
  return user.uid;
}

export function buildLeaderboardQuery(db,mode,derby,maxRows=SCOREBOARD_LIMIT){
  if(mode==='derby')return query(collection(db,'leaderboard'),where('weeklyDerby.weekId','==',derby.weekId),where('weeklyDerby.challengeId','==',derby.id),orderBy('weeklyDerby.score','desc'),orderBy('createdAt','asc'),limit(maxRows));
  const fields = mode === 'money'
    ? [['coins', 'desc'], ['totalGoldEarned', 'desc'], ['level', 'desc'], ['createdAt', 'asc']]
    : [['level', 'desc'], ['xp', 'desc'], ['coins', 'desc'], ['totalFishCaught', 'desc'], ['createdAt', 'asc']];
  return query(collection(db, 'leaderboard'), ...fields.map(([field, direction]) => orderBy(field, direction)), limit(maxRows));
}

// Aquarium discovery keeps its existing directory size, independently of ranks.
export async function readCaptains() {
  requireOfficialSite('Aquarium captain directory');
  const { db } = client('public-scoreboard');
  const result = await getDocs(buildLeaderboardQuery(db,'level',null,100));
  return result.docs.map(doc => ({ ...doc.data(), id:doc.id }));
}

export async function readScores(mode,derby) {
  requireOfficialSite('Leaderboards');
  const { db } = client('public-scoreboard');
  const result = await getDocs(buildLeaderboardQuery(db,mode,derby));
  const entries=result.docs.map(doc => ({ ...doc.data(), id: doc.id }));
  // A display-only failure must never hide scores. The callable strips private
  // data and checks paid cosmetics against each captain's canonical wallet.
  try{
    const app=getApps().find(app=>app.name==='public-scoreboard');
    const now=Date.now(),ids=entries.filter(entry=>now-(appearanceCache.get(entry.id)?.at||0)>300000).map(entry=>entry.id);
    if(ids.length&&now>=appearanceRetryAt){const response=await httpsCallable(getFunctions(app,'us-central1'),'captainAppearances',{timeout:3000})({ids});for(const id of ids)appearanceCache.set(id,{at:now,look:response.data?.[id]||null});if(appearanceCache.size>300)for(const[key,value]of appearanceCache)if(now-value.at>300000)appearanceCache.delete(key);}
  }catch{appearanceRetryAt=Date.now()+60000;}
  return entries.map(entry=>({...entry,...(appearanceCache.get(entry.id)?.look?{profileAppearance:appearanceCache.get(entry.id).look}:{})}));
}

async function derbyCallable() {
  const { getCloudClient } = await import('./CloudAccounts.js');
  const { auth } = getCloudClient();
  await auth.authStateReady();
  return { auth, call: httpsCallable(getFunctions(auth.app, 'us-central1'), 'weeklyDerbyAction', { timeout: 10000 }) };
}

export async function syncDerbyArchiveEntry(scoreData = {}) {
  requireOfficialSite('Weekly Derby');
  const wd = scoreData?.weeklyDerby;
  if (!wd || !(wd.score > 0)) return null;
  const { auth, call } = await derbyCallable();
  if (!auth.currentUser || auth.currentUser.isAnonymous) return null;
  return (await call({
    action: 'record',
    weekId: wd.weekId,
    challengeId: wd.challengeId,
    score: wd.score,
    bestCatchName: wd.bestCatchName || null,
    username: scoreData.username || null,
  })).data;
}

export async function fetchWeeklyDerbyRewardsStatus() {
  requireOfficialSite('Weekly Derby');
  const { call } = await derbyCallable();
  return (await call({ action: 'status' })).data;
}

export async function claimWeeklyDerbyPlacement(weekId) {
  requireOfficialSite('Weekly Derby');
  const { auth, call } = await derbyCallable();
  if (!auth.currentUser || auth.currentUser.isAnonymous) throw new Error('Sign in with your Captain account to claim Weekly Derby rewards.');
  return (await call({ action: 'claim', weekId })).data;
}
