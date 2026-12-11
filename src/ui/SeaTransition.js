import {drawCosmeticPortal} from '../rendering/CosmeticEffects.js';
import { SANCTUARY_REALMS } from '../../functions/shared/SanctuaryCatalog.js';

let active = null;
const TRANSITION_PALETTES = {
  1: { theme: 'aqua', colors: ['#12b7ce', '#087f9c', '#b7f3fa'], rim: '#40eaff' },
  2: { theme: 'cyan', colors: ['#06bcae', '#075f78', '#b3fff3'], rim: '#15ffe0' },
  3: { theme: 'lavender', colors: ['#9860e8', '#5430a4', '#e9d5ff'], rim: '#bd86ff',
    clouds: ['#41447d', '#302e60', '#232246'], cloudShadow: '#10112738' },
  4: { theme: 'green', colors: ['#08c477', '#046c47', '#bbf7d0'], rim: '#22ff96' },
  5: { theme: 'purple', colors: ['#a733eb', '#5d179e', '#efd9ff'], rim: '#d05cff' },
  6: { theme: 'ember', colors: ['#df3d2b', '#851d20', '#ffad7c'], rim: '#ff5845',
    clouds: ['#d84432', '#b72c27', '#8d211f'], cloudShadow: '#520d0d30' },
  7: { theme: 'rainbow', colors: ['#9258e8', '#372078', '#ddd6fe'], pearls: ['#ff4f91', '#ff9c3d', '#ffe344', '#41f99d', '#29e5ff', '#8d8aff', '#d75cff'] },
};
const scatter = seed => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

let cloudSequence = 0;
const aquariumCharm = index => {
  const art = [
    '<path d="m40 12 8 18 20-2-12 16 8 20-21-8-17 13 2-22-17-11 22-4Z" fill="#f4dbab" stroke="#fff7de" stroke-width="1.2"/><circle cx="34" cy="39" r="1.5" fill="#6f91a2"/><circle cx="44" cy="38" r="1.5" fill="#6f91a2"/><path d="M37 43q3 3 6-1" fill="none" stroke="#9caeac"/>',
    '<path d="M19 40c0-29 42-29 42 0q-10 12-21 0-11 12-21 0Z" fill="#e6e4f2aa" stroke="#fff7e9"/><path d="M27 45q-8 8 0 16m13-16q-6 8 0 20m13-20q10 8 0 15" fill="none" stroke="#f9e9ef" stroke-width="1.4"/><circle cx="34" cy="32" r="1.5" fill="#7d95b1"/><circle cx="46" cy="32" r="1.5" fill="#7d95b1"/>',
    '<path d="M17 45Q8 20 40 14q32 6 23 31L40 61Z" fill="#eadcd4aa" stroke="#fff0d9"/><path d="M40 57 24 26m16 31V19m0 38 16-31" fill="none" stroke="#fcf3dd" stroke-width="1.2"/><circle cx="40" cy="47" r="5" fill="#f6efdb"/>',
  ];
  return `<svg viewBox="0 0 80 80" aria-hidden="true">${art[index % art.length]}</svg>`;
};
const CLOUD_FORMS = [
  'M48 146C21 148 7 128 13 109C17 92 34 83 54 86C49 62 66 39 92 40C102 16 132 9 154 27C177 11 207 23 214 48C243 32 273 48 278 76C303 68 330 85 331 107C354 113 352 139 329 147C299 157 267 150 236 154H83C68 154 57 152 48 146Z',
  'M35 148C10 139 7 116 24 103C35 94 47 93 61 97C54 74 69 50 92 49C104 22 138 20 157 42C178 24 211 29 222 55C245 44 270 54 278 77C297 69 321 83 324 102C349 107 358 134 335 147C316 160 287 154 267 156H80C60 156 44 154 35 148Z',
  'M44 149C18 145 7 126 18 108C26 96 41 91 57 94C53 68 75 46 100 52C112 27 144 20 165 40C187 14 222 29 227 57C250 47 278 61 281 84C304 78 324 91 326 112C351 121 346 144 325 151C301 159 279 154 253 156H80C66 156 52 154 44 149Z',
];

function appendCloudBanks(el, palette, colors, width, height) {
  const cloudWidth = Math.max(350, Math.min(740, width * .45));
  const stepX = cloudWidth * .62, stepY = cloudWidth * .24;
  const columns = Math.ceil(width / stepX) + 2, rows = Math.ceil(height / stepY) + 2;
  const sequence = ++cloudSequence;
  const fillStops = tint => palette?.clouds
    ? palette.clouds.map((color, i) => `<stop offset="${[0, .48, 1][i]}" stop-color="${color}"/>`).join('')
    : `<stop stop-color="color-mix(in srgb,${tint} 8%,#fffefa)"/><stop offset=".48" stop-color="color-mix(in srgb,${tint} 13%,#f8fbff)"/><stop offset="1" stop-color="color-mix(in srgb,${tint} 21%,#e2eaf3)"/>`;
  const mass = 'M-80-80H420C500-80 598-20 570 70C674 65 715 148 642 218C750 260 738 370 637 407C724 464 710 563 628 600C730 654 704 756 613 785C704 835 693 953 586 975C646 1051 526 1100 430 1080H-80Z';
  const banks = {};
  for (const side of ['left', 'right']) {
    const bank = document.createElement('div');
    bank.className = `realm-cloud-bank realm-cloud-bank-${side}`;
    // Continuous scalloped banks overlap across the whole screen. Individual
    // billows then give their interiors shape, rather than exposing a flat veil.
    const id = `realm-cloud-${sequence}-${side}`;
    bank.innerHTML = `<svg class="realm-cloud-mass" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}-fill" x2=".25" y2="1">${fillStops(colors[0])}</linearGradient></defs><path d="${mass}" ${side === 'right' ? 'transform="translate(1000 0) scale(-1 1)"' : ''} fill="url(#${id}-fill)"/></svg>`;
    el.append(bank);
    const billows = document.createElement('div');
    billows.className = `realm-cloud-bank realm-cloud-bank-${side} realm-cloud-billows`;
    banks[side] = billows;
  }
  el.append(banks.left, banks.right);
  for (let row = -1; row < rows; row++) {
    for (let column = -1; column < columns; column++) {
      const i = (row + 1) * (columns + 1) + column + 1, id = `realm-cloud-${sequence}-${i}`;
      const outline = CLOUD_FORMS[i % CLOUD_FORMS.length];
      const size = cloudWidth * (.9 + scatter(i + 19) * .24);
      const x = (column + (row % 2 ? .5 : 0)) * stepX - cloudWidth * .17 + (scatter(i + 3) - .5) * cloudWidth * .1;
      const y = row * stepY - cloudWidth * .12 + (scatter(i + 13) - .5) * cloudWidth * .04;
      if (x > width + 40 || y > height + 40 || x + size < -40 || y + size * .5 < -40) continue;
      const cloud = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      cloud.setAttribute('viewBox', '0 0 360 180');
      cloud.setAttribute('aria-hidden', 'true');
      cloud.classList.add('realm-cloud-shape');
      cloud.style.cssText = `left:${x}px;top:${y}px;width:${size}px;--cloud-tilt:${(scatter(i + 31) - .5) * 6}deg`;
      cloud.innerHTML = `<defs><linearGradient id="${id}-fill" x1="0" y1="0" x2=".22" y2="1">${fillStops(palette?.pearls?.[i % palette.pearls.length] || colors[0])}</linearGradient></defs><path d="${outline}" fill="url(#${id}-fill)"/>`;
      banks[x + size * .5 < width * .5 ? 'left' : 'right'].append(cloud);
    }
  }
}

export function playSeaTransition(realm, onMidpoint, onComplete) {
  return playTransition('aquarium', realm, onMidpoint, onComplete);
}

export function playRealmCloudTransition(realm, onMidpoint, onComplete, cosmeticId=null) {
  return playTransition('cloud', realm, onMidpoint, onComplete,cosmeticId);
}

function playTransition(kind, realm, onMidpoint, onComplete,cosmeticId=null) {
  active?.finish();
  const palette = TRANSITION_PALETTES[realm];
  const sanctuaryColors = SANCTUARY_REALMS[realm]?.colors || SANCTUARY_REALMS[1].colors;
  const colors = palette?.colors || sanctuaryColors;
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
  if (kind === 'cloud' && palette?.clouds) {
    el.style.setProperty('--cloud-light', palette.clouds[0]);
    el.style.setProperty('--cloud-deep', palette.clouds[2]);
    el.style.setProperty('--cloud-shadow', palette.cloudShadow);
  }
  el.innerHTML = `<div class="${kind === 'cloud' ? 'realm-cloud-veil' : 'sea-bubble-veil'}"></div>`;
  if (kind === 'aquarium') el.insertAdjacentHTML('beforeend', '<div class="sea-bubble-ribbon ribbon-a"></div><div class="sea-bubble-ribbon ribbon-b"></div>');

  if (!reduced) {
    const width = Math.max(320, window.innerWidth), height = Math.max(320, window.innerHeight);
    if (kind === 'cloud') appendCloudBanks(el, palette, colors, width, height);
    else {
      const pearls = document.createDocumentFragment();
      for (let index = 0; index < 38; index++) {
        const b = document.createElement('i');
        const size = 55 + (index * 37) % 160;
        b.className = 'sea-pearl-bubble';
        b.style.cssText = `left:${(index * 31.7) % 116 - 8}%;top:${(index * 47.3) % 110 - 5}%;width:${size}px;--delay:${(index % 6) * 15}ms;--drift:${Math.sin(index) * 32}px;--tilt:${(index % 2 ? 1 : -1) * (index % 5) * 4}deg`;
        b.style.setProperty('--pearl', palette?.pearls?.[index % palette.pearls.length] || palette?.rim || colors[0]);
        if (index % 5 === 0) b.innerHTML = aquariumCharm(index);
        pearls.append(b);
      }
      el.append(pearls);
    }
  }
  document.body.append(el);

  let mid = false, done = false, midTimer, endTimer, cosmeticFrame;
  if(cosmeticId&&kind==='cloud'){
    const canvas=document.createElement('canvas'),w=window.innerWidth,h=window.innerHeight,dpr=Math.min(devicePixelRatio||1,1.3);canvas.className='cosmetic-realm-portal';canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';canvas.width=w*dpr;canvas.height=h*dpr;el.append(canvas);const c=canvas.getContext('2d'),started=performance.now();
    const paint=now=>{if(done||!c)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);drawCosmeticPortal(c,cosmeticId,w,h,reduced?.5:Math.min(1,(now-started)/1250));if(!reduced)cosmeticFrame=requestAnimationFrame(paint);};paint(started);
  }
  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(cosmeticFrame);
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
