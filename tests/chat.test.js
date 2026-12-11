import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null };
const { ChatManager } = await import('../src/systems/ChatManager.js');

test('/intro replays locally before the Fleet Radio unlock and reports when playback is unavailable', async () => {
  let replays=0;
  const client=new ChatManager({isChatUnlocked:()=>false});
  client.loadBackend=()=>{throw Error('Intro replay must never connect to Fleet Radio');};
  client.onIntroCommand=()=>{replays++;return true;};
  for(const text of ['/intro',' /INTRO ']){
    const result=await client.sendMessage(text);
    assert.equal(result.command,'intro');assert.equal(result.secret,true);assert.equal(result.success,true);
  }
  assert.equal(replays,2);
  client.onIntroCommand=()=>false;
  assert.equal((await client.sendMessage('/intro')).success,false);
  client.onIntroCommand=null;
  assert.equal((await client.sendMessage('/intro')).success,false);
  assert.equal((await client.sendMessage('/intro extra')).message,'Unknown command.');
});

test('/cave invokes the map cavern in any realm and never publishes to Fleet Radio', async () => {
  let spawns = 0, sea = 1;
  const client = new ChatManager({ isChatUnlocked: () => true, getCurrentSea: () => sea });client.developerCommandsEnabled=true;
  client.onCaveCommand = () => { spawns++; return true; };
  client.loadBackend = () => { throw Error('Local commands must stay local'); };
  for(const text of [' /CAVE ','/cave']) {
    const result=await client.sendMessage(text);
    assert.equal(result.success,true);
    assert.match(result.message,/cast|descend/i);
  }
  assert.equal(spawns, 2);
  sea=2;
  assert.equal((await client.sendMessage('/cave')).success,true);
  sea=7;
  assert.equal((await client.sendMessage('/cave')).success,true);
  assert.equal(spawns,4);
  assert.equal((await client.sendMessage('/cave anything')).message,'Unknown command.');
});

test('/lv30 grants one million gold plus earned achievements, persists level 30 and never downgrades a captain', async () => {
  const storage = new Map();
  globalThis.localStorage = { getItem: k => storage.get(k) ?? null, setItem: (k,v) => storage.set(k,v), removeItem: k => storage.delete(k) };
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const save = new SaveSystem();
  save.data.level = 2; save.data.xp = 14; save.data.coins = 37;
  const client = new ChatManager(save);client.developerCommandsEnabled=true;
  client.loadBackend = () => { throw Error('Local commands must stay local'); };
  const result = await client.sendMessage('/lv30');
  assert.equal(result.command, 'lv30');
  assert.equal(save.data.level, 30);
  assert.equal(save.data.xp, 0);
  assert.equal(result.amount, 1000000);
  assert.ok(save.data.coins >= 1000037, 'normal achievement rewards remain available');
  const restored = new SaveSystem(); restored.load();
  assert.equal(restored.data.level, 30);
  assert.equal(restored.data.coins, save.data.coins);
  save.data.level = 41; save.data.xp = 123;
  await client.sendMessage('/lv30');
  assert.equal(save.data.level, 41);
  assert.equal(save.data.xp, 123);
});

test('fleet messages reach independent clients, deduplicate, and preserve failed sends', async () => {
  const listeners = [];
  const backend = {
    subscribe: async receive => { listeners.push(receive); return () => {}; },
    send: async (text, sender) => {
      for (const receive of listeners) {
        const message = { id: 'remote-message', text, sender, kind: 'player' };
        receive(message);
        receive(message);
      }
    },
  };
  const clients = [new ChatManager({ isChatUnlocked: () => true }), new ChatManager({ isChatUnlocked: () => true })];
  for (const client of clients) { client.loadBackend = async () => backend; await client.connect(); }
  assert.equal(await clients[0].sendMessage('Hello from another laptop'), true);
  assert.equal(clients[1].messages.length, 1);
  assert.equal(clients[1].messages[0].text, 'Hello from another laptop');
  backend.send = async () => { throw new Error('Offline'); };
  assert.equal(await clients[0].sendMessage('Retry me'), false);
  assert.equal(clients[0].messages.length, 1);
  const locked = new ChatManager({ isChatUnlocked: () => false });
  locked.loadBackend = async () => { throw new Error('Should not connect'); };
  assert.equal(await locked.sendMessage('Locked'), false);
});

test('radio applies remote deletions, expires idle messages and caps the newest thirty', () => {
  const client = new ChatManager({ isChatUnlocked: () => true });
  const now = Date.now();
  for (let index = 0; index < 40; index++) client.receiveExternalMessage({ id: `m${index}`, kind: 'player', text: 'hello', createdAt: now - 2000 + index });
  assert.equal(client.messages.length, 30);
  assert.equal(client.messages[0].id, 'm10');
  client.receiveExternalMessage({ id: 'expired', kind: 'player', text: 'old', createdAt: now - 86400000 });
  assert.equal(client.messages.length, 30);
  client.replaceMessages([{ id: 'last', kind: 'player', text: 'kept', createdAt: now }]);
  assert.deepEqual(client.messages.map(message => message.id), ['last']);
  client.pruneMessages(now + 86400000);
  assert.equal(client.messages.length, 0);
});

test('sendBroadcast emits system messages with designated sender tag', async () => {
  let sentText = '';
  let sentSender = '';
  const backend = {
    subscribe: async () => () => {},
    send: async (text, sender) => {
      sentText = text;
      sentSender = sender;
    },
  };
  const client = new ChatManager({ isChatUnlocked: () => true });
  client.loadBackend = async () => backend;
  await client.connect();

  const successRadio = await client.sendBroadcast('[Fleet Radio]', 'CaptainEvan has acquired a radio and joined the frequency!');
  assert.equal(successRadio, true);
  assert.equal(sentSender, '[Fleet Radio]');
  assert.equal(sentText, 'CaptainEvan has acquired a radio and joined the frequency!');

  const successCatch = await client.sendBroadcast('[Global]', 'CaptainEvan caught an elusive Abyssal Leviathan (240kg)!');
  assert.equal(successCatch, true);
  assert.equal(sentSender, '[Global]');
  assert.equal(sentText, 'CaptainEvan caught an elusive Abyssal Leviathan (240kg)!');
});
