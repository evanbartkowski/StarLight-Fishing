import { CREW_PORTRAITS } from './CrewArtwork.js';
import { treasureSvg } from '../rendering/TreasureArtwork.js';
import { skeletonAssemblySVG } from './FossilArtwork.js';
import { simpleIcon } from './SimpleIcons.js';
// CustomVectorArt.js — Detailed, bespoke vector illustrations for shop items, realm destinations, radio stations, and journal exhibits

/**
 * Helper to wrap SVG content with standard viewbox and styles
 */
function svgWrap(content, viewBox = '0 0 48 48', extraClass = '') {
  return `<svg class="custom-vector-art ${extraClass}" viewBox="${viewBox}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${content}</svg>`;
}

/**
 * 1. UPGRADE SHOP ART
 */
export const SHOP_ART = {
  // Line Length: Spool of shimmering high-tensile braided nylon and steel filament
  lineLength: svgWrap(`
    <defs>
      <linearGradient id="spoolRim" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0284c7"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <linearGradient id="lineWrap" x1="12" y1="12" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="50%" stop-color="#818cf8"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
    </defs>
    <!-- Back flange -->
    <ellipse cx="24" cy="14" rx="18" ry="6" fill="#0369a1" stroke="#38bdf8" stroke-width="1.5"/>
    <!-- Central spool cylinder with wound line -->
    <rect x="9" y="14" width="30" height="20" rx="3" fill="url(#lineWrap)"/>
    <!-- Thread winding texture -->
    <path d="M9 18h30M9 22h30M9 26h30M9 30h30" stroke="#bae6fd" stroke-width="1" stroke-opacity="0.65"/>
    <!-- Front flange -->
    <ellipse cx="24" cy="34" rx="18" ry="6" fill="url(#spoolRim)" stroke="#38bdf8" stroke-width="1.8"/>
    <!-- Spool spindle core -->
    <circle cx="24" cy="34" r="5" fill="#0f172a" stroke="#7dd3fc" stroke-width="1.2"/>
    <!-- Trailing glowing line -->
    <path d="M39 26c4 3 6 8 2 13-3 4-8 5-11 5" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2 1"/>
    <!-- Sparkle glint -->
    <circle cx="34" cy="18" r="1.5" fill="#ffffff"/>
  `),

  // Tackle Capacity: Heavy woven coastal tackle basket / creel with brass clasp
  hookCapacity: svgWrap(`
    <defs>
      <linearGradient id="creelWicker" x1="0" y1="14" x2="0" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#d97706"/>
        <stop offset="100%" stop-color="#78350f"/>
      </linearGradient>
      <linearGradient id="creelLid" x1="0" y1="6" x2="0" y2="16" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
    </defs>
    <!-- Leather shoulder strap -->
    <path d="M8 20C6 10 14 4 24 4s18 6 16 16" stroke="#92400e" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    <!-- Basket main body -->
    <path d="M7 16h34l-3 24a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4L7 16z" fill="url(#creelWicker)" stroke="#451a03" stroke-width="1.5"/>
    <!-- Wicker weave cross-hatching -->
    <path d="M10 22h28M9 28h30M8 34h32M10 40h28" stroke="#fde68a" stroke-width="1" stroke-opacity="0.35"/>
    <path d="M16 16v26M24 16v26M32 16v26" stroke="#451a03" stroke-width="1" stroke-opacity="0.4"/>
    <!-- Creel lid -->
    <path d="M5 13a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v4H5v-4z" fill="url(#creelLid)" stroke="#78350f" stroke-width="1.5"/>
    <!-- Creel top drop slot -->
    <ellipse cx="24" cy="13" rx="7" ry="2" fill="#451a03"/>
    <!-- Brass buckle -->
    <rect x="22" y="18" width="4" height="6" rx="1" fill="#facc15" stroke="#78350f" stroke-width="1"/>
  `),

  // Reel Winch & Motor: Precision high-torque spinning reel with geared rotor
  reelPower: svgWrap(`
    <defs>
      <linearGradient id="reelMetal" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#94a3b8"/>
        <stop offset="50%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
      <linearGradient id="goldTrim" x1="0" y1="0" x2="48" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fde047"/>
        <stop offset="100%" stop-color="#ca8a04"/>
      </linearGradient>
    </defs>
    <!-- Rod mount foot -->
    <path d="M24 4v9M18 4h12" stroke="#64748b" stroke-width="2.5" stroke-linecap="round"/>
    <!-- Gear housing body -->
    <circle cx="21" cy="24" r="11" fill="url(#reelMetal)" stroke="#38bdf8" stroke-width="1.5"/>
    <!-- Spool rotor -->
    <rect x="28" y="17" width="12" height="14" rx="2" fill="url(#goldTrim)" stroke="#78350f" stroke-width="1.2"/>
    <path d="M30 20h8M30 24h8M30 28h8" stroke="#ffffff" stroke-width="1" stroke-opacity="0.7"/>
    <!-- Bail wire -->
    <path d="M26 15c8-4 15 2 15 9s-7 13-15 9" stroke="#e2e8f0" stroke-width="1.8" fill="none"/>
    <!-- Crank arm -->
    <line x1="21" y1="24" x2="11" y2="33" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
    <!-- Ergonomic handle knob -->
    <circle cx="10" cy="34" r="4.5" fill="#f59e0b" stroke="#78350f" stroke-width="1.2"/>
    <!-- High-torque electric lightning spark -->
    <path d="M19 19l2 3h-3l2 4" stroke="#38bdf8" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  `),

  // Reinforced Line: High-tension braided spectra weave with molecular bonds
  highTensionLine: svgWrap(`
    <defs>
      <linearGradient id="strandA" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
      <linearGradient id="strandB" x1="48" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#a855f7"/>
        <stop offset="100%" stop-color="#6366f1"/>
      </linearGradient>
    </defs>
    <!-- Intertwining braided ropes -->
    <path d="M6 10c8 6 12 14 20 14s12-8 16-14" stroke="url(#strandA)" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <path d="M6 38c8-6 12-14 20-14s12 8 16 14" stroke="url(#strandB)" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <path d="M6 24c6-4 12 0 18 0s12-4 18 0" stroke="#f8fafc" stroke-width="2" stroke-dasharray="3 2" fill="none"/>
    <!-- Tensile force stress nodes -->
    <circle cx="26" cy="24" r="4.5" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5"/>
    <circle cx="14" cy="18" r="2.5" fill="#c084fc"/>
    <circle cx="38" cy="30" r="2.5" fill="#c084fc"/>
    <!-- Energy glow burst -->
    <path d="M26 15v3M26 30v3M17 24h3M32 24h3" stroke="#e0f2fe" stroke-width="1.5" stroke-linecap="round"/>
  `),

  // Hook Agility: Aerodynamic hydro-glider hook with steering vector fins
  hookAgility: svgWrap(`
    <defs>
      <linearGradient id="hookSteel" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="40%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#334155"/>
      </linearGradient>
    </defs>
    <!-- Hook top ring eyelet -->
    <circle cx="24" cy="8" r="4" fill="none" stroke="#38bdf8" stroke-width="2"/>
    <!-- Curved shank -->
    <path d="M24 12v14c0 8-6 14-14 14s-6-5-6-9c0-6 6-11 14-11" stroke="url(#hookSteel)" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <!-- Sharp barbed point -->
    <path d="M18 20l4-3-3 7" fill="#38bdf8" stroke="#0284c7" stroke-width="1"/>
    <!-- Hydrodynamic vector steering glider fins -->
    <path d="M24 15l10-4-3 7z" fill="#0284c7" stroke="#38bdf8" stroke-width="1"/>
    <path d="M24 23l12-3-4 8z" fill="#0284c7" stroke="#38bdf8" stroke-width="1"/>
    <!-- Speed/maneuver motion arcs -->
    <path d="M38 12c3 5 4 12 1 18" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2 2" fill="none"/>
    <path d="M42 16c2 4 2 9 0 13" stroke="#7dd3fc" stroke-width="1.4" stroke-linecap="round" fill="none"/>
  `),

  // Fishing Rod: Seven Seas carbon-fiber rod with gold guides and cork grip
  fishingRod: svgWrap(`
    <defs>
      <linearGradient id="rodBlank" x1="6" y1="42" x2="42" y2="6" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#451a03"/>
        <stop offset="35%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="#38bdf8"/>
      </linearGradient>
    </defs>
    <!-- Rod blank shaft -->
    <line x1="8" y1="40" x2="38" y2="8" stroke="url(#rodBlank)" stroke-width="3" stroke-linecap="round"/>
    <!-- Cork handle -->
    <line x1="8" y1="40" x2="16" y2="32" stroke="#d97706" stroke-width="5" stroke-linecap="round"/>
    <!-- Reel seat & reel mounted -->
    <circle cx="18" cy="30" r="4.5" fill="#facc15" stroke="#78350f" stroke-width="1.2"/>
    <!-- Ceramic line guides -->
    <line x1="22" y1="24" x2="25" y2="21" stroke="#fbbf24" stroke-width="2"/>
    <line x1="29" y1="17" x2="32" y2="14" stroke="#fbbf24" stroke-width="1.8"/>
    <!-- Rod tip eyelet -->
    <circle cx="39" cy="7" r="2.5" fill="none" stroke="#facc15" stroke-width="1.5"/>
    <!-- Arching monofilament line with water spray -->
    <path d="M39 7Q44 14 36 28T14 38" stroke="#e0f2fe" stroke-width="1" stroke-dasharray="2 1" fill="none"/>
    <!-- Starlight prism sparkle -->
    <path d="M41 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fef08a"/>
  `),

  // Boat Vessel: Seafaring expedition vessel sailing over foaming blue crests
  boatVessel: svgWrap(`
    <defs>
      <linearGradient id="hullGrad" x1="0" y1="20" x2="0" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#92400e"/>
        <stop offset="100%" stop-color="#451a03"/>
      </linearGradient>
      <linearGradient id="sailGrad" x1="0" y1="4" x2="0" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="100%" stop-color="#cbd5e1"/>
      </linearGradient>
    </defs>
    <!-- Ocean wave crests beneath -->
    <path d="M4 38c5-2 9 0 14 0s9-3 14 0 8 0 12 0" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
    <!-- Wooden ship hull -->
    <path d="M6 30l4 8h28l6-10H6z" fill="url(#hullGrad)" stroke="#b45309" stroke-width="1.5"/>
    <!-- Brass trim stripe -->
    <path d="M8 32h34" stroke="#facc15" stroke-width="1.2"/>
    <!-- Main mast -->
    <line x1="22" y1="8" x2="22" y2="30" stroke="#78350f" stroke-width="2.5"/>
    <!-- Fore sail -->
    <path d="M22 9l14 13H22z" fill="url(#sailGrad)" stroke="#94a3b8" stroke-width="1"/>
    <!-- Jib / staysail -->
    <path d="M20 11L9 24h11z" fill="url(#sailGrad)" stroke="#94a3b8" stroke-width="1"/>
    <!-- Captain pennant flag -->
    <path d="M22 8l-6-3 6-3z" fill="#ef4444"/>
  `),

  // Abyssal Lantern: Brass cage lantern glowing with luminous deepwater amber
  abyssalLantern: svgWrap(`
    <defs>
      <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="50%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="rgba(217, 119, 6, 0)"/>
      </radialGradient>
    </defs>
    <!-- Radial ambient glow halo -->
    <circle cx="24" cy="26" r="16" fill="url(#lanternGlow)"/>
    <!-- Top hanger ring & cap -->
    <circle cx="24" cy="7" r="4" fill="none" stroke="#d97706" stroke-width="2"/>
    <path d="M16 14h16l-3-4H19l-3 4z" fill="#b45309" stroke="#78350f" stroke-width="1.2"/>
    <!-- Glass lantern chamber -->
    <rect x="15" y="14" width="18" height="20" rx="3" fill="rgba(254, 240, 138, 0.45)" stroke="#78350f" stroke-width="1.2"/>
    <!-- Protective brass cage ribs -->
    <line x1="19" y1="14" x2="19" y2="34" stroke="#b45309" stroke-width="1.5"/>
    <line x1="24" y1="14" x2="24" y2="34" stroke="#b45309" stroke-width="1.5"/>
    <line x1="29" y1="14" x2="29" y2="34" stroke="#b45309" stroke-width="1.5"/>
    <!-- Central luminescent flame core -->
    <ellipse cx="24" cy="25" rx="3" ry="5" fill="#ffffff"/>
    <!-- Heavy base -->
    <rect x="14" y="34" width="20" height="5" rx="2" fill="#78350f" stroke="#b45309" stroke-width="1.2"/>
  `),

  // Treasure Sonar: Sub-bottom radar array emitting acoustic pulse waves
  treasureSonar: svgWrap(`
    <defs>
      <linearGradient id="dishGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#0369a1"/>
      </linearGradient>
    </defs>
    <!-- Sonar transmitter tripod mount -->
    <path d="M16 38l6-12M32 38l-6-12M22 26h4v12h-4z" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
    <!-- Radar parabolic dish -->
    <path d="M14 16c6-8 14-8 20 0l-10 6z" fill="url(#dishGrad)" stroke="#0284c7" stroke-width="1.5"/>
    <!-- Transmitter feed horn -->
    <line x1="24" y1="19" x2="24" y2="12" stroke="#facc15" stroke-width="2"/>
    <circle cx="24" cy="11" r="2" fill="#facc15"/>
    <!-- Concentric radar pulse waves -->
    <path d="M17 7c4-3 10-3 14 0" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path d="M12 4c8-4 16-4 24 0" stroke="#7dd3fc" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2 1" fill="none"/>
    <!-- Sunken treasure ping blip -->
    <circle cx="36" cy="32" r="3" fill="#facc15" stroke="#ffffff" stroke-width="1"/>
    <path d="M36 26v2M36 36v2M30 32h2M40 32h2" stroke="#facc15" stroke-width="1"/>
  `),

  // Paleo Fossil Scanner: Prehistoric raptor fossil skull & resonance radar
  fossilRadar: svgWrap(`
    <defs>
      <linearGradient id="boneGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="100%" stop-color="#ca8a04"/>
      </linearGradient>
    </defs>
    <!-- Prehistoric amber geological rock base -->
    <path d="M6 36l8-10 16-4 12 10-4 10H10z" fill="#451a03" stroke="#78350f" stroke-width="1.2"/>
    <!-- Ancient fossilized skull / jaw -->
    <path d="M14 26c2-8 10-14 20-12 6 1 9 6 8 10l-14 4-6 2-8-4z" fill="url(#boneGrad)" stroke="#854d0e" stroke-width="1.5"/>
    <!-- Eye socket orbit -->
    <circle cx="26" cy="19" r="3.5" fill="#1e293b"/>
    <!-- Serrated predator teeth -->
    <path d="M22 25l2 4 2-4 2 4 2-4 2 4" stroke="#fef9c3" stroke-width="1.5" fill="none"/>
    <!-- Geo-resonance scan grid lines -->
    <path d="M8 12c10-6 22-6 32 0" stroke="#22c55e" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <path d="M12 8c8-4 16-4 24 0" stroke="#86efac" stroke-width="1.2" stroke-dasharray="2 1" fill="none"/>
  `),

  // Lure Charm & Luck: Iridescent prism squid lure with feather streamers
  lureLuck: svgWrap(`
    <defs>
      <linearGradient id="lurePrism" x1="0" y1="6" x2="48" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f43f5e"/>
        <stop offset="50%" stop-color="#a855f7"/>
        <stop offset="100%" stop-color="#38bdf8"/>
      </linearGradient>
    </defs>
    <!-- Gilded attachment ring -->
    <circle cx="24" cy="6" r="3" fill="none" stroke="#facc15" stroke-width="1.8"/>
    <!-- Minnow/Squid lure aerodynamic body -->
    <path d="M24 9c5 6 7 15 5 21-2 4-5 6-5 6s-3-2-5-6c-2-6 0-15 5-21z" fill="url(#lurePrism)" stroke="#ffffff" stroke-width="1.2"/>
    <!-- Lure big reflective 3D prism eye -->
    <circle cx="24" cy="16" r="3.5" fill="#facc15"/>
    <circle cx="24" cy="16" r="1.8" fill="#0f172a"/>
    <circle cx="25" cy="15" r="0.8" fill="#ffffff"/>
    <!-- Glittering skirt tentacles / streamers -->
    <path d="M21 34c-3 4-5 9-2 11" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <path d="M24 36v9" stroke="#f43f5e" stroke-width="2" stroke-linecap="round"/>
    <path d="M27 34c3 4 5 9 2 11" stroke="#c084fc" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <!-- Treble hook hanging below -->
    <path d="M22 41c0 3 2 5 4 5s4-2 4-5" stroke="#94a3b8" stroke-width="1.5" fill="none"/>
    <!-- Starlight sparkle charm -->
    <path d="M12 12l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#fef08a"/>
    <path d="M36 22l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#fef08a"/>
  `),

  // Line Armor: Aegis energy shield deflecting underwater hazard spines
  lineArmor: svgWrap(`
    <defs>
      <linearGradient id="shieldGrad" x1="0" y1="4" x2="0" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="60%" stop-color="#1e40af"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <!-- Aegis crest shield body -->
    <path d="M24 4L8 10v14c0 12 10 20 16 22 6-2 16-10 16-22V10L24 4z" fill="url(#shieldGrad)" stroke="#7dd3fc" stroke-width="2"/>
    <!-- Inner reinforced border -->
    <path d="M24 9l-11 4v11c0 9 7 15 11 17 4-2 11-8 11-17V13L24 9z" stroke="#38bdf8" stroke-width="1.2" stroke-opacity="0.6" fill="none"/>
    <!-- Central heraldic anchor / hook emblem -->
    <path d="M24 16v14m-6-6c2 6 10 6 12 0" stroke="#facc15" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <circle cx="24" cy="16" r="2.5" fill="#facc15"/>
    <!-- Deflection energy sparkles -->
    <circle cx="10" cy="12" r="1.5" fill="#ffffff"/>
    <circle cx="38" cy="14" r="1.5" fill="#ffffff"/>
  `),

  // Seabed Drift Pots: Heavy timber & wire lobster/crab trap cage
  seabedTraps: svgWrap(`
    <defs>
      <linearGradient id="trapWood" x1="0" y1="12" x2="0" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#b45309"/>
        <stop offset="100%" stop-color="#78350f"/>
      </linearGradient>
    </defs>
    <!-- Half-round crab pot frame -->
    <path d="M8 38V22c0-7 7-12 16-12s16 5 16 12v16H8z" fill="url(#trapWood)" stroke="#451a03" stroke-width="2"/>
    <!-- Wire mesh netting grid -->
    <path d="M12 16h24M9 22h30M8 28h32M8 34h32" stroke="#cbd5e1" stroke-width="1" stroke-opacity="0.45"/>
    <path d="M16 12v26M24 10v28M32 12v26" stroke="#451a03" stroke-width="1.8"/>
    <!-- Inverted funnel entrance -->
    <ellipse cx="24" cy="24" rx="5" ry="4" fill="#0f172a" stroke="#f59e0b" stroke-width="1.2"/>
    <!-- Little coastal crab resting inside -->
    <ellipse cx="24" cy="32" rx="4" ry="2.5" fill="#ef4444"/>
    <circle cx="22" cy="30" r="0.8" fill="#ffffff"/>
    <circle cx="26" cy="30" r="0.8" fill="#ffffff"/>
    <!-- Float buoy line attached -->
    <path d="M24 10c0-4 4-6 4-8" stroke="#facc15" stroke-width="1.5" stroke-linecap="round" fill="none"/>
  `),

  // Drift Pot Bait & Rigging: Luminous bait jar with deep pearl, shrimp lure & star crystal
  seabedTrapBait: svgWrap(`
    <defs>
      <linearGradient id="baitJar" x1="14" y1="12" x2="34" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="#312e81" stop-opacity="0.92"/>
      </linearGradient>
    </defs>
    <rect x="13" y="12" width="22" height="28" rx="6" fill="url(#baitJar)" stroke="#a5f3fc" stroke-width="1.8"/>
    <rect x="16" y="7" width="16" height="6" rx="2" fill="#d97706" stroke="#78350f" stroke-width="1.2"/>
    <!-- Curved bait hook & luminous krill lure -->
    <path d="M24 13v9c0 4 4 6 6 3" fill="none" stroke="#fde68a" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="22" cy="28" rx="5.5" ry="3.2" transform="rotate(-18 22 28)" fill="#fb7185" stroke="#fecdd3" stroke-width="0.9"/>
    <!-- Shimmering pearl & crystal star inside bait blend -->
    <circle cx="29" cy="33" r="3" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1"/>
    <path d="M18 19l1-2.5 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1z" fill="#fef08a"/>
  `),

  // Personal Aquarium: Curved glass aquatic nano-tank with coral and tropical fish
  personalAquarium: svgWrap(`
    <defs>
      <linearGradient id="waterTank" x1="0" y1="8" x2="0" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
    </defs>
    <!-- Glass tank body -->
    <rect x="6" y="10" width="36" height="28" rx="6" fill="url(#waterTank)" fill-opacity="0.85" stroke="#7dd3fc" stroke-width="2"/>
    <!-- Sandy substrate bed -->
    <path d="M6 33c6 1 12-1 18 1s12 0 18-1v2a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-2z" fill="#fde047" stroke="#ca8a04" stroke-width="1"/>
    <!-- Red coral branch -->
    <path d="M12 33v-8m0 4l-3-3m3 1l3-3" stroke="#f43f5e" stroke-width="2" stroke-linecap="round"/>
    <!-- Swimming tropical clownfish -->
    <ellipse cx="26" cy="22" rx="6" ry="3.5" fill="#ea580c"/>
    <path d="M31 22l4-3v6z" fill="#ea580c"/>
    <path d="M26 18.5v7" stroke="#ffffff" stroke-width="1.5"/>
    <circle cx="23" cy="21" r="0.8" fill="#000000"/>
    <!-- Air bubbles rising -->
    <circle cx="34" cy="28" r="1.5" fill="#ffffff" fill-opacity="0.8"/>
    <circle cx="35" cy="22" r="2" fill="#ffffff" fill-opacity="0.8"/>
    <circle cx="33" cy="15" r="1.2" fill="#ffffff" fill-opacity="0.8"/>
  `),

  // Storage Tackle Box: Heavy dual-tier cantilever metal organizer
  tackleBox: svgWrap(`
    <defs>
      <linearGradient id="boxMetal" x1="0" y1="12" x2="0" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#059669"/>
        <stop offset="100%" stop-color="#064e3b"/>
      </linearGradient>
    </defs>
    <!-- Top carry handle -->
    <path d="M18 12V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" stroke="#e2e8f0" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <!-- Main tackle box container -->
    <rect x="6" y="14" width="36" height="26" rx="4" fill="url(#boxMetal)" stroke="#022c22" stroke-width="2"/>
    <!-- Top tray lid seam -->
    <line x1="6" y1="22" x2="42" y2="22" stroke="#34d399" stroke-width="1.8"/>
    <!-- Brass latches -->
    <rect x="14" y="20" width="4" height="6" rx="1" fill="#facc15" stroke="#78350f" stroke-width="1"/>
    <rect x="30" y="20" width="4" height="6" rx="1" fill="#facc15" stroke="#78350f" stroke-width="1"/>
    <!-- Bottom reinforced bumper feet -->
    <rect x="8" y="40" width="6" height="2" fill="#0f172a"/>
    <rect x="34" y="40" width="6" height="2" fill="#0f172a"/>
  `),

  // Nautical Astrolabe: Antique brass celestial navigation instrument
  nauticalAstrolabe: svgWrap(`
    <defs>
      <linearGradient id="brassGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="50%" stop-color="#eab308"/>
        <stop offset="100%" stop-color="#854d0e"/>
      </linearGradient>
    </defs>
    <!-- Suspension throne ring -->
    <circle cx="24" cy="6" r="4" fill="none" stroke="url(#brassGrad)" stroke-width="2.2"/>
    <!-- Outer mater ring -->
    <circle cx="24" cy="26" r="18" fill="url(#brassGrad)" stroke="#78350f" stroke-width="2"/>
    <circle cx="24" cy="26" r="14" fill="#0f172a" stroke="#ca8a04" stroke-width="1.2"/>
    <!-- Rete web & celestial pointers -->
    <circle cx="24" cy="26" r="9" fill="none" stroke="#fef08a" stroke-width="1.2"/>
    <line x1="24" y1="12" x2="24" y2="40" stroke="#facc15" stroke-width="1"/>
    <line x1="10" y1="26" x2="38" y2="26" stroke="#facc15" stroke-width="1"/>
    <!-- Rotating alidade rule arm -->
    <line x1="12" y1="38" x2="36" y2="14" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="24" cy="26" r="3" fill="#ca8a04" stroke="#ffffff" stroke-width="1"/>
  `),

  // Maritime Radio: Shortwave fleet radio with dials, tubes & antenna
  maritimeRadio: svgWrap(`
    <defs>
      <linearGradient id="radioCase" x1="0" y1="14" x2="0" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#475569"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <!-- Telescoping antenna with broadcast wave arcs -->
    <line x1="12" y1="16" x2="7" y2="4" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
    <circle cx="7" cy="4" r="1.8" fill="#38bdf8"/>
    <path d="M3 2c3-2 6-2 9 0" stroke="#38bdf8" stroke-width="1.2" fill="none"/>
    <!-- Vintage metal radio casing -->
    <rect x="6" y="16" width="36" height="26" rx="4" fill="url(#radioCase)" stroke="#38bdf8" stroke-width="1.5"/>
    <!-- Speaker grille -->
    <circle cx="17" cy="29" r="8" fill="#1e293b" stroke="#64748b" stroke-width="1.2"/>
    <circle cx="17" cy="29" r="5" stroke="#94a3b8" stroke-width="1" stroke-dasharray="2 1"/>
    <!-- Frequency tuner window -->
    <rect x="28" y="20" width="11" height="6" rx="1" fill="#0284c7" stroke="#7dd3fc" stroke-width="1"/>
    <line x1="33" y1="20" x2="33" y2="26" stroke="#ef4444" stroke-width="1.2"/>
    <!-- Tuning dials -->
    <circle cx="30" cy="33" r="3" fill="#cbd5e1" stroke="#334155" stroke-width="1"/>
    <circle cx="37" cy="33" r="2.5" fill="#cbd5e1" stroke="#334155" stroke-width="1"/>
  `),
};

/**
 * 2. SEVEN FANTASY SEAS REALM DESTINATION ART
 */
export const REALM_ART = {
  // Sea 1: Dawnkissed Shores — Luminous sunlit lagoon, cove ridge, twin palms & horizon sail
  1: svgWrap(`
    <defs>
      <linearGradient id="sea1Sky" x1="0" y1="0" x2="0.2" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0ea5e9"/>
        <stop offset="52%" stop-color="#38bdf8"/>
        <stop offset="86%" stop-color="#fde68a"/>
        <stop offset="100%" stop-color="#fed7aa"/>
      </linearGradient>
      <linearGradient id="sea1Water" x1="0" y1="30" x2="0" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#2dd4bf"/>
        <stop offset="55%" stop-color="#0284c7"/>
        <stop offset="100%" stop-color="#0c4a6e"/>
      </linearGradient>
      <radialGradient id="sea1Sun" cx="35" cy="14" r="15" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.98"/>
        <stop offset="40%" stop-color="#fde047" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#fb923c" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#sea1Sky)"/>
    <circle cx="35" cy="14" r="15" fill="url(#sea1Sun)"/>
    <circle cx="35" cy="14" r="5" fill="#fef9c3" stroke="#facc15" stroke-width="0.9"/>
    <path d="M18 11q2-1.6 4 0q2-1.6 4 0" fill="none" stroke="#0c4a6e" stroke-width="1" stroke-linecap="round" opacity="0.55"/>
    <path d="M24 7.5q1.4-1.2 2.8 0q1.4-1.2 2.8 0" fill="none" stroke="#0c4a6e" stroke-width="0.85" stroke-linecap="round" opacity="0.45"/>
    <path d="M28 29l2.5-5 2.5 5z" fill="#fffbeb" opacity="0.9"/>
    <path d="M27.2 29.5h6l-1 1.6h-4z" fill="#78350f" opacity="0.85"/>
    <path d="M0 24c4-2 8 2 13 5c5 2.5 11 2 18 3.5V48H0z" fill="#0f766e" opacity="0.55"/>
    <path d="M0 31.5c8-4 18-4 27.5-.5c5 1.8 11 1 20.5 1.5V48H0V31.5z" fill="#fcd34d"/>
    <path d="M2 31.5c7.5-3 17-3 25 0" fill="none" stroke="#fef9c3" stroke-width="1.1" opacity="0.88"/>
    <path d="M14.5 32c1-7 4-13 8-16.5" stroke="#78350f" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <path d="M22.5 15.5c-5-3.5-10-1.8-12 0.4m12-.4c1-4.8 6-6.2 9.5-4.4m-9.5.4c3.8 2.4 7.8 3 9.8 1.2m-9.8-1.2c-3.2 3.8-6.8 5-9.5 4" stroke="#15803d" stroke-width="1.75" stroke-linecap="round" fill="none"/>
    <circle cx="21.5" cy="17.2" r="1.2" fill="#92400e"/><circle cx="23.2" cy="17.5" r="1.1" fill="#78350f"/>
    <path d="M8.5 31.5c0.4-4 2.2-8 4.8-10" stroke="#92400e" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    <path d="M13.3 21.5c-3.4-2.2-6.5-1-8 0.8m8-.8c1-3.2 4.2-4.2 6.8-2.4" stroke="#16a34a" stroke-width="1.45" stroke-linecap="round" fill="none"/>
    <path d="M0 33.5c8-2.2 16 1.8 24-.4s16 2 24 0V48H0V33.5z" fill="url(#sea1Water)"/>
    <path d="M29 36h13M31 39h9M33 42h5" stroke="#fef9c3" stroke-width="1.2" stroke-linecap="round" opacity="0.78"/>
    <path d="M0 40c8-1.2 16 1.4 24 0s16 1.4 24-.4" fill="none" stroke="#99f6e4" stroke-width="1.05" opacity="0.7"/>
  `),

  // Sea 2: Bioluminescent Expanse — Midnight abyssal chasm walls, bioluminescent jellyfish & lantern spore glow
  2: svgWrap(`
    <defs>
      <linearGradient id="sea2Deep" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#07132b"/>
        <stop offset="55%" stop-color="#1e1b4b"/>
        <stop offset="100%" stop-color="#3b0764"/>
      </linearGradient>
      <radialGradient id="sea2Glow" cx="24" cy="20" r="16" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.45"/>
        <stop offset="60%" stop-color="#a855f7" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#sea2Deep)"/>
    <circle cx="24" cy="20" r="16" fill="url(#sea2Glow)"/>
    <!-- Framed bioluminescent chasm walls -->
    <path d="M0 10l9 10-4 14 5 14H0zM48 8l-10 13 5 12-6 15h11z" fill="#0c2840"/>
    <path d="M0 24c3-2 6-1 8 1M48 22c-3-1.5-6-1-8 1.5" stroke="#22d3ee" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.75"/>
    <!-- Translucent glowing jelly dome & flowing ribbons -->
    <path d="M15 22c0-7 4-11 9-11s9 4 9 11c-2.5 1.8-6 1.8-9 0c-3 1.8-6.5 1.8-9 0z" fill="#a855f7" fill-opacity="0.78" stroke="#67e8f9" stroke-width="1.2"/>
    <ellipse cx="24" cy="17.5" rx="4.5" ry="2.6" fill="#e0f2fe" fill-opacity="0.88"/>
    <path d="M19 23c-2.2 6.5 2 11.5-.8 17.5m3.3-17c1 7-1.8 12 .8 18.5m3.4-18.5c2 6.5-1 12.5 1.5 18m3-17.5c1.8 5.5-1.5 10.5.6 16" stroke="#22d3ee" stroke-width="1.35" stroke-linecap="round" fill="none"/>
    <!-- Photophore spores & glowing polyps -->
    <circle cx="6.5" cy="25" r="1.4" fill="#67e8f9"/><circle cx="41.5" cy="23" r="1.4" fill="#f0abfc"/>
    <circle cx="11" cy="15" r="1.1" fill="#a5f3fc"/><circle cx="37" cy="36" r="1.5" fill="#22d3ee"/>
    <circle cx="14" cy="39" r="1.1" fill="#e879f9"/>
  `),

  // Sea 3: Astral Shimmerfall — Crescent moon, sweeping meteor & prismatic starlight crystals
  3: svgWrap(`
    <defs>
      <linearGradient id="sea3Night" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#060918"/>
        <stop offset="55%" stop-color="#1e1b4b"/>
        <stop offset="100%" stop-color="#312e81"/>
      </linearGradient>
      <linearGradient id="sea3Meteor" x1="6" y1="9" x2="26" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#818cf8" stop-opacity="0"/>
        <stop offset="100%" stop-color="#fef08a"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#sea3Night)"/>
    <!-- Nebula veil -->
    <path d="M4 26q18-16 40-10" stroke="#a855f7" stroke-width="7" stroke-linecap="round" stroke-opacity="0.18" fill="none"/>
    <!-- Shooting star trail -->
    <path d="M6 9l20 12" stroke="url(#sea3Meteor)" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="26" cy="21" r="2.2" fill="#ffffff"/>
    <!-- Crescent moon & stars -->
    <circle cx="37" cy="11" r="4.5" fill="#fde68a"/>
    <circle cx="39" cy="9.8" r="4" fill="#0d112b"/>
    <path d="M11 19l1-2.6L13 19l2.6 1-2.6 1L12 23.6 11 21l-2.6-1z" fill="#e0e7ff"/>
    <circle cx="19" cy="9" r="1" fill="#fff"/><circle cx="33" cy="22" r="1.1" fill="#a5b4fc"/>
    <!-- Starglass crystal spires in dark reflective water -->
    <path d="M0 35c10-2 20 2 48 0v13H0z" fill="#1e1b4b"/>
    <path d="M12 44l4-16 4 6 4-10 4 20z" fill="#6366f1" stroke="#c7d2fe" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M16 28v16M24 24v20" stroke="#e0e7ff" stroke-width="0.7" opacity="0.65"/>
    <path d="M0 39c9-1.5 18 1.5 27 0s14 1.5 21 0v9H0z" fill="#312e81" fill-opacity="0.85"/>
  `),

  // Sea 4: Forgotten Throne of Atlantis — Sculpted submerged royal throne, pearl seal & emerald sunbeams
  4: svgWrap(`
    <defs>
      <linearGradient id="sea4Atlan" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#065f46"/>
        <stop offset="60%" stop-color="#064e3b"/>
        <stop offset="100%" stop-color="#022c22"/>
      </linearGradient>
      <linearGradient id="sea4Throne" x1="0" y1="8" x2="0" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="55%" stop-color="#cbd5e1"/>
        <stop offset="100%" stop-color="#94a3b8"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#sea4Atlan)"/>
    <polygon points="8,0 18,0 26,48 13,48" fill="#a7f3d0" opacity="0.11"/>
    <polygon points="24,0 32,0 38,48 29,48" fill="#fde68a" opacity="0.12"/>
    <!-- Stepped royal dais -->
    <rect x="6" y="40.5" width="36" height="5" rx="1.2" fill="#94a3b8" stroke="#64748b" stroke-width="0.7"/>
    <rect x="10.5" y="36.5" width="27" height="4" rx="1" fill="#cbd5e1" stroke="#64748b" stroke-width="0.7"/>
    <!-- High sculpted Atlantean Throne backrest & crown crest -->
    <path d="M16 32V16l8-7 8 7v16z" fill="url(#sea4Throne)" stroke="#e2e8f0" stroke-width="0.9"/>
    <path d="M24 6.5l1.6 3.5-1.6 1.5-1.6-1.5z" fill="#fde047" stroke="#b45309" stroke-width="0.5"/>
    <circle cx="24" cy="19.5" r="3.4" fill="#0f766e" stroke="#facc15" stroke-width="1"/>
    <circle cx="24" cy="19.5" r="1.3" fill="#99f6e4"/>
    <!-- Sweeping carved armrests & seat cushion -->
    <path d="M11 24h5v13h-4V27c0-1.8-.5-2.5-1-3zM37 24h-5v13h4V27c0-1.8.5-2.5 1-3z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.8"/>
    <rect x="16" y="29.5" width="16" height="7" rx="1" fill="#134e4a" stroke="#facc15" stroke-width="0.8"/>
    <path d="M16 32.5h16" stroke="#fde047" stroke-width="0.8" opacity="0.75"/>
    <!-- Swaying emerald kelp flanking dais -->
    <path d="M7.5 44c2.5-6-1.5-12 2-17M40.5 44c-2-5 1.5-10-1.5-15" stroke="#34d399" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.85"/>
  `),

  // Sea 5: Divine Aether Sea — Floating aerolith sky-island, cascades & pastel cloudsea
  5: svgWrap(`
    <defs>
      <linearGradient id="sea5Aether" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#3b0764"/>
        <stop offset="48%" stop-color="#701a75"/>
        <stop offset="100%" stop-color="#312e81"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#sea5Aether)"/>
    <circle cx="11" cy="10" r="1.1" fill="#fdf4ff"/><circle cx="38" cy="13" r="1.4" fill="#f9a8d4"/>
    <!-- Waterfall light streams from floating island -->
    <path d="M18 28v13M29 29v12" stroke="#bae6fd" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
    <!-- Floating aerolith island & luminous blossom crest -->
    <path d="M11 21c5-2.5 21-2.5 26 0l-5.5 11.5c-4.5 3.5-10.5 3.5-15 0L11 21z" fill="#4c1d95" stroke="#c084fc" stroke-width="1.1"/>
    <path d="M9.5 21c5-3.5 24-3.5 29 0c-3 2-26 2-29 0z" fill="#f5d0fe" stroke="#f472b6" stroke-width="0.9"/>
    <!-- Celestial clouds below -->
    <ellipse cx="13" cy="39" rx="10" ry="4.5" fill="#f5d0fe" fill-opacity="0.72"/>
    <ellipse cx="34" cy="38" rx="11" ry="5" fill="#e9d5ff" fill-opacity="0.78"/>
    <ellipse cx="24" cy="41.5" rx="14" ry="5" fill="#ffffff" fill-opacity="0.9"/>
    <path d="M24 7l1.2 2.8 2.8 1.2-2.8 1.2L24 15l-1.2-2.8L20 11l2.8-1.2z" fill="#fef9c3"/>
  `),

  // Sea 6: Hellfire Abyss — Obsidian volcanic caldera, molten crater & rising golden embers
  6: svgWrap(`
    <defs>
      <linearGradient id="sea6Magma" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#450a0a"/>
        <stop offset="55%" stop-color="#7f1d1d"/>
        <stop offset="100%" stop-color="#180404"/>
      </linearGradient>
      <radialGradient id="sea6Glow" cx="24" cy="20" r="16" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#facc15" stop-opacity="0.55"/>
        <stop offset="50%" stop-color="#ea580c" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#7f1d1d" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#sea6Magma)"/>
    <circle cx="24" cy="20" r="16" fill="url(#sea6Glow)"/>
    <!-- Jagged basalt ridges -->
    <path d="M0 44l10-16 6 6 5-15h6l5 13 6-7 10 19z" fill="#1c1917" stroke="#44403c" stroke-width="1"/>
    <!-- Molten caldera rim & cascading magma rivers -->
    <ellipse cx="24" cy="19.5" rx="5" ry="2" fill="#fef08a" stroke="#f97316" stroke-width="1.2"/>
    <path d="M22 21c-1 6-4 11-2 23M26 21c1 5 4 10 2 23" stroke="#ea580c" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M22 21c-1 6-4 11-2 23M26 21c1 5 4 10 2 23" stroke="#fef08a" stroke-width="0.9" stroke-linecap="round" fill="none"/>
    <circle cx="15" cy="11" r="1.4" fill="#fb923c"/><circle cx="24" cy="8" r="1.8" fill="#fef08a"/><circle cx="33" cy="13" r="1.3" fill="#ef4444"/><circle cx="19" cy="14" r="1" fill="#fde047"/>
  `),

  // Sea 7: Eternal Horizon — Luminous opal-gold infinite horizon, mirrored timeless ocean & celestial timepiece arc
  7: svgWrap(`
    <defs>
      <linearGradient id="sea7HorizonSky" x1="0" y1="0" x2="0" y2="27" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="55%" stop-color="#1e3a5f"/>
        <stop offset="100%" stop-color="#fde68a"/>
      </linearGradient>
      <linearGradient id="sea7MirrorSea" x1="0" y1="27" x2="0" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f5d08a" stop-opacity="0.85"/>
        <stop offset="35%" stop-color="#0e4a5e"/>
        <stop offset="100%" stop-color="#040d18"/>
      </linearGradient>
      <radialGradient id="sea7Gate" cx="24" cy="26" r="14" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.98"/>
        <stop offset="45%" stop-color="#67e8f9" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#sea7HorizonSky)"/>
    <rect y="27" width="48" height="21" rx="0" fill="url(#sea7MirrorSea)"/>
    <circle cx="24" cy="26" r="14" fill="url(#sea7Gate)"/>
    <!-- Timeless brass celestial meridian ring straddling the horizon -->
    <circle cx="24" cy="24" r="13.5" fill="none" stroke="#f5d08a" stroke-width="1.35" stroke-dasharray="3.5 2.5"/>
    <path d="M24 8v4.5M24 35.5V40M8 24h4.5M35.5 24H40" stroke="#fef08a" stroke-width="1.1" stroke-linecap="round"/>
    <!-- Glowing infinite horizon beam & sunlit mirror reflections -->
    <line x1="2" y1="27" x2="46" y2="27" stroke="#fffbeb" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="24" cy="27" r="3.4" fill="#ffffff" stroke="#fde047" stroke-width="0.9"/>
    <path d="M16 32h16M19 36h10M21 40h6" stroke="#fef08a" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>
    <circle cx="11" cy="11" r="1" fill="#e0f2fe"/><circle cx="37" cy="10" r="1.2" fill="#fef08a"/><circle cx="15" cy="16" r="0.8" fill="#bae6fd"/>
  `),
};

/**
 * 3. COASTAL RADIO STATION ART
 */
export const RADIO_ART = {
  harbor_breeze: svgWrap(`
    <defs>
      <linearGradient id="rad1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0284c7"/>
        <stop offset="100%" stop-color="#0369a1"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#rad1)"/>
    <!-- Acoustic guitar body -->
    <ellipse cx="21" cy="30" rx="9" ry="11" fill="#d97706" stroke="#78350f" stroke-width="1.5"/>
    <ellipse cx="21" cy="18" rx="6" ry="7" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
    <circle cx="21" cy="24" r="3.5" fill="#451a03"/>
    <!-- Guitar neck & headstock -->
    <rect x="19" y="4" width="4" height="12" fill="#78350f"/>
    <!-- Gentle musical notes floating -->
    <path d="M34 10v8m0 0a3 3 0 1 1-3-3h3m0-5h6v8m0 0a3 3 0 1 1-3-3h3" stroke="#fef08a" stroke-width="1.8" fill="none"/>
  `),

  rainy_lighthouse: svgWrap(`
    <defs>
      <linearGradient id="rad2" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#334155"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#rad2)"/>
    <!-- Lighthouse tower -->
    <path d="M18 44l4-30h8l4 30H18z" fill="#f8fafc" stroke="#475569" stroke-width="1.5"/>
    <rect x="20" y="24" width="8" height="6" fill="#ef4444"/>
    <rect x="19" y="36" width="10" height="6" fill="#ef4444"/>
    <!-- Lantern room & glowing beam -->
    <rect x="21" y="9" width="6" height="5" fill="#facc15" stroke="#78350f" stroke-width="1"/>
    <!-- Rotating light beacon rays -->
    <path d="M27 11l17-6v10z" fill="#fef08a" fill-opacity="0.6"/>
    <!-- Rain streaks -->
    <line x1="8" y1="14" x2="6" y2="22" stroke="#93c5fd" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="14" y1="28" x2="12" y2="36" stroke="#93c5fd" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="38" y1="24" x2="36" y2="32" stroke="#93c5fd" stroke-width="1.5" stroke-linecap="round"/>
  `),

  deep_blue: svgWrap(`
    <defs>
      <linearGradient id="rad3" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0c4a6e"/>
        <stop offset="100%" stop-color="#082f49"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#rad3)"/>
    <!-- Deep blue underwater resonance spheres / bubbles -->
    <circle cx="24" cy="24" r="14" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="3 2" fill="none"/>
    <circle cx="24" cy="24" r="8" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.5"/>
    <circle cx="22" cy="22" r="2.5" fill="#ffffff" fill-opacity="0.8"/>
    <circle cx="36" cy="14" r="4" fill="#38bdf8" fill-opacity="0.4"/>
    <circle cx="12" cy="34" r="3" fill="#38bdf8" fill-opacity="0.4"/>
  `),

  peaceful_lagoon: svgWrap(`
    <defs>
      <linearGradient id="rad4" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0d9488"/>
        <stop offset="100%" stop-color="#115e59"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#rad4)"/>
    <!-- Peaceful white coastal dove over calm ripples -->
    <path d="M14 26c4-6 10-8 16-6l6-4c-2 6-4 10-2 14-4 2-12 2-20-4z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
    <path d="M22 22c3-4 8-6 12-4" stroke="#94a3b8" stroke-width="1.5" fill="none"/>
    <!-- Water ripples -->
    <path d="M6 38c8-2 16 2 24 0s12-2 14 0" stroke="#5eead4" stroke-width="1.8" stroke-linecap="round" fill="none"/>
  `),

  zen_meditation: svgWrap(`
    <defs>
      <linearGradient id="rad5" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#4c1d95"/>
        <stop offset="100%" stop-color="#2e1065"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#rad5)"/>
    <!-- Lotus blossom / meditative ocean chime -->
    <path d="M24 16c4 6 5 14 0 18-5-4-4-12 0-18z" fill="#e879f9" stroke="#f5d0fe" stroke-width="1.2"/>
    <path d="M24 24c6-4 13-3 14 3-5 5-11 2-14-3z" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.2"/>
    <path d="M24 24c-6-4-13-3-14 3 5 5 11 2 14-3z" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.2"/>
    <circle cx="24" cy="35" r="2.5" fill="#facc15"/>
    <!-- Harmonic chime rings -->
    <circle cx="24" cy="24" r="17" stroke="#d8b4fe" stroke-width="1" stroke-dasharray="2 3" fill="none"/>
  `),

  tropical_solitude: svgWrap(`
    <defs>
      <linearGradient id="rad6" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#ea580c"/>
        <stop offset="100%" stop-color="#9a3412"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#rad6)"/>
    <!-- Warm sunset tropical palm silhouette -->
    <circle cx="24" cy="22" r="10" fill="#facc15"/>
    <path d="M16 42c2-8 6-16 12-18" stroke="#431407" stroke-width="3" stroke-linecap="round"/>
    <path d="M28 24c-4-5-10-4-12-2m12 2c1-6 7-8 11-7m-11 8c3 4 8 5 11 3" stroke="#431407" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M4 42h40" stroke="#7c2d12" stroke-width="3"/>
  `),

  ocean_waves: svgWrap(`
    <defs>
      <linearGradient id="rad7" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0284c7"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#rad7)"/>
    <!-- Rhythmic swelling coastal surf crests -->
    <path d="M4 22c6-6 12-6 18 0s12 6 18 0" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M8 30c6-6 12-6 18 0s12 6 18 0" stroke="#7dd3fc" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    <path d="M4 38c6-4 12-4 18 0s12 4 18 0" stroke="#ffffff" stroke-width="2" stroke-linecap="round" fill="none"/>
  `),

  midnight_current: svgWrap(`
    <defs>
      <linearGradient id="rad8" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="100%" stop-color="#020617"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#rad8)"/>
    <!-- Crescent moon and nocturnal current -->
    <path d="M28 8a12 12 0 1 0 12 12 10 10 0 0 1-12-12z" fill="#facc15" stroke="#fef08a" stroke-width="1.2"/>
    <path d="M6 34c8-4 18 4 26 0s8-3 12-1" stroke="#818cf8" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path d="M4 40c8-4 18 4 26 0s8-3 12-1" stroke="#c7d2fe" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    <circle cx="14" cy="14" r="1.2" fill="#ffffff"/>
  `),

  celestial_disco: svgWrap(`
    <defs>
      <linearGradient id="rad_disco" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#4c1d95"/>
        <stop offset="50%" stop-color="#831843"/>
        <stop offset="100%" stop-color="#1e1b4b"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#rad_disco)"/>
    <!-- Sparkling Disco Ball -->
    <line x1="24" y1="0" x2="24" y2="12" stroke="#cbd5e1" stroke-width="1.5"/>
    <circle cx="24" cy="24" r="12" fill="#334155" stroke="#94a3b8" stroke-width="1.2"/>
    <!-- Facets -->
    <path d="M16 20h16M14 24h20M16 28h16M20 14v20M24 12v24M28 14v20" stroke="#f1f5f9" stroke-width="0.8" stroke-opacity="0.7"/>
    <!-- Sparkles -->
    <polygon points="36,12 37.5,15 40.5,16.5 37.5,18 36,21 34.5,18 31.5,16.5 34.5,15" fill="#facc15"/>
    <polygon points="12,30 13,32 15,33 13,34 12,36 11,34 9,33 11,32" fill="#38bdf8"/>
    <circle cx="20" cy="20" r="1.5" fill="#ffffff"/>
    <circle cx="27" cy="26" r="1.5" fill="#ffffff"/>
  `),

  secret_777: svgWrap(`
    <defs>
      <linearGradient id="rad_secret777" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#020617"/>
        <stop offset="50%" stop-color="#0f292e"/>
        <stop offset="100%" stop-color="#1e1b4b"/>
      </linearGradient>
    </defs>
    <rect width="48" height="48" rx="10" fill="url(#rad_secret777)"/>
    <path d="M4 26c4-9 8 9 12 0s8 9 12 0 8 9 16-2" stroke="#2dd4bf" stroke-width="2.2" fill="none"/>
    <text x="24" y="16" text-anchor="middle" font-size="10" font-weight="900" fill="#fde047">7.77</text>
    <circle cx="38" cy="11" r="2.2" fill="#4ade80"/>
  `),
};

/**
 * 4. FIELD JOURNAL & LOGBOOK TAB ART
 */
export const JOURNAL_TAB_ART = {
  // Angler's Almanac book
  almanac: svgWrap(`
    <path d="M8 8h14a4 4 0 0 1 4 4v26a3 3 0 0 0-4-3H8V8z" fill="#0284c7" stroke="#38bdf8" stroke-width="1.5"/>
    <path d="M40 8H26a4 4 0 0 0-4 4v26a3 3 0 0 1 4-3h14V8z" fill="#0369a1" stroke="#38bdf8" stroke-width="1.5"/>
    <path d="M26 12v26M12 14h8M12 18h8M12 22h6M28 14h8M28 18h8" stroke="#e0f2fe" stroke-width="1.2" stroke-linecap="round"/>
  `, '0 0 48 48'),

  // Trophy Scoreboard
  scoreboard: svgWrap(`
    <path d="M14 8h20v14a10 10 0 0 1-20 0V8z" fill="#f59e0b" stroke="#ca8a04" stroke-width="1.5"/>
    <path d="M14 12H8a4 4 0 0 0 0 8h6M34 12h6a4 4 0 0 1 0 8h-6" stroke="#ca8a04" stroke-width="2" fill="none"/>
    <path d="M24 32v6M16 42h16" stroke="#ca8a04" stroke-width="3" stroke-linecap="round"/>
    <circle cx="24" cy="16" r="3" fill="#fef08a"/>
  `, '0 0 48 48'),

  // Personal Aquarium
  aquarium: svgWrap(`
    <rect x="8" y="10" width="32" height="26" rx="5" fill="#0284c7" stroke="#38bdf8" stroke-width="1.5"/>
    <ellipse cx="22" cy="22" rx="5" ry="3" fill="#ea580c"/>
    <path d="M26 22l3-2v4z" fill="#ea580c"/>
    <circle cx="30" cy="18" r="1.5" fill="#ffffff"/>
    <circle cx="31" cy="25" r="1.2" fill="#ffffff"/>
  `, '0 0 48 48'),

  // Vessel Crew
  crew: svgWrap(`
    <!-- Paw print -->
    <ellipse cx="24" cy="28" rx="8" ry="6" fill="#38bdf8"/>
    <circle cx="14" cy="18" r="3.5" fill="#38bdf8"/>
    <circle cx="21" cy="13" r="3.5" fill="#38bdf8"/>
    <circle cx="27" cy="13" r="3.5" fill="#38bdf8"/>
    <circle cx="34" cy="18" r="3.5" fill="#38bdf8"/>
  `, '0 0 48 48'),

  // Cabin Shelf Relics
  relics: svgWrap(`
    <!-- Ancient amphora vase -->
    <path d="M18 10h12l-2 8c4 4 6 10 4 16-2 5-6 6-8 6s-6-1-8-6c-2-6 0-12 4-16l-2-8z" fill="#d97706" stroke="#78350f" stroke-width="1.5"/>
    <path d="M16 14c-4 2-5 6-3 9s5 2 5-1m14-8c4 2 5 6 3 9s-5 2-5-1" stroke="#b45309" stroke-width="1.5" fill="none"/>
  `, '0 0 48 48'),

  // Fossil Workshop
  fossils: svgWrap(`
    <!-- Prehistoric bone -->
    <path d="M12 16a4 4 0 0 0-6 4 4 4 0 0 0 6 4l20 8a4 4 0 0 0 6-4 4 4 0 0 0-6-4l-20-8z" fill="#fef08a" stroke="#ca8a04" stroke-width="1.5"/>
    <circle cx="10" cy="17" r="2.5" fill="#ca8a04"/>
    <circle cx="38" cy="31" r="2.5" fill="#ca8a04"/>
  `, '0 0 48 48'),

  // Seabed Traps
  traps: svgWrap(`
    <path d="M10 36V22c0-6 6-10 14-10s14 4 14 10v14H10z" fill="#b45309" stroke="#451a03" stroke-width="1.5"/>
    <line x1="14" y1="18" x2="34" y2="18" stroke="#cbd5e1" stroke-width="1"/>
    <line x1="10" y1="26" x2="38" y2="26" stroke="#cbd5e1" stroke-width="1"/>
    <circle cx="24" cy="24" r="3.5" fill="#0f172a" stroke="#f59e0b" stroke-width="1"/>
  `, '0 0 48 48'),

  echoes: svgWrap(`
    <defs><linearGradient id="navEchoSea" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#082f49"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs>
    <rect width="48" height="48" rx="10" fill="url(#navEchoSea)"/>
    <path d="M6 34c6-4 10 3 16 0s10 4 16 0 8 2 10-1v15H6V34z" fill="#0369a1"/>
    <path d="M20 8h8v6h-8z" fill="#bae6fd"/>
    <path d="M21 14c-7 3-8 8-8 12v8c0 5 5 8 11 8s11-3 11-8v-8c0-4-1-9-8-12" fill="#7dd3fc" stroke="#e0f2fe" stroke-width="1.2"/>
    <path d="M20 28c3-2 5-2 8 0v8c-3 2-5 2-8 0z" fill="#fef3c7"/>
    <path d="M22 30h4M22 33h3" stroke="#b45309" stroke-width="1"/>
    <circle cx="36" cy="12" r="1.4" fill="#fef9c3"/><circle cx="12" cy="16" r="1" fill="#fef9c3"/>
  `),

  caverns: svgWrap(`
    <rect width="48" height="48" rx="10" fill="#1e293b"/>
    <path d="M6 40V18l8 8 6-12 8 14 6-8 8 10v10H6z" fill="#334155" stroke="#94a3b8" stroke-width="1.2"/>
    <path d="M18 18v8M30 22v6" stroke="#67e8f9" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="18" cy="28" r="1.2" fill="#a5f3fc"/><circle cx="30" cy="30" r="1.2" fill="#a5f3fc"/>
  `),

  aberrations: svgWrap(`
    <rect width="48" height="48" rx="10" fill="#1e1b4b"/>
    <path d="M24 8l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#e879f9"/>
    <ellipse cx="24" cy="32" rx="10" ry="5" fill="#4c1d95" stroke="#c4b5fd" stroke-width="1.2"/>
    <circle cx="20" cy="31" r="1.3" fill="#f5d0fe"/><circle cx="28" cy="31" r="1.3" fill="#f5d0fe"/>
    <path d="M16 36c3 3 13 3 16 0" stroke="#a78bfa" stroke-width="1.2" fill="none"/>
  `),

  // Relic Museum
  museum: svgWrap(`
    <!-- Classical museum colonnade -->
    <path d="M6 14l18-8 18 8v3H6v-3z" fill="#f8fafc" stroke="#64748b" stroke-width="1.2"/>
    <rect x="10" y="17" width="4" height="20" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/>
    <rect x="18" y="17" width="4" height="20" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/>
    <rect x="26" y="17" width="4" height="20" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/>
    <rect x="34" y="17" width="4" height="20" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/>
    <rect x="6" y="37" width="36" height="5" fill="#e2e8f0" stroke="#64748b" stroke-width="1"/>
  `, '0 0 48 48'),
};

/**
 * 5. CREW PET PORTRAIT ART (Cat, Pelican, Dolphin, Shark)
 */
export const CREW_ART = CREW_PORTRAITS;

/**
 * 6. FOSSILS & SKELETON EXHIBITS ART
 */
export const FOSSIL_ART = {
  megalodonJaw: svgWrap(`
    <!-- Megalodon Jaw Exhibit -->
    <path d="M12 18c0-8 24-8 24 0v16c0 6-24 6-24 0V18z" fill="#334155" stroke="#cbd5e1" stroke-width="1.5"/>
    <path d="M16 20c0-4 16-4 16 0v12c0 4-16 4-16 0V20z" fill="#0f172a"/>
    <!-- Top sharp teeth -->
    <polygon points="16,20 18,24 20,20" fill="#f8fafc"/>
    <polygon points="20,19 22,25 24,19" fill="#f8fafc"/>
    <polygon points="24,19 26,25 28,19" fill="#f8fafc"/>
    <polygon points="28,20 30,24 32,20" fill="#f8fafc"/>
    <!-- Bottom sharp teeth -->
    <polygon points="17,32 19,28 21,32" fill="#f8fafc"/>
    <polygon points="21,32 23,26 25,32" fill="#f8fafc"/>
    <polygon points="25,32 27,26 29,32" fill="#f8fafc"/>
    <polygon points="29,32 31,28 33,32" fill="#f8fafc"/>
    <!-- Museum brass mount bracket -->
    <rect x="22" y="38" width="4" height="6" fill="#ca8a04"/>
    <rect x="18" y="44" width="12" height="2" rx="1" fill="#eab308"/>
  `),

  dunkleosteus: skeletonAssemblySVG('dunkleosteus',4),

  plesiosaur: svgWrap(`
    <!-- Plesiosaur Marine Skeleton -->
    <!-- S-curved long articulated neck -->
    <path d="M12 36c4-2 8-8 8-14s6-12 12-12c5 0 8 4 10 2" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round" fill="none"/>
    <!-- Reptilian skull -->
    <ellipse cx="43" cy="11" rx="4" ry="2.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
    <!-- Flippers & ribs -->
    <path d="M14 36c-4 3-8 5-10 8M18 36c-2 4-4 8-4 10M20 34c4 5 7 9 9 12" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>
    <!-- Vertebrae nodes -->
    <circle cx="16" cy="30" r="1.5" fill="#94a3b8"/>
    <circle cx="19" cy="24" r="1.5" fill="#94a3b8"/>
    <circle cx="23" cy="18" r="1.5" fill="#94a3b8"/>
    <circle cx="28" cy="13" r="1.5" fill="#94a3b8"/>
    <circle cx="35" cy="11" r="1.5" fill="#94a3b8"/>
  `),

  boneFragment: svgWrap(`
    <!-- Bone fragment -->
    <path d="M14 21a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 2 2.8V25a3 3 0 0 0-2 2.8 3 3 0 0 0 3 3 3 3 0 0 0 3-3l20-7a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-2-2.8V23a3 3 0 0 0 2-2.8 3 3 0 0 0-3-3 3 3 0 0 0-3 3z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
  `),
};

/**
 * 7. MISC UI ART (Baskets, pots, primary tabs)
 */
export const MISC_ART = {
  harvestBasket: svgWrap(`
    <path d="M12 20h24l-3 18a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3l-3-18z" fill="#d97706" stroke="#78350f" stroke-width="1.5"/>
    <path d="M15 20C15 13 19 8 24 8s9 5 9 12" stroke="#b45309" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M13 26h22M14 32h20M16 38h16" stroke="#fde68a" stroke-width="1" stroke-opacity="0.4"/>
  `),

  trapPot: svgWrap(`
    <path d="M10 20h28l-2 18a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3L10 20z" fill="#0f766e" stroke="#134e4a" stroke-width="1.5"/>
    <path d="M10 20c0-4 6-7 14-7s14 3 14 7" fill="#14b8a6" stroke="#0f766e" stroke-width="1.5"/>
    <ellipse cx="24" cy="20" rx="6" ry="2.5" fill="#042f2e"/>
    <path d="M12 27h24M13 34h22M17 20v21M24 20v21M31 20v21" stroke="#5eead4" stroke-width="1" stroke-opacity="0.4"/>
  `),

  fieldJournalBook: svgWrap(`
    <rect x="10" y="8" width="28" height="34" rx="3" fill="#78350f" stroke="#451a03" stroke-width="1.5"/>
    <path d="M10 8h5v34h-5z" fill="#451a03"/>
    <rect x="18" y="14" width="16" height="22" rx="1" fill="#fef3c7" stroke="#b45309" stroke-width="1"/>
    <!-- Compass emblem on cover -->
    <circle cx="26" cy="25" r="5" fill="none" stroke="#ca8a04" stroke-width="1.2"/>
    <polygon points="26,22 28,25 26,28 24,25" fill="#d97706"/>
    <!-- Silk bookmark ribbon -->
    <path d="M30 8v16l-3-2-3 2V8" fill="#ef4444"/>
  `),

  trophyCup: svgWrap(`
    <path d="M16 12h16v12a8 8 0 0 1-16 0V12z" fill="#eab308" stroke="#ca8a04" stroke-width="1.5"/>
    <path d="M16 15H11a4 4 0 0 0 4 4h1M32 15h5a4 4 0 0 1-4 4h-1" stroke="#ca8a04" stroke-width="1.5" fill="none"/>
    <path d="M22 24v8M26 24v8" stroke="#ca8a04" stroke-width="2"/>
    <rect x="16" y="32" width="16" height="6" rx="2" fill="#a16207" stroke="#713f12" stroke-width="1"/>
    <!-- Star shine -->
    <polygon points="24,14 25.5,18 30,18 26.5,20.5 28,25 24,22 20,25 21.5,20.5 18,18 22.5,18" fill="#fef08a"/>
  `),

  sellAll: svgWrap(`
    <!-- Gilded coin pouch with overflowing gold coins and emerald accents -->
    <path d="M14 17c0-6 4-9 10-9s10 3 10 9l-2 18a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4l-2-18z" fill="#059669" stroke="#064e3b" stroke-width="1.5"/>
    <path d="M12 17h24" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="24" cy="17" rx="8" ry="3.5" fill="#d97706" stroke="#b45309" stroke-width="1"/>
    <!-- Stack of shining gold doubloons -->
    <ellipse cx="24" cy="28" rx="8" ry="5" fill="#facc15" stroke="#b45309" stroke-width="1.2"/>
    <ellipse cx="24" cy="26" rx="8" ry="5" fill="#fde047" stroke="#ca8a04" stroke-width="1.2"/>
    <text x="24" y="29.5" font-size="8.5" font-weight="900" fill="#713f12" text-anchor="middle" font-family="sans-serif">$</text>
    <!-- Sparkling light glints -->
    <path d="M28 20l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#ffffff"/>
    <circle cx="18" cy="27" r="1.2" fill="#ffffff"/>
  `),

  keepAll: svgWrap(`
    <!-- Reinforced marine treasure vault chest with gilded iron bands -->
    <path d="M8 18h32v4H8z" fill="#0284c7" stroke="#0369a1" stroke-width="1.2"/>
    <rect x="9" y="22" width="30" height="17" rx="2" fill="#0369a1" stroke="#075985" stroke-width="1.5"/>
    <!-- Gilded corner brackets and vertical bands -->
    <rect x="13" y="18" width="4" height="21" fill="#facc15"/>
    <rect x="31" y="18" width="4" height="21" fill="#facc15"/>
    <!-- Reinforced gold master lock latch -->
    <rect x="21" y="22" width="6" height="8" rx="1.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1.2"/>
    <circle cx="24" cy="25.5" r="1.3" fill="#854d0e"/>
    <path d="M24 27v1.8" stroke="#854d0e" stroke-width="1"/>
    <!-- Keeper chevron downward glow -->
    <path d="M21 11l3 3 3-3" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M24 6v8" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
  `),

  viewInventory: svgWrap(`
    <!-- Nautical Captain's Tackle Bag & Field Rucksack -->
    <path d="M12 16c0-4 3-7 12-7s12 3 12 7l-2 23a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3l-2-23z" fill="#334155" stroke="#1e293b" stroke-width="1.5"/>
    <!-- Top flap leather finish with brass buckles -->
    <path d="M11 16c0 3 4 5 13 5s13-2 13-5v-1c0-2-3-4-13-4s-13 2-13 4v1z" fill="#475569" stroke="#1e293b" stroke-width="1"/>
    <rect x="14" y="24" width="20" height="12" rx="2" fill="#1e293b" stroke="#38bdf8" stroke-width="1.2"/>
    <!-- Compass rose emblem on pocket -->
    <circle cx="24" cy="30" r="3.5" fill="none" stroke="#facc15" stroke-width="1"/>
    <polygon points="24,27.5 25.5,30 24,32.5 22.5,30" fill="#facc15"/>
    <!-- Straps & buckles -->
    <rect x="16" y="16" width="3" height="7" fill="#ca8a04"/>
    <rect x="29" y="16" width="3" height="7" fill="#ca8a04"/>
  `),

  keepItem: svgWrap(`
    <!-- Sky-blue tackle storage chest with gleaming brass latch & keep arrow -->
    <rect x="8" y="18" width="32" height="21" rx="4" fill="#0ea5e9" stroke="#bae6fd" stroke-width="2"/>
    <path d="M8 21h32" stroke="#e0f2fe" stroke-width="2"/>
    <rect x="13" y="18" width="3.5" height="21" fill="#facc15"/>
    <rect x="31.5" y="18" width="3.5" height="21" fill="#facc15"/>
    <rect x="20.5" y="21" width="7" height="7" rx="1.5" fill="#fef08a" stroke="#b45309" stroke-width="1.3"/>
    <circle cx="24" cy="24.5" r="1.3" fill="#78350f"/>
    <path d="M24 6v9M20 11l4 4 4-4" stroke="#7dd3fc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  `),

  sellCoin: svgWrap(`
    <!-- Gleaming golden doubloon stack with emerald shimmer -->
    <ellipse cx="24" cy="34" rx="13" ry="5" fill="#d97706" stroke="#78350f" stroke-width="1.5"/>
    <ellipse cx="24" cy="28" rx="13" ry="5" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/>
    <circle cx="24" cy="21" r="12" fill="#fde047" stroke="#f59e0b" stroke-width="2"/>
    <circle cx="24" cy="21" r="9" fill="none" stroke="#fef9c3" stroke-width="1.2"/>
    <text x="24" y="25.5" font-size="13" font-weight="900" fill="#78350f" text-anchor="middle" font-family="sans-serif">$</text>
    <path d="M36 9l1.3 2.7 2.7 1.3-2.7 1.3-1.3 2.7-1.3-2.7-2.7-1.3 2.7-1.3z" fill="#fef9c3"/>
  `),
};

/**
 * 8. SETTINGS & CAREER DASHBOARD ART
 */
export const SETTINGS_ART = {
  headerCog: svgWrap(`
    <circle cx="24" cy="24" r="14" fill="#0369a1" stroke="#38bdf8" stroke-width="2"/>
    <circle cx="24" cy="24" r="6" fill="#0f172a" stroke="#7dd3fc" stroke-width="1.5"/>
    <path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4.5 4.5M33.5 33.5l4.5 4.5M10 38l4.5-4.5M33.5 14.5l4.5-4.5" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
  `),

  cloudSave: svgWrap(`
    <path d="M12 32h24a8 8 0 0 0 1-16 12 12 0 0 0-23-4A9 9 0 0 0 12 32z" fill="#0284c7" stroke="#38bdf8" stroke-width="1.8"/>
    <!-- Center check / up-arrow -->
    <path d="M24 20v8M20 24l4-4 4 4" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  `),

  angler: svgWrap(`
    <!-- Angler Hat & Coat Profile -->
    <ellipse cx="24" cy="20" rx="12" ry="5" fill="#eab308" stroke="#a16207" stroke-width="1.5"/>
    <path d="M16 20c0-6 3.5-10 8-10s8 4 8 10" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>
    <path d="M13 28c0-4 5-6 11-6s11 2 11 6v8a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3v-8z" fill="#0369a1" stroke="#082f49" stroke-width="1.5"/>
    <circle cx="24" cy="24" r="4" fill="#fed7aa"/>
  `),

  trophyRecords: svgWrap(`
    <path d="M15 12h18v11a9 9 0 0 1-18 0V12z" fill="#eab308" stroke="#ca8a04" stroke-width="1.5"/>
    <path d="M15 15H10a4 4 0 0 0 4 4h1M33 15h5a4 4 0 0 1-4 4h-1" stroke="#ca8a04" stroke-width="1.5" fill="none"/>
    <rect x="18" y="32" width="12" height="6" rx="1.5" fill="#a16207" stroke="#713f12" stroke-width="1"/>
    <path d="M22 23v9M26 23v9" stroke="#ca8a04" stroke-width="2"/>
    <polygon points="24,15 25.5,18 28.5,18 26,20 27,23 24,21 21,23 22,20 19.5,18 22.5,18" fill="#ffffff"/>
  `),

  preferences: svgWrap(`
    <circle cx="24" cy="24" r="16" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/>
    <!-- Compass Crosshairs -->
    <path d="M24 10v28M10 24h28" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.4"/>
    <!-- Golden Hook in center -->
    <path d="M24 14v10a4 4 0 0 0 8 0v-3" stroke="#facc15" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <polygon points="32,21 34,23 30,23" fill="#facc15"/>
  `),

  audio: svgWrap(`
    <path d="M12 18h6l8-6v24l-8-6h-6a2 2 0 0 1-2-2V20a2 2 0 0 1 2-2z" fill="#0284c7" stroke="#38bdf8" stroke-width="1.6"/>
    <!-- Sound waves -->
    <path d="M30 18a6 6 0 0 1 0 12M34 14a11 11 0 0 1 0 20" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" fill="none"/>
  `),

  danger: svgWrap(`
    <path d="M24 8l16 28H8L24 8z" fill="#b91c1c" stroke="#ef4444" stroke-width="2"/>
    <circle cx="24" cy="30" r="1.8" fill="#ffffff"/>
    <path d="M24 18v8" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
  `),

  level: svgWrap(`
    <polygon points="24,6 30,12 30,22 24,28 18,22 18,12" fill="#0284c7" stroke="#38bdf8" stroke-width="1.5"/>
    <polygon points="24,20 30,26 30,36 24,42 18,36 18,26" fill="#0369a1" stroke="#38bdf8" stroke-width="1.5"/>
    <polygon points="24,11 25.5,14 29,14 26,16 27,19 24,17 21,19 22,16 19,14 22.5,14" fill="#fde047"/>
  `),

  fishCount: svgWrap(`
    <path d="M34 24c0-7-9-12-18-10 6 3 8 7 8 10s-2 7-8 10c9 2 18-3 18-10z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.5"/>
    <!-- Tail fin -->
    <polygon points="12,24 6,17 6,31" fill="#0284c7" stroke="#0369a1" stroke-width="1.2"/>
    <!-- Eye & Gill -->
    <circle cx="28" cy="22" r="1.8" fill="#0f172a"/>
    <circle cx="28.5" cy="21.5" r="0.6" fill="#ffffff"/>
    <path d="M23 20c1 2 1 6 0 8" stroke="#bae6fd" stroke-width="1.2" stroke-linecap="round" fill="none"/>
  `),

  depth: svgWrap(`
    <circle cx="24" cy="24" r="15" fill="#0f172a" stroke="#06b6d4" stroke-width="2"/>
    <circle cx="24" cy="24" r="11" fill="#082f49"/>
    <!-- Depth dial graduation marks -->
    <path d="M24 15v3M33 24h-3M15 24h3M24 33v-3" stroke="#67e8f9" stroke-width="1.5"/>
    <!-- Needle indicating deep reading -->
    <path d="M24 24l6 6" stroke="#f43f5e" stroke-width="2" stroke-linecap="round"/>
    <circle cx="24" cy="24" r="2.5" fill="#facc15"/>
  `),

  gold: svgWrap(`
    <!-- Gilded stack of coins -->
    <ellipse cx="20" cy="30" rx="9" ry="4" fill="#ca8a04" stroke="#a16207" stroke-width="1"/>
    <ellipse cx="20" cy="27" rx="9" ry="4" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>
    <ellipse cx="28" cy="24" rx="9" ry="4" fill="#ca8a04" stroke="#a16207" stroke-width="1"/>
    <ellipse cx="28" cy="21" rx="9" ry="4" fill="#fde047" stroke="#ca8a04" stroke-width="1"/>
    <text x="28" y="24" font-size="6" font-weight="900" fill="#713f12" text-anchor="middle">$</text>
    <polygon points="34,12 35.5,14 38,14 36,16 37,18.5 34,17 31,18.5 32,16 30,14 32.5,14" fill="#ffffff"/>
  `),

  species: svgWrap(`
    <rect x="11" y="10" width="26" height="30" rx="3" fill="#047857" stroke="#065f46" stroke-width="1.5"/>
    <path d="M11 10h5v30h-5z" fill="#064e3b"/>
    <!-- Page edges -->
    <rect x="18" y="14" width="16" height="22" rx="1" fill="#fef3c7" stroke="#d97706" stroke-width="0.8"/>
    <!-- Little fish icon on open page -->
    <path d="M23 25c3-2 6-1 7 0-1 1-4 2-7 0z" fill="#0284c7"/>
    <polygon points="30,25 32,23 32,27" fill="#0284c7"/>
    <!-- Silk bookmark -->
    <path d="M28 10v12l-2-2-2 2V10" fill="#ef4444"/>
  `),

  fossil: svgWrap(`
    <!-- Nautilus spiral fossil -->
    <ellipse cx="24" cy="24" rx="15" ry="14" fill="#78350f" stroke="#451a03" stroke-width="1.5"/>
    <path d="M24 12c6 0 11 5 11 11s-4 9-9 9-7-3-7-7 2-5 5-5 3 1 3 3" fill="none" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/>
    <!-- Ribbing ridges -->
    <path d="M24 12l2 4M31 16l-3 3M35 23l-4 1M31 30l-3-2M24 32v-4" stroke="#fde68a" stroke-width="1" stroke-linecap="round"/>
  `),

  goldCrown: svgWrap(`
    <!-- Radiant Imperial Gold Crown -->
    <path d="M10 32l3-18 6 9 5-11 5 11 6-9 3 18H10z" fill="#facc15" stroke="#ca8a04" stroke-width="1.6"/>
    <rect x="9" y="32" width="30" height="5" rx="1.5" fill="#eab308" stroke="#a16207" stroke-width="1"/>
    <!-- Gem insets -->
    <circle cx="13" cy="14" r="1.6" fill="#ef4444"/>
    <circle cx="24" cy="12" r="2.2" fill="#3b82f6"/>
    <circle cx="35" cy="14" r="1.6" fill="#10b981"/>
    <circle cx="24" cy="34.5" r="1.3" fill="#ffffff"/>
  `),

  silverCrown: svgWrap(`
    <!-- Shimmering Fine Silver Crown -->
    <path d="M10 32l3-18 6 9 5-11 5 11 6-9 3 18H10z" fill="#cbd5e1" stroke="#64748b" stroke-width="1.6"/>
    <rect x="9" y="32" width="30" height="5" rx="1.5" fill="#94a3b8" stroke="#475569" stroke-width="1"/>
    <!-- Sapphire insets -->
    <circle cx="13" cy="14" r="1.6" fill="#38bdf8"/>
    <circle cx="24" cy="12" r="2.2" fill="#818cf8"/>
    <circle cx="35" cy="14" r="1.6" fill="#38bdf8"/>
    <circle cx="24" cy="34.5" r="1.3" fill="#ffffff"/>
  `),

  mythicTitan: svgWrap(`
    <!-- Cosmic Mythic Titan 8-pointed star -->
    <polygon points="24,5 27,17 39,17 29,24 33,36 24,28 15,36 19,24 9,17 21,17" fill="#a855f7" stroke="#c084fc" stroke-width="1.6"/>
    <polygon points="24,11 26,19 34,19 27,24 30,31 24,26 18,31 21,24 14,19 22,19" fill="#f43f5e"/>
    <circle cx="24" cy="22" r="3.5" fill="#ffffff"/>
  `),

  biggestCatch: svgWrap(`
    <circle cx="24" cy="24" r="16" fill="#854d0e" stroke="#ca8a04" stroke-width="2"/>
    <circle cx="24" cy="24" r="13" fill="#a16207"/>
    <!-- Gilded trophy cup -->
    <path d="M18 16h12v7a6 6 0 0 1-12 0v-7z" fill="#fde047" stroke="#ca8a04" stroke-width="1.2"/>
    <path d="M18 18h-3a2 2 0 0 0 2 2h1M30 18h3a2 2 0 0 1-2 2h-1" stroke="#ca8a04" stroke-width="1.2" fill="none"/>
    <rect x="20" y="27" width="8" height="4" rx="1" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>
    <path d="M24 23v4" stroke="#ca8a04" stroke-width="1.5"/>
  `),
};

/**
 * 9. INVENTORY FILTER ICONS
 */
export const INV_FILTER_ART = {
  all: svgWrap(`
    <rect x="8" y="10" width="13" height="13" rx="3" fill="#38bdf8" fill-opacity="0.25" stroke="#38bdf8" stroke-width="2"/>
    <rect x="27" y="10" width="13" height="13" rx="3" fill="#818cf8" fill-opacity="0.25" stroke="#818cf8" stroke-width="2"/>
    <rect x="8" y="27" width="13" height="13" rx="3" fill="#34d399" fill-opacity="0.25" stroke="#34d399" stroke-width="2"/>
    <rect x="27" y="27" width="13" height="13" rx="3" fill="#fbbf24" fill-opacity="0.25" stroke="#fbbf24" stroke-width="2"/>
    <circle cx="14.5" cy="16.5" r="2" fill="#38bdf8"/>
    <circle cx="33.5" cy="16.5" r="2" fill="#818cf8"/>
    <circle cx="14.5" cy="33.5" r="2" fill="#34d399"/>
    <circle cx="33.5" cy="33.5" r="2" fill="#fbbf24"/>
  `),

  crates: svgWrap(`
    <path d="M7 15l17-7 17 7v19l-17 7-17-7V15z" fill="#78350f" stroke="#b45309" stroke-width="2"/>
    <path d="M24 8v30M7 15l17 8 17-8" stroke="#d97706" stroke-width="1.6"/>
    <rect x="21" y="21" width="6" height="7" rx="1" fill="#fde047" stroke="#ca8a04" stroke-width="1"/>
    <circle cx="24" cy="24" r="1" fill="#78350f"/>
  `),

  fish: svgWrap(`
    <path d="M7 24c6-8 18-9 26-2l9 6-9 6c-8 7-20 6-26-2 3-2 6-4 6-8s-3-6-6-8z" fill="#0284c7" stroke="#38bdf8" stroke-width="2"/>
    <path d="M31 18c2 3 2 9 0 12" stroke="#bae6fd" stroke-width="1.6" stroke-linecap="round"/>
    <polygon points="40,24 44,18 44,30" fill="#38bdf8"/>
    <circle cx="15" cy="21" r="2.2" fill="#f8fafc"/>
    <circle cx="14.5" cy="20.5" r="1.1" fill="#0f172a"/>
  `),

  relics: svgWrap(`
    <path d="M16 12h16l-2 6c3 3 5 8 4 14-1 6-6 10-10 10s-9-4-10-10c-1-6 1-11 4-14l-2-6z" fill="#c2410c" stroke="#fb923c" stroke-width="2"/>
    <ellipse cx="24" cy="12" rx="8" ry="3" fill="#ea580c" stroke="#fed7aa" stroke-width="1.2"/>
    <path d="M14 20c-3 1-5 4-4 8 1 3 3 5 5 5M34 20c3 1 5 4 4 8-1 3-3 5-5 5" stroke="#f97316" stroke-width="2" stroke-linecap="round" fill="none"/>
    <circle cx="24" cy="27" r="3" fill="#fef08a"/>
  `),

  fossils: svgWrap(`
    <circle cx="24" cy="24" r="17" fill="#451a03" stroke="#92400e" stroke-width="2"/>
    <path d="M24 12c6.5 0 12 5 12 11.5s-4.5 10-10 10-8-3.5-8-7.5 2.5-5.5 5.5-5.5 3.5 1.5 3.5 3.5" stroke="#fde68a" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <circle cx="24" cy="24" r="2" fill="#fde68a"/>
  `),

  aquarium: svgWrap(`
    <rect x="7" y="11" width="34" height="26" rx="5" fill="#0369a1" fill-opacity="0.3" stroke="#38bdf8" stroke-width="2"/>
    <path d="M12 28c4-3 9-3 13 0 4 3 9 3 13 0" stroke="#7dd3fc" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M17 21c3-2 6-1 7 0-1 1-4 2-7 0z" fill="#f59e0b"/>
    <polygon points="24,21 26,19 26,23" fill="#f59e0b"/>
    <circle cx="15" cy="16" r="1.5" fill="#bae6fd"/>
    <circle cx="29" cy="17" r="2" fill="#bae6fd"/>
  `),

  locked: svgWrap(`
    <rect x="11" y="20" width="26" height="20" rx="4" fill="#d97706" stroke="#fbbf24" stroke-width="2"/>
    <path d="M16 20v-6a8 8 0 0 1 16 0v6" stroke="#fde047" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    <circle cx="24" cy="29" r="2.5" fill="#451a03"/>
    <path d="M24 31.5v3.5" stroke="#451a03" stroke-width="2" stroke-linecap="round"/>
  `),
};

/**
 * 10. SUNKEN DREDGED TREASURES ART
 * Bespoke vector illustrations for dredged salvage and sunken artifacts shown in the catch card summary
 */
export const DREDGED_TREASURE_ART = {
  // Iridescent Pearl Shell / Oyster with radiant pearl
  shell: svgWrap(`
    <path d="M10 32C8 20 18 10 24 10s16 10 14 22c-3 4-8 6-14 6s-11-2-14-6z" fill="#fed7aa" stroke="#ea580c" stroke-width="1.6"/>
    <path d="M14 30C15 18 20 13 24 12c4 1 9 6 10 18" stroke="#fdba74" stroke-width="1.3" stroke-linecap="round" fill="none"/>
    <path d="M18 31c1-9 3-14 6-15 3 1 5 6 6 15" stroke="#fed7aa" stroke-width="1.2" stroke-linecap="round" fill="none"/>
    <path d="M24 12v19" stroke="#fed7aa" stroke-width="1.2" stroke-linecap="round"/>
    <!-- Mother-of-pearl iridescent lower bed -->
    <ellipse cx="24" cy="30" rx="10" ry="5" fill="#ffedd5" stroke="#ea580c" stroke-width="1.2"/>
    <!-- Glowing lustrous pearl -->
    <circle cx="24" cy="28" r="4.8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.1"/>
    <circle cx="25.5" cy="26.5" r="1.5" fill="#f8fafc"/>
  `),

  // Drift Message in a Bottle with cork and rolled parchment
  bottle: svgWrap(`
    <!-- Glass bottle body -->
    <path d="M19 14h10l2 6v18a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4V20l2-6z" fill="#34d399" fill-opacity="0.82" stroke="#059669" stroke-width="1.6"/>
    <!-- Bottle neck and lip -->
    <rect x="21" y="7" width="6" height="7" fill="#6ee7b7" stroke="#059669" stroke-width="1.4"/>
    <!-- Natural cork stopper -->
    <rect x="20.5" y="4" width="7" height="4" rx="1" fill="#b45309" stroke="#78350f" stroke-width="1.1"/>
    <!-- Rolled parchment scroll inside -->
    <rect x="21" y="21" width="6" height="15" rx="2" fill="#fef3c7" stroke="#ca8a04" stroke-width="1"/>
    <!-- Red wax seal ribbon on parchment -->
    <rect x="20" y="27" width="8" height="3" rx="0.5" fill="#ef4444"/>
    <!-- Glass reflection highlight -->
    <path d="M28 20v16" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" stroke-opacity="0.6"/>
  `),

  // Sunken Coin Bag / Leather Pouch stuffed with gold coins
  coin_bag: svgWrap(`
    <!-- Leather drawstring pouch -->
    <path d="M14 20c-4 8-1 18 10 18s14-10 10-18c-2-2-4-4-5-7h-10c-1 3-3 5-5 7z" fill="#ca8a04" stroke="#854d0e" stroke-width="1.6"/>
    <!-- Pouch neck cinch tie -->
    <rect x="18" y="14" width="12" height="3.5" rx="1.5" fill="#92400e" stroke="#78350f" stroke-width="1"/>
    <!-- Gold coin overflowing from top -->
    <circle cx="24" cy="12" r="3.5" fill="#fde047" stroke="#ca8a04" stroke-width="1"/>
    <circle cx="20" cy="13" r="2.8" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>
    <!-- Embossed coin emblem / dollar sign on belly -->
    <circle cx="24" cy="27" r="5" fill="#eab308" stroke="#a16207" stroke-width="1"/>
    <path d="M24 23.5v7M22.5 25h3a1 1 0 0 1 0 2h-3a1 1 0 0 0 0 2h3.5" stroke="#78350f" stroke-width="1.2" stroke-linecap="round" fill="none"/>
  `),

  // Sunken Pirate Chest / Sea Chest with brass bands
  pirate_chest: svgWrap(`
    <!-- Oak chest main body -->
    <rect x="8" y="18" width="32" height="20" rx="3" fill="#78350f" stroke="#451a03" stroke-width="1.6"/>
    <!-- Domed chest lid -->
    <path d="M8 19c0-6 7-10 16-10s16 4 16 10H8z" fill="#92400e" stroke="#451a03" stroke-width="1.6"/>
    <!-- Gilded brass bands -->
    <rect x="13" y="9" width="4" height="29" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>
    <rect x="31" y="9" width="4" height="29" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>
    <!-- Brass rim strip -->
    <rect x="8" y="18" width="32" height="3" fill="#fde047"/>
    <!-- Brass keyhole lockplate -->
    <rect x="21" y="21" width="6" height="7" rx="1" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
    <circle cx="24" cy="24" r="1.3" fill="#451a03"/>
    <path d="M24 25.5v1.8" stroke="#451a03" stroke-width="1.1"/>
  `),

  // Luminous Black Pearl / Giant Pearl in golden clamshell
  giant_pearl: svgWrap(`
    <!-- Deep sea golden bivalve shell -->
    <path d="M8 32C6 19 18 9 24 9s18 10 16 23c-4 4-9 6-16 6s-12-2-16-6z" fill="#0369a1" stroke="#0284c7" stroke-width="1.5"/>
    <path d="M12 31c3-11 7-16 12-17 5 1 9 6 12 17" stroke="#38bdf8" stroke-width="1.2" stroke-linecap="round" fill="none"/>
    <!-- Pearl bed -->
    <ellipse cx="24" cy="29" rx="12" ry="6" fill="#0f172a" stroke="#38bdf8" stroke-width="1.3"/>
    <!-- Radiant deep twilight pearl -->
    <circle cx="24" cy="24" r="7.5" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>
    <circle cx="24" cy="24" r="5.5" fill="#0284c7"/>
    <circle cx="26.5" cy="21.5" r="2.2" fill="#ffffff"/>
    <circle cx="22" cy="25" r="1" fill="#bae6fd"/>
  `),

  // Heart of the Ocean Sapphire / Diamond Gemstone
  ocean_heart: svgWrap(`
    <!-- Brilliant faceted sapphire heart / teardrop -->
    <path d="M24 7L38 18L24 41L10 18L24 7Z" fill="#2563eb" stroke="#60a5fa" stroke-width="1.8"/>
    <!-- Facet planes -->
    <polygon points="24,7 31,18 24,24 17,18" fill="#93c5fd"/>
    <polygon points="24,24 31,18 38,18 24,41" fill="#1d4ed8"/>
    <polygon points="24,24 17,18 10,18 24,41" fill="#1e40af"/>
    <polygon points="24,7 17,18 10,18" fill="#60a5fa"/>
    <polygon points="24,7 31,18 38,18" fill="#bfdbfe"/>
    <!-- Brilliant white center glint -->
    <polygon points="24,15 26,18 24,21 22,18" fill="#ffffff"/>
    <circle cx="24" cy="18" r="1.5" fill="#ffffff"/>
  `),

  // Sunken Anchor with seaweed
  anchor: svgWrap(`
    <!-- Heavy iron nautical anchor -->
    <circle cx="24" cy="11" r="4" fill="none" stroke="#64748b" stroke-width="2.2"/>
    <circle cx="24" cy="11" r="1.8" fill="#0f172a"/>
    <path d="M24 15v22M15 19h18" stroke="#475569" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M10 29c2 9 8 13 14 13s12-4 14-13" stroke="#64748b" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <polygon points="10,29 7,33 13,33" fill="#94a3b8"/>
    <polygon points="38,29 35,33 41,33" fill="#94a3b8"/>
    <!-- Seaweed wrapping shank -->
    <path d="M22 23c4 1 5 4 2 6s-2 5 2 6" stroke="#10b981" stroke-width="1.8" stroke-linecap="round" fill="none"/>
  `),

  // Luminous Crystal / Geode
  crystal: svgWrap(`
    <!-- Glowing deep-sea crystal cluster -->
    <polygon points="24,6 30,16 28,38 20,38 18,16" fill="#a855f7" stroke="#c084fc" stroke-width="1.6"/>
    <polygon points="24,6 28,16 24,38 20,38 18,16" fill="#d8b4fe"/>
    <polygon points="14,19 19,25 17,38 10,38 9,25" fill="#7e22ce" stroke="#a855f7" stroke-width="1.4"/>
    <polygon points="34,18 39,26 37,38 30,38 29,26" fill="#9333ea" stroke="#c084fc" stroke-width="1.4"/>
    <polygon points="24,10 26,16 24,20 22,16" fill="#ffffff"/>
  `),

  // Sunken Antique Amphora Urn
  amphora: svgWrap(`
    <!-- Greco-Roman clay amphora vase -->
    <path d="M18 10h12l-2 7c5 4 7 11 4 17-2 5-6 6-8 6s-6-1-8-6c-3-6-1-13 4-17l-2-7z" fill="#d97706" stroke="#78350f" stroke-width="1.6"/>
    <ellipse cx="24" cy="10" rx="6" ry="2" fill="#b45309" stroke="#78350f" stroke-width="1.2"/>
    <!-- Looped twin ceramic handles -->
    <path d="M16 15c-5 2-6 8-3 12s5 2 5-1M32 15c5 2 6 8 3 12s-5 2-5-1" stroke="#92400e" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path d="M19 24h10M18 29h12" stroke="#fde68a" stroke-width="1.2" stroke-opacity="0.6"/>
  `),

  // Weathered Driftwood branch with barnacles
  driftwood: svgWrap(`
    <!-- Weathered gnarled driftwood branch -->
    <path d="M8 32c8-8 14-6 22-14s8-8 12-7l-2 4c-5 0-9 4-15 10s-9 6-17 11z" fill="#78350f" stroke="#451a03" stroke-width="1.5"/>
    <path d="M16 26c4-4 8-3 11-6" stroke="#92400e" stroke-width="1.2" stroke-linecap="round"/>
    <!-- Small barnacles -->
    <circle cx="14" cy="27" r="2" fill="#e2e8f0" stroke="#64748b" stroke-width="0.8"/>
    <circle cx="22" cy="21" r="2" fill="#e2e8f0" stroke="#64748b" stroke-width="0.8"/>
    <circle cx="29" cy="16" r="1.6" fill="#e2e8f0" stroke="#64748b" stroke-width="0.8"/>
  `),

  // Corroded Nautical Tin Can
  rusty_can: svgWrap(`
    <!-- Corroded vintage tin can -->
    <rect x="14" y="14" width="20" height="22" rx="3" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>
    <ellipse cx="24" cy="14" rx="10" ry="3.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.2"/>
    <ellipse cx="24" cy="36" rx="10" ry="3.5" fill="#64748b" stroke="#475569" stroke-width="1.2"/>
    <!-- Rust patches -->
    <path d="M16 18c3 2 4 6 2 9s-3 3-1 6" stroke="#ea580c" stroke-width="2" stroke-linecap="round"/>
    <circle cx="28" cy="24" r="2.5" fill="#c2410c"/>
  `),

  // Royal Relic / Gilded Sunken Scepter or Crown Artifact
  royal_artifact: svgWrap(`
    <!-- Gilded Imperial Sun Crown / Diadem -->
    <path d="M10 32l4-16 5 7 5-11 5 11 5-7 4 16H10z" fill="#facc15" stroke="#a16207" stroke-width="1.6"/>
    <rect x="9" y="32" width="30" height="5" rx="1.5" fill="#ca8a04" stroke="#78350f" stroke-width="1.2"/>
    <!-- Inset rubies and emeralds -->
    <circle cx="14" cy="34.5" r="1.5" fill="#ef4444"/>
    <circle cx="24" cy="34.5" r="1.8" fill="#10b981"/>
    <circle cx="34" cy="34.5" r="1.5" fill="#3b82f6"/>
    <!-- Tip pearls -->
    <circle cx="14" cy="16" r="2" fill="#ffffff" stroke="#ca8a04" stroke-width="1"/>
    <circle cx="24" cy="12" r="2.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
    <circle cx="34" cy="16" r="2" fill="#ffffff" stroke="#ca8a04" stroke-width="1"/>
  `),

  // Generic Gilded Sunken Treasure Chest
  generic_treasure: svgWrap(`
    <rect x="9" y="17" width="30" height="21" rx="3" fill="#b45309" stroke="#78350f" stroke-width="1.6"/>
    <path d="M9 18c0-5 6-9 15-9s15 4 15 9H9z" fill="#d97706" stroke="#78350f" stroke-width="1.6"/>
    <rect x="14" y="9" width="4" height="29" fill="#fde047" stroke="#ca8a04" stroke-width="1"/>
    <rect x="30" y="9" width="4" height="29" fill="#fde047" stroke="#ca8a04" stroke-width="1"/>
    <circle cx="24" cy="25" r="3" fill="#facc15" stroke="#78350f" stroke-width="1.2"/>
    <circle cx="24" cy="25" r="1" fill="#451a03"/>
  `),
};

/**
 * Returns matching bespoke vector artwork for any dredged treasure or salvage item
 */
export function getTreasureArt(item) {
  const shared = treasureSvg(item);
  if (shared) return shared;
  if (!item) return DREDGED_TREASURE_ART.generic_treasure;
  const id = String(item.id || '').toLowerCase();
  const name = String(item.name || '').toLowerCase();

  if (item.isBottle || id.includes('bottle') || name.includes('bottle') || name.includes('message')) {
    return DREDGED_TREASURE_ART.bottle;
  }
  if (id === 'shell' || name.includes('shell') || name.includes('cameo') || name.includes('comb')) {
    return DREDGED_TREASURE_ART.shell;
  }
  if (id === 'coin_bag' || name.includes('coin') || name.includes('purse') || name.includes('pouch') || name.includes('spool')) {
    return DREDGED_TREASURE_ART.coin_bag;
  }
  if (id === 'pirate_chest' || name.includes('pirate') || name.includes('sea chest')) {
    return DREDGED_TREASURE_ART.pirate_chest;
  }
  if (id === 'giant_pearl' || name.includes('pearl') || name.includes('black pearl')) {
    return DREDGED_TREASURE_ART.giant_pearl;
  }
  if (id === 'ocean_heart' || name.includes('heart') || name.includes('diamond') || name.includes('sapphire') || name.includes('tear')) {
    return DREDGED_TREASURE_ART.ocean_heart;
  }
  if (id.includes('anchor') || name.includes('anchor')) {
    return DREDGED_TREASURE_ART.anchor;
  }
  if (id.includes('crystal') || id.includes('geode') || name.includes('crystal') || name.includes('opal') || name.includes('prism') || name.includes('shard')) {
    return DREDGED_TREASURE_ART.crystal;
  }
  if (id.includes('amphora') || id.includes('artifact') || name.includes('amphora') || name.includes('chalice') || name.includes('goblet') || name.includes('crucible')) {
    return DREDGED_TREASURE_ART.amphora;
  }
  if (id.includes('driftwood') || id.includes('branch') || name.includes('driftwood') || name.includes('wood') || name.includes('log')) {
    return DREDGED_TREASURE_ART.driftwood;
  }
  if (id.includes('can') || name.includes('can') || name.includes('tin') || name.includes('scrap')) {
    return DREDGED_TREASURE_ART.rusty_can;
  }
  if (name.includes('crown') || name.includes('diadem') || name.includes('tiara') || name.includes('scepter') || name.includes('relic') || name.includes('signet') || name.includes('key')) {
    return DREDGED_TREASURE_ART.royal_artifact;
  }
  return DREDGED_TREASURE_ART.generic_treasure;
}

/**
 * 7. BOAT YARD STUDIO ART (Zero Emojis: Custom SVG icons for tabs, trinkets, finishes & exotic hulls)
 */
export const BOAT_UI_ART = {
  tabColors: svgWrap(`<circle cx="20" cy="24" r="14" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><circle cx="15" cy="18" r="3" fill="#fb7185"/><circle cx="24" cy="16" r="3" fill="#fbbf24"/><circle cx="28" cy="24" r="3" fill="#34d399"/><circle cx="18" cy="29" r="3" fill="#818cf8"/><path d="M32 34l9-9 3 3-9 9-4 1 1-4z" fill="#f59e0b" stroke="#78350f" stroke-width="1.2"/>`),
  tabHulls: svgWrap(`<path d="M6 30h36l-4 9H10l-4-9z" fill="#78350f" stroke="#fbbf24" stroke-width="1.8"/><path d="M24 8v22" stroke="#f8fafc" stroke-width="2.2"/><path d="M24 9l15 16H24V9z" fill="#ef4444" stroke="#f8fafc" stroke-width="1.2"/><path d="M12 13l12 12H14L12 13z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.2"/>`),
  tabTrinkets: svgWrap(`<path d="M24 8l3 9h9l-7 5 3 9-8-5-8 5 3-9-7-5h9l3-9z" fill="#fbbf24" stroke="#b45309" stroke-width="1.5"/><circle cx="24" cy="24" r="4" fill="#fef08a"/>`),
  tabSkins: svgWrap(`<path d="M10 30c6-12 14-16 28-14-3 10-12 18-24 20l-4-6z" fill="#c084fc" stroke="#e9d5ff" stroke-width="1.6"/><path d="M35 8l1.8 4.2L41 14l-4.2 1.8L35 20l-1.8-4.2L29 14l4.2-1.8L35 8z" fill="#fde047"/><circle cx="14" cy="14" r="2.2" fill="#38bdf8"/>`),
  gemIcon: simpleIcon('gem'),
  coinIcon: simpleIcon('coin'),
  anglerIcon: svgWrap(`<circle cx="24" cy="17" r="7" fill="#fed7aa" stroke="#78350f" stroke-width="1.5"/><path d="M13 15c3-5 19-5 22 0H13z" fill="#eab308" stroke="#78350f" stroke-width="1.4"/><path d="M12 40c1-9 23-9 24 0H12z" fill="#0284c7" stroke="#bae6fd" stroke-width="1.5"/>`),
};

export const TRINKET_ART = {
  imperial_sun: svgWrap(`<path d="M12 42H36M24 41V26" stroke="#d49c55" stroke-width="4"/><circle cx="24" cy="20" r="11" fill="#ffba35" stroke="#fff4c9" stroke-width="2"/><circle cx="24" cy="20" r="16" fill="none" stroke="#ffda69" stroke-width="6" stroke-dasharray="2 6.38"/>`),
  tide_diamond: svgWrap(`<path d="M24 2L36 17L24 33L12 17Z" fill="#2bb9e1" stroke="#c2ffff"/><path d="M24 3L24 32L13 17Z" fill="#cffaff"/><path d="M6 16Q9 39 24 35Q39 39 42 16M24 35V43M12 44H36" stroke="#f2cf87" stroke-width="3" fill="none"/>`),
  star_mobile: svgWrap(`<path d="M24 31V42M12 43H36" stroke="#dfb15a" stroke-width="4"/><g stroke="#ffdf93" fill="none"><ellipse cx="24" cy="20" rx="21" ry="10"/><ellipse cx="24" cy="20" rx="9" ry="18" transform="rotate(28 24 20)"/></g><circle cx="24" cy="20" r="7" fill="#dec2ff"/><circle cx="12" cy="33" r="4" fill="#7ddfff"/><circle cx="41" cy="14" r="3" fill="#ffa6bd"/>`),
  golden_compass: svgWrap(`<rect x="17" y="34" width="14" height="5" rx="1.5" fill="#92400e"/><circle cx="24" cy="21" r="12" fill="#0f172a" stroke="#fbbf24" stroke-width="2.4"/><ellipse cx="24" cy="21" rx="8" ry="3.5" transform="rotate(-25 24 21)" fill="none" stroke="#fde047" stroke-width="1.5"/><circle cx="24" cy="21" r="3.2" fill="#38bdf8"/>`),
  spirit_lantern: svgWrap(`<path d="M16 38V11h14" fill="none" stroke="#334155" stroke-width="2.8" stroke-linecap="round"/><line x1="30" y1="11" x2="30" y2="17" stroke="#94a3b8" stroke-width="1.6"/><ellipse cx="30" cy="24" rx="6" ry="8" fill="#2dd4bf" stroke="#0f172a" stroke-width="1.5"/><circle cx="30" cy="24" r="3" fill="#f0fdfa"/>`),
  none: svgWrap(`<path d="M8 29h32l-4 8H12l-4-8z" fill="#64748b" stroke="#94a3b8" stroke-width="1.6"/><path d="M24 10v19M24 11l11 14H24" stroke="#cbd5e1" stroke-width="2" fill="#334155"/>`),
  lucky_cat: svgWrap(`<rect x="10" y="34" width="28" height="6" rx="2" fill="#dc2626"/><ellipse cx="24" cy="26" rx="10" ry="9" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/><circle cx="24" cy="15" r="7.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/><polygon points="17,10 19,4 22,9" fill="#f8fafc"/><polygon points="31,10 29,4 26,9" fill="#f8fafc"/><rect x="18" y="20" width="12" height="3" fill="#ef4444"/><ellipse cx="24" cy="27" rx="4" ry="5" fill="#facc15"/><circle cx="21" cy="14" r="1.2" fill="#0f172a"/><circle cx="27" cy="14" r="1.2" fill="#0f172a"/>`),
  rubber_duck: svgWrap(`<ellipse cx="22" cy="29" rx="12" ry="8" fill="#facc15" stroke="#ca8a04" stroke-width="1.4"/><circle cx="29" cy="17" r="7" fill="#facc15" stroke="#ca8a04" stroke-width="1.4"/><polygon points="35,17 43,19 35,21" fill="#ea580c"/><path d="M21 11l16 0-3-6h-10l-3 6z" fill="#1e3a8a"/><circle cx="31" cy="15" r="1.4" fill="#0f172a"/>`),
  wind_chime: svgWrap(`<line x1="12" y1="10" x2="36" y2="10" stroke="#b45309" stroke-width="3" stroke-linecap="round"/><line x1="16" y1="10" x2="15" y2="25" stroke="#e2e8f0" stroke-width="1.4"/><ellipse cx="15" cy="29" rx="3.5" ry="5" fill="#fbcfe8" stroke="#f472b6"/><line x1="24" y1="10" x2="25" y2="29" stroke="#e2e8f0" stroke-width="1.4"/><ellipse cx="25" cy="34" rx="4" ry="5.5" fill="#c7d2fe" stroke="#818cf8"/><line x1="32" y1="10" x2="33" y2="24" stroke="#e2e8f0" stroke-width="1.4"/><ellipse cx="33" cy="28" rx="3.5" ry="5" fill="#fed7aa" stroke="#fb923c"/>`),
  ship_bell: svgWrap(`<path d="M12 12h10v6" stroke="#b45309" stroke-width="2.5" fill="none"/><path d="M21 15h6l6 17H15l6-17z" fill="#facc15" stroke="#b45309" stroke-width="1.5"/><ellipse cx="24" cy="32" rx="9" ry="2.5" fill="#ca8a04"/><circle cx="24" cy="36" r="2.2" fill="#451a03"/>`),
  pirate_parrot: svgWrap(`<rect x="14" y="34" width="20" height="4" rx="1.5" fill="#78350f"/><ellipse cx="24" cy="25" rx="7" ry="10" fill="#dc2626"/><ellipse cx="21" cy="25" rx="4" ry="7" fill="#2563eb"/><circle cx="25" cy="14" r="5.5" fill="#dc2626"/><polygon points="29,12 36,15 30,17" fill="#f1f5f9"/><circle cx="26" cy="13" r="1.4" fill="#0f172a"/>`),
  crystal_orb: svgWrap(`<polygon points="17,40 31,40 27,31 21,31" fill="#d97706" stroke="#78350f" stroke-width="1.2"/><circle cx="24" cy="20" r="11" fill="#38bdf8" stroke="#bae6fd" stroke-width="1.8"/><circle cx="20" cy="16" r="3" fill="#ffffff" fill-opacity="0.75"/><circle cx="24" cy="20" r="14" stroke="#818cf8" stroke-opacity="0.4" stroke-width="2"/>`),
};

export const HULL_ART = {
  standard: svgWrap(`<path d="M7 29h34l-4 9H11l-4-9z" fill="#78350f" stroke="#fbbf24" stroke-width="1.8"/><path d="M24 9v20" stroke="#451a03" stroke-width="2.4"/><path d="M24 10l14 14H24V10z" fill="#fef3c7" stroke="#fbbf24"/>`),
  pirate: svgWrap(`<path d="M6 29h36l-4 9H10l-4-9z" fill="#18181b" stroke="#ef4444" stroke-width="1.8"/><path d="M24 8v21" stroke="#09090b" stroke-width="2.6"/><path d="M17 11h17l-2 15H17V11z" fill="#1e293b" stroke="#ef4444"/><circle cx="25" cy="18" r="3.2" fill="#f8fafc"/><circle cx="24" cy="18" r=".8" fill="#0f172a"/><circle cx="26" cy="18" r=".8" fill="#0f172a"/>`),
  submarine: svgWrap(`<ellipse cx="24" cy="27" rx="17" ry="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/><rect x="17" y="14" width="12" height="7" fill="#0f172a" stroke="#38bdf8" stroke-width="1.4"/><path d="M21 14V8h5" stroke="#fbbf24" stroke-width="2.2"/><circle cx="17" cy="27" r="2.2" fill="#fde047"/><circle cx="24" cy="27" r="2.2" fill="#fde047"/><circle cx="31" cy="27" r="2.2" fill="#fde047"/>`),
  chinese_junk: svgWrap(`<path d="M5 24c6 12 32 12 38 0l-5 11H10L5 24z" fill="#7c2d12" stroke="#f59e0b" stroke-width="1.6"/><path d="M22 9l15 4-2 16H21V9z" fill="#b91c1c" stroke="#fde047" stroke-width="1.4"/><line x1="21" y1="15" x2="36" y2="15" stroke="#fde047" stroke-width="1.2"/><line x1="21" y1="21" x2="35" y2="21" stroke="#fde047" stroke-width="1.2"/>`),
  viking: svgWrap(`<path d="M6 25c4 11 32 11 36 0" fill="#78350f" stroke="#fbbf24" stroke-width="2"/><path d="M40 24c4-6 3-11-1-12" stroke="#fbbf24" stroke-width="2.5" fill="none"/><path d="M16 10h16v14H16z" fill="#f8fafc" stroke="#dc2626" stroke-width="1.6"/><line x1="24" y1="10" x2="24" y2="24" stroke="#dc2626" stroke-width="4"/><circle cx="18" cy="28" r="2.5" fill="#ef4444" stroke="#e2e8f0"/><circle cx="24" cy="29" r="2.5" fill="#2563eb" stroke="#e2e8f0"/><circle cx="30" cy="28" r="2.5" fill="#ef4444" stroke="#e2e8f0"/>`),
  ghost_ship: svgWrap(`<path d="M7 29h34l-4 9H11l-4-9z" fill="#0f292e" stroke="#2dd4bf" stroke-width="1.8"/><path d="M23 9l15 12-4 7-5-3-6 4V9z" fill="#5eead4" fill-opacity="0.4" stroke="#2dd4bf" stroke-width="1.4"/><circle cx="13" cy="22" r="2.5" fill="#99f6e4"/>`),
  steampunk: svgWrap(`<path d="M6 28h35l4 5-6 5H10l-4-10z" fill="#431407" stroke="#fb923c" stroke-width="1.8"/><rect x="13" y="11" width="5" height="14" fill="#78350f" stroke="#fbbf24"/><rect x="21" y="14" width="5" height="11" fill="#78350f" stroke="#fbbf24"/><circle cx="26" cy="31" r="6" fill="none" stroke="#f59e0b" stroke-width="2"/><circle cx="12" cy="8" r="2.5" fill="#e2e8f0" fill-opacity="0.6"/>`),
  cavern_geode: svgWrap(`<path d="M6 28h34l5 4-6 6H10l-4-10z" fill="#0f172a" stroke="#2dd4bf" stroke-width="1.8"/><path d="M12 28l4-13 4 13M21 28l3-17 4 17M31 28l4-11 3 11" fill="#2dd4bf" stroke="#a855f7" stroke-width="1.1"/><circle cx="24" cy="14" r="2.4" fill="#e879f9"/>`),
};

/**
 * 8. CRATE REWARD ITEM ARTWORK (renders crisp illustrations of actual crate items instead of emojis)
 */
export function getCrateLootArt(item, grade = 'fair') {
  if (!item) return DREDGED_TREASURE_ART.generic_treasure;
  const id = String(item.id || '').toLowerCase();
  const type = String(item.type || '').toLowerCase();

  if (item.bonusBuff) {
    const buffId = item.bonusBuff.id;
    const isGold = buffId === 'goldSurge';
    const isXp = buffId === 'xpSurge';
    const liquid = isGold ? '#facc15' : isXp ? '#38bdf8' : '#c084fc';
    const glow = isGold ? '#fde047' : isXp ? '#7dd3fc' : '#e879f9';
    return svgWrap(`
      <rect x="20" y="7" width="8" height="5" rx="1.5" fill="#b45309"/>
      <path d="M20 12v6l-9 14c-1.5 2.5 0 6 3 6h20c3 0 4.5-3.5 3-6l-9-14v-6H20z" fill="#0f172a" stroke="${glow}" stroke-width="2"/>
      <path d="M13 31c3-2 7-2 11 0s8 2 11 0l2 3c1 2 0 4-3 4H14c-3 0-4-2-3-4l2-3z" fill="${liquid}"/>
      <circle cx="21" cy="29" r="1.6" fill="#ffffff"/>
      <circle cx="27" cy="33" r="1.3" fill="#ffffff"/>
    `);
  }
  if (item.bonusBobber) return SHOP_ART.lureLuck;
  if (item.bonusSkeleton || item.bonusFossil || type.includes('fossil')) {
    return svgWrap(`
      <ellipse cx="24" cy="24" rx="15" ry="11" fill="#475569" stroke="#cbd5e1" stroke-width="1.6"/>
      <path d="M24 24m-7 0a7 7 0 1 0 14 0a5 5 0 1 0 -10 0a3 3 0 1 0 6 0" stroke="#fef08a" stroke-width="2" fill="none"/>
    `);
  }
  if (id.includes('boot')) {
    return svgWrap(`<path d="M16 11h11v16l10 3v8H14V11h2z" fill="#78350f" stroke="#451a03" stroke-width="1.6"/><path d="M14 35h23" stroke="#1c1917" stroke-width="3"/>`);
  }
  if (id.includes('crab') || id.includes('urchin') || id.includes('cuttlefish') || type === 'hazard') {
    return svgWrap(`<ellipse cx="24" cy="27" rx="11" ry="8" fill="#ef4444" stroke="#991b1b" stroke-width="1.6"/><path d="M14 23l-5-7 5-2 3 6M34 23l5-7-5-2-3 6" fill="#f87171" stroke="#991b1b" stroke-width="1.4"/><circle cx="20" cy="21" r="1.8" fill="#ffffff"/><circle cx="28" cy="21" r="1.8" fill="#ffffff"/><circle cx="20" cy="21" r="0.8" fill="#0f172a"/><circle cx="28" cy="21" r="0.8" fill="#0f172a"/>`);
  }
  if (id.includes('kelp')) {
    return svgWrap(`<path d="M18 39c-2-10 6-14 2-25M25 40c3-11-5-16 1-27M31 38c4-9-2-14 2-22" stroke="#15803d" stroke-width="3.2" stroke-linecap="round"/><circle cx="20" cy="18" r="2.2" fill="#4ade80"/><circle cx="28" cy="22" r="2" fill="#4ade80"/>`);
  }
  if (id.includes('bottle') || id.includes('rum') || id.includes('demijohn')) return DREDGED_TREASURE_ART.bottle;
  if (id.includes('hook') || id.includes('anchor') || id.includes('lock')) return DREDGED_TREASURE_ART.anchor;
  if (id.includes('pearl') || id.includes('shell')) return DREDGED_TREASURE_ART.giant_pearl;
  if (id.includes('compass') || id.includes('sextant')) return SHOP_ART.nauticalAstrolabe;
  if (id.includes('porcelain') || id.includes('ledger') || id.includes('prank')) return DREDGED_TREASURE_ART.amphora;
  if (id.includes('coin') || id.includes('silver') || id.includes('gold') || id.includes('ingot') || type === 'jackpot') return DREDGED_TREASURE_ART.coin_bag;
  if (id.includes('gem') || id.includes('diamond') || id.includes('glass') || id.includes('crystal') || id.includes('void') || id.includes('cosmic')) return DREDGED_TREASURE_ART.ocean_heart;
  if (grade === 'super_good') return DREDGED_TREASURE_ART.royal_artifact;
  if (grade === 'super_bad') return DREDGED_TREASURE_ART.rusty_can;
  return DREDGED_TREASURE_ART.generic_treasure;
}

/**
 * 9. NPC CHARACTER PORTRAITS & NOTICEBOARD QUEST ART (Zero Emojis)
 */
// Portraits are small static assets, decoded only when an encounter opens.
export const JUN_PORTRAIT_FALLBACK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="320" height="320" aria-hidden="true"><defs><linearGradient id="jun-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#172554"/><stop offset="0.65" stop-color="#312e81"/><stop offset="1" stop-color="#1e3a5f"/></linearGradient><radialGradient id="jun-lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fef08a"/><stop offset="0.55" stop-color="#f59e0b" stop-opacity="0.72"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient></defs><rect width="160" height="160" fill="url(#jun-sky)"/><path d="M0 104h160v56H0z" fill="#102542"/><path d="M126 78l4-24h8l4 24z" fill="#334155"/><circle cx="134" cy="54" r="7" fill="#fef08a" opacity="0.65"/><circle cx="38" cy="118" r="36" fill="url(#jun-lamp)"/><path d="M24 160c4-32 16-50 38-56h36c22 6 34 24 38 56z" fill="#1e293b" stroke="#475569" stroke-width="2"/><path d="M52 104l10-12h36l10 12-14 14-14 14-14-14z" fill="#273654" stroke="#64748b" stroke-width="1.5"/><path d="M58 98c12 10 32 10 44 0l-5 16c-11 6-23 6-34 0z" fill="#d97706" stroke="#92400e" stroke-width="1.4"/><path d="M74 106l-6 26 12 4 8-24z" fill="#f59e0b"/><path d="M68 82h24v20c0 6-5 10-12 10s-12-4-12-10z" fill="#e6b08a"/><path d="M58 64c0-18 10-30 24-30s24 12 24 30c0 17-10 27-24 27S58 81 58 64z" fill="#f1be99"/><path d="M54 64c-2-22 10-38 29-39 19-1 31 12 29 36-4-12-11-18-20-20-6 10-18 14-29 12-4 3-6 7-9 11z" fill="#1e2433"/><path d="M68 64c2-2 6-2 8 0m12 0c2-2 6-2 8 0" stroke="#1e2433" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="72" cy="69" r="2.1" fill="#1e2433"/><circle cx="92" cy="69" r="2.1" fill="#1e2433"/><path d="M76 80c4 3 8 3 12 0" stroke="#9a5b44" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M24 96h28l4 8H20z" fill="#b45309" stroke="#78350f" stroke-width="1.5"/><rect x="24" y="104" width="28" height="32" rx="6" fill="#fef08a" stroke="#b45309" stroke-width="2.4"/><ellipse cx="38" cy="122" rx="6" ry="9" fill="#f59e0b"/><path d="M22 136h32v7H22z" fill="#92400e"/><path d="M30 96c0-9 16-9 16 0" stroke="#d97706" stroke-width="2.4" fill="none"/></svg>`;

export const NPC_PORTRAITS = Object.freeze(Object.fromEntries([
  'drifting_merchant', 'blind_siren', 'ghost_smuggler', 'wayward_cartographer',
  'harbor_cook', 'lantern_keeper', 'tide_researcher', 'ghost_captain_vane', 'deep_trench_broker',
].map(id => [
  id,
  id === 'lantern_keeper'
    ? `<img src="/art/npcs/lantern_keeper.webp" alt="Jun the Lantern Keeper" width="320" height="320" decoding="async" onerror="this.outerHTML=decodeURIComponent(this.dataset.fallback)" data-fallback="${encodeURIComponent(JUN_PORTRAIT_FALLBACK_SVG)}">`
    : `<img src="/art/npcs/${id}.webp" alt="" width="320" height="320" decoding="async">`,
])));

export const QUEST_ART = {
  noticeboard: svgWrap(`<rect x="8" y="8" width="32" height="34" rx="4" fill="#78350f" stroke="#fbbf24" stroke-width="2"/><rect x="13" y="14" width="22" height="22" rx="2" fill="#fef3c7"/><line x1="17" y1="20" x2="31" y2="20" stroke="#9a3412" stroke-width="2"/><line x1="17" y1="26" x2="29" y2="26" stroke="#9a3412" stroke-width="2"/><line x1="17" y1="31" x2="25" y2="31" stroke="#9a3412" stroke-width="2"/><circle cx="24" cy="11" r="2.2" fill="#facc15"/>`),
  fishing: svgWrap(`<ellipse cx="22" cy="25" rx="12" ry="7" fill="#38bdf8" stroke="#0284c7" stroke-width="1.6"/><polygon points="33,25 42,18 42,32" fill="#0ea5e9"/><circle cx="15" cy="23" r="1.6" fill="#0f172a"/>`),
  exploration: SHOP_ART.nauticalAstrolabe,
  treasure: DREDGED_TREASURE_ART.pirate_chest,
  idle: SHOP_ART.seabedTraps,
  cozy: TRINKET_ART.lucky_cat,
  skill: HULL_ART.standard,
  lootBuff: svgWrap(`<rect x="20" y="8" width="8" height="5" rx="1" fill="#b45309"/><path d="M20 13l-9 18c-1 2 0 5 3 5h20c3 0 4-3 3-5l-9-18H20z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.8"/><path d="M13 30c3-2 18-2 22 0l2 3c1 2 0 3-3 3H14c-3 0-4-1-3-3l2-3z" fill="#38bdf8"/>`),
  lootCrate: svgWrap(`<rect x="10" y="13" width="28" height="24" rx="3" fill="#b45309" stroke="#fbbf24" stroke-width="1.8"/><line x1="10" y1="22" x2="38" y2="22" stroke="#fde047" stroke-width="2"/><rect x="21" y="19" width="6" height="8" rx="1" fill="#fde047"/>`),
  lootGold: BOAT_UI_ART.coinIcon,
};



