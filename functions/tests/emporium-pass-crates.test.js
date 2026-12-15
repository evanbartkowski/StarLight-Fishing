import test from 'node:test';
import assert from 'node:assert/strict';
import { MONTHLY_GEM_PASS, PASS_DAY_MS, monthlyGemPassStatus, applyMonthlyGemPassPurchase } from '../shared/MonthlyGemPass.js';
import { EMPORIUM_CRATES, EMPORIUM_RARITY_TIERS, getEmporiumCrateOdds, resolveEmporiumCrateRoll } from '../shared/EmporiumCrates.js';
import { COLLECTION_BY_ID } from '../shared/CelestialCollections.js';
import { readShop, createShopCheckout, fulfillShopCheckout, claimMonthlyGemPass } from '../gemShop.js';
import { openEmporiumCrate } from '../emporiumCrates.js';

const now = Date.UTC(2026, 6, 10, 14, 0, 0);
const uid = 'captain_pass_test';
const fields = { serverTimestamp: () => 'server-time' };

function makeDb(initialSave = {}, initialWallet = {}) {
  const saveState = {
    level: 25,
    unlockedSeas: [1, 2, 3],
    gems: 0,
    gold: 500,
    coins: 500,
    ownedPremiumCosmetics: [],
    ownedBoatSkins: ['default'],
    ownedBoatTrinkets: ['none'],
    totalCratesOpened: 0,
    ...initialSave,
  };
  const walletState = {
    gems: 0,
    cosmetics: [],
    ...initialWallet,
  };
  const records = new Map([
    [`captainSaves/${uid}`, { revision: 1, snapshot: JSON.stringify(saveState) }],
    [`players/${uid}`, walletState],
  ]);
  let queue = Promise.resolve();
  const snap = value => ({ exists: value !== undefined, data: () => value });
  return {
    records,
    doc: path => ({ path, get: async () => snap(records.get(path)) }),
    runTransaction(fn) {
      const run = queue.then(async () => {
        const copy = new Map(structuredClone([...records]));
        const tx = {
          get: async ref => snap(copy.get(ref.path)),
          create: (ref, data) => {
            assert.ok(!copy.has(ref.path), `Duplicate create on ${ref.path}`);
            copy.set(ref.path, data);
          },
          update: (ref, data) => {
            assert.ok(copy.has(ref.path), `Missing doc for update on ${ref.path}`);
            copy.set(ref.path, { ...copy.get(ref.path), ...data });
          },
          set: (ref, data, opts) => copy.set(ref.path, opts?.merge ? { ...copy.get(ref.path), ...data } : data),
        };
        const result = await fn(tx);
        records.clear();
        for (const [k, v] of copy) records.set(k, v);
        return result;
      });
      queue = run.catch(() => {});
      return run;
    },
  };
}

function makeStripe() {
  const calls = [];
  return {
    calls,
    refunds: { create: async () => ({ id: 're_test' }) },
    checkout: {
      sessions: {
        create: async (input, options) => {
          const id = `cs_pass_${calls.length + 1}`;
          calls.push({ input, options, id });
          return { id, url: `https://checkout.stripe.com/c/pay/${id}` };
        },
      },
    },
  };
}

const paidSession = (stripe, idx = 0) => {
  const c = stripe.calls[idx];
  return {
    ...c.input,
    id: c.id,
    payment_status: 'paid',
    currency: 'usd',
    amount_total: c.input.line_items[0].price_data.unit_amount,
    payment_intent: `pi_pass_${idx + 1}`,
  };
};

test('Monthly Gem Pass is version-gated to catalogVersion >= 6, honestly priced at $4.99 with no misleading discount, and grants 30 instant + 5/day', async () => {
  const db = makeDb();
  const stripe = makeStripe();

  const v5 = await readShop(db, uid, { catalogVersion: 5 }, now);
  assert.ok(!v5.offers.some(o => o.isMonthlyPass), 'v5 clients must not receive Monthly Gem Pass');

  const v6 = await readShop(db, uid, { catalogVersion: 6 }, now);
  const passOffer = v6.offers.find(o => o.isMonthlyPass);
  assert.ok(passOffer, 'v6 clients must receive Monthly Gem Pass');
  assert.equal(passOffer.amount, 499);
  assert.equal(passOffer.discount, 0, 'Monthly Gem Pass must have no misleading discount');
  assert.equal(passOffer.rewards.gems, 30);
  assert.equal(MONTHLY_GEM_PASS.totalGems, 180);
  assert.equal(v6.gemPass.active, false);

  await createShopCheckout(
    db,
    stripe,
    uid,
    { offerId: passOffer.offerId, quoteId: passOffer.quoteId, requestId: 'pass_order_01', amount: 1, gems: 99999 },
    { APP_URL: 'https://starlightfishing.com' },
    fields,
    now
  );
  assert.equal(stripe.calls[0].input.line_items[0].price_data.unit_amount, 499);

  assert.equal(await fulfillShopCheckout(db, stripe, paidSession(stripe, 0), 'evt_pass_1', fields, now), 'credited');
  assert.equal(await fulfillShopCheckout(db, stripe, paidSession(stripe, 0), 'evt_pass_1_retry', fields, now), 'duplicate');

  const wallet = db.records.get(`players/${uid}`);
  assert.equal(wallet.gems, 30);
  const status = monthlyGemPassStatus(wallet.gemPass, now);
  assert.equal(status.active, true);
  assert.equal(status.remainingDays, 30);
  assert.equal(status.canClaimToday, true);
  assert.equal(status.totalGemsEarned, 30);
});

test('claimMonthlyGemPass prevents duplicate and concurrent same-day claims, resets on UTC midnight, and rejects expired passes', async () => {
  const db = makeDb({}, { gems: 30, gemPass: applyMonthlyGemPassPurchase({}, now) });

  // Concurrent claims on day 1 -> exactly one grants 5 gems
  const [r1, r2] = await Promise.all([
    claimMonthlyGemPass(db, uid, { requestId: 'day1_req_a' }, fields, now),
    claimMonthlyGemPass(db, uid, { requestId: 'day1_req_b' }, fields, now),
  ]);
  const grantedCount = [r1, r2].filter(r => r.granted).length;
  assert.equal(grantedCount, 1);
  assert.equal(db.records.get(`players/${uid}`).gems, 35);
  assert.equal(db.records.get(`players/${uid}`).gemPass.totalClaimedDays, 1);
  assert.equal(db.records.get(`players/${uid}`).gemPass.totalGemsEarned, 35);

  // Replay of winning requestId is idempotent
  const replay = await claimMonthlyGemPass(db, uid, { requestId: 'day1_req_a' }, fields, now);
  assert.equal(replay.duplicate, true);
  assert.equal(db.records.get(`players/${uid}`).gems, 35);

  // Next UTC day allows claiming again
  const day2 = now + PASS_DAY_MS;
  const rDay2 = await claimMonthlyGemPass(db, uid, { requestId: 'day2_req' }, fields, day2);
  assert.equal(rDay2.granted, true);
  assert.equal(rDay2.rewards.gems, 5);
  assert.equal(rDay2.gems, 40);
  assert.equal(rDay2.gemPass.remainingDays, 29);
  assert.equal(rDay2.gemPass.totalClaimedDays, 2);
  assert.equal(rDay2.gemPass.totalGemsEarned, 40);

  // After 30 days, pass expires and rejects claims
  const afterExpiry = now + 31 * PASS_DAY_MS;
  await assert.rejects(
    claimMonthlyGemPass(db, uid, { requestId: 'expired_req' }, fields, afterExpiry),
    /failed-precondition/
  );
});

test('All 6 Emporium Crates sum strictly to 100.00% drop probability and cover full reward spectrum', () => {
  assert.equal(EMPORIUM_CRATES.length, 6);
  for (const crate of EMPORIUM_CRATES) {
    const odds = getEmporiumCrateOdds(crate.id);
    assert.ok(odds);
    assert.equal(odds.totalWeight, 10000, `${crate.id} weights must sum to 10000`);
    const pctSum = odds.rows.reduce((sum, r) => sum + r.percent, 0);
    assert.ok(Math.abs(pctSum - 100) < 0.001, `${crate.id} percents must sum to 100% (got ${pctSum})`);
    assert.ok(odds.rows.some(r => r.tier === 'nothing'), `${crate.id} includes low/empty outcome`);
    assert.ok(odds.rows.some(r => r.tier === 'mythic' && r.kind === 'bundle'), `${crate.id} includes full bundle jackpot`);
  }
});

test('openEmporiumCrate validates gems server-side, splits earned+paid debits, is idempotent, and handles duplicates fairly', async () => {
  const db = makeDb({ gems: 10, gold: 500 }, { gems: 30, cosmetics: [] });

  // Insufficient gems rejected cleanly with shortage details
  await assert.rejects(
    openEmporiumCrate(db, uid, { crateId: 'emp_celestial_vault', requestId: 'too_poor', revision: 1 }, fields, () => 0.5),
    err => err.message === 'insufficient-gems' && err.cost === 68 && err.balance === 40
  );

  // Open Astral Reliquary (28 Gems): debits 10 earned + 18 paid -> 0 earned, 12 paid; roll 0.995 hits Mythic bundle!
  const mythicResult = await openEmporiumCrate(
    db,
    uid,
    { crateId: 'emp_astral', requestId: 'crate_mythic_1', revision: 1 },
    fields,
    () => 0.995
  );
  assert.equal(mythicResult.outcome.tier, 'mythic');
  assert.ok(mythicResult.outcome.bundleId && COLLECTION_BY_ID[mythicResult.outcome.bundleId]);
  assert.ok(mythicResult.outcome.cosmetics.length >= 6);
  const saveAfter1 = JSON.parse(mythicResult.snapshot);
  assert.equal(saveAfter1.gems, 0, 'earned gems debited first');
  assert.equal(mythicResult.gems, 12, 'remaining paid wallet gems');
  assert.equal(saveAfter1.stats.totalCratesOpened, 1);
  for (const cid of mythicResult.outcome.cosmetics) {
    assert.ok(saveAfter1.ownedPremiumCosmetics.includes(cid));
    assert.ok(db.records.get(`players/${uid}`).cosmetics.includes(`premium:${cid}`));
  }

  // Replaying same requestId returns identical receipt without charging again
  const replay = await openEmporiumCrate(
    db,
    uid,
    { crateId: 'emp_astral', requestId: 'crate_mythic_1', revision: 1 },
    fields,
    () => 0.01
  );
  assert.equal(replay.duplicate, true);
  assert.equal(replay.outcome.bundleId, mythicResult.outcome.bundleId);
  assert.equal(replay.gems, 12);

  // Duplicate conversion check: when all candidate bundles are already owned, Mythic bundle converts to +90 Gems!
  const allSignatureCosmetics = Object.values(COLLECTION_BY_ID)
    .filter(c => c.signature)
    .flatMap(c => Object.values(c.pieces));
  const dupOutcome = resolveEmporiumCrateRoll('emp_astral', { ownedCosmetics: allSignatureCosmetics }, () => 0.995);
  assert.equal(dupOutcome.tier, 'mythic');
  assert.equal(dupOutcome.duplicateConverted, true);
  assert.equal(dupOutcome.duplicateGems, EMPORIUM_RARITY_TIERS.mythic.dupGems);
  assert.equal(dupOutcome.gems, 90);
});

test('createShopCheckout rejects prior expired or failed orders with failed-precondition', async () => {
  const { claimShopRewards } = await import('../gemShop.js');
  assert.equal(typeof claimShopRewards, 'function');
  for (const paymentStatus of ['expired', 'failed']) {
    const db = makeDb();
    db.records.set(`gemShopOrders/${uid}_req_fail`, {
      uid, productId: 'starter', offerId: 'starter', paymentStatus, sessionId: 'cs_dead',
    });
    const stripe = { products: {}, checkout: { sessions: {} } };
    await assert.rejects(
      createShopCheckout(db, stripe, uid, { offerId: 'starter', requestId: 'req_fail' }, { GEM_SHOP_CHECKOUT_ENABLED: 'true', STRIPE_MODE: 'test', APP_URL: 'https://starlightfishing.com' }, fields, now),
      e => e?.code === 'failed-precondition' || /failed-precondition/.test(e?.message || '')
    );
  }
});

test('claimShopRewards replay preserves isMonthlyPass and firstPurchaseBonus flags', async () => {
  const { claimShopRewards } = await import('../gemShop.js');
  const db = makeDb();
  db.records.set('stripeReceipts/cs_replay_pass', {
    uid, claimed: true, isMonthlyPass: true, firstPurchaseBonus: true,
    rewards: { gems: 30, gold: 0, cosmetics: [] },
  });
  const res = await claimShopRewards(db, uid, { sessionId: 'cs_replay_pass', revision: 1 }, fields);
  assert.equal(res.isMonthlyPass, true);
  assert.equal(res.firstPurchaseBonus, true);
});

test('openEmporiumCrate checks wallet boatSkin/boatTrinket tokens and avoids redundant wallet writes on gold/nothing rolls', async () => {
  let walletWrites = 0;
  const db = makeDb({ level: 25, unlockedSeas: [1, 2, 3], coins: 500, gold: 500, gems: 100 }, { gems: 0, cosmetics: ['boatSkin:rose_gold', 'boatSkin:moonstone_hull', 'boatTrinket:celestial_compass'] });
  const origRunTx = db.runTransaction.bind(db);
  db.runTransaction = fn => origRunTx(async tx => {
    const wrapped = {
      ...tx,
      set: (ref, data, opts) => { if (ref.path === `players/${uid}`) walletWrites++; return tx.set(ref, data, opts); },
      update: (ref, data) => { if (ref.path === `players/${uid}`) walletWrites++; return tx.update(ref, data); },
    };
    return fn(wrapped);
  });
  // Roll 0.01 -> 'nothing' / small gold on emp_tidepool (costs 12 earned save gems, changes neither wallet.gems nor wallet.cosmetics)
  const goldRoll = await openEmporiumCrate(db, uid, { crateId: 'emp_tidepool', requestId: 'crate_gold_1', revision: 1 }, fields, () => 0.01);
  assert.equal(goldRoll.outcome.rewardKind, 'nothing');
  assert.equal(walletWrites, 0, 'players/{uid} should not be written when wallet gems and cosmetics are unchanged');
});

test('Today Gift grants weighted crate/buff/gold variety on non-keepsake days without duplicating rewards', async () => {
  const { claimDailyShopGift } = await import('../gemShop.js');
  // Visit count = 1 (second visit -> non-keepsake day)
  const db = makeDb({ level: 20, coins: 100, inventory: [], buffs: {} }, { gems: 5, cosmetics: ['premium:tideglass-title'] });
  db.records.set(`gemShopDaily/${uid}`, { day: Math.floor((now - 86400000) / 86400000), count: 1 });

  // Roll 0.74 -> Sealed Driftwood Crate
  const crateGift = await claimDailyShopGift(db, uid, { requestId: 'gift_crate_1' }, fields, now, { roll: 0.74 });
  assert.equal(crateGift.granted, true);
  assert.equal(crateGift.rewards.gems, 1);
  assert.deepEqual(crateGift.rewards.crates, [1]);
  assert.equal(db.records.get(`players/${uid}`).gems, 6);
  const savedAfterCrate = JSON.parse(db.records.get(`captainSaves/${uid}`).snapshot);
  assert.ok(savedAfterCrate.inventory.some(i => i.isCrate && i.crateRank === 1));

  // Replay with same requestId must not duplicate crate or gem
  const replay = await claimDailyShopGift(db, uid, { requestId: 'gift_crate_1' }, fields, now, { roll: 0.91 });
  assert.equal(replay.granted, false);
  assert.equal(replay.duplicate, true);
  assert.equal(db.records.get(`players/${uid}`).gems, 6);

  // Next UTC day with gold roll (0.91) grants level-scaled coins
  const nextDay = now + PASS_DAY_MS;
  const goldGift = await claimDailyShopGift(db, uid, { requestId: 'gift_gold_2' }, fields, nextDay, { roll: 0.91 });
  assert.equal(goldGift.granted, true);
  assert.ok(goldGift.rewards.gold >= 500 && goldGift.rewards.gold <= 2000);
  const savedAfterGold = JSON.parse(db.records.get(`captainSaves/${uid}`).snapshot);
  assert.equal(savedAfterGold.coins, 100 + goldGift.rewards.gold);

  // Next UTC day with buff roll (0.83) grants active timed buff
  const day3 = now + 2 * PASS_DAY_MS;
  const buffGift = await claimDailyShopGift(db, uid, { requestId: 'gift_buff_3' }, fields, day3, { roll: 0.83 });
  assert.equal(buffGift.granted, true);
  assert.ok(buffGift.rewards.buff?.id);
  const savedAfterBuff = JSON.parse(db.records.get(`captainSaves/${uid}`).snapshot);
  assert.ok(savedAfterBuff.buffs[buffGift.rewards.buff.id] > day3);
});

test('Companion bundles can be purchased with Gems at higher equivalent cost, crediting owned items and preventing double-spend', async () => {
  const { collectionGemPrice } = await import('../shared/CelestialCollections.js');
  const { purchaseStyles } = await import('../gemShop.js');
  const bundle = COLLECTION_BY_ID['jormungandr-serpent'];
  const fullGemPricing = collectionGemPrice(bundle, []);
  assert.ok(fullGemPricing.gemTotal > 120, 'Gem cost stays above best direct USD-to-gem conversion so USD remains best value');

  // Pre-own the title piece so only familiar + profile remain credited properly
  const partialPricing = collectionGemPrice(bundle, [`premium:${bundle.pieces.title}`]);
  assert.ok(partialPricing.gemTotal < fullGemPricing.gemTotal);
  assert.ok(!partialPricing.newItems.includes(bundle.pieces.title));

  // Reject insufficient gems cleanly
  const brokeDb = makeDb({ gems: 10 }, { gems: 5, cosmetics: [] });
  await assert.rejects(
    purchaseStyles(brokeDb, uid, { collectionId: bundle.id, requestId: 'comp_gem_fail', revision: 1 }, fields),
    e => e?.message === 'insufficient-gems'
  );

  // Spend earned + wallet gems atomically when pre-owning title
  const db = makeDb({ gems: 50, ownedPremiumCosmetics: [bundle.pieces.title] }, { gems: 100, cosmetics: [`premium:${bundle.pieces.title}`] });
  const res = await purchaseStyles(db, uid, { collectionId: bundle.id, requestId: 'comp_gem_ok', revision: 1 }, fields);
  const expectedRemainingPaid = 100 - (partialPricing.gemTotal - 50);
  assert.equal(res.gems, expectedRemainingPaid);
  for (const pieceId of Object.values(bundle.pieces)) {
    assert.ok(res.cosmetics.includes(`premium:${pieceId}`));
  }

  // Idempotent replay with same requestId returns receipt without charging again
  const replay = await purchaseStyles(db, uid, { collectionId: bundle.id, requestId: 'comp_gem_ok', revision: 1 }, fields);
  assert.equal(replay.gems, expectedRemainingPaid);

  // Re-purchasing already-owned companion bundle fails
  await assert.rejects(
    purchaseStyles(db, uid, { collectionId: bundle.id, requestId: 'comp_gem_dup2', revision: 2 }, fields),
    /failed-precondition/
  );
});

test('warm managed checkout reuses ready stripeProducts in transaction 1 without extra product calls', async () => {
  const { readShop, createShopCheckout } = await import('../gemShop.js');
  const { managedProductSpec, MANAGED_PAYMENTS_API_VERSION } = await import('../managedPayments.js');
  const now = Date.UTC(2026, 4, 15, 12);
  const managedEnv = {
    APP_URL: 'https://starlightfishing.com',
    STRIPE_MANAGED_PAYMENTS_ENABLED: 'true',
    STRIPE_ACCOUNT_ID: 'acct_test123',
    STRIPE_MODE: 'test',
    STRIPE_TAX_CODE: 'txcd_10201000',
    STRIPE_TAX_BEHAVIOR: 'exclusive',
  };
  const db = makeDb({ gems: 10, unlockedSeas: [1], level: 5 }, { gems: 0, cosmetics: [] });
  const offers = await readShop(db, uid, { catalogVersion: 6 }, now);
  const target = offers.offers.find(o => o.productId === 'jormungandr-serpent');
  assert.ok(target);
  const orderStub = {
    stripeAccountId: managedEnv.STRIPE_ACCOUNT_ID,
    stripeMode: managedEnv.STRIPE_MODE,
    productId: target.productId,
    name: target.name,
    description: `${target.rewards.gems} gems and ${target.rewards.cosmetics.length} permanent cosmetics. One-time purchase.`,
    amount: target.amount,
    currency: 'usd',
    rewards: target.rewards,
    taxCode: managedEnv.STRIPE_TAX_CODE,
    taxBehavior: managedEnv.STRIPE_TAX_BEHAVIOR,
  };
  const spec = managedProductSpec(orderStub);
  db.records.set(`stripeProducts/${spec.key}`, {
    ...spec,
    status: 'ready',
    productId: spec.parameters.id,
    priceId: 'price_warm_fast_1',
  });
  let retrieveCalls = 0, createProductCalls = 0, sessionCalls = 0;
  const stripe = {
    products: {
      retrieve: async () => { retrieveCalls++; throw Error('should not retrieve warm product'); },
      create: async () => { createProductCalls++; throw Error('should not create warm product'); },
    },
    prices: { retrieve: async () => { throw Error('should not retrieve warm price'); } },
    checkout: {
      sessions: {
        create: async (input, opts) => {
          sessionCalls++;
          assert.equal(opts.apiVersion, MANAGED_PAYMENTS_API_VERSION);
          assert.deepEqual(input.line_items, [{ quantity: 1, price: 'price_warm_fast_1' }]);
          return { id: 'cs_test_warm_1', url: 'https://checkout.stripe.com/c/pay/cs_test_warm_1' };
        },
      },
    },
  };
  const res = await createShopCheckout(db, stripe, uid, {
    offerId: target.offerId,
    quoteId: target.quoteId,
    requestId: 'warm_checkout_001',
  }, managedEnv, fields, now);
  assert.equal(res.sessionId, 'cs_test_warm_1');
  assert.equal(retrieveCalls, 0);
  assert.equal(createProductCalls, 0);
  assert.equal(sessionCalls, 1);
});
