import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null };
const { ChatManager } = await import('../src/systems/ChatManager.js');

test('local cave command only spawns in the first sea and never sends to Fleet Radio', async () => {
  let sea = 1, spawns = 0;
  const client = new ChatManager({ getCurrentSea: () => sea, isChatUnlocked: () => true });
  client.onCaveCommand = () => { spawns++; return true; };
  client.loadBackend = () => { throw Error('Local commands must stay local'); };
  const spawned = await client.sendMessage(' /CAVE ');
  assert.equal(spawned.command, 'cave');
  assert.equal(spawned.success, true);
  assert.equal(spawns, 1);
  sea = 3;
  assert.equal((await client.sendMessage('/cave')).success, false);
  assert.equal(spawns, 1);
});

test('/lv30 grants one million gold plus earned achievements, persists level 30 and never downgrades a captain', async () => {
  const storage = new Map();
  globalThis.localStorage = { getItem: k => storage.get(k) ?? null, setItem: (k,v) => storage.set(k,v), removeItem: k => storage.delete(k) };
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const save = new SaveSystem();
  save.data.level = 2; save.data.xp = 14; save.data.coins = 37;
  const client = new ChatManager(save);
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
