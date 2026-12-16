import { resolveAquariumVisit, publishAquarium } from './aquariumVisits.js';
import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import * as logger from 'firebase-functions/logger';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import Stripe from 'stripe';
import { createStripeWebhookHandler, checkoutAvailable } from './checkout.js';
import {MANAGED_PAYMENTS_API_VERSION} from './managedPayments.js';
import {paymentStatus,listPaymentHistory,recoverOwnedPayment} from './paymentOperations.js';
import { readShop, createShopCheckout, claimShopRewards, purchaseStyles, claimDailyShopGift, claimMonthlyGemPass } from './gemShop.js';
import { openEmporiumCrate as resolveEmporiumCrate } from './emporiumCrates.js';
import { onDocumentCreated, onDocumentWritten } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { pruneFleetMessages } from './chatRetention.js';
import { tipAquarium } from './aquarium.js';
import { sanctuaryAction, sanctuarySocial } from './sanctuary.js';
import { purchasePremium } from './premium.js';
import { companionAction as resolveCompanionAction } from './companion.js';
import {claimCaptainName, loginCaptain, recoverCaptain, resetCaptainPassword, resetCaptainFromEmailLink, limitCaptainAttempts} from './captainAccounts.js';
import {AQUARIUM_SPECIES} from './shared/AquariumSpecies.js';
import {readCaptainAppearances} from './profileAppearance.js';
import { recordWeeklyDerbyEntry, getWeeklyDerbyRewardStatus, claimWeeklyDerbyReward } from './weeklyDerby.js';

initializeApp();
const ALLOWED_CORS = [
  'https://starlightfishing.com',
  'https://www.starlightfishing.com',
  'https://starlight-fishing.web.app',
  'https://starlight-fishing.firebaseapp.com',
];
const options = { region: 'us-central1', maxInstances: 25, cors: ALLOWED_CORS };
const shopOptions = { region: 'us-central1', maxInstances: 20, cors: ALLOWED_CORS };
const lowVolumeOptions = { region: 'us-central1', maxInstances: 5, cors: ALLOWED_CORS };
const webhookOptions = { region: 'us-central1', maxInstances: 25 };
const stripeClients = new Map();
const stripeClient = () => {
  const apiVersion = process.env.STRIPE_MANAGED_PAYMENTS_ENABLED === 'true' ? MANAGED_PAYMENTS_API_VERSION : '2026-11-18.endive';
  const key = process.env.STRIPE_SECRET_KEY || '';
  const cacheKey = `${apiVersion}:${key}`;
  if (!stripeClients.has(cacheKey)) stripeClients.set(cacheKey, new Stripe(key, { apiVersion }));
  return stripeClients.get(cacheKey);
};
const shopUid = request => {
  if (!request.auth?.uid || request.auth.token.firebase?.sign_in_provider === 'anonymous') throw new HttpsError('unauthenticated', 'Sign in to your captain account to purchase.');
  return request.auth.uid;
};
const shopError = error => {
  const code = ['invalid-argument', 'failed-precondition', 'already-exists', 'resource-exhausted', 'aborted', 'not-found', 'permission-denied', 'unauthenticated'].includes(error.message) ? error.message : 'unavailable';
  return new HttpsError(error.message === 'insufficient-gems' ? 'failed-precondition' : code,
    error.message === 'insufficient-gems' ? 'You need a little more starlight.' : code === 'already-exists' ? 'This bundle already has an open checkout. Resume it or wait 31 minutes for it to expire.' : code === 'aborted' ? 'Your progress changed. Sync and try again.' : code === 'not-found' ? 'Payment confirmation is still arriving.' : 'The shop could not complete this request. Refresh the offers and try again.',
    error.message === 'insufficient-gems' ? { reason: 'insufficient-gems', needed: error.needed, cost: error.cost, balance: error.balance } : undefined);
};
export const gemShopOffers = onCall(options, async request => {
  try {
    const uid = request.auth && request.auth.token.firebase?.sign_in_provider !== 'anonymous' ? request.auth.uid : null;
    const createdAtPromise = uid ? getAuth().getUser(uid).then(u => u.metadata.creationTime) : null;
    return { ...await readShop(getFirestore(), uid, request.data || {}, Date.now(), createdAtPromise), checkoutAvailable: checkoutAvailable(process.env), managedPayments:process.env.STRIPE_MANAGED_PAYMENTS_ENABLED === 'true', taxBehavior:process.env.STRIPE_TAX_BEHAVIOR||null };
  } catch (error) { throw shopError(error); }
});
export const claimGemShopRewards = onCall(options, async request => {
  const uid = shopUid(request);
  try { return await claimShopRewards(getFirestore(), uid, request.data, FieldValue); } catch (error) { throw shopError(error); }
});
function reportRecoveryError(input,error,actor){
 const failure=shopError(error);
 if(input.op==='recover'&&failure.code==='unavailable'){
  // Only fixed labels and a validated identifier go to logs, never SDK messages or keys.
  const sessionId=typeof input.sessionId==='string'&&/^cs_(test|live)_[a-zA-Z0-9]{8,220}$/.test(input.sessionId)?input.sessionId:null;
  logger.error('Payment reconciliation failed',{actor,sessionId});
 }
 return failure;
}
export const paymentAccount = onCall({...options,secrets:['STRIPE_SECRET_KEY']},async request=>{
 const uid=shopUid(request),input=request.data||{};
 try{
  if(input.op==='status')return await paymentStatus(getFirestore(),uid,input.sessionId);
  if(input.op==='recover')return await recoverOwnedPayment(getFirestore(),stripeClient(),uid,input.sessionId,FieldValue);
  if(!input.op||input.op==='history')return {...await listPaymentHistory(getFirestore(),uid,{cursor:input.cursor}),canAdmin:request.auth.token.paymentAdmin===true};
  throw Error('invalid-argument');
 }catch(error){throw reportRecoveryError(input,error,'owner');}
});
export const paymentAdmin = onCall({...options,secrets:['STRIPE_SECRET_KEY']},async request=>{
 shopUid(request);
 if(request.auth.token.paymentAdmin!==true)throw new HttpsError('permission-denied','Payment administrator access is required.');
 const input=request.data||{};
 try{
  if(!input.op||input.op==='history')return await listPaymentHistory(getFirestore(),null,{admin:true,cursor:input.cursor});
  if(input.op==='recover'){
   if(typeof input.uid!=='string'||!input.uid.trim()||input.uid.length>128)throw Error('invalid-argument');
   const result=await recoverOwnedPayment(getFirestore(),stripeClient(),input.uid,input.sessionId,FieldValue,{admin:true});
   logger.info('Payment administrator reconciled purchase',{administrator:request.auth.uid,sessionId:input.sessionId,result:result.checkout.status});return result;
  }
  throw Error('invalid-argument');
 }catch(error){throw reportRecoveryError(input,error,'administrator');}
});

export const buyGemStyles = onCall(options, async request => {
  const uid = shopUid(request);
  try { return await purchaseStyles(getFirestore(), uid, request.data, FieldValue); } catch (error) { throw shopError(error); }
});
export const claimGemShopGift = onCall(options, async request => {
  const uid=shopUid(request);
  try{return await claimDailyShopGift(getFirestore(),uid,request.data,FieldValue);}catch(error){throw shopError(error);}
});
export const claimGemPassDaily = onCall(options, async request => {
  const uid = shopUid(request);
  try { return await claimMonthlyGemPass(getFirestore(), uid, request.data, FieldValue); } catch (error) { throw shopError(error); }
});
export const openEmporiumCrate = onCall(options, async request => {
  const uid = shopUid(request);
  try { return await resolveEmporiumCrate(getFirestore(), uid, request.data, FieldValue); } catch (error) { throw shopError(error); }
});

export const serverClock = onCall(options, () => ({ now: Date.now() }));
export const captainAppearances = onCall(options, async request => {
  try{return await readCaptainAppearances(getFirestore(),request.data);}
  catch(error){throw new HttpsError(error.message==='invalid-argument'?'invalid-argument':'unavailable','Captain appearances could not be loaded.');}
});

export const weeklyDerbyAction = onCall(options, async request => {
  const db = getFirestore();
  const uid = request.auth?.uid && request.auth.token?.firebase?.sign_in_provider !== 'anonymous' ? request.auth.uid : null;
  const { action, weekId, challengeId, score, bestCatchName, username } = request.data || {};
  try {
    if (action === 'status') {
      return await getWeeklyDerbyRewardStatus(db, uid, Date.now(), FieldValue);
    }
    if (!uid) throw Object.assign(new Error('Sign in with a captain account to record or claim Weekly Derby rewards.'), { code: 'unauthenticated' });
    if (action === 'record') {
      return await recordWeeklyDerbyEntry(db, uid, { weekId, challengeId, score, bestCatchName, username }, FieldValue);
    }
    if (action === 'claim') {
      return await claimWeeklyDerbyReward(db, uid, { weekId }, FieldValue);
    }
    throw Object.assign(new Error('Unsupported weekly derby action.'), { code: 'invalid-argument' });
  } catch (error) {
    const code = ['unauthenticated', 'invalid-argument', 'failed-precondition', 'permission-denied', 'already-exists'].includes(error.code)
      ? error.code
      : 'internal';
    if (code === 'internal') logger.error('weeklyDerbyAction internal error', { uid, action, message: error?.message });
    throw new HttpsError(code, error.message || 'Weekly Derby request failed.');
  }
});

export const captainAccount = onCall({...options, timeoutSeconds:60}, async request => {
  const {action,username,identifier,password,legacy,passwordVersion,code,email,kind} = request.data || {};
  const db=getFirestore(),auth=getAuth();
  try {
    if (action==='claim') {
      if (!request.auth?.uid) throw Object.assign(Error(),{code:'unauthenticated'});
      return await claimCaptainName(db,auth,request.auth.uid,username,legacy===true,passwordVersion);
    }
    if(action==='reset'){
      if(typeof code!=='string'||code.length>2048)throw Object.assign(Error(),{code:'invalid-argument'});
      await limitCaptainAttempts(db,request.rawRequest.ip||'unknown',code,'reset');
      return kind==='emailLink' ? await resetCaptainFromEmailLink(auth,email,code,password) : await resetCaptainPassword(auth,code,password);
    }
    if (!['login','recover'].includes(action) || typeof identifier!=='string' || !identifier.trim() || identifier.length>254) throw Object.assign(Error(),{code:'invalid-argument'});
    await limitCaptainAttempts(db,request.rawRequest.ip || 'unknown',identifier.trim().toLowerCase(),action);
    return action==='recover' ? await recoverCaptain(db,auth,identifier) : await loginCaptain(db,auth,identifier,password);
  } catch (error) {
    const code=['unauthenticated','invalid-argument','already-exists','resource-exhausted','unavailable'].includes(error.code)?error.code:'internal';
    throw new HttpsError(code, code==='already-exists'?'This captain name is already registered.':code==='unauthenticated'?'Username, email or password was not recognized.':code==='resource-exhausted'?'Too many attempts. Please try again later.':'The account service could not complete this request. Please try again.');
  }
});

export const companionAction = onCall(options, async request => {
  if (!request.auth?.uid || request.auth.token.firebase?.sign_in_provider === 'anonymous') throw new HttpsError('unauthenticated', 'Sign in to a captain account to keep your lifelong companion.');
  try { return await resolveCompanionAction(getFirestore(), request.auth.uid, request.data, undefined, { timestamp:() => FieldValue.serverTimestamp() }); }
  catch (error) {
    const code = ['invalid-argument', 'failed-precondition', 'unauthenticated', 'aborted'].includes(error.message) ? error.message : 'internal';
    throw new HttpsError(code, code === 'failed-precondition' ? 'Sync your captain progress and check the egg milestone before trying again.' : 'Your companion could not sync. Your saved bond is safe; reconnect and try again.');
  }
});

export const buyPremium = onCall(options, async request => {
  if (!request.auth?.uid || request.auth.token.firebase?.sign_in_provider === 'anonymous') throw new HttpsError('unauthenticated', 'Sign in to purchase.');
  try { return await purchasePremium(getFirestore(), request.auth.uid, request.data, FieldValue); }
  catch (error) {
    if (error.message === 'insufficient-gems') throw shopError(error);
    const code = ['invalid-argument', 'failed-precondition', 'resource-exhausted', 'aborted'].includes(error.message) ? error.message : 'internal';
    throw new HttpsError(code, 'Purchase could not complete. Check your Gems, inventory space and connection.');
  }
});

export const aquariumAction = onCall(options, async request => {
  const uid = request.auth?.uid;
  const signedIn = !!uid && request.auth.token.firebase?.sign_in_provider !== 'anonymous';
  const db = getFirestore();
  const { action, host, requestId } = request.data || {};
  if (action !== 'visit' && !signedIn) throw new HttpsError('unauthenticated', 'Sign in to share or tip an aquarium.');
  try {
    if (action === 'publish') {
      return await publishAquarium(db, getAuth(), uid, request.data.revision, FieldValue);
    }
    if (action === 'sanctuary') return await sanctuaryAction(db, uid, request.data, FieldValue);
    if (['like', 'visitorFeed'].includes(action)) return await sanctuarySocial(db, uid, host, action, FieldValue);
    if (action === 'visit') {
      const [resolved, daily] = await Promise.all([
        resolveAquariumVisit(db, getAuth(), host),
        signedIn ? db.doc(`daily_tips/${uid}_${Math.floor(Date.now() / 86400000)}`).get() : Promise.resolve(null),
      ]);
      const { targetUid, exhibit, hasPublished } = resolved;
      const social = signedIn && targetUid !== uid ? await sanctuarySocial(db, uid, targetUid, 'visit', FieldValue) : {};
      if (signedIn && !hasPublished) await db.doc(`aquariums/${targetUid}`).set({ ...exhibit, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      return { ...exhibit, ...social, host: targetUid, remaining: Math.max(0, 3 - (daily?.data()?.count || 0)), canTip: signedIn && targetUid !== uid, isOwn: targetUid === uid, signedIn };
    }
    if (action === 'tip') return await tipAquarium(db, uid, host, requestId, FieldValue);
    throw new Error('invalid-argument');
  } catch (error) {
    if (error.reason === 'insufficient-gems') throw shopError(Object.assign(new Error('insufficient-gems'), {cost:error.cost,balance:error.balance,needed:error.needed}));
    const code = ['invalid-argument', 'not-found', 'resource-exhausted', 'failed-precondition', 'aborted'].includes(error.message) ? error.message : action === 'sanctuary' ? 'failed-precondition' : 'internal';
    const message = code === 'resource-exhausted' ? 'You have used all three tips today (UTC).' :
      code === 'failed-precondition' ? 'Your aquarium changes have not finished syncing. Wait a moment and share again.' :
      code === 'not-found' ? 'Captain account not found. Check the username or aquarium link.' :
      code === 'invalid-argument' ? 'Enter a captain username or a valid aquarium link.' :
      'The aquarium could not load. Please try again shortly.';
    throw new HttpsError(code, action === 'sanctuary' && !['internal', 'aborted'].includes(error.message) ? error.message : message);
  }
});

export const expireFleetRadio = onSchedule({ region: 'us-central1', maxInstances: 1, schedule: 'every 5 minutes', timeZone: 'UTC' },
  () => pruneFleetMessages(getFirestore()));

// Broadcast persisted catch reports once, including when cloud-save events retry.
export const announceCatch = onDocumentWritten({ region: 'us-central1', maxInstances: 10, document: 'captainSaves/{uid}', retry: true }, async event => {
  if (!event.data?.after.exists) return;
  const afterRaw = event.data.after.data()?.snapshot;
  const beforeRaw = event.data.before.exists ? event.data.before.data()?.snapshot : null;
  if (typeof afterRaw !== 'string' || afterRaw === beforeRaw) return;
  let after, before;
  try {
    after = JSON.parse(afterRaw);
    before = typeof beforeRaw === 'string' ? JSON.parse(beforeRaw) : {};
  } catch { return; }
  if (!after || !Array.isArray(after.inventory)) return;
  const validItem = item => item && typeof item === 'object' && typeof item.instanceId === 'string' && /^[\w-]{1,100}$/.test(item.instanceId) && typeof item.name === 'string' && item.name.trim();
  const existing = new Set((Array.isArray(before?.inventory) ? before.inventory : []).filter(validItem).map(item => item.instanceId));
  const catches = after.inventory.filter(item => validItem(item) && Object.hasOwn(AQUARIUM_SPECIES,item.speciesId||item.id) && (item.isGodTier === true || item.isBoss === true) && !existing.has(item.instanceId)).slice(0, 3).map(item=>({...item,name:AQUARIUM_SPECIES[item.speciesId||item.id].name}));
  const pull={instanceId:after.lastRarePull?.id,name:after.lastRarePull?.name};
  if (validItem(pull) && pull.name==='Divine Starlight Pearl' && pull.instanceId !== before?.lastRarePull?.id) catches.push(pull);
  if(!catches.length)return;
  const db = getFirestore();
  const profile = await db.doc(`captainProfiles/${event.params.uid}`).get();
  const captain = String(profile.data()?.username || 'A captain').slice(0, 40);
  for (const item of catches) {
    const key = `${event.params.uid}_${String(item.instanceId).replace(/[^\w-]/g, '').slice(0, 80)}`;
    await db.runTransaction(async tx => {
      const ref = db.doc(`catchAnnouncements/${key}`),limitRef=db.doc(`catchAnnouncementLimits/${event.params.uid}`);
      const [receipt,limit]=await Promise.all([tx.get(ref),tx.get(limitRef)]);
      if(receipt.exists)return;
      const minute=Math.floor(Date.now()/60000),prior=limit.data(),count=prior?.minute===minute?prior.count:0;
      if(count>=3)return;
      tx.set(limitRef,{minute,count:count+1});
      tx.create(ref, { createdAt: FieldValue.serverTimestamp() });
      tx.create(db.collection('fleetMessages').doc(), { senderId: 'server', sender: 'Fleet Radio', kind: 'event', text: `${captain} discovered ${String(item.name).slice(0, 100)}!`, createdAt: FieldValue.serverTimestamp() });
    });
  }
});

export const createGemCheckoutSession = onCall({ ...options, secrets: ['STRIPE_SECRET_KEY'] }, async request => {
  const uid = shopUid(request);
  if (process.env.GEM_SHOP_CHECKOUT_ENABLED !== 'true') throw new HttpsError('failed-precondition', 'Purchases are currently unavailable. Please check back soon.');
  if (!request.data?.offerId) throw new HttpsError('failed-precondition', 'Please refresh Starlight Fishing to use the current shop.');
  if (!checkoutAvailable(process.env)) throw new HttpsError('failed-precondition', 'Purchases are currently unavailable. Please check back soon.');
  try {
    const offerId = String(request.data?.offerId || '');
    const createdAt = offerId.startsWith('anniversary') ? (await getAuth().getUser(uid)).metadata.creationTime : null;
    return await createShopCheckout(getFirestore(), stripeClient(), uid, request.data, process.env, FieldValue, Date.now(), createdAt);
  } catch (error) { logger.error('Gem checkout creation failed',{uid,reason:error.code||error.type||'validation_or_storage_error'});throw shopError(error); }
});

export const stripeWebhook = onRequest({ ...webhookOptions, secrets: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'] }, createStripeWebhookHandler({
  getDb:getFirestore, getStripe:stripeClient, getWebhookSecret:() => process.env.STRIPE_WEBHOOK_SECRET, fields:FieldValue, logger,
}));
