import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
if (!globalThis.localStorage) {
  globalThis.localStorage = {
    getItem: k => storage.get(k) || null,
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: k => storage.delete(k),
  };
}

function makeMockCtx() {
  const stack = [];
  let state = { globalAlpha: 1, globalCompositeOperation: 'source-over', lineDash: [] };
  const grad = { addColorStop() {} };
  const target = {
    canvas: { width: 800, height: 600 },
    get globalAlpha() { return state.globalAlpha; },
    set globalAlpha(v) { state.globalAlpha = v; },
    get globalCompositeOperation() { return state.globalCompositeOperation; },
    set globalCompositeOperation(v) { state.globalCompositeOperation = v; },
    save() { stack.push({ ...state }); },
    restore() { if (stack.length) state = stack.pop(); },
    createLinearGradient() { return grad; },
    createRadialGradient() { return grad; },
    setLineDash(arr) { state.lineDash = arr || []; },
    getLineDash() { return state.lineDash; },
    _stackDepth: () => stack.length,
  };
  return new Proxy(target, {
    get(obj, prop) {
      if (prop in obj) return obj[prop];
      return () => {};
    },
  });
}

test('traveling merchant prices and offered wares scale with player level while preserving gem prices', async () => {
  const { generateMerchantStock, purchaseMerchantOffer, getMerchantLevelMultiplier } = await import('../src/systems/TravelingMerchant.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { ROD_GEM_PRICES } = await import('../src/data/MerchantPrices.js');

  const lowSave = new SaveSystem();
  lowSave.data.level = 1;
  lowSave.data.coins = 500000;
  lowSave.data.gems = 100;

  const highSave = new SaveSystem();
  highSave.data.level = 20;
  highSave.data.coins = 500000;
  highSave.data.gems = 100;

  assert.ok(getMerchantLevelMultiplier(20) > getMerchantLevelMultiplier(1));

  const lowStock = generateMerchantStock(1, lowSave, () => 0.1);
  const highStock = generateMerchantStock(1, highSave, () => 0.1);

  const lowHull = lowStock.find(o => o.type === 'hull');
  const highHull = highStock.find(o => o.type === 'hull');
  assert.ok(lowHull && highHull);
  assert.equal(lowHull.currency, 'coins');
  assert.equal(highHull.currency, 'coins');
  assert.ok(highHull.price > lowHull.price, 'High level hull price should exceed level 1 price');

  const lowFish = lowStock.find(o => o.type === 'fish');
  const highFish = highStock.find(o => o.type === 'fish');
  assert.ok(lowFish && highFish);
  assert.ok(['common', 'uncommon'].includes(lowFish.species.rarity), 'Low level merchant fish stay entry tier');
  assert.ok(!['common'].includes(highFish.species.rarity), 'High level merchant fish shift toward rarer specimens');

  // Gem hats/trinkets stay priced in gems regardless of level
  const lowHat = lowStock.find(o => o.type === 'hat');
  const highHat = highStock.find(o => o.type === 'hat');
  assert.equal(lowHat.currency, 'gems');
  assert.equal(highHat.currency, 'gems');
  assert.equal(lowHat.price, highHat.price);

  // Buying a scaled coin hull charges its scaled offer price
  const beforeCoins = lowSave.data.coins;
  assert.equal(purchaseMerchantOffer(lowHull, lowSave).success, true);
  assert.equal(lowSave.data.coins, beforeCoins - lowHull.price);
  assert.ok(ROD_GEM_PRICES.chrono_halberd > 0);
});

test('submarine enemies render all 6 distinct variants and clear HUD icon differs from sunlit noon icon', async () => {
  const { drawNaturalHazard } = await import('../src/entities/NaturalHazardArt.js');
  const { simpleIcon } = await import('../src/ui/SimpleIcons.js');

  assert.notEqual(simpleIcon('clear'), simpleIcon('sun'), 'Clear weather icon must differ from Sunlit Noon sun icon');

  const ctx = makeMockCtx();
  for (let subVariant = 0; subVariant < 6; subVariant++) {
    drawNaturalHazard(ctx, {
      naturalKind: 'submarine',
      subVariant,
      radius: 100,
      sizeScale: 2.4,
      facing: subVariant % 2 === 0 ? 1 : -1,
      wiggleTimer: 1.5,
      color: '#334155',
      glow: '#38bdf8',
      submergedY: 400,
      surfaceY: 100,
      y: 600,
    }, 1000, 1200);
    assert.equal(ctx._stackDepth(), 0, `submarine variant ${subVariant} leaked canvas state`);
  }
});

test('God Tier and Mythic fish render distinct background auras and Evan bird skins render cleanly', async () => {
  const { Fish } = await import('../src/entities/Fish.js');
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { LEGENDARY_SPECIES } = await import('../src/data/legendaries.js');
  const { drawPetSkinMarkings } = await import('../src/rendering/PetSkinArtwork.js');
  const { crewPortrait } = await import('../src/ui/CrewArtwork.js');

  const ctx = makeMockCtx();
  const godSp = [...FISH_SPECIES, ...LEGENDARY_SPECIES].find(s => s.isGodTier);
  const mythicSp = [...FISH_SPECIES, ...LEGENDARY_SPECIES].find(s => s.isMythic && !s.isGodTier);
  assert.ok(godSp && mythicSp);

  for (const sp of [godSp, mythicSp]) {
    const f = new Fish(sp, 200, 300, { shinyChance: 0 });
    f.render(ctx, 1.2);
    assert.equal(ctx._stackDepth(), 0, `${sp.id} aura leaked canvas save stack`);
  }

  for (const skin of ['default', 'storm', 'sunset']) {
    drawPetSkinMarkings(ctx, 'pelican', skin);
    assert.equal(ctx._stackDepth(), 0, `pelican skin ${skin} leaked canvas save stack`);
    const svg = crewPortrait('pelican', skin);
    assert.ok(svg.includes('<svg'), `pelican portrait SVG missing for ${skin}`);
  }
});
