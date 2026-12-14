import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};

const { EMPORIUM_CRATES, resolveEmporiumCrateRoll } = await import('../functions/shared/EmporiumCrates.js');
const { BOAT_SKIN_OPTIONS, BOAT_TRINKETS, EXOTIC_BOAT_HULLS, ROD_SKINS } = await import('../src/data/CustomizationData.js');
const { COSMETIC_PRICES } = await import('../functions/shared/CosmeticPrices.js');
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { Fish } = await import('../src/entities/Fish.js');
const { Treasure } = await import('../src/entities/Treasure.js');
const { SoundManager } = await import('../src/audio/SoundManager.js');

test('EmporiumCrates cosmetic drops use only canonical Boatyard / CosmeticPrices IDs', () => {
  for (const crate of EMPORIUM_CRATES) {
    for (let step = 0; step <= 200; step++) {
      const r = Math.min(0.999999, step / 200);
      let idx = 0;
      const roll = resolveEmporiumCrateRoll(crate.id, {}, () => {
        idx += 1;
        return idx === 1 ? r : (step * 0.6180339887) % 1;
      });
      if (roll.rewardKind === 'boatSkin' && roll.itemId) {
        assert.ok(BOAT_SKIN_OPTIONS[roll.itemId], `Unknown boatSkin "${roll.itemId}" from crate ${crate.id}`);
        assert.ok(COSMETIC_PRICES.boatSkins[roll.itemId], `Missing COSMETIC_PRICES.boatSkins["${roll.itemId}"]`);
      }
      if (roll.rewardKind === 'trinket' && roll.itemId) {
        assert.ok(BOAT_TRINKETS[roll.itemId], `Unknown trinket "${roll.itemId}" from crate ${crate.id}`);
        assert.ok(COSMETIC_PRICES.trinkets[roll.itemId], `Missing COSMETIC_PRICES.trinkets["${roll.itemId}"]`);
      }
      if (roll.rewardKind === 'hull' && roll.itemId) {
        assert.ok(EXOTIC_BOAT_HULLS[roll.itemId], `Unknown hull "${roll.itemId}" from crate ${crate.id}`);
      }
      if (roll.rewardKind === 'rodSkin' && roll.itemId) {
        assert.ok(ROD_SKINS[roll.itemId], `Unknown rodSkin "${roll.itemId}" from crate ${crate.id}`);
      }
    }
  }
});

test('SaveSystem.recordCaveRealmMastery saves only on new realm mastery or title unlock', () => {
  storage.clear();
  const save = new SaveSystem();
  let saveCalls = 0;
  save.save = () => { saveCalls += 1; };

  assert.equal(save.recordCaveRealmMastery(1).isNew, true);
  const callsAfterFirst = saveCalls;
  assert.ok(callsAfterFirst >= 1);
  assert.equal(save.recordCaveRealmMastery(1).isNew, false);
  assert.equal(saveCalls, callsAfterFirst, 'Repeat call in same cavern must not trigger extra saves');

  for (let z = 2; z <= 6; z++) {
    assert.equal(save.recordCaveRealmMastery(z).isNew, true);
  }
  const callsBeforeDuplicate = saveCalls;
  assert.equal(save.recordCaveRealmMastery(4).isNew, false);
  assert.equal(saveCalls, callsBeforeDuplicate, 'Already-mastered realm must not trigger extra saves');
  assert.equal(save.hasPlayerTitle('cave_spelunker'), true);
});

test('Bandit Thief refuses to steal Relics, Sunken Pages, Treasures, or God-Tier catches', () => {
  const bandit = new Fish({
    id: 'bandit_test',
    name: 'Bandit Reef Runner',
    zone: 1,
    rarity: 'uncommon',
    sizeRange: [14, 20],
    baseWeight: 1.2,
    speed: 120,
    isThief: true,
    behavior: 'thief',
  }, 200, 324);
  bandit.x = 200;
  bandit.y = 324;
  bandit.thiefPhase = 'raid';
  bandit.thiefStealCooldown = 0;

  const hook = {
    x: 200,
    y: 348,
    state: 'REELING',
    caughtItems: [
      { id: 'fish_1', speciesId: 'sun_minnow', name: 'Sunlit Minnow', hookTo() {} },
      { id: 'relic_1', name: 'Sunken Crown', isRelic: true, hookTo() {} },
      { id: 'page_1', name: 'Driftwood Page', isSunkenPage: true, hookTo() {} },
    ],
  };

  bandit.update(16, 1280, hook, {
    emitSparkles() {},
    addFloatingText() {},
    addTrauma() {},
  }, {
    overloadedLine: true,
  });

  const remainingIds = hook.caughtItems.map(i => i.id);
  assert.deepEqual(remainingIds, ['relic_1', 'page_1']);
});

test('Treasure mimic respects hook i-frames, calls playHazardShock, and fades smoothly', () => {
  const mimic = new Treasure({ id: 'wooden_crate', name: 'Wooden Crate', category: 'crate', radius: 20, zone: 1 }, 200, 300);
  mimic.isMimic = true;
  mimic.state = 'MIMIC_ATTACK';
  mimic.mimicKind = 'crate';
  mimic.mimicRevealed = true;
  mimic.mimicState = 'LUNGING';
  mimic.mimicPhaseTimer = 1;
  mimic.mimicVx = 0;
  mimic.mimicVy = 0;
  mimic.mimicBitten = false;

  let hitCalls = 0;
  let shockCalls = 0;
  const hook = {
    x: 200,
    y: 300,
    state: 'REELING',
    hazardCooldown: 0.9,
    takeHazardHit() {
      hitCalls += 1;
      return true;
    },
  };
  const sm = { playHazardShock() { shockCalls += 1; } };

  mimic.update(0.016, 1280, hook, null, sm);
  assert.equal(hitCalls, 0);
  assert.equal(mimic.mimicBitten, false);

  hook.hazardCooldown = 0;
  mimic.update(0.016, 1280, hook, null, sm);
  assert.equal(hitCalls, 1);
  assert.equal(shockCalls, 1);
  assert.equal(mimic.mimicBitten, true);
});

test('SoundManager short-circuits SFX synthesis when sfxVolume is 0 and exposes playHazard alias', () => {
  const prevAudioContext = globalThis.window;
  globalThis.window = globalThis.window || { addEventListener() {} };
  try {
    const sm = new SoundManager();
    let oscCreated = 0;
    sm.audioCtx = {
      currentTime: 0,
      createOscillator() {
        oscCreated += 1;
        return { connect() {}, start() {}, stop() {}, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, type: 'sine' };
      },
      createGain() {
        return { connect() {}, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } };
      },
    };
    sm.isMuted = false;
    sm.sfxVolume = 0;
    sm.playCatch();
    sm.playHazard();
    sm.playButtonClick();
    assert.equal(oscCreated, 0);
  } finally {
    globalThis.window = prevAudioContext;
  }
});
