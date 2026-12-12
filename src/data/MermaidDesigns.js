// Appearance belongs to the species; each caught individual still saves her hair color.
const design = (style, rarity, hairColors, tail, light, fin, bodice, accessory, skin = '#ffe6d8', extras = {}) =>
  Object.freeze({
    style, rarity,
    hairColors: Object.freeze(hairColors),
    tail, light, fin, bodice, accessory, skin,
    bodiceTrim: extras.bodiceTrim || '#fff3d6',
    waistTrim: extras.waistTrim || light,
    eye: extras.eye || '#22d3ee',
    bodiceType: extras.bodiceType || 'shells',
  });

export const MERMAID_DESIGNS = Object.freeze({
  // Reference 1 inspired: luminous seafoam/cyan hair, yellow blossom clip, sunny gold shells, teal scaled tail
  realm_4_sunken_coral_mermaid: design(
    'lagoon', 'common',
    ['#1fe3c8', '#ff6ca8', '#38bdf8', '#6ee7b7'],
    '#1f8b9b', '#8ce3da', '#45d0d2', '#f5b82e', 'flower', '#ffe5d4',
    { bodiceType: 'shells', bodiceTrim: '#fef08a', waistTrim: '#5eead4', eye: '#3b9eff' },
  ),
  // Reference 2 inspired: flowing golden-amber & hibiscus hair, pink flowers & sparkles, pink shell bodice, green & pastel pink veined fin
  realm_4_atlantean_royal_mermaid: design(
    'royal', 'rare',
    ['#f59e0b', '#fb7185', '#c026d3', '#06b6d4'],
    '#1d9470', '#8fe4be', '#f7a8c9', '#f472b6', 'flower', '#ffdfcc',
    { bodiceType: 'shells', bodiceTrim: '#fbcfe8', waistTrim: '#f472b6', eye: '#10b981' },
  ),
  // Reference 3 inspired: chestnut/pastel hair, pink star clip & pearls, purple shell top, emerald-jade tail
  realm_4_gilded_pearl_mermaid: design(
    'pearl', 'uncommon',
    ['#7c4632', '#f472b6', '#fde047', '#67e8f9'],
    '#17966d', '#9ef0ce', '#34d399', '#a855f7', 'star', '#ffe7d9',
    { bodiceType: 'shells', bodiceTrim: '#e9d5ff', waistTrim: '#f472b6', eye: '#4f7cff' },
  ),
  // Starlight Void: celestial amethyst/cyan locks, crescent moon crown, deep twilight indigo-violet tail
  realm_7_starlight_void_mermaid: design(
    'moon', 'rare',
    ['#a855f7', '#22d3ee', '#f0abfc', '#818cf8'],
    '#5e64c4', '#c7d2fe', '#e879f9', '#67e8f9', 'moon_crown', '#ffe8e5',
    { bodiceType: 'shells', bodiceTrim: '#e0f2fe', waistTrim: '#a5b4fc', eye: '#c084fc' },
  ),
  // Chrono Song: coral-rose / azure locks, shimmering conch clasp, cerulean crystal tail & butterfly petal fin
  realm_7_chrono_song_mermaid: design(
    'song', 'epic',
    ['#ff4d9e', '#38bdf8', '#c084fc', '#fb923c'],
    '#2f97c4', '#bae6fd', '#f472b6', '#ec4899', 'pearls', '#ffe4dc',
    { bodiceType: 'shells', bodiceTrim: '#fce7f3', waistTrim: '#c084fc', eye: '#38bdf8' },
  ),
  // Celestial Nebula: midnight-indigo-to-teal-and-gold galaxy hair, star halo diadem, opalescent sapphire shells, nebula constellation tail
  realm_7_celestial_nebula_mermaid: design(
    'nebula', 'epic',
    ['#1e293b', '#38bdf8', '#c084fc', '#fde047'],
    '#3b4ca8', '#bae6fd', '#a5b4fc', '#f8fafc', 'star_tiara', '#ffe8df',
    { bodiceType: 'shells', bodiceTrim: '#fde68a', waistTrim: '#38bdf8', eye: '#60a5fa' },
  ),
  // Chrono Void Legendary: iridescent aurora prism hair, starlight halo tiara, sapphire-orchid tail
  chrono_void_mermaid: design(
    'chrono', 'legendary',
    ['#e879f9', '#00e5ff', '#ff6ec7', '#fde047'],
    '#5084d4', '#e0e7ff', '#c084fc', '#e879f9', 'star_tiara', '#ffece6',
    { bodiceType: 'shells', bodiceTrim: '#fae8ff', waistTrim: '#38bdf8', eye: '#a855f7' },
  ),
  // Roseveil Siren Legendary: rose-crimson hair & blossoms, ivory/gold mosaic scales & turquoise/rose fan fin
  roseveil_pearl_siren: design(
    'roseveil', 'legendary',
    ['#ff3b7f', '#ff6fa5', '#c084fc', '#f59e0b'],
    '#f6d59a', '#fff4d6', '#56bdd4', '#fb4878', 'rose', '#ffe4d8',
    { bodiceType: 'shells', bodiceTrim: '#ffe4ef', waistTrim: '#f472b6', eye: '#f43f5e' },
  ),
});

const FALLBACK = design(
  'lagoon', 'rare',
  ['#1fe3c8', '#ff6ca8', '#a855f7'],
  '#2c96a6', '#a7ebe2', '#67e8f9', '#e879f9', 'pearls',
);
export const getMermaidDesign = species => MERMAID_DESIGNS[species.id] || FALLBACK;
export const MERMAID_PREVIEW_BOUNDS = Object.freeze({ width: 148, height: 92 });
