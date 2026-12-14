import test from 'node:test';
import assert from 'node:assert/strict';
import * as payments from '../paymentOperations.js';

const fields={serverTimestamp:()=> 'now'},order={uid:'owner',name:'Gem Chest',productId:'chest',quoteHash:'hash',amount:499,currency:'usd',sessionId:'cs_test_one',repeatable:false};
function database(){const records=new Map([['gemShopOrders/order',structuredClone(order)],['gemCheckouts/cs_test_one',{uid:'owner',orderId:'order'}],['gemShopClaims/owner_chest',{orderId:'order',paid:false,until:99999}]]);return{records,doc:path=>({path,get:async()=>({exists:records.has(path),data:()=>records.get(path)})}),runTransaction:async fn=>{const changes=[];const result=await fn({get:async ref=>({exists:records.has(ref.path),data:()=>records.get(ref.path)}),update:(ref,data)=>changes.push(()=>records.set(ref.path,{...records.get(ref.path),...data})),set:(ref,data)=>changes.push(()=>records.set(ref.path,{...records.get(ref.path),...data})),create:(ref,data)=>changes.push(()=>{assert.ok(!records.has(ref.path));records.set(ref.path,data);})});changes.forEach(fn=>fn());return result;}};}
const session={id:'cs_test_one',mode:'payment',status:'expired',payment_status:'unpaid',client_reference_id:'owner',metadata:{uid:'owner',orderId:'order',quoteHash:'hash',shopVersion:'1'},currency:'usd',amount_subtotal:499,payment_intent:'pi_one'};
test('expired checkout records its current state and releases only its own unpaid reservation',async()=>{
 const db=database();assert.equal(await payments.recordShopSession(db,session,'evt_expired',fields),'expired');assert.equal(db.records.get('gemShopOrders/order').paymentStatus,'expired');assert.equal(db.records.get('gemShopClaims/owner_chest').until,0);assert.equal(db.records.has('players/owner'),false);assert.equal(db.records.get('stripeEvents/evt_expired').result,'expired');
});
test('late failure cannot replace fulfilled state or release another order reservation',async()=>{
 const db=database();db.records.get('gemShopOrders/order').fulfilled=true;db.records.get('gemShopClaims/owner_chest').orderId='new-order';assert.equal(await payments.recordShopSession(db,session,'evt_late',fields),'paid');assert.equal(db.records.get('gemShopClaims/owner_chest').until,99999);
});
test('current PaymentIntent controls delayed failure state',async()=>{
 const db=database(),complete={...session,status:'complete'};
 assert.equal(await payments.recordShopSession(db,complete,'evt_processing',fields,{status:'processing'}),'processing');
 assert.equal(await payments.recordShopSession(db,complete,'evt_failed',fields,{status:'requires_payment_method'}),'failed');
 assert.equal(db.records.has('stripeReceipts/cs_test_one'),false);
});
test('unknown orders and forged checkout identity remain retryable without state writes',async()=>{
 for(const override of[{client_reference_id:'attacker'},{metadata:{...session.metadata,quoteHash:'wrong'}},{metadata:{...session.metadata,orderId:'missing'}}]){const db=database();await assert.rejects(payments.recordShopSession(db,{...session,...override},'evt_bad',fields));assert.equal(db.records.has('stripeEvents/evt_bad'),false);}
});
test('payment status never reveals another owner and sanitizes receipt links',async()=>{
 const db=database();await assert.rejects(payments.paymentStatus(db,'attacker','cs_test_one'),/permission-denied/);
 assert.equal((await payments.paymentStatus(db,'owner','cs_test_one')).checkout.name,'Gem Chest');
 assert.equal(payments.safeReceiptUrl('https://pay.stripe.com/receipts/test'),'https://pay.stripe.com/receipts/test');assert.equal(payments.safeReceiptUrl('https://stripe.com.attacker.test/receipt'),null);assert.equal(payments.safeReceiptUrl('javascript:alert(1)'),null);
});
test('ordinary refunds and disputes have distinct truthful presentation without deleting items',()=>{
 assert.equal(payments.paymentSummary({...order,fulfilled:true},{claimed:true,refundTotal:100,amount:499}).status,'partially_refunded');assert.equal(payments.paymentSummary({...order,fulfilled:true},{disputeStatus:'needs_response'}).status,'disputed');assert.equal(payments.paymentSummary({...order,fulfilled:true},{claimed:false}).status,'ready');
});

test('payment callables reject guests and payment administration rejects ordinary captains',async()=>{
 const {paymentAccount,paymentAdmin}=await import('../index.js');
 for(const auth of[undefined,{uid:'guest',token:{firebase:{sign_in_provider:'anonymous'}}}])await assert.rejects(paymentAccount.run({auth,data:{op:'history'}}),e=>e.code==='unauthenticated');
 await assert.rejects(paymentAdmin.run({auth:{uid:'owner',token:{firebase:{sign_in_provider:'password'}}},data:{op:'history'}}),e=>e.code==='permission-denied');
});

test('paymentSummary reports expired for checkoutExpired orders without paymentStatus',()=>{
 assert.equal(payments.paymentSummary({checkoutExpired:true}).status,'expired');
});

test('recoverOwnedPayment falls back to stripeReceipts.orderId when gemCheckouts lacks mapping',async()=>{
 const db=database();
 db.records.set('gemShopOrders/order',{...order,sessionId:'cs_test_fallback'});
 db.records.set('stripeReceipts/cs_test_fallback',{uid:'owner',orderId:'order',amount:499,currency:'usd'});
 const stripe={checkout:{sessions:{retrieve:async()=>({...session,id:'cs_test_fallback',status:'open',payment_status:'unpaid'})}},paymentIntents:{retrieve:async()=>({status:'requires_payment_method'})}};
 const res=await payments.recoverOwnedPayment(db,stripe,'owner','cs_test_fallback',fields,{now:10000});
 assert.equal(res.reconciled,true);
 assert.equal(res.checkout.status,'awaiting_payment');
});

test('recordChargeState clears refunded session ids from player pendingBundles',async()=>{
 const db=database();
 db.records.set('stripeReceipts/cs_test_one',{uid:'owner',paymentIntentId:'pi_one',amount:499,currency:'usd',rewards:{gems:25,gold:0,cosmetics:['aurora-hull']}});
 db.records.set('players/owner',{gems:25,cosmetics:['aurora-hull'],pendingBundles:['cs_test_one','cs_other']});
 db.collection=name=>({where:(field,_op,val)=>({limit:()=>({get:async()=>({docs:[...db.records.entries()].filter(([k,v])=>k.startsWith(`${name}/`)&&v[field]===val).map(([k])=>({id:k.slice(name.length+1),ref:db.doc(k)}))})})})});
 const res=await payments.recordChargeState(db,{id:'ch_1',payment_intent:'pi_one',refunded:true,amount_refunded:499},'evt_refund_cleanup',fields);
 assert.equal(res,'payment-reviewed');
 const wallet=db.records.get('players/owner');
 assert.deepEqual(wallet.pendingBundles,['cs_other']);
});
