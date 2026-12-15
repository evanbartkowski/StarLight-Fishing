const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const labels={awaiting_payment:'Awaiting payment',processing:'Payment processing',failed:'Payment failed',expired:'Checkout expired',ready:'Rewards ready',delivered:'Delivered',paid:'Paid',refund_pending:'Refund processing',refunded:'Refunded',partially_refunded:'Partially refunded',disputed:'Dispute under review',dispute_lost:'Dispute closed'};
const money=(amount,currency='usd')=>{try{return new Intl.NumberFormat('en-US',{style:'currency',currency}).format(amount/100);}catch{return `${amount/100} ${currency}`;}};
export async function openPaymentHistory(shop){
 if(!shop.matchesUser()){shop.ui.showToast('Sign in to your captain account to view purchases.');return false;}
 const uid=shop.uid;let admin=false,nextCursor=null,items=[],loading=false;
 shop.ui.activeModal='payment-history';shop.ui.openModal('Your purchases',`<section class="payment-history" id="payment-history"><header><div><span class="gem-eyebrow">Your celestial treasury</span><h2>Purchase history</h2><p>Payment status and rewards stay with your captain account.</p></div><button class="gem-text-button" id="payment-history-back">Back to Emporium</button></header><nav class="payment-history-links"><a href="/support.html" target="_blank" rel="noopener">Payment support</a><a href="https://app.link.com" target="_blank" rel="noopener">Link orders &amp; receipts ↗</a><button class="gem-text-button" id="payment-admin-toggle" hidden>Payment administration</button></nav><p id="payment-history-status" role="status">Loading your purchases…</p><div id="payment-history-summary"></div><div id="payment-history-items"></div><button class="gem-preview-button" id="payment-history-more" hidden>Load earlier purchases</button></section>`);
 const root=document.getElementById('payment-history'),status=root.querySelector('#payment-history-status'),list=root.querySelector('#payment-history-items'),more=root.querySelector('#payment-history-more');
 const current=()=>root.isConnected&&shop.matchesUser(uid);
 const row=item=>`<article class="payment-history-item" data-payment="${escape(item.sessionId||item.id)}"><div><span class="payment-state" data-state="${escape(item.status)}">${labels[item.status]||'Checking status'}</span><h3>${escape(item.name)}</h3><p>${item.createdAt?escape(new Date(item.createdAt).toLocaleString()):'Checkout reserved'} · ${escape(money(item.amount,item.currency))}${item.amountTax?` · includes ${escape(money(item.amountTax,item.currency))} tax`:''}</p>${item.presentmentCurrency&&item.presentmentCurrency!==item.currency?`<p>Paid in ${escape(money(item.presentmentAmount,item.presentmentCurrency))}</p>`:''}<details><summary>Purchase reference</summary><code>${escape(item.sessionId||item.id)}</code>${admin?`<p>Captain ID: ${escape(item.uid)}</p>`:''}<p>Keep this reference when contacting support.</p></details></div><div class="payment-history-actions">${item.receiptUrl?`<a class="gem-preview-button" href="${escape(item.receiptUrl)}" target="_blank" rel="noopener">Receipt ↗</a>`:''}${item.sessionId?`<button class="gem-primary" data-payment-action="${escape(item.sessionId)}">${item.status==='ready'&&!admin?'Reveal rewards':'Check delivery'}</button>`:'<span>Session creation pending</span>'}</div></article>`;
 const render=()=>{
  list.innerHTML=items.map(row).join('');more.textContent='Load earlier purchases';more.hidden=!nextCursor;
  status.textContent=items.length?'Statuses are verified on the server. Checkout redirects alone do not award rewards.':'No purchases yet. Your completed and pending purchases will appear here.';
  root.querySelector('#payment-history-summary').innerHTML=admin?`<div class="payment-admin-summary"><a href="https://dashboard.stripe.com/payments" target="_blank" rel="noopener">Stripe payments &amp; revenue ↗</a><a href="https://dashboard.stripe.com/products" target="_blank" rel="noopener">Product sales ↗</a><a href="https://dashboard.stripe.com/disputes" target="_blank" rel="noopener">Disputes ↗</a><p>${items.length} records loaded · ${items.filter(i=>i.needsAttention).length} need attention. Reconciliation verifies Stripe and safely retries fulfillment. Refunds and payouts are managed in Stripe.</p></div>`:'';
  list.querySelectorAll('[data-payment-action]').forEach(button=>button.onclick=async()=>{
   const item=items.find(i=>i.sessionId===button.dataset.paymentAction);if(!item)return;button.disabled=true;button.textContent='Checking…';
   try{
    if(item.status==='ready'&&!admin){const ok=await shop.claim(item.sessionId);if(!ok&&current())render();return;}
    const result=await(await shop.backend).shopCall(admin?'paymentAdmin':'paymentAccount',{op:'recover',sessionId:item.sessionId,...(admin?{uid:item.uid}:{})});
    if(!current())return;Object.assign(item,result.checkout);render();status.textContent='Purchase checked against Stripe. '+(labels[result.checkout.status]||'Status updated')+'.';
   }catch(error){if(current()){button.disabled=false;button.textContent='Try checking again';status.textContent=error.message||'Unable to check right now. Your reference is safe.';}}
  });
 };
 const load=async(cursor=null)=>{if(loading)return;loading=true;more.disabled=true;
  try{const result=await(await shop.backend).shopCall(admin?'paymentAdmin':'paymentAccount',{op:'history',cursor});if(!current())return;items=cursor?[...items,...result.items]:result.items;nextCursor=result.nextCursor;root.querySelector('#payment-admin-toggle').hidden=!result.canAdmin&&!admin;render();}
  catch(error){if(current()){status.textContent=error.message||'Unable to load purchases. Reconnect and try again.';more.hidden=false;more.textContent='Try loading again';}}
  finally{loading=false;more.disabled=false;}
 };
 root.querySelector('#payment-history-back').onclick=()=>shop.open('gems');more.onclick=()=>load(nextCursor);
 root.querySelector('#payment-admin-toggle').onclick=()=>{if(loading)return;admin=!admin;items=[];nextCursor=null;list.replaceChildren();root.querySelector('#payment-history-summary').replaceChildren();status.textContent='Loading purchases…';root.querySelector('h2').textContent=admin?'Payment administration':'Purchase history';root.querySelector('#payment-admin-toggle').textContent=admin?'My purchases':'Payment administration';load();};
 await load();return true;
}
