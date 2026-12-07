import { companionIllustration } from './CompanionIllustrations.js';
import { companionVariant, companionDecoy, COMPANION_SPECIES } from '../../functions/shared/CompanionCatalog.js';
const artSerial = Symbol.for('starlight.companionArtSerial');
const star = (x, y, r = 5, color = '#fff5d6') => `<path d="M${x} ${y-r} Q${x+1} ${y-1} ${x+r} ${y} Q${x+1} ${y+1} ${x} ${y+r} Q${x-1} ${y+1} ${x-r} ${y} Q${x-1} ${y-1} ${x} ${y-r}" fill="${color}"/>`;
const ellipse = (x, y, rx, ry, fill, rest = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${rest}/>`;

// Original vector artwork: ten individually drawn silhouettes, thirty palettes.
// One SVG is also raster-cached for the small world sprite; there is no per-frame SVG parsing.
export function companionSVG(variantId, animated = true, layer = 'full') {
  const v = companionVariant(variantId); if (!v) return '';
  globalThis[artSerial] = (globalThis[artSerial] || 0) + 1;
  const id = `bond${globalThis[artSerial]}`, body = `url(#${id}body)`, glow = `url(#${id}glow)`, c = v.accent, l = v.light;
  let drawing = companionIllustration(v, body);
  if (layer !== 'full') {
    const moving = /<g class="bond-(?:wing|tail|ears|flame)"[^>]*>[\s\S]*?<\/g>/g;
    drawing = layer === 'limbs' ? (drawing.match(moving) || []).join('') : drawing.replace(moving, '');
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" class="bond-creature bond-${v.speciesId} ${animated ? 'bond-animated' : ''}" aria-hidden="true"><defs><linearGradient id="${id}body" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="${l}"/><stop offset=".45" stop-color="${v.body}"/><stop offset="1" stop-color="${c}"/></linearGradient><radialGradient id="${id}glow"><stop stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>${layer === 'limbs' ? '' : `<circle cx="80" cy="82" r="76" fill="${glow}"/>`}<g class="bond-body" stroke="#455775" stroke-opacity=".22" stroke-width="1.1" stroke-linejoin="round">${drawing}</g>${layer === 'full' ? `<g class="bond-sparks">${star(26,30,4,c)}${star(131,105,5,l)}${star(115,20,3,c)}<circle cx="31" cy="114" r="2" fill="${c}"/></g>` : ''}</svg>`;
}

export function companionDecoySVG(decoyId) {
  const d = companionDecoy(decoyId); if (!d) return '';
  globalThis[artSerial] = (globalThis[artSerial] || 0) + 1;
  const id = `decoy${globalThis[artSerial]}`, body = `url(#${id}body)`, glow = `url(#${id}glow)`, c = d.accent, l = d.light;
  const eye = (x, y, s = 1) => `${ellipse(x, y, 2.7 * s, 3.4 * s, '#26334d')}${ellipse(x - .8 * s, y - 1, .8 * s, 1.1 * s, '#fff')}`;
  const face = (x, y) => `${eye(x - 8, y)}${eye(x + 8, y)}<path d="M${x - 3} ${y + 7} Q${x} ${y + 10} ${x + 3} ${y + 7}" fill="none" stroke="#66576d" stroke-width="1.4"/>${ellipse(x - 14, y + 5, 3.8, 1.8, c, 'opacity=".5"')}${ellipse(x + 14, y + 5, 3.8, 1.8, c, 'opacity=".5"')}`;
  let art = '';
  switch (d.shape) {
    case 'unicorn':
      art = `<path d="M98 110 Q138 118 124 83 Q141 96 125 123 Q109 130 96 117" fill="${c}"/><path d="M77 67 Q108 42 128 57 Q110 74 87 83" fill="${l}" opacity=".9"/><path d="M62 103 L59 131 M77 107 L77 134 M95 104 L103 130" stroke="${d.body}" stroke-width="8.5" stroke-linecap="round"/>${ellipse(80, 99, 29, 19, body)}<path d="M56 92 Q51 67 66 56 Q88 60 82 97" fill="${body}"/>${ellipse(69, 65, 22, 18, body)}<path d="M62 50 L67 16 L75 50" fill="${c}"/><path d="M84 52 Q112 63 87 98 Q91 65 78 58" fill="${l}"/>${eye(63, 65)}${ellipse(52, 72, 9, 6.5, l)}`;
      break;
    case 'leviathan':
      art = `<path d="M35 105 Q55 139 92 126 Q128 112 122 83 Q114 63 89 72 Q105 97 76 105 Q57 109 49 91" fill="${body}"/><path d="M35 105 L21 90 L38 92 L24 114 Z" fill="${c}"/><path d="M76 58 Q83 41 94 56 L108 43 L103 68" fill="${c}"/>${ellipse(78, 74, 24, 21, body)}${ellipse(81, 86, 17, 10, l)}${eye(69, 71)}${eye(89, 71)}${star(58, 121, 5, c)}`;
      break;
    case 'owl':
      art = `<path d="M49 85 Q24 62 34 102 Q48 115 61 97 M111 85 Q136 62 126 102 Q112 115 99 97" fill="${body}"/>${ellipse(80, 96, 28, 30, body)}${ellipse(80, 103, 18, 22, l)}${ellipse(80, 66, 26, 22, body)}<path d="M56 54 L49 38 L68 50 M104 54 L111 38 L92 50" fill="${c}"/><circle cx="70" cy="65" r="8" fill="${l}" stroke="${c}" stroke-width="1.5"/><circle cx="90" cy="65" r="8" fill="${l}" stroke="${c}" stroke-width="1.5"/>${eye(70, 65)}${eye(90, 65)}<path d="M76 72 L80 80 L84 72 Z" fill="${c}"/>`;
      break;
    case 'kraken':
      art = `${[-28, -14, 0, 14, 28].map((ox, idx) => `<path d="M${80 + ox * .5} 98 Q${80 + ox * 1.4} 122 ${76 + ox * 1.5} 138 Q${86 + ox * 1.3} 124 ${85 + ox * .5} 98" fill="${idx % 2 ? c : body}"/>`).join('')}${ellipse(80, 74, 30, 32, body)}<path d="M53 60 Q45 36 64 51 M107 60 Q115 36 96 51" fill="${l}"/>${ellipse(80, 82, 22, 16, l)}${face(80, 79)}`;
      break;
    case 'axolotl':
      art = `<path d="M97 110 Q141 124 134 96 Q126 83 102 98" fill="${c}" opacity=".85"/>${[-1, 0, 1].map(i => `<path d="M51 ${72 + i * 9} Q29 ${63 + i * 11} 37 ${78 + i * 9} M109 ${72 + i * 9} Q131 ${63 + i * 11} 123 ${78 + i * 9}" stroke="${c}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`).join('')}${ellipse(80, 107, 25, 22, body)}${ellipse(80, 110, 14, 15, l)}${ellipse(80, 78, 31, 24, body)}${face(80, 78)}`;
      break;
    case 'lynx':
      art = `<path d="M100 112 Q137 117 129 85 Q116 93 106 105" fill="${c}"/>${ellipse(80, 108, 26, 23, body)}<path d="M54 74 L48 33 L69 54 Q80 49 91 54 L112 33 L106 74 Q96 104 80 104 Q63 104 54 74Z" fill="${body}"/><path d="M47 34 L42 22 L54 32 M113 34 L118 22 L106 32" stroke="${c}" stroke-width="3" fill="none"/>${ellipse(80, 85, 22, 15, l)}${face(80, 78)}${ellipse(63, 129, 10, 5, l)}${ellipse(96, 129, 10, 5, l)}`;
      break;
    case 'tortoise':
      art = `<ellipse cx="80" cy="96" rx="37" ry="28" fill="${body}" stroke="${l}" stroke-width="2"/><path d="M53 91 L68 75 L92 75 L107 91 L92 110 L68 110 Z" fill="${c}" opacity=".75"/>${ellipse(115, 86, 16, 14, l)}<path d="M42 96 Q27 98 39 107" fill="${l}"/>${ellipse(56, 122, 10, 6, l)}${ellipse(98, 122, 10, 6, l)}${eye(119, 83)}`;
      break;
    case 'manta':
      art = `<path d="M80 49 Q138 66 135 95 Q102 97 80 115 Q58 97 25 95 Q22 66 80 49Z" fill="${body}"/><path d="M80 115 Q82 137 94 143 Q77 136 74 114" fill="${c}"/><path d="M51 74 Q80 61 109 74 Q80 91 51 74Z" fill="${l}" opacity=".85"/>${face(80, 76)}${star(43, 83, 4, c)}${star(117, 83, 4, c)}`;
      break;
    case 'hippocampus':
      art = `<path d="M87 104 Q112 138 78 139 Q62 135 72 119 Q88 124 83 111" fill="none" stroke="${d.body}" stroke-width="11" stroke-linecap="round"/><path d="M91 71 Q124 64 110 92 Q97 87 89 96" fill="${c}" opacity=".85"/>${ellipse(80, 92, 20, 26, body)}${ellipse(82, 95, 11, 18, l)}${ellipse(75, 62, 19, 17, body)}<path d="M59 61 L42 64 L59 71" fill="${l}"/><path d="M68 45 L75 30 L81 45 L88 33 L91 49" fill="${c}"/>${eye(70, 60)}`;
      break;
    case 'scarab':
      art = `${[-1, 1].map(s => `<path d="M${80 + s * 22} 76 Q${80 + s * 49} 48 ${80 + s * 46} 93 Q${80 + s * 31} 102 ${80 + s * 19} 89" fill="${c}" opacity=".75"/>`).join('')}${ellipse(80, 92, 27, 32, body)}<path d="M80 62 V124 M55 83 Q80 91 105 83" stroke="${l}" stroke-width="2" fill="none"/><circle cx="80" cy="49" r="10" fill="${c}" opacity=".9"/>${eye(72, 69, .8)}${eye(88, 69, .8)}`;
      break;
    case 'nereid':
      art = `<path d="M65 89 Q28 33 27 65 Q27 94 67 96 M95 89 Q132 33 133 65 Q133 94 93 96" fill="${c}" opacity=".65"/><path d="M71 84 Q56 121 80 128 Q104 121 89 84" fill="${body}"/><path d="M74 125 L62 141 L80 132 L98 141 L86 125 Z" fill="${c}"/>${ellipse(80, 61, 18, 20, l)}<path d="M58 63 Q55 31 82 35 Q111 38 100 72" fill="${body}"/>${eye(74, 62, .75)}${eye(87, 62, .75)}${star(80, 32, 6, c)}`;
      break;
    case 'seal':
    default:
      art = `${ellipse(80, 108, 31, 22, body)}${ellipse(80, 111, 20, 14, l)}<path d="M49 114 L31 124 L42 103 M111 114 L129 124 L118 103" fill="${c}"/>${ellipse(80, 77, 26, 23, body)}${ellipse(80, 86, 14, 9, l)}${face(80, 77)}${ellipse(80, 82, 3.5, 2.5, '#334155')}`;
      break;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" class="bond-creature bond-decoy" aria-hidden="true"><defs><linearGradient id="${id}body" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="${l}"/><stop offset=".45" stop-color="${d.body}"/><stop offset="1" stop-color="${c}"/></linearGradient><radialGradient id="${id}glow"><stop stop-color="${c}" stop-opacity=".34"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="80" cy="82" r="76" fill="${glow}"/><g class="bond-body" stroke="#455775" stroke-opacity=".22" stroke-width="1.1" stroke-linejoin="round">${art}</g><g class="bond-sparks">${star(26, 30, 4, c)}${star(132, 108, 5, l)}</g></svg>`;
}

export function mysteryEggSVG(cracked = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" aria-hidden="true"><defs><radialGradient id="eggShell"><stop stop-color="#f7f4ff"/><stop offset=".55" stop-color="#c6b5f1"/><stop offset="1" stop-color="#6c75a8"/></radialGradient><radialGradient id="eggCore"><stop stop-color="#fff4c4" stop-opacity=".65"/><stop offset="1" stop-color="#ffd586" stop-opacity="0"/></radialGradient></defs><ellipse cx="80" cy="139" rx="42" ry="7.5" fill="#b9a6e8" opacity=".25"/><circle cx="80" cy="86" r="68" fill="url(#eggCore)"/><path d="M80 24 C58 24 36 78 39 105 C42 149 119 150 122 105 C125 78 103 24 80 24Z" fill="url(#eggShell)" stroke="#eee8ff" stroke-width="2.2"/><path d="M54 103 Q80 124 108 104 M51 95 Q80 116 111 96" stroke="#f7dfa5" fill="none" stroke-width="2.2"/><path d="M62 46 Q80 56 98 46" stroke="#d8f0ff" opacity=".6" fill="none" stroke-width="1.6"/>${star(80,68,16,'#fff4cb')}${star(56,85,4.5,'#e7f6ff')}${star(105,87,4.5,'#e7f6ff')}${star(67,118,3.2,'#ffd8f4')}<path d="M58 49 Q50 63 48 77" stroke="#fff" opacity=".65" stroke-width="5" fill="none" stroke-linecap="round"/>${cracked ? '<path class="bond-crack" d="M78 26 L88 48 L75 65 L90 85 L72 103 L88 126 L80 143" fill="none" stroke="#fffce8" stroke-width="4.5"/><path class="bond-crack" d="M88 84 L103 94 M74 66 L58 72" fill="none" stroke="#ffe5a3" stroke-width="2.5"/>' : ''}</svg>`;
}
export function mysteryBoxSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" aria-hidden="true"><defs><linearGradient id="boxWood" x2=".7" y2="1"><stop stop-color="#6e79a0"/><stop offset=".5" stop-color="#485276"/><stop offset="1" stop-color="#2c3552"/></linearGradient><radialGradient id="boxAura"><stop stop-color="#e9d8ff" stop-opacity=".4"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></radialGradient></defs><circle cx="80" cy="90" r="70" fill="url(#boxAura)"/><ellipse cx="80" cy="138" rx="58" ry="6.5" fill="#9fd9ff" opacity=".32"/><ellipse cx="80" cy="139" rx="44" ry="4" fill="#d9efff" opacity=".28"/><path d="M29 69 L80 47 L131 69 L131 117 L80 140 L29 117Z" fill="url(#boxWood)" stroke="#f0dfad" stroke-width="2.2"/><path d="M29 69 L80 93 L131 69 M80 93 L80 140 M42 64 L93 87 L93 133 M65 54 L116 77 L116 124" fill="none" stroke="#d9c492" stroke-width="3.2"/><path d="M33 83 L76 103 M33 105 L76 125 M96 100 L127 86 M96 121 L127 107" stroke="#9ea6c9" opacity=".4"/><path d="M68 90 L80 95 L92 90 L92 111 L80 118 L68 111Z" fill="#ecd8a6" stroke="#fff4d6" stroke-width="1"/>${star(80,104,7.5,'#fff7d6')}${star(35,36,5.5,'#e0d4ff')}${star(124,35,4.5,'#f9e6b3')}${star(80,31,4,'#bceeff')}</svg>`;
}

export function companionPose(id, time, boat, layout, width, sea = 1) {
  const speciesId = companionVariant(id)?.speciesId || 'wisp';
  const motion = COMPANION_SPECIES[speciesId]?.motion || 'orbit';
  const hw = Math.max(40, layout?.halfWidth || 90);
  const side = sea % 2 === 0 ? 1 : -1;
  // Boat-aware patrol span adapts seamlessly to narrow dinghies, wide galleons, and tight mobile viewports
  const deckSpan = Math.min(hw * 0.78, Math.max(22, width * 0.28));
  const broadSpan = Math.min(hw * 0.90, Math.max(24, width * 0.32));
  const bowSide = boat.x + side * Math.min(hw * 0.58, width * 0.22);
  const sternSide = boat.x - side * Math.min(hw * 0.52, width * 0.20);
  let targetX = bowSide;
  let targetY = boat.y - 68;
  let angle = 0;
  let facing = 1;

  switch (motion) {
    case 'hop': {
      // Bounds between bow & fore-sail in brisk parabolic bunny hops
      const hopPhase = time * 2.85;
      const stride = Math.sin(time * 0.65);
      targetX = bowSide + stride * Math.min(26, deckSpan * 0.42);
      targetY = boat.y - 54 - Math.pow(Math.abs(Math.sin(hopPhase)), 1.3) * 24;
      angle = Math.cos(hopPhase) * 0.08;
      facing = Math.cos(time * 0.65) >= 0 ? 1 : -1;
      break;
    }
    case 'rest': {
      // Drifts calmly on an iridescent tide-bubble cushion beside the aft stern rail
      targetX = sternSide + Math.sin(time * 0.45) * 14;
      targetY = boat.y - 52 + Math.sin(time * 1.6) * 4;
      angle = Math.sin(time * 0.7) * 0.08;
      facing = Math.cos(time * 0.45) >= 0 ? 1 : -1;
      break;
    }
    case 'orbit': {
      // Smooth lantern halo orbit circling around the mast & bow air
      targetX = boat.x + Math.cos(time * 1.15) * deckSpan;
      targetY = boat.y - 72 + Math.sin(time * 1.15) * 16;
      facing = Math.sin(time * 1.15) <= 0 ? 1 : -1;
      break;
    }
    case 'flutter': {
      // Quick, darting double-harmonic moth dance weaving across upper sails
      targetX = boat.x + Math.sin(time * 1.35) * deckSpan * 0.85 + Math.cos(time * 3.8) * 11;
      targetY = boat.y - 74 + Math.cos(time * 2.9) * 11;
      angle = Math.sin(time * 2.3) * 0.16;
      facing = Math.cos(time * 1.35) >= 0 ? 1 : -1;
      break;
    }
    case 'prance': {
      // Spirited Spirit Fox trotting bounds spanning across the vessel canopy
      targetX = boat.x + Math.sin(time * 0.78) * deckSpan;
      targetY = boat.y - 58 - Math.abs(Math.sin(time * 2.35)) * 13;
      angle = Math.cos(time * 2.35) * 0.06;
      facing = Math.cos(time * 0.78) >= 0 ? 1 : -1;
      break;
    }
    case 'soar': {
      // Wide majestic Pocket Griffin sweeps cresting over bow & stern masts
      targetX = boat.x + Math.sin(time * 0.62) * broadSpan;
      targetY = boat.y - 80 + Math.cos(time * 1.24) * 16;
      angle = Math.cos(time * 0.62) * 0.14;
      facing = Math.cos(time * 0.62) >= 0 ? 1 : -1;
      break;
    }
    case 'figure8': {
      // Graceful infinity/lemniscate fairy dance across the boat sky
      targetX = boat.x + Math.sin(time * 0.95) * broadSpan;
      targetY = boat.y - 70 + Math.sin(time * 1.9) * 14;
      angle = Math.cos(time * 0.95) * 0.1;
      facing = Math.cos(time * 0.95) >= 0 ? 1 : -1;
      break;
    }
    case 'serpent': {
      // Serpentine Elemental Dragon flight weaving sinuously end to end
      targetX = boat.x + Math.cos(time * 0.72) * broadSpan;
      targetY = boat.y - 72 + Math.sin(time * 2.15) * 15;
      angle = Math.cos(time * 2.15) * 0.13;
      facing = Math.sin(time * 0.72) <= 0 ? 1 : -1;
      break;
    }
    case 'trot': {
      // Noble Tideglass Kirin sky-striding gracefully over the rigging
      targetX = boat.x + Math.sin(time * 0.56) * deckSpan;
      targetY = boat.y - 66 - Math.abs(Math.sin(time * 2.5)) * 10;
      angle = Math.cos(time * 2.5) * 0.04;
      facing = Math.cos(time * 0.56) >= 0 ? 1 : -1;
      break;
    }
    case 'rise': {
      // Dawn Phoenix grand ascending thermal spirals high above the vessel
      targetX = boat.x + Math.sin(time * 0.55) * broadSpan;
      targetY = boat.y - 78 - Math.sin(time * 0.85) * 18;
      angle = Math.cos(time * 0.55) * 0.12;
      facing = Math.cos(time * 0.55) >= 0 ? 1 : -1;
      break;
    }
  }

  // Every ~19 seconds each companion performs a signature flourish high above the ship
  const special = (time + Object.keys(COMPANION_SPECIES).indexOf(speciesId) * .7) % 19;
  if (special > 16) {
    const p = (special - 16) / 3, arc = Math.sin(p * Math.PI);
    switch (motion) {
      case 'hop': targetY -= Math.abs(Math.sin(p * Math.PI * 3)) * 15; break;
      case 'rest': angle += Math.sin(p * Math.PI * 2) * .2; break;
      case 'orbit': targetX += Math.cos(p * Math.PI * 2) * 12; targetY -= arc * 14; break;
      case 'flutter': targetX += Math.sin(p * Math.PI * 2) * 13; angle += arc * .3; break;
      case 'prance': angle += Math.sin(p * Math.PI * 2) * .25; targetY -= arc * 10; break;
      case 'soar': targetY -= arc * 22; angle -= Math.sin(p * Math.PI * 2) * .2; break;
      case 'figure8': targetX += Math.sin(p * Math.PI * 2) * 12; targetY -= arc * 14; break;
      case 'serpent': angle += Math.sin(p * Math.PI * 2) * .18; targetY -= arc * 10; break;
      case 'trot': targetY -= arc * 12; angle -= arc * .12; break;
      case 'rise': targetY -= arc * 26; angle += Math.sin(p * Math.PI * 2) * .12; break;
    }
  }
  return {
    x: Math.max(24, Math.min(width - 24, targetX)),
    y: Math.min(boat.y - 42, targetY),
    angle,
    facing,
    special: special > 16,
  };
}

const images = new Map();
export function companionSprite(key, source) {
  if (!images.has(key)) { const image = new Image(); image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source())}`; images.set(key, image); }
  return images.get(key);
}
