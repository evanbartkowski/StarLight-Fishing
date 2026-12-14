// MonthlyGemPass.js — Shared authoritative definition & status helpers for the 30-Day Monthly Gem Pass.
// Ongoing high-value offer ($4.99 USD): 30 Gems immediately + 5 Gems daily for 30 UTC days (180 Gems total).
// No misleading discounts, no auto-renewal, server-validated daily claims.

export const PASS_DAY_MS = 86400000;

export const MONTHLY_GEM_PASS = Object.freeze({
  id: 'monthly_gem_pass',
  productId: 'monthly_gem_pass',
  name: 'Blessing of the Starlight Tide',
  shortName: '30-Day Monthly Gem Pass',
  amount: 499, // $4.99 USD (between $4-$6)
  currency: 'usd',
  durationDays: 30,
  maxStackDays: 180,
  instantGems: 30,
  dailyGems: 5,
  totalGems: 180, // 30 + (5 * 30) = 180 Gems (~5.1x the $4.99 Gem Chest's 35 Gems)
  directEquivalentGems: 35, // $4.99 Gem Chest
  description: 'Receive 30 Starlight Gems immediately and claim 5 Gems on each daily login for 30 days (up to 180 Gems total).',
  terms: 'One-time 30-day pass with no automatic renewal. Daily rewards reset at 00:00 UTC and missed days do not carry over. Renewing while active extends your pass by 30 days (up to 180 days max).',
});

export function utcDayNumber(now = Date.now()) {
  const ts = Number.isFinite(now) ? now : Date.now();
  return Math.floor(ts / PASS_DAY_MS);
}

/**
 * Computes canonical Monthly Gem Pass status from server-stored pass state (`players/{uid}.gemPass`).
 */
export function monthlyGemPassStatus(raw = {}, now = Date.now()) {
  const today = utcDayNumber(now);
  const expiresDay = Number.isSafeInteger(raw?.expiresDay) ? raw.expiresDay : -1;
  const lastClaimDay = Number.isSafeInteger(raw?.lastClaimDay) ? raw.lastClaimDay : -1;
  const totalClaimedDays = Number.isSafeInteger(raw?.totalClaimedDays) ? Math.max(0, raw.totalClaimedDays) : 0;
  const totalGemsEarned = Number.isSafeInteger(raw?.totalGemsEarned) ? Math.max(0, raw.totalGemsEarned) : 0;
  const purchaseCount = Number.isSafeInteger(raw?.purchaseCount) ? Math.max(0, raw.purchaseCount) : 0;

  const active = expiresDay >= today;
  const claimedToday = active && lastClaimDay >= today;
  const canClaimToday = active && !claimedToday;
  // Remaining days includes today if still active (expiresDay - today + 1), or 0 when expired
  const remainingDays = active ? (expiresDay - today + 1) : 0;
  const canRenew = remainingDays + MONTHLY_GEM_PASS.durationDays <= MONTHLY_GEM_PASS.maxStackDays;
  const nextReset = (today + 1) * PASS_DAY_MS;
  const expiresAt = active ? (expiresDay + 1) * PASS_DAY_MS : null;

  return {
    active,
    today,
    expiresDay: active ? expiresDay : null,
    expiresAt,
    remainingDays,
    claimedToday,
    canClaimToday,
    dailyGems: MONTHLY_GEM_PASS.dailyGems,
    instantGems: MONTHLY_GEM_PASS.instantGems,
    totalGemsPerPass: MONTHLY_GEM_PASS.totalGems,
    totalClaimedDays,
    totalGemsEarned,
    purchaseCount,
    canRenew,
    nextReset,
  };
}

/**
 * Applies a newly purchased 30-day Monthly Gem Pass to existing pass state.
 * Stacks cleanly if already active; starts today if inactive/expired.
 */
export function applyMonthlyGemPassPurchase(raw = {}, now = Date.now()) {
  const today = utcDayNumber(now);
  const currentExpires = Number.isSafeInteger(raw?.expiresDay) ? raw.expiresDay : -1;
  const isActive = currentExpires >= today;
  const newExpiresDay = isActive
    ? Math.min(today + MONTHLY_GEM_PASS.maxStackDays - 1, currentExpires + MONTHLY_GEM_PASS.durationDays)
    : today + MONTHLY_GEM_PASS.durationDays - 1;

  return {
    startedDay: isActive && Number.isSafeInteger(raw?.startedDay) ? raw.startedDay : today,
    expiresDay: newExpiresDay,
    lastClaimDay: Number.isSafeInteger(raw?.lastClaimDay) ? raw.lastClaimDay : -1,
    totalClaimedDays: Number.isSafeInteger(raw?.totalClaimedDays) ? Math.max(0, raw.totalClaimedDays) : 0,
    totalGemsEarned: (Number.isSafeInteger(raw?.totalGemsEarned) ? Math.max(0, raw.totalGemsEarned) : 0) + MONTHLY_GEM_PASS.instantGems,
    purchaseCount: (Number.isSafeInteger(raw?.purchaseCount) ? Math.max(0, raw.purchaseCount) : 0) + 1,
  };
}
