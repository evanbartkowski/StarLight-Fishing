import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: k => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: k => storage.delete(k),
};

const { drawEventAtmosphere } = await import('../src/rendering/EventAtmosphere.js');
const { opticalState, OceanOptics } = await import('../src/rendering/OceanOptics.js');
const { WorldCycle } = await import('../src/systems/WorldCycle.js');
const { drawNaturalHazard } = await import('../src/entities/NaturalHazardArt.js');
const { Hazard } = await import('../src/entities/Hazard.js');
const { InteractiveFlora, FLORA_TYPES } = await import('../src/entities/InteractiveFlora.js');
const { Fish } = await import('../src/entities/Fish.js');
const { FISH_SPECIES } = await import('../src/data/FishData.js');
const { isBespokeSpecies, drawBespokeSpecies } = await import('../src/rendering/BespokeSpeciesArtwork.js');

function recordingCtx() {
  let saveDepth = 0;
  let maxShadowBlur = 0;
  const ops = [];
  const grad = { addColorStop() {} };
  const target = {
    globalAlpha: 1,
    shadowBlur: 0,
    lineWidth: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    canvas: { width: 1280, height: 720 },
    save() { saveDepth++; ops.push('save'); },
    restore() { saveDepth--; assert.ok(saveDepth >= 0, 'save/restore underflow'); ops.push('restore'); },
    createLinearGradient: (...args) => { for (const a of args) assert.ok(Number.isFinite(a)); return grad; },
    createRadialGradient: (...args) => { for (const a of args) assert.ok(Number.isFinite(a)); return grad; },
    setLineDash() {},
  };
  const ctx = new Proxy(target, {
    get(obj, prop) {
      if (prop in obj) return obj[prop];
      return (...args) => {
        for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), `non-finite ${String(prop)}: ${a}`);
        ops.push(String(prop));
      };
    },
    set(obj, prop, val) {
      if (prop === 'shadowBlur' && Number(val) > maxShadowBlur) maxShadowBlur = Number(val);
      obj[prop] = val;
      return true;
    },
  });
  return { ctx, ops, getSaveDepth: () => saveDepth, getMaxShadowBlur: () => maxShadowBlur };
}

test('global event atmospheres and optical surface states render rich zero-shadowBlur surface effects', () => {
  for (const id of ['abyssal_storm', 'blood_moon', 'aurora_borealis']) {
    const rec = recordingCtx();
    drawEventAtmosphere(rec.ctx, { active: true, id }, 0.65, 1280, 720, 220, 0, 1);
    assert.equal(rec.getSaveDepth(), 0, `${id} balances save/restore`);
    assert.equal(rec.getMaxShadowBlur(), 0, `${id} avoids shadowBlur`);
    assert.ok(rec.ops.length >= 45, `${id} renders detailed multi-layer surface atmosphere (got ${rec.ops.length})`);
  }

  // Optical states activate enhanced surface rendering across Abyssal Storm, Blood Moon, Aurora, Rain & Fog
  // while dramaticWater stays reserved for full storms (>=0.75) so thermoclines & hook foam stay calm in ordinary rain
  const optics = new OceanOptics();
  for (const [weather, event] of [['CLEAR', 'abyssal_storm'], ['CLEAR', 'blood_moon'], ['CLEAR', 'aurora_borealis'], ['RAIN', null], ['FOG', null]]) {
    optics.state = opticalState({ weather, event });
    assert.equal(optics.enhancedSurface, true, `${weather}/${event} enables enhanced surface optics`);
  }

  // WorldCycle updates rain streaks & splash crowns during Abyssal Storm even when base weather is CLEAR
  const cycle = new WorldCycle();
  cycle.weather = 'CLEAR';
  cycle.getGlobalEvent = () => ({ active: true, id: 'abyssal_storm', sky: { isNight: true } });
  cycle.update(160, 1280, 220);
  assert.ok(cycle.rainDrops.length > 50, 'Abyssal Storm drives storm rain streaks');
  const wRec = recordingCtx();
  cycle.renderWeatherEffects(wRec.ctx, 0, 1280, 720, 220);
  assert.equal(wRec.getSaveDepth(), 0);
  assert.equal(wRec.getMaxShadowBlur(), 0);
});

test('wrecks, boulders, logs, and razor kelp each render multiple distinct artistic variants cleanly', () => {
  const counts = { wreck: 4, boulder: 4, log: 3, plant: 3 };
  for (const [kind, total] of Object.entries(counts)) {
    const sigs = new Set();
    for (let v = 0; v < total; v++) {
      const rec = recordingCtx();
      drawNaturalHazard(rec.ctx, kind, 36, 1.4, v, 1, { artVariant: v });
      assert.equal(rec.getSaveDepth(), 0, `${kind} v${v} balances canvas stack`);
      assert.equal(rec.getMaxShadowBlur(), 0, `${kind} v${v} avoids shadowBlur`);
      assert.ok(rec.ops.length >= 25, `${kind} v${v} draws substantial geometry`);
      sigs.add(rec.ops.join(','));
    }
    assert.equal(sigs.size, total, `${kind} produces ${total} distinct silhouettes`);
  }

  // Hazard instances assign deterministic varied artVariant values across coordinates
  const seen = new Set();
  for (let i = 0; i < 16; i++) {
    const h = new Hazard({ id: 'realm_1_hazard_3', zone: 1, realmStyle: 'reef', variant: 3, radius: 48 }, 120 + i * 73, 400 + i * 51);
    seen.add(h.artVariant % 4);
  }
  assert.ok(seen.size >= 3, 'spawned wrecks naturally vary across multiple hull designs');
});

test('seahorses move noticeably more actively (especially in Realm 1) while staying upright and smooth', () => {
  const r1Seahorses = FISH_SPECIES.filter(s => s.shape === 'seahorse' && (s.zone === 1 || (s.seas || []).includes(1)));
  const r2SeahorseSp = FISH_SPECIES.find(s => s.shape === 'seahorse' && s.zone === 2);
  assert.ok(r1Seahorses.length >= 1 && r2SeahorseSp);

  const measure = (sp) => {
    const midDepth = ((sp.minDepth || 15) + Math.min(sp.maxDepth || 60, (sp.minDepth || 15) + 40)) * 0.5;
    const f = new Fish(sp, 600, 220 + midDepth * 15, { shinyChance: 0 });
    f.evasion = null;
    f.isDashing = false;
    let totalDist = 0, maxStep = 0, maxPitch = 0, minY = f.y, maxY = f.y;
    for (let i = 0; i < 180; i++) {
      const px = f.x, py = f.y;
      f.update(1000 / 60, 2000, null);
      const step = Math.hypot(f.x - px, f.y - py);
      totalDist += step;
      maxStep = Math.max(maxStep, step);
      maxPitch = Math.max(maxPitch, Math.abs(f.swimAngle));
      minY = Math.min(minY, f.y);
      maxY = Math.max(maxY, f.y);
    }
    return { totalDist, maxStep, maxPitch, verticalSpan: maxY - minY };
  };

  for (const sp of r1Seahorses) {
    const m1 = measure(sp);
    assert.ok(m1.maxPitch < 0.18, `${sp.name} stays upright`);
    assert.ok(m1.maxStep < 3, `${sp.name} glides smoothly without jumping`);
    assert.ok(m1.totalDist > 75 && m1.verticalSpan > 15, `${sp.name} moves actively (dist=${m1.totalDist.toFixed(1)}, vSpan=${m1.verticalSpan.toFixed(1)})`);
  }
  const m2 = measure(r2SeahorseSp);
  assert.ok(m2.maxPitch < 0.18 && m2.maxStep < 3 && m2.totalDist > 50, `deeper seahorse glides actively (dist=${m2.totalDist.toFixed(1)})`);
});

test('all 7 seas provide 3 distinct botanical flora variants with zero shadowBlur and reduced-motion freeze', () => {
  const prev = globalThis.__starlightSettings;
  try {
    globalThis.__starlightSettings = { reducedMotion: false };
    for (let sea = 1; sea <= 7; sea++) {
      const sigs = new Set();
      for (let v = 0; v < 3; v++) {
        const fl = new InteractiveFlora({ ...FLORA_TYPES[sea], floraVariant: v }, 300 + v * 50, 600);
        fl.timer = 1.5;
        const rec = recordingCtx();
        fl.render(rec.ctx, 100);
        assert.equal(rec.getSaveDepth(), 0, `sea ${sea} flora v${v} balances stack`);
        assert.equal(rec.getMaxShadowBlur(), 0, `sea ${sea} flora v${v} uses zero shadowBlur`);
        assert.ok(rec.ops.length > 25, `sea ${sea} flora v${v} has rich botanical detail`);
        sigs.add(rec.ops.join(','));
      }
      assert.equal(sigs.size, 3, `sea ${sea} renders 3 structurally distinct flora species`);
    }

    globalThis.__starlightSettings = { reducedMotion: true };
    for (let sea = 1; sea <= 7; sea++) {
      for (let v = 0; v < 3; v++) {
        const fl = new InteractiveFlora({ ...FLORA_TYPES[sea], floraVariant: v }, 300, 600);
        const r1 = recordingCtx(), r2 = recordingCtx();
        fl.timer = 0.2; fl.render(r1.ctx, 0);
        fl.timer = 8.4; fl.render(r2.ctx, 0);
        assert.deepEqual(r1.ops, r2.ops, `sea ${sea} flora v${v} freezes under reduced motion`);
      }
    }
  } finally {
    globalThis.__starlightSettings = prev;
  }
});

test('Eternity Sail Emperor and celestial Unwritten Starfish render bespoke artwork cleanly', () => {
  const emperor = FISH_SPECIES.find(s => s.id === 'realm_7_eternity_sail_emperor');
  const starfish = FISH_SPECIES.find(s => s.id === 'realm_7_unwritten_starfish');
  assert.ok(emperor && isBespokeSpecies(emperor), 'Eternity Sail Emperor uses bespoke art');
  assert.ok(starfish && isBespokeSpecies(starfish), 'Unwritten Starfish uses bespoke celestial art');
  assert.equal(starfish.shape, 'starfish', 'Unwritten Starfish uses starfish shape');

  for (const sp of [emperor, starfish]) {
    const rec = recordingCtx();
    const drawn = drawBespokeSpecies(rec.ctx, sp, sp.primaryColor, sp.secondaryColor, sp.finColor, 1.2);
    assert.equal(drawn, true);
    assert.equal(rec.getSaveDepth(), 0, `${sp.name} balances canvas stack`);
    assert.equal(rec.getMaxShadowBlur(), 0, `${sp.name} avoids shadowBlur`);
    assert.ok(rec.ops.length >= 60, `${sp.name} renders rich bespoke detail (got ${rec.ops.length})`);
  }
});
