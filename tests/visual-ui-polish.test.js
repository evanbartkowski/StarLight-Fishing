import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { creatureAppearance, hasDistinctiveFishShadow } from '../src/rendering/CreatureRadiance.js';
import { getConstellationScreenCoords, getCompletedConstellationTransform, renderFishConstellation } from '../src/systems/EasterEggs.js';
import { drawSignatureAquarium } from '../src/rendering/SignatureArtwork.js';
import { DriftFlotsam, DriftItemManager } from '../src/entities/DriftItems.js';
import { REALM_FLOTSAM_CATALOG, drawFloatingFlotsam } from '../src/rendering/FloatingFlotsamArt.js';
import { EMPORIUM_COMPANIONS } from '../functions/shared/EmporiumCompanions.js';
import { COMPANION_VARIANTS } from '../functions/shared/CompanionCatalog.js';
import { collectionProducts } from '../functions/shared/CelestialCollections.js';

if (!globalThis.localStorage) {
  const store = new Map();
  globalThis.localStorage = {
    getItem: k => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
  };
}
const { ownedCompanionBeasts, renderCrewCompanionCollection } = await import('../src/ui/CompanionCollection.js');

function makeMockCtx() {
  let depth = 0;
  const gradient = { addColorStop() {} };
  const ctx = new Proxy(
    {
      save() { depth++; },
      restore() { depth--; assert.ok(depth >= 0, 'canvas restore underflow'); },
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
      setLineDash() {},
      globalAlpha: 1,
    },
    {
      get(target, key) {
        if (key in target) return target[key];
        return (...args) => {
          for (const v of args) if (typeof v === 'number') assert.ok(Number.isFinite(v), `non-finite arg in ${String(key)}`);
        };
      },
    }
  );
  return { ctx, getDepth: () => depth };
}

test('fish shadows are removed from ordinary fish and reserved for select rare creatures', () => {
  for (const rarity of ['common', 'uncommon', 'rare', 'epic']) {
    const p = creatureAppearance({ rarity, species: { id: `fish_${rarity}`, rarity, shape: 'oval' } });
    assert.equal(p.shadow, false, `${rarity} fish should not cast an oval shadow`);
  }
  for (const rareFish of [
    { rarity: 'legendary', species: { rarity: 'legendary' } },
    { rarity: 'mythic', isMythic: true, species: { rarity: 'mythic' } },
    { rarity: 'god', isGodTier: true, species: { rarity: 'god' } },
    { rarity: 'rare', isLeviathan: true, species: { rarity: 'rare' } },
    { rarity: 'epic', isSpecialDeep: true, species: { rarity: 'epic' } },
    { rarity: 'rare', isCelestial: true, species: { rarity: 'rare' } },
    { rarity: 'rare', isAberration: true, species: { rarity: 'rare' } },
  ]) {
    assert.equal(hasDistinctiveFishShadow(rareFish), true);
    assert.equal(creatureAppearance(rareFish).shadow, true);
  }
  // Albino rare creatures still remain shadowless.
  assert.equal(creatureAppearance({ rarity: 'legendary', isLegendary: true, geneticMutation: 'albino', species: { rarity: 'legendary' } }).shadow, false);
});

test('completed fish constellations shrink slightly and move higher into the sky without leaking canvas state', () => {
  for (const [width, surfaceY] of [[390, 220], [1200, 220], [1440, 340]]) {
    const pts = getConstellationScreenCoords(width, surfaceY, 0);
    const start = getCompletedConstellationTransform(pts, { solved: true, revealAge: 0 }, surfaceY, 0);
    const settled = getCompletedConstellationTransform(pts, { solved: true, revealAge: 2 }, surfaceY, 0);
    assert.equal(start.scale, 1);
    assert.ok(settled.scale < 0.85 && settled.scale > 0.65, `expected slight shrink, got ${settled.scale}`);
    assert.ok(settled.dy < -10, `expected upward sky shift, got ${settled.dy}`);
    const finalTop = settled.cy + settled.dy - (settled.h * settled.scale) * 0.5;
    assert.ok(finalTop >= 14, `completed constellation clipped top edge: ${finalTop}`);
    const { ctx, getDepth } = makeMockCtx();
    renderFishConstellation(ctx, { active: true, solved: false, clicked: new Set([pts[0].id]), alpha: 1 }, width, surfaceY, 0, 1.2);
    assert.equal(getDepth(), 0);
    renderFishConstellation(ctx, { active: true, solved: true, revealAge: 2, clicked: new Set(pts.map(p => p.id)), alpha: 1 }, width, surfaceY, 0, 2.4);
    assert.equal(getDepth(), 0);
  }
});

test('Eternal Sakura aquarium backdrop renders cleanly across canvas sizes without leaking stack state', () => {
  for (const [w, h, t] of [[640, 320, 0], [1280, 720, 4.2], [390, 240, 11.7]]) {
    const { ctx, getDepth } = makeMockCtx();
    assert.equal(drawSignatureAquarium(ctx, 'eternal-sakura-aquarium', w, h, t), true);
    assert.equal(getDepth(), 0);
  }
});

test('rare realm-specific floating surface objects span all seven realms and animate and render cleanly', () => {
  const seenKinds = new Set();
  for (let realmId = 1; realmId <= 7; realmId++) {
    const entries = REALM_FLOTSAM_CATALOG[realmId];
    assert.ok(entries && entries.length >= 2, `realm ${realmId} should have rare floating objects`);
    for (const meta of entries) {
      seenKinds.add(meta.kind);
      const item = new DriftFlotsam(260, 220, { realmId, meta, direction: 1, random: () => 0.35 });
      const y0 = item.y;
      item.update(500, 220);
      assert.ok(item.x > 260);
      assert.ok(Number.isFinite(item.y) && item.y !== y0);
      assert.equal(item.hitTest(item.x, item.y), true);
      assert.equal(item.hitTest(item.x + 80, item.y), false);
      const { ctx, getDepth } = makeMockCtx();
      drawFloatingFlotsam(ctx, item, 0);
      assert.equal(getDepth(), 0, `${meta.id} leaked canvas save`);
    }
  }
  for (const required of ['wooden_barrel', 'radioactive_barrel', 'shipwreck_debris', 'crystalline_fragment', 'ancient_relic']) {
    assert.ok(seenKinds.has(required), `missing required floating object archetype: ${required}`);
  }
  // Verify DriftItemManager spawns rare flotsam in the 0.28..0.39 band and allows pickup.
  const manager = new DriftItemManager(900, 220, { random: () => 0.32 });
  manager.setContext(2, null);
  manager.spawnTimer = 0;
  manager.update(16, 220, true);
  assert.equal(manager.items.length, 1);
  assert.equal(manager.items[0].type, 'flotsam');
  assert.equal(manager.items[0].realmId, 2);
  const picked = manager.checkPickup(manager.items[0].x, manager.items[0].y);
  assert.equal(picked?.type, 'flotsam');
  assert.equal(picked?.realmId, 2);
});

test('Vessel Crew companion collection displays only owned companion beasts and supports switching', () => {
  const petA = EMPORIUM_COMPANIONS[0];
  const petB = EMPORIUM_COMPANIONS[1];
  // Zero owned companions -> empty collection, zero unowned companion names rendered.
  const emptySave = { data: { ownedPremiumCosmetics: [], premiumLoadout: {} } };
  assert.equal(ownedCompanionBeasts(emptySave, null).length, 0);
  const emptyHtml = renderCrewCompanionCollection(emptySave, null);
  for (const pet of EMPORIUM_COMPANIONS) assert.ok(!emptyHtml.includes(pet.name));

  // Bonded companion + 1 owned bundle companion -> exactly 2 owned entries shown, unowned hidden.
  const save = { data: { ownedPremiumCosmetics: [petA.id], premiumLoadout: { familiar: null } } };
  const mystery = { service: { state: { variantId: COMPANION_VARIANTS[0].id, name: 'Mochi', growthStage: 1 } } };
  const entries = ownedCompanionBeasts(save, mystery);
  assert.equal(entries.length, 2);
  assert.equal(entries[0].kind, 'bonded');
  assert.equal(entries[0].active, true);
  assert.equal(entries[1].id, petA.id);
  assert.equal(entries[1].active, false);
  const html = renderCrewCompanionCollection(save, mystery);
  assert.equal(entries[0].name,'Mochi');
  assert.equal(entries[1].name,petA.name);
  assert.ok(!entries.some(entry=>entry.id===petB.id));
  assert.match(html,/bond-switch has-new/);
  assert.doesNotMatch(html,/crew-companion-stage|<article/);
  save.data.settings={seenCompanionBeasts:['bonded',petA.id]};
  assert.doesNotMatch(renderCrewCompanionCollection(save,mystery),/has-new/);
  save.data.ownedPremiumCosmetics.push(petB.id);
  assert.match(renderCrewCompanionCollection(save,mystery),/has-new/);
  save.data.ownedPremiumCosmetics=[];
  assert.equal(renderCrewCompanionCollection(save,mystery),'');
  assert.equal(emptyHtml,'');
});

test('UI source contracts match Default Sky card, Vessel Crew move, bundle-only Emporium, Treasure Chart, and Gem sparkle', () => {
  const studio = fs.readFileSync(new URL('../src/ui/CaptainStudio.js', import.meta.url), 'utf8');
  assert.ok(studio.includes('data-style-preview="default-sky"'));
  assert.ok(studio.includes('<h4>Default Sky</h4>'));
  assert.ok(!studio.includes("['companions','Companions'"));

  const mystery = fs.readFileSync(new URL('../src/ui/MysteryCompanion.js', import.meta.url), 'utf8');
  assert.ok(!mystery.includes('Your lifelong friend'));

  const emporium = fs.readFileSync(new URL('../src/ui/CelestialEmporium.js', import.meta.url), 'utf8');
  assert.ok(!emporium.includes("['companions','Companions']"));
  assert.ok(!collectionProducts().some(p => p.pieceSlot === 'familiar'));

  const minimap = fs.readFileSync(new URL('../src/ui/MinimapUI.js', import.meta.url), 'utf8');
  assert.ok(!minimap.includes('Known Chart Hotspots'));
  assert.ok(!minimap.includes('sea-card-hotspots'));

  const uiMgr = fs.readFileSync(new URL('../src/ui/UIManager.js', import.meta.url), 'utf8');
  assert.ok(uiMgr.includes('gem-sparkle-sheen'));
  assert.ok(uiMgr.includes('renderCrewCompanionCollection'));
});
