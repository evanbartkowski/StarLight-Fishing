import {fulfillShopCheckout} from './gemShop.js';
import {readStripeEvent,markStripeEvent} from './stripeEvents.js';

const fail=message=>{throw Error(message);};
const sessionId=value=>/^cs_[\w]{1,240}$/.test(value||'');
const timestamp=value=>value?.toMillis?.()??(Number.isFinite(value)?value:null);
export function safeReceiptUrl(value){
 try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password&&(url.hostname==='stripe.com'||url.hostname.endsWith('.stripe.com')||url.hostname==='link.com'||url.hostname.endsWith('.link.com'))?url.href:null;}catch{return null;}
}
export function paymentSummary(order={},receipt={}){
 let status=order.paymentStatus||(order.checkoutExpired?'expired':'awaiting_payment');
 if(order.fulfilled)status=receipt.claimed?'delivered':'ready';
 if(receipt.refundPending)status='refund_pending';
 if(receipt.refunded||receipt.refundTotal>=receipt.amount&&receipt.refundTotal>0)status='refunded';
 else if(receipt.refundTotal>0)status='partially_refunded';
 if(receipt.disputeStatus&&!['won','warning_closed'].includes(receipt.disputeStatus))status=receipt.disputeStatus==='lost'?'dispute_lost':'disputed';
 return{sessionId:order.sessionId||null,name:order.name||receipt.name||'Starlight purchase',productId:order.productId||null,status,
  amount:receipt.amount??order.amount??0,amountTax:receipt.amountTax??0,currency:receipt.currency||order.currency||'usd',
  presentmentAmount:receipt.presentmentAmount??null,presentmentCurrency:receipt.presentmentCurrency||null,createdAt:timestamp(order.createdAt),
  rewards:receipt.rewards||order.rewards||null,receiptUrl:safeReceiptUrl(receipt.receiptUrl),refundTotal:receipt.refundTotal||0,
  needsAttention:!!receipt.refundNeedsAttention||!!receipt.disputeStatus&&receipt.disputeStatus!=='won',isMonthlyPass:!!order.isMonthlyPass||!!receipt.isMonthlyPass};
}
export async function recordShopSession(db,session,eventId,fields,paymentIntent=null){
 if(!sessionId(session.id)||!/^[\w-]{1,210}$/.test(session.metadata?.orderId||'')||session.mode!=='payment')fail('Invalid shop session');
 return db.runTransaction(async tx=>{
  const orderRef=db.doc(`gemShopOrders/${session.metadata.orderId}`),saved=await tx.get(orderRef),order=saved.data();
  const event=await readStripeEvent(tx,db,eventId,session.id);
  if(!order)fail('Missing checkout order');
  if(session.client_reference_id!==order.uid||session.metadata.uid!==order.uid||session.metadata.quoteHash!==order.quoteHash||(order.sessionId&&order.sessionId!==session.id)
   ||session.currency!==order.currency||(session.amount_subtotal!=null&&session.amount_subtotal!==order.amount)
   ||order.managedPayments&&session.livemode!==(order.stripeMode==='live'))fail('Checkout does not match order');
  if(paymentIntent?.id&&paymentIntent.id!==(typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id))fail('PaymentIntent does not match session');
  const claimRef=db.doc(`gemShopClaims/${order.uid}_${order.productId}`),claim=await tx.get(claimRef);
  let status=order.fulfilled?'paid':session.status==='expired'?'expired':session.status==='complete'?'processing':'awaiting_payment';
  if(!order.fulfilled&&session.status==='complete'&&['requires_payment_method','canceled'].includes(paymentIntent?.status))status='failed';
  if(!order.fulfilled){
   tx.update(orderRef,{sessionId:session.id,paymentStatus:status,paymentIntentStatus:paymentIntent?.status||null,statusUpdatedAt:fields.serverTimestamp()});
   tx.set(db.doc(`gemCheckouts/${session.id}`),{uid:order.uid,orderId:session.metadata.orderId,version:1},{merge:true});
   if(['expired','failed'].includes(status)&&claim.exists&&!claim.data().paid&&claim.data().orderId===session.metadata.orderId)tx.update(claimRef,{until:0});
  }
  markStripeEvent(tx,event,status,fields);return status;
 });
}
export async function reconcilePaymentSession(db,stripe,id,eventId,fields){
 if(!sessionId(id))fail('invalid-argument');
 const session=await stripe.checkout.sessions.retrieve(id,{expand:['line_items.data.price','payment_intent']});
 if(session.id!==id)fail('Session does not match event');
 if(session.metadata?.shopVersion!=='1')return{legacy:true,session};
 if(session.payment_status==='paid'){
  // Fulfillment expects the durable PaymentIntent ID, not an expanded object.
  const normalized={...session,payment_intent:typeof session.payment_intent==='string'?session.payment_intent:session.payment_intent?.id};
  return{result:await fulfillShopCheckout(db,stripe,normalized,eventId,fields),session:normalized};
 }
 const intent=typeof session.payment_intent==='string'?await stripe.paymentIntents.retrieve(session.payment_intent):session.payment_intent;
 return{result:await recordShopSession(db,session,eventId,fields,intent),session};
}
export async function paymentStatus(db,uid,id){
 if(!uid)fail('unauthenticated');if(!sessionId(id))fail('invalid-argument');
 const [mapped,paid]=await Promise.all([db.doc(`gemCheckouts/${id}`).get(),db.doc(`stripeReceipts/${id}`).get()]);
 if(mapped.exists&&mapped.data().uid!==uid||paid.exists&&paid.data().uid!==uid)fail('permission-denied');
 if(!mapped.exists&&!paid.exists)fail('not-found');
 const orderId=mapped.data()?.orderId||paid.data()?.orderId,order=orderId?(await db.doc(`gemShopOrders/${orderId}`).get()).data():null;
 if(order&&order.uid!==uid)fail('permission-denied');
 const r=paid.data(),receipt=r?{sessionId:id,name:r.name,rewards:r.rewards||{gems:r.gems||0,gold:0,cosmetics:[]},claimed:!r.rewards||!!r.claimed,refunded:!!r.refunded,
  refundPending:!!r.refundPending,refundStatus:r.refundStatus||null,deliveryBlocked:!!r.deliveryBlocked,refundReason:r.refundReason||null,firstPurchaseBonus:!!r.firstPurchaseBonus,isMonthlyPass:!!r.isMonthlyPass}:null;
 return{checkout:paymentSummary({...order,sessionId:id},r),receipt,orderId:orderId||null};
}
export async function listPaymentHistory(db,uid,{cursor=null,admin=false}={}){
 if(!uid&&!admin)fail('unauthenticated');
 let query=db.collection('gemShopOrders');if(!admin)query=query.where('uid','==',uid);query=query.orderBy('createdAt','desc');
 if(cursor){if(!/^[\w-]{1,210}$/.test(cursor))fail('invalid-argument');const doc=await db.doc(`gemShopOrders/${cursor}`).get();if(!doc.exists)fail('not-found');if(!admin&&doc.data().uid!==uid)fail('permission-denied');query=query.startAfter(doc);}
 const snapshot=await query.limit(25).get();
 const receiptIds=[...new Set(snapshot.docs.map(doc=>doc.data().sessionId).filter(id=>sessionId(id)))];
 const receiptSnaps=receiptIds.length?(typeof db.getAll==='function'?await db.getAll(...receiptIds.map(id=>db.doc(`stripeReceipts/${id}`))):await Promise.all(receiptIds.map(id=>db.doc(`stripeReceipts/${id}`).get()))):[];
 const receipts=new Map(receiptSnaps.filter(s=>s?.exists).map(s=>[s.id,s.data()]));
 const items=snapshot.docs.map(doc=>{
  const order=doc.data(),receipt=order.sessionId?receipts.get(order.sessionId):null;
  return{id:doc.id,...paymentSummary(order,receipt||{}),...(admin?{uid:order.uid,orderId:doc.id}:{} )};
 });
 return{items,nextCursor:items.length===25?snapshot.docs.at(-1).id:null};
}
export async function recordChargeState(db,charge,eventId,fields,dispute=null){
 const pi=typeof charge.payment_intent==='string'?charge.payment_intent:charge.payment_intent?.id;
 const matching=pi?await db.collection('stripeReceipts').where('paymentIntentId','==',pi).limit(5).get():{docs:[]};
 const revokeAccess = Boolean(charge.refunded || dispute?.status === 'lost');
 return db.runTransaction(async tx=>{
  const event=await readStripeEvent(tx,db,eventId,dispute?.id||charge.id),receipts=await Promise.all(matching.docs.map(doc=>tx.get(doc.ref)));
  const affectedUids=revokeAccess?[...new Set(receipts.map(s=>s.data()?.uid).filter(Boolean))]:[];
  const wallets=affectedUids.length?await Promise.all(affectedUids.map(u=>tx.get(db.doc(`players/${u}`)))):[];
  const walletMap=new Map(affectedUids.map((u,idx)=>[u,wallets[idx]?.data()||null]));
  for(let i=0;i<receipts.length;i++){
   const receipt=receipts[i].data();if(!receipt)continue;
   const update={receiptUrl:safeReceiptUrl(charge.receipt_url)||receipt.receiptUrl||null,refundTotal:Math.max(receipt.refundTotal||0,charge.amount_refunded||0),chargeId:charge.id,paymentReviewedAt:fields.serverTimestamp()};
   if(dispute){const terminal=['won','lost','warning_closed'];Object.assign(update,{disputeId:dispute.id,disputeStatus:terminal.includes(receipt.disputeStatus)&&!terminal.includes(dispute.status)?receipt.disputeStatus:dispute.status});}
   if(charge.refunded){update.refunded=true;update.deliveryBlocked=true;update.refundPending=false;}
   else if(dispute?.status==='lost'){update.deliveryBlocked=true;}
   tx.update(matching.docs[i].ref,update);
   if(revokeAccess&&receipt.uid){
    const w=walletMap.get(receipt.uid);
    const walletPatch={};
    if(w?.pendingBundles?.includes(matching.docs[i].id)){
     walletPatch.pendingBundles=w.pendingBundles.filter(x=>x!==matching.docs[i].id);
     w.pendingBundles=walletPatch.pendingBundles;
    }
    if(receipt.isMonthlyPass&&w?.gemPass&&Number(w.gemPass.expiresDay||0)>0){
     walletPatch.gemPass={...w.gemPass,expiresDay:0,revokedAt:fields.serverTimestamp()};
     w.gemPass=walletPatch.gemPass;
    }
    if(Object.keys(walletPatch).length){
     walletPatch.updatedAt=fields.serverTimestamp();
     tx.update(db.doc(`players/${receipt.uid}`),walletPatch);
    }
   }
  }
  const result=matching.docs.length?'payment-reviewed':'manual-review';markStripeEvent(tx,event,result,fields);return result;
 });
}
export async function recoverOwnedPayment(db,stripe,uid,id,fields,{admin=false,now=Date.now()}={}){
 const before=await paymentStatus(db,uid,id),mapped=(await db.doc(`gemCheckouts/${id}`).get()).data();
 const orderId=mapped?.orderId||before.orderId;
 if(!orderId)fail('not-found');
 await db.runTransaction(async tx=>{const ref=db.doc(`gemShopOrders/${orderId}`),doc=await tx.get(ref),order=doc.data();
  if(!order||order.uid!==uid)fail('permission-denied');if(now-(order.lastReconciledAt||0)<5000)fail('resource-exhausted');
  tx.update(ref,{lastReconciledAt:now});
 });
 const eventId=`reconcile_${orderId}_${Math.floor(now/5000)}`,result=await reconcilePaymentSession(db,stripe,id,eventId,fields);
 const pi=result.session?.payment_intent;
 if(pi){const intent=typeof pi==='string'?await stripe.paymentIntents.retrieve(pi):pi,chargeId=typeof intent.latest_charge==='string'?intent.latest_charge:intent.latest_charge?.id;
  if(chargeId)await recordChargeState(db,await stripe.charges.retrieve(chargeId),eventId+'_charge',fields);
 }
 return{...await paymentStatus(db,uid,id),reconciled:true,operator:admin?'admin':'owner',previousStatus:before.checkout.status};
}
