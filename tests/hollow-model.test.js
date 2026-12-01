import test from 'node:test';
import assert from 'node:assert/strict';
import {createHollowState,normalizeHollow} from '../functions/shared/HollowModel.js';
import {HOLLOW_FISH,HOLLOW_GEAR} from '../functions/shared/HollowCatalog.js';
import {createSanctuary,advanceSanctuary,applySanctuaryAction} from '../functions/shared/SanctuaryModel.js';
import {UPGRADE_DEFINITIONS as CLIENT_GEAR} from '../src/data/UpgradesData.js';
import {UPGRADE_DEFINITIONS as SERVER_GEAR} from '../functions/shared/UpgradesData.js';
test("the Hollow has 21 distinct aquarium-compatible cave species and one mythical star", () => {
  assert.equal(HOLLOW_FISH.length, 21);
  assert.equal(new Set(HOLLOW_FISH.map((f) => f.id)).size, 21);
  assert.equal(HOLLOW_FISH.filter((f) => f.isMythic).length, 1);
  assert.ok(
    HOLLOW_FISH.every(
      (f) =>
        f.caveExclusive &&
        f.zone === 1 &&
        f.description &&
        f.sizeRange.length === 2,
    ),
  );
});

test("cave eggs reserve one nursery place, survive reload and hatch exactly once; earned backgrounds cannot be bought", () => {
  const now = 1900000000000,
    snapshot = {
      coins: 1000,
      gems: 0,
      upgrades: { personalAquarium: 1 },
      inventory: [],
      aquarium: {},
      hollow: {
        ...createHollowState(45),
        eggs: [
          {
            id: "test-cave-egg",
            speciesId: "hollow_phantom_axolotl",
            hatched: false,
          },
        ],
        unlocks: ["hollow_grotto", "hollow_crystal_garden"],
      },
    };
  let state = createSanctuary(snapshot, now);
  assert.equal(state.nests.length, 1);
  assert.ok(snapshot.hollow.eggs[0].hatched);
  assert.ok(state.ownedBackgrounds.includes("hollow_grotto"));
  assert.equal(state.ownedDecor.hollow_crystal_garden, 1);
  snapshot.aquarium.sanctuary = state;
  snapshot.hollow = JSON.parse(JSON.stringify(snapshot.hollow));
  state = createSanctuary(snapshot, now + 1000);
  assert.equal(state.nests.length, 1);
  advanceSanctuary(snapshot, state, now + 300001, { allowGems: false });
  assert.equal(state.nests.length, 0);
  assert.equal(state.offspring.length, 1);
  assert.equal(state.offspring[0].speciesId, "hollow_phantom_axolotl");
  snapshot.aquarium.sanctuary = state;
  state = createSanctuary(snapshot, now + 400000);
  advanceSanctuary(snapshot, state, now + 600000, { allowGems: false });
  assert.equal(state.offspring.length, 1);
  assert.equal(state.nests.length, 0);
  applySanctuaryAction(
    snapshot,
    state,
    { op: "background", catalogId: "hollow_grotto" },
    now + 600001,
  );
  assert.equal(state.backgroundId, "hollow_grotto");
  assert.equal(snapshot.coins, 1000);
  const stranger = {
    coins: 1000,
    gems: 0,
    upgrades: { personalAquarium: 1 },
    inventory: [],
    aquarium: {},
  };
  assert.throws(
    () =>
      applySanctuaryAction(
        stranger,
        createSanctuary(stranger, now),
        { op: "background", catalogId: "hollow_grotto" },
        now,
      ),
    /earned/,
  );
});

test("all six optional cave upgrades have identical client and server prices and levels", () => {
  for (const gear of HOLLOW_GEAR)
    assert.deepEqual(CLIENT_GEAR[gear.id], SERVER_GEAR[gear.id]);
});

test('retired expedition positions are discarded while owned collections survive migration',()=>{
 const old={...createHollowState(17),expedition:{inCave:true,seed:34,serial:1,present:true},fishCaught:['hollow_crystalfin'],relics:['compass']};
 const migrated=normalizeHollow(old);assert.equal(migrated.expedition,null);
 assert.deepEqual(migrated.fishCaught,old.fishCaught);assert.deepEqual(migrated.relics,old.relics);
});
