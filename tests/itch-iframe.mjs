import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const root = path.resolve('dist-itch');
const nested = '/html/12345/';
const apiKey = 'AIzaSyAshP_PJhPYe_8Ug6eDRV_gUDw0LdEQ8bU';
const requests = [];

function contentType(file) {
  const ext = path.extname(file).toLowerCase();
  return {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.mp3': 'audio/mpeg',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.woff2': 'font/woff2',
  }[ext] || 'application/octet-stream';
}

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server.address().port));
  });
}

function staticServer(prefix) {
  return createServer(async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    requests.push(url.pathname);
    if (!url.pathname.startsWith(prefix)) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('missing');
      return;
    }
    const relative = decodeURIComponent(url.pathname.slice(prefix.length));
    const file = path.join(root, relative);
    if (!file.startsWith(root)) {
      res.writeHead(403);
      res.end('forbidden');
      return;
    }
    try {
      const info = await stat(file);
      if (!info.isFile()) throw new Error('not a file');
      res.writeHead(200, { 'content-type': contentType(file), 'cache-control': 'no-store' });
      createReadStream(file).pipe(res);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('missing');
    }
  });
}

const game = staticServer(nested);
const gamePortActual = await listen(game);
assert.equal(gamePortActual > 0, true);
const parent = createServer((req, res) => {
  const src = `http://127.0.0.1:${gamePortActual}${nested}index.html`;
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html><html><body style="margin:0"><iframe title="Starlight Fishing" src="${src}" allow="fullscreen; autoplay" style="width:100vw;height:100vh;border:0"></iframe></body></html>`);
});
const parentPortActual = await listen(parent);

const browser = await chromium.launch({ channel: process.env.GAME_BROWSER_CHANNEL || 'msedge', headless: true });
const errors = [];
try {
  const direct = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const directFailed = [];
  direct.on('pageerror', error => errors.push(error.message));
  direct.on('requestfailed', request => directFailed.push(request.url()));
  await direct.goto(`http://127.0.0.1:${gamePortActual}${nested}index.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await direct.waitForSelector('#game-canvas', { timeout: 60000 });
  await direct.waitForSelector('#starlight-official', { timeout: 10000 });
  const directLink = await direct.locator('#starlight-official').getAttribute('href');
  assert.equal(directLink, 'https://starlightfishing.com/');
  assert.equal(directFailed.filter(url => url.includes('/sw.js')).length, 0);

  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await context.newPage();
  const frameErrors = [];
  page.on('pageerror', error => errors.push(`parent ${error.message}`));
  page.on('frameattached', frame => frame.on('pageerror', error => frameErrors.push(error.message)));
  await page.goto(`http://127.0.0.1:${parentPortActual}/`, { waitUntil: 'domcontentloaded' });
  const frame = page.frameLocator('iframe');
  await frame.locator('#game-canvas').waitFor({ timeout: 60000 });
  const gameFrame = page.frames().find(item => item.url().includes('/html/12345/'));
  assert.ok(gameFrame, 'iframe did not load the nested game');
  const probe = await gameFrame.evaluate(async key => {
    window.__keys = [];
    window.__touches = 0;
    window.addEventListener('keydown', event => window.__keys.push(event.key));
    window.addEventListener('touchstart', () => { window.__touches += 1; }, { passive: true });
    const storageKey = '__itch_iframe_probe__';
    localStorage.setItem(storageKey, 'kept');
    const stored = localStorage.getItem(storageKey);
    localStorage.removeItem(storageKey);
    let auth = { hasToken: false };
    try {
      const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${key}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'itch-probe@example.com', password: 'not-a-real-password', returnSecureToken: true }),
      });
      const data = await response.json();
      auth = { status: response.status, message: data.error?.message || null, hasToken: !!data.idToken };
    } catch (error) {
      auth = { hasToken: false, message: error.message };
    }
    const fullscreen = await (async () => {
      try {
        await document.getElementById('game-canvas').requestFullscreen();
        const entered = document.fullscreenElement != null;
        if (entered) await document.exitFullscreen();
        return { entered, denied: false };
      } catch (error) {
        return { entered: false, denied: true, name: error.name };
      }
    })();
    return {
      stored,
      storageMode: window.__STARLIGHT_STORAGE__,
      itch: window.__STARLIGHT_ITCH__ === true,
      controller: !!navigator.serviceWorker?.controller,
      auth,
      fullscreen,
      link: document.getElementById('starlight-official')?.getAttribute('href'),
    };
  }, apiKey);
  assert.equal(probe.itch, true);
  assert.equal(probe.stored, 'kept');
  assert.equal(probe.controller, false);
  assert.equal(probe.auth.hasToken, false);
  assert.equal(probe.link, 'https://starlightfishing.com/');
  assert.equal(probe.fullscreen.denied || probe.fullscreen.entered, true);

  await frame.locator('#auth-login-user').fill('itchprobe');
  await frame.locator('#auth-login-pass').fill('probe');
  await frame.locator('#btn-auth-login').click();
  await frame.locator('#auth-login-feedback').filter({ hasText: 'starlightfishing.com' }).waitFor({ timeout: 15000 });
  const feedback = await frame.locator('#auth-login-feedback').innerText();
  assert.match(feedback, /starlightfishing\.com/);
  assert.equal(page.url().startsWith(`http://127.0.0.1:${parentPortActual}`), true);

  await frame.locator('#btn-guest-start').press('ArrowLeft');
  await frame.locator('#game-canvas').press(' ', { force: true });
  await frame.locator('#btn-guest-start').tap();
  const input = await gameFrame.evaluate(() => ({ keys: window.__keys, touches: window.__touches }));
  assert.ok(input.touches > 0, 'touch did not reach the iframe');
  assert.ok(input.keys.includes('ArrowLeft') && input.keys.includes(' '), `keyboard did not reach the iframe: ${input.keys.join(',')}`);

  const audioSrc = await gameFrame.evaluate(() => new Promise((resolve, reject) => {
    const audio = new Audio('./sprites/bubble.mp3');
    const timer = setTimeout(() => reject(new Error('audio timed out')), 20000);
    audio.addEventListener('loadeddata', () => { clearTimeout(timer); resolve(audio.currentSrc); }, { once: true });
    audio.addEventListener('error', () => { clearTimeout(timer); reject(new Error('audio failed')); }, { once: true });
    audio.load();
  }));
  assert.match(audioSrc, /\/html\/12345\/sprites\/bubble\.mp3$/);

  const box = await frame.locator('#starlight-official').boundingBox();
  const canvas = await frame.locator('#game-canvas').boundingBox();
  assert.ok(box && canvas && canvas.width >= 300, 'mobile canvas did not fill the iframe');
  const coversCenter = box.x < canvas.width / 2 && box.x + box.width > canvas.width / 2 && box.y < canvas.height / 2 && box.y + box.height > canvas.height / 2;
  assert.equal(coversCenter, false, 'official link covers the play area');
  assert.deepEqual(frameErrors, []);
  await context.close();
  await direct.close();
} finally {
  await browser.close();
  game.close();
  parent.close();
}

const rootMisses = requests.filter(pathname => /^\/(music|sprites|art|fonts|videos|sw\.js|assets)\b/.test(pathname));
assert.deepEqual(rootMisses, [], `root-absolute requests: ${rootMisses.join(', ')}`);
assert.ok(requests.some(pathname => pathname.startsWith(`${nested}assets/`)), 'bundled assets were not requested from the nested directory');
assert.equal(requests.includes('/sw.js') || requests.includes(`${nested}sw.js`), false);
assert.deepEqual(errors, []);

const projectConfig = await fetch(`https://www.googleapis.com/identitytoolkit/v3/relyingparty/getProjectConfig?key=${apiKey}`);
const project = await projectConfig.json();
const domains = project.authorizedDomains || [];
if (projectConfig.ok && domains.length) {
  assert.equal(domains.some(domain => /itch\.(io|zone)$/i.test(domain)), false, `itch.io is an authorized Firebase domain: ${domains.join(', ')}`);
}

const itchAuth = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    origin: 'https://html-classic.itch.zone',
    referer: 'https://html-classic.itch.zone/html/1/index.html',
  },
  body: JSON.stringify({ email: 'itch-probe@example.com', password: 'not-a-real-password', returnSecureToken: true }),
});
const itchAuthBody = await itchAuth.json();
assert.equal(!!itchAuthBody.idToken, false, 'Firebase issued a token to the itch.io origin');
assert.notEqual(itchAuth.ok, true);

const bundled = [];
for (const name of await readdir(path.join(root, 'assets'))) {
  if (/^(GemWalletFirebase|CloudAccounts|index)-.*\.js$/.test(name)) bundled.push(await readFile(path.join(root, 'assets', name), 'utf8'));
}
const bundle = bundled.join('\n');
assert.match(bundle, /itch\/official-site/);
assert.match(bundle, /https:\/\/starlightfishing\.com\//);

const site = await fetch('https://starlightfishing.com/', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
const siteFrame = `${site.headers.get('x-frame-options') || ''} ${site.headers.get('content-security-policy') || ''}`;
assert.match(siteFrame, /SAMEORIGIN/);
assert.match(siteFrame, /frame-ancestors 'self'/);

const stripe = await fetch('https://checkout.stripe.com/c/pay/cs_test_invalid', { redirect: 'follow', signal: AbortSignal.timeout(20000) });
const frameHeader = `${stripe.headers.get('x-frame-options') || ''} ${stripe.headers.get('content-security-policy') || ''}`.toLowerCase();
const stripeRefusesFrame = /deny|sameorigin|frame-ancestors/.test(frameHeader);
console.log(`itch iframe ok; firebase=${itchAuthBody.error?.message || itchAuth.status}; stripe status=${stripe.status}; frame refused=${stripeRefusesFrame}`);
