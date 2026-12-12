import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSanctuary,
  advanceSanctuary,
  applySanctuaryAction,
  aquariumGoldPerMinute,
  tipJarCapacity,
  liveTipJarSnapshot,
} from '../functions/shared/SanctuaryModel.js';
import { aquariumTankRect, TANK_TIER_SCALES } from '../src/rendering/SanctuarySkyFrame.js';
import { tipJarFillRatio, tipJarMarkup } from '../src/rendering/TipJarArt.js';
import { fishBehavior, fishBehaviorProfile, fishSwimBounds } from '../src/rendering/SanctuaryFishBehavior.js';

test('tip jar naturally accumulates gold from resident fish, caps per tier, and collects cleanly once', () => {
  const now = Date.UTC(2026, 11, 12, 12, 0, 0);
  const save = {
    coins: 100,
    gems: 0,
    upgrades: { personalAquarium: 1 },
    aquarium: { slottedItemIds: ['f1', 'f2'] },
    inventory: [
      { instanceId: 'f1', speciesId: 'minnow', type: 'fish' },
      { instanceId: 'f2', speciesId: 'star_weaver', type: 'fish' },
    ],
    stats: {},
  };
  const state = createSanctuary(save, now);
  const rate = aquariumGoldPerMinute(save, state, now);
  assert.ok(rate > 5, `resident fish should generate gold/min (got ${rate})`);
  assert.equal(state.tipJar.gold, 0);

  // Advance 2 minutes: gold accumulates into tipJar, NOT directly into save.coins
  advanceSanctuary(save, state, now + 2 * 60000, { allowGems: false });
  assert.equal(save.coins, 100);
  assert.ok(state.tipJar.gold >= 10 && state.tipJar.gold < tipJarCapacity(1), `expected accrued gold in jar (got ${state.tipJar.gold})`);

  // Live snapshot projects smoothly forward between syncs
  const live = liveTipJarSnapshot(save, state, now + 5 * 60000, now + 5 * 60000);
  assert.ok(live.gold > state.tipJar.gold, 'live tip jar snapshot should reflect ongoing fish accrual');

  // Collect transfers gold into coins and empties the jar cleanly
  const expectedGold = state.tipJar.gold;
  const collected = applySanctuaryAction(save, state, { op: 'collectTipJar' }, now + 2 * 60000);
  assert.equal(collected.changed, true);
  assert.equal(collected.collectedGold, expectedGold);
  assert.equal(save.coins, 100 + expectedGold);
  assert.equal(state.tipJar.gold, 0);
  assert.equal(state.tipJar.totalCollected, expectedGold);

  // Collecting an empty jar is a safe no-op
  const repeat = applySanctuaryAction(save, state, { op: 'collectTipJar' }, now + 10 * 60000);
  assert.equal(repeat.changed, false);
  assert.equal(repeat.collectedGold, 0);
  assert.equal(save.coins, 100 + expectedGold);

  // Long offline accrual caps cleanly at tier capacity, and capacity rises monotonically by tier
  advanceSanctuary(save, state, now + 24 * 3600000, { allowGems: false });
  assert.equal(state.tipJar.gold, tipJarCapacity(1));
  for (let t = 2; t <= 6; t++) {
    assert.ok(tipJarCapacity(t) > tipJarCapacity(t - 1), `tier ${t} jar capacity should exceed tier ${t - 1}`);
  }

  // Capacity-aware fill ratio rises monotonically from 0 to 1 and updates SVG markup
  const cap = tipJarCapacity(2);
  const ratios = [0, 10, 100, 300, cap].map(v => tipJarFillRatio(v, { capacity: cap }));
  assert.equal(ratios[0], 0);
  assert.equal(ratios[ratios.length - 1], 1);
  for (let i = 1; i < ratios.length; i++) assert.ok(ratios[i] > ratios[i - 1]);
  assert.ok(tipJarMarkup(120, cap).includes('aq-tip-drop-coin'));
});

test('physical tank dimensions expand progressively from Tier 1 to Tier 6 and honor external UI insets', () => {
  assert.equal(TANK_TIER_SCALES.length, 7);
  const areas = [];
  for (let tier = 1; tier <= 6; tier++) {
    const r = aquariumTankRect(1280, 900, tier);
    areas.push(r.w * r.h);
    assert.ok(r.x > 0 && r.y > 0 && r.x + r.w < 1280 && r.y + r.h < 900);
    if (tier > 1) {
      const prev = aquariumTankRect(1280, 900, tier - 1);
      assert.ok(r.w > prev.w && r.h > prev.h, `tier ${tier} tank must be physically larger than tier ${tier - 1}`);
    }
  }
  const starter = aquariumTankRect(1280, 900, 1);
  const maxTank = aquariumTankRect(1280, 900, 6);
  assert.ok(starter.w <= maxTank.w * 0.62, 'starter tank should be noticeably smaller than max tank');
  assert.ok(starter.h <= maxTank.h * 0.66, 'starter tank height should be noticeably smaller than max tank');

  // External UI insets keep the tank border strictly outside top header & bottom dock
  const framed = aquariumTankRect(1280, 900, 6, { top: 82, bottom: 94, left: 32, right: 32 });
  assert.ok(framed.y >= 82, `tank top (${framed.y}) must clear top UI inset (82)`);
  assert.ok(framed.y + framed.h <= 900 - 94, `tank bottom (${framed.y + framed.h}) must clear bottom UI inset (94)`);
});

test('aquarium fish turn cleanly away from boundaries and swim continuously without stalling in starter and max tanks', () => {
  for (const tier of [1, 6]) {
    const tank = aquariumTankRect(1280, 900, tier);
    const specimens = [
      { id: 'school-1', speciesId: 'minnow', shape: 'oval' },
      { id: 'mermaid-1', speciesId: 'realm_4_sunken_coral_mermaid', shape: 'mermaid' },
      { id: 'seahorse-1', speciesId: 'golden_seahorse', shape: 'seahorse' },
      { id: 'bottom-1', speciesId: 'reef_crab', shape: 'crab' },
      { id: 'jelly-1', speciesId: 'moon_jellyfish', shape: 'jellyfish' },
      { id: 'hunter-1', speciesId: 'reef_shark', shape: 'shark' },
    ];
    const actors = specimens.map((s, idx) => {
      const a = {
        id: s.id,
        item: { instanceId: s.id, speciesId: s.speciesId },
        fish: { species: { id: s.speciesId, shape: s.shape }, direction: idx % 2 ? 1 : -1 },
        // Intentionally start half the fish pressed right at left/right/top/bottom walls!
        x: idx % 2 === 0 ? tank.x + 8 : tank.x + tank.w - 8,
        y: idx % 3 === 0 ? tank.y + 12 : tank.y + tank.h - 12,
        vx: idx % 2 === 0 ? -24 : 24,
        vy: idx % 3 === 0 ? -10 : 10,
        cruiseDir: idx % 2 === 0 ? -1 : 1,
        radius: 26,
        seed: idx + 1,
      };
      return a;
    });

    const placements = [
      { id: 'left-grass', x: 0.08, y: 0.9 },
      { id: 'right-grass', x: 0.92, y: 0.91 },
    ];

    const distances = new Map(actors.map(a => [a.id, 0]));
    const pinnedSteps = new Map(actors.map(a => [a.id, 0]));
    const dt = 0.033;

    for (let step = 0; step < 600; step++) {
      const t = step * dt;
      for (const a of actors) {
        const bounds = fishSwimBounds(a, tank);
        const profile = fishBehaviorProfile(a);
        const isMermaid = a.fish.species.shape === 'mermaid';
        const beh = fishBehavior(a, actors, t, tank.w, tank.h, { placements, tank });
        let ax = beh.ax;
        let ay = beh.ay;
        const turnZoneX = Math.min(bounds.safeW * 0.22, Math.max(28, a.radius * 1.25));
        const turnZoneY = Math.min(bounds.safeH * 0.22, Math.max(22, a.radius * 0.9));
        if (a.x < bounds.minX + turnZoneX) {
          const d = Math.max(0, Math.min(1, (bounds.minX + turnZoneX - a.x) / Math.max(1, turnZoneX)));
          ax += 34 + 92 * d * d;
          a.cruiseDir = 1;
        } else if (a.x > bounds.maxX - turnZoneX) {
          const d = Math.max(0, Math.min(1, (a.x - (bounds.maxX - turnZoneX)) / Math.max(1, turnZoneX)));
          ax -= 34 + 92 * d * d;
          a.cruiseDir = -1;
        }
        if (a.y < bounds.minY + turnZoneY) {
          const d = Math.max(0, Math.min(1, (bounds.minY + turnZoneY - a.y) / Math.max(1, turnZoneY)));
          ay += 24 + 68 * d * d;
        } else if (a.y > bounds.maxY - turnZoneY) {
          const d = Math.max(0, Math.min(1, (a.y - (bounds.maxY - turnZoneY)) / Math.max(1, turnZoneY)));
          ay -= 24 + 68 * d * d;
        }
        const speed = Math.max(12, beh.maxSpeed * beh.speedScale);
        a.vx = Math.max(-speed, Math.min(speed, a.vx + ax * dt));
        a.vy = Math.max(-speed * 0.62, Math.min(speed * 0.62, (a.vy + ay * dt) * Math.exp(-dt * 0.42)));
        const minCruise = isMermaid ? 18 : 11;
        if (Math.abs(a.vx) < minCruise) a.vx += (a.cruiseDir || 1) * dt * 34;

        const prevX = a.x, prevY = a.y;
        let nx = a.x + a.vx * dt;
        let ny = a.y + a.vy * dt;
        if (nx <= bounds.minX) { nx = bounds.minX; a.cruiseDir = 1; a.vx = Math.max(minCruise, Math.abs(a.vx) * 0.72); }
        else if (nx >= bounds.maxX) { nx = bounds.maxX; a.cruiseDir = -1; a.vx = -Math.max(minCruise, Math.abs(a.vx) * 0.72); }
        if (ny <= bounds.minY) { ny = bounds.minY; a.vy = Math.max(3, Math.abs(a.vy) * 0.55); }
        else if (ny >= bounds.maxY) { ny = bounds.maxY; a.vy = -Math.max(3, Math.abs(a.vy) * 0.55); }
        a.x = nx;
        a.y = ny;

        const moved = Math.hypot(a.x - prevX, a.y - prevY);
        distances.set(a.id, distances.get(a.id) + moved);
        if (step > 30 && (a.x <= bounds.minX + 1.5 || a.x >= bounds.maxX - 1.5)) {
          pinnedSteps.set(a.id, pinnedSteps.get(a.id) + 1);
        }
      }
    }

    for (const a of actors) {
      assert.ok(distances.get(a.id) > 180, `${a.id} at tier ${tier} must swim continuously (moved ${distances.get(a.id).toFixed(1)}px)`);
      assert.ok(pinnedSteps.get(a.id) < 25, `${a.id} at tier ${tier} must not get stuck on tank walls (pinned ${pinnedSteps.get(a.id)} steps)`);
    }
  }
});
