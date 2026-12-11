import { COSMETICS } from '../../functions/shared/GemShopCatalog.js';
import { COLLECTION_BY_ID } from '../../functions/shared/CelestialCollections.js';
import { premiumLook } from '../rendering/GemShopArt.js';
import { collectionIllustration } from '../rendering/CollectionArtwork.js';
import { ANGLER_OPTIONS, normalizeCustomization, drawAngler } from '../data/CustomizationData.js';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function premiumTitleMeta(save){const id=premiumLook(save,'title'),c=COSMETICS[id];return c?{label:c.name,badge:'✧',color:c.colors[2]}:null;}
function anglerPortrait(look){
 if(typeof document==='undefined')return null;
 try{const canvas=document.createElement('canvas');canvas.width=128;canvas.height=152;const ctx=canvas.getContext('2d');if(!ctx)return null;ctx.scale(2,2);ctx.translate(32,69);ctx.scale(1.3,1.3);drawAngler(ctx,look,0,0,{time:0});return `<img src="${canvas.toDataURL('image/png')}" alt="">`;}catch{return null;}
}
export function profilePreviewMarkup(profileId,titleId,name='Your captain',appearance={},level=1,border='matching'){
 const profile=COSMETICS[profileId],title=COSMETICS[titleId],collection=COLLECTION_BY_ID[profile?.collectionId||title?.collectionId]||COLLECTION_BY_ID.tideglass;
 const look=normalizeCustomization(ANGLER_OPTIONS,appearance),[a,b,gold]=collection.colors;
 const portrait=anglerPortrait(look);
 return `<div class="celestial-profile" data-border-style="${['matching','starlight','silver','aurora','none'].includes(border)?border:'matching'}" style="--profile-light:${a};--profile-enamel:${b};--profile-gold:${gold}"><div class="celestial-profile-art" aria-hidden="true">${profile?collectionIllustration(collection):''}</div><div class="celestial-profile-avatar" aria-hidden="true">${portrait||`<svg viewBox="0 0 64 76"><path d="M12 75L17 43Q32 33 47 43L53 75Z" fill="${look.coat}" stroke="${gold}"/><path d="M27 44L32 57L37 44M31 58V72" fill="none" stroke="${gold}"/><circle cx="32" cy="28" r="13" fill="${look.skin}"/><path d="M20 26Q21 10 32 11Q44 10 45 26L39 19L25 21Z" fill="${look.hair}"/><path d="M16 20Q32 16 48 20L44 8Q32 3 20 8Z" fill="${look.hatColor}" stroke="${gold}"/><path d="M13 22Q32 16 51 22" fill="none" stroke="${gold}" stroke-width="2"/><circle cx="32" cy="13" r="2" fill="${a}"/></svg>`}</div><div class="celestial-profile-copy"><strong>${escape(name)}</strong><span>${escape(title?.name||'Starlight voyager')}</span><small>${Number.isFinite(level)?`Level ${Math.max(0,Math.floor(level))}`:''}${collection.supporter?`${Number.isFinite(level)?' &bull; ':''}Supporter of Starlight Fishing`:''}</small></div><span class="celestial-profile-sigil" aria-hidden="true">✧</span></div>`;
}
export function captainCosmeticsMarkup(save,name){return profilePreviewMarkup(premiumLook(save,'profile'),premiumLook(save,'title'),name,save?.data?.appearance,save?.data?.level,save?.data?.profileCustomization?.border);}
