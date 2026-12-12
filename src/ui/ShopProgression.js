import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';
import { SHOP_ART } from './CustomVectorArt.js';
import { rewardArtwork } from './RewardArtwork.js';
import { simpleIcon } from './SimpleIcons.js';
import {renderEndgameShop} from './EndgameShop.js';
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
  return {id:entry.id,title:entry.id==='lineLength'?`Reach ${entry.nextTier.depth}m`:`Next: ${entry.name}`,
    detail:!entry.unlocked?`Unlocks at Lv. ${entry.nextTier.reqLevel} · Catch fish to earn XP.`:(data.coins>=entry.nextTier.cost?`Ready for ${entry.nextTier.cost.toLocaleString()} Gold.`:`Save ${entry.nextTier.cost.toLocaleString()} Gold · ${Math.max(0,entry.nextTier.cost-(data.coins||0)).toLocaleString()} to go. Sell catches to earn it.`)};
}

export function renderProgressionShop(save) {
  const allStock=shopInventory(save.data),recommendation=shopRecommendation(save.data);
  const stock=Object.fromEntries(Object.entries(allStock).map(([key,entries])=>[key,entries.filter(e=>!e.endgame)]));
  const card=e=>{
    const current=e.tiers[e.currentLevel]||e.tiers[0],next=e.nextTier;
    const goldReady=e.unlocked&&save.data.coins>=next.cost;
    const gemCost=next?Math.max(1,Math.ceil(next.cost/600)):0;
    const notice=save.data.progressionNotices?.unseen?.find(id=>id===`available:${e.id}:${e.currentLevel+1}`||id===`upgrade:${e.id}:${e.currentLevel}`)||'';
    return `<article tabindex="-1" data-unlock-id="${notice}" data-upgrade-card="${e.id}" data-equipment-group="${e.group}" class="shop-card ${!next?'shop-card-max':!e.unlocked?'shop-card-locked':''}">
      <div class="shop-card-header"><span class="shop-icon">${SHOP_ART[e.id]||e.icon}</span><div class="shop-info"><h3>${e.name}</h3><span class="shop-tier-label">Tier ${e.currentLevel} / ${e.tiers.length-1}</span></div></div><p class="shop-desc">${e.description}</p>
      <div class="shop-tier-track" aria-hidden="true"><i style="width:${e.currentLevel/(e.tiers.length-1)*100}%"></i></div>
      <div class="shop-stat"><div class="stat-perk"><small>Equipped</small><span class="perk-highlight">${current.label}</span></div>${next?`<div class="stat-next"><small>Next upgrade</small><span>${next.label}</span></div>`:'<div class="stat-max">Fully upgraded</div>'}</div>
      <div class="shop-card-action">${!next?'<span class="shop-status">Fully upgraded</span>':!e.unlocked?`<span class="shop-status">Available at Angler Lv. ${next.reqLevel}</span>`:`<button class="btn ${goldReady?'btn-buy':'btn-disabled'} btn-upgrade" data-upgrade="${e.id}" aria-label="Upgrade ${e.name} for ${next.cost} gold" ${goldReady?'':'disabled'}>Upgrade <span class="shop-price">${simpleIcon('coin')} ${next.cost.toLocaleString()}</span></button>${!goldReady?`<span class="shop-shortfall">${simpleIcon('coin')} ${Math.max(0,next.cost-save.data.coins).toLocaleString()} more needed</span>`:''}<button class="btn btn-secondary btn-sm btn-upgrade-gem" data-upgrade="${e.id}" aria-label="Upgrade ${e.name} for ${gemCost} gems">Upgrade <span class="shop-price">${simpleIcon('gem')} ${gemCost}</span></button>`}
      ${e.id==='personalAquarium'&&e.currentLevel>0?'<button class="btn btn-secondary btn-sm" id="btn-shop-view-aquarium">View Aquarium</button>':''}</div></article>`;
  };
  const grouped=entries=>`<div class="shop-grid">${entries.map(card).join('')}</div>`;
  return `<div class="progression-shop"><div class="shop-intro"><div class="shop-welcome"><span class="shop-welcome-art">${rewardArtwork('chest','shop-chest')}</span><div><h2>Ready for the next voyage</h2><p>A little better tackle. A little deeper water.</p></div></div><div class="shop-top-bar"><div class="shop-purse"><span aria-label="${save.data.coins} gold">${rewardArtwork('purse','shop-gold')}<strong>${save.data.coins.toLocaleString()}</strong></span><span aria-label="${save.data.gems||0} gems">${rewardArtwork('gem','shop-gems')}<strong>${(save.data.gems||0).toLocaleString()}</strong></span></div></div>
    ${recommendation?`<div class="shop-recommendation"><div class="shop-recommendation-copy"><small>Recommended next</small><h3>${recommendation.title}</h3><p>${recommendation.detail.replace(/\bGold\b/g,simpleIcon('coin'))}</p></div><button class="btn btn-secondary btn-sm" id="shop-show-recommendation" data-target="${recommendation.id}">View upgrade</button></div>`:''}</div>
    <div class="shop-upgrades" data-shop-available><h2 class="shop-section-heading">Upgrades <span>${stock.available.length}</span></h2>${stock.available.length?grouped(stock.available):`<p class="shop-empty">${stock.locked.length?`Your next equipment unlocks at Lv. ${stock.locked[0].nextTier.reqLevel}. Catch fish to earn XP and sell your haul.`:'The finest tackle is yours. New legends await below.'}</p>`}</div>
    ${renderEndgameShop(save)}
    ${stock.locked.length?`<details class="shop-future" data-shop-locked><summary>Future equipment <span>${stock.locked.length} · next at Lv. ${stock.locked[0].nextTier.reqLevel}</span></summary>${grouped(stock.locked)}</details>`:''}
    ${stock.mastered.length?`<details class="shop-future"><summary>Fully upgraded <span>${stock.mastered.length}</span></summary>${grouped(stock.mastered)}</details>`:''}
    <button class="btn btn-secondary" id="shop-gems">Visit the Gem Store</button></div>`;
}

export function bindShopBrowse(ui){
 const root=document.querySelector('.progression-shop');if(!root)return;
 ui.shopBrowseAbort?.abort();ui.shopBrowseAbort=new AbortController();
 const previous=ui.shopBrowse||{};
 const state=ui.shopBrowse={scroll:previous.scroll||0,futureOpen:!!previous.futureOpen};
 const scroll=document.getElementById('modal-content');
 const future=root.querySelector('[data-shop-locked]');if(future){future.open=state.futureOpen;future.addEventListener('toggle',()=>{state.futureOpen=future.open;});}
 const top=state.scroll;scroll?.addEventListener('scroll',()=>{state.scroll=scroll.scrollTop;},{passive:true,signal:ui.shopBrowseAbort.signal});if(scroll)scroll.scrollTop=top;
}
