import { createHash } from 'node:crypto';
import {captainCredential,validCaptainPassword} from './shared/CaptainCredentials.js';

const API_KEY = 'AIzaSyAshP_PJhPYe_8Ug6eDRV_gUDw0LdEQ8bU';
const endpoint = action => `${process.env.FIREBASE_AUTH_EMULATOR_HOST ? `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com` : 'https://identitytoolkit.googleapis.com'}/v1/accounts:${action}?key=${API_KEY}`;
const invalid = () => Object.assign(new Error('invalid-credential'), { code:'unauthenticated' });
export const captainAlias = name => `${Array.from(name.trim().toLowerCase()).map(c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('')}@captains.starlight-fishing.invalid`;
const nameKey = name => createHash('sha256').update(name.trim().toLowerCase()).digest('hex');
const isMissing = error => ['auth/user-not-found','auth/invalid-email','auth/invalid-uid'].includes(error.code);

export async function resolveCaptain(db, auth, identifier) {
  const value = String(identifier || '').trim().toLowerCase();
  if (!value || value.length > 254) return null;
  try {
    if (value.includes('@')) return await auth.getUserByEmail(value);
    if (!/^[a-z0-9_ -]{3,20}$/.test(value)) return null;
    const mapping = await db.doc(`captainNames/${nameKey(value)}`).get();
    return mapping.exists ? await auth.getUser(mapping.data().uid) : await auth.getUserByEmail(captainAlias(value));
  } catch (error) { if (isMissing(error)) return null; throw error; }
}

export async function verifyCaptainPassword(email, password, fetcher = fetch, allowLegacy = true, details = false, version = 2) {
  if (typeof password !== 'string' || !password || password.length > 128) throw invalid();
  const modern=validCaptainPassword(password)?[{credential:captainCredential(password),passwordVersion:3}]:[];
  const native=[{credential:password,passwordVersion:2},...(allowLegacy?[{credential:captainCredential(password,1),passwordVersion:1}]:[])];
  // Native fallback preserves passwords changed through older Firebase emails.
  for (const {credential,passwordVersion} of version===3?[...modern,{credential:password,passwordVersion:2}]:native) {
    const response = await fetcher(endpoint('signInWithPassword'), {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:credential,returnSecureToken:false}),signal:AbortSignal.timeout(15000)});
    const result = await response.json();
    if (response.ok && result.localId) return details ? {uid:result.localId,legacy:passwordVersion===1,passwordVersion} : result.localId;
    if (/TOO_MANY_ATTEMPTS|QUOTA_EXCEEDED/.test(result.error?.message || '')) throw Object.assign(Error('Too many attempts'),{code:'resource-exhausted'});
    if (response.status >= 500) throw Object.assign(Error('Authentication unavailable'),{code:'unavailable'});
  }
  throw invalid();
}

export async function resetCaptainPassword(auth,code,password,fetcher=fetch){
  if(typeof code!=='string'||!/^[\w-]{8,2048}$/.test(code)||!validCaptainPassword(password))throw Object.assign(Error('Invalid reset request'),{code:'invalid-argument'});
  const post=async data=>{
    const response=await fetcher(endpoint('resetPassword'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
    const result=await response.json();
    if(!response.ok||result.requestType!=='PASSWORD_RESET'||!result.email)throw Object.assign(Error('This recovery link has expired or has already been used.'),{code:'invalid-argument'});
    return result;
  };
  const verified=await post({oobCode:code});
  const user=await auth.getUserByEmail(verified.email);
  if(user.disabled)throw invalid();
  await post({oobCode:code,newPassword:captainCredential(password)});
  await auth.setCustomUserClaims(user.uid,{...user.customClaims,passwordVersion:3});
  return {reset:true};
}

export async function recoverCaptain(db, auth, identifier, fetcher = fetch) {
  const user = await resolveCaptain(db,auth,identifier);
  if (user?.email && !user.email.endsWith('.invalid') && !user.disabled) {
    const response = await fetcher(endpoint('sendOobCode'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestType:'EMAIL_SIGNIN',email:user.email,continueUrl:'https://starlightfishing.com/account-action.html',canHandleCodeInApp:true}),signal:AbortSignal.timeout(15000)});
    if (!response.ok) throw Object.assign(Error('Recovery unavailable'),{code:'unavailable'});
  }
  return {sent:true};
}

export async function resetCaptainFromEmailLink(auth,email,code,password,fetcher=fetch){
  if(typeof email!=='string'||email.length>254||!email.includes('@')||typeof code!=='string'||!/^[\w-]{8,2048}$/.test(code)||!validCaptainPassword(password))throw Object.assign(Error('Invalid recovery request'),{code:'invalid-argument'});
  let user;try{user=await auth.getUserByEmail(email.trim().toLowerCase());}catch{throw invalid();}
  if(user.disabled||!user.displayName)throw invalid();
  const response=await fetcher(endpoint('signInWithEmailLink'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:user.email,oobCode:code,returnSecureToken:true}),signal:AbortSignal.timeout(15000)});
  const proof=await response.json();
  if(!response.ok||proof.localId!==user.uid)throw Object.assign(Error('This recovery link has expired or has already been used.'),{code:'invalid-argument'});
  await auth.updateUser(user.uid,{password:captainCredential(password)});
  await auth.setCustomUserClaims(user.uid,{...user.customClaims,passwordVersion:3});
  return {reset:true};
}

export async function limitCaptainAttempts(db, ip, identifier, action, now = Date.now()) {
  const windowMs = action === 'recover' ? 3600000 : 900000;
  const bucket = Math.floor(now/windowMs);
  const refs = [
    [db.doc(`captainAuthLimits/${nameKey(`${action}:ip:${ip}:${bucket}`)}`),action==='recover'?10:60],
    [db.doc(`captainAuthLimits/${nameKey(`${action}:name:${identifier}:${bucket}`)}`),action==='recover'?3:12],
  ];
  await db.runTransaction(async tx=>{
    const records = await Promise.all(refs.map(([ref])=>tx.get(ref)));
    if (records.some((r,i)=>(r.data()?.count||0)>=refs[i][1])) throw Object.assign(Error('Too many attempts'),{code:'resource-exhausted'});
    refs.forEach(([ref],i)=>tx.set(ref,{count:(records[i].data()?.count||0)+1,expiresAt:new Date((bucket+2)*windowMs)}));
  });
}

export async function claimCaptainName(db,auth,uid,username,legacy = false,passwordVersion = 2) {
  if (typeof username!=='string' || !/^[a-zA-Z0-9_ -]{3,20}$/.test(username) || username!==username.trim()) throw Object.assign(Error('Invalid captain name'),{code:'invalid-argument'});
  const user = await auth.getUser(uid);
  if (user.displayName!==username || user.providerData?.every(p=>p.providerId!=='password')) throw invalid();
  const prior = await resolveCaptain(db,auth,username);
  if (prior && prior.uid!==uid) throw Object.assign(Error('Name already registered'),{code:'already-exists'});
  await db.runTransaction(async tx=>{
    const ref = db.doc(`captainNames/${nameKey(username)}`), profileRef=db.doc(`captainProfiles/${uid}`);
    const [existing,profile]=await Promise.all([tx.get(ref),tx.get(profileRef)]);
    if (existing.exists && existing.data().uid!==uid) throw Object.assign(Error('Name already registered'),{code:'already-exists'});
    if (profile.exists && profile.data().username!==username) throw invalid();
    tx.set(ref,{uid,username});
    tx.set(profileRef,{username});
  });
  // Legacy migration uses the prefixed credential only for existing local users.
  if (!legacy) await auth.setCustomUserClaims(uid,{...user.customClaims,passwordVersion:passwordVersion===3?3:2});
  return {username};
}

export async function loginCaptain(db,auth,identifier,password) {
  const user=await resolveCaptain(db,auth,identifier);
  if (!user || user.disabled) throw invalid();
  const version=user.customClaims?.passwordVersion||1;
  const verified=await verifyCaptainPassword(user.email,password,fetch,version===1,true,version);
  if (verified.uid!==user.uid) throw invalid();
  // Reveal the sign-in address only after the caller proves the password.
  // The browser then establishes a normal Firebase password session itself.
  return {email:user.email,legacy:verified.legacy,passwordVersion:verified.passwordVersion,username:user.displayName};
}
