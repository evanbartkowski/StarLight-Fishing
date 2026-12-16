import {activeShopEvent} from './shared/ShopEvents.js';
import { createHash, randomInt } from 'node:crypto';
import { CATALOG_VERSION, COSMETICS, shopOffers, normalizePremium } from './shared/GemShopCatalog.js';
import { COSMETIC_PRICES } from './shared/CosmeticPrices.js';
import { COLLECTION_BY_ID, FIRST_PURCHASE_SET, DAWN_NAVIGATOR_PIECES, hasDawnNavigatorOwned, collectionGemPrice, dailyGiftStatus, pickDailyGiftSurprise, showcaseWindow } from './shared/CelestialCollections.js';
import { resolveCompanionAlias } from './shared/EmporiumCompanions.js';
import { CRATE_RANKS } from './shared/CrateData.js';
import { MONTHLY_GEM_PASS, monthlyGemPassStatus, applyMonthlyGemPassPurchase } from './shared/MonthlyGemPass.js';
import {ensureManagedProduct,managedProductSpec,MANAGED_PAYMENTS_API_VERSION} from './managedPayments.js';
import {readStripeEvent,markStripeEvent} from './stripeEvents.js';

const fail = (message, details = {}) => { throw Object.assign(new Error(message), details); };
const number = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const validRequest = id => /^[\w-]{8,80}$/.test(id || '');
const validSession = id => /^cs_[\w]{1,240}$/.test(id || '');
const parseState = saved => { try { const state = JSON.parse(saved?.snapshot); if (!state || typeof state !== 'object' || Array.isArray(state)) fail('failed-precondition'); return state; } catch { return fail('failed-precondition'); } };

export function checkoutDescription(order) {
  return order.isMonthlyPass
    ? `${MONTHLY_GEM_PASS.instantGems} Gems immediately + ${MONTHLY_GEM_PASS.dailyGems} Gems daily for ${MONTHLY_GEM_PASS.durationDays} days (${MONTHLY_GEM_PASS.totalGems} Gems total). One-time 30-day pass, no auto-renewal.`
    : `${order.rewards.gems} gems${order.rewards.gold ? `, ${order.rewards.gold.toLocaleString('en-US')} gold` : ''}${order.rewards.cosmetics.length ? ` and ${order.rewards.cosmetics.length} permanent cosmetic${order.rewards.cosmetics.length > 1 ? 's' : ''}` : ''}. One-time purchase.`;
}

function checkoutParameters(order, orderId) {
  const description = order.description || checkoutDescription(order);
  return {
    mode:'payment', ui_mode:order.managedPayments?'hosted':'hosted_page', origin_context:'web',
    ...(!order.managedPayments?{integration_identifier:'hosted_web_0001_mqtehbva'}:{}),
    client_reference_id:order.uid,
    ...(order.managedPayments ? {managed_payments:{enabled:true}} : {adaptive_pricing:{enabled:false},...(order.paymentMethodConfiguration ? {payment_method_configuration:order.paymentMethodConfiguration} : {}),...(order.taxEnabled ? {automatic_tax:{enabled:true}} : {})}),
    line_items:order.managedPayments ? [{quantity:1,price:order.stripePriceId}] : [{quantity:1, price_data:{currency:order.currency, unit_amount:order.amount,
      ...(order.taxEnabled ? {tax_behavior:order.taxBehavior} : {}),
      product_data:{name:`Starlight Fishing · ${order.name}`,
        ...(order.taxEnabled ? {tax_code:order.taxCode} : {}),
        description,
      },
    }}],
    metadata:{uid:order.uid, orderId, quoteHash:order.quoteHash, shopVersion:'1'},
    expires_at:Math.floor(order.expiresAt / 1000),
    success_url:`${order.origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url:`${order.origin}/?checkout=cancelled`,
  };
}

export async function readShop(db, uid, input = {}, now = Date.now(), createdAt = null) {
  let state = {}, wallet = {}, receipt = null, daily = {};
  if (uid) {
    if (input.sessionId && !validSession(input.sessionId)) fail('invalid-argument');
    const reads = [db.doc(`captainSaves/${uid}`).get(), db.doc(`players/${uid}`).get(), db.doc(`gemShopDaily/${uid}`).get()];
    if (input.sessionId) reads.push(db.doc(`stripeReceipts/${input.sessionId}`).get());
    const [saved, paid, dailyDoc, receiptDoc] = await Promise.all(reads);
    state = saved.exists ? parseState(saved.data()) : {}; wallet = paid.data() || {};
    daily = dailyDoc.data() || {};
    if (input.sessionId) {
      if (!receiptDoc?.exists) fail('not-found');
      const r = receiptDoc.data(); if (r.uid !== uid) fail('permission-denied');
      receipt = { sessionId: input.sessionId, name: r.name || 'Gem purchase', rewards: r.rewards || { gems: r.gems || 0, gold: 0, cosmetics: [] }, claimed: !r.rewards || !!r.claimed, refunded: !!r.refunded, refundPending:!!r.refundPending, refundStatus:r.refundStatus||null, deliveryBlocked:!!r.deliveryBlocked, refundReason:r.refundReason||null, firstPurchaseBonus:!!r.firstPurchaseBonus,isMonthlyPass:!!r.isMonthlyPass };
    }
  } else if (input.sessionId) fail('unauthenticated');
  const resolvedCreatedAt = typeof createdAt?.then === 'function' ? await createdAt : createdAt;
  const offers=shopOffers(state,now,{owned:wallet.bundleProducts||[],cosmetics:wallet.cosmetics||[],createdAt:resolvedCreatedAt,gemPass:wallet.gemPass||null})
    .filter(offer=>offer.pieceSlot!=='familiar'&&(!offer.isMonthlyPass||input.catalogVersion>=6)&&(!offer.collectionId||(input.catalogVersion>=2&&(!COLLECTION_BY_ID[offer.collectionId]?.moments||input.catalogVersion>=3)&&(!COLLECTION_BY_ID[offer.collectionId]?.signature||input.catalogVersion>=4)&&(!COLLECTION_BY_ID[offer.collectionId]?.companionCollection||input.catalogVersion>=5))))
    .map(offer=>({...offer,quoteId:hash([offer.offerId,offer.amount,offer.rewards])}));
  return { serverNow: now, catalogVersion: CATALOG_VERSION,event:activeShopEvent(now), offers, pending: wallet.pendingBundles || [], receipt,
    showcase:{...showcaseWindow(now),collections:showcaseWindow(now).collections.filter(id=>!COLLECTION_BY_ID[id].signature||input.catalogVersion>=4)},dailyGift:dailyGiftStatus(daily,now),gemPass:monthlyGemPassStatus(wallet.gemPass||{},now),firstPurchaseEligible:!wallet.firstPurchaseBonused,dawnNavigatorOwned:hasDawnNavigatorOwned(state,wallet.cosmetics||[],wallet),dawnNavigatorClaimed:wallet.dawnNavigatorClaimed===true||state.dawnNavigatorClaimed===true };
}

// Reserve before contacting Stripe. A lost response reuses identical session parameters.
export async function createShopCheckout(db, stripe, uid, input, env, fields, now = Date.now(), createdAt = null) {
  if (!uid) fail('unauthenticated');
  if (!validRequest(input?.requestId) || typeof input.offerId !== 'string' || input.offerId.length > 100) fail('invalid-argument');
  let origin; try { origin = new URL(env.APP_URL || 'https://starlightfishing.com'); } catch { fail('failed-precondition'); }
  if (origin.protocol !== 'https:' || origin.username || origin.password) fail('failed-precondition');
  const managedPayments = env.STRIPE_MANAGED_PAYMENTS_ENABLED === 'true';
  if (managedPayments && (!/^acct_[a-zA-Z0-9]+$/.test(env.STRIPE_ACCOUNT_ID || '') || !['live','test'].includes(env.STRIPE_MODE)
    || !/^txcd_[0-9]+$/.test(env.STRIPE_TAX_CODE || '') || !['exclusive','inclusive'].includes(env.STRIPE_TAX_BEHAVIOR))) fail('failed-precondition');
  const taxEnabled = !managedPayments && env.STRIPE_TAX_ENABLED === 'true';
  if (taxEnabled) {
    if (!/^txcd_[0-9]+$/.test(env.STRIPE_TAX_CODE || '') || !['exclusive','inclusive'].includes(env.STRIPE_TAX_BEHAVIOR)) fail('failed-precondition');
    const [settings, registrations] = await Promise.all([stripe.tax.settings.retrieve(), stripe.tax.registrations.list({status:'active',limit:1})]);
    if (settings.status !== 'active' || !registrations.data.some(r => r.status === 'active')) fail('failed-precondition');
  }
  const orderId = `${uid}_${input.requestId}`, orderRef = db.doc(`gemShopOrders/${orderId}`);
  let order = await db.runTransaction(async tx => {
    const [existing, saved, wallet, rate] = await Promise.all([tx.get(orderRef), tx.get(db.doc(`captainSaves/${uid}`)), tx.get(db.doc(`players/${uid}`)), tx.get(db.doc(`gemShopLimits/${uid}`))]);
    if (existing.exists) {
      const prior = existing.data();
      if (prior.offerId !== input.offerId) fail('invalid-argument');
      if ((prior.fulfilled || prior.refunded) && prior.url && prior.sessionId) return prior;
      if (prior.voided || prior.refunded || ['expired', 'failed'].includes(prior.paymentStatus)) fail('failed-precondition');
      if(input.quoteId&&prior.quoteId!==input.quoteId)fail('aborted');
      if (prior.expiresAt <= now) fail('failed-precondition');
      return prior;
    }
    const state = parseState(saved.data());
    const offer = shopOffers(state, now, { owned: wallet.data()?.bundleProducts || [], cosmetics:wallet.data()?.cosmetics||[], createdAt, gemPass: wallet.data()?.gemPass || null }).find(o => o.offerId === input.offerId);
    if (!offer || offer.pieceSlot === 'familiar') fail('invalid-argument');
    if (!offer.eligible || offer.owned) fail('failed-precondition');
    const quoteId=hash([offer.offerId,offer.amount,offer.rewards]);
    if((offer.collectionId&&!input.quoteId)||(input.quoteId&&input.quoteId!==quoteId))fail('aborted');
    const claimRef = db.doc(`gemShopClaims/${uid}_${offer.productId}`), claim = !offer.repeatable ? await tx.get(claimRef) : null;
    if (claim?.exists && (claim.data().paid || claim.data().until > now)) fail('already-exists');
    const limit = rate.data() || { start: now, count: 0 };
    const count = now - limit.start < 3600000 ? limit.count : 0;
    if (count >= 12) fail('resource-exhausted');
    const expiresAt = Math.floor(now / 1000) * 1000 + 31 * 60000;
    const quote = { uid, offerId: offer.offerId, productId: offer.productId, name: offer.name, description:checkoutDescription(offer), amount: offer.amount, currency: 'usd', rewards: offer.rewards, repeatable: offer.repeatable, isMonthlyPass: !!offer.isMonthlyPass, catalogVersion: CATALOG_VERSION, expiresAt, origin: origin.origin, quoteId, paymentMethodConfiguration:managedPayments?null:env.STRIPE_PAYMENT_METHOD_CONFIGURATION||null,
      managedPayments,stripeAccountId:managedPayments?env.STRIPE_ACCOUNT_ID:null,stripeMode:managedPayments?env.STRIPE_MODE:null,stripeApiVersion:managedPayments?MANAGED_PAYMENTS_API_VERSION:null,
      taxEnabled, taxCode:taxEnabled||managedPayments?env.STRIPE_TAX_CODE:null, taxBehavior:taxEnabled||managedPayments?env.STRIPE_TAX_BEHAVIOR:null, firstPurchaseBonus:!wallet.data()?.firstPurchaseBonused };
    const spec = managedPayments ? managedProductSpec(quote) : null;
    const productSnap = spec ? await tx.get(db.doc(`stripeProducts/${spec.key}`)) : null;
    const readyProduct = productSnap?.exists && productSnap.data().status === 'ready' && productSnap.data().parameters?.id === spec.parameters.id && /^price_[\w]+$/.test(productSnap.data().priceId || '') && productSnap.data().productId ? productSnap.data() : null;
    const result = { ...quote, quoteHash: hash(quote), createdAt: fields.serverTimestamp(), ...(readyProduct ? { stripeProductId: readyProduct.productId, stripePriceId: readyProduct.priceId } : {}) };
    result.stripeParameters = !managedPayments || readyProduct ? checkoutParameters(result, orderId) : null;
    tx.create(orderRef, result);
    tx.set(db.doc(`gemShopLimits/${uid}`), { start: count ? limit.start : now, count: count + 1 });
    if (!offer.repeatable) tx.set(claimRef, { orderId, until: expiresAt, paid: false });
    return result;
  });
  if (order.url && order.sessionId) return { url: order.url, sessionId: order.sessionId };
  if (order.managedPayments && !order.stripeParameters) {
    const product = await ensureManagedProduct(db,stripe,order,fields);
    order = await db.runTransaction(async tx => {
      const current = (await tx.get(orderRef)).data();
      if (current?.quoteHash !== order.quoteHash) fail('aborted');
      if (current.stripeParameters) return current;
      const update = {stripeProductId:product.productId,stripePriceId:product.priceId};
      update.stripeParameters = checkoutParameters({...current,...update},orderId);
      tx.update(orderRef,update);
      return {...current,...update};
    });
    if (order.url && order.sessionId) return {url:order.url,sessionId:order.sessionId};
  }
  let session;
  try { session = await stripe.checkout.sessions.create(order.stripeParameters || checkoutParameters(order, orderId), { idempotencyKey: `gemshop_${orderId}`, ...(order.stripeApiVersion?{apiVersion:order.stripeApiVersion}:{}) });
  } catch (error) {
    // Retry identical parameters first: Stripe may already have created the session.
    // Only an explicit expiry rejection establishes that this attempt cannot charge.
    if (error.type !== 'StripeInvalidRequestError' || error.param !== 'expires_at' || order.expiresAt - now >= 30 * 60000) throw error;
    await db.runTransaction(async tx => {
      const current = await tx.get(orderRef);
      const claimRef = db.doc(`gemShopClaims/${uid}_${order.productId}`), claim = await tx.get(claimRef);
      if (current.data()?.sessionId || current.data()?.fulfilled) fail('aborted');
      tx.update(orderRef, { voided: true, checkoutExpired: true });
      if (claim.exists && !claim.data().paid && claim.data().orderId === orderId) tx.update(claimRef, { until: 0 });
    });
    fail('failed-precondition');
  }
  if (!validSession(session.id) || !session.url?.startsWith('https://checkout.stripe.com/')) fail('internal');
  await db.runTransaction(async tx => {
    const current = await tx.get(orderRef); if (current.data()?.quoteHash !== order.quoteHash) fail('aborted');
    tx.update(orderRef, { url: session.url, sessionId: session.id });
    tx.set(db.doc(`gemCheckouts/${session.id}`), { uid, orderId, version: 1 });
  });
  return { url: session.url, sessionId: session.id };
}

export async function fulfillShopCheckout(db, stripe, session, eventId, fields, now = Date.now()) {
  if (session.mode !== 'payment' || session.payment_status !== 'paid') return 'unpaid';
  if (!validSession(session.id) || !/^[\w-]{1,210}$/.test(session.metadata?.orderId || '')) fail('invalid-argument');
  const receiptRef = db.doc(`stripeReceipts/${session.id}`);
  const result = await db.runTransaction(async tx => {
    const orderRef = db.doc(`gemShopOrders/${session.metadata.orderId}`);
    const [receipt, saved] = await Promise.all([tx.get(receiptRef), tx.get(orderRef)]);
    const event = await readStripeEvent(tx,db,eventId,session.id);
    if (receipt.exists) {
      const result = !receipt.data().refunded && (receipt.data().refundPending || receipt.data().deliveryBlocked) ? 'refund' : 'duplicate';
      markStripeEvent(tx,event,result,fields);return result;
    }
    const order = saved.data();
    const tax = session.total_details?.amount_tax;
    const taxMatches = !order?.taxEnabled || (session.automatic_tax?.enabled === true && session.automatic_tax?.status === 'complete'
      && Number.isSafeInteger(tax) && tax >= 0 && session.total_details.amount_discount === 0 && session.total_details.amount_shipping === 0
      && (order.taxBehavior === 'inclusive' ? session.amount_total === order.amount && tax <= order.amount : session.amount_subtotal === order.amount && session.amount_total === order.amount + tax));
    const item = session.line_items?.data?.[0], price = item?.price;
    const managedMatches = !order?.managedPayments || (session.managed_payments?.enabled === true && session.livemode === (order.stripeMode === 'live') && session.status === 'complete'
      && session.line_items?.data?.length === 1 && !session.line_items.has_more && item.quantity === 1 && price?.id === order.stripePriceId
      && (typeof price.product === 'string' ? price.product : price.product?.id) === order.stripeProductId && price.unit_amount === order.amount && price.currency === order.currency
      && Number.isSafeInteger(tax) && tax >= 0 && session.total_details.amount_discount === 0 && session.total_details.amount_shipping === 0
      && (order.taxBehavior === 'inclusive' ? session.amount_total === order.amount && tax <= order.amount : session.amount_subtotal === order.amount && session.amount_total === order.amount + tax));
    if (!order || session.client_reference_id !== order.uid || session.metadata.uid !== order.uid || session.metadata.quoteHash !== order.quoteHash
      || !taxMatches || !managedMatches || (!order.taxEnabled && !order.managedPayments && session.amount_total !== order.amount) || session.currency !== order.currency || (order.sessionId && order.sessionId !== session.id)) fail('Checkout does not match order');
    const walletRef = db.doc(`players/${order.uid}`), claimRef = db.doc(`gemShopClaims/${order.uid}_${order.productId}`);
    const [paid, claim] = await Promise.all([tx.get(walletRef), tx.get(claimRef)]);
    const wallet = paid.data() || {};
    const ownershipChanged=order.rewards.cosmetics.some(id=>(wallet.cosmetics||[]).includes(`premium:${id}`));
    if ((!order.repeatable && claim.data()?.paid && claim.data().sessionId !== session.id)||ownershipChanged) {
      if (typeof session.payment_intent !== 'string') fail('Missing payment intent for duplicate refund');
      tx.create(receiptRef, { uid: order.uid, deliveryBlocked:true, refundPending: true, refunded:false, paymentIntentId:session.payment_intent, amount:session.amount_total, currency:order.currency, refundReason:ownershipChanged?'ownership-changed':'duplicate',orderId:session.metadata.orderId,productId:order.productId,name: order.name, rewards: { gems: 0, gold: 0, cosmetics: [] } });
      tx.update(orderRef, { voided:true });
      markStripeEvent(tx,event,'refund',fields);
      return 'refund';
    }
    const firstPurchaseBonus=order.firstPurchaseBonus===true&&!wallet.firstPurchaseBonused&&!wallet.dawnNavigatorClaimed;
    const rewards={...order.rewards,cosmetics:[...new Set([...order.rewards.cosmetics,...(firstPurchaseBonus?Object.values(COLLECTION_BY_ID[FIRST_PURCHASE_SET].pieces):[])])]};
    const cosmetics = [...new Set([...(wallet.cosmetics || []), ...rewards.cosmetics.map(id => `premium:${id}`)])];
    const pending = [...new Set([...(wallet.pendingBundles || []), ...(!order.repeatable ? [session.id] : [])])];
    const isPass = order.isMonthlyPass === true || order.productId === MONTHLY_GEM_PASS.id;
    const walletUpdate = {
      gems: number(wallet.gems) + rewards.gems,
      cosmetics,
      pendingBundles: pending,
      firstPurchaseBonused: wallet.firstPurchaseBonused === true || firstPurchaseBonus,
      bundleProducts: [...new Set([...(wallet.bundleProducts || []), ...(!order.repeatable ? [order.productId] : [])])],
      updatedAt: fields.serverTimestamp(),
    };
    if (isPass) {
      walletUpdate.gemPass = applyMonthlyGemPassPurchase(wallet.gemPass || {}, now);
    }
    tx.set(walletRef, walletUpdate, { merge: true });
    tx.create(receiptRef, { uid: order.uid, eventId, orderId:session.metadata.orderId, paymentIntentId:session.payment_intent, amount:session.amount_total, amountTax:tax||0, currency:order.currency,
      managedPayments:!!order.managedPayments,presentmentAmount:session.presentment_details?.presentment_amount??session.amount_total,presentmentCurrency:session.presentment_details?.presentment_currency||session.currency,
      name: order.name, rewards, firstPurchaseBonus, isMonthlyPass: isPass, gems: rewards.gems, claimed: order.repeatable, creditedAt: fields.serverTimestamp() });
    tx.update(orderRef, { fulfilled: true, sessionId:session.id });
    if (!order.repeatable) tx.set(claimRef, { paid: true, sessionId: session.id, orderId: session.metadata.orderId });
    markStripeEvent(tx,event,'credited',fields);
    return 'credited';
  });
  if (result === 'refund') {
    const receipt = (await receiptRef.get()).data();
    const refund = receipt.refundId ? await stripe.refunds.retrieve(receipt.refundId)
      : await stripe.refunds.create({ payment_intent: receipt.paymentIntentId, amount:receipt.amount, reason: 'duplicate', metadata: { sessionId: session.id } }, { idempotencyKey: `duplicate_${session.id}` });
    if (refund.metadata?.sessionId !== session.id) fail('Refund does not match receipt');
    return reconcileShopRefund(db, refund, fields, eventId, session.id);
  }
  return result;
}

// Callers retrieve the current Refund from Stripe; the event payload may be stale.
export async function reconcileShopRefund(db, refund, fields, eventId = null, eventObjectId = refund.id) {
  const sessionId = refund.metadata?.sessionId;
  if (!sessionId) return db.runTransaction(async tx => {
    const event = await readStripeEvent(tx,db,eventId,eventObjectId);
    markStripeEvent(tx,event,'unmanaged-refund',fields);
    return 'unmanaged-refund';
  });
  if (!validSession(sessionId) || !/^re_[\w]+$/.test(refund.id || '') || !['pending', 'requires_action', 'succeeded', 'failed', 'canceled'].includes(refund.status)) fail('Invalid refund');
  return db.runTransaction(async tx => {
    const receiptRef = db.doc(`stripeReceipts/${sessionId}`), receipt = await tx.get(receiptRef), r = receipt.data();
    const event = await readStripeEvent(tx,db,eventId,eventObjectId);
    const finish = result => {markStripeEvent(tx,event,result,fields);return result;};
    if (!r) fail('Missing refund receipt');
    if (!r.deliveryBlocked && !r.refundPending) return finish('unmanaged-refund');
    if ((r.refundId && r.refundId !== refund.id) || r.paymentIntentId !== refund.payment_intent || r.amount !== refund.amount || r.currency !== refund.currency) fail('Refund does not match receipt');
    if (r.refunded) return finish('refunded');
    if (['failed','canceled'].includes(r.refundStatus) && ['pending','requires_action'].includes(refund.status)) return finish('refund-failed');
    const succeeded = refund.status === 'succeeded', pending = ['pending', 'requires_action'].includes(refund.status);
    const claimRef = r.orderId && r.productId ? db.doc(`gemShopClaims/${r.uid}_${r.productId}`) : null;
    const claim = claimRef ? await tx.get(claimRef) : null;
    if (succeeded && claim?.exists && !claim.data().paid && claim.data().orderId === r.orderId) tx.update(claimRef, { until:0 });
    if (r.orderId) tx.update(db.doc(`gemShopOrders/${r.orderId}`), { voided:true, refunded:succeeded, refundStatus:refund.status });
    tx.update(receiptRef, { refundId:refund.id, refundStatus:refund.status, refunded:succeeded, refundPending:pending, deliveryBlocked:true, refundNeedsAttention:!succeeded && refund.status !== 'pending', refundFailureReason:refund.failure_reason||null, refundEventId:eventId, refundUpdatedAt:fields.serverTimestamp() });
    return finish(succeeded ? 'refunded' : pending ? 'refund-pending' : 'refund-failed');
  });
}

// Free gifts share no Stripe dependency. Both the UTC day and the growing keepsake
// collection are private server state; a durable receipt also spans midnight retries.
export async function claimDailyShopGift(db, uid, input, fields, now = Date.now(), options = {}) {
  if (!uid) fail('unauthenticated');
  if (!validRequest(input?.requestId)) fail('invalid-argument');
  const roll = Number.isFinite(options?.roll) ? options.roll : randomInt(10000) / 10000;
  return db.runTransaction(async tx => {
    const walletRef = db.doc(`players/${uid}`), dailyRef = db.doc(`gemShopDaily/${uid}`), receiptRef = db.doc(`gemShopGiftReceipts/${uid}_${input.requestId}`), saveRef = db.doc(`captainSaves/${uid}`);
    const [paid, saved, receipt, saveSnap] = await Promise.all([tx.get(walletRef), tx.get(dailyRef), tx.get(receiptRef), tx.get(saveRef)]);
    const wallet = paid.data() || {}, daily = saved.data() || {}, status = dailyGiftStatus(daily, now);
    const saveRecord = saveSnap?.exists ? saveSnap.data() : null;
    if (receipt.exists) return { granted: false, duplicate: true, gems: number(wallet.gems), cosmetics: wallet.cosmetics || [], rewards: receipt.data().rewards, dailyGift: status, serverNow: now, ...(saveRecord ? { snapshot: saveRecord.snapshot, revision: saveRecord.revision } : {}) };
    if (!status.available) return { granted: false, gems: number(wallet.gems), cosmetics: wallet.cosmetics || [], rewards: { gems: 0, gold: 0, cosmetics: [], crates: [], buff: null }, dailyGift: status, serverNow: now };

    const base = status.rewards;
    const state = saveRecord && typeof saveRecord.snapshot === 'string' ? (() => { try { const parsed = JSON.parse(saveRecord.snapshot); return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null; } catch { return null; } })() : null;
    const surprise = !base.cosmetics.length ? pickDailyGiftSurprise({ level: state?.level || 1, roll }) : null;
    const rewards = {
      gems: base.gems,
      gold: surprise?.gold || 0,
      cosmetics: [...base.cosmetics],
      crates: surprise?.crateRank ? [surprise.crateRank] : [],
      buff: surprise?.buffId ? { id: surprise.buffId, name: surprise.name, durationMs: surprise.durationMs || 240000 } : null,
      surpriseName: surprise?.name || null,
    };

    const cosmetics = [...new Set([...(wallet.cosmetics || []), ...rewards.cosmetics.map(id => `premium:${id}`)])];
    const gems = number(wallet.gems) + rewards.gems;
    const next = { day: status.day, count: status.claimCount + 1, updatedAt: fields.serverTimestamp() };
    tx.set(walletRef, { gems, cosmetics, updatedAt: fields.serverTimestamp() }, { merge: true });
    tx.set(dailyRef, next);
    tx.create(receiptRef, { uid, day: status.day, rewards, claimedAt: fields.serverTimestamp() });

    let nextSave = null;
    if (state && (rewards.gold > 0 || rewards.crates.length || rewards.buff)) {
      if (rewards.gold > 0) {
        state.coins = Math.min(Number.MAX_SAFE_INTEGER, number(state.coins) + rewards.gold);
        state.stats ||= {};
        state.stats.totalGoldEarned = Math.min(Number.MAX_SAFE_INTEGER, number(state.stats.totalGoldEarned) + rewards.gold);
      }
      if (rewards.buff) {
        state.buffs ||= {};
        state.buffs[rewards.buff.id] = Math.max(number(state.buffs[rewards.buff.id]), now) + rewards.buff.durationMs;
      }
      if (rewards.crates.length) {
        const rank = rewards.crates[0];
        const crateCfg = CRATE_RANKS.find(c => c.rank === rank) || CRATE_RANKS[0];
        state.inventory ||= [];
        state.inventory.push({
          instanceId: `daily_gift_${status.day}_${rank}`,
          id: crateCfg.id,
          name: crateCfg.name,
          type: 'trinket',
          category: 'crate',
          isCrate: true,
          crateRank: crateCfg.rank,
          rarity: crateCfg.rarity,
          value: 0,
          unboxed: false,
          icon: crateCfg.icon,
          caughtAt: now,
        });
      }
      const snapshot = JSON.stringify(state);
      const revision = (Number.isSafeInteger(saveRecord.revision) ? saveRecord.revision : 0) + 1;
      tx.update(saveRef, { snapshot, revision, updatedAt: fields.serverTimestamp() });
      nextSave = { snapshot, revision };
    }

    return { granted: true, gems, cosmetics, rewards, dailyGift: dailyGiftStatus(next, now), serverNow: now, ...(nextSave || {}) };
  });
}

// Monthly Gem Pass daily claim: strictly once per UTC day while active, replay-safe via durable receipt.
export async function claimMonthlyGemPass(db, uid, input, fields, now = Date.now()) {
  if (!uid) fail('unauthenticated');
  if (!validRequest(input?.requestId)) fail('invalid-argument');
  return db.runTransaction(async tx => {
    const walletRef = db.doc(`players/${uid}`);
    const receiptRef = db.doc(`gemPassClaimReceipts/${uid}_${input.requestId}`);
    const [paid, receipt] = await Promise.all([tx.get(walletRef), tx.get(receiptRef)]);
    const wallet = paid.data() || {};
    const status = monthlyGemPassStatus(wallet.gemPass || {}, now);
    if (receipt.exists) {
      return {
        granted: false,
        duplicate: true,
        gems: number(wallet.gems),
        rewards: receipt.data().rewards || { gems: MONTHLY_GEM_PASS.dailyGems },
        gemPass: status,
        serverNow: now,
      };
    }
    if (!status.active) {
      fail('failed-precondition');
    }
    if (!status.canClaimToday) {
      return {
        granted: false,
        duplicate: false,
        gems: number(wallet.gems),
        rewards: { gems: 0 },
        gemPass: status,
        serverNow: now,
      };
    }
    const award = MONTHLY_GEM_PASS.dailyGems;
    const nextGems = number(wallet.gems) + award;
    const nextPass = {
      ...(wallet.gemPass || {}),
      lastClaimDay: status.today,
      totalClaimedDays: status.totalClaimedDays + 1,
      totalGemsEarned: status.totalGemsEarned + award,
      updatedAt: fields.serverTimestamp(),
    };
    const rewards = { gems: award };
    tx.set(walletRef, { gems: nextGems, gemPass: nextPass, updatedAt: fields.serverTimestamp() }, { merge: true });
    tx.create(receiptRef, { uid, day: status.today, rewards, claimedAt: fields.serverTimestamp() });
    return {
      granted: true,
      duplicate: false,
      gems: nextGems,
      rewards,
      gemPass: monthlyGemPassStatus(nextPass, now),
      serverNow: now,
    };
  });
}

export async function claimShopRewards(db, uid, input, fields) {
  if (!validSession(input?.sessionId)) fail('invalid-argument');
  return db.runTransaction(async tx => {
    const receiptRef = db.doc(`stripeReceipts/${input.sessionId}`), saveRef = db.doc(`captainSaves/${uid}`), walletRef = db.doc(`players/${uid}`);
    const [receipt, saved, paid] = await Promise.all([tx.get(receiptRef), tx.get(saveRef), tx.get(walletRef)]);
    const r = receipt.data(); if (!r || r.uid !== uid) fail('permission-denied');
    if (r.refunded || r.refundPending || r.deliveryBlocked || (r.disputeStatus && !['won', 'warning_closed'].includes(r.disputeStatus))) fail('failed-precondition');
    const record = saved.data(); if (!record) fail('failed-precondition');
    if (r.claimed || !r.rewards) return { snapshot: record.snapshot, revision: record.revision, gems: number(paid.data()?.gems), rewards: r.rewards || { gems:r.gems||0,gold:0,cosmetics:[] }, firstPurchaseBonus:!!r.firstPurchaseBonus, isMonthlyPass:!!r.isMonthlyPass };
    if (record.revision !== input.revision) fail('aborted');
    const state = normalizePremium(parseState(record));
    state.coins = Math.min(Number.MAX_SAFE_INTEGER, number(state.coins) + number(r.rewards.gold));
    state.ownedPremiumCosmetics = [...new Set([...state.ownedPremiumCosmetics, ...r.rewards.cosmetics.map(resolveCompanionAlias).filter(id => Object.hasOwn(COSMETICS, id))])];
    const result = { snapshot: JSON.stringify(state), revision: record.revision + 1, gems: number(paid.data()?.gems), rewards: r.rewards,firstPurchaseBonus:!!r.firstPurchaseBonus,isMonthlyPass:!!r.isMonthlyPass };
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

export async function purchaseCompanionBundleWithGems(db, uid, input, fields) {
  if (!uid) fail('unauthenticated');
  const collection = typeof input?.collectionId === 'string' && Object.hasOwn(COLLECTION_BY_ID, input.collectionId) ? COLLECTION_BY_ID[input.collectionId] : null;
  if (!collection?.companionCollection || !validRequest(input?.requestId)) fail('invalid-argument');
  return db.runTransaction(async tx => {
    const saveRef = db.doc(`captainSaves/${uid}`), walletRef = db.doc(`players/${uid}`), receiptRef = db.doc(`premiumReceipts/${uid}_${input.requestId}`);
    const [saved, paid, receipt] = await Promise.all([tx.get(saveRef), tx.get(walletRef), tx.get(receiptRef)]);
    const record = saved.data(); if (!record) fail('failed-precondition');
    const wallet = paid.data() || {};
    if (receipt.exists) {
      if (receipt.data().collectionId !== collection.id) fail('invalid-argument');
      return { snapshot: record.snapshot, revision: record.revision, gems: number(wallet.gems), cosmetics: wallet.cosmetics || [], rewards: receipt.data().rewards, collectionId: collection.id };
    }
    if (record.revision !== input.revision) fail('aborted');
    const state = normalizePremium(parseState(record));
    const effectiveOwned = [...new Set([...(wallet.cosmetics || []), ...state.ownedPremiumCosmetics.map(id => `premium:${id}`)])];
    const pricing = collectionGemPrice(collection, effectiveOwned);
    const newItems = pricing.newItems.filter(id => Object.hasOwn(COSMETICS, id));
    const cost = pricing.gemTotal;
    if (!newItems.length || cost <= 0) fail('failed-precondition');
    const earned = number(state.gems), paidGems = number(wallet.gems), balance = earned + paidGems;
    if (balance < cost) fail('insufficient-gems', { needed: cost - balance, cost, balance });
    const earnedSpent = Math.min(earned, cost);
    const nextPaidGems = paidGems - (cost - earnedSpent);
    state.gems = earned - earnedSpent;
    state.ownedPremiumCosmetics = [...new Set([...state.ownedPremiumCosmetics, ...newItems])];
    normalizePremium(state);
    const nextWalletCosmetics = [...new Set([...(wallet.cosmetics || []), ...newItems.map(id => `premium:${id}`)])];
    const nextBundleProducts = [...new Set([...(wallet.bundleProducts || []), collection.id])];
    const rewards = { gems: 0, gold: 0, cosmetics: newItems };
    const result = { snapshot: JSON.stringify(state), revision: record.revision + 1, gems: nextPaidGems, cosmetics: nextWalletCosmetics, rewards, collectionId: collection.id };
    tx.update(saveRef, { snapshot: result.snapshot, revision: result.revision, updatedAt: fields.serverTimestamp() });
    tx.set(walletRef, { gems: nextPaidGems, cosmetics: nextWalletCosmetics, bundleProducts: nextBundleProducts, updatedAt: fields.serverTimestamp() }, { merge: true });
    tx.create(receiptRef, { uid, kind: 'companion-bundle-gems', collectionId: collection.id, cost, rewards, createdAt: fields.serverTimestamp() });
    return result;
  });
}

export async function claimDawnNavigatorCollection(db, uid, input, fields) {
  if (!uid) fail('unauthenticated');
  if (!validRequest(input?.requestId)) fail('invalid-argument');
  return db.runTransaction(async tx => {
    const saveRef = db.doc(`captainSaves/${uid}`), walletRef = db.doc(`players/${uid}`), claimRef = db.doc(`gemShopClaims/${uid}_${FIRST_PURCHASE_SET}`), receiptRef = db.doc(`premiumReceipts/${uid}_${input.requestId}`);
    const [saved, paid, claimSnap, receipt] = await Promise.all([tx.get(saveRef), tx.get(walletRef), tx.get(claimRef), tx.get(receiptRef)]);
    const record = saved.data();
    if (!record) fail('failed-precondition');
    const wallet = paid.data() || {};
    if (receipt.exists) {
      if (receipt.data().collectionId !== FIRST_PURCHASE_SET) fail('invalid-argument');
      return { snapshot: record.snapshot, revision: record.revision, granted: false, duplicate: true, gems: number(wallet.gems), cosmetics: wallet.cosmetics || [], rewards: receipt.data().rewards, collectionId: FIRST_PURCHASE_SET, dawnNavigatorOwned: true, dawnNavigatorClaimed: true };
    }
    const state = normalizePremium(parseState(record));
    if ((claimSnap.exists && claimSnap.data()?.paid) || hasDawnNavigatorOwned(state, wallet.cosmetics || [], wallet)) {
      return { snapshot: record.snapshot, revision: record.revision, granted: false, duplicate: true, gems: number(wallet.gems), cosmetics: wallet.cosmetics || [], rewards: { gems: 0, gold: 0, cosmetics: [] }, collectionId: FIRST_PURCHASE_SET, dawnNavigatorOwned: true, dawnNavigatorClaimed: true };
    }
    if (record.revision !== input.revision) fail('aborted');
    const newItems = DAWN_NAVIGATOR_PIECES.filter(id => !state.ownedPremiumCosmetics.includes(id));
    state.ownedPremiumCosmetics = [...new Set([...state.ownedPremiumCosmetics, ...DAWN_NAVIGATOR_PIECES])];
    state.dawnNavigatorClaimed = true;
    normalizePremium(state);
    const nextWalletCosmetics = [...new Set([...(wallet.cosmetics || []), ...DAWN_NAVIGATOR_PIECES.map(id => `premium:${id}`)])];
    const nextBundleProducts = [...new Set([...(wallet.bundleProducts || []), FIRST_PURCHASE_SET])];
    const rewards = { gems: 0, gold: 0, cosmetics: newItems.length ? newItems : [...DAWN_NAVIGATOR_PIECES] };
    const result = { snapshot: JSON.stringify(state), revision: record.revision + 1, gems: number(wallet.gems), cosmetics: nextWalletCosmetics, dawnNavigatorOwned: true, dawnNavigatorClaimed: true, granted: true, duplicate: false, rewards, collectionId: FIRST_PURCHASE_SET };
    tx.update(saveRef, { snapshot: result.snapshot, revision: result.revision, updatedAt: fields.serverTimestamp() });
    tx.set(walletRef, { cosmetics: nextWalletCosmetics, bundleProducts: nextBundleProducts, dawnNavigatorClaimed: true, updatedAt: fields.serverTimestamp() }, { merge: true });
    tx.set(claimRef, { paid: true, claimed: true, free: true, collectionId: FIRST_PURCHASE_SET, claimedAt: fields.serverTimestamp() });
    tx.create(receiptRef, { uid, kind: 'free-collection-claim', collectionId: FIRST_PURCHASE_SET, rewards, createdAt: fields.serverTimestamp() });
    return result;
  });
}

export async function purchaseStyles(db, uid, input, fields) {
  if (input?.claimCollection === FIRST_PURCHASE_SET) return claimDawnNavigatorCollection(db, uid, input, fields);
  if (input?.collectionId) return purchaseCompanionBundleWithGems(db, uid, input, fields);
  if (!validRequest(input?.requestId) || !Array.isArray(input.tokens) || !input.tokens.length || input.tokens.length > 8
    || input.tokens.some(token => !Object.hasOwn(COSMETIC_PRICES, token))) fail('invalid-argument');
  const tokens = [...new Set(input.tokens)].sort(), signature = hash(tokens);
  return db.runTransaction(async tx => {
    const saveRef = db.doc(`captainSaves/${uid}`), walletRef = db.doc(`players/${uid}`), receiptRef = db.doc(`premiumReceipts/${uid}_${input.requestId}`);
    const [saved, paid, receipt] = await Promise.all([tx.get(saveRef), tx.get(walletRef), tx.get(receiptRef)]);
    const record = saved.data(); if (!record) fail('failed-precondition');
    const wallet = paid.data() || {};
    if (receipt.exists) { if (receipt.data().signature !== signature) fail('invalid-argument'); return { snapshot: record.snapshot, revision: record.revision, gems: number(wallet.gems), cosmetics: wallet.cosmetics || [] }; }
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
