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
