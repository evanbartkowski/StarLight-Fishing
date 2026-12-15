// Permanent cosmetic companions. The existing earned companion keeps its abilities.
export const EMPORIUM_COMPANIONS=Object.freeze([
 {collectionId:'jormungandr-serpent',id:'jormungandr-serpent-familiar',name:'Jörmungandr, the World Serpent',form:'serpent',movement:'world-serpent',rarity:'mythic',collectionName:'Coil of the World Serpent',motif:'world-serpent',colors:['#a7f3d0','#115e59','#f5d487','#081e2c','#38bdf8'],story:'Coiled in starlit currents, the great world serpent wears runic scales forged where abyssal trenches meet the outer constellations.',profile:'The Coil Between Constellations',title:'Keeper of the World-Sea'},
 {collectionId:'astral-monarch',id:'astral-monarch-familiar',name:'Astral Monarch',form:'monarch',movement:'butterfly-dance',rarity:'mythic',collectionName:'Flight of the Astral Monarch',motif:'astral-monarch',colors:['#f5d0fe','#6d28d9','#fde68a','#160d2e','#67e8f9'],story:'Translucent gossamer wings hold stained-glass nebulae that scatter prism dust across the rigging with every beat.',profile:'The Nebular Conservatory',title:'Sovereign of Gossamer Stars'},
 {collectionId:'kerberos-guardian',id:'kerberos-guardian-familiar',name:'Kerberos, the Infernal Guardian',form:'kerberos',movement:'infernal-prowl',rarity:'mythic',collectionName:'Watch of the Three-Fold Pyre',motif:'kerberos',colors:['#fdba74','#991b1b','#fcd34d','#1c0b10','#f97316'],story:'Three horned heads bound in bronze collars keep eternal vigil; cooling magma glows between obsidian armor plates.',profile:'The Ember Threshold',title:'Hound of the Undersea Gate'},
 {collectionId:'abyssal-dreadlord',id:'abyssal-dreadlord-familiar',name:'Abyssal Dreadlord',form:'dreadlord',movement:'kraken-surge',rarity:'mythic',collectionName:'Crown of the Abyssal Dreadlord',motif:'dreadlord',colors:['#67e8f9','#1e1b4b','#e2b76b','#070b1a','#c084fc'],story:'An ancient crowned kraken whose sculpted mantle pulses with abyssal light while sinuous tentacles probe the dark wake.',profile:'The Trench Sovereign’s Sanctum',title:'Scourge of the Lightless Deep'},
 {collectionId:'nessus-leviathan',id:'nessus-leviathan-familiar',name:'Nessus, the Forgotten Leviathan',form:'leviathan',movement:'loch-grace',rarity:'mythic',collectionName:'Mist of the Forgotten Loch',motif:'loch-leviathan',colors:['#a5f3fc','#0e7490','#e5cfa0','#0b2234','#5eead4'],story:'Rising from drifting evening fog, the long-necked leviathan leaves silver ripples and an ancient pearl lantern at its brow.',profile:'The Fog-Bound Mirror Lake',title:'Witness to the Ancient Wake'},
 {collectionId:'goblin-arcanist',id:'goblin-arcanist-familiar',name:'Goblin',form:'goblin',movement:'goblin-capers',rarity:'mythic',collectionName:'Oddities of the Goblin Tide-Mage',motif:'goblin',colors:['#bef264','#3f6212','#fbbf24','#162214','#a855f7'],story:'Equipped with brass goggles, a rune-scribed scroll, and a hovering patchwork lantern, this mischievous mage hoards stray starlight.',profile:'The Oddity Burrow',title:'Keeper of Shiny Curios'},
].map(p=>Object.freeze({...p,colors:Object.freeze(p.colors)})));
export const LEGACY_COMPANION_ALIASES=Object.freeze({
 'solstice-harbor':'nessus-leviathan',
 'solstice-harbor-familiar':'nessus-leviathan-familiar',
 'solstice-harbor-profile':'nessus-leviathan-profile',
 'solstice-harbor-title':'nessus-leviathan-title',
 'aster-passage':'astral-monarch',
 'aster-passage-familiar':'astral-monarch-familiar',
 'aster-passage-profile':'astral-monarch-profile',
 'aster-passage-title':'astral-monarch-title',
 'nacre-sanctum':'abyssal-dreadlord',
 'nacre-sanctum-familiar':'abyssal-dreadlord-familiar',
 'nacre-sanctum-profile':'abyssal-dreadlord-profile',
 'nacre-sanctum-title':'abyssal-dreadlord-title',
 'vesper-orrery':'jormungandr-serpent',
 'vesper-orrery-familiar':'jormungandr-serpent-familiar',
 'vesper-orrery-profile':'jormungandr-serpent-profile',
 'vesper-orrery-title':'jormungandr-serpent-title',
});
export const resolveCompanionAlias=id=>LEGACY_COMPANION_ALIASES[id]||id;
export const EMPORIUM_COMPANION_BY_ID=Object.freeze(Object.fromEntries(EMPORIUM_COMPANIONS.map(p=>[p.id,p])));
export function equippedCompanion(state={}){
 const id=resolveCompanionAlias(state.premiumLoadout?.familiar);
 const owned=Array.isArray(state.ownedPremiumCosmetics)?state.ownedPremiumCosmetics.map(resolveCompanionAlias):[];
 return Object.hasOwn(EMPORIUM_COMPANION_BY_ID,id)&&owned.includes(id)?EMPORIUM_COMPANION_BY_ID[id]:null;
}
export function equipCompanion(state,id){
 const owned=Array.isArray(state?.ownedPremiumCosmetics)?state.ownedPremiumCosmetics.map(resolveCompanionAlias):[];
 if(id===null){(state.premiumLoadout||={}).familiar=null;return true;}
 const resolved=resolveCompanionAlias(id);
 if(!Object.hasOwn(EMPORIUM_COMPANION_BY_ID,resolved)||!owned.includes(resolved))return false;
 (state.premiumLoadout||={}).familiar=resolved;return true;
}
