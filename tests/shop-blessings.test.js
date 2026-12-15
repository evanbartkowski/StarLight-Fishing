import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};
if (!globalThis.window) globalThis.window = { localStorage: globalThis.localStorage };

const {
  BLESSING_ROTATION_MS,
  TEMPORARY_BLESSINGS,
  BLESSING_BY_ID,
  computeBlessingPrice,
  getRotationIndex,
  syncBlessingRotation,
  purchaseShopBlessing,
  activeShopBlessings,
} = await import('../functions/shared/ShopBlessings.js');
const { ENDGAME_UPGRADES } = await import('../functions/shared/EndgameCatalog.js');
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { renderProgressionShop } = await import('../src/ui/ShopProgression.js');
const { renderBlessingsTab } = await import('../src/ui/ShopBlessingsUI.js');
const { Hook } = await import('../src/entities/Hook.js');
const { Fish } = await import('../src/entities/Fish.js');
const { FISH_SPECIES } = await import('../src/data/FishData.js');
const { EQUIPMENT_BALANCE } = await import('../src/data/BalanceConfig.js');
const { CavernSystem } = await import('../src/systems/CavernSystem.js');
const { CoralReefSystem } = await import('../src/systems/CoralReefSystem.js');

function resetStorage() {
  storage.clear();
}

test('ShopBlessings catalog covers Common..Legendary with shortened varied durations and deterministic 12h rotations', () => {
  assert.equal(TEMPORARY_BLESSINGS.length, 15);
  const rarities = new Set(TEMPORARY_BLESSINGS.map(b => b.rarity));
  assert.deepEqual([...rarities].sort(), ['common', 'epic', 'legendary', 'rare', 'uncommon']);
  for (const b of TEMPORARY_BLESSINGS) {
    assert.ok(b.durationMs >= 150_000 && b.durationMs <= 600_000, `${b.id} duration ${b.durationMs}ms out of 2.5m..10m range`);
  }

  const t0 = 5000 * BLESSING_ROTATION_MS + 12345;
  const syncA = syncBlessingRotation({ salt: 424242 }, { level: 30, unlockedSeas: [1, 2, 3] }, t0);
  const syncB = syncBlessingRotation({ salt: 424242 }, { level: 30, unlockedSeas: [1, 2, 3] }, t0 + 60000);
  assert.equal(syncA.offers.length >= 3 && syncA.offers.length <= 4, true);
  assert.deepEqual(syncA.offers.map(o => o.id), syncB.offers.map(o => o.id));
  assert.deepEqual(syncA.offers.map(o => o.price), syncB.offers.map(o => o.price));
  assert.equal(syncA.offers.some(o => o.marketTier === 'bargain'), true, 'rotation always highlights at least one bargain');
  assert.equal(syncA.rotationIndex, getRotationIndex(t0));

  // Verify prices randomize across rotations within balanced bargain..surge range
  const pricesSeen = new Set();
  for (let i = 0; i < 8; i++) {
    pricesSeen.add(computeBlessingPrice('gilded_midas_wake', { level: 25, unlockedSeas: [1, 2, 3] }, { salt: 424242, rotationIndex: 5000 + i }));
  }
  assert.ok(pricesSeen.size >= 4, `expected randomized rotation prices across 8 rotations, saw ${pricesSeen.size}`);

  // Forward 12h rotates cleanly
  const syncNext = syncBlessingRotation(syncA.state, { level: 30, unlockedSeas: [1, 2, 3] }, t0 + BLESSING_ROTATION_MS);
  assert.equal(syncNext.rotated, true);
  assert.equal(syncNext.rotationIndex, syncA.rotationIndex + 1);

  // Rolling device clock backwards must NEVER revert to an earlier rotation window
  const syncBack = syncBlessingRotation(syncNext.state, { level: 30, unlockedSeas: [1, 2, 3] }, t0 - 5 * BLESSING_ROTATION_MS);
  assert.equal(syncBack.rotationIndex, syncNext.rotationIndex);
  assert.equal(syncBack.rotated, false);
});

test('Dynamic blessing prices scale with both captain level and unlocked realms', () => {
  for (const b of TEMPORARY_BLESSINGS) {
    const pLow = computeBlessingPrice(b, { level: 1, unlockedSeas: [1] });
    const pMid = computeBlessingPrice(b, { level: 20, unlockedSeas: [1, 2, 3] });
    const pHigh = computeBlessingPrice(b, { level: 55, unlockedSeas: [1, 2, 3, 4, 5, 6, 7] });
    assert.ok(pMid > pLow, `${b.id} mid price (${pMid}) > low (${pLow})`);
    assert.ok(pHigh > pMid, `${b.id} high price (${pHigh}) > mid (${pMid})`);
  }
});

test('purchaseShopBlessing enforces level gates, purchase limits, gold balance, and stacks duration cleanly', () => {
  const now = 6000 * BLESSING_ROTATION_MS + 1000;
  // Find a rotation containing a low-level blessing at Lv 1
  const lv1Save = { level: 1, coins: 1_000_000, unlockedSeas: [1], buffs: {}, shopBlessings: { salt: 777 } };
  const lv1Sync = syncBlessingRotation(lv1Save.shopBlessings, lv1Save, now);
  lv1Save.shopBlessings = lv1Sync.state;
  const openOffer = lv1Sync.offers.find(o => o.unlocked);
  assert.ok(openOffer);

  // Insufficient gold leaves coins untouched
  lv1Save.coins = Math.max(0, openOffer.price - 1);
  const poor = purchaseShopBlessing(lv1Save, openOffer.id, now);
  assert.equal(poor.ok, false);
  assert.equal(poor.reason, 'insufficient-gold');
  assert.equal(lv1Save.coins, openOffer.price - 1);

  // Buying up to maxPurchases works, stacks duration, and blocks beyond limit
  lv1Save.coins = openOffer.price * (openOffer.maxPurchases + 2);
  let lastExp = now;
  for (let i = 0; i < openOffer.maxPurchases; i++) {
    const res = purchaseShopBlessing(lv1Save, openOffer.id, now);
    assert.equal(res.ok, true);
    assert.equal(res.expiresAt, lastExp + openOffer.durationMs);
    lastExp = res.expiresAt;
  }
  const over = purchaseShopBlessing(lv1Save, openOffer.id, now);
  assert.equal(over.ok, false);
  assert.equal(over.reason, 'limit-reached');

  // Level-locked blessing cannot be purchased below reqLevel
  const lockedSave = { level: 1, coins: 99_999_999, unlockedSeas: [1], buffs: {}, shopBlessings: { salt: 999 } };
  const highBlessing = BLESSING_BY_ID.chronos_prism;
  const rotIdx = getRotationIndex(now);
  lockedSave.shopBlessings = {
    salt: 999,
    rotationIndex: rotIdx,
    offerIds: [highBlessing.id, 'chromatic_tide', 'sunken_fortune'],
    purchased: {},
    lastTimestamp: now,
  };
  const lockedRes = purchaseShopBlessing(lockedSave, highBlessing.id, now);
  assert.equal(lockedRes.ok, false);
  assert.equal(lockedRes.reason, 'level-locked');

  // activeShopBlessings filters out expired entries
  assert.equal(activeShopBlessings(lv1Save.buffs, now).some(b => b.id === openOffer.id), true);
  assert.equal(activeShopBlessings(lv1Save.buffs, lastExp + 1).some(b => b.id === openOffer.id), false);
});

test('SaveSystem persists rotation, purchase limits, and active buffs across reloads and applies gold/XP bonuses', () => {
  resetStorage();
  const save = new SaveSystem();
  save.data.level = 45;
  save.data.coins = 50_000_000;
  save.data.unlockedSeas = [1, 2, 3, 4, 5, 6, 7];
  const rot = save.getShopBlessingsRotation();
  const target = rot.offers.find(o => o.unlocked);
  assert.ok(target);

  const coinsBefore = save.data.coins;
  const res = save.purchaseTemporaryBlessing(target.id);
  assert.equal(res.ok, true);
  assert.equal(save.data.coins, coinsBefore - target.price);
  assert.equal(save.hasActiveBuff(target.id), true);

  // Force active gold + XP blessings and reload SaveSystem from storage
  const future = save.getBlessingNow() + 600_000;
  save.data.buffs.gilded_midas_wake = future;
  save.data.buffs.scholars_astrolabe = future;
  save.data.buffs.astral_confluence = future;
  save.save();

  const reloaded = new SaveSystem();
  reloaded.load();
  assert.equal(reloaded.hasActiveBuff(target.id), true);
  assert.equal(reloaded.data.shopBlessings.purchased[target.id], 1);
  assert.ok(reloaded.getCoinBonusMultiplier() > 1);
  assert.ok(reloaded.getXpBonusMultiplier() > 1);
});

test('Legacies of the Seven Seas prices are doubled while preserving order and Starlight Shop defaults to Permanent Upgrades tab', () => {
  resetStorage();
  assert.deepEqual(
    Object.values(ENDGAME_UPGRADES).map(u => u.tiers?.[1]?.cost),
    [10_000_000, 15_000_000, 22_000_000, 50_000_000, 100_000_000, 200_000_000]
  );

  const save = new SaveSystem();
  save.data.level = 50;
  save.data.coins = 250_000_000;
  save.data.unlockedSeas = [1, 2, 3, 4, 5, 6, 7];

  const defaultHtml = renderProgressionShop(save);
  assert.match(defaultHtml, /Prepare for the Wonders Beyond/);
  assert.doesNotMatch(defaultHtml, /Ready for the next voyage|A little better tackle/);
  assert.match(defaultHtml, /data-shop-tab="upgrades"[^>]*aria-selected="true"/);
  assert.match(defaultHtml, /data-shop-tab="blessings"[^>]*aria-selected="false"/);
  assert.match(defaultHtml, /<div class="shop-tab-panel" data-shop-panel="upgrades"\s*>/);
  assert.match(defaultHtml, /<div class="shop-tab-panel" data-shop-panel="blessings"\s+hidden>/);
  assert.doesNotMatch(defaultHtml, /id="shop-toggle-recommendation"/);
  assert.match(defaultHtml, /class="shop-recommendation(?:\s|")/);
  assert.match(defaultHtml, /class="shop-rec-title-row"/);
  assert.match(defaultHtml, /class="shop-rec-price"/);
  assert.match(defaultHtml, /class="shop-card-fx"/);
  assert.match(defaultHtml, /data-upg-motion="(?:drift|sweep|orbit|pulse)"/);

  // Toggling recommendation preference persists across SaveSystem reload and hides .shop-recommendation
  save.setShowShopRecommendation(false);
  const reloadedPref = new SaveSystem();
  reloadedPref.load();
  assert.equal(reloadedPref.getShowShopRecommendation(), false);
  const hiddenRecHtml = renderProgressionShop(reloadedPref);
  assert.doesNotMatch(hiddenRecHtml, /id="shop-toggle-recommendation"/);
  assert.doesNotMatch(hiddenRecHtml, /class="shop-recommendation(?:\s|")/);

  const blessingsHtml = renderProgressionShop(save, { activeTab: 'blessings' });
  assert.match(blessingsHtml, /data-shop-tab="blessings"[^>]*aria-selected="true"/);
  assert.match(blessingsHtml, /<div class="shop-tab-panel" data-shop-panel="upgrades"\s+hidden>/);
  assert.match(blessingsHtml, /<div class="shop-tab-panel" data-shop-panel="blessings"\s*>/);
  assert.match(blessingsHtml, /class="blessings-sanctuary"/);
  assert.match(blessingsHtml, /Limited use tide charms that bend reality for a short period of time\./);
  assert.match(blessingsHtml, /data-blessing-rotation-until="/);

  const directTabHtml = renderBlessingsTab(save);
  assert.match(directTabHtml, /Temporary Blessings/);
});

test('Common lantern_wick, calm_current, and Uncommon tidal_drift_charter apply real Hook and SaveSystem bonuses', () => {
  resetStorage();
  const baseSave = new SaveSystem();
  const baseHook = new Hook();
  baseHook.applyUpgrades(baseSave);

  const buffedSave = new SaveSystem();
  const future = Date.now() + 600_000;
  buffedSave.data.buffs = { lantern_wick: future, calm_current: future, tidal_drift_charter: future };
  const buffedHook = new Hook();
  buffedHook.applyUpgrades(buffedSave);

  assert.ok(buffedHook.lanternRadius > baseHook.lanternRadius, 'lantern_wick widens lantern radius');
  assert.ok(buffedHook.reelSpeed > baseHook.reelSpeed, 'calm_current boosts reel speed');
  assert.ok(buffedHook.agility > baseHook.agility, 'calm_current boosts agility');
  assert.ok(buffedHook.knockbackResistance > baseHook.knockbackResistance, 'calm_current boosts stability');
  assert.ok(buffedSave.getCoinBonusMultiplier() > 1, 'lantern_wick increases coin multiplier');
  assert.ok(buffedSave.getXpBonusMultiplier() > 1, 'tidal_drift_charter increases XP multiplier');
});

test('Hook applies astral_confluence, chronos_prism, phantom_net, abyssal_alchemy, and ironclad_bulwark cleanly', () => {
  resetStorage();
  const save = new SaveSystem();
  save.data.level = 45;
  const future = Date.now() + 600_000;
  save.data.buffs = {
    astral_confluence: future,
    chronos_prism: future,
    phantom_net: future,
    abyssal_alchemy: future,
    ironclad_bulwark: future,
  };

  const baseSave = new SaveSystem();
  const baseHook = new Hook();
  baseHook.applyUpgrades(baseSave);

  const hook = new Hook();
  hook.applyUpgrades(save);
  assert.equal(hook.capacity, baseHook.capacity + 2);
  assert.ok(hook.reelSpeed <= EQUIPMENT_BALANCE.maxReelMultiplier);
  assert.ok(hook.agility <= EQUIPMENT_BALANCE.maxAgilityMultiplier);
  assert.ok(hook.reelSpeed > baseHook.reelSpeed);
  assert.ok(hook.agility > baseHook.agility);

  hook.cast(100, 100, 0, 100);
  const xpBefore = save.data.xp;
  const gemsBefore = save.data.gems;
  const prevRand = Math.random;
  try {
    // Low random roll guarantees 12% alchemy transmutation, 15% chronos gem strike, 45% bulwark deflect, and 0% fish loss
    Math.random = () => 0.01;

    const baseSpecies = FISH_SPECIES.find(s => !s.isMythic && !s.isGodTier && !s.isLeviathan && s.rarity === 'common') || FISH_SPECIES[0];
    const makeFish = (id, name) => {
      const f = new Fish({ ...baseSpecies, id, name }, 100, 100, { disableSpecialRolls: true });
      f.value = 100;
      f.mutation = null;
      return f;
    };

    hook.addCatch(makeFish('f1', 'Minnow'), null);
    assert.ok(save.data.xp > xpBefore, 'astral_confluence grants +15 XP on first dive catch');
    const transmuted = hook.caughtItems[0];
    assert.ok(transmuted.mutation, 'abyssal_alchemy transmutes ordinary catch mid-reel');
    assert.ok(transmuted.value > 100, 'abyssal_alchemy increases mutated sell value');

    const treasure = { id: 'chest_t', name: 'Sunken Crown', isTreasure: true, value: 500, rarity: 'rare', rarityColor: '#38bdf8', hookTo() {} };
    hook.addCatch(treasure, null);
    assert.equal(save.data.gems, gemsBefore + 1, 'chronos_prism awards +1 Starlight Gem on Treasure/Relic');

    // 2nd and 3rd fish catch triggers phantom_net Spectral Twin on 3rd fish
    hook.addCatch(makeFish('f2', 'Darter'), null);
    const countBeforeThird = hook.caughtItems.length;
    hook.addCatch(makeFish('f3', 'Guppy'), null);
    assert.equal(hook.caughtItems.length, countBeforeThird + 2, 'phantom_net adds free Spectral Twin on 3rd fish catch');
    assert.match(hook.caughtItems[hook.caughtItems.length - 1].name, /^Spectral /);

    // Deflect test with low roll
    hook.shields = 1;
    const hitDeflected = hook.takeHazardHit({ shieldCost: 2, zone: 2 }, null);
    assert.equal(hitDeflected, false);
    assert.equal(hook.shields, 1);

    // Non-deflect hazard hit test with 0 shields & chronos_prism prevents fish loss
    Math.random = () => 0.99;
    hook.hazardCooldown = 0;
    hook.shields = 0;
    hook.state = 'REELING';
    const itemsBeforeHit = hook.caughtItems.length;
    hook.takeHazardHit({ shieldCost: 2, zone: 7 }, null);
    assert.equal(hook.caughtItems.length, itemsBeforeHit, 'chronos_prism guarantees 0% catch loss on obstacle hit');
  } finally {
    Math.random = prevRand;
  }
});

test('CavernSystem and CoralReefSystem honor blessing depth & cooldown overrides', () => {
  resetStorage();
  const save = new SaveSystem();
  save.data.buffs.chronos_prism = Date.now() + 600_000;
  const world = {
    currentSeaId: 1,
    worldWidth: 1200,
    surfaceY: 220,
    pixelsPerMeter: 15,
    entities: { fish: [], treasures: [], hazards: [], flora: [], seaMonsters: [] },
    fish: [],
    treasures: [],
    hazards: [],
  };

  let cavernHits = 0;
  let reefHits = 0;
  for (let i = 0; i < 25; i++) {
    const cSys = new CavernSystem(world);
    cSys.prepare(save, 90);
    if (cSys.region) cavernHits++;
    const rSys = new CoralReefSystem(world);
    rSys.prepare(save, 90);
    if (rSys.region) reefHits++;
  }
  assert.ok(cavernHits >= 15, `expected high cavern frequency with chronos_prism, got ${cavernHits}/25`);
  assert.ok(reefHits >= 15, `expected high coral reef frequency with chronos_prism, got ${reefHits}/25`);
});

test('ten starter blessings and five spaced progression unlocks',()=>{
 assert.equal(TEMPORARY_BLESSINGS.filter(b=>b.reqLevel===1).length,10);
 assert.deepEqual(TEMPORARY_BLESSINGS.filter(b=>b.reqLevel>1).map(b=>b.reqLevel),[7,18,31,42,50]);
});
