import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CAVE_JOURNAL_PAGES, CAVE_JOURNAL_PERK } from '../functions/shared/CavernCatalog.js';
import { generateCavern } from '../functions/shared/CavernModel.js';
import { sanctuaryRewardProfile } from '../functions/shared/SanctuaryModel.js';
import { rollAberration } from '../src/systems/Aberrations.js';
import { SaveSystem } from '../src/systems/SaveSystem.js';
import { realmSaleMultiplier } from '../src/systems/RealmMastery.js';

test('Forgotten Explorer Journal: unique per realm, rare spawn, never respawns once found, and 7/7 unlocks special perk', () => {
  assert.equal(CAVE_JOURNAL_PAGES.length, 7);
  for (let r = 1; r <= 7; r++) {
    assert.equal(CAVE_JOURNAL_PAGES[r - 1].realm, r);
    assert.equal(CAVE_JOURNAL_PAGES[r - 1].id, `page_${r}`);
  }

  // Once found in a realm, generateCavern never produces another journalSpot
  for (let i = 0; i < 40; i++) {
    const caveFound = generateCavern(1000 + i, { seaId: 3, lineDepth: 600, journalAlreadyFound: true });
    assert.equal(caveFound.journalSpot, null);
  }

  // Unfound caves spawn journal nodes only rarely (~18% of caves)
  let hits = 0;
  for (let i = 0; i < 200; i++) {
    const c = generateCavern(5000 + i, { seaId: 2, lineDepth: 600, journalAlreadyFound: false });
    if (c.journalSpot) hits++;
  }
  assert.ok(hits > 5 && hits < 70, `Expected rare cave journal spawns (~18%), got ${hits}/200`);

  const save = new SaveSystem();
  const baseSale = realmSaleMultiplier(save, { zone: 1, type: 'fish' });
  assert.equal(baseSale, 1);

  const p4 = save.unlockNextCaveJournalPage(4);
  assert.equal(p4.id, 'page_4');
  assert.equal(save.hasCaveJournalPageForRealm(4), true);
  assert.equal(save.unlockNextCaveJournalPage(4), null, 'cannot rediscover same realm journal');
  assert.equal(save.hasCaveJournalPerk(), false);

  for (const r of [1, 2, 3, 5, 6]) {
    const unlocked = save.unlockNextCaveJournalPage(r);
    assert.equal(unlocked.id, `page_${r}`);
    assert.equal(unlocked.perkUnlockedNow, false);
  }
  const finalUnlock = save.unlockNextCaveJournalPage(7);
  assert.equal(finalUnlock.id, 'page_7');
  assert.equal(finalUnlock.perkUnlockedNow, true);
  assert.equal(save.hasCaveJournalPerk(), true);
  assert.equal(
    realmSaleMultiplier(save, { zone: 1, type: 'fish' }),
    CAVE_JOURNAL_PERK.saleMult,
    '7/7 Explorer Journals must activate +12% sale perk',
  );
});

test('Mythical aquarium gem yield exceeds same-realm Legendaries and Aberrations trigger in special weather', () => {
  const normalZone5Legend = sanctuaryRewardProfile({ speciesId: 'realm_5_legendary_1', rarity: 'legendary', zone: 5 });
  const mythicZone5 = sanctuaryRewardProfile({ speciesId: 'star_weaver', rarity: 'legendary', zone: 5 });
  assert.ok(mythicZone5.gems > normalZone5Legend.gems, `Expected Mythic (${mythicZone5.gems}) > Legendary (${normalZone5Legend.gems})`);
  assert.ok(mythicZone5.gemChance > normalZone5Legend.gemChance);

  const shallowVoidFish = {
    speciesId: 'realm_7_nullfin_tetra',
    depthMeters: 50,
    value: 1000,
  };
  assert.equal(rollAberration({ ...shallowVoidFish }, 1, () => 0), false, 'normal waters require >=120m');
  assert.equal(rollAberration(shallowVoidFish, 1, () => 0, { specialWeather: true }), true, 'special weather unlocks shallow Aberrations');
  assert.equal(shallowVoidFish.isAberration, true);
});

test('Journal UI & Aquarium resume regression checks', () => {
  const ui = fs.readFileSync('src/ui/UIManager.js', 'utf8');
  assert.equal(ui.includes('The Eldritch Aberrations'), false, 'Aberrations tab should be named Aberrations');
  assert.ok(ui.includes('Aberrations</h3>'));
  assert.equal(ui.includes('Cavern Species, Cave Mythicals'), false, 'Sea Caverns tab should not duplicate species list');
  assert.ok(ui.includes(CAVE_JOURNAL_PERK.id) || ui.includes('CAVE_JOURNAL_PERK.name'));

  const sanPage = fs.readFileSync('src/ui/SanctuaryPage.js', 'utf8');
  assert.ok(
    sanPage.includes("if(b.id==='aq-collapse'){if(this.editor){void finishAquariumEditing(this);return;}"),
    'Clicking - during edit mode must finish editing and resume the aquarium',
  );
});

test('SoundManager recovers multi-track playlists, avoids fade clobbering, and keeps music active across extended loops & realm switches', async () => {
  const { SoundManager } = await import('../src/audio/SoundManager.js');
  const makeMockTrack = (src) => {
    const handlers = new Map();
    return {
      src,
      volume: 0,
      loop: false,
      paused: true,
      ended: false,
      currentTime: 0,
      duration: 120,
      readyState: 4,
      addEventListener(evt, fn) {
        if (!handlers.has(evt)) handlers.set(evt, []);
        handlers.get(evt).push(fn);
      },
      emit(evt) { (handlers.get(evt) || []).forEach(fn => fn()); },
      play() { this.paused = false; this.ended = false; return Promise.resolve(); },
      pause() { this.paused = true; },
      load() { this.currentTime = 0; this.ended = false; },
    };
  };
  const origAudio = globalThis.Audio;
  globalThis.Audio = function MockAudio(src) { return makeMockTrack(src); };
  try {
    const sm = new SoundManager();

    sm.setMusicMode('surface');
    assert.equal(sm.surfaceMusic.paused, false);

    // Extended playlist cycling in Realm 2 (surface & underwater) never gets stuck
    sm.setSeaTrack(2);
    const r2Surf = sm.getTrackForMode(2, 'surface');
    assert.ok(!r2Surf.paused);
    for (let cycle = 0; cycle < 6; cycle++) {
      r2Surf.currentTime = r2Surf.duration - 0.05;
      r2Surf.ended = true;
      r2Surf.paused = true;
      if (cycle % 2 === 0) r2Surf.emit('ended');
      else sm.keepAliveMusic();
      assert.equal(r2Surf.paused, false, `Realm 2 surface track must keep playing on cycle ${cycle}`);
      assert.equal(r2Surf.ended, false);
    }

    // Simulated extended-play frozen currentTime stall recovers cleanly
    r2Surf.currentTime = 42;
    r2Surf._watchdogTime = 42;
    r2Surf._watchdogCheckedAt = performance.now() - 6500;
    sm.keepAliveMusic();
    assert.equal(r2Surf.paused, false);

    // Rapid mode switch & realm switch never strand fade locks or clobber active mode
    sm.setMusicMode('underwater');
    sm.setSeaTrack(4);
    assert.equal(sm.currentSeaId, 4);
    assert.equal(sm._fadeInterval, null);
    assert.equal(sm.getTrackForMode(4, 'underwater').paused, false);
  } finally {
    globalThis.Audio = origAudio;
  }
});

test('Sunken Iron Anchor, Temple Bell Puffer, Royal Seal Octopus artwork and Bioluminescent Expanse rename', async () => {
  const { Hazard } = await import('../src/entities/Hazard.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { BESPOKE_SPECIES_IDS } = await import('../src/rendering/BespokeSpeciesArtwork.js');
  const { FANTASY_SEAS } = await import('../src/entities/SeasData.js');
  const { ZONE_ALMANAC_DATA } = await import('../src/data/almanac.config.js');
  const { SANCTUARY_REALMS } = await import('../functions/shared/SanctuaryCatalog.js');
  const { FISH_SPECIES } = await import('../src/data/FishData.js');

  assert.ok(BESPOKE_SPECIES_IDS.has('realm_4_temple_bell_puffer'));
  assert.ok(BESPOKE_SPECIES_IDS.has('realm_4_royal_seal_octopus'));

  const gradient = { addColorStop() {} };
  let drawCalls = 0;
  const ctx = new Proxy({ globalAlpha: 1, lineWidth: 1, fillStyle: '#000', strokeStyle: '#000' }, {
    get(target, key) {
      if (key in target) return target[key];
      if (String(key).startsWith('create')) return () => gradient;
      return (...args) => {
        drawCalls++;
        for (const v of args) if (typeof v === 'number') assert.ok(Number.isFinite(v), `Non-finite ${String(key)} arg`);
      };
    },
  });

  const anchor = new Hazard({ id: 'anchor', name: 'Sunken Iron Anchor', minDepth: 95, maxDepth: 150, damage: 2, knockback: 32, color: '#475569', glow: '#64748b' }, 300, 400);
  anchor.render(ctx, 0);

  const pufferSp = FISH_SPECIES.find(s => s.id === 'realm_4_temple_bell_puffer');
  const octoSp = FISH_SPECIES.find(s => s.id === 'realm_4_royal_seal_octopus');
  assert.ok(pufferSp && octoSp);
  new Fish(pufferSp, 300, 400).render(ctx, 0);
  new Fish(octoSp, 300, 400).render(ctx, 0);
  assert.ok(drawCalls > 60);

  assert.equal(FANTASY_SEAS.find(s => s.id === 2)?.name, 'Bioluminescent Expanse');
  assert.equal(ZONE_ALMANAC_DATA.sea_2?.name, 'Bioluminescent Expanse');
  assert.equal(SANCTUARY_REALMS[2]?.name, 'Bioluminescent Expanse');
  assert.equal(CAVE_JOURNAL_PAGES.find(p => p.realm === 2)?.realmName, 'Bioluminescent Expanse');
});

