import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAquariumVisit, publishAquarium } from '../aquariumVisits.js';
import { captainEmail, publicAquarium } from '../aquarium.js';

function fixture(records = [], users = []) {
  const entries = new Map(records);
  const snap = path => ({ id: path.split('/').at(-1), exists: entries.has(path), data: () => entries.get(path) });
  const db = {
    doc: path => ({ get: async () => snap(path), set: async value => entries.set(path, value) }),
    collection: name => ({ where: (field, op, value) => ({ limit: () => ({ get: async () => {
      const docs = [...entries].filter(([path, data]) => path.startsWith(name + '/') && data[field] === value).map(([path]) => snap(path)).slice(0, 1);
      return { empty: !docs.length, docs };
    } }) }) }),
  };
  const find = predicate => { const user = users.find(predicate); if (user) return user; throw Object.assign(new Error('missing'), { code: 'auth/user-not-found' }); };
  return { db, entries, auth: { getUser: async uid => find(user => user.uid === uid), getUserByEmail: async email => find(user => captainEmail(user.displayName) === email) } };
}

test('visitors see only wallet-owned aquarium and profile cosmetics, without private wallet fields',async()=>{
 const{db,auth}=fixture([
  ['captainSaves/cosmetic-host',{snapshot:JSON.stringify({aquarium:{slottedItemIds:[]},inventory:[],ownedPremiumCosmetics:['tideglass-aquarium','sunlit-court-profile','drowned-crown-title'],premiumLoadout:{aquarium:'tideglass-aquarium',profile:'sunlit-court-profile',title:'drowned-crown-title'}})}],
  ['players/cosmetic-host',{gems:999,cosmetics:['premium:tideglass-aquarium','premium:sunlit-court-profile'],private:'secret'}],
 ],[{uid:'cosmetic-host',displayName:'Aster'}]);
 const result=await resolveAquariumVisit(db,auth,'cosmetic-host');
 assert.deepEqual(result.exhibit.premiumAppearance,{profile:'sunlit-court-profile',aquarium:'tideglass-aquarium'});
 assert.equal(result.exhibit.gems,undefined);assert.equal(result.exhibit.cosmetics,undefined);assert.equal(result.exhibit.ownedPremiumCosmetics,undefined);
});

test('existing accounts without purchased tanks or cloud saves have real empty exhibits', async () => {
  const { db, auth } = fixture([], [{ uid: 'fresh-uid', displayName: 'Fresh Captain' }]);
  const result = await resolveAquariumVisit(db, auth, 'fresh captain');
  assert.equal(result.targetUid, 'fresh-uid');
  assert.equal(result.exhibit.username, 'Fresh Captain');
  assert.deepEqual(result.exhibit.items, []);
  assert.deepEqual(publicAquarium({ upgrades: { personalAquarium: 0 }, inventory: [{ instanceId: 'private-fish' }] }, 'Captain').items, []);
});

test('stale leaderboard IDs resolve to the registered account and current display', async () => {
  const { db, auth } = fixture([
    ['leaderboard/old-id', { username: 'Captain' }], ['leaderboard/current-uid', { username: 'Captain' }],
    ['captainSaves/current-uid', { snapshot: JSON.stringify({ coins: 99, aquarium: { slottedItemIds: ['fish'] }, inventory: [{ instanceId: 'fish', type: 'fish', name: 'Nautilus', private: 'secret' }, { instanceId: 'hidden' }] }) }],
  ], [{ uid: 'current-uid', displayName: 'Captain' }]);
  const result = await resolveAquariumVisit(db, auth, 'old-id');
  assert.equal(result.targetUid, 'current-uid');
  assert.equal(result.exhibit.items.length, 1);
  assert.equal(result.exhibit.items[0].name, 'Nautilus');
  assert.equal(result.exhibit.items[0].private, undefined); assert.equal(result.exhibit.coins, undefined);
});

test('a surviving anonymous legacy Auth identity does not hide the registered captain’s fish',async()=>{
 const {db,auth}=fixture([
  ['leaderboard/anonymous-old',{username:'Captain'}],
  ['captainSaves/anonymous-old',{snapshot:JSON.stringify({aquarium:{slottedItemIds:[]},inventory:[]})}],
  ['captainSaves/registered',{snapshot:JSON.stringify({aquarium:{slottedItemIds:['oracle']},inventory:[{instanceId:'oracle',speciesId:'realm_7_deep_1',type:'fish',name:'Event Horizon Oracle'},{instanceId:'private',type:'fish'}]})}],
 ],[{uid:'anonymous-old',displayName:'Anonymous mariner',providerData:[]},{uid:'registered',displayName:'Captain',email:captainEmail('Captain')}]);
 const result=await resolveAquariumVisit(db,auth,'anonymous-old');assert.equal(result.targetUid,'registered');assert.deepEqual(result.exhibit.items.map(i=>i.instanceId),['oracle']);
});

test('UIDs, legacy published names and damaged saves can use safe published exhibits', async () => {
  const { db, auth } = fixture([
    ['captainSaves/old-uid', { snapshot: '{bad-json' }],
    ['aquariums/old-uid', { username: 'Old Captain', theme: 'abyss', items: [{ name: 'Old Ray', type: 'fish', value: 100, password: 'private' }] }],
  ]);
  for (const host of ['old-uid', 'Old Captain']) {
    const result = await resolveAquariumVisit(db, auth, host);
    assert.equal(result.targetUid, 'old-uid'); assert.equal(result.exhibit.theme, 'abyss');
    assert.equal(result.exhibit.items[0].name, 'Old Ray'); assert.equal(result.exhibit.items[0].password, undefined);
  }
});

test('unknown captains and malformed hosts do not produce fake aquariums', async () => {
  const { db, auth } = fixture();
  await assert.rejects(resolveAquariumVisit(db, auth, 'Unknown'), /not-found/);
  await assert.rejects(resolveAquariumVisit(db, auth, '../secret'), /invalid-argument/);
  auth.getUser = async () => { throw new Error('Auth is unavailable'); };
  await assert.rejects(resolveAquariumVisit(db, auth, 'Captain'), /Auth is unavailable/);
});

test('an old account ID with its own empty save still resolves to the registered captain and selected fish', async () => {
  const { db, auth } = fixture([
    ['leaderboard/old-id', { username: 'Captain' }],
    ['captainSaves/old-id', { snapshot: JSON.stringify({ aquarium: { slottedItemIds: [] }, inventory: [] }) }],
    ['aquariums/old-id', { username: 'Captain', items: [] }],
    ['captainSaves/current-uid', { snapshot: JSON.stringify({ aquarium: { slottedItemIds: ['oracle'] }, inventory: [{ instanceId: 'oracle', type: 'fish', speciesId: 'realm_7_deep_1', name: 'Event Horizon Oracle' }] }) }],
  ], [{ uid: 'current-uid', displayName: 'Captain' }]);
  const result = await resolveAquariumVisit(db, auth, 'old-id');
  assert.equal(result.targetUid, 'current-uid');
  assert.equal(result.exhibit.items[0]?.speciesId, 'realm_7_deep_1');
});

test('a newer published display survives an older empty cloud snapshot', async () => {
  const { db, auth } = fixture([
    ['captainSaves/captain-uid', { snapshot: JSON.stringify({ aquarium: { slottedItemIds: [] }, inventory: [] }), updatedAt: { toMillis: () => 100 } }],
    ['aquariums/captain-uid', { username: 'Captain', theme: 'nebula', updatedAt: { toMillis: () => 200 }, items: [{ instanceId: 'oracle', speciesId: 'realm_7_deep_1', name: 'Event Horizon Oracle', type: 'fish' }] }],
  ], [{ uid: 'captain-uid', displayName: 'Captain' }]);
  const result = await resolveAquariumVisit(db, auth, 'captain-uid');
  assert.equal(result.exhibit.theme, 'nebula');
  assert.equal(result.exhibit.items[0]?.name, 'Event Horizon Oracle');
});

test('a newer explicit empty selection removes old published fish instead of displaying stale exhibits', async () => {
  const { db, auth } = fixture([
    ['captainSaves/captain-uid', { snapshot: JSON.stringify({ aquarium: { slottedItemIds: [] }, inventory: [{ instanceId: 'private-fish', type: 'fish' }] }), updatedAt: { toMillis: () => 300 } }],
    ['aquariums/captain-uid', { username: 'Captain', updatedAt: { toMillis: () => 200 }, items: [{ instanceId: 'old-fish', type: 'fish' }] }],
  ], [{ uid: 'captain-uid', displayName: 'Captain' }]);
  assert.deepEqual((await resolveAquariumVisit(db, auth, 'captain-uid')).exhibit.items, []);
});

test('a legacy cloud save without a display selection does not erase an existing published tank', async () => {
  const { db, auth } = fixture([
    ['captainSaves/captain-uid', { snapshot: JSON.stringify({ level: 50, inventory: [{ instanceId: 'private-fish', type: 'fish' }] }) }],
    ['aquariums/captain-uid', { username: 'Captain', items: [{ instanceId: 'shared-fish', name: 'Shared Ray', type: 'fish' }] }],
  ], [{ uid: 'captain-uid', displayName: 'Captain' }]);
  const result = await resolveAquariumVisit(db, auth, 'captain-uid');
  assert.equal(result.exhibit.items[0]?.name, 'Shared Ray');
  assert.equal(result.exhibit.items.some(item => item.instanceId === 'private-fish'), false);
});

test('publishing requires the acknowledged save revision and never replaces a good exhibit with an unavailable save', async () => {
  const { db, auth, entries } = fixture([
    ['captainSaves/captain-uid', { revision: 4, snapshot: JSON.stringify({ aquarium: { slottedItemIds: ['fish'] }, inventory: [{ instanceId: 'fish', name: 'Nautilus', type: 'fish' }] }) }],
    ['aquariums/captain-uid', { username: 'Captain', items: [{ name: 'Previous display' }] }],
  ], [{ uid: 'captain-uid', displayName: 'Captain' }]);
  const fieldValue = { serverTimestamp: () => 500 };
  await assert.rejects(publishAquarium(db, auth, 'captain-uid', 5, fieldValue), /failed-precondition/);
  assert.equal(entries.get('aquariums/captain-uid').items[0].name, 'Previous display');
  const result = await publishAquarium(db, auth, 'captain-uid', 4, fieldValue);
  assert.equal(result.displayCount, 1);
  assert.equal(entries.get('aquariums/captain-uid').saveRevision, 4);
  entries.delete('captainSaves/captain-uid');
  await assert.rejects(publishAquarium(db, auth, 'captain-uid', 4, fieldValue), /failed-precondition/);
  assert.equal(entries.get('aquariums/captain-uid').items[0].name, 'Nautilus');
});

test('selected legacy fish retain their species and appearance without exposing unselected catches or private values', () => {
  const result = publicAquarium({ aquarium: { slottedItemIds: ['oracle'] }, inventory: [
    { instanceId: 'oracle', type: 'legendary', species: { id: 'realm_7_deep_1', name: 'Event Horizon Oracle', private: 'hidden' }, mutation: 'Albino', isShiny: true, value: 50000, hairColor: '#eee', password: 'hidden' },
    { instanceId: 'private', speciesId: 'private-fish', type: 'fish' },
  ] }, 'Captain');
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].speciesId, 'realm_7_deep_1');
  assert.equal(result.items[0].type, 'fish');
  assert.equal(result.items[0].isShiny, true);
  assert.equal(result.items[0].mutation, 'Albino');
  for (const field of ['value', 'password', 'species']) assert.equal(result.items[0][field], undefined);
});
