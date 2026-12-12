import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VoyageNarration } from '../src/audio/VoyageNarration.js';
import { drawVesselHull, getVesselLayout, getVesselRig } from '../src/rendering/VesselRenderer.js';
import { RARITY_BALANCE, normalizeBandRarityWeights } from '../src/data/BalanceConfig.js';
import { generateCavern } from '../functions/shared/CavernModel.js';
import { CAVERN_MYTHICAL_FISH } from '../functions/shared/CavernCatalog.js';
import { checkMythicSpawn } from '../src/data/legendaries.js';

test('VoyageNarration.slowEnding stretches the ending whoosh cleanly on Web Audio and HTMLAudio', async (t) => {
  const rateEvents = [];
  const gainEvents = [];
  const ctx = {
    currentTime: 17.55,
    state: 'running',
    destination: {},
    createGain: () => ({
      gain: {
        value: 0.7,
        setTargetAtTime(v) { this.value = v; },
        setValueAtTime(v, when) { gainEvents.push({ op: 'set', v, when }); },
        linearRampToValueAtTime(v, when) { gainEvents.push({ op: 'ramp', v, when }); },
      },
      connect() {},
      disconnect() {},
    }),
    createBufferSource: () => ({
      playbackRate: {
        setValueAtTime(v, when) { rateEvents.push({ op: 'set', v, when }); },
        linearRampToValueAtTime(v, when) { rateEvents.push({ op: 'ramp', v, when }); },
      },
      connect() {},
      disconnect() {},
      start() {},
      stop() {},
    }),
  };

  const track = new VoyageNarration(ctx, { volume: 0.7 });
  track.buffer = { duration: 19.056 };
  track.duration = 19.056;
  await track.play();
  track.started = 0; // simulate t = 17.55s into playback
  track.slowEnding(0.64, 0.28);
  // Idempotent second call must not reschedule
  track.slowEnding(0.5, 0.1);

  assert.equal(rateEvents.length, 2);
  assert.deepEqual(rateEvents[0], { op: 'set', v: 1, when: 17.55 });
  assert.equal(rateEvents[1].op, 'ramp');
  assert.equal(rateEvents[1].v, 0.64);
  assert.ok(Math.abs(rateEvents[1].when - 17.83) < 1e-6);
  assert.equal(gainEvents.length, 2, 'schedules micro-fade on stretched tail');
  assert.equal(gainEvents[1].v, 0);
  track.destroy();

  // HTMLAudio fallback path sets preservesPitch = false and eases playbackRate
  const prevAudio = globalThis.Audio;
  let el;
  globalThis.Audio = class {
    constructor() { this.duration = 19.056; this.currentTime = 17.55; this.playbackRate = 1; this.events = new Map(); el = this; }
    addEventListener(n, fn) { this.events.set(n, fn); }
    removeEventListener(n) { this.events.delete(n); }
    load() { queueMicrotask(() => this.events.get('loadedmetadata')?.()); }
    play() { return Promise.resolve(); }
    pause() {}
    removeAttribute() {}
  };
  t.after(() => { if (prevAudio) globalThis.Audio = prevAudio; else delete globalThis.Audio; });

  const native = new VoyageNarration(null, { volume: 0.7 });
  await native.load();
  await native.play();
  native.slowEnding(0.64, 0.05);
  assert.equal(el.preservesPitch, false);
  await new Promise(r => setTimeout(r, 90));
  assert.ok(el.playbackRate <= 0.66 && el.playbackRate >= 0.63, `expected slowed playbackRate ~0.64, got ${el.playbackRate}`);
  native.destroy();
});

test('Daily Check-In Back to settings button uses themed button classes instead of unstyled default', () => {
  const uiSrc = readFileSync(new URL('../src/ui/UIManager.js', import.meta.url), 'utf8');
  assert.match(
    uiSrc,
    /class="btn btn-secondary captain-return daily-settings-return" id="daily-back-settings"/,
    'daily-back-settings must carry themed button classes'
  );
  const css = readFileSync(new URL('../src/ui/DailyCalendar.css', import.meta.url), 'utf8');
  assert.match(css, /\.daily-settings-return\s*\{[^}]*background:/, 'daily-settings-return must define themed dark background');
});

test('Tier 0 Weathered Dinghy renders cleanly without floating orb or carved figurehead while preserving seat/rig layout', () => {
  let saveDepth = 0;
  const arcCalls = [];
  const state = { globalAlpha: 1, shadowBlur: 0, lineWidth: 1, fillStyle: '', strokeStyle: '' };
  const ctx = new Proxy(state, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
        return (...args) => {
          for (const a of args) assert.ok(Number.isFinite(a));
          return { addColorStop() {} };
        };
      }
      return (...args) => {
        if (prop === 'save') saveDepth++;
        if (prop === 'restore') saveDepth--;
        if (prop === 'arc') arcCalls.push({ x: args[0], y: args[1], r: args[2], fill: state.fillStyle });
        for (const a of args) {
          if (typeof a === 'number') assert.ok(Number.isFinite(a), `${String(prop)} got non-finite ${a}`);
        }
      };
    },
  });

  drawVesselHull(ctx, 0, 140, 40, 1.2, { hullStyle: 'standard', night: 0 });
  assert.equal(saveDepth, 0, 'Tier 0 dinghy render must balance save/restore');
  // Floating midair orb previously sat at (0, -24, r=3.8)
  assert.equal(
    arcCalls.some(a => Math.abs(a.x) < 1 && Math.abs(a.y + 24) < 1 && a.r >= 3.5),
    false,
    'Tier 0 dinghy must not draw floating midair orb at (0, -24)'
  );
  // Layout & rig remain aligned for captain and companions
  const layout = getVesselLayout(0, 140, 40, 'standard');
  const rig = getVesselRig(0, 140, 40, 'standard', 1);
  assert.deepEqual(layout.anglerPos, { x: 0, y: -10 });
  assert.ok(Number.isFinite(rig.rodTip.x) && Number.isFinite(rig.rodTip.y));
});

test('Legendary rarity caps hold in premium-only bands, mythic rolls stay rare, and caves do not guarantee mythicals', () => {
  // 1. Premium-only band (no common/uncommon, like Sea 1 at 1000m-1500m) still caps legendary share
  const premiumOnly = [
    { item: { id: 'r1', rarity: 'rare' } },
    { item: { id: 'e1', rarity: 'epic' } },
    { item: { id: 'l1', rarity: 'legendary' } },
  ];
  const probs = normalizeBandRarityWeights(premiumOnly, [0.2, 0.1, 0.5], 1200);
  const sum = probs.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-6);
  const expectedCap = RARITY_BALANCE.bandCeilings.legendary + (1200 / 2000) * 0.0080;
  assert.ok(probs[2] <= expectedCap + 1e-6, `legendary share ${probs[2]} must respect cap ${expectedCap} even without commons`);

  // 2. Cavern mythicals are rare across 200 generated deep caves rather than 100% guaranteed
  const mythicIds = new Set(CAVERN_MYTHICAL_FISH.map(f => f.id));
  let mythicCaves = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const cave = generateCavern(seed * 97, { width: 1200, surfaceY: 220, lineDepth: 1200, seaId: (seed % 7) + 1, minTopMeters: 55 });
    if (cave.fish.some(f => mythicIds.has(f.speciesId))) mythicCaves++;
  }
  assert.ok(mythicCaves > 8 && mythicCaves < 85, `expected ~14-24% of deep caves to hold a cave mythic (got ${mythicCaves}/200)`);

  // 3. checkMythicSpawn stays meaningfully rarer than old 0.75 factor while preserving ultra-rare <= 1% species
  const origRandom = Math.random;
  try {
    let calls = 0;
    const seq = Array.from({ length: 1000 }, (_, i) => (i + 0.5) / 1000);
    Math.random = () => seq[calls++ % seq.length];
    let standardHits = 0;
    const sample = { spawnConditions: { timesOfDay: ['DAY'], weathers: ['CLEAR'], minDepth: 200, chance: 0.10 } };
    for (let i = 0; i < 1000; i++) {
      if (checkMythicSpawn(sample, 'DAY', 'CLEAR', 500)) standardHits++;
    }
    assert.equal(standardHits, 45, '0.10 chance mythic rolls at 4.5% (0.45x)');
  } finally {
    Math.random = origRandom;
  }
});
