import {BOAT_SKIN_OPTIONS,BOAT_TRINKETS,ROD_SKINS,EXOTIC_BOAT_HULLS,MERCHANT_HAT_COSTS} from './CustomizationData.js';
import {APPEARANCE_PRICES} from './GemEconomy.js';
export const ROD_GEM_PRICES={gilded_sovereign:15,starlight_prism:18,chrono_halberd:30};
export function merchantPrice(type,id){
 if(type==='hat'&&MERCHANT_HAT_COSTS[id])return{currency:'gems',price:APPEARANCE_PRICES.hat};
 const meta=type==='trinket'?BOAT_TRINKETS[id]:type==='skin'?BOAT_SKIN_OPTIONS[id]:type==='rod'?ROD_SKINS[id]:type==='hull'?EXOTIC_BOAT_HULLS[id]:null;
 if(!meta)return null;
 if(type==='rod'&&ROD_GEM_PRICES[id])return{currency:'gems',price:ROD_GEM_PRICES[id]};
 if((type==='trinket'||type==='skin')&&meta.cost>0)return{currency:'gems',price:meta.cost};
 return{currency:'coins',price:type==='hull'?meta.cost:(meta.coinCost||0)};
}
export function merchantOwnershipToken(type,id){return type==='hat'?`angler:hat:${id}`:type==='trinket'?`boatTrinket:${id}`:type==='skin'?`boatSkin:${id}`:`rodSkin:${id}`;}
export function merchantOwned(save,type,id){return type==='hat'?save.isAppearanceUnlocked('hat',id):type==='trinket'?save.hasBoatTrinket(id):type==='skin'?save.hasBoatSkin(id):type==='rod'?save.hasRodSkin(id):save.hasBoatHull(id);}
