import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { openLayoutGame } from './browser-layout-fixture.mjs';

await mkdir('.qa', { recursive: true });
const browser = await chromium.launch({ channel: process.env.GAME_BROWSER_CHANNEL || 'msedge', headless: true });

async function expectFirstCatchArtwork(page, label) {
  // Wait for the recreated canvas to receive its animation frames.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const preview = await page.locator('#first-catch-reveal-canvas').evaluate(canvas => {
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    let painted = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 0) painted++;
    return painted;
  });
  assert.ok(preview > 80, `${label}: first-catch artwork must be painted (got ${preview} pixels)`);
  assert.equal(await page.evaluate(() => window.layoutGame.uiManager.activeModal), 'catchSummary', label);
  assert.deepEqual(await page.evaluate(() => window.layoutGame.hook.caughtItems.map(item => item.inventoryRef.instanceId)),
    await page.evaluate(() => window.restorationCatchIds), `${label}: returning must preserve the current haul`);
}

try {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 500 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await openLayoutGame(page);
    await page.evaluate(async () => {
      const [{ Fish }, { FISH_SPECIES }, { Relic }, { RELIC_TYPES }] = await Promise.all([
        import('/src/entities/Fish.js'), import('/src/data/FishData.js'),
        import('/src/entities/Relic.js'), import('/src/data/RelicsData.js'),
      ]);
      const { hook, save, setState, update } = window.layoutGame;
      save.data.level = 50;
      save.data.journal = {};
      const common = FISH_SPECIES.find(species => species.zone === 1 && species.rarity === 'common');
      const rare = FISH_SPECIES.find(species => species.zone === 1 && species.rarity === 'rare');
      hook.caughtItems = [new Fish(common, 100, 300), new Fish(rare, 100, 300),
        new Relic(RELIC_TYPES.find(type => type.id === 'porcelain_tea_set'), 100, 300)];
      hook.maxDepthReachedThisDive = 120;
      setState('REELING');
      hook.state = 'SURFACED';
      update(0); // Open the summary through the real dive-completion path and callbacks.
      window.restorationCatchIds = hook.caughtItems.map(item => item.inventoryRef.instanceId);
      window.restorationFishNames = hook.firstCatchItems.map(item => item.name);
    });
    await expectFirstCatchArtwork(page, 'initial summary');

    await page.click('#btn-restore-relic');
    await page.locator('#restoration-canvas').waitFor({ state: 'visible' });
    await page.click('#modal-close');
    await expectFirstCatchArtwork(page, 'closing unfinished restoration');

    await page.click('#btn-first-next');
    assert.equal(await page.locator('#first-catch-title').textContent(), await page.evaluate(() => window.restorationFishNames[1]));
    await expectFirstCatchArtwork(page, 'next discovery after restoration');
    await page.click('#btn-first-prev');
    assert.equal(await page.locator('#first-catch-title').textContent(), await page.evaluate(() => window.restorationFishNames[0]));

    await page.click('#btn-restore-relic');
    const canvas = page.locator('#restoration-canvas');
    for (const tool of ['brush', 'pick', 'polish']) {
      await page.click(`[data-restoration-tool="${tool}"]`);
      await canvas.scrollIntoViewIfNeeded();
      // Tool selection can scroll a phone modal while its entrance is moving.
      // Start the stroke only once the canvas has settled under the pointer.
      await canvas.evaluate(async node => {
        let previous = '', stable = 0;
        for (let frame = 0; frame < 40 && stable < 4; frame++) {
          await new Promise(resolve => requestAnimationFrame(resolve));
          const box = node.getBoundingClientRect();
          const current = [box.x, box.y, box.width, box.height].map(n => n.toFixed(2)).join(',');
          stable = current === previous ? stable + 1 : 0;
          previous = current;
        }
      });
      const box = await canvas.boundingBox();
      for (let pass = 0; pass < 2; pass++) {
        await page.mouse.move(box.x + box.width / 30, box.y + box.height / 30);
        await page.mouse.down();
        for (let row = 0; row < 15; row++) {
          for (let col = 0; col < 15; col++) {
            const x = row % 2 ? 14 - col : col;
            await page.mouse.move(box.x + (x + .5) / 15 * box.width, box.y + (row + .5) / 15 * box.height);
          }
        }
        await page.mouse.up();
      }
    }
    await page.locator('#restoration-success').waitFor({ state: 'visible' });
    await page.click('#btn-restoration-finish');
    await expectFirstCatchArtwork(page, 'finishing restoration');
    assert.equal(await page.evaluate(() => window.layoutGame.hook.caughtItems[2].restored), true);
    assert.equal(await page.locator('#btn-restore-relic').count(), 0);
    await page.screenshot({ path: `.qa/catch-summary-restoration-${width}.png` });

    await page.click('#btn-keep-all-catches');
    assert.equal(await page.evaluate(() => window.layoutGame.uiManager.activeModal), null);
    assert.equal(await page.evaluate(() => window.layoutGame.hook.state), 'SURFACE_IDLE');
    assert.equal(await page.evaluate(() => window.layoutGame.hook.caughtItems.length), 0);
    assert.equal(await page.evaluate(() => window.layoutGame.save.getInventory().length), 3);
    assert.deepEqual(errors, []);
    console.log(`PASS restoration return ${width}px: first-catch artwork, paging, preserved haul, completed restoration and final continuation`);
    await page.close();
  }
} finally {
  await browser.close();
}
