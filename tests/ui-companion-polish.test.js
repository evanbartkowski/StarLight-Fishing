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
if (!globalThis.window) {
  globalThis.window = {
    localStorage: globalThis.localStorage,
    addEventListener() {},
    removeEventListener() {},
    innerWidth: 1280,
    innerHeight: 800,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
  };
}
if (!globalThis.requestAnimationFrame) globalThis.requestAnimationFrame = () => 1;
if (!globalThis.cancelAnimationFrame) globalThis.cancelAnimationFrame = () => {};
if (!globalThis.document) {
  const gradStub = { addColorStop() {} };
  const ctxProxy = new Proxy({}, {
    get(_t, prop) {
      if (prop === 'createRadialGradient' || prop === 'createLinearGradient') return () => gradStub;
      if (prop === 'measureText') return () => ({ width: 20 });
      return () => {};
    },
  });
  const noopNode = () => ({
    style: {},
    dataset: {},
    width: 0,
    height: 0,
    className: '',
    getContext: () => ctxProxy,
    toDataURL: () => 'data:image/png;base64,',
    appendChild() {},
    append() {},
    setAttribute() {},
    remove() {},
    querySelector: () => null,
    addEventListener() {},
  });
  globalThis.document = {
    documentElement: { dataset: {}, style: {} },
    body: noopNode(),
    createElement: noopNode,
  };
}

const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { settingsView } = await import('../src/ui/SettingsView.js');
const { renderProgressionShop } = await import('../src/ui/ShopProgression.js');
const { SkyEncounters } = await import('../src/systems/SkyEncounters.js');
const { MysteryCompanion } = await import('../src/ui/MysteryCompanion.js');
const { equipCompanion } = await import('../functions/shared/EmporiumCompanions.js');
const { COMPANION_VARIANTS, COMPANION_SPECIES } = await import('../functions/shared/CompanionCatalog.js');

function resetStorage() {
  storage.clear();
}

test('SettingsView renders Show Recommended Next toggle in Fishing Preferences and animated Memories cards', () => {
  resetStorage();
  const save = new SaveSystem();

  const onHtml = settingsView({
    settings: save.data.settings,
    guest: true,
    profile: { captainName: 'Evan', uid: 'guest', createdAt: Date.now() },
    cloudStatus: 'Guest local save',
    cloudPending: false,
    cloudSession: { active: false },
    seenEndgame: true,
    dailyStatus: { available: false, streak: 0, claimableCount: 0 },
    fullscreenActive: false,
  });

  assert.match(onHtml, /id="setting-shop-recommendation"[^>]*checked/);
  assert.match(onHtml, /Show Recommended Next in Shop/);
  assert.match(onHtml, /settings-epilogue-card"[^>]*data-memory-theme="intro"/);
  assert.match(onHtml, /settings-epilogue-card"[^>]*data-memory-theme="endgame"/);
  assert.match(onHtml, /class="settings-memory-fx"/);
  assert.doesNotMatch(renderProgressionShop(save), /id="shop-toggle-recommendation"/);

  save.setShowShopRecommendation(false);
  const reloaded = new SaveSystem();
  reloaded.load();
  const offHtml = settingsView({
    settings: reloaded.data.settings,
    guest: true,
    profile: { captainName: 'Evan', uid: 'guest', createdAt: Date.now() },
    cloudStatus: 'Guest local save',
    cloudPending: false,
    cloudSession: { active: false },
    seenEndgame: false,
    dailyStatus: { available: false, streak: 0, claimableCount: 0 },
    fullscreenActive: false,
  });
  assert.match(offHtml, /id="setting-shop-recommendation"/);
  assert.doesNotMatch(offHtml, /id="setting-shop-recommendation"[^>]*checked/);
  assert.doesNotMatch(renderProgressionShop(reloaded), /class="shop-recommendation(?:\s|")/);
});

test('SkyEncounters uses Vael instead of Milo for the Interstellar Curator', () => {
  const sky = new SkyEncounters(() => 0.5);
  const ufo = sky.spawn('ufo', 3);
  assert.equal(ufo?.theme?.merchantTitle, 'Vael, Interstellar Curator');

  const source = fs.readFileSync(
    path.resolve('src/systems/SkyEncounters.js'),
    'utf8'
  );
  assert.doesNotMatch(source, /\bMilo\b/i);
  assert.match(source, /Vael, Interstellar Curator/);
});

test('MysteryCompanion Vessel Crew displays currently equipped Companion Beast instead of hatched egg companion and persists across reload', () => {
  resetStorage();
  const save = new SaveSystem();
  save.data.level = 40;
  save.data.ownedPremiumCosmetics = [
    'jormungandr-serpent-familiar',
    'astral-monarch-familiar',
  ];
  assert.equal(equipCompanion(save.data, 'jormungandr-serpent-familiar'), true);

  const sampleVariant = COMPANION_VARIANTS[0];
  const sampleSpecies = COMPANION_SPECIES[sampleVariant.speciesId];
  const hatchedEggState = {
    variantId: sampleVariant.id,
    speciesId: sampleVariant.speciesId,
    name: 'Luma',
    revealed: true,
    visible: true,
    rarity: sampleVariant.rarity,
    growthStage: 1,
    discoveredAt: Date.now() - 10_000,
    hatchAt: Date.now() - 10_000,
  };

  const makeCrew = (phase = 'bonded', targetSave = save) => new MysteryCompanion(
    {
      state: hatchedEggState,
      phase,
      verified: true,
      save: targetSave,
      error: '',
      ensureIdentity() {},
      refresh() {},
    },
    {},
    {},
    {}
  );

  // Even after the egg hatched as Luma, Vessel Crew displays equipped Jörmungandr
  const crewJorm = makeCrew('bonded');
  const jormHtml = crewJorm.crewHTML('<button class="bond-switch">Switch</button>');
  assert.match(jormHtml, /data-equipped-companion="jormungandr-serpent-familiar"/);
  assert.match(jormHtml, /<h3>Jörmungandr, the World Serpent<\/h3>/);
  assert.match(jormHtml, /class="bond-crew-bundle-stage"/);
  assert.match(jormHtml, /Mythical/);
  assert.match(jormHtml, new RegExp(`Active Passive: ${sampleSpecies.ability.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  assert.match(jormHtml, /Luma&#39;s earned passive remains active|Luma's earned passive remains active/);
  assert.match(crewJorm.crewTheme(), /#a7f3d0/i);

  // Even before egg hatches (phase: 'egg'), equipping a Companion Beast displays it in Vessel Crew
  const preHatchHtml = new MysteryCompanion(
    {
      state: null,
      phase: 'egg',
      verified: true,
      save,
      error: '',
      ensureIdentity() {},
      refresh() {},
    },
    {},
    {},
    {}
  ).crewHTML('<button class="bond-switch">Switch</button>');
  assert.match(preHatchHtml, /<h3>Jörmungandr, the World Serpent<\/h3>/);

  // Switching to Astral Monarch immediately updates crewHTML & crewTheme and survives save/reload
  assert.equal(equipCompanion(save.data, 'astral-monarch-familiar'), true);
  save.save();
  const reloaded = new SaveSystem();
  reloaded.load();

  const crewMonarch = makeCrew('bonded', reloaded);
  const monarchHtml = crewMonarch.crewHTML('<button class="bond-switch">Switch</button>');
  assert.match(monarchHtml, /data-equipped-companion="astral-monarch-familiar"/);
  assert.match(monarchHtml, /<h3>Astral Monarch<\/h3>/);
  assert.doesNotMatch(monarchHtml, /Jörmungandr/);
  assert.match(crewMonarch.crewTheme(), /#f5d0fe/i);

  // Unequipping Companion Beast restores the bonded Mystery Egg companion display
  assert.equal(equipCompanion(reloaded.data, null), true);
  const restoredHtml = crewMonarch.crewHTML('<button class="bond-switch">Switch</button>');
  assert.match(restoredHtml, /data-equipped-companion="bonded"/);
  assert.match(restoredHtml, /<h3>Luma<\/h3>/);
  assert.doesNotMatch(restoredHtml, /Astral Monarch/);
});
