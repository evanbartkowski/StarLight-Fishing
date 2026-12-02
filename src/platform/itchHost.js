export const OFFICIAL_SITE = 'https://starlightfishing.com/';

export const ITCH_BUILD = import.meta.env != null && import.meta.env.VITE_ITCH === '1';

export const EMBED_CLOUD_MESSAGE = 'Captain accounts, cloud saves, Fleet Radio, and purchases stay on the official site. Guest progress still saves in this browser.';

export function requireOfficialSite(feature) {
  if (!ITCH_BUILD) return;
  const error = new Error(`${feature} opens on ${OFFICIAL_SITE} ${EMBED_CLOUD_MESSAGE}`);
  error.code = 'itch/official-site';
  error.officialSite = OFFICIAL_SITE;
  throw error;
}
