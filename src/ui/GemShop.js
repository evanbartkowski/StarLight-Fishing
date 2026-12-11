import { accountManager } from '../systems/AccountManager.js';
import { acceptServerSave } from '../systems/PremiumPurchases.js';
import { soundManager } from '../audio/SoundManager.js';
import { ITCH_BUILD, OFFICIAL_SITE } from '../platform/itchHost.js';
import { PET_SKINS } from '../data/PetSkins.js';
import { merchantPrice, merchantOwnershipToken, merchantOwned } from '../data/MerchantPrices.js';
import { COSMETICS, PRODUCTS, shopOffers, normalizePremium } from '../../functions/shared/GemShopCatalog.js';
import { gemArtwork, startShopScene } from '../rendering/GemShopArt.js';

const escape = text => String(text ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
const count = n => Math.max(0, n || 0).toLocaleString('en-US');
export const GEM_BUNDLES = PRODUCTS.filter(p => !p.cosmetics.length).map(p => ({ id:p.id, gems:p.gems, name:p.name }));
const labels = { vessel:'Vessel finish', hook:'Hook design', companion:'Companion adornment', fishing:'Fishing effect' };

export class GemShop {
  constructor(save, ui) {
    this.save=save; this.ui=ui; this.balance=0; this.ready=false; this.busy=false; this.tab='featured'; this.generation=0;
    this.backend=import('../systems/GemWalletFirebase.js');
    this.backend.then(b => { this.stop=b.watchWallet(w=>this.receive(w),()=>{this.ready=false;}); }).catch(()=>{this.ready=false;});
  }
  matchesUser(uid=this.uid) {
    const user=accountManager.accounts[accountManager.normalizeUsername(accountManager.getCurrentUser())];
    return !!uid && user?.cloudUid===uid && this.save.getActiveStorageKey()===accountManager.getActiveSaveKey();
  }
  receive(wallet) {
    const changed=this.uid!==wallet?.uid, deliveriesChanged=JSON.stringify(this.pending||[])!==JSON.stringify(wallet?.pendingBundles||[]);
    this.uid=wallet?.uid; this.balance=Number.isSafeInteger(wallet?.gems)?Math.max(0,wallet.gems):0;
    this.ready=!!wallet?.ready; this.cosmetics=Array.isArray(wallet?.cosmetics)?wallet.cosmetics:[];
    this.pending=wallet?.pendingBundles||[]; this.appliedTo=null; this.syncOwnership();
    if(changed){this.authoritative=false;this.offers=null;}
    const el=globalThis.document?.getElementById('gem-wallet-total');if(el)el.textContent=count(this.save.getGemBalance());
    if(this.returnSession&&this.matchesUser()&&this.ready)this.verifyReturn();
    if((changed||deliveriesChanged)&&this.ui.activeModal==='gem-shop')this.refresh();
  }
  syncOwnership(){if(this.matchesUser()&&this.appliedTo!==this.save.data){this.mergeOwnership(this.cosmetics||[]);this.appliedTo=this.save.data;}}
  getBalance(){this.syncOwnership();return this.matchesUser()?this.balance:0;}
  mergeOwnership(tokens) {
    const d=this.save.data;
    for(const token of tokens){if(typeof token!=='string')continue;const[kind,key,value]=token.split(':');let target,id=key;
      if(kind==='premium'&&Object.hasOwn(COSMETICS,key))target=d.ownedPremiumCosmetics||=[];
      else if(kind==='angler'){target=d.ownedAppearance||=[];id=`${key}:${value}`;}
      else if(kind==='aquarium'){target=(d.aquarium||={}).ownedStyles||=[];id=`${key}:${value}`;}
      else if(kind==='boatTrinket')target=d.ownedBoatTrinkets||=['none'];
      else if(kind==='boatSkin')target=d.ownedBoatSkins||=['default'];
      else if(kind==='rodSkin')target=d.ownedRodSkins||=['classic'];
      else if(kind==='petSkin'&&Object.hasOwn(PET_SKINS,key)&&Object.hasOwn(PET_SKINS[key],value)){target=(d.ownedPetSkins||={})[key]||=['default'];id=value;}
      if(target&&!target.includes(id))target.push(id);
    }normalizePremium(d);
  }
  insufficient(cost, balance=this.save.getGemBalance()) {
    const needed=Math.max(0,Math.ceil(cost-balance));if(!needed)return false;
    document.getElementById('gem-shortfall')?.remove();
    const previous=document.activeElement,dialog=document.createElement('dialog');dialog.id='gem-shortfall';dialog.className='gem-shortfall';
    dialog.setAttribute('aria-labelledby','gem-shortfall-title');
    dialog.innerHTML=`<div class="gem-shortfall-art">${gemArtwork('moon','shortfall')}</div><span class="gem-eyebrow">A little more starlight</span><h2 id="gem-shortfall-title">${count(needed)} more ${needed===1?'gem':'gems'}</h2><p>You have ${count(balance)} of the ${count(cost)} ${cost===1?'gem':'gems'} needed.</p><p class="gem-muted">Earn gems through daily check-ins and achievements, or explore the Gem Shop.</p><button class="gem-primary" data-shop>Explore Gem Shop <span aria-hidden="true">↗</span></button><button class="gem-text-button" data-back>Keep voyaging</button>`;
    document.body.append(dialog);dialog.showModal();soundManager.playButtonClick();
    dialog.addEventListener('keydown',event=>event.stopPropagation());
    const close=()=>{dialog.close();dialog.remove();previous?.focus?.();};
    dialog.querySelector('[data-back]').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
    dialog.querySelector('[data-shop]').onclick=()=>{close();this.open();};return false;
  }
  async purchase(kind,values,apply) {
    if(this.busy)return false;let items=[];
    if(kind==='petSkin'){const{petId,skinId}=values;if(!Object.hasOwn(PET_SKINS,petId)||!Object.hasOwn(PET_SKINS[petId],skinId)||!this.save.hasPet(petId))return false;if(!this.save.hasPetSkin(petId,skinId))items.push({id:`petSkin:${petId}:${skinId}`,cost:PET_SKINS[petId][skinId].cost});}
    else if(kind==='merchant'){const q=merchantPrice(values.type,values.id);if(!q||q.currency!=='gems')return false;if(!merchantOwned(this.save,values.type,values.id))items.push({id:merchantOwnershipToken(values.type,values.id),cost:q.price});}
    else if(kind==='boatTrinket'||kind==='boatSkin'){const cost=kind==='boatSkin'?this.save.getBoatSkinCost(values):this.save.getBoatTrinketCost(values);if(cost>0)items.push({id:`${kind}:${values}`,cost});}
    else items=Object.entries(values).map(([key,value])=>({id:`${kind}:${key}:${value}`,cost:kind==='angler'?this.save.getAppearanceCost({...this.save.data.appearance,[key]:value}):this.save.getAquariumStyleCost(key,value)})).filter(i=>i.cost>0);
    const cost=items.reduce((sum,i)=>sum+i.cost,0);
    if(this.save.getGemBalance()<cost)return this.insufficient(cost);
    if(!cost||accountManager.isGuest()||ITCH_BUILD||(!accountManager.cloudSession&&this.save.data.gems>=cost))return apply();
    if(!this.ready||!this.matchesUser()){this.ui.showToast('Connect your captain account before purchasing a style.');return false;}
    this.busy=true;const uid=this.uid,key=`${this.save.getActiveStorageKey()}_style_purchase`;let session;
    try{
      this.save.save();await accountManager.syncCloudSave();session=accountManager.cloudSession;
      if(!session||session.busy||!this.matchesUser(uid)||session.snapshot!==localStorage.getItem(this.save.getActiveStorageKey()))throw Error('Sync your captain progress and try again.');
      session.busy=true;
      const tokens=items.map(i=>i.id).sort(),signature=JSON.stringify(tokens),prior=JSON.parse(localStorage.getItem(key)||'null');
      const pending=prior||{tokens,signature,requestId:crypto.randomUUID()};localStorage.setItem(key,JSON.stringify(pending));
      const result=await(await this.backend).shopCall('buyGemStyles',{tokens:pending.tokens,requestId:pending.requestId,revision:session.revision});
      if(!this.matchesUser(uid))return false;acceptServerSave(this.save,session,result);this.balance=result.gems;this.mergeOwnership(result.cosmetics||[]);localStorage.removeItem(key);
      if(pending.signature!==signature){this.ui.showToast('Previous style purchase recovered. Choose the next style again.');return false;}
      const applied=apply();this.save.save();return applied;
    }catch(e){if(['functions/failed-precondition','functions/invalid-argument','functions/aborted'].includes(e.code))localStorage.removeItem(key);if(e.details?.reason==='insufficient-gems')return this.insufficient(e.details.cost,e.details.balance);this.ui.showToast(e.message||'Unable to purchase this style.');return false;}
    finally{if(session)session.busy=false;this.busy=false;}
  }
  serverTime(){return this.clock?this.clock.server+(performance.now()-this.clock.local):Date.now();}
  shopStatus(){
    if(!this.authoritative)return 'Loading current offers…';
    return this.checkoutAvailable?'Secure checkout with Stripe. Rewards arrive after payment is verified.':'Purchases are currently unavailable. You can preview designs and equip owned cosmetics.';
  }
  async refresh(){
    if(ITCH_BUILD)return;const generation=this.generation,key=this.save.getActiveStorageKey(),request=(this.refreshRequest||0)+1;this.refreshRequest=request;
    try{
      if(!accountManager.isGuest()){this.save.save();await accountManager.syncCloudSave();}
      const data=await(await this.backend).shopCall('gemShopOffers');
      if(request!==this.refreshRequest||generation!==this.generation||key!==this.save.getActiveStorageKey())return;
      this.clock={server:data.serverNow,local:performance.now()};this.checkoutAvailable=data.checkoutAvailable===true;this.offers=data.offers;this.pending=data.pending;this.authoritative=true;
      if(this.ui.activeModal==='gem-shop')this.render();
    }catch{if(generation===this.generation){this.authoritative=false;const el=document.getElementById('gem-store-status');if(el)el.textContent='Browsing collection · connect to load current offers and secure checkout.';}}
  }
  open(){this.generation++;this.ui.activeModal='gem-shop';this.render();document.getElementById('modal-content').scrollTop=0;this.refresh();}
  offerList(){return this.offers||shopOffers(this.save.data,Date.now());}
  card(o){
    const first=COSMETICS[o.rewards.cosmetics[0]],theme=first?.theme||(o.productId==='armory'?'sun':o.productId==='vault'?'violet':'moon');
    const expired=o.endsAt&&o.endsAt<=this.serverTime(),available=this.authoritative&&this.checkoutAvailable&&this.matchesUser()&&!ITCH_BUILD&&o.eligible&&!o.owned&&!expired;
    return `<article class="gem-card ${o.owned?'is-owned':''} ${!o.eligible?'is-locked':''}" data-theme="${theme}"><div class="gem-card-illustration">${gemArtwork(theme,o.productId)}<span class="gem-card-tag">${o.owned?'In your collection':!o.eligible?'Milestone collection':o.discount?`${o.discount}% offer savings`:o.repeatable?'Gem treasury':'Bundle exclusive'}</span></div><div class="gem-card-body"><h3>${escape(o.name)}</h3><p class="gem-card-description">${escape(o.description)}</p><div class="gem-card-rewards"><span><b>◈ ${count(o.rewards.gems)}</b> gems</span>${o.rewards.gold?`<span><b>✦ ${count(o.rewards.gold)}</b> gold</span>`:''}</div>${o.rewards.cosmetics.length?`<p class="gem-inclusions">${o.rewards.cosmetics.map(id=>escape(COSMETICS[id].name)).join(' · ')}</p>`:'<p class="gem-inclusions">Spend on the styles and rewards you choose.</p>'}${o.endsAt?`<p class="gem-countdown" data-until="${o.endsAt}">Offer refreshes soon</p>`:'<p class="gem-card-limit">'+(o.repeatable?'One-time payment · repeatable pack':'One purchase per captain · permanent cosmetics')+'</p>'}${!o.eligible?`<p class="gem-requirement">✧ Unlock at ${escape(o.requirement)}</p>`:''}<div class="gem-card-footer"><div class="gem-price">${o.discount?`<s>${money(o.regularAmount)}</s>`:''}<strong>${money(o.amount)}</strong><small>USD</small></div><button class="gem-preview-button" data-preview="${o.offerId}" aria-label="Preview ${escape(o.name)}">Preview <span aria-hidden="true">↗</span></button></div><button class="gem-buy" data-buy="${o.offerId}" ${available?'':'disabled'}>${o.owned?'Collected':!o.eligible?'Continue your voyage':expired?'Offer ended':!this.authoritative?'Checking availability…':!this.matchesUser()?'Sign in to purchase':!this.checkoutAvailable?'Purchases unavailable':'Purchase bundle'}</button></div></article>`;
  }
  render(){
    const list=this.offerList(),featured=list.find(o=>o.section==='season'&&!o.owned)||list.find(o=>o.productId==='starter');this.featured=featured;
    const visible=list.filter(o=>this.tab==='gems'?o.section==='gems':this.tab==='voyages'?o.section==='voyages':this.tab==='atelier'?['atelier','tides','season'].includes(o.section):['season','tides','voyages'].includes(o.section)).sort((a,b)=>({season:0,tides:1,voyages:2,atelier:3,gems:4}[a.section]-{season:0,tides:1,voyages:2,atelier:3,gems:4}[b.section]));
    const tabs=[['featured','Discover'],['voyages','Voyage bundles'],['atelier','Celestial atelier'],['gems','Gem treasury'],['collection','Your collection']];
    this.ui.activeModal='gem-shop';
    this.ui.openModal('The Starlight Emporium',`<div class="gem-emporium"><header class="gem-shop-bar"><span class="gem-eyebrow">Treasures from beyond the tide</span><span class="gem-wallet" aria-label="Gem balance">◈ <b id="gem-wallet-total">${count(this.save.getGemBalance())}</b><span>gems</span></span></header><section class="gem-hero"><div class="gem-hero-copy"><span class="gem-eyebrow">${featured.season==='winter'?'The winter solstice collection':'A sea of possibility'}</span><h2>Carry a little<br><em>starlight.</em></h2><p>Extraordinary treasures for the journey that is yours alone.</p><button class="gem-primary" data-preview="${featured.offerId}">Explore ${featured.season?'the collection':'First Light'} <span aria-hidden="true">↗</span></button></div><div class="gem-hero-scene"><canvas id="gem-shop-scene" aria-label="Animated preview of ${escape(featured.name)}"></canvas><span class="gem-scene-caption">${escape(featured.name)} <span>✧</span> Live cosmetic preview</span></div></section><div class="gem-shop-promise"><span>✧ Permanent cosmetics</span><span>◇ No random purchases</span><span>⌁ Your adventure, your pace</span></div>${ITCH_BUILD?`<p class="gem-notice">Purchases are available on <a href="${OFFICIAL_SITE}" target="_blank" rel="noopener noreferrer">starlightfishing.com ↗</a>.</p>`:''}${!accountManager.isGuest()?'':'<p class="gem-notice">Explore every design here. Sign in to a captain account to purchase and keep your collection.</p>'}${this.pending?.length?`<div class="gem-delivery"><span>✦ Your treasures have arrived.</span><button class="gem-primary" data-claim="${escape(this.pending[0])}">Reveal rewards</button></div>`:''}<nav class="gem-tabs" aria-label="Gem Shop collections">${tabs.map(([id,label])=>`<button data-tab="${id}" aria-pressed="${this.tab===id}">${label}</button>`).join('')}</nav><section class="gem-shelf"><div class="gem-shelf-heading"><div><span class="gem-eyebrow">${this.tab==='collection'?'The captain’s wardrobe':this.tab==='gems'?'A pocketful of possibilities':'Curated for your voyage'}</span><h2>${tabs.find(t=>t[0]===this.tab)?.[1]}</h2></div>${this.tab!=='collection'?'<span class="gem-muted">All prices in USD · one-time payments</span>':''}</div>${this.tab==='collection'?this.collection():`<div class="gem-card-grid">${visible.map(o=>this.card(o)).join('')}</div>`}</section><footer class="gem-shop-footer"><p id="gem-store-status" role="status">${this.shopStatus()}</p><p>Gems can also be earned in play. Cosmetics have no stat bonuses. Gold is a small, level-scaled extra; its exact amount is fixed when checkout opens.</p><p>Featured offers rotate every 3 days. Seasonal collections return. A checkout holds its quoted price and rewards for 31 minutes.</p></footer></div>`);
    const root=document.querySelector('.gem-emporium');
    root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{this.tab=b.dataset.tab;this.render();});
    root.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>this.preview(b.dataset.preview));
    root.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>this.checkout(b.dataset.buy));
    root.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>this.claim(b.dataset.claim));
    root.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>this.equip(b.dataset.equip));
    root.querySelectorAll('[data-preview-cosmetic]').forEach(b=>b.onclick=()=>this.previewCosmetic(b.dataset.previewCosmetic));
    const stop=startShopScene(root.querySelector('canvas'),featured.rewards.cosmetics,{...this.sceneOptions(),vessel:4});
    let refreshing=false,lastRefresh=-Infinity;const tick=()=>{let expired=false;root.querySelectorAll('[data-until]').forEach(el=>{const left=Number(el.dataset.until)-this.serverTime();if(left<=0){el.textContent='Offer ended · refreshing';el.closest('.gem-card')?.querySelector('[data-buy]')?.setAttribute('disabled','');expired=true;}else{const seconds=Math.floor(left/1000);el.textContent=`${this.offerList().find(o=>o.endsAt===Number(el.dataset.until))?.section==='season'?'Season ends':'Offer changes in'} ${Math.floor(seconds/86400)}d ${String(Math.floor(seconds/3600)%24).padStart(2,'0')}h ${String(Math.floor(seconds/60)%60).padStart(2,'0')}m ${String(seconds%60).padStart(2,'0')}s`;}});if(expired&&!refreshing&&performance.now()-lastRefresh>30000){refreshing=true;lastRefresh=performance.now();this.refresh().finally(()=>{refreshing=false;});}};
    tick();const timer=setInterval(tick,1000),visibility=()=>{if(!document.hidden)this.refresh();};document.addEventListener('visibilitychange',visibility);
    this.ui._activeModalCleanup=()=>{stop();clearInterval(timer);document.removeEventListener('visibilitychange',visibility);};
  }
  sceneOptions(){return{vessel:this.save.getUpgradeLevel('boatVessel'),hullStyle:this.save.getBoatHull?.()||'standard'};}
  collection(){normalizePremium(this.save.data);const owned=this.save.data.ownedPremiumCosmetics;
    return `<div class="gem-collection-intro"><p>Equip your treasures here. Vessel finishes fit every ship level; companion adornments follow every equipped pet. These styles change appearance only.</p></div><div class="gem-collection-grid">${Object.values(COSMETICS).map(c=>{const has=owned.includes(c.id),equipped=this.save.data.premiumLoadout[c.slot]===c.id;return `<article class="gem-collection-item ${has?'':'is-unowned'}">${gemArtwork(c.theme,c.id)}<span class="gem-eyebrow">${labels[c.slot]}</span><h3>${escape(c.name)}</h3><p>${escape(c.description)}</p><div><button class="gem-preview-button" data-preview-cosmetic="${c.id}">Preview ↗</button><button class="gem-buy" data-equip="${c.id}" ${has?'':'disabled'}>${equipped?'Unequip':has?'Equip':'Bundle exclusive'}</button></div></article>`;}).join('')}</div>`;
  }
  equip(id){const c=COSMETICS[id];normalizePremium(this.save.data);if(!c||!this.save.data.ownedPremiumCosmetics.includes(id))return;this.save.data.premiumLoadout[c.slot]=this.save.data.premiumLoadout[c.slot]===id?null:id;this.save.save();accountManager.syncCloudSave().catch(()=>{});soundManager.playButtonClick();this.render();}
  previewCosmetic(id){const product=this.offerList().find(o=>o.rewards.cosmetics.includes(id));if(product)this.preview(product.offerId,[id]);}
  preview(offerId,only=null){const o=this.offerList().find(o=>o.offerId===offerId);if(!o)return;const ids=only||o.rewards.cosmetics;
    this.ui.activeModal='gem-shop-preview';this.ui.openModal(o.name,`<div class="gem-emporium gem-preview"><button class="gem-text-button" id="gem-back">← Back to the Emporium</button><div class="gem-preview-heading"><span class="gem-eyebrow">${only?'Cosmetic study':'Every treasure, before you choose'}</span><h2>${escape(only?COSMETICS[only[0]].name:o.name)}</h2><p>${escape(o.description)}</p></div><label class="gem-vessel-selector">Preview vessel <select id="gem-preview-vessel" aria-label="Preview vessel level">${Array.from({length:9},(_,i)=>`<option value="${i}" ${i===this.sceneOptions().vessel?'selected':''}>Vessel ${i+1}${i===this.sceneOptions().vessel?' ? yours':''}</option>`).join('')}</select></label><div class="gem-preview-stage"><canvas id="gem-preview-scene" aria-label="Live animation of the bundle cosmetics"></canvas><span class="gem-scene-caption">Your current vessel · actual in-game ornament animations</span></div><div class="gem-preview-rewards">${!only?`<article><span class="gem-eyebrow">Gem treasury</span><h3>◈ ${count(o.rewards.gems)} gems</h3><p>Choose the rewards you love.</p></article>${o.rewards.gold?`<article><span class="gem-eyebrow">Voyage provisions</span><h3>✦ ${count(o.rewards.gold)} gold</h3><p>Scaled to your current voyage. Fixed at checkout.</p></article>`:''}`:''}${ids.map(id=>{const c=COSMETICS[id];return `<article><span class="gem-eyebrow">${labels[c.slot]}</span><h3>${escape(c.name)}</h3><p>${escape(c.description)}</p></article>`;}).join('')}</div>${o.endsAt?`<p class="gem-muted">Offer ends <time datetime="${new Date(o.endsAt).toISOString()}">${escape(new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(o.endsAt))}</time> ? quoted checkout price held for 31 minutes.</p>`:''}<div class="gem-preview-actions"><p>${o.owned?'Already in your collection.':!o.eligible?`Unlocks at ${escape(o.requirement)}.`:'Permanent cosmetics · no stat bonuses · one-time payment.'}</p><button class="gem-primary" id="gem-preview-buy" ${!this.authoritative||!this.checkoutAvailable||!this.matchesUser()||o.owned||!o.eligible||ITCH_BUILD?'disabled':''}>${o.owned?'Collected':`Continue to Stripe · ${money(o.amount)}`}</button></div><p class="gem-muted">Companion adornments require an equipped companion; this bundle does not unlock pets. Existing ship designs and levels are preserved.</p><p id="gem-store-status" role="status"></p></div>`);
    document.getElementById('modal-content').scrollTop=0;document.getElementById('gem-back').onclick=()=>this.render();document.getElementById('gem-preview-buy').onclick=()=>this.checkout(o.offerId);
    let stop=startShopScene(document.getElementById('gem-preview-scene'),ids,this.sceneOptions());
    document.getElementById('gem-preview-vessel').onchange=e=>{stop();stop=startShopScene(document.getElementById('gem-preview-scene'),ids,{...this.sceneOptions(),vessel:Number(e.target.value)});};
    this.ui._activeModalCleanup=()=>stop();
  }
  async checkout(offerId){
    if(this.checkoutBusy||!this.authoritative||!this.checkoutAvailable||!this.matchesUser()||ITCH_BUILD)return;
    const offer=this.offers.find(o=>o.offerId===offerId);if(!offer?.eligible||offer.owned)return;if(offer.endsAt&&offer.endsAt<=this.serverTime()){const status=document.getElementById('gem-store-status');if(status)status.textContent='This offer has ended. Return to the Emporium for current collections.';document.getElementById('gem-preview-buy')?.setAttribute('disabled','');this.refresh();return;}
    this.checkoutBusy=true;document.querySelectorAll('[data-buy],#gem-preview-buy').forEach(b=>b.disabled=true);
    const status=document.getElementById('gem-store-status');if(status)status.textContent='Opening secure Stripe checkout…';
    const uid=this.uid,key=`${this.save.getActiveStorageKey()}_shop_checkout`;
    try{this.save.save();await accountManager.syncCloudSave();if(!this.matchesUser(uid))throw Error('Your account changed.');
      const old=JSON.parse(localStorage.getItem(key)||'null'),pending=old&&old.offerId===offerId&&old.until>Date.now()?old:{offerId,requestId:crypto.randomUUID(),until:Date.now()+31*60000};localStorage.setItem(key,JSON.stringify(pending));
      const url=await(await this.backend).startCheckout(offerId,uid,pending.requestId);if(!this.matchesUser(uid))throw Error('Your account changed.');window.location.assign(url);
    }catch(e){if(status)status.textContent=e.message||'Checkout is unavailable. Your balance has not changed.';if(e.code==='functions/failed-precondition'||e.code==='functions/invalid-argument')localStorage.removeItem(key);}
    finally{this.checkoutBusy=false;document.querySelectorAll('[data-buy]').forEach(b=>{const o=this.offers.find(o=>o.offerId===b.dataset.buy);b.disabled=!this.matchesUser()||!this.authoritative||!this.checkoutAvailable||!o?.eligible||o.owned||!!(o.endsAt&&o.endsAt<=this.serverTime());});const preview=document.getElementById('gem-preview-buy');if(preview)preview.disabled=!this.matchesUser()||!this.checkoutAvailable||offer.owned||!offer.eligible;}
  }
  async claim(sessionId){
    if(this.busy||!this.matchesUser())return;this.busy=true;let session;const uid=this.uid;
    try{this.save.save();await accountManager.syncCloudSave();session=accountManager.cloudSession;if(!session||session.busy||!this.matchesUser(uid)||session.snapshot!==localStorage.getItem(this.save.getActiveStorageKey()))throw Error('Sync your captain progress and try again.');session.busy=true;
      const result=await(await this.backend).shopCall('claimGemShopRewards',{sessionId,revision:session.revision});if(!this.matchesUser(uid))return;acceptServerSave(this.save,session,result);this.balance=result.gems;this.pending=(this.pending||[]).filter(id=>id!==sessionId);this.reveal({sessionId,name:'Your celestial treasures',rewards:result.rewards});
    }catch(e){this.ui.showToast(e.message||'Your treasures are safe. Reconnect to reveal them.');}finally{if(session)session.busy=false;this.busy=false;}
  }
  async verifyReturn(){
    if(this.verifying||!this.returnSession||!this.matchesUser())return;this.verifying=true;const id=this.returnSession,uid=this.uid;
    try{const data=await(await this.backend).shopCall('gemShopOffers',{sessionId:id});if(!this.matchesUser(uid))return;const r=data.receipt;if(r?.refunded){this.ui.showToast('Duplicate bundle payment refunded.');this.returnSession=null;return;}if(r){this.returnSession=null;sessionStorage.removeItem('starlight_checkout_return');localStorage.removeItem(`${this.save.getActiveStorageKey()}_shop_checkout`);if(!r.claimed)await this.claim(id);else this.reveal(r);}}
    catch(e){if(e.code==='functions/not-found'&&!this.pendingReturnNotified){this.pendingReturnNotified=true;this.ui.showToast('Payment confirmation is arriving. Your treasures will appear in the Gem Shop.');}}
    finally{this.verifying=false;}
  }
  reveal(receipt){
    const key=`${this.save.getActiveStorageKey()}_shop_reveals`,seen=JSON.parse(localStorage.getItem(key)||'[]');
    if(seen.includes(receipt.sessionId)){this.ui.showToast('Your purchased treasures are already in your collection.');return;}
    localStorage.setItem(key,JSON.stringify([...seen,receipt.sessionId].slice(-50)));soundManager.playUpgrade();
    const r=receipt.rewards;this.ui.activeModal='gem-shop-reveal';
    this.ui.openModal('A gift from the stars',`<div class="gem-emporium gem-reveal"><div class="gem-reveal-particles" aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="--i:${i}">✧</i>`).join('')}</div><div class="gem-reveal-art">${gemArtwork('sun','reveal')}</div><span class="gem-eyebrow">Payment verified · treasures delivered</span><h2>The stars are yours.</h2><p>${escape(receipt.name)}</p><div class="gem-reveal-rewards"><span>◈ <b>${count(r.gems)}</b> gems</span>${r.gold?`<span>✦ <b>${count(r.gold)}</b> gold</span>`:''}${r.cosmetics.map(id=>`<span>✧ ${escape(COSMETICS[id]?.name||id)}</span>`).join('')}</div><p class="gem-muted">Your cosmetics are permanent. Equip them in your collection.</p><button class="gem-primary" id="gem-reveal-collection">Open my collection ↗</button><button class="gem-text-button" id="gem-reveal-close">Return to the sea</button></div>`);
    document.getElementById('gem-reveal-collection').onclick=()=>{this.tab='collection';this.open();};document.getElementById('gem-reveal-close').onclick=()=>this.ui.closeModal();
  }
}
