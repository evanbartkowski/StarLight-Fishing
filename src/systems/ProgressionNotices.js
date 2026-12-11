import {UPGRADE_DEFINITIONS} from '../data/UpgradesData.js';
import {EXOTIC_BOAT_HULLS,BOAT_SKIN_OPTIONS,BOAT_TRINKETS,ROD_SKINS,PLAYER_TITLES} from '../data/CustomizationData.js';
import {PROFILE_COSMETICS,reconcileProfileCosmetics} from '../../functions/shared/ProfileCosmetics.js';
import {COSMETICS} from '../../functions/shared/GemShopCatalog.js';
import {PET_DEFINITIONS} from '../data/PetsData.js';

export function progressionEntries(d){
 const entries=[];
 const add=(id,name,section,kind,itemId)=>entries.push({id,name,section,kind,itemId});
 for(const[id,def]of Object.entries(UPGRADE_DEFINITIONS)){
  const tier=d.upgrades?.[id]||0;
  if(tier>0)add(`upgrade:${id}:${tier}`,def.tiers[tier]?.vesselName||def.name,id==='boatVessel'?'vessel':'equipment','upgrade',id);
  const next=def.tiers[tier+1];
  if(next&&(next.reqLevel||0)>0&&(d.level||0)>=next.reqLevel)add(`available:${id}:${tier+1}`,next.vesselName||`${def.name} ${tier+2}`,id==='boatVessel'?'vessel':'equipment','upgrade',id);
 }
 for(const[field,catalog,prefix,section,base]of[
  ['ownedBoatHulls',EXOTIC_BOAT_HULLS,'hull','vessel','standard'],['ownedBoatSkins',BOAT_SKIN_OPTIONS,'skin','vessel','default'],['ownedBoatTrinkets',BOAT_TRINKETS,'trinket','vessel','none'],['ownedRodSkins',ROD_SKINS,'rod','angler','classic'],['unlockedTitles',PLAYER_TITLES,'title','angler','none']]){
  for(const id of d[field]||[])if(id!==base&&Object.hasOwn(catalog,id))add(`${prefix}:${id}`,catalog[id].label,section,prefix,id);
 }
 for(const id of d.ownedAppearance||[])add('angler:'+id,id.split(':')[0]==='hat'?id.split(':')[1].replaceAll('_',' '):'New angler style','angler','angler',id);
 for(const id of d.ownedPremiumCosmetics||[])if(Object.hasOwn(COSMETICS,id))add('premium:'+id,COSMETICS[id].name,'wardrobe','premium',id);
 for(const id of d.profileCosmetics||[])if(Object.hasOwn(PROFILE_COSMETICS,id))add('profile:'+id,PROFILE_COSMETICS[id].name,'profile-style','profile',id);
 for(const[id,owned]of Object.entries(d.pets||{}))if(owned)add('pet:'+id,PET_DEFINITIONS[id]?.name||id,'crew','pet',id);
 for(const[pet,looks]of Object.entries(d.ownedPetSkins||{}))for(const id of looks||[])if(id!=='default')add(`petSkin:${pet}:${id}`,`${pet} / ${id}`,'crew','pet',pet);
 for(const id of d.unlockedSeas||[])if(id>1)add('realm:'+id,'Realm '+id,'journal','realm',id);
 return entries;
}
export function syncProgression(d,{legacy=false}={}){
 reconcileProfileCosmetics(d,{legacy});
 const entries=progressionEntries(d),ids=entries.map(e=>e.id),valid=new Set(ids),old=d.progressionNotices;
 const initialized=old?.version===1&&Array.isArray(old.known)&&Array.isArray(old.unseen);
 const known=new Set(initialized?old.known.filter(id=>typeof id==='string'&&id.length<160).slice(-1500):ids);
 const unseen=new Set(initialized?old.unseen.filter(id=>valid.has(id)):[]);
 if(initialized)for(const id of ids)if(!known.has(id))unseen.add(id);
 ids.forEach(id=>known.add(id));
 d.progressionNotices={version:1,known:[...known].slice(-1500),unseen:[...unseen]};
 return entries;
}
