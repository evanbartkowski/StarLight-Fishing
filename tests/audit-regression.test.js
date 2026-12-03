import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};

const { accountManager } = await import('../src/systems/AccountManager.js');
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { premiumPurchase } = await import('../src/systems/PremiumPurchases.js');
const { Hook } = await import('../src/entities/Hook.js');
const { ZoneManager } = await import('../src/systems/ZoneManager.js');

function freshSave(user = null) {
  storage.clear();
  accountManager.activeUser = user;
  accountManager.cloudSession = null;
  return new SaveSystem();
}

test('SaveSystem.spendGems rejects negative, NaN, and non-integer inputs', () => {
  const save = freshSave();
  save.data.gems = 10;
  assert.equal(save.spendGems(-5), false);
  assert.equal(save.spendGems(Number.NaN), false);
  assert.equal(save.spendGems(1.5), false);
  assert.equal(save.spendGems(Infinity), false);
  assert.equal(save.data.gems, 10);
  assert.equal(save.spendGems(4), true);
  assert.equal(save.data.gems, 6);
});

test('PremiumPurchases blocks cloud bypass when busy and ignores forged client costs', async () => {
  const toasts = [];
  const save = freshSave('CloudCaptain');
  save.data.gems = 100;
  accountManager.cloudSession = { busy: true, revision: 1, snapshot: '{}' };
  const ui = { saveSystem: save, showToast: msg => toasts.push(msg) };

  // Connected cloud accounts must never fall through to local soundtrack unlock while busy
  const blocked = await premiumPurchase(ui, { kind: 'soundtrack', track: 'midnight_current', cost: 0 });
  assert.equal(blocked, false);
  assert.equal(Boolean(save.data.unlockedSoundtracks?.includes('midnight_current')), false);
  assert.match(toasts.at(-1), /Sign in and sync/i);

  // Offline/guest upgrades & soundtracks ignore forged negative/zero client costs and require earned gems
  const guestSave = freshSave(null);
  guestSave.data.gems = 0;
  guestSave.gemShop = { balance: 999, getBalance: () => 999 };
  const guestUi = { saveSystem: guestSave, showToast: msg => toasts.push(msg) };
  assert.equal(await premiumPurchase(guestUi, { kind: 'soundtrack', track: 'midnight_current', cost: -50 }), false);
  assert.equal(guestSave.data.gems, 0);
  assert.equal(guestSave.gemShop.balance, 999);
  assert.equal(await premiumPurchase(guestUi, { kind: 'upgrade', key: 'fishingRod', cost: -10 }), false);
  assert.equal(guestSave.data.gems, 0);
});

test('Hook initializes tension and reacts deterministically to ZoneManager surges and snags', () => {
  const hook = new Hook();
  assert.equal(hook.tension, 0);
  assert.equal(hook.maxTension, 100);

  hook.state = 'REELING';
  hook.x = 200;
  hook.y = 600;
  hook.targetX = 200;
  hook.tension = 100;
  hook.update(0.1, 400, 300, null, { isSnagged: true, isSurging: true }, 100);
  assert.ok(hook.tension < 100, 'max tension should discharge and recover rather than stay NaN or stuck');
  assert.ok(hook.kelpSlowTimer > 0, 'hitting max tension applies temporary reel drag penalty');

  const save = freshSave(null);
  save.data.currentZone = 'abyssal_rift';
  const zm = new ZoneManager(save, {}, { showToast() {} });
  hook.state = 'REELING';
  hook.tension = 0;
  zm.surgeTimer = 5.4;
  zm.update(200, hook, 'REELING', true);
  assert.equal(zm.isSurging, true);
  assert.ok(hook.tension > 0);
  zm.update(900, hook, 'REELING', true);
  assert.equal(zm.isSurging, false, 'pressure surge decays strictly by frame deltaSec');
});
