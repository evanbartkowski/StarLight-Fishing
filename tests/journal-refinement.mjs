import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

await mkdir('.qa', { recursive: true });
const browser = await chromium.launch({ channel: process.env.GAME_BROWSER_CHANNEL || 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 1000 }, serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(/googleapis\.com|cloudfunctions\.net/, route => route.abort());
  await page.route('**/src/main.js*', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: await response.text() + '\nwindow.journalRefinementQA={save,uiManager,accountManager,gameLoop,leaderboardManager};' });
  });
  await page.goto(process.env.GAME_TEST_URL || 'http://127.0.0.1:5173/');
  await page.waitForFunction(() => window.journalRefinementQA);
  await page.click('#btn-guest-start');
  await page.waitForFunction(() => document.getElementById('welcome-popup').style.display === 'none');
  await page.evaluate(() => {
    const { save, uiManager, accountManager, gameLoop, leaderboardManager } = window.journalRefinementQA;
    gameLoop.stop();
    uiManager.closeModal();
    save.data.settings.hasSeenTutorial = true;
    accountManager.isGuest = () => false;
    accountManager.getCurrentUser = () => 'MoonlitCaptain';
    uiManager.startScoreboardUpdates = () => {};
    window.rankingReads = [];
    leaderboardManager.getBoard = async (_save, mode) => {
      window.rankingReads.push(mode);
      return { online: true, entries: ['CoralVoyager', 'MoonlitCaptain', 'SilverWake'].map((username, i) => ({
        username, level: 40 - i * 5, xp: 10, coins: 54000 - i * 1000, totalGoldEarned: 80000,
        totalFishCaught: 800 - i, maxDepthReached: 900 - i, createdAt: 1700000000000 + i, isCurrent: i === 1,
      })) };
    };
    uiManager.openJournal('scoreboard');
  });
  await page.locator('.scoreboard-user-banner').waitFor();
  await page.waitForFunction(() => getComputedStyle(document.getElementById('modal-overlay')).opacity === '1');

  for (const width of [1366, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect();
      const middle = rect => (rect.left + rect.right) / 2;
      for (const [child, parent] of [['#modal-title', '.modal-header'], ['.scoreboard-title', '.scoreboard-header-card']]) {
        if (Math.abs(middle(box(child)) - middle(box(parent))) > 2) throw Error(`${child} is not centered`);
      }
      const controls = [...document.querySelectorAll('.scoreboard-header-actions button')].map(node => node.getBoundingClientRect());
      for (const dimension of ['height', 'width']) {
        if (Math.max(...controls.map(rect => rect[dimension])) - Math.min(...controls.map(rect => rect[dimension])) > 2) throw Error(`Unequal ranking control ${dimension}`);
      }
      const root = document.querySelector('.scoreboard-container');
      if (root.scrollWidth > root.clientWidth + 1) throw Error('Scoreboard escapes the dialog');
      if (/\p{Extended_Pictographic}/u.test(root.textContent)) throw Error('Scoreboard still contains emoji');
    });
    await page.screenshot({ path: `.qa/journal-rankings-${width}.png` });
  }

  // Refresh shares the filter styling but must never run a second, empty sort handler.
  for (const mode of ['money', 'derby', 'level']) {
    await page.click(`[data-sort="${mode}"]`);
    await page.locator(`[data-sort="${mode}"].active`).waitFor();
    const before = await page.evaluate(() => window.rankingReads.length);
    await page.click('#btn-scoreboard-refresh');
    await page.waitForFunction(before => window.rankingReads.length > before, before);
    assert.deepEqual(await page.evaluate(before => window.rankingReads.slice(before), before), [mode], 'one refresh, preserving the selected ranking');
    await page.locator(`[data-sort="${mode}"].active`).waitFor();
  }

  for (const complete of [false, true]) {
    await page.evaluate(async complete => {
      const { save, uiManager } = window.journalRefinementQA;
      const { CAVE_JOURNAL_PAGES } = await import('/functions/shared/CavernCatalog.js');
      save.data.caverns = { masteredRealms: complete ? [1, 2, 3, 4, 5, 6, 7] : [], journalPages: complete ? CAVE_JOURNAL_PAGES.map(page => page.id) : [], completed: complete };
      uiManager.openJournal('fieldlog');
    }, complete);
    await page.click('[data-zone="caverns"]');
    for (const width of [1366, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.evaluate(() => {
        const guide = document.querySelector('.cavern-guide');
        if (guide.scrollWidth > guide.clientWidth + 1) throw Error('Cavern guide escapes the dialog');
        for (const heading of guide.querySelectorAll('.cavern-intro h3,.cavern-section-title')) if (getComputedStyle(heading).textAlign !== 'center') throw Error('Cavern heading is not centered');
        if (/\p{Extended_Pictographic}/u.test(guide.textContent)) throw Error('Cavern guide still contains emoji');
      });
      await page.locator('.cavern-section-title').first().scrollIntoViewIfNeeded();
      await page.screenshot({ path: `.qa/journal-caverns-${complete ? 'mastered' : 'locked'}-${width}.png` });
    }
  }
  await page.evaluate(() => window.journalRefinementQA.uiManager.openModal('Settings', '<p>Another dialog</p>'));
  assert.equal(await page.locator('.journal-centered-dialog').count(), 0, 'journal alignment stays scoped to its dialog');
  assert.deepEqual(errors, []);
  console.log('PASS journal alignment at 1366/390/320px, matching filter controls, all sorts and single refresh, mastered/locked cave artwork, and scoped dialog layout');
} finally {
  await browser.close();
}
