import test from 'node:test';
import assert from 'node:assert/strict';

const model = await import('../functions/shared/CompanionModel.js').catch(() => ({}));
const catalog = await import('../functions/shared/CompanionCatalog.js').catch(() => ({}));
const advance = (...args) => { assert.equal(typeof model.advanceCompanion, 'function', 'companion progression must exist'); return model.advanceCompanion(...args); };

test('the box waits at 25, the egg waits at 35, and returning high level players get both milestones', () => {
  assert.equal(advance(null, 24, 'status').phase, 'locked');
  let state = advance(null, 25, 'status');
  assert.equal(state.phase, 'box');
  assert.equal(advance(state, 34, 'status').phase, 'box');
  state = advance(state, 25, 'open', () => .01);
  assert.equal(state.phase, 'egg');
  assert.throws(() => advance(state, 34, 'hatch'), /failed-precondition/);
  assert.equal(advance(state, 35, 'hatch').phase, 'bonded');
  assert.equal(advance(null, 90, 'status').phase, 'box');
});

test('the outcome is reserved once before hatching, survives retries, level changes and reloads', () => {
  let rolls = 0;
  let state = advance(null, 35, 'open', () => { rolls++; return .9999; });
  const outcome = state.outcome;
  state = advance(JSON.parse(JSON.stringify(state)), 35, 'open', () => { throw Error('reroll'); });
  assert.equal(state.outcome, outcome);
  state = advance(state, 35, 'hatch');
  assert.equal(advance(state, 1, 'hatch').outcome, outcome);
  assert.equal(advance(state, 35, 'open').outcome, outcome);
  assert.equal(rolls, 2);
  assert.equal(model.publicCompanion({ ...state, phase: 'egg' }).variantId, null, 'spinner result stays secret in the egg');
  assert.equal(model.publicCompanion(state).variantId, outcome);
});

test('all thirty outcomes are reachable, rarity odds sum to one, and variants keep the same balanced passive', () => {
  assert.equal(Object.keys(catalog.COMPANION_SPECIES || {}).length, 10);
  assert.equal(catalog.COMPANION_VARIANTS.length, 30);
  const seen = new Set();
  for (let i = 0; i < 100000; i++) seen.add(catalog.rollCompanion((i + .5) / 100000).id);
  assert.equal(seen.size, 30);
  assert.equal(Object.values(catalog.COMPANION_RARITIES).reduce((n, r) => n + r.weight, 0), 10000);
  assert.equal(new Set(Object.values(catalog.COMPANION_SPECIES).map(p => p.stat)).size, 10);
  for (const variant of catalog.COMPANION_VARIANTS) {
    const bonuses = catalog.companionBonuses(variant.id);
    assert.equal(Object.keys(bonuses).length, 1);
    assert.ok(Object.values(bonuses)[0] > 0 && Object.values(bonuses)[0] <= .08);
  }
  assert.deepEqual(catalog.companionBonuses('__proto__'), {});
  assert.deepEqual(catalog.companionBonuses('forged-pet'), {});
});

test('names and preferences are validated without accepting a replacement companion or bonus', () => {
  let state = advance(null, 35, 'open', () => .5);
  state = advance(state, 35, 'hatch');
  const original = state.outcome;
  const updated = advance(state, 35, 'preferences', null, { name: '  Moonbeam  ', visible: false, outcome: 'phoenix_prism', luck: 999 });
  assert.equal(updated.name, 'Moonbeam'); assert.equal(updated.visible, false); assert.equal(updated.outcome, original);
  assert.throws(() => advance(state, 35, 'preferences', null, { name: '<script>bad</script>' }), /invalid-argument/);
  assert.throws(() => advance(state, 35, 'preferences', null, { name: 'x'.repeat(25) }), /invalid-argument/);
  assert.throws(() => advance(state, 35, 'preferences', null, { visible: 'false' }), /invalid-argument/);
  assert.throws(() => advance(null, Infinity, 'open'), /invalid-argument/);
  assert.throws(() => advance(null, 35, 'reroll'), /invalid-argument/);
});

test('/lvl25 and /lvl35 persist the requested level before notifying progression and stay local', async () => {
  const storage = new Map();
  globalThis.localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { ChatManager } = await import('../src/systems/ChatManager.js');
  const save = new SaveSystem(), chat = new ChatManager(save);chat.developerCommandsEnabled=true;
  chat.loadBackend = () => { throw Error('commands cannot go to radio'); };
  for (const level of [25, 35, 25, 35]) {
    const result = await chat.sendMessage(`/lvl${level}`);
    assert.equal(result.success, true); assert.equal(save.data.level, level); assert.equal(save.data.xp, 0);
    const restored = new SaveSystem(); restored.load(); assert.equal(restored.data.level, level);
  }
});

test('passives affect XP, sales and upgraded hook stats while hidden', async () => {
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { Hook } = await import('../src/entities/Hook.js');
  const save = new SaveSystem();
  save.companion = { getBonus: stat => ({ xp: .04, gold: .04, reel: .04, lantern: .08, resistance: .06, agility: .05 })[stat] || 0 };
  save.data.level = 25; save.data.xp = 0; save.addXp(100);
  assert.equal(save.data.xp, 104);
  assert.equal(save.getCoinBonusMultiplier(), 1.04);
  const base = new Hook(); base.applyUpgrades(new SaveSystem());
  const hook = new Hook(); hook.applyUpgrades(save);
  assert.equal(hook.reelSpeed / base.reelSpeed, 1.04);
  assert.equal(hook.agility / base.agility, 1.05);
  assert.equal(hook.lanternRadius, Math.round(base.lanternRadius * 1.08));
  assert.ok(Math.abs(hook.knockbackResistance - .06) < 1e-12);
});

test('preview ownership survives reloading, preferences do not remove passives, and account swaps discard stale responses', async () => {
  const { CompanionSystem } = await import('../src/systems/CompanionSystem.js').catch(() => ({}));
  assert.equal(typeof CompanionSystem, 'function');
  const storage = new Map();
  const store = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };
  let key = 'guest';
  const save = { data: { level: 35 }, getActiveStorageKey: () => key, save() {} };
  const accounts = { isGuest: () => true };
  const service = new CompanionSystem(save, { accounts, preview: true, storage: store });
  await service.act('open'); await service.act('hatch');
  const outcome = service.state.variantId;
  await service.act('preferences', { name: 'Luna', visible: false });
  assert.equal(service.getBonus(catalog.COMPANION_SPECIES[catalog.companionVariant(outcome).speciesId].stat) > 0, true);
  const restored = new CompanionSystem(save, { accounts, preview: true, storage: store });
  await restored.refresh(true); assert.equal(restored.state.variantId, outcome); assert.equal(restored.state.name, 'Luna');
  key = 'someone-else'; restored.ensureIdentity(); assert.equal(restored.state, null); assert.equal(restored.getBonus('xp'), 0);
});

test('all companion silhouettes render and their poses stay clear of the angler across hull widths and realms', async () => {
  const art = await import('../src/rendering/MysteryCompanionArt.js').catch(() => ({}));
  assert.equal(typeof art.companionSVG, 'function');
  const silhouettes = new Set();
  for (const variant of catalog.COMPANION_VARIANTS) {
    const svg = art.companionSVG(variant.id);
    assert.match(svg, /<svg/); assert.ok(!/undefined|NaN/.test(svg));
    silhouettes.add(svg);
    for (const width of [320, 390, 1280]) for (const halfWidth of [65, 120, 240]) for (let time = 0; time < 24; time += .5) {
      const pose = art.companionPose(variant.id, time, { x: width / 2, y: 210, angle: .1 }, { halfWidth }, width, 1);
      assert.ok(Number.isFinite(pose.x) && Number.isFinite(pose.y));
      assert.ok(pose.x >= 24 && pose.x <= width - 24);
      assert.ok(pose.y <= 210 - 38, 'companion stays above the casting lane and captain');
    }
  }
  assert.equal(silhouettes.size, 30);
});

test('an opening waits for an in-flight sync and stale account responses never grant a bonus', async () => {
  const { CompanionSystem } = await import('../src/systems/CompanionSystem.js');
  let release, key = 'captain-a';
  const save = { data: { level: 35 }, getActiveStorageKey: () => key, save() {} };
  const accounts = { isGuest: () => false, syncCloudSave: async () => {} };
  const calls = [];
  const service = new CompanionSystem(save, { accounts, loadBackend: async () => ({ invoke: async input => {
    calls.push(input.action);
    if (input.action === 'status') await new Promise(resolve => { release = resolve; });
    return { phase: input.action === 'open' ? 'egg' : 'box', variantId: null };
  } }) });
  const sync = service.refresh(true);
  while (!release) await new Promise(resolve => setTimeout(resolve, 0));
  const opening = service.act('open'); release(); await sync; await opening;
  assert.deepEqual(calls, ['status', 'open']); assert.equal(service.state.phase, 'egg');
  service.loadBackend = async () => ({ invoke: async () => { await new Promise(resolve => { release = resolve; }); return { phase: 'bonded', variantId: 'bunny_moon' }; } });
  release = null;
  const stale = service.refresh(true);
  while (!release) await new Promise(resolve => setTimeout(resolve, 0));
  key = 'captain-b'; service.ensureIdentity(); release(); await stale;
  assert.equal(service.state, null); assert.equal(service.getBonus('xp'), 0);
});

test('returning bonded captains are verified even after a gameplay reset below level 25', async () => {
  const { CompanionSystem } = await import('../src/systems/CompanionSystem.js');
  const save = { data: { level: 0 }, getActiveStorageKey: () => 'returning-captain', save() {} };
  const service = new CompanionSystem(save, { accounts: { isGuest: () => false, syncCloudSave: async () => {} }, loadBackend: async () => ({ invoke: async () => ({ phase: 'bonded', variantId: 'bunny_moon', revealed: true, visible: true }) }) });
  await service.refresh();
  assert.equal(service.state?.variantId, 'bunny_moon'); assert.equal(service.getBonus('xp'), .04);
});

test('art loaded by separate UI surfaces cannot collide with another SVG gradient', async () => {
  const first = await import('../src/rendering/MysteryCompanionArt.js?surface-one');
  const second = await import('../src/rendering/MysteryCompanionArt.js?surface-two');
  const ids = svg => [...svg.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  const used = ids(first.companionSVG('bunny_moon'));
  assert.ok(ids(second.companionSVG('bunny_moon')).every(id => !used.includes(id)));
});

test('concurrent background refresh failures stay contained during account entry', async () => {
  const { CompanionSystem } = await import('../src/systems/CompanionSystem.js');
  const save = { data: { level: 25 }, getActiveStorageKey: () => 'offline-captain', save() {} };
  const service = new CompanionSystem(save, { accounts: { isGuest: () => false, syncCloudSave: async () => {} }, loadBackend: async () => ({ invoke: async () => { throw Error('offline'); } }) });
  assert.deepEqual(await Promise.all([service.refresh(true), service.refresh(true)]), [null, null]);
  assert.equal(service.verified, false);
});
