import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};

const { accountManager } = await import('../src/systems/AccountManager.js');
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { GemShop } = await import('../src/ui/GemShop.js');
const { renderEmporium, previewCollection } = await import('../src/ui/CelestialEmporium.js');
const { DAWN_NAVIGATOR_PIECES } = await import('../functions/shared/CelestialCollections.js');

async function withMockDom(run) {
  const origDoc = globalThis.document;
  const origWin = globalThis.window;
  const origMatch = globalThis.matchMedia;
  const nodes = new Map();
  const makeNode = (id = '') => {
    const node = {
      id,
      innerHTML: '',
      textContent: '',
      value: '0',
      hidden: false,
      disabled: false,
      dataset: {},
      classList: { toggle() {}, add() {}, remove() {} },
      attributes: new Map(),
      style: {},
      isConnected: true,
      addEventListener() {},
      removeEventListener() {},
      setAttribute(k, v) { this.attributes.set(k, String(v)); },
      getAttribute(k) { return this.attributes.get(k) ?? null; },
      removeAttribute(k) { this.attributes.delete(k); },
      querySelector() { return makeNode(); },
      querySelectorAll() { return []; },
      closest() { return makeNode(); },
      getContext() { return null; },
      scrollTo() {},
      scrollIntoView() {},
      after() {},
      remove() {},
    };
    return node;
  };
  globalThis.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  globalThis.window = { localStorage: globalThis.localStorage, addEventListener() {}, removeEventListener() {} };
  globalThis.document = {
    hidden: false,
    body: makeNode('body'),
    head: makeNode('head'),
    createElement: tag => makeNode(tag),
    getElementById: id => nodes.get(id) || null,
    querySelector: () => makeNode('root'),
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
  };
  try {
    return await run();
  } finally {
    globalThis.document = origDoc;
    globalThis.window = origWin;
    globalThis.matchMedia = origMatch;
  }
}

test('Dawn Navigator appears as Free with Claim on new accounts, requires manual claim, persists across sessions, and preserves legacy ownership', async () => {
  await withMockDom(async () => {
    storage.clear();
    accountManager.activeUser = 'NewCaptain';
    accountManager.accounts = {
      newcaptain: { cloudUid: 'uid-new' },
      legacycaptain: { cloudUid: 'uid-legacy' },
    };
    accountManager.cloudSession = { revision: 1 };

    const save = new SaveSystem();
    save.data.level = 15;
    save.save();
    accountManager.syncCloudSave = async () => {
      save.save();
      accountManager.cloudSession ||= { revision: 1 };
      accountManager.cloudSession.snapshot = localStorage.getItem(save.getActiveStorageKey());
    };

    let lastHtml = '';
    const reveals = [];
    const toasts = [];
    const ui = {
      activeModal: 'gem-shop',
      openModal(_t, html) { lastHtml = html; },
      closeModal() {},
      showToast(msg) { toasts.push(msg); },
      updateHud() {},
      openWardrobe() {},
    };

    const shop = Object.assign(Object.create(GemShop.prototype), {
      save,
      ui,
      uid: 'uid-new',
      balance: 0,
      cosmetics: [],
      ready: true,
      authoritative: true,
      checkoutAvailable: true,
      firstPurchaseEligible: true,
      tab: 'gems',
      matchesUser(checkUid = shop.uid) { return checkUid === 'uid-new'; },
      refresh: async () => {},
      clock: { server: Date.now(), local: 0 },
      reveal(r) { reveals.push(r); },
    });
    save.gemShop = shop;

    let serverCalls = 0;
    shop.backend = Promise.resolve({
      shopCall: async (name, input) => {
        serverCalls++;
        assert.equal(name, 'buyGemStyles');
        assert.equal(input.claimCollection, 'dawn-navigator');
        const next = structuredClone(save.data);
        next.ownedPremiumCosmetics = [...DAWN_NAVIGATOR_PIECES];
        next.dawnNavigatorClaimed = true;
        return {
          snapshot: JSON.stringify(next),
          revision: 2,
          gems: 0,
          cosmetics: DAWN_NAVIGATOR_PIECES.map(id => `premium:${id}`),
          granted: true,
          duplicate: false,
          dawnNavigatorOwned: true,
          dawnNavigatorClaimed: true,
          rewards: { gems: 0, gold: 0, cosmetics: [...DAWN_NAVIGATOR_PIECES] },
        };
      },
    });

    // Fresh new account must NOT show Dawn Navigator as owned/purchased
    assert.equal(shop.isDawnNavigatorOwned(), false);
    assert.equal(save.data.ownedPremiumCosmetics.length, 0);

    renderEmporium(shop);
    assert.match(lastHtml, /celestial-free-badge">Free<\/span>/);
    assert.match(lastHtml, /id="celestial-claim-dawn"[^>]*>Claim<\/button>/);
    assert.doesNotMatch(lastHtml, /data-dawn-owned="true"/);

    // Showcase tab also surfaces the Free Claim panel while unclaimed
    shop.tab = 'showcase';
    renderEmporium(shop);
    assert.match(lastHtml, /id="celestial-claim-dawn"/);

    // Preview modal displays Free and Claim button while unclaimed
    previewCollection(shop, 'dawn-navigator');
    assert.match(lastHtml, /id="gem-preview-claim-dawn"[^>]*>Claim<\/button>/);

    // Manual Claim adds all 8 items, marks owned, persists across SaveSystem reload, and blocks duplicate calls
    const claimed = await shop.claimDawnNavigator();
    assert.equal(claimed, true);
    assert.equal(serverCalls, 1);
    assert.equal(shop.isDawnNavigatorOwned(), true);
    assert.equal(reveals.length, 1);
    assert.equal(reveals[0].source, 'dawn');
    for (const id of DAWN_NAVIGATOR_PIECES) {
      assert.ok(save.data.ownedPremiumCosmetics.includes(id), `Expected piece ${id} after claim`);
    }

    // Reload save from storage: ownership must persist
    const reloadedSave = new SaveSystem();
    reloadedSave.load();
    assert.equal(reloadedSave.data.dawnNavigatorClaimed, true);
    for (const id of DAWN_NAVIGATOR_PIECES) {
      assert.ok(reloadedSave.data.ownedPremiumCosmetics.includes(id), `Expected persisted piece ${id}`);
    }

    // Duplicate claim attempt is ignored cleanly with zero extra backend calls
    const dup = await shop.claimDawnNavigator();
    assert.equal(dup, false);
    assert.equal(serverCalls, 1);

    // After claiming, Emporium shows Owned and no Claim button
    shop.tab = 'gems';
    renderEmporium(shop);
    assert.match(lastHtml, /data-dawn-owned="true"/);
    assert.match(lastHtml, /celestial-owned">Owned<\/span>/);
    assert.doesNotMatch(lastHtml, /id="celestial-claim-dawn"/);

    // Existing legitimate ownership (all 8 items present from legacy account) is preserved
    const legacySave = new SaveSystem();
    legacySave.data.ownedPremiumCosmetics = [...DAWN_NAVIGATOR_PIECES];
    const legacyShop = Object.assign(Object.create(GemShop.prototype), {
      save: legacySave,
      ui,
      uid: 'uid-legacy',
      cosmetics: DAWN_NAVIGATOR_PIECES.map(id => `premium:${id}`),
      tab: 'gems',
      matchesUser: () => true,
      clock: { server: Date.now(), local: 0 },
    });
    assert.equal(legacyShop.isDawnNavigatorOwned(), true);
    renderEmporium(legacyShop);
    assert.match(lastHtml, /data-dawn-owned="true"/);
    assert.doesNotMatch(lastHtml, /id="celestial-claim-dawn"/);
  });
});

test('Kraken Companion Beast (Abyssal Dreadlord) no longer renders diamond nose ornament', () => {
  const src = fs.readFileSync(path.resolve('src/rendering/EmporiumCompanionArt.js'), 'utf8');
  assert.doesNotMatch(src, /M-3 5L0 2L3 5L0 15Z/);
  assert.match(src, /function drawDreadlord/);
});
