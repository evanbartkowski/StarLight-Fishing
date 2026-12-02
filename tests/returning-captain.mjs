import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

await mkdir('.qa', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const widths = process.env.GAME_TEST_WIDTH ? [Number(process.env.GAME_TEST_WIDTH)] : [1280, 390];
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, hasTouch: width < 500, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.stack));
    page.on('console', message => {
      if (['warning', 'error'].includes(message.type()) && /error/i.test(message.text()) && !message.text().includes('net::')) errors.push(message.text());
    });
    // Only the cloud transport is replaced. Authentication UI, save loading,
    // account reset, world population and every drawing operation are real.
    await page.route(/googleapis\.com|cloudfunctions\.net|identitytoolkit|securetoken/, route => route.abort());
    // Export the actual running instances only in this intercepted test response.
    // This also avoids Vite HMR creating duplicate classes during inspection.
    await page.route('**/src/main.js*', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: `${await response.text()}\nwindow.testGame = { oceanWorld, save, accountManager };` });
    });
    await page.goto(process.env.GAME_TEST_URL || 'http://127.0.0.1:5174/');
    await page.waitForSelector('#game-hud');
    await page.waitForFunction(() => window.testGame);
    await page.evaluate(async () => {
      const { accountManager, save: currentSave, oceanWorld } = window.testGame;
      const { UPGRADE_DEFINITIONS } = await import('/src/data/UpgradesData.js');
      const save = { data: currentSave.getDefaultData() };
      save.data.level = 80; save.data.coins = 123456;
      save.data.settings.hasSeenTutorial = true;
      for (const [key, definition] of Object.entries(UPGRADE_DEFINITIONS)) save.data.upgrades[key] = definition.tiers.length - 1;
      save.data.upgrades.boatVessel = { level: '8' }; // Legacy cloud serialization.
      save.data.currentSea = 7; save.data.unlockedSeas = [1, 2, 3, 4, 5, 6, 7];
      save.data.pets = { cat: true, pelican: true, dolphin: true, shark: true };
      const snapshot = JSON.stringify(save.data);
      const cloud = {
        authenticate: async () => ({ uid: 'fixture', username: 'ReturningCaptain', createdAt: 1 }),
        readCloudSave: async () => ({ snapshot, revision: 1 }),
        writeCloudSave: async (_, __, revision) => revision + 1,
      };
      accountManager.loadCloud = async () => cloud;
      window.runtimeWorld = oceanWorld;
      const render = oceanWorld.renderBoatAndFisherman;
      oceanWorld.renderBoatAndFisherman = function (ctx, camera, surface) {
        window.runtimeWorld = this;
        window.boatFrames = (window.boatFrames || 0) + 1;
        if (!window.probeBoat) return render.call(this, ctx, camera, surface);
        window.probeBoat = false;
        const transform = ctx.getTransform();
        const x = Math.max(0, Math.floor((this.boat.x - 80) * transform.a));
        const y = Math.max(0, Math.floor(120 * transform.d));
        const w = Math.min(ctx.canvas.width - x, Math.floor(160 * transform.a));
        const h = Math.min(ctx.canvas.height - y, Math.floor(150 * transform.d));
        const before = ctx.getImageData(x, y, w, h).data;
        render.call(this, ctx, camera, surface);
        const after = ctx.getImageData(x, y, w, h).data;
        let changed = 0;
        for (let i = 0; i < before.length; i += 4) {
          if (Math.abs(before[i] - after[i]) + Math.abs(before[i + 1] - after[i + 1]) + Math.abs(before[i + 2] - after[i + 2]) > 15) changed++;
        }
        window.boatProbe = { changed, camera, surface, sea: this.currentSeaId, vessel: this.boat.vesselLevel };
      };
    });
    await page.click('#tab-auth-login');
    await page.fill('#auth-login-user', 'ReturningCaptain');
    await page.fill('#auth-login-pass', 'fixture-pass');
    await page.click('#btn-auth-login');
    await page.waitForFunction(() => document.getElementById('welcome-popup').style.display === 'none');
    await page.waitForFunction(() => window.runtimeWorld?.currentSeaId === 7);
    assert.equal(await page.locator('#fleet-radio').evaluate(panel => panel.classList.contains('fleet-minimized')), width < 500,
      'phone login should leave the boat visible by minimizing chat');
    assert.equal(await page.evaluate(() => document.elementFromPoint(innerWidth / 2, 220)?.id), 'game-canvas');

    const checkBoat = async (sea, vessel = 8) => {
      await page.evaluate(() => { window.boatProbe = null; window.probeBoat = true; });
      await page.waitForFunction(() => window.boatProbe);
      const result = await page.evaluate(() => window.boatProbe);
      assert.ok(result.changed > 200, `boat must visibly draw at ${width}px: ${JSON.stringify(result)}`);
      assert.equal(result.camera, 0);
      assert.equal(result.surface, true);
      assert.equal(result.sea, sea);
      assert.equal(result.vessel, vessel);
    };
    await checkBoat(7);
    const clickHud = async selector => {
      if (!await page.locator(selector).isVisible()) await page.click('#btn-mobile-menu-toggle');
      await page.click(selector);
    };
    for (let sea = 1; sea <= 7; sea++) {
      if (sea === await page.evaluate(() => window.runtimeWorld.currentSeaId)) continue;
      if (width < 500 && sea === 1) await page.click('#fleet-toggle');
      await clickHud('#btn-minimap');
      await page.click(`.btn-sail-sea[data-sea-id="${sea}"]`);
      await page.waitForFunction(id => window.runtimeWorld.currentSeaId === id, sea);
      await page.waitForSelector('#realm-cloud-transition', { state: 'detached' });
      await checkBoat(sea);
      if (width < 500 && sea === 1) await page.click('#fleet-toggle');
    }
    // Verify every vessel branch on the running world, including downgraded fixtures.
    for (let vessel = 0; vessel <= 8; vessel++) {
      await page.evaluate(async tier => {
        const { save } = window.testGame;
        save.data.upgrades.boatVessel = tier;
      }, vessel);
      await checkBoat(7, vessel);
    }
    await page.screenshot({ path: `.qa/returning-captain-${width}.png` });
    // Settings must immediately change the actual canvas and frame rate.
    await clickHud('#btn-settings');
    await page.selectOption('#setting-graphics-quality', 'low');
    const quality = await page.evaluate(() => ({ width: document.getElementById('game-canvas').width, screen: innerWidth }));
    assert.equal(quality.width, quality.screen);
    const count = await page.evaluate(async () => {
      const before = window.boatFrames;
      await new Promise(resolve => setTimeout(resolve, 1100));
      return window.boatFrames - before;
    });
    assert.ok(count >= 20 && count <= 36, `battery saver rendered ${count} frames in 1.1s`);
    await page.click('#modal-close');

    // Hiding the document stops simulation and drawing; returning restarts once.
    const hidden = await page.evaluate(async () => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
      const before = window.boatFrames;
      await new Promise(resolve => setTimeout(resolve, 150));
      const after = window.boatFrames;
      Object.defineProperty(document, 'hidden', { configurable: true, value: false });
      document.dispatchEvent(new Event('visibilitychange'));
      return { before, after };
    });
    assert.equal(hidden.after, hidden.before);
    await checkBoat(7);
    const expectedCoins = await page.evaluate(() => window.testGame.save.data.coins);
    assert.equal(expectedCoins, 123456);
    await page.reload();
    await page.waitForSelector('#game-hud');
    await page.waitForFunction(() => window.testGame);
    await page.evaluate(async () => {
      const { accountManager } = window.testGame;
      accountManager.loadCloud = async () => ({
        readCloudSave: async () => ({ snapshot: localStorage.getItem(accountManager.getActiveSaveKey()), revision: 1 }),
        writeCloudSave: async (_, __, revision) => revision + 1,
      });
    });
    await page.click('#btn-welcome-start');
    await page.waitForFunction(() => document.getElementById('welcome-popup').style.display === 'none');
    const restored = await page.evaluate(async () => {
      const { save } = window.testGame;
      return { coins: save.data.coins, vessel: save.getUpgradeLevel('boatVessel'), quality: save.data.settings.graphicsQuality };
    });
    assert.deepEqual(restored, { coins: 123456, vessel: 8, quality: 'low' });
    assert.deepEqual([...new Set(errors)], []);
    console.log(`PASS returning captain ${width}px: online-save fixture, 7 real realm transitions, 9 vessels, visible boat pixels, battery saver, background pause, reload, preserved coins`);
    await page.close();
  }
} finally { await browser.close(); }
