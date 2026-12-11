import {livingProfileScene} from './LivingProfileScenes.js';
import {ANGLER_OPTIONS,normalizeCustomization,drawAngler,drawFishingRod,BOAT_SKIN_OPTIONS} from '../data/CustomizationData.js';
import {drawVesselHull} from '../rendering/VesselRenderer.js';
import {PROFILE_COSMETICS,cosmeticRarity} from '../../functions/shared/ProfileCosmetics.js';
import {COSMETICS} from '../../functions/shared/GemShopCatalog.js';
import {simpleIcon} from './SimpleIcons.js';
let serial=0;
const portraits=new Map(),equipment=new Map();
export function anglerPortrait(appearance={}){
 const look=normalizeCustomization(ANGLER_OPTIONS,appearance),key=JSON.stringify(look);if(portraits.has(key))return portraits.get(key);
 if(typeof document==='undefined')return simpleIcon('captain');
 try{const c=document.createElement('canvas');c.width=180;c.height=200;const ctx=c.getContext('2d');if(!ctx)return simpleIcon('captain');ctx.translate(90,179);ctx.scale(3.8,3.8);drawAngler(ctx,look);const markup=`<img src="${c.toDataURL()}" alt="Equipped angler appearance">`;if(portraits.size>80)portraits.clear();portraits.set(key,markup);return markup;}catch{return simpleIcon('captain');}
}
export function equipmentArtwork(kind,id,appearance={}){
 if(kind==='finish'&&typeof document!=='undefined'){
  const key='finish:'+id;if(equipment.has(key))return equipment.get(key);
  try{const skin=BOAT_SKIN_OPTIONS[id],c=document.createElement('canvas');c.width=200;c.height=115;const ctx=c.getContext('2d');if(ctx&&skin){ctx.translate(100,83);drawVesselHull(ctx,3,150,34,.5,{skinColor:skin.color,skinMeta:skin,skinId:id,hullStyle:'standard'});const art=`<img src="${c.toDataURL()}" alt="">`;equipment.set(key,art);return art;}}catch{}
 }
 if(kind==='rod'){
  if(equipment.has(id))return equipment.get(id);
  if(typeof document!=='undefined')try{const c=document.createElement('canvas');c.width=160;c.height=90;const ctx=c.getContext('2d');if(ctx){ctx.translate(16,78);ctx.scale(1.6,1.6);drawFishingRod(ctx,{rodStart:{x:4,y:-3},rodControl:{x:42,y:-25},rodTip:{x:78,y:-36},rodSpool:{x:9,y:0}},id,{aimDir:1,hullStyle:'standard',time:.4});const art=`<img src="${c.toDataURL()}" alt="">`;equipment.set(id,art);return art;}}catch{}
 }
 if(kind==='hat')return anglerPortrait({...appearance,hat:id});
 return simpleIcon(kind==='title'?'medal':kind==='vessel'?'anchor':'star');
}
export function profileMeta(id){return Object.hasOwn(PROFILE_COSMETICS,id)?PROFILE_COSMETICS[id]:Object.hasOwn(COSMETICS,id)?COSMETICS[id]:null;}
export const profileScenery=livingProfileScene;
export function profileFrame(meta){
 const rare=cosmeticRarity(meta);
 const motif=meta?.motif||meta?.theme,top=rare==='mythic'?Array.from({length:7},(_,i)=>`<path d="m${340+i*20} 4 4 6-4 6-4-6Z" fill="${['#a9e5f2','#a1e4c4','#d2b4ed','#f5d596','#b3c3fa','#f1b7ce','#d8eeca'][i]}"/>`).join(''):motif==='water'?'<path d="M322 14q22-28 43-3l20 9 15-17 15 17 20-9q21-25 43 3m-111-4-7-8 22 7m36 0 22-7-7 8" fill="none" stroke="currentColor" stroke-width="1.5"/>':motif==='aurora'?'<path d="M70 15q125 14 250-1M480 14q125 14 250 1M70 225q125-14 250 1m160 0q125-14 250-1" fill="none" stroke="#b4a0ed" stroke-width="2" opacity=".7"/>':motif==='stars'?'<path d="m120 10 3 6 7 1-5 4 1 7-6-3-6 3 1-7-5-4 7-1Zm560 0 3 6 7 1-5 4 1 7-6-3-6 3 1-7-5-4 7-1Z" fill="currentColor"/>':'<path d="M55 18q0-10 10-10m670 0q10 0 10 10M55 222q0 10 10 10m670 0q10 0 10-10" fill="none" stroke="currentColor"/>';
 return `<svg class="captain-frame" data-frame-rarity="${rare}" viewBox="0 0 800 240" preserveAspectRatio="none" aria-hidden="true">${top}<g fill="none" stroke="currentColor"><path d="M60 7h278m124 0h278M60 233h278m124 0h278M7 60v120m786-120v120" opacity=".55"/><path d="M7 64V29Q7 7 29 7h35M736 7h35q22 0 22 22v35M793 176v35q0 22-22 22h-35M64 233H29Q7 233 7 211v-35" stroke-width="2"/><path d="M14 53q0-35 35-35-20 10-21 24m-4-14q23 1 29-14M747 14q35 0 35 35-10-20-24-21m14-4q-1 23 14 29M14 187q0 35 35 35-20-10-21-24M747 226q35 0 35-35-10 20-24 21"/><path d="m359 7 24 8 17-11 17 11 24-8M359 233l24-8 17 11 17-11 24 8"/></g><g fill="currentColor"><path d="m400 1 5 6-5 7-5-7Zm0 225 5 7-5 6-5-6Z"/><circle cx="20" cy="20" r="3"/><circle cx="780" cy="20" r="3"/><circle cx="20" cy="220" r="3"/><circle cx="780" cy="220" r="3"/></g></svg>`;
}
