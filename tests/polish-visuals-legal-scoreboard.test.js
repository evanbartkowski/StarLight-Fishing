import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DRIFT_MESSAGES, normalizeBottleMessage } from '../src/data/DriftMessages.js';
import { ROD_SKINS, drawFishingRod } from '../src/data/CustomizationData.js';
import { EMPORIUM_COMPANIONS } from '../functions/shared/EmporiumCompanions.js';
import { drawEmporiumCompanion } from '../src/rendering/EmporiumCompanionArt.js';
import { REALM_ART } from '../src/ui/CustomVectorArt.js';
import { collectionIllustration } from '../src/rendering/CollectionArtwork.js';
import { signatureIllustration } from '../src/rendering/SignatureArtwork.js';
import { livingProfileScene } from '../src/ui/LivingProfileScenes.js';
import { COLLECTION_BY_ID } from '../functions/shared/CelestialCollections.js';
import { monthlyPassArtwork, emporiumCrateSvg } from '../src/rendering/EmporiumCrateArt.js';
import { gemArtwork } from '../src/rendering/GemShopArt.js';
import { scoreboardCosmeticsMarkup } from '../src/ui/PremiumProfile.js';
import { simpleIcon } from '../src/ui/SimpleIcons.js';

function proxyCtx() {
  let depth = 0;
  const gradient = { addColorStop() {} };
  const ctx = new Proxy({
    save() { depth++; },
    restore() { depth--; assert.ok(depth >= 0, 'unbalanced restore'); },
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    measureText: () => ({ width: 20 }),
  }, {
    get: (target, prop) => (prop in target ? target[prop] : (...args) => {
      for (const v of args) if (typeof v === 'number') assert.ok(Number.isFinite(v), `non-finite arg in ${String(prop)}`);
    }),
  });
  return { ctx, getDepth: () => depth };
}

test('legal pages and Firebase/Vite route rewrites expose /privacy-policy and /terms-of-service cleanly', () => {
  const firebaseCfg = JSON.parse(fs.readFileSync('firebase.json', 'utf8'));
  const rewrites = firebaseCfg.hosting.rewrites || [];
  assert.ok(rewrites.some(r => r.source === '/privacy-policy' && r.destination === '/privacy.html'));
  assert.ok(rewrites.some(r => r.source === '/terms-of-service' && r.destination === '/terms.html'));

  const privacy = fs.readFileSync('public/privacy.html', 'utf8');
  const terms = fs.readFileSync('public/terms.html', 'utf8');
  assert.match(privacy, /Stripe.*Link/is);
  assert.match(privacy, /canonical.*\/privacy-policy/);
  assert.match(privacy, /Data Retention/i);
  assert.match(terms, /Blessing of the Starlight Tide/i);
  assert.match(terms, /Mystery Crates/i);
  assert.match(terms, /canonical.*\/terms-of-service/);
  assert.match(terms, /one-time payment/i);
});

test('Messages from the Sea omit writing-medium flavor text even on legacy save normalization', () => {
  const forbidden = /(Scribbled in Charcoal|on Sailcloth|Found Sealed in Green Sea-Glass|Bathysphere Log|grease-pencil along the cork)/i;
  for (const msg of DRIFT_MESSAGES) {
    assert.doesNotMatch(String(msg.author || ''), forbidden, `Author flavor still present in ${msg.id}`);
    assert.doesNotMatch(String((msg.lines || []).join('\n')), forbidden, `Body flavor still present in ${msg.id}`);
  }
  const normalized = normalizeBottleMessage({ id: 'poem_cats_watch', author: 'Scribbled in Charcoal on Sailcloth', text: 'Old line' });
  assert.doesNotMatch(normalized.author, forbidden);
  const customOld = normalizeBottleMessage({ author: 'Found Sealed in Green Sea-Glass', text: 'Ocean tide' });
  assert.doesNotMatch(customOld.author, forbidden);
});

test('all 8 Fishing Rod skins and all 4 Companion pets render safely with balanced canvas stacks', () => {
  const rig = { rodStart: { x: 4, y: -3 }, rodControl: { x: 42, y: -25 }, rodTip: { x: 78, y: -36 }, rodSpool: { x: 9, y: 0 } };
  for (const id of Object.keys(ROD_SKINS)) {
    for (const aimDir of [-1, 1]) {
      const { ctx, getDepth } = proxyCtx();
      drawFishingRod(ctx, rig, id, { aimDir, time: 1.5, flexDip: 2 });
      assert.equal(getDepth(), 0, `Rod skin ${id} leaked canvas state`);
    }
  }
  for (const pet of EMPORIUM_COMPANIONS) {
    const { ctx, getDepth } = proxyCtx();
    assert.equal(drawEmporiumCompanion(ctx, pet.id, 100, 100, 96, 1.2), true);
    assert.equal(getDepth(), 0, `Companion ${pet.id} leaked canvas state`);
  }
});

test('Treasure Chart Sea 1, 4, 7 and upgraded Emporium/Collection SVGs render distinct rich motifs', () => {
  assert.ok(REALM_ART[1].includes('sea1HorizonSky') === false && REALM_ART[1].includes('sea1Sun'));
  assert.ok(REALM_ART[4].includes('sea4Throne'), 'Sea 4 artwork uses sculpted Atlantean throne');
  assert.ok(REALM_ART[7].includes('sea7HorizonSky') && REALM_ART[7].includes('sea7MirrorSea'), 'Sea 7 uses distinct split horizon aesthetic');
  assert.notEqual(REALM_ART[7], REALM_ART[3]);

  const orrery = collectionIllustration(COLLECTION_BY_ID['falling-orrery']);
  assert.ok((orrery.match(/<line /g) || []).length >= 8, 'Orrery displays abundant falling stars');
  const skywhale = collectionIllustration(COLLECTION_BY_ID['skywhale-veil']);
  assert.ok(skywhale.includes('-whale'), 'Veil of the Skywhales uses dedicated iridescent whale gradient');
  const sovereign = signatureIllustration(COLLECTION_BY_ID['abyssal-sovereign'], 'test-sov');
  assert.ok(sovereign.includes('<g fill="#05040d"'), 'Abyss Sovereign includes ominous shadow creatures/birds');

  const livingOrrery = livingProfileScene({ id: 'falling-orrery', collectionId: 'falling-orrery', colors: COLLECTION_BY_ID['falling-orrery'].colors });
  assert.ok(livingOrrery.includes('living-meteor') && livingOrrery.includes('living-twinkle'));

  const passArt = monthlyPassArtwork('test');
  assert.ok(passArt.includes('gem-pass-ribbon') && passArt.includes('gem-pass-orbit-reverse'));
  const gemPackArt = gemArtwork('moon', 'bundle');
  assert.ok(gemPackArt.includes('gem-art-ring-a') && gemPackArt.includes('gem-art-ring-b') && gemPackArt.includes('gem-art-stars'));
  const crateArt = emporiumCrateSvg('astral', 'test');
  assert.ok(crateArt.includes('emp-crate-lid') && crateArt.includes('emp-crate-crack') && crateArt.includes('emp-crate-spark-1'));
});

test('compact scoreboard cosmetics, inspect icon, and Player Profile modal render cleanly', async () => {
  assert.ok(simpleIcon('inspect').includes('<svg'), 'inspect icon exists');
  const custom = scoreboardCosmeticsMarkup({
    username: 'Captain <Star>',
    level: 42,
    profileAppearance: { background: 'chart-of-stars', borderStyle: 'silver', title: 'dawn-navigator-title' },
  });
  assert.equal(custom.customBackground, true);
  assert.ok(custom.markup.includes('scoreboard-compact-profile'));
  assert.ok(!custom.markup.includes('captain-portrait-card'), 'scoreboard uses compact strip instead of full 100px portrait card');
  assert.ok(custom.markup.includes('Captain &lt;Star&gt;'));

  const { UIManager } = await import('../src/ui/UIManager.js');
  const oldDoc = globalThis.document;
  let modalHtml = '';
  const container = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null };
  globalThis.document = {
    getElementById: () => container,
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  try {
    const ui = Object.create(UIManager.prototype);
    const entry = {
      id: 'cap-1', username: 'Mira', level: 34, coins: 12450, totalFishCaught: 412,
      maxDepthReached: 1850, totalGoldEarned: 98000, createdAt: Date.UTC(2026, 2, 1),
      profileAppearance: { background: 'skywhale-veil', borderStyle: 'starlight' },
    };
    await ui.renderScoreboardTab('level', { entries: [entry], online: true });
    assert.ok(container.innerHTML.includes('data-inspect-captain="0"'));
    assert.ok(!container.innerHTML.includes('>Joined</th>'), 'cluttered inline Joined column removed');

    ui.openModal = (_title, html) => { modalHtml = html; };
    ui.openPlayerProfileModal(entry);
    assert.ok(modalHtml.includes('player-inspect-view'));
    assert.ok(modalHtml.includes('412'));
    assert.ok(modalHtml.includes('1850m'));
    assert.ok(modalHtml.includes('98,000'));
    assert.ok(modalHtml.includes('Visit Aquarium'));
  } finally {
    globalThis.document = oldDoc;
  }
});
