import {publicPremiumAppearance} from './shared/GemShopCatalog.js';
import {earnedPublicProfile,reconcileProfileCosmetics} from './shared/ProfileCosmetics.js';
const colors={skin:['#fde6c8','#e7b98a','#c88c60','#a66c47','#774a34','#4c3028'],coat:['#eab308','#0d9488','#ef4444','#6366f1','#f472b6','#334155'],hatColor:['#ca8a04','#f8fafc','#0f172a','#14b8a6','#f97316'],hair:['#713f12','#1c1917','#fcd34d','#b45309','#d6d3d1'],hat:['rainhat','beanie','cap','none','straw_hat','captain','tricorne','crown','star_witch']};
export async function readCaptainAppearances(db,input={}){
 if(!Array.isArray(input.ids)||input.ids.length>50||input.ids.some(id=>typeof id!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(id)))throw Error('invalid-argument');
 const ids=[...new Set(input.ids)];
 if(!ids.length)return {};
 const getBatch=async refs=>typeof db.getAll==='function'?await db.getAll(...refs):await Promise.all(refs.map(r=>r.get()));
 const rankSnaps=await getBatch(ids.map(uid=>db.doc(`leaderboard/${uid}`)));
 const rankedIds=ids.filter((_,idx)=>rankSnaps[idx]?.exists);
 if(!rankedIds.length)return {};
 const [saveSnaps,walletSnaps]=await Promise.all([
  getBatch(rankedIds.map(uid=>db.doc(`captainSaves/${uid}`))),
  getBatch(rankedIds.map(uid=>db.doc(`players/${uid}`))),
 ]);
 const result={};
 for(let i=0;i<rankedIds.length;i++){
  const uid=rankedIds[i],save=saveSnaps[i],wallet=walletSnaps[i];
  if(!save?.exists)continue;
  let d;try{const raw=save.data()?.snapshot;if(typeof raw!=='string'||raw.length>900000)continue;d=JSON.parse(raw);if(!d||typeof d!=='object'||Array.isArray(d))continue;}catch{continue;}
  const walletData=wallet?.data()||{};
  const verifiedSet=new Set(Array.isArray(walletData.cosmetics)?walletData.cosmetics:[]);
  reconcileProfileCosmetics(d,{verifiedCosmetics:verifiedSet});
  const paid=publicPremiumAppearance(d,walletData.cosmetics||[]),earned=earnedPublicProfile(d);
  // Paid profile/title IDs and Derby honors come strictly from the canonical server wallet.
  const look={...earned,...(paid.profile?{profile:paid.profile}:{}),...(paid.title?{title:paid.title}:{})};
  if(paid.profile)delete look.background;
  look.appearance=Object.fromEntries(Object.entries(colors).filter(([key,values])=>values.includes(d.appearance?.[key])).map(([key])=>[key,d.appearance[key]]));
  const titles={tide_angler:'Tideborne Angler',cave_spelunker:'Cavern Spelunker',crystal_seeker:'Crystal Chronicler',cave_sovereign:'Sovereign of the Deep Caves'};
  if(Array.isArray(d.unlockedTitles)&&d.unlockedTitles.includes(d.playerTitle)&&Object.hasOwn(titles,d.playerTitle))look.anglerTitle=titles[d.playerTitle];
  const badges=(Array.isArray(walletData.derbyBadges)?walletData.derbyBadges:[]).filter(id=>/^derby_(gold_crest|silver_crest|bronze_crest|mythic_emblem)$/.test(id));
  if(badges.length)look.derbyBadges=[...new Set(badges)];
  // Only expose the aggregate, never individual unlocks or timestamps.
  if(d.achievements && typeof d.achievements==='object' && !Array.isArray(d.achievements)){
    look.achievementCount=Object.values(d.achievements).filter(a=>a?.unlocked===true).length;
  }
  result[uid]=look;
 }
 return result;
}
