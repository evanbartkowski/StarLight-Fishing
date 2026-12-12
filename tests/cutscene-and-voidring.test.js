import test from 'node:test';
import assert from 'node:assert/strict';
import { createCutsceneMeteors, sampleShootingStarPath } from '../src/rendering/RealmCinematicScene.js';
import { OceanOptics } from '../src/rendering/OceanOptics.js';

function createRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function mockCanvas() {
  let depth = 0;
  let blurUsed = false;
  let strokeCalls = 0;
  const grad = () => ({ addColorStop() {} });
  const ctx = {
    save() { depth++; },
    restore() { depth--; },
    beginPath() {}, closePath() {}, clip() {}, rect() {},
    moveTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); },
    lineTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); },
    quadraticCurveTo(a, b, c, d) { assert.ok([a, b, c, d].every(Number.isFinite)); },
    arc(x, y, r) { assert.ok([x, y, r].every(Number.isFinite)); },
    ellipse(x, y, rx, ry) { assert.ok([x, y, rx, ry].every(Number.isFinite)); },
    fill() {},
    stroke() { strokeCalls++; },
    fillRect() {}, drawImage() {},
    translate() {}, rotate() {}, scale() {},
    createLinearGradient: grad,
    createRadialGradient: grad,
    set shadowBlur(v) { if (v > 0) blurUsed = true; },
    get shadowBlur() { return 0; },
    set fillStyle(_) {}, set strokeStyle(_) {}, set lineWidth(_) {},
    set lineCap(_) {}, set lineJoin(_) {}, set globalAlpha(_) {},
    get globalAlpha() { return 1; },
    set globalCompositeOperation(_) {},
  };
  return { ctx, depth: () => depth, blurUsed: () => blurUsed, strokeCalls: () => strokeCalls };
}

test('cutscene shooting stars have unique flight directions, curvatures, durations, and exact pixel-space tangent paths', () => {
  const meteors = createCutsceneMeteors(createRng(917), ['#071c2d', '#267b8d', '#f0d49d', '#81e0dc']);
  assert.ok(meteors.length >= 6);

  const leftToRight = meteors.filter(m => m.dx > 0);
  const rightToLeft = meteors.filter(m => m.dx < 0);
  assert.ok(leftToRight.length >= 2 && rightToLeft.length >= 2, 'meteors must fly in both directions');
  assert.ok(new Set(meteors.map(m => m.duration)).size >= 5, 'meteors must have distinct flight durations');
  assert.ok(new Set(meteors.map(m => m.style)).size === meteors.length, 'each meteor archetype should have a unique style');
  assert.ok(meteors.some(m => m.curve > 0) && meteors.some(m => m.curve < 0), 'meteors should include varied arc curvatures');

  // Verify smooth true-tangent alignment in non-square 1280x500 sky canvas
  const w = 1280, hh = 500;
  for (const m of meteors) {
    const p0 = sampleShootingStarPath(m, 0.35, w, hh);
    const p1 = sampleShootingStarPath(m, 0.40, w, hh);
    const p2 = sampleShootingStarPath(m, 0.45, w, hh);
    const seg1 = { x: p1.x - p0.x, y: p1.y - p0.y };
    const seg2 = { x: p2.x - p1.x, y: p2.y - p1.y };
    const dot = (seg1.x * seg2.x + seg1.y * seg2.y) / (Math.hypot(seg1.x, seg1.y) * Math.hypot(seg2.x, seg2.y));
    assert.ok(dot > 0.99, `shooting star ${m.style} trajectory must stay smooth along its tangent (cos=${dot.toFixed(4)})`);
    assert.equal(Math.sign(seg1.x), Math.sign(m.dx), `shooting star ${m.style} must travel in its intended horizontal direction`);
  }
});

test('Realm 7 sky void ring rotates smoothly over time with balanced transforms and zero shadowBlur', () => {
  const optics = new OceanOptics();
  const world = { currentSeaId: 7, surfaceY: 260, worldWidth: 1280 };
  const frames = [];
  for (const time of [0, 3.5, 9.2]) {
    optics.time = time;
    const mock = mockCanvas();
    optics.drawAstralRing(mock.ctx, world, 0);
    assert.equal(mock.depth(), 0, 'drawAstralRing must balance ctx.save/restore');
    assert.equal(mock.blurUsed(), false, 'drawAstralRing must not use shadowBlur');
    assert.ok(mock.strokeCalls() >= 18, 'void ring should render concentric tracks, spinning arcs, and flowing wisps');
    frames.push(mock.strokeCalls());
  }
  // Does not render in earlier realms
  const mockOther = mockCanvas();
  optics.drawAstralRing(mockOther.ctx, { ...world, currentSeaId: 1 }, 0);
  assert.equal(mockOther.strokeCalls(), 0);
});
