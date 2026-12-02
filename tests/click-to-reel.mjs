import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const touch = viewport.width < 500;
    const page = await browser.newPage({ viewport, hasTouch: touch });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (['error', 'warning'].includes(message.type()) && /GameLoop|render error|Error in/.test(message.text())) errors.push(message.text());
    });
    await page.route(/googleapis\.com|cloudfunctions\.net|identitytoolkit|securetoken/, route => route.abort());
    // Inspect the real running game without shipping test globals in the app.
    await page.route('**/src/main.js*', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: `${await response.text()}\nwindow.inputGame = { hook, save, oceanWorld, uiManager, state: () => gameState };` });
    });
    await page.goto(process.env.GAME_TEST_URL || 'http://127.0.0.1:5174/');
    await page.waitForFunction(() => window.inputGame);
    await page.evaluate(() => {
      window.inputGame.save.data.settings.hasSeenTutorial = true;
      window.inputGame.save.save();
    });
    await page.click('#btn-guest-start');
    await page.waitForFunction(() => document.getElementById('welcome-popup').style.display === 'none');
    await page.evaluate(() => {
      // Keep random catches/obstacles from ending this input-only dive early.
      for (const group of Object.keys(window.inputGame.oceanWorld.entities)) window.inputGame.oceanWorld.entities[group] = [];
    });
    const point = { x: viewport.width * .15, y: viewport.height * .6 };
    const clickWater = () => touch ? page.touchscreen.tap(point.x, point.y) : page.mouse.click(point.x, point.y);
    await clickWater();
    await page.waitForFunction(() => window.inputGame.hook.state === 'DESCENDING' && window.inputGame.hook.depthMeters > 10);
    assert.equal(await page.evaluate(() => window.inputGame.state()), 'DESCENDING', 'releasing the initial cast must not reel in');

    // A modal must continue to block fishing input.
    await page.evaluate(() => window.inputGame.uiManager.openSettings());
    await page.dispatchEvent('#game-canvas', touch ? 'touchstart' : 'mousedown', {
      clientX: point.x, clientY: point.y, buttons: 1,
      ...(touch ? { touches: [{ identifier: 0, clientX: point.x, clientY: point.y }] } : {}),
    });
    assert.equal(await page.evaluate(() => window.inputGame.hook.state), 'DESCENDING');
    await page.click('#modal-close');
    if (!touch) {
      await page.mouse.move(point.x + 30, point.y);
      assert.equal(await page.evaluate(() => window.inputGame.hook.state), 'DESCENDING', 'moving to steer must not reel in');
    }

    await clickWater();
    const reeling = await page.evaluate(() => ({ state: window.inputGame.hook.state, y: window.inputGame.hook.y }));
    assert.equal(reeling.state, 'REELING', 'a second click/tap must retrieve the hook immediately');
    await clickWater();
    assert.equal(await page.evaluate(() => window.inputGame.hook.state), 'REELING', 'additional clicks must keep reeling');
    await page.waitForFunction(y => window.inputGame.hook.y < y, reeling.y);
    await page.waitForFunction(() => ['CATCH_SUMMARY', 'SURFACE_IDLE'].includes(window.inputGame.state()));
    assert.deepEqual(errors, []);
    console.log(`PASS click to reel ${viewport.width}px: cast release, modal guard, second ${touch ? 'tap' : 'click'}, repeated clicks, hook returns to surface`);
    await page.close();
  }
} finally { await browser.close(); }
