import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';
import { SHOP_ART } from './CustomVectorArt.js';
import { rewardArtwork } from './RewardArtwork.js';
import { simpleIcon } from './SimpleIcons.js';
import {renderEndgameShop,renderEndgameCard} from './EndgameShop.js';
import { renderBlessingsTab } from './ShopBlessingsUI.js';
import { activeShopBlessings, formatBlessingDuration } from '../../functions/shared/ShopBlessings.js';

const UPGRADE_VISUAL_THEMES = Object.freeze({
  lineLength:         { motion: 'drift', a: '#38bdf8', b: '#1d4ed8', c: '#071c33' },
  abyssalLantern:     { motion: 'pulse', a: '#fbbf24', b: '#0ea5e9', c: '#0b1e34' },
  treasureSonar:      { motion: 'pulse', a: '#2dd4bf', b: '#0369a1', c: '#081b2a' },
  fossilRadar:        { motion: 'sweep', a: '#d97706', b: '#38bdf8', c: '#171f2e' },
  nauticalAstrolabe:  { motion: 'orbit', a: '#f5d08a', b: '#818cf8', c: '#111c36' },
  reelPower:          { motion: 'sweep', a: '#60a5fa', b: '#22d3ee', c: '#0d2138' },
  hookAgility:        { motion: 'drift', a: '#67e8f9', b: '#2dd4bf', c: '#092234' },
  highTensionLine:    { motion: 'sweep', a: '#93c5fd', b: '#6366f1', c: '#101c35' },
  lineArmor:          { motion: 'orbit', a: '#7dd3fc', b: '#4f46e5', c: '#111c34' },
  hookCapacity:       { motion: 'drift', a: '#f59e0b', b: '#14b8a6', c: '#172334' },
  tackleBox:          { motion: 'sweep', a: '#fb923c', b: '#60a5fa', c: '#192136' },
  lureLuck:           { motion: 'orbit', a: '#f472b6', b: '#fde047', c: '#211838' },
  fishingRod:         { motion: 'sweep', a: '#fcd34d', b: '#38bdf8', c: '#14243b' },
  boatVessel:         { motion: 'drift', a: '#93c5fd', b: '#f59e0b', c: '#12243b' },
  seabedTraps:        { motion: 'pulse', a: '#34d399', b: '#0d9488', c: '#0c2429' },
  seabedTrapBait:     { motion: 'drift', a: '#a7f3d0', b: '#22d3ee', c: '#0c2530' },
  personalAquarium:   { motion: 'orbit', a: '#5eead4', b: '#a78bfa', c: '#0e2239' },
  maritimeRadio:      { motion: 'pulse', a: '#38bdf8', b: '#f59e0b', c: '#102136' },
});
export const EQUIPMENT_GROUPS = [
  { id:'exploration', name:'Explore deeper', ids:['lineLength','abyssalLantern','treasureSonar','fossilRadar','nauticalAstrolabe'] },
  { id:'handling', name:'Steering & protection', ids:['reelPower','hookAgility','highTensionLine','lineArmor'] },
  { id:'hauls', name:'Bigger & better hauls', ids:['hookCapacity','tackleBox','lureLuck'] },
  { id:'harbor', name:'Boat & harbor', ids:['fishingRod','boatVessel','seabedTraps','seabedTrapBait','personalAquarium','maritimeRadio'] },
  { id:'legacies', name:'Legacies of the Seven Seas', ids:Object.values(UPGRADE_DEFINITIONS).filter(u=>u.endgame).map(u=>u.id) },
];
const retiredCaveGear = new Set(['hollowLine','hollowLantern','crystalLure','echoLure','hollowPressure','hollowReel']);
export function shopInventory(data) {
  const entries=Object.values(UPGRADE_DEFINITIONS).filter(upgrade=>!upgrade.endgame&&!retiredCaveGear.has(upgrade.id)).map(upgrade=>{
    const currentLevel=data.upgrades?.[upgrade.id]||0;
    const nextTier=upgrade.tiers[currentLevel+1]||null;
    const unlocked=!!nextTier && data.level>=nextTier.reqLevel;
    return { ...upgrade, currentLevel, nextTier, unlocked, group:EQUIPMENT_GROUPS.find(g=>g.ids.includes(upgrade.id)).id,
      affordable:unlocked && (data.coins>=nextTier.cost || (data.gems||0)>=Math.max(1,Math.ceil(nextTier.cost/600))) };
  });
  const priority=(a,b)=>Number(b.affordable)-Number(a.affordable) || Number(b.id==='lineLength')-Number(a.id==='lineLength') || a.nextTier.cost-b.nextTier.cost;
  return {available:entries.filter(e=>e.unlocked).sort(priority),locked:entries.filter(e=>e.nextTier&&!e.unlocked).sort((a,b)=>a.nextTier.reqLevel-b.nextTier.reqLevel),mastered:entries.filter(e=>!e.nextTier)};
}
export function shopRecommendation(data) {
  const {available,locked}=shopInventory(data);
  const entry=available.find(e=>e.id==='lineLength')||available[0]||locked[0];
  if(!entry)return null;
  const cost=entry.nextTier.cost||0;
  const remaining=Math.max(0,cost-(data.coins||0));
  const affordable=entry.unlocked&&remaining===0;
  const note=!entry.unlocked
    ?`Unlocks at Angler Lv. ${entry.nextTier.reqLevel} · Catch fish to earn XP`
    :(affordable?'Ready to upgrade now':`${remaining.toLocaleString()} more needed · Sell catches to earn it`);
  return {
    id:entry.id,
    title:entry.id==='lineLength'?`Reach ${entry.nextTier.depth}m`:entry.name,
    cost,
    reqLevel:entry.nextTier.reqLevel,
    unlocked:entry.unlocked,
    affordable,
    remaining,
    note,
    detail:!entry.unlocked?`Unlocks at Lv. ${entry.nextTier.reqLevel} · Catch fish to earn XP.`:(data.coins>=cost?`Ready for ${cost.toLocaleString()} Gold.`:`Save ${cost.toLocaleString()} Gold · ${remaining.toLocaleString()} to go. Sell catches to earn it.`),
  };
}

function renderEquipmentCard(save,e){
    const current=e.tiers[e.currentLevel]||e.tiers[0],next=e.nextTier;
    const goldReady=e.unlocked&&save.data.coins>=next.cost;
    const gemCost=next?Math.max(1,Math.ceil(next.cost/600)):0;
    const notice=save.data.progressionNotices?.unseen?.find(id=>id===`available:${e.id}:${e.currentLevel+1}`||id===`upgrade:${e.id}:${e.currentLevel}`)||'';
    const vis = UPGRADE_VISUAL_THEMES[e.id] || { motion: 'sweep', a: '#38bdf8', b: '#818cf8', c: '#11253a' };
    return `<article tabindex="-1" data-unlock-id="${notice}" data-upgrade-card="${e.id}" data-equipment-group="${e.group}" data-upg-motion="${vis.motion}" style="--upg-a:${vis.a};--upg-b:${vis.b};--upg-c:${vis.c}" class="shop-card ${!next?'shop-card-max':!e.unlocked?'shop-card-locked':''}">
      <div class="shop-card-fx" aria-hidden="true"></div>
      <div class="shop-card-header"><span class="shop-icon">${SHOP_ART[e.id]||e.icon}</span><div class="shop-info"><h3>${e.name}</h3><span class="shop-tier-label">Tier ${e.currentLevel} / ${e.tiers.length-1}</span></div></div><p class="shop-desc">${e.description}</p>
      <div class="shop-tier-track" aria-hidden="true"><i style="width:${e.currentLevel/(e.tiers.length-1)*100}%"></i></div>
      <div class="shop-stat"><div class="stat-perk"><small>Equipped</small><span class="perk-highlight">${current.label}</span></div>${next?`<div class="stat-next"><small>Next upgrade</small><span>${next.label}</span></div>`:'<div class="stat-max">Fully upgraded</div>'}</div>
      <div class="shop-card-action">${!next?'<span class="shop-status">Fully upgraded</span>':!e.unlocked?`<span class="shop-status">Available at Angler Lv. ${next.reqLevel}</span>`:`<button class="btn ${goldReady?'btn-buy':'btn-disabled'} btn-upgrade" data-upgrade="${e.id}" aria-label="Upgrade ${e.name} for ${next.cost} gold" ${goldReady?'':'disabled'}>Upgrade <span class="shop-price">${simpleIcon('coin')} ${next.cost.toLocaleString()}</span></button>${!goldReady?`<span class="shop-shortfall">${simpleIcon('coin')} ${Math.max(0,next.cost-save.data.coins).toLocaleString()} more needed</span>`:''}<button class="btn btn-secondary btn-sm btn-upgrade-gem" data-upgrade="${e.id}" aria-label="Upgrade ${e.name} for ${gemCost} gems">Upgrade <span class="shop-price">${simpleIcon('gem')} ${gemCost}</span></button>`}
      ${e.id==='personalAquarium'&&e.currentLevel>0?'<button class="btn btn-secondary btn-sm" id="btn-shop-view-aquarium">View Aquarium</button>':''}</div></article>`;
}

function renderRecommendation(recommendation,showRec){
  return recommendation&&showRec?`<div class="shop-recommendation ${recommendation.unlocked&&recommendation.affordable?'is-ready':''}"><div class="shop-rec-badge" aria-hidden="true">✧</div><div class="shop-recommendation-copy"><small>Recommended Next</small><div class="shop-rec-title-row"><h3>${recommendation.title}</h3>${recommendation.unlocked?`<span class="shop-rec-price">${simpleIcon('coin')}<strong>${recommendation.cost.toLocaleString()}</strong></span>`:`<span class="shop-rec-lock">Lv. ${recommendation.reqLevel}</span>`}</div><p>${recommendation.note}</p></div><button class="btn btn-secondary btn-sm" id="shop-show-recommendation" data-target="${recommendation.id}">View upgrade</button></div>`:'';
}

export function renderProgressionShop(save, { activeTab = 'upgrades' } = {}) {
  const tab = activeTab === 'blessings' ? 'blessings' : 'upgrades';
  const allStock=shopInventory(save.data),recommendation=shopRecommendation(save.data);
  const showRec = save.getShowShopRecommendation?.() ?? (save.data?.settings?.showShopRecommendation !== false);
  const stock=Object.fromEntries(Object.entries(allStock).map(([key,entries])=>[key,entries.filter(e=>!e.endgame)]));
  const rotation = save.getShopBlessingsRotation?.();
  const activeBlessings = activeShopBlessings(save.data?.buffs, save.getBlessingNow?.() || Date.now());
  const grouped=entries=>`<div class="shop-grid">${entries.map(e=>renderEquipmentCard(save,e)).join('')}</div>`;
  return `<div class="progression-shop" data-active-shop-tab="${tab}"><div class="shop-intro"><div class="shop-welcome"><span class="shop-welcome-art">${rewardArtwork('chest','shop-chest')}</span><div><h2>Prepare for the Wonders Beyond</h2></div></div><div class="shop-top-bar"><div class="shop-purse"><div class="shop-purse-slot is-gold" aria-label="${save.data.coins} gold">${rewardArtwork('purse','shop-gold')}<div class="shop-purse-copy"><small>Gold Reserve</small><strong>${save.data.coins.toLocaleString()}</strong></div></div><div class="shop-purse-slot is-gems" aria-label="${save.data.gems||0} gems">${rewardArtwork('gem','shop-gems')}<div class="shop-purse-copy"><small>Starlight Gems</small><strong>${(save.data.gems||0).toLocaleString()}</strong></div></div></div></div>
    <nav class="shop-main-tabs" role="tablist" aria-label="Starlight Shop sections">
      <button type="button" role="tab" data-shop-tab="upgrades" aria-selected="${tab==='upgrades'}" aria-pressed="${tab==='upgrades'}"><span class="shop-tab-label">Permanent Upgrades</span><span class="shop-tab-count">${stock.available.length}</span></button>
      <button type="button" role="tab" data-shop-tab="blessings" aria-selected="${tab==='blessings'}" aria-pressed="${tab==='blessings'}" class="${activeBlessings.length?'has-active-blessings':''}"><span class="shop-tab-label">Temporary Blessings</span><span class="shop-tab-count">${activeBlessings.length?`${activeBlessings.length} Active`:(rotation?.offers?.length||0)}</span></button>
    </nav></div>
    <div class="shop-tab-panel" data-shop-panel="upgrades" ${tab==='upgrades'?'':'hidden'}>
      ${renderRecommendation(recommendation,showRec)}
      <div class="shop-upgrades" data-shop-available><h2 class="shop-section-heading">Upgrades <span>${stock.available.length}</span></h2>${stock.available.length?grouped(stock.available):`<p class="shop-empty">${stock.locked.length?`Your next equipment unlocks at Lv. ${stock.locked[0].nextTier.reqLevel}. Catch fish to earn XP and sell your haul.`:'The finest tackle is yours. New legends await below.'}</p>`}</div>
      ${renderEndgameShop(save)}
      ${stock.locked.length?`<details class="shop-future" data-shop-locked><summary>Future equipment <span>${stock.locked.length} · next at Lv. ${stock.locked[0].nextTier.reqLevel}</span></summary>${grouped(stock.locked)}</details>`:''}
      ${stock.mastered.length?`<details class="shop-future"><summary>Fully upgraded <span>${stock.mastered.length}</span></summary>${grouped(stock.mastered)}</details>`:''}
    </div>
    <div class="shop-tab-panel" data-shop-panel="blessings" ${tab==='blessings'?'':'hidden'}>
      ${renderBlessingsTab(save)}
    </div>
    <button class="btn btn-secondary" id="shop-gems">Visit the Gem Store</button></div>`;
}

// Keep the current grid in place until the next visit. A higher price can
// change the sort order, and a final tier can leave the available list.
export function refreshShopUpgrade(save,button){
 const root=button.closest('.progression-shop');
 if(!root?.isConnected)return; // A cloud purchase can finish after navigation.
 const id=button.dataset.upgrade,card=button.closest('[data-upgrade-card]');
 const scroll=root.closest('#modal-content'),top=card.getBoundingClientRect().top;
 const focused=document.activeElement===button;
 const stock=shopInventory(save.data);
 for(const [currency,value] of [['gold',save.data.coins],['gems',save.data.gems||0]]){
  const slot=root.querySelector('.shop-purse-slot.is-'+currency);
  slot.setAttribute('aria-label',value+' '+currency);
  slot.querySelector('strong').textContent=value.toLocaleString();
 }
 for(const count of root.querySelectorAll('[data-shop-tab="upgrades"] .shop-tab-count,[data-shop-available] .shop-section-heading span')){
  count.textContent=String(stock.available.length);
 }
 const rec=root.querySelector('.shop-recommendation');
 if(rec)rec.outerHTML=renderRecommendation(shopRecommendation(save.data),true);

 const template=document.createElement('template');
 for(const entry of [...stock.available,...stock.locked,...stock.mastered]){
  const current=root.querySelector('[data-upgrade-card="'+entry.id+'"]');
  const gold=current?.querySelector('.btn-upgrade');
  const updatePrice=gold && entry.nextTier && (gold.disabled || entry.nextTier.cost>save.data.coins);
  if(!current || (entry.id!==id && !updatePrice))continue;
  template.innerHTML=renderEquipmentCard(save,entry);
  const fresh=template.content.firstElementChild;
  current.querySelector('.shop-card-action').replaceWith(fresh.querySelector('.shop-card-action'));
  if(entry.id!==id)continue;
  current.className=fresh.className;
  current.dataset.unlockId=fresh.dataset.unlockId;
  current.querySelector('.new-unlock-label')?.remove();
  for(const selector of ['.shop-tier-label','.shop-tier-track','.shop-stat']){
   current.querySelector(selector).replaceWith(fresh.querySelector(selector));
  }
 }
 if(card.classList.contains('endgame-card')){
  template.innerHTML=renderEndgameCard(save,id);
  const fresh=template.content.firstElementChild;
  card.className=fresh.className;
  card.setAttribute('aria-label',fresh.getAttribute('aria-label'));
  card.querySelector('.endgame-card-copy').replaceWith(fresh.querySelector('.endgame-card-copy'));
 }
 for(const gold of root.querySelectorAll('.endgame-card .btn-upgrade')){
  gold.disabled=save.data.coins<UPGRADE_DEFINITIONS[gold.dataset.upgrade].tiers[1].cost;
 }
 // Shortfall messages above the purchase may have changed the row heights.
 const shift=card.getBoundingClientRect().top-top;
 if(scroll&&shift)scroll.scrollTop+=shift;
 if(focused){
  const next=card.querySelector(button.matches('.btn-upgrade-gem')?'.btn-upgrade-gem':'.btn-upgrade:enabled');
  (next||card).focus({preventScroll:true});
 }
}

export function bindShopBrowse(ui){
 const root=document.querySelector('.progression-shop');if(!root)return;
 ui.shopBrowseAbort?.abort();ui.shopBrowseAbort=new AbortController();
 const previous=ui.shopBrowse||{};
 const state=ui.shopBrowse={scroll:previous.scroll||0,futureOpen:!!previous.futureOpen};
 const scroll=document.getElementById('modal-content');
 const future=root.querySelector('[data-shop-locked]');if(future){future.open=state.futureOpen;future.addEventListener('toggle',()=>{state.futureOpen=future.open;});}
 const top=state.scroll;scroll?.addEventListener('scroll',()=>{state.scroll=scroll.scrollTop;},{passive:true,signal:ui.shopBrowseAbort.signal});if(scroll)scroll.scrollTop=top;
 root.querySelectorAll('[data-shop-tab]').forEach(btn=>{
  btn.addEventListener('click',()=>{
   const nextTab=btn.dataset.shopTab==='blessings'?'blessings':'upgrades';
   if(ui.shopActiveTab===nextTab)return;
   ui.shopActiveTab=nextTab;
   if(ui.shopBrowse)ui.shopBrowse.scroll=0;
   ui.openShop(nextTab,{preserveTab:true});
  },{signal:ui.shopBrowseAbort.signal});
 });
 if(ui.shopActiveTab!=='blessings')return;
 const tickClocks=()=>{
  const now=ui.saveSystem?.getBlessingNow?.()||Date.now();
  let rotated=false;
  root.querySelectorAll('[data-blessing-rotation-until]').forEach(el=>{
   const leftMs=Number(el.dataset.blessingRotationUntil)-now;
   if(leftMs<=0){rotated=true;el.textContent='Refreshing…';}
   else el.textContent=formatBlessingDuration(Math.ceil(leftMs/1000));
  });
  root.querySelectorAll('[data-blessing-exp]').forEach(el=>{
   const leftMs=Number(el.dataset.blessingExp)-now;
   if(leftMs<=0){el.textContent='Expired';rotated=true;}
   else el.textContent=formatBlessingDuration(Math.ceil(leftMs/1000));
  });
  if(rotated&&ui.activeModal==='shop'){
   ui.openShop(ui.shopActiveTab||'upgrades',{preserveTab:true});
  }
 };
 const timer=setInterval(tickClocks,1000);
 timer.unref?.();
 ui.shopBrowseAbort.signal.addEventListener('abort',()=>clearInterval(timer),{once:true});
}
