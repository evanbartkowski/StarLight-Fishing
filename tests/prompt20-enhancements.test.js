import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const storage = new Map();
globalThis.localStorage = {
  getItem: k => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: k => storage.delete(k),
};

const { hasDistinctiveFishShadow } = await import('../src/rendering/CreatureRadiance.js');
const { FISH_SPECIES } = await import('../src/data/FishData.js');
const { InteractiveFlora, FLORA_TYPES } = await import('../src/entities/InteractiveFlora.js');
const { Hazard } = await import('../src/entities/Hazard.js');
const { CavernArtwork } = await import('../src/rendering/CavernArtwork.js');
const { generateCavern } = await import('../functions/shared/CavernModel.js');
const { FANTASY_SEAS } = await import('../src/entities/SeasData.js');
const { ZONE_ALMANAC_DATA } = await import('../src/data/almanac.config.js');
const { SANCTUARY_REALMS } = await import('../functions/shared/SanctuaryCatalog.js');
const { UPGRADE_DEFINITIONS: clientUpgrades } = await import('../src/data/UpgradesData.js');
const { UPGRADE_DEFINITIONS: serverUpgrades } = await import('../functions/shared/UpgradesData.js');
const { TrapSystem } = await import('../src/systems/TrapSystem.js');
const { settingsView } = await import('../src/ui/SettingsView.js');
const { isEditableEventTarget } = await import('../src/ui/FullscreenController.js');
const { ShipsCat, PerchingPelican } = await import('../src/entities/BoatCompanions.js');
const { discoveryDelay, makeDiscovery, settleDiscovery } = await import('../functions/shared/CompanionLife.js');
const { IDLE_TOOLTIPS } = await import('../src/data/IdleTooltips.js');

function spyCtx() {
  let depth = 0;
  const ops = [];
  const grad = { addColorStop() {} };
  const target = {
    globalAlpha: 1,
    shadowBlur: 0,
    save() { depth++; ops.push(['save']); },
    restore() { depth--; ops.push(['restore']); },
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    setLineDash() {},
  };
  const ctx = new Proxy(target, {
    get(obj, key) {
      if (key in obj) return obj[key];
      return (...args) => ops.push([String(key), ...args]);
    },
    set(obj, key, val) { obj[key] = val; return true; },
  });
  return { ctx, ops, getDepth: () => depth };
}

test('Cloudkissed fish omit dark drop shadows and Aether Wisp Guppy swims calmly', () => {
  assert.equal(hasDistinctiveFishShadow({ isCloudkissed: true, species: {} }), false);
  assert.equal(hasDistinctiveFishShadow({ isLegendary: true, species: {} }), true);
  const guppy = FISH_SPECIES.find(f => f.id === 'aether_wisp_guppy');
  assert.ok(guppy, 'aether_wisp_guppy must exist');
  assert.ok(guppy.swimSpeed <= 1.1 && guppy.wiggleSpeed <= 6.5, 'aether_wisp_guppy must swim calmly');
});

test('Aetherial Siphonophore Web has no bottom half-ellipse, Skyroot Tangle has no 2 orbiting circles, and CavernArtwork omits doorway portal', () => {
  // 1. Aetherial Siphonophore Web (Sea 5): silt drawRootedBase removed
  const floraSrc = fs.readFileSync('src/entities/InteractiveFlora.js', 'utf8');
  const siphBlock = floraSrc.slice(floraSrc.indexOf('function drawAetherSiphonophore'), floraSrc.indexOf('function drawMagmaVentWeed'));
  assert.ok(siphBlock.length > 100 && !siphBlock.includes('drawRootedBase(ctx'), 'Aether Siphonophore must not draw half-ellipse silt base');
  const flora = new InteractiveFlora(FLORA_TYPES[5], 300, 600);
  const recFlora = spyCtx();
  flora.render(recFlora.ctx, 100);
  assert.equal(recFlora.getDepth(), 0);

  // 2. Skyroot Tangle (Sea 5 cloud variant 2): no 2 floating cloud circles around obelisk
  const skyroot = new Hazard({ id: 'realm_5_hazard_2', name: 'Skyroot Tangle', zone: 5, realmStyle: 'cloud', variant: 2, radius: 30 }, 400, 500);
  const recSky = spyCtx();
  skyroot.render(recSky.ctx, 100);
  assert.equal(recSky.getDepth(), 0);
  const skyMainBodyArcs = recSky.ops.slice(18).filter(op => op[0] === 'arc');
  assert.equal(skyMainBodyArcs.length, 0, 'Skyroot Tangle must not draw circling puff circles');

  // 3. CavernArtwork: no dark doorway portal shape near entrance
  const cave = generateCavern(21, { width: 1000, surfaceY: 220, lineDepth: 300 });
  const art = new CavernArtwork(cave);
  const caveSrc = fs.readFileSync('src/rendering/CavernArtwork.js', 'utf8');
  assert.ok(!caveSrc.includes('quadraticCurveTo(ex-67,top+115'), 'Cavern entrance doorway portal must be removed');
  const recCave = spyCtx();
  art.render(recCave.ctx, cave.topY - 40, 800, 1.5);
  assert.equal(recCave.getDepth(), 0);
});

test('Luminara Abyss is renamed to Stellara Expanse and realm art matches across Treasure Chart and Field Journal', () => {
  assert.equal(FANTASY_SEAS.find(s => s.id === 2)?.name, 'Stellara Expanse');
  assert.equal(ZONE_ALMANAC_DATA.sea_2?.name, 'Stellara Expanse');
  assert.equal(SANCTUARY_REALMS[2]?.name, 'Stellara Expanse');
  const minimapSrc = fs.readFileSync('src/ui/MinimapUI.js', 'utf8');
  const uiSrc = fs.readFileSync('src/ui/UIManager.js', 'utf8');
  assert.ok(minimapSrc.includes('REALM_ART[sea.id]') && minimapSrc.includes('chart-medallion-clip'));
  assert.ok(uiSrc.includes('REALM_ART[sea.id]') && uiSrc.includes('REALM_ART[zoneNum]'));
});

test('Settings Memories, Fullscreen toggle, editable-input guard, and Idle Tooltip work properly', () => {
  const html = settingsView({
    settings: { musicVolume: 0.5, sfxVolume: 0.7, alwaysAskOnCatch: true, hideVoyageObjective: false, showHoverNames: true },
    guest: true,
    profile: '',
    cloudStatus: '',
    cloudPending: false,
    cloudSession: false,
    seenEndgame: true,
    dailyStatus: { available: false, claimed: false },
    fullscreenActive: false,
  });
  assert.ok(html.includes('<h3>End Game Credits</h3>'), 'Settings Memories uses End Game Credits title');
  assert.ok(!html.includes('Abyss epilogue'), 'Legacy Abyss epilogue label replaced');
  assert.ok(html.includes('id="setting-fullscreen"'), 'Settings includes fullscreen toggle');
  assert.ok(isEditableEventTarget({ tagName: 'INPUT' }));
  assert.ok(isEditableEventTarget({ tagName: 'TEXTAREA' }));
  assert.ok(isEditableEventTarget({ isContentEditable: true, tagName: 'DIV' }));
  assert.equal(isEditableEventTarget({ tagName: 'CANVAS' }), false);
  assert.ok(IDLE_TOOLTIPS.some(t => /Press F/i.test(t.text)), 'Idle tooltips include F fullscreen hint');
});

test('seabedTrapBait upgrade is synced on client/server and TrapSystem unlocks higher-tier traps, crates, and gems', () => {
  assert.ok(clientUpgrades.seabedTrapBait && serverUpgrades.seabedTrapBait);
  assert.deepEqual(clientUpgrades.seabedTrapBait.tiers, serverUpgrades.seabedTrapBait.tiers);

  const save = {
    data: { traps: { items: [] }, inventory: [], coins: 0, gems: 0, xp: 0, unlockedSeas: [1], upgrades: { seabedTraps: 3, seabedTrapBait: 5, tackleBox: 5 }, stats: {}, skeletons: {} },
    getUpgradeLevel: k => save.data.upgrades[k] || 0,
    save() {},
    addCoins(n) { save.data.coins += n; },
    addGems(n) { save.data.gems += n; },
    addXp(n) { save.data.xp += n; },
    isInventoryFull: () => false,
    addItemToInventory(item) { save.data.inventory.push(item); return item; },
    awardSkeletonPiece() {},
  };
  const traps = new TrapSystem(save);
  const rolledIds = new Set();
  for (let i = 0; i < 120; i++) rolledIds.add(traps.rollTrapLoot().id);
  assert.ok(rolledIds.has('ancient_golden_idol') || rolledIds.has('trap_crate_abyssal') || rolledIds.has('trap_astral_gem_cluster'), 'Tier 5 bait rolls high-tier catches/crates/gems');

  save.data.traps.items = [
    { id: 'trap_astral_gem_cluster', name: 'Dual Starlight Gem Geode', type: 'gem', gems: 2, xp: 250 },
    { id: 'trap_crate_abyssal', name: 'Abyssal Leviathan Coffer', type: 'crate', crateRank: 4, xp: 300 },
  ];
  const harvested = traps.harvest();
  assert.equal(harvested.gems, 2);
  assert.equal(harvested.crates, 1);
  assert.equal(save.data.gems, 2);
  assert.equal(save.data.inventory[0]?.crateRank, 4);
});

test('Companion rewards scale with level, randomize intervals, and expand pool with treasures, crates, and gems', () => {
  const lowDelay = discoveryDelay(1, 0.0);
  const highDelay = discoveryDelay(1, 0.99);
  assert.ok(lowDelay >= 16 * 60000 && highDelay <= 30 * 60000 && highDelay > lowDelay);

  const dLow = makeDiscovery('fox_aurora', 1, 0.92, 35, 1);
  const dHigh = makeDiscovery('fox_aurora', 1, 0.92, 65, 6);
  assert.ok(dHigh.coins > dLow.coins * 3, 'Lifelong companion gold reward scales sharply with level & realm');

  const gemReward = makeDiscovery('fox_aurora', 2, 0.05, 55, 5);
  assert.equal(gemReward.kind, 'gem_cache');
  assert.ok(gemReward.gems >= 2);
  const settled = settleDiscovery({ level: 55, xp: 0, coins: 0, gems: 1, upgrades: {}, inventory: [], stats: {}, pets: {} }, gemReward, 0);
  assert.equal(settled.gems, 1 + gemReward.gems);

  // ShipsCat gifts wait 2-4 dawns and scale with level
  const cat = new ShipsCat();
  cat.checkMorningGift('DAWN', 1, 45, [1, 2, 3, 4]);
  assert.equal(cat.hasMorningGift, true);
  assert.ok(cat.pendingGift.value >= 500, 'High-level cat gift scales cleanly above starter values');
  cat.collectGift();
  cat.checkMorningGift('DAWN', 2, 45, [1, 2, 3, 4]);
  assert.equal(cat.hasMorningGift, false, 'Cat does not gift every single dawn consecutively');

  // Pelican scales value & randomizes longer dive delay
  const pel = new PerchingPelican();
  pel.trust = 100;
  assert.ok(pel.nextDiveDelay >= 280);
  const pelGift = pel.update((pel.nextDiveDelay + 5) * 1000, 40, [1, 2, 3]);
  if (pelGift) assert.ok(pelGift.value >= 500);
});

test('Realm completion cutscene renders lively sky elements and pulsing title/perk glow CSS', () => {
  const sceneSrc = fs.readFileSync('src/rendering/RealmCinematicScene.js', 'utf8');
  const cssSrc = fs.readFileSync('src/ui/RealmCinematic.css', 'utf8');
  assert.ok(sceneSrc.includes('this.skyClouds') && sceneSrc.includes('this.meteors') && sceneSrc.includes('point.drift'));
  assert.ok(cssSrc.includes('@keyframes realm-name-glow') && cssSrc.includes('@keyframes realm-perk-glow') && cssSrc.includes('@keyframes realm-seal-glow'));
});
