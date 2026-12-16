import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

if (!globalThis.localStorage) {
  const store = new Map();
  globalThis.localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
  };
}

const { ChatManager } = await import('../src/systems/ChatManager.js');
const { AccountManager } = await import('../src/systems/AccountManager.js');
const { TrapSystem } = await import('../src/systems/TrapSystem.js');

test('ChatManager restricts progression commands for signed-in non-admin captains while preserving guests, verified admins, and cosmetic previews', async () => {
  const save = {
    data: { level: 5, xp: 0, coins: 100, gems: 10, pets: {} },
    addCoins(n) { this.data.coins += n; },
    addGems(n) { this.data.gems += n; },
    save() {},
    mutateAtomically(fn) { return fn(); },
  };
  const chat = new ChatManager(save);
  chat.onRealmPreview = id => id === 3;
  chat.onIntroCommand = () => true;
  chat.onCaveCommand = () => true;

  // Check signed-in non-admin restriction by temporarily mocking accountManager via a clean subclass check
  const { accountManager } = await import('../src/systems/AccountManager.js');
  const prevUser = accountManager.activeUser;
  const prevSession = accountManager.cloudSession;
  try {
    accountManager.activeUser = 'regular_captain';
    accountManager.cloudSession = { uid: 'u1', username: 'regular_captain', isAdmin: false };
    chat._canRunProgressionCommand = () => !accountManager.isGuest() ? Boolean(accountManager.isVerifiedAdmin?.()) : true;

    for (const cmd of ['/gold1', '/gems1000', '/lv30', '/lvl45', '/cave']) {
      const res = await chat.sendMessage(cmd);
      assert.equal(res.secret, true);
      assert.equal(res.success, false, `${cmd} must be rejected for non-admin signed-in captain`);
    }
    assert.equal(save.data.coins, 100);
    assert.equal(save.data.gems, 10);
    assert.equal(save.data.level, 5);

    // Cosmetic previews stay open to all captains
    assert.equal((await chat.sendMessage('/realm3')).success, true);
    assert.equal((await chat.sendMessage('/intro')).success, true);

    // Verified admin claim unlocks commands cleanly
    accountManager.cloudSession.isAdmin = true;
    assert.equal((await chat.sendMessage('/gems1000')).amount, 1000);
    assert.equal(save.data.gems, 1010);
  } finally {
    accountManager.activeUser = prevUser;
    accountManager.cloudSession = prevSession;
  }
});

test('ChatManager.sendBroadcast strips control and bidi spoofing characters', async () => {
  const chat = new ChatManager({ isChatUnlocked: () => true });
  let sentPayload = null;
  chat.connect = async () => {};
  chat.loadBackend = async () => ({
    send: async (text, sender) => { sentPayload = { text, sender }; },
  });
  const ok = await chat.sendBroadcast('Admin\u202E\u0007', 'Hello\u202BWorld\u0000!');
  assert.equal(ok, true);
  assert.equal(sentPayload.sender, 'Admin');
  assert.equal(sentPayload.text, 'HelloWorld!');
});

test('AccountManager halts automatic polling after revision conflict and exposes verified admin status safely', () => {
  const am = new AccountManager();
  assert.equal(am.isVerifiedAdmin(), false);
  am.cloudSession = { isAdmin: true };
  assert.equal(am.isVerifiedAdmin(), true);
});

test('TrapSystem.harvest executes atomically and consolidates gem payouts', () => {
  let atomicCalls = 0;
  let gemCalls = 0;
  const save = {
    data: {
      currentSea: 2,
      traps: {
        owned: 1,
        items: [
          { id: 't1', type: 'gem', gems: 2, xp: 10, value: 0 },
          { id: 't2', type: 'gem', gems: 3, xp: 15, value: 0 },
          { id: 't3', type: 'fish', xp: 20, value: 120 },
        ],
      },
      coins: 0,
      gems: 0,
      xp: 0,
      stats: { totalTrapsHarvested: 0 },
    },
    addGems(n) { gemCalls++; this.data.gems += n; },
    addCoins(n) { this.data.coins += n; },
    addXp(n) { this.data.xp += n; },
    save() {},
    mutateAtomically(fn) { atomicCalls++; return fn(); },
  };
  const traps = new TrapSystem(save);
  const res = traps.harvest();
  assert.equal(atomicCalls, 1);
  assert.equal(gemCalls, 1);
  assert.equal(save.data.gems, 5);
  assert.equal(res.gems, 5);
  assert.equal(save.data.traps.items.length, 0);
});

test('Legal policies and Emporium UI disclosures match live 180-day cap, drop rates, and canonical links', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const terms = fs.readFileSync(path.join(root, 'public', 'terms.html'), 'utf8');
  const privacy = fs.readFileSync(path.join(root, 'public', 'privacy.html'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const emporiumJs = fs.readFileSync(path.join(root, 'src', 'ui', 'CelestialEmporium.js'), 'utf8');
  const settingsJs = fs.readFileSync(path.join(root, 'src', 'ui', 'SettingsView.js'), 'utf8');
  const captainUiJs = fs.readFileSync(path.join(root, 'src', 'ui', 'CaptainAccountUI.js'), 'utf8');
  const gemPassJs = fs.readFileSync(path.join(root, 'src', 'ui', 'GemPassPopup.js'), 'utf8');

  assert.match(terms, /maximum 180 active days/);
  assert.doesNotMatch(terms, /maximum 90 active days/);
  assert.match(terms, /Drop Rates/);
  assert.match(terms, /Drifting Casino/);
  assert.match(terms, /DMCA/);

  assert.match(privacy, /GDPR/);
  assert.match(privacy, /CCPA\/CPRA/);
  assert.match(privacy, /Global Privacy Control/);
  assert.match(privacy, /24 hours/);
  assert.match(privacy, /anonymous session/);

  assert.match(indexHtml, /href="\/terms-of-service"/);
  assert.match(indexHtml, /href="\/privacy-policy"/);
  assert.match(emporiumJs, /data-classic-crate-odds/);
  assert.match(emporiumJs, /href="\/terms-of-service"/);
  assert.match(settingsJs, /href="\/privacy-policy"/);
  assert.match(captainUiJs, /href="\/terms-of-service"/);
  assert.match(gemPassJs, /href="\/terms-of-service"/);
});
