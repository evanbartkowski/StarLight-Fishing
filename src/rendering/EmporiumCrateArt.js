// EmporiumCrateArt.js — Bespoke celestial vector SVG illustrations for Starlight Emporium
// Mystery Crates, the Monthly Gem Pass crest, and crate reward emblems.

export function monthlyPassArtwork(id = 'pass') {
  const uid = `mp_${String(id).replace(/[^a-z0-9_]/gi, '')}`;
  return `<svg class="gem-pass-svg" viewBox="0 0 220 170" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="${uid}_bg" cx="50%" cy="46%" r="54%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity=".42"/>
        <stop offset="48%" stop-color="#6366f1" stop-opacity=".22"/>
        <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${uid}_moon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fef9c3"/>
        <stop offset="45%" stop-color="#f5d08a"/>
        <stop offset="100%" stop-color="#c99346"/>
      </linearGradient>
      <linearGradient id="${uid}_gem" x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stop-color="#e0f2fe"/>
        <stop offset="35%" stop-color="#67e8f9"/>
        <stop offset="72%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#1d4ed8"/>
      </linearGradient>
      <linearGradient id="${uid}_ring" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f5d08a" stop-opacity=".1"/>
        <stop offset="50%" stop-color="#fef08a" stop-opacity=".85"/>
        <stop offset="100%" stop-color="#67e8f9" stop-opacity=".1"/>
      </linearGradient>
    </defs>
    <circle cx="110" cy="84" r="76" fill="url(#${uid}_bg)"/>
    <ellipse cx="110" cy="88" rx="82" ry="26" transform="rotate(-14 110 88)" stroke="url(#${uid}_ring)" stroke-width="1.6"/>
    <ellipse cx="110" cy="88" rx="68" ry="20" transform="rotate(11 110 88)" stroke="#7dd3fc" stroke-opacity=".35" stroke-width="1" stroke-dasharray="3 5"/>
    <path d="M104 28a52 52 0 1 0 38 96a42 42 0 1 1 -38 -96z" fill="url(#${uid}_moon)" opacity=".92"/>
    <path d="M102 34a46 46 0 1 0 32 84a38 38 0 1 1 -32 -84z" fill="#fffbeb" opacity=".25"/>
    <g class="gem-pass-crystal">
      <polygon points="118,36 146,66 138,116 118,136 98,116 90,66" fill="url(#${uid}_gem)" stroke="#e0f2fe" stroke-width="1.3"/>
      <polygon points="118,36 146,66 118,78 90,66" fill="#f0f9ff" opacity=".68"/>
      <polygon points="118,78 146,66 138,116 118,136" fill="#0284c7" opacity=".45"/>
      <polygon points="118,78 90,66 98,116 118,136" fill="#7dd3fc" opacity=".35"/>
      <polygon points="118,52 132,68 118,114 104,68" fill="#ffffff" opacity=".28"/>
    </g>
    <path d="M46 42l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fef08a"/>
    <path d="M174 44l2.2 5.8 5.8 2.2-5.8 2.2-2.2 5.8-2.2-5.8-5.8-2.2 5.8-2.2z" fill="#bae6fd"/>
    <path d="M168 118l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fde68a" opacity=".88"/>
    <circle cx="58" cy="122" r="2.2" fill="#7dd3fc" opacity=".8"/>
    <circle cx="158" cy="72" r="1.8" fill="#fef9c3" opacity=".85"/>
    <circle cx="76" cy="36" r="1.6" fill="#e0f2fe" opacity=".75"/>
  </svg>`;
}

export function emporiumCrateSvg(theme = 'tidepool', id = '') {
  const uid = `ec_${String(theme)}_${String(id).replace(/[^a-z0-9_]/gi, '')}`;

  if (theme === 'tidepool') {
    return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_glow" cx="50%" cy="55%" r="48%">
          <stop offset="0%" stop-color="#2dd4bf" stop-opacity=".38"/>
          <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5c4738"/>
          <stop offset="100%" stop-color="#2c2420"/>
        </linearGradient>
        <linearGradient id="${uid}_lid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#7c624e"/>
          <stop offset="100%" stop-color="#3c2f27"/>
        </linearGradient>
        <linearGradient id="${uid}_glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#99f6e4"/>
          <stop offset="55%" stop-color="#2dd4bf"/>
          <stop offset="100%" stop-color="#0f766e"/>
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="80" rx="76" ry="48" fill="url(#${uid}_glow)"/>
      <ellipse cx="90" cy="118" rx="54" ry="9" fill="#04101c" opacity=".6"/>
      <rect x="36" y="56" width="108" height="58" rx="8" fill="url(#${uid}_wood)" stroke="#94a3b8" stroke-opacity=".35" stroke-width="1.5"/>
      <path d="M32 58c0-15 14-26 58-26s58 11 58 26v8H32z" fill="url(#${uid}_lid)" stroke="#cbd5e1" stroke-opacity=".35" stroke-width="1.5"/>
      <rect x="46" y="68" width="88" height="36" rx="4" fill="#133340" stroke="#2dd4bf" stroke-opacity=".55" stroke-width="1.2"/>
      <path d="M50 86c14-10 26 8 40-2s26-8 40 2v14H50z" fill="url(#${uid}_glass)" opacity=".78"/>
      <rect x="54" y="34" width="9" height="80" rx="2" fill="#b48a54" stroke="#fef08a" stroke-opacity=".45" stroke-width=".9"/>
      <rect x="117" y="34" width="9" height="80" rx="2" fill="#b48a54" stroke="#fef08a" stroke-opacity=".45" stroke-width=".9"/>
      <rect x="34" y="61" width="112" height="7" rx="3" fill="#8f6d42"/>
      <circle cx="90" cy="66" r="11" fill="#134e4a" stroke="#fde68a" stroke-width="2"/>
      <circle cx="90" cy="66" r="5" fill="#99f6e4"/>
      <circle cx="44" cy="40" r="2.2" fill="#99f6e4" opacity=".85"/>
      <circle cx="140" cy="46" r="2.6" fill="#fef08a" opacity=".8"/>
      <path d="M148 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#99f6e4"/>
    </svg>`;
  }

  if (theme === 'galleon') {
    return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_glow" cx="50%" cy="54%" r="50%">
          <stop offset="0%" stop-color="#f59e0b" stop-opacity=".42"/>
          <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_hull" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7c3a1d"/>
          <stop offset="100%" stop-color="#3b190d"/>
        </linearGradient>
        <linearGradient id="${uid}_brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="50%" stop-color="#d97706"/>
          <stop offset="100%" stop-color="#78350f"/>
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="78" rx="78" ry="50" fill="url(#${uid}_glow)"/>
      <ellipse cx="90" cy="118" rx="58" ry="10" fill="#040d18" opacity=".65"/>
      <path d="M35 60h110l-7 54H42z" fill="url(#${uid}_hull)" stroke="#d97706" stroke-width="1.6"/>
      <path d="M31 60c0-20 17-32 59-32s59 12 59 32z" fill="#6b2f17" stroke="url(#${uid}_brass)" stroke-width="2"/>
      <path d="M34 60h112" stroke="#fef08a" stroke-width="2.5" opacity=".85"/>
      <path d="M52 33v81M128 33v81" stroke="url(#${uid}_brass)" stroke-width="8"/>
      <path d="M37 84h106" stroke="#b45309" stroke-width="3" opacity=".7"/>
      <polygon points="90,50 105,64 99,82 81,82 75,64" fill="url(#${uid}_brass)" stroke="#fef9c3" stroke-width="1.3"/>
      <polygon points="90,58 97,66 90,74 83,66" fill="#fde047"/>
      <circle cx="52" cy="46" r="2.2" fill="#fef08a"/>
      <circle cx="128" cy="46" r="2.2" fill="#fef08a"/>
      <circle cx="52" cy="100" r="2.2" fill="#fef08a"/>
      <circle cx="128" cy="100" r="2.2" fill="#fef08a"/>
      <path d="M32 34l2.2 5.5 5.5 2.2-5.5 2.2L32 49.4l-2.2-5.5-5.5-2.2 5.5-2.2z" fill="#fde047"/>
      <path d="M150 38l1.8 4.5 4.5 1.8-4.5 1.8-1.8 4.5-1.8-4.5-4.5-1.8 4.5-1.8z" fill="#fef08a"/>
    </svg>`;
  }

  if (theme === 'astral') {
    return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_glow" cx="50%" cy="52%" r="52%">
          <stop offset="0%" stop-color="#818cf8" stop-opacity=".48"/>
          <stop offset="60%" stop-color="#38bdf8" stop-opacity=".18"/>
          <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#312e81"/>
          <stop offset="55%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <linearGradient id="${uid}_silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="50%" stop-color="#a5b4fc"/>
          <stop offset="100%" stop-color="#6366f1"/>
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="74" rx="80" ry="54" fill="url(#${uid}_glow)"/>
      <ellipse cx="90" cy="74" rx="70" ry="22" transform="rotate(-14 90 74)" stroke="#a5b4fc" stroke-opacity=".55" stroke-width="1.4"/>
      <ellipse cx="90" cy="74" rx="64" ry="18" transform="rotate(15 90 74)" stroke="#67e8f9" stroke-opacity=".4" stroke-width="1" stroke-dasharray="3 4"/>
      <polygon points="90,22 138,48 132,108 90,122 48,108 42,48" fill="url(#${uid}_body)" stroke="url(#${uid}_silver)" stroke-width="2"/>
      <polygon points="90,22 138,48 90,64 42,48" fill="#4338ca" opacity=".62"/>
      <path d="M90 64v58M42 48l48 16 48-16" stroke="#c7d2fe" stroke-opacity=".55" stroke-width="1.3"/>
      <polygon points="90,50 104,68 90,88 76,68" fill="#e0e7ff" stroke="#38bdf8" stroke-width="1.4"/>
      <polygon points="90,56 98,68 90,80 82,68" fill="#38bdf8" opacity=".8"/>
      <path d="M32 34l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#e0e7ff"/>
      <path d="M148 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#67e8f9"/>
      <circle cx="144" cy="96" r="2.2" fill="#a5b4fc"/>
    </svg>`;
  }

  if (theme === 'menagerie') {
    return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}_glow" cx="50%" cy="54%" r="52%">
          <stop offset="0%" stop-color="#f472b6" stop-opacity=".46"/>
          <stop offset="55%" stop-color="#a855f7" stop-opacity=".2"/>
          <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_velvet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#701a5c"/>
          <stop offset="55%" stop-color="#4a1d3d"/>
          <stop offset="100%" stop-color="#22122e"/>
        </linearGradient>
        <linearGradient id="${uid}_gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef9c3"/>
          <stop offset="50%" stop-color="#f5c97a"/>
          <stop offset="100%" stop-color="#b47b38"/>
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="76" rx="78" ry="52" fill="url(#${uid}_glow)"/>
      <ellipse cx="90" cy="118" rx="56" ry="9" fill="#060814" opacity=".62"/>
      <rect x="38" y="56" width="104" height="58" rx="14" fill="url(#${uid}_velvet)" stroke="url(#${uid}_gold)" stroke-width="2"/>
      <path d="M36 62c4-24 22-36 54-36s50 12 54 36z" fill="#6b215a" stroke="url(#${uid}_gold)" stroke-width="2"/>
      <path d="M62 28c6 14 6 70 0 86M118 28c-6 14-6 70 0 86" stroke="url(#${uid}_gold)" stroke-width="3.2" opacity=".88"/>
      <path d="M38 64h104" stroke="#fde68a" stroke-width="2.2" opacity=".85"/>
      <circle cx="90" cy="68" r="14" fill="#2e1036" stroke="url(#${uid}_gold)" stroke-width="2.2"/>
      <path d="M84 67a5 5 0 1 1 10 0c0 4-5 7-5 7s-5-3-5-7z" fill="#f9a8d4"/>
      <circle cx="82" cy="61" r="2.2" fill="#fbcfe8"/>
      <circle cx="90" cy="59" r="2.2" fill="#fbcfe8"/>
      <circle cx="98" cy="61" r="2.2" fill="#fbcfe8"/>
      <path d="M34 38l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill="#fbcfe8"/>
      <path d="M148 34l2.2 5.5 5.5 2.2-5.5 2.2-2.2 5.5-2.2-5.5-5.5-2.2 5.5-2.2z" fill="#fde68a"/>
    </svg>`;
  }

  // grand_vault (Celestial Grand Vault — Mythic)
  return `<svg class="emp-crate-svg" viewBox="0 0 180 140" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="${uid}_glow" cx="50%" cy="50%" r="54%">
        <stop offset="0%" stop-color="#fde047" stop-opacity=".5"/>
        <stop offset="48%" stop-color="#38bdf8" stop-opacity=".26"/>
        <stop offset="100%" stop-color="#091624" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${uid}_vault" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2e1a4a"/>
        <stop offset="50%" stop-color="#171232"/>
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
    </defs>
    <circle cx="90" cy="70" r="64" fill="url(#${uid}_glow)"/>
    <circle cx="90" cy="70" r="56" stroke="#fde047" stroke-opacity=".42" stroke-width="1.3" stroke-dasharray="4 5"/>
    <ellipse cx="90" cy="74" rx="78" ry="22" transform="rotate(-12 90 74)" stroke="url(#${uid}_crown)" stroke-opacity=".75" stroke-width="1.6"/>
    <path d="M62 28l12 10 16-18 16 18 12-10-6 18H68z" fill="url(#${uid}_crown)"/>
    <polygon points="44,44 136,44 146,72 134,114 46,114 34,72" fill="url(#${uid}_vault)" stroke="url(#${uid}_crown)" stroke-width="2.4"/>
    <path d="M36 72h108" stroke="url(#${uid}_crown)" stroke-width="3.2"/>
    <path d="M58 44v70M122 44v70" stroke="url(#${uid}_crown)" stroke-width="3" opacity=".82"/>
    <polygon points="90,50 108,72 90,94 72,72" fill="url(#${uid}_core)" stroke="#fefce8" stroke-width="1.8"/>
    <polygon points="90,58 100,72 90,86 80,72" fill="#ffffff" opacity=".45"/>
    <path d="M26 32l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fef08a"/>
    <path d="M154 32l2.6 6.5 6.5 2.6-6.5 2.6-2.6 6.5-2.6-6.5-6.5-2.6 6.5-2.6z" fill="#67e8f9"/>
    <path d="M150 102l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#f9a8d4"/>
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
