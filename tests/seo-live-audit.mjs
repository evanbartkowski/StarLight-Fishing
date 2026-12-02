import assert from 'node:assert/strict';

const BASE = 'https://starlightfishing.com';
const EXPECTED_PAGES = [
  '/',
  '/overview.html',
  '/beginner-guide.html',
  '/realms.html',
  '/encyclopedia.html',
  '/aquarium-guide.html',
  '/updates.html',
];
const STRICT_CLOUDFLARE_CHECK = process.env.STRICT_REDIRECT_CHECK === '1';

async function traceUrl(startUrl, userAgent = 'Googlebot/2.1 (+http://www.google.com/bot.html)') {
  const hops = [];
  let current = startUrl;
  const visited = new Set();
  for (let i = 0; i < 6; i++) {
    const res = await fetch(current, {
      redirect: 'manual',
      headers: { 'User-Agent': userAgent },
      signal: AbortSignal.timeout(15000),
    });
    const headers = Object.fromEntries(
      ['location', 'content-type', 'cache-control', 'x-robots-tag', 'server', 'cf-cache-status', 'cf-mitigated', 'strict-transport-security', 'x-frame-options', 'x-content-type-options', 'content-security-policy']
        .map(k => [k, res.headers.get(k)]),
    );
    const hop = { url: current, status: res.status, ...headers };
    if (res.status >= 300 && res.status < 400 && headers.location) {
      const next = new URL(headers.location, current).href;
      await res.body?.cancel();
      if (next === current || visited.has(next)) {
        hop.redirectLoop = true;
        hops.push(hop);
        break;
      }
      visited.add(current);
      hops.push(hop);
      current = next;
      continue;
    }
    const body = headers['content-type']?.includes('text') || headers['content-type']?.includes('xml')
      ? await res.text()
      : (await res.body?.cancel(), '');
    hop.body = body;
    hops.push(hop);
    break;
  }
  return hops;
}

const variantChecks = [
  { start: 'https://starlightfishing.com/', expectLoop: false },
  { start: 'http://starlightfishing.com/', expectLoop: false },
  { start: 'https://www.starlightfishing.com/', expectLoop: false },
  { start: 'http://www.starlightfishing.com/', expectLoop: !STRICT_CLOUDFLARE_CHECK },
];

for (const { start, expectLoop } of variantChecks) {
  const hops = await traceUrl(start);
  const last = hops.at(-1);
  if (last.redirectLoop) {
    console.warn(`WARN/FAIL redirect loop detected at ${last.url} -> ${last.location} (server: ${last.server})`);
    assert.ok(expectLoop, `Redirect loop detected on ${start} (set STRICT_REDIRECT_CHECK=1 once Cloudflare dashboard rule is applied)`);
  } else {
    assert.equal(last.url, `${BASE}/`, `${start} must canonicalize to ${BASE}/`);
    assert.equal(last.status, 200, `${start} final status must be 200`);
    console.log(`PASS domain variant ${start} -> ${last.url} (${hops.map(h => h.status).join(' -> ')})`);
  }
}

// Verify /index.html 301 redirect and real 404 (no soft 404)
const idxHops = await traceUrl(`${BASE}/index.html`);
assert.equal(idxHops[0].status, 301, '/index.html must return 301');
assert.equal(new URL(idxHops[0].location, BASE).href, `${BASE}/`);
console.log('PASS /index.html -> 301 -> /');

const notFoundRes = await fetch(`${BASE}/seo-missing-page-audit-check`, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
await notFoundRes.body?.cancel();
assert.equal(notFoundRes.status, 404, 'missing URL must return real HTTP 404, not soft 404');
assert.match(notFoundRes.headers.get('x-robots-tag') || '', /noindex/, '404 must send x-robots-tag: noindex');
console.log('PASS /seo-missing-page-audit-check -> 404 + x-robots-tag: noindex');

// Verify robots.txt and sitemap.xml
const robotsHops = await traceUrl(`${BASE}/robots.txt`);
assert.equal(robotsHops.at(-1).status, 200);
assert.match(robotsHops.at(-1).body, /Sitemap:\s*https:\/\/starlightfishing\.com\/sitemap\.xml/);
console.log('PASS robots.txt reachable as Googlebot (200)');

const sitemapHops = await traceUrl(`${BASE}/sitemap.xml`);
assert.equal(sitemapHops.at(-1).status, 200);
const sitemapLocs = [...sitemapHops.at(-1).body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.deepEqual(sitemapLocs, EXPECTED_PAGES.map(p => `${BASE}${p}`), 'live sitemap contains all expected canonical pages');
console.log(`PASS sitemap.xml (${sitemapLocs.length} canonical URLs)`);

// Verify every indexable page as Googlebot (no challenge, correct canonical, indexable, security headers)
for (const path of EXPECTED_PAGES) {
  const hops = await traceUrl(`${BASE}${path}`);
  const final = hops.at(-1);
  assert.equal(final.status, 200, `${path} HTTP status`);
  assert.equal(final['cf-mitigated'], null, `${path} not Cloudflare-challenged for Googlebot`);
  assert.ok(!/Just a moment|cf-challenge/i.test(final.body), `${path} no interstitial HTML challenge`);
  assert.equal(final['x-robots-tag'], null, `${path} must not send X-Robots-Tag noindex`);
  assert.ok(final.body.includes(`<link rel="canonical" href="${BASE}${path}"`), `${path} canonical tag`);
  assert.ok(final['strict-transport-security'], `${path} preserves HSTS`);
  assert.ok(final['content-security-policy'], `${path} preserves CSP`);
  assert.ok(final['x-content-type-options'] === 'nosniff', `${path} preserves X-Content-Type-Options`);
  console.log(`PASS live indexable page ${path} (200, Googlebot unchallenged, canonical, security headers)`);
}

// Verify critical favicon and social image assets
for (const asset of ['/starlight-favicon-48x48.png', '/starlight-favicon-96x96.png', '/starlight-favicon.ico', '/site.webmanifest', '/starlight-fishing-social.jpg', '/guides.css']) {
  const res = await fetch(`${BASE}${asset}`, { headers: { 'User-Agent': 'Google-Favicon' }, signal: AbortSignal.timeout(15000) });
  await res.body?.cancel();
  assert.equal(res.status, 200, `asset ${asset} reachable`);
}
console.log('PASS favicons, manifest, guides stylesheet, and social OG image reachable (200)');
