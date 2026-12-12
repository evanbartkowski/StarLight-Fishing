const star = (x, y, s) => `M${x} ${y - s}l${s * .3} ${s * .7} ${s * .7} ${s * .3}-${s * .7} ${s * .3}-${s * .3} ${s * .7}-${s * .3}-${s * .7}-${s * .7}-${s * .3} ${s * .7}-${s * .3}Z`;

const crest = (id, color) => `
<circle cx="50" cy="48" r="30" fill="url(#${id}-sea)" stroke="${color}" stroke-width="1.6"/>
<circle cx="50" cy="48" r="25.5" fill="none" stroke="${color}" stroke-opacity=".28" stroke-width="1"/>
<path d="M31 34c-1.2-6.2 2.4-11.4 7.2-12.2 1.6 3.8-.2 7.4-3.2 9.2" fill="#8fd0cb"/>
<path d="M27 40c-2.4-5.4.2-11.2 5.2-13.4 2.2 3.2 1.2 7-1.2 9.6" fill="#6eb8b4"/>
<path d="M24 47c-3.2-4.6-1.6-11 2.6-14.2 2.6 2.6 2.4 6.6.6 9.6" fill="#9ad8d2"/>
<path d="M23 54c-3.4-3.6-2.8-10 .4-13.8 2.8 2 3.2 6 1.8 9.2" fill="#7ec6c0"/>
<path d="M24 61c-3-2.6-3.4-8.4-1.2-12.4 2.6 1.4 3.6 5.2 2.6 8.4" fill="#8fd0cb"/>
<path d="M69 34c1.2-6.2-2.4-11.4-7.2-12.2-1.6 3.8.2 7.4 3.2 9.2" fill="#8fd0cb"/>
<path d="M73 40c2.4-5.4-.2-11.2-5.2-13.4-2.2 3.2-1.2 7 1.2 9.6" fill="#6eb8b4"/>
<path d="M76 47c3.2-4.6 1.6-11-2.6-14.2-2.6 2.6-2.4 6.6-.6 9.6" fill="#9ad8d2"/>
<path d="M77 54c3.4-3.6 2.8-10-.4-13.8-2.8 2-3.2 6-1.8 9.2" fill="#7ec6c0"/>
<path d="M76 61c3-2.6 3.4-8.4 1.2-12.4-2.6 1.4-3.6 5.2-2.6 8.4" fill="#8fd0cb"/>
<path d="M34 30.5 38.2 18.2 46.4 25.2 50 12.5 53.6 25.2 61.8 18.2 66 30.5Z" fill="url(#${id}-gold)" stroke="#fff6d2" stroke-width=".7" stroke-linejoin="round"/>
<path d="M36.5 29.2h27" fill="none" stroke="#fff1c2" stroke-width="1.1"/>
<circle cx="41.5" cy="27.6" r="1.15" fill="#153c57"/>
<circle cx="50" cy="27.2" r="1.25" fill="#153c57"/>
<circle cx="58.5" cy="27.6" r="1.15" fill="#153c57"/>
<circle cx="50" cy="36.5" r="4.2" fill="none" stroke="${color}" stroke-width="2.2"/>
<path d="M50 40.4v22.2" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M39.5 46.2h21" fill="none" stroke="${color}" stroke-width="2.3" stroke-linecap="round"/>
<path d="M36.2 62.5c2.2 7.4 7.4 11.2 13.8 11.2s11.6-3.8 13.8-11.2" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
<path d="M36.2 62.5 31.4 69.2M63.8 62.5 68.6 69.2" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M22 78c8-6 16-6 22 0s14 6 22 0" fill="none" stroke="#9ed4cf" stroke-width="1.7" stroke-linecap="round"/>
<path d="M26 83c6-4 12-4 17 0s11 4 17 0" fill="none" stroke="#c7ebe7" stroke-width="1.2" stroke-linecap="round"/>
`;

export function endingArtwork(kind = 'crest', rank = 0) {
  const color = ['#e8cd8c', '#c9dce8', '#d8ac8b'][rank % 3];
  const id = `ending-${kind}-${rank}`;
  const medal = `<path d="m32 12 9 24 9-13 9 13 9-24-14 3-4 7-4-7Z" fill="#648a98" stroke="#c7d6c5"/><path d="m33 12 8 23m26-23-8 23" fill="none" stroke="${color}" stroke-width="2"/><circle cx="50" cy="56" r="26" fill="url(#${id}-gold)" stroke="#f0e7c9" stroke-width="1.3"/><circle cx="50" cy="56" r="21" fill="url(#${id}-sea)" stroke="${color}"/><path d="${star(50, 55, 13)}" fill="${color}"/><path d="M32 69q-5-10-2-18m38 18q5-10 2-18" fill="none" stroke="${color}"/>`;
  const icon = kind === 'crest'
    ? crest(id, color)
    : kind === 'medal'
      ? medal
      : kind === 'anchor'
        ? `<circle cx="50" cy="21" r="8" fill="none" stroke="${color}" stroke-width="3"/><path d="M50 29v45M32 43h36M24 55q0 22 26 22t26-22M24 55l-7 10m59-10 7 10" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`
        : kind === 'arrow'
          ? `<path d="M23 49h49M56 31l18 18-18 18" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
          : `<ellipse cx="50" cy="48" rx="34" ry="13" transform="rotate(-28 50 48)" fill="none" stroke="#9ebfc7" stroke-width="1.4"/><circle cx="50" cy="48" r="23" fill="url(#${id}-sea)" stroke="${color}"/><path d="${star(50, 48, 14)}${star(77, 22, 5)}${star(19, 65, 4)}" fill="${color}"/>`;
  return `<svg class="ending-art ending-art-${kind}" viewBox="0 0 100 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${id}-gold" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#fff6d4"/><stop offset=".48" stop-color="${color}"/><stop offset="1" stop-color="#8d7044"/></linearGradient><radialGradient id="${id}-sea" cx="42%" cy="36%"><stop stop-color="#3d6d88"/><stop offset="1" stop-color="#0c243c"/></radialGradient></defs>${icon}</svg>`;
}
