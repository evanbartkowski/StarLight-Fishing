import { DailyGiftActivity } from '../systems/DailyGiftReminder.js';
import { accountManager } from '../systems/AccountManager.js';
import { DAILY_GIFT_BADGE } from './JournalPresentation.js';

export function layoutHudNotices() {
  const daily = document.querySelector('.daily-checkin-notice'), sale = document.querySelector('.sale-login-notice');
  const level = document.getElementById('hud-level')?.getBoundingClientRect(), coins = document.getElementById('hud-coins')?.getBoundingClientRect();
  if (!level || !coins) return;
  const edge = 12, usable = innerWidth - edge * 2;
  if (daily) {
    daily.style.width = Math.min(175, usable, Math.max(135, level.width)) + 'px';
    daily.style.left = Math.max(edge, Math.min(innerWidth - daily.offsetWidth - edge, level.left)) + 'px';
    daily.style.top = level.bottom + 8 + 'px';
  }
  if (sale) {
    const available = innerWidth - edge - (daily ? daily.getBoundingClientRect().right + 10 : edge);
    const stacked = daily && available < 175;
    const width = Math.min(248, stacked ? usable : available);
    sale.style.width = width + 'px';
    sale.style.left = Math.max(daily && !stacked ? daily.getBoundingClientRect().right + 10 : edge, Math.min(innerWidth - width - edge, coins.left)) + 'px';
    sale.style.top = Math.max(coins.bottom + 8, stacked ? daily.getBoundingClientRect().bottom + 8 : 0) + 'px';
  }
  const bottom = Math.max(level.bottom, daily?.getBoundingClientRect().bottom || 0, sale?.getBoundingClientRect().bottom || 0);
  document.documentElement.style.setProperty('--hud-notice-clearance', Math.max(0, bottom - Math.max(level.bottom, coins.bottom) + 10) + 'px');
}

export function advanceDailyGift(ui, seconds, active) {
  ui.dailyGiftActivity ||= new DailyGiftActivity();
  ui.dailyGiftActivity.advance(seconds, active, ui.saveSystem.getActiveStorageKey());
}

export function updateDailyHud(ui) {
  if (typeof document === 'undefined' || !ui.saveSystem) return;
  const save = ui.saveSystem, key = save.getActiveStorageKey(), status = save.getDailyLoginStatus();
  const available = !!status.available;
  let note = document.querySelector('.daily-checkin-notice');
  if (available && !note) {
    note = document.createElement('button'); note.type = 'button'; note.className = 'daily-checkin-notice';
    note.innerHTML = `${DAILY_GIFT_BADGE}<span><strong>Daily check-in</strong><small>Day ${status.nextStreak} is ready</small></span>`;
    note.onclick = () => ui.openDailyLogin();
    document.getElementById('game-hud')?.append(note);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(layoutHudNotices);
    observer?.observe(document.getElementById('hud-level'));
    window.addEventListener('resize', layoutHudNotices);
    ui._dailyNoticeCleanup = () => { observer?.disconnect(); window.removeEventListener('resize', layoutHudNotices); note.remove(); ui._dailyNoticeCleanup = null; };
  } else if (!available && note) { ui._dailyNoticeCleanup?.(); note = null; }
  if (note) { note.querySelector('small').textContent = `Day ${status.nextStreak} is ready`; note.setAttribute('aria-label', `Daily check-in: Day ${status.nextStreak} reward ready. Open your calendar.`); }
  document.documentElement.classList.toggle('daily-notice-active', available);

  const clock = ui.dailyGiftActivity, shop = save.gemShop, now = performance.now();
  // Query only after active play, once per minute on failure. Never invent availability.
  const day = Math.floor((shop?.serverTime?.() || Date.now()) / 86400000);
  const known = shop?.authoritative && shop.dailyGift?.day === day && shop.matchesUser();
  const giftAvailable = known ? shop.dailyGift.available : false;
  if (clock?.account === key && clock.elapsed >= 300 && !accountManager.isGuest() && !known && (ui._giftQueryAccount !== key || now >= (ui._nextGiftQuery || 0))) {
    ui._giftQueryAccount = key; ui._nextGiftQuery = now + 60000; void shop?.refresh();
  }
  const glow = clock?.account === key && clock.glowing(giftAvailable);
  for (const id of ['hud-coins','hud-gems']) document.getElementById(id)?.classList.toggle('daily-gift-glow', !!glow);
  const shape = `${key}:${available}:${status.nextStreak}:${!!document.querySelector('.sale-login-notice')}`;
  if (ui._dailyNoticeShape !== shape) { ui._dailyNoticeShape = shape; layoutHudNotices(); }
}

export function animateDailyClaim(ui, reward) {
  const root = document.querySelector('.daily-calendar'); if (!root) return;
  root.querySelector('.daily-claim-reveal')?.remove();
  const todayCard = root.querySelector('.daily-today');
  todayCard?.classList.add('is-just-claimed');
  const pills = [
    Number(reward?.gems || 0) ? `<span class="daily-claim-pill is-gem">+${Number(reward.gems).toLocaleString()} Gems</span>` : '',
    Number(reward?.xp || 0) ? `<span class="daily-claim-pill is-xp">+${Number(reward.xp).toLocaleString()} XP</span>` : '',
    Array.isArray(reward?.crates) && reward.crates.length ? `<span class="daily-claim-pill is-crate">+${reward.crates.length} ${reward.crates.length === 1 ? 'Mystery Crate' : 'Mystery Crates'}</span>` : '',
    reward?.mystery?.name ? `<span class="daily-claim-pill is-mystery">✦ ${String(reward.mystery.name)}</span>` : '',
  ].filter(Boolean).join('');
  const burst = document.createElement('div');
  burst.className = 'daily-claim-reveal';
  burst.setAttribute('role', 'status');
  burst.innerHTML = `<div class="daily-claim-rays" aria-hidden="true"></div><div class="daily-claim-ring" aria-hidden="true"></div><span class="daily-claim-orbit" aria-hidden="true">${DAILY_GIFT_BADGE}</span><span class="daily-claim-eyebrow">Check-in verified</span><strong>Daily Reward Claimed!</strong><div class="daily-claim-pills">${pills || '<span>Treasure added to your manifest</span>'}</div>${Array.from({ length: 18 }, (_, i) => `<i style="--i:${i}" aria-hidden="true"></i>`).join('')}`;
  root.append(burst);
  const timer = setTimeout(() => { burst.remove(); todayCard?.classList.remove('is-just-claimed'); }, 2600);
  const cleanup = ui._activeModalCleanup;
  ui._activeModalCleanup = () => { clearTimeout(timer); burst.remove(); todayCard?.classList.remove('is-just-claimed'); cleanup?.(); };
}
