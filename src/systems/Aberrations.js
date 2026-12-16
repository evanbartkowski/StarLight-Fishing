import { ABERRATIONS_CATALOG } from '../data/aberrations.config.js';

export function applyAberration(fish, source = fish, { price = true } = {}) {
  const baseSpeciesId = source.baseSpeciesId || source.speciesId || source.species?.id || fish.speciesId;
  const mutation = ABERRATIONS_CATALOG[baseSpeciesId];
  if (!mutation) return false;
  if (fish.isAberration && fish.aberrationId === mutation.id) return true;
  Object.assign(fish, { isAberration: true, aberrationId: mutation.id, aberrationMult: mutation.sellMultiplier,
    aberrationStyle: mutation.style, baseSpeciesId, name: mutation.title, lore: mutation.lore,
    primaryColor: mutation.primaryColor, secondaryColor: mutation.secondaryColor, finColor: mutation.finColor,
    bodyColors: [mutation.primaryColor, mutation.secondaryColor, mutation.finColor], rarityGlow: mutation.glowColor });
  if (price) fish.value = Math.round(fish.value * mutation.sellMultiplier);
  return true;
}

export function rollAberration(fish, chance = 0, rng = Math.random, options = {}) {
  const minDepth = Number.isFinite(options?.minDepthOverride) ? options.minDepthOverride : (options?.specialWeather ? 35 : 120);
  return chance > 0 && fish.depthMeters >= minDepth && !!ABERRATIONS_CATALOG[fish.speciesId] && rng() < (chance >= 1 ? 1 : chance * ABERRATIONS_CATALOG[fish.speciesId].frequency) && applyAberration(fish);
}

// New captains learn the local fauna first. Events improve the odds without
// guaranteeing visitors, and native mutation rolls share this progression.
export function riftProgress(level=1) {
  return .15 + .85 * Math.min(1, Math.max(0,(level-1)/24));
}

export function riftVisitors({event, weather, horizon, alchemy, chromatic,level}, rng = Math.random) {
  const chance = (event ? .18 : weather ? .11 : horizon ? .065 : .025)
    + (alchemy ? .065 : 0) + (chromatic ? .025 : 0);
  if (rng() >= chance*riftProgress(level)) return [];
  const pool = Object.values(ABERRATIONS_CATALOG);
  const visitors = [];
  const count = event && level >= 25 && rng() < .04 ? 2 : 1;
  while (visitors.length < count) {
    let ticket = rng() * pool.reduce((sum, entry) => sum + entry.frequency, 0);
    const index = pool.findIndex(entry => (ticket -= entry.frequency) < 0);
    visitors.push(...pool.splice(index, 1));
  }
  return visitors;
}
