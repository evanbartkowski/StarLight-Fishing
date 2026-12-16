import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, browserLocalPersistence, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, signOut, deleteUser, sendEmailVerification, verifyBeforeUpdateEmail } from 'firebase/auth';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { getFirestore, getDoc, doc, runTransaction, serverTimestamp } from 'firebase/firestore/lite';
import { ITCH_BUILD, requireOfficialSite } from '../platform/itchHost.js';
import {captainCredential} from '../../functions/shared/CaptainCredentials.js';

const appName = 'captain-accounts';
let client;
export function getCloudClient() {
  if (!client) {
    const app = getApps().find(app => app.name === appName) || initializeApp({
      projectId: 'starlight-fishing', appId: '1:1092703473317:web:9da23a318f65f33233c74c',
      apiKey: 'AIzaSyAshP_PJhPYe_8Ug6eDRV_gUDw0LdEQ8bU', authDomain: 'starlight-fishing.firebaseapp.com',
    }, appName);
    client = { auth: initializeAuth(app, { persistence: browserLocalPersistence }), db: getFirestore(app) };
  }
  return client;
}

export function captainEmail(username) {
  // Collision-free internal identifier; captains continue signing in by username.
  return `${Array.from(username.trim().toLowerCase()).map(char => char.charCodeAt(0).toString(16).padStart(2, '0')).join('')}@captains.starlight-fishing.invalid`;
}

const accountAction = async data => (await httpsCallable(getFunctions(getCloudClient().auth.app,'us-central1'),'captainAccount',{timeout:60000})(data)).data;

export async function authenticate(username, password, create = false, {email='',legacy=false} = {}) {
  requireOfficialSite('Captain accounts and cloud saves');
  const { auth } = getCloudClient();
  await auth.authStateReady();
  let result;
  if (create) {
    result = await createUserWithEmailAndPassword(auth,email || captainEmail(username),captainCredential(password,legacy?1:3));
    try {
      await updateProfile(result.user,{displayName:username});
      await accountAction({action:'claim',username,legacy,passwordVersion:legacy?1:3});
    } catch(error) { await deleteUser(result.user).catch(()=>{}); throw error; }
    if (email) await sendEmailVerification(result.user).catch(()=>{});
  } else {
    const identity=await accountAction({action:'login',identifier:username,password});
    result=await signInWithEmailAndPassword(auth,identity.email,captainCredential(password,identity.passwordVersion|| (identity.legacy?1:2)));
  }
  return { uid: result.user.uid, username: result.user.displayName || username, createdAt: Date.parse(result.user.metadata.creationTime) || Date.now() };
}

export async function requestPasswordReset(identifier) {
  requireOfficialSite('Password recovery');
  return accountAction({action:'recover',identifier});
}
export async function completePasswordReset(code,password,email){
  requireOfficialSite('Password recovery');
  return accountAction({action:'reset',code,password,...(email?{email,kind:'emailLink'}:{})});
}

export async function attachRecoveryEmail(email) {
  const {auth}=getCloudClient(); await auth.authStateReady();
  if (!auth.currentUser) throw new Error('Sign in again before attaching an email.');
  // Preserve username lookup before Firebase replaces an old internal alias.
  await accountAction({action:'claim',username:auth.currentUser.displayName,legacy:true});
  await verifyBeforeUpdateEmail(auth.currentUser,email,{url:'https://starlightfishing.com/'});
}

export async function isVerifiedAdminClaim() {
  try {
    const { auth } = getCloudClient();
    await auth.authStateReady();
    if (!auth.currentUser || auth.currentUser.isAnonymous) return false;
    const token = await auth.currentUser.getIdTokenResult();
    return Boolean(token?.claims?.admin || token?.claims?.paymentAdmin);
  } catch {
    return false;
  }
}

export async function logoutCloud() {
  if (ITCH_BUILD) return;
  await signOut(getCloudClient().auth);
}

export async function readCloudSave(uid) {
  requireOfficialSite('Cloud saves');
  const { auth, db } = getCloudClient();
  await auth.authStateReady();
  if (auth.currentUser?.uid !== uid) throw new Error('Please sign in again to sync this captain.');
  const result = await getDoc(doc(db, 'captainSaves', uid));
  return result.exists() ? result.data() : null;
}

export async function writeCloudSave(uid, snapshot, revision) {
  requireOfficialSite('Cloud saves');
  const { auth, db } = getCloudClient();
  if (auth.currentUser?.uid !== uid) throw new Error('Please sign in again to sync this captain.');
  if (new TextEncoder().encode(snapshot).length > 900000) throw new Error('This save is too large to sync. Your local progress is safe.');
  return runTransaction(db, async transaction => {
    const reference = doc(db, 'captainSaves', uid);
    const existing = await transaction.get(reference);
    const currentRevision = existing.exists() ? existing.data().revision : 0;
    if (currentRevision !== revision) throw new Error('Newer progress exists on another device. Log in again to load it.');
    transaction.set(reference, { snapshot, revision: revision + 1, updatedAt: serverTimestamp() });
    return revision + 1;
  });
}
