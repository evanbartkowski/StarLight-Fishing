// GemPassPopup.js — Gacha-style daily login reward dialog for the 30-Day Monthly Gem Pass.
import { MONTHLY_GEM_PASS, monthlyGemPassStatus } from '../../functions/shared/MonthlyGemPass.js';
import { monthlyPassArtwork, gemBadgeSvg } from '../rendering/EmporiumCrateArt.js';
import { soundManager } from '../audio/SoundManager.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const count = n => Math.max(0, n || 0).toLocaleString('en-US');

function formatUtcDate(ts) {
  if (!ts || !Number.isFinite(ts)) return '—';
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(ts)) + ' UTC';
  } catch {
    return new Date(ts).toISOString().slice(0, 10) + ' UTC';
  }
}

function formatCountdown(ms) {
  const left = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(left / 3600)).padStart(2, '0');
  const m = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
  const s = String(left % 60).padStart(2, '0');
  return `${h}h ${m}m ${s}s`;
}

function canAutoPromptNow(shop) {
  if (typeof document === 'undefined' || !shop?.ui) return false;
  if (shop.ui.activeModal || shop.ui.introPlaying || shop.ui.aquariumOpen || document.querySelector('.realm-freedom-canvas')) return false;
  if (document.getElementById('gem-pass-daily-dialog')) return false;
  const welcome = document.getElementById('welcome-popup');
  if (welcome && welcome.style.display !== 'none' && !welcome.classList.contains('welcome-overlay-hidden')) return false;
  if (document.getElementById('new-captain-welcome')) return false;
  return true;
}

export function maybeShowDailyGemPassPopup(shop) {
  if (!shop || !shop.matchesUser?.()) return false;
  const status = shop.gemPass || monthlyGemPassStatus({}, shop.serverTime?.() || Date.now());
  if (!status.active) return false;
  const purchaseKey=`${shop.save?.getActiveStorageKey?.()||'default'}_gem_pass_welcome_count`;
  const welcome=status.purchaseCount>Number(localStorage.getItem(purchaseKey)||0);
  if(!status.canClaimToday&&!welcome)return false;
  if(shop.returnSession||shop.verifying||!canAutoPromptNow(shop)){shop._pendingDailyPassPopup=true;return false;}
  if(welcome){localStorage.setItem(purchaseKey,String(status.purchaseCount));shop._pendingDailyPassPopup=false;openGemPassPopup(shop,{purchased:true});return true;}

  const storageKey = shop.save?.getActiveStorageKey?.() || 'default';
  const promptKey = `${storageKey}_gem_pass_prompt_day`;
  const lastPromptDay = Number(localStorage.getItem(promptKey) || -1);
  if (lastPromptDay >= status.today) return false;

  if (!canAutoPromptNow(shop)) {
    shop._pendingDailyPassPopup = true;
    return false;
  }

  shop._pendingDailyPassPopup = false;
  localStorage.setItem(promptKey, String(status.today));
  openGemPassPopup(shop, { auto: true });
  return true;
}

export function openGemPassPopup(shop, { auto = false, purchased = false } = {}) {
  if (typeof document === 'undefined' || !shop) return null;
  document.getElementById('gem-pass-daily-dialog')?.remove();

  const status = shop.gemPass || monthlyGemPassStatus({}, shop.serverTime?.() || Date.now());
  const previous = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.id = 'gem-pass-daily-dialog';
  dialog.className = 'gem-pass-dialog'+(purchased?' is-purchase':'');
  dialog.setAttribute('aria-labelledby', 'gem-pass-dialog-title');

  const reducedMotion = !!shop.save?.data?.settings?.reducedMotion || (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  const claimedCycle = Math.min(MONTHLY_GEM_PASS.durationDays, Math.max(0, MONTHLY_GEM_PASS.durationDays - status.remainingDays + (status.claimedToday ? 1 : 0)));
  const progressPct = Math.max(4, Math.min(100, Math.round((claimedCycle / MONTHLY_GEM_PASS.durationDays) * 100)));

  dialog.innerHTML = `
    <div class="gem-pass-dialog-sky" aria-hidden="true">
      ${Array.from({ length: 18 }, (_, i) => `<i class="gem-pass-star" style="--i:${i};left:${4+(i*23)%92}%;top:${8+(i*37)%78}%;font-size:${8+i%3*2}px">✦</i>`).join('')}
      ${purchased&&!reducedMotion?Array.from({length:6},(_,i)=>`<i class="blessing-meteor" style="left:${12+i*18}%;--delay:${-i*1.71}s;--fall:${6+i%3}s"></i>`).join(''):''}
    </div>
    <button type="button" class="gem-pass-close" data-close aria-label="Close daily gem reward">✕</button>
    <div class="gem-pass-dialog-inner">
      <span class="gem-eyebrow">${purchased?'The tide has answered':auto ? 'Your daily blessing' : MONTHLY_GEM_PASS.shortName}</span>
      <h2 id="gem-pass-dialog-title">${escape(MONTHLY_GEM_PASS.name)}</h2>
      <div class="gem-pass-crest-wrap">
        <div class="gem-pass-burst-layer" id="gem-pass-burst-layer" aria-hidden="true"></div>
        ${monthlyPassArtwork('daily_popup')}
        <div class="gem-pass-reward-pill ${status.claimedToday ? 'is-claimed' : ''}" id="gem-pass-reward-pill">
          <span class="gem-pass-reward-amount">${gemBadgeSvg('emp-gem-ico')} +${purchased?status.instantGems:status.dailyGems}</span>
          <span class="gem-pass-reward-label">${purchased?'Welcome gems delivered':status.claimedToday ? 'Collected Today' : 'Daily Starlight Gems'}</span>
        </div>
      </div>

      <p class="gem-pass-status-copy" id="gem-pass-status-copy" role="status">
        ${purchased?`${status.instantGems} Starlight Gems have arrived in your treasury. Your blessing is active for ${status.remainingDays} days. Visit each day to collect your next ${status.dailyGems} Gems.`:status.canClaimToday
          ? 'Your celestial tide has risen for today. Claim your daily Starlight Gems below.'
          : status.active
          ? 'Today’s Starlight Gems have been added to your treasury. Return after 00:00 UTC for the next blessing.'
          : 'Your 30-day Monthly Gem Pass has expired. Renew anytime in the Starlight Emporium.'}
      </p>

      <div class="gem-pass-stats" aria-label="Monthly Gem Pass progress">
        <div class="gem-pass-stat">
          <span>Remaining Days</span>
          <strong id="gem-pass-remaining">${status.remainingDays} ${status.remainingDays === 1 ? 'day' : 'days'}</strong>
        </div>
        <div class="gem-pass-stat">
          <span>Total Gems Earned</span>
          <strong id="gem-pass-earned">${gemBadgeSvg('emp-gem-ico')} ${count(status.totalGemsEarned)}</strong>
        </div>
        <div class="gem-pass-stat">
          <span>${status.active ? 'Expires' : 'Status'}</span>
          <strong id="gem-pass-expires">${status.active ? escape(formatUtcDate(status.expiresAt)) : 'Expired'}</strong>
        </div>
      </div>

      ${status.active ? `
        <div class="gem-pass-meter" aria-label="30-day cycle progress">
          <div class="gem-pass-meter-track"><div class="gem-pass-meter-fill" style="width:${progressPct}%"></div></div>
          <div class="gem-pass-meter-meta">
            <span>${count(status.totalClaimedDays)} daily ${status.totalClaimedDays === 1 ? 'claim' : 'claims'} completed</span>
            <span id="gem-pass-next-reset">${status.claimedToday ? `Next reward in ${formatCountdown(status.nextReset - (shop.serverTime?.() || Date.now()))}` : 'Ready to claim now'}</span>
          </div>
        </div>
      ` : ''}

      <div class="gem-pass-actions">
        ${status.canClaimToday
          ? `<button type="button" class="gem-primary gem-pass-claim-btn" id="gem-pass-claim-btn">Claim +${status.dailyGems} Starlight Gems</button>`
          : `<button type="button" class="gem-primary" data-close>Continue Voyaging</button>`}
        ${(!status.active || (status.remainingDays <= 5 && status.canRenew))
          ? `<button type="button" class="gem-preview-button" id="gem-pass-renew-btn">${status.active ? 'Extend +30 Days in Emporium ↗' : 'Renew in Emporium ↗'}</button>`
          : ''}
      </div>

      <p class="gem-pass-terms">${escape(MONTHLY_GEM_PASS.terms)} <a href="/terms-of-service" target="_blank" rel="noopener">Terms</a> · <a href="/privacy-policy" target="_blank" rel="noopener">Privacy</a> · <a href="/refunds.html" target="_blank" rel="noopener">Refunds</a></p>
    </div>
  `;

  document.body.append(dialog);
  if(purchased){
    const storageKey=shop.save?.getActiveStorageKey?.()||'default';
    localStorage.setItem(`${storageKey}_gem_pass_welcome_count`,String(status.purchaseCount||1));
    localStorage.setItem(`${storageKey}_gem_pass_prompt_day`,String(Math.floor((shop.serverTime?.()||Date.now())/86400000)));
  }
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');

  let timer = null;
  const close = () => {
    if (timer) clearInterval(timer);
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    dialog.remove();
    previous?.focus?.();
  };

  dialog.addEventListener('keydown', e => e.stopPropagation());
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.querySelectorAll('[data-close]').forEach(btn => { btn.onclick = close; });
  dialog.querySelector('#gem-pass-renew-btn')?.addEventListener('click', () => {
    close();
    shop.open('gems');
  });

  const tickCountdown = () => {
    if (!dialog.isConnected) {
      if (timer) clearInterval(timer);
      return;
    }
    const el = dialog.querySelector('#gem-pass-next-reset');
    const cur = shop.gemPass || status;
    if (el && cur.claimedToday && cur.nextReset) {
      el.textContent = `Next reward in ${formatCountdown(cur.nextReset - (shop.serverTime?.() || Date.now()))}`;
    }
  };
  timer = setInterval(tickCountdown, 1000);

  const claimBtn = dialog.querySelector('#gem-pass-claim-btn');
  if (claimBtn) {
    let settled = false;
    claimBtn.addEventListener('click', async () => {
      if (settled) {
        close();
        return;
      }
      if (claimBtn.disabled) return;
      claimBtn.disabled = true;
      claimBtn.textContent = 'Receiving starlight…';
      try {
        const res = await shop.claimGemPassDaily();
        if (!dialog.isConnected) return;
        settled = true;
        const updated = shop.gemPass || status;
        const rewardPill = dialog.querySelector('#gem-pass-reward-pill');
        const statusCopy = dialog.querySelector('#gem-pass-status-copy');
        const earnedEl = dialog.querySelector('#gem-pass-earned');
        const remEl = dialog.querySelector('#gem-pass-remaining');
        const burst = dialog.querySelector('#gem-pass-burst-layer');

        if (res?.granted) {
          /* Play only after the wallet confirms delivery. */
          const gained = res.rewards?.gems || res.gemsAwarded || MONTHLY_GEM_PASS.dailyGems;
          soundManager.playUpgrade();
          dialog.classList.add('is-celebrating');
          if (burst && !reducedMotion) {
            burst.innerHTML = `<i class="blessing-pulse"></i><div class="gem-pass-float-gain">+${gained} ${gemBadgeSvg('emp-gem-ico')}</div>`
              + Array.from({ length: 18 }, (_, i) => `<span class="gem-pass-spark" style="--i:${i};--reach:${72+i%4*14}px">${i%3?"✦":gemBadgeSvg("emp-gem-ico")}</span>`).join('');
          }
          if (rewardPill) {
            rewardPill.classList.add('is-claimed');
            rewardPill.querySelector('.gem-pass-reward-amount').innerHTML=`${gemBadgeSvg('emp-gem-ico')} +${gained}`;
            rewardPill.querySelector('.gem-pass-reward-label').textContent = 'Received Today!';
          }
          if (statusCopy) {
            statusCopy.textContent = `You received +${gained} Starlight Gems! Return tomorrow after 00:00 UTC for your next daily blessing.`;
          }
        } else if (updated.canClaimToday) {
          if (statusCopy) {
            statusCopy.textContent = res?.duplicate ? `Previous daily blessing synced. Today’s +${updated.dailyGems} Gems are still ready to claim!` : 'Your gems are still available. Please try again.';
          }
          settled = false;
          claimBtn.disabled = false;
          claimBtn.textContent = `Claim +${updated.dailyGems} Starlight Gems`;
          return;
        } else if (statusCopy) {
          statusCopy.textContent = 'Today’s Starlight Gems have already been collected.';
        }

        if (earnedEl) earnedEl.innerHTML = `${gemBadgeSvg('emp-gem-ico')} ${count(updated.totalGemsEarned)}`;
        if (remEl) remEl.textContent = `${updated.remainingDays} ${updated.remainingDays === 1 ? 'day' : 'days'}`;
        if(updated.claimedToday){
          const completed = dialog.querySelector('.gem-pass-meter-meta span');
          if(completed) completed.textContent = `${count(updated.totalClaimedDays)} daily ${updated.totalClaimedDays===1?'claim':'claims'} completed`;
          const fill=dialog.querySelector('.gem-pass-meter-fill');
          if(fill)fill.style.width=Math.min(100,Math.max(4,(MONTHLY_GEM_PASS.durationDays-updated.remainingDays+1)*100/MONTHLY_GEM_PASS.durationDays))+'%';
        }
        tickCountdown();

        claimBtn.disabled = false;
        claimBtn.textContent = 'Continue Voyaging';
      } catch (err) {
        if (!dialog.isConnected) return;
        claimBtn.disabled = false;
        claimBtn.textContent = `Claim +${status.dailyGems} Starlight Gems`;
        shop.ui?.showToast?.(err?.message || 'Unable to claim right now. Your pass day is safe.');
      }
    });
  }

  return dialog;
}
