// Permanent cosmetic companions. The existing earned companion keeps its abilities.
export const EMPORIUM_COMPANIONS=Object.freeze([
 {collectionId:'solstice-harbor',id:'solstice-harbor-familiar',name:'Solstice, the Lantern Otter',form:'otter',collectionName:'Solstice’s Harbor',motif:'harbor',colors:['#c9ece0','#577f91','#f5d49a','#132c40','#79b5b5'],story:'A pearl lantern, a sea-glass coat, and a little otter who always knows the way home.',profile:'The Harbor of Little Lights',title:'A Light to Come Home To'},
 {collectionId:'aster-passage',id:'aster-passage-familiar',name:'Aster, the Comet Kitsune',form:'kitsune',collectionName:'Aster’s Star Passage',motif:'comet',colors:['#e4edff','#687cbd','#efd3a2','#18203d','#a9c8ee'],story:'A silver kitsune carries a tiny wandering constellation in the long silk of its tail.',profile:'The Comet Orchard',title:'Friend of Wandering Stars'},
 {collectionId:'nacre-sanctum',id:'nacre-sanctum-familiar',name:'Nacre, the Moonveil Manta',form:'manta',collectionName:'Nacre’s Moonlit Sanctum',motif:'pearl',colors:['#d4f6ef','#588c9d','#ead4b0','#142c42','#9bdbcd'],story:'Pearl-dusted wings fold through the air like water. Nacre follows the quietest light.',profile:'The Pearlwater Sanctuary',title:'Where Moonlight Rests'},
 {collectionId:'vesper-orrery',id:'vesper-orrery-familiar',name:'Vesper, the Orrery Dragon',form:'drake',collectionName:'Vesper’s Glass Observatory',motif:'orrery-drake',colors:['#e0d7fa','#7a6c9f','#eacb91','#211e3c','#b2b7ec'],story:'A little amethyst dragon, a brass orrery, and a patient curiosity about every star.',profile:'The Observatory Between Worlds',title:'Keeper of the Turning Sky'},
].map(p=>Object.freeze({...p,colors:Object.freeze(p.colors)})));
export const EMPORIUM_COMPANION_BY_ID=Object.freeze(Object.fromEntries(EMPORIUM_COMPANIONS.map(p=>[p.id,p])));
export function equippedCompanion(state={}){
 const id=state.premiumLoadout?.familiar;
 return Object.hasOwn(EMPORIUM_COMPANION_BY_ID,id)&&Array.isArray(state.ownedPremiumCosmetics)&&state.ownedPremiumCosmetics.includes(id)?EMPORIUM_COMPANION_BY_ID[id]:null;
}
export function equipCompanion(state,id){
 if(id!==null&&(!Object.hasOwn(EMPORIUM_COMPANION_BY_ID,id)||!state.ownedPremiumCosmetics?.includes(id)))return false;
 (state.premiumLoadout||={}).familiar=id;return true;
}
