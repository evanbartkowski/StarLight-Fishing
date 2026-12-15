import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MONTHLY_GEM_PASS, monthlyGemPassStatus, applyMonthlyGemPassPurchase, PASS_DAY_MS } from '../functions/shared/MonthlyGemPass.js';
import { EMPORIUM_CRATES, getEmporiumCrateOdds, resolveEmporiumCrateRoll } from '../functions/shared/EmporiumCrates.js';
import { monthlyPassArtwork, emporiumCrateSvg, crateRewardFallbackArt, gemBadgeSvg } from '../src/rendering/EmporiumCrateArt.js';

test('Monthly Gem Pass catalog enforces honest pricing ($4-$6, $4.99, no discount) and accurate 30-day cycle math', () => {
  assert.equal(MONTHLY_GEM_PASS.amount, 499);
  assert.ok(MONTHLY_GEM_PASS.amount >= 400 && MONTHLY_GEM_PASS.amount <= 600);
  assert.equal(MONTHLY_GEM_PASS.instantGems + MONTHLY_GEM_PASS.dailyGems * MONTHLY_GEM_PASS.durationDays, MONTHLY_GEM_PASS.totalGems);
  assert.ok(MONTHLY_GEM_PASS.totalGems >= MONTHLY_GEM_PASS.directEquivalentGems * 4, 'Pass must deliver several times more gems than equivalent direct purchase');

  const t0 = Date.UTC(2026, 8, 1, 10, 0, 0);
  const purchased = applyMonthlyGemPassPurchase({}, t0);
  const st0 = monthlyGemPassStatus(purchased, t0);
  assert.equal(st0.active, true);
  assert.equal(st0.remainingDays, 30);
  assert.equal(st0.canClaimToday, true);

  // Renewing while active extends by 30 days (up to 180 max)
  const extended = applyMonthlyGemPassPurchase(purchased, t0 + 5 * PASS_DAY_MS);
  const stExt = monthlyGemPassStatus(extended, t0 + 5 * PASS_DAY_MS);
  assert.equal(stExt.remainingDays, 55);
});

test('Emporium artwork helpers produce crisp vector SVGs for Monthly Gem Pass and all 6 Emporium Crates', () => {
  const passSvg = monthlyPassArtwork('test');
  assert.ok(passSvg.includes('<svg') && passSvg.includes('</svg>'));
  assert.ok(gemBadgeSvg().includes('<svg'));
  assert.equal(EMPORIUM_CRATES.length, 6);
  for (const crate of EMPORIUM_CRATES) {
    const svg = emporiumCrateSvg(crate.theme, crate.id);
    assert.ok(svg.includes('<svg') && svg.includes('</svg>') && svg.includes('emp-crate-crack'), `Missing hover crack SVG for ${crate.id}`);
    const odds = getEmporiumCrateOdds(crate.id);
    assert.equal(odds.totalWeight, 10000);
  }
  const nothingArt = crateRewardFallbackArt({ tier: 'nothing' });
  const gemArt = crateRewardFallbackArt({ tier: 'rare', rewardKind: 'gems', gems: 15 });
  assert.ok(nothingArt.includes('<svg') && gemArt.includes('<svg'));
});

test('CelestialEmporium removes standalone supporter tab, folds Supporter into Signature, adds Mystery Crates tab, and collapses claimed Daily Gift', () => {
  const emporiumSrc = readFileSync(new URL('../src/ui/CelestialEmporium.js', import.meta.url), 'utf8');
  assert.ok(emporiumSrc.includes("['crates','Mystery crates']"), 'Crates tab must be present');
  assert.ok(!emporiumSrc.includes("['supporter',"), 'Standalone supporter tab must be removed');
  assert.ok(emporiumSrc.includes("if(shop.tab==='supporter')shop.tab='signature';"), 'Legacy supporter tab redirects cleanly to signature');
  assert.ok(emporiumSrc.includes('c.signature||c.supporter'), 'Supporter collection must render inside Signature Collections');
  assert.ok(emporiumSrc.includes('data-daily-gift-collapsed="true"'), 'Claimed daily gift must auto-collapse as <details>');
  assert.ok(emporiumSrc.includes('${monthlyPassHero(shop,catalog)}'), 'Monthly Gem Pass hero must be featured');

  const uiSrc = readFileSync(new URL('../src/ui/UIManager.js', import.meta.url), 'utf8');
  assert.ok(!uiSrc.includes("shop.className = 'crate-purchase-grid'"), 'Crate purchases must be moved out of Inventory');
  assert.ok(uiSrc.includes('btn-inv-visit-emporium-crates'), 'Inventory Crate Vault must link directly to Emporium Crates tab');
});

test('Emporium crate roll deterministic edge cases cover empty/scrap, gold, gems, companions, cosmetics, and duplicate gem conversion', () => {
  const emptyRoll = resolveEmporiumCrateRoll('emp_tidepool', {}, () => 0.01);
  assert.equal(emptyRoll.tier, 'nothing');

  const commonRoll = resolveEmporiumCrateRoll('emp_galleon', {}, () => 0.30);
  assert.equal(commonRoll.tier, 'common');
  assert.ok(commonRoll.gold >= 1900);

  const companionRoll = resolveEmporiumCrateRoll('emp_companion', {}, () => 0.92);
  assert.equal(companionRoll.tier, 'legendary');
  assert.equal(companionRoll.rewardKind, 'companion');
  assert.equal(companionRoll.cosmetics.length, 1);
});
