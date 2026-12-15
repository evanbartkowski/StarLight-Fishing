// EmporiumCrateArt.js — Bespoke celestial vector SVG illustrations for Starlight Emporium
// Mystery Crates, the Monthly Gem Pass crest, Starlight Gem badge icons, and crate reward emblems.

export function gemBadgeSvg(className = 'emp-gem-ico') {
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" aria-hidden="true"><polygon points="12,2 20.5,8.2 17.6,19 12,22.2 6.4,19 3.5,8.2" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.35"/><polygon points="12,2 20.5,8.2 12,11 3.5,8.2" fill="#e0f2fe" opacity=".78"/><polygon points="12,11 20.5,8.2 17.6,19 12,22.2" fill="#0284c7" opacity=".56"/><polygon points="12,5.6 15.8,8.8 12,17.4 8.2,8.8" fill="#ffffff" opacity=".34"/></svg>`;
}

function crateCrackOverlay(uid, lightColor = '#fef08a', coreColor = '#67e8f9') {
  return `<g class="emp-crate-crack" aria-hidden="true">
    <path class="emp-crate-beam emp-crate-beam-a" d="M90 66L38 4h104z" fill="url(#${uid}_crackBeam)" opacity=".72"/>
    <path class="emp-crate-beam emp-crate-beam-b" d="M90 66L54 0h72z" fill="url(#${uid}_crackBeam)" opacity=".92"/>
    <ellipse cx="90" cy="61" rx="48" ry="8.5" fill="url(#${uid}_crackSeam)" opacity=".96"/>
    <path d="M44 61c15-3 31-4 46-3 15-1 31 0 46 3" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity=".95"/>
    <circle cx="90" cy="60" r="15" fill="${coreColor}" opacity=".34"/>
    <g class="emp-crate-spark emp-crate-spark-1">
      <path d="M90 30l2.2 6 6 2.2-6 2.2-2.2 6-2.2-6-6-2.2 6-2.2z" fill="#ffffff"/>
    </g>
    <g class="emp-crate-spark emp-crate-spark-2">
      <circle cx="67" cy="40" r="2.2" fill="${lightColor}"/>
      <circle cx="115" cy="36" r="2.5" fill="${coreColor}"/>
    </g>
    <g class="emp-crate-spark emp-crate-spark-3">
      <circle cx="80" cy="24" r="1.7" fill="#ffffff"/>
      <circle cx="102" cy="27" r="1.9" fill="${lightColor}"/>
    </g>
  </g>`;
}

function crackBeamDef(uid, colorA = '#fef9c3', colorB = '#67e8f9') {
  return `<linearGradient id="${uid}_crackBeam" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0%" stop-color="#ffffff" stop-opacity=".95"/>
    <stop offset="32%" stop-color="${colorA}" stop-opacity=".62"/>
    <stop offset="72%" stop-color="${colorB}" stop-opacity=".18"/>
    <stop offset="100%" stop-color="${colorB}" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="${uid}_crackSeam" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
    <stop offset="48%" stop-color="${colorA}" stop-opacity=".92"/>
    <stop offset="100%" stop-color="${colorB}" stop-opacity="0"/>
  </radialGradient>`;
}

export function monthlyPassArtwork(id = 'pass') {
  const uid = `mp_${String(id).replace(/[^a-z0-9_]/gi, '')}`;
  return `<svg class="gem-pass-svg" viewBox="0 0 220 170" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="${uid}_bg" cx="52%" cy="48%" r="56%">
        <stop offset="0%" stop-color="#67e8f9" stop-opacity=".56"/>
        <stop offset="38%" stop-color="#818cf8" stop-opacity=".34"/>
        <stop offset="68%" stop-color="#f472b6" stop-opacity=".14"/>
        <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${uid}_moon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fffbeb"/>
        <stop offset="48%" stop-color="#f5d08a"/>
        <stop offset="100%" stop-color="#c99346"/>
      </linearGradient>
      <linearGradient id="${uid}_gem" x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stop-color="#f0f9ff"/>
        <stop offset="28%" stop-color="#a5f3fc"/>
        <stop offset="62%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#4f46e5"/>
      </linearGradient>
      <linearGradient id="${uid}_ribbonA" x1="0" y1="0.5" x2="1" y2="0.2">
        <stop offset="0%" stop-color="#67e8f9" stop-opacity="0"/>
        <stop offset="35%" stop-color="#a5f3fc" stop-opacity=".75"/>
        <stop offset="68%" stop-color="#f0abfc" stop-opacity=".72"/>
        <stop offset="100%" stop-color="#fef08a" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${uid}_ribbonB" x1="1" y1="0.2" x2="0" y2="0.8">
        <stop offset="0%" stop-color="#fef08a" stop-opacity="0"/>
        <stop offset="45%" stop-color="#7dd3fc" stop-opacity=".75"/>
        <stop offset="80%" stop-color="#818cf8" stop-opacity=".5"/>
        <stop offset="100%" stop-color="#67e8f9" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${uid}_ring" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f5d08a" stop-opacity=".15"/>
        <stop offset="50%" stop-color="#fef08a" stop-opacity=".95"/>
        <stop offset="100%" stop-color="#67e8f9" stop-opacity=".18"/>
      </linearGradient>
    </defs>
    <circle class="gem-pass-halo" cx="110" cy="84" r="82" fill="url(#${uid}_bg)"/>
    <g class="gem-pass-ribbons" aria-hidden="true">
      <path class="gem-pass-ribbon gem-pass-ribbon-a" d="M22 106C54 58 104 42 152 62c24 10 38 14 48 6" stroke="url(#${uid}_ribbonA)" stroke-width="5.5" stroke-linecap="round" opacity=".56"/>
      <path class="gem-pass-ribbon gem-pass-ribbon-b" d="M26 70c32 30 88 52 138 24 18-10 29-20 38-22" stroke="url(#${uid}_ribbonB)" stroke-width="4.2" stroke-linecap="round" opacity=".52"/>
    </g>
    <g class="gem-pass-orbit">
      <ellipse cx="110" cy="88" rx="84" ry="27" transform="rotate(-14 110 88)" stroke="url(#${uid}_ring)" stroke-width="1.8"/>
      <ellipse cx="110" cy="88" rx="68" ry="20" transform="rotate(11 110 88)" stroke="#a5f3fc" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="3 5"/>
      <circle cx="188" cy="68" r="3.2" fill="#fef08a"/>
      <circle cx="34" cy="108" r="2.6" fill="#67e8f9"/>
    </g>
    <g class="gem-pass-orbit-reverse">
      <ellipse cx="114" cy="85" rx="52" ry="44" transform="rotate(24 114 85)" stroke="#f0abfc" stroke-opacity=".38" stroke-width="1" stroke-dasharray="2 6"/>
      <circle cx="156" cy="48" r="2.4" fill="#f9a8d4"/>
      <circle cx="72" cy="122" r="2.2" fill="#fde68a"/>
    </g>
    <path d="M104 28a52 52 0 1 0 38 96a42 42 0 1 1 -38 -96z" fill="url(#${uid}_moon)" opacity=".95"/>
    <path d="M102 34a46 46 0 1 0 32 84a38 38 0 1 1 -32 -84z" fill="#fffbeb" opacity=".3"/>
    <g class="gem-pass-crystal">
      <polygon points="118,32 150,65 140,118 118,140 96,118 86,65" fill="url(#${uid}_gem)" stroke="#e0f2fe" stroke-width="1.6"/>
      <polygon points="118,32 150,65 118,79 86,65" fill="#f0f9ff" opacity=".78"/>
      <polygon points="118,79 150,65 140,118 118,140" fill="#1d4ed8" opacity=".46"/>
      <polygon points="118,79 86,65 96,118 118,140" fill="#7dd3fc" opacity=".42"/>
      <polygon class="gem-pass-prism-core" points="118,48 135,68 118,118 101,68" fill="#ffffff" opacity=".36"/>
      <line x1="118" y1="32" x2="118" y2="140" stroke="#f0f9ff" stroke-opacity=".55" stroke-width="1"/>
      <line x1="86" y1="65" x2="150" y2="65" stroke="#ffffff" stroke-opacity=".35" stroke-width=".9"/>
    </g>
    <path class="gem-pass-twinkle" d="M46 42l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fef08a"/>
    <path class="gem-pass-twinkle gem-pass-twinkle-b" d="M174 44l2.2 5.8 5.8 2.2-5.8 2.2-2.2 5.8-2.2-5.8-5.8-2.2 5.8-2.2z" fill="#bae6fd"/>
    <path class="gem-pass-twinkle" d="M168 118l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#f9a8d4" opacity=".92"/>
    <circle class="gem-pass-mote" cx="58" cy="122" r="2.2" fill="#7dd3fc" opacity=".82"/>
    <circle class="gem-pass-mote gem-pass-mote-b" cx="158" cy="72" r="2" fill="#fef9c3" opacity=".88"/>
    <circle class="gem-pass-mote" cx="76" cy="36" r="1.7" fill="#e0f2fe" opacity=".84"/>
  </svg>`;
}

export function emporiumCrateSvg(theme = 'tidepool', id = '') {
  const uid = `ec_${String(theme)}_${String(id).replace(/[^a-z0-9_]/gi, '')}`;

  if (theme === 'tidepool') {
    return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_glow" cx="50%" cy="56%" r="50%">
          <stop offset="0%" stop-color="#2dd4bf" stop-opacity=".46"/>
          <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_wood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#6b513e"/>
          <stop offset="55%" stop-color="#48362a"/>
          <stop offset="100%" stop-color="#291f19"/>
        </linearGradient>
        <linearGradient id="${uid}_lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8b6c53"/>
          <stop offset="100%" stop-color="#3f2f25"/>
        </linearGradient>
        <linearGradient id="${uid}_glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ccfbf1"/>
          <stop offset="50%" stop-color="#2dd4bf"/>
          <stop offset="100%" stop-color="#0f766e"/>
        </linearGradient>
        <linearGradient id="${uid}_brass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="50%" stop-color="#ca9954"/>
          <stop offset="100%" stop-color="#7c572a"/>
        </linearGradient>
        ${crackBeamDef(uid, '#99f6e4', '#5eead4')}
      </defs>
      <ellipse cx="90" cy="80" rx="76" ry="50" fill="url(#${uid}_glow)"/>
      <ellipse cx="90" cy="120" rx="56" ry="9" fill="#04101c" opacity=".68"/>
      <rect x="34" y="61" width="112" height="55" rx="9" fill="url(#${uid}_wood)" stroke="#94a3b8" stroke-opacity=".42" stroke-width="1.5"/>
      <path d="M40 76h100M40 96h100" stroke="#231914" stroke-opacity=".55" stroke-width="1.3"/>
      <rect x="46" y="70" width="88" height="36" rx="5" fill="#102b36" stroke="#2dd4bf" stroke-opacity=".65" stroke-width="1.3"/>
      <path d="M50 88c14-10 26 8 40-2s26-8 40 2v14H50z" fill="url(#${uid}_glass)" opacity=".86"/>
      <circle cx="70" cy="83" r="3" fill="#ffffff" opacity=".45"/>
      <rect x="52" y="62" width="10" height="54" rx="2.5" fill="url(#${uid}_brass)" stroke="#fef08a" stroke-opacity=".5" stroke-width=".9"/>
      <rect x="118" y="62" width="10" height="54" rx="2.5" fill="url(#${uid}_brass)" stroke="#fef08a" stroke-opacity=".5" stroke-width=".9"/>
      <circle cx="57" cy="107" r="1.6" fill="#fef9c3"/><circle cx="123" cy="107" r="1.6" fill="#fef9c3"/>
      <g class="emp-crate-lid">
        <path d="M30 60c0-17 15-29 60-29s60 12 60 29v5H30z" fill="url(#${uid}_lid)" stroke="#cbd5e1" stroke-opacity=".4" stroke-width="1.5"/>
        <path d="M42 46c16-6 80-6 96 0" stroke="#f8fafc" stroke-opacity=".18" stroke-width="1.4" stroke-linecap="round"/>
        <rect x="52" y="33" width="10" height="29" rx="2.5" fill="url(#${uid}_brass)" stroke="#fef08a" stroke-opacity=".5" stroke-width=".9"/>
        <rect x="118" y="33" width="10" height="29" rx="2.5" fill="url(#${uid}_brass)" stroke="#fef08a" stroke-opacity=".5" stroke-width=".9"/>
        <rect x="31" y="59" width="118" height="6" rx="3" fill="url(#${uid}_brass)"/>
        <circle cx="57" cy="44" r="1.6" fill="#fef9c3"/><circle cx="123" cy="44" r="1.6" fill="#fef9c3"/>
        <circle cx="90" cy="64" r="12" fill="#0f3d3e" stroke="#fde68a" stroke-width="2.1"/>
        <polygon points="90,55 97,64 90,73 83,64" fill="#99f6e4" stroke="#ffffff" stroke-width="1"/>
      </g>
      <path d="M148 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#99f6e4"/>
      <circle cx="38" cy="42" r="2.2" fill="#99f6e4" opacity=".88"/>
      ${crateCrackOverlay(uid, '#ccfbf1', '#2dd4bf')}
    </svg>`;
  }

  if (theme === 'galleon') {
    return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_glow" cx="50%" cy="54%" r="52%">
          <stop offset="0%" stop-color="#f59e0b" stop-opacity=".48"/>
          <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_hull" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#853d1c"/>
          <stop offset="55%" stop-color="#592612"/>
          <stop offset="100%" stop-color="#2e1208"/>
        </linearGradient>
        <linearGradient id="${uid}_brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef9c3"/>
          <stop offset="48%" stop-color="#d97706"/>
          <stop offset="100%" stop-color="#78350f"/>
        </linearGradient>
        ${crackBeamDef(uid, '#fef08a', '#f59e0b')}
      </defs>
      <ellipse cx="90" cy="78" rx="78" ry="50" fill="url(#${uid}_glow)"/>
      <ellipse cx="90" cy="120" rx="58" ry="10" fill="#040d18" opacity=".68"/>
      <path d="M34 61h112l-8 55H42z" fill="url(#${uid}_hull)" stroke="#d97706" stroke-width="1.8"/>
      <path d="M51 62v54M129 62v54" stroke="url(#${uid}_brass)" stroke-width="9"/>
      <path d="M37 86h106" stroke="#92400e" stroke-width="3.2" opacity=".82"/>
      <path d="M62 72v36M118 72v36" stroke="#451a03" stroke-opacity=".45" stroke-width="1.3"/>
      <circle cx="51" cy="102" r="2.2" fill="#fef08a"/><circle cx="129" cy="102" r="2.2" fill="#fef08a"/>
      <g class="emp-crate-lid">
        <path d="M30 60c0-21 18-34 60-34s60 13 60 34z" fill="#6f2f16" stroke="url(#${uid}_brass)" stroke-width="2.1"/>
        <path d="M40 44c18-8 82-8 100 0" stroke="#fde68a" stroke-opacity=".28" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M51 31v30M129 31v30" stroke="url(#${uid}_brass)" stroke-width="9"/>
        <path d="M32 60h116" stroke="#fef08a" stroke-width="2.8" opacity=".9"/>
        <circle cx="51" cy="45" r="2.2" fill="#fef08a"/><circle cx="129" cy="45" r="2.2" fill="#fef08a"/>
        <polygon points="90,48 107,63 101,81 79,81 73,63" fill="url(#${uid}_brass)" stroke="#fef9c3" stroke-width="1.4"/>
        <polygon points="90,56 98,65 90,74 82,65" fill="#fde047" stroke="#ffffff" stroke-width=".9"/>
      </g>
      <path d="M30 33l2.2 5.5 5.5 2.2-5.5 2.2L30 48.4l-2.2-5.5-5.5-2.2 5.5-2.2z" fill="#fde047"/>
      <path d="M150 38l1.8 4.5 4.5 1.8-4.5 1.8-1.8 4.5-1.8-4.5-4.5-1.8 4.5-1.8z" fill="#fef08a"/>
      ${crateCrackOverlay(uid, '#fef9c3', '#fbbf24')}
    </svg>`;
  }

  if (theme === 'astral') {
    return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_glow" cx="50%" cy="52%" r="54%">
          <stop offset="0%" stop-color="#818cf8" stop-opacity=".54"/>
          <stop offset="60%" stop-color="#38bdf8" stop-opacity=".22"/>
          <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3b3696"/>
          <stop offset="55%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#0c1328"/>
        </linearGradient>
        <linearGradient id="${uid}_silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="50%" stop-color="#a5b4fc"/>
          <stop offset="100%" stop-color="#6366f1"/>
        </linearGradient>
        ${crackBeamDef(uid, '#e0e7ff', '#38bdf8')}
      </defs>
      <ellipse cx="90" cy="74" rx="87" ry="65" fill="url(#${uid}_glow)"/>
      <g stroke="#adbcff" stroke-width=".8">
        <circle cx="90" cy="68" r="55" stroke-dasharray="1 4"/>
        <ellipse cx="90" cy="74" rx="83" ry="22" transform="rotate(-25 90 74)"/>
        <ellipse cx="90" cy="74" rx="78" ry="29" transform="rotate(24 90 74)" stroke="#8eeeff"/>
      </g>
      <g class="astral-shards">
        ${[[21,63],[151,29],[162,78],[29,101],[47,24],[134,109]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i*41}) scale(${i%2?.65:1})"><path d="M0 -12L5 0L0 10L-5 0Z" fill="url(#${uid}_silver)" stroke="#defcff"/><path d="M0 -12L0 10L-5 0Z" fill="#9165e6"/></g>`).join('')}
      </g>
      <path d="M37 60L41 104L90 128L139 104L143 60Z" fill="url(#${uid}_body)" stroke="url(#${uid}_silver)" stroke-width="3"/>
      <path d="M90 77V126L138 103L142 61Z" fill="#0d1437"/>
      <g class="emp-crate-lid">
       <path d="M35 59L46 35L90 18L134 35L145 59L90 83Z" fill="url(#${uid}_body)" stroke="#ffdfa2" stroke-width="2"/>
       <path d="M46 35L90 55L134 35L90 18Z" fill="url(#${uid}_silver)"/>
       <path d="M57 35L90 22L123 35L90 49Z" fill="#3c317e" stroke="#ebecff"/>
       <path d="M37 55L90 77L143 55M49 39L90 58L131 39M64 46L56 63M116 46L124 63" stroke="#ffdfac" stroke-width="2"/>
       <path d="M90 6L104 32L90 49L76 32Z" fill="url(#${uid}_silver)" stroke="#f3e8ff"/>
       <path d="M90 6L96 32L90 49L83 32Z" fill="#63eaff"/><path d="M90 6L96 32L90 30L83 32Z" fill="white"/>
      </g>
      ${[1,-1].map(k=>`<g transform="translate(90 0) scale(${k} 1)">
        <path d="M47 67L44 101L5 120M5 87L39 72L37 97L8 111Z" stroke="#c5b8fa" stroke-width="1.3"/>
        <path d="M53 62L50 86L42 77L39 69ZM50 94L50 107L33 113L38 102Z" fill="url(#${uid}_silver)" stroke="#ffe5ae"/>
        <path class="astral-seal" d="M1 82L54 58M18 104Q31 91 21 83Q32 82 29 94L34 91M28 82L32 78" stroke="#79f8ff" stroke-width="2"/>
        <path d="M13 90L17 94L14 102L10 97Z" fill="#e4cfff"/>
      </g>`).join('')}
      <circle cx="90" cy="80" r="19" fill="url(#${uid}_body)" stroke="#eed2a1" stroke-width="2"/>
      <circle cx="90" cy="80" r="15" stroke="#abbfff" stroke-dasharray="1 3"/>
      <path class="astral-seal" d="M90 54L96 73L110 80L96 85L90 106L84 86L70 80L84 74Z" fill="url(#${uid}_silver)" stroke="#a8faff"/>
      <path d="M90 66L97 80L90 94L83 80Z" fill="#4f62cb" stroke="#fff"/><path d="M90 67L90 93L84 80Z" fill="#80fcff"/>
      <g class="astral-seal" fill="#fffce2">${[[13,39],[39,24],[167,56],[123,18],[90,79],[29,86],[149,95]].map(([x,y])=>`<path d="M${x} ${y}l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>`).join('')}</g>
      ${crateCrackOverlay(uid, '#e0e7ff', '#38bdf8')}
    </svg>`;
  }

  if (theme === 'menagerie') {
    return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_glow" cx="50%" cy="54%" r="52%">
          <stop offset="0%" stop-color="#f472b6" stop-opacity=".5"/>
          <stop offset="55%" stop-color="#a855f7" stop-opacity=".22"/>
          <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_velvet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#831843"/>
          <stop offset="52%" stop-color="#581c4c"/>
          <stop offset="100%" stop-color="#221030"/>
        </linearGradient>
        <linearGradient id="${uid}_gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef9c3"/>
          <stop offset="50%" stop-color="#f5c97a"/>
          <stop offset="100%" stop-color="#b47b38"/>
        </linearGradient>
        ${crackBeamDef(uid, '#fbcfe8', '#fde68a')}
      </defs>
      <ellipse cx="90" cy="76" rx="78" ry="52" fill="url(#${uid}_glow)"/>
      <ellipse cx="90" cy="120" rx="56" ry="9" fill="#060814" opacity=".65"/>
      <rect x="37" y="61" width="106" height="55" rx="15" fill="url(#${uid}_velvet)" stroke="url(#${uid}_gold)" stroke-width="2.1"/>
      <path d="M63 64c2 18 1 36-2 51M117 64c-2 18-1 36 2 51" stroke="url(#${uid}_gold)" stroke-width="3.6" opacity=".92"/>
      <g class="emp-crate-lid">
        <path d="M35 62c4-25 23-37 55-37s51 12 55 37z" fill="#701a5c" stroke="url(#${uid}_gold)" stroke-width="2.1"/>
        <path d="M48 45c14-9 70-9 84 0" stroke="#fbcfe8" stroke-opacity=".28" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M61 27c4 10 4 24 2 35M119 27c-4 10-4 24-2 35" stroke="url(#${uid}_gold)" stroke-width="3.6" opacity=".92"/>
        <path d="M37 64h106" stroke="#fde68a" stroke-width="2.4" opacity=".9"/>
        <circle cx="90" cy="67" r="14.5" fill="#2e1036" stroke="url(#${uid}_gold)" stroke-width="2.3"/>
        <path d="M84 66a5 5 0 1 1 10 0c0 4-5 7-5 7s-5-3-5-7z" fill="#f9a8d4"/>
        <circle cx="82" cy="60" r="2.2" fill="#fbcfe8"/>
        <circle cx="90" cy="58" r="2.2" fill="#fbcfe8"/>
        <circle cx="98" cy="60" r="2.2" fill="#fbcfe8"/>
      </g>
      <path d="M34 38l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#fbcfe8"/>
      <path d="M148 34l2.2 5.5 5.5 2.2-5.5 2.2-2.2 5.5-2.2-5.5-5.5-2.2 5.5-2.2z" fill="#fde68a"/>
      ${crateCrackOverlay(uid, '#fbcfe8', '#f472b6')}
    </svg>`;
  }

  if (theme === 'eternal') {
    return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_glow" cx="50%" cy="52%" r="55%">
          <stop offset="0%" stop-color="#67e8f9" stop-opacity=".54"/>
          <stop offset="48%" stop-color="#c084fc" stop-opacity=".3"/>
          <stop offset="100%" stop-color="#050816" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_void" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e1b4b"/>
          <stop offset="48%" stop-color="#090d22"/>
          <stop offset="100%" stop-color="#030712"/>
        </linearGradient>
        <linearGradient id="${uid}_rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e0f2fe"/>
          <stop offset="45%" stop-color="#67e8f9"/>
          <stop offset="100%" stop-color="#f472b6"/>
        </linearGradient>
        ${crackBeamDef(uid, '#a5f3fc', '#f472b6')}
      </defs>
      <circle cx="90" cy="70" r="66" fill="url(#${uid}_glow)"/>
      <ellipse cx="90" cy="72" rx="80" ry="22" transform="rotate(-16 90 72)" stroke="#67e8f9" stroke-opacity=".68" stroke-width="1.6"/>
      <ellipse cx="90" cy="72" rx="76" ry="20" transform="rotate(16 90 72)" stroke="#f472b6" stroke-opacity=".5" stroke-width="1.3" stroke-dasharray="4 4"/>
      <polygon points="31,70 149,70 135,116 45,116" fill="url(#${uid}_void)" stroke="url(#${uid}_rim)" stroke-width="2.4"/>
      <path d="M58 70v46M122 70v46" stroke="url(#${uid}_rim)" stroke-width="2.2" opacity=".82"/>
      <g class="emp-crate-lid">
        <path d="M68 24l11 10 11-16 11 16 11-10-4 18H72z" fill="url(#${uid}_rim)"/>
        <polygon points="42,42 138,42 149,70 31,70" fill="url(#${uid}_void)" stroke="url(#${uid}_rim)" stroke-width="2.4"/>
        <path d="M58 42v28M122 42v28M32 70h116" stroke="url(#${uid}_rim)" stroke-width="2.2" opacity=".9"/>
        <circle cx="90" cy="68" r="18" fill="#020617" stroke="#67e8f9" stroke-width="1.8"/>
        <polygon points="90,49 104,68 90,87 76,68" fill="#22d3ee" stroke="#ffffff" stroke-width="1.5"/>
        <polygon points="90,56 97,68 90,80 83,68" fill="#f0abfc" opacity=".85"/>
      </g>
      <path d="M24 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#67e8f9"/>
      <path d="M156 32l2.6 6.5 6.5 2.6-6.5 2.6-2.6 6.5-2.6-6.5-6.5-2.6 6.5-2.6z" fill="#f472b6"/>
      <circle cx="148" cy="104" r="2.3" fill="#fef08a"/>
      ${crateCrackOverlay(uid, '#a5f3fc', '#f472b6')}
    </svg>`;
  }

  // grand_vault (Celestial Grand Vault — Mythic)
  return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="${uid}_glow" cx="50%" cy="50%" r="54%">
        <stop offset="0%" stop-color="#fde047" stop-opacity=".54"/>
        <stop offset="48%" stop-color="#38bdf8" stop-opacity=".28"/>
        <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${uid}_vault" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3b1f63"/>
        <stop offset="50%" stop-color="#1b143b"/>
        <stop offset="100%" stop-color="#0b1328"/>
      </linearGradient>
      <linearGradient id="${uid}_crown" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fefce8"/>
        <stop offset="45%" stop-color="#facc15"/>
        <stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
      <linearGradient id="${uid}_core" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f0f9ff"/>
        <stop offset="45%" stop-color="#67e8f9"/>
        <stop offset="100%" stop-color="#f472b6"/>
      </linearGradient>
      ${crackBeamDef(uid, '#fef08a', '#67e8f9')}
    </defs>
    <circle cx="90" cy="70" r="64" fill="url(#${uid}_glow)"/>
    <circle cx="90" cy="70" r="56" stroke="#fde047" stroke-opacity=".46" stroke-width="1.3" stroke-dasharray="4 5"/>
    <ellipse cx="90" cy="74" rx="78" ry="22" transform="rotate(-12 90 74)" stroke="url(#${uid}_crown)" stroke-opacity=".8" stroke-width="1.7"/>
    <polygon points="34,72 146,72 134,114 46,114" fill="url(#${uid}_vault)" stroke="url(#${uid}_crown)" stroke-width="2.4"/>
    <path d="M58 72v42M122 72v42" stroke="url(#${uid}_crown)" stroke-width="3" opacity=".86"/>
    <g class="emp-crate-lid">
      <path d="M62 28l12 10 16-18 16 18 12-10-6 18H68z" fill="url(#${uid}_crown)"/>
      <polygon points="44,44 136,44 146,72 34,72" fill="url(#${uid}_vault)" stroke="url(#${uid}_crown)" stroke-width="2.4"/>
      <path d="M58 44v28M122 44v28M36 72h108" stroke="url(#${uid}_crown)" stroke-width="3.2"/>
      <polygon points="90,50 108,72 90,92 72,72" fill="url(#${uid}_core)" stroke="#fefce8" stroke-width="1.8"/>
      <polygon points="90,58 100,72 90,84 80,72" fill="#ffffff" opacity=".48"/>
    </g>
    <path d="M26 32l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fef08a"/>
    <path d="M154 32l2.6 6.5 6.5 2.6-6.5 2.6-2.6 6.5-2.6-6.5-6.5-2.6 6.5-2.6z" fill="#67e8f9"/>
    <path d="M150 102l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#f9a8d4"/>
    ${crateCrackOverlay(uid, '#fef9c3', '#67e8f9')}
  </svg>`;
}

export function crateRewardFallbackArt(outcome) {
  if (!outcome) return '';
  if (outcome.tier === 'nothing') {
    return `<svg class="emp-reward-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="46" fill="#1e293b" stroke="#64748b" stroke-opacity=".5" stroke-width="1.5"/>
      <path d="M34 72c12-14 38-20 54-12-8 10-22 18-38 20-7 1-13-2-16-8z" fill="#64748b"/>
      <path d="M40 68c14-6 30-10 42-6" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="78" cy="44" r="6" fill="#475569" stroke="#94a3b8" stroke-width="1.2"/>
    </svg>`;
  }
  if (outcome.rewardKind === 'gems' || (outcome.gems > 0 && !outcome.gold && !outcome.cosmetics?.length)) {
    return `<svg class="emp-reward-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="emp_rw_gem" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e0f2fe"/>
          <stop offset="45%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#2563eb"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="48" fill="#0ea5e9" fill-opacity=".16"/>
      <polygon points="60,16 90,46 80,92 60,106 40,92 30,46" fill="url(#emp_rw_gem)" stroke="#e0f2fe" stroke-width="2"/>
      <polygon points="60,16 90,46 60,58 30,46" fill="#f0f9ff" opacity=".68"/>
      <polygon points="60,34 74,48 60,88 46,48" fill="#ffffff" opacity=".28"/>
    </svg>`;
  }
  if (outcome.rewardKind === 'treasure') {
    return `<svg class="emp-reward-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="48" fill="#f59e0b" fill-opacity=".18"/>
      <circle cx="60" cy="60" r="32" fill="#f59e0b" stroke="#fef08a" stroke-width="2.5"/>
      <circle cx="60" cy="60" r="23" fill="#b45309" stroke="#fde047" stroke-width="1.2" stroke-dasharray="3 3"/>
      <path d="M60 40l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#fef9c3"/>
    </svg>`;
  }
  // Gold or boat style
  return `<svg class="emp-reward-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <circle cx="60" cy="60" r="48" fill="#facc15" fill-opacity=".16"/>
    <ellipse cx="48" cy="72" rx="22" ry="12" fill="#d97706" stroke="#fde047" stroke-width="1.8"/>
    <ellipse cx="48" cy="66" rx="22" ry="12" fill="#f59e0b" stroke="#fef08a" stroke-width="1.8"/>
    <ellipse cx="72" cy="60" rx="22" ry="12" fill="#d97706" stroke="#fde047" stroke-width="1.8"/>
    <ellipse cx="72" cy="54" rx="22" ry="12" fill="#facc15" stroke="#fef9c3" stroke-width="1.8"/>
    <path d="M72 48l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#fffbeb"/>
  </svg>`;
}
