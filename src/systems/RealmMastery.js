import {ZONE_ALMANAC_DATA,getZoneProgress} from '../data/almanac.config.js';
import {CAVE_JOURNAL_PAGES,CAVE_JOURNAL_PERK} from '../../functions/shared/CavernCatalog.js';
export function normalizeRealmMastery(raw){
 const result={};for(let id=1;id<=7;id++){const r=raw?.[id];if(!r||!Number.isFinite(r.completedAt)||r.completedAt<=0)continue;result[id]={completedAt:r.completedAt,seenAt:Number.isFinite(r.seenAt)?Math.max(0,r.seenAt):0,pending:r.pending===true&&!r.seenAt};}return result;
}
export function reconcileRealmMastery(save,{legacy=false,now=Date.now()}={}){
 save.data.realmMastery||={};save.data.zonePerks||={};const completed=[];let changed=false;
 for(let id=1;id<=7;id++){
  const zone=ZONE_ALMANAC_DATA[`sea_${id}`],record=save.data.realmMastery[id];
  const progressDone=getZoneProgress(`sea_${id}`,save).completed;
  if(!progressDone){
   if(save.data.zonePerks[zone.perk.id]||record){delete save.data.zonePerks[zone.perk.id];delete save.data.realmMastery[id];changed=true;}
   continue;
  }
  if(record){if(!save.data.zonePerks[zone.perk.id]){save.data.zonePerks[zone.perk.id]=true;changed=true;}continue;}
  const alreadyCelebrated=legacy&&save.data.zonePerks[zone.perk.id]===true;
  save.data.zonePerks[zone.perk.id]=true;
  save.data.realmMastery[id]={completedAt:now,seenAt:alreadyCelebrated?now:0,pending:!alreadyCelebrated};changed=true;completed.push(id);
 }
 if(changed)save.save();return completed;
}
export function claimRealmCinematic(save,id,now=Date.now()){
 if(!Number.isInteger(id)||id<1||id>7)return false;
 const record=save.data.realmMastery?.[id];if(!record?.pending||record.seenAt)return false;
 // Commit the playback receipt before any asynchronous audio or rendering work.
 record.pending=false;record.seenAt=now;save.save();return true;
}
export function realmPerkBonuses(save,realmId=save?.getCurrentSea?.()||1){
 const owned=id=>!!(save?.hasZonePerk?.(id)??save?.data?.zonePerks?.[id]);
 return {reel:realmId===1&&owned('shallows_mastery')?1.15:1,agility:owned('aether_levitation')?1.25:1,
  shiny:realmId===2&&owned('swamp_immunity')?1.25:1,glowMutationBoost:realmId===2&&owned('swamp_immunity')?.25:0,
  pressure:owned('astral_grace')?.65:1,chronoDilation:realmId===7&&owned('chrono_mastery')?.65:1};
}
export function realmSaleMultiplier(save,item){
 const realm=Number(item.zone||item.species?.zone||0),owned=id=>!!(save?.hasZonePerk?.(id)??save?.data?.zonePerks?.[id]);
 const name=`${item.name||''} ${item.species?.shape||''}`,fish=!item.isTreasure&&!item.isRelic&&!item.isCrate&&!item.isBottle&&item.category!=='fossil'&&(item.type==='fish'||!!item.species||!!item.speciesId&&item.category!=='treasure');
 let mult=1;
 if(realm===4&&owned('atlantis_fortune')&&(item.category==='treasure'||item.isTreasure||/mechanical|clockwork|automaton|brass|relic|artifact/i.test(name)))mult=1.3;
 else if(realm===6&&owned('pyro_core')&&(fish||/obsidian|geode|ore|crystal|mineral|basalt|opal|rock/i.test(name)))mult=1.35;
 else if(realm===7&&owned('chrono_mastery'))mult=1.5;
 const hasExplorerPerk=Boolean(save?.hasCaveJournalPerk?.()||save?.data?.caverns?.journalPerkUnlocked||((save?.data?.caverns?.journalPages?.length||0)>=CAVE_JOURNAL_PAGES.length));
 return hasExplorerPerk?Number((mult*CAVE_JOURNAL_PERK.saleMult).toFixed(4)):mult;
}
