const RARITY_ORDER = {
  god: 8,
  mythic: 7,
  ancient: 6,
  legendary: 5,
  epic: 4,
  rare: 3,
  uncommon: 2,
  common: 1,
};

export function getLootRarityRank(item) {
  if (!item) return 0;
  if (item.isGodTier || item.species?.isGodTier) return 8;
  if (item.isMythic || item.species?.isMythic) return 7;
  const key = String(item.rarity || item.species?.rarity || 'common').toLowerCase();
  return RARITY_ORDER[key] || 1;
}

export function getLootRarityLabel(item) {
  if (!item) return 'COMMON';
  if (item.isGodTier || item.species?.isGodTier) return 'GOD TIER';
  if (item.isMythic || item.species?.isMythic) return 'MYTHIC';
  return String(item.rarity || item.species?.rarity || 'common').toUpperCase();
}

export function sortDiveLootByRarity(items = []) {
  return items
    .map((item, origIdx) => ({ item, origIdx }))
    .sort((a, b) => {
      const rankDiff = getLootRarityRank(b.item) - getLootRarityRank(a.item);
      if (rankDiff !== 0) return rankDiff;
      const shinyDiff = Number(Boolean(b.item?.isShiny)) - Number(Boolean(a.item?.isShiny));
      if (shinyDiff !== 0) return shinyDiff;
      const abDiff = Number(Boolean(b.item?.isAberration)) - Number(Boolean(a.item?.isAberration));
      if (abDiff !== 0) return abDiff;
      const valA = Number.isFinite(a.item?.value) ? a.item.value : 0;
      const valB = Number.isFinite(b.item?.value) ? b.item.value : 0;
      if (valB !== valA) return valB - valA;
      return a.origIdx - b.origIdx;
    });
}
