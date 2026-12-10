// Original vector illustration: lacquered sea chest, brass anchor lock, rope,
// and a perched scarlet macaw. Nested groups keep its feet on the lid as it idles.
export function captainsChestArtwork(id){
 const g=name=>`${id}-${name}`;
 return `<svg class="captain-chest-art" viewBox="0 0 144 128" aria-hidden="true" focusable="false">
 <defs>
  <linearGradient id="${g('wood')}" x2=".2" y2="1"><stop stop-color="#aa674c"/><stop offset=".5" stop-color="#704536"/><stop offset="1" stop-color="#412f32"/></linearGradient>
  <linearGradient id="${g('lid')}" x2=".6" y2="1"><stop stop-color="#b97e59"/><stop offset=".5" stop-color="#7d4e3c"/><stop offset="1" stop-color="#503638"/></linearGradient>
  <linearGradient id="${g('brass')}" x2=".4" y2="1"><stop stop-color="#fff0b9"/><stop offset=".43" stop-color="#d8ad60"/><stop offset="1" stop-color="#8f642d"/></linearGradient>
  <linearGradient id="${g('enamel')}" x2="1" y2="1"><stop stop-color="#447a87"/><stop offset="1" stop-color="#163e55"/></linearGradient>
  <linearGradient id="${g('scarlet')}" x2=".6" y2="1"><stop stop-color="#edab6f"/><stop offset=".3" stop-color="#d96751"/><stop offset="1" stop-color="#9b424a"/></linearGradient>
  <linearGradient id="${g('wing')}" x2="1" y2="1"><stop stop-color="#79b891"/><stop offset=".5" stop-color="#428d9f"/><stop offset="1" stop-color="#315876"/></linearGradient>
 </defs>
 <ellipse cx="71" cy="120" rx="57" ry="5" fill="#061b3045"/>
 <g stroke="#26343d" stroke-width="1.3" stroke-linejoin="round">
  <path d="m19 72 29-17 77 12-25 19Z" fill="#322d32"/>
  <path d="m99 79 26-16-3 39-23 16Z" fill="#4e3a33"/>
  <path d="m20 72 79 9v37l-76-12Z" fill="url(#${g('wood')})"/>
  <path d="m25 84 69 9m-68-1 67 9m-66 0 66 9m10-22 17-11m-17 20 17-11" fill="none" stroke="#d6a274" stroke-width=".8" opacity=".3"/>
  <path d="M20 72C13 53 24 37 47 37l56 8q23 2 22 18L99 81Z" fill="url(#${g('lid')})"/>
  <path d="M20 72q-5-23 18-28l62 10q15 3 17 14L99 81Z" fill="#583c34" opacity=".28" stroke="none"/>
  <path d="m21 61 78 10 22-13M24 51l75 11 18-12M31 43l67 10" fill="none" stroke="#e6b17c" stroke-width=".9" opacity=".3"/>
  <path d="M34 76q-8-27 14-38l10 2q-21 12-13 37l3 32-10-2Zm45 5q-5-28 13-37l10 1q-18 12-13 35l1 36-10-1Z" fill="url(#${g('brass')})"/>
  <path d="m20 69 79 10 26-17v6L99 86l-79-10Z" fill="url(#${g('brass')})"/>
  <path d="m23 102 76 12 23-16v6l-23 16-76-12Z" fill="url(#${g('brass')})"/>
  <path d="m24 77 9 1v9l-9-1Zm0 18 9 2v10l-9-2Zm65-8 9 1v9l-9-1Zm0 18 9 1v10l-9-1Z" fill="#cdad75"/>
  <path d="m53 81 22 3v18q-11 11-22-2Z" fill="url(#${g('enamel')})" stroke="#e1c48b" stroke-width="1.5"/>
  <path d="M64 89v13m-6-10h12m-17 5q1 9 11 9t11-7m-11 7-4-4m4 4 4-3" fill="none" stroke="#ebd59c" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="64" cy="87" r="2.6" fill="none" stroke="#f3dda8" stroke-width="1.4"/>
  <path d="M29 77q-13 11-7 22t18-7" fill="none" stroke="#66523b" stroke-width="4"/>
  <path d="M29 77q-13 11-7 22t18-7" fill="none" stroke="#ccba8c" stroke-width="2.5" stroke-dasharray="1 2"/>
  <path d="M110 83v13q7 0 7-10" fill="none" stroke="#d2b377" stroke-width="2.5"/>
  <g fill="#74512e" stroke="#f5d89a" stroke-width=".55">
   <circle cx="41" cy="79" r="1.35"/><circle cx="43" cy="101" r="1.35"/><circle cx="83" cy="85" r="1.35"/><circle cx="84" cy="107" r="1.35"/><circle cx="110" cy="74" r="1.1"/>
  </g>
  <path d="m22 57 4 1m72 23 18-12" stroke="#ffebbd" opacity=".65" fill="none"/>
 </g>
 <g class="captains-parrot" stroke="#32434a" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round">
  <g class="parrot-tail">
   <path d="M102 35q16 16 10 40-8-8-11-28Z" fill="#376d8d"/>
   <path d="M103 39q7 18 6 28" fill="none" stroke="#8ab6bf" stroke-width="1.4"/>
   <path d="M106 36q14 10 14 28-7-3-13-17Z" fill="#d8b367"/>
  </g>
  <path d="M91 25q-13 9-5 21 7 9 18 1 10-11-1-22Z" fill="url(#${g('scarlet')})"/>
  <path d="M88 29q-6 11 3 17l7-1q-8-7-5-17Z" fill="#efbb7f" stroke="none"/>
  <g class="parrot-wing">
   <path d="M98 26q19 3 9 22-13-2-15-14Z" fill="url(#${g('wing')})"/>
   <path d="m97 32 6 10m-2-12 5 11m-12-6 7 9" fill="none" stroke="#b3cba3" stroke-width="1" opacity=".8"/>
   <path d="m98 42 9 6 4-8" fill="#416f9b"/>
  </g>
  <path d="m93 47-2 5m11-5 2 6m-16-1 7 1m6 0 7 1" stroke="#d9bc84" stroke-width="1.9" fill="none"/>
  <g class="parrot-head">
   <path d="M91 24q-7-10 1-17 11-5 17 5 5 12-7 17Z" fill="url(#${g('scarlet')})"/>
   <path d="M93 9q-4-3-2-6l5 4m1 0-1-4 5 4" fill="#df9b6d" stroke-width=".7"/>
   <path d="M102 12q10 1 6 12-10 5-10-5Z" fill="#e7ddc4"/>
   <path d="m100 18 5 1m-5 3 4 1" stroke="#ae8f7c" stroke-width=".6"/>
   <path d="M109 15q13 0 11 12-8 0-10-7l-3 3Z" fill="#d6b26e"/>
   <path d="M116 19q7 8 1 14l-1-7-5-4Z" fill="#34434b"/>
   <g class="parrot-eye"><circle cx="104" cy="15" r="2.1" fill="#263c46"/><circle cx="104.6" cy="14.4" r=".65" fill="#fff7db" stroke="none"/></g>
   <circle cx="112" cy="18" r=".6" fill="#665239" stroke="none"/>
  </g>
 </g>
 <g class="chest-sparkle" fill="#fae7ae"><path d="m27 33 1.2 4.8L33 39l-4.8 1.2L27 45l-1.2-4.8L21 39l4.8-1.2Z"/><circle cx="117" cy="104" r="1.1"/></g>
 </svg>`;
}
