import {simpleIcon} from './SimpleIcons.js';
import {titleBannerMarkup} from './TitleArtwork.js';
import {PLAYER_TITLES} from '../data/CustomizationData.js';
import {COSMETICS} from '../../functions/shared/GemShopCatalog.js';
import {recordArtwork} from './VoyageRecordArt.js';
export const ANGLER_CATEGORIES=[['look','Angler skins','captain'],['headwear','Headwear','captain'],['rods','Fishing rods','anchor'],['titles','Titles','medal'],['wardrobe','Cosmetic Collection','gem']];
export function anglerCategoryNav(active){return `<nav class="angler-category-nav" aria-label="Angler customization categories">${ANGLER_CATEGORIES.map(([id,label])=>`<button type="button" data-angler-category="${id}" aria-pressed="${active===id}">${recordArtwork({look:'angler',headwear:'headwear',rods:'totalCasts',titles:'goldCrowns',wardrobe:'wardrobe'}[id])}<span>${label}</span></button>`).join('')}</nav>`;}
export function bindAnglerCategoryNav(ui){document.querySelectorAll('[data-angler-category]').forEach(b=>b.onclick=()=>b.dataset.anglerCategory==='wardrobe'?ui.openWardrobe():ui.openAppearance(b.dataset.anglerCategory));}
export function mountAnglerCategories(ui,category){
 const studio=document.querySelector('.appearance-studio');if(!studio)return;
 studio.classList.add('angler-category-studio');studio.dataset.category=category;studio.insertAdjacentHTML('afterbegin',anglerCategoryNav(category));
 const groups=[...studio.querySelectorAll('.appearance-group')],categories=['look','look','look','headwear','look','rods','titles'];groups.forEach((group,i)=>{group.dataset.anglerPanel=categories[i];group.hidden=categories[i]!==category;});
 studio.querySelector('.appearance-actions').hidden=category!=='look';studio.querySelector('#appearance-buy').hidden=!['look','headwear'].includes(category);
 studio.querySelectorAll('[data-player-title]').forEach(button=>{const title=PLAYER_TITLES[button.dataset.playerTitle],equipped=!ui.saveSystem.data.premiumLoadout.title&&ui.saveSystem.data.playerTitle===title.id;button.setAttribute('aria-pressed',String(equipped));button.innerHTML=titleBannerMarkup(title.label)+`<small>${equipped?'Equipped':button.disabled?'Locked':'Unlocked'}</small>`;button.classList.add('angler-title-choice');});
 const titleGroup=studio.querySelector('[data-angler-panel="titles"] .appearance-choices'),save=ui.saveSystem;
 for(const c of Object.values(COSMETICS).filter(c=>c.slot==='title'&&save.data.ownedPremiumCosmetics?.includes(c.id))){const button=document.createElement('button');button.type='button';button.className='appearance-choice angler-title-choice';button.setAttribute('aria-label',c.name);button.dataset.unlockId='premium:'+c.id;button.dataset.premiumTitle=c.id;button.setAttribute('aria-pressed',String(save.data.premiumLoadout.title===c.id));button.innerHTML=titleBannerMarkup(c.name,c.id)+`<small>${save.data.premiumLoadout.title===c.id?'Equipped':'Unlocked'}</small>`;button.onclick=()=>{save.data.premiumLoadout.title=c.id;save.save();ui.openAppearance('titles');};titleGroup.append(button);}
 bindAnglerCategoryNav(ui);
}
