import {navigationCoordinates} from '../systems/NavigationCoordinates.js';
import { REALM_ECOLOGY } from '../data/RealmEcology.js';
import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';
import { REALM_PROFILES } from '../data/RealmContent.js';
// MinimapUI.js — Chart Navigation & Fantasy World Minimap
// Parchment/fantasy styled navigation chart, radial compass, coordinates, and fast travel

import { FANTASY_SEAS, getSeaById, canUnlockSea } from '../entities/SeasData.js';
import { REALM_ART } from './CustomVectorArt.js';

const REALM_MARKERS = [
  { color: '#4e9b71', shore: '#e3c884', contour: '#b7d28a', path: 'M-30 -5 Q-29 -23 -14 -25 Q-4 -34 8 -25 Q20 -28 25 -14 Q38 -4 25 9 Q17 24 2 20 Q-13 29 -22 15 Q-36 8 -30 -5Z', detail: 'M-19 -7 Q-10 -17 1 -11 T18 -13 M-15 8 Q-4 1 8 7 T20 5' },
  { color: '#558fb5', shore: '#9ad8d0', contour: '#b7e7e1', path: 'M-31 -2 Q-28 -22 -10 -28 Q8 -35 22 -20 Q34 -7 25 8 Q18 25 -1 26 Q-18 23 -25 12Z', detail: 'M-20 -8 Q-7 -20 4 -12 T18 -16 M-14 10 Q0 1 14 10' },
  { color: '#6a91b9', shore: '#d8d5ac', contour: '#dce7eb', path: 'M0 -32 Q8 -24 10 -13 Q27 -14 31 -4 Q19 2 15 7 Q25 21 16 29 Q5 19 0 15 Q-13 30 -23 23 Q-17 8 -20 3 Q-34 -4 -27 -14 Q-13 -10 -8 -14Z', detail: 'M-14 -4 Q-4 -14 5 -5 T17 -7 M-12 13 Q0 4 10 14' },
  { color: '#458c81', shore: '#d4c58e', contour: '#a8d8b0', path: 'M-29 22 Q-33 5 -27 -13 L-18 -15 -17 -27 -7 -27 -6 -14 5 -13 7 -26 17 -24 18 -12 28 -10 30 8 24 24Z', detail: 'M-21 11 Q-10 2 -1 9 T17 5 M-13 -7 Q-4 -15 7 -7' },
  { color: '#8581ad', shore: '#ddd0a5', contour: '#dfd8ef', path: 'M-31 0 Q-35 -15 -19 -19 Q-12 -34 2 -25 Q18 -34 25 -18 Q40 -9 28 5 Q25 22 9 20 Q-5 31 -15 19 Q-29 20 -31 0Z', detail: 'M-21 -6 Q-10 -18 0 -9 T19 -12 M-17 9 Q-4 1 8 10 T20 7' },
  { color: '#9b5548', shore: '#dfb377', contour: '#efbf79', path: 'M-31 22 Q-22 5 -15 -12 L-9 -28 4 -31 12 -23 16 -8 29 7 33 23Z', detail: 'M-19 15 Q-8 3 -4 -12 M1 -19 Q11 -8 18 5' },
  { color: '#555c99', shore: '#aaa3c7', contour: '#b8c3ee', path: 'M0 -32 Q10 -25 12 -13 Q29 -8 28 2 Q16 8 14 13 Q17 27 5 31 Q-3 19 -10 16 Q-24 23 -31 12 Q-20 1 -20 -5 Q-31 -17 -19 -23 Q-9 -13 -3 -16Z', detail: 'M-16 -8 Q-4 -18 5 -8 T18 -10 M-16 9 Q-5 2 6 11' },
];

// Painted emblems for realms whose silhouette alone did not say where you were going.
// Each emblem is drawn around (0,0) inside roughly a 70x64 footprint so labels and badges keep their places.
export const CHART_EMBLEM_DEFS = `
  <radialGradient id="chart-sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff7d1"/><stop offset=".55" stop-color="#fcd772"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
  <radialGradient id="chart-lagoon" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#7ee8dc"/><stop offset=".7" stop-color="#2bb5b0"/><stop offset="1" stop-color="#167a86"/></radialGradient>
  <linearGradient id="chart-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8e3a8"/><stop offset="1" stop-color="#d8b26a"/></linearGradient>
  <radialGradient id="chart-throne-glow" cx="50%" cy="40%" r="55%"><stop offset="0" stop-color="#9ff5e4" stop-opacity=".95"/><stop offset=".55" stop-color="#2c9c9a" stop-opacity=".55"/><stop offset="1" stop-color="#0f3c4f" stop-opacity="0"/></radialGradient>
  <linearGradient id="chart-marble" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9ece4"/><stop offset=".5" stop-color="#8fbcb2"/><stop offset="1" stop-color="#4d7f80"/></linearGradient>
  <radialGradient id="chart-cloud" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e6defb"/><stop offset="1" stop-color="#9d8fd2"/></radialGradient>
  <radialGradient id="chart-cloud-halo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#c4b5fd" stop-opacity="0"/></radialGradient>
  <radialGradient id="chart-void" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#02030a"/><stop offset=".62" stop-color="#1c1745"/><stop offset=".86" stop-color="#4b3a8f"/><stop offset="1" stop-color="#8e7cf0" stop-opacity=".0"/></radialGradient>
  <linearGradient id="chart-horizon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a78bfa" stop-opacity="0"/><stop offset=".35" stop-color="#f5d0fe"/><stop offset=".5" stop-color="#fffbeb"/><stop offset=".65" stop-color="#67e8f9"/><stop offset="1" stop-color="#67e8f9" stop-opacity="0"/></linearGradient>
  <clipPath id="chart-void-clip"><circle r="25"/></clipPath>
`;

export const CHART_EMBLEMS = {
  // Dawnkissed Shores: an ordinary, welcoming tropical cay at first light.
  1: () => `
    <circle cx="20" cy="-22" r="13" fill="url(#chart-sun)"/>
    <circle cx="20" cy="-22" r="5.5" fill="#fff2bf"/>
    <path d="M-34 6 Q-30 -12 -10 -16 Q8 -20 24 -10 Q38 -2 32 12 Q24 26 0 26 Q-24 27 -32 16Z" fill="url(#chart-lagoon)" stroke="#3f6f74" stroke-width="2"/>
    <path d="M-27 8 Q-14 3 -1 7 M4 18 Q16 13 27 17" fill="none" stroke="#d7fbf5" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>
    <path d="M-22 4 Q-20 -6 -4 -7 Q13 -8 18 0 Q21 8 8 10 Q-8 13 -22 4Z" fill="url(#chart-sand)" stroke="#b48a46" stroke-width="1.2"/>
    <path d="M-15 3 Q-14 -1 -9 0 Q-4 3 -15 3Z" fill="#6fae5a"/>
    <path d="M9 3 Q11 -1 15 1 Q16 4 9 3Z" fill="#5f9e4f"/>
    <path d="M-8 -1 Q-10 -14 -4 -27" fill="none" stroke="#8a5a2b" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-8 -1 Q-10 -14 -4 -27" fill="none" stroke="#c08a4e" stroke-width=".8" stroke-dasharray="1.5 2"/>
    <g fill="#3f8f4a" stroke="#2a6534" stroke-width=".7">
      <path d="M-4 -27 Q-14 -33 -24 -26 Q-14 -28 -4 -27Z"/>
      <path d="M-4 -27 Q-12 -22 -17 -13 Q-9 -20 -4 -27Z"/>
      <path d="M-4 -27 Q4 -35 15 -31 Q5 -30 -4 -27Z"/>
      <path d="M-4 -27 Q5 -24 10 -15 Q2 -21 -4 -27Z"/>
      <path d="M-4 -27 Q-3 -37 4 -40 Q-1 -33 -4 -27Z"/>
    </g>
    <circle cx="-5" cy="-25" r="1.5" fill="#7a4a22"/><circle cx="-2.6" cy="-24.5" r="1.4" fill="#8b5a2b"/>
    <path class="chart-gull" d="M-26 -20 q2.5 -2 5 0 q2.5 -2 5 0" fill="none" stroke="#5a4632" stroke-width="1" stroke-linecap="round"/>`,
  // Forgotten Throne of Atlantis: a drowned royal seat with columns, crown and coral.
  4: () => `
    <ellipse cx="0" cy="-4" rx="34" ry="30" fill="url(#chart-throne-glow)" class="chart-throne-light"/>
    <path d="M-30 24 L30 24 L26 18 L-26 18Z" fill="#4e7b78" stroke="#2d4f52" stroke-width="1.4"/>
    <path d="M-24 18 L24 18 L21 13 L-21 13Z" fill="#679a91" stroke="#2d4f52" stroke-width="1.2"/>
    <path d="M-15 13 L-15 -16 Q-15 -30 0 -32 Q15 -30 15 -16 L15 13Z" fill="url(#chart-marble)" stroke="#2d4f52" stroke-width="1.6"/>
    <path d="M-10 11 L-10 -14 Q-10 -24 0 -25.5 Q10 -24 10 -14 L10 11" fill="none" stroke="#e9fbf3" stroke-width=".9" opacity=".7"/>
    <path d="M-6 -36 L-3 -31 L0 -38 L3 -31 L6 -36 L5 -29 L-5 -29Z" fill="#e8c56a" stroke="#8a6a24" stroke-width=".9"/>
    <circle cx="0" cy="-20" r="3" fill="#7ff3df" stroke="#2d6a66" stroke-width=".9"/>
    <rect x="-23" y="-12" width="6" height="25" rx="1" fill="url(#chart-marble)" stroke="#2d4f52" stroke-width="1.1"/>
    <rect x="17" y="-8" width="6" height="21" rx="1" fill="url(#chart-marble)" stroke="#2d4f52" stroke-width="1.1"/>
    <path d="M-24.5 -12 h9 M15.5 -8 h9 M-21 -9 v20 M-19 -9 v20 M19 -5 v16 M21 -5 v16" stroke="#2d4f52" stroke-width=".7" opacity=".7"/>
    <path d="M17 -8 l2 -4 l4 3" fill="none" stroke="#2d4f52" stroke-width="1"/>
    <path d="M-18 2 h36 v6 h-36z" fill="#3c6d6b" stroke="#2d4f52" stroke-width="1.1"/>
    <g fill="none" stroke-linecap="round">
      <path d="M-28 18 Q-30 8 -34 2 M-30 10 Q-26 6 -25 0 M-31 6 Q-36 4 -37 -2" stroke="#e46f7d" stroke-width="2"/>
      <path d="M27 18 Q30 10 28 2 M29 10 Q34 7 35 1" stroke="#f39a6e" stroke-width="2"/>
      <path d="M-12 24 Q-14 17 -11 12" stroke="#6fbf8e" stroke-width="1.6"/>
    </g>
    <g class="chart-bubbles" fill="none" stroke="#c6fbf1" stroke-width=".8"><circle cx="22" cy="-18" r="1.6"/><circle cx="25" cy="-25" r="1.1"/><circle cx="-25" cy="-20" r="1.3"/></g>`,
  // Divine Aether Sea: a soft celestial cloud lit from within.
  5: () => `
    <ellipse cx="0" cy="-2" rx="38" ry="28" fill="url(#chart-cloud-halo)" class="chart-cloud-halo"/>
    <g class="chart-cloud-drift">
      <path d="M-33 12 Q-40 2 -30 -5 Q-31 -19 -16 -18 Q-11 -31 4 -27 Q16 -35 24 -21 Q38 -21 36 -7 Q44 2 34 12 Q20 20 0 18 Q-20 21 -33 12Z" fill="url(#chart-cloud)" stroke="#6f63a8" stroke-width="1.8"/>
      <path d="M-26 -3 Q-20 -12 -11 -9 M-2 -18 Q8 -22 15 -14 M18 -10 Q27 -12 30 -4" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>
      <path d="M-28 10 Q-12 15 2 12 Q18 15 30 9" fill="none" stroke="#b4a6e6" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
      <path d="M-34 18 Q-22 22 -10 19 M10 22 Q22 25 32 20" fill="none" stroke="#d9cff8" stroke-width="1.5" stroke-linecap="round" opacity=".75"/>
    </g>
    <g fill="#fff6cf">
      <path class="chart-twinkle" d="M-24 -26 l1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1z"/>
      <path class="chart-twinkle chart-twinkle-b" d="M30 -28 l.8 2.4 2.4 .8 -2.4 .8 -.8 2.4 -.8 -2.4 -2.4 -.8 2.4 -.8z"/>
      <circle cx="38" cy="-12" r="1"/><circle cx="-38" cy="-10" r=".9"/>
    </g>`,
  // Eternal Horizon: an endless horizon folded through an impossible eclipse.
  7: () => `
    <circle r="31" fill="#8b7cf6" opacity=".18" class="chart-void-breath"/>
    <circle r="25" fill="url(#chart-void)" stroke="#a99cf5" stroke-width="1.6"/>
    <g clip-path="url(#chart-void-clip)">
      <path d="M-26 3 Q-12 -1 0 2 Q12 5 26 1" fill="none" stroke="url(#chart-horizon)" stroke-width="2.2"/>
      <path d="M-26 9 Q-10 5 0 8 Q12 11 26 7" fill="none" stroke="#7c6fd6" stroke-width=".8" opacity=".6"/>
      <path d="M-26 15 Q-8 11 2 14 Q14 17 26 13" fill="none" stroke="#5b4fb0" stroke-width=".6" opacity=".5"/>
      <g fill="#e9e3ff"><circle cx="-15" cy="-13" r=".8"/><circle cx="12" cy="-16" r=".6"/><circle cx="-6" cy="-19" r=".5"/><circle cx="17" cy="-7" r=".7"/><circle cx="-19" cy="-4" r=".5"/></g>
      <circle cx="0" cy="-7" r="7.5" fill="#030409" stroke="#f5d0fe" stroke-width="1"/>
      <path d="M-7.5 -7 A7.5 7.5 0 0 1 7.5 -7" fill="none" stroke="#fffbeb" stroke-width="1.5" opacity=".85"/>
    </g>
    <g class="chart-void-ring"><ellipse rx="34" ry="8" fill="none" stroke="#c4b5fd" stroke-width="1.4" stroke-dasharray="10 4 2 4" transform="rotate(-18)" opacity=".85"/></g>
    <g class="chart-void-ring chart-void-ring-b"><ellipse rx="29" ry="14" fill="none" stroke="#67e8f9" stroke-width=".8" transform="rotate(32)" opacity=".5"/></g>
    <path d="M-31 -24 q3 6 0 12 M33 18 q-4 -5 -1 -12" fill="none" stroke="#d8b4fe" stroke-width="1" stroke-linecap="round" opacity=".7"/>
    <path class="chart-twinkle" d="M24 -26 l1.2 3.4 3.4 1.2 -3.4 1.2 -1.2 3.4 -1.2 -3.4 -3.4 -1.2 3.4 -1.2z" fill="#f5f3ff"/>`,
};

export class MinimapUI {
  constructor(saveSystem, soundManager, uiManager, oceanWorld) {
    this.saveSystem = saveSystem;
    this.soundManager = soundManager;
    this.uiManager = uiManager;
    this.oceanWorld = oceanWorld;
    this.coordinateSeed = crypto.getRandomValues(new Uint32Array(1))[0];
    this.onSailToSea = null; // Callback when player fast travels to another sea
  }

  isUnlocked() {
    return this.saveSystem.isMinimapUnlocked();
  }

  openChartNavigation() {
    this.soundManager.playButtonClick();

    if (!this.isUnlocked()) {
      this.showLockedNotice();
      return;
    }

    const currentSeaId = this.saveSystem.getCurrentSea();
    const currentSea = getSeaById(currentSeaId);
    const unlockedSeas = this.saveSystem.data.unlockedSeas || [1];


    let html = `
      <div class="minimap-modal-container" style="border:1px solid ${currentSea.topColor};border-radius:12px;padding:8px;">
        <!-- Header with coordinates and current atmospheric current -->
        <div class="minimap-header-bar">
          <div class="minimap-coords">
            <span class="compass-rose-icon">🧭</span>
            <div>
              <div style="font-weight:700; color:#f8fafc; font-size:1.05rem;">${currentSea.name} (${currentSea.subtitle})</div>
              <div style="color:#94a3b8; font-size:0.8rem; font-family:monospace;"><span id="chart-live-coordinates">COORDINATES: ${navigationCoordinates(currentSea.id,this.coordinateSeed)}</span></div>
            </div>
          </div>
          <div class="minimap-weather-current">
            <span style="color:#38bdf8;">💨 ${currentSea.weatherCurrent}</span>
          </div>
        </div>

        <!-- Interactive Fantasy Nautical Chart Canvas / Grid -->
        <div class="treasure-chart" aria-label="Treasure map of the seven realms">
          <svg viewBox="0 0 760 380" role="img" aria-label="A winding sea route from Dawnkissed Shores to the final realm">
            <defs>
              <pattern id="chart-lines" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" fill="none" stroke="#79552d" stroke-opacity=".13"/></pattern>
              ${CHART_EMBLEM_DEFS}
            </defs>
            <rect width="760" height="380" fill="url(#chart-lines)"/>
            <!-- Contour bathymetric lines -->
            <path d="M40 80 Q 200 40 400 90 T 720 70" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-opacity="0.25" stroke-dasharray="4 6"/>
            <path d="M30 160 Q 220 130 380 180 T 730 150" fill="none" stroke="#818cf8" stroke-width="1.2" stroke-opacity="0.25" stroke-dasharray="4 6"/>
            <path d="M20 240 Q 240 210 420 250 T 740 230" fill="none" stroke="#6366f1" stroke-width="1.2" stroke-opacity="0.2" stroke-dasharray="4 6"/>
            <path d="M10 320 Q 260 290 460 330 T 750 310" fill="none" stroke="#c084fc" stroke-width="1.2" stroke-opacity="0.2" stroke-dasharray="4 6"/>
            <path d="M90 260 C60 150 120 100 205 120 S235 285 330 265 S345 125 435 140 S480 265 555 220 S545 60 635 90 S645 140 705 175" fill="none" stroke="#9a5636" stroke-width="2" stroke-dasharray="5 8"/>
            <g fill="none" stroke="#84613b" opacity=".5"><path d="M20 330q20-12 40 0t40 0m390 0q20-12 40 0t40 0m-290-290q20-12 40 0t40 0"/><circle cx="85" cy="72" r="31"/><path d="M85 28v88M41 72h88M64 51l42 42m0-42L64 93"/></g>
            <path d="M85 35l7 37-7 31-7-31Z" fill="#735334"/><text x="85" y="22" text-anchor="middle" fill="#614025" font-size="12">N</text>
            ${FANTASY_SEAS.map((sea, index) => {
              const [x, y] = [[90,260],[205,120],[330,265],[435,140],[555,220],[635,90],[705,175]][index];
              const isSelected = sea.id === currentSeaId;
              const marker = REALM_MARKERS[index];
              const fillCol = marker.color;
              const emblem = CHART_EMBLEMS[sea.id];
              if (emblem) {
                return `<g class="chart-island chart-emblem ${isSelected ? 'charted-current' : ''}" data-chart-realm="${sea.id}" data-chart-emblem="${sea.id}" tabindex="0" role="button" aria-label="View ${sea.name}">
                <g transform="translate(${x} ${y})" opacity="${unlockedSeas.includes(sea.id) ? 1 : .62}">${emblem()}</g>
                <circle cx="${x}" cy="${y}" r="9" fill="#102a39" fill-opacity=".8" stroke="${marker.shore}" stroke-width="1.4"/>
                <text x="${x}" y="${y+3.5}" text-anchor="middle" fill="#f3e7c6" font-size="10" font-weight="bold">${sea.id}</text>
                <text x="${x}" y="${y+53}" text-anchor="middle" fill="#513821" font-size="10" font-weight="600">${sea.name.split(',')[0]}</text>
              </g>`;
              }
              return `<g class="chart-island ${isSelected ? 'charted-current' : ''}" data-chart-realm="${sea.id}" tabindex="0" role="button" aria-label="View ${sea.name}">
                <path d="${marker.path}" transform="translate(${x} ${y})" fill="${marker.shore}" fill-opacity="${unlockedSeas.includes(sea.id) ? .95 : .5}" stroke="${isSelected ? '#f4e6bd' : '#4c5d67'}" stroke-width="2.5"/>
                <path class="realm-landmass" transform="translate(${x} ${y}) scale(.84)" d="${marker.path}" fill="${fillCol}" fill-opacity="${unlockedSeas.includes(sea.id) ? 1 : .55}" stroke="${marker.contour}" stroke-width="1.4"/>
                <path d="${marker.detail}" transform="translate(${x} ${y})" fill="none" stroke="${marker.contour}" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>
                <circle cx="${x}" cy="${y}" r="9" fill="#102a39" fill-opacity=".75" stroke="${marker.shore}" stroke-width="1.4"/>
                <text x="${x}" y="${y+3.5}" text-anchor="middle" fill="#f3e7c6" font-size="10" font-weight="bold">${sea.id}</text>
                <text x="${x}" y="${y+53}" text-anchor="middle" fill="#513821" font-size="10" font-weight="600">${sea.name.split(',')[0]}</text>
              </g>`;
            }).join('')}
            <text x="365" y="355" text-anchor="middle" fill="#7e5733" font-family="Georgia,serif" font-size="16" font-style="italic">The Seven Seas of Starlight</text>
          </svg>
        </div>
        <div class="fantasy-chart-map-view">
          <div class="seas-grid-layout">
    `;

    FANTASY_SEAS.forEach((sea) => {
      const isUnlocked = unlockedSeas.includes(sea.id);
      const isCurrent = currentSeaId === sea.id;
      const unlockStatus = canUnlockSea(sea, this.saveSystem);
      const profile = REALM_PROFILES[sea.id];

      html += `
        <div class="sea-chart-card ${isCurrent ? 'sea-card-active' : ''} ${!isUnlocked ? 'sea-card-locked' : 'sea-card-unlocked'}" data-sea-id="${sea.id}">
          <div class="sea-card-top" style="border-left: 4px solid ${sea.topColor};">
            <span class="sea-card-icon-art">${REALM_ART[sea.id] || sea.icon}</span>
            <div style="flex:1;">
              <div class="sea-card-title">
                ${sea.id}. ${sea.name}
                ${isCurrent ? '<span class="active-anchor-badge"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle; margin-right:3px;"><circle cx="12" cy="5" r="3"/><line x1="12" y1="8" x2="12" y2="21"/><line x1="5" y1="12" x2="19" y2="12"/><path d="M5 14a7 7 0 0 0 14 0"/></svg>ANCHORED</span>' : ''}
              </div>
              <div class="sea-card-subtitle">${sea.subtitle}</div>
            </div>
          </div>

          <p class="sea-card-desc">${sea.description}</p><p class="sea-card-desc">${REALM_ECOLOGY[sea.id].description}</p>

          <!-- Action / Gate status -->
          <div class="sea-card-actions">
      `;

      if (isCurrent) {
        html += `<button class="btn btn-secondary btn-sm" disabled>Currently Fishing Here</button>`;
      } else if (isUnlocked) {
        html += `<button class="btn btn-primary btn-sm btn-sail-sea" data-sea-id="${sea.id}">Sail to Realm</button>`;
      } else {
        if (unlockStatus.canUnlock) {
          html += `
            <button class="btn btn-warning btn-sm btn-unlock-sea" data-sea-id="${sea.id}" data-cost="${sea.gates.unlockFee}">
              Charter Waters: $${sea.gates.unlockFee.toLocaleString()}
            </button>
          `;
        } else {
          html += `
            <div class="gate-lock-reason" title="${unlockStatus.reason}">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle; margin-right:4px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>${unlockStatus.reason}
            </div>
          `;
        }
      }

      html += `
          </div>
        </div>
      `;
    });

    html += `
          </div>
        </div>

        <div class="minimap-footer-note">
          <span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#facc15" stroke-width="2" style="vertical-align:middle; margin-right:5px;"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg><em>Sailing to an ocean realm transitions your vessel, unlocks unique fantasy species, atmospheric music, and depth profiles.</em></span>
        </div>
      </div>
    `;

    this.uiManager.openModal('Treasure Chart', html);
    const coordinateLabel=document.getElementById('chart-live-coordinates');
    const coordinateTimer=setInterval(()=>{
      if(!coordinateLabel?.isConnected){clearInterval(coordinateTimer);return;}
      coordinateLabel.textContent=`COORDINATES: ${navigationCoordinates(currentSea.id,this.coordinateSeed)}`;
    },15000);
    const priorCleanup=this.uiManager._activeModalCleanup;
    this.uiManager._activeModalCleanup=()=>{clearInterval(coordinateTimer);priorCleanup?.();};

    document.querySelectorAll('[data-chart-realm]').forEach(marker => {
      const reveal = () => document.querySelector(`.sea-chart-card[data-sea-id="${marker.dataset.chartRealm}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      marker.addEventListener('click', reveal);
      marker.addEventListener('keydown', event => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); reveal(); } });
    });
    // Wire sail buttons
    document.querySelectorAll('.btn-sail-sea').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetSeaId = parseInt(e.currentTarget.dataset.seaId, 10);
        this.sailToSea(targetSeaId);
      });
    });

    // Wire unlock buttons
    document.querySelectorAll('.btn-unlock-sea').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetSeaId = parseInt(e.currentTarget.dataset.seaId, 10);
        const cost = parseInt(e.currentTarget.dataset.cost, 10);
        this.unlockSea(targetSeaId, cost);
      });
    });
  }

  showLockedNotice() {
    const playerLevel = this.saveSystem.data.level;
    const astrolabeLvl = this.saveSystem.getUpgradeLevel('nauticalAstrolabe') || 0;

    let notice = `
      <div style="text-align:center; padding: 24px 16px;">
        <div style="margin-bottom: 12px; display:inline-block; width:64px; height:64px;">
          <svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="20" stroke="#facc15" stroke-width="2"/><path d="M24 8v32M8 24h32" stroke="#eab308" stroke-width="1.5"/><circle cx="24" cy="24" r="8" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/><polygon points="24,18 27,24 24,30 21,24" fill="#38bdf8"/></svg>
        </div>
        <h3 style="color:#f8fafc; margin-bottom:8px;">Chart Navigation Locked</h3>
        <p style="color:#94a3b8; font-size:0.9rem; max-width:440px; margin: 0 auto 16px auto;">
          To navigate the fantasy realms of the Seven Seas and track drifting mythic schools, you must equip proper celestial instruments.
        </p>
        <div style="background:rgba(15,23,42,0.6); border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:14px; max-width:380px; margin:0 auto 20px auto; text-align:left; font-size:0.85rem;">
          <div style="margin-bottom:8px; color:${playerLevel >= 4 ? '#22c55e' : '#ef4444'};">
            ${playerLevel >= 4 ? '✓' : '✗'} <strong>Angler Level 4+</strong> (Current: Lv. ${playerLevel})
          </div>
          <div style="color:${astrolabeLvl >= 1 ? '#22c55e' : '#ef4444'};">
            ${astrolabeLvl >= 1 ? '✓' : '✗'} <strong>Brass Astrolabe & Nautical Compass</strong> (Purchase in Tackle Shop for $${UPGRADE_DEFINITIONS.nauticalAstrolabe.tiers[1].cost.toLocaleString()})
          </div>
        </div>
        <button class="btn btn-primary" id="btn-goto-shop-minimap">Open Tackle Shop</button>
      </div>
    `;

    this.uiManager.openModal('Chart Navigation', notice);

    document.getElementById('btn-goto-shop-minimap')?.addEventListener('click', () => {
      this.uiManager.closeModal();
      this.uiManager.openShop();
    });
  }

  unlockSea(seaId, cost) {
    const sea = getSeaById(seaId);
    if (!sea) return;

    if (this.saveSystem.unlockSea(seaId, cost)) {
      this.soundManager.playUpgrade();
      this.uiManager.showToast(`✨ Charted ${sea.name}! You can now sail to these waters.`);
      this.openChartNavigation(); // Refresh view
    } else {
      this.soundManager.playButtonClick();
      this.uiManager.showToast(`Cannot charter ${sea.name}. Check requirements!`);
    }
  }

  sailToSea(seaId) {
    const sea = getSeaById(seaId);
    if (!sea) return;

    if (this.saveSystem.setCurrentSea(seaId)) {
      this.soundManager.playCast();
      if (typeof this.soundManager.primeSeaTracks === 'function') {
        this.soundManager.primeSeaTracks(seaId);
      }
      this.uiManager.closeModal();

      if (this.uiManager && typeof this.uiManager.playCloudTransition === 'function') {
        this.uiManager.playCloudTransition(() => {
          if (this.onSailToSea) {
            this.onSailToSea(sea);
          }
        });
      } else if (this.onSailToSea) {
        this.onSailToSea(sea);
      }
    }
  }
}
