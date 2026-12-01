import test from "node:test";
import assert from "node:assert/strict";
import {
  createHollowState,
  beginHollowExpedition,
  endHollowExpedition,
  generateHollow,
  validateHollow,
  isHollowWater,
  findHollowPath,
  claimHollowNode,
  offerHollowWish,
  normalizeHollow,
} from "../functions/shared/HollowModel.js";
import { HOLLOW_FISH } from "../functions/shared/HollowCatalog.js";
import {
  createSanctuary,
  advanceSanctuary,
  applySanctuaryAction,
} from "../functions/shared/SanctuaryModel.js";
import { UPGRADE_DEFINITIONS as CLIENT_GEAR } from "../src/data/UpgradesData.js";
import { UPGRADE_DEFINITIONS as SERVER_GEAR } from "../functions/shared/UpgradesData.js";
import { HOLLOW_GEAR } from "../functions/shared/HollowCatalog.js";
import { hollowBlockedCells } from "../functions/shared/HollowModel.js";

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

test("200 generated cave seeds are deterministic, connected, and have safe reachable rooms and nodes", () => {
  const hashes = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const cave = generateHollow(seed);
    assert.deepEqual(cave, generateHollow(seed));
    hashes.add(JSON.stringify(cave.rooms));
    assert.deepEqual(validateHollow(cave), [], `seed ${seed}`);
    const closed = hollowBlockedCells(cave);
    for (const room of cave.rooms.filter((r) => !r.optional))
      assert.ok(
        findHollowPath(cave, cave.start, room, closed).length,
        `secret gates must not block the main route: ${seed} ${room.id}`,
      );
    for (const room of cave.rooms) {
      assert.ok(isHollowWater(cave, room.x, room.y));
      assert.ok(
        findHollowPath(cave, cave.start, room).length,
        `${seed} ${room.id}`,
      );
    }
    for (const node of cave.nodes)
      assert.ok(isHollowWater(cave, node.x, node.y), `${seed} ${node.id}`);
  }
  assert.equal(hashes.size, 200);
});

test("a saved expedition retains its appearance, entrance, seed, optional rooms, and claimed rewards across refresh", () => {
  const state = createHollowState(836);
  const first = beginHollowExpedition(state, {
    sea: 1,
    maxDepth: 45,
    hookDepth: 30,
    now: 1000,
  });
  const loaded = normalizeHollow(JSON.parse(JSON.stringify(state)));
  const again = beginHollowExpedition(loaded, {
    sea: 1,
    maxDepth: 45,
    hookDepth: 30,
    now: 900000,
  });
  assert.deepEqual(again, first);
  assert.equal(loaded.serial, state.serial);
  if (first.present) {
    const node = generateHollow(first.seed).nodes[0];
    assert.ok(claimHollowNode(loaded, node.id));
    assert.equal(claimHollowNode(loaded, node.id), false);
  }
  endHollowExpedition(loaded);
  assert.equal(loaded.expedition, null);
  assert.equal(loaded.serial, state.serial);
});

test("spawn rolls favor deep accessible entrances on both sides, with approximately ten percent base discoveries and hidden pity", () => {
  let spawned = 0,
    deep = 0,
    left = 0,
    right = 0;
  for (let seed = 1; seed <= 5000; seed++) {
    const state = createHollowState(seed),
      trip = beginHollowExpedition(state, {
        sea: 1,
        maxDepth: 45,
        hookDepth: 45,
        now: 0,
      });
    if (trip.present) {
      spawned++;
      deep += trip.depth > 24 ? 1 : 0;
      left += trip.side === "left" ? 1 : 0;
      right += trip.side === "right" ? 1 : 0;
      assert.ok(trip.depth >= 8 && trip.depth <= 43);
    }
  }
  assert.ok(spawned > 400 && spawned < 650, `${spawned}/5000`);
  assert.ok(deep / spawned > 0.65);
  assert.ok(left > 150 && right > 150);
  const pity = createHollowState(4);
  pity.misses = 20;
  let found = 0;
  for (let i = 1; i < 100; i++) {
    const s = createHollowState(i);
    s.misses = pity.misses;
    if (
      beginHollowExpedition(s, { sea: 1, maxDepth: 45, hookDepth: 45 }).present
    )
      found++;
  }
  assert.ok(found > 20);
  const other = createHollowState(1);
  assert.equal(
    beginHollowExpedition(other, { sea: 2, maxDepth: 105, hookDepth: 100 }),
    null,
  );
  assert.equal(other.serial, 0);
});

test("wish offerings are atomic and once a UTC day; older saves and invalid cave state migrate safely", () => {
  const state = createHollowState(12),
    wallet = { coins: 1000, gems: 0 };
  const gift = offerHollowWish(state, wallet, Date.UTC(2026, 10, 30));
  assert.ok(gift);
  assert.equal(wallet.coins, 925);
  assert.equal(offerHollowWish(state, wallet, Date.UTC(2026, 10, 30)), null);
  assert.equal(wallet.coins, 925);
  assert.ok(offerHollowWish(state, wallet, Date.UTC(2026, 11, 1)));
  assert.equal(normalizeHollow(null).version, 1);
  assert.equal(normalizeHollow({ misses: -20, serial: -3 }).serial, 0);
  assert.deepEqual(
    normalizeHollow({ discoveredRooms: ["heart", "heart", "invalid"] })
      .discoveredRooms,
    ["heart"],
  );
});
