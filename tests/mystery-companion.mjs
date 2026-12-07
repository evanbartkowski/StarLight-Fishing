import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
await mkdir('.qa', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  for (const width of [1280, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: width === 320 ? 'reduce' : 'no-preference' });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (/Fatal boat|Error in .*render|Error in render/.test(message.text())) errors.push(message.text()); });
    await page.route(/googleapis\.com|cloudfunctions\.net/, route => route.abort());
    await page.route('**/src/main.js*', async route => { const response = await route.fetch(); await route.fulfill({ response, body: `${await response.text()}\nwindow.bondTest={save,uiManager,hook,oceanWorld,gameLoop,chatManager,companionSystem,mysteryCompanion,update,render,npcSystem};` }); });
    await page.addInitScript(() => {
      if (!localStorage.getItem('seven_seas_fishing_save_v2')) localStorage.setItem('seven_seas_fishing_save_v2', JSON.stringify({ level: 0, settings: { hasSeenTutorial: true, isMuted: true, hasStartedAdventure: true } }));
    });
    const enter = async () => {
      await page.goto(process.env.GAME_TEST_URL || 'http://127.0.0.1:5173/'); await page.waitForFunction(() => window.bondTest);
      await page.click('#btn-guest-start');
      await page.waitForFunction(() => document.getElementById('welcome-popup').style.display === 'none');
      await page.evaluate(() => { const g = window.bondTest; g.gameLoop.stop(); g.uiManager.closeModal(); g.npcSystem.encounterCooldown = 1e9; });
    };
    const tick = () => page.evaluate(async () => { const g = window.bondTest; g.update(50); g.update(50); g.render(); await new Promise(requestAnimationFrame); g.render(); await new Promise(requestAnimationFrame); g.render(); });
    await enter();
    await page.evaluate(async () => { await window.bondTest.chatManager.sendMessage('/lvl25'); await window.bondTest.companionSystem.refresh(true); });
    await tick(); await page.locator('#companion-surface-button').waitFor({ state: 'visible' });
    await page.screenshot({ path: `.qa/companion-box-${width}.png` });
    await enter();
    await page.evaluate(async () => { const g = window.bondTest; g.gameLoop.stop(); g.uiManager.closeModal(); await g.companionSystem.refresh(true); g.update(16); g.render(); });
    assert.equal(await page.evaluate(() => window.bondTest.save.data.level), 25, 'guest entry must preserve a commanded level across sessions');
    assert.equal(await page.evaluate(() => window.bondTest.companionSystem.phase), 'box', 'unopened box survives reload');
    await page.click('#companion-surface-button');
    await page.locator('#bond-egg-continue').waitFor();
    assert.match(await page.locator('.bond-story').innerText(), /Inside the sealed box rests a mysterious egg/);
    await page.screenshot({ path: `.qa/companion-egg-${width}.png` });
    await page.click('#bond-egg-continue');
    await page.evaluate(async () => { await window.bondTest.chatManager.sendMessage('/lvl35'); await window.bondTest.companionSystem.refresh(true); window.bondTest.update(16); });
    await page.locator('#bond-cinema').waitFor();
    if (width === 1280) {
      await page.screenshot({ path: '.qa/companion-hatching.png' });
      await page.locator('.bond-spinner-stage').waitFor({ state: 'visible' });
      const decoyCount = await page.locator('.bond-spinner-decoy').count();
      assert.ok(decoyCount >= 20, `Expected at least 20 fake decoy cards on the spinner, got ${decoyCount}`);
      await page.screenshot({ path: '.qa/companion-spinner.png' });
      await page.locator('#bond-accept').waitFor({ state: 'visible', timeout: 12000 });
    } else if (width !== 320) await page.click('#bond-skip');
    await page.locator('#bond-accept').waitFor({ state: 'visible' });
    await page.evaluate(async () => { await Promise.all(document.querySelector('.bond-result-art').getAnimations().map(a => a.finished)); });
    await page.screenshot({ path: `.qa/companion-reveal-${width}.png` });
    const winner = await page.evaluate(() => window.bondTest.companionSystem.state.variantId);
    await page.click('#bond-accept');
    await page.evaluate(() => window.bondTest.uiManager.openJournal('crew'));
    await page.locator('#bond-name').fill('Moonbeam'); await page.locator('#bond-name-form button').click();
    await page.waitForFunction(() => window.bondTest.companionSystem.state.name === 'Moonbeam');
    await page.click('#bond-visibility');
    await page.waitForFunction(() => window.bondTest.companionSystem.state.visible === false);
    assert.ok(await page.evaluate(() => Object.keys(window.bondTest.companionSystem.state.bonuses).some(stat => window.bondTest.save.getCompanionBonus(stat) > 0)), 'hidden pet retains its passive');
    await page.screenshot({ path: `.qa/companion-crew-${width}.png` });
    const problems = await page.evaluate(() => {
      const problems = [];
      for (const selector of ['.bond-crew', '#bond-name', '#bond-visibility']) {
        const r = document.querySelector(selector).getBoundingClientRect();
        if (r.x < -1 || r.right > innerWidth + 1) problems.push(`${selector} clipped`);
      }
      if (document.documentElement.scrollWidth > innerWidth) problems.push('horizontal overflow');
      return problems;
    });
    assert.deepEqual(problems, []);
    await enter(); await page.evaluate(async () => { await window.bondTest.companionSystem.refresh(true); });
    assert.deepEqual(await page.evaluate(() => { const s = window.bondTest.companionSystem.state; return [s.variantId, s.name, s.visible, s.revealed]; }), [winner, 'Moonbeam', false, true]);
    for (const level of [25, 35]) await page.evaluate(async level => { await window.bondTest.chatManager.sendMessage(`/lvl${level}`); await window.bondTest.companionSystem.refresh(true); window.bondTest.update(16); }, level);
    assert.equal(await page.evaluate(() => window.bondTest.companionSystem.state.variantId), winner);
    assert.equal(await page.locator('#bond-cinema').count(), 0);
    if (width === 1280) {
      await page.evaluate(async () => {
        const art = await import('/src/rendering/MysteryCompanionArt.js');
        const { COMPANION_VARIANTS } = await import('/functions/shared/CompanionCatalog.js');
        for (const variant of COMPANION_VARIANTS) for (const layer of ['full', 'body', 'limbs']) {
          const image = new Image(); image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(art.companionSVG(variant.id, false, layer))}`;
          await image.decode();
        }
      });
      // A committed claim remains the same when its reveal is closed and reopened.
      await page.evaluate(() => { const g = window.bondTest; g.mysteryCompanion.postponed = false; g.companionSystem.state.revealed = false; g.update(16); });
      await page.locator('#bond-cinema').waitFor(); await page.keyboard.press('Escape');
      await tick(); assert.equal(await page.locator('#modal-overlay').getAttribute('class'), 'modal-overlay-hidden');
      await page.evaluate(() => window.bondTest.mysteryCompanion.open()); await page.click('#bond-skip');
      assert.equal(await page.evaluate(() => window.bondTest.companionSystem.state.variantId), winner);
      await page.click('#bond-accept');
      // A delayed preference save must not reopen a menu the captain has closed.
      await page.evaluate(() => {
        const g = window.bondTest, original = g.companionSystem.act.bind(g.companionSystem);
        g.uiManager.openJournal('crew');
        g.companionSystem.act = async (action, values) => {
          if (action === 'preferences') await new Promise(resolve => { window.releaseBondPreference = resolve; });
          return original(action, values);
        };
        window.restoreBondAction = () => { g.companionSystem.act = original; };
      });
      await page.locator('#bond-name').fill('Moonbeam'); await page.locator('#bond-name-form button').click();
      await page.waitForFunction(() => window.releaseBondPreference); await page.keyboard.press('Escape');
      await page.evaluate(async () => { window.releaseBondPreference(); await new Promise(resolve => setTimeout(resolve, 0)); window.restoreBondAction(); });
      assert.equal(await page.locator('#modal-overlay').getAttribute('class'), 'modal-overlay-hidden');
      // Render every real creature across realms and hull tiers, exercising the canvas path.
      await page.evaluate(async () => {
        const g = window.bondTest;
        const { companionSVG } = await import('/src/rendering/MysteryCompanionArt.js');
        const { COMPANION_VARIANTS, COMPANION_SPECIES } = await import('/functions/shared/CompanionCatalog.js');
        for (const [index, variant] of COMPANION_VARIANTS.entries()) {
          g.companionSystem.state = { ...g.companionSystem.state, phase: 'bonded', variantId: variant.id, visible: true, revealed: true };
          g.save.data.upgrades.boatVessel = index % 9; g.oceanWorld.currentSeaId = index % 7 + 1;
          g.mysteryCompanion.time = index + 16.5; g.render();
          await new Promise(requestAnimationFrame); g.render();
        }
        const roster = document.createElement('section'); roster.id = 'bond-roster-qa';
        roster.style.cssText = 'position:absolute;z-index:10000;top:0;left:0;width:1200px;display:grid;grid-template-columns:repeat(6,1fr);background:#101a2c;color:#e7e4f1;padding:20px;font:12px Georgia;gap:8px';
        roster.innerHTML = COMPANION_VARIANTS.map(v => `<article style="text-align:center;background:#182139;border-radius:12px;padding:8px"><div style="height:130px">${companionSVG(v.id, false).replace('<svg ', '<svg style="height:130px;width:130px" ')}</div><strong>${COMPANION_SPECIES[v.speciesId].name}</strong><p>${v.name}</p></article>`).join('');
        document.body.appendChild(roster);
      });
      await page.locator('#bond-roster-qa').screenshot({ path: '.qa/companion-art-roster.png' });
      await page.evaluate(async () => { document.getElementById('bond-roster-qa').remove(); window.scrollTo(0, 0); await new Promise(requestAnimationFrame); window.bondTest.render(); });
      await page.screenshot({ path: '.qa/companion-world.png' });
    }
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}px: box reload, egg, hatch, spinner, permanent outcome, rename, hidden passive, reload, level-command replay, layout and page errors`);
    await context.close();
  }
} finally { await browser.close(); }
