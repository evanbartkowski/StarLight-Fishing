import { SANCTUARY_REALMS } from '../../functions/shared/SanctuaryCatalog.js';

let active = null;
const TRANSITION_PALETTES = {
  1: { theme: 'aqua', colors: ['#38bfcf', '#1598b3', '#b7f3fa'], rim: '#65e5f3' },
  2: { theme: 'cyan', colors: ['#20aebc', '#0e7490', '#b3fff3'], rim: '#69f4df' },
  3: { theme: 'lavender', colors: ['#8d78da', '#6d55b8', '#e9d5ff'], rim: '#cbb0ff' },
  4: { theme: 'green', colors: ['#10b981', '#059669', '#bbf7d0'], rim: '#65efab' },
  5: { theme: 'purple', colors: ['#a855f7', '#7c3aed', '#efd9ff'], rim: '#cd8dff' },
  6: { theme: 'ember', colors: ['#d97338', '#a3412c', '#ffe1b3'], rim: '#ffad68' },
  7: { theme: 'rainbow', colors: ['#a5b4fc', '#22d3ee', '#ddd6fe'], pearls: ['#ff8fa9', '#ffbd7a', '#f9e887', '#8beaaf', '#7ce5f7', '#aab4ff', '#d9acff'] },
};
const scatter = seed => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

export function playSeaTransition(realm, onMidpoint, onComplete) {
  active?.finish();
  const palette = TRANSITION_PALETTES[realm];
  const colors = palette?.colors || SANCTUARY_REALMS[realm]?.colors || SANCTUARY_REALMS[1].colors;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const el = document.createElement('div');
  el.id = 'realm-cloud-transition';
  el.className = 'sea-bubble-transition';
  el.dataset.bubbleTheme = palette?.theme || 'pearl';
  el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--bubble', colors[0]);
  el.style.setProperty('--bubble-light', colors[2]);
  el.innerHTML = '<div class="sea-bubble-veil"></div>';

  if (!reduced) {
    const width = Math.max(320, window.innerWidth), height = Math.max(320, window.innerHeight);
    const count = Math.min(260, Math.max(180, Math.round(width * height / 4500)));
    const columns = Math.ceil(Math.sqrt(count * width / height)), rows = Math.ceil(count / columns);
    const largestSize = Math.min(176, Math.max(104, width * .14));
    const bubbles = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const b = document.createElement('i');
      const variation = scatter(i + 23), band = i % 12;
      const size = largestSize * (band < 6 ? .12 + variation * .18 : band < 10 ? .34 + variation * .30 : .72 + variation * .28);
      const x = ((i % columns) + .1 + scatter(i + 1) * .8) / columns * 100;
      const y = (Math.floor(i / columns) + scatter(i + 9)) / rows * 108 - 4;
      b.className = 'sea-pearl-bubble';
      b.style.cssText = `left:${x}%;top:${y}%;width:${size}px;--delay:${Math.round(scatter(i + 57) * 80)}ms;--drift:${(scatter(i + 91) - .5) * 44}px;--opacity:${.45 + scatter(i + 137) * .45}`;
      b.style.setProperty('--pearl', palette?.pearls?.[i % palette.pearls.length] || palette?.rim || colors[2]);
      if (palette?.theme === 'rainbow') b.style.setProperty('--rim-angle', `${Math.round(scatter(i + 173) * 360)}deg`);
      bubbles.append(b);
    }
    el.append(bubbles);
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
  }, reduced ? 140 : 500);
  return { finish, element: el };
}
