import test, { before, after } from 'node:test';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, getDoc, getDocs, collection, serverTimestamp } from 'firebase/firestore';
if (!process.env.FIRESTORE_EMULATOR_HOST) throw Error('Use the isolated Firestore emulator.');
let env;
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-starlight-fishing',firestore:{rules:await readFile('firestore.rules','utf8')}});await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),'players','buyer'),{gems:100,cosmetics:[],updatedAt:serverTimestamp()});});});
after(async()=>env?.cleanup());
test('wallet owners can read their balance but cannot mint cosmetics or debit any paid wallet',async()=>{
 const db=env.authenticatedContext('buyer').firestore();
 await assertSucceeds(getDoc(doc(db,'players','buyer')));
 await assertFails(getDoc(doc(env.authenticatedContext('other').firestore(),'players','buyer')));
 await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(),'players','buyer')));
 await assertFails(getDocs(collection(db,'players')));
 for(const payload of[{gems:999999},{gems:0,cosmetics:['premium:moonwake'],updatedAt:serverTimestamp()},{gems:100,cosmetics:['angler:hat:crown'],updatedAt:serverTimestamp()}])await assertFails(updateDoc(doc(db,'players','buyer'),payload));
 await assertFails(setDoc(doc(db,'players','new'),{gems:100}));
});
test('all payment orders, claims, rate limits and receipts are inaccessible to every client',async()=>{
 for(const name of['gemShopOrders','gemShopClaims','gemShopLimits','gemShopDaily','gemShopGiftReceipts','gemCheckouts','stripeReceipts','stripeProducts','stripeEvents','premiumReceipts']){
  const db=env.authenticatedContext('buyer').firestore();
  await assertFails(setDoc(doc(db,name,'buyer'),{uid:'buyer',claimed:false,gems:999}));
  await assertFails(getDoc(doc(db,name,'buyer')));
  await assertFails(getDocs(collection(db,name)));
 }
});
