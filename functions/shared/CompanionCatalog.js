// Shared immutable balance data. A colour variant never changes a passive's strength.
export const COMPANION_RARITIES = Object.freeze({
  common: { name: 'Common', weight: 2000, color: '#b9d3dd', mark: 'I' },
  uncommon: { name: 'Uncommon', weight: 2500, color: '#80e6b4', mark: 'II' },
  rare: { name: 'Rare', weight: 2700, color: '#75c7ff', mark: 'III' },
  epic: { name: 'Epic', weight: 1800, color: '#cd9aff', mark: 'IV' },
  legendary: { name: 'Legendary', weight: 800, color: '#ffd586', mark: 'V' },
  mythical: { name: 'Mythical', weight: 200, color: '#ff9fc9', mark: 'VI' },
});
export const COMPANION_SPECIES = Object.freeze({
  bunny: { name: 'Moonlight Bunny', rarity: 'common', stat: 'xp', amount: .04, ability: 'Moonlit Wisdom', benefit: '+4% earned XP', motion: 'hop', description: 'A tiny lunar wanderer with stardust in its ears. It listens to every story you bring back from the deep.' },
  otter: { name: 'Pearl Otter', rarity: 'common', stat: 'gold', amount: .04, ability: 'Pearlkeeper', benefit: '+4% catch sale gold', motion: 'rest', description: 'A velvet river spirit that treasures small things. Its favourite pearl glimmers whenever a good catch comes aboard.' },
  wisp: { name: 'Lantern Wisp', rarity: 'uncommon', stat: 'lantern', amount: .08, ability: 'Guiding Glow', benefit: '+8% lantern radius', motion: 'orbit', description: 'A living flame from a lighthouse that vanished long ago. Wherever you sail, its little light will find you.' },
  moth: { name: 'Dreamwing Moth', rarity: 'uncommon', stat: 'treasure', amount: .06, ability: 'Lost and Found', benefit: '+6% treasure discovery', motion: 'flutter', description: 'Its velvet wings are maps of forgotten dreams. It follows the faintest shimmer of things lost beneath the waves.' },
  fox: { name: 'Spirit Fox', rarity: 'rare', stat: 'luck', amount: .04, ability: 'Foxfire Fortune', benefit: '+4% rare and epic encounter weights', motion: 'prance', description: 'A watchful fox with a tail made of northern lights. Sailors say a glance from its silver eyes turns the tide of fortune.' },
  griffin: { name: 'Pocket Griffin', rarity: 'rare', stat: 'reel', amount: .04, ability: 'Tailwind', benefit: '+4% reeling speed', motion: 'soar', description: 'Small enough to sleep in a sail, brave enough to challenge a storm. It brings a little mountain wind to every voyage.' },
  fairy: { name: 'Celestial Fairy', rarity: 'epic', stat: 'shiny', amount: .05, ability: 'Stardust Touch', benefit: '+5% relative shiny encounter chance', motion: 'figure8', description: 'A guardian of the spaces between stars. It braids constellations from sea spray and leaves silver wishes in your wake.' },
  dragon: { name: 'Elemental Dragon', rarity: 'epic', stat: 'resistance', amount: .06, ability: 'Emberguard', benefit: '6% less obstacle knockback', motion: 'serpent', description: 'An ancient elemental heart in a very small dragon. Its warm wings curl protectively around the boat when the sea grows wild.' },
  kirin: { name: 'Tideglass Kirin', rarity: 'legendary', stat: 'legendary', amount: .05, ability: 'Ancient Accord', benefit: '+5% legendary encounter weight', motion: 'trot', description: 'A gentle keeper of deep-water legends, with a horn of sea glass. Ancient fish remember the sound of its quiet footsteps.' },
  phoenix: { name: 'Dawn Phoenix', rarity: 'mythical', stat: 'agility', amount: .05, ability: 'Dawnfeather', benefit: '+5% hook steering agility', motion: 'rise', description: 'Born from the first sunrise over an uncharted sea. A single feather holds the promise of another beautiful voyage.' },
});
const looks = {
  bunny: [['moon', 'Moonstone', '#d5dfed', '#fff8ef', '#a5b4ea'], ['rose', 'Rose Quartz', '#efa9c4', '#fff0ed', '#d96c9c'], ['eclipse', 'Eclipse', '#29324b', '#c3cfdf', '#ffbf73']],
  otter: [['pearl', 'Pearl', '#aa887d', '#edd9bb', '#a5e8e4'], ['lagoon', 'Lagoon', '#65a9b2', '#c6eeee', '#ffdc9c'], ['amber', 'Amber', '#c59156', '#f8dfb0', '#b7edc6']],
  wisp: [['seafoam', 'Seafoam', '#86f0ce', '#d7fff0', '#7acbff'], ['violet', 'Violet', '#ba98ff', '#f4dcff', '#8de5f5'], ['sunbeam', 'Sunbeam', '#ffd482', '#fff5c0', '#ffab9a']],
  moth: [['dream', 'Dreamweave', '#aa9bdd', '#ece3ff', '#f8cdb0'], ['jade', 'Jade', '#72bda7', '#d7f4bc', '#f8e3a8'], ['dusk', 'Dusk', '#db8aa9', '#ffdfd4', '#b7b4fa']],
  fox: [['aurora', 'Aurora', '#cfecf2', '#f8ffff', '#62dcb7'], ['sakura', 'Sakura', '#d98aab', '#fff0ed', '#b85c9b'], ['midnight', 'Midnight', '#243357', '#b6c8e8', '#71dadd']],
  griffin: [['ivory', 'Ivory', '#aa8558', '#fff2d9', '#c8ac70'], ['storm', 'Storm', '#4d657e', '#e0ebf4', '#f4d77c'], ['copper', 'Copper', '#b96e42', '#ffe2ab', '#70af91']],
  fairy: [['starlight', 'Starlight', '#626db1', '#edefff', '#a9dfd0'], ['solstice', 'Solstice', '#bb7a37', '#fff0bc', '#dfba58'], ['nebula', 'Nebula', '#664287', '#ddc3f4', '#82d3ec']],
  dragon: [['ember', 'Ember', '#b75232', '#ffd084', '#ff8e37'], ['frost', 'Frost', '#3a81bd', '#d5f6ff', '#91e5ef'], ['verdant', 'Verdant', '#3f8860', '#d1e6ad', '#8fc66b']],
  kirin: [['tideglass', 'Tideglass', '#438f91', '#d9fff0', '#cbb870'], ['opal', 'Opal', '#c4b9d8', '#fff6fa', '#83cbd4'], ['golden', 'Golden', '#b88731', '#fff0b9', '#e7c76a']],
  phoenix: [['dawn', 'Dawn', '#dc6438', '#ffe39b', '#ff9a3d'], ['astral', 'Astral', '#554b9d', '#d6d6ff', '#7ee1ed'], ['prism', 'Prismatic', '#e8d6e6', '#fffbef', '#8bd7d5']],
};
export const COMPANION_VARIANTS = Object.freeze(Object.entries(looks).flatMap(([speciesId, variants]) => variants.map(([key, name, body, light, accent]) => Object.freeze({ id: `${speciesId}_${key}`, speciesId, name, body, light, accent, rarity: COMPANION_SPECIES[speciesId].rarity }))));
const decoySpecs = [
  ['decoy_astricorn', 'Astral Unicorn', 'Galactic', 'legendary', '#d5c7ff', '#fff5ff', '#9cf2ff', 'unicorn'],
  ['decoy_void_leviathan', 'Abyssal Leviathan', 'Deep Trench', 'mythical', '#56649e', '#c6d6ff', '#e498ff', 'leviathan'],
  ['decoy_clockwork_owl', 'Chronos Owl', 'Brasswork', 'epic', '#c99b66', '#fff0d0', '#7ce7df', 'owl'],
  ['decoy_star_kraken', 'Starlight Krakenling', 'Nebula', 'mythical', '#9478d6', '#edd8ff', '#ff9cd6', 'kraken'],
  ['decoy_coral_axolotl', 'Coral Axolotl', 'Blossom', 'uncommon', '#ff9dc2', '#ffe7f2', '#9ef0de', 'axolotl'],
  ['decoy_frost_wyrm', 'Glacier Wyrmling', 'Permafrost', 'epic', '#8ecaf7', '#eefaff', '#b4a8ff', 'leviathan'],
  ['decoy_sun_pegasus', 'Solstice Pegasus', 'Gilded', 'legendary', '#f2cf88', '#fff8de', '#9de2ff', 'unicorn'],
  ['decoy_shadow_raven', 'Moonshadow Raven', 'Midnight', 'rare', '#4a557c', '#b7c8f5', '#ffd787', 'owl'],
  ['decoy_emerald_serpent', 'Jade Sea Serpent', 'Monsoon', 'epic', '#68b596', '#dcf9cc', '#ffe08d', 'leviathan'],
  ['decoy_comet_lynx', 'Cometglass Lynx', 'Prismatic', 'legendary', '#a3c8eb', '#f5fbff', '#ffb0df', 'lynx'],
  ['decoy_kelp_tortoise', 'Tidepool Tortoise', 'Mossy', 'common', '#7ab08d', '#d9f0c2', '#ffd394', 'tortoise'],
  ['decoy_aurora_manta', 'Aurora Skymanta', 'Borealis', 'rare', '#76b5d8', '#dbf9ff', '#cf9dff', 'manta'],
  ['decoy_magma_salamander', 'Cinder Salamander', 'Volcanic', 'uncommon', '#ed8968', '#ffd9a8', '#fff07c', 'axolotl'],
  ['decoy_crown_hippocampus', 'Crown Hippocampus', 'Royal', 'rare', '#86c9cf', '#e8fffb', '#ffd782', 'hippocampus'],
  ['decoy_prism_chameleon', 'Prism Chameleon', 'Iridescent', 'rare', '#8ed9a4', '#e8ffd9', '#f79fe3', 'axolotl'],
  ['decoy_sunstone_scarab', 'Sunstone Scarab', 'Pharaoh', 'uncommon', '#d9a45b', '#fff0bd', '#6ee7d8', 'scarab'],
  ['decoy_foam_nereid', 'Foam Nereid', 'Pearl', 'epic', '#a5d4f7', '#effaff', '#ffaad8', 'nereid'],
  ['decoy_starry_seal', 'Starry Sea Pup', 'Glacier', 'common', '#b5d1e8', '#f5fbff', '#a7f3d0', 'seal'],
  ['decoy_cosmos_stingray', 'Cosmos Stingray', 'Twinkle', 'legendary', '#7f72c7', '#e9dcff', '#7cecff', 'manta'],
  ['decoy_chronal_sphinx', 'Chronal Sphinx', 'Sandglass', 'mythical', '#e2b678', '#fff2cf', '#c4a6ff', 'lynx'],
];
export const COMPANION_DECOYS = Object.freeze(decoySpecs.map(([id, speciesName, variantName, rarity, body, light, accent, shape]) => Object.freeze({ id, speciesName, variantName, rarity, body, light, accent, shape, isDecoy: true })));
const byId = new Map(COMPANION_VARIANTS.map(v => [v.id, v]));
const decoysById = new Map(COMPANION_DECOYS.map(d => [d.id, d]));
export function companionVariant(id) { return byId.get(id) || null; }
export function companionDecoy(id) { return decoysById.get(id) || null; }
export function companionBonuses(id, growthStage = 0) {
  const variant = companionVariant(id), pet = variant && COMPANION_SPECIES[variant.speciesId];
  const stage = Number.isInteger(growthStage) ? Math.max(0, Math.min(3, growthStage)) : 0;
  return pet ? { [pet.stat]: Math.round(pet.amount * (1 + stage * .25) * 10000) / 10000 } : {};
}
export function rollCompanion(unit) {
  if (!Number.isFinite(unit) || unit < 0 || unit >= 1) throw new Error('invalid-argument');
  let cursor = unit * 10000;
  for (const [rarity, info] of Object.entries(COMPANION_RARITIES)) {
    if (cursor < info.weight) {
      const pool = COMPANION_VARIANTS.filter(v => v.rarity === rarity);
      return pool[Math.min(pool.length - 1, Math.floor(cursor / info.weight * pool.length))];
    }
    cursor -= info.weight;
  }
  return COMPANION_VARIANTS.at(-1);
}
