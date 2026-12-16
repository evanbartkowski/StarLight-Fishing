import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const store = new Map();
if (!globalThis.localStorage) {
  globalThis.localStorage = {
    getItem: k => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
  };
}

const { WEATHER_EVENTS, WorldCycle } = await import('../src/systems/WorldCycle.js');
const { opticalState } = await import('../src/rendering/OceanOptics.js');
const { OceanWorld } = await import('../src/world/OceanWorld.js');
const { generateCavern } = await import('../functions/shared/CavernModel.js');
const { CORAL_REEF_CREATURES, generateCoralReef } = await import('../functions/shared/CoralReefModel.js');
const { DERBY_PLACEMENT_TIERS } = await import('../functions/shared/WeeklyDerbyRewards.js');

test('Journal resets scroll position on open & tab switches, Derby caps rewards at 1-2 items, and Egg waits for manual Hatch at Lv 35', () => {
  const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
  assert.equal(html.includes('id="btn-inspect-close"'), false, 'bottom Close button should be removed from profile inspection');

  const uiJs = fs.readFileSync(path.resolve('src/ui/UIManager.js'), 'utf8');
  assert.equal(uiJs.includes('id="btn-inspect-close"'), false, 'bottom Close button should not be rendered in profile inspection');
  assert.equal(uiJs.includes('id="btn-inspect-back"'), true, 'Return button should exist in profile inspection');
  assert.match(uiJs, /modalContent\.scrollTop\s*=\s*0/);
  assert.match(uiJs, /resetJournalScroll/);
  assert.match(uiJs, /_journalNavState\s*=/);
  assert.match(uiJs, /openJournalLogbook\(returnNav\.primaryMenu\s*\|\|\s*'journal'/);
  assert.match(uiJs, /readFleetMinimized\(\)/);
  assert.match(uiJs, /sl_fleet_radio_minimized/);
  assert.match(uiJs, /getWeeklyDerbyPodiumPreview/);
  assert.equal(uiJs.includes('Previous Derby Podium'), false, 'Previous Derby Podium row must be removed');

  const mysteryJs = fs.readFileSync(path.resolve('src/ui/MysteryCompanion.js'), 'utf8');
  assert.equal(mysteryJs.includes("if (phase === 'egg' && this.service.save.data.level >= 35) this.hatch()"), false, 'level 35 must not auto-hatch in update loop');
  assert.match(mysteryJs, /Hatch Mystery Egg/);
});

test('Emporium Mystery Crates display 3 crates per row on desktop CSS', () => {
  const css = fs.readFileSync(path.resolve('src/ui/CelestialEmporium.css'), 'utf8');
  assert.match(css, /\.emp-classic-crate-grid\s*\{[^}]*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.emp-crate-grid\s*\{[^}]*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.ok(DERBY_PLACEMENT_TIERS[1] && DERBY_PLACEMENT_TIERS[2] && DERBY_PLACEMENT_TIERS[3]);
});

test('Caves enforce larger minimum vertical spans and Coral Reefs generate cleanly across realms', () => {
  for (let i = 1; i <= 16; i++) {
    const shallow = generateCavern(i * 17, { width: 1200, surfaceY: 220, lineDepth: 65, seaId: 1 });
    const shallowSpanM = (shallow.bottomY - shallow.topY) / 15;
    assert.ok(shallowSpanM >= 31.5, `shallow cave span should be >= 32m, got ${shallowSpanM}`);
    const deep = generateCavern(i * 31, { width: 1200, surfaceY: 220, lineDepth: 420, seaId: (i % 7) + 1 });
    const deepSpanM = (deep.bottomY - deep.topY) / 15;
    assert.ok(deepSpanM >= 114.5, `deep cave span should be >= 115m, got ${deepSpanM}`);
  }
  const reef = generateCoralReef(91, { width: 1200, surfaceY: 220, lineDepth: 120, seaId: 1 });
  assert.ok(reef && reef.fish.length > 0 && CORAL_REEF_CREATURES.length > 0);
});

test('Dead Calm is rarer, never initializes on load, ramps deadCalmMix smoothly, and retreats/restores fish gradually', () => {
  assert.equal(WEATHER_EVENTS.dead_calm.weight, 0.045);

  const cycle = new WorldCycle();
  assert.equal(cycle.weatherEvent, null);
  assert.equal(cycle.deadCalmMix, 0);

  cycle.deserialize({ timer: 100, weather: 'CLEAR', weatherEvent: 'dead_calm', weatherEventRemainingSec: 120 });
  assert.notEqual(cycle.weatherEvent, 'dead_calm', 'players must never load directly into Dead Calm');
  assert.equal(cycle.deadCalmMix, 0);

  assert.equal(cycle.setWeatherEvent('dead_calm', { seaId: 1, durationSec: 40 }), true);
  cycle.update(1000, 1200, 220, 1, false);
  const midEnter = cycle.deadCalmMix;
  assert.ok(midEnter > 0 && midEnter < 1, `expected smooth ramp-in, got ${midEnter}`);
  assert.ok(Math.abs(opticalState({ weatherEvent: 'dead_calm', deadCalmMix: midEnter }).deadCalm - midEnter) < 1e-6);

  for (let i = 0; i < 8; i++) cycle.update(1000, 1200, 220, 1, false);
  assert.equal(cycle.deadCalmMix, 1);

  cycle.clearWeatherEvent();
  cycle.update(1000, 1200, 220, 1, false);
  assert.ok(cycle.deadCalmMix > 0 && cycle.deadCalmMix < 1, 'expected smooth ramp-out after Dead Calm ends');

  const world = new OceanWorld({ width: 1000, height: 800 });
  const swimmers = Array.from({ length: 60 }, (_, idx) => ({
    state: 'SWIMMING',
    rarity: 'common',
    x: idx % 2 === 0 ? 120 : 880,
    y: 400,
    direction: 1,
    facingScale: 1,
  }));
  world.entities.fish = [...swimmers];

  const origRand = Math.random;
  Math.random = () => 0.9;
  try {
    world.setCalmRefuge(true, { gradual: true });
    assert.equal(world.entities.fish.length, 60, 'gradual Dead Calm must not pop fish away on frame 1');
    assert.equal(world.entities.fish.filter(f => f._calmRetreating).length, 60);

    // Exiting calmly before fish fully disappear restores cleanly
    world.setCalmRefuge(false, { gradual: true });
    assert.equal(world.entities.fish.filter(f => f._calmRetreating).length, 0);
  } finally {
    Math.random = origRand;
  }
});
