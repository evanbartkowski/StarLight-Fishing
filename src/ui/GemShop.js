import { renderEmporium, previewEmporium, previewCollection, previewCosmetic, revealEmporium } from './CelestialEmporium.js';
import { maybeShowDailyGemPassPopup, openGemPassPopup } from './GemPassPopup.js';
import {updateDailyHud} from './DailyHud.js';
import { accountManager } from '../systems/AccountManager.js';
import { acceptServerSave } from '../systems/PremiumPurchases.js';
import { soundManager } from '../audio/SoundManager.js';
import { ITCH_BUILD, OFFICIAL_SITE } from '../platform/itchHost.js';
import { PET_SKINS } from '../data/PetSkins.js';
import { merchantPrice, merchantOwnershipToken, merchantOwned } from '../data/MerchantPrices.js';
import { COSMETICS, PRODUCTS, shopOffers, normalizePremium } from '../../functions/shared/GemShopCatalog.js';
import { COLLECTION_BY_ID, FIRST_PURCHASE_SET, DAWN_NAVIGATOR_PIECES, hasDawnNavigatorOwned, collectionGemPrice } from '../../functions/shared/CelestialCollections.js';
import { resolveCompanionAlias } from '../../functions/shared/EmporiumCompanions.js';
import { monthlyGemPassStatus } from '../../functions/shared/MonthlyGemPass.js';
import { EMPORIUM_CRATE_BY_ID, resolveEmporiumCrateRoll } from '../../functions/shared/EmporiumCrates.js';
import { gemArtwork, startShopScene } from '../rendering/GemShopArt.js';
import { gemBadgeSvg } from '../rendering/EmporiumCrateArt.js';
import {openPaymentHistory} from './PaymentHistory.js';

function preconnectStripeCheckout(){
 if(typeof document==='undefined'||document.head?.querySelector('link[href="https://checkout.stripe.com"]'))return;
 const link=document.createElement('link');link.rel='preconnect';link.href='https://checkout.stripe.com';link.crossOrigin='anonymous';
 document.head?.appendChild(link);
}

const escape = text => String(text ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
const count = n => Math.max(0, n || 0).toLocaleString('en-US');
export const GEM_BUNDLES = PRODUCTS.filter(p => !p.cosmetics.length).map(p => ({ id:p.id, gems:p.gems, name:p.name }));
const labels = { vessel:'Vessel finish', hook:'Hook design', companion:'Companion adornment', fishing:'Fishing effect' };

export class GemShop {
  constructor(save, ui) {
    this.save=save; this.ui=ui; this.balance=0; this.ready=false; this.busy=false; this.tab='gems'; this.generation=0;
    this.backend=import('../systems/GemWalletFirebase.js');
    this.backend.then(b => { this.stop=b.watchWallet(w=>this.receive(w),()=>{this.ready=false;}); }).catch(()=>{this.ready=false;});
  }
  matchesUser(uid=this.uid) {
    const user=accountManager.accounts[accountManager.normalizeUsername(accountManager.getCurrentUser())];
    return !!uid && user?.cloudUid===uid && this.save.getActiveStorageKey()===accountManager.getActiveSaveKey();
  }
  receive(wallet) {
    const previousFirst=this.firstPurchaseEligible, previousDawn=this.dawnNavigatorClaimed;const changed=this.uid!==wallet?.uid, deliveriesChanged=JSON.stringify(this.pending||[])!==JSON.stringify(wallet?.pendingBundles||[]);
    const prevPassJson=JSON.stringify(this.rawGemPass||null);
    this.uid=wallet?.uid; this.balance=Number.isSafeInteger(wallet?.gems)?Math.max(0,wallet.gems):0;
    this.ready=!!wallet?.ready; this.cosmetics=Array.isArray(wallet?.cosmetics)?wallet.cosmetics:[];
    this.rawGemPass=wallet?.gemPass||null;
    this.gemPass=monthlyGemPassStatus(this.rawGemPass||{},this.serverTime());
    this.pending=wallet?.pendingBundles||[]; this.appliedTo=null;
    if(changed){this.stopReturnRetry();this.returnRetryAttempts=0;this.authoritative=false;this._lastRefreshAt=0;this.offers=null;this.dailyGift=null;this.firstPurchaseEligible=null;this.walletFlags=null;this.dawnNavigatorClaimed=false;}
    if(wallet&&this.matchesUser(wallet.uid)){this.walletFlags={dawnNavigatorClaimed:wallet.dawnNavigatorClaimed===true,bundleProducts:Array.isArray(wallet.bundleProducts)?wallet.bundleProducts:[]};if(typeof wallet.firstPurchaseBonused==='boolean')this.firstPurchaseEligible=!wallet.firstPurchaseBonused;}
    this.syncOwnership();
    if(this.matchesUser())this.dawnNavigatorClaimed=this.isDawnNavigatorOwned();
    const el=globalThis.document?.getElementById('gem-wallet-total');if(el)el.textContent=count(this.save.getGemBalance());
    if(this.returnSession&&this.matchesUser()&&this.ready)this.verifyReturn();
    if(this.matchesUser()&&this.ready&&this.gemPass?.active)maybeShowDailyGemPassPopup(this);
    if((changed||deliveriesChanged||prevPassJson!==JSON.stringify(this.rawGemPass||null)||previousFirst!==this.firstPurchaseEligible||previousDawn!==this.dawnNavigatorClaimed)&&this.ui.activeModal==='gem-shop'&&!this.verifying&&!this.busy)this.refresh({force:true});
  }
  syncOwnership(){if(this.matchesUser()&&this.appliedTo!==this.save.data){this.mergeOwnership(this.cosmetics||[]);this.appliedTo=this.save.data;}}
  getBalance(){this.syncOwnership();return this.matchesUser()?this.balance:0;}
  mergeOwnership(tokens) {
    const d=this.save.data;
    for(const token of tokens){if(typeof token!=='string')continue;const[kind,key,value]=token.split(':');let target,id=key;
      if(kind==='premium'){const mapped=resolveCompanionAlias(key);if(Object.hasOwn(COSMETICS,mapped)){target=d.ownedPremiumCosmetics||=[];id=mapped;}}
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
    }catch(e){if(['functions/failed-precondition','functions/invalid-argument','functions/aborted','functions/permission-denied','functions/unauthenticated','functions/resource-exhausted'].includes(e.code))localStorage.removeItem(key);if(e.details?.reason==='insufficient-gems')return this.insufficient(e.details.cost,e.details.balance);this.ui.showToast(e.message||'Unable to purchase this style.');return false;}
    finally{if(session)session.busy=false;this.busy=false;}
  }
  serverTime(){return this.clock?this.clock.server+(performance.now()-this.clock.local):Date.now();}
  shopStatus(){
    if(!this.authoritative)return 'Loading current offers…';
    if(this.checkoutAvailable&&this.managedPayments)return 'One-time purchase through Link with Stripe Managed Payments. Final tax and local currency pricing appear at Checkout. Rewards arrive after payment is verified.';
    return this.checkoutAvailable?`Secure checkout with Stripe. ${this.taxBehavior==='exclusive'?'Applicable tax is added at Checkout. ':this.taxBehavior==='inclusive'?'Applicable tax is included in the price. ':''}Rewards arrive after payment is verified.`:'Purchases are currently unavailable. You can preview designs and equip owned cosmetics.';
  }
  async refresh({force=false}={}){
    if(ITCH_BUILD)return;
    const nowMs=Date.now(),hasExpired=Array.isArray(this.offers)&&this.offers.some(o=>o.endsAt&&o.endsAt<=this.serverTime());
    if(!force&&this.authoritative&&!hasExpired&&this._refreshKey===this.save.getActiveStorageKey()&&nowMs-(this._lastRefreshAt||0)<15000)return;
    const generation=this.generation,key=this.save.getActiveStorageKey(),request=(this.refreshRequest||0)+1;this.refreshRequest=request;
    try{
      if(!accountManager.isGuest()){this.save.save();await accountManager.syncCloudSave().catch(()=>{});}
      const data=await(await this.backend).shopCall('gemShopOffers',{catalogVersion:6});
      if(request!==this.refreshRequest||generation!==this.generation||key!==this.save.getActiveStorageKey())return;
      this.clock={server:data.serverNow,local:performance.now()};this.checkoutAvailable=data.checkoutAvailable===true;this.managedPayments=data.managedPayments===true;this.taxBehavior=data.taxBehavior||null;this.event=data.event||null;this.offers=data.offers;this.pending=data.pending;this.dailyGift=data.dailyGift;this.gemPass=data.gemPass||monthlyGemPassStatus(this.rawGemPass||{},data.serverNow);this.firstPurchaseEligible=data.firstPurchaseEligible;this.dawnNavigatorClaimed=Boolean(data.dawnNavigatorOwned||data.dawnNavigatorClaimed);this.showcase=data.showcase;this.authoritative=true;this._lastRefreshAt=Date.now();this._refreshKey=key;
      if(this.matchesUser()&&this.gemPass?.active)maybeShowDailyGemPassPopup(this);
      if(this.ui.activeModal==='gem-shop')this.render();
      else if(this.ui.activeModal==='gem-shop-preview'){if(this.previewCollectionId&&String(this.previewOfferId).startsWith('preview_'))previewCollection(this,this.previewCollectionId,this.previewOnly);else this.preview(this.previewOfferId,this.previewOnly);}
    }catch{if(request===this.refreshRequest&&generation===this.generation){this.authoritative=false;this._lastRefreshAt=0;document.querySelectorAll('.celestial-emporium [data-buy],#gem-preview-buy,#celestial-claim-gift').forEach(button=>button.disabled=true);const el=document.getElementById('gem-store-status');if(el)el.textContent='Browsing collection · connect to load current offers and secure checkout.';}}
  }
  canEnter(){
    if((this.save.data.level||1)>=10)return true;
    this.ui.showToast('Starlight Emporium unlocks at Angler Level 10.');
    return false;
  }
  open(tab='gems',{force=false}={}){if(!this.canEnter())return false;preconnectStripeCheckout();this.tab=tab;this.generation++;this.ui.activeModal='gem-shop';this.render();const mc=document.getElementById('modal-content');if(mc)mc.scrollTop=0;this.refresh({force});if(this.returnSession)this.verifyReturn();}
  offerList(){return this.offers||shopOffers(this.save.data,Date.now(),{cosmetics:(this.save.data.ownedPremiumCosmetics||[]).map(id=>`premium:${id}`),gemPass:this.rawGemPass||{}});}
  card(o){
    const first=COSMETICS[o.rewards.cosmetics[0]],theme=first?.theme||(o.productId==='armory'?'sun':o.productId==='vault'?'violet':'moon');
    const expired=o.endsAt&&o.endsAt<=this.serverTime(),available=this.authoritative&&this.checkoutAvailable&&this.matchesUser()&&!ITCH_BUILD&&o.eligible&&!o.owned&&!expired;
    return `<article class="gem-card ${o.owned?'is-owned':''} ${!o.eligible?'is-locked':''}" data-theme="${theme}"><div class="gem-card-illustration">${gemArtwork(theme,o.productId)}<span class="gem-card-tag">${o.owned?'In your collection':!o.eligible?'Milestone collection':o.discount?`${o.discount}% offer savings`:o.repeatable?'Gem treasury':'Bundle exclusive'}</span></div><div class="gem-card-body"><h3>${escape(o.name)}</h3><p class="gem-card-description">${escape(o.description)}</p><div class="gem-card-rewards"><span><b>◈ ${count(o.rewards.gems)}</b> gems</span>${o.rewards.gold?`<span><b>✦ ${count(o.rewards.gold)}</b> gold</span>`:''}</div>${o.rewards.cosmetics.length?`<p class="gem-inclusions">${o.rewards.cosmetics.map(id=>escape(COSMETICS[id].name)).join(' · ')}</p>`:'<p class="gem-inclusions">Spend on the styles and rewards you choose.</p>'}${o.endsAt?`<p class="gem-countdown" data-until="${o.endsAt}">Offer refreshes soon</p>`:'<p class="gem-card-limit">'+(o.repeatable?'One-time payment · repeatable pack':'One purchase per captain · permanent cosmetics')+'</p>'}${!o.eligible?`<p class="gem-requirement">✧ Unlock at ${escape(o.requirement)}</p>`:''}<div class="gem-card-footer"><div class="gem-price">${o.discount?`<s>${money(o.regularAmount)}</s>`:''}<strong>${money(o.amount)}</strong><small>USD</small></div><button class="gem-preview-button" data-preview="${o.offerId}" aria-label="Preview ${escape(o.name)}">Preview <span aria-hidden="true">↗</span></button></div><button class="gem-buy" data-buy="${o.offerId}" ${available?'':'disabled'}>${o.owned?'Collected':!o.eligible?'Continue your voyage':expired?'Offer ended':!this.authoritative?'Checking availability…':!this.checkoutAvailable?'Purchases unavailable':!this.matchesUser()?'Sign in to purchase':'Purchase bundle'}</button></div></article>`;
  }
  render(){if(this.canEnter())return renderEmporium(this);}
  openPaymentHistory(){return openPaymentHistory(this);}
  tryPendingReturnView(){if(!this.pendingReturnView||this.ui.activeModal||this.ui.introPlaying)return false;const state=this.pendingReturnView,tab=this.returnTab||'gems';this.pendingReturnView=null;this.returnTab=null;this.open(tab,{force:true});if(state==='cancelled')this.setReturnMessage('Checkout was canceled. You can resume shopping when ready.');return true;}
  sceneOptions(){return{vessel:this.save.getUpgradeLevel('boatVessel'),hullStyle:this.save.getBoatHull?.()||'standard'};}
  equip(id,{render=true}={}){const c=COSMETICS[id];normalizePremium(this.save.data);if(!c||!this.save.data.ownedPremiumCosmetics.includes(id))return;this.save.data.premiumLoadout[c.slot]=this.save.data.premiumLoadout[c.slot]===id?null:id;this.save.save();accountManager.syncCloudSave().catch(()=>{});soundManager.playButtonClick();if(render)this.render();}
  previewCosmetic(id){if(this.canEnter())return previewCosmetic(this,id);}
  preview(id,only=null){if(this.canEnter())return previewEmporium(this,id,only);}
  async checkout(offerId){
    if(!this.canEnter()||this.checkoutBusy||!this.authoritative||!this.checkoutAvailable||!this.matchesUser()||ITCH_BUILD)return;
    const offer=this.offers?.find(o=>o.offerId===offerId);if(!offer?.eligible||offer.owned)return;if(offer.endsAt&&offer.endsAt<=this.serverTime()){const status=document.getElementById('gem-store-status');if(status)status.textContent='This offer has ended. Return to the Emporium for current collections.';document.getElementById('gem-preview-buy')?.setAttribute('disabled','');this.refresh({force:true});return;}
    this.checkoutBusy=true;document.querySelectorAll('[data-buy],#gem-preview-buy').forEach(b=>b.disabled=true);
    const status=document.getElementById('gem-store-status');if(status)status.textContent='Opening secure Stripe checkout…';
    const uid=this.uid,key=`${this.save.getActiveStorageKey()}_shop_checkout`;
    try{this.save.save();if(accountManager.needsCloudSync()){await accountManager.syncCloudSave();}if(!this.matchesUser(uid))throw Error('Your account changed.');
      const old=JSON.parse(localStorage.getItem(key)||'null'),pending=old&&old.offerId===offerId&&old.quoteId===offer.quoteId&&old.until>Date.now()?old:{offerId,quoteId:offer.quoteId,requestId:crypto.randomUUID(),until:Date.now()+31*60000};localStorage.setItem(key,JSON.stringify(pending));
      const url=await(await this.backend).startCheckout(offerId,uid,pending.requestId,pending.quoteId);if(!this.matchesUser(uid))throw Error('Your account changed.');
      try{sessionStorage.setItem('starlight_checkout_in_flight',JSON.stringify({tab:this.tab||'gems',offerId,at:Date.now()}));}catch{}
      window.location.assign(url);
    }catch(e){if(status)status.textContent=e.message||'Checkout is unavailable. Your balance has not changed.';if(['functions/failed-precondition','functions/invalid-argument','functions/aborted','functions/permission-denied','functions/unauthenticated'].includes(e.code))localStorage.removeItem(key);}
    finally{this.checkoutBusy=false;document.querySelectorAll('[data-buy]').forEach(b=>{const o=this.offers?.find(o=>o.offerId===b.dataset.buy);b.disabled=!this.matchesUser()||!this.authoritative||!this.checkoutAvailable||!o?.eligible||o.owned||!!(o.endsAt&&o.endsAt<=this.serverTime());});const preview=document.getElementById('gem-preview-buy');if(preview)preview.disabled=!this.matchesUser()||!this.authoritative||!this.checkoutAvailable||offer.owned||!offer.eligible||!!(offer.endsAt&&offer.endsAt<=this.serverTime());}
  }
  async claim(sessionId){
    if(this.busy||!this.matchesUser())return;this.busy=true;let session;const uid=this.uid;
    try{this.save.save();await accountManager.syncCloudSave();session=accountManager.cloudSession;if(!session||session.busy||!this.matchesUser(uid)||session.snapshot!==localStorage.getItem(this.save.getActiveStorageKey()))throw Error('Sync your captain progress and try again.');session.busy=true;
      const result=await(await this.backend).shopCall('claimGemShopRewards',{sessionId,revision:session.revision});if(!this.matchesUser(uid))return false;acceptServerSave(this.save,session,result);this.balance=result.gems;if(result.firstPurchaseBonus)this.firstPurchaseEligible=false;this.pending=(this.pending||[]).filter(id=>id!==sessionId);const el=globalThis.document?.getElementById('gem-wallet-total');if(el)el.textContent=count(this.save.getGemBalance());this.ui.updateHud?.();this.reveal({sessionId,name:'Your celestial treasures',rewards:result.rewards,firstPurchaseBonus:result.firstPurchaseBonus,isMonthlyPass:!!result.isMonthlyPass});return true;
    }catch(e){this.ui.showToast(e.message||'Your treasures are safe. Reconnect to reveal them.');return false;}finally{if(session)session.busy=false;this.busy=false;}
  }
  async claimGift(){
    if(this.busy||!this.authoritative||!this.matchesUser()||ITCH_BUILD)return false;
    this.busy=true;const uid=this.uid,storage=this.save.getActiveStorageKey(),key=`${storage}_shop_gift`;
    try{
      const previous=JSON.parse(localStorage.getItem(key)||'null'),pending=previous||{requestId:crypto.randomUUID()};localStorage.setItem(key,JSON.stringify(pending));
      const result=await(await this.backend).shopCall('claimGemShopGift',{requestId:pending.requestId});
      if(this.uid!==uid||storage!==this.save.getActiveStorageKey()||!this.matchesUser(uid))return false;
      this.balance=result.gems;this.mergeOwnership(result.cosmetics||[]);this.dailyGift=result.dailyGift;this.clock={server:result.serverNow,local:performance.now()};this._lastRefreshAt=Date.now();
      const cloud=accountManager.cloudSession;
      if(result.granted){
        if(result.snapshot&&cloud&&cloud.snapshot===localStorage.getItem(storage)){acceptServerSave(this.save,cloud,result);}
        else{
          if(Number.isSafeInteger(result.revision)&&cloud)cloud.revision=result.revision;
          const r=result.rewards||{};
          if(r.gold>0||r.crates?.length||r.buff){
            this.save.mutateAtomically(()=>{
              if(r.gold>0){this.save.data.coins=(this.save.data.coins||0)+r.gold;this.save.data.stats||={};this.save.data.stats.totalGoldEarned=(this.save.data.stats.totalGoldEarned||0)+r.gold;}
              if(r.buff?.id){this.save.data.buffs||={};this.save.data.buffs[r.buff.id]=Math.max(Number(this.save.data.buffs[r.buff.id])||0,result.serverNow||Date.now())+(r.buff.durationMs||240000);}
              if(Array.isArray(r.crates))for(const rank of r.crates)this.save.awardSealedCrate?.(rank);
            });
          }
        }
      }
      this.save.save();localStorage.removeItem(key);updateDailyHud(this.ui);this.ui.updateHud?.();
      if(result.granted)this.reveal({sessionId:`gift_${result.dailyGift.day}`,source:'daily',name:result.rewards?.surpriseName?`Your daily Tideglass gift · ${result.rewards.surpriseName}`:'Your daily Tideglass gift',rewards:result.rewards});
      else{this.ui.showToast(result.duplicate&&result.dailyGift.available?"Previous gift recovered. Today's shop gift is ready to collect.":'Your shop gift is already collected today.');this.render();}
      return !!result.granted;
    }catch(error){if(['functions/failed-precondition','functions/invalid-argument','functions/aborted','functions/permission-denied','functions/unauthenticated'].includes(error.code))localStorage.removeItem(key);this.ui.showToast(error.message||'Your gift is safe. Reconnect and try again.');return false;}
    finally{this.busy=false;}
  }
  openGemPassPopup(options={}){return openGemPassPopup(this,options);}
  tryPendingDailyPassPopup(){if(this._pendingDailyPassPopup&&this.matchesUser()&&this.gemPass?.active)return maybeShowDailyGemPassPopup(this);return false;}
  async claimGemPassDaily(){
    if(this.busy||!this.matchesUser()||ITCH_BUILD)return{granted:false};
    this.busy=true;const uid=this.uid,storage=this.save.getActiveStorageKey(),key=`${storage}_gem_pass_claim`;
    try{
      const previous=JSON.parse(localStorage.getItem(key)||'null'),pending=previous||{requestId:crypto.randomUUID()};localStorage.setItem(key,JSON.stringify(pending));
      const result=await(await this.backend).shopCall('claimGemPassDaily',{requestId:pending.requestId});
      if(this.uid!==uid||storage!==this.save.getActiveStorageKey()||!this.matchesUser(uid))return{granted:false};
      if(Number.isSafeInteger(result.gems))this.balance=result.gems;
      if(result.gemPass)this.gemPass=result.gemPass;
      if(Number.isFinite(result.serverNow))this.clock={server:result.serverNow,local:performance.now()};
      localStorage.removeItem(key);
      const el=globalThis.document?.getElementById('gem-wallet-total');if(el)el.textContent=count(this.save.getGemBalance());
      this.ui.updateHud?.();
      if(this.ui.activeModal==='gem-shop')this.render();
      return result;
    }catch(error){
      if(['functions/failed-precondition','functions/invalid-argument','functions/aborted','functions/permission-denied','functions/unauthenticated'].includes(error.code))localStorage.removeItem(key);
      throw error;
    }finally{this.busy=false;}
  }
  async openEmporiumCrate(crateId){
    const crate=EMPORIUM_CRATE_BY_ID[crateId];if(!crate||this.busy)return null;
    const balance=this.save.getGemBalance();
    if(balance<crate.gemPrice){this.insufficient(crate.gemPrice,balance);return null;}
    const isGuestOrItch=accountManager.isGuest()||ITCH_BUILD;
    if(isGuestOrItch){
      const earned=this.save.data.gems||0;
      if(earned<crate.gemPrice){this.insufficient(crate.gemPrice,earned);return null;}
      const ownership={ownedCosmetics:this.save.data.ownedPremiumCosmetics||[],ownedBoatSkins:this.save.data.ownedBoatSkins||[],ownedTrinkets:this.save.data.ownedBoatTrinkets||[]};
      const outcome=resolveEmporiumCrateRoll(crateId,ownership);
      this.save.mutateAtomically(()=>{
        this.save.data.gems=Math.max(0,(this.save.data.gems||0)-crate.gemPrice+(outcome.gems||0));
        if(outcome.gold>0){this.save.data.coins=(this.save.data.coins||0)+outcome.gold;this.save.data.stats||={};this.save.data.stats.totalGoldEarned=(this.save.data.stats.totalGoldEarned||0)+outcome.gold;}
        if(outcome.cosmetics?.length)this.mergeOwnership(outcome.cosmetics.map(id=>`premium:${id}`));
        if(outcome.boatSkins?.length){this.save.data.ownedBoatSkins||=['default'];for(const s of outcome.boatSkins)if(!this.save.data.ownedBoatSkins.includes(s))this.save.data.ownedBoatSkins.push(s);}
        if(outcome.boatTrinkets?.length){this.save.data.ownedBoatTrinkets||=['none'];for(const t of outcome.boatTrinkets)if(!this.save.data.ownedBoatTrinkets.includes(t))this.save.data.ownedBoatTrinkets.push(t);}
        this.save.data.stats||={};
        this.save.data.stats.totalCratesOpened=(this.save.data.stats.totalCratesOpened||0)+1;
      });
      this.save.save();
      const el=globalThis.document?.getElementById('gem-wallet-total');if(el)el.textContent=count(this.save.getGemBalance());
      this.ui.updateHud?.();
      return outcome;
    }
    if(!this.ready||!this.matchesUser()){this.ui.showToast('Connect your captain account before opening Emporium crates.');return null;}
    this.busy=true;const uid=this.uid,storage=this.save.getActiveStorageKey(),key=`${storage}_emp_crate_open`;let session;
    try{
      this.save.save();await accountManager.syncCloudSave();session=accountManager.cloudSession;
      if(!session||session.busy||!this.matchesUser(uid)||session.snapshot!==localStorage.getItem(storage))throw Error('Sync your captain progress and try again.');
      session.busy=true;
      const previous=JSON.parse(localStorage.getItem(key)||'null');
      const pending=previous||{crateId,requestId:crypto.randomUUID()};localStorage.setItem(key,JSON.stringify(pending));
      const result=await(await this.backend).shopCall('openEmporiumCrate',{crateId:pending.crateId,requestId:pending.requestId,revision:session.revision});
      if(!this.matchesUser(uid))return null;
      acceptServerSave(this.save,session,result);
      if(Number.isSafeInteger(result.gems))this.balance=result.gems;
      this.mergeOwnership(result.cosmetics||[]);
      localStorage.removeItem(key);
      if(previous&&previous.crateId!==crateId)this.ui.showToast('Previous crate opening recovered. Select your next crate to open.');
      const el=globalThis.document?.getElementById('gem-wallet-total');if(el)el.textContent=count(this.save.getGemBalance());
      this.ui.updateHud?.();
      return result.outcome;
    }catch(error){
      if(['functions/failed-precondition','functions/invalid-argument','functions/aborted','functions/permission-denied','functions/unauthenticated'].includes(error.code))localStorage.removeItem(key);
      if(error.details?.reason==='insufficient-gems'){this.insufficient(error.details.cost,error.details.balance);return null;}
      this.ui.showToast(error.message||'Unable to open this crate right now. Your gems are safe.');
      return null;
    }finally{if(session)session.busy=false;this.busy=false;}
  }
  setReturnMessage(message){this.returnMessage=message;const el=globalThis.document?.getElementById('gem-return-status');if(el){el.hidden=false;el.textContent=message;}}
  stopReturnRetry(){if(this.returnRetryTimer)clearTimeout(this.returnRetryTimer);this.returnRetryTimer=null;}
  scheduleReturnRetry(){
    if(this.returnRetryTimer||!this.returnSession||!this.matchesUser())return;
    const attempts=this.returnRetryAttempts||0;if(attempts>=8){this.setReturnMessage('Payment confirmation is taking longer. Your purchase reference is saved. Use Purchase history to check delivery.');return;}
    this.returnRetryAttempts=attempts+1;this.returnRetryTimer=setTimeout(()=>{this.returnRetryTimer=null;this.verifyReturn();},Math.min(15000,1000*2**attempts));this.returnRetryTimer.unref?.();
  }
  clearReturn(){this.stopReturnRetry();this.returnSession=null;this.returnRetryAttempts=0;sessionStorage.removeItem('starlight_checkout_return');try{sessionStorage.removeItem('starlight_checkout_in_flight');}catch{}localStorage.removeItem(`${this.save.getActiveStorageKey()}_shop_checkout`);}
  async verifyReturn(){
    if(this.verifying||!this.returnSession||!this.matchesUser())return;
    this.verifying=true;const id=this.returnSession,uid=this.uid;
    try{
      const data=await(await this.backend).shopCall('paymentAccount',{op:'status',sessionId:id});
      if(!this.matchesUser(uid))return;
      const receipt=data.receipt;if(!receipt){
        if(['expired','failed'].includes(data.checkout?.status)){this.setReturnMessage(data.checkout.status==='expired'?'This Checkout expired without a confirmed payment. Choose a current offer to try again.':'This payment failed. Your balance was not credited. Choose a current offer to try again.');this.clearReturn();return;}
        this.setReturnMessage('Confirming your payment. Rewards arrive after server verification. You can keep playing.');this.scheduleReturnRetry();return;
      }
      if(receipt.deliveryBlocked&&!receipt.refunded&&(!receipt.refundPending||receipt.refundStatus==='requires_action')){
        if(this.refundNoticeStatus!=='attention'){this.refundNoticeStatus='attention';this.ui.showToast('Your refund needs attention. Please contact support with your checkout reference: '+id+'. No extra rewards were delivered.');}
        return;
      }
      if(receipt.refundPending){
        if(this.refundNoticeStatus!=='pending'){this.refundNoticeStatus='pending';this.ui.showToast('A refund is being processed; no extra rewards were delivered.');}
        this.scheduleReturnRetry();
        return;
      }
      if(receipt.refunded){this.clearReturn();this.setReturnMessage('This payment was refunded. See Purchase history for its status.');if(this.ui.activeModal==='gem-shop')this.refresh({force:true});return;}
      if(!receipt.claimed){const claimed=await this.claim(id);if(!claimed){this.scheduleReturnRetry();return;}}else this.reveal(receipt);
      this.clearReturn();this.setReturnMessage('Purchase verified. Your treasures have arrived.');
      if(this.ui.activeModal==='gem-shop')this.refresh({force:true});
    }catch(error){if(error.code==='functions/permission-denied'){this.setReturnMessage('Sign in to the captain account used for this purchase.');this.stopReturnRetry();}else{this.setReturnMessage('Waiting for payment confirmation. Your reference is saved; reconnect or check Purchase history.');this.scheduleReturnRetry();}}
    finally{this.verifying=false;}
  }
  confirmGemBundlePurchase(collectionId){
    const c=COLLECTION_BY_ID[collectionId];
    if(!c?.companionCollection||this.busy)return Promise.resolve(false);
    const effectiveOwned=[...new Set([...(this.cosmetics||[]),...((this.save.data.ownedPremiumCosmetics||[]).map(id=>`premium:${id}`))])];
    const pricing=collectionGemPrice(c,effectiveOwned);
    const cost=pricing.gemTotal;
    if(!pricing.newItems.length||cost<=0){this.ui.showToast('You already own every item in this companion bundle.');return Promise.resolve(false);}
    const balance=this.save.getGemBalance();
    if(balance<cost){this.insufficient(cost,balance);return Promise.resolve(false);}
    if(typeof document==='undefined'||typeof document.createElement!=='function'||!document.body){
      return this.purchaseCompanionBundleWithGems(collectionId,{confirmed:true});
    }
    document.getElementById('celestial-gem-confirm')?.remove();
    const previous=document.activeElement,dialog=document.createElement('dialog');
    const familiar=COSMETICS[c.pieces.familiar],gemIco=gemBadgeSvg('emp-gem-ico');
    dialog.id='celestial-gem-confirm';
    dialog.className='gem-shortfall celestial-gem-confirm';
    dialog.setAttribute('aria-labelledby','celestial-gem-confirm-title');
    dialog.innerHTML=`<div class="gem-shortfall-art celestial-confirm-art">${gemArtwork(c.motif,c.pieces.familiar)}</div><span class="gem-eyebrow">Confirm Starlight Gem Purchase</span><h2 id="celestial-gem-confirm-title">${escape(familiar?.name||c.name)}</h2><p class="celestial-confirm-sub">${escape(c.name)} · ${pricing.newItems.length} permanent ${pricing.newItems.length===1?'piece':'pieces'}</p><dl class="celestial-confirm-ledger"><div><dt>Your balance</dt><dd>${gemIco} <span>${count(balance)}</span></dd></div><div><dt>Bundle cost</dt><dd class="is-cost">${gemIco} <span>−${count(cost)}</span></dd></div><div class="is-total"><dt>Remaining Gems</dt><dd>${gemIco} <span>${count(balance-cost)}</span></dd></div></dl><p class="gem-muted">This unlocks the bundle immediately using Starlight Gems and is final. <a href="/terms-of-service" target="_blank" rel="noopener">Terms</a> · <a href="/privacy-policy" target="_blank" rel="noopener">Privacy</a> · <a href="/refunds.html" target="_blank" rel="noopener">Refunds</a></p><div class="celestial-confirm-actions"><button type="button" class="gem-buy" data-cancel-confirm>Cancel</button><button type="button" class="gem-primary" data-confirm-buy>${gemIco} <span>Spend ${count(cost)} Gems</span></button></div>`;
    document.body.append(dialog);
    dialog.showModal();
    soundManager.playButtonClick();
    return new Promise(resolve=>{
      let settled=false;
      const finish=value=>{
        if(settled)return;settled=true;
        if(dialog.open)dialog.close();
        dialog.remove();
        if(previous?.isConnected)previous.focus?.();
        resolve(value);
      };
      dialog.addEventListener('keydown',event=>event.stopPropagation());
      dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
      dialog.querySelector('[data-cancel-confirm]').onclick=()=>finish(false);
      const confirmBtn=dialog.querySelector('[data-confirm-buy]');
      confirmBtn.onclick=async()=>{
        confirmBtn.disabled=true;
        confirmBtn.querySelector('span').textContent='Unlocking…';
        try{
          const result=await this.purchaseCompanionBundleWithGems(collectionId,{confirmed:true});
          finish(result);
        }catch{finish(false);}
      };
    });
  }
  async purchaseCompanionBundleWithGems(collectionId,{confirmed=false}={}){
    const c=COLLECTION_BY_ID[collectionId];
    if(!c?.companionCollection||this.busy)return false;
    if(!confirmed&&typeof globalThis.document?.createElement==='function'&&globalThis.document?.body){
      return this.confirmGemBundlePurchase(collectionId);
    }
    const effectiveOwned=[...new Set([...(this.cosmetics||[]),...((this.save.data.ownedPremiumCosmetics||[]).map(id=>`premium:${id}`))])];
    const pricing=collectionGemPrice(c,effectiveOwned);
    const cost=pricing.gemTotal;
    if(!pricing.newItems.length||cost<=0){this.ui.showToast('You already own every item in this companion bundle.');return false;}
    const balance=this.save.getGemBalance();
    if(balance<cost)return this.insufficient(cost,balance);
    if(accountManager.isGuest()||ITCH_BUILD||(!accountManager.cloudSession&&(this.save.data.gems||0)>=cost)){
      const earned=this.save.data.gems||0;
      if(earned<cost)return this.insufficient(cost,earned);
      this.save.mutateAtomically(()=>{
        this.save.data.gems=Math.max(0,(this.save.data.gems||0)-cost);
        this.mergeOwnership(pricing.newItems.map(id=>`premium:${id}`));
      });
      this.save.save();
      const el=globalThis.document?.getElementById('gem-wallet-total');if(el)el.textContent=count(this.save.getGemBalance());
      this.ui.updateHud?.();
      this.reveal({sessionId:`gem_bundle_${collectionId}_${Date.now()}`,source:'bundle',name:c.name,rewards:{gems:0,gold:0,cosmetics:pricing.newItems}});
      return true;
    }
    if(!this.ready||!this.matchesUser()){this.ui.showToast('Connect your captain account before unlocking this companion bundle.');return false;}
    this.busy=true;const uid=this.uid,storage=this.save.getActiveStorageKey(),key=`${storage}_companion_gem_bundle`;let session;
    try{
      this.save.save();await accountManager.syncCloudSave();session=accountManager.cloudSession;
      if(!session||session.busy||!this.matchesUser(uid)||session.snapshot!==localStorage.getItem(storage))throw Error('Sync your captain progress and try again.');
      session.busy=true;
      const previous=JSON.parse(localStorage.getItem(key)||'null');
      const pending=previous||{collectionId,requestId:crypto.randomUUID()};localStorage.setItem(key,JSON.stringify(pending));
      const result=await(await this.backend).shopCall('buyGemStyles',{collectionId:pending.collectionId,requestId:pending.requestId,revision:session.revision});
      if(!this.matchesUser(uid))return false;
      acceptServerSave(this.save,session,result);
      if(Number.isSafeInteger(result.gems))this.balance=result.gems;
      this.mergeOwnership(result.cosmetics||[]);
      localStorage.removeItem(key);
      if(this.authoritative)this.offers=null;
      const el=globalThis.document?.getElementById('gem-wallet-total');if(el)el.textContent=count(this.save.getGemBalance());
      this.ui.updateHud?.();
      this.reveal({sessionId:`gem_bundle_${pending.requestId}`,source:'bundle',name:c.name,rewards:result.rewards||{gems:0,gold:0,cosmetics:pricing.newItems}});
      return true;
    }catch(e){
      if(['functions/failed-precondition','functions/invalid-argument','functions/aborted','functions/permission-denied','functions/unauthenticated'].includes(e.code))localStorage.removeItem(key);
      if(e.details?.reason==='insufficient-gems')return this.insufficient(e.details.cost,e.details.balance);
      this.ui.showToast(e.message||'Unable to purchase this companion bundle.');
      return false;
    }finally{if(session)session.busy=false;this.busy=false;}
  }
  isDawnNavigatorOwned(){
    const data=this.save?.data||{};
    if(!this.matchesUser())return hasDawnNavigatorOwned(data,[],{});
    return hasDawnNavigatorOwned(data,this.cosmetics||[],{...(this.walletFlags||{}),dawnNavigatorClaimed:this.dawnNavigatorClaimed||this.walletFlags?.dawnNavigatorClaimed});
  }
  async claimDawnNavigator(){
    if(!this.canEnter()||this.busy)return false;
    if(this.isDawnNavigatorOwned()){
      this.ui.showToast('Dawn Navigator is already in your collection.');
      if(this.ui.activeModal==='gem-shop')this.render();
      return false;
    }
    const isGuestOrItch=accountManager.isGuest()||ITCH_BUILD;
    if(isGuestOrItch){
      this.save.mutateAtomically(()=>{
        this.save.data.dawnNavigatorClaimed=true;
        this.mergeOwnership(DAWN_NAVIGATOR_PIECES.map(id=>`premium:${id}`));
      });
      this.save.save();
      this.ui.updateHud?.();
      this.reveal({sessionId:`dawn_claim_guest_${Date.now()}`,source:'dawn',name:COLLECTION_BY_ID[FIRST_PURCHASE_SET].name,rewards:{gems:0,gold:0,cosmetics:[...DAWN_NAVIGATOR_PIECES]}});
      return true;
    }
    if(!this.matchesUser()){
      this.ui.showToast('Sign in to claim Dawn Navigator.');
      return false;
    }
    this.busy=true;const uid=this.uid,storage=this.save.getActiveStorageKey(),key=`${storage}_dawn_navigator_claim`;let session;
    try{
      this.save.save();await accountManager.syncCloudSave();session=accountManager.cloudSession;
      if(!session||session.busy||!this.matchesUser(uid)||session.snapshot!==localStorage.getItem(storage))throw Error('Sync your captain progress and try again.');
      session.busy=true;
      const previous=JSON.parse(localStorage.getItem(key)||'null');
      const pending=previous||{claimCollection:FIRST_PURCHASE_SET,requestId:crypto.randomUUID()};
      localStorage.setItem(key,JSON.stringify(pending));
      const result=await(await this.backend).shopCall('buyGemStyles',{claimCollection:pending.claimCollection,requestId:pending.requestId,revision:session.revision});
      if(!this.matchesUser(uid))return false;
      acceptServerSave(this.save,session,result);
      this.dawnNavigatorClaimed=true;
      this.firstPurchaseEligible=false;
      this.walletFlags={...(this.walletFlags||{}),dawnNavigatorClaimed:true,bundleProducts:[...new Set([...(this.walletFlags?.bundleProducts||[]),FIRST_PURCHASE_SET])]};
      if(Array.isArray(result.cosmetics))this.cosmetics=result.cosmetics;
      this.mergeOwnership(result.cosmetics||DAWN_NAVIGATOR_PIECES.map(id=>`premium:${id}`));
      localStorage.removeItem(key);
      this.save.save();
      this.ui.updateHud?.();
      if(result.granted){
        this.reveal({sessionId:`dawn_claim_${pending.requestId}`,source:'dawn',name:COLLECTION_BY_ID[FIRST_PURCHASE_SET].name,rewards:result.rewards||{gems:0,gold:0,cosmetics:[...DAWN_NAVIGATOR_PIECES]}});
        return true;
      }
      this.ui.showToast('Dawn Navigator is already in your collection.');
      if(this.ui.activeModal==='gem-shop')this.render();
      else if(this.ui.activeModal==='gem-shop-preview'&&this.previewCollectionId===FIRST_PURCHASE_SET)previewCollection(this,FIRST_PURCHASE_SET,this.previewOnly);
      return false;
    }catch(e){
      if(['functions/failed-precondition','functions/invalid-argument','functions/aborted','functions/permission-denied','functions/unauthenticated'].includes(e.code))localStorage.removeItem(key);
      this.ui.showToast(e.message||'Unable to claim Dawn Navigator right now. Your progress is safe.');
      return false;
    }finally{if(session)session.busy=false;this.busy=false;}
  }
  reveal(receipt){if(receipt.isMonthlyPass)return openGemPassPopup(this,{purchased:true});return revealEmporium(this,receipt);}
}
