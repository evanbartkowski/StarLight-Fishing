import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { openLayoutGame } from './browser-layout-fixture.mjs';

await mkdir('.qa', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await openLayoutGame(page);
    await page.evaluate(() => layoutGame.uiManager.openSettings());
    const toggle = page.getByRole('checkbox', { name: 'Show names on hover (fish, enemies & objects)' });
    await toggle.waitFor();
    assert.equal(await toggle.count(), 1, 'Settings must expose the hover names preference');
    assert.equal(await toggle.isChecked(), true);
    await toggle.uncheck();
    await openLayoutGame(page);
    await page.evaluate(() => layoutGame.uiManager.openSettings());
    assert.equal(await toggle.isChecked(), false, 'preference survives a page reload');
    await toggle.check();
    await page.waitForFunction(() => Number(getComputedStyle(document.getElementById('modal-overlay')).opacity) >= .99);
    await toggle.evaluate(node => node.parentElement.scrollIntoView({ block: 'center' }));
    await page.screenshot({ path: `.qa/hover-names-settings-${width}.png` });
    await page.evaluate(() => layoutGame.uiManager.closeModal());
    await page.waitForFunction(() => Number(getComputedStyle(document.getElementById('modal-overlay')).opacity) <= .01);

    const cases = await page.evaluate(async () => {
      const [{ Fish }, { FISH_SPECIES }, { Hazard }, { Treasure }, { TREASURE_ITEMS }, { Relic }, { RELIC_TYPES }, { InteractiveFlora, FLORA_TYPES }, { Powerup, POWERUP_TYPES }] = await Promise.all([
        import('/src/entities/Fish.js'), import('/src/data/FishData.js'), import('/src/entities/Hazard.js'),
        import('/src/entities/Treasure.js'), import('/src/data/TreasureData.js'), import('/src/entities/Relic.js'),
        import('/src/data/RelicsData.js'), import('/src/entities/InteractiveFlora.js'), import('/src/entities/Powerup.js'),
      ]);
      const x = innerWidth * .65, y = 420;
      window.hoverFixtures = [
        ['fish', new Fish(FISH_SPECIES.find(s => s.id === 'minnow'), x, y, { shinyChance: 0 })],
        ['hazards', new Hazard({ id: 'reef_shark', name: 'Reef Shark', marineKind: 'shark', radius: 30 }, x, y)],
        ['treasures', new Treasure(TREASURE_ITEMS[0], x, y)],
        ['relics', new Relic(RELIC_TYPES[0], x, y)],
        ['flora', new InteractiveFlora(FLORA_TYPES[1], x, y)],
        ['powerups', new Powerup(POWERUP_TYPES[0], x, y)],
      ];
      for (const [, entity] of hoverFixtures) { entity.x = x; entity.y = y; }
      return hoverFixtures.map(([group, entity]) => ({ group, name: entity.name }));
    });
    await page.mouse.move(width * .65, 420);
    for (let i = 0; i < cases.length; i++) {
      await page.evaluate(index => {
        const { oceanWorld, hook } = layoutGame;
        for (const key of Object.keys(oceanWorld.entities)) oceanWorld.entities[key] = [];
        hook.caughtItems = [];
        const [group, entity] = hoverFixtures[index]; oceanWorld.entities[group] = [entity];
        layoutGame.render();
      }, i);
      const plate = page.locator('#ocean-fish-nameplate');
      assert.equal(await plate.isVisible(), true, cases[i].group);
      assert.equal(await plate.locator('strong').innerText(), cases[i].name);
      if (cases[i].group === 'hazards') await page.screenshot({ path: `.qa/hover-names-enemy-${width}.png` });
    }
    await page.evaluate(() => layoutGame.uiManager.openSettings());
    await toggle.uncheck();
    await page.evaluate(() => { layoutGame.uiManager.closeModal(); layoutGame.render(); });
    assert.equal(await page.locator('#ocean-fish-nameplate').isVisible(), false, 'turning names off hides the current object label');
    await page.evaluate(() => { layoutGame.save.data.settings.showHoverNames = true; layoutGame.save.save(); layoutGame.render(); });
    await page.mouse.move(5, 840);
    await page.evaluate(() => layoutGame.render());
    assert.equal(await page.locator('#ocean-fish-nameplate').isVisible(), false, 'empty water clears the label');
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}px: saved hover toggle, fish, enemies, treasure, relics, plants, power-ups and empty water`);
    await page.close();
  }
} finally { await browser.close(); }
