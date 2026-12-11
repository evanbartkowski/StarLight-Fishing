import { createHash } from 'node:crypto';
import { CATALOG_VERSION, COSMETICS, shopOffers, normalizePremium } from './shared/GemShopCatalog.js';
import { COSMETIC_PRICES } from './shared/CosmeticPrices.js';

const fail = (message, details = {}) => { throw Object.assign(new Error(message), details); };
const number = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const validRequest = id => /^[\w-]{8,80}$/.test(id || '');
const validSession = id => /^cs_[\w]{1,240}$/.test(id || '');
const parseState = saved => { try { const state = JSON.parse(saved?.snapshot); if (!state || typeof state !== 'object' || Array.isArray(state)) fail('failed-precondition'); return state; } catch { return fail('failed-precondition'); } };

export async function readShop(db, uid, input = {}, now = Date.now(), createdAt = null) {
  let state = {}, wallet = {}, receipt = null;
  if (uid) {
    const [saved, paid] = await Promise.all([db.doc(`captainSaves/${uid}`).get(), db.doc(`players/${uid}`).get()]);
    state = saved.exists ? parseState(saved.data()) : {}; wallet = paid.data() || {};
    if (input.sessionId) {
      if (!validSession(input.sessionId)) fail('invalid-argument');
      const doc = await db.doc(`stripeReceipts/${input.sessionId}`).get();
      if (!doc.exists) fail('not-found');
      const r = doc.data(); if (r.uid !== uid) fail('permission-denied');
      receipt = { sessionId: input.sessionId, name: r.name || 'Gem purchase', rewards: r.rewards || { gems: r.gems || 0, gold: 0, cosmetics: [] }, claimed: !r.rewards || !!r.claimed, refunded: !!r.refunded };
    }
  } else if (input.sessionId) fail('unauthenticated');
  return { serverNow: now, catalogVersion: CATALOG_VERSION, offers: shopOffers(state, now, { owned: wallet.bundleProducts || [], createdAt }), pending: wallet.pendingBundles || [], receipt };
}

// Reserve before contacting Stripe. A lost response reuses identical session parameters.
export async function createShopCheckout(db, stripe, uid, input, env, fields, now = Date.now(), createdAt = null) {
  if (!uid) fail('unauthenticated');
  if (!validRequest(input?.requestId) || typeof input.offerId !== 'string' || input.offerId.length > 100) fail('invalid-argument');
  let origin; try { origin = new URL(env.APP_URL || 'https://starlightfishing.com'); } catch { fail('failed-precondition'); }
  if (origin.protocol !== 'https:' || origin.username || origin.password) fail('failed-precondition');
  const orderId = `${uid}_${input.requestId}`, orderRef = db.doc(`gemShopOrders/${orderId}`);
  const order = await db.runTransaction(async tx => {
    const [existing, saved, wallet, rate] = await Promise.all([tx.get(orderRef), tx.get(db.doc(`captainSaves/${uid}`)), tx.get(db.doc(`players/${uid}`)), tx.get(db.doc(`gemShopLimits/${uid}`))]);
    if (existing.exists) {
      const prior = existing.data();
      if (prior.offerId !== input.offerId) fail('invalid-argument');
      if (prior.expiresAt <= now) fail('failed-precondition');
      return prior;
    }
    const state = parseState(saved.data());
    const offer = shopOffers(state, now, { owned: wallet.data()?.bundleProducts || [], createdAt }).find(o => o.offerId === input.offerId);
    if (!offer) fail('invalid-argument');
    if (!offer.eligible || offer.owned) fail('failed-precondition');
    const claimRef = db.doc(`gemShopClaims/${uid}_${offer.productId}`), claim = !offer.repeatable ? await tx.get(claimRef) : null;
    if (claim?.exists && (claim.data().paid || claim.data().until > now)) fail('already-exists');
    const limit = rate.data() || { start: now, count: 0 };
    const count = now - limit.start < 3600000 ? limit.count : 0;
    if (count >= 12) fail('resource-exhausted');
    const expiresAt = Math.floor(now / 1000) * 1000 + 31 * 60000;
    const quote = { uid, offerId: offer.offerId, productId: offer.productId, name: offer.name, amount: offer.amount, currency: 'usd', rewards: offer.rewards, repeatable: offer.repeatable, catalogVersion: CATALOG_VERSION, expiresAt, origin: origin.origin };
    const result = { ...quote, quoteHash: hash(quote), createdAt: fields.serverTimestamp() };
    tx.create(orderRef, result);
    tx.set(db.doc(`gemShopLimits/${uid}`), { start: count ? limit.start : now, count: count + 1 });
    if (!offer.repeatable) tx.set(claimRef, { orderId, until: expiresAt, paid: false });
    return result;
  });
  if (order.url && order.sessionId) return { url: order.url, sessionId: order.sessionId };
  const session = await stripe.checkout.sessions.create({
    mode: 'payment', payment_method_types: ['card'], client_reference_id: uid,
    line_items: [{ quantity: 1, price_data: { currency: order.currency, unit_amount: order.amount,
      product_data: { name: `Starlight Fishing · ${order.name}`, description: `${order.rewards.gems} gems${order.rewards.gold ? `, ${order.rewards.gold.toLocaleString('en-US')} gold` : ''}${order.rewards.cosmetics.length ? ` and ${order.rewards.cosmetics.length} permanent cosmetic${order.rewards.cosmetics.length > 1 ? 's' : ''}` : ''}. One-time purchase.` } } }],
    metadata: { uid, orderId, quoteHash: order.quoteHash, shopVersion: '1' },
    expires_at: Math.floor(order.expiresAt / 1000),
    success_url: `${order.origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${order.origin}/?checkout=cancelled`,
  }, { idempotencyKey: `gemshop_${orderId}` });
  if (!validSession(session.id) || !session.url?.startsWith('https://checkout.stripe.com/')) fail('internal');
  await db.runTransaction(async tx => {
    const current = await tx.get(orderRef); if (current.data()?.quoteHash !== order.quoteHash) fail('aborted');
    tx.update(orderRef, { url: session.url, sessionId: session.id });
    tx.set(db.doc(`gemCheckouts/${session.id}`), { uid, orderId, version: 1 });
  });
  return { url: session.url, sessionId: session.id };
}

export async function fulfillShopCheckout(db, stripe, session, eventId, fields) {
  if (session.mode !== 'payment' || session.payment_status !== 'paid') return 'unpaid';
  if (!validSession(session.id) || !/^[\w-]{1,210}$/.test(session.metadata?.orderId || '')) fail('invalid-argument');
  const receiptRef = db.doc(`stripeReceipts/${session.id}`);
  const result = await db.runTransaction(async tx => {
    const orderRef = db.doc(`gemShopOrders/${session.metadata.orderId}`);
    const [receipt, saved] = await Promise.all([tx.get(receiptRef), tx.get(orderRef)]);
    if (receipt.exists) return receipt.data().refundPending ? 'refund' : 'duplicate';
    const order = saved.data();
    if (!order || session.client_reference_id !== order.uid || session.metadata.uid !== order.uid || session.metadata.quoteHash !== order.quoteHash
      || session.amount_total !== order.amount || session.currency !== order.currency || (order.sessionId && order.sessionId !== session.id)) fail('Checkout does not match order');
    const walletRef = db.doc(`players/${order.uid}`), claimRef = db.doc(`gemShopClaims/${order.uid}_${order.productId}`);
    const [paid, claim] = await Promise.all([tx.get(walletRef), tx.get(claimRef)]);
    const wallet = paid.data() || {};
    if (!order.repeatable && claim.data()?.paid && claim.data().sessionId !== session.id) {
      tx.create(receiptRef, { uid: order.uid, refundPending: true, name: order.name, rewards: { gems: 0, gold: 0, cosmetics: [] } });
      return 'refund';
    }
    const cosmetics = [...new Set([...(wallet.cosmetics || []), ...order.rewards.cosmetics.map(id => `premium:${id}`)])];
    const pending = [...new Set([...(wallet.pendingBundles || []), ...(!order.repeatable ? [session.id] : [])])];
    tx.set(walletRef, { gems: number(wallet.gems) + order.rewards.gems, cosmetics, pendingBundles: pending,
      bundleProducts: [...new Set([...(wallet.bundleProducts || []), ...(!order.repeatable ? [order.productId] : [])])], updatedAt: fields.serverTimestamp() }, { merge: true });
    tx.create(receiptRef, { uid: order.uid, eventId, name: order.name, rewards: order.rewards, gems: order.rewards.gems, claimed: order.repeatable, creditedAt: fields.serverTimestamp() });
    tx.update(orderRef, { fulfilled: true });
    if (!order.repeatable) tx.set(claimRef, { paid: true, sessionId: session.id, orderId: session.metadata.orderId });
    return 'credited';
  });
  if (result === 'refund') {
    if (typeof session.payment_intent !== 'string') fail('Missing payment intent for duplicate refund');
    await stripe.refunds.create({ payment_intent: session.payment_intent, reason: 'duplicate', metadata: { sessionId: session.id } }, { idempotencyKey: `duplicate_${session.id}` });
    await db.runTransaction(async tx => { await tx.get(receiptRef); tx.update(receiptRef, { refunded: true, refundPending: false }); });
    return 'refunded';
  }
  return result;
}

export async function claimShopRewards(db, uid, input, fields) {
  if (!validSession(input?.sessionId)) fail('invalid-argument');
  return db.runTransaction(async tx => {
    const receiptRef = db.doc(`stripeReceipts/${input.sessionId}`), saveRef = db.doc(`captainSaves/${uid}`), walletRef = db.doc(`players/${uid}`);
    const [receipt, saved, paid] = await Promise.all([tx.get(receiptRef), tx.get(saveRef), tx.get(walletRef)]);
    const r = receipt.data(); if (!r || r.uid !== uid) fail('permission-denied');
    if (r.refunded || r.refundPending) fail('failed-precondition');
    const record = saved.data(); if (!record) fail('failed-precondition');
    if (r.claimed || !r.rewards) return { ...record, gems: number(paid.data()?.gems), rewards: r.rewards || { gems:r.gems||0,gold:0,cosmetics:[] } };
    if (record.revision !== input.revision) fail('aborted');
    const state = normalizePremium(parseState(record));
    state.coins = Math.min(Number.MAX_SAFE_INTEGER, number(state.coins) + number(r.rewards.gold));
    state.ownedPremiumCosmetics = [...new Set([...state.ownedPremiumCosmetics, ...r.rewards.cosmetics.filter(id => Object.hasOwn(COSMETICS, id))])];
    const result = { snapshot: JSON.stringify(state), revision: record.revision + 1, gems: number(paid.data()?.gems), rewards: r.rewards };
    tx.update(saveRef, { snapshot: result.snapshot, revision: result.revision, updatedAt: fields.serverTimestamp() });
    tx.update(receiptRef, { claimed: true, claimedAt: fields.serverTimestamp() });
    tx.update(walletRef, { pendingBundles: (paid.data()?.pendingBundles || []).filter(id => id !== input.sessionId), updatedAt: fields.serverTimestamp() });
    return result;
  });
}

export function styleOwnership(state, token, add = false) {
  const [kind, key, value] = token.split(':');
  let target, id = key;
  if (kind === 'angler') { target = state.ownedAppearance ||= []; id = `${key}:${value}`; if (!add && state.appearance?.[key] === value) return true; }
  else if (kind === 'aquarium') { target = (state.aquarium ||= {}).ownedStyles ||= []; id = `${key}:${value}`; if (!add && (key === 'theme' ? state.aquarium.theme : state.aquarium.decor?.[key]) === value) return true; }
  else if (kind === 'boatSkin') target = state.ownedBoatSkins ||= ['default'];
  else if (kind === 'boatTrinket') target = state.ownedBoatTrinkets ||= ['none'];
  else if (kind === 'rodSkin') target = state.ownedRodSkins ||= ['classic'];
  else if (kind === 'petSkin') { if (!state.pets?.[key]) fail('failed-precondition'); target = (state.ownedPetSkins ||= {})[key] ||= ['default']; id = value; }
  if (!target) fail('invalid-argument');
  if (add && !target.includes(id)) target.push(id);
  return target.includes(id);
}

export async function purchaseStyles(db, uid, input, fields) {
  if (!validRequest(input?.requestId) || !Array.isArray(input.tokens) || !input.tokens.length || input.tokens.length > 8
    || input.tokens.some(token => !Object.hasOwn(COSMETIC_PRICES, token))) fail('invalid-argument');
  const tokens = [...new Set(input.tokens)].sort(), signature = hash(tokens);
  return db.runTransaction(async tx => {
    const saveRef = db.doc(`captainSaves/${uid}`), walletRef = db.doc(`players/${uid}`), receiptRef = db.doc(`premiumReceipts/${uid}_${input.requestId}`);
    const [saved, paid, receipt] = await Promise.all([tx.get(saveRef), tx.get(walletRef), tx.get(receiptRef)]);
    const record = saved.data(); if (!record) fail('failed-precondition');
    const wallet = paid.data() || {};
    if (receipt.exists) { if (receipt.data().signature !== signature) fail('invalid-argument'); return { ...record, gems: number(wallet.gems), cosmetics: wallet.cosmetics || [] }; }
    if (record.revision !== input.revision) fail('aborted');
    const state = parseState(record), owned = new Set(wallet.cosmetics || []);
    const cost = tokens.reduce((total, token) => total + (owned.has(token) || styleOwnership(state, token) ? 0 : COSMETIC_PRICES[token]), 0);
    const earned = number(state.gems), balance = earned + number(wallet.gems);
    if (balance < cost) fail('insufficient-gems', { needed: cost - balance, cost, balance });
    const earnedSpent = Math.min(earned, cost), gems = number(wallet.gems) - (cost - earnedSpent);
    state.gems = earned - earnedSpent;
    for (const token of tokens) { styleOwnership(state, token, true); owned.add(token); }
    const result = { snapshot: JSON.stringify(state), revision: record.revision + 1, gems, cosmetics: [...owned] };
    tx.update(saveRef, { snapshot: result.snapshot, revision: result.revision, updatedAt: fields.serverTimestamp() });
    tx.set(walletRef, { gems, cosmetics: result.cosmetics, updatedAt: fields.serverTimestamp() }, { merge: true });
    tx.create(receiptRef, { uid, signature, cost, createdAt: fields.serverTimestamp() });
    return result;
  });
}
