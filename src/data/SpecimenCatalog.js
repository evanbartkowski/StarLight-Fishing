import {FISH_SPECIES,LEGACY_SALVAGE_SPECIES,TIME_EVENT_SPECIES} from './FishData.js';
import {LEGENDARY_SPECIES} from './legendaries.js';
import {MYTHICAL_RARE_CREATURES} from './RareCreaturesData.js';
import {THIEF_FISH} from './ThiefSpecies.js';
import {CORAL_REEF_CREATURES} from '../../functions/shared/CoralReefModel.js';
import {NATIVE_ROSTERS,REALM_PROFILES} from './RealmContent.js';

const catalog=new Map([...FISH_SPECIES,...LEGACY_SALVAGE_SPECIES,...TIME_EVENT_SPECIES,...LEGENDARY_SPECIES,...MYTHICAL_RARE_CREATURES,...THIEF_FISH,...CORAL_REEF_CREATURES].map(s=>[s.id,s]));
export const isIllusionFish = item => !!item && (item.isIllusion === true || item.species?.isIllusion === true ||
  [item.speciesId, item.species?.id, item.id].includes('moonlit_koi'));
// Display-only archive: retired catches stay visible without changing spawn pools.
for(const [sea,roster]of Object.entries(NATIVE_ROSTERS))for(const entry of roster.split(';')){
 const [name,shape]=entry.split('|'),id=`realm_${sea}_${name.toLowerCase().replace(/[^a-z0-9]+/g,'_')}`;
 if(!catalog.has(id)){const colors=REALM_PROFILES[sea].colors;catalog.set(id,{id,name,shape,zone:Number(sea),rarity:'rare',sizeRange:[30,100],baseWeight:3,baseValue:20,scaleFactor:1.2,primaryColor:colors[0],secondaryColor:colors[1],finColor:colors[2],swimSpeed:.5,wiggleSpeed:3,minDepth:0,maxDepth:3000});}
}
const key=name=>String(name||'').replace(/^Cloudkissed\s+/i,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const byName=new Map([...catalog.values()].map(s=>[key(s.name),s]));
export function resolveSavedSpecies(item) {
 if(!item)return null;
 // Refresh the two redesigned mammals even when an old catch embeds its old
 // species palette. Saved size, rarity, mutations and ownership stay intact.
 const redesignedId=item.speciesId||item.species?.id||item.id;
 if(['realm_1_coral_dugong','realm_1_pacific_sea_otter'].includes(redesignedId)&&catalog.has(redesignedId)){
  const current=catalog.get(redesignedId);
  return item.species?{...item.species,primaryColor:current.primaryColor,secondaryColor:current.secondaryColor,finColor:current.finColor}:current;
 }
 if(item.species?.id&&Array.isArray(item.species.sizeRange)&&Number.isFinite(item.species.wiggleSpeed))return item.species;
 const found=catalog.get(item.speciesId)||catalog.get(item.species?.id)||catalog.get(item.id)||byName.get(key(item.name||item.species?.name));if(found)return found;
 if(item.type && item.type!=='fish')return null;
 if(item.type!=='fish'&&!item.speciesId&&!item.species?.id)return null;
 const name=String(item.name||item.species?.name||'Ocean specimen'),zone=Number(item.zone)||Number(String(item.speciesId||item.species?.id||item.id).match(/realm_(\d)_/)?.[1])||1;
 const color=typeof item.primaryColor==='string'?item.primaryColor:'#73b7c8';
 return {id:item.speciesId||item.species?.id||item.id||'saved_specimen',name,zone,shape:/eel|ribbon|serpent/i.test(name)?'eel':/ray|skate|manta/i.test(name)?'ray':/nautilus/i.test(name)?'nautilus':'oval',rarity:item.rarity||'common',sizeRange:[Math.max(1,item.size||30),Math.max(1,item.size||30)],baseWeight:Math.max(.1,item.weight||1),baseValue:Math.max(1,item.value||10),scaleFactor:1,primaryColor:color,secondaryColor:'#c7e8ed',finColor:item.finColor||color,swimSpeed:.4,wiggleSpeed:2,minDepth:0,maxDepth:3000};
}
