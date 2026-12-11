import {getRareTraitMeta} from '../data/RareVisualTraits.js';
const positive=(v,fallback=0)=>Number.isFinite(Number(v))&&Number(v)>0?Number(v):fallback;
export function catchCardProfile(item,species={}){
 const range=species.sizeRange||[10,60],length=positive(item.size,(range[0]+range[1])/2),weight=positive(item.weight),average=Math.max(1,(range[0]+range[1])/2);
 // A 12 cm sprat stays visibly smaller than a 70 cm prize, across the collection.
 const averageWidth=120+Math.log2(1+average/12)*32;
 const specimenWidth=Math.max(80,Math.min(420,averageWidth*length/average));
 const badges=[];if(item.isShiny)badges.push('Shiny');if(item.isCelestial)badges.push('Celestial');if(item.isMythic)badges.push('Mythic');if(item.isGodTier)badges.push('Divine');
 if(item.geneticMutation==='albino'||item.rareTrait==='albino_pearl')badges.push('Pearl albino');
 else if(item.rareTrait){const trait=getRareTraitMeta(item.rareTrait);badges.push(trait?.label||item.rareTrait.replaceAll('_',' '));}
 if(item.mutation&&item.mutation!=='None'&&item.mutation!=='none')badges.push(String(item.mutation.label||item.mutation.id||item.mutation));
 if(item.geneticMutation&&item.geneticMutation!=='albino')badges.push(String(item.geneticMutation).replaceAll('_',' '));
 if(item.crown||length>average*1.5)badges.push('Record specimen');
 if(weight>positive(species.baseWeight,Infinity)*1.6)badges.push('Exceptional weight');
 return{length,weight,specimenWidth,badges:[...new Set(badges)].slice(0,8),distinction:item.gradeTier?.name||item.gradeTier?.id||item.weightClass||'Wild specimen'};
}
