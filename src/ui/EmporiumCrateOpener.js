// EmporiumCrateOpener.js — Pre-purchase transparent drop-rate modal and animated
// rarity-scaled Emporium Mystery Crate opening experience.
import { EMPORIUM_CRATE_BY_ID, EMPORIUM_RARITY_TIERS, getEmporiumCrateOdds } from '../../functions/shared/EmporiumCrates.js';
import { CRATE_RANKS, CRATE_GEM_PRICES } from '../data/CrateData.js';
import { COSMETICS } from '../../functions/shared/GemShopCatalog.js';
import { COLLECTION_BY_ID, SLOT_LABELS } from '../../functions/shared/CelestialCollections.js';
import { emporiumCrateSvg, crateRewardFallbackArt, gemBadgeSvg } from '../rendering/EmporiumCrateArt.js';
import { gemArtwork } from '../rendering/GemShopArt.js';
import { collectionIllustration } from '../rendering/CollectionArtwork.js';
import { soundManager } from '../audio/SoundManager.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const count = n => Math.max(0, n || 0).toLocaleString('en-US');

const TIER_FX = {
  nothing: { particles: 10, colors: ['#94a3b8', '#64748b', '#cbd5e1'], chargeMs: 700, badge: 'EMPTY / SCRAP' },
  common: { particles: 18, colors: ['#fde047', '#f59e0b', '#e2e8f0'], chargeMs: 820, badge: 'COMMON' },
  rare: { particles: 30, colors: ['#38bdf8', '#67e8f9', '#e0f2fe'], chargeMs: 920, badge: 'RARE' },
  epic: { particles: 44, colors: ['#c084fc', '#a855f7', '#e9d5ff'], chargeMs: 1050, badge: 'EPIC' },
  legendary: { particles: 64, colors: ['#fbbf24', '#fef08a', '#f97316', '#ffffff'], chargeMs: 1200, badge: 'LEGENDARY' },
  mythic: { particles: 92, colors: ['#f472b6', '#fde047', '#38bdf8', '#c084fc', '#ffffff'], chargeMs: 1380, badge: 'MYTHIC JACKPOT' },
};

function runBurstCanvas(canvas, tier) {
  if (!canvas || typeof canvas.getContext !== 'function') return () => {};
  const reduced = globalThis.__starlightSettings?.reducedMotion || (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  if (reduced) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const fx = TIER_FX[tier] || TIER_FX.common;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(320, canvas.clientWidth || 560);
  const h = Math.max(240, canvas.clientHeight || 360);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);

  const cx = w * 0.5;
  const cy = h * 0.42;
  const particles = Array.from({ length: fx.particles }, (_, i) => {
    const angle = (i / fx.particles) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
    const speed = 1.6 + Math.random() * (tier === 'mythic' ? 6.2 : tier === 'legendary' ? 5.2 : 3.8);
    return {
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (tier === 'nothing' ? 0.3 : 1.1),
      size: 2 + Math.random() * (tier === 'mythic' ? 5.5 : 3.8),
      life: 1,
      decay: 0.011 + Math.random() * 0.013,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.14,
      color: fx.colors[i % fx.colors.length],
      diamond: i % 2 === 0,
    };
  });

  let ring = 12;
  let ringAlpha = tier === 'nothing' ? 0.25 : 0.85;
  let rafId = 0;
  let stopped = false;

  const schedule = () => {
    if (!stopped && !rafId && !document.hidden && canvas.isConnected) {
      rafId = requestAnimationFrame(frame);
    }
  };
  const onVisibility = () => {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    } else {
      schedule();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  const frame = () => {
    rafId = 0;
    if (stopped||!canvas.isConnected) return;
    if (document.hidden) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (ringAlpha > 0.01) {
      ctx.beginPath();
      ctx.arc(cx, cy, ring, 0, Math.PI * 2);
      ctx.strokeStyle = fx.colors[0];
      ctx.globalAlpha = ringAlpha;
      ctx.lineWidth = tier === 'mythic' || tier === 'legendary' ? 3 : 2;
      ctx.stroke();
      ring += tier === 'mythic' ? 5.8 : 4.2;
      ringAlpha *= 0.94;
    }

    let alive = ringAlpha > 0.02;
    for (const p of particles) {
      if (p.life <= 0) continue;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045;
      p.vx *= 0.985;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.life <= 0) continue;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.fillStyle = p.color;
      if (p.diamond) {
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 1.4);
        ctx.lineTo(p.size * 0.7, 0);
        ctx.lineTo(0, p.size * 1.4);
        ctx.lineTo(-p.size * 0.7, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
    if (alive) schedule();
    else document.removeEventListener('visibilitychange', onVisibility);
  };

  schedule();
  return () => {
    stopped = true;
    document.removeEventListener('visibilitychange', onVisibility);
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  };
}

function buildOutcomeArt(outcome) {
  if (outcome.bundleId && COLLECTION_BY_ID[outcome.bundleId]) {
    return `<div class="emp-reveal-bundle-poster">${collectionIllustration(COLLECTION_BY_ID[outcome.bundleId])}</div>`;
  }
  if (outcome.cosmetics?.length === 1 && COSMETICS[outcome.cosmetics[0]]) {
    const c = COSMETICS[outcome.cosmetics[0]];
    return `<div class="emp-reveal-cosmetic-hero">${gemArtwork(c.theme, c.id)}</div>`;
  }
  return `<div class="emp-reveal-fallback-hero">${crateRewardFallbackArt(outcome)}</div>`;
}

export function openEmporiumCrateOddsModal(shop, crateId) {
  if (typeof document === 'undefined') return null;
  const odds = getEmporiumCrateOdds(crateId);
  if (!odds) return null;
  const { crate, rows } = odds;

  document.getElementById('emp-crate-odds-dialog')?.remove();
  const previous = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.id = 'emp-crate-odds-dialog';
  dialog.className = 'emp-crate-dialog emp-odds-dialog';
  dialog.setAttribute('aria-labelledby', 'emp-odds-title');

  const mythicRow = rows.find(r => r.tier === 'mythic');
  const featuredBundles = (mythicRow?.bundleIds || [])
    .map(id => COLLECTION_BY_ID[id]?.name)
    .filter(Boolean);

  dialog.innerHTML = `
    <button type="button" class="gem-pass-close" data-close aria-label="Close drop rates">✕</button>
    <div class="emp-odds-header">
      <div class="emp-odds-art">${emporiumCrateSvg(crate.theme, 'odds')}</div>
      <div>
        <span class="gem-eyebrow">Verified Drop Rates · 100.00% Total</span>
        <h2 id="emp-odds-title">${escape(crate.name)}</h2>
        <p class="emp-odds-sub">${escape(crate.description)}</p>
      </div>
    </div>

    <div class="emp-odds-table" role="table" aria-label="Drop probability breakdown">
      <div class="emp-odds-row is-head" role="row">
        <span role="columnheader">Rarity Tier</span>
        <span role="columnheader">Possible Rewards</span>
        <span role="columnheader" class="is-num">Chance</span>
      </div>
      ${rows.map(row => `
        <div class="emp-odds-row" role="row">
          <span role="cell"><em class="emp-tier-pill" style="--tier-color:${row.meta.color}">${escape(row.meta.label)}</em></span>
          <span role="cell" class="emp-odds-desc">${escape(row.label)}</span>
          <span role="cell" class="is-num"><strong>${row.percent.toFixed(2)}%</strong></span>
        </div>
      `).join('')}
    </div>

    ${featuredBundles.length ? `
      <div class="emp-odds-chase">
        <strong>Featured Mythic Jackpot Bundles:</strong>
        <span>${featuredBundles.map(escape).join(' · ')}</span>
      </div>
    ` : ''}

    <div class="emp-odds-dup-note">
      <strong>Duplicate Protection:</strong>
      Rolls automatically prefer unowned cosmetics, companions, and bundles. If you already own every item in a rolled pool, duplicates convert directly into Starlight Gems
      (Epic <b>+${EMPORIUM_RARITY_TIERS.epic.dupGems} ${gemBadgeSvg('emp-gem-ico')}</b> · Legendary <b>+${EMPORIUM_RARITY_TIERS.legendary.dupGems} ${gemBadgeSvg('emp-gem-ico')}</b> · Duplicate Bundle <b>+${EMPORIUM_RARITY_TIERS.mythic.dupGems} ${gemBadgeSvg('emp-gem-ico')}</b> · Owned Bundle Pieces <b>+10 ${gemBadgeSvg('emp-gem-ico')}</b> each).
    </div>

    <div class="emp-odds-footer">
      <button type="button" class="gem-text-button" data-close>Close</button>
      <button type="button" class="gem-primary emp-crate-open-btn" id="emp-odds-open-btn"><span>Buy &amp; Open ·</span> ${gemBadgeSvg('emp-gem-ico')} <span>${count(crate.gemPrice)} Gems</span></button>
    </div>
  `;

  document.body.append(dialog);
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');

  const close = () => {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    dialog.remove();
    previous?.focus?.();
  };

  dialog.addEventListener('keydown', e => e.stopPropagation());
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.querySelectorAll('[data-close]').forEach(btn => { btn.onclick = close; });
  dialog.querySelector('#emp-odds-open-btn')?.addEventListener('click', () => {
    close();
    void runEmporiumCrateOpening(shop, crateId);
  });

  return dialog;
}

export function openClassicCrateOddsModal() {
  if (typeof document === 'undefined') return null;
  document.getElementById('emp-crate-odds-dialog')?.remove();
  const previous = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.id = 'emp-crate-odds-dialog';
  dialog.className = 'emp-crate-dialog emp-odds-dialog';
  dialog.setAttribute('aria-labelledby', 'emp-odds-title');

  dialog.innerHTML = `
    <button type="button" class="gem-pass-close" data-close aria-label="Close supply crate drop rates">✕</button>
    <div class="emp-odds-header">
      <div>
        <span class="gem-eyebrow">Verified Drop Rates · 100.00% Per Rank</span>
        <h2 id="emp-odds-title">Deepsea Supply Crates</h2>
        <p class="emp-odds-sub">Sealed crates stored to your Inventory Crate Vault. Outcomes roll across Super Good, Fair, and Bad tiers based on crate rank.</p>
      </div>
    </div>

    <div class="emp-odds-table" role="table" aria-label="Supply crate tier probabilities">
      <div class="emp-odds-row is-head" role="row">
        <span role="columnheader">Crate &amp; Cost</span>
        <span role="columnheader">Outcome Tiers</span>
        <span role="columnheader" class="is-num">Rates</span>
      </div>
      ${CRATE_RANKS.map(crate => {
        const superPct = Math.round((crate.superGoodChance || 0) * 100);
        const badPct = Math.round((crate.badChance || 0) * 100);
        const fairPct = Math.max(0, 100 - superPct - badPct);
        return `
          <div class="emp-odds-row" role="row">
            <span role="cell"><strong>${escape(crate.name)}</strong><br><small>${count(CRATE_GEM_PRICES[crate.rank])} Gems · ${escape(crate.rarity)}</small></span>
            <span role="cell" class="emp-odds-desc">Super Good / Fair / Bad</span>
            <span role="cell" class="is-num"><strong>${superPct}%</strong> / ${fairPct}% / ${badPct}%</span>
          </div>
        `;
      }).join('')}
    </div>

    <div class="emp-odds-footer">
      <button type="button" class="gem-primary" data-close>Close</button>
    </div>
  `;

  document.body.append(dialog);
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');

  const close = () => {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    dialog.remove();
    previous?.focus?.();
  };
  dialog.addEventListener('keydown', e => e.stopPropagation());
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.querySelectorAll('[data-close]').forEach(btn => { btn.onclick = close; });
  return dialog;
}

export async function runEmporiumCrateOpening(shop, crateId) {
  const crate = EMPORIUM_CRATE_BY_ID[crateId];
  if (!crate || !shop || shop.crateBusy) return null;

  shop.crateBusy = true;
  let outcome = null;
  try {
    outcome = await shop.openEmporiumCrate(crateId);
  } finally {
    shop.crateBusy = false;
  }
  if (!outcome) return null;

  return showEmporiumCrateRevealDialog(shop, EMPORIUM_CRATE_BY_ID[outcome.crateId] || crate, outcome);
}

export function showEmporiumCrateRevealDialog(shop, crate, outcome) {
  if (typeof document === 'undefined') return null;
  document.getElementById('emp-crate-opener-dialog')?.dispatchEvent(new Event('cancel',{cancelable:true}));

  const previous = document.activeElement;
  const fx = TIER_FX[outcome.tier] || TIER_FX.common;
  const reducedMotion = shop.save?.data?.settings?.reducedMotion || globalThis.__starlightSettings?.reducedMotion || (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

  const dialog = document.createElement('dialog');
  dialog.id = 'emp-crate-opener-dialog';
  dialog.dataset.crateTheme = crate.theme;
  dialog.style.setProperty('--charge-ms',fx.chargeMs+'ms');
  dialog.className = `emp-crate-dialog emp-opener-dialog tier-${outcome.tier}`;
  dialog.style.setProperty('--tier-color', outcome.tierColor || fx.colors[0]);
  dialog.setAttribute('aria-labelledby', 'emp-opener-title');

  const unlockedCosmetics = (outcome.cosmetics || []).map(id => COSMETICS[id]).filter(Boolean);
  const canOpenWardrobe = unlockedCosmetics.length > 0;

  const rewardDetails = [];
  if (outcome.gold > 0) rewardDetails.push(`<span class="emp-reward-chip is-gold">✦ <b>+${count(outcome.gold)}</b> Gold</span>`);
  if (outcome.gems > 0) rewardDetails.push(`<span class="emp-reward-chip is-gem">${gemBadgeSvg('emp-gem-ico')} <b>+${count(outcome.gems)}</b> ${outcome.duplicateConverted ? 'Duplicate Refund Gems' : 'Starlight Gems'}</span>`);
  if (outcome.boatSkins?.length) rewardDetails.push(`<span class="emp-reward-chip is-style">⛵ <b>${escape(outcome.rewardName)}</b></span>`);
  if (outcome.boatTrinkets?.length) rewardDetails.push(`<span class="emp-reward-chip is-style">✧ <b>${escape(outcome.rewardName)}</b></span>`);
  if (outcome.treasure) rewardDetails.push(`<span class="emp-reward-chip is-gold">❂ <b>${escape(outcome.treasure.name)}</b> (Appraised)</span>`);

  dialog.innerHTML = `
    <canvas class="emp-opener-canvas" id="emp-opener-canvas" aria-hidden="true"></canvas>
    <div class="emp-opener-stage is-charging" id="emp-opener-stage">
      <div class="emp-opener-aura" aria-hidden="true"></div>
      <div class="emp-opener-crate-wrap" id="emp-opener-crate-wrap">
        ${emporiumCrateSvg(crate.theme, 'opening')}
      </div>
      <p class="emp-opener-charging-copy">Unsealing ${escape(crate.name)}…</p>
      <button type="button" class="gem-text-button emp-skip-btn" id="emp-skip-btn">Click anywhere to reveal</button>
    </div>

    <div class="emp-opener-result" id="emp-opener-result" hidden>
      <span class="emp-opener-tier-banner">${escape(fx.badge)}</span>
      <h2 id="emp-opener-title">${escape(outcome.rewardName)}</h2>
      <p class="emp-opener-headline">${escape(outcome.headline)}</p>

      <div class="emp-opener-hero">${buildOutcomeArt(outcome)}</div>

      ${rewardDetails.length ? `<div class="emp-opener-chips">${rewardDetails.join('')}</div>` : ''}

      ${outcome.duplicateConverted ? `
        <div class="emp-dup-banner">
          <strong>Duplicate Protection Triggered:</strong>
          ${outcome.cosmetics?.length
            ? `${outcome.duplicateCount} owned ${outcome.duplicateCount === 1 ? 'piece' : 'pieces'} in this bundle converted into <b>+${count(outcome.duplicateGems)} Starlight Gems</b>.`
            : `Already in your collection — automatically converted into <b>+${count(outcome.duplicateGems)} Starlight Gems</b>.`}
        </div>
      ` : ''}

      ${unlockedCosmetics.length > 1 ? `
        <div class="emp-bundle-pieces">
          ${unlockedCosmetics.map(c => `
            <article>
              ${gemArtwork(c.theme, c.id)}
              <span>${escape(SLOT_LABELS[c.slot] || c.slot)}</span>
              <strong>${escape(c.name)}</strong>
            </article>
          `).join('')}
        </div>
      ` : unlockedCosmetics.length === 1 ? `
        <p class="emp-cosmetic-note">Permanent ${escape(SLOT_LABELS[unlockedCosmetics[0].slot] || 'cosmetic')} added to your collection.</p>
      ` : ''}

      <p class="emp-opener-balance">Remaining Treasury: <strong>${gemBadgeSvg('emp-gem-ico')} ${count(shop.save?.getGemBalance?.() || 0)} Gems</strong></p>

      <div class="emp-opener-actions">
        <button type="button" class="gem-primary emp-crate-open-btn" id="emp-open-another"><span>Open Another ·</span> ${gemBadgeSvg('emp-gem-ico')} <span>${count(crate.gemPrice)}</span></button>
        ${canOpenWardrobe ? `<button type="button" class="gem-preview-button" id="emp-view-wardrobe">Open Cosmetic Collection ↗</button>` : ''}
        <button type="button" class="gem-text-button" data-close>Back to Mystery Crates</button>
      </div>
    </div>
  `;

  document.body.append(dialog);
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');

  let stopBurst = () => {};
  let revealed = false;
  let revealTimer = null;

  const reveal = () => {
    if (revealed || !dialog.isConnected) return;
    revealed = true;
    if (revealTimer) clearTimeout(revealTimer);
    const stage = dialog.querySelector('#emp-opener-stage');
    const result = dialog.querySelector('#emp-opener-result');
    if (stage) stage.hidden = true;
    if (result) result.hidden = false;
    dialog.classList.add('is-revealed');

    if (outcome.tier === 'mythic' || outcome.tier === 'legendary' || outcome.tier === 'epic') {
      soundManager.playUpgrade();
    } else if (outcome.tier === 'nothing') {
      soundManager.playButtonClick();
    } else if (typeof soundManager.playCoin === 'function') {
      soundManager.playCoin();
    } else {
      soundManager.playButtonClick();
    }

    if(!reducedMotion)stopBurst = runBurstCanvas(dialog.querySelector('#emp-opener-canvas'), outcome.tier);
    if (shop.ui?.activeModal === 'gem-shop') shop.render();
  };

  const close = () => {
    if (revealTimer) clearTimeout(revealTimer);
    stopBurst();
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    dialog.remove();
    previous?.focus?.();
  };

  dialog.addEventListener('keydown', e => e.stopPropagation());
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.querySelectorAll('[data-close]').forEach(btn => { btn.onclick = close; });
  dialog.querySelector('#emp-opener-stage')?.addEventListener('click', reveal);
  dialog.querySelector('#emp-skip-btn')?.addEventListener('click', reveal);
  dialog.querySelector('#emp-view-wardrobe')?.addEventListener('click', () => {
    close();
    shop.ui?.openWardrobe?.();
  });
  dialog.querySelector('#emp-open-another')?.addEventListener('click', () => {
    close();
    void runEmporiumCrateOpening(shop, crate.id);
  });

  if (reducedMotion) {
    reveal();
  } else {
    soundManager.playButtonClick();
    revealTimer = setTimeout(reveal, fx.chargeMs);
  }

  return dialog;
}
