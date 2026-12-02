// Appearance belongs to the species; each caught individual still saves her hair color.
const design = (style, rarity, hairColors, tail, light, fin, bodice, accessory, skin = '#ffe2d1') =>
  Object.freeze({ style, rarity, hairColors: Object.freeze(hairColors), tail, light, fin, bodice, accessory, skin });

export const MERMAID_DESIGNS = Object.freeze({
  realm_4_sunken_coral_mermaid: design('lagoon', 'common', ['#00f5d4', '#ff5ca8', '#38bdf8'], '#278e9c', '#90d4c6', '#74c9c8', '#fbbf24', 'flower'),
  realm_4_atlantean_royal_mermaid: design('royal', 'rare', ['#c026d3', '#06b6d4', '#ff4d9e'], '#267f79', '#8dd2b5', '#b5dfb6', '#facc15', 'diadem', '#f1c2a7'),
  realm_4_gilded_pearl_mermaid: design('pearl', 'uncommon', ['#f472b6', '#fde047', '#67e8f9'], '#789ccc', '#e2def0', '#c4b4e7', '#f5d07a', 'pearls'),
  realm_7_starlight_void_mermaid: design('moon', 'rare', ['#a855f7', '#22d3ee', '#f0abfc'], '#7772bc', '#b9c5f0', '#d1b9ec', '#a9dce0', 'star'),
  realm_7_chrono_song_mermaid: design('song', 'epic', ['#ff4d9e', '#38bdf8', '#c084fc'], '#68bbd0', '#c8e9ed', '#d3b3ef', '#f472b6', 'shell'),
  chrono_void_mermaid: design('chrono', 'legendary', ['#e879f9', '#00e5ff', '#ff6ec7'], '#649dd0', '#d4d3f5', '#aeb3ed', '#f0abfc', 'star'),
  roseveil_pearl_siren: design('roseveil', 'legendary', ['#ff3b7f', '#ff6fa5', '#c084fc'], '#f9dfad', '#fff0cc', '#56bdd4', '#fb4878', 'rose'),
});

const FALLBACK = design('lagoon', 'rare', ['#00f5d4', '#ff5ca8', '#a855f7'], '#54a5b5', '#c1e4dc', '#accce2', '#e879f9', 'pearls');
export const getMermaidDesign = species => MERMAID_DESIGNS[species.id] || FALLBACK;
export const MERMAID_PREVIEW_BOUNDS = Object.freeze({ width: 148, height: 92 });
