import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const base = process.env.GAME_TEST_URL || 'http://127.0.0.1:5173/';
const guideRoutes = [
  '/overview.html',
  '/beginner-guide.html',
  '/realms.html',
  '/encyclopedia.html',
  '/aquarium-guide.html',
  '/updates.html',
];

const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  for (const javascriptEnabled of [false, true]) {
    for (const width of [320, 390, 1366]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        javaScriptEnabled: javascriptEnabled,
        serviceWorkers: 'block',
      });
      await page.route(/googleapis\.com|cloudfunctions\.net/, r => r.abort());
      const res = await page.goto(base);
      assert.equal(res.status(), 200, `home status ${width}px JS=${javascriptEnabled}`);
      if (javascriptEnabled) await page.waitForSelector('#game-hud');

      const schema = await page.locator('script[type="application/ld+json"]').textContent();
      const graph = JSON.parse(schema)['@graph'];
      assert.ok(graph.some(x => x['@type'] === 'Organization'), 'publisher has a stable Organization entity');
      assert.ok(!schema.includes('aggregateRating'), 'ratings require real published evidence');
      assert.equal(await page.locator('h1').count(), 1, 'one clear brand heading');
      assert.equal(await page.locator('#seo-game-hub,.game-guide-links,.seo-sr-content').count(), 0, 'start screen has no cluttered hub or hidden SEO text');
      assert.equal(await page.locator('.welcome-creator').textContent(), 'created by: Evan Bartkowski');

      const navLinks = page.locator('nav.welcome-library-nav a');
      assert.equal(await navLinks.count(), guideRoutes.length, 'start screen exposes unobtrusive links to all 6 static guide pages');
      const hrefs = await navLinks.evaluateAll(nodes => nodes.map(n => n.getAttribute('href')));
      assert.deepEqual(hrefs, guideRoutes);
      assert.ok(await page.locator('#btn-guest-start').isVisible(), 'instant guest play stays visible');
      assert.equal(await page.locator('body').evaluate(n => n.scrollWidth <= innerWidth), true, 'no horizontal page overflow');
      if (!javascriptEnabled) assert.equal(await page.locator('#loading-screen').isVisible(), false, 'no-JS readers can access the start screen');

      await page.screenshot({ path: `.qa/start-restored-${javascriptEnabled ? 'js' : 'nojs'}-${width}.png` });
      console.log(`PASS start screen, schema, unobtrusive nav and responsive layout: ${width}px, JS=${javascriptEnabled}`);
      await page.close();
    }
  }

  // Verify every static guide page renders cleanly, has unique metadata, valid JSON-LD, working links/assets, and no overflow.
  const titles = new Set();
  const descriptions = new Set();
  for (const route of guideRoutes) {
    for (const width of [390, 1366]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, serviceWorkers: 'block' });
      const pageErrors = [];
      const failedAssets = [];
      page.on('pageerror', err => pageErrors.push(err.message));
      page.on('response', r => {
        if (r.url().startsWith(new URL('/', base).origin) && r.status() >= 400) {
          failedAssets.push(`${r.status()} ${r.url()}`);
        }
      });

      const response = await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200, `${route} must respond HTTP 200`);
      const title = await page.title();
      const desc = await page.locator('meta[name="description"]').getAttribute('content');
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      const robots = await page.locator('meta[name="robots"]').getAttribute('content');

      assert.equal(canonical, `https://starlightfishing.com${route}`, `${route} canonical URL must self-reference`);
      assert.match(robots || '', /^index,\s*follow/, `${route} must allow indexing`);
      assert.equal(await page.locator('h1').count(), 1, `${route} needs exactly one h1`);
      assert.ok(await page.locator('header.sg-topbar a[href="/"]').first().isVisible(), `${route} has homepage play link`);
      assert.equal(await page.locator('body').evaluate(n => n.scrollWidth <= innerWidth), true, `${route} no horizontal overflow at ${width}px`);

      if (width === 1366) {
        assert.ok(title && !titles.has(title), `${route} unique title`);
        assert.ok(desc && desc.length >= 60 && !descriptions.has(desc), `${route} unique meaningful description`);
        titles.add(title);
        descriptions.add(desc);

        const schemaText = await page.locator('script[type="application/ld+json"]').textContent();
        const schema = JSON.parse(schemaText);
        assert.ok(!schemaText.includes('aggregateRating'), `${route} has no fabricated ratings`);
        assert.ok(schema['@graph'].some(n => n['@type'] === 'BreadcrumbList'), `${route} has BreadcrumbList JSON-LD`);
        await page.screenshot({ path: `.qa/guide-${route.replace(/\W+/g, '_')}.png` });
      }

      assert.deepEqual(failedAssets, [], `${route} zero broken assets`);
      assert.deepEqual(pageErrors, [], `${route} zero runtime errors`);
      await page.close();
    }
    console.log(`PASS guide page: ${route} (200 OK, unique meta, self-canonical, JSON-LD, zero errors, 390/1366px responsive)`);
  }
} finally {
  await browser.close();
}
