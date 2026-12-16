import { reconcileShopRefund } from './gemShop.js';
import {readStripeEvent,markStripeEvent} from './stripeEvents.js';
import {reconcilePaymentSession,recordChargeState} from './paymentOperations.js';

export const checkoutAvailable = env => env.GEM_SHOP_CHECKOUT_ENABLED === 'true'
  && /^txcd_[0-9]+$/.test(env.STRIPE_TAX_CODE || '') && ['exclusive', 'inclusive'].includes(env.STRIPE_TAX_BEHAVIOR)
  && (env.STRIPE_MANAGED_PAYMENTS_ENABLED === 'true'
    ? /^acct_[a-zA-Z0-9]+$/.test(env.STRIPE_ACCOUNT_ID || '') && ['test','live'].includes(env.STRIPE_MODE)
    : /^pmc_[a-zA-Z0-9]+$/.test(env.STRIPE_PAYMENT_METHOD_CONFIGURATION || '') && env.STRIPE_TAX_ENABLED === 'true');

export const GEM_PACKAGES = {
  pocket: { gems: 10, amount: 199, priceEnv: 'STRIPE_PRICE_POCKET' },
  chest: { gems: 35, amount: 499, priceEnv: 'STRIPE_PRICE_CHEST' },
  vault: { gems: 100, amount: 999, priceEnv: 'STRIPE_PRICE_VAULT' },
  armory: { gems: 250, amount: 1999, priceEnv: 'STRIPE_PRICE_ARMORY' },
};

export function checkoutInput(auth, data, env) {
  if (!auth?.uid || auth.token?.firebase?.sign_in_provider === 'anonymous') throw new Error('unauthenticated');
  if (data?.userId !== auth.uid) throw new Error('permission-denied');
  const bundle = Object.hasOwn(GEM_PACKAGES, data?.packageId) ? GEM_PACKAGES[data.packageId] : null;
  if (!bundle) throw new Error('invalid-argument');
  const price = env[bundle.priceEnv];
  if (!price?.startsWith('price_')) throw new Error('failed-precondition');
  let origin;
  try { origin = new URL(env.APP_URL); } catch { throw new Error('failed-precondition'); }
  if (origin.protocol !== 'https:' || origin.username || origin.password) throw new Error('failed-precondition');
  return { uid: auth.uid, packageId: data.packageId, gems: bundle.gems, amount: bundle.amount, price, origin: origin.origin };
}

// One transaction covers both the balance increment and the durable session receipt.
export async function fulfillCheckout(db, session, eventId, fieldValue) {
  if (session.mode !== 'payment' || session.payment_status !== 'paid') return 'unpaid';
  if (!/^cs_[a-zA-Z0-9_]+$/.test(session.id || '')) throw new Error('Invalid session');
  return db.runTransaction(async tx => {
    const receiptRef = db.doc(`stripeReceipts/${session.id}`);
    const orderRef = db.doc(`gemCheckouts/${session.id}`);
    const receipt = await tx.get(receiptRef);
    const event = await readStripeEvent(tx,db,eventId,session.id);
    if (receipt.exists) {markStripeEvent(tx,event,'duplicate',fieldValue);return 'duplicate';}
    const order = await tx.get(orderRef);
    if (!order.exists) throw new Error('Missing checkout order');
    const expected = order.data();
    if (session.client_reference_id !== expected.uid || session.metadata?.uid !== expected.uid
      || session.metadata?.packageId !== expected.packageId || session.amount_total !== expected.amountTotal
      || session.currency !== expected.currency || !Number.isSafeInteger(expected.gems) || expected.gems <= 0) {
      throw new Error('Checkout does not match order');
    }
    tx.set(db.doc(`players/${expected.uid}`), { gems: fieldValue.increment(expected.gems), updatedAt: fieldValue.serverTimestamp() }, { merge: true });
    tx.create(receiptRef, { uid: expected.uid, gems: expected.gems, eventId, creditedAt: fieldValue.serverTimestamp() });
    tx.update(orderRef, { fulfilled: true });
    markStripeEvent(tx,event,'credited',fieldValue);
    return 'credited';
  });
}
export function createStripeWebhookHandler({ getDb, getStripe, getWebhookSecret, fields, logger = console }) {
  return async (req, res) => {
    if (req.method !== 'POST') { res.set('Allow', 'POST').status(405).send('Method not allowed'); return; }
    let event, stripe;
    try {
      stripe = getStripe();
      event = stripe.webhooks.constructEvent(req.rawBody, req.get('stripe-signature'), getWebhookSecret());
    } catch { res.status(400).send('Invalid Stripe signature'); return; }
    try {
      let result = 'ignored';
      if (['checkout.session.completed', 'checkout.session.async_payment_succeeded','checkout.session.async_payment_failed','checkout.session.expired'].includes(event.type)) {
        const id = event.data.object.id;
        if (!/^cs_[\w]+$/.test(id || '')) throw Error('Invalid session');
        const reconciled=await reconcilePaymentSession(getDb(),stripe,id,event.id,fields);
        result=reconciled.legacy?await fulfillCheckout(getDb(),reconciled.session,event.id,fields):reconciled.result;
      } else if (['refund.created', 'refund.updated', 'refund.failed'].includes(event.type)) {
        const id = event.data.object.id;
        if (!/^re_[\w]+$/.test(id || '')) throw Error('Invalid refund');
        const refund = await stripe.refunds.retrieve(id);
        if (refund.id !== id) throw Error('Refund does not match event');
        result = await reconcileShopRefund(getDb(), refund, fields, event.id);
        if(result==='unmanaged-refund'&&refund.charge)result=await recordChargeState(getDb(),await stripe.charges.retrieve(typeof refund.charge==='string'?refund.charge:refund.charge.id),event.id+'_charge',fields);
      } else if (['charge.refunded', 'charge.dispute.created', 'charge.dispute.updated', 'charge.dispute.closed'].includes(event.type)) {
        const objId = event.data?.object?.id || '';
        if(event.type==='charge.refunded'){
          if(!/^(ch|py)_[\w]+$/.test(objId)) throw Error('Invalid charge');
          result=await recordChargeState(getDb(),await stripe.charges.retrieve(objId),event.id,fields);
        } else {
          if(!/^(dp|du)_[\w]+$/.test(objId)) throw Error('Invalid dispute');
          const dispute=await stripe.disputes.retrieve(objId),charge=await stripe.charges.retrieve(typeof dispute.charge==='string'?dispute.charge:dispute.charge.id);
          result=await recordChargeState(getDb(),charge,event.id,fields,dispute);
        }
      }
      if (['refund-pending', 'refund-failed', 'unmanaged-refund', 'manual-review'].includes(result)) {
        logger.warn('Stripe payment requires follow-up', { eventId:event.id, objectId:event.data.object.id, eventType:event.type, result });
      }
      res.status(200).json({ received:true, result });
    } catch (error) {
      logger.error('Gem fulfillment failed', { eventId:event.id, reason:error.code||error.type||'validation_or_storage_error' });
      res.status(500).send('Fulfillment pending; retry delivery');
    }
  };
}
