// Read before any transaction writes, then mark together with the business state.
export async function readStripeEvent(tx, db, eventId, objectId) {
  if (!eventId) return null;
  if (!/^[\w-]{1,255}$/.test(eventId) || !/^[\w-]{1,255}$/.test(objectId || '')) throw Error('Invalid Stripe event');
  const ref = db.doc(`stripeEvents/${eventId}`), snapshot = await tx.get(ref), prior = snapshot.data();
  if (prior && prior.objectId !== objectId) throw Error('Stripe event does not match object');
  return {ref,objectId,prior};
}

export function markStripeEvent(tx, event, result, fields) {
  if (!event) return;
  // Keep a completed result when the same notification is delivered again.
  const outcome = result === 'duplicate' && event.prior ? event.prior.result : result;
  tx.set(event.ref,{objectId:event.objectId,result:outcome,processed:true,processedAt:fields.serverTimestamp()});
}
