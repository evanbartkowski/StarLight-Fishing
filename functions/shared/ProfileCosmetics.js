// Profile rewards are cosmetic only. Stable IDs are also the public display allowlist.
const item=(id,name,slot,rarity,motif,colors,requirement,earned,extra={})=>Object.freeze({id,name,slot,rarity,motif,colors,requirement,earned,...extra});
const count=(d,key)=>Number.isFinite(d.stats?.[key])?Math.max(0,d.stats[key]):0;
const seas=d=>new Set((Array.isArray(d.unlockedSeas)?d.unlockedSeas:[1]).filter(id=>Number.isInteger(id)&&id>=1&&id<=7)).size;
const mastery=d=>Object.values(d.realmMastery||{}).filter(r=>r?.completedAt>0).length;
export const PROFILE_COSMETICS=Object.freeze(Object.fromEntries([
 item('silver','Moonlit Silver','border','rare','moon',['#c7e6fa','#27496b','#e2f3ff'],'Catch 100 fish',d=>count(d,'totalFishCaught')>=100),
 item('starlight','Golden Starlight','border','epic','stars',['#f4dca0','#57412e','#fff0c1'],'Earn 100,000 gold',d=>count(d,'totalGoldEarned')>=100000),
 item('aurora','Aurora Weave','border','epic','aurora',['#a4f0da','#40336b','#c2b5ff'],'Discover three realms',d=>seas(d)>=3),
 item('leviathan-crown','Crown of the Leviathan','border','legendary','water',['#a2e6ec','#183f56','#f2d29c'],'Catch 10 mythic titans',d=>count(d,'mythicsCaught')>=10),
 item('sevenfold','The Sevenfold Halo','border','mythic','void',['#c7bcff','#37274c','#ffe6a6'],'Complete all seven realm almanacs',d=>mastery(d)>=7),
 item('chart-of-stars','Chart of Wandering Stars','background','rare','stars',['#b2d6f4','#1a2c51','#e8d3a2'],'Catch 100 fish',d=>count(d,'totalFishCaught')>=100),
 item('seven-tides','Seven Tides of Moonlight','background','epic','water',['#9adfdc','#183a4b','#e8d8b4'],'Claim seven daily check-ins',d=>Math.max(d.dailyLogin?.totalClaims||0,d.dailyLogin?.streak||0)>=7),
 item('tideglass-vault','The Tideglass Reliquary','background','epic','moon',['#b2def5','#31335b','#dcc5f2'],'Open 25 loot crates',d=>count(d,'totalCratesOpened')>=25),
 item('winter-lanterns','Lanterns of the Longest Night','background','legendary','winter',['#bbebff','#213c61','#f1d6a0'],'Claim a daily check-in during December or January',d=>d.profileEvents?.winter===true),
 item('heart-of-aurora','Heart of the Aurora','background','legendary','aurora',['#8aecd5','#3c2c62','#e8c8f6'],'Catch 25 legendary fish',d=>count(d,'legendaryFishCaught')>=25),
 item('keeper-of-wonders','The Keeper\'s Constellation','background','legendary','water',['#b1eadb','#213e59','#e8d2ac'],'Earn the Keepers of Wonder aquarium achievement',d=>d.achievements?.aquarium_legends?.unlocked===true),
 item('eighth-sky','The Eighth Sky','background','mythic','void',['#cfbfff','#1e2548','#f5dba9'],'Complete all seven realm almanacs',d=>mastery(d)>=7),
 item('derby-champion-seal','Tidebreaker Laurel Frame','border','legendary','aurora',['#fcd34d','#213457','#fef08a'],'Place in the Top 3 of a Weekly Derby',()=>false,{derbyOnly:true}),
 item('derby-sovereign-halo','Celestial Crownwork Frame','border','mythic','stars',['#fef08a','#1b1742','#fde047'],'Claim 1st Place or Mythic Podium Honor in a Weekly Derby',()=>false,{derbyOnly:true}),
 item('derby-halls-of-starlight','Halls of the Starlight Derby','background','mythic','stars',['#fde68a','#172044','#fbbf24'],'Top 3 Weekly Derby exclusive sanctuary scene',()=>false,{derbyOnly:true}),
].map(c=>[c.id,c])));
export const PROFILE_RARITIES=Object.freeze({common:0,rare:1,epic:2,legendary:3,mythic:4});
export function reconcileProfileCosmetics(d,{legacy=false,verifiedCosmetics=null}={}){
 const owned=new Set((Array.isArray(d.profileCosmetics)?d.profileCosmetics:[]).filter(id=>Object.hasOwn(PROFILE_COSMETICS,id)&&(!PROFILE_COSMETICS[id].derbyOnly||!verifiedCosmetics||verifiedCosmetics.has(`profile:${id}`)||verifiedCosmetics.has(id))));
 if(verifiedCosmetics){for(const tok of verifiedCosmetics)if(typeof tok==='string'&&tok.startsWith('profile:')){const pid=tok.slice(8);if(Object.hasOwn(PROFILE_COSMETICS,pid))owned.add(pid);}}
 // Keep the border an existing captain was wearing; do not give away the other old choices.
 if(legacy&&Object.hasOwn(PROFILE_COSMETICS,d.profileCustomization?.border)&&!PROFILE_COSMETICS[d.profileCustomization.border].derbyOnly)owned.add(d.profileCustomization.border);
 for(const c of Object.values(PROFILE_COSMETICS))if(!c.derbyOnly&&c.earned(d))owned.add(c.id);
 d.profileCosmetics=[...owned];
 const previous=d.profileCustomization||{},border=previous.border;
 d.profileCustomization={border:['matching','none'].includes(border)||owned.has(border)&&PROFILE_COSMETICS[border]?.slot==='border'?border:'matching',background:owned.has(previous.background)&&PROFILE_COSMETICS[previous.background]?.slot==='background'?previous.background:null};
 return d;
}
export function cosmeticRarity(c){if(!c)return 'common';return c?.rarity||(c?.signature?'mythic':c?.collectionId?'legendary':'epic');}
export function earnedPublicProfile(d={}){
 const owned=new Set(d.profileCosmetics||[]),p=d.profileCustomization||{};
 return {...(owned.has(p.background)&&PROFILE_COSMETICS[p.background]?.slot==='background'?{background:p.background}:{}),...(owned.has(p.border)&&PROFILE_COSMETICS[p.border]?.slot==='border'?{borderStyle:p.border}:p.border==='none'?{borderStyle:'none'}:{})};
}
