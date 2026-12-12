import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: k => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: k => storage.delete(k),
};

const {
  REALM_PROGRESSION,
  ECONOMY_BALANCE,
  XP_BALANCE,
  RARITY_BALANCE,
  EQUIPMENT_BALANCE,
  computeDepthRewardMultiplier,
  computeCatchSpecialMultiplier,
  computeEffectiveSellMultiplier,
  computeEffectiveXpMultiplier,
  computeEffectiveLuckBoost,
  computeEffectiveShinyChance,
  normalizeBandRarityWeights,
  computeCollisionFishLossChance,
} = await import('../src/data/BalanceConfig.js');
const { UPGRADE_DEFINITIONS: clientUpgrades } = await import('../src/data/UpgradesData.js');
const { UPGRADE_DEFINITIONS: serverUpgrades } = await import('../functions/shared/UpgradesData.js');
const { FANTASY_SEAS } = await import('../src/entities/SeasData.js');
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { Hook } = await import('../src/entities/Hook.js');
const { Hazard } = await import('../src/entities/Hazard.js');
const { OceanWorld } = await import('../src/world/OceanWorld.js');
const { drawNaturalHazard, getRealmHazardTheme } = await import('../src/entities/NaturalHazardArt.js');
const { CavernLivingObstacle } = await import('../src/entities/CavernObstacles.js');
const { soundManager } = await import('../src/audio/SoundManager.js');

soundManager.initialized = true;
soundManager.muted = true;

function makeTrackingCtx() {
  let saveDepth = 0;
  let drawCalls = 0;
  let shadowBlurMax = 0;
  let setLineDashCalls = 0;
  const arcCalls = [];
  const curveCalls = [];
  const state = { globalAlpha: 1, shadowBlur: 0, lineWidth: 1 };
  const ctx = new Proxy(state, {
    get(target, prop) {
      if (prop === '_stats') return { saveDepth, drawCalls, shadowBlurMax, setLineDashCalls, arcCalls, curveCalls };
      if (prop in target) return target[prop];
      if (prop === 'canvas') return { width: 1280, height: 720 };
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
        return (...args) => {
          for (const a of args) assert.ok(Number.isFinite(a), `${String(prop)} received non-finite arg: ${a}`);
          return { addColorStop: () => {} };
        };
      }
      return (...args) => {
        drawCalls++;
        if (prop === 'save') saveDepth++;
        if (prop === 'restore') saveDepth--;
        if (prop === 'setLineDash') setLineDashCalls++;
        if (prop === 'arc') arcCalls.push(args);
        if (prop === 'quadraticCurveTo' || prop === 'bezierCurveTo') curveCalls.push(prop);
        for (const a of args) {
          if (typeof a === 'number') {
            assert.ok(Number.isFinite(a), `${String(prop)} received non-finite number: ${a}`);
          }
        }
      };
    },
    set(target, prop, value) {
      if (prop === 'shadowBlur' && typeof value === 'number') {
        shadowBlurMax = Math.max(shadowBlurMax, value);
      }
      target[prop] = value;
      return true;
    },
  });
  return ctx;
}

test('client and server UpgradesData remain synchronized with preserved tier counts and bounded caps', () => {
  const expectedTierCounts = {
    lineLength: 12,
    hookCapacity: 12,
    reelPower: 11,
    highTensionLine: 9,
    hookAgility: 9,
    fishingRod: 11,
    boatVessel: 9,
    lureLuck: 9,
    lineArmor: 8,
  };
  for (const [key, count] of Object.entries(expectedTierCounts)) {
    assert.equal(clientUpgrades[key].tiers.length, count, `${key} tier count preserved for existing saves`);
    assert.equal(serverUpgrades[key].tiers.length, count, `server ${key} tier count matches`);
    for (let i = 0; i < count; i++) {
      assert.equal(clientUpgrades[key].tiers[i].cost, serverUpgrades[key].tiers[i].cost, `${key}[${i}].cost synced`);
      assert.equal(clientUpgrades[key].tiers[i].reqLevel, serverUpgrades[key].tiers[i].reqLevel, `${key}[${i}].reqLevel synced`);
    }
  }
  assert.ok(clientUpgrades.fishingRod.tiers.at(-1).sellBonus <= 1.0, 'max rod sellBonus bounded <= +100%');
  assert.ok(clientUpgrades.boatVessel.tiers.at(-1).xpBonus <= 0.80, 'max boat xpBonus bounded <= +80%');
  assert.ok(clientUpgrades.lureLuck.tiers.at(-1).rareBoost <= 2.55, 'max lure rareBoost bounded <= 2.55x');
  assert.ok(clientUpgrades.lureLuck.tiers.at(-1).shinyChance <= 0.016, 'max lure base shiny bounded <= 1.6%');
  assert.ok(clientUpgrades.lineArmor.tiers.at(-1).shields <= 5, 'max armor shields bounded <= 5');
  assert.ok(clientUpgrades.reelPower.tiers.at(-1).multiplier <= 3.0, 'max reelPower bounded <= 3.0x');
  assert.ok(clientUpgrades.hookAgility.tiers.at(-1).speedMult <= 2.2, 'max hookAgility bounded <= 2.2x');
  assert.ok(clientUpgrades.hookCapacity.tiers.at(-1).capacity <= 25, 'max hookCapacity bounded <= 25');
});

test('gold economy prevents multiplicative stacking runaway while preserving standalone bonuses', () => {
  // Standalone bonuses stay exact
  assert.equal(computeEffectiveSellMultiplier(1, 2.0, 1), 2.0);
  assert.equal(computeEffectiveSellMultiplier(1, 1.04, 1), 1.04);
  assert.equal(computeEffectiveSellMultiplier(1, 1, 1.5), 1.5);

  // Full late-game stack compresses smoothly well below naive multiplicative product (7.7x)
  const stacked = computeEffectiveSellMultiplier(1.95, 2.07, 1.5);
  assert.ok(stacked > 2.8 && stacked < ECONOMY_BALANCE.saleBonusCeiling, `stacked sell mult (${stacked}) must stay bounded`);

  // Depth reward grows meaningfully without exploding to 20x
  assert.equal(computeDepthRewardMultiplier(0), 1);
  assert.ok(computeDepthRewardMultiplier(1800) > computeDepthRewardMultiplier(900) * 2);
  assert.ok(computeDepthRewardMultiplier(3000) < 6.0, '3000m depth multiplier stays below 6x');

  // Catch special multiplier compresses extreme trait+mutation combos
  const megaTrait = computeCatchSpecialMultiplier(1.8 * 1.5 * 2 * 2 * 4);
  assert.ok(megaTrait < ECONOMY_BALANCE.catchSpecialCeiling, 'mega catch special mult compressed');

  // Smooth realm charter fees (Sea 7 is meaningful ~1.15M, not 3M spike)
  assert.deepEqual(FANTASY_SEAS.map(s => s.gates.unlockFee), [0, 4000, 18000, 55000, 165000, 450000, 1150000]);
  assert.equal(REALM_PROGRESSION[7].unlockFee, 1150000);
});

test('boatVessel XP bonus is applied and stacked XP bonuses obey diminishing returns', () => {
  storage.clear();
  const save = new SaveSystem();
  save.data = save.getDefaultData();
  assert.equal(save.getXpBonusMultiplier(), 1);

  save.setUpgradeLevel('boatVessel', 4); // +33% XP
  assert.ok(Math.abs(save.getXpBonusMultiplier() - 1.33) < 0.001, 'boatVessel XP bonus must apply');

  save.setUpgradeLevel('boatVessel', 8); // +75% XP
  save.addBuff('xpSurge', 120000);
  const maxXpMult = save.getXpBonusMultiplier();
  assert.ok(maxXpMult > 2.2 && maxXpMult < XP_BALANCE.xpBonusCeiling, `stacked XP mult (${maxXpMult}) bounded cleanly`);

  // Level XP requirements climb strictly monotonically
  for (let l = 1; l < 100; l++) {
    assert.ok(save.getXpRequired(l + 1) > save.getXpRequired(l), `XP req must rise at Lv ${l}`);
  }
});

test('rarity probabilities normalize cleanly, prevent inversion, and cap shiny scaling', () => {
  const candidates = [
    { item: { id: 'c1', rarity: 'common' } },
    { item: { id: 'u1', rarity: 'uncommon' } },
    { item: { id: 'r1', rarity: 'rare' } },
    { item: { id: 'e1', rarity: 'epic' } },
    { item: { id: 'l1', rarity: 'legendary' } },
  ];
  // Even under absurdly inflated raw rare/epic/legendary weights, normalization protects Common+Uncommon >= 50%
  const raw = [0.1, 0.1, 25, 12, 5];
  for (const depth of [50, 800, 2400]) {
    const probs = normalizeBandRarityWeights(candidates, raw, depth);
    const sum = probs.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1) < 1e-6, `band probabilities must sum to 1 at ${depth}m (got ${sum})`);
    assert.ok(probs.every(p => Number.isFinite(p) && p >= 0), 'all probabilities finite and non-negative');
    const baseShare = probs[0] + probs[1];
    assert.ok(baseShare >= 0.49, `common+uncommon share (${baseShare}) must prevent rarity inversion at ${depth}m`);
  }

  // Diminishing luck & shiny caps
  const maxLuck = computeEffectiveLuckBoost(2.5, { weatherMult: 1.5, buffMult: 1.68, endgameLuck: 1.1, ecologyRarity: 1.45, companionBonus: 0.08, tier: 'rare' });
  assert.ok(maxLuck <= RARITY_BALANCE.rareEpicLuckCap);
  const lowShiny = computeEffectiveShinyChance(0.002, 0, 1);
  const maxShiny = computeEffectiveShinyChance(0.015, 0.0875, 1.25);
  assert.ok(maxShiny > lowShiny * 4, 'top lure clearly raises shiny chance over starter');
  assert.ok(maxShiny <= RARITY_BALANCE.shinyHardCap, 'shiny chance stays strictly below hard cap');
});

test('equipment scaling caps, clean-streak shield recharge, progressive collision loss, and navigable hazard corridors', () => {
  storage.clear();
  const save = new SaveSystem();
  save.data = save.getDefaultData();
  save.data.upgrades.reelPower = 10;
  save.data.upgrades.hookAgility = 8;
  save.data.upgrades.lineArmor = 7;
  save.data.upgrades.hookCapacity = 11;
  save.data.zonePerks = { shallows_mastery: true, aether_levitation: true };
  save.companion = { getBonus: () => 0.10 };

  const hook = new Hook();
  hook.applyUpgrades(save);
  assert.ok(hook.reelSpeed <= EQUIPMENT_BALANCE.maxReelMultiplier, 'reelSpeed capped cleanly');
  assert.ok(hook.agility <= EQUIPMENT_BALANCE.maxAgilityMultiplier, 'agility capped cleanly');
  assert.equal(hook.initialShields, 5);
  assert.equal(hook.capacity, 24);

  // Clean-streak shield recharge rewards skilled evasion (6 clean catches restores 1 shield)
  hook.reset(400, 220);
  hook.shields = 3;
  for (let i = 0; i < 6; i++) {
    hook.addCatch({ id: `f_${i}`, speciesId: `f_${i}`, name: 'Fish', hookTo() {} });
  }
  assert.equal(hook.shields, 4, '6 clean catches restores 1 depleted shield on Tier 4+ armor');

  // Collision penalty scales with realm & depth while keeping Sea 1 shallow at 0.50
  assert.equal(computeCollisionFishLossChance(1, 50, 1), 0.50);
  assert.ok(computeCollisionFishLossChance(7, 2400, 1) > 0.70 && computeCollisionFishLossChance(7, 2400, 1) <= 0.78);
  assert.equal(computeCollisionFishLossChance(1, 50, 2), 1.0);

  // Navigable corridor guard guarantees no horizontal wall of static hazards seals a depth slice
  const world = new OceanWorld({ width: 1000, height: 800 });
  world.currentSeaId = 6;
  world.entities.hazards = [];
  for (let x = 60; x <= 940; x += 65) {
    world.entities.hazards.push(new Hazard({ id: 'wall_rock', naturalKind: 'boulder', zone: 6, radius: 48, sizeScale: 1 }, x, world.surfaceY + 400));
  }
  world._enforceHazardFairSpacing();
  const spans = world.entities.hazards
    .map(h => [Math.max(24, h.x - (h.radius + 18)), Math.min(976, h.x + (h.radius + 18))])
    .sort((a, b) => a[0] - b[0]);
  let cursor = 24, maxGap = 0;
  for (const [a, b] of spans) {
    if (a > cursor) maxGap = Math.max(maxGap, a - cursor);
    cursor = Math.max(cursor, b);
  }
  maxGap = Math.max(maxGap, 976 - cursor);
  assert.ok(maxGap >= EQUIPMENT_BALANCE.navigableCorridorMinPx, `must leave >=175px corridor (got ${maxGap}px)`);
});

test('all 7 NaturalHazardArt obstacles render across all 7 realms with zero shadowBlur and balanced canvas state', () => {
  const kinds = ['stalactite', 'starglass', 'boulder', 'log', 'plant', 'probe', 'diver'];
  for (let seaId = 1; seaId <= 7; seaId++) {
    const theme = getRealmHazardTheme(seaId);
    assert.ok(theme && theme.rockLight && theme.crystalMid, `realm ${seaId} has hazard theme`);
    for (const kind of kinds) {
      const ctx = makeTrackingCtx();
      drawNaturalHazard(ctx, kind, 28, 2.35, seaId % 3, seaId, {
        motion: kind === 'stalactite' || kind === 'starglass' ? 'falling' : null,
        telegraph: kind === 'stalactite' ? 0.6 : 0,
        fallSpin: 0.25,
        beamSweep: 0.15,
      });
      const stats = ctx._stats;
      assert.equal(stats.saveDepth, 0, `${kind} in realm ${seaId} must balance save/restore`);
      assert.equal(stats.shadowBlurMax, 0, `${kind} in realm ${seaId} must avoid shadowBlur bottlenecks`);
      assert.ok(stats.drawCalls >= 15, `${kind} in realm ${seaId} must render rich multi-layered geometry (got ${stats.drawCalls})`);
    }
  }
  // Attached ceiling stalactite mode also renders cleanly
  const attachedCtx = makeTrackingCtx();
  drawNaturalHazard(attachedCtx, 'stalactite', 24, 1.0, 2, 4, { attached: true });
  assert.equal(attachedCtx._stats.saveDepth, 0);
  assert.ok(attachedCtx._stats.drawCalls >= 15);
});

test('all 6 CavernLivingObstacle creatures render with organic art, no mine face-eyes, and no dashed carnivore line', () => {
  const kinds = ['crab', 'jellyfish', 'lurker', 'urchin_mine', 'stalker_worm', 'carnivore'];
  for (let seaId = 1; seaId <= 7; seaId++) {
    for (const kind of kinds) {
      const obs = new CavernLivingObstacle({ kind, x: 180, y: 600, side: seaId % 2 ? 'left' : 'right', seaId, phase: 0.7 });
      if (kind === 'carnivore') {
        obs.vinePhase = 'windup';
        obs.strikeX = 260;
        obs.strikeY = 610;
        obs.projectiles = [{ x: 220, y: 605, vx: 120, vy: 15, rot: 1.2, life: 1, radius: 9 }];
      }
      if (kind === 'urchin_mine') {
        obs.alert = 0.85;
        obs.mineArmLevel = 0.85;
      }
      if (kind === 'stalker_worm') {
        obs.alert = 0.9;
        obs.wormExtend = 0.95;
      }
      const ctx = makeTrackingCtx();
      obs.render(ctx, 200);
      const stats = ctx._stats;
      assert.equal(stats.saveDepth, 0, `${kind} in sea ${seaId} must balance save/restore`);
      assert.ok(stats.drawCalls >= 18, `${kind} in sea ${seaId} must render detailed anatomy (got ${stats.drawCalls})`);

      if (kind === 'carnivore') {
        assert.equal(stats.setLineDashCalls, 0, 'carnivore windup must use organic pollen/coil telegraph, never setLineDash');
      }
      if (kind === 'urchin_mine') {
        const faceEyes = stats.arcCalls.filter(([x, y, r]) => Math.abs(x - 3) < 0.2 && Math.abs(Math.abs(y) - 3) < 0.2 && r <= 3);
        assert.equal(faceEyes.length, 0, 'urchin_mine must have zero face-like yellow eye dots');
      }
      if (kind === 'stalker_worm') {
        assert.ok(stats.curveCalls.length >= 6, 'stalker_worm must render continuous articulated curved spine body');
      }
    }
  }
});

test('falling stalactite and starglass hazards fall slowly continuously from offscreen and expire forever offscreen below', () => {
  const haz = new Hazard({ id: 'falling_stalactite', naturalKind: 'stalactite', motion: 'falling', zone: 2, radius: 28 }, 400, 1200);
  // Falls immediately even before entering the screen, and strictly slower than fishing line descent (~126-264 px/s)
  const y0 = haz.y;
  haz.update(1000, 1200, null, { cameraY: 2000, viewportHeight: 800, maxWorldY: 50000 });
  const speedPerSec = haz.y - y0;
  assert.ok(speedPerSec >= 40 && speedPerSec <= 65, `fall speed ${speedPerSec}px/s must be slow (<126px/s min descent)`);
  assert.equal(haz.fallTelegraph, 0);
  assert.ok(Math.abs(haz.fallSpin) > 0.1, 'rotates smoothly while falling');

  // Enters visible screen, continues downward without ever resetting back to homeY
  haz.update(100, 1200, null, { cameraY: 800, viewportHeight: 800, maxWorldY: 50000 });
  assert.equal(haz._hasEnteredScreen, true);
  assert.equal(Boolean(haz.expired), false);
  const midY = haz.y;
  for (let i = 0; i < 40; i++) haz.update(100, 1200, null, { cameraY: 800, viewportHeight: 800, maxWorldY: 50000 });
  assert.ok(haz.y > midY + 150, 'keeps falling downward smoothly without respawning at homeY');

  // Once off-screen below, permanently expires and disappears
  haz.update(100, 1200, null, { cameraY: -500, viewportHeight: 700, maxWorldY: 50000 });
  assert.equal(haz.expired, true, 'must permanently expire once off-screen below');
  assert.equal(haz.intersectsHook(haz.x, haz.y, 12), false, 'expired hazards never collide');
});
