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
  el.style.setProperty('--bubble-deep', colors[1]);
  el.style.setProperty('--bubble-light', colors[2]);
  el.innerHTML = '<div class="sea-bubble-veil"></div>';

  if (!reduced) {
    const width = Math.max(320, window.innerWidth), height = Math.max(320, window.innerHeight);
    const cellSize = Math.min(140, Math.max(56, Math.min(width, height) / 10));
    const columns = Math.ceil(width / cellSize), rows = Math.ceil(height / cellSize);
    const largestSize = Math.min(176, Math.max(104, width * .14));
    const cover = document.createElement('div'), foreground = document.createElement('div');
    cover.className = 'sea-bubble-field sea-bubble-cover';
    foreground.className = 'sea-bubble-field sea-bubble-foreground';
    const addBubble = (field, x, y, size, index, opacity, drift) => {
      const b = document.createElement('i');
      b.className = 'sea-pearl-bubble';
      b.style.cssText = `left:${x + drift}px;top:${y}px;width:${size}px;margin-left:${-size / 2}px;margin-top:${-size / 2}px;--opacity:${opacity}`;
      b.style.setProperty('--pearl', palette?.pearls?.[index % palette.pearls.length] || palette?.rim || colors[2]);
      if (palette?.theme === 'rainbow') b.style.setProperty('--rim-angle', `${Math.round(scatter(index + 173) * 360)}deg`);
      field.append(b);
    };

    // Every cell, including the viewport edges, lies inside an overlapping bubble.
    let index = 0;
    for (let row = -1; row <= rows; row++) for (let col = -1; col <= columns; col++) {
      const x = (col + .5 + (scatter(index + 1) - .5) * .08) * cellSize;
      const y = (row + .5 + (scatter(index + 9) - .5) * .08) * cellSize;
      const size = cellSize * (1.85 + scatter(index + 23) * .45);
      addBubble(cover, x, y, size, index, .72 + scatter(index + 137) * .24, (scatter(index + 91) - .5) * cellSize * .08);
      index++;
    }
    const count = Math.max(index + 240, Math.min(1100, Math.max(560, Math.ceil(width * height / 1300))));
    const coverCount = index, detailCount = count - coverCount;
    const detailColumns = Math.ceil(Math.sqrt(detailCount * width / height)), detailRows = Math.ceil(detailCount / detailColumns);
    for (; index < count; index++) {
      const i = index - coverCount, variation = scatter(index + 23), band = index % 12;
      const size = largestSize * (band < 6 ? .12 + variation * .18 : band < 10 ? .34 + variation * .30 : .72 + variation * .28);
      const x = ((i % detailColumns) + scatter(index + 1)) / detailColumns * width;
      const y = (Math.floor(i / detailColumns) + scatter(index + 9)) / detailRows * height;
      addBubble(foreground, x, y, size, index, .70 + scatter(index + 137) * .28, (scatter(index + 91) - .5) * 24);
    }
    el.append(cover, foreground);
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
