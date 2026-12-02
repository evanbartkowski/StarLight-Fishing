export const OFFICIAL_SITE = 'https://starlightfishing.com/';

const GUIDE_PAGES = [
  'overview.html',
  'beginner-guide.html',
  'realms.html',
  'encyclopedia.html',
  'aquarium-guide.html',
  'updates.html',
];

const ASSET_ROOTS = 'music|sprites|art|fonts|videos';

export function rewriteItchText(text) {
  let out = String(text);
  for (const page of GUIDE_PAGES) {
    out = out.replaceAll(`href="/${page}"`, `href="${OFFICIAL_SITE}${page}"`);
    out = out.replaceAll(`href='/${page}'`, `href='${OFFICIAL_SITE}${page}'`);
  }
  out = out.replace(
    new RegExp(`(['"\`])\\/((?:${ASSET_ROOTS})\\/[^'"\`]*)\\1`, 'g'),
    '$1./$2$1',
  );
  out = out.replace(
    /(['"`])\/((?:favicon|starlight-|apple-touch-icon|site\.css|site\.webmanifest)[^'"`]*)\1/g,
    '$1./$2$1',
  );
  out = out.replace(
    new RegExp(`url\\(\\s*(['"]?)\\/((?:${ASSET_ROOTS})\\/[^'")]+)\\1\\s*\\)`, 'g'),
    'url($1./$2$1)',
  );
  out = out.replace(/(\s(?:href|src)=["'])\/(?!\/)/g, '$1./');
  return out;
}

export const ITCH_LIMITS = Object.freeze({
  maxFiles: 1000,
  maxExtractedBytes: 500 * 1024 * 1024,
  maxFileBytes: 200 * 1024 * 1024,
  maxPathLength: 240,
  checked: '2026-12-02',
  source: 'https://itch.io/docs/creators/html5',
});
