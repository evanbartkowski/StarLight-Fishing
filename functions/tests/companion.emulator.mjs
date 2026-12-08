import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { companionAction } from '../companion.js';
if (!process.env.FIRESTORE_EMULATOR_HOST) throw Error('Run with the isolated Firestore emulator');
const projectId = 'demo-starlight-fishing';
let env, app, db;
before(async () => {
  env = await initializeTestEnvironment({ projectId, firestore: { rules: await readFile('firestore.rules', 'utf8') } });
  app = initializeApp({ projectId }, 'companion-tests'); db = getFirestore(app);
});
after(async () => { await env?.cleanup(); if (app) await deleteApp(app); });

test('real concurrent Firestore claims preserve one hidden outcome and one permanent reward', async () => {
  const uid = 'companion-race';
  await db.doc(`captainSaves/${uid}`).set({ snapshot: JSON.stringify({ level: 35 }) });
  const openings = await Promise.all(Array.from({ length: 6 }, () => companionAction(db, uid, { action: 'open' })));
  assert.ok(openings.every(s => s.phase === 'egg' && s.variantId === null));
  const secret = (await db.doc(`companionBonds/${uid}`).get()).data().outcome;
  const hatches = await Promise.all(Array.from({ length: 6 }, () => companionAction(db, uid, { action: 'hatch' })));
  assert.deepEqual([...new Set(hatches.map(s => s.variantId))], [secret]);
  await db.doc(`captainSaves/${uid}`).set({ snapshot: JSON.stringify({ level: 1, companion: { variantId: 'phoenix_prism' } }) });
  assert.equal((await companionAction(db, uid, { action: 'status' })).variantId, secret);
  await companionAction(db, uid, { action: 'preferences', name: 'Luna', visible: false });
  const result = await companionAction(db, uid, { action: 'status' });
  assert.equal(result.name, 'Luna'); assert.equal(result.visible, false); assert.equal(result.variantId, secret);
  assert.ok(Object.values(result.bonuses)[0] > 0);
});
test('clients cannot read the hidden egg outcome, replace a reward or delete it to reroll', async () => {
  for (const identity of ['companion-race', 'other-captain', null]) {
    const client = identity ? env.authenticatedContext(identity).firestore() : env.unauthenticatedContext().firestore();
    const ref = doc(client, 'companionBonds', 'companion-race');
    await assertFails(getDoc(ref));
    await assertFails(setDoc(ref, { phase: 'bonded', outcome: 'phoenix_prism' }));
    await assertFails(deleteDoc(ref));
  }
});

test('real discovery races pay once and rare companion announcements are server-owned', async () => {
  const uid='companion-life-race';
  await db.doc(`captainSaves/${uid}`).set({snapshot:JSON.stringify({level:65,coins:500,xp:0,currentSea:6,stats:{totalGoldEarned:500},inventory:[{id:'safe'}]}),revision:1});
  await db.doc(`companionBonds/${uid}`).set({version:1,phase:'bonded',outcome:'dragon_ember',shiny:true,revealed:false});
  await db.doc(`leaderboard/${uid}`).set({username:'Test Captain'});
  const acknowledgements=await Promise.all(Array.from({length:6},()=>companionAction(db,uid,{action:'acknowledge'},()=>.5,{now:1000})));
  assert.ok(acknowledgements.every(s=>s.growthStage===3&&s.shiny));
  assert.match((await db.doc(`fleetMessages/companion_${uid}`).get()).data().text,/Shiny Primordial Dragon/);
  const due=(await db.doc(`companionBonds/${uid}`).get()).data().nextDiscoveryAt;
  const found=await companionAction(db,uid,{action:'status'},()=>.5,{now:due});
  const claims=await Promise.all(Array.from({length:6},()=>companionAction(db,uid,{action:'collect',giftId:found.discovery.id,revision:1},()=>.5,{now:due+100})));
  assert.equal(claims.filter(s=>s.settlement.newlyCollected).length,1);
  const saved=(await db.doc(`captainSaves/${uid}`).get()).data(),data=JSON.parse(saved.snapshot);
  assert.equal(saved.revision,2);assert.equal(data.coins,500+found.discovery.coins);assert.deepEqual(data.inventory,[{id:'safe'}]);
  const client=env.authenticatedContext(uid).firestore();
  await assertFails(setDoc(doc(client,'companionBonds',uid),{shiny:true,growthStage:3,discovery:{coins:999999}}));
  await assertFails(setDoc(doc(client,'fleetMessages',`companion_${uid}`),{senderId:'server',kind:'event',text:'forged'}));
});
