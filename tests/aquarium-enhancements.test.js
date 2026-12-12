import test from 'node:test';
import assert from 'node:assert/strict';
import { MERMAID_DESIGNS } from '../src/data/MermaidDesigns.js';
import { drawMermaid } from '../src/rendering/MermaidArtwork.js';
import { drawTrenchTardigrade, tardigradeLegs } from '../src/rendering/TrenchInvertebrateArt.js';
import { tipJarFillRatio, tipJarMarkup } from '../src/rendering/TipJarArt.js';
import { aquariumTankRect } from '../src/rendering/SanctuarySkyFrame.js';
import { AQUARIUM_LIMITS } from '../functions/shared/SanctuaryCatalog.js';
import { createSanctuary, advanceSanctuary, sanctuaryRewardProfile } from '../functions/shared/SanctuaryModel.js';
import { tipAquarium } from '../functions/aquarium.js';

function traceCanvas() {
  const ops = [];
  let depth = 0, blurUsed = false;
  const grad = () => ({ addColorStop() {} });
  const ctx = {
    canvas: { width: 200, height: 150 },
    save() { depth++; ops.push('save'); },
    restore() { depth--; ops.push('restore'); },
    beginPath() {}, closePath() {}, clip() {}, fill() {}, stroke() {},
    moveTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); },
    lineTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); },
    quadraticCurveTo(a, b, c, d) { assert.ok([a, b, c, d].every(Number.isFinite)); },
    bezierCurveTo(a, b, c, d, e, f) { assert.ok([a, b, c, d, e, f].every(Number.isFinite)); },
    ellipse(x, y, rx, ry) { assert.ok([x, y, rx, ry].every(Number.isFinite)); },
    arc(x, y, r) { assert.ok([x, y, r].every(Number.isFinite)); },
    roundRect() {}, rect() {}, fillRect() {},
    translate() {}, scale() {}, rotate() {},
    createLinearGradient: grad,
    createRadialGradient: grad,
    set shadowBlur(v) { if (v > 0) blurUsed = true; },
    get shadowBlur() { return 0; },
    set fillStyle(_) {}, set strokeStyle(_) {}, set lineWidth(_) {},
    set lineCap(_) {}, set lineJoin(_) {}, set globalAlpha(_) {},
    get globalAlpha() { return 1; },
  };
  return { ctx, depth: () => depth, blurUsed: () => blurUsed };
}

test('redesigned tardigrade draws finite geometry across animation phases without shadowBlur or leaked transforms', () => {
  for (const t of [0, 1.4, 5.2]) {
    const legs = tardigradeLegs(t);
    assert.equal(legs.length, 8);
    const mock = traceCanvas();
    assert.equal(drawTrenchTardigrade(mock.ctx, t), true);
    assert.equal(mock.depth(), 0);
    assert.equal(mock.blurUsed(), false);
  }
});

test('all mermaid variants use seashell tops and balanced canvas transforms', () => {
  for (const [id, design] of Object.entries(MERMAID_DESIGNS)) {
    assert.equal(design.bodiceType, 'shells', `${id} must cover breasts with seashells`);
    const mock = traceCanvas();
    assert.equal(drawMermaid(mock.ctx, { id, shape: 'mermaid' }, 1.2, { hairColor: design.hairColors[0] }), true);
    assert.equal(mock.depth(), 0);
    assert.equal(mock.blurUsed(), false);
  }
});

test('tank framing leaves clear sky borders while keeping tank dominant on desktop and mobile', () => {
  for (const [w, h] of [[1280, 900], [640, 1477]]) {
    const r = aquariumTankRect(w, h);
    assert.ok(r.x > 0 && r.y > 0 && r.x + r.w < w && r.y + r.h < h, `frame margins must surround tank at ${w}x${h}`);
    assert.ok((r.w * r.h) / (w * h) >= 0.78, `tank should occupy most of the viewport at ${w}x${h}`);
  }
});

test('tip jar fill level rises monotonically with contributions and renders coins dynamically', () => {
  assert.equal(tipJarFillRatio(0), 0);
  const fills = [0, 1, 3, 8, 20, 50].map(tipJarFillRatio);
  for (let i = 1; i < fills.length; i++) assert.ok(fills[i] > fills[i - 1]);
  assert.ok(!tipJarMarkup(0).includes('<ellipse'));
  assert.ok(tipJarMarkup(12).includes('<ellipse'));
});

test('legendary and mythic aquarium gems have viable odds, short cooldown, and increment tip counters', async () => {
  assert.ok(AQUARIUM_LIMITS.gemCooldown <= 4 * 3600000);
  const r1 = sanctuaryRewardProfile({ speciesId: 'star_weaver' });
  assert.ok(r1.gemChance >= 0.04 && r1.gemChance < 0.99);
  const save = { coins: 10, gems: 0, upgrades: { personalAquarium: 5 }, aquarium: { slottedItemIds: ['god'] }, inventory: [{ instanceId: 'god', speciesId: 'realm_7_deity', type: 'fish' }], stats: {} };
  const now = Date.UTC(2026, 11, 1, 12);
  const state = createSanctuary(save, now);
  advanceSanctuary(save, state, now + 10 * 60000, { allowGems: true, random: () => 0 });
  assert.equal(state.rewards.length, 1);
  assert.equal(state.rewards[0].kind, 'gem');
  assert.ok(state.rewards[0].y >= 0.3 && state.rewards[0].y <= 0.76, 'gem spawns above the bottom toolbar');

  const fv = { increment: value => ({ increment: value }), serverTimestamp: () => 1 };
  const records = new Map([
    ['captainSaves/v', { snapshot: JSON.stringify({ coins: 5 }), revision: 1 }],
    ['aquariums/h', { username: 'Host', tipCount: 2 }],
  ]);
  const db = {
    doc: path => path,
    runTransaction: async cb => cb({
      get: async p => ({ exists: records.has(p), data: () => records.get(p) }),
      set: (p, d) => { const cur = { ...records.get(p) }; for (const [k, v] of Object.entries(d)) cur[k] = v?.increment !== undefined ? (cur[k] || 0) + v.increment : v; records.set(p, cur); },
      update: (p, d) => records.set(p, { ...records.get(p), ...d }),
      create: (p, d) => records.set(p, d),
    }),
  };
  const tipped = await tipAquarium(db, 'v', 'h', 'tip-req-1234', fv, now);
  assert.equal(tipped.tipCount, 3);
  assert.equal(records.get('aquariums/h').tipCount, 3);
});
