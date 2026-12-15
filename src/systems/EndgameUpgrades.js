import {canUnlockLegacy,ENDGAME_RULES} from '../../functions/shared/EndgameCatalog.js';
import {Fish} from '../entities/Fish.js';
import {isSalvageSpecies} from '../data/RealmContent.js';

export const ownsEndgameUpgrade=(save,id)=>(save?.getUpgradeLevel?.(id) ?? save?.data?.upgrades?.[id] ?? 0)>0;
export const hasSevenfoldDominion=save=>ownsEndgameUpgrade(save,'sevenfoldDominion')&&canUnlockLegacy(save?.data,'sevenfoldDominion');
export function endgameBonuses(save) {
 const dominion=hasSevenfoldDominion(save);
 const multiplier=ownsEndgameUpgrade(save,'starlightAscension')?1+ENDGAME_RULES.ascensionBonus:1;
 return {luck:multiplier,treasure:multiplier,fishValue:multiplier*(dominion?7:1),celestialChance:dominion?1:ownsEndgameUpgrade(save,'heartOcean')?ENDGAME_RULES.celestialChance:0};
}
const ancientLore=[
 'A tide-priest scratched seven stars into its underside. The eighth was left unfinished, as though the maker heard someone call from the water.',
 'Its maker signed in luminous ink: For the lantern keepers who stayed when the sun forgot us. The ink still warms beneath your thumb.',
 'A date is engraved twice, one century apart. Both inscriptions claim this was a gift for the same child.',
 'The old Atlantean hallmark names a street that no longer exists. A tiny map inside the seal leads toward the palace, never away.',
 'Silver thread binds it to a feather no earthly bird could have shed. The accompanying prayer asks the wind to remember the sea.',
 'Its seams contain cooled gold rather than solder. The smith left one instruction: Open only when the last mountain sleeps.',
 'The inscription reads backwards in every mirror except still seawater. There it says: We did reach the stars. Please do not follow.',
];
export function awakenAncientTreasure(item,save,random=Math.random) {
 if(!ownsEndgameUpgrade(save,'fortuneForgotten')||!item.isTreasure||item.category!=='treasure'||item.isAncient||item.isBottle||item.isCrate||item.isRelic||item.isSunkenPage||item.isSunkenSafe||!['common','uncommon','rare','epic'].includes(item.rarity)||random()>=ENDGAME_RULES.ancientChance)return false;
 item.isAncient=true;item.name=`Ancient ${item.name}`;item.value=Math.round(item.value*3);
 item.rarity='epic';item.rarityColor='#e2c68c';item.rarityGlow='#eed8a4';
 item.lore=ancientLore[Math.max(0,Math.min(6,(item.zone||save?.getCurrentSea?.()||1)-1))];
 item.itemConfig={...item.itemConfig,name:item.name,value:item.value,rarity:item.rarity,lore:item.lore,color:'#d3b77b',glow:'#eed8a4'};
 return true;
}
const echoTraits=['name','lore','size','weight','weightClass','mutation','value','rarity','rarityColor','rarityGlow','isShiny','shinyColors','bodyColors','crown','rareTrait','rareTraitLabel','rareTraitMult','isAberration','aberrationId','aberrationMult','baseSpeciesId','isCloudkissed','cloudValueMultiplier','isCelestial','celestialValueMultiplier','geneticMutation','hairColor','maneColor','scale','depthMeters','gradeTier'];
export function createCatchEcho(fish,hook,{spectral=false}={}){
 if(!fish?.species)return null;
 const echo=new Fish(fish.species,fish.x,fish.y,{disableSpecialRolls:true,shinyChance:0});
 for(const key of echoTraits)if(fish[key]!==undefined)echo[key]=Array.isArray(fish[key])?[...fish[key]]:fish[key]&&typeof fish[key]==='object'?{...fish[key]}:fish[key];
 echo.isEcho=true;echo._broadcastedGodTier=true;
 if(spectral)echo.name=`Spectral ${echo.name}`;
 echo.hookTo(hook,hook.caughtItems.length);hook.caughtItems.push(echo);
 return echo;
}
export function echoLandedHaul(hook,save,particles,random=Math.random) {
 if(hook.endgameHaulResolved)return 0;
 hook.endgameHaulResolved=true;
 const dominion=hasSevenfoldDominion(save);
 if(!dominion&&!ownsEndgameUpgrade(save,'echoesAbyss'))return 0;
 const echoes=[];
 for(const fish of [...hook.caughtItems]){
  if(!fish.species||fish.isTreasure||fish.isRelic||fish.isEcho||fish._recordedInInventory||isSalvageSpecies(fish.species)||(!dominion&&random()>=ENDGAME_RULES.echoChance))continue;
  for(let copy=0;copy<(dominion?2:1);copy++){
   const echo=createCatchEcho(fish,hook);
   if(echo)echoes.push(echo);
  }
 }
 if(echoes.length)particles?.addFloatingText?.(`THE ABYSS ECHOES ${echoes.length} CATCH${echoes.length===1?'':'ES'}`,hook.x,hook.y-45,'#c5c3ff',18,'#7065ac');
 return echoes.length;
}
