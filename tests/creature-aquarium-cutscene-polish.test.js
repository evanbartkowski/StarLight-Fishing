import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';

const storage = new Map();
globalThis.localStorage = {
  getItem: k => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: k => storage.delete(k),
};

const { MYTHICAL_RARE_CREATURES } = await import('../src/data/RareCreaturesData.js');
const { FISH_SPECIES } = await import('../src/data/FishData.js');
const { LEGENDARY_SPECIES } = await import('../src/data/legendaries.js');
const { MERMAID_DESIGNS } = await import('../src/data/MermaidDesigns.js');
const { drawRareEncounterCreature } = await import('../src/rendering/ChronoVoidArtwork.js');
const { drawExoticFishArtwork } = await import('../src/rendering/ExoticFishArtwork.js');
const { drawShoalsFish } = await import('../src/rendering/ShoalsFishArtwork.js');
const { drawMarineCreature } = await import('../src/rendering/MarineCreatureSilhouettes.js');
const { drawLegendaryOrGodTier } = await import('../src/rendering/LegendaryArtwork.js');
const { drawSanctuaryReward } = await import('../src/rendering/SanctuaryRewardArtwork.js');
const { drawRealmAuroraField, REALM_AURORA_THEMES } = await import('../src/rendering/RealmCinematicScene.js');
const { REALM_PERK_VOOSH_ASSETS, pickRealmVooshAsset, playRealmImpact } = await import('../src/audio/RealmImpact.js');
const { TIP_JAR_CAPACITIES, TIP_JAR_INTERVAL_MS, tipJarCapacity, createSanctuary, advanceSanctuary } = await import('../functions/shared/SanctuaryModel.js');
const { Fish } = await import('../src/entities/Fish.js');
const { specimen } = await import('../src/ui/CatchCard.js');

function traceCtx() {
  let depth = 0, blurUsed = false, ops = 0;
  const grad = () => ({ addColorStop() {} });
  const ctx = {
    canvas: { width: 800, height: 600 },
    save() { depth++; },
    restore() { depth--; assert.ok(depth >= 0, 'save/restore underflow'); },
    beginPath() {}, closePath() {}, clip() {},
    moveTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); ops++; },
    lineTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); ops++; },
    quadraticCurveTo(a, b, c, d) { assert.ok([a, b, c, d].every(Number.isFinite)); ops++; },
    bezierCurveTo(a, b, c, d, e, f) { assert.ok([a, b, c, d, e, f].every(Number.isFinite)); ops++; },
    arc(x, y, r) { assert.ok([x, y, r].every(Number.isFinite)); ops++; },
    ellipse(x, y, rx, ry) { assert.ok([x, y, rx, ry].every(Number.isFinite)); ops++; },
    rect() { ops++; }, roundRect() { ops++; }, fillRect() { ops++; }, strokeRect() { ops++; },
    fill() { ops++; }, stroke() { ops++; },
    translate() {}, rotate() {}, scale() {},
    createLinearGradient: grad, createRadialGradient: grad,
    set shadowBlur(v) { if (v > 0) blurUsed = true; },
    get shadowBlur() { return 0; },
    set fillStyle(_) {}, set strokeStyle(_) {}, set lineWidth(_) {},
    set lineCap(_) {}, set lineJoin(_) {}, set globalAlpha(_) {},
    get globalAlpha() { return 1; },
    set globalCompositeOperation(_) {},
  };
  return { ctx, depth: () => depth, blurUsed: () => blurUsed, ops: () => ops };
}

test('Hermit-Crab Village is much larger, rarer spawning, and richly detailed without shadowBlur', () => {
  const sp = MYTHICAL_RARE_CREATURES.find(s => s.id === 'hermit_crab_village');
  assert.ok(sp);
  assert.ok(sp.scaleFactor >= 2.8, `expected larger Hermit-Crab Village scaleFactor, got ${sp.scaleFactor}`);
  assert.ok(sp.spawnChance <= 0.018, `expected rarer Hermit-Crab Village spawnChance, got ${sp.spawnChance}`);
  const mock = traceCtx();
  assert.equal(drawRareEncounterCreature(mock.ctx, sp, sp.primaryColor, sp.secondaryColor, sp.finColor, 1.5, {}), true);
  assert.equal(mock.depth(), 0);
  assert.equal(mock.blurUsed(), false);
  assert.ok(mock.ops() > 140, `expected richly detailed village geometry, got ${mock.ops()} ops`);
});

test('Mermaids support multiple hair and tail color varieties and save/restore cleanly', () => {
  const mermaids = [...FISH_SPECIES, ...LEGENDARY_SPECIES].filter(s => s.shape === 'mermaid');
  assert.ok(mermaids.length >= 7);
  for (const sp of mermaids) {
    const design = MERMAID_DESIGNS[sp.id];
    assert.ok(design.hairColors.length >= 4, `${sp.id} needs >= 4 hair colors`);
    assert.ok(design.tailColors.length >= 4, `${sp.id} needs >= 4 tail colors`);
    const f = new Fish(sp, 220, 1400, { shinyChance: 0 });
    assert.ok(design.hairColors.includes(f.hairColor));
    assert.ok(design.tailColors.includes(f.tailColor));
    const restored = specimen({ speciesId: sp.id, hairColor: design.hairColors[1], tailColor: design.tailColors[2] }, 200, 180);
    assert.equal(restored.hairColor, design.hairColors[1]);
    assert.equal(restored.tailColor, design.tailColors[2]);
  }
});

test('Cinder Coelacanth, Nautiluses, Crowned Reef Leviathan, and Seraphic Ribbon Eel render cleanly', () => {
  const cinder = FISH_SPECIES.find(s => s.id === 'cinder_coelacanth');
  const glassNaut = FISH_SPECIES.find(s => s.id === 'realm_1_deep_1');
  const chamberedNaut = FISH_SPECIES.find(s => s.id === 'realm_1_chambered_nautilus');
  const crownedLev = FISH_SPECIES.find(s => s.id === 'realm_1_deep_2');
  const seraphEel = FISH_SPECIES.find(s => s.id === 'seraph_fish');
  assert.ok(cinder && glassNaut && chamberedNaut && crownedLev && seraphEel);
  assert.ok(crownedLev.scaleFactor >= 7.2, `Crowned Reef Leviathan should be larger (got ${crownedLev.scaleFactor})`);

  for (const [label, fn] of [
    ['cinder_coelacanth', c => drawExoticFishArtwork(c, cinder, 2.4, {})],
    ['royal_glass_nautilus', c => drawExoticFishArtwork(c, glassNaut, 1.8, {})],
    ['chambered_nautilus', c => drawShoalsFish(c, chamberedNaut, '#d8be91', '#fff0c8', '#a7734e', 1.6, {})],
    ['silhouette_nautilus', c => drawMarineCreature(c, 'nautilus', '#38bdf8', '#bae6fd', '#f59e0b', 1.2, 2.0, {}, {})],
    ['crowned_reef_leviathan', c => drawLegendaryOrGodTier(c, crownedLev, crownedLev.primaryColor, crownedLev.secondaryColor, crownedLev.finColor, 2.2, {})],
    ['seraphic_ribbon_eel', c => drawLegendaryOrGodTier(c, seraphEel, seraphEel.primaryColor, seraphEel.secondaryColor, seraphEel.finColor, 2.2, {})],
  ]) {
    const mock = traceCtx();
    assert.equal(fn(mock.ctx), true, `${label} should render`);
    assert.equal(mock.depth(), 0, `${label} balanced save/restore`);
    assert.equal(mock.blurUsed(), false, `${label} zero shadowBlur`);
    assert.ok(mock.ops() > 40, `${label} rich geometry (got ${mock.ops()})`);
  }
});

test('Aquarium Tip Jar capacity scales per aquarium upgrade tier up to 50,000 max and cute sparkly gems render cleanly', () => {
  assert.equal(TIP_JAR_CAPACITIES.length, 7);
  assert.equal(tipJarCapacity(6), 50000, 'max aquarium tier Tip Jar cap must be 50,000');
  for (let tier = 2; tier <= 6; tier++) {
    assert.ok(tipJarCapacity(tier) > tipJarCapacity(tier - 1), `tier ${tier} cap must exceed tier ${tier - 1}`);
  }
  for (const hovered of [false, true]) {
    const mock = traceCtx();
    drawSanctuaryReward(mock.ctx, { id: 'g1', kind: 'gem', rarity: 'legendary', amount: 1 }, 1.7, hovered);
    assert.equal(mock.depth(), 0);
    assert.equal(mock.blurUsed(), false);
    assert.ok(mock.ops() > 45, `gem (hovered=${hovered}) should draw rich faceted sparkles`);
  }
});

test('Realm completion cutscenes provide all 3 voosh audio assets and themed color-shifting aurora fields', async () => {
  assert.equal(REALM_PERK_VOOSH_ASSETS.length, 3);
  for (const assetUrl of REALM_PERK_VOOSH_ASSETS) {
    const diskPath = path.resolve('public', assetUrl.replace(/^\//, ''));
    await access(diskPath);
  }
  const picked = new Set([pickRealmVooshAsset(1), pickRealmVooshAsset(2), pickRealmVooshAsset(3)]);
  assert.ok(picked.size >= 2, 'voosh selection should vary across uploaded assets');

  const handle = playRealmImpact(null, { muted: true, volume: 0.7, realmId: 1 });
  assert.equal(typeof handle.destroy, 'function');
  handle.destroy();

  for (let realmId = 1; realmId <= 7; realmId++) {
    assert.ok(REALM_AURORA_THEMES[realmId], `realm ${realmId} must define an aurora theme`);
    for (const t of [0.5, 4.2, 8.8]) {
      const mock = traceCtx();
      drawRealmAuroraField(mock.ctx, 1280, 560, t, realmId, false);
      assert.equal(mock.depth(), 0, `realm ${realmId} aurora save/restore`);
      assert.equal(mock.blurUsed(), false, `realm ${realmId} aurora zero shadowBlur`);
      assert.ok(mock.ops() > 60, `realm ${realmId} aurora renders multi-ribbon curtains`);
    }
  }
});

test('Tip Jar deposits less often in larger batches, cutscene quote pauses after realm name, and Treasure Chart drops map icons & yellow dot', async () => {
  assert.ok(TIP_JAR_INTERVAL_MS >= 30000, `Tip Jar batch interval should be >= 30s (got ${TIP_JAR_INTERVAL_MS})`);
  const now = Date.UTC(2026, 11, 13, 12, 0, 0);
  const save = {
    coins: 0, gems: 0, upgrades: { personalAquarium: 2 },
    aquarium: { slottedItemIds: ['f1'] },
    inventory: [{ instanceId: 'f1', speciesId: 'star_weaver', type: 'fish' }],
    stats: {},
  };
  const state = createSanctuary(save, now);
  // Short 10s elapsed should not trigger a tiny +1 drip
  advanceSanctuary(save, state, now + 10000, { allowGems: false });
  assert.equal(state.tipJar.gold, 0, 'sub-interval elapsed time must wait for a full chunky deposit');
  // Full batch interval drops a larger chunk all at once
  advanceSanctuary(save, state, now + TIP_JAR_INTERVAL_MS, { allowGems: false });
  assert.ok(state.tipJar.gold >= 10, `single batch deposit should be chunky (got ${state.tipJar.gold})`);

  const cinematicSrc = await readFile(path.resolve('src/ui/RealmCinematic.js'), 'utf8');
  assert.ok(cinematicSrc.includes('time-3.35'), 'quote text should pause after the realm name appears');

  const minimapSrc = await readFile(path.resolve('src/ui/MinimapUI.js'), 'utf8');
  assert.ok(!minimapSrc.includes('chart-medallion-clip'), 'Treasure Chart map islands must not render icon medallions on top');
  assert.ok(!minimapSrc.includes('realm-glow-'), 'Treasure Chart must not render an extra radial disc behind islands');

  const cssSrc = await readFile(path.resolve('src/style.css'), 'utf8');
  assert.ok(!cssSrc.includes('.charted-current circle'), 'Treasure Chart must not render a yellow dot on the current realm');
  assert.ok(cssSrc.includes('.charted-current') && cssSrc.includes('.chart-island:hover'), 'Treasure Chart must distinguish current realm glow and hover glow');
});

