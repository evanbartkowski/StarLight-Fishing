// Appearance belongs to the species; each caught individual still saves her hair color.
const design = (style, rarity, hairColors, tail, light, fin, bodice, accessory, skin = '#f6cfb8') =>
  Object.freeze({ style, rarity, hairColors: Object.freeze(hairColors), tail, light, fin, bodice, accessory, skin });

export const MERMAID_DESIGNS = Object.freeze({
  realm_4_sunken_coral_mermaid: design('lagoon', 'common', ['#249f98', '#368f88', '#bc654c'], '#278e9c', '#90d4c6', '#74c9c8', '#e9bb41', 'flower'),
  realm_4_atlantean_royal_mermaid: design('royal', 'rare', ['#492a59', '#7a3e67', '#49362f'], '#267f79', '#8dd2b5', '#b5dfb6', '#e3b451', 'diadem', '#dca88b'),
  realm_4_gilded_pearl_mermaid: design('pearl', 'uncommon', ['#e6c58e', '#f1dfa9', '#c5a3c9'], '#789ccc', '#e2def0', '#c4b4e7', '#e8c778', 'pearls'),
  realm_7_starlight_void_mermaid: design('moon', 'rare', ['#b09bdc', '#8995ce', '#d4b1dc'], '#7772bc', '#b9c5f0', '#d1b9ec', '#a9dce0', 'star'),
  realm_7_chrono_song_mermaid: design('song', 'epic', ['#e99cc0', '#d9c6e8', '#cd7fa9'], '#68bbd0', '#c8e9ed', '#d3b3ef', '#c77ba6', 'shell'),
  chrono_void_mermaid: design('chrono', 'legendary', ['#ac86c9', '#e7b2db', '#759dc7'], '#649dd0', '#d4d3f5', '#aeb3ed', '#d6b9ee', 'star'),
  roseveil_pearl_siren: design('roseveil', 'legendary', ['#d95578'], '#f9dfad', '#fff0cc', '#56bdd4', '#cb486e', 'rose'),
});

const FALLBACK = design('lagoon', 'rare', ['#368f88', '#c7809e', '#dfbd88'], '#54a5b5', '#c1e4dc', '#accce2', '#c4ace1', 'pearls');
export const getMermaidDesign = species => MERMAID_DESIGNS[species.id] || FALLBACK;
export const MERMAID_PREVIEW_BOUNDS = Object.freeze({ width: 148, height: 92 });
