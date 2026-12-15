import {allAlmanacsComplete} from './AlmanacRequirements.js';
export const canUnlockLegacy=(state,id)=>id!=='sevenfoldDominion'||allAlmanacsComplete(state);
// Shared with the shop and the authoritative premium-purchase validator.
export const ENDGAME_RULES = Object.freeze({ancientChance:.06, echoChance:.05, celestialChance:.025, ascensionBonus:.05});
const milestone=(id,name,reqLevel,cost,description,label)=>({
 id,name,icon:'✧',endgame:true,description,
 tiers:[{level:0,cost:0,reqLevel:0,label:'Sealed'},{level:1,cost:cost*10,reqLevel,label}],
});
export const ENDGAME_UPGRADES = {
 chronosFavor:milestone('chronosFavor',"Chronos' Favor",50,1000000,'Time turns back around your line. Automatically reverses one damaging collision per voyage, preserving your catches, shields and combo.','One collision reversed per voyage'),
 fortuneForgotten:milestone('fortuneForgotten','Fortune of the Forgotten',55,1500000,'A 6% chance for an ordinary treasure discovery to awaken as an ancient treasure worth three times as much.','6% ancient treasure chance'),
 echoesAbyss:milestone('echoesAbyss','Echoes of the Abyss',60,2200000,'The deep remembers your catch. Each fish brought safely home has a 5% chance to return with an identical echo, beyond your tackle capacity.','5% chance to duplicate a landed fish'),
 heartOcean:milestone('heartOcean','Heart of the Ocean',75,5000000,'Awakens exclusive celestial variants across all seven realms. Each eligible fish has a 2.5% chance to bear a starwoven mantle and twice its ordinary value.','Celestial variants in all seven realms'),
 starlightAscension:milestone('starlightAscension','Starlight Ascension',100,10000000,'Become a guiding star of the seven seas. Permanently grants 5% more luck, 5% more treasure discoveries and 5% more fish value.','Permanent +5% luck, treasure and fish value'),
 sevenfoldDominion:{...milestone('sevenfoldDominion','Sevenfold Dominion',0,20000000,'The completed atlas becomes a crown. Your line cannot be broken; every fish lands in triplicate, celestial fish fill every sea, and fish values are multiplied sevenfold.','Collision immunity, triplicate catches, celestial fish and 7x value'),secret:true,goldOnly:true},
};
