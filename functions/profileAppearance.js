import {publicPremiumAppearance} from './shared/GemShopCatalog.js';
import {earnedPublicProfile,reconcileProfileCosmetics} from './shared/ProfileCosmetics.js';
const colors={skin:['#fde6c8','#e7b98a','#c88c60','#a66c47','#774a34','#4c3028'],coat:['#eab308','#0d9488','#ef4444','#6366f1','#f472b6','#334155'],hatColor:['#ca8a04','#f8fafc','#0f172a','#14b8a6','#f97316'],hair:['#713f12','#1c1917','#fcd34d','#b45309','#d6d3d1'],hat:['rainhat','beanie','cap','none','straw_hat','captain','tricorne','crown','star_witch']};
export async function readCaptainAppearances(db,input={}){
 if(!Array.isArray(input.ids)||input.ids.length>50||input.ids.some(id=>typeof id!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(id)))throw Error('invalid-argument');
 const result={};
 await Promise.all([...new Set(input.ids)].map(async uid=>{
  const ranked=await db.doc(`leaderboard/${uid}`).get();if(!ranked.exists)return;
  const [save,wallet]=await Promise.all([db.doc(`captainSaves/${uid}`).get(),db.doc(`players/${uid}`).get()]);
  if(!save.exists)return;let d;try{const raw=save.data()?.snapshot;if(typeof raw!=='string'||raw.length>900000)return;d=JSON.parse(raw);if(!d||typeof d!=='object'||Array.isArray(d))return;}catch{return;}
  reconcileProfileCosmetics(d);
  const paid=publicPremiumAppearance(d,wallet.data()?.cosmetics||[]),earned=earnedPublicProfile(d);
  // Paid profile/title IDs must be in the canonical wallet. Never send the wallet or save.
  const look={...earned,...(paid.profile?{profile:paid.profile}:{}),...(paid.title?{title:paid.title}:{})};
  if(paid.profile)delete look.background;
  look.appearance=Object.fromEntries(Object.entries(colors).filter(([key,values])=>values.includes(d.appearance?.[key])).map(([key])=>[key,d.appearance[key]]));
  const titles={tide_angler:'Tideborne Angler',cave_spelunker:'Cavern Spelunker',crystal_seeker:'Crystal Chronicler',cave_sovereign:'Sovereign of the Deep Caves'};
  if(Array.isArray(d.unlockedTitles)&&d.unlockedTitles.includes(d.playerTitle)&&Object.hasOwn(titles,d.playerTitle))look.anglerTitle=titles[d.playerTitle];
  const badges=[...new Set([...(Array.isArray(d.derbyBadges)?d.derbyBadges:[]),...(Array.isArray(wallet.data()?.derbyBadges)?wallet.data().derbyBadges:[])])].filter(id=>/^derby_(gold_crest|silver_crest|bronze_crest|mythic_emblem)$/.test(id));
  if(badges.length)look.derbyBadges=badges;
  // Only expose the aggregate, never individual unlocks or timestamps.
  if(d.achievements && typeof d.achievements==='object' && !Array.isArray(d.achievements)){
    look.achievementCount=Object.values(d.achievements).filter(a=>a?.unlocked===true).length;
  }
  result[uid]=look;
 }));return result;
}
