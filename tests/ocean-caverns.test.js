import test from 'node:test';
import assert from 'node:assert/strict';
import * as caverns from '../functions/shared/CavernModel.js';
import {CAVERN_FISH,CAVERN_FLORA} from '../functions/shared/CavernCatalog.js';
import {shopInventory} from '../src/ui/ShopProgression.js';

test('ocean caves vary by seed and keep a wide continuous route at every depth and screen width',()=>{
  const styles=new Set(),features=new Set(),digests=new Set();
  for(const width of [320,390,1280])for(let seed=1;seed<=150;seed++){
    const cave=caverns.generateCavern(seed,{width,surfaceY:220,lineDepth:seed%2?60:350});
    assert.deepEqual(cave,caverns.generateCavern(seed,{width,surfaceY:220,lineDepth:seed%2?60:350}));
    assert.ok(cave.topY>220&&cave.bottomY<=220+cave.lineDepth*15);
    styles.add(cave.style.id);digests.add(JSON.stringify(cave));
    for(let y=cave.topY;y<=cave.bottomY;y+=9){
      const bounds=caverns.cavernBounds(cave,y);
      assert.ok(bounds.right-bounds.left>=width*.64,`${width}px seed ${seed}: spacious vertical passage`);
      assert.ok(bounds.left>=0&&bounds.right<=width);
    }
    for(const f of cave.features)features.add(f.kind);
    for(const p of [...cave.fish,...cave.flora,...cave.treasures])assert.ok(caverns.inCavernWater(cave,p.x,p.y,12));
    assert.ok(cave.fish.length<=14&&cave.flora.length<=18,'bounded entity counts');
  }
  assert.ok(styles.size>=4&&features.size>=6&&digests.size===450);
});

test('cave ecology has unique species and flora, with actual custom artwork and collectible identities',()=>{
  assert.equal(CAVERN_FISH.length,10);
  assert.equal(new Set(CAVERN_FISH.map(f=>f.id)).size,10);
  assert.ok(CAVERN_FISH.every(f=>f.caveExclusive&&f.cavernShape&&f.zone===1&&f.baseValue>0));
  assert.ok(CAVERN_FLORA.length>=5&&new Set(CAVERN_FLORA.map(f=>f.kind)).size>=5);
});

test('cave banks constrain only horizontal movement and never stop descent or retrieval',()=>{
  const cave=caverns.generateCavern(32,{width:390,surfaceY:220,lineDepth:130});
  for(const state of ['DESCENDING','REELING']){
    const hook={state,x:0,y:(cave.topY+cave.bottomY)/2,targetX:0,vx:-50,vy:state==='DESCENDING'?264:-420};
    const {y,vy}=hook;caverns.constrainCavernHook(cave,hook);
    assert.equal(hook.y,y);assert.equal(hook.vy,vy);assert.equal(hook.state,state);
    assert.ok(caverns.inCavernWater(cave,hook.x,hook.y,8));
  }
});

test('cavern save metadata is bounded and migrates without reviving the retired scene',()=>{
  assert.deepEqual(caverns.normalizeCavernState(null,17),{seed:17,serial:0,visits:0});
  assert.deepEqual(caverns.normalizeCavernState({seed:21,serial:Infinity,visits:-9}),{seed:21,serial:0,visits:0});
  assert.deepEqual(caverns.normalizeCavernState({seed:21,serial:22,visits:4}),{seed:21,serial:22,visits:4});
});

test('retired cave equipment is not offered even to captains with old expedition progress',()=>{
  const stock=shopInventory({level:99,coins:1000000,upgrades:{},hollow:{stats:{visits:50}}});
  const entries=[...stock.available,...stock.locked,...stock.mastered];
  assert.ok(entries.length>10);
  assert.ok(!entries.some(e=>['hollowLine','hollowLantern','crystalLure','echoLure','hollowPressure','hollowReel'].includes(e.id)));
});

test('caverns spawn around 25% naturally across all 7 realms (100% via /cave) with deep-favored entrances, unique styles, mythicals, and mimics', async () => {
  const { ALL_CAVERN_CREATURES, CAVERN_MYTHICAL_FISH, CAVERN_MIMIC_FISH, CAVERN_STYLES_BY_REALM } = await import('../functions/shared/CavernCatalog.js');
  const { OceanWorld } = await import('../src/world/OceanWorld.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');

  assert.ok(CAVERN_MYTHICAL_FISH.length >= 10);
  assert.equal(CAVERN_MIMIC_FISH.length, 7);

  let naturalSpawns = 0;
  const totalDives = 80;
  for (let i = 0; i < totalDives; i++) {
    const save = new SaveSystem();
    save.data.currentSea = (i % 7) + 1;
    save.data.upgrades.lineLength = 10;
    save.data.caverns.serial = i + 1;
    const world = new OceanWorld({ width: 1000, height: 700 });
    world.populateWorld(save);
    if (world.caverns.region) naturalSpawns++;
  }
  const rate = naturalSpawns / totalDives;
  assert.ok(rate >= 0.12 && rate <= 0.42, `Expected ~25% natural cavern spawn rate, got ${(rate * 100).toFixed(1)}% (${naturalSpawns}/${totalDives})`);

  for (let seaId = 1; seaId <= 7; seaId++) {
    assert.ok((CAVERN_STYLES_BY_REALM[seaId] || []).length >= 2, `Realm ${seaId} has multiple cave biomes`);
    assert.ok(CAVERN_MYTHICAL_FISH.some(m => m.zone === seaId && m.caveMythic && m.caveExclusive));
    assert.ok(CAVERN_MIMIC_FISH.some(m => m.zone === seaId && m.isTreasureMimic && m.caveExclusive));
    assert.ok(ALL_CAVERN_CREATURES.some(f => f.zone === seaId));

    const save = new SaveSystem();
    save.data.currentSea = seaId;
    save.data.upgrades.lineLength = 10;
    const world = new OceanWorld({ width: 1000, height: 700 });
    const entrances = new Set();
    const topDepths = [];
    for (let i = 0; i < 12; i++) {
      world.populateWorld(save);
      world.caverns.spawnInMap();
      assert.ok(world.caverns.region, `Realm ${seaId} dive ${i} /cave spawns cavern reliably`);
      assert.equal(world.caverns.region.seaId, seaId);
      assert.ok(world.caverns.region.crystals.length >= 1, 'Caverns include glowing illumination crystals');
      assert.ok(world.caverns.obstacles.length >= 2, 'Caverns include living obstacles');
      entrances.add(Math.round(world.caverns.region.entranceX / 20));
      topDepths.push(world.caverns.region.topMeters);
    }
    assert.ok(entrances.size >= 3, `Realm ${seaId} randomizes cave entrance horizontal placement`);
    assert.ok(Math.max(...topDepths) > 400, `Realm ${seaId} spawns caves in deep waters`);
  }
});

test('living obstacles cycle clams open and closed, harvest rewards, and reveal disguised mimics near hook', async () => {
  const { CavernLivingObstacle } = await import('../src/entities/CavernObstacles.js');
  const { CavernSystem } = await import('../src/systems/CavernSystem.js');
  const { OceanWorld } = await import('../src/world/OceanWorld.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');

  const clam = new CavernLivingObstacle({ kind: 'clam', x: 300, y: 800, seaId: 3, phase: 0 });
  clam.openAmount = 0.9;
  const openHook = { state: 'DESCENDING', x: 300, y: 800, durability: 5, maxDurability: 5, fishCaught: [], takeHazardHit() { this.durability--; } };
  const save = new SaveSystem();
  const harvest = clam.checkHookInteraction(openHook, null, null, save, save.data.caverns);
  assert.equal(harvest?.type, 'clam_reward');
  assert.ok((save.data.coins || 0) > 0 || (save.data.gems || 0) > 0);

  const closedClam = new CavernLivingObstacle({ kind: 'clam', x: 300, y: 800, seaId: 3, phase: 0 });
  closedClam.openAmount = 0.05;
  const hitHook = { state: 'DESCENDING', x: 300, y: 800, durability: 5, maxDurability: 5, fishCaught: [], takeHazardHit() { this.durability--; } };
  const snap = closedClam.checkHookInteraction(hitHook, null, null, save, save.data.caverns);
  assert.equal(snap?.type, 'clam_snap');
  assert.equal(hitHook.durability, 4);

  // Disguised mimic reveals on hook proximity
  const world = new OceanWorld({ width: 900, height: 650 });
  const sys = new CavernSystem(world);
  save.data.upgrades.lineLength = 8;
  sys.prepare(save, 1200);
  sys.spawnInMap();
  const { CAVERN_MIMIC_FISH } = await import('../functions/shared/CavernCatalog.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const mimicFish = new Fish(CAVERN_MIMIC_FISH[0], 450, sys.region.topY + 120, { surfaceY: world.surfaceY, disguised: true });
  mimicFish.cavernResident = true;
  mimicFish.minY = sys.region.topY + 20;
  mimicFish.maxY = sys.region.bottomY - 20;
  world.entities.fish.push(mimicFish);
  assert.equal(mimicFish.disguised, true);
  sys.update(16, { state: 'DESCENDING', x: 455, y: mimicFish.y, vx: 0, vy: 200 }, null);
  assert.equal(mimicFish.disguised, false);
});

test('cave mastery rewards, forgotten journal pages, non-purchasable rare decor, god-tier eggs, and cave audio behave safely', async () => {
  const { SANCTUARY_DECOR } = await import('../functions/shared/SanctuaryCatalog.js');
  const { CAVE_JOURNAL_PAGES, CAVE_MASTERY_REWARDS } = await import('../functions/shared/CavernCatalog.js');
  const { createSanctuary, advanceSanctuary } = await import('../functions/shared/SanctuaryModel.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { soundManager } = await import('../src/audio/SoundManager.js');

  for (const id of ['cave_pearl_altar', 'cave_crimson_carnivore', 'cave_prism_geode', 'cave_crown_clam']) {
    assert.equal(SANCTUARY_DECOR[id].source, 'earned');
    assert.equal(SANCTUARY_DECOR[id].currency, 'earned');
    assert.equal(SANCTUARY_DECOR[id].price, 0);
  }

  const save = new SaveSystem();
  // Mastery rewards are locked initially
  assert.equal(save.hasBoatHull(CAVE_MASTERY_REWARDS.boatHullId), false);
  assert.equal(save.hasBoatSkin(CAVE_MASTERY_REWARDS.boatSkinId), false);
  assert.equal(save.hasRodSkin(CAVE_MASTERY_REWARDS.rodSkinId), false);
  assert.equal(save.hasPlayerTitle(CAVE_MASTERY_REWARDS.titleId), false);
  assert.equal(save.purchaseBoatHull(CAVE_MASTERY_REWARDS.boatHullId).success, false);
  assert.equal(save.purchaseBoatSkin(CAVE_MASTERY_REWARDS.boatSkinId), false);

  //Sequential explorer journal chapters
  for (let i = 0; i < CAVE_JOURNAL_PAGES.length; i++) {
    const page = save.unlockNextCaveJournalPage();
    assert.equal(page.chapter, i + 1);
  }
  assert.equal(save.unlockNextCaveJournalPage(), null);
  assert.equal(save.hasPlayerTitle('crystal_seeker'), true);

  // Completing realms 1..7 unlocks the full Cave Mastery bundle
  for (let r = 1; r <= 6; r++) {
    const prog = save.recordCaveRealmMastery(r);
    assert.equal(prog.masteryUnlocked, false);
  }
  const finalProg = save.recordCaveRealmMastery(7);
  assert.equal(finalProg.masteryUnlocked, true);
  assert.equal(save.hasBoatHull(CAVE_MASTERY_REWARDS.boatHullId), true);
  assert.equal(save.hasBoatSkin(CAVE_MASTERY_REWARDS.boatSkinId), true);
  assert.equal(save.hasRodSkin(CAVE_MASTERY_REWARDS.rodSkinId), true);
  assert.equal(save.hasPlayerTitle(CAVE_MASTERY_REWARDS.titleId), true);
  assert.equal(save.setPlayerTitle(CAVE_MASTERY_REWARDS.titleId), true);
  assert.equal(save.getPlayerTitle(), CAVE_MASTERY_REWARDS.titleId);

  // Non-purchasable decor + God-tier cave egg synchronize & hatch inside SanctuaryModel
  save.unlockRareCaveDecor('cave_crown_clam');
  const godEgg = save.awardCaveEgg(7, 'godTier');
  assert.equal(godEgg.tier, 'godTier');
  assert.equal(godEgg.isGodTier, true);

  const snapshot = { level: 30, inventory: [], hollow: save.data.hollow, caverns: save.data.caverns };
  const sq = createSanctuary(snapshot);
  sq.tier = 1;
  advanceSanctuary(snapshot, sq, Date.now());
  assert.ok(sq.ownedDecor.cave_crown_clam >= 1);
  assert.ok(sq.ownedBackgrounds.includes(CAVE_MASTERY_REWARDS.aquariumBgId));
  assert.equal(sq.nests.length, 1);
  assert.equal(sq.nests[0].isGodTier, true);

  // Advance clock past hatch time -> hatches into a real God-Tier fish inside sanctuary
  advanceSanctuary(snapshot, sq, Date.now() + 15 * 60000);
  assert.equal(sq.nests.length, 0);
  assert.equal(sq.offspring.length, 1);
  assert.equal(sq.offspring[0].isGodTier, true);

  // Audio helpers operate cleanly headless
  soundManager.setCaveAmbience(true, 4);
  soundManager.playCaveEchoDrop();
  soundManager.playCrystalChime();
  soundManager.playClamSnap();
  soundManager.playEggDiscover();
  soundManager.setCaveAmbience(false);
});

test('/cave works in any realm, Astral Shimmerfall caves render wall stars, and mythical wonders execute smoke/teleport abilities safely', async () => {
  const { OceanWorld } = await import('../src/world/OceanWorld.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { MYTHICAL_RARE_CREATURES } = await import('../src/data/RareCreaturesData.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { CAVERN_STYLES_BY_REALM } = await import('../functions/shared/CavernCatalog.js');
  const { CavernArtwork } = await import('../src/rendering/CavernArtwork.js');

  // /cave works in any realm (1..7)
  const save = new SaveSystem();
  const world = new OceanWorld({ width: 1000, height: 700 });
  for (const seaId of [1, 3, 6, 7]) {
    save.data.currentSea = seaId;
    world.populateWorld(save);
    assert.equal(world.caverns.spawnInMap(), true, `/cave succeeds in Realm ${seaId}`);
  }

  // Realm 3 (Astral Shimmerfall) caves feature stars & crystals in walls and render cleanly
  assert.ok(CAVERN_STYLES_BY_REALM[3].every(s => s.features.includes('wall_stars') && s.features.includes('star_crystal')));
  const { generateCavern } = await import('../functions/shared/CavernModel.js');
  const astralCave = generateCavern(42, { width: 1000, surfaceY: 220, lineDepth: 1200, seaId: 3 });
  const art = new CavernArtwork(astralCave);
  const mockCtx = new Proxy({}, {
    get: (_, k) => k.includes('Gradient') ? () => ({ addColorStop: () => {} }) : () => {},
    set: () => true,
  });
  art.render(mockCtx, astralCave.topY, 700, 1.2);

  // Mythical wonders execute smoke clouds and bounded teleports on approach while staying catchable
  const djinnSp = MYTHICAL_RARE_CREATURES.find(c => c.id === 'ocean_djinn');
  const djinn = new Fish(djinnSp, 500, 1600, { surfaceY: 220 });
  djinn.evasionCooldown = 0;
  // Random specimen sizes change collision radii. Approach outside that radius
  // while staying inside the mythical evasion range, rather than relying on 80px.
  djinn.update(16, 1000, { state: 'DESCENDING', x: djinn.x + Math.max(95, djinn.radius + 48), y: 1600 }, null);
  assert.ok(djinn._smokeClouds.length >= 6, 'Ocean Djinn releases a smoke cloud screen');
  assert.equal(djinn._evadeUses, 1);

  const witchSp = MYTHICAL_RARE_CREATURES.find(c => c.id === 'deep_sea_witch');
  const witch = new Fish(witchSp, 500, 2200, { surfaceY: 220 });
  witch.evasionCooldown = 0;
  const startX = witch.x;
  witch.update(16, 1000, { state: 'DESCENDING', x: witch.x + Math.max(95, witch.radius + 48), y: 2200 }, null);
  assert.ok(witch._warpRings.length >= 2, 'Deep-Sea Witch leaves warp rings on teleport');
  assert.ok(Math.abs(witch.x - startX) <= 150, 'Mythical blink distance remains reachable on screen');
});

test('new grotto creatures & mythicals render, clams attach sideways with long open/closed plateaus, and cave MP3 playlists wire cleanly', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { ALL_CAVERN_CREATURES, CAVERN_MYTHICAL_FISH } = await import('../functions/shared/CavernCatalog.js');
  const { drawCavernFish } = await import('../src/rendering/CavernCreatureArtwork.js');
  const { CavernLivingObstacle } = await import('../src/entities/CavernObstacles.js');
  const { CAVE_MUSIC_PLAYLISTS, setCaveAmbience, stopCaveAmbience } = await import('../src/audio/CavernAudio.js');
  const { soundManager } = await import('../src/audio/SoundManager.js');
  const { PerchingPelican } = await import('../src/entities/BoatCompanions.js');
  const { crewPortrait } = await import('../src/ui/CrewArtwork.js');

  const ops = [];
  const ctx = new Proxy({ save() { ops.push('save'); }, restore() { ops.push('restore'); }, rotate(a) { ops.push(['rotate', a]); } }, {
    get(target, k) {
      if (k in target) return target[k];
      if (k.includes('Gradient')) return () => ({ addColorStop() {} });
      return () => {};
    },
    set: () => true,
  });

  // New unique & mythological cave creatures render cleanly without errors
  for (const id of ['grotto_crystal_axolotl', 'grotto_amethyst_nautilus', 'grotto_stained_angel', 'grotto_lantern_jelly', 'grotto_mythic_kitsune', 'grotto_mythic_sphinx', 'grotto_mythic_phoenix']) {
    const sp = ALL_CAVERN_CREATURES.find(c => c.id === id);
    assert.ok(sp, `Missing cavern creature ${id}`);
    drawCavernFish(ctx, sp, 1.4, { isShiny: false, disguised: false });
  }
  assert.ok(CAVERN_MYTHICAL_FISH.some(m => m.id === 'grotto_mythic_kitsune' && m.evasion?.type === 'teleport'));
  assert.ok(CAVERN_MYTHICAL_FISH.some(m => m.id === 'grotto_mythic_phoenix' && m.evasion?.type === 'smoke'));

  // Sideways Giant Clam stays closed >= 4s and open >= 4s per cycle and rotates onto wall
  const clam = new CavernLivingObstacle({ kind: 'clam', x: 80, y: 900, side: 'right', seaId: 2, phase: 0 });
  clam.timer = 0;
  let openSecs = 0;
  let closedSecs = 0;
  for (let i = 0; i < 110; i++) {
    clam.update(100, null);
    const st = clam.getClamState();
    if (st === 'open') openSecs += 0.1;
    if (st === 'closed') closedSecs += 0.1;
  }
  assert.ok(openSecs >= 4.0, `Expected clam open >= 4.0s per cycle, got ${openSecs.toFixed(2)}s`);
  assert.ok(closedSecs >= 4.0, `Expected clam closed >= 4.0s per cycle, got ${closedSecs.toFixed(2)}s`);
  ops.length = 0;
  clam.render(ctx, 0);
  assert.ok(ops.some(o => Array.isArray(o) && o[0] === 'rotate' && Math.abs(o[1] - Math.PI / 2) < 0.01));

  // Cave music MP3s exist in public/music and activate cleanly
  const referenced = new Set(Object.values(CAVE_MUSIC_PLAYLISTS).flat());
  assert.equal(referenced.size, 8, 'All 8 cave MP3 tracks are wired across cavern realms');
  for (const rel of referenced) {
    const abs = path.join(process.cwd(), 'public', rel.replace(/^\/+/, ''));
    assert.ok(fs.existsSync(abs), `Missing cave audio file ${abs}`);
  }
  setCaveAmbience(soundManager, true, 3);
  assert.equal(soundManager.caveActive, true);
  assert.ok(String(soundManager.caveMusic?.src || '').includes('crystal-sound-bath'));
  stopCaveAmbience(soundManager);
  assert.equal(soundManager.caveActive, false);

  // PerchingPelican skins render cleanly across all skin IDs
  for (const skin of ['default', 'storm', 'sunset']) {
    const bird = new PerchingPelican('pelican');
    bird.render(ctx, { x: 200, y: 180, width: 140, tier: 1 }, { skin });
    assert.ok(crewPortrait('pelican', skin).includes('<svg'));
  }
});

test('non-cavern fish and open-water hazards stay strictly outside cave stone walls across install and updates, and frog artwork draws cleanly', async () => {
  const { OceanWorld } = await import('../src/world/OceanWorld.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { Hazard } = await import('../src/entities/Hazard.js');
  const { cavernBounds } = await import('../functions/shared/CavernModel.js');
  const { drawAbyssalFrog } = await import('../src/rendering/TrenchRevivalArtwork.js');

  const save = new SaveSystem();
  save.data.currentSea = 2;
  save.data.upgrades.lineLength = 8;
  const world = new OceanWorld({ width: 1200, height: 700 });
  world.populateWorld(save);
  world.caverns.spawnInMap();
  const region = world.caverns.region;
  assert.ok(region);

  // Force a wall-intruding regular fish and marine hazard inside the cavern band
  const intrudeY = (region.topY + region.bottomY) * 0.5;
  const b = cavernBounds(region, intrudeY);
  const rogueFish = world.entities.fish.find(f => !f.cavernResident);
  if (rogueFish) { rogueFish.x = Math.max(0, b.left - 20); rogueFish.y = intrudeY; rogueFish.minY = intrudeY - 20; rogueFish.maxY = intrudeY + 20; rogueFish.direction = -1; }
  const rogueHazard = new Hazard({ id: 'test_stalker', name: 'Test Stalker', marineKind: 'shark', zone: 2, radius: 18, damage: 1, knockback: 20, detectionRadius: 120, leash: 150, speed: 60 }, Math.max(0, b.left - 18), intrudeY);
  world.entities.hazards.push(rogueHazard);

  world.caverns.update(32, { state: 'DESCENDING', x: 600, y: intrudeY }, null);
  if (rogueFish) {
    const bf = cavernBounds(region, rogueFish.y);
    assert.ok(rogueFish.x >= bf.left + 12 && rogueFish.x <= bf.right - 12, 'Fish inside cavern depth band stays in open water');
  }
  const bh = cavernBounds(region, rogueHazard.y);
  assert.ok(rogueHazard.x >= bh.left + 12 && rogueHazard.x <= bh.right - 12, 'Hazard inside cavern depth band stays in open water');

  const drawOps = [];
  const fctx = new Proxy({}, {
    get(_, k) {
      if (k.includes('Gradient')) return () => ({ addColorStop() {} });
      return (...args) => { drawOps.push(k); assert.ok(args.every(a => typeof a !== 'number' || Number.isFinite(a))); };
    },
    set: () => true,
  });
  drawAbyssalFrog(fctx, 1.2);
  assert.ok(drawOps.length > 20, 'Abyssal frog draws detailed layered anatomy');
});

test('overlapping cave audio fade, randomized/super-big cave spans, unique cave enemies, salamander artwork, and 5-minute idle tooltips', async () => {
  const { equalPowerEase } = await import('../src/audio/CavernAudio.js');
  const { generateCavern } = await import('../functions/shared/CavernModel.js');
  const { CavernLivingObstacle } = await import('../src/entities/CavernObstacles.js');
  const { isSalamanderSpecies, drawSalamanderArtwork } = await import('../src/rendering/SalamanderArtwork.js');
  const { IDLE_TOOLTIPS, createIdleTooltipDeck } = await import('../src/data/IdleTooltips.js');
  const { IdleTooltipController } = await import('../src/systems/IdleTooltipController.js');

  // 1. Overlapping equal-power crossfade preserves continuous RMS energy at mid-transition
  const riseMid = equalPowerEase(0.5, true);
  const fallVolMid = 1 - equalPowerEase(0.5, false);
  const combinedPower = riseMid * riseMid + fallVolMid * fallVolMid;
  assert.ok(Math.abs(combinedPower - 1) < 0.02, `Expected equal-power overlap (~1.0), got ${combinedPower}`);

  // 2. Randomized cave spans include both compact and super-big megacaverns
  const spans = [];
  for (let seed = 1; seed <= 40; seed++) {
    const c = generateCavern(seed, { seaId: (seed % 7) + 1, lineDepth: 2500, width: 1200 });
    spans.push(c.bottomY - c.topY);
  }
  const minSpan = Math.min(...spans);
  const maxSpan = Math.max(...spans);
  assert.ok(maxSpan > minSpan * 1.9, `Expected wide random variation including super-big caves, got [${minSpan.toFixed(0)}..${maxSpan.toFixed(0)}]`);

  // 3. Unique subterranean enemies update & render without non-finite draw arguments
  const drawCalls = [];
  const ctx = new Proxy({}, {
    get(_, k) {
      if (k.includes('Gradient')) return () => ({ addColorStop() {} });
      return (...args) => { drawCalls.push(k); assert.ok(args.every(a => typeof a !== 'number' || Number.isFinite(a))); };
    },
    set: () => true,
  });
  for (const kind of ['lurker', 'urchin_mine', 'stalker_worm']) {
    const obs = new CavernLivingObstacle({ kind, x: 240, y: 800, side: 'left', seaId: 4, phase: 0.4 });
    obs.update(300, { state: 'DESCENDING', x: 260, y: 810, targetX: 260, stunTimer: 0, caughtItems: [], velocity: 0 });
    obs.render(ctx, 400);
  }
  assert.ok(drawCalls.length > 30);

  // 4. Redesigned salamander & axolotl artwork handles all named species while sparing frogs & colossi
  assert.equal(isSalamanderSpecies({ name: 'Giant Cave Salamander', shape: 'oval' }), true);
  assert.equal(isSalamanderSpecies({ name: 'Moon Salamander', shape: 'salamander' }), true);
  assert.equal(isSalamanderSpecies({ name: 'Abyssal Spore Frog', shape: 'salamander' }), false);
  assert.equal(isSalamanderSpecies({ name: 'Radspine Abyssal Axolotl', shape: 'axolotl' }), false);
  for (const sp of [
    { name: 'Giant Cave Salamander', shape: 'oval', primaryColor: '#475569', secondaryColor: '#cbd5e1', finColor: '#22d3ee' },
    { name: 'Moon Salamander', shape: 'salamander', primaryColor: '#312e81', secondaryColor: '#e0e7ff', finColor: '#fde047' },
    { name: 'Caldera Diamond Salamander', shape: 'mythic_salamander', primaryColor: '#ea580c', secondaryColor: '#fef08a', finColor: '#38bdf8' },
    { name: 'Ember Axolotl', shape: 'salamander', primaryColor: '#dc2626', secondaryColor: '#fed7aa', finColor: '#f59e0b' },
    { name: 'Chronolith Void Axolotl', shape: 'mythic_axolotl', primaryColor: '#7c3aed', secondaryColor: '#22d3ee', finColor: '#f472b6' },
    { name: 'Silverveil Salamander', shape: 'salamander', primaryColor: '#0f766e', secondaryColor: '#e2e8f0', finColor: '#99f6e4' },
  ]) {
    drawCalls.length = 0;
    assert.equal(drawSalamanderArtwork(ctx, sp, sp.primaryColor, sp.secondaryColor, sp.finColor, 1.5), true);
    assert.ok(drawCalls.length > 25, `Expected sculpted drawing ops for ${sp.name}`);
  }

  // 5. Large varied tooltip deck & 5-minute idle controller lifecycle
  assert.ok(IDLE_TOOLTIPS.length >= 30, `Expected >= 30 idle tips/lore entries, found ${IDLE_TOOLTIPS.length}`);
  const deck = createIdleTooltipDeck(() => 0.37, IDLE_TOOLTIPS[0].text);
  assert.equal(deck.length, IDLE_TOOLTIPS.length);
  assert.notEqual(deck[0].text, IDLE_TOOLTIPS[0].text);

  const states = [];
  const ctrl = new IdleTooltipController({ rotateSeconds: 20, onUpdate: (s) => states.push(s) });
  assert.equal(ctrl.update(5, false), false);
  assert.equal(ctrl.update(0.1, true), true);
  assert.equal(states.at(-1).visible, true);
  const firstText = states.at(-1).tip.text;
  ctrl.update(21, true);
  assert.notEqual(states.at(-1).tip.text, firstText, 'Idle tooltip rotates after interval');
  ctrl.update(0.1, false);
  assert.equal(states.at(-1).visible, false, 'Idle tooltip hides immediately when player becomes active');
});

test('no dashed creature rings, smooth world-anchored Astral wall stars, realm-gated unique fossils, non-sellable gem relics, and tiered achievements', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { drawCavernFish } = await import('../src/rendering/CavernCreatureArtwork.js');
  const { drawThreatAura } = await import('../src/rendering/ThreatAura.js');
  const { CAVERN_MYTHICAL_FISH } = await import('../functions/shared/CavernCatalog.js');
  const { FOSSIL_COLLECTIONS, REALM_FOSSILS } = await import('../src/data/Fossils.js');
  const { RELIC_TYPES, RELIC_SPAWN } = await import('../src/data/RelicsData.js');
  const { treasureSvg } = await import('../src/rendering/TreasureArtwork.js');
  const { SANCTUARY_DECOR } = await import('../functions/shared/SanctuaryCatalog.js');
  const { createSanctuary, advanceSanctuary } = await import('../functions/shared/SanctuaryModel.js');
  const { ACHIEVEMENTS } = await import('../src/data/AchievementsData.js');
  const { trophyArtwork } = await import('../src/ui/TrophyArtwork.js');
  const { OceanWorld } = await import('../src/world/OceanWorld.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { Relic } = await import('../src/entities/Relic.js');
  const { Treasure } = await import('../src/entities/Treasure.js');

  // 1. Astral Geode Leviathan and other creatures never call setLineDash
  let dashCalls = 0;
  const ctx = new Proxy({}, {
    get(_, k) {
      if (k === 'setLineDash') return () => { dashCalls++; };
      if (k.includes('Gradient')) return () => ({ addColorStop() {} });
      return () => {};
    },
    set: () => true,
  });
  for (const mythic of CAVERN_MYTHICAL_FISH) {
    drawCavernFish(ctx, mythic, 1.0, { isShiny: false, disguised: false });
  }
  drawThreatAura(ctx, 1.0, 32);
  assert.equal(dashCalls, 0, 'Creatures and threat rings draw cleanly without dashed circles');

  // 2. Astral Shimmerfall wall stars anchor at stable world-space coordinates across camera scroll
  const { CavernArtwork } = await import('../src/rendering/CavernArtwork.js');
  const { generateCavern } = await import('../functions/shared/CavernModel.js');
  const astralCave = generateCavern(99, { width: 1000, surfaceY: 220, lineDepth: 1200, seaId: 3 });
  const caveArt = new CavernArtwork(astralCave);
  const starPositions = (camY) => {
    const pts = [];
    let nextMove = null;
    const cctx = new Proxy({
      moveTo(x, y) { nextMove = [x, y + camY]; },
      lineTo() {},
      closePath() {},
      fill() { if (nextMove) { pts.push(nextMove); nextMove = null; } },
      save() {}, restore() {}, beginPath() { nextMove = null; }, stroke() {},
    }, {
      get(t, k) { return k in t ? t[k] : (k.includes('Gradient') ? () => ({ addColorStop() {} }) : () => {}); },
      set: () => true,
    });
    caveArt.render(cctx, camY, 700, 1.0);
    return pts;
  };
  const starsA = starPositions(astralCave.topY + 111);
  const starsB = starPositions(astralCave.topY + 123);
  const worldSetA = new Set(starsA.map(([x, wy]) => `${Math.round(x)}:${Math.round(wy)}`));
  const matches = starsB.filter(([x, wy]) => worldSetA.has(`${Math.round(x)}:${Math.round(wy)}`));
  assert.ok(matches.length >= Math.min(starsA.length, starsB.length) - 4, 'Wall stars stay locked to fixed world Y positions as camera scrolls');

  // 3. Expanded realm-gated fossils + skeletal SVG art + zero duplicate fossil spawns + Aquarium exhibits
  assert.ok(FOSSIL_COLLECTIONS.length >= 14, 'Expanded fossil collections across all 7 realms');
  assert.ok(REALM_FOSSILS.length >= 28);
  for (const fossil of REALM_FOSSILS) {
    assert.ok(treasureSvg(fossil)?.includes('<svg'), `Fossil ${fossil.id} has bespoke vector SVG`);
  }
  const save = new SaveSystem();
  save.setUpgradeLevel('personalAquarium', 2);
  save.data.unlockedSeas = [1];
  const world = new OceanWorld({ width: 1000, height: 700 });
  save.data.currentSea = 2; // Populate reads the save's active realm; Realm 2 is locked.
  world.populateWorld(save);
  assert.equal(world.entities.treasures.filter(t => t.category === 'fossil').length, 0, 'Fossils never spawn in locked realms');

  // Already discovered fossils never spawn again in water
  save.data.currentSea = 1;
  save.data.unlockedSeas = [1, 2];
  FOSSIL_COLLECTIONS.filter(c => c.zone === 1).forEach(col => {
    col.species.forEach(sp => save.recordCatchItem(new Treasure(sp, 100, 300)));
  });
  save.data.fossils.fossil_trilobite = { count: 1, firstFoundAt: Date.now() };
  save.data.fossils.realm_1_treasure_4 = { count: 1, firstFoundAt: Date.now() };
  assert.ok(save.data.gems >= 4, 'Completing Realm 1 fossil collections awards Gems');
  const sqState = createSanctuary(save.data, Date.now());
  advanceSanctuary(save.data, sqState, Date.now());
  assert.ok(sqState.ownedDecor.fossil_col_tidal_ancestors >= 1, 'Completed fossil collection unlocks as Aquarium decor');
  for (let i = 0; i < 20; i++) {
    world.populateWorld(save);
    assert.equal(world.entities.treasures.filter(t => t.category === 'fossil').length, 0, 'Discovered fossils do not duplicate in ocean');
  }

  // 4. Relics are rarer, non-sellable, unique, and unlock Aquarium decor exhibits
  assert.ok(RELIC_SPAWN.spawnChance <= 0.08, 'Relics spawn rarely');
  assert.ok(RELIC_TYPES.length >= 22);
  assert.ok(RELIC_TYPES.every(r => r.nonSellable && r.restoredGems >= 2));
  const relicDef = RELIC_TYPES.find(r => r.id === 'antique_sextant');
  assert.ok(relicDef && SANCTUARY_DECOR['relic_decor_antique_sextant']);
  const invRelic = save.addItemToInventory(new Relic(relicDef, 200, 400));
  assert.ok(invRelic);
  const coinsBefore = save.data.coins;
  assert.equal(save.sellInventoryItem(invRelic.instanceId, 1), null, 'Individual sell rejects relics');
  const bulkRes = save.sellAllItems(1);
  assert.equal(bulkRes.count, 0, 'Sell All never sells unique relics');
  assert.equal(save.data.coins, coinsBefore);
  assert.equal(save.placeExhibitInAquarium('relic_decor_antique_sextant').ok, true, 'Found Cabin Shelf relic places cleanly in Aquarium');

  // 5. Companion Skins wording, removed Relic Museum tab, unique achievement artwork, and tiered chains
  const uiSrc = fs.readFileSync(path.join(process.cwd(), 'src/ui/UIManager.js'), 'utf8');
  assert.ok(uiSrc.includes('Companion Skins'));
  assert.ok(!uiSrc.includes('Companion looks'));
  assert.ok(!uiSrc.includes('Relic Museum'));
  assert.ok(ACHIEVEMENTS.filter(a => a.chainId).length >= 20, 'Multi-level tiered achievement chains present');
  assert.equal(new Set(ACHIEVEMENTS.map(a => trophyArtwork(a.id))).size, ACHIEVEMENTS.length, 'Every achievement ID has unique badge art');
});

test('caverns enforce a minimum size floor, visible cave enemies show red threat markers, aquarium music holds overlap, and mermaids use exotic hair colors', async () => {
  const { CavernLivingObstacle } = await import('../src/entities/CavernObstacles.js');
  const { Hazard } = await import('../src/entities/Hazard.js');
  const { MERMAID_DESIGNS } = await import('../src/data/MermaidDesigns.js');
  const { startSanctuaryMusic, stopSanctuaryMusic } = await import('../src/audio/SanctuaryAudio.js');

  // 1. Minimum cave vertical span floor across starter & deep lines
  for (let seed = 1; seed <= 80; seed++) {
    const starterCave = caverns.generateCavern(seed, { width: 1000, surfaceY: 220, lineDepth: 60 });
    const starterSpan = starterCave.bottomMeters - starterCave.topMeters;
    assert.ok(starterSpan >= 25.5, `Starter line cave seed ${seed} must stay >= 26m tall (got ${starterSpan})`);

    const deepCave = caverns.generateCavern(seed, { width: 1000, surfaceY: 220, lineDepth: 350 });
    const deepSpan = deepCave.bottomMeters - deepCave.topMeters;
    assert.ok(deepSpan >= 48, `Deep cave seed ${seed} must stay >= 48m tall (got ${deepSpan})`);
  }

  // 2. Red enemy threat marker appears on visible cave enemies & alerted crabs, omitted when hidden or on clams
  const renderAndCheckRedMarker = (entity) => {
    const fills = [];
    const strokes = [];
    const ctx = new Proxy({
      globalAlpha: 1,
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      lineCap: 'round',
      lineJoin: 'round',
      shadowBlur: 0,
      shadowColor: '',
      save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
      beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {},
      ellipse() {}, rect() {}, bezierCurveTo() {}, quadraticCurveTo() {}, drawImage() {},
      fill() { fills.push(ctx.fillStyle); },
      stroke() { strokes.push(ctx.strokeStyle); },
    }, {
      get(t, k) { return k in t ? t[k] : () => ({ addColorStop() {} }); },
      set(t, k, v) { t[k] = v; return true; },
    });
    entity.render(ctx, 0);
    return fills.includes('#ff6079') || strokes.some(s => typeof s === 'string' && s.startsWith('rgba(255,87,112,'));
  };

  for (const kind of ['jellyfish', 'carnivore', 'lurker', 'urchin_mine', 'stalker_worm']) {
    const enemy = new CavernLivingObstacle({ kind, x: 300, y: 400, seaId: 2 });
    assert.equal(renderAndCheckRedMarker(enemy), true, `${kind} cave enemy must draw red enemy marker`);
  }
  const hiddenCrab = new CavernLivingObstacle({ kind: 'crab', x: 300, y: 400, seaId: 1 });
  assert.equal(hiddenCrab.crabAmbushPhase, 'crouch');
  assert.equal(renderAndCheckRedMarker(hiddenCrab), false, 'Crouched hidden crab omits red enemy marker until ambush');
  hiddenCrab.crabAmbushPhase = 'lunge';
  assert.equal(renderAndCheckRedMarker(hiddenCrab), true, 'Lunging cave crab reveals red enemy marker');

  const clam = new CavernLivingObstacle({ kind: 'clam', x: 300, y: 400, seaId: 1 });
  assert.equal(renderAndCheckRedMarker(clam), false, 'Pearl clam is not marked as a cave enemy');

  const seaHiddenCrab = new Hazard({ id: 'reef_crab', name: 'Crab', type: 'crab', marineKind: 'crab', radius: 22, behavior: { speed: 90, detectionRadius: 200, zone: 1 } }, 200, 400);
  assert.equal(renderAndCheckRedMarker(seaHiddenCrab), false, 'Hidden open-sea ambush crab omits red enemy marker');
  seaHiddenCrab.ambushState = 'lunge';
  assert.equal(renderAndCheckRedMarker(seaHiddenCrab), true, 'Exposed open-sea crab displays red enemy marker');

  // 3. Aquarium track switch holds old volume steady while buffering, then crossfades smoothly without silence
  const OrigAudio = globalThis.Audio;
  const origRAF = globalThis.requestAnimationFrame;
  const origCAF = globalThis.cancelAnimationFrame;
  const createdAudio = [];
  let rafQueue = [];
  globalThis.Audio = class MockAudio {
    constructor(src) {
      this.src = src; this.volume = 0; this.loop = false; this.preload = 'none';
      this.paused = true; this.readyState = 0; this.currentTime = 0;
      createdAudio.push(this);
    }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
  };
  globalThis.requestAnimationFrame = (fn) => { rafQueue.push(fn); return rafQueue.length; };
  globalThis.cancelAnimationFrame = () => {};
  try {
    const sound = {
      isMuted: false, musicVolume: 0.5, isSanctuaryActive: false,
      applyVolumes() {}, ensureAudio() {}, stopSanctuaryAmbient() {}, syncRecordedMusic() {},
    };
    startSanctuaryMusic(sound, 'quiet_current');
    createdAudio[0].readyState = 4; createdAudio[0].currentTime = 1;
    let guard = 0;
    while (rafQueue.length && guard++ < 50) { const q = rafQueue.splice(0); q.forEach(fn => fn(performance.now() + guard * 40)); }
    const oldVolBeforeSwitch = createdAudio[0].volume;
    assert.ok(oldVolBeforeSwitch > 0.05, 'Initial track faded in to target volume');

    startSanctuaryMusic(sound, 'blue_depths');
    const incoming = createdAudio[1];
    assert.equal(incoming.preload, 'auto', 'Selected aquarium track preloads aggressively');
    // Before incoming has buffered (readyState=0), old track MUST stay audible (no silence!)
    const preFrame = rafQueue.shift();
    preFrame?.(performance.now() + 20);
    assert.ok(Math.abs(createdAudio[0].volume - oldVolBeforeSwitch) < 0.001, 'Old track holds steady with zero silent dip while new track buffers');

    // Once buffered (readyState=4), equal-power crossfade completes briskly (~300ms) with both tracks overlapping
    incoming.readyState = 4;
    const t0 = performance.now() + 40;
    rafQueue.shift()?.(t0);
    rafQueue.shift()?.(t0 + 150);
    assert.ok(createdAudio[0].volume > 0.04 && incoming.volume > 0.04, 'Both tracks overlap cleanly mid-crossfade with zero gap');
    rafQueue.shift()?.(t0 + 350);
    assert.equal(createdAudio[0].paused, true, 'Old track pauses after crossfade completes');
    stopSanctuaryMusic(sound);
  } finally {
    globalThis.Audio = OrigAudio;
    globalThis.requestAnimationFrame = origRAF;
    globalThis.cancelAnimationFrame = origCAF;
  }

  // 4. Exotic colorful mermaid hair palettes
  for (const [id, meta] of Object.entries(MERMAID_DESIGNS)) {
    assert.ok(meta.hairColors.every(hex => /^#[0-9a-f]{6}$/i.test(hex)), `${id} uses valid hex hair colors`);
    assert.ok(!meta.hairColors.includes('#49362f'), `${id} replaced dull brown with vivid exotic hair`);
  }
});
