import { FISH_SPECIES } from './FishData.js';

// Mutations retain their base species identity for saves and collections.
const mutations = [
  ['realm_7_wormhole_sturgeon', 'Riftbound Sturgeon', 'armored', 4.6, 'Its detached scutes orbit a ribcage full of distant stars.'],
  ['realm_7_causality_ribbonfish', 'Unraveled Causality', 'ribbon', 3.8, 'Two translucent bodies follow different versions of the same current.'],
  ['eldritch_maw', 'The Many-Eyed Maw', 'tentacle', 4.8, 'Pale eyes open along arms that curl around an impossible hollow.'],
  ['realm_7_darkmatter_puffer', 'Darkmatter Eclipse', 'orb', 4.2, 'A glass ribcage circles the lightless place where its heart should be.'],
  ['realm_7_nullfin_tetra', 'Nullborn Whisper', 'orb', 3.5, 'Its outline fades, but the little constellation inside remains.'],
  ['realm_7_singularity_lanternfish', 'Hollow Lantern', 'orb', 4.5, 'A lantern illuminates only the far side of its own shadow.'],
  ['realm_7_memory_shard_skate', 'Shattered Memory Skate', 'ray', 4.1, 'Each translucent wing shard remembers a different ocean.'],
  ['realm_7_abyssal_clockjaw', 'The Unwound Hour', 'armored', 5, 'Loose ivory plates drift around a jaw that ticks in reverse.'],
];
export const ABERRATIONS_CATALOG = Object.fromEntries(mutations.map(([baseSpeciesId, title, style, sellMultiplier, lore]) => {
  const base = FISH_SPECIES.find(s => s.id === baseSpeciesId);
  return [baseSpeciesId, { id: `aberration_${baseSpeciesId}`, baseSpeciesId, title, name: title, style, sellMultiplier, lore,
    primaryColor: '#34405f', secondaryColor: '#b8efd9', finColor: '#a78bd8', glowColor: '#b5a0f0',
    baseValue: Math.round((base?.baseValue || 2000) * sellMultiplier), zone: 7, minDepth: 120, spawnChance: .02, rarity: 'epic' }];
}));
