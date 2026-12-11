import test from 'node:test';
import assert from 'node:assert/strict';
import { FISH_SPECIES, TIME_EVENT_SPECIES } from '../src/data/FishData.js';
import { Fish } from '../src/entities/Fish.js';
import { LEGENDARY_SPECIES } from '../src/data/legendaries.js';
import { MYTHICAL_RARE_CREATURES } from '../src/data/RareCreaturesData.js';
import { CONSTELLATION_FISH_STARS, getConstellationScreenCoords, handleConstellationClick } from '../src/systems/EasterEggs.js';
import { getVesselRig } from '../src/rendering/VesselRenderer.js';
import { drawFishingRod, ROD_SKINS } from '../src/data/CustomizationData.js';
import { ParticleSystem } from '../src/systems/ParticleSystem.js';
import { Hook } from '../src/entities/Hook.js';
import { soundManager } from '../src/audio/SoundManager.js';

const storage = new Map();
globalThis.localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key) };
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { accountManager } = await import('../src/systems/AccountManager.js');

test('every companion can buy two reusable looks without charging twice or buying before meeting the pet', () => {
  const save = new SaveSystem();
  assert.equal(typeof save.purchasePetSkin, 'function', 'pet looks must use the real save and economy');
  for (const [pet, skins] of Object.entries({ cat: ['midnight', 'sakura'], pelican: ['storm', 'sunset'], dolphin: ['aurora', 'rose'], shark: ['tiger', 'abyss'] })) {
    save.data.gems = 100;
    assert.equal(save.purchasePetSkin(pet, skins[0]), false);
    assert.equal(save.data.gems, 100);
    save.unlockPet(pet);
    for (const skin of skins) {
      save.data.gems = 0;
      assert.equal(save.purchasePetSkin(pet, skin), false);
      save.data.gems = 100;
      assert.equal(save.purchasePetSkin(pet, skin), true);
      assert.ok(save.data.gems < 100);
      const balance = save.data.gems;
      assert.equal(save.getPetSkin(pet), skin);
      assert.equal(save.purchasePetSkin(pet, skin), true);
      assert.equal(save.data.gems, balance);
      assert.equal(save.setPetSkin(pet, 'default'), true);
      assert.equal(save.setPetSkin(pet, skin), true);
      save.load(); assert.equal(save.getPetSkin(pet), skin);
    }
    assert.equal(save.purchasePetSkin(pet, 'fake'), false);
    assert.equal(save.setPetSkin(pet, 'fake'), false);
  }
  accountManager.activeUser = 'OtherCrewCaptain'; save.load();
  assert.equal(save.getPetSkin('cat'), 'default');
  accountManager.activeUser = null; save.load(); assert.equal(save.getPetSkin('cat'), 'sakura');
});

test('constellation stars have distinct phone targets and forgiving nearby taps', () => {
  for (const width of [320, 390, 1280]) {
    const points = getConstellationScreenCoords(width, 220, 0);
    for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
      assert.ok(Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y) >= 32, 'stars must have distinguishable hit markers');
    }
    for (const point of points) {
      const state = { active: true, clicked: new Set(), solved: false };
      const hit = handleConstellationClick(state, point.x + 10, point.y + 7, width, 220, 0);
      assert.equal(hit.star?.id, point.id);
      assert.equal(hit.wasNew, true);
    }
    const state = { active: true, clicked: new Set(), solved: false };
    for (const point of points) handleConstellationClick(state, point.x, point.y, width, 220, 0);
    assert.equal(state.clicked.size, CONSTELLATION_FISH_STARS.length); assert.equal(state.solved, true);
    assert.equal(handleConstellationClick(state, points[0].x, points[0].y, width, 220, 0).hit, false);
  }
});

test('pet looks combine earned and purchased Gems once, and failed wallet payments grant nothing', async () => {
  const { GemShop } = await import('../src/ui/GemShop.js');
  const save = new SaveSystem(), shop = Object.create(GemShop.prototype);
  Object.assign(shop, { save, ui: { showToast() {} }, uid: 'pet-qa', ready: true, balance: 30, matchesUser: () => true });
  save.gemShop = shop; save.unlockPet('cat'); save.data.gems = 2;
  accountManager.activeUser = 'PetQA';
  accountManager.cloudSession = { revision: 1 };
  accountManager.syncCloudSave = async () => { save.save(); accountManager.cloudSession.snapshot = localStorage.getItem(save.getActiveStorageKey()); };
  accountManager.getActiveSaveKey = () => save.getActiveStorageKey();
  shop.backend = Promise.resolve({ shopCall: async (name, input) => {
    assert.equal(name, 'buyGemStyles'); assert.deepEqual(input.tokens, ['petSkin:cat:midnight']);
    const state = structuredClone(save.data);state.gems=0;state.ownedPetSkins.cat.push('midnight');
    return { snapshot: JSON.stringify(state), revision: 2, gems: 20, cosmetics: ['petSkin:cat:midnight'] };
  } });
  assert.equal(await shop.purchase('petSkin', { petId: 'cat', skinId: 'midnight' }, () => save.purchasePetSkin('cat', 'midnight')), true);
  assert.equal(save.data.gems, 0); assert.equal(shop.balance, 20); assert.equal(save.getPetSkin('cat'), 'midnight');
  shop.backend = Promise.resolve({ shopCall: async () => { throw Error('offline'); } });
  assert.equal(await shop.purchase('petSkin', { petId: 'cat', skinId: 'sakura' }, () => save.purchasePetSkin('cat', 'sakura')), false);
  assert.equal(save.hasPetSkin('cat', 'sakura'), false); assert.equal(shop.balance, 20);
  shop.mergeOwnership(['petSkin:constructor:prototype', 'petSkin:cat:unknown']);
  assert.equal(save.hasPetSkin('cat', 'unknown'), false);
});

test('rod rendering omits the large circular reel ornament for every hull and skin', () => {
  for (const hull of ['standard', 'submarine']) for (const skin of Object.keys(ROD_SKINS)) {
    const rig = getVesselRig(3, 140, 40, hull, 1), circles = [];
    const c = new Proxy({ arc: (...args) => circles.push(args) }, { get: (o, k) => o[k] || (() => {}), set: (o, k, v) => { o[k] = v; return true; } });
    drawFishingRod(c, rig, skin, { hullStyle: hull });
    assert.ok(!circles.some(([x, y, r]) => Math.hypot(x - rig.rodSpool.x, y - rig.rodSpool.y) < 1 && r > 3), 'the circular ornament must not remain at the reel');
  }
});

test('decorative gold indicators stay off the pole and hook while their upgrades remain equipped', () => {
  const hook = new Hook(); hook.hasConstellationBobber = true; hook.lanternRadius = 140;
  const goldenCircles = state => {
    const circles = [], target = { fillStyle: '', arc(x, y, r) { if (this.fillStyle === '#f59e0b' || String(this.fillStyle).includes('250, 204, 21')) circles.push(r); } };
    const c = new Proxy(target, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
    hook.state = state; hook.render(c); return circles;
  };
  assert.deepEqual(goldenCircles('SURFACE_IDLE'), []);
  assert.deepEqual(goldenCircles('AIMING'), []);
  assert.deepEqual(goldenCircles('DESCENDING'), []);
  assert.equal(hook.hasConstellationBobber,true);
  assert.equal(hook.lanternRadius,140);
});

test('Moonlit Koi declares its illusion identity for caught and restored fish', () => {
  const koi = FISH_SPECIES.find(s => s.id === 'moonlit_koi');
  assert.equal(koi.isIllusion, true);
  assert.equal(new Fish(koi, 100, 5000, { shinyChance: 0 }).isIllusion, true);
});

test('hook sweeps reach visible mermaid and whale tails instead of only a center circle', () => {
  const mermaid = new Fish(FISH_SPECIES.find(s => s.shape === 'mermaid'), 500, 500, { shinyChance: 0 });
  Object.assign(mermaid, { x: 500, y: 500, scale: 2, direction: 1, facingScale: 1, swimAngle: 0, turnTilt: 0 });
  assert.equal(typeof mermaid.intersectsHookSweep, 'function');
  assert.equal(mermaid.intersectsHookSweep(380, 525, 380, 525, 12), true);
  assert.equal(mermaid.intersectsHookSweep(380, 620, 380, 620, 12), false, 'empty space around the tail is not a catch');
  mermaid.facingScale = -1;
  assert.equal(mermaid.intersectsHookSweep(620, 525, 620, 525, 12), true);
  assert.equal(mermaid.intersectsHookSweep(380, 525, 380, 525, 12), false);
  const whale = new Fish(FISH_SPECIES.find(s => s.shape === 'whale'), 500, 500, { shinyChance: 0 });
  Object.assign(whale, { x: 500, y: 500, scale: 4, facingScale: 1 });
  assert.equal(whale.intersectsHookSweep(280, 500, 280, 500, 12), true);
});

test('every fish silhouette has finite targets, catches fast hook crossings and rejects distant empty water', () => {
  for (const species of [...FISH_SPECIES, ...LEGENDARY_SPECIES, ...MYTHICAL_RARE_CREATURES, ...TIME_EVENT_SPECIES]) {
    const fish = new Fish(species, 500, 500, { shinyChance: 0 });
    Object.assign(fish, { x: 500, y: 500, facingScale: 1 });
    assert.equal(typeof fish.intersectsHookSweep, 'function');
    assert.equal(fish.intersectsHookSweep(0, 500, 1000, 500, 36), true, species.name + ' must catch across a fast sweep');
    assert.equal(fish.intersectsHookSweep(-1000, -1000, -900, -900, 36), false);
    assert.equal(fish.intersectsHookSweep(NaN, 500, 500, 500, 36), false);
  }
});

test('a successful fish catch emits one short, bounded hit marker at the creature', () => {
  const effects = new ParticleSystem(), hook = new Hook();
  const fish = new Fish(FISH_SPECIES[0], 240, 500, { shinyChance: 0 });
  Object.assign(fish, { x: 240, y: 500 }); hook.x = 230; hook.y = 500;
  const initialized = soundManager.initialized; soundManager.initialized = true;
  try { assert.equal(hook.addCatch(fish, effects), true); } finally { soundManager.initialized = initialized; }
  assert.equal(effects.hitMarkers?.length, 1);
  assert.equal(effects.hitMarkers[0].x, 240);
  for (let i = 0; i < 40; i++) effects.emitHitMarker(100, 200, '#dbeafe');
  assert.ok(effects.hitMarkers.length <= 12);
  effects.update(1000, 220); assert.equal(effects.hitMarkers.length, 0);
});
