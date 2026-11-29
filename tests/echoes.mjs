import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { openLayoutGame } from './browser-layout-fixture.mjs';

await mkdir('.qa', { recursive: true });
const browser = await chromium.launch({ channel: process.env.GAME_BROWSER_CHANNEL || 'msedge', headless: true });
try {
  for (const width of [1280, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 900 }, hasTouch: width < 500,
      reducedMotion: width === 320 ? 'reduce' : 'no-preference' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await openLayoutGame(page);
    const bottle = await page.evaluate(() => {
      const { save, oceanWorld, setState, render } = window.layoutGame;
      setState('SURFACE_IDLE');
      oceanWorld.setCurrentSea(1); save.data.currentSea = 1;
      const drift = oceanWorld.driftItems;
      drift.random = () => 0; drift.spawnTimer = 0; drift.update(16, oceanWorld.surfaceY, true);
      drift.items[0].x = 50; drift.items[0].y = oceanWorld.surfaceY;
      render();
      return { x: drift.items[0].x, y: drift.items[0].y, text: drift.items[0].message.text };
    });
    await page.screenshot({ path: `.qa/echoes-surface-${width}.png` });
    if (width < 500) await page.locator('#game-canvas').tap({ position: { x: bottle.x, y: bottle.y } });
    else await page.locator('#game-canvas').click({ position: { x: bottle.x, y: bottle.y } });
    assert.equal(await page.locator('.echo-parchment').count(), 1, 'surface discovery opens the parchment reader');
    await page.locator('#bottle-message-text').waitFor({ state: 'visible' });
    assert.equal((await page.locator('#bottle-message-text').innerText()).trim(), bottle.text);
    assert.equal(await page.evaluate(() => window.layoutGame.save.getEchoesProgress().count), 1);
    assert.equal(await page.evaluate(() => window.layoutGame.save.getBottleMessages()[0].foundRealmId), 1);
    await page.waitForFunction(() => Number(getComputedStyle(document.getElementById('modal-overlay')).opacity) > .99 && Number(getComputedStyle(document.querySelector('.echo-parchment')).opacity) > .99);
    await page.screenshot({ path: `.qa/echoes-letter-${width}.png` });
    await page.click('#btn-bottle-close');
    assert.equal(await page.evaluate(() => window.layoutGame.hook.state), 'SURFACE_IDLE', 'collecting a bottle must not cast the line');

    await page.evaluate(() => window.layoutGame.uiManager.openJournalLogbook('journal', 'messages'));
    assert.match(await page.locator('.echoes-progress').innerText(), /1\s*\/\s*20/);
    assert.equal(await page.locator('.echo-card--locked').count(), 19);
    await page.locator('[data-echo-id]').first().click();
    await page.click('#btn-bottle-close');
    assert.equal(await page.evaluate(() => window.layoutGame.uiManager.activeModal), 'journal');
    assert.match(await page.locator('.echoes-progress').innerText(), /1\s*\/\s*20/);
    await page.screenshot({ path: `.qa/echoes-journal-${width}.png` });

    const nativeRealms = await page.evaluate(() => {
      const { oceanWorld } = window.layoutGame;
      const realms = [];
      for (let realm = 2; realm <= 7; realm++) {
        oceanWorld.setCurrentSea(realm);
        oceanWorld.driftItems.spawnTimer = 0;
        oceanWorld.driftItems.update(16, oceanWorld.surfaceY, true);
        realms.push(oceanWorld.driftItems.items[0].message.realmId);
      }
      oceanWorld.setCurrentSea(1);
      return realms;
    });
    assert.deepEqual(nativeRealms, [2, 3, 4, 5, 6, 7], 'realm transitions must replace the previous waters’ bottles with native poems');

    await page.evaluate(async () => {
      const { uiManager, setState, oceanWorld, hook } = window.layoutGame;
      const { DriftBottle } = await import('/src/entities/DriftItems.js');
      uiManager.closeModal(); setState('DESCENDING'); hook.y = oceanWorld.surfaceY + 60;
      oceanWorld.driftItems.items = [new DriftBottle(50, oceanWorld.surfaceY)];
    });
    if (width < 500) await page.locator('#game-canvas').tap({ position: { x: 50, y: bottle.y } });
    else await page.locator('#game-canvas').click({ position: { x: 50, y: bottle.y } });
    assert.equal(await page.evaluate(() => window.layoutGame.uiManager.activeModal), null, 'a surface bottle cannot interrupt active fishing');
    assert.equal(await page.evaluate(() => window.layoutGame.hook.state), 'REELING', 'the existing click-to-reel control keeps priority during a dive');
    assert.equal(await page.evaluate(() => window.layoutGame.oceanWorld.driftItems.items.length), 1);

    await page.evaluate(async () => {
      const { SEA_ECHOES, DRIFT_MESSAGES } = await import('/src/data/DriftMessages.js');
      const { save, uiManager, setState } = window.layoutGame;
      setState('SURFACE_IDLE');
      for (const poem of SEA_ECHOES) save.keepBottleMessage(poem, poem.realmId);
      uiManager.showBottleMessage(DRIFT_MESSAGES.find(message => message.unlocksFrequency === '7.77'));
    });
    assert.equal(await page.evaluate(() => window.layoutGame.save.data.discoveredFrequency777), true, 'the original secret frequency clue still works');
    await page.click('#btn-bottle-close');
    await page.evaluate(() => window.layoutGame.uiManager.openJournalLogbook('journal', 'messages'));
    assert.match(await page.locator('.echoes-progress').innerText(), /20\s*\/\s*20/);
    assert.equal(await page.locator('.echo-card--locked').count(), 0);
    assert.equal(await page.evaluate(() => window.layoutGame.save.data.settings.echoesAuraEnabled), false);
    // Re-rendering the tab replaces its controls, keeping a single click handler.
    await page.evaluate(() => { window.layoutGame.uiManager.renderBottleLetters(); window.layoutGame.uiManager.renderBottleLetters(); });
    await page.click('#btn-echoes-aura');
    assert.equal(await page.evaluate(() => window.layoutGame.save.data.settings.echoesAuraEnabled), true);
    await page.click('#modal-close');
    await page.waitForFunction(() => Number(getComputedStyle(document.getElementById('modal-overlay')).opacity) < .01);
    const wakePixels = await page.evaluate(() => {
      const { save, render, oceanWorld } = window.layoutGame;
      const canvas = document.getElementById('game-canvas'), ctx = canvas.getContext('2d');
      const dpr = canvas.width / innerWidth;
      const read = () => ctx.getImageData(Math.max(0, Math.floor((oceanWorld.boat.x - 100) * dpr)), Math.floor((oceanWorld.surfaceY + 2) * dpr), Math.floor(200 * dpr), Math.floor(30 * dpr)).data;
      save.data.settings.echoesAuraEnabled = false; render(); const off = read();
      save.data.settings.echoesAuraEnabled = true; render(); const on = read();
      let changed = 0;
      for (let i = 0; i < on.length; i += 4) if (on[i] !== off[i] || on[i + 1] !== off[i + 1] || on[i + 2] !== off[i + 2]) changed++;
      return changed;
    });
    assert.ok(wakePixels > 50, 'equipping the reward must visibly draw the celestial wake on the actual boat');
    await page.screenshot({ path: `.qa/echoes-wake-${width}.png` });

    await page.reload();
    await page.waitForFunction(() => window.layoutGame);
    assert.equal(await page.evaluate(() => window.layoutGame.save.getEchoesProgress().count), 20);
    assert.equal(await page.evaluate(() => window.layoutGame.save.data.settings.echoesAuraEnabled), true);
    assert.equal(await page.evaluate(() => Object.keys(window.layoutGame.save.data.achievements).filter(id => id.startsWith('echoes_')).length), 5);
    assert.deepEqual(errors, []);
    console.log(`PASS Echoes ${width}px: mouse/touch pickup, parchment, journal rereading, fishing priority, original clue, all milestones, reward equip and reload`);
    await page.close();
  }
} finally { await browser.close(); }
