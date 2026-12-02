// Compare HEAD's source with the working tree using production builds and the
// same seeded maximum-upgrade save. All browser state is temporary and offline.
import { build, preview } from 'vite';
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

globalThis.localStorage = { getItem: () => null };
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { UPGRADE_DEFINITIONS } = await import('../src/data/UpgradesData.js');
const save = new SaveSystem();
save.data.settings.hasSeenTutorial = true;
save.data.worldTime = 60;
save.data.level = 80; save.data.currentSea = 7;
save.data.pets = { cat: true, pelican: true, dolphin: true, shark: true };
for (const [key, definition] of Object.entries(UPGRADE_DEFINITIONS)) save.data.upgrades[key] = definition.tiers.length - 1;
const root = resolve('.').replaceAll('\\', '/');
await mkdir('.qa', { recursive: true });
await build({
  logLevel: 'error',
  plugins: [{
    name: 'benchmark-head-source', enforce: 'pre',
    load(id) {
      const path = id.split('?')[0].replaceAll('\\', '/');
      if (path.startsWith(`${root}/src/`) && path.endsWith('.js')) {
        return execFileSync('git', ['show', `HEAD:${path.slice(root.length + 1)}`], { encoding: 'utf8' });
      }
    },
  }],
  build: { outDir: '.qa/baseline-dist', copyPublicDir: false },
});
// Serve identical public assets from the workspace without duplicating music.
const assetPlugin = {
  name: 'benchmark-assets',
  configurePreviewServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const url = request.url?.split('?')[0] || '';
      if (!/^\/(sprites|music)\/[a-z\d_.\/-]+$/i.test(url) || url.includes('..')) return next();
      const { createReadStream, existsSync } = await import('node:fs');
      const file = resolve('public', `.${url}`);
      if (!existsSync(file)) return next();
      response.setHeader('Content-Type', url.endsWith('.mp3') ? 'audio/mpeg' : 'application/octet-stream');
      createReadStream(file).pipe(response);
    });
  },
};
const baseline = await preview({ plugins: [assetPlugin], build: { outDir: '.qa/baseline-dist' }, preview: { host: '127.0.0.1', port: 5176, strictPort: true } });
const current = await preview({ preview: { host: '127.0.0.1', port: 5175, strictPort: true } });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const results = [];
try {
  for (const mode of ['baseline', 'auto', 'low']) {
    for (let run = 0; run < 3; run++) {
      const page = await browser.newPage({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 2 });
      await page.addInitScript(({ snapshot, mode }) => {
        let seed = 1234;
        Math.random = () => { seed = Math.imul(seed, 1664525) + 1013904223 | 0; return (seed >>> 0) / 4294967296; };
        snapshot.settings.graphicsQuality = mode;
        localStorage.setItem('seven_seas_fishing_save_v2', JSON.stringify(snapshot));
        window.drawTimes = [];
        const original = CanvasRenderingContext2D.prototype.resetTransform;
        CanvasRenderingContext2D.prototype.resetTransform = function (...args) {
          if (this.canvas.id === 'game-canvas') window.drawTimes.push(performance.now());
          return original.apply(this, args);
        };
      }, { snapshot: save.data, mode });
      await page.route(/googleapis\.com|cloudfunctions\.net|identitytoolkit|securetoken/, route => route.abort());
      const client = await page.context().newCDPSession(page);
      await client.send('Performance.enable');
      await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await page.goto(`http://127.0.0.1:${mode === 'baseline' ? 5176 : 5175}/`);
      await page.click('#btn-guest-start');
      await page.waitForFunction(() => document.getElementById('welcome-popup').style.display === 'none');
      await page.waitForTimeout(500);
      const before = Object.fromEntries((await client.send('Performance.getMetrics')).metrics.map(item => [item.name, item.value]));
      await page.evaluate(() => { window.drawTimes = []; });
      await page.waitForTimeout(2500);
      const after = Object.fromEntries((await client.send('Performance.getMetrics')).metrics.map(item => [item.name, item.value]));
      const frame = await page.evaluate(() => {
        const times = window.drawTimes;
        const gaps = times.slice(1).map((time, index) => time - times[index]).sort((a, b) => a - b);
        const canvas = document.getElementById('game-canvas');
        return { frames: times.length, p95FrameMs: gaps[Math.floor(gaps.length * .95)], pixels: canvas.width * canvas.height };
      });
      const seconds = after.Timestamp - before.Timestamp;
      results.push({ mode, run: run + 1, ...frame, fps: frame.frames / seconds,
        scriptMsPerSecond: (after.ScriptDuration - before.ScriptDuration) * 1000 / seconds });
      await page.close();
    }
    console.log(mode, JSON.stringify(results.filter(result => result.mode === mode)));
  }
  await writeFile('.qa/performance-results.json', JSON.stringify({ viewport: '2560x1440 at DPR 2', cpuThrottle: 4, build: 'production', results }, null, 2));
} finally {
  await browser.close();
  await Promise.all([new Promise(resolve => baseline.httpServer.close(resolve)), new Promise(resolve => current.httpServer.close(resolve))]);
}
