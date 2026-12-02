// Rare appearance-transforming visual traits rolled occasionally when a fish spawns in the sea.

export const RARE_VISUAL_TRAITS = Object.freeze({
  crystallized: Object.freeze({
    id: 'crystallized',
    label: 'Crystal-Spined',
    badge: 'CRYSTAL-SPINED',
    icon: '💎',
    color: '#67e8f9',
    bgColor: '#0e7490',
    borderColor: '#22d3ee',
    valueMult: 2.6,
    weight: 1.0,
    description: 'Prismatic dorsal quartz spines catch every glimmer of light.',
  }),
  ghostly: Object.freeze({
    id: 'ghostly',
    label: 'Phantom-Veiled',
    badge: 'PHANTOM-VEILED',
    icon: '👻',
    color: '#e0f2fe',
    bgColor: '#1e3a8a',
    borderColor: '#7dd3fc',
    valueMult: 2.8,
    weight: 0.9,
    description: 'A spectral, semi-translucent body trailing drifting spirit ribbons.',
  }),
  gilded: Object.freeze({
    id: 'gilded',
    label: 'Sun-Gilded',
    badge: 'SUN-GILDED',
    icon: '✨',
    color: '#fef08a',
    bgColor: '#854d0e',
    borderColor: '#facc15',
    valueMult: 3.2,
    weight: 0.75,
    description: 'Filigree gold armor plates and radiant metallic fins.',
  }),
  albino_pearl: Object.freeze({
    id: 'albino_pearl',
    label: 'Pearlescent Albino',
    badge: 'PEARL ALBINO',
    icon: '🤍',
    color: '#fce7f3',
    bgColor: '#701a75',
    borderColor: '#f472b6',
    valueMult: 2.4,
    weight: 1.05,
    description: 'Porcelain-ivory scales paired with vivid jewel-ruby eyes.',
  }),
  starforged: Object.freeze({
    id: 'starforged',
    label: 'Starforged',
    badge: 'STARFORGED',
    icon: '🌠',
    color: '#ddd6fe',
    bgColor: '#312e81',
    borderColor: '#a78bfa',
    valueMult: 3.5,
    weight: 0.65,
    description: 'Etched with a living golden constellation pattern across its flanks.',
  }),
  thorned: Object.freeze({
    id: 'thorned',
    label: 'Crown-Crested',
    badge: 'CROWN-CRESTED',
    icon: '👑',
    color: '#fbcfe8',
    bgColor: '#831843',
    borderColor: '#f472b6',
    valueMult: 3.0,
    weight: 0.8,
    description: 'Regal pearl brow horns and flowing royal fin streamers.',
  }),
});

export const RARE_TRAIT_LIST = Object.freeze(Object.values(RARE_VISUAL_TRAITS));
const TOTAL_WEIGHT = RARE_TRAIT_LIST.reduce((sum, entry) => sum + entry.weight, 0);

export function getRareTraitMeta(id) {
  return (id && RARE_VISUAL_TRAITS[id]) || null;
}

export function rollRareVisualTrait(random = Math.random, rarity = 'common', bonusChance = 0) {
  const baseChance = rarity === 'epic' ? 0.024 : rarity === 'rare' ? 0.02 : rarity === 'legendary' ? 0.014 : 0.015;
  if (random() >= Math.min(0.25, baseChance + bonusChance)) return null;
  let roll = random() * TOTAL_WEIGHT;
  for (const trait of RARE_TRAIT_LIST) {
    roll -= trait.weight;
    if (roll <= 0) return trait;
  }
  return RARE_TRAIT_LIST[0];
}
