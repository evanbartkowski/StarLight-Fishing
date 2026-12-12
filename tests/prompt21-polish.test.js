import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: k => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: k => storage.delete(k),
};

const { PLAYER_TITLES } = await import('../src/data/CustomizationData.js');
const { COSMETICS } = await import('../functions/shared/GemShopCatalog.js');
const { titleFlowArtSvg, applyHudTitleBadge, resolveTitleMeta } = await import('../src/ui/TitleArtwork.js');
const { discoverySVG } = await import('../src/rendering/CompanionLifeVFX.js');
const { companionIllustration } = await import('../src/rendering/CompanionIllustrations.js');
const { companionVariant, companionVariants } = await import('../functions/shared/CompanionCatalog.js');
const { BOAT_UI_ART } = await import('../src/ui/CustomVectorArt.js');
const { Fish } = await import('../src/entities/Fish.js');
const { InteractiveFlora, FLORA_TYPES } = await import('../src/entities/InteractiveFlora.js');
const { drawNaturalHazard } = await import('../src/entities/NaturalHazardArt.js');
const { Hazard } = await import('../src/entities/Hazard.js');
const { OceanWorld } = await import('../src/world/OceanWorld.js');
const { populateLivingObstacleFormations } = await import('../src/world/LivingObstacleFormations.js');
const { REALM_HAZARDS, REALM_TREASURES, belongsToRealm } = await import('../src/data/RealmContent.js');
const { FISH_SPECIES } = await import('../src/data/FishData.js');
const { TREASURE_ITEMS } = await import('../src/data/TreasureData.js');
const { EQUIPMENT_BALANCE } = await import('../src/data/BalanceConfig.js');
const { SaveSystem } = await import('../src/systems/SaveSystem.js');

function makeCtx() {
  let saveDepth = 0;
  let drawCalls = 0;
  let shadowBlurMax = 0;
  const calls = [];
  const state = { globalAlpha: 1, shadowBlur: 0, lineWidth: 1, fillStyle: '#000', strokeStyle: '#000' };
  return new Proxy(state, {
    get(target, prop) {
      if (prop === '_stats') return { saveDepth, drawCalls, shadowBlurMax, calls };
      if (prop in target) return target[prop];
      if (prop === 'canvas') return { width: 1280, height: 720 };
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
        return (...args) => {
          for (const a of args) assert.ok(Number.isFinite(a), `${String(prop)} finite arg`);
          return { addColorStop: () => {} };
        };
      }
      return (...args) => {
        drawCalls++;
        calls.push({ prop: String(prop), args, strokeStyle: target.strokeStyle, fillStyle: target.fillStyle });
        if (prop === 'save') saveDepth++;
        if (prop === 'restore') saveDepth--;
        for (const a of args) {
          if (typeof a === 'number') assert.ok(Number.isFinite(a), `${String(prop)} finite number`);
        }
      };
    },
    set(target, prop, value) {
      if (prop === 'shadowBlur' && typeof value === 'number') shadowBlurMax = Math.max(shadowBlurMax, value);
      target[prop] = value;
      return true;
    },
  });
}

test('equipped titles strip emojis and render unique flowing SVG artwork', () => {
  const emojiRx = /[\u{1F300}-\u{1FAFF}]/u;
  for (const [id, title] of Object.entries(PLAYER_TITLES)) {
    assert.equal(title.badge, '', `PLAYER_TITLES.${id} must not have an emoji badge`);
    assert.ok(!emojiRx.test(title.label), `PLAYER_TITLES.${id} label stays emoji-free`);
  }
  const seenSvgs = new Set();
  for (const [id, item] of Object.entries(COSMETICS)) {
    if (item.slot !== 'title') continue;
    assert.ok(!item.badge, `COSMETICS.${id} title must not carry a badge emoji`);
    const svg = titleFlowArtSvg(resolveTitleMeta(item.name, id), { compact: true });
    assert.ok(svg.includes('<svg') && svg.includes('tflow-'), `COSMETICS.${id} renders animated flow SVG`);
    seenSvgs.add(svg.replace(/tf_[a-z0-9_]+_[a-z0-9]+/gi, 'ID'));
  }
  assert.ok(seenSvgs.size >= 4, 'title motifs produce distinct flowing SVG compositions');

  // Verify applyHudTitleBadge switches cleanly between default Voyager and titled flow badge
  const mockClasses = new Set();
  const attrs = new Map();
  const styles = new Map();
  const badgeEl = {
    textContent: '',
    innerHTML: '',
    classList: { add: c => mockClasses.add(c), remove: c => mockClasses.delete(c) },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    removeAttribute: k => attrs.delete(k),
    style: { setProperty: (k, v) => styles.set(k, String(v)) },
  };
  applyHudTitleBadge(badgeEl, 42, null);
  assert.equal(badgeEl.textContent, 'Lv. 42');
  assert.equal(mockClasses.has('is-titled'), false);

  applyHudTitleBadge(badgeEl, 42, PLAYER_TITLES.tide_angler);
  assert.equal(mockClasses.has('is-titled'), true);
  assert.equal(attrs.get('data-title-id'), 'tide_angler');
  assert.ok(badgeEl.innerHTML.includes('title-flow-svg'));
  assert.ok(badgeEl.innerHTML.includes('Lv. 42 · Tideborne Angler'));
  assert.ok(!emojiRx.test(badgeEl.innerHTML), 'HUD badge contains zero emojis');
});

test('boatyard treasury uses standard coin and gem SVG art and companion star items are enriched', () => {
  assert.ok(BOAT_UI_ART.coinIcon.includes('<svg') && !BOAT_UI_ART.coinIcon.includes('🪙'));
  assert.ok(BOAT_UI_ART.gemIcon.includes('<svg') && !BOAT_UI_ART.gemIcon.includes('💎'));

  const starGiftSvg = discoverySVG('star_fragment');
  assert.ok(starGiftSvg.includes('#7e5bef') && starGiftSvg.includes('#fde68a'), 'star_fragment renders multi-faceted star relic');

  const fairy = (typeof companionVariants === 'function' ? companionVariants('fairy')[0] : null) || companionVariant('solstice_fairy') || companionVariant('starlight_fairy') || { id: 'solstice_fairy', speciesId: 'fairy', body: '#6ee7b7', accent: '#fbbf24', light: '#fef3c7' };
  const svg = companionIllustration(fairy, 'url(#testBody)');
  assert.ok(svg.includes('#fff7d6'), 'fairy companion holds multi-faceted luminous star scepter');
});

test('Chambered Nautilus emits no trailing small motion dots behind shell', () => {
  const nautilus = new Fish({
    id: 'realm_1_chambered_nautilus',
    name: 'Chambered Nautilus',
    shape: 'nautilus',
    rarity: 'rare',
    sizeRange: [26, 36],
    scaleFactor: 1.35,
    primaryColor: '#d8be91',
    secondaryColor: '#fff0c8',
    finColor: '#a7734e',
    fantasyTrail: 'sparkle',
  }, 300, 500);
  nautilus.hasDotTrail = true;

  const ctx = makeCtx();
  nautilus.render(ctx, 0);
  assert.equal(ctx._stats.saveDepth, 0);
  const trailDots = ctx._stats.calls.filter(c =>
    c.prop === 'arc'
    && Math.abs(c.args[2] - 1.9) < 0.25
    && (c.fillStyle === '#67e8f9' || c.fillStyle === '#f472b6' || c.fillStyle === '#c4b5fd')
  );
  assert.equal(trailDots.length, 0, 'nautilus must not emit trailing cyan/pink/lavender dots');
});

test('Tangled Canopy Kelp removes stone base while Swaying Kelp Bed & Broken Coastal Wreck render enriched art', () => {
  // Tangled Canopy Kelp (interactive flora) must have organic holdfast roots without a stone rock base
  const flora = new InteractiveFlora(FLORA_TYPES[1], 400, 600);
  const fCtx = makeCtx();
  flora.render(fCtx, 0);
  assert.equal(fCtx._stats.saveDepth, 0);
  const stoneDraws = fCtx._stats.calls.filter(c =>
    String(c.strokeStyle || '').toLowerCase() === '#2c3832'
  );
  assert.equal(stoneDraws.length, 0, 'tangled_kelp must no longer render rock base beneath blades');

  // Swaying Kelp Bed is larger and renders dense lethal thorny art across realms
  const kelpHaz = new Hazard({ id: 'realm_1_hazard_0', name: 'Swaying Kelp Bed', zone: 1, realmStyle: 'reef', variant: 0, naturalKind: 'plant', radius: 18 }, 300, 500);
  assert.ok(kelpHaz.sizeScale >= 1.2, 'Swaying Kelp Bed scaled up substantially');
  const plantCtx = makeCtx();
  drawNaturalHazard(plantCtx, 'plant', kelpHaz.radius, 1.8, 0, 1, {});
  assert.equal(plantCtx._stats.saveDepth, 0);
  assert.equal(plantCtx._stats.shadowBlurMax, 0);
  assert.ok(plantCtx._stats.drawCalls >= 40, `Swaying Kelp Bed renders rich multi-blade thorny art (got ${plantCtx._stats.drawCalls})`);

  // Broken Coastal Wreck overhaul renders curved ribs, rigging, portholes & anchor without leaks
  const wreckCtx = makeCtx();
  drawNaturalHazard(wreckCtx, 'wreck', 48, 2.2, 3, 1, {});
  assert.equal(wreckCtx._stats.saveDepth, 0);
  assert.equal(wreckCtx._stats.shadowBlurMax, 0);
  assert.ok(wreckCtx._stats.drawCalls >= 45, `Broken Coastal Wreck renders rich multi-layer wreckage (got ${wreckCtx._stats.drawCalls})`);
});

test('populateLivingObstacleFormations creates clustered obstacles with living fish while preserving fair corridors', () => {
  for (const seaId of [1, 2, 4, 6]) {
    const world = new OceanWorld({ width: 1000, height: 800 });
    world.currentSeaId = seaId;
    world.entities = { fish: [], treasures: [], relics: [], hazards: [], flora: [], powerups: [] };

    const formations = populateLivingObstacleFormations(world, {
      activeMaxDepth: 450,
      hazardPool: REALM_HAZARDS.filter(h => belongsToRealm(h, seaId)),
      fishPool: FISH_SPECIES.filter(s => belongsToRealm(s, seaId)),
      treasurePool: [...REALM_TREASURES, ...TREASURE_ITEMS].filter(t => belongsToRealm(t, seaId)),
    });
    assert.ok(formations.length >= 2, `sea ${seaId} spawns special live obstacle formations`);
    assert.ok(world.entities.flora.some(f => f.formationId), 'formations include dense plant clusters');
    assert.ok(world.entities.hazards.some(h => h.formationId), 'formations include clustered obstacles');
    assert.ok(world.entities.fish.some(f => f.formationId), 'formations include living resident fish');

    // Fair spacing keeps every horizontal depth slice navigable
    const beforeCount = world.entities.hazards.length;
    world._enforceHazardFairSpacing();
    assert.equal(world.entities.hazards.length, beforeCount, 'side-mounted formations never violate corridor fairness');

    const save = new SaveSystem();
    save.data = save.getDefaultData();
    const minCorridor = EQUIPMENT_BALANCE.navigableCorridorMinPx || 175;
    assert.ok(minCorridor >= 175);
  }
});
