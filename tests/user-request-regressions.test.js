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
