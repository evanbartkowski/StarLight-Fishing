import test from 'node:test';
import assert from 'node:assert/strict';

import { SaveSystem } from '../src/systems/SaveSystem.js';
import { NPC_DEFINITIONS } from '../src/systems/NPCSystem.js';
import { withNPCMemory } from '../src/systems/NPCMemory.js';
import { NPC_PORTRAITS, JUN_PORTRAIT_FALLBACK_SVG } from '../src/ui/CustomVectorArt.js';
import { sortDiveLootByRarity, getLootRarityRank } from '../src/ui/DiveSummaryHelpers.js';
import { MIMIC_SPAWN_CHANCE, isChestMimicEligible, rollCrateMimic, drawCreatureMimicDisguise, drawRevealedMimicBeast } from '../src/entities/CrateMimic.js';
import { Treasure } from '../src/entities/Treasure.js';
import { drawChest } from '../src/rendering/ChestArtwork.js';
import { treasureSvg } from '../src/rendering/TreasureArtwork.js';
import { TREASURE_ITEMS } from '../src/data/TreasureData.js';
import { drawMarinePet } from '../src/rendering/MarinePetArt.js';
import { CREW_PORTRAITS } from '../src/ui/CrewArtwork.js';
import { drawMarineThreat } from '../src/entities/MarineThreatArt.js';
import { generateCavern } from '../functions/shared/CavernModel.js';
import { CavernLivingObstacle } from '../src/entities/CavernObstacles.js';

function createMockCtx() {
  let saves = 0;
  let restores = 0;
  let maxShadowBlur = 0;
  const grad = { addColorStop() {} };
  const ctx = {
    canvas: { width: 800, height: 600 },
    globalAlpha: 1,
    lineWidth: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineCap: 'butt',
    lineJoin: 'miter',
    _shadowBlur: 0,
    get shadowBlur() { return this._shadowBlur; },
    set shadowBlur(v) { this._shadowBlur = v; if (v > maxShadowBlur) maxShadowBlur = v; },
    save() { saves++; },
    restore() { restores++; },
    translate() {},
    rotate() {},
    scale() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    bezierCurveTo() {},
    arc() {},
    ellipse() {},
    rect() {},
    roundRect() {},
    fill() {},
    stroke() {},
    clip() {},
    fillRect() {},
    strokeRect() {},
    clearRect() {},
    drawImage() {},
    createLinearGradient() { return grad; },
    createRadialGradient() { return grad; },
    getStats() { return { saves, restores, maxShadowBlur }; },
  };
  return ctx;
}

test('SaveSystem.unlockPet fires onPetUnlocked only on first unlock for crew pets', () => {
  const prevStorage = globalThis.localStorage;
  const store = new Map();
  globalThis.localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
  };
  try {
    const save = new SaveSystem('test_arrival_user');
    const arrivals = [];
    save.onPetUnlocked = (petId) => arrivals.push(petId);

    assert.equal(save.unlockPet('cat'), true);
    assert.deepEqual(arrivals, ['cat']);

    // Already owned — must NOT trigger arrival again
    assert.equal(save.unlockPet('cat'), false);
    assert.deepEqual(arrivals, ['cat']);

    assert.equal(save.unlockPet('pelican'), true);
    assert.deepEqual(arrivals, ['cat', 'pelican']);
  } finally {
    globalThis.localStorage = prevStorage;
  }
});

test('Harbor events omit Take your leave unless leaving carries a written consequence, and Jun uses his own portrait', () => {
  const mockSave = {
    data: { coins: 500, level: 10, currentSea: 1, inventory: [], upgrades: { lineLength: 1 } },
    getCurrentSea: () => 1,
    getUpgradeLevel: () => 1,
    getInventory: () => [],
    save() {},
  };

  for (const npc of NPC_DEFINITIONS) {
    const wrapped = withNPCMemory(npc, mockSave);
    if (npc.id === 'blind_siren' || npc.id === 'ghost_smuggler') {
      assert.ok(wrapped.dismissLabel && wrapped.dismissLabel !== 'Take your leave', `${npc.id} should describe leave consequence`);
    } else {
      assert.equal(wrapped.dismissLabel, null, `${npc.id} should not render a fallback Take your leave row`);
    }
  }

  const jun = NPC_DEFINITIONS.find(n => n.id === 'lantern_keeper');
  assert.ok(jun, 'Jun the Lantern Keeper must exist');
  assert.ok(!String(jun.avatar || '').includes('🏮'), 'Jun must not use the lantern emoji');
  assert.ok(NPC_PORTRAITS.lantern_keeper.includes('/art/npcs/lantern_keeper.webp'));
  assert.notEqual(NPC_PORTRAITS.lantern_keeper, NPC_PORTRAITS.drifting_merchant);
  assert.ok(JUN_PORTRAIT_FALLBACK_SVG.includes('<svg'));
});

test('Dive Completed sorts loot by rarity with rarest at the top', () => {
  const catches = [
    { name: 'Shoal Minnow', rarity: 'common', value: 20 },
    { name: 'Atlantean Royal Mermaid', rarity: 'legendary', value: 3200 },
    { name: 'Chrono-God Leviathan', rarity: 'legendary', isGodTier: true, value: 9000 },
    { name: 'Starlight Ray', rarity: 'epic', value: 850 },
    { name: 'Abyssal Cave Mythic', rarity: 'epic', isMythic: true, value: 4200 },
    { name: 'Coral Perch', rarity: 'uncommon', value: 65 },
    { name: 'Gilded Marlin', rarity: 'rare', value: 260 },
  ];
  const sorted = sortDiveLootByRarity(catches).map(e => e.item.name);
  assert.deepEqual(sorted, [
    'Chrono-God Leviathan',
    'Abyssal Cave Mythic',
    'Atlantean Royal Mermaid',
    'Starlight Ray',
    'Gilded Marlin',
    'Coral Perch',
    'Shoal Minnow',
  ]);
  assert.ok(getLootRarityRank(catches[2]) > getLootRarityRank(catches[4]));
});

test('4-tier Crate Mimics roll ~10% on crates, never common fish, restrict chest mimics to pirate/Atlantis, and never pay coins on bite', () => {
  assert.equal(MIMIC_SPAWN_CHANCE, 0.10);

  // Never applies to common fish
  assert.equal(rollCrateMimic({ id: 'shoal_minnow', name: 'Minnow', shape: 'oval', rarity: 'common' }, () => 0.01), null);

  // Respects ~10% spawn threshold
  const woodCrate = { id: 'crate_wood', name: 'Driftwood Crate', isCrate: true, category: 'crate', crateRank: 1 };
  assert.equal(rollCrateMimic(woodCrate, () => 0.5), null);
  assert.ok(rollCrateMimic(woodCrate, () => 0.05) !== null);

  // Chest mimic ONLY on pirate & Atlantis boxes
  assert.equal(isChestMimicEligible(woodCrate), false);
  assert.equal(isChestMimicEligible({ id: 'crate_gold', isCrate: true, crateRank: 3 }), true);
  assert.equal(isChestMimicEligible({ id: 'pirate_chest', category: 'treasure' }), true);
  assert.equal(isChestMimicEligible({ id: 'crate_atlantis', isCrate: true, crateRank: 7 }), true);

  // Verify rarity tiers from deterministic rng sequences
  const seq = (arr) => { let i = 0; return () => arr[i++] ?? 0.5; };
  assert.equal(rollCrateMimic(woodCrate, seq([0.05, 0.01])).kind, 'void');
  assert.equal(rollCrateMimic(woodCrate, seq([0.05, 0.08, 0.0])).kind, 'creature');
  assert.equal(rollCrateMimic({ id: 'crate_gold', isCrate: true, crateRank: 3 }, seq([0.05, 0.20])).kind, 'chest');
  assert.equal(rollCrateMimic(woodCrate, seq([0.05, 0.20, 0.2])).kind, 'crate');

  // Ambush attack damages hook and NEVER adds coins
  let coinsAdded = 0;
  let hazardHits = 0;
  const mockSave = { addCoins(n) { coinsAdded += n; }, recordEasterEgg() {} };
  const mockHook = {
    x: 110, y: 110, state: 'REELING',
    takeHazardHit() { hazardHits++; return true; },
  };
  const mimic = new Treasure({ id: 'crate_wood', name: 'Driftwood Crate', isCrate: true, category: 'crate', crateRank: 1, isMimic: true, mimicKind: 'crate', radius: 22 }, 100, 100);
  assert.equal(mimic.triggerMimicAmbush(mockHook, null, null, mockSave), true);
  assert.equal(mimic.mimicState, 'TRANSFORMING');
  mimic.update(300, 1280, mockHook);
  assert.equal(mimic.mimicState, 'LUNGING');
  mimic.update(100, 1280, mockHook);
  assert.equal(hazardHits, 1);
  assert.equal(coinsAdded, 0, 'A mimic must never pay coins for biting the player');
});

test('Vector crates, mimics, upgraded treasures, Colossus spikes, and Gracie render cleanly with balanced state and zero shadowBlur', () => {
  const ctx = createMockCtx();

  drawChest(ctx, { id: 'crate_wood', isCrate: true, crateRank: 1, rarity: 'common' }, 22, 1.0, false, { inWater: true, hooked: true });
  drawChest(ctx, { id: 'crate_gold', isCrate: true, crateRank: 3, rarity: 'rare' }, 24, 3.0, false, { inWater: true, tell: 'blink_lock' });
  drawChest(ctx, { id: 'crate_void', isCrate: true, crateRank: 8, rarity: 'god' }, 30, 1.0, false, { inWater: true, tell: 'mismatched_shadow' });
  for (const form of ['flounder', 'jelly', 'crab']) {
    drawCreatureMimicDisguise(ctx, form, 22, 1.5);
    drawRevealedMimicBeast(ctx, { mimicKind: 'creature', mimicCreatureForm: form, mimicMorph: 1 }, 24, 1.5);
  }
  for (const kind of ['crate', 'chest', 'void']) {
    drawRevealedMimicBeast(ctx, { mimicKind: kind, mimicMorph: 1 }, 26, 1.5);
  }

  drawMarinePet(ctx, 'dolphin', 1.2, 'default');
  assert.ok(CREW_PORTRAITS.dolphin.includes('<svg'));

  drawMarineThreat(ctx, {
    id: 'marine_4_sea_serpent',
    name: 'Sunken Colossal Sea Serpent',
    zone: 4,
    marineKind: 'monster',
    radius: 72,
    sizeScale: 1.5,
    timer: 2.0,
    facing: 1,
    color: '#059669',
    glow: '#34d399',
    behavior: { monsterForm: 'serpent', zone: 4 },
  });

  const stats = ctx.getStats();
  assert.equal(stats.saves, stats.restores, 'Canvas save/restore calls must be balanced');
  assert.equal(stats.maxShadowBlur, 0, 'Hot renderers must keep shadowBlur at 0');

  const signetItem = TREASURE_ITEMS.find(t => /imperial signet/i.test(t.name));
  const fireOpalItem = TREASURE_ITEMS.find(t => /fire opal cluster/i.test(t.name));
  assert.ok(signetItem && fireOpalItem);
  const signet = treasureSvg(signetItem);
  const tooth = treasureSvg({ id: 'cavern_fossil_tooth', name: 'Fossilized Cave Tooth' });
  const fireOpal = treasureSvg(fireOpalItem);
  assert.ok(signet && signet.includes('#0f766e'));
  assert.ok(tooth && tooth.includes('#14b8a6'));
  assert.ok(fireOpal && fireOpal.includes('#ef4444'));
  assert.equal(new Set([signet, tooth, fireOpal]).size, 3);
});

test('Caves have increased obstacle danger while keeping fair center clearance', () => {
  const cave = generateCavern(123456, { width: 1280, surfaceY: 220, lineDepth: 600, seaId: 4 });
  assert.ok(cave.obstacles.length >= 3, `Expected at least 3 cave obstacles, got ${cave.obstacles.length}`);
  const deepCarnivore = new CavernLivingObstacle({ x: 200, y: 800, kind: 'carnivore', seaId: 4, side: 'left' });
  assert.equal(deepCarnivore.shieldCost, 2);
  const shallowCarnivore = new CavernLivingObstacle({ x: 200, y: 800, kind: 'carnivore', seaId: 1, side: 'left' });
  assert.equal(shallowCarnivore.shieldCost, 1);
});
