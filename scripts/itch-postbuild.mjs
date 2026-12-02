import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ITCH_LIMITS, OFFICIAL_SITE, rewriteItchText } from './itch-paths.mjs';

const root = path.resolve('dist-itch');
const TEXT = new Set(['.html', '.css', '.js', '.svg', '.webmanifest', '.json', '.txt']);
const EXCLUDE = new Set([
  'sw.js',
  '404.html',
  'overview.html',
  'beginner-guide.html',
  'realms.html',
  'encyclopedia.html',
  'aquarium-guide.html',
  'updates.html',
  'guides.css',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
]);

const bootstrap = `<script>
(function () {
  window.__STARLIGHT_ITCH__ = true;
  var gameKeys = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, ' ': 1, Spacebar: 1, a: 1, d: 1, A: 1, D: 1, f: 1, F: 1 };
  var focusGame = function () {
    try { window.focus(); } catch (e) {}
    var canvas = document.getElementById('game-canvas');
    if (canvas) {
      canvas.tabIndex = 0;
      try { canvas.focus({ preventScroll: true }); } catch (err) {}
    }
  };
  window.addEventListener('pointerdown', focusGame, true);
  window.addEventListener('touchstart', focusGame, { capture: true, passive: true });
  window.addEventListener('keydown', function (event) {
    var tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (event.target && event.target.isContentEditable)) return;
    if (gameKeys[event.key]) event.preventDefault();
  }, true);
  var storage = 'local';
  try {
    var probe = '__starlight_itch_probe__';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
  } catch (e) {
    storage = 'memory';
    var mem = Object.create(null);
    var fake = {
      getItem: function (key) { return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null; },
      setItem: function (key, value) { mem[key] = String(value); },
      removeItem: function (key) { delete mem[key]; },
      clear: function () { mem = Object.create(null); },
      key: function (index) { return Object.keys(mem)[index] || null; },
      get length() { return Object.keys(mem).length; }
    };
    try { Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { return fake; } }); } catch (err) {}
  }
  window.__STARLIGHT_STORAGE__ = storage;
  document.addEventListener('DOMContentLoaded', function () {
    if (storage === 'memory') {
      var note = document.getElementById('itch-storage-note');
      if (note) note.hidden = false;
    }
  });
  if (navigator.serviceWorker) {
    var blocked = function () { return Promise.reject(new Error('Service workers are disabled in the itch.io build.')); };
    try {
      navigator.serviceWorker.register = blocked;
      navigator.serviceWorker.getRegistration = function () { return Promise.resolve(undefined); };
      navigator.serviceWorker.getRegistrations = function () { return Promise.resolve([]); };
    } catch (e) {}
  }
})();
</script>`;

const linkStyle = `<style id="itch-official-style">
#starlight-official{position:fixed;left:12px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:80;max-width:46vw;padding:6px 10px;border-radius:999px;background:rgba(3,7,18,.72);color:#e0f2fe;border:1px solid rgba(56,189,248,.45);font:600 12px/1.2 Outfit,system-ui,sans-serif;text-decoration:none}
#starlight-official:hover,#starlight-official:focus-visible{background:rgba(15,23,42,.92);outline:2px solid #7dd3fc}
#itch-storage-note{position:fixed;left:12px;right:12px;bottom:calc(42px + env(safe-area-inset-bottom));z-index:80;margin:0;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,.92);color:#fde68a;font:13px/1.4 Outfit,system-ui,sans-serif}
.itch-cloud-note{margin:0;color:#94a3b8;font-size:.78rem;line-height:1.45}
.itch-cloud-note a{color:#7dd3fc}
html,body,#game-canvas{touch-action:none}
</style>`;

const officialLink = `<a id="starlight-official" href="${OFFICIAL_SITE}" target="_blank" rel="noopener noreferrer">Play on starlightfishing.com</a><p id="itch-storage-note" hidden>This embed cannot store progress. Continue at <a href="${OFFICIAL_SITE}">starlightfishing.com</a>.</p>`;

function excluded(relative) {
  const base = path.basename(relative);
  if (EXCLUDE.has(base) || base.endsWith('.map') || base.endsWith('.md')) return true;
  return /(^|[\\/])(\.env|credentials|service-account|serviceAccount)/i.test(relative);
}

async function walk(directory, files = []) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(target, files);
    else files.push(target);
  }
  return files;
}

function prepareHtml(html) {
  let out = rewriteItchText(html);
  out = out.replace(/\s*<link rel="manifest"[^>]*>\s*/i, '\n');
  out = out.replace(/ crossorigin(?:="[^"]*")?/g, '');
  out = out.replace(
    /<meta name="robots" content="[^"]*"\s*\/?>/i,
    '<meta name="robots" content="noindex, nofollow" />',
  );
  if (!out.includes('__STARLIGHT_ITCH__')) {
    const moduleAt = out.indexOf('<script type="module"');
    if (moduleAt < 0) throw new Error('itch index.html has no module script.');
    out = `${out.slice(0, moduleAt)}${bootstrap}${out.slice(moduleAt)}`;
  }
  if (!out.includes('id="starlight-official"')) {
    out = out.replace('</body>', `${linkStyle}${officialLink}</body>`);
  }
  if (!out.includes('itch-cloud-note')) {
    out = out.replace(
      '<div class="welcome-creator">created by: Evan Bartkowski</div>',
      `<div class="welcome-creator">created by: Evan Bartkowski</div><p class="itch-cloud-note">Guest play, catches, and the aquarium save in this browser. Accounts, cloud saves, and purchases stay on <a href="${OFFICIAL_SITE}" target="_blank" rel="noopener noreferrer">starlightfishing.com</a>.</p>`,
    );
  }
  return out;
}

const files = await walk(root);
let removed = 0;
for (const file of files) {
  const relative = path.relative(root, file);
  if (!excluded(relative)) continue;
  await rm(file, { force: true });
  removed += 1;
}

const remaining = await walk(root);
let bytes = 0;
const problems = [];
for (const file of remaining) {
  const relative = path.relative(root, file).split(path.sep).join('/');
  const info = await stat(file);
  bytes += info.size;
  if (relative.length > ITCH_LIMITS.maxPathLength) problems.push(`path ${relative.length} > ${ITCH_LIMITS.maxPathLength}: ${relative}`);
  if (info.size > ITCH_LIMITS.maxFileBytes) problems.push(`file ${info.size} > ${ITCH_LIMITS.maxFileBytes}: ${relative}`);
  if (TEXT.has(path.extname(file).toLowerCase()) || path.basename(file) === 'sw.js') {
    const original = await readFile(file, 'utf8');
    const next = path.basename(file) === 'index.html' ? prepareHtml(original) : rewriteItchText(original);
    if (next !== original) await writeFile(file, next);
    if (/(['"`])\/(?:music|sprites|art|fonts|videos)\//.test(next)) problems.push(`root-absolute asset remains in ${relative}`);
    if (/url\(\s*['"]?\//.test(next)) problems.push(`root-absolute CSS url remains in ${relative}`);
    if (/BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY|private_key"\s*:/.test(next)) problems.push(`credential material in ${relative}`);
  }
}

const index = await readFile(path.join(root, 'index.html'), 'utf8');
if (!index.includes('id="starlight-official"')) problems.push('official site link missing');
if (!index.includes('__STARLIGHT_ITCH__')) problems.push('itch bootstrap missing');
if (index.includes('/sw.js')) problems.push('service worker registration remains');
if (/src="\/assets\//.test(index)) problems.push('bundled assets are still root-absolute');
if (remaining.length > ITCH_LIMITS.maxFiles) problems.push(`file count ${remaining.length} > ${ITCH_LIMITS.maxFiles}`);
if (bytes > ITCH_LIMITS.maxExtractedBytes) problems.push(`extracted ${bytes} > ${ITCH_LIMITS.maxExtractedBytes}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const report = {
  files: remaining.length,
  bytes,
  removed,
  limits: ITCH_LIMITS,
  officialSite: OFFICIAL_SITE,
};
await mkdir('.qa', { recursive: true });
await writeFile(path.join('.qa', 'itch-build.json'), `${JSON.stringify(report, null, 2)}\n`);
console.log(`itch build: ${report.files} files, ${(bytes / 1048576).toFixed(1)} MB, removed ${removed} website-only files`);
