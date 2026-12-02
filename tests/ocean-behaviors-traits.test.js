import test from 'node:test';
import assert from 'node:assert/strict';

function mockCtx(log = null) {
  return new Proxy({ globalAlpha: 1 }, {
    get(target, k) {
      if (k in target) return target[k];
      if (k.includes('Gradient')) return () => ({ addColorStop() {} });
      return (...args) => {
        if (log) log.push(k);
        for (const a of args) {
          if (typeof a === 'number' && !Number.isFinite(a)) {
            throw new Error(`Non-finite draw arg in ${String(k)}: ${a}`);
          }
        }
      };
    },
    set(target, k, v) {
      target[k] = v;
      return true;
    },
  });
}

test('schools of fish stay calm on slow passes and burst outward when the hook moves too fast', async () => {
  const { Fish } = await import('../src/entities/Fish.js');
  const { FISH_SPECIES } = await import('../src/data/FishData.js');

  const sp = FISH_SPECIES.find(f => f.zone === 1 && !f.secretEncounter);
  const a = new Fish(sp, 400, 500, { schoolId: 'test_pod', schoolOffset: { x: 0, y: 0 }, disableSpecialRolls: true });
  const b = new Fish(sp, 418, 506, { schoolId: 'test_pod', schoolOffset: { x: 18, y: 6 }, disableSpecialRolls: true });

  // Slow calm pass nearby (110px away, speed ~ 226 px/s) -> no panic burst
  const slowHook = { state: 'DESCENDING', x: 300, y: 460, vx: 50, vy: 220 };
  const slowEnv = {
    hookSpeed: 226,
    hookHorizSpeed: 50,
    schools: { test_pod: { sumX: a.x + b.x, sumY: a.y + b.y, sumDir: 2, count: 2, members: [a, b], spookOrigin: null } },
  };
  a.update(16, 1200, slowHook, null, slowEnv);
  assert.equal(a.spookAlertTimer, 0);
  assert.equal(a.schoolBurstVx, 0);

  // Fast sweeping pass nearby (vx = 360, speed = 480) -> school bursts radially outward
  const fastHook = { state: 'DESCENDING', x: 315, y: 495, vx: 360, vy: 320 };
  const burstOrigin = { x: fastHook.x, y: fastHook.y, power: 1.05 };
  const fastEnv = {
    hookSpeed: 482,
    hookHorizSpeed: 360,
    schools: { test_pod: { sumX: a.x + b.x, sumY: a.y + b.y, sumDir: 2, count: 2, members: [a, b], spookOrigin: burstOrigin } },
  };
  const beforeDistA = Math.hypot(a.x - fastHook.x, a.y - fastHook.y);
  a.update(50, 1200, fastHook, null, fastEnv);
  b.update(50, 1200, fastHook, null, fastEnv);
  assert.ok(a.spookAlertTimer > 0 && b.spookAlertTimer > 0, 'Both school members show spook panic');
  assert.ok(Math.hypot(a.schoolBurstVx, a.schoolBurstVy) > 150, 'Burst velocity pushes panicked school rapidly');
  for (let i = 0; i < 6; i++) a.update(50, 1200, fastHook, null, { hookSpeed: 100, hookHorizSpeed: 20, schools: {} });
  const afterDistA = Math.hypot(a.x - fastHook.x, a.y - fastHook.y);
  assert.ok(afterDistA > beforeDistA + 35, 'Panicked school rapidly bursts away from fast hook');
});

test('thief fish render cleanly, attract to overloaded lines, snatch a catch, and flee without re-hooking', async () => {
  const { THIEF_FISH, THIEF_FISH_BY_ZONE } = await import('../src/data/ThiefSpecies.js');
  const { OceanWorld } = await import('../src/world/OceanWorld.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { Hook } = await import('../src/entities/Hook.js');
  const { FISH_SPECIES } = await import('../src/data/FishData.js');

  assert.equal(THIEF_FISH.length, 7);
  for (let z = 1; z <= 7; z++) {
    const sp = THIEF_FISH_BY_ZONE.get(z);
    assert.ok(sp && sp.secretEncounter && sp.isThief);
    const ops = [];
    const tf = new Fish(sp, 300, 400, { disableSpecialRolls: true });
    tf.thiefPhase = 'raid';
    tf.stolenLootVisual = { name: 'Prize Koi', color: '#fde047' };
    tf.render(mockCtx(ops), 0);
    assert.ok(ops.length > 20, `Thief for zone ${z} renders detailed art`);
  }

  // Overloaded line in OceanWorld triggers thief spawn & raid -> snatch
  const save = new SaveSystem();
  save.data.currentSea = 1;
  save.data.upgrades.lineLength = 4;
  save.data.upgrades.hookCapacity = 2;
  const world = new OceanWorld({ width: 1200, height: 700 });
  world.populateWorld(save);

  const hook = new Hook();
  hook.x = 600;
  hook.y = world.surfaceY + 120 * 15;
  hook.targetX = hook.x;
  hook.capacity = 5;
  hook.state = 'REELING';
  const preySp = FISH_SPECIES.find(f => f.zone === 1 && !f.secretEncounter);
  for (let i = 0; i < 4; i++) {
    const prey = new Fish(preySp, hook.x, hook.y - 20 * (i + 1), { surfaceY: world.surfaceY, disableSpecialRolls: true });
    prey.state = 'HOOKED';
    prey.hook = hook;
    hook.caughtItems.push(prey);
  }
  assert.equal(hook.caughtItems.length, 4);

  world.update(16, hook, null, false, false, 900);
  const raider = world.entities.fish.find(f => f.isThief && f.thiefPhase === 'raid');
  assert.ok(raider, 'Overloaded line attracts a thief fish in raid mode');

  // Position raider at the caught stack so it executes snatch
  raider.x = hook.x + 4;
  raider.y = hook.y - 24;
  raider.thiefStealCooldown = 0;
  world.update(32, hook, null, false, false, 900);
  assert.equal(hook.caughtItems.length, 3, 'Thief steals exactly one caught creature off overloaded line');
  assert.equal(raider.thiefPhase, 'flee');
  assert.ok(raider.stolenLootVisual);
  assert.equal(raider.intersectsHookSweep(hook.x, hook.y, hook.x, hook.y, 36), false, 'Fleeing thief does not immediately snap onto hook');
});

test('crab enemies crouch, telegraph, ambush lunge, and cavern crabs ambush from cliff ledges', async () => {
  const { Hazard } = await import('../src/entities/Hazard.js');
  const { CavernLivingObstacle } = await import('../src/entities/CavernObstacles.js');
  const { MARINE_THREATS } = await import('../src/data/MarineThreats.js');

  const crabCfg = MARINE_THREATS.find(m => m.marineKind === 'crab');
  assert.ok(crabCfg);
  const crab = new Hazard(crabCfg, 500, 1200);
  assert.equal(crab.ambushState, 'hidden');

  const ops = [];
  crab.render(mockCtx(ops), 900);
  assert.ok(ops.length > 12);

  // Far hook keeps crab hidden
  crab.update(50, 1200, { state: 'DESCENDING', x: 100, y: 200, vx: 0, vy: 200 });
  assert.equal(crab.ambushState, 'hidden');

  // Hook enters detection range -> telegraph -> rapid ambush lunge -> recover
  const nearHook = { state: 'DESCENDING', x: 590, y: 1200, vx: 0, vy: 200 };
  crab.update(32, 1200, nearHook);
  assert.equal(crab.ambushState, 'telegraph');
  for (let i = 0; i < 12; i++) crab.update(50, 1200, nearHook);
  assert.equal(crab.ambushState, 'lunge');
  const startX = crab.x;
  crab.update(100, 1200, nearHook);
  assert.ok(Math.abs(crab.x - startX) > 20, 'Ambush lunge covers rapid burst distance');
  crab.render(mockCtx(ops), 900);

  // Cavern cliff crab also telegraphs then lunges
  const cavCrab = new CavernLivingObstacle({ kind: 'crab', x: 80, y: 900, side: 'left', seaId: 3, phase: 0 });
  assert.equal(cavCrab.crabAmbushPhase, 'crouch');
  cavCrab.update(32, { state: 'DESCENDING', x: 110, y: 905 });
  assert.equal(cavCrab.crabAmbushPhase, 'telegraph');
  for (let i = 0; i < 8; i++) cavCrab.update(50, { state: 'DESCENDING', x: 110, y: 905 });
  assert.equal(cavCrab.crabAmbushPhase, 'lunge');
  cavCrab.render(mockCtx(ops), 500);
});

test('some enemy jellies leave a slow sting trail that slows the hook without damaging shields', async () => {
  const { Hazard } = await import('../src/entities/Hazard.js');
  const { Hook } = await import('../src/entities/Hook.js');
  const { CavernLivingObstacle } = await import('../src/entities/CavernObstacles.js');
  const { MARINE_THREATS } = await import('../src/data/MarineThreats.js');

  const jellyCfg = MARINE_THREATS.find(m => m.marineKind === 'jelly');
  const trailingJelly = new Hazard({ ...jellyCfg, hasStingTrail: true }, 400, 800);
  const calmJelly = new Hazard({ ...jellyCfg, hasStingTrail: false }, 400, 800);

  for (let i = 0; i < 12; i++) {
    trailingJelly.update(100, 1200, null);
    calmJelly.update(100, 1200, null);
  }
  assert.ok(trailingJelly.stingTrail.length >= 2, 'Stinging jelly emits trailing venom nodes');
  assert.equal(calmJelly.stingTrail.length, 0, 'Non-trailing jelly leaves no sting trail');

  const atkOps = [];
  trailingJelly.renderAttacks(mockCtx(atkOps), 500, 900);
  assert.ok(atkOps.length > 5, 'Sting trail renders glowing trail segments');

  const trailPt = trailingJelly.stingTrail[0];
  const hook = new Hook();
  hook.x = trailPt.x;
  hook.y = trailPt.y;
  hook.agility = 1.0;
  hook.shields = 3;
  hook.state = 'DESCENDING';
  assert.equal(trailingJelly.intersectsStingTrail(hook.x, hook.y, 36), true);
  hook.applyStingSlow(2.5, 0.48, null);
  assert.ok(hook.stingSlowTimer > 2.0);
  assert.equal(hook.shields, 3, 'Sting trail slows hook without removing shields');

  const prevX = hook.x;
  hook.targetX = prevX + 400;
  hook.update(100, 220, 1200, null);
  const slowedDx = Math.abs(hook.x - prevX);

  const freshHook = new Hook();
  freshHook.x = prevX;
  freshHook.y = trailPt.y;
  freshHook.agility = 1.0;
  freshHook.state = 'DESCENDING';
  freshHook.targetX = prevX + 400;
  freshHook.update(100, 220, 1200, null);
  const normalDx = Math.abs(freshHook.x - prevX);
  assert.ok(slowedDx < normalDx * 0.7, `Slow sting trail cuts hook movement speed (${slowedDx.toFixed(1)} vs ${normalDx.toFixed(1)})`);

  // Cavern jelly with sting trail slows hook cleanly
  const cavJelly = new CavernLivingObstacle({ kind: 'jellyfish', x: 300, y: 700, side: 'left', seaId: 2, hasStingTrail: true });
  for (let i = 0; i < 6; i++) cavJelly.update(100, null);
  assert.ok(cavJelly.stingTrail.length >= 1);
  const cavHook = new Hook();
  cavHook.x = cavJelly.stingTrail[0].x;
  cavHook.y = cavJelly.stingTrail[0].y;
  cavHook.state = 'REELING';
  const hitRes = cavJelly.checkHookInteraction(cavHook, null, null, null, null);
  assert.equal(hitRes?.type, 'jelly_sting_slow');
  assert.ok(cavHook.stingSlowTimer > 0);
});

test('rare appearance-changing fish traits roll rarely, visibly alter rendering, and persist cleanly in saves', async () => {
  const { RARE_TRAIT_LIST, rollRareVisualTrait } = await import('../src/data/RareVisualTraits.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { specimen } = await import('../src/ui/CatchCard.js');

  assert.ok(RARE_TRAIT_LIST.length >= 6);
  // High RNG value does not roll rare trait (~98%+ normal catches)
  assert.equal(rollRareVisualTrait(() => 0.5, 'common'), null);
  // Low RNG roll triggers one of the rare visual traits
  let seq = 0;
  const rolled = rollRareVisualTrait(() => (seq++ === 0 ? 0.005 : 0.2), 'rare');
  assert.ok(rolled && rolled.id && rolled.valueMult > 1);

  const origRandom = Math.random;
  Math.random = () => 0.5;
  try {
    const sp = FISH_SPECIES.find(f => f.zone === 1 && !f.secretEncounter);
    const plainFish = new Fish(sp, 300, 400, { disableSpecialRolls: true });
    assert.equal(plainFish.rareTrait, null);

    for (const trait of RARE_TRAIT_LIST) {
      const f = new Fish(sp, 300, 400, { disableSpecialRolls: true, rareTrait: trait.id });
      assert.equal(f.rareTrait, trait.id);
      assert.equal(f.rareTraitLabel, trait.label);
      assert.ok(f.value >= plainFish.value * 2.0, `${trait.label} increases specimen value (${f.value} vs ${plainFish.value})`);
      const ops = [];
      f.render(mockCtx(ops), 0);
      assert.ok(ops.length > 20, `${trait.label} draws appearance modifications cleanly`);
    }

    // Persist rareTrait metadata through SaveSystem inventory & restore in CatchCard/Aquarium specimen()
    const save = new SaveSystem();
    const special = new Fish(sp, 300, 400, { disableSpecialRolls: true, rareTrait: 'crystallized' });
    const savedItem = save.addItemToInventory(special);
    assert.equal(savedItem.rareTrait, 'crystallized');
    assert.equal(savedItem.rareTraitLabel, 'Crystal-Spined');
    const restored = specimen(savedItem, 120, 90);
    assert.equal(restored.rareTrait, 'crystallized');
  } finally {
    Math.random = origRandom;
  }
});
