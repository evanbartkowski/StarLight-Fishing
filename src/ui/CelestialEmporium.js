import {drawEmporiumCompanion} from '../rendering/EmporiumCompanionArt.js';
import {activeShopEvent} from '../../functions/shared/ShopEvents.js';
import { accountManager } from '../systems/AccountManager.js';
import { premiumPurchase } from '../systems/PremiumPurchases.js';
import { ITCH_BUILD, OFFICIAL_SITE } from '../platform/itchHost.js';
import { COSMETICS } from '../../functions/shared/GemShopCatalog.js';
import { COLLECTIONS, COLLECTION_BY_ID, COSMETIC_SLOTS, SLOT_LABELS, FIRST_PURCHASE_SET, FREE_COLLECTION, hasDawnNavigatorOwned, collectionGemPrice, showcaseWindow, dailyGiftStatus } from '../../functions/shared/CelestialCollections.js';
import { MONTHLY_GEM_PASS, monthlyGemPassStatus } from '../../functions/shared/MonthlyGemPass.js';
import { EMPORIUM_CRATES } from '../../functions/shared/EmporiumCrates.js';
import { CRATE_RANKS, CRATE_GEM_PRICES } from '../data/CrateData.js';
import { collectionIllustration } from '../rendering/CollectionArtwork.js';
import { gemArtwork, startShopScene } from '../rendering/GemShopArt.js';
import { monthlyPassArtwork, emporiumCrateSvg, gemBadgeSvg } from '../rendering/EmporiumCrateArt.js';
import { drawChest } from '../rendering/ChestArtwork.js';
import { openEmporiumCrateOddsModal, openClassicCrateOddsModal, runEmporiumCrateOpening } from './EmporiumCrateOpener.js';
import { openGemPassPopup } from './GemPassPopup.js';
import { profilePreviewMarkup } from './PremiumProfile.js';
import { soundManager } from '../audio/SoundManager.js';

const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const money=cents=>usd.format(cents/100);
const number=n=>Math.max(0,n||0).toLocaleString('en-US');
const tabs=[['showcase','Sales & bundles'],['gems','Gem treasury'],['crates','Mystery crates'],['signature','Signature collections'],['realms','Realm collections'],['moments','Moments & atmosphere'],['season','Seasonal archive'],['voyages','Voyage bundles']];
const fullOffer=(shop,id)=>shop.offerList().find(o=>o.collectionId===id&&!o.pieceSlot);
const eligible= (shop,offer)=>!!(offer&&shop.authoritative&&shop.checkoutAvailable&&shop.matchesUser()&&!ITCH_BUILD&&offer.eligible&&!offer.owned&&(!offer.endsAt||offer.endsAt>shop.serverTime()));
function buyLabel(shop,offer){
 if(offer?.owned)return 'In your collection';
 if(!offer?.eligible)return offer?.available===false?'Returns to the Showcase':offer?.requirement||'Continue your voyage';
 if(!shop.authoritative)return 'Checking availability…';
 if(!shop.checkoutAvailable||ITCH_BUILD)return 'Purchases unavailable';
 if(!shop.matchesUser())return 'Sign in to purchase';
 return `${money(offer.amount)} USD`;
}
function collectionCard(shop,collection,catalog){
 const o=catalog.find(o=>o.collectionId===collection.id&&!o.pieceSlot);if(!o)return'';
 const count=Object.keys(collection.pieces).length,owned=o.pricing?.ownedItems.length||0,active=o.section==='showcase';
 const gemCost=collection.companionCollection?(Number.isSafeInteger(o.gemPrice)?o.gemPrice:collectionGemPrice(collection,(shop.save.data.ownedPremiumCosmetics||[]).map(id=>`premium:${id}`)).gemTotal):null;
 const gemIco=gemBadgeSvg('emp-gem-ico');
 const isDual=!!(collection.companionCollection&&!o.owned);
 const priceBlock=collection.companionCollection
  ?`<div class="celestial-card-price is-companion"><div class="celestial-usd-primary">${o.owned?'<span>Collected</span>':`<b>${money(o.amount)}</b> <small>USD</small>${o.discount?`<em class="celestial-best-value">Best value</em>`:''}`}</div>${!o.owned?`<div class="celestial-price-reference is-gem-ref"><span class="celestial-gem-alt-inline"><span class="celestial-alt-or">or</span>${gemIco}<b>${number(gemCost)}</b><span>Gems</span></span></div>`:''}</div>`
  :`<div class="celestial-card-price"><span>${o.owned?'Collected':`<b>${money(o.amount)}</b> <small>USD</small>`}</span>${!o.owned?`<span class="celestial-price-reference">${o.discount?`${o.discount}% below `:''}${o.discount?`<s>${money(o.pricing.subtotal)}</s>`:money(o.pricing.subtotal)} in individual pieces</span>`:''}</div>`;
 return `<article class="celestial-collection-card ${o.owned?'is-collected':''} ${collection.companionCollection?'is-companion-card':''}" data-collection="${collection.id}"><button class="celestial-art-button" data-preview="${o.offerId}" aria-label="Preview ${escape(collection.name)}">${collectionIllustration(collection,{backdrop:!!collection.companionCollection})}${collection.companionCollection?`<canvas class="shelf-companion" data-portrait="${collection.pieces.familiar}" width="480" height="340" aria-hidden="true"></canvas>`:''}${collection.signature?`<canvas class="signature-promo" data-promo="${collection.id}" aria-hidden="true"></canvas>`:''}${o.discount>=30&&!o.owned?`<span class="emporium-discount-badge">-${o.discount}%</span>`:''}<span class="celestial-card-caption">${active?'In the Celestial Showcase':collection.companionCollection?'Bundle-exclusive exotic companion':collection.realm?`${escape(collection.realmName)} · Realm ${collection.realm}`:collection.supporter?'A light for the next voyager':collection.season?'Seasonal collection · returns regularly':'Matching cosmetic set'}</span></button><div class="celestial-collection-copy"><h3>${escape(collection.name)}</h3><p>${escape(collection.story)}</p><div class="celestial-collection-facts"><span>${count-owned} new ${count-owned===1?'piece':'pieces'}${owned?` · ${owned} owned`:''}</span><span>${collection.signature&&!o.pieceSlot?'25 Gems + capped gold':'Appearance only'}</span></div>${collection.signature?`<p class="signature-bundle-rewards">${number(o.rewards.gems)} Gems &bull; ${shop.matchesUser()?`${number(o.rewards.gold)} gold at your current level.`:'Gold scales with level, up to 20,000. Sign in for your gold quote.'} One bundle purchase per captain.</p>`:''}${owned&&!o.owned?`<p class="celestial-ownership">${money(o.pricing.ownedCredit)} in owned pieces credited before your set discount.</p>`:''}${o.returnsAt?`<p class="celestial-clock" data-until="${o.returnsAt}" data-clock-label="Returns in"></p>`:o.endsAt?`<p class="celestial-clock" data-until="${o.endsAt}" data-clock-label="${active?'Showcase changes':'Season ends'}"></p>`:'<p class="celestial-clock">'+(collection.supporter?'An enduring collection, with no countdown.':'A permanent addition to your cosmetic collection.')+'</p>'}${priceBlock}<div class="celestial-card-actions ${isDual?'is-dual':''}"><button class="gem-preview-button" data-preview="${o.offerId}">Explore all ${count} pieces ↗</button>${isDual?`<div class="celestial-dual-buy"><button class="gem-buy" data-buy="${o.offerId}" ${eligible(shop,o)?'':'disabled'}>${escape(buyLabel(shop,o))}</button><button class="gem-buy gem-buy-with-gems" data-buy-gems="${collection.id}">${gemIco} <span>${number(gemCost)} Gems</span></button></div>`:`<button class="gem-buy" data-buy="${o.offerId}" ${eligible(shop,o)?'':'disabled'}>${escape(buyLabel(shop,o))}</button>`}</div></div></article>`;
}
function giftPanel(shop){
 const status=shop.dailyGift||dailyGiftStatus({},shop.serverTime()),signed=shop.matchesUser(),next=status.nextKeepsake;
 const progressText=`${status.claimCount} ${status.claimCount===1?'visit':'visits'} collected${next?` · ${escape(COSMETICS[next.id].name)} in ${next.claimsAway} ${next.claimsAway===1?'visit':'visits'}`:' · Tideglass set complete'}.`;
 const varietyCopy=status.rewards.cosmetics.length?`1 free gem + ${escape(COSMETICS[status.rewards.cosmetics[0]].name)}.`:'1 free Starlight Gem, with a chance of a Sealed Crate, Tide Blessing, or Gold Satchel.';
 if(!status.available){
  return `<details class="celestial-free-gift celestial-free-gift-collapsed is-claimed" data-daily-gift-collapsed="true" aria-label="Daily free shop gift (collected today)"><summary class="celestial-free-gift-summary"><span class="celestial-gift-mini-icon" aria-hidden="true">${gemArtwork('aurora','tideglass-title')}</span><span class="celestial-gift-summary-copy"><strong>Today’s Gift · Collected today</strong><small>${progressText}</small></span><span class="celestial-clock" data-until="${status.nextReset}" data-clock-label="Next free gift"></span><span class="celestial-gift-chevron" aria-hidden="true">▾</span></summary><div class="celestial-free-gift-body"><div><h3>Today’s gift is yours</h3><p>Next gift: ${varietyCopy} No purchase needed.</p><p class="celestial-gift-progress">${progressText}</p></div><div class="celestial-gift-actions"><button class="gem-primary" id="celestial-claim-gift" disabled>Collected today</button><button class="gem-preview-button" data-preview-set="${FREE_COLLECTION}">See the free Tideglass set ↗</button></div></div></details>`;
 }
 return `<section class="celestial-free-gift ${signed&&status.available?'is-ready':''}" aria-label="Daily free shop gift"><div class="celestial-gift-icon" aria-hidden="true">${gemArtwork('aurora','tideglass-title')}</div><div><h3>Your daily shop gift</h3><p>${varietyCopy} No purchase needed.</p><p class="celestial-gift-progress">${progressText}</p><span class="celestial-clock" data-until="${status.nextReset}" data-clock-label="Gift refreshes"></span></div><div class="celestial-gift-actions"><button class="gem-primary" id="celestial-claim-gift" ${signed&&shop.authoritative&&status.available&&!shop.busy&&!ITCH_BUILD?'':'disabled'}>${!signed?'Sign in to collect':'Collect free gift'}</button><button class="gem-preview-button" data-preview-set="${FREE_COLLECTION}">See the free Tideglass set ↗</button></div></section>`;
}
function monthlyPassHero(shop,catalog){
 const passOffer=catalog.find(o=>o.isMonthlyPass||o.productId===MONTHLY_GEM_PASS.id);
 const pass=shop.gemPass||monthlyGemPassStatus(shop.rawGemPass||{},shop.serverTime());
 const signed=shop.matchesUser(),canCheckout=!!(passOffer&&eligible(shop,passOffer)&&pass.canRenew);
 const expiresLabel=pass.expiresAt?new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(pass.expiresAt))+' UTC':'';
 const buyText=!signed?'Sign in to activate':!shop.authoritative?'Checking availability…':!shop.checkoutAvailable||ITCH_BUILD?'Purchases unavailable':!pass.canRenew?'Maximum 180 days active':pass.active?`Extend +30 Days · ${money(MONTHLY_GEM_PASS.amount)}`:`Activate 30-Day Pass · ${money(MONTHLY_GEM_PASS.amount)}`;
 const gemIco=(cls='')=>gemBadgeSvg(`emp-gem-ico ${cls}`.trim());
 return `<section class="celestial-gem-pass ${pass.active?'is-active':''}" aria-label="${escape(MONTHLY_GEM_PASS.name)}">
  <div class="celestial-gem-pass-sky" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i class="celestial-pass-star" style="--i:${i};left:${4+(i*23)%92}%;top:${10+(i*37)%78}%;font-size:${8+i%3*2}px">✦</i>`).join('')}</div>
  <div class="celestial-gem-pass-art">${monthlyPassArtwork('hero')}</div>
  <div class="celestial-gem-pass-copy">
   <span class="celestial-pass-badge">${pass.active?`Active Pass · ${pass.remainingDays} ${pass.remainingDays===1?'day':'days'} remaining`:'Ongoing 30-Day Value Pass'}</span>
   <h3>${escape(MONTHLY_GEM_PASS.name)}</h3>
   <p class="celestial-pass-desc">${escape(MONTHLY_GEM_PASS.description)}</p>
   <div class="celestial-pass-pillars">
    <span><b>${gemIco()} ${MONTHLY_GEM_PASS.instantGems}</b> instant gems</span>
    <span><b>${gemIco()} +${MONTHLY_GEM_PASS.dailyGems}</b> gems daily × 30 days</span>
    <span><b>${gemIco()} ${MONTHLY_GEM_PASS.totalGems}</b> total gems (over 5× a $4.99 Gem Chest)</span>
   </div>
   ${pass.active?`<div class="celestial-pass-live"><span>Total earned: <b>${gemIco()} ${number(pass.totalGemsEarned)}</b></span><span>Expires: <b>${escape(expiresLabel)}</b></span>${pass.claimedToday?`<span class="celestial-clock" data-until="${pass.nextReset}" data-clock-label="Next daily gems"></span>`:'<span class="celestial-pass-ready">Today’s +5 Gems ready to claim!</span>'}</div>`:''}
   <p class="celestial-pass-terms">${escape(MONTHLY_GEM_PASS.terms)}</p>
  </div>
  <div class="celestial-gem-pass-cta">
   <div class="celestial-pass-price"><strong>${money(MONTHLY_GEM_PASS.amount)}</strong><small>USD · 30 days</small></div>
   ${pass.active?`<button type="button" class="gem-primary" data-open-pass-popup>${pass.canClaimToday?`Claim Today’s +${pass.dailyGems} Gems`:'View Daily Blessing'}</button>`:''}
   ${passOffer?`<button type="button" class="${pass.active?'gem-buy':'gem-primary'}" data-buy="${passOffer.offerId}" ${canCheckout?'':'disabled'}>${escape(buyText)}</button>`:''}
  </div>
 </section>`;
}
function cratesShelf(shop){
 const sealedCount=(shop.save?.getInventory?.()||[]).filter(i=>i.isCrate&&!i.unboxed).length;
 const gemIco=()=>gemBadgeSvg('emp-gem-ico');
 return `<p class="celestial-shelf-intro">Open themed Starlight Emporium Mystery Crates for gold, Starlight Gems, exclusive cosmetics, sanctuary decorations, companion beasts, and even entire Emporium Collection Bundles — or stock up on Deepsea Supply Crates below.</p>
 <div class="emp-crate-grid">${EMPORIUM_CRATES.map(crate=>{
  const mythic=crate.tiers.find(t=>t.tier==='mythic');
  const legend=crate.tiers.find(t=>t.tier==='legendary');
  return `<article class="emp-crate-card" data-crate-theme="${crate.theme}" style="--crate-accent:${crate.accent}">
   <div class="emp-crate-card-art">
    ${emporiumCrateSvg(crate.theme,crate.id)}
    <span class="emp-crate-rarity-pill">${escape(crate.rarity)}</span>
    <span class="emp-crate-price-badge">${gemIco()} ${number(crate.gemPrice)} Gems</span>
   </div>
   <div class="emp-crate-card-body">
    <h3>${escape(crate.name)}</h3>
    <p class="emp-crate-tagline">${escape(crate.tagline)}</p>
    <p class="emp-crate-desc">${escape(crate.description)}</p>
    <div class="emp-crate-highlights">
     <span><b>Legendary:</b> ${escape(legend?.label||'Rare reward')}</span>
     <span><b>Mythic (${((mythic?.weight||0)/100).toFixed(2)}%):</b> ${escape(mythic?.label||'Full Emporium Bundle')}</span>
    </div>
    <div class="emp-crate-actions">
     <button type="button" class="gem-preview-button" data-crate-odds="${crate.id}">Drop Rates ↗</button>
     <button type="button" class="gem-primary emp-crate-open-btn" data-open-emp-crate="${crate.id}"><span>Open ·</span> ${gemIco()} <span>${number(crate.gemPrice)}</span></button>
    </div>
   </div>
  </article>`;
 }).join('')}</div>
 <div class="celestial-subshelf emp-classic-shelf">
  <div class="gem-shelf-heading">
   <div><h3>Deepsea Supply Crates</h3><p class="celestial-shelf-intro" style="margin:6px 0 0!important">Classic sealed depth crates stored straight to your Inventory Crate Vault for bulk unboxing.</p></div>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="gem-preview-button" data-classic-crate-odds>Drop Rates ↗</button><button type="button" class="gem-preview-button" id="celestial-open-vault">Open Crate Vault (${sealedCount} sealed) ↗</button></div>
  </div>
  <div class="crate-purchase-grid emp-classic-crate-grid">${CRATE_RANKS.map(crate=>`
   <button type="button" class="btn btn-secondary crate-store-buy-btn" data-buy-classic-crate="${crate.rank}">
    <div class="crate-btn-icon"><canvas class="chest-small-art" aria-hidden="true" width="192" height="160" style="width:56px;height:46px"></canvas></div>
    <div class="crate-btn-meta">
     <span class="crate-btn-name">${escape(crate.name)}</span>
     <span class="crate-btn-price">${gemIco()} ${number(CRATE_GEM_PRICES[crate.rank])} Gems</span>
    </div>
   </button>
  `).join('')}</div>
 </div>`;
}
const dawnOwnedFor=shop=>typeof shop?.isDawnNavigatorOwned==='function'?shop.isDawnNavigatorOwned():hasDawnNavigatorOwned(shop?.save?.data||{},shop?.cosmetics||[],shop);
function firstPurchasePanel(shop){
 const c=COLLECTION_BY_ID[FIRST_PURCHASE_SET],earned=dawnOwnedFor(shop);
 return `<section class="celestial-first-light" data-dawn-owned="${earned}"><div>${collectionIllustration(c)}</div><div><span class="celestial-small-label">${earned?'In your collection':'Free starter collection · 8 pieces'}</span><h3>Dawn Navigator</h3><div class="celestial-first-light-price">${earned?'<span class="celestial-owned">Owned</span>':'<span class="celestial-free-badge">Free</span><span class="celestial-free-sub">8 permanent cosmetics</span>'}</div><p>${earned?'Claimed and permanently unlocked in your Cosmetic Collection. Preview and equip it anytime.':'Claim this complete eight-piece cosmetic set for free to add all eight pieces to your inventory.'}</p><p class="celestial-fine-print">Cosmetic only · no gems, gold or stat bonuses. One claim per captain.</p><div class="celestial-first-light-actions">${earned?'':'<button type="button" class="gem-primary" id="celestial-claim-dawn" data-claim-dawn-navigator'+(shop.busy?' disabled':'')+'>Claim</button>'}<button type="button" class="gem-preview-button" data-preview-set="${FIRST_PURCHASE_SET}">Preview the collection ↗</button></div></div></section>`;
}
function shelf(shop,tab){
 const catalog=tab==='crates'?[]:shop.offerList();
 const sets=COLLECTIONS.filter(c=>!c.earned);
 if(tab==='showcase'){const showcaseWin=shop.showcase||showcaseWindow(shop.serverTime());const offers=catalog.filter(o=>o.discount>0&&!o.pieceSlot&&o.eligible&&!o.owned).sort((a,b)=>b.discount-a.discount).slice(0,6);const showcaseBody=offers.length?`<div class="celestial-deal-grid">${offers.map(o=>o.collectionId?collectionCard(shop,COLLECTION_BY_ID[o.collectionId],catalog):shop.card(o)).join('')}</div>`:`<div class="celestial-collection-grid">${(showcaseWin.collections||[]).map(id=>COLLECTION_BY_ID[id]).filter(Boolean).map(c=>collectionCard(shop,c,catalog)).join('')}</div>`;return `${monthlyPassHero(shop,catalog)}${showcaseBody}<div class="celestial-return-note"><span aria-hidden="true">⌁</span><p>Showcase selections change every 48 hours at fixed UTC boundaries. Previous collections return. Every piece can also be bought individually while its collection is available.</p></div>`;}
 if(tab==='gems')return `${monthlyPassHero(shop,catalog)}<div class="gem-card-grid">${catalog.filter(o=>o.section==='gems'&&!o.isMonthlyPass).map(o=>shop.card(o)).join('')}</div>`;
 if(tab==='crates')return cratesShelf(shop);
 if(tab==='voyages'){
  const companionSets=sets.filter(c=>c.companionCollection);
  return `<div class="gem-card-grid">${catalog.filter(o=>o.section==='voyages'&&!o.collectionId).map(o=>shop.card(o)).join('')}</div>${companionSets.length?`<div class="celestial-subshelf"><div class="gem-shelf-heading"><h3>Companion Bundles</h3><span class="gem-muted">Bundle-exclusive companions</span></div><p class="celestial-shelf-intro">Additional companion beasts are obtainable exclusively through their matching bundles, paired with a living profile background and captain title.</p><div class="celestial-collection-grid">${companionSets.map(c=>collectionCard(shop,c,catalog)).join('')}</div></div>`:''}`;
 }
 const list=tab==='realms'?sets.filter(c=>c.realm):tab==='season'?sets.filter(c=>c.season):tab==='moments'?sets.filter(c=>c.moments):sets.filter(c=>c.signature||c.supporter);
 return `${tab==='signature'?'<p class="celestial-shelf-intro">Five illustrated Signature Collections alongside The Supporter’s Collection. Each signature set includes eight permanent cosmetics, 25 Gems and level-scaled gold capped at 20,000, while The Supporter’s Collection offers an enduring cosmetic light for the next voyager.</p>':tab==='moments'?'<p class="celestial-shelf-intro">Catch flourishes, illuminated lines, realm passages, treasure reveals and day/night skies. Five matching effects in each set. Your fishing, weather, world clock and rewards stay the same.</p>':tab==='season'?'<p class="celestial-shelf-intro">Winter lanterns, spring gardens and midnight masquerades. Collections return during their season and occasionally through the Celestial Showcase.</p>':tab==='realms'?'<p class="celestial-shelf-intro">Each sea has its own artistic tradition. Discover a realm to unlock its matching collection; you can preview its artwork at any time.</p>':''}<div class="celestial-collection-grid">${list.map(c=>collectionCard(shop,c,catalog)).join('')}</div>`;
}
function bindShop(shop,root){
 root.querySelector('[data-payment-history]')?.addEventListener('click',()=>shop.openPaymentHistory());
 root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(shop.tab===b.dataset.tab)return;shop.tab=b.dataset.tab;shop.render();});
 root.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>shop.preview(b.dataset.preview));
 root.querySelectorAll('[data-preview-set]').forEach(b=>b.onclick=()=>previewCollection(shop,b.dataset.previewSet));
 root.querySelectorAll('[data-preview-cosmetic]').forEach(b=>b.onclick=()=>previewCosmetic(shop,b.dataset.previewCosmetic));
 root.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>shop.checkout(b.dataset.buy));
 root.querySelectorAll('[data-claim-dawn-navigator]').forEach(b=>b.onclick=async()=>{if(b.disabled)return;b.disabled=true;const prev=b.textContent;b.textContent='Claiming…';try{await shop.claimDawnNavigator?.();}finally{if(b.isConnected){b.textContent=dawnOwnedFor(shop)?'Owned':prev;b.disabled=Boolean(shop.busy||dawnOwnedFor(shop));}}});
 root.querySelectorAll('[data-buy-gems]').forEach(b=>b.onclick=()=>shop.confirmGemBundlePurchase(b.dataset.buyGems));
 root.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>shop.equip(b.dataset.equip));
 root.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>shop.claim(b.dataset.claim));
 root.querySelectorAll('[data-open-pass-popup]').forEach(b=>b.onclick=()=>openGemPassPopup(shop,{auto:false}));
 root.querySelectorAll('[data-crate-odds]').forEach(b=>b.onclick=()=>openEmporiumCrateOddsModal(shop,b.dataset.crateOdds));
 root.querySelector('[data-classic-crate-odds]')?.addEventListener('click',()=>openClassicCrateOddsModal(shop));
 root.querySelectorAll('[data-open-emp-crate]').forEach(b=>b.onclick=()=>runEmporiumCrateOpening(shop,b.dataset.openEmpCrate));
 root.querySelectorAll('[data-buy-classic-crate]').forEach(b=>b.onclick=async()=>{const rank=Number(b.dataset.buyClassicCrate);b.disabled=true;try{const ok=await premiumPurchase(shop.ui,{kind:'crate',rank});if(ok&&shop.ui.activeModal==='gem-shop')shop.render();}finally{if(b.isConnected)b.disabled=false;}});
 root.querySelector('#celestial-open-vault')?.addEventListener('click',()=>shop.ui.openInventory('crates'));
 root.querySelector('#celestial-claim-gift')?.addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;button.textContent='Collecting...';try{await shop.claimGift();}finally{if(button.isConnected){button.textContent=shop.dailyGift?.available?'Collect free gift':'Collected today';button.disabled=!shop.authoritative||!shop.dailyGift?.available||!shop.matchesUser();}}});
 root.querySelector('#celestial-wardrobe-filter')?.addEventListener('change',event=>{shop.collectionFilter=event.target.value;shop.render();});
}
function startClocks(shop,root){
 let refreshing=false,lastRefresh=-Infinity;
 const clocks=root.querySelectorAll('[data-until]');
 const tick=()=>{if(document.hidden)return;let expired=false;clocks.forEach(el=>{const left=Number(el.dataset.until)-shop.serverTime();if(left<=0){el.textContent='Refreshing the next tide…';expired=true;}else{const s=Math.floor(left/1000);el.textContent=`${el.dataset.clockLabel??'Offer ends'} ${Math.floor(s/86400)?Math.floor(s/86400)+'d ':''}${String(Math.floor(s/3600)%24).padStart(2,'0')}h ${String(Math.floor(s/60)%60).padStart(2,'0')}m ${String(s%60).padStart(2,'0')}s`;}});if(expired&&!refreshing&&performance.now()-lastRefresh>30000){refreshing=true;lastRefresh=performance.now();root.querySelectorAll('[data-buy]').forEach(b=>b.disabled=true);shop.refresh({force:true}).finally(()=>{refreshing=false;});}};
 tick();const timer=clocks.length?setInterval(tick,1000):0,visibility=()=>{if(!document.hidden)shop.refresh();};timer.unref?.();document.addEventListener('visibilitychange',visibility);const online=()=>shop.refresh();window.addEventListener('online',online);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('online',online);};
}
function watchShelf(shop,root){
 const cards=root.querySelectorAll('article,[data-buy-classic-crate],.celestial-gem-pass');
 const scenes=new Map();
 function show(card,active){
  card.classList.toggle('shelf-idle',!active);
  const chest=active&&card.querySelector('canvas.chest-small-art');
  if(chest&&!chest.dataset.drawn){
   const crate=CRATE_RANKS.find(c=>c.rank===Number(card.dataset.buyClassicCrate));
   const ctx=chest.getContext('2d');
   ctx.save();ctx.translate(96,92);
   drawChest(ctx,{...crate,isCrate:true,crateRank:crate.rank},52,0,false,{thumbnail:true});
   ctx.restore();chest.dataset.drawn='true';
  }
  const portrait=active&&card.querySelector('[data-portrait]');
  if(portrait){
   drawEmporiumCompanion(portrait.getContext('2d'),portrait.dataset.portrait,240,170,portrait.dataset.portrait.startsWith('jormungandr')?430:300,0);
   portrait.removeAttribute('data-portrait');
  }
  const canvas=card.querySelector('[data-promo]');
  if(!canvas)return;
  if(!active){
   scenes.get(canvas)?.();
   scenes.delete(canvas);
  }else if(!scenes.has(canvas)){
   const collectionId=canvas.dataset.promo;
   scenes.set(canvas,startShopScene(canvas,Object.values(COLLECTION_BY_ID[collectionId].pieces),
    {...shop.sceneOptions(),vessel:6,hullStyle:'standard',collectionId,maxFps:24}));
  }
 }
 const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.target.isConnected)show(entry.target,entry.isIntersecting);
 });
 cards.forEach(card=>observer?observer.observe(card):show(card,true));
 const visibility=()=>root.classList.toggle('shelf-idle',document.hidden);
 document.addEventListener('visibilitychange',visibility);
 return ()=>{
  observer?.disconnect();
  document.removeEventListener('visibilitychange',visibility);
  for(const stop of scenes.values())stop();
  scenes.clear();
 };
}
export function renderEmporium(shop){
 if(shop.tab==='collection')return shop.ui.openWardrobe();
 if(shop.tab==='featured'||shop.tab==='atelier')shop.tab='showcase';
 if(shop.tab==='companions')shop.tab='voyages';
 if(shop.tab==='supporter')shop.tab='signature';
 const tab=shop.tab||'gems',event=shop.event||activeShopEvent(shop.serverTime()),heading=tabs.find(t=>t[0]===tab)?.[1]||'Gem treasury';
 const shelfSubtitle=tab==='crates'?'Starlight Gems · Verified drop rates':'USD - one-time purchases';
 shop.ui.activeModal='gem-shop';const dawnOwned=dawnOwnedFor(shop);shop.ui.openModal('The Starlight Emporium',`<div class="gem-emporium celestial-emporium emporium-renewed" data-shop-tab="${tab}" data-sale-theme="${event.theme}"><header class="gem-shop-bar"><span class="gem-wallet" aria-label="Gem balance">${gemBadgeSvg('emp-gem-ico')} <b id="gem-wallet-total">${number(shop.save.getGemBalance())}</b><span>Gems</span></span></header><nav class="gem-tabs celestial-tabs" aria-label="Emporium collections">${tabs.map(([id,label])=>`<button data-tab="${id}" aria-pressed="${tab===id}">${label}</button>`).join('')}</nav><section class="emporium-sale-banner" aria-label="Current sale"><div><span class="emporium-sale-spark" aria-hidden="true">✦</span><h2>${escape(event.name)}</h2><p>${event.promotional?`Up to <strong>${event.maxDiscount}% off</strong> selected collections`:'Returning collections and celestial treasures'}</p></div><div class="emporium-sale-clock"><span>${event.promotional?'Sale ends in':'Showcase changes in'}</span><strong class="celestial-clock" data-until="${event.endsAt}" data-clock-label=""></strong></div></section><section class="gem-shelf"><div class="gem-shelf-heading"><h2>${heading}</h2><span class="gem-muted">${shelfSubtitle}</span></div>${shelf(shop,tab)}</section>${tab==='showcase'&&!dawnOwned?`<div class="emporium-first-gift-showcase">${firstPurchasePanel(shop)}</div>`:''}${tab==='gems'||tab==='showcase'?giftPanel(shop):''}${shop.pending?.length?`<div class="gem-delivery"><span>Your treasures have arrived.</span><button class="gem-primary" data-claim="${escape(shop.pending[0])}">Reveal rewards</button></div>`:''}${tab==='gems'?`<details class="emporium-first-gift" ${dawnOwned?'':'open'}><summary>Dawn Navigator — ${dawnOwned?'In your collection (Owned)':'Free Starter Collection'}</summary>${firstPurchasePanel(shop)}</details>`:''}<footer class="gem-shop-footer"><div class="gem-footer-row"><nav class="payment-history-links" aria-label="Store support and policies"><button class="gem-preview-button" data-payment-history>Purchase history</button><a href="/support.html" target="_blank" rel="noopener">Support</a><a href="/terms-of-service" target="_blank" rel="noopener">Terms</a><a href="/privacy-policy" target="_blank" rel="noopener">Privacy</a><a href="/refunds.html" target="_blank" rel="noopener">Refunds</a></nav><span class="gem-footer-link-pill">One-time Stripe &amp; Link checkout</span></div><p id="gem-return-status" role="status" ${shop.returnMessage?'':'hidden'}>${escape(shop.returnMessage||'')}</p><p id="gem-store-status" role="status">${shop.shopStatus()}${!shop.checkoutAvailable?' · Previews &amp; daily gifts ready.':''}</p></footer></div>`);
 const root=document.querySelector('.celestial-emporium');bindShop(shop,root);
 const stop=watchShelf(shop,root),clocks=startClocks(shop,root);
 shop.ui._activeModalCleanup=()=>{stop();clocks();};
}

function virtualOffer(collection){return{offerId:`preview_${collection.id}`,productId:collection.id,collectionId:collection.id,name:collection.name,description:collection.story,eligible:false,owned:false,amount:0,rewards:{gems:0,gold:0,cosmetics:Object.values(collection.pieces)},previewOnly:true};}
export function previewCollection(shop,id,only=null){const collection=COLLECTION_BY_ID[id];if(!collection)return;previewEmporium(shop,fullOffer(shop,id)||virtualOffer(collection),only);}
export function previewCosmetic(shop,id){const collection=COLLECTIONS.find(c=>Object.values(c.pieces).includes(id));if(collection)previewCollection(shop,collection.id,[id]);else{const o=shop.offerList().find(o=>o.rewards.cosmetics.includes(id));if(o)previewEmporium(shop,o,[id]);}}
function previewMode(slot) {
 if(slot==='line'||slot==='sky')return slot;
 if (slot==='title') return 'profile';
 if (slot==='familiar') return 'companion';
 return ['profile','aquarium','companion','catch','treasure','transition'].includes(slot)?slot:'voyage';
}
export function previewEmporium(shop,offerOrId,only=null){
 const catalog=shop.offerList();
 const o=typeof offerOrId==='string'?catalog.find(o=>o.offerId===offerOrId):offerOrId;if(!o)return;
 const c=COLLECTION_BY_ID[o.collectionId],allIds=c?Object.values(c.pieces):o.rewards.cosmetics,ids=only||allIds,owned=shop.save.data.ownedPremiumCosmetics||[];
 const title=only?COSMETICS[only[0]].name:o.name,earned=c?.earned,isDawn=c?.id===FIRST_PURCHASE_SET,dawnOwned=isDawn&&dawnOwnedFor(shop);
 const singleEffect=!!c?.moments;
 const accent=c?.colors?.[0]||'#b8ddff';
 const previewGemCost=c?.companionCollection?(Number.isSafeInteger(o.gemPrice)?o.gemPrice:collectionGemPrice(c,(shop.save.data.ownedPremiumCosmetics||[]).map(id=>`premium:${id}`)).gemTotal):null;
 const modes=c?.companionCollection?[['companion','Companion'],['voyage','Beside your vessel'],['profile','Matching profile']]:c?.signature?[["voyage","Voyage"],["companion","Companion"],["aquarium","Aquarium"],["profile","Profile"]]:c?.moments?[['catch','Catch'],['line','Line'],['transition','Passage'],['treasure','Treasure'],['sky','Sky']]:[['voyage','Voyage'],['aquarium','Aquarium'],['profile','Captain profile']];
 if(allIds.some(id=>COSMETICS[id]?.slot==='companion')&&!modes.some(([mode])=>mode==='companion')) modes.push(['companion','Companion']);
 shop.previewOfferId=o.offerId;shop.previewCollectionId=c?.id||null;shop.previewOnly=only;
 shop.ui.activeModal='gem-shop-preview';shop.ui.openModal(title,`<div class="gem-emporium celestial-emporium celestial-preview" data-effects="${singleEffect}" style="--collection-light:${accent}"><button class="gem-text-button" id="gem-back">← Back to the Emporium</button><div class="celestial-preview-heading"><span class="celestial-small-label">${isDawn?(dawnOwned?'Owned cosmetic collection':'Free starter collection'):earned?c.free?'A complete collection earned through free shop gifts':'A gift with your first completed purchase':'Live collection preview'}</span><h2>${escape(title)}</h2><p>${escape(o.description)}</p></div><div class="collection-studio">
 <section class="collection-viewer" aria-label="Live preview">
 <div class="celestial-preview-toolbar"><div class="celestial-mode-switch" aria-label="Preview setting">${modes.map(([id,label])=>`<button data-preview-mode="${id}" aria-pressed="${id==='voyage'}">${label}</button>`).join('')}</div><label>Vessel<select id="gem-preview-vessel" aria-label="Preview vessel level">${Array.from({length:9},(_,i)=>`<option value="${i}" ${i===shop.sceneOptions().vessel?'selected':''}>Vessel ${i+1}${i===shop.sceneOptions().vessel?' · yours':''}</option>`).join('')}</select></label><button class="gem-preview-button" id="celestial-motion">Pause motion</button>${c?.moments?'<button class="gem-preview-button" id="celestial-preview-night" aria-pressed="true">Night sky</button>':''}</div><div class="gem-preview-stage celestial-preview-stage"><canvas id="gem-preview-scene" aria-label="Interactive live cosmetic preview"></canvas><span class="gem-scene-caption">Drag the vessel to move it · previews do not change progression</span></div><div class="celestial-preview-zoom"><label>Vessel magnification <input id="celestial-preview-zoom" type="range" min="0.8" max="1.6" step="0.05" value="1"></label><span>Existing hull and level are preserved when equipped.</span></div><div id="celestial-profile-example" hidden></div></section>
 <section class="collection-inventory">
 <div class="celestial-piece-heading"><h3>${c?'Collection pieces':'Bundle contents'}</h3><span>${allIds.length}</span></div><div class="celestial-piece-list">${allIds.map(id=>{const item=COSMETICS[id],has=owned.includes(id),piece=catalog.find(p=>p.pieceSlot&&p.rewards.cosmetics.includes(id));return `<article class="celestial-piece" data-piece="${id}"><button class="celestial-piece-art" data-focus-piece="${id}" aria-label="Preview ${escape(item.name)}">${gemArtwork(item.theme,id)}</button><div><span class="celestial-small-label">${SLOT_LABELS[item.slot]}</span><h4>${escape(item.name)}</h4><p>${escape(item.description)}</p>${singleEffect?`<button class="effect-select" data-layer="${id}" aria-pressed="false">Show in preview</button>`:`<label class="celestial-piece-toggle"><input type="checkbox" data-layer="${id}" ${ids.includes(id)?'checked':''}> Show in preview</label>`}</div><div class="celestial-piece-action">${has?`<span class="celestial-owned">Owned</span><button class="gem-preview-button" data-equip="${id}">${shop.save.data.premiumLoadout?.[item.slot]===id?'Unequip':'Equip'}</button>`:earned?`<span>${c.free?'Daily gift keepsake':'Free starter collection'}</span>`:item.slot==='familiar'?`<span class="celestial-bundle-exclusive">Bundle exclusive</span>`:piece?`<span>${money(piece.amount)} USD</span><button class="gem-preview-button" data-preview-piece="${piece.offerId}">Preview individually ↗</button>`:''}</div></article>`;}).join('')}</div></section></div>
 ${!c||(c.signature&&!o.pieceSlot)?`<div class="gem-preview-rewards"><article><h3>${gemBadgeSvg('emp-gem-ico')} ${number(o.rewards.gems)} gems</h3><p>${o.rewards.gold?c?.signature&&!shop.matchesUser()?'Plus level-scaled gold, capped at 20,000. Sign in for your gold quote.':`Plus ${number(o.rewards.gold)} level-scaled gold, fixed at checkout.`:'Spend on the styles and rewards you choose.'}</p></article></div>`:''}${isDawn?`<div class="celestial-earned-explanation"><h3>${dawnOwned?'Dawn Navigator is in your collection':'Claim Dawn Navigator for free'}</h3><p>${dawnOwned?'All eight Dawn Navigator pieces are unlocked in your Cosmetic Collection. Equip any piece above whenever you sail.':'Claim this eight-piece dawn cosmetic set once per captain at no cost. It stays permanently on your account across every voyage.'}</p></div>`:earned?`<div class="celestial-earned-explanation"><h3>${c.free?'A collection for the patient beachcomber':'A free collection'}</h3><p>${c.free?'Collect the free shop gift on 29 different days to finish all eight pieces. You receive a gem each visit and a new keepsake on visits 1, 5, 9, 13, 17, 21, 25 and 29. Missed days never reset your progress.':'Claim this collection at no cost to unlock all eight cosmetic pieces.'}</p></div>`:priceBreakdown(o)}<div class="gem-preview-actions">${o.pieceSlot?`<strong>Individual piece &middot; ${escape(o.name)}</strong>`:''}<p>${isDawn?(dawnOwned?'Owned and ready to equip.':'Free once per captain.'):earned?'A permanent, purely cosmetic collection.':o.owned?'Every included piece is already yours.':!o.eligible?escape(o.requirement||'Continue your voyage to unlock this collection.'):c?.companionCollection?'USD offers better direct value; Gem option lets gem-rich captains unlock the bundle too.':'One-time payment. Only unowned pieces are included in this quote.'}</p>${isDawn?(dawnOwned?'<span class="celestial-owned">Owned</span>':`<div class="celestial-dual-buy"><span class="celestial-free-badge">Free</span><button type="button" class="gem-primary" id="gem-preview-claim-dawn" data-claim-dawn-navigator ${shop.busy?'disabled':''}>Claim</button></div>`):!earned?`<div class="celestial-dual-buy">${c?.companionCollection&&!o.owned?`<button class="gem-buy gem-buy-with-gems" id="gem-preview-buy-gems">${gemBadgeSvg('emp-gem-ico')} <span>${number(previewGemCost)} Gems</span></button>`:''}<button class="gem-primary" id="gem-preview-buy" ${eligible(shop,o)?'':'disabled'}>${eligible(shop,o)?money(o.amount)+' USD':escape(buyLabel(shop,o))}</button></div>`:''}</div>${o.endsAt?`<p class="celestial-clock" data-until="${o.endsAt}" data-clock-label="Offer ends"></p>`:''}<p class="gem-muted">${c?.companionCollection?'Includes a bundle-exclusive companion beast, available at any level. Switch freely in Vessel Crew. Only one companion is equipped at a time; your bonded companion’s earned abilities remain active.':c?.signature?`Special forms require a matching lifelong ${c.companionSpecies}. Other owned pets receive matching colors and aura. Companions and abilities are not included.`:'Companion skins require equipped pets; diadems also fit your lifelong companion.'} ${c?.companionCollection?'The matching profile and title are cosmetics. No gold, gems or gameplay bonuses are included.':'Aquarium cosmetics require an unlocked aquarium. Vessel upgrades, pets and gameplay perks are not included.'}</p><p class="gem-muted"><a href="/support.html" target="_blank" rel="noopener">Support</a> &middot; <a href="/terms-of-service" target="_blank" rel="noopener">Terms</a> &middot; <a href="/privacy-policy" target="_blank" rel="noopener">Privacy</a> &middot; <a href="/refunds.html" target="_blank" rel="noopener">Refunds</a></p><p id="gem-store-status" role="status">${shop.shopStatus()}</p></div>`);
 const root=document.querySelector('.celestial-preview'),canvas=root.querySelector('canvas'),model={night:true,mode:only?previewMode(COSMETICS[only[0]].slot):c?.companionCollection?'companion':c?.moments?'catch':'voyage',zoom:1,pan:0,paused:false,started:performance.now()};let stop=()=>{};
 const layers=[...root.querySelectorAll('[data-layer]')];
 const chosen=()=>layers.filter(el=>singleEffect?COSMETICS[el.dataset.layer].slot===model.mode:el.checked).map(el=>el.dataset.layer);
 const effects={
  catch:'A flourish of light as your catch surfaces.',
  transition:'The passage between two realms.',
  treasure:'An animated opening for your treasure.',
  sky:'The sky above your vessel.',
  line:'A trail of light follows the line to your hook.'
 };
 const focusPiece=id=>{
  const layer=layers.find(el=>el.dataset.layer===id);
  if(!singleEffect)layer.checked=true;
  model.mode=previewMode(COSMETICS[id].slot);
  redraw();
  const viewport=root.closest('#modal-content')?.getBoundingClientRect();
  const bounds=canvas.getBoundingClientRect();
  if(viewport&&(bounds.top<viewport.top||bounds.bottom>viewport.bottom)){
   canvas.scrollIntoView({block:'center',behavior:'instant'});
  }
 };
 root.querySelectorAll('[data-focus-piece]').forEach(b=>b.onclick=()=>focusPiece(b.dataset.focusPiece));
 const redraw=()=>{
  stop();
  const selected=chosen(),voyage=model.mode==='voyage';
  const caption=root.querySelector('.gem-scene-caption');
  for(const layer of layers){
   const id=layer.dataset.layer,active=selected.includes(id);
   layer.closest('article').classList.toggle('is-in-scene',active);
   if(singleEffect){
    layer.setAttribute('aria-pressed',String(active));
    layer.textContent=active?(model.paused||matchMedia('(prefers-reduced-motion: reduce)').matches?'In preview':'Replay animation'):'Show in preview';
   }
  }
  root.querySelector('.celestial-preview-zoom').hidden=!voyage;
  root.querySelector('#gem-preview-vessel').closest('label').hidden=!voyage;
  const nightButton=root.querySelector('#celestial-preview-night');
  if(nightButton)nightButton.hidden=model.mode!=='sky';
  const profile=root.querySelector('#celestial-profile-example');
  profile.hidden=model.mode!=='profile';
  profile.innerHTML=profile.hidden?'':profilePreviewMarkup(selected.find(id=>COSMETICS[id].slot==='profile'),selected.find(id=>COSMETICS[id].slot==='title'),accountManager.getCurrentUser()||'Your captain',shop.save.data.appearance,shop.save.data.level);
  root.querySelectorAll('[data-preview-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.previewMode===model.mode)));
  caption.textContent=singleEffect?COSMETICS[selected[0]].name:
   voyage?'Drag your vessel to move it.':model.mode==='aquarium'?'Decorative aquarium backdrop':
   model.mode==='profile'?'Captain frame and title':c?.companionCollection?'Companion portrait':'Companion colors and aura';
  canvas.setAttribute('aria-label',effects[model.mode]||caption.textContent);
  model.started=performance.now();model.pausedAt=model.started;model.frozenTime=0;model.pausedDuration=0;
  stop=startShopScene(canvas,selected,{...shop.sceneOptions(),vessel:Number(root.querySelector('#gem-preview-vessel').value),collectionId:c?.id,preview:model,appearance:shop.save.data.appearance});
 };
 root.querySelector('#gem-back').onclick=()=>{shop.ui.activeModal='gem-shop';shop.render();};root.querySelector('#gem-preview-buy')?.addEventListener('click',()=>shop.checkout(o.offerId));root.querySelector('#gem-preview-buy-gems')?.addEventListener('click',()=>shop.confirmGemBundlePurchase(c.id));root.querySelector('#gem-preview-claim-dawn')?.addEventListener('click',async event=>{const b=event.currentTarget;if(b.disabled)return;b.disabled=true;b.textContent='Claiming…';try{await shop.claimDawnNavigator?.();}finally{if(b.isConnected){const claimed=dawnOwnedFor(shop);b.textContent=claimed?'Owned':'Claim';b.disabled=Boolean(shop.busy||claimed);}}});
 if(singleEffect)for(const layer of layers)layer.onclick=()=>focusPiece(layer.dataset.layer);
 else layers.forEach(input=>input.onchange=()=>{
   model.mode=previewMode(COSMETICS[input.dataset.layer].slot);
   redraw();
 });root.querySelectorAll('[data-equip]').forEach(button=>button.onclick=()=>{shop.equip(button.dataset.equip,{render:false});root.querySelectorAll('[data-equip]').forEach(b=>b.textContent=shop.save.data.premiumLoadout?.[COSMETICS[b.dataset.equip].slot]===b.dataset.equip?'Unequip':'Equip');});
 root.querySelectorAll('[data-preview-piece]').forEach(button=>button.onclick=()=>previewEmporium(shop,button.dataset.previewPiece,[...allIds.filter(id=>catalog.find(p=>p.offerId===button.dataset.previewPiece)?.rewards.cosmetics.includes(id))]));
 root.querySelector('#celestial-preview-night')?.addEventListener('click',()=>{model.night=!model.night;const b=root.querySelector('#celestial-preview-night');b.textContent=model.night?'Night sky':'Day sky';b.setAttribute('aria-pressed',String(model.night));redraw();});
 root.querySelectorAll('[data-preview-mode]').forEach(button=>button.onclick=()=>{model.mode=button.dataset.previewMode;
  if(!singleEffect&&!chosen().some(id=>previewMode(COSMETICS[id].slot)===model.mode)){
   const first=layers.find(el=>previewMode(COSMETICS[el.dataset.layer].slot)===model.mode);
   if(first)first.checked=true;
  }
  redraw();});root.querySelector('#gem-preview-vessel').onchange=redraw;
 root.querySelector('#celestial-preview-zoom').oninput=e=>{model.zoom=Number(e.target.value);if(model.paused||matchMedia('(prefers-reduced-motion: reduce)').matches)stop.repaint?.();};
 root.querySelector('#celestial-motion').onclick=e=>{const now=performance.now();if(!model.paused){model.frozenTime=(now-model.started)/1000-(model.pausedDuration||0);model.pausedAt=now;}else model.pausedDuration=(model.pausedDuration||0)+(now-model.pausedAt)/1000;model.paused=!model.paused;stop.repaint?.();root.classList.toggle('is-motion-paused',model.paused);e.target.textContent=model.paused?'Resume motion':'Pause motion';
  const replay=root.querySelector('.effect-select[aria-pressed=true]');
  if(replay)replay.textContent=model.paused?'In preview':'Replay animation';};
 let drag=null;canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,pan:model.pan};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(drag){model.pan=Math.max(-80,Math.min(80,drag.pan+e.clientX-drag.x));if(model.paused||matchMedia('(prefers-reduced-motion: reduce)').matches)stop.repaint?.();}});canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
 redraw();const preference=matchMedia('(prefers-reduced-motion: reduce)'),motionUI=()=>{const button=root.querySelector('#celestial-motion');button.disabled=preference.matches;button.textContent=preference.matches?'Reduced motion':model.paused?'Resume motion':'Pause motion';};motionUI();preference.addEventListener('change',motionUI);const clocks=startClocks(shop,root);shop.ui._activeModalCleanup=()=>{stop();clocks();preference.removeEventListener('change',motionUI);};const mc=document.getElementById('modal-content');if(mc)mc.scrollTop=0;
}
function priceBreakdown(o){const p=o.pricing,c=COLLECTION_BY_ID[o.collectionId];if(!p)return'';return `<section class="celestial-price-breakdown" aria-label="Transparent price breakdown"><h3>${o.pieceSlot?'This cosmetic':'Complete your collection'}</h3><dl><div><dt>${c?.companionCollection?'Bundle contents':o.collectionId?'Individual pieces':'Bundle before offers'}</dt><dd>${money(p.listSubtotal)}</dd></div><div><dt>Owned pieces credited</dt><dd>−${money(p.ownedCredit)}</dd></div><div><dt>Remaining contents</dt><dd>${money(p.subtotal)}</dd></div><div><dt>${o.discount}% ${o.collectionId?'set':'offer'} savings</dt><dd>−${money(p.discountAmount)}</dd></div><div class="celestial-total"><dt>Total · USD</dt><dd>${money(o.amount)}</dd></div></dl><p>${o.pieceSlot?'Individual pieces have no additional set discount.':c?.companionCollection?'Bundle savings apply to all unowned contents. Additional companion beasts are available exclusively through bundles.':o.collectionId?'Set discounts use the actual standalone prices of the unowned pieces. Listed signature-bundle Gems and gold are included bonuses; individual cosmetics do not include currency.':o.rewards.gold?'Original voyage bundles allocate half their regular price to cosmetics, credited proportionally when already owned, and half to their gem and gold contents.':'Gem pack prices are fixed, with no cosmetic ownership credit.'} Your final price and contents are checked again before checkout opens.</p></section>`;}
export function revealEmporium(shop,receipt){
 const key=`${shop.save.getActiveStorageKey()}_shop_reveals`,seen=JSON.parse(localStorage.getItem(key)||'[]');if(seen.includes(receipt.sessionId)){shop.ui.showToast('These treasures are already in your collection.');return;}
 localStorage.setItem(key,JSON.stringify([...seen,receipt.sessionId].slice(-80)));soundManager.playUpgrade();const r=receipt.rewards,free=receipt.source==='daily'||receipt.source==='dawn',dawn=receipt.source==='dawn';
 const cosmeticItems=(r.cosmetics||[]).map(id=>COSMETICS[id]).filter(Boolean);
 shop.ui.activeModal='gem-shop-reveal';shop.ui.openModal(dawn?'Dawn Navigator Claimed':free?'A gift from the tide':'A gift from the stars',`<div class="gem-emporium gem-reveal celestial-reveal"><div class="gem-reveal-particles" aria-hidden="true">${Array.from({length:20},(_,i)=>`<i style="--i:${i}">✧</i>`).join('')}</div><div class="gem-reveal-art">${gemArtwork(dawn?'dawn':free?'aurora':'sun',r.cosmetics[0]||'reveal')}</div><span class="celestial-small-label">${dawn?'Free starter collection · claimed':free?'Free daily gift · collected':'Payment verified · treasures delivered'}</span><h2>${dawn?'The dawn belongs to you.':free?'A little light, just for you.':'The stars are yours.'}</h2><p class="celestial-reveal-name">${escape(receipt.name)}</p>${receipt.firstPurchaseBonus?'<p class="celestial-small-label">Dawn Navigator first-purchase gift included</p>':''}<div class="gem-reveal-rewards">${r.gems?`<span>${gemBadgeSvg('emp-gem-ico')} <b>${number(r.gems)}</b> ${r.gems===1?'gem':'gems'}</span>`:''}${r.gold?`<span>✦ <b>${number(r.gold)}</b> gold</span>`:''}${Array.isArray(r.crates)&&r.crates.length?`<span>✦ <b>${r.crates.length}</b> Sealed Rank ${r.crates[0]} Crate</span>`:''}${r.buff?.name?`<span>✦ <b>${escape(r.buff.name)}</b> (${Math.round((r.buff.durationMs||240000)/60000)}m)</span>`:''}</div><div class="celestial-reveal-cosmetics" data-count="${cosmeticItems.length}">${cosmeticItems.map(c=>`<article data-slot="${escape(c.slot)}"><div class="celestial-reveal-card-art">${gemArtwork(c.theme,c.id)}</div><span>${SLOT_LABELS[c.slot]}</span><strong>${escape(c.name)}</strong></article>`).join('')}</div><p class="gem-muted celestial-reveal-note">Your cosmetics are permanent. Choose what to equip in your Cosmetic Collection.</p><div class="celestial-reveal-actions"><button class="gem-primary" id="gem-reveal-collection">Open Cosmetic Collection ↗</button><button class="gem-text-button" id="gem-reveal-close">Return to the sea</button></div></div>`);
 document.getElementById('gem-reveal-collection').onclick=()=>shop.ui.openWardrobe();document.getElementById('gem-reveal-close').onclick=()=>shop.ui.closeModal();
}
