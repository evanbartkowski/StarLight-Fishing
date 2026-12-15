import {
  BLESSING_RARITIES,
  activeShopBlessings,
  formatBlessingDuration,
} from '../../functions/shared/ShopBlessings.js';
import { simpleIcon } from './SimpleIcons.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function blessingIconSvg(kind, className = 'blessing-svg-ico') {
  const wrap = (inner, viewBox = '0 0 48 48') =>
    `<svg class="${className}" viewBox="${viewBox}" fill="none" aria-hidden="true">${inner}</svg>`;

  switch (kind) {
    case 'lantern':
      return wrap(`
        <circle cx="24" cy="24" r="18.5" stroke="currentColor" stroke-opacity=".28" stroke-width="1.2"/>
        <path d="M18 13h12l-1.5-4h-9L18 13Z" fill="currentColor" fill-opacity=".35" stroke="currentColor" stroke-width="1.6"/>
        <path d="M16 14h16l-2.2 19a3 3 0 0 1-3 2.7h-5.6a3 3 0 0 1-3-2.7L16 14Z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M24 19c2.8 3 3.8 5.2 2.2 7.5a3 3 0 0 1-4.4 0C20.2 24.2 21.2 22 24 19Z" fill="#fef08a" stroke="#fde047" stroke-width="1.2"/>
        <path d="M15 38.5h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      `);
    case 'wave_knot':
      return wrap(`
        <circle cx="24" cy="24" r="18" stroke="currentColor" stroke-opacity=".3" stroke-width="1.2" stroke-dasharray="3 3"/>
        <path d="M9 28q7.5-9 15 0t15 0" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M12 20q6-7 12 0t12 0" stroke="#bae6fd" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="4" fill="#fef08a" stroke="currentColor" stroke-width="1.4"/>
      `);
    case 'tideglass':
      return wrap(`
        <rect x="13" y="9" width="22" height="3" rx="1.5" fill="currentColor" fill-opacity=".55" stroke="currentColor" stroke-width="1.3"/>
        <rect x="13" y="36" width="22" height="3" rx="1.5" fill="currentColor" fill-opacity=".55" stroke="currentColor" stroke-width="1.3"/>
        <path d="M16 12c0 7 6.5 9.5 8 12-1.5 2.5-8 5-8 12h16c0-7-6.5-9.5-8-12 1.5-2.5 8-5 8-12H16Z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M18.5 34.5q5.5-5 11 0Z" fill="#a7f3d0"/>
        <circle cx="24" cy="18" r="2" fill="#fef08a"/>
      `);
    case 'mutagen':
      return wrap(`
        <circle cx="24" cy="24" r="19" stroke="currentColor" stroke-opacity=".28" stroke-width="1.2"/>
        <path d="M18 10h12M20 10v8l-8 14a5 5 0 0 0 4.3 7.5h15.4A5 5 0 0 0 36 32l-8-14v-8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M14.5 28.5c3.5-2.5 6.5 2 9.5 0s6-2.5 9.5 0L35 33a3 3 0 0 1-2.6 4.5H15.6A3 3 0 0 1 13 33z" fill="currentColor" fill-opacity=".34"/>
        <circle cx="21" cy="23" r="1.8" fill="#fef08a"/><circle cx="27.5" cy="31" r="2.2" fill="#f472b6"/><circle cx="23" cy="34" r="1.4" fill="#67e8f9"/>
      `);
    case 'compass':
      return wrap(`
        <circle cx="24" cy="24" r="18" stroke="currentColor" stroke-width="1.9" fill="currentColor" fill-opacity=".12"/>
        <circle cx="24" cy="24" r="13.5" stroke="#fde68a" stroke-opacity=".55" stroke-dasharray="2 3" stroke-width="1.1"/>
        <path d="m24 9 3.6 11.4L39 24l-11.4 3.6L24 39l-3.6-11.4L9 24l11.4-3.6Z" fill="#fde68a" fill-opacity=".85" stroke="currentColor" stroke-width="1.1"/>
        <circle cx="24" cy="24" r="2.8" fill="#0f172a" stroke="#fff" stroke-width="1.2"/>
      `);
    case 'astrolabe':
      return wrap(`
        <circle cx="24" cy="24" r="17" stroke="currentColor" stroke-width="1.8"/>
        <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(-28 24 24)" stroke="#fde68a" stroke-width="1.5"/>
        <ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(28 24 24)" stroke="currentColor" stroke-opacity=".75" stroke-width="1.4"/>
        <path d="M24 14l2 7.5 7.5 2-7.5 2-2 7.5-2-7.5-7.5-2 7.5-2Z" fill="#fef08a"/>
      `);
    case 'shield':
      return wrap(`
        <path d="M24 6 39 12v11c0 9.6-6.2 16.9-15 19.8C15.2 39.9 9 32.6 9 23V12Z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
        <path d="M24 11.5 33.5 15.5V23c0 6.8-4 12-9.5 14.3-5.5-2.3-9.5-7.5-9.5-14.3v-7.5Z" stroke="#bae6fd" stroke-width="1.2" stroke-opacity=".75"/>
        <path d="M24 17v13m-6-6h12" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
      `);
    case 'crown_paw':
      return wrap(`
        <path d="M13 18 16 10l8 5 8-5 3 8H13Z" fill="#fde68a" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M16 34.5c0-4.4 3.6-8.5 8-8.5s8 4.1 8 8.5c0 2.9-2.2 4.8-5.1 4.1-1.8-.4-4-.4-5.8 0-2.9.7-5.1-1.2-5.1-4.1Z" fill="currentColor" fill-opacity=".42" stroke="currentColor" stroke-width="1.7"/>
        <circle cx="15" cy="25.5" r="2.7" fill="currentColor" fill-opacity=".85"/>
        <circle cx="21" cy="22" r="2.6" fill="currentColor" fill-opacity=".85"/>
        <circle cx="27" cy="22" r="2.6" fill="currentColor" fill-opacity=".85"/>
        <circle cx="33" cy="25.5" r="2.7" fill="currentColor" fill-opacity=".85"/>
      `);
    case 'sun_coin':
      return wrap(`
        <circle cx="24" cy="24" r="15.5" fill="#fde68a" fill-opacity=".28" stroke="#fde68a" stroke-width="2"/>
        <circle cx="24" cy="24" r="10.5" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2.5 2"/>
        <path d="M24 15v18M19.5 19.5c0-2 2-3.2 4.5-3.2s4.5 1.2 4.5 3-2 2.9-4.5 3.4-4.5 1.3-4.5 3.2 2 3 4.5 3 4.5-1.1 4.5-3" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
        <path d="M24 4v4M24 40v4M4 24h4M40 24h4M9.5 9.5l3 3M35.5 35.5l3 3M38.5 9.5l-3 3M12.5 35.5l-3 3" stroke="#fde68a" stroke-width="1.4" stroke-linecap="round"/>
      `);
    case 'cavern':
      return wrap(`
        <path d="M7 39c0-15 6.8-29 17-29s17 14 17 29H7Z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M16 39c0-8.5 3.6-16 8-16s8 7.5 8 16" fill="#0b1829" stroke="#a5f3fc" stroke-width="1.4"/>
        <path d="M18 14l2.5 6.5L23 13l2.2 6L28 14" stroke="#67e8f9" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="24" cy="31" r="3" fill="#fef08a"/>
      `);
    case 'alchemy':
      return wrap(`
        <circle cx="24" cy="24" r="17" stroke="currentColor" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="3 3"/>
        <path d="M20 9h8l-1 8 7.5 13.5A5.5 5.5 0 0 1 29.7 39H18.3a5.5 5.5 0 0 1-4.8-8.5L21 17Z" fill="currentColor" fill-opacity=".28" stroke="#e9d5ff" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M16 29q8-3.5 16 0l1.8 3.2A3 3 0 0 1 31.2 37H16.8a3 3 0 0 1-2.6-4.8Z" fill="#c084fc" fill-opacity=".55"/>
        <path d="m24 19 1.6 4.4L30 25l-4.4 1.6L24 31l-1.6-4.4L18 25l4.4-1.6Z" fill="#fef08a"/>
      `);
    case 'leviathan':
      return wrap(`
        <path d="M8 29c4-11 13-16 24-13 5 1.3 8 4 9 7-4 1.5-8 1-11-1 1 5-3 9-8 10-5 1-10-.5-14-3Z" fill="currentColor" fill-opacity=".35" stroke="#fde68a" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M21 12 24 6l3 6 4-4-1 6" stroke="#fde68a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M7 36q8-3.5 17 0t17 0" stroke="#67e8f9" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="31" cy="19.5" r="1.7" fill="#fef08a"/>
      `);
    case 'spectral_net':
      return wrap(`
        <path d="M10 14c7 8 21 8 28 0v14c0 8-7 12-14 14-7-2-14-6-14-14Z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M10 21h28M12 29h24M19 16v24M29 16v24" stroke="#bae6fd" stroke-opacity=".68" stroke-width="1.15"/>
        <path d="m24 7 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fef08a"/>
      `);
    case 'orrery':
      return wrap(`
        <circle cx="24" cy="24" r="18.5" stroke="#f472b6" stroke-opacity=".55" stroke-width="1.2"/>
        <ellipse cx="24" cy="24" rx="19" ry="7" transform="rotate(-32 24 24)" stroke="#67e8f9" stroke-width="1.4"/>
        <ellipse cx="24" cy="24" rx="19" ry="7" transform="rotate(32 24 24)" stroke="#fde68a" stroke-width="1.4"/>
        <path d="m24 12 2.8 8.8L36 24l-9.2 3.2L24 36l-2.8-8.8L12 24l9.2-3.2Z" fill="#fffbeb"/>
        <circle cx="38" cy="15" r="2.2" fill="#67e8f9"/><circle cx="10" cy="33" r="2.2" fill="#f472b6"/>
      `);
    case 'chronos':
    default:
      return wrap(`
        <circle cx="24" cy="24" r="19" stroke="#a5f3fc" stroke-opacity=".42" stroke-width="1.2" stroke-dasharray="3 2.5"/>
        <path d="M15 10h18M15 38h18M17 10c0 6.5 7 9.5 7 14s-7 7.5-7 14M31 10c0 6.5-7 9.5-7 14s7 7.5 7 14" stroke="#fde68a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M19 12h10l-5 7ZM24 28l-5.5 8h11Z" fill="currentColor" fill-opacity=".6"/>
        <path d="m11 18 1.5 3.5L16 23l-3.5 1.5L11 28l-1.5-3.5L6 23l3.5-1.5Z" fill="#67e8f9"/>
      `);
  }
}

export function renderBlessingsTab(save) {
  const now = save.getBlessingNow?.() || Date.now();
  const rotation = save.getShopBlessingsRotation?.() || { offers: [], endsAt: now + 43200000, remainingMs: 43200000 };
  const active = activeShopBlessings(save.data?.buffs, now);
  const level = Math.max(1, Math.floor(Number(save.data?.level) || 1));
  const unlockedSeas = Array.isArray(save.data?.unlockedSeas) ? save.data.unlockedSeas : [1];
  const realmCount = Math.max(1, Math.min(7, new Set(unlockedSeas.filter(n => n >= 1 && n <= 7)).size || 1));
  const coins = Number(save.data?.coins) || 0;

  const activeStrip = active.length ? `
    <div class="blessings-active-panel" aria-label="Currently active temporary blessings">
      <div class="blessings-active-head">
        <span>Active Vessel Blessings</span>
        <small>${active.length} active on current voyage</small>
      </div>
      <div class="blessings-active-list">
        ${active.map(b => `
          <div class="blessing-active-chip blessing-rarity-${b.rarity}" style="--blessing-accent:${b.rarityMeta.accent};--blessing-glow:${b.rarityMeta.glow}">
            ${blessingIconSvg(b.icon, 'blessing-chip-ico')}
            <div>
              <strong>${esc(b.name)}</strong>
              <small>${esc(b.summary)}</small>
            </div>
            <span class="blessing-live-timer" data-blessing-exp="${b.expiresAt}">${formatBlessingDuration(b.remainingSeconds)}</span>
          </div>
        `).join('')}
      </div>
    </div>` : '';

  const cards = rotation.offers.map(offer => {
    const r = offer.rarityMeta || BLESSING_RARITIES.common;
    const runningExp = Number(save.data?.buffs?.[offer.id]) || 0;
    const isRunning = runningExp > now;
    const affordable = offer.unlocked && !offer.soldOut && coins >= offer.price;
    const totalSecs = Math.max(30, Math.round((offer.durationMs || 60000) / 1000));
    const durationLabel = totalSecs % 60 === 0
      ? `${Math.round(totalSecs / 60)} min`
      : formatBlessingDuration(totalSecs);
    const needed = Math.max(0, offer.price - coins);
    const marketBadge = offer.marketTier === 'bargain'
      ? `<span class="blessing-market-pill is-bargain">Bargain &minus;${Math.abs(offer.marketDeltaPct || 30)}%</span>`
      : offer.marketTier === 'surge'
        ? `<span class="blessing-market-pill is-surge">High Demand +${Math.abs(offer.marketDeltaPct || 25)}%</span>`
        : '';

    let ctaLabel = `Bless &middot; ${simpleIcon('coin')} ${offer.price.toLocaleString()}`;
    if (!offer.unlocked) ctaLabel = `Unlocks at Angler Lv. ${offer.reqLevel}`;
    else if (offer.soldOut) ctaLabel = 'Rotation Limit Reached';

    return `
      <article class="blessing-card blessing-rarity-${offer.rarity} ${isRunning ? 'is-running' : ''} ${!offer.unlocked ? 'is-locked' : ''} ${offer.soldOut ? 'is-soldout' : ''} ${offer.marketTier === 'bargain' ? 'is-bargain' : ''}"
        data-blessing-card="${offer.id}"
        data-market-tier="${offer.marketTier || 'standard'}"
        style="--blessing-accent:${r.accent};--blessing-glow:${r.glow};--blessing-bg:${r.bg}">
        <div class="blessing-card-shimmer" aria-hidden="true"></div>
        <div class="blessing-card-top">
          <div class="blessing-badges-left">
            <span class="blessing-rarity-badge">${esc(r.label)}</span>
            ${marketBadge}
          </div>
          <span class="blessing-level-pill ${offer.unlocked ? 'is-unlocked' : 'is-locked'}">${offer.unlocked ? (offer.reqLevel > 1 ? `Lv. ${offer.reqLevel}+` : 'All Levels') : `Requires Lv. ${offer.reqLevel}`}</span>
        </div>
        <div class="blessing-card-head">
          <div class="blessing-icon-orb">
            ${blessingIconSvg(offer.icon, 'blessing-svg-ico')}
          </div>
          <div class="blessing-title-wrap">
            <h3>${esc(offer.name)}</h3>
            <p class="blessing-lore">${esc(offer.lore)}</p>
          </div>
        </div>
        <ul class="blessing-effects">
          ${offer.effects.map(eff => `<li>${esc(eff)}</li>`).join('')}
        </ul>
        <div class="blessing-meta-grid">
          <div>
            <small>Duration</small>
            <strong>${durationLabel}</strong>
          </div>
          <div>
            <small>Stock left</small>
            <strong>${offer.remaining} / ${offer.maxPurchases}</strong>
          </div>
          <div>
            <small>Status</small>
            <strong class="${isRunning ? 'is-active-status' : ''}" ${isRunning ? `data-blessing-exp="${runningExp}"` : ''}>${isRunning ? `${formatBlessingDuration(Math.ceil((runningExp - now) / 1000))}` : offer.soldOut ? 'Exhausted' : 'Ready'}</strong>
          </div>
        </div>
        <div class="blessing-card-footer">
          <button type="button"
            class="btn ${affordable ? 'btn-blessing-buy' : 'btn-disabled'}"
            data-buy-blessing="${offer.id}"
            aria-label="Purchase ${esc(offer.name)} for ${offer.price} gold"
            ${affordable ? '' : 'disabled'}>
            ${ctaLabel}
          </button>
          ${offer.unlocked && !offer.soldOut && !affordable ? `<span class="shop-shortfall">${simpleIcon('coin')} ${needed.toLocaleString()} more Gold needed</span>` : ''}
        </div>
      </article>
    `;
  }).join('');

  return `
    <section class="blessings-sanctuary" aria-label="Temporary Blessings">
      <header class="blessings-hero">
        <div class="blessings-hero-aurora" aria-hidden="true"></div>
        <div class="blessings-hero-copy">
          <span class="blessings-eyebrow">Rotating Celestial Shrines &middot; Lv. ${level} &middot; ${realmCount}/7 Realms</span>
          <h3>Temporary Blessings</h3>
          <p>Limited use tide charms that bend reality for a short period of time.</p>
        </div>
        <div class="blessings-clock-box">
          <small>Next Rotation</small>
          <strong class="blessings-rotation-clock" data-blessing-rotation-until="${rotation.endsAt}">${formatBlessingDuration(Math.ceil((rotation.remainingMs || 0) / 1000))}</strong>
          <span>${rotation.offers.length} Curated Shrines</span>
        </div>
      </header>
      ${activeStrip}
      <div class="blessings-grid">${cards}</div>
    </section>
  `;
}
