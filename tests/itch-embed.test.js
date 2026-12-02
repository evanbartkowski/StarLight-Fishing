import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { ITCH_LIMITS, rewriteItchText } from '../scripts/itch-paths.mjs';

test('itch path rewrite keeps nested hosting and the official site intact', () => {
  const input = [
    "const track = '/sprites/seamusic.mp3';",
    "const disco = '/music/tokyorifft-celestial-disco-324443-[AudioTrimmer.com].mp3';",
    'const portrait = `/art/npcs/${id}.webp`;',
    '<img src="/art/opening/dreaming-sea.webp">',
    '<link rel="stylesheet" href="/site.css?v=guides-1" />',
    '<a href="/overview.html">Overview</a>',
    "url('/fonts/outfit-latin-variable.woff2')",
    'url(/fonts/outfit-latin-variable.woff2)',
    '<a href="https://starlightfishing.com/">Home</a>',
    '"image": "https://starlightfishing.com/starlight-fishing-social.jpg"',
  ].join('\n');
  const output = rewriteItchText(input);
  assert.match(output, /'\.\/sprites\/seamusic\.mp3'/);
  assert.match(output, /'\.\/music\/tokyorifft-celestial-disco-324443-\[AudioTrimmer\.com\]\.mp3'/);
  assert.match(output, /`\.\/art\/npcs\/\$\{id\}\.webp`/);
  assert.match(output, /src="\.\/art\/opening\/dreaming-sea\.webp"/);
  assert.match(output, /href="\.\/site\.css\?v=guides-1"/);
  assert.match(output, /href="https:\/\/starlightfishing\.com\/overview\.html"/);
  assert.match(output, /url\('\.\/fonts\/outfit-latin-variable\.woff2'\)/);
  assert.match(output, /url\(\.\/fonts\/outfit-latin-variable\.woff2\)/);
  assert.match(output, /href="https:\/\/starlightfishing\.com\/"/);
  assert.doesNotMatch(output, /(['"`])\/(?:music|sprites|art|fonts)\//);
});

test('production hosting still builds and deploys the website, not the itch package', async () => {
  const pkg = JSON.parse(await readFile('package.json', 'utf8'));
  const firebase = JSON.parse(await readFile('firebase.json', 'utf8'));
  const config = await readFile('vite.config.js', 'utf8');
  assert.equal(pkg.scripts.build, 'vite build && npm run favicon:check');
  assert.equal(pkg.scripts['build:itch'], 'vite build --mode itch && node scripts/itch-postbuild.mjs');
  assert.equal(pkg.scripts['package:itch'], 'npm run build:itch && node scripts/package-itch.mjs');
  assert.equal(firebase.hosting.public, 'dist');
  assert.deepEqual(firebase.hosting.predeploy, ['npm run build']);
  assert.match(config, /if \(mode !== 'itch'\) return site;/);
  assert.match(config, /outDir: 'dist-itch'/);
  assert.equal(ITCH_LIMITS.maxFiles, 1000);
  assert.equal(ITCH_LIMITS.maxExtractedBytes, 500 * 1024 * 1024);
  assert.equal(ITCH_LIMITS.maxFileBytes, 200 * 1024 * 1024);
  assert.equal(ITCH_LIMITS.maxPathLength, 240);
});
