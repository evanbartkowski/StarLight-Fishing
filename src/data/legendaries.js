// Dedicated Mythic & Legendary Fish Roster
// Features atmospheric spawn conditions, size variance, and crown algorithms
import { MERMAID_DESIGNS, MERMAID_PREVIEW_BOUNDS } from './MermaidDesigns.js';

export const LEGENDARY_SPECIES = [
  {
    id: 'star_weaver',
    name: 'Abyssal Star-Weaver',
    isMythic: true,
    isSpecialDeep: true,
    zone: 5,
    minDepth: 480,
    maxDepth: 2200,
    rarity: 'legendary',
    baseValue: 7600, // doubled sell reward for legendary achievement
    baseWeight: 22.0,
    sizeRange: [220, 380], // cm
    scaleFactor: 3.6,
    shape: 'star_ribbon',
    primaryColor: '#c084fc',
    secondaryColor: '#e0e7ff',
    finColor: '#a855f7',
    glowColor: '#e0e7ff',
    eyeColor: '#38bdf8',
    swimSpeed: 1.4,
    wiggleSpeed: 5,
    evasion: { type: 'teleport', cooldown: 1.8, blinkDist: 260, label: 'STELLAR WARP!' },
    lore: 'A translucent celestial ribbon eel that gathers stellar luminescence from cosmic ocean currents. Appears only during clear abyssal nights.',
    spawnConditions: {
      timesOfDay: ['NIGHT'],
      weathers: ['CLEAR'],
      minDepth: 480,
      chance: 0.09, // Halved spawn rate
    },
  },
  {
    id: 'mossback_leviathan',
    name: 'Old Mossback Leviathan',
    isMythic: true,
    zone: 2,
    minDepth: 340,
    maxDepth: 1650,
    rarity: 'legendary',
    baseValue: 6200, // doubled sell reward for legendary achievement
    baseWeight: 140.0,
    sizeRange: [280, 460], // cm
    scaleFactor: 3.9,
    shape: 'mossback_turtle',
    primaryColor: '#166534',
    secondaryColor: '#ca8a04',
    finColor: '#14532d',
    glowColor: '#86efac',
    eyeColor: '#facc15',
    swimSpeed: 0.85,
    wiggleSpeed: 3,
    evasion: { type: 'camouflage', cooldown: 2.8, duration: 2.2, label: 'COLOSSAL REEF CAMO!' },
    lore: 'A centuries-old colossal sea turtle whose shell hosts a living coral reef ecosystem in the deep twilight trenches.',
    spawnConditions: {
      timesOfDay: ['DAWN'],
      weathers: ['FOG', 'RAIN'],
      minDepth: 340,
      chance: 0.11, // Halved spawn rate
    },
  },
  {
    id: 'aurora_sailfin',
    name: 'Aurora Sailfin',
    isMythic: true,
    zone: 3,
    minDepth: 380,
    maxDepth: 1750,
    rarity: 'legendary',
    baseValue: 7000, // doubled sell reward for legendary achievement
    baseWeight: 48.0,
    sizeRange: [210, 340], // cm
    scaleFactor: 3.4,
    shape: 'aurora_billfish',
    primaryColor: '#06b6d4',
    secondaryColor: '#a7f3d0',
    finColor: '#10b981',
    glowColor: '#67e8f9',
    eyeColor: '#ffffff',
    swimSpeed: 2.3,
    wiggleSpeed: 7,
    evasion: { type: 'dash', cooldown: 1.5, speedMult: 5.0, label: 'AURORAL LIGHTSPEED!' },
    lore: 'A majestic polar billfish whose crystalline dorsal sail refracts polar lights across the deep pelagic waves at dusk and night.',
    spawnConditions: {
      timesOfDay: ['DUSK', 'NIGHT'],
      weathers: ['CLEAR'],
      minDepth: 380,
      chance: 0.10, // Halved spawn rate
    },
  },
  {
    id: 'golden_coelacanth',
    name: 'Golden Coelacanth',
    isMythic: true,
    isSpecialDeep: true,
    zone: 6,
    minDepth: 550,
    maxDepth: 2300,
    rarity: 'legendary',
    baseValue: 9200, // doubled sell reward for legendary achievement
    baseWeight: 68.0,
    sizeRange: [190, 310], // cm
    scaleFactor: 3.35,
    shape: 'golden_coelacanth',
    primaryColor: '#eab308',
    secondaryColor: '#fef08a',
    finColor: '#ca8a04',
    glowColor: '#fde047',
    eyeColor: '#ffffff',
    swimSpeed: 1.2,
    wiggleSpeed: 4,
    evasion: { type: 'zigzag', cooldown: 2.0, label: 'PREHISTORIC EVASION!' },
    lore: 'A pristine prehistoric relic adorned with natural pyrite and gold plating from deep magma vents. Extremely rare drop of ancient antiquity.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY', 'DUSK', 'NIGHT'],
      weathers: ['CLEAR', 'FOG', 'RAIN'],
      minDepth: 550,
      chance: 0.04, // Halved spawn rate
    },
  },
  {
    id: 'whispering_siren_ray',
    name: 'The Whispering Siren Ray',
    isMythic: true,
    zone: 4,
    minDepth: 420,
    maxDepth: 1900,
    rarity: 'legendary',
    baseValue: 8200, // doubled sell reward for legendary achievement
    baseWeight: 95.0,
    sizeRange: [260, 420], // cm
    scaleFactor: 3.85,
    shape: 'siren_ray',
    primaryColor: '#3b82f6',
    secondaryColor: '#93c5fd',
    finColor: '#1d4ed8',
    glowColor: '#bfdbfe',
    eyeColor: '#ffffff',
    swimSpeed: 1.5,
    wiggleSpeed: 4,
    evasion: { type: 'repel', cooldown: 1.9, force: 250, label: 'SIREN GRAVITY WAVE!' },
    lore: 'A majestic royal manta ray that produces a soothing, harmonic hum resonant with submerged Atlantean temples.',
    spawnConditions: {
      timesOfDay: ['DUSK', 'NIGHT'],
      weathers: ['CLEAR'],
      minDepth: 420,
      chance: 0.09, // Halved spawn rate
    },
  },
  {
    id: 'aether_sea_unicorn',
    name: 'Aetherian Water Unicorn',
    isMythic: true,
    isSpecialDeep: true,
    zone: 5,
    minDepth: 650,
    maxDepth: 2500,
    rarity: 'legendary',
    baseValue: 9800, // doubled sell reward
    baseWeight: 85.0,
    sizeRange: [260, 420],
    scaleFactor: 3.8,
    shape: 'unicorn',
    primaryColor: '#fdf4ff',
    secondaryColor: '#f0abfc',
    finColor: '#c084fc',
    glowColor: '#e879f9',
    eyeColor: '#38bdf8',
    swimSpeed: 2.1,
    wiggleSpeed: 5,
    evasion: { type: 'dash', cooldown: 1.6, speedMult: 4.8, label: 'CELESTIAL PRANCE!' },
    lore: 'A mythic aquatic unicorn crowned with a spiraled starlight horn. Its ethereal mane leaves swirling constellations of purple and lilac stardust in the deep aether currents.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY', 'DUSK', 'NIGHT'],
      weathers: ['CLEAR', 'FOG', 'RAIN'],
      minDepth: 650,
      chance: 0.12, // Halved spawn rate
    },
  },
  {
    id: 'chrono_void_mermaid',
    name: 'Celestial Chrono Mermaid',
    isMythic: true,
    isSpecialDeep: true,
    zone: 7,
    minDepth: 540,
    maxDepth: 2600,
    rarity: 'legendary',
    baseValue: 13000, // doubled sell reward
    baseWeight: 52.0,
    sizeRange: [210, 340],
    scaleFactor: 3.55,
    shape: 'mermaid',
    hairColors: MERMAID_DESIGNS.chrono_void_mermaid.hairColors,
    previewBounds: MERMAID_PREVIEW_BOUNDS,
    primaryColor: '#38bdf8',
    secondaryColor: '#ec4899',
    finColor: '#a855f7',
    glowColor: '#f43f5e',
    eyeColor: '#ffffff',
    swimSpeed: 1.8,
    wiggleSpeed: 5,
    evasion: { type: 'teleport', cooldown: 1.7, blinkDist: 280, label: 'CHRONO LULLABY!' },
    lore: 'A breathtaking maiden of the void ocean singing timeless lullabies from distant galaxies. Her starlight scales shimmer with pure cosmic auroras, singing mesmerizing songs of the universe.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY', 'DUSK', 'NIGHT'],
      weathers: ['CLEAR', 'FOG', 'RAIN'],
      minDepth: 540,
      chance: 0.125, // Halved spawn rate
    },
  },
  {
    id: 'sunlit_pearl_kirin',
    name: 'Sunlit Pearl Kirin',
    isMythic: true,
    zone: 1,
    minDepth: 280,
    maxDepth: 1500,
    rarity: 'legendary',
    baseValue: 5800, // doubled sell reward
    baseWeight: 42.0,
    sizeRange: [190, 310],
    scaleFactor: 3.3,
    shape: 'unicorn',
    primaryColor: '#fef08a',
    secondaryColor: '#fed7aa',
    finColor: '#f59e0b',
    glowColor: '#fef9c3',
    eyeColor: '#0284c7',
    swimSpeed: 1.9,
    wiggleSpeed: 5,
    evasion: { type: 'dash', cooldown: 1.8, speedMult: 4.2, label: 'GOLDEN GALLOP!' },
    lore: 'An ancient draconic kirin of the deep coral sanctuaries, crowned with iridescent mother-of-pearl horns and golden scales.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY'],
      weathers: ['CLEAR'],
      minDepth: 280,
      chance: 0.11, // Halved spawn rate
    },
  },
  {
    id: 'stardust_pegasus_fish',
    name: 'Stardust Winged Hippocampus',
    isMythic: true,
    zone: 3,
    minDepth: 520,
    maxDepth: 2200,
    rarity: 'legendary',
    baseValue: 7800, // doubled sell reward
    baseWeight: 62.0,
    sizeRange: [220, 360],
    scaleFactor: 3.5,
    shape: 'unicorn',
    primaryColor: '#e0e7ff',
    secondaryColor: '#c7d2fe',
    finColor: '#818cf8',
    glowColor: '#a5b4fc',
    eyeColor: '#f43f5e',
    swimSpeed: 2.2,
    wiggleSpeed: 6,
    evasion: { type: 'dash', cooldown: 1.5, speedMult: 4.5, label: 'STARDUST LEAP!' },
    lore: 'A glittering aquatic steed whose crystalline dorsal fins open like angel wings through deep starlight trenches.',
    spawnConditions: {
      timesOfDay: ['DUSK', 'NIGHT'],
      weathers: ['CLEAR', 'FOG'],
      minDepth: 520,
      chance: 0.11, // Halved spawn rate
    },
  },
  {
    id: 'pyroclast_phoenix_ray',
    name: 'Solar Flare Phoenix Ray',
    isMythic: true,
    isSpecialDeep: true,
    zone: 6,
    minDepth: 680,
    maxDepth: 2600,
    rarity: 'legendary',
    baseValue: 10800, // doubled sell reward
    baseWeight: 115.0,
    sizeRange: [290, 460],
    scaleFactor: 4.0,
    shape: 'ray',
    primaryColor: '#ea580c',
    secondaryColor: '#facc15',
    finColor: '#dc2626',
    glowColor: '#fbbf24',
    eyeColor: '#ffffff',
    swimSpeed: 2.0,
    wiggleSpeed: 5,
    evasion: { type: 'dash', cooldown: 1.4, speedMult: 5.2, label: 'SOLAR FLARE SURGE!' },
    lore: 'A legendary volcanic manta ray trailing incandescent solar flares and molten feathers from the earth mantle.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY', 'DUSK', 'NIGHT'],
      weathers: ['CLEAR', 'FOG', 'RAIN'],
      minDepth: 680,
      chance: 0.12, // Halved spawn rate
    },
  },
  {
    id: 'singularity_astral_drake',
    name: 'Singularity Astral Drake',
    isMythic: true,
    isSpecialDeep: true,
    zone: 7,
    minDepth: 680,
    maxDepth: 3000,
    rarity: 'legendary',
    baseValue: 15600, // doubled sell reward
    baseWeight: 240.0,
    sizeRange: [410, 680],
    scaleFactor: 4.8,
    shape: 'world_serpent',
    primaryColor: '#7c3aed',
    secondaryColor: '#38bdf8',
    finColor: '#d946ef',
    glowColor: '#67e8f9',
    eyeColor: '#fef08a',
    swimSpeed: 2.3,
    wiggleSpeed: 6,
    evasion: { type: 'teleport', cooldown: 1.5, blinkDist: 340, label: 'EVENT HORIZON WARP!' },
    lore: 'A celestial cosmic dragon coiled around the event horizon, whose starlight scales warp the fabric of space and ocean time.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY', 'DUSK', 'NIGHT'],
      weathers: ['CLEAR', 'FOG', 'RAIN'],
      minDepth: 680,
      chance: 0.125, // Halved spawn rate
    },
  },
  // --- New Catchable Legendary & Mythical Variety Across Realms ---
  {
    id: 'lagoon_sun_emperor',
    name: 'Lagoon Sun Emperor',
    isMythic: true,
    zone: 1,
    minDepth: 480,
    maxDepth: 2100,
    rarity: 'legendary',
    baseValue: 6000,
    baseWeight: 88.0,
    sizeRange: [250, 400],
    scaleFactor: 3.7,
    shape: 'ray',
    primaryColor: '#f59e0b',
    secondaryColor: '#fef08a',
    finColor: '#ea580c',
    glowColor: '#fde047',
    eyeColor: '#0284c7',
    swimSpeed: 1.6,
    wiggleSpeed: 4,
    evasion: { type: 'dash', cooldown: 1.7, speedMult: 4.0, label: 'SOLAR GLIDE!' },
    lore: 'A magnificent solar manta ray that glides through deep sunlit canyons, bathing the abyssal reef in golden radiance.',
    spawnConditions: {
      timesOfDay: ['DAY', 'DAWN'],
      weathers: ['CLEAR'],
      minDepth: 480,
      chance: 0.11,
    },
  },
  {
    id: 'abyssal_biolum_hydra',
    name: 'Luminescent Trench Hydra',
    isMythic: true,
    isSpecialDeep: true,
    zone: 2,
    minDepth: 620,
    maxDepth: 2400,
    rarity: 'legendary',
    baseValue: 7200,
    baseWeight: 110.0,
    sizeRange: [280, 450],
    scaleFactor: 3.9,
    shape: 'world_serpent',
    primaryColor: '#06b6d4',
    secondaryColor: '#34d399',
    finColor: '#0284c7',
    glowColor: '#67e8f9',
    eyeColor: '#ffffff',
    swimSpeed: 1.7,
    wiggleSpeed: 5,
    evasion: { type: 'camouflage', cooldown: 2.4, duration: 2.0, label: 'BIOLUM PHANTOM!' },
    lore: 'A multi-crested deep trench serpent crowned in emerald bioluminescent lanterns, hunting silently through dark fungal kelp shelves.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY', 'DUSK', 'NIGHT'],
      weathers: ['CLEAR', 'FOG', 'RAIN'],
      minDepth: 620,
      chance: 0.10,
    },
  },
  {
    id: 'cosmic_nova_serpent',
    name: 'Cosmic Nova Serpent',
    isMythic: true,
    zone: 3,
    minDepth: 750,
    maxDepth: 2600,
    rarity: 'legendary',
    baseValue: 8400,
    baseWeight: 135.0,
    sizeRange: [310, 500],
    scaleFactor: 4.1,
    shape: 'world_serpent',
    primaryColor: '#818cf8',
    secondaryColor: '#c084fc',
    finColor: '#4f46e5',
    glowColor: '#a5b4fc',
    eyeColor: '#fef08a',
    swimSpeed: 2.2,
    wiggleSpeed: 6,
    evasion: { type: 'teleport', cooldown: 1.6, blinkDist: 280, label: 'NOVA DRIFT!' },
    lore: 'A celestial starlight dragon that glides through falling meteor showers, weaving nova constellations in the deep pelagic tide.',
    spawnConditions: {
      timesOfDay: ['DUSK', 'NIGHT'],
      weathers: ['CLEAR'],
      minDepth: 750,
      chance: 0.10,
    },
  },
  {
    id: 'atlantean_sun_crown_leviathan',
    name: 'Atlantean Sun-Crown Leviathan',
    isMythic: true,
    zone: 4,
    minDepth: 680,
    maxDepth: 2500,
    rarity: 'legendary',
    baseValue: 9600,
    baseWeight: 210.0,
    sizeRange: [340, 560],
    scaleFactor: 4.25,
    shape: 'mossback_turtle',
    primaryColor: '#d97706',
    secondaryColor: '#fef3c7',
    finColor: '#b45309',
    glowColor: '#facc15',
    eyeColor: '#ffffff',
    swimSpeed: 1.1,
    wiggleSpeed: 4,
    evasion: { type: 'repel', cooldown: 1.8, force: 280, label: 'ORICHALCUM SHIELD!' },
    lore: 'A centuries-old imperial sea turtle adorned with carved orichalcum plates and ancient sundial gears from the submerged palace.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY', 'DUSK'],
      weathers: ['CLEAR', 'RAIN'],
      minDepth: 680,
      chance: 0.09,
    },
  },
  {
    id: 'aetherial_zephyr_kirin',
    name: 'Aetherial Zephyr Kirin',
    isMythic: true,
    zone: 5,
    minDepth: 820,
    maxDepth: 2700,
    rarity: 'legendary',
    baseValue: 11200,
    baseWeight: 92.0,
    sizeRange: [270, 440],
    scaleFactor: 3.85,
    shape: 'unicorn',
    primaryColor: '#f0abfc',
    secondaryColor: '#e0e7ff',
    finColor: '#c084fc',
    glowColor: '#f472b6',
    eyeColor: '#38bdf8',
    swimSpeed: 2.3,
    wiggleSpeed: 6,
    evasion: { type: 'dash', cooldown: 1.4, speedMult: 4.8, label: 'ZEPHYR SPRINT!' },
    lore: 'An ethereal cloud-strider with rainbow crystalline wings that rides updrafts between deep sky-trenches in the aether breeze.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY', 'DUSK', 'NIGHT'],
      weathers: ['CLEAR', 'FOG', 'RAIN'],
      minDepth: 820,
      chance: 0.11,
    },
  },
  {
    id: 'pyrostrom_smoldering_wyrm',
    name: 'Pyrostrom Smoldering Wyrm',
    isMythic: true,
    isSpecialDeep: true,
    zone: 6,
    minDepth: 850,
    maxDepth: 2800,
    rarity: 'legendary',
    baseValue: 12400,
    baseWeight: 180.0,
    sizeRange: [340, 580],
    scaleFactor: 4.4,
    shape: 'world_serpent',
    primaryColor: '#b91c1c',
    secondaryColor: '#f97316',
    finColor: '#7f1d1d',
    glowColor: '#ef4444',
    eyeColor: '#fde047',
    swimSpeed: 2.1,
    wiggleSpeed: 5,
    evasion: { type: 'dash', cooldown: 1.5, speedMult: 5.0, label: 'MAGMA CHARGE!' },
    lore: 'A primordial molten sea dragon swimming through rivers of liquid basalt in the caldera trenches.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY', 'DUSK', 'NIGHT'],
      weathers: ['CLEAR', 'FOG', 'RAIN'],
      minDepth: 850,
      chance: 0.10,
    },
  },
  {
    id: 'eldritch_epoch_devourer',
    name: 'Eldritch Epoch Devourer',
    isMythic: true,
    isSpecialDeep: true,
    zone: 7,
    minDepth: 880,
    maxDepth: 3100,
    rarity: 'legendary',
    baseValue: 18000,
    baseWeight: 310.0,
    sizeRange: [480, 820],
    scaleFactor: 5.0,
    shape: 'world_serpent',
    primaryColor: '#4c1d95',
    secondaryColor: '#06b6d4',
    finColor: '#701a75',
    glowColor: '#38bdf8',
    eyeColor: '#f43f5e',
    swimSpeed: 2.4,
    wiggleSpeed: 6,
    evasion: { type: 'teleport', cooldown: 1.4, blinkDist: 360, label: 'CHRONAL DEVOUR!' },
    lore: 'An ancient chronal abyssal titan whose scales shimmer with birth and death cycles of galaxies at the edge of the universe.',
    spawnConditions: {
      timesOfDay: ['DAWN', 'DAY', 'DUSK', 'NIGHT'],
      weathers: ['CLEAR', 'FOG', 'RAIN'],
      minDepth: 880,
      chance: 0.10,
    },
  },
  {
    id: 'roseveil_pearl_siren', name: 'Roseveil, the Pearl Siren',
    zone: 4, rarity: 'legendary', isMythic: true, isSpecialDeep: true,
    minDepth: 900, maxDepth: 2600, baseValue: 16500, baseWeight: 58,
    sizeRange: [220, 350], scaleFactor: 3.4, shape: 'mermaid', movementType: 'sine_wave',
    primaryColor: '#f9dfad', secondaryColor: '#fff0cc', finColor: '#56bdd4',
    hairColors: MERMAID_DESIGNS.roseveil_pearl_siren.hairColors, previewBounds: MERMAID_PREVIEW_BOUNDS,
    glowColor: '#f6c4b4', eyeColor: '#6ecdda', swimSpeed: 1.25, wiggleSpeed: 3,
    evasion: { type: 'dash', cooldown: 2.8, speedMult: 2.4, label: 'PEARL REVERIE!' },
    lore: 'A rose-haired siren said to sing the drowned city to sleep. Her ivory scales darken into midnight mosaics of turquoise and rose, unfolding into a magnificent silk fan. She appears only in the hushed light between day and dreams.',
    spawnConditions: { timesOfDay: ['DAWN', 'DUSK', 'NIGHT'], weathers: ['CLEAR', 'FOG'], minDepth: 900, chance: .006 },
  },
];

/**
 * Crown calculation based on extreme size variance
 * Gold Crown (Giant): top 15% of species size range (+50% sell value)
 * Silver Crown (Mini): bottom 15% of species size range (+25% sell value)
 */
export function calculateCrown(species, size) {
  if (!species || !species.sizeRange) return null;
  const [minCm, maxCm] = species.sizeRange;
  const range = maxCm - minCm;
  if (range <= 0) return null;

  if (size >= minCm + range * 0.95) {
    return 'gold';
  }
  if (size <= minCm + range * 0.05) {
    return 'silver';
  }
  return null;
}

export function getCrownMultiplier(crown) {
  if (crown === 'gold') return 1.5;
  if (crown === 'silver') return 1.25;
  return 1.0;
}

export function checkMythicSpawn(species, timeOfDay, weather, depthMeters, event = null, weatherEvent = null) {
  if (!species.spawnConditions) return true;
  const cond = species.spawnConditions;
  const localEvId = typeof weatherEvent === 'string' ? weatherEvent : (weatherEvent?.active ? weatherEvent.id : null);

  if (cond.timesOfDay && !cond.timesOfDay.includes(timeOfDay)) {
    return false;
  }
  if (cond.weathers && !cond.weathers.includes(weather) && localEvId !== 'dead_calm') {
    return false;
  }
  if (cond.events) {
    const activeEventId = typeof event === 'string' ? event : (event?.active ? event.id : null);
    if (!activeEventId || !cond.events.includes(activeEventId)) return false;
  }
  if (depthMeters < cond.minDepth) {
    return false;
  }
  const baseChance = cond.chance || 0.15;
  // Mythical encounters remain rarer than normal Legendaries while staying consistently obtainable in matching windows.
  const scale = species.isMythic ? 0.24 : 0.45;
  const eventBoost = localEvId === 'dead_calm'
    ? 1.9
    : (localEvId === 'ashfall' && species.zone === 6)
      ? 1.55
      : (localEvId === 'biolume_bloom' && species.zone === 2)
        ? 1.35
        : (localEvId === 'starfall' && species.zone === 3)
          ? 1.35
          : 1;
  const effectiveChance = baseChance >= 1 ? 1 : (baseChance <= 0.01 ? baseChance * eventBoost : Math.min(0.85, baseChance * scale * eventBoost));
  return Math.random() < effectiveChance;
}
