import { SANCTUARY_REALMS } from '../../functions/shared/SanctuaryCatalog.js';

let active = null;
const TRANSITION_PALETTES = {
  1: { theme: 'aqua', colors: ['#12b7ce', '#087f9c', '#b7f3fa'], rim: '#40eaff' },
  2: { theme: 'cyan', colors: ['#06bcae', '#075f78', '#b3fff3'], rim: '#15ffe0' },
  3: { theme: 'lavender', colors: ['#9860e8', '#5430a4', '#e9d5ff'], rim: '#bd86ff' },
  4: { theme: 'green', colors: ['#08c477', '#046c47', '#bbf7d0'], rim: '#22ff96' },
  5: { theme: 'purple', colors: ['#a733eb', '#5d179e', '#efd9ff'], rim: '#d05cff' },
  6: { theme: 'ember', colors: ['#ec7430', '#a6331b', '#ffe1b3'], rim: '#ff8c3d' },
  7: { theme: 'rainbow', colors: ['#9258e8', '#372078', '#ddd6fe'], pearls: ['#ff4f91', '#ff9c3d', '#ffe344', '#41f99d', '#29e5ff', '#8d8aff', '#d75cff'] },
};
const scatter = seed => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

let cloudSequence = 0;
const CLOUD_FORMS = [
  ['M48 146C21 148 7 128 13 109C17 92 34 83 54 86C49 62 66 39 92 40C102 16 132 9 154 27C177 11 207 23 214 48C243 32 273 48 278 76C303 68 330 85 331 107C354 113 352 139 329 147C299 157 267 150 236 154H83C68 154 57 152 48 146Z','M54 89Q72 85 81 99M95 43Q116 43 122 62M216 51Q235 51 241 68M277 80Q283 95 276 106M77 132Q111 143 139 133M229 136Q260 146 287 135'],
  ['M35 148C10 139 7 116 24 103C35 94 47 93 61 97C54 74 69 50 92 49C104 22 138 20 157 42C178 24 211 29 222 55C245 44 270 54 278 77C297 69 321 83 324 102C349 107 358 134 335 147C316 160 287 154 267 156H80C60 156 44 154 35 148Z','M61 100Q77 97 87 108M96 52Q116 49 125 66M158 45Q180 40 189 57M280 81Q285 95 278 107M49 131Q75 143 102 135M216 139Q246 147 270 139'],
  ['M44 149C18 145 7 126 18 108C26 96 41 91 57 94C53 68 75 46 100 52C112 27 144 20 165 40C187 14 222 29 227 57C250 47 278 61 281 84C304 78 324 91 326 112C351 121 346 144 325 151C301 159 279 154 253 156H80C66 156 52 154 44 149Z','M58 96Q75 92 84 106M103 55Q122 51 132 69M168 42Q185 34 198 50M229 60Q247 58 254 74M281 88Q287 101 277 111M75 134Q105 144 131 137M219 140Q245 148 270 140'],
];

function appendCloudBanks(el, palette, colors, width, height) {
  const cloudWidth = Math.max(350, Math.min(840, width * .68));
  const step = cloudWidth * .31, rows = Math.ceil(height / step) + 2;
  const sequence = ++cloudSequence;
  for (const side of ['left', 'right']) {
    const bank = document.createElement('div');
    bank.className = `realm-cloud-bank realm-cloud-bank-${side}`;
    for (let row = -1; row < rows; row++) {
      const i = (row + 1) * 2 + (side === 'right' ? 1 : 0), id = `realm-cloud-${sequence}-${i}`;
      const [outline, wisps] = CLOUD_FORMS[i % CLOUD_FORMS.length];
      const size = cloudWidth * (.84 + scatter(i + 19) * .26);
      const x = side === 'left' ? -size * (.29 - scatter(i + 3) * .17) : width - size * (.84 - scatter(i + 5) * .12);
      const y = (row + (side === 'right' ? .42 : 0)) * step - size * .10 + scatter(i + 13) * step * .12;
      const rim = palette?.rim || colors[0], spectrum = palette?.pearls || [rim, rim, rim];
      const stops = spectrum.map((color, index) => `<stop offset="${index / (spectrum.length - 1) * 100}%" stop-color="${color}"/>`).join('');
      const cloud = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      cloud.setAttribute('viewBox', '0 0 360 180');
      cloud.setAttribute('aria-hidden', 'true');
      cloud.classList.add('realm-cloud-shape');
      cloud.style.cssText = `left:${x}px;top:${y}px;width:${size}px;--cloud-tilt:${(scatter(i + 31) - .5) * 7}deg`;
      cloud.innerHTML = `<defs><linearGradient id="${id}-fill" x1="0" y1="0" x2=".22" y2="1"><stop stop-color="#fffefa"/><stop offset=".48" stop-color="#f8fbff"/><stop offset="1" stop-color="#d4e0ee"/></linearGradient><linearGradient id="${id}-rim" x1="0" y1="0" x2="1" y2=".6">${stops}</linearGradient></defs><path d="${outline}" fill="url(#${id}-fill)" stroke="url(#${id}-rim)" stroke-width="2.3" stroke-opacity=".8" vector-effect="non-scaling-stroke"/><path d="${wisps}" fill="none" stroke="#b9cbdc" stroke-width="1.1" stroke-opacity=".6" stroke-linecap="round"/><path d="M76 112C103 100 137 113 158 106M220 102Q244 95 264 103" fill="none" stroke="#ffffff" stroke-width="1.7" stroke-opacity=".7" stroke-linecap="round"/>`;
      bank.append(cloud);
    }
    el.append(bank);
  }
}

export function playSeaTransition(realm, onMidpoint, onComplete) {
  return playTransition('aquarium', realm, onMidpoint, onComplete);
}

export function playRealmCloudTransition(realm, onMidpoint, onComplete) {
  return playTransition('cloud', realm, onMidpoint, onComplete);
}

function playTransition(kind, realm, onMidpoint, onComplete) {
  active?.finish();
  const palette = TRANSITION_PALETTES[realm];
  const colors = palette?.colors || SANCTUARY_REALMS[realm]?.colors || SANCTUARY_REALMS[1].colors;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const el = document.createElement('div');
  el.id = 'realm-cloud-transition';
  el.className = kind === 'cloud' ? 'realm-cloud-wipe' : 'sea-bubble-transition';
  el.dataset.transitionKind = kind;
  el.dataset.realmTheme = palette?.theme || 'pearl';
  if (kind === 'aquarium') el.dataset.bubbleTheme = palette?.theme || 'pearl';
  el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--bubble', colors[0]);
  el.style.setProperty('--bubble-deep', colors[1]);
  el.style.setProperty('--bubble-light', colors[2]);
  el.innerHTML = `<div class="${kind === 'cloud' ? 'realm-cloud-veil' : 'sea-bubble-veil'}"></div>`;

  if (!reduced) {
    const width = Math.max(320, window.innerWidth), height = Math.max(320, window.innerHeight);
    if (kind === 'cloud') appendCloudBanks(el, palette, colors, width, height);
    else {
      const count = Math.min(640, Math.max(360, Math.ceil(width * height / 2200)));
      const columns = Math.ceil(Math.sqrt(count * width / height)), rows = Math.ceil(count / columns);
      const largestSize = Math.min(152, Math.max(88, width * .12));
      const field = document.createElement('div');
      field.className = 'sea-bubble-field sea-bubble-foreground';
      for (let index = 0; index < count; index++) {
        const b = document.createElement('i');
        const variation = scatter(index + 23), band = index % 12;
        const size = largestSize * (band < 6 ? .18 + variation * .16 : band < 10 ? .38 + variation * .26 : .72 + variation * .28);
        const x = ((index % columns) + scatter(index + 1)) / columns * width;
        const y = (Math.floor(index / columns) + scatter(index + 9)) / rows * height;
        b.className = 'sea-pearl-bubble';
        b.style.cssText = `left:${x}px;top:${y}px;width:${size}px;margin-left:${-size / 2}px;margin-top:${-size / 2}px;--opacity:${.44 + scatter(index + 137) * .4}`;
        b.style.setProperty('--pearl', palette?.pearls?.[index % palette.pearls.length] || palette?.rim || colors[2]);
        if (palette?.theme === 'rainbow') b.style.setProperty('--rim-angle', `${Math.round(scatter(index + 173) * 360)}deg`);
        field.append(b);
      }
      el.append(field);
    }
  }
  document.body.append(el);

  let mid = false, done = false, midTimer, endTimer;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(midTimer);
    clearTimeout(endTimer);
    if (!mid) { mid = true; onMidpoint?.(); }
    el.remove();
    if (active?.el === el) active = null;
    onComplete?.();
  };
  active = { el, finish };
  requestAnimationFrame(() => el.classList.add('phase-in'));
  midTimer = setTimeout(() => {
    if (done) return;
    mid = true;
    try { onMidpoint?.(); }
    finally {
      el.classList.add('phase-out');
      endTimer = setTimeout(finish, reduced ? 180 : 650);
    }
  }, reduced ? 140 : kind === 'cloud' ? 600 : 500);
  return { finish, element: el };
}
