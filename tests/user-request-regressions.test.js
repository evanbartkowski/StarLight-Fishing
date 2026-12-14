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

test('Special Weather Events enforce realm/time restrictions, avoid overlaps, render cleanly, and drive ecological effects', async () => {
  const { WorldCycle, isWeatherEventEligible, worldCycle } = await import('../src/systems/WorldCycle.js');
  const { OceanWorld } = await import('../src/world/OceanWorld.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { drawEventAtmosphere } = await import('../src/rendering/EventAtmosphere.js');
  const { OceanOptics, opticalState } = await import('../src/rendering/OceanOptics.js');
  const { drawVesselHull } = await import('../src/rendering/VesselRenderer.js');
  const { simpleIcon } = await import('../src/ui/SimpleIcons.js');
  const { isLanternFish, isCrustFish, isMagmaThemedFish } = await import('../src/data/FishData.js');

  // 1. Strict Realm & Time restrictions + non-overlap guarantees
  assert.equal(isWeatherEventEligible('biolume_bloom', { seaId: 2, timeOfDay: 'NIGHT' }), true);
  assert.equal(isWeatherEventEligible('biolume_bloom', { seaId: 2, timeOfDay: 'DAY', weather: 'CLEAR' }), false);
  assert.equal(isWeatherEventEligible('biolume_bloom', { seaId: 1, timeOfDay: 'NIGHT' }), false);

  assert.equal(isWeatherEventEligible('ashfall', { seaId: 6, timeOfDay: 'DAY' }), true);
  assert.equal(isWeatherEventEligible('ashfall', { seaId: 6, timeOfDay: 'NIGHT' }), true);
  assert.equal(isWeatherEventEligible('ashfall', { seaId: 3, timeOfDay: 'DAY' }), false);

  assert.equal(isWeatherEventEligible('starfall', { seaId: 3, timeOfDay: 'NIGHT' }), true);
  assert.equal(isWeatherEventEligible('starfall', { seaId: 3, timeOfDay: 'DAY' }), true);
  assert.equal(isWeatherEventEligible('starfall', { seaId: 7, timeOfDay: 'NIGHT' }), false);

  assert.equal(isWeatherEventEligible('heat_haze', { seaId: 1, timeOfDay: 'DAY' }), true);
  assert.equal(isWeatherEventEligible('heat_haze', { seaId: 1, timeOfDay: 'DAWN' }), false);
  assert.equal(isWeatherEventEligible('heat_haze', { seaId: 1, timeOfDay: 'NIGHT' }), false);

  assert.equal(isWeatherEventEligible('dead_calm', { seaId: 4, timeOfDay: 'DUSK' }), true);
  assert.equal(isWeatherEventEligible('starfall', { seaId: 3, timeOfDay: 'NIGHT', globalEventActive: true }), false);

  // Clear daytime never rolls Biolume Bloom across rolls & expires cleanly on Dawn/Realm leave
  const cycle = new WorldCycle();
  cycle.getGlobalEvent = () => ({ active: false });
  cycle.timer = 150; // DAY (Sunlit Noon)
  cycle.weather = 'CLEAR';
  for (let i = 0; i < 60; i++) {
    cycle.rollWeather({ seaId: 2, random: () => (i * 0.017) % 1 });
    assert.notEqual(cycle.getWeatherEvent(2).id, 'biolume_bloom', 'Daytime clear state must never roll Biolume Bloom');
  }
  assert.equal(cycle.setWeatherEvent('biolume_bloom', { seaId: 2 }), false);
  cycle.timer = 500; // NIGHT
  assert.equal(cycle.setWeatherEvent('biolume_bloom', { seaId: 2 }), true);
  assert.equal(cycle.getWeatherEvent(2).id, 'biolume_bloom');
  cycle.setRealm(1);
  assert.equal(cycle.getWeatherEvent(1).active, false, 'Biolume Bloom expires immediately upon leaving Bioluminescent Expanse');
  cycle.setRealm(2);
  cycle.timer = 500;
  cycle.setWeatherEvent('biolume_bloom', { seaId: 2 });
  cycle.timer = 20; // DAWN
  assert.equal(cycle.getWeatherEvent(2).active, false, 'Biolume Bloom clears automatically at Dawn');

  // Starfall does not replace Global Aurora Borealis
  const syncCycle = new WorldCycle();
  assert.equal(syncCycle.getGlobalEvent(35 * 60 * 1000 * 2).id, 'aurora_borealis');
  syncCycle.timer = 200;
  syncCycle.weatherEvent = 'starfall';
  syncCycle.currentSeaId = 3;
  assert.equal(syncCycle.getWeatherEvent(3).active, false, 'Global event suppresses overlapping local Starfall');

  // Starfall updates slow meteors -> landing ripple rings -> claimable Celestial Crate
  cycle.clearWeatherEvent();
  cycle.setRealm(3);
  cycle.timer = 500;
  assert.equal(cycle.setWeatherEvent('starfall', { seaId: 3 }), true);
  for (let s = 0; s < 35; s++) cycle.update(250, 1200, 220, 3);
  assert.ok(cycle.starfallRings.length >= 1, 'Starfall meteors create glowing surface ripple rings');
  cycle.starfallRings[0].hasCrate = true;
  cycle.starfallRings[0].crateCollected = false;
  const ring = cycle.starfallRings[0];
  assert.ok(cycle.hitTestStarfallRing(ring.x, ring.y));
  const claimed = cycle.claimStarfallRing(ring.x, ring.y);
  assert.equal(claimed?.crate?.id, 'crate_celestial');

  // 2. Canvas Rendering Checks across all 5 events (zero shadowBlur, balanced stack, Heat Haze warped thermoclines, Ashfall dimmer lamp)
  const makeCtx = () => {
    let depth = 0;
    let ops = 0;
    let maxBlur = 0;
    const grad = { addColorStop() {} };
    const target = {
      globalAlpha: 1, shadowBlur: 0, lineWidth: 1, fillStyle: '#000', strokeStyle: '#000', font: '12px sans-serif',
      canvas: { width: 1200, height: 720 },
      save() { depth++; },
      restore() { depth--; assert.ok(depth >= 0); },
      createLinearGradient: () => grad,
      createRadialGradient: () => grad,
      setLineDash() {},
    };
    const ctx = new Proxy(target, {
      get(o, k) {
        if (k in o) return o[k];
        return (...args) => {
          ops++;
          for (const v of args) if (typeof v === 'number') assert.ok(Number.isFinite(v), `Non-finite ${String(k)}: ${v}`);
        };
      },
      set(o, k, v) { if (k === 'shadowBlur' && Number(v) > maxBlur) maxBlur = Number(v); o[k] = v; return true; },
    });
    return { ctx, getDepth: () => depth, getOps: () => ops, getBlur: () => maxBlur };
  };

  for (const id of ['biolume_bloom', 'ashfall', 'starfall', 'dead_calm', 'heat_haze']) {
    assert.ok(simpleIcon(id).includes('<svg'), `${id} has custom vector icon`);
    const rec = makeCtx();
    drawEventAtmosphere(rec.ctx, { active: true, id }, 1.2, 1200, 720, 220, 0, id === 'ashfall' ? 6 : 2);
    assert.equal(rec.getDepth(), 0, `${id} atmosphere save/restore balanced`);
    assert.equal(rec.getBlur(), 0, `${id} atmosphere avoids shadowBlur`);
    assert.ok(rec.getOps() > 25, `${id} renders detailed atmosphere`);
  }

  // Heat haze renders warped mirage depth bands
  const optics = new OceanOptics();
  optics.state = opticalState({ timer: 180, weather: 'CLEAR', weatherEvent: 'heat_haze' });
  const thRec = makeCtx();
  optics.drawThermoclines(thRec.ctx, { currentSeaId: 1, surfaceY: 220, pixelsPerMeter: 15, worldWidth: 1200 }, 0, 720);
  assert.equal(thRec.getDepth(), 0);
  assert.ok(thRec.getOps() > 15, 'Heat Haze renders warped depth bands');

  // Ashfall renders ash/embers & dimmer dirty deck lantern
  cycle.setRealm(6);
  cycle.setWeatherEvent('ashfall', { seaId: 6 });
  for (let i = 0; i < 6; i++) cycle.update(200, 1200, 220, 6);
  assert.ok(cycle.ashFlakes.some(f => !f.isEmber) && cycle.ashFlakes.some(f => f.isEmber), 'Ashfall spawns both ash flakes and embers');
  const ashCtx = makeCtx();
  cycle.renderWeatherEffects(ashCtx.ctx, 0, 1200, 720, 220);
  drawVesselHull(ashCtx.ctx, 2, 140, 40, 0.5, { night: 0.8, ashfall: 1 });
  assert.equal(ashCtx.getDepth(), 0);

  // 3. Ecological Gameplay Verification on OceanWorld.populateWorld
  const save = new SaveSystem();
  save.data.upgrades.lineLength = 7;
  save.data.upgrades.radar = 2;
  save.data.upgrades.lureLuck = 2;
  save.data.unlockedSeas = [1, 2, 3, 4, 5, 6, 7];
  const world = new OceanWorld({ width: 1200, height: 720 });
  const origRandom = Math.random;
  const origTod = worldCycle.getTimeOfDay;
  const origWeather = worldCycle.getWeather;
  const origGlobal = worldCycle.getGlobalEvent;
  const origLocal = worldCycle.getWeatherEvent;
  const origSetRealm = worldCycle.setRealm;
  let s = 918273;
  Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  let testTod = 'NIGHT';
  let testLocalEv = null;
  worldCycle.getTimeOfDay = () => testTod;
  worldCycle.getWeather = () => 'CLEAR';
  worldCycle.getGlobalEvent = () => ({ active: false });
  worldCycle.getWeatherEvent = () => testLocalEv || { active: false };
  worldCycle.setRealm = () => {};

  try {
    // a) Biolume Bloom vs Clear Night (Realm 2): lantern fish rise near surface
    save.data.currentSea = 2;
    let clearShallowLantern = 0;
    testLocalEv = { active: false };
    for (let i = 0; i < 6; i++) {
      world.populateWorld(save);
      clearShallowLantern += world.entities.fish.filter(f => isLanternFish(f.species) && (f.y - world.surfaceY) / world.pixelsPerMeter <= 85).length;
    }
    let bloomShallowLantern = 0;
    testLocalEv = { active: true, id: 'biolume_bloom' };
    for (let i = 0; i < 6; i++) {
      world.populateWorld(save);
      bloomShallowLantern += world.entities.fish.filter(f => isLanternFish(f.species) && (f.y - world.surfaceY) / world.pixelsPerMeter <= 85).length;
    }
    assert.ok(bloomShallowLantern > clearShallowLantern, `Biolume Bloom raises lantern fish near surface (${bloomShallowLantern} > ${clearShallowLantern})`);

    // b) Ashfall vs Clear (Realm 6): more crust fish, vent weed, rare magma fish, fewer commons
    save.data.currentSea = 6;
    testTod = 'DAY';
    let clearCrust = 0, clearVent = 0, clearRareMagma = 0, clearCommon = 0;
    testLocalEv = { active: false };
    for (let i = 0; i < 6; i++) {
      world.populateWorld(save);
      clearCrust += world.entities.fish.filter(f => isCrustFish(f.species)).length;
      clearVent += world.entities.flora.filter(fl => fl.config?.id === 'magma_vent_weed').length;
      clearRareMagma += world.entities.fish.filter(f => isMagmaThemedFish(f.species) && ['rare', 'epic', 'legendary'].includes(f.rarity)).length;
      clearCommon += world.entities.fish.filter(f => f.rarity === 'common').length;
    }
    let ashCrust = 0, ashVent = 0, ashRareMagma = 0, ashCommon = 0;
    testLocalEv = { active: true, id: 'ashfall' };
    for (let i = 0; i < 6; i++) {
      world.populateWorld(save);
      ashCrust += world.entities.fish.filter(f => isCrustFish(f.species)).length;
      ashVent += world.entities.flora.filter(fl => fl.config?.id === 'magma_vent_weed').length;
      ashRareMagma += world.entities.fish.filter(f => isMagmaThemedFish(f.species) && ['rare', 'epic', 'legendary'].includes(f.rarity)).length;
      ashCommon += world.entities.fish.filter(f => f.rarity === 'common').length;
    }
    assert.ok(ashCrust > clearCrust, `Ashfall boosts crust fish (${ashCrust} > ${clearCrust})`);
    assert.ok(ashVent > clearVent, `Ashfall boosts vent weed (${ashVent} > ${clearVent})`);
    assert.ok(ashRareMagma > clearRareMagma, `Ashfall boosts rarer magma fish (${ashRareMagma} > ${clearRareMagma})`);
    assert.ok(ashCommon < clearCommon, `Ashfall thins normal common fish (${ashCommon} < ${clearCommon})`);

    // c) Dead Calm (Realm 4): flat waves, far fewer fish, more obstacles/enemies, higher legendary+mythic rate
    save.data.currentSea = 4;
    testLocalEv = { active: true, id: 'dead_calm' };
    const calmWaveAmp = Math.abs(world.getWaveHeight(150, 1.2));
    testLocalEv = { active: false };
    const normalWaveAmp = Math.abs(world.getWaveHeight(150, 1.2));
    assert.ok(calmWaveAmp < Math.max(0.8, normalWaveAmp * 0.25), `Dead Calm stills ocean waves (${calmWaveAmp} vs ${normalWaveAmp})`);

    let clearFish = 0, clearHaz = 0, clearLeg = 0;
    for (let i = 0; i < 6; i++) {
      world.populateWorld(save);
      clearFish += world.entities.fish.length;
      clearHaz += world.entities.hazards.length;
      clearLeg += world.entities.fish.filter(f => f.rarity === 'legendary' || f.isMythic).length;
    }
    let calmFish = 0, calmHaz = 0, calmLeg = 0;
    testLocalEv = { active: true, id: 'dead_calm' };
    for (let i = 0; i < 6; i++) {
      world.populateWorld(save);
      calmFish += world.entities.fish.length;
      calmHaz += world.entities.hazards.length;
      calmLeg += world.entities.fish.filter(f => f.rarity === 'legendary' || f.isMythic).length;
    }
    assert.ok(calmFish < clearFish * 0.65, `Dead Calm empties ordinary fish (${calmFish} < 65% of ${clearFish})`);
    assert.ok(calmHaz > clearHaz * 1.25, `Dead Calm increases obstacles and enemies (${calmHaz} > 1.25x of ${clearHaz})`);
    assert.ok(calmLeg >= clearLeg, `Dead Calm elevates legendary & mythic presence (${calmLeg} >= ${clearLeg})`);

    // d) Heat Haze (Noon / DAY in Realm 1): empty near surface, deeper fish more prevalent
    save.data.currentSea = 1;
    testTod = 'DAY';
    let clearSurfFish = 0, clearDeepFish = 0;
    testLocalEv = { active: false };
    for (let i = 0; i < 6; i++) {
      world.populateWorld(save);
      clearSurfFish += world.entities.fish.filter(f => (f.y - world.surfaceY) / world.pixelsPerMeter < 85).length;
      clearDeepFish += world.entities.fish.filter(f => (f.y - world.surfaceY) / world.pixelsPerMeter >= 120).length;
    }
    let heatSurfFish = 0, heatDeepFish = 0;
    testLocalEv = { active: true, id: 'heat_haze' };
    for (let i = 0; i < 6; i++) {
      world.populateWorld(save);
      heatSurfFish += world.entities.fish.filter(f => (f.y - world.surfaceY) / world.pixelsPerMeter < 85).length;
      heatDeepFish += world.entities.fish.filter(f => (f.y - world.surfaceY) / world.pixelsPerMeter >= 120).length;
    }
    assert.ok(heatSurfFish < clearSurfFish * 0.55, `Heat Haze empties shallow surface fish (${heatSurfFish} < 55% of ${clearSurfFish})`);
    assert.ok(heatDeepFish > clearDeepFish, `Heat Haze shifts fish prevalence deeper (${heatDeepFish} > ${clearDeepFish})`);
  } finally {
    Math.random = origRandom;
    worldCycle.getTimeOfDay = origTod;
    worldCycle.getWeather = origWeather;
    worldCycle.getGlobalEvent = origGlobal;
    worldCycle.getWeatherEvent = origLocal;
    worldCycle.setRealm = origSetRealm;
  }
});

