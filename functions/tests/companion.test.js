import test from 'node:test';
import assert from 'node:assert/strict';
const { companionAction } = await import('../companion.js').catch(() => ({}));
function database(level) {
  const records = new Map([['captainSaves/captain', { snapshot: JSON.stringify({ level }) }]]);
  let queue = Promise.resolve();
  const db = { doc: path => ({ path }), runTransaction: callback => {
    const pending = queue.then(() => callback({ get: async ref => ({ exists: records.has(ref.path), data: () => records.get(ref.path) }), set: (ref, value) => records.set(ref.path, value) }));
    queue = pending.catch(() => {}); return pending;
  } };
  return { db, records };
}
test('a competing or retried server claim awards exactly one permanent outcome', async () => {
  assert.equal(typeof companionAction, 'function', 'server companion transaction must exist');
  const { db, records } = database(35);
  let rolls = 0;
  const input = { action: 'open' };
  const results = await Promise.all(Array.from({ length: 12 }, () => companionAction(db, 'captain', input, () => { rolls++; return .999; })));
  assert.ok(results.every(r => r.variantId === null && r.phase === 'egg'));
  const hatches = await Promise.all(Array.from({ length: 12 }, () => companionAction(db, 'captain', { action: 'hatch' })));
  assert.equal(new Set(hatches.map(h => h.variantId)).size, 1); assert.equal(rolls, 1);
  const won = hatches[0].variantId;
  records.set('captainSaves/captain', { snapshot: JSON.stringify({ level: 1, companion: { variantId: 'forged' } }) });
  assert.equal((await companionAction(db, 'captain', { action: 'status' })).variantId, won);
  assert.equal((await companionAction(db, 'captain', { action: 'hatch' })).variantId, won);
});
test('server milestone checks read the captain save and reject forged parameters and malformed levels', async () => {
  assert.equal(typeof companionAction, 'function');
  const { db, records } = database(24);
  await assert.rejects(companionAction(db, 'captain', { action: 'open' }), /failed-precondition/);
  await assert.rejects(companionAction(db, 'captain', { action: 'open', level: 35 }), /invalid-argument/);
  await assert.rejects(companionAction(db, '', { action: 'status' }), /unauthenticated/);
  await assert.rejects(companionAction(db, 'captain', { action: 'preferences', outcome: 'phoenix_prism' }), /invalid-argument/);
  for (const level of [-1, 35.5, '35', null, 1000001]) {
    records.set('captainSaves/captain', { snapshot: JSON.stringify({ level }) });
    await assert.rejects(companionAction(db, 'captain', { action: 'open' }), /failed-precondition/);
  }
});
