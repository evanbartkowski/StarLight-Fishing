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
  assert.equal(new Set(hatches.map(h => h.variantId)).size, 1); assert.equal(rolls, 2);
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

test('treasure collection is atomic, revision checked, and replay returns a receipt without paying twice', async () => {
  const {db,records}=database(45),uid='captain';
  const original={level:45,xp:20,coins:1000,currentSea:3,inventory:[{id:'kept'}],settings:{isMuted:true},stats:{totalGoldEarned:2000}};
  records.set(`captainSaves/${uid}`,{snapshot:JSON.stringify(original),revision:4});
  records.set(`companionBonds/${uid}`,{version:1,phase:'bonded',outcome:'bunny_moon',revealed:true,visible:false});
  await companionAction(db,uid,{action:'status'},()=>.8,{now:1000});
  const due=records.get(`companionBonds/${uid}`).nextDiscoveryAt;
  const state=await companionAction(db,uid,{action:'status'},()=>.8,{now:due});
  const input={action:'collect',giftId:state.discovery.id,revision:4};
  await assert.rejects(companionAction(db,uid,{...input,revision:3}),/aborted/);
  await assert.rejects(companionAction(db,uid,{...input,coins:9999}),/invalid-argument/);
  const results=await Promise.all(Array.from({length:12},()=>companionAction(db,uid,input,()=>{throw Error('reroll');},{now:due+100})));
  assert.equal(results.filter(r=>r.settlement.newlyCollected).length,1);
  const save=records.get(`captainSaves/${uid}`),data=JSON.parse(save.snapshot);
  assert.equal(save.revision,5);assert.equal(data.coins,1000+state.discovery.coins);
  assert.equal(data.xp,20+Math.round(state.discovery.xp*1.05));
  assert.deepEqual(data.inventory,original.inventory);assert.deepEqual(data.settings,original.settings);
  assert.equal(results[0].discovery,null);assert.equal(results[0].growthStage,1);
});

test('exceptional bonds announce only after reveal, and concurrent acknowledgements broadcast once', async () => {
  for(const shiny of [true,false]){
    const {db,records}=database(65),uid='captain';
    records.set(`companionBonds/${uid}`,{version:2,phase:'bonded',outcome:shiny?'fox_aurora':'phoenix_dawn',shiny,visible:true,revealed:false});
    records.set(`leaderboard/${uid}`,{username:'Luna'});
    await companionAction(db,uid,{action:'status'});
    assert.equal([...records.keys()].filter(k=>k.startsWith('fleetMessages/')).length,0);
    await Promise.all(Array.from({length:12},()=>companionAction(db,uid,{action:'acknowledge'})));
    const announcements=[...records].filter(([k])=>k.startsWith('fleetMessages/'));
    assert.equal(announcements.length,1);assert.match(announcements[0][1].text,new RegExp(shiny?'Shiny Starborne Kitsune':'Mythical Yin-Yang Phoenix of Creation'));
    assert.equal(records.get(`companionBonds/${uid}`).announced,true);
  }
});
