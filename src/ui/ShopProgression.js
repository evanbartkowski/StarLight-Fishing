import {hollowGearArt} from './HollowGearArtwork.js';
import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';
import { SHOP_ART } from './CustomVectorArt.js';
import { rewardArtwork } from './RewardArtwork.js';
export const EQUIPMENT_GROUPS = [
  { id:'exploration', name:'Explore deeper', ids:['lineLength','abyssalLantern','treasureSonar','fossilRadar','nauticalAstrolabe'] },
  { id:'handling', name:'Steering & protection', ids:['reelPower','hookAgility','highTensionLine','lineArmor'] },
  { id:'hauls', name:'Bigger & better hauls', ids:['hookCapacity','tackleBox','lureLuck'] },
  { id:'harbor', name:'Boat & harbor', ids:['fishingRod','boatVessel','seabedTraps','personalAquarium','maritimeRadio'] },
  { id:'cave', name:'Exploring the Hollow', ids:['hollowLine','hollowLantern','crystalLure','echoLure','hollowPressure','hollowReel'] },
];
export function shopInventory(data) {
  const entries=Object.values(UPGRADE_DEFINITIONS).filter(upgrade=>!EQUIPMENT_GROUPS.find(g=>g.id==='cave').ids.includes(upgrade.id)||data.hollow?.stats?.visits>0).map(upgrade=>{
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
  return {id:entry.id,title:entry.id==='lineLength'?`Reach ${entry.nextTier.depth}m`:`Next: ${entry.name}`,
    detail:!entry.unlocked?`Unlocks at Lv. ${entry.nextTier.reqLevel} · Catch fish to earn XP.`:(data.coins>=entry.nextTier.cost?`Ready for ${entry.nextTier.cost.toLocaleString()} Gold.`:`Save ${entry.nextTier.cost.toLocaleString()} Gold · ${Math.max(0,entry.nextTier.cost-(data.coins||0)).toLocaleString()} to go. Sell catches to earn it.`)};
}

export function renderProgressionShop(save) {
  const stock=shopInventory(save.data),recommendation=shopRecommendation(save.data);
  const card=e=>{
    const current=e.tiers[e.currentLevel]||e.tiers[0],next=e.nextTier;
    const goldReady=e.unlocked&&save.data.coins>=next.cost;
    const gemCost=next?Math.max(1,Math.ceil(next.cost/600)):0;
    return `<article tabindex="-1" data-upgrade-card="${e.id}" data-equipment-group="${e.group}" class="shop-card ${!next?'shop-card-max':!e.unlocked?'shop-card-locked':''}">
      <div class="shop-card-header"><span class="shop-icon">${hollowGearArt(e.id)||SHOP_ART[e.id]||e.icon}</span><div class="shop-info"><h3>${e.name}</h3><span class="shop-tier-label">Tier ${e.currentLevel} / ${e.tiers.length-1}</span></div></div><p class="shop-desc">${e.description}</p>
      <div class="shop-tier-track" aria-hidden="true"><i style="width:${e.currentLevel/(e.tiers.length-1)*100}%"></i></div>
      <div class="shop-stat"><div class="stat-perk"><small>Equipped</small><span class="perk-highlight">${current.label}</span></div>${next?`<div class="stat-next"><small>Next upgrade</small><span>${next.label}</span></div>`:'<div class="stat-max">Fully upgraded</div>'}</div>
      <div class="shop-card-action">${!next?'<span class="shop-status">Fully upgraded</span>':!e.unlocked?`<span class="shop-status">Available at Angler Lv. ${next.reqLevel}</span>`:`<button class="btn ${goldReady?'btn-buy':'btn-disabled'} btn-upgrade" data-upgrade="${e.id}" ${goldReady?'':'disabled'}>Upgrade · ${next.cost.toLocaleString()} Gold</button>${!goldReady?`<span class="shop-shortfall">${Math.max(0,next.cost-save.data.coins).toLocaleString()} more Gold needed</span>`:''}<button class="btn btn-secondary btn-sm btn-upgrade-gem" data-upgrade="${e.id}">Or ${gemCost} ${gemCost===1?'Gem':'Gems'}</button>`}
      ${e.id==='personalAquarium'&&e.currentLevel>0?'<button class="btn btn-secondary btn-sm" id="btn-shop-view-aquarium">View Aquarium</button>':''}</div></article>`;
  };
  const grouped=entries=>EQUIPMENT_GROUPS.map(g=>{const items=entries.filter(e=>e.group===g.id);return items.length?`<section class="shop-purpose" data-purpose-section="${g.id}"><h3>${g.name}</h3><div class="shop-grid">${items.map(card).join('')}</div></section>`:'';}).join('');
  return `<div class="progression-shop"><div class="shop-welcome"><span class="shop-welcome-art">${rewardArtwork('chest','shop-chest')}</span><div><h2>Ready for the next voyage</h2><p>A little better tackle. A little deeper water.</p></div></div><div class="shop-top-bar"><div class="shop-purse"><span>${rewardArtwork('purse','shop-gold')}<strong>${save.data.coins.toLocaleString()} <small>Gold</small></strong></span><span>${rewardArtwork('gem','shop-gems')}<strong>${(save.data.gems||0).toLocaleString()} <small>Gems</small></strong></span></div><button class="btn btn-secondary btn-sm" id="btn-shop-inventory">Sell catches</button></div>
    ${recommendation?`<div class="shop-recommendation"><div><small>Recommended next</small><h3>${recommendation.title}</h3><p>${recommendation.detail}</p></div><button class="btn btn-secondary btn-sm" id="shop-show-recommendation" data-target="${recommendation.id}">View upgrade</button></div>`:''}
    <div class="shop-browse"><label class="shop-search-label"><span>Find equipment</span><input id="shop-search" type="search" placeholder="Line, reel, lantern…" autocomplete="off"></label><div class="shop-purpose-tabs" role="group" aria-label="Equipment purpose">${[{id:'all',name:'All'},...EQUIPMENT_GROUPS.map(g=>({id:g.id,name:({exploration:'Explore',handling:'Handling',hauls:'Hauls',harbor:'Harbor',cave:'Hollow'})[g.id]}))].map(g=>`<button type="button" data-shop-filter="${g.id}" aria-pressed="${g.id==='all'}">${g.name}</button>`).join('')}</div></div>
    <p id="shop-no-matches" role="status" hidden>No equipment matches. Try another search or choose All.</p>
    <div data-shop-available><h2 class="shop-section-heading">Available equipment <span>${stock.available.length}</span></h2>${stock.available.length?grouped(stock.available):'<p class="shop-empty">Your next equipment unlocks at Lv. 1. Catch fish to earn XP and sell your haul for Gold.</p>'}</div>
    ${stock.locked.length?`<details class="shop-future" data-shop-locked><summary>Future equipment <span>${stock.locked.length} · next at Lv. ${stock.locked[0].nextTier.reqLevel}</span></summary>${grouped(stock.locked)}</details>`:''}
    ${stock.mastered.length?`<details class="shop-future"><summary>Fully upgraded <span>${stock.mastered.length}</span></summary>${grouped(stock.mastered)}</details>`:''}
    <button class="btn btn-secondary" id="shop-gems">Visit the Gem Store · Outfits & aquarium styles</button></div>`;
}

export function bindShopBrowse(ui){
 const root=document.querySelector('.progression-shop');if(!root)return;
 ui.shopBrowseAbort?.abort();ui.shopBrowseAbort=new AbortController();
 const state=ui.shopBrowse||={filter:'all',search:'',scroll:0,futureOpen:false};
 const input=root.querySelector('#shop-search'),scroll=document.getElementById('modal-content');input.value=state.search;
 const future=root.querySelector('[data-shop-locked]');if(future){future.open=state.futureOpen;future.addEventListener('toggle',()=>{state.futureOpen=future.open;});}
 const apply=()=>{
  let count=0;const query=state.search.trim().toLowerCase();
  for(const card of root.querySelectorAll('[data-upgrade-card]')){card.hidden=!(state.filter==='all'||card.dataset.equipmentGroup===state.filter)||!card.textContent.toLowerCase().includes(query);if(!card.hidden)count++;}
  for(const section of root.querySelectorAll('[data-purpose-section]'))section.hidden=![...section.querySelectorAll('[data-upgrade-card]')].some(c=>!c.hidden);
  for(const details of root.querySelectorAll('.shop-future')){details.hidden=![...details.querySelectorAll('[data-upgrade-card]')].some(c=>!c.hidden);if(query&&!details.hidden)details.open=true;}
  const available=root.querySelector('[data-shop-available]'),visible=[...available.querySelectorAll('[data-upgrade-card]')].filter(c=>!c.hidden).length;
  available.hidden=(!!query||state.filter!=='all')&&!visible;const badge=available.querySelector('.shop-section-heading span');if(badge)badge.textContent=String(visible);
  root.querySelector('#shop-no-matches').hidden=count>0;
  for(const tab of root.querySelectorAll('[data-shop-filter]'))tab.setAttribute('aria-pressed',String(tab.dataset.shopFilter===state.filter));
 };
 input.addEventListener('input',()=>{state.search=input.value;state.scroll=0;apply();});
 for(const tab of root.querySelectorAll('[data-shop-filter]'))tab.addEventListener('click',()=>{state.filter=tab.dataset.shopFilter;state.scroll=0;apply();});
 root.addEventListener('shop-reveal-recommendation',()=>{state.filter='all';state.search='';input.value='';apply();});
 const top=state.scroll;scroll?.addEventListener('scroll',()=>{state.scroll=scroll.scrollTop;},{passive:true,signal:ui.shopBrowseAbort.signal});apply();if(scroll)scroll.scrollTop=top;
}
