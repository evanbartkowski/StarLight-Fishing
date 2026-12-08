import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = { getItem: () => null };
const { LeaderboardManager, publicScore } = await import('../src/systems/LeaderboardManager.js');

function fixture() {
  let active = 'Captain';
  const accounts = {
    getCurrentUser: () => active,
    getRegisteredAccounts: () => [
      { username: 'Captain', createdAt: 123, passwordHash: 'private' },
      { username: 'Other', createdAt: 124 },
    ],
  };
  const rows = new Map();
  let writes = 0;
  const backend = {
    publishScore: async (key, score) => { writes++; rows.set(key, score); return key; },
    readScores: async () => [...rows].map(([id, score]) => ({ id, ...score })),
  };
  const manager = new LeaderboardManager(accounts, async () => backend);
  return { manager, backend, rows, get writes() { return writes; }, switchUser: value => { active = value; }, save: { data: { level: 1, xp: 0, coins: 25, stats: {} } } };
}

test('only public, finite ranking fields leave the browser; level one stays level one', () => {
  const score = publicScore({ username: 'Captain', createdAt: 123, passwordHash: 'secret' }, {
    level: 1, xp: NaN, coins: Infinity, inventory: ['private'], stats: { totalFishCaught: -1, maxDepthReached: 12.6 },
  });
  assert.deepEqual(score, { username: 'Captain', createdAt: 123, level: 1, xp: 0, coins: 0, totalFishCaught: 0, totalGoldEarned: 0, maxDepthReached: 12 });
});

test('guests can read shared scores without uploading or creating an identity', async () => {
  const f = fixture();
  f.rows.set('remote', { username: 'Remote', level: 40 });
  f.switchUser(null);
  const board = await f.manager.getBoard(f.save);
  assert.equal(f.writes, 0);
  assert.equal(board.entries[0].username, 'Remote');
  assert.equal(board.entries[0].isCurrent, false);
  assert.equal(board.ownScore, null);
});

test('the top-fifty scoreboard does not truncate the separate hundred-captain aquarium directory',async()=>{
  const f=fixture();f.switchUser(null);const rows=Array.from({length:100},(_,i)=>({id:`captain-${i}`,username:`Captain${i}`,level:100-i}));
  f.backend.readScores=async()=>rows.slice(0,50);f.backend.readCaptains=async()=>rows;
  assert.equal((await f.manager.getBoard(f.save)).entries.length,50);
  assert.equal((await f.manager.getPublicCaptains()).length,100);
});

test('scores update after progress, unchanged scores do not write again, accounts stay separate', async () => {
  const f = fixture();
  await f.manager.sync(f.save);
  await f.manager.sync(f.save);
  assert.equal(f.writes, 1);
  f.save.data.coins = 80;
  const board = await f.manager.getBoard(f.save);
  assert.equal(f.writes, 2);
  assert.equal(board.entries[0].isCurrent, true);
  f.switchUser('Other');
  f.save.data.coins = 0;
  await f.manager.sync(f.save);
  assert.equal(f.rows.get('captain').coins, 80);
  assert.equal(f.rows.get('other').coins, 0);
});

test('failed writes are retried without hiding readable global scores', async () => {
  const f = fixture();
  const publish = f.backend.publishScore;
  f.backend.publishScore = async () => { throw new Error('offline'); };
  f.rows.set('remote', { username: 'Remote', level: 3 });
  assert.equal((await f.manager.getBoard(f.save)).syncFailed, true);
  f.backend.publishScore = publish;
  const board = await f.manager.getBoard(f.save);
  assert.equal(board.syncFailed, false);
  assert.equal(board.entries.find(row => row.isCurrent).username, 'Captain');
});

test('same-name remote captains are not marked as the current player', async () => {
  const f = fixture();
  f.rows.set('another-browser', { username: 'Captain', level: 30 });
  const board = await f.manager.getBoard(f.save);
  assert.equal(board.entries.filter(row => row.isCurrent).length, 1);
  assert.equal(board.entries.find(row => row.id === 'another-browser').isCurrent, false);
});

test('overlapping updates publish the latest stats without mixing account identities', async () => {
  const f = fixture();
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  const publish = f.backend.publishScore;
  let first = true;
  f.backend.publishScore = async (...args) => {
    if (first) { first = false; await pending; }
    return publish(...args);
  };
  const initial = f.manager.sync(f.save);
  f.save.data.coins = 100;
  const latest = f.manager.sync(f.save);
  release();
  await Promise.all([initial, latest]);
  assert.equal(f.rows.get('captain').coins, 100);
  assert.equal(f.writes, 2);
});

test('an automatic refresh bypasses the short read cache to see other captains progress',async()=>{
  const f=fixture();f.switchUser(null);f.rows.set('remote',{username:'Remote',level:4});
  await f.manager.getBoard(f.save);f.rows.set('remote',{username:'Remote',level:8});
  assert.equal((await f.manager.getBoard(f.save,'level',{fresh:true})).entries[0].level,8);
});

test('live scoreboard refreshes stop with their view and never overlap requests',async()=>{
  const f=fixture();f.switchUser(null);let task,active=true,calls=0,cancelled=0;
  f.backend.readScores=async()=>{calls++;return [{id:'remote',username:'Remote',level:calls}];};
  const updates=[];
  assert.equal(typeof f.manager.watchBoard,'function');
  const stop=f.manager.watchBoard(f.save,'level',board=>updates.push(board.entries[0].level),{
    schedule:fn=>{task=fn;return 1;},cancel:()=>cancelled++,isActive:()=>active,isVisible:()=>true,events:null,
  });
  await task();await task();assert.deepEqual(updates,[1,2]);
  active=false;await task();assert.equal(calls,2);stop();assert.ok(cancelled>0);
});

test('weekly scores keep tenths of a kilogram and invalid challenges never break ordinary uploads',()=>{
 const account={username:'Captain',createdAt:1},data={weeklyDerby:{weekId:2969,challengeId:'heaviest_catch',score:12.7,bestCatchName:'Nautilus'}};
 assert.equal(publicScore(account,data).weeklyDerby.score,12.7);
 assert.equal(publicScore(account,{...data,weeklyDerby:{...data.weeklyDerby,challengeId:'corrupt'}}).weeklyDerby,undefined);
});
test('an account switch never publishes the previous captain save or highlights their row',async()=>{
 const f=fixture();f.save.storageKey='ssf_save_user_captain';f.manager.accounts.getSaveKeyForUser=name=>`ssf_save_user_${name.toLowerCase()}`;
 await f.manager.sync(f.save);f.switchUser('Other');await f.manager.sync(f.save);assert.equal(f.writes,1);
 const board=await f.manager.getBoard(f.save);assert.equal(board.ownScore,null);assert.ok(board.entries.every(row=>!row.isCurrent));
});
test('a newer queued score retries after a failed older upload',async()=>{
 const f=fixture();let reject;const first=new Promise((resolve,rejectFirst)=>reject=rejectFirst);const publish=f.backend.publishScore;let calls=0;
 f.backend.publishScore=async(...args)=>{if(calls++===0)await first;return publish(...args);};
 const old=f.manager.sync(f.save);f.save.data.coins=321;const latest=f.manager.sync(f.save);reject(Error('connection lost'));
 await Promise.allSettled([old,latest]);assert.equal(f.rows.get('captain')?.coins,321);
});
test('a timed-out upload stays serialized so an older network response cannot overwrite new progress',async()=>{
 const f=fixture();f.manager=new LeaderboardManager(f.manager.accounts,async()=>f.backend,{timeoutMs:15});let active=0,max=0,calls=0;const publish=f.backend.publishScore;
 f.backend.publishScore=async(...args)=>{max=Math.max(max,++active);if(calls++===0)await new Promise(r=>setTimeout(r,90));const result=await publish(...args);active--;return result;};
 await assert.rejects(f.manager.sync(f.save),/timed out/);f.save.data.coins=999;await f.manager.sync(f.save).catch(()=>{});
 await new Promise(r=>setTimeout(r,120));assert.equal(max,1);assert.equal(f.rows.get('captain').coins,999);
});
test('derby reads use the derby query and separate weekly caches',async()=>{
 const f=fixture();f.switchUser(null);const calls=[];f.backend.readScores=async(mode,derby)=>{calls.push({mode,derby});return[];};
 await f.manager.getBoard(f.save,'derby',{derby:{weekId:1,id:'heaviest_catch'}});await f.manager.getBoard(f.save,'derby',{derby:{weekId:2,id:'crown_collector'}});
 assert.deepEqual(calls,[{mode:'derby',derby:{weekId:1,id:'heaviest_catch'}},{mode:'derby',derby:{weekId:2,id:'crown_collector'}}]);
});
test('late reads cannot replace a newer board in the cache',async()=>{
 const f=fixture();f.switchUser(null);const releases=[];f.backend.readScores=()=>new Promise(resolve=>releases.push(resolve));
 const first=f.manager.getBoard(f.save,'level',{fresh:true});await new Promise(setImmediate);
 const second=f.manager.getBoard(f.save,'level',{fresh:true});await new Promise(setImmediate);
 releases[1]([{id:'remote',level:20}]);await second;releases[0]([{id:'remote',level:10}]);await first;
 assert.equal((await f.manager.getBoard(f.save)).entries[0].level,20);
});
test('publishing progress invalidates an older read that is still in flight',async()=>{
 const f=fixture();await f.manager.sync(f.save);const read=f.backend.readScores;let release,first=true;
 f.backend.readScores=async()=>{if(!first)return read();first=false;const snapshot=await read();await new Promise(resolve=>release=resolve);return snapshot;};
 const pending=f.manager.getBoard(f.save,'level',{fresh:true});await new Promise(setImmediate);f.save.data.coins=700;await f.manager.sync(f.save);release();await pending;
 assert.equal((await f.manager.getBoard(f.save)).entries.find(e=>e.isCurrent).coins,700);
});
