import {titleBannerMarkup} from './TitleArtwork.js';
import {COSMETICS} from '../../functions/shared/GemShopCatalog.js';
import {PROFILE_COSMETICS,cosmeticRarity} from '../../functions/shared/ProfileCosmetics.js';
import {COLLECTION_BY_ID} from '../../functions/shared/CelestialCollections.js';
import {premiumLook} from '../rendering/GemShopArt.js';
import {PLAYER_TITLES} from '../data/CustomizationData.js';
import {anglerPortrait,profileScenery,profileFrame,profileMeta} from './ProfileArtwork.js';
import {DERBY_BADGES,derbyBadgeSvg} from '../../functions/shared/WeeklyDerbyRewards.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function derbyBadgesMarkup(badges=[]){
  const ids=[...new Set((Array.isArray(badges)?badges:[]).filter(id=>Object.hasOwn(DERBY_BADGES,id)))].slice(0,4);
  if(!ids.length)return '';
  return `<span class="captain-derby-badges">${ids.map(id=>`<span class="captain-derby-badge" title="${esc(DERBY_BADGES[id].name)}: ${esc(DERBY_BADGES[id].desc)}">${derbyBadgeSvg(id)}</span>`).join('')}</span>`;
}
export function premiumTitleMeta(save){const c=COSMETICS[premiumLook(save,'title')];return c?{id:c.id,label:c.name,name:c.name,motif:c.motif||c.theme,colors:c.colors,rarity:cosmeticRarity(c),badge:'',color:c.colors[2]}:null;}
export function profileSelection(save){
 const d=save?.data||{},p=d.profileCustomization||{},owned=d.profileCosmetics||[];
 return{background:premiumLook(save,'profile')||(owned.includes(p.background)?p.background:null),border:['matching','none'].includes(p.border)?p.border:owned.includes(p.border)?p.border:'matching',title:premiumLook(save,'title'),legacyTitle:PLAYER_TITLES[d.playerTitle]?.label,derbyBadges:Array.isArray(d.derbyBadges)?d.derbyBadges:[]};
}
export function profilePreviewMarkup(profileId,titleId,name='Your captain',appearance={},level=1,border='matching',legacyTitle='',derbyBadges=[]){
 const profile=profileMeta(profileId),title=COSMETICS[titleId],collection=COLLECTION_BY_ID[profile?.collectionId||title?.collectionId],frame=PROFILE_COSMETICS[border]||profile,rarity=cosmeticRarity(frame);
 const [a,b,gold]=profile?.colors||frame?.colors||['#a9dce9','#193648','#e4cc9e'];
 const safeBorder=['matching','none'].includes(border)||PROFILE_COSMETICS[border]?.slot==='border'?border:'matching',titleText=title?.name||(legacyTitle&&legacyTitle!=='No title'?legacyTitle:'Starlight voyager');
 const badgeStrip=derbyBadgesMarkup(derbyBadges);
 return `<div class="celestial-profile captain-portrait-card" data-border-style="${safeBorder}" data-profile-id="${profile?.id||''}" data-profile-rarity="${rarity}" style="--profile-light:${a};--profile-enamel:${b};--profile-gold:${frame?.colors?.[2]||gold}"><div class="celestial-profile-art" aria-hidden="true">${profileScenery(profile)}</div>${safeBorder==='none'?'':profileFrame(frame)}<div class="captain-portrait-column"><div class="celestial-profile-avatar">${anglerPortrait(appearance)}</div><span class="captain-equipped-title">${titleBannerMarkup(titleText,titleId)}</span></div><div class="celestial-profile-copy"><strong>${esc(name)} ${badgeStrip}</strong><small>${Number.isFinite(level)?`Angler Level ${Math.max(0,Math.floor(level))}`:''}</small>${collection?.supporter?'<span>Supporter of Starlight Fishing</span>':''}${profile?`<span class="captain-profile-name">${esc(profile.name)}</span>`:''}</div></div>`;
}
export function captainCosmeticsMarkup(save,name){const p=profileSelection(save);return profilePreviewMarkup(p.background,p.title,name,save?.data?.appearance,save?.data?.level,p.border,p.legacyTitle,p.derbyBadges);}
export function scoreboardCosmeticsMarkup(item){
 const p=item.profileAppearance||{},background=profileMeta(p.background||p.profile),border=Object.hasOwn(PROFILE_COSMETICS,p.borderStyle)?p.borderStyle:'matching';
 const title=COSMETICS[p.title],collection=COLLECTION_BY_ID[background?.collectionId||title?.collectionId],frame=PROFILE_COSMETICS[border]||background;
 const [a,b,gold]=background?.colors||frame?.colors||['#a9dce9','#193648','#e4cc9e'];
 const titleText=title?.name||(p.anglerTitle&&p.anglerTitle!=='No title'&&p.anglerTitle!=='Voyager'?p.anglerTitle:'');
 const bgTint=background?profileScenery(background):'';
 const badgeStrip=derbyBadgesMarkup(p.derbyBadges);
 return{
  customBackground:!!background,
  markup:`<div class="scoreboard-compact-profile" data-border-style="${border}" data-profile-id="${background?.id||''}" style="--score-light:${a};--score-enamel:${b};--score-gold:${frame?.colors?.[2]||gold}">${bgTint?`<div class="scoreboard-bg-layer" aria-hidden="true">${bgTint}</div>`:''}<span class="rank-portrait">${anglerPortrait(p.appearance||{})}</span><div class="scoreboard-compact-identity"><span class="captain-username">${esc(item.username)}${badgeStrip}</span>${titleText?`<span class="scoreboard-compact-title">${titleBannerMarkup(titleText,p.title)}</span>`:''}${collection?.supporter?'<span class="scoreboard-supporter-dot" title="Supporter of Starlight Fishing" aria-label="Supporter">✦</span>':''}</div></div>`,
 };
}
export function applyCaptainTheme(save){
 if(typeof document==='undefined'||!document.documentElement)return;
 const p=profileSelection(save),background=profileMeta(p.background),border=PROFILE_COSMETICS[p.border];
 const root=document.documentElement,meta=background||border,key=meta?`${p.background||''}:${p.border}`:'';
 if(root.dataset.captainTheme===key)return;root.dataset.captainTheme=key;
 root.style.setProperty('--captain-accent',border?.colors?.[2]||meta?.colors?.[0]||'#a4d7eb');root.style.setProperty('--captain-energy',meta?.colors?.[0]||'#9ac9db');root.style.setProperty('--captain-enamel',meta?.colors?.[1]||'#173348');
}
