// Legacy collection migration only. The former expedition map is retired.
import {HOLLOW_VERSION,HOLLOW_ROOMS,HOLLOW_SECRET_IDS,HOLLOW_CRYSTALS} from './HollowCatalog.js';
const clamp = (n,a,b) => Math.max(a,Math.min(b,Number.isFinite(n)?n:a));
const list = (value, allowed, limit = 256) =>
  [
    ...new Set(
      Array.isArray(value)
        ? value.filter(
            (v) => typeof v === "string" && (!allowed || allowed.includes(v)),
          )
        : [],
    ),
  ].slice(0, limit);
export function createHollowState(seed = 1) {
  return {
    version: HOLLOW_VERSION,
    seed: seed >>> 0 || 1,
    serial: 0,
    misses: 0,
    expedition: null,
    discoveredRooms: [],
    secrets: [],
    relics: [],
    crystals: [],
    fishCaught: [],
    lore: [],
    fragments: 0,
    eggs: [],
    unlocks: [],
    lastWishDay: -1,
    wishLuckUntil: 0,
    stats: {
      visits: 0,
      deepest: 0,
      treasures: 0,
      currents: 0,
      guardian: 0,
      crystals: 0,
      eggs: 0,
    },
  };
}
export function normalizeHollow(raw, seed = 1) {
  const result = createHollowState(seed);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return result;
  result.seed = Number(raw.seed) >>> 0 || result.seed;
  result.serial = Math.floor(clamp(raw.serial, 0, 1e9));
  result.misses = Math.floor(clamp(raw.misses, 0, 100));
  const roomIds = [...HOLLOW_ROOMS.map((r) => r.id), ...HOLLOW_SECRET_IDS];
  for (const key of [
    "discoveredRooms",
    "secrets",
    "relics",
    "crystals",
    "fishCaught",
    "lore",
    "unlocks",
  ])
    result[key] = list(
      raw[key],
      key === "discoveredRooms"
        ? roomIds
        : key === "secrets"
          ? HOLLOW_SECRET_IDS
          : key === "crystals"
            ? HOLLOW_CRYSTALS
            : null,
    );
  result.fragments = Math.floor(clamp(raw.fragments, 0, 9999));
  result.lastWishDay = Math.floor(clamp(raw.lastWishDay, -1, 1e7));
  result.wishLuckUntil = clamp(raw.wishLuckUntil, 0, 1e15);
  for (const key of Object.keys(result.stats))
    result.stats[key] = Math.floor(clamp(raw.stats?.[key], 0, 1e8));
  result.eggs = Array.isArray(raw.eggs)
    ? raw.eggs
        .filter(
          (e) =>
            e && typeof e.id === "string" && typeof e.speciesId === "string",
        )
        .slice(0, 40)
        .map((e) => ({
          id: e.id.slice(0, 100),
          speciesId: e.speciesId.slice(0, 100),
          seconds: clamp(e.seconds, 0, 300),
          hatched: !!e.hatched,
        }))
    : [];
  return result;
}
