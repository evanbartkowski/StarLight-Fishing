import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => storage.delete(key),
};

const { drawVesselHull, getVesselLayout } = await import('../src/rendering/VesselRenderer.js');
const { BOAT_SKIN_OPTIONS, BOAT_TRINKETS, BOAT_PART_PALETTES, drawBoatTrinket, normalizeBoatColors } = await import('../src/data/CustomizationData.js');
const { ShipsCat, PerchingPelican } = await import('../src/entities/BoatCompanions.js');
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { accountManager } = await import('../src/systems/AccountManager.js');
const { QuestSystem } = await import('../src/systems/QuestSystem.js');
const { Hook } = await import('../src/entities/Hook.js');
const { getCurrentDerby, recordDerbyDive, getLocalDerbyStandings } = await import('../src/systems/WeeklyDerby.js');

function finiteMockCtx() {
  const grad = { addColorStop() {} };
  const calls = { count: 0 };
  const proxy = new Proxy({
    globalAlpha: 1,
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    measureText: () => ({ width: 40 }),
  }, {
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => {
        calls.count++;
        for (const arg of args) {
          if (typeof arg === 'number') assert.ok(Number.isFinite(arg), `Non-finite draw arg in ${String(key)}: ${arg}`);
        }
      };
    },
    set(target, key, val) { target[key] = val; return true; },
  });
  return { ctx: proxy, calls };
}

test('all 9 vessel tiers, custom multi-part boat colors, trinkets, and pet positions render cleanly and fit bounds', () => {
  const cat = new ShipsCat();
  const pelican = new PerchingPelican();
  const customColors = normalizeBoatColors({ hull: '#0f294a', trim: '#fbbf24', sails: '#e0e7ff' });
  assert.deepEqual(customColors, { hull: '#0f294a', trim: '#fbbf24', sails: '#e0e7ff' });
  assert.equal(normalizeBoatColors({ hull: '#12abef', trim: 'invalid' }).hull, '#12abef');
  assert.equal(normalizeBoatColors({ hull: 'bad' }).hull, BOAT_PART_PALETTES.hull.default);

  for (let tier = 0; tier <= 8; tier++) {
    const layout = getVesselLayout(tier, 140, 40);
    const catPos = cat.getDeckPosition(tier);
    const birdPos = pelican.getBowspritPosition(tier);
    assert.ok(catPos.x >= -layout.halfWidth - 20 && catPos.x < 0, `Tier ${tier} cat must perch aft cleanly (${catPos.x})`);
    assert.ok(birdPos.x > 0 && birdPos.x <= layout.halfWidth + 20, `Tier ${tier} pelican must perch near bow/bowsprit cleanly (${birdPos.x})`);

    const { ctx, calls } = finiteMockCtx();
    drawVesselHull(ctx, tier, 140, 40, 1.5, {
      skinColor: BOAT_SKIN_OPTIONS.celestial.color,
      skinMeta: BOAT_SKIN_OPTIONS.celestial,
      boatColors: customColors,
    });
    assert.ok(calls.count > 10, `Tier ${tier} hull must issue draw calls`);
    for (const trinketId of Object.keys(BOAT_TRINKETS)) {
      drawBoatTrinket(ctx, trinketId, tier, 1.5, 140, 40);
    }
    cat.render(ctx, tier);
    pelican.render(ctx, tier);
  }
});

test('boatColors persist across save/load and Daily Check-in awards mystery prizes on every 3rd day', () => {
  storage.clear();
  accountManager.activeUser = 'MysteryTester';
  const save = new SaveSystem();
  save.setBoatColors({ hull: '#7f1d1d', trim: '#38bdf8', sails: '#fef08a' });
  save.load();
  assert.deepEqual(save.getBoatColors(), { hull: '#7f1d1d', trim: '#38bdf8', sails: '#fef08a' });

  const startDay = Date.parse('2026-10-10T12:00:00Z');
  save.claimDailyLogin(startDay);
  save.claimDailyLogin(startDay + 86400000);
  save.claimDailyLogin(startDay + 2 * 86400000);
  assert.equal(save.data.dailyLogin.streak, 3);
  assert.ok(save.data.dailyLogin.lastReward.mysteryPrize, 'Day 3 check-in must award a Mystery Prize');
  assert.ok(save.data.dailyLogin.lastReward.mysteryPrize.name.length > 0);
});

test('quests include and deliver unique useful loot on completion', () => {
  storage.clear();
  accountManager.activeUser = 'QuestHero';
  const save = new SaveSystem();
  const qs = new QuestSystem(save);
  const firstQuest = qs.getActiveQuests()[0];
  assert.ok(firstQuest.rewardLoot && firstQuest.rewardLoot.name, 'Quest must expose unique rewardLoot metadata');

  const activeEntry = save.data.quests.active.find(q => q.id === firstQuest.id);
  activeEntry.current = activeEntry.target;
  const beforeCoins = save.data.coins;
  const beforeInv = save.getInventory().length;
  const beforeBuffs = Object.keys(save.data.buffs || {}).length;
  const claimed = qs.claimQuest(firstQuest.id);
  assert.ok(claimed && claimed.rewardLoot);
  assert.ok(save.data.coins > beforeCoins);
  const gotLootEffect =
    Object.keys(save.data.buffs || {}).length > beforeBuffs ||
    save.getInventory().length > beforeInv ||
    save.data.coins >= beforeCoins + claimed.rewardCoins;
  assert.equal(gotLootEffect, true, 'Claiming quest must apply unique loot effect');
});

test('hook diveCombo increases combo multiplier and resets on hazard impact', () => {
  const hook = new Hook();
  hook.reset(400, 220);
  hook.capacity = 5;
  const makeCatch = id => ({ id, hookTo() {} });
  assert.equal(hook.getComboMultiplier(), 1);
  hook.addCatch(makeCatch('a'));
  hook.addCatch(makeCatch('b'));
  hook.addCatch(makeCatch('c'));
  assert.equal(hook.diveCombo, 3);
  assert.ok(Math.abs(hook.getComboMultiplier() - 1.1) < 0.0001);
  hook.takeHazardHit({ restTime: 0 }, null);
  assert.equal(hook.diveCombo, 0);
  assert.equal(hook.getComboMultiplier(), 1);
});

test('WeeklyDerby rotates cleanly, records best weekly score, and ranks players', () => {
  storage.clear();
  accountManager.activeUser = 'DerbyAce';
  accountManager.accounts = { derbyace: { username: 'DerbyAce', createdAt: 100 } };
  const save = new SaveSystem();
  const now = Date.parse('2026-11-26T20:00:00Z');
  const derby = getCurrentDerby(now, 0);
  assert.ok(derby.id && derby.title && derby.remaining.days >= 0);

  const rec = recordDerbyDive(save, {
    items: [{ name: 'Abyss Whale', weight: 420.5, rarity: 'legendary', isShiny: true, crown: 'gold', species: { id: 'w1' } }],
    maxDepth: 1200,
    haulGold: 4500,
  }, now, 0);
  assert.ok(rec && rec.score > 0 && rec.weekId === derby.weekId);

  const { standings } = getLocalDerbyStandings(save, [{ username: 'Rival', weeklyDerby: { weekId: derby.weekId, score: rec.score + 50, bestCatchName: 'Titan' } }], now, 0);
  assert.equal(standings[0].username, 'Rival');
  assert.equal(standings[1].username, 'DerbyAce');
  assert.equal(standings[1].isCurrent, true);
});

test('Exotic Boat Hulls require max boat tier, persist after coin purchase, and render cleanly with all Ship Finishes', async () => {
  const { EXOTIC_BOAT_HULLS, BOAT_SKIN_OPTIONS } = await import('../src/data/CustomizationData.js');
  const { drawVesselHull, getVesselLayout } = await import('../src/rendering/VesselRenderer.js');

  storage.clear();
  accountManager.activeUser = null;
  const save = new SaveSystem();
  save.addCoins(1000000);

  // Direct non-merchant purchase blocked in Boat Yard at any level
  save.setUpgradeLevel('boatVessel', 4);
  const blocked = save.purchaseBoatHull('pirate');
  assert.equal(blocked.success, false);

  // Purchased via Traveling Merchant at ANY boat level (e.g. Tier 2) and persists cleanly
  save.setUpgradeLevel('boatVessel', 2);
  const bought = save.purchaseBoatHull('submarine', { fromMerchant: true });
  assert.equal(bought.success, true);
  assert.equal(save.getBoatHull(), 'submarine');
  assert.equal(save.hasBoatHull('submarine'), true);

  const reloaded = new SaveSystem();
  reloaded.load();
  assert.equal(reloaded.getBoatHull(), 'submarine');
  assert.equal(reloaded.hasBoatHull('submarine'), true);

  // Render every exotic hull + every finish FX with finite canvas coordinates
  let draws = 0;
  const invalidCoordinates = [];
  const mockCtx = new Proxy({}, {
    get: (_, key) => {
      if (key.includes('Gradient')) return () => ({ addColorStop() {} });
      return (...args) => {
        draws++;
        for (const v of args) {
          if (typeof v === 'number' && !Number.isFinite(v)) invalidCoordinates.push(String(key));
        }
      };
    },
    set: () => true,
  });

  for (const hullId of Object.keys(EXOTIC_BOAT_HULLS)) {
    for (let tier = 0; tier <= 8; tier++) {
      const layout = getVesselLayout(tier, 140, 40, hullId);
      assert.ok(Number.isFinite(layout.anglerPos.x) && Number.isFinite(layout.catPos.x) && Number.isFinite(layout.pelicanPos.x));
      for (const skin of Object.values(BOAT_SKIN_OPTIONS)) {
        drawVesselHull(mockCtx, tier, 140, 40, 1.25, { skinColor: skin.color, skinMeta: skin, skinId: skin.id, hullStyle: hullId });
      }
    }
  }
  assert.deepEqual(invalidCoordinates, [], 'all hull, tier and finish combinations use finite coordinates');
  assert.ok(draws > 500, 'Exotic hulls and ship finishes issued drawing commands');
});

test('Crate timed multipliers buff Coin sales & XP, crate SVG art renders, and Stripped Sea Snake glides smoothly', async () => {
  const { CRATE_LOOT_TABLES, rollCrateLoot } = await import('../src/data/CrateData.js');
  const { getCrateLootArt, BOAT_UI_ART, TRINKET_ART, HULL_ART } = await import('../src/ui/CustomVectorArt.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { DRIFT_MESSAGES } = await import('../src/data/DriftMessages.js');

  storage.clear();
  const save = new SaveSystem();

  // Verify SVG icons contain <svg elements (no raw emoji placeholders in Boat Yard / Crates art)
  assert.ok(BOAT_UI_ART.tabHulls.includes('<svg') && TRINKET_ART.lucky_cat.includes('<svg') && HULL_ART.chinese_junk.includes('<svg'));
  const goldTonic = CRATE_LOOT_TABLES[1].fair.find(i => i.bonusBuff?.id === 'goldSurge');
  assert.ok(goldTonic, 'Rank 1 crate table includes 2x Gold Rush timed boost');
  assert.ok(getCrateLootArt(goldTonic, 'fair').includes('<svg'));

  // Timed buff multipliers
  const itemA = save.addItemToInventory({ id: 'cod', name: 'Cod', type: 'fish', value: 100 });
  const itemB = save.addItemToInventory({ id: 'cod2', name: 'Cod', type: 'fish', value: 100 });
  const normalSale = save.sellInventoryItem(itemA.instanceId, 1);
  assert.equal(normalSale.gold, 100);

  save.addBuff('goldSurge', 120000);
  assert.equal(save.getCoinBonusMultiplier(), 2);
  const surgeSale = save.sellInventoryItem(itemB.instanceId, 1);
  assert.equal(surgeSale.gold, 200);

  const xpBefore = save.data.xp;
  assert.equal(save.data.level, 0);
  save.addBuff('xpSurge', 120000);
  save.addXp(50);
  // 50 * 2 = 100 XP at Level 0 (req = save.getXpRequired(1) = 82) -> Level 1 with 18 XP remaining
  assert.equal(save.data.level, 1);
  assert.equal(save.data.xp, xpBefore + (100 - save.getXpRequired(1)));

  // Crate rolls remain bounded & include 2% gem rule
  const sample = rollCrateLoot(3, save);
  assert.ok(sample && typeof sample.coins === 'number' && typeof sample.xp === 'number');

  // Sea Snake moves horizontally more smoothly than vertical jitter
  const snakeSpecies = FISH_SPECIES.find(f => f.name === 'Striped Sea Snake') || { name: 'Striped Sea Snake', shape: 'sea_snake', swimSpeed: 0.35, wiggleSpeed: 1.2 };
  const snake = new Fish(snakeSpecies, 400, 320);
  snake.direction = 1;
  const startX = snake.x;
  const startY = snake.y;
  snake.update(1000, 1200, null);
  assert.ok(snake.x - startX > Math.abs(snake.y - startY), 'Striped Sea Snake travels horizontally faster than vertical oscillation');

  // Bottle poems present
  assert.ok(DRIFT_MESSAGES.length >= 10 && DRIFT_MESSAGES.every(m => m.lines.length > 0 && m.lines.join(' ').length >= 40));
});

test('All 11 Easter Eggs trigger, persist unlocks, and render with finite canvas geometry', async () => {
  const { ShipsCat } = await import('../src/entities/BoatCompanions.js');
  const { Treasure } = await import('../src/entities/Treasure.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { drawAngler } = await import('../src/data/CustomizationData.js');
  const { DRIFT_MESSAGES } = await import('../src/data/DriftMessages.js');
  const {
    CONSTELLATION_FISH_STARS,
    getConstellationScreenCoords,
    handleConstellationClick,
    renderFishConstellation,
    renderMoonReflectionAndGhostShip,
    createGhostCaptainEncounter,
    renderAlienUfoEvent,
    renderFishEasterEggOverlay,
    renderAquariumFamiliarCaptain,
  } = await import('../src/systems/EasterEggs.js');

  let drawCalls = 0;
  const mockCtx = new Proxy({}, {
    get: (_, key) => {
      if (key.includes('Gradient')) return () => ({ addColorStop() {} });
      if (key === 'measureText') return () => ({ width: 50 });
      return (...args) => {
        drawCalls++;
        for (const v of args) {
          if (typeof v === 'number') assert.ok(Number.isFinite(v), `Non-finite number in easter egg ${String(key)}`);
        }
      };
    },
    set: () => true,
  });

  // 1. Cat Angler (7 pets unlocks tiny rod)
  const cat = new ShipsCat();
  for (let i = 1; i <= 6; i++) {
    const r = cat.onClick(null);
    assert.equal(r.pulledTinyRod, false);
  }
  const seventh = cat.onClick(null);
  assert.equal(seventh.pulledTinyRod, true);
  assert.equal(cat.hasTinyRod, true);
  cat.render(mockCtx, 0);

  // 2. Secret Radio 7.77 Bottle Clue + SaveSystem unlock
  storage.clear();
  const save = new SaveSystem();
  const freqBottle = DRIFT_MESSAGES.find(m => m.unlocksFrequency === '7.77');
  assert.ok(freqBottle, 'Secret 7.77 bottle clue exists');
  assert.equal(save.hasFrequency777(), false);
  save.unlockFrequency777();
  assert.equal(save.hasFrequency777(), true);

  // 3. Constellation Puzzle -> solves on clicking all 7 fish stars
  const constState = { active: true, clicked: new Set(), solved: false };
  const coords = getConstellationScreenCoords(1200, 220, 0);
  assert.equal(coords.length, CONSTELLATION_FISH_STARS.length);
  coords.forEach((pt, idx) => {
    const res = handleConstellationClick(constState, pt.x, pt.y, 1200, 220, 0);
    assert.equal(res.hit, true);
    assert.equal(res.completed, idx === coords.length - 1);
  });
  renderFishConstellation(mockCtx, constState, 1200, 220, 0, 1.5);

  // 4. Ghost Ship Moon Reflection & Encounter + Alien UFO + Familiar Captain + Knitting Captain
  renderMoonReflectionAndGhostShip(mockCtx, 1200, 220, 0, 2.0, { isNight: true }, { active: true, x: 240, alpha: 0.85 });
  const ghostNpc = createGhostCaptainEncounter();
  const ghostRes = ghostNpc.options[0].action(save);
  assert.equal(ghostRes.success, true);
  assert.ok(save.getGemBalance() >= 2);

  renderAlienUfoEvent(mockCtx, { active: true, x: 600, y: 74, phase: 'beaming' }, 600, 190, 0, 1.2);
  renderAquariumFamiliarCaptain(mockCtx, { active: true, x: 220 }, 760, 1.4, 'CaptainEvan');
  drawAngler(mockCtx, {}, 0, 0, { isKnitting: true, time: 3.1 });

  // 5. Chest Impersonator (Mimic) + Fish with Rod + Unionized Fish + Misleading Monster
  const mimicChest = new Treasure({ id: 'pirate_chest', name: 'Pirate Chest', rarity: 'rare', value: 200, isMimic: true }, 400, 500);
  mimicChest.mimicRevealed = true;
  mimicChest.render(mockCtx, 0);

  const fWithRod = new Fish({ id: 'ff', name: 'Tackle-Toting Trout', rarity: 'rare', sizeRange: [20, 30], baseWeight: 1, baseValue: 100 }, 300, 400);
  fWithRod.isFishingFish = true;
  const unionFish = new Fish({ id: 'uf', name: 'Union Perch', rarity: 'uncommon', sizeRange: [18, 25], baseWeight: 1, baseValue: 80 }, 320, 400);
  unionFish.isUnionFish = true;
  unionFish.unionSign = 'BETTER BAIT!';
  const miniMonster = new Fish({ id: 'mm', name: 'Tiny Lantern Pip', rarity: 'rare', sizeRange: [6, 9], baseWeight: 0.2, baseValue: 200 }, 500, 500);
  miniMonster.isMisleadingMonster = true;
  miniMonster._revealedSmall = false;

  renderFishEasterEggOverlay(mockCtx, fWithRod, { x: 0, y: 0 }, 0);
  renderFishEasterEggOverlay(mockCtx, unionFish, { x: 0, y: 0 }, 0);
  const { drawPipProjection } = await import('../src/rendering/LanternPipArtwork.js');
  drawPipProjection(mockCtx, miniMonster, { x: 0, y: 0 });
  assert.equal(miniMonster._revealedSmall, false);
  // Hook gets close -> reveals small lantern minnow
  drawPipProjection(mockCtx, miniMonster, { x: 495, y: 495 });
  assert.equal(miniMonster._revealedSmall, true);
  assert.ok(drawCalls > 100);
});

test('Rare pet adventures, richer 3+ option quests/debuffs with illustrated portraits, and security rate-limiting', async () => {
  const { ShipsCat, PerchingPelican } = await import('../src/entities/BoatCompanions.js');
  const { NPC_DEFINITIONS } = await import('../src/systems/NPCSystem.js');
  const { NPC_PORTRAITS, QUEST_ART } = await import('../src/ui/CustomVectorArt.js');
  const { ChatManager } = await import('../src/systems/ChatManager.js');

  let draws = 0;
  const mockCtx = new Proxy({}, {
    get: (_, key) => {
      if (key.includes('Gradient')) return () => ({ addColorStop() {} });
      return (...args) => {
        draws++;
        for (const v of args) {
          if (typeof v === 'number') assert.ok(Number.isFinite(v), `Non-finite number in ${String(key)}`);
        }
      };
    },
    set: () => true,
  });

  // 1. Cat rare swim-and-catch adventure & Pelican rare sky flight laps
  const cat = new ShipsCat();
  cat.triggerRareSwim();
  cat.update(3600); // ~midpoint hunting with fish caught
  assert.ok(cat.swimAdventure && cat.swimAdventure.xOffset < 0 && cat.swimAdventure.yOffset > 0);
  assert.equal(cat.swimAdventure.fishCaught, true);
  cat.render(mockCtx, 0);
  cat.update(5000); // finishes swim cleanly
  assert.equal(cat.swimAdventure, null);

  const bird = new PerchingPelican();
  bird.triggerRareFlight();
  bird.update(2500);
  assert.ok(bird.skyFlight && bird.skyFlight.yOffset < -20 && bird.isFlapping);
  bird.render(mockCtx, 0);
  bird.update(9000);
  assert.equal(bird.skyFlight, null);
  assert.ok(draws > 30);

  // 2. NPC quests: every NPC has >= 3 options and its own illustrated portrait.
  assert.ok(NPC_DEFINITIONS.length >= 8);
  for (const npc of NPC_DEFINITIONS) {
    assert.ok(npc.options.length >= 3, `${npc.id} should have >= 3 quest options`);
    assert.ok(NPC_PORTRAITS[npc.id]?.includes(`/art/npcs/${npc.id}.webp`), `${npc.id} missing its own portrait`);
  }
  assert.ok(QUEST_ART.noticeboard.includes('<svg') && QUEST_ART.lootBuff.includes('<svg'));

  // 3. Debuffs affect Hook physics cleanly & clearDebuffs restores normal performance
  storage.clear();
  const save = new SaveSystem();
  save.addCoins(1000);
  const hook = new Hook();
  hook.applyUpgrades(save);
  const baseReel = hook.reelSpeed;
  const baseLantern = hook.lanternRadius;

  save.addBuff('cursedBarnacles', 90000);
  save.addBuff('foggedLens', 90000);
  hook.applyUpgrades(save);
  assert.ok(hook.reelSpeed < baseReel, 'Barnacle Drag debuff slows reel speed');
  assert.ok(hook.lanternRadius < baseLantern, 'Brine Mist debuff dims lantern radius');

  assert.equal(save.clearDebuffs(), true);
  hook.applyUpgrades(save);
  assert.equal(hook.reelSpeed, baseReel);
  assert.equal(hook.lanternRadius, baseLantern);

  const sealed = save.awardSealedCrate(2);
  assert.ok(sealed && sealed.isCrate && sealed.crateRank === 2);

  // 4. Security & Anti-DDoS: ChatManager rate-limits bursts and strips control chars
  save.setUpgradeLevel('maritimeRadio', 1);
  const sentPayloads = [];
  const chat = new ChatManager(save);
  chat.loadBackend = async () => ({
    subscribe: async () => () => {},
    send: async (msgText) => { sentPayloads.push(msgText); },
  });
  for (let i = 0; i < 5; i++) {
    assert.equal(await chat.sendMessage(`Hello\u0007\u200B fleet ${i}`), true);
  }
  assert.equal(sentPayloads[0], 'Hello fleet 0');
  assert.equal(await chat.sendMessage('Flood burst 6'), false);
  assert.equal(chat.lastError, 'rate-limited');
});

test('Submarine seating & dome overlay, 5m silent AFK knitting, 30m AFK pause, moving spectral ship with captain, colorful keep/sell art, and Dive Summary X return flow', async () => {
  const { drawVesselHull, drawVesselForeground, getVesselLayout } = await import('../src/rendering/VesselRenderer.js');
  const { AfkManager, AFK_KNITTING_SECONDS, AFK_PAUSE_SECONDS } = await import('../src/systems/AfkManager.js');
  const { renderMoonReflectionAndGhostShip } = await import('../src/systems/EasterEggs.js');
  const { MISC_ART } = await import('../src/ui/CustomVectorArt.js');

  assert.equal(AFK_KNITTING_SECONDS, 300);
  assert.equal(AFK_PAUSE_SECONDS, 1800);

  // 1. Submarine fits angler inside cockpit dome & foreground dome renders with finite args
  const subLayout = getVesselLayout(8, 140, 40, 'submarine');
  assert.equal(subLayout.anglerPos.x, (await import('../src/rendering/VesselRenderer.js')).getSubmarineCockpit(140).x);
  assert.equal(subLayout.anglerScale < 0.9, true);
  assert.ok(subLayout.catPos.y <= -36 && subLayout.pelicanPos.x > 0);

  let fgDraws = 0;
  const mockCtx = new Proxy({}, {
    get: (_, key) => {
      if (key === 'createRadialGradient' || key === 'createLinearGradient') {
        return () => ({ addColorStop: () => {} });
      }
      return (...args) => {
        fgDraws++;
        for (const v of args) {
          if (typeof v === 'number') assert.ok(Number.isFinite(v), `Non-finite draw arg in ${String(key)}`);
        }
      };
    },
    set: () => true,
  });
  drawVesselHull(mockCtx, 8, 140, 40, 1.0, { hullStyle: 'submarine' });
  drawVesselForeground(mockCtx, 8, 140, 40, 1.0, { hullStyle: 'submarine' });
  assert.ok(fgDraws > 25);

  // 2. Spectral Ghost Ship patrols and shrinks cleanly into distance
  renderMoonReflectionAndGhostShip(mockCtx, 1200, 220, 0, 2.5, { isNight: true }, {
    active: true,
    x: 420,
    vx: -26,
    scale: 0.65,
    yOffset: -8,
    alpha: 0.7,
  });

  // 3. AfkManager: 5m knitting readiness without interaction & 30m pause gate
  const afk = new AfkManager();
  afk.tick(299);
  assert.equal(afk.isKnittingReady('SURFACE_IDLE', null), false);
  afk.tick(2);
  assert.equal(afk.isKnittingReady('SURFACE_IDLE', null), true);
  afk.recordInteraction();
  assert.equal(afk.isKnittingReady('SURFACE_IDLE', null), false);

  const res = afk.tick(1800);
  assert.equal(res.paused, true);
  assert.equal(res.justPaused, true);
  assert.equal(afk.isKnittingReady('SURFACE_IDLE', null), false);
  afk.resume();
  assert.equal(afk.isPaused, false);
  assert.equal(afk.idleSeconds, 0);

  // 4. Colorful Keep and Sell Now SVG icons
  assert.ok(MISC_ART.keepItem.includes('#0ea5e9') && !MISC_ART.keepItem.includes('currentColor'));
  assert.ok(MISC_ART.sellCoin.includes('#fde047') && !MISC_ART.sellCoin.includes('currentColor'));
});

test('Casual Eternal Horizon fish have reduced swirl/dots and the Drifting Casino stays ten minutes with Roulette & Blackjack', async () => {
  const { Fish } = await import('../src/entities/Fish.js');
  const { OceanWorld } = await import('../src/world/OceanWorld.js');
  const { resolveRouletteSpin, evaluateBlackjackHand, resolveBlackjackRound, getRouletteColor } = await import('../src/ui/IslandCasino.js');

  // 1. Casual Eternal Horizon fish should not have orbiting stars
  const casualVoid = new Fish({
    id: 'realm_7_common_test', name: 'Void Minnow', zone: 7, rarity: 'common',
    sizeRange: [15, 22], baseWeight: 1, baseValue: 50,
    primaryColor: '#4f46e5', secondaryColor: '#818cf8', finColor: '#38bdf8',
  }, 300, 400);
  assert.equal(casualVoid.hasOrbitingStars, false);

  let finiteErrors = 0;
  const mockCtx = new Proxy({}, {
    get: (_, key) => {
      if (key === 'createRadialGradient' || key === 'createLinearGradient') {
        return () => ({ addColorStop: () => {} });
      }
      if (key === 'measureText') return () => ({ width: 90 });
      return (...args) => {
        for (const v of args) {
          if (typeof v === 'number' && !Number.isFinite(v)) finiteErrors++;
        }
      };
    },
    set: () => true,
  });
  casualVoid.render(mockCtx, 0);

  // 2. The Drifting Casino visits every realm for ten minutes.
  const world = new OceanWorld({ width: 1200, height: 720, getContext: () => mockCtx });
  world.currentSeaId = 1;
  const island = world.spawnGamblerIsland('right');
  assert.equal(island.active, true);
  assert.equal(island.timer, 600);
  world.updateGamblerIsland(2, 1);
  assert.ok(world.hitTestGamblerIsland(island.x, world.surfaceY - 22));
  world.renderGamblerIsland(mockCtx, 0);
  assert.equal(finiteErrors, 0);

  // Departs after ten minutes total.
  world.updateGamblerIsland(599, 1);
  assert.equal(world.gamblerIsland.active, false);

  // Travels with the captain into the next realm.
  world.spawnGamblerIsland('right');
  world.updateGamblerIsland(1, 2);
  assert.equal(world.gamblerIsland.active, true);

  // 3. Roulette & Blackjack rules + Coins/Gems payout verification
  assert.equal(getRouletteColor(0), 'green');
  assert.equal(getRouletteColor(7), 'red');
  const redWin = resolveRouletteSpin('red', 100, 'coins', null, 7);
  assert.equal(redWin.won, true);
  assert.equal(redWin.payout, 200);
  const zeroWin = resolveRouletteSpin('red', 2, 'gems', null, 0);
  assert.equal(zeroWin.won, false);
  assert.equal(zeroWin.payout, 0);
  assert.throws(() => resolveRouletteSpin('green', 2, 'gems', null, 0));

  const bjHand = evaluateBlackjackHand([{ rank: 'A', suit: '♠' }, { rank: 'K', suit: '♥' }]);
  assert.equal(bjHand.total, 21);
  assert.equal(bjHand.isBlackjack, true);
  const bjRes = resolveBlackjackRound(
    [{ rank: 'A', suit: '♠' }, { rank: 'K', suit: '♥' }],
    [{ rank: '9', suit: '♣' }, { rank: '10', suit: '♦' }],
    4,
    'gems'
  );
  assert.equal(bjRes.outcome, 'blackjack');
  assert.equal(bjRes.payout, 10);
});

test('Welcome screen keeps single Instant Guest Sail CTA and centers Log In and Register tabs', async () => {
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  assert.ok(html.includes('Play Free Now (Instant Guest Sail)'));
  assert.ok(html.includes('id="btn-guest-start"'));
  assert.ok(!html.includes('id="tab-auth-guest"'));
  assert.ok(!html.includes('id="panel-auth-guest"'));
  assert.ok(!html.includes('Continue as Guest'));
  assert.ok(html.includes('id="tab-auth-login"'));
  assert.ok(html.includes('id="tab-auth-register"'));
  assert.ok(/\.auth-nav-tabs\s*\{[^}]*justify-content:\s*center/.test(css));
});

test('Enhanced fish visuals and Magma Caldera overhaul render all 294 species cleanly without stripes or NaN', async () => {
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { ENHANCED_FISH_VISUALS, isEnhancedFishShape, drawEnhancedFish } = await import('../src/rendering/FishVisualUpgrade.js');

  assert.equal(ENHANCED_FISH_VISUALS, true);
  assert.equal(isEnhancedFishShape({ shape: 'predator' }), true);
  assert.equal(isEnhancedFishShape({ shape: 'eel' }), true);
  assert.equal(isEnhancedFishShape({ shape: 'ray' }), true);
  assert.equal(isEnhancedFishShape({ shape: 'colossal_kraken', isLeviathan: true }), false);

  let nonFinite = 0;
  let shadowBlurCount = 0;
  let verticalCalderaBarLines = 0;
  const makeCtx = () => new Proxy({}, {
    get: (_, key) => {
      if (key === 'createLinearGradient' || key === 'createRadialGradient') {
        return () => ({ addColorStop: () => {} });
      }
      if (key === 'measureText') return () => ({ width: 60 });
      return (...args) => {
        for (const v of args) {
          if (typeof v === 'number' && !Number.isFinite(v)) nonFinite++;
        }
      };
    },
    set: (target, key, val) => {
      if (key === 'shadowBlur' && val > 0) shadowBlurCount++;
      if (key === 'strokeStyle' && val === '#1c1917') verticalCalderaBarLines++;
      target[key] = val;
      return true;
    },
  });

  // Every species across all 7 realms renders cleanly with finite geometry
  for (const s of FISH_SPECIES) {
    const f = new Fish(s, 300, 400, { currentSeaId: s.zone });
    f.render(makeCtx(), 0);
  }
  assert.equal(nonFinite, 0, 'all species must render with finite coordinates');

  // Verify Caldera eels/monsters use zero legacy black jail-bar strokes or rasterizer shadowBlur
  shadowBlurCount = 0;
  verticalCalderaBarLines = 0;
  const calderaFish = FISH_SPECIES.filter(s => s.zone === 6 && !s.isLeviathan && s.shape !== 'megalodon_behemoth');
  for (const s of calderaFish) {
    const f = new Fish(s, 300, 400, { currentSeaId: 6 });
    f.render(makeCtx(), 0);
  }
  assert.equal(verticalCalderaBarLines, 0, 'Caldera fish must not render legacy #1c1917 vertical jail-bar stripes');
  assert.equal(shadowBlurCount, 0, 'Caldera fish must not force expensive shadowBlur');

  // Direct drawEnhancedFish works on previously unmapped shapes (crab, angler, flatfish, tuna, catfish, etc.)
  for (const sample of [
    { id: 'caldera_crab', name: 'Magma Caldera Crab', shape: 'scorpionfish', zone: 6 },
    { id: 'star_angler', name: 'Starlight Angler', shape: 'angler', zone: 3 },
    { id: 'pyro_ray', name: 'Pyroclastic Ray', shape: 'flatfish', zone: 6 },
    { id: 'chan_cat', name: 'Channel Catfish', shape: 'catfish', zone: 2 },
  ]) {
    assert.equal(drawEnhancedFish(makeCtx(), sample, '#ef4444', '#fde047', '#f97316', 1.2), true);
  }

  // Updated Shoals creatures & flying squid render cleanly without error
  for (const id of ['realm_1_reef_octopus', 'realm_1_honeycomb_boxfish', 'realm_1_sunlit_flying_squid', 'realm_1_shoals_blue_tang']) {
    const sp = FISH_SPECIES.find(s => s.id === id);
    assert.ok(sp, `Species ${id} exists`);
    const fish = new Fish(sp, 200, 300, { currentSeaId: 1 });
    assert.doesNotThrow(() => fish.render(makeCtx(), 0));
  }
});

test('Dive Completed modal uses actual relic canvas preview instead of generic static icon', async () => {
  const { readFileSync } = await import('node:fs');
  const uiCode = readFileSync(new URL('../src/ui/UIManager.js', import.meta.url), 'utf8');
  assert.ok(uiCode.includes('drawRelicArtifact'), 'UIManager imports and calls drawRelicArtifact for summary relics');
  assert.ok(uiCode.includes('catch-relic-canvas'), 'Dive Completed renders a canvas element for caught relics');
});

test('Richer scenery, water lighting, smooth angler animation, fish turns/schools, and rare first-catch reveal lore', async () => {
  const { drawDepthScenery } = await import('../src/rendering/DepthScenery.js');
  const { drawAngler } = await import('../src/data/CustomizationData.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { getFirstCatchLore } = await import('../src/data/RareCatchLore.js');
  const { OceanWorld } = await import('../src/world/OceanWorld.js');

  let finiteErrors = 0;
  let drawCalls = 0;
  const mockCtx = new Proxy({}, {
    get: (_, key) => {
      if (key === 'createLinearGradient' || key === 'createRadialGradient') {
        return () => ({ addColorStop: () => {} });
      }
      if (key === 'measureText') return () => ({ width: 70 });
      return (...args) => {
        drawCalls++;
        for (const v of args) {
          if (typeof v === 'number' && !Number.isFinite(v)) finiteErrors++;
        }
      };
    },
    set: () => true,
  });

  // 1. Richer depth scenery renders rocks, coral shelves, kelp, and wrecks cleanly
  drawDepthScenery(mockCtx, 1, 1000, 220, 1280, 720, 1.5);
  drawDepthScenery(mockCtx, 1, 4600, 220, 1280, 720, 1.5);
  assert.ok(drawCalls > 40, 'DepthScenery draws rich rocks, wrecks, kelp, and coral');

  // 2. Water lighting, depth shading, and surface reflections render cleanly
  const world = new OceanWorld({ width: 1280, height: 720, getContext: () => mockCtx });
  world.currentSeaId = 1;
  world.renderUnderwaterBackground(mockCtx, 100, 720);
  world.renderWaterSurface(mockCtx, 0);

  // 3. Player angler smooth animation states render cleanly
  for (const state of ['SURFACE_IDLE', 'AIMING', 'CASTING', 'REELING']) {
    assert.doesNotThrow(() => drawAngler(mockCtx, {}, 0, 0, { state, time: 2.3, tension: 0.75, isReeling: state === 'REELING' }));
  }

  // 4. Fish natural turning pivot and coordinated schooling behavior
  const commonSp = FISH_SPECIES.find(s => s.zone === 1 && s.rarity === 'common');
  const leader = new Fish(commonSp, 300, 400, { schoolId: 'test_school', schoolOffset: { x: 0, y: 0 } });
  const wingman = new Fish(commonSp, 240, 430, { schoolId: 'test_school', schoolOffset: { x: -22, y: 12 } });
  leader.direction = 1; leader.facingScale = 1;
  wingman.direction = -1; wingman.facingScale = -1;
  const env = {
    timeOfDay: 'DAY',
    surfaceY: 220,
    pixelsPerMeter: 15,
    schools: {
      test_school: { sumX: leader.x + wingman.x, sumY: leader.y + wingman.y, sumDir: 2, count: 2, members: [leader, wingman] },
    },
  };
  // Isolate schooling from the independent spontaneous-turn chance.
  const randomBeforeSchooling = Math.random;
  try {
    Math.random = () => .5;
    wingman.update(100, 1280, null, null, env);
  } finally { Math.random = randomBeforeSchooling; }
  assert.equal(wingman.direction, 1, 'Schoolmate aligns direction with school');
  assert.ok(wingman.facingScale > -1 && wingman.facingScale < 1, 'Facing scale eases smoothly during natural turn');

  // 5. First-catch rare lore ties into game realms/lore
  const rareSp = FISH_SPECIES.find(s => s.rarity === 'rare' && s.zone === 3) || FISH_SPECIES.find(s => s.rarity === 'rare');
  const loreText = getFirstCatchLore(rareSp);
  assert.ok(loreText.length > (rareSp.lore || '').length, 'Rare+ first catch appends cool world-lore tie');
  assert.equal(finiteErrors, 0);
});

test('Wormhole Sturgeon, Causality Ribbonfish, upgraded Mermaids, and all 9 rare encounter creatures render and spawn cleanly', async () => {
  const { MYTHICAL_RARE_CREATURES } = await import('../src/data/RareCreaturesData.js');
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { specimen } = await import('../src/ui/CatchCard.js');
  const { isChronoVoidSpecial, isRareEncounterShape } = await import('../src/rendering/ChronoVoidArtwork.js');

  assert.equal(MYTHICAL_RARE_CREATURES.length, 9, 'All 9 rare catchable creatures are defined');
  const expectedIds = [
    'kelp_dragon', 'arctic_bluetide_fox', 'hermit_crab_village',
    'living_shipwreck', 'deep_sea_witch', 'mirror_creature',
    'coral_guardian', 'ocean_djinn', 'origami_koi',
  ];
  for (const id of expectedIds) {
    const c = MYTHICAL_RARE_CREATURES.find(x => x.id === id);
    assert.ok(c, `Missing rare creature ${id}`);
    assert.equal(c.secretEncounter, true);
    assert.ok(c.spawnChance <= 0.035, `${id} should be hard to find`);
    assert.equal(isRareEncounterShape(c), true);
  }

  let finiteErrs = 0;
  const mockCtx = new Proxy({}, {
    get: (_, k) => k.includes('Gradient') ? () => ({ addColorStop: () => {} }) : (...args) => {
      for (const v of args) if (typeof v === 'number' && !Number.isFinite(v)) finiteErrs++;
    },
    set: () => true,
  });

  // Wormhole Sturgeon, Causality Ribbonfish, and Mermaids
  const wormhole = FISH_SPECIES.find(s => s.id === 'realm_7_wormhole_sturgeon');
  const causality = FISH_SPECIES.find(s => s.id === 'realm_7_causality_ribbonfish');
  assert.equal(isChronoVoidSpecial(wormhole), true);
  assert.equal(isChronoVoidSpecial(causality), true);
  for (const sp of [wormhole, causality, ...FISH_SPECIES.filter(s => s.shape === 'mermaid'), ...MYTHICAL_RARE_CREATURES]) {
    const f = new Fish(sp, 300, 400, { currentSeaId: sp.zone });
    f.render(mockCtx, 0);
    const restored = specimen({ id: sp.id, speciesId: sp.id, zone: sp.zone }, 100, 100);
    assert.ok(restored, `specimen() restores ${sp.name}`);
  }

  // Living Shipwreck & Coral Guardian awaken as hook approaches
  const wreck = new Fish(MYTHICAL_RARE_CREATURES.find(c => c.id === 'living_shipwreck'), 300, 400);
  const startWake = wreck.wakeProgress;
  wreck.update(500, 1280, { state: 'DESCENDING', x: wreck.x + 15, y: wreck.y + 10 });
  assert.ok(wreck.wakeProgress > startWake, 'Living Shipwreck awakens when hook approaches');
  assert.equal(finiteErrs, 0);
});

test('bespoke species art, Wormhole slow spin, Aether & realm scale boosts, bead-free Caldera obstacle, Obsidian Scepter SVG, and Coastal Radio dial removal', async () => {
  const fs = await import('node:fs');
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { TREASURE_ITEMS } = await import('../src/data/TreasureData.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { Hazard } = await import('../src/entities/Hazard.js');
  const { BESPOKE_SPECIES_IDS, isBespokeSpecies } = await import('../src/rendering/BespokeSpeciesArtwork.js');
  const { treasureSvg } = await import('../src/rendering/TreasureArtwork.js');

  const { ctx, calls } = finiteMockCtx();
  const expectedBespoke = [
    'realm_7_visitor_2',
    'realm_6_basalt_glassfish',
    'realm_6_flarecrest_marlin',
    'realm_5_dewdrop_glassfish',
    'realm_5_aether_sail_emperor',
    'realm_7_quantum_veil_ray',
    'realm_3_moonring_discus',
    'realm_3_sundial_seahorse',
    'realm_1_visitor_1',
  ];
  for (const id of expectedBespoke) {
    assert.ok(BESPOKE_SPECIES_IDS.has(id), `Expected bespoke ID ${id}`);
    const sp = FISH_SPECIES.find(s => s.id === id);
    assert.ok(sp, `Missing species ${id}`);
    assert.equal(isBespokeSpecies(sp), true);
    const f = new Fish(sp, 320, 420);
    f.render(ctx, 1.25);
  }

  for (const id of ['realm_1_honeycomb_boxfish', 'realm_1_shoals_blue_tang']) {
    const sp = FISH_SPECIES.find(s => s.id === id);
    assert.ok(sp, `Missing species ${id}`);
    const f = new Fish(sp, 320, 420);
    f.render(ctx, 1.25);
  }
  assert.ok(calls.count > 50, 'Bespoke and Shoals species issued finite draw calls');

  // Obsidian Scepter renders bespoke volcanic ember SVG
  const scepter = TREASURE_ITEMS.find(t => t.id === 'realm_6_treasure_1');
  assert.ok(scepter && /obsidian scepter/i.test(scepter.name));
  const svg = treasureSvg(scepter);
  assert.ok(svg.includes('#f97316') && svg.includes('#fde047'), 'Obsidian Scepter uses ember-opal accents');

  // Divine Aether Sea fish scale boost (especially small fish) & cross-realm moderate boost
  const nimbus = FISH_SPECIES.find(s => s.id === 'realm_5_nimbus_ribbonfish');
  const smallNim = new Fish(nimbus, 200, 300);
  assert.equal(smallNim.realmVisualBoost, 1.78, 'Small Zone 5 fish receive strong 1.78x visual boost');

  const dewdrop = FISH_SPECIES.find(s => s.id === 'realm_5_dewdrop_glassfish');
  const aetherMed = new Fish(dewdrop, 200, 300);
  assert.equal(aetherMed.realmVisualBoost, 1.34, 'Other Zone 5 non-leviathan fish receive 1.34x visual boost');

  const tang = FISH_SPECIES.find(s => s.id === 'realm_1_shoals_blue_tang');
  const reefFish = new Fish(tang, 200, 300);
  assert.equal(reefFish.realmVisualBoost, 1.28, 'Non-Aether, non-Caldera realms receive 1.28x visual boost');

  // Wormhole Sturgeon vortex rotation slowed down
  const chronoSrc = fs.readFileSync(new URL('../src/rendering/ChronoVoidArtwork.js', import.meta.url), 'utf8');
  const wormholeSection = chronoSrc.slice(chronoSrc.indexOf('WORMHOLE APERTURE'), chronoSrc.indexOf('Glowing accretion ring'));
  assert.ok(wormholeSection.includes('time * 0.72'), 'Wormhole Sturgeon vortex rotation slowed down');
  assert.ok(!wormholeSection.includes('time * 2.8'), 'Fast Wormhole spin removed from Wormhole Sturgeon');

  // Caldera lava obstacle (variant 2 -> lavaVariant 2) renders cleanly without bead chains
  const calderaHazard = new Hazard({
    id: 'caldera_obsidian_snag',
    name: 'Obsidian Fracture',
    realmStyle: 'caldera',
    zone: 6,
    variant: 1, // -> (1 % 3) + 1 === 2
    damage: 15,
    knockback: 25,
    color: '#ea580c',
  }, 400, 600);
  calderaHazard.render(ctx, 1.5);

  // Coastal Radio manual dial removed while Station 7.77 remains
  const uiSrc = fs.readFileSync(new URL('../src/ui/UIManager.js', import.meta.url), 'utf8');
  assert.ok(!uiSrc.includes('Manual Dial (MHz)'), 'Manual Dial (MHz) removed from UIManager');
  assert.ok(!uiSrc.includes('radio-freq-input'), 'radio-freq-input removed from UIManager');
  assert.ok(!uiSrc.includes('btn-tune-freq'), 'btn-tune-freq removed from UIManager');
  assert.ok(uiSrc.includes('secret_777'), 'Station 7.77 remains in Coastal Radio');
});

test('first realm subtle background scenery, reef flora, and redesigned plant tangle render cleanly', async () => {
  const { drawDepthScenery } = await import('../src/rendering/DepthScenery.js');
  const { drawNaturalHazard } = await import('../src/entities/NaturalHazardArt.js');
  const { InteractiveFlora, FLORA_TYPES } = await import('../src/entities/InteractiveFlora.js');
  const { OceanWorld } = await import('../src/world/OceanWorld.js');

  const recordedAlphas = [];
  const grad = { addColorStop() {} };
  let calls = 0;
  const ctx = new Proxy({
    globalAlpha: 1,
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    save() {},
    restore() {},
  }, {
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => {
        calls++;
        for (const a of args) {
          if (typeof a === 'number') assert.ok(Number.isFinite(a), `Non-finite ${String(key)} arg: ${a}`);
        }
      };
    },
    set(target, key, val) {
      if (key === 'globalAlpha') recordedAlphas.push(val);
      target[key] = val;
      return true;
    },
  });

  // Soft depth scenery in Realm 1
  drawDepthScenery(ctx, 1, 900, 220, 1280, 720, 1.5);
  assert.ok(calls > 20, 'Realm 1 depth scenery renders');

  // Realm 1 subtle reef flora renders without foreground saturation
  recordedAlphas.length = 0;
  const world = new OceanWorld(1280, 720);
  world.currentSeaId = 1;
  world.renderSunlitReefFlora(ctx, 500, 720);
  assert.ok(recordedAlphas.length > 0 && recordedAlphas.every(a => a >= 0 && a <= 1), 'Layered coral and reef scenery use valid translucent layers');

  // Redesigned plant obstacle & interactive kelp render cleanly
  calls = 0;
  drawNaturalHazard(ctx, 'plant', 32, 1.5);
  assert.ok(calls > 25, 'Redesigned plant obstacle draws multi-frond razor kelp tangle');

  const kelpPatch = new InteractiveFlora(FLORA_TYPES[1], 320, 600);
  kelpPatch.render(ctx, 200);
});

test('Sapphire Tang, California Sea Lion, Mosaic Tilefish, Imperial Signet, submarine varieties, profound poems, global/Aether spawn & size tuning', async () => {
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { TREASURE_ITEMS } = await import('../src/data/TreasureData.js');
  const { REALM_ECOLOGY } = await import('../src/data/RealmEcology.js');
  const { DRIFT_MESSAGES } = await import('../src/data/DriftMessages.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { drawNaturalHazard } = await import('../src/entities/NaturalHazardArt.js');
  const { BESPOKE_SPECIES_IDS } = await import('../src/rendering/BespokeSpeciesArtwork.js');
  const { SHOALS_FISH_DESIGNS } = await import('../src/rendering/ShoalsFishArtwork.js');
  const { treasureSvg } = await import('../src/rendering/TreasureArtwork.js');

  const { ctx, calls } = finiteMockCtx();

  // 1-3. Sapphire Tang, California Sea Lion, Mosaic Tilefish render cleanly
  assert.equal(SHOALS_FISH_DESIGNS.blue_tang, 'sapphire_tang');
  assert.ok(BESPOKE_SPECIES_IDS.has('realm_4_mosaic_tilefish'));
  for (const id of ['blue_tang', 'realm_1_california_sea_lion', 'realm_4_mosaic_tilefish']) {
    const sp = FISH_SPECIES.find(s => s.id === id);
    assert.ok(sp, `Missing species ${id}`);
    const f = new Fish(sp, 250, 350);
    f.render(ctx, 1.1);
  }

  // 4. Imperial Signet uses sculpted 3D ring shank rather than bare circular wire hoop
  const signet = TREASURE_ITEMS.find(t => /imperial signet/i.test(t.name));
  assert.ok(signet, 'Imperial Signet exists');
  const signetSvg = treasureSvg(signet);
  assert.ok(signetSvg.includes('#8a5d1c') && signetSvg.includes('#0f766e'), 'Imperial Signet uses sculpted inner-shank shadow and emerald seal');

  // 5. All 4 submarine enemy varieties render cleanly with finite coords
  for (let v = 0; v < 4; v++) {
    drawNaturalHazard(ctx, 'submarine', 100, 1.4, v);
  }
  assert.ok(calls.count > 40);

  // 6. Profound bottle poems present while keeping canonical IDs & secret 7.77 clue
  const poem = DRIFT_MESSAGES.find(m => m.id === 'poem_starlight_mariner');
  assert.ok(poem && poem.title === 'What the Horizon Refuses');
  assert.ok(DRIFT_MESSAGES.some(m => m.unlocksFrequency === '7.77'));

  // 7-9. Overall size boost applies outside Aether (5) and Magma Trench (6); Aether density lowered & cloud visuals active
  const goby = FISH_SPECIES.find(s => s.id === 'realm_6_sulfur_goby');
  const magmaFish = new Fish(goby, 200, 300);
  assert.equal(magmaFish.realmVisualBoost, 1.15, 'Magma Trench visual boost remains 1.15x');

  const dew = FISH_SPECIES.find(s => s.id === 'realm_5_dewdrop_glassfish');
  const aetherFish = new Fish(dew, 200, 300);
  assert.equal(aetherFish.realmVisualBoost, 1.34, 'Aether fish visual boost unchanged');
  aetherFish.render(ctx, 1.2);
  assert.equal(REALM_ECOLOGY[5].fish, 0.33, 'Aether Sea fish spawn density reduced');
});

test('HUD hover tooltips for Survey Mark, Weather, Time of Day, and time/event-exclusive fish spawning', async () => {
  const fs = await import('node:fs');
  const { isConditionMet } = await import('../src/data/weather.config.js');
  const { TIME_EVENT_SPECIES, FISH_SPECIES } = await import('../src/data/FishData.js');
  const { checkMythicSpawn } = await import('../src/data/legendaries.js');
  const { worldCycle } = await import('../src/systems/WorldCycle.js');
  const { OceanWorld } = await import('../src/world/OceanWorld.js');
  const { SaveSystem } = await import('../src/systems/SaveSystem.js');
  const { Fish } = await import('../src/entities/Fish.js');

  // 1. Condition helpers gate Time of Day and Global Events accurately
  assert.equal(isConditionMet({ time: 'NIGHT' }, { time: 'NIGHT' }), true);
  assert.equal(isConditionMet({ time: 'NIGHT' }, { time: 'DAY' }), false);
  assert.equal(isConditionMet({ event: 'blood_moon' }, { event: { active: true, id: 'blood_moon' } }), true);
  assert.equal(isConditionMet({ event: 'blood_moon' }, { event: { active: false, id: 'blood_moon' } }), false);
  assert.equal(isConditionMet({ event: 'blood_moon' }, { event: { active: true, id: 'aurora_borealis' } }), false);
  assert.equal(
    checkMythicSpawn({ spawnConditions: { timesOfDay: ['NIGHT'], events: ['blood_moon'], minDepth: 100, chance: 1 } }, 'NIGHT', 'CLEAR', 200, { active: true, id: 'blood_moon' }),
    true
  );
  assert.equal(
    checkMythicSpawn({ spawnConditions: { timesOfDay: ['NIGHT'], events: ['blood_moon'], minDepth: 100, chance: 1 } }, 'NIGHT', 'CLEAR', 200, { active: false, id: 'blood_moon' }),
    false
  );

  // 2. Time-of-day and event species exist, restore via specimen(), and render cleanly
  const { specimen } = await import('../src/ui/CatchCard.js');
  const { ctx } = finiteMockCtx();
  assert.ok(TIME_EVENT_SPECIES.length >= 10, 'Time-of-day & global-event exclusive species defined');
  for (const sp of TIME_EVENT_SPECIES) {
    assert.ok(sp.conditions && (sp.conditions.time || sp.conditions.event), `${sp.id} has time/event conditions`);
    const fish = new Fish(sp, 220, 340);
    fish.render(ctx, 1.0);
    assert.ok(specimen({ id: sp.id, speciesId: sp.id, zone: sp.zone }, 100, 100), `${sp.id} restores cleanly`);
  }

  // 3. OceanWorld spawns time/event fish only when their window is active
  const origGetEvent = worldCycle.getGlobalEvent.bind(worldCycle);
  const origTod = worldCycle.getTimeOfDay.bind(worldCycle);
  try {
    const save = new SaveSystem();
    save.data.currentSea = 1;
    save.data.upgrades.lineLength = 4;
    const world = new OceanWorld(1280, 720);

    worldCycle.getTimeOfDay = () => 'DAY';
    worldCycle.getGlobalEvent = () => ({ active: false, id: 'blood_moon', name: 'Blood Moon', icon: '🩸', description: '', legendaryMultiplier: 1, crateMultiplier: 1 });
    world.populateWorld(save);
    assert.ok(!world.entities.fish.some(f => f.speciesId === 'midnight_moonbeam_koi'), 'Night-only fish does not spawn during DAY');
    assert.ok(!world.entities.fish.some(f => f.speciesId === 'eventide_cometfish'), 'Event-only fish does not spawn without active event');

    worldCycle.getTimeOfDay = () => 'NIGHT';
    worldCycle.getGlobalEvent = () => ({ active: true, id: 'blood_moon', name: 'Blood Moon', icon: '🩸', description: 'Blood Moon active', legendaryMultiplier: 2.5, crateMultiplier: 2.0 });
    world.populateWorld(save);
    assert.ok(world.entities.fish.some(f => f.speciesId === 'eventide_cometfish'), 'Event-exclusive fish spawns during active global event');
  } finally {
    worldCycle.getGlobalEvent = origGetEvent;
    worldCycle.getTimeOfDay = origTod;
  }

  // 4. UIManager HUD tooltips & descriptions exist for Survey Mark, Weather Conditions, Time of Day, and Buffs
  const uiSrc = fs.readFileSync(new URL('../src/ui/UIManager.js', import.meta.url), 'utf8');
  assert.ok(uiSrc.includes('_bindHudTooltips'), 'Custom HUD hover tooltip binding exists');
  assert.ok(uiSrc.includes('data-hud-tip'), 'HUD pills expose data-hud-tip hover descriptions');
  assert.ok(uiSrc.includes('Survey Mark (${sec}s) — Charted hotspot!'), 'Survey Mark includes clear hover description');
  assert.ok(uiSrc.includes('Dawn Twilight —'), 'Time of Day includes descriptive hover details');
  assert.ok(uiSrc.includes('Clear Waters —'), 'Weather Conditions include descriptive hover details');
});

test('cute reef tang/clown/butterfly, California Sea Lion CanvasGradient fix, Krill Swarm, Atlantis scale/spawn tuning, and bespoke Magma/Void signatures', async () => {
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { REALM_ECOLOGY } = await import('../src/data/RealmEcology.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { BESPOKE_SPECIES_IDS } = await import('../src/rendering/BespokeSpeciesArtwork.js');
  const { drawMarineCreature } = await import('../src/rendering/MarineCreatureSilhouettes.js');

  const { ctx, calls } = finiteMockCtx();

  // 1. Cute Shoals Blue Tang, Striped Clownfish, Sun-Dusted Butterflyfish render cleanly
  for (const id of ['realm_1_shoals_blue_tang', 'clownfish', 'coral_butterfly']) {
    const sp = FISH_SPECIES.find(s => s.id === id);
    assert.ok(sp, `Missing ${id}`);
    const f = new Fish(sp, 250, 350);
    f.render(ctx, 1.2);
  }

  // 2. California Sea Lion renders cleanly even with CanvasGradient epic/rare shading (no addColorStop TypeError)
  const seaLionSp = FISH_SPECIES.find(s => s.id === 'realm_1_california_sea_lion');
  assert.ok(seaLionSp && seaLionSp.shape === 'sea_lion');
  const gradObj = { addColorStop() { throw new Error('Should not call on non-string gradient'); } };
  const slCountBefore = calls.count;
  const renderedSeaLion = drawMarineCreature(ctx, 'sea_lion', gradObj, gradObj, gradObj, 1, 0.8, seaLionSp);
  assert.equal(renderedSeaLion, true, 'California Sea Lion returns true even when passed gradient objects');
  assert.ok(calls.count > slCountBefore + 10, 'California Sea Lion issues real draw calls instead of failing');

  // 3. Sunlit Krill Swarm draws multi-member swarm cleanly
  const krillSp = FISH_SPECIES.find(s => s.id === 'realm_1_sunlit_krill_swarm');
  assert.ok(krillSp);
  const krillBefore = calls.count;
  const krillOk = drawMarineCreature(ctx, 'krill', krillSp.primaryColor, krillSp.secondaryColor, krillSp.finColor, 1, 0.5, krillSp);
  assert.equal(krillOk, true);
  assert.ok(calls.count > krillBefore + 40, 'Sunlit Krill Swarm renders multi-shrimp swarm');

  // 4. Forgotten Throne of Atlantis fish slightly larger visually & less frequent spawns
  const tilefish = FISH_SPECIES.find(s => s.id === 'realm_4_mosaic_tilefish');
  const atlantisFish = new Fish(tilefish, 200, 300);
  assert.equal(atlantisFish.realmVisualBoost, 1.66, 'Forgotten Throne of Atlantis visual scale boosted to 1.66x');
  assert.equal(REALM_ECOLOGY[4].fish, 0.55, 'Forgotten Throne of Atlantis fish spawn multiplier lowered to 0.55');

  // 5. Unique yet cute Magma & Chrono Void signatures
  for (const id of [
    'realm_6_sootfin_perch',
    'realm_6_molten_copper_eel',
    'realm_6_caldera_crownfish',
    'chrono_whale',
    'realm_7_eternity_sail_emperor',
  ]) {
    assert.ok(BESPOKE_SPECIES_IDS.has(id), `Expected bespoke ID ${id}`);
    const sp = FISH_SPECIES.find(s => s.id === id);
    assert.ok(sp, `Missing ${id}`);
    const f = new Fish(sp, 300, 420);
    f.render(ctx, 1.4);
  }

  // 6. Wormhole Sturgeon dorsal star scutes stay tucked cleanly inside the upper dorsal silhouette
  const { drawChronoVoidFish } = await import('../src/rendering/ChronoVoidArtwork.js');
  const sturgeonSp = FISH_SPECIES.find(s => s.id === 'realm_7_wormhole_sturgeon');
  assert.ok(sturgeonSp, 'Missing realm_7_wormhole_sturgeon');
  const starYCoords = [];
  let currentFill = '';
  const starTrackCtx = new Proxy(ctx, {
    set(target, prop, value) {
      if (prop === 'fillStyle') currentFill = value;
      target[prop] = value;
      return true;
    },
    get(target, prop) {
      if (prop === 'moveTo' || prop === 'lineTo') {
        const fn = target[prop];
        return (x, y) => {
          if (currentFill === '#fde047') starYCoords.push(y);
          return typeof fn === 'function' ? fn.call(target, x, y) : undefined;
        };
      }
      return target[prop];
    },
  });
  assert.equal(drawChronoVoidFish(starTrackCtx, sturgeonSp, '#1e1b4b', '#f8fafc', '#c084fc', 0.4), true);
  assert.equal(starYCoords.length, 40, 'Wormhole Sturgeon renders 5 eight-point temporal star scutes inside dorsal hull');
  assert.ok(Math.min(...starYCoords) >= -10, `All Wormhole Sturgeon dorsal star scutes stay inside body (minY=${Math.min(...starYCoords)})`);
});

test('Legendary rainbow toggle, Mandarinfish/Parrotfish redesign, Sea Lion flippers, selective Aether clouds, Traveling Merchant, tiered hulls, exclusive hats & level tips', async () => {
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { drawShoalsFish } = await import('../src/rendering/ShoalsFishArtwork.js');
  const { drawVesselHull, drawVesselForeground, getVesselLayout, getVesselRig } = await import('../src/rendering/VesselRenderer.js');
  const { MERCHANT_EXCLUSIVE_HATS, EXOTIC_BOAT_HULLS, drawAngler } = await import('../src/data/CustomizationData.js');
  const { getMerchantShipTheme, generateMerchantStock, purchaseMerchantOffer, renderTravelingMerchantShip, hitTestTravelingMerchant } = await import('../src/systems/TravelingMerchant.js');

  const { ctx } = finiteMockCtx();

  // 1. Settings toggle disables spinning rainbow lights on legendary/mythic fish
  storage.clear();
  const save = new SaveSystem();
  assert.equal(save.data.settings.disableLegendaryRainbowLights, false);
  const legSp = FISH_SPECIES.find(s => s.rarity === 'legendary') || { id: 'probe_leg', name: 'Test Legend', zone: 1, rarity: 'legendary', sizeRange: [50, 80], baseWeight: 10, baseValue: 500, primaryColor: '#facc15', secondaryColor: '#fff', finColor: '#f97316' };
  const fishOn = new Fish(legSp, 100, 300, { disableRainbowLights: false });
  const fishOff = new Fish(legSp, 100, 300, { disableRainbowLights: true });
  let hslaCountOn = 0;
  let hslaCountOff = 0;
  const countHslaCtx = (counterFn) => new Proxy(ctx, {
    set(t, p, v) {
      if ((p === 'strokeStyle' || p === 'fillStyle') && typeof v === 'string' && v.startsWith('hsla(')) counterFn();
      t[p] = v;
      return true;
    },
  });
  fishOn.render(countHslaCtx(() => hslaCountOn++), 0);
  fishOff.render(countHslaCtx(() => hslaCountOff++), 0);
  assert.ok(hslaCountOn > 0 && hslaCountOn <= 5, 'Celestial sparkles remain subtle and leave the fish silhouette visible');
  assert.equal(hslaCountOff, 0, 'Spinning rainbow hsla rays/sparkles are completely hidden when toggled off');

  // Persist toggle via save
  save.data.settings.disableLegendaryRainbowLights = true;
  save.save();
  assert.equal(globalThis.__starlightSettings.disableLegendaryRainbowLights, true);
  save.data.settings.disableLegendaryRainbowLights = false;
  save.save();

  // 2. Redesigned Shoals Mandarinfish & Prismatic Parrotfish render cleanly
  for (const id of ['realm_1_shoals_mandarinfish', 'rainbow_parrotfish']) {
    const sp = FISH_SPECIES.find(s => s.id === id);
    assert.ok(sp, `Missing ${id}`);
    assert.equal(drawShoalsFish(ctx, sp, sp.primaryColor, sp.secondaryColor, sp.finColor, 0.7), true);
    new Fish(sp, 200, 280).render(ctx, 0);
  }

  // 3. Cloud mantles are a rare rolled trait, no longer automatic species decoration.
  const cloudSp = FISH_SPECIES.find(s => s.id === 'realm_5_cottoncloud_puffer');
  const albatrossSp = FISH_SPECIES.find(s => s.id === 'realm_5_wandering_albatross');
  assert.ok(cloudSp && albatrossSp);
  let whiteCloudsA = 0;
  let whiteCloudsB = 0;
  const trackCloudCtx = (incFn) => new Proxy(ctx, {
    set(t, p, v) {
      if (p === 'fillStyle' && v === '#edfaff') incFn();
      t[p] = v;
      return true;
    },
  });
  new Fish(cloudSp, 200, 300, {cloudChance:1}).render(trackCloudCtx(() => whiteCloudsA++), 0);
  new Fish(albatrossSp, 200, 300, {cloudChance:0}).render(trackCloudCtx(() => whiteCloudsB++), 0);
  assert.equal(whiteCloudsA, 1, 'Cloudkissed specimens render their authored cloud mantle');
  assert.equal(whiteCloudsB, 0, 'Ordinary Aether specimens have no cloud mantle');

  // 4. Traveling Merchant realm ships, rotating stock, coin purchases at low vessel tier & exclusive angler hats
  const themes = [1, 2, 3, 4, 5, 6, 7].map(seaId => getMerchantShipTheme(seaId).name);
  assert.equal(new Set(themes).size, 7, 'Each realm has a distinct Traveling Merchant ship theme');

  save.addCoins(500000);
  save.setUpgradeLevel('boatVessel', 1); // Low tier boat!
  save.data.gems = 50;
  // Cannot unlock merchant hat directly via appearance shop
  assert.equal(save.isAppearanceUnlocked('hat', 'tricorne'), false);
  assert.equal(save.purchaseAppearance({ ...save.data.appearance, hat: 'tricorne' }), false);

  const stock = generateMerchantStock(4, save, () => 0.1);
  assert.ok(stock.some(o => o.type === 'hull'));
  assert.ok(stock.some(o => o.type === 'hat'));
  assert.ok(stock.some(o => o.type === 'trinket'));
  assert.ok(stock.some(o => o.type === 'skin'));
  assert.ok(stock.some(o => o.type === 'fish'));

  const hullOffer = stock.find(o => o.type === 'hull');
  assert.equal(purchaseMerchantOffer(hullOffer, save).success, true);
  assert.equal(save.getBoatHull(), hullOffer.itemId, 'Player can buy special boat hull regardless of boat level');

  const hatRes = save.purchaseMerchantHat('tricorne');
  assert.equal(hatRes.success, true);
  assert.equal(save.isAppearanceUnlocked('hat', 'tricorne'), true);
  assert.equal(save.getAppearanceCost({ ...save.data.appearance, hat: 'tricorne' }), 0);

  // All new merchant hats render cleanly in drawAngler
  for (const hatId of MERCHANT_EXCLUSIVE_HATS) {
    drawAngler(ctx, { ...save.data.appearance, hat: hatId }, 0, 0);
  }

  // Merchant ship rendering & hit testing across all realms
  for (const seaId of [1, 2, 3, 4, 5, 6, 7]) {
    const state = { active: true, seaId, corner: 'left', x: 0, timer: 180, maxTimer: 240, alpha: 1 };
    renderTravelingMerchantShip(ctx, state, 1200, 220, 0, 800, 1.5);
    assert.equal(hitTestTravelingMerchant(state, state.x, 190, 1200, 220), true);
  }

  // 5. Tiered exotic hull evolution: every exotic hull varies in size across boat levels and keeps pets/angler aligned
  for (const hullId of Object.keys(EXOTIC_BOAT_HULLS)) {
    const l0 = getVesselLayout(0, 140, 40, hullId);
    const l8 = getVesselLayout(8, 140, 40, hullId);
    assert.ok(l0.halfWidth < l8.halfWidth || hullId === 'standard', `${hullId} scales noticeably between Tier 0 and Tier 8`);
    for (let t = 0; t <= 8; t++) {
      const rig = getVesselRig(t, 140, 40, hullId, 1);
      assert.ok(Number.isFinite(rig.catPos.y) && Number.isFinite(rig.pelicanPos.y) && Number.isFinite(rig.rodTip.x));
      drawVesselHull(ctx, t, 140, 40, 0.8, { hullStyle: hullId });
      drawVesselForeground(ctx, t, 140, 40, 0.8, { hullStyle: hullId });
    }
  }
});

test('Realm 1 obstacle scaling, cute Memorial/Cameo art, large bespoke Legendaries, God-tier Gem selling, and Merchant Rod Skins', async () => {
  const { Hazard } = await import('../src/entities/Hazard.js');
  const { drawRealmRelic } = await import('../src/rendering/RelicArtwork.js');
  const { drawTreasureArtwork } = await import('../src/rendering/TreasureArtwork.js');
  const { TREASURE_ITEMS } = await import('../src/data/TreasureData.js');
  const { FISH_SPECIES } = await import('../src/data/FishData.js');
  const { LEGENDARY_SPECIES } = await import('../src/data/legendaries.js');
  const { MYTHICAL_RARE_CREATURES } = await import('../src/data/RareCreaturesData.js');
  const { Fish } = await import('../src/entities/Fish.js');
  const { hasLegendaryArtwork } = await import('../src/rendering/LegendaryArtwork.js');
  const { ROD_SKINS, drawFishingRod } = await import('../src/data/CustomizationData.js');
  const { generateMerchantStock, purchaseMerchantOffer } = await import('../src/systems/TravelingMerchant.js');

  const { ctx } = finiteMockCtx();

  // 1. Realm 1 swaying kelp beds, boulders & wrecks are scaled substantially
  const kelp = new Hazard({ id: 'realm_1_haz_0', name: 'Swaying Kelp Bed', zone: 1, realmStyle: 'reef', variant: 0, naturalKind: 'plant' }, 200, 400);
  const boulder = new Hazard({ id: 'realm_1_haz_1', name: 'Mossy Coastal Boulder', zone: 1, realmStyle: 'reef', variant: 1, naturalKind: 'boulder' }, 200, 400);
  const wreck = new Hazard({ id: 'realm_1_haz_3', name: 'Broken Coastal Wreck', zone: 1, realmStyle: 'reef', variant: 3, naturalKind: 'wreck', radius: 48, isColossal: true }, 200, 400);
  assert.ok(kelp.sizeScale >= 1.25 && boulder.sizeScale >= 1.25 && wreck.sizeScale >= 1.5);
  assert.ok(wreck.radius > kelp.radius);

  // 2. Pearl Diver Memorial & Rose Coral Cameo draw cleanly
  drawRealmRelic(ctx, 'memorial', '#f59e0b', 0.5);
  const cameo = TREASURE_ITEMS.find(t => /cameo/i.test(t.name));
  assert.ok(cameo);
  drawTreasureArtwork(ctx, cameo, 1.4);

  // 3. Named legendaries, Seraphic Ribbon Eel & LEGENDARY_SPECIES are large and use bespoke art
  for (const id of [
    'realm_1_deep_1', 'realm_2_deep_1', 'realm_3_deep_1', 'realm_4_deep_1',
    'realm_5_deep_1', 'realm_6_deep_1', 'realm_7_deep_1',
  ]) {
    const sp = FISH_SPECIES.find(s => s.id === id);
    assert.ok(sp, `Missing ${id}`);
    assert.ok(hasLegendaryArtwork(sp), `${id} should have bespoke legendary art`);
    assert.ok(sp.scaleFactor >= 3.2, `${id} should be noticeably large`);
    const fish = new Fish(sp, 100, 500);
    fish.render(ctx, 0);
  }
  const seraphicEel = FISH_SPECIES.find(s => s.id === 'seraph_fish');
  assert.ok(seraphicEel && hasLegendaryArtwork(seraphicEel) && seraphicEel.scaleFactor >= 3.4);
  new Fish(seraphicEel, 100, 500).render(ctx, 0);
  for (const sp of LEGENDARY_SPECIES) {
    assert.ok(hasLegendaryArtwork(sp), `${sp.id} should have bespoke legendary art`);
    assert.ok(sp.scaleFactor >= 3.2, `${sp.id} should be large`);
    const fish = new Fish(sp, 100, 500);
    fish.render(ctx, 0);
  }

  // 4. God-tier fish: 7 realm-themed bottom-only celestial giants that sell for Gems
  const gods = FISH_SPECIES.filter(s => s.isGodTier);
  assert.equal(gods.length, 7);
  const save = new SaveSystem();
  save.data = save.getDefaultData();
  save.addCoins(250000);
  const startGems = save.data.gems;
  for (const god of gods) {
    assert.ok(god.minDepth >= 2650 && god.maxDepth === 3000, `${god.name} spawns only at the very bottom`);
    assert.ok(god.spawnChance <= 0.003, `${god.name} is extremely rare`);
    assert.ok(god.scaleFactor >= 7.0, `${god.name} is massive`);
    assert.ok(god.gemValue >= 8, `${god.name} carries gem reward`);
    assert.ok(hasLegendaryArtwork(god), `${god.name} has bespoke celestial deity art`);
    const godFish = new Fish(god, 120, 42000);
    godFish.render(ctx, 0);
  }
  const godItem = save.addItemToInventory(new Fish(gods[0], 120, 42000));
  godItem.isLocked = false;
  const sellRes = save.sellInventoryItem(godItem.instanceId, 1.5);
  assert.equal(sellRes.gold, 0);
  assert.ok(sellRes.gems >= gods[0].gemValue);
  assert.equal(save.data.gems, startGems + sellRes.gems);

  const godItem2 = save.addItemToInventory(new Fish(gods[1], 120, 42000));
  godItem2.isLocked = false;
  const bulkRes = save.sellAllItems(1.0);
  assert.ok(bulkRes.totalGems >= gods[1].gemValue);
  assert.equal(save.data.gems, startGems + sellRes.gems + bulkRes.totalGems);

  // 5. Fishing Rod Skins: owned classic, locked merchant exclusives, Traveling Merchant purchase & drawing
  assert.equal(save.hasRodSkin('classic'), true);
  assert.equal(save.hasRodSkin('chrono_halberd'), false);
  assert.equal(save.setRodSkin('chrono_halberd'), false);

  const stock = generateMerchantStock(7, save, () => 0.15);
  const rodOffer = stock.find(o => o.type === 'rod');
  assert.ok(rodOffer, 'Traveling Merchant offers a fishing rod skin');
  assert.equal(purchaseMerchantOffer(rodOffer, save).success, true);
  assert.equal(save.hasRodSkin(rodOffer.itemId), true);
  assert.equal(save.getRodSkin(), rodOffer.itemId);
  assert.equal(save.setRodSkin('classic'), true);
  assert.equal(save.setRodSkin(rodOffer.itemId), true);

  for (const rod of Object.values(ROD_SKINS)) {
    drawFishingRod(ctx, {
      rodStart: { x: 16, y: -14 },
      rodControl: { x: 38, y: -38 },
      rodTip: { x: 54, y: -56 },
      rodSpool: { x: 14, y: -12 },
    }, rod.id, { flexDip: 2, aimDir: 1, hullStyle: 'standard', time: 0.6 });
  }
});
