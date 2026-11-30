import { SANCTUARY_REALMS } from '../../functions/shared/SanctuaryCatalog.js';

let active = null;
const TRANSITION_PALETTES = {
  3: { theme: 'purple', colors: ['#a855f7', '#7c3aed', '#e9d5ff'] },
  4: { theme: 'green', colors: ['#10b981', '#059669', '#bbf7d0'] },
  7: { theme: 'rainbow', colors: ['#a5b4fc', '#22d3ee', '#ddd6fe'], pearls: ['#fda4af', '#fdba74', '#fde68a', '#86efac', '#67e8f9', '#a5b4fc', '#d8b4fe'] },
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
    const sizeRange = Math.min(74, Math.max(42, width * .065));
    const bubbles = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const b = document.createElement('i');
      const size = 8 + scatter(i + 23) ** 2 * sizeRange;
      const x = ((i % columns) + .1 + scatter(i + 1) * .8) / columns * 100;
      const y = (Math.floor(i / columns) + scatter(i + 9)) / rows * 108 - 4;
      b.className = 'sea-pearl-bubble';
      b.style.cssText = `left:${x}%;top:${y}%;width:${size}px;--delay:${Math.round(scatter(i + 57) * 80)}ms;--drift:${(scatter(i + 91) - .5) * 44}px;--opacity:${.45 + scatter(i + 137) * .45}`;
      b.style.setProperty('--pearl', palette?.pearls?.[i % palette.pearls.length] || colors[2]);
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
