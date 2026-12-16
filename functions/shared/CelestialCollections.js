import {EMPORIUM_COMPANIONS} from './EmporiumCompanions.js';
export const SET_SLOTS = Object.freeze(['vessel','companion','hook','fishing','water','title','profile','aquarium']);
export const MOMENT_SLOTS = Object.freeze(['catch','line','transition','treasure','sky']);
export const COSMETIC_SLOTS = Object.freeze([...SET_SLOTS,...MOMENT_SLOTS,'familiar']);
export const SLOT_LABELS = Object.freeze({familiar:'Companion pet',vessel:'Vessel skin',companion:'Companion skin',hook:'Hook',fishing:'Fishing trail',water:'Water effect',title:'Player title',profile:'Profile decoration',aquarium:'Aquarium collection',catch:'Catch animation',line:'Fishing line',transition:'Realm transition',treasure:'Treasure opening',sky:'Sky effect'});
export const SLOT_PRICES = Object.freeze({familiar:399,vessel:500,companion:300,hook:250,fishing:200,water:200,title:100,profile:200,aquarium:250,catch:200,line:150,transition:200,treasure:200,sky:250});
export const FIRST_PURCHASE_SET = 'dawn-navigator';
export const FREE_COLLECTION = 'tideglass';
const definition=(id,name,motif,colors,story,names,options={})=>({id,name,motif,colors,story,names,...options});
const signature=(form,species)=>({signature:true,companionForm:form,companionSpecies:species,baseDiscount:0,gems:25,goldUnits:.15,goldCap:20000,prices:{vessel:800,companion:500,hook:300,fishing:300,water:250,title:150,profile:350,aquarium:350}});
const definitions=[
 ...EMPORIUM_COMPANIONS.map(p=>definition(p.collectionId,p.collectionName,p.motif,p.colors,p.story,[p.name,p.profile,p.title],{companionCollection:true,slots:['familiar','profile','title'],prices:{familiar:399,profile:200,title:100},gemPrices:{familiar:115,profile:45,title:30},baseDiscount:15})),
 definition('celestial-voyager','Celestial Voyager Collection','voyager',['#e1f4ff','#485a9f','#f1d79c','#10203d','#9dbce4'],'An observatory under sail: silver star charts, sapphire cosmic silk and little constellations that answer your wake.',
 ['The Asterion','Nebula-Fur Familiar','The Sidereal Crescent','Written in Starlight','The Constellation Wake','Starbound Voyager','The Living Star Atlas','The Astral Conservatory'],signature('cosmic-fox','fox')),
 definition('eternal-sakura','Eternal Sakura Collection','sakura',['#fff1df','#bd718e','#f1cb93','#342338','#f1b8d1'],'An ivory lacquer vessel carries a flowering garden, while lanterns and scattered petals keep spring upon the water.',
 ['Lanterns of Eternal Spring','Sakura Spirit Fox','The Blossom Bough','Petals on the Tide','The Rosewater Circle','Keeper of Eternal Spring','The Lantern Garden','The Eternal Sakura Sanctuary'],signature('sakura-fox','fox')),
 definition('abyssal-sovereign','Abyssal Sovereign Collection','sovereign',['#e4c5ff','#493169','#bb94ed','#100e20','#7852ab'],'Carved obsidian and amethyst runes hold a quiet crown of shadow; a phantom dragon follows its royal wake.',
 ['The Obsidian Throne','The Umbral Wyrm','The Phantom Claw','Threads of the Void','The Sovereign Undertow','Sovereign of the Abyss','The Abyssal Throne','The Amethyst Deep'],signature('shadow-dragon','dragon')),
 definition('heavens-embrace',"Heaven's Embrace Collection",'divine',['#fff9e7','#bfa86b','#f4d59b','#31364a','#d9e1ec'],'Ivory wings cradle a vessel of warm gold, and every drifting feather catches a little of the first light.',
 ['The Seraphic Ark','Dawnfire Phoenix','The Divine Pinion','Feathers of First Light','The Halo Tide','Blessed by the Heavens','The Empyrean Halo','The Heavenly Cloister'],signature('radiant-phoenix','phoenix')),
 definition('dreams-of-atlantis','Dreams of Atlantis Collection','crystal',['#cbfff4','#548fac','#e9d2a9','#143446','#b7a6e4'],'Pearlglass facets, living coral and iridescent scales remember a kingdom whose light still blooms beneath the sea.',
 ['The Pearlglass Leviathan','The Opaline Sea Dragon','The Enchanted Coral','The Bioluminescent Procession','The Pearlwater Dream','Heir of the Lost Kingdom','The Iridescent Court','The Dreaming Coral Palace'],signature('aquatic-dragon','dragon')),
 definition('sunlit-court','Tidecourt of the Sun','sun',['#c2f4dc','#4b9eaa','#f5d28e','#15364c','#5ecbb7'],'Where the first tide gilds the shore, even a small boat wears a crown.',
  ['The Sunpetal Skiff','Coral Coronation','Daybreak Harpoon','Sunseed Drift','Gilded Undertow','Child of the First Tide','The Shellwork Crest','Garden of the Morning Sea'],{realm:1,realmName:'Dawnkissed Shores'}),
 definition('luminous-nocturne','Luminous Nocturne','medusa',['#b7f6ed','#6b75c5','#f0c5f5','#15263e','#42c9be'],'A thousand quiet lanterns rise through a sea that has forgotten daylight.',
  ['The Lanternwake','Moon-Jelly Mantle','The Medusa Needle','Drifting Lantern Choir','Noctilucent Bloom','Keeper of Quiet Lights','The Lantern Rosette','Cathedral of the Glowtide'],{realm:2,realmName:'Bioluminescent Expanse'}),
 definition('falling-orrery','Orrery of Falling Stars','orrery',['#d9cdff','#7779c2','#f5d393','#20243f','#9990dd'],'Sail the little spaces between constellations. Leave a new star in your wake.',
  ['The Sidereal Ark','Stargazer’s Silk','The Astronomer’s Compass','Meteor Script','Silver Ephemeris','Cartographer of Starlight','The Turning Astrolabe','The Glass Observatory'],{realm:3,realmName:'Astral Shimmerfall'}),
 definition('drowned-crown','Crown of the Drowned City','atlantis',['#bdebd9','#4b948f','#dfbd7c','#16343e','#6dbdab'],'Beneath the oldest city, the sea still remembers the shape of a promise.',
  ['The Emerald Reliquary','Pearl Regent','The Trident’s Whisper','Antique Gold Dust','The Imperial Current','Heir of the Lost City','The Sovereign Cameo','The Drowned Colonnade'],{realm:4,realmName:'Forgotten Throne of Atlantis'}),
 definition('skywhale-veil','Veil of the Skywhales','aether',['#e8eaff','#a29ac8','#e4d9ac','#283047','#b4c5e3'],'Woven from the clouds where the great skywhales pass without a sound.',
  ['The Nimbus Weaver','Cloudfeather Raiment','The Feathered Crescent','Cloudlace Ribbons','The Breath of Aether','Friend of the Skywhales','The Featherglass Halo','The Floating Cloister'],{realm:5,realmName:'Divine Aether Sea'}),
 definition('emberglass-covenant','Emberglass Covenant','ember',['#ffd4a7','#ad675e','#f3b966','#302633','#d79069'],'Obsidian remembers every flame. Carry its warmth without disturbing the deep.',
  ['The Cinderheart','Phoenixglass Mantle','The Molten Quill','Ember Calligraphy','The Copper Tide','Bearer of the Last Ember','The Phoenix Seal','The Obsidian Conservatory'],{realm:6,realmName:'Hellfire Abyss'}),
 definition('unwritten-hour','The Unwritten Hour','chrono',['#d8d2ff','#79749c','#dfce9b','#1e2338','#a6a1cf'],'Somewhere beyond the seventh sea, a clock is waiting for a moment that is yours.',
  ['The Paradox Vessel','Epochweave','The Unwound Hand','Fragments of Tomorrow','The Hourglass Wake','The Unwritten Captain','The Paradox Dial','The Timeless Archive'],{realm:7,realmName:'Eternal Horizon'}),
 definition('winter-court','Winter of the Wandering Stars','frost',['#d5f4ff','#85afd2','#ecd6a5','#1b2c43','#a5cee3'],'Light a lantern for the longest night. The tide will bring it home.',
  ['The Solstice Swan','Winter Halo','The Iceflower Needle','Solstice Lanterns','The Silver Thaw','Voyager of the Long Night','The Snowpearl Wreath','The Winterglass Palace'],{season:'winter',aliases:{companion:'frost-court',fishing:'solstice'}}),
 definition('lotus-court','The Lotus Awakens','bloom',['#f6d1df','#b388ac','#f2d8a3','#2d2b40','#b5d9ca'],'A garden with no shore, carried from wave to wave by the gentlest current.',
  ['Lotus Tide','Pearl Masquerade','The Blossom Thorn','Petal Procession','The Waterlily Waltz','Where the Lotus Blooms','The Petalwork Cameo','The Moonlit Lotus Garden'],{season:'spring',aliases:{vessel:'lotus',companion:'coral-court'}}),
 definition('midnight-court','The Midnight Masquerade','eclipse',['#efd1de','#946f9a','#efbd91','#292438','#bd8cbb'],'A warm ember behind a velvet mask. The midnight sea has a thousand faces.',
  ['The Velvet Eclipse','Astral Court','Eclipse Reliquary','The Maskmaker’s Dust','The Rosegold Undertow','Guest of the Midnight Court','The Eclipse Cameo','The Twilight Ballroom'],{season:'eclipse',aliases:{hook:'eclipse',companion:'astral-court'}}),
 definition('keepers-lantern','The Supporter’s Collection','lantern',['#f2e6c2','#74899e','#f4cf81','#1c2d3e','#adbec8'],'For the captains who keep a light burning for the next boat on the horizon.',
  ['The Lighthouse Keeper','Harborlight Velvet','The Guiding Lantern','Little Lights of Home','The Beacon’s Reflection','Keeper of the Light','The Harborlight Medallion','The Keeper’s Conservatory'],{supporter:true,prices:{vessel:625,companion:375,hook:300,fishing:250,water:250,title:125,profile:250,aquarium:325},baseDiscount:20}),
 definition('moonlit-reverie','Moonlit Reverie','orrery',['#dbedff','#6e82bb','#e9d7ac','#152640','#a8bddc'],'Silver orbits unfold around each little triumph, from a first catch to a new horizon.',
  ['The Silver Convergence','Moonthread Filament','The Astral Passage','The Moonseal Unfolding','The Silver Ephemeris'],{moments:true,slots:MOMENT_SLOTS}),
 definition('ember-overture','Ember Overture','ember',['#ffe1bf','#b86a61','#f4c77c','#332137','#de9772'],'Warm phoenix feathers and copper fire turn the everyday voyage into a quiet celebration.',
  ['Phoenix Flourish','The Copper Filament','The Embergate','The Cinderheart Coffer','The Firebird’s Veil'],{moments:true,slots:MOMENT_SLOTS}),
 definition('aurora-depths','Aurora of the Deep','medusa',['#c5f7ec','#6474b4','#e8d8ba','#122c40','#7cd6c5'],'Jelly lanterns rise in slow jade spirals beneath a sky woven from the deepest water.',
  ['The Lantern Bloom','Glowtide Filament','The Jellylight Crossing','The Pearl Lantern Coffer','The Aurora Canopy'],{moments:true,slots:MOMENT_SLOTS}),
 definition(FIRST_PURCHASE_SET,'Dawn Navigator','dawn',['#fff0d4','#b4b3cc','#ecd39d','#303248','#ced5e2'],'Your first contribution leaves a small, lasting light on the water.',
  ['The First Dawn','Dawnwoven Silk','The Morning Compass','First-Light Ribbons','The Pearlwater Wake','Navigator of the Dawn','The Dawnstar Seal','The First-Light Atrium'],{firstPurchase:true,earned:true}),
 definition(FREE_COLLECTION,'Tideglass Keepsakes','glass',['#d2f1eb','#7eb9b5','#e8d7b3','#1d3845','#a2d9cc'],'The sea smooths every edge with time. Little visits become a collection of their own.',
  ['The Tideglass Boat','Sea-Glass Silk','The Beachcomber’s Needle','Tumbled Starlight','The Glasswater Ripple','Friend of the Tide','The Beachglass Cameo','The Tideglass Nursery'],{free:true,earned:true}),
];
export const COLLECTIONS=Object.freeze(definitions.map(c=>Object.freeze({...c,slots:Object.freeze(c.slots||SET_SLOTS),pieces:Object.freeze(Object.fromEntries((c.slots||SET_SLOTS).map((slot,i)=>[slot,c.aliases?.[slot]||`${c.id}-${slot}`]))),pieceNames:Object.freeze(Object.fromEntries((c.slots||SET_SLOTS).map((slot,i)=>[slot,c.names[i]])))})));
export const COLLECTION_BY_ID=Object.freeze(Object.fromEntries(COLLECTIONS.map(c=>[c.id,c])));
export const DAWN_NAVIGATOR_PIECES=Object.freeze(Object.values(COLLECTION_BY_ID[FIRST_PURCHASE_SET].pieces));
export function hasDawnNavigatorOwned(state={},walletCosmetics=[],walletFlags={}){
 const ownedSet=new Set([
  ...(Array.isArray(state?.ownedPremiumCosmetics)?state.ownedPremiumCosmetics:[]),
  ...(Array.isArray(walletCosmetics)?walletCosmetics.filter(t=>typeof t==='string'&&t.startsWith('premium:')).map(t=>t.slice(8)):[]),
 ]);
 if(state?.dawnNavigatorClaimed===true||walletFlags?.dawnNavigatorClaimed===true)return true;
 if(Array.isArray(walletFlags?.bundleProducts)&&walletFlags.bundleProducts.includes(FIRST_PURCHASE_SET))return true;
 return DAWN_NAVIGATOR_PIECES.every(id=>ownedSet.has(id));
}
const details={familiar:'A permanent companion beast with its own artwork and animations, exclusively obtainable through bundles. Own several and switch freely in Vessel Crew. Cosmetic only.',catch:'A brief animated flourish around your fish when it is caught. No change to rarity or value.',line:'An illuminated fishing line with drifting particles. No change to handling or strength.',transition:'An ornamental portal accompanies realm travel. Timing and destinations stay the same.',treasure:'A custom animated coffer and reveal flourish when treasure opens. Loot and odds stay the same.',sky:'A flowing daytime veil and nighttime aurora. Does not change the world clock, weather or fish spawns.',vessel:'An enamel hull, engraved inlay and a living figurehead. Fits every vessel level and hull.',companion:'A matching coat and animated diadem for crew pets; the diadem also adorns lifelong companions.',hook:'A finely worked hook with an animated ornament. Appearance only.',fishing:'A restrained, animated trail follows your deployed hook.',water:'An animated reflection and wake beneath your vessel. No change to fishing conditions.',title:'A permanent captain title, displayed beside your level.',profile:'An illustrated frame and animated crest for your captain profile.',aquarium:'A living ornamental backdrop for your aquarium. No comfort or production bonuses.'};
export const COLLECTION_COSMETICS=Object.freeze(COLLECTIONS.flatMap(c=>c.slots.filter(slot=>!c.aliases?.[slot]).map(slot=>Object.freeze({id:c.pieces[slot],name:c.pieceNames[slot],slot,theme:c.motif,motif:c.motif,collectionId:c.id,colors:c.colors,description:c.signature&&slot==='companion'?`An animated ${c.companionForm.replaceAll('-',' ')} skin for a lifelong ${c.companionSpecies}, with matching coats and aura for other owned pets. No companion or abilities included.`:c.signature&&slot==='vessel'?c.story:c.signature&&slot==='aquarium'?`The ${c.name.replace(' Collection','')} backdrop, original architecture and animated decorations. No comfort or production bonuses.`:details[slot],signature:!!c.signature,companionForm:slot==='companion'?c.companionForm:undefined,companionSpecies:slot==='companion'?c.companionSpecies:undefined,badge:slot==='title'?'':undefined}))));
export function collectionPrice(collection,tokens=[],discount=collection.baseDiscount??15,only=null){
 const owned=new Set(Array.isArray(tokens)?tokens:[]),slots=only?[only]:collection.slots,weight=collection.priceWeight||1;
 const price=slot=>collection.prices?.[slot]??Math.round(SLOT_PRICES[slot]*weight);
 const listSubtotal=slots.reduce((sum,slot)=>sum+price(slot),0);
 const ownedItems=slots.filter(slot=>owned.has(`premium:${collection.pieces[slot]}`)).map(slot=>collection.pieces[slot]);
 const ownedCredit=slots.reduce((sum,slot)=>sum+(owned.has(`premium:${collection.pieces[slot]}`)?price(slot):0),0);
 const subtotal=listSubtotal-ownedCredit,discountAmount=Math.round(subtotal*Math.min(100,Math.max(0,discount))/100);
 return {listSubtotal,ownedCredit,subtotal,discountPercent:discount,discountAmount,total:subtotal-discountAmount,ownedItems,newItems:slots.map(slot=>collection.pieces[slot]).filter(id=>!owned.has(`premium:${id}`))};
}
export function showcaseWindow(now=Date.now()){
 const period=2*86400000,index=Math.floor(now/period),realms=COLLECTIONS.filter(c=>c.realm),seasonal=COLLECTIONS.filter(c=>c.season),signature=COLLECTIONS.filter(c=>c.signature);
 return {startsAt:index*period,endsAt:(index+1)*period,collections:[realms[index%realms.length].id,seasonal[index%seasonal.length].id,signature[index%signature.length].id]};
}
export function collectionProducts(){
 const result=[],seen=new Set();
 for(const c of COLLECTIONS.filter(c=>!c.earned)){
  result.push({id:c.id,name:c.name,gems:c.gems||0,goldUnits:c.goldUnits||0,amount:collectionPrice(c).total,cosmetics:Object.values(c.pieces),description:c.story,collectionId:c.id,requiredRealm:c.realm||null,supporter:!!c.supporter,season:c.season||null});
  for(const slot of c.slots){const id=c.pieces[slot];if(slot==='familiar'||seen.has(id))continue;seen.add(id);result.push({id:`piece_${id}`,name:c.pieceNames[slot],gems:0,goldUnits:0,amount:c.prices?.[slot]??Math.round(SLOT_PRICES[slot]*(c.priceWeight||1)),cosmetics:[id],description:details[slot],collectionId:c.id,requiredRealm:c.realm||null,pieceSlot:slot,season:c.season||null,supporter:!!c.supporter});}
 }return result;
}
export function collectionGemPrice(collection,tokens=[],discount=collection?.baseDiscount??15){
 const owned=new Set(Array.isArray(tokens)?tokens:[]),slots=collection?.slots||[];
 const price=slot=>collection?.gemPrices?.[slot]??100;
 const listSubtotal=slots.reduce((sum,slot)=>sum+price(slot),0);
 const ownedItems=slots.filter(slot=>owned.has(`premium:${collection.pieces[slot]}`)).map(slot=>collection.pieces[slot]);
 const ownedCredit=slots.reduce((sum,slot)=>sum+(owned.has(`premium:${collection.pieces[slot]}`)?price(slot):0),0);
 const subtotal=Math.max(0,listSubtotal-ownedCredit);
 const effectiveDiscount=ownedItems.length>=slots.length?0:Math.min(100,Math.max(0,discount));
 const discountAmount=Math.round(subtotal*effectiveDiscount/100);
 const newItems=slots.map(slot=>collection.pieces[slot]).filter(id=>!owned.has(`premium:${id}`));
 return{listSubtotal,ownedCredit,subtotal,discountPercent:effectiveDiscount,discountAmount,gemTotal:subtotal-discountAmount,ownedItems,newItems};
}
export const DAILY_GIFT_SURPRISES=Object.freeze([
 {kind:'crate',id:'tidepool_crate',name:'Weathered Driftwood Crate',crateRank:1,weight:9},
 {kind:'buff',id:'sirens_grace',name:"Siren's Grace Blessing",buffId:'sirensGrace',durationMs:240000,weight:4},
 {kind:'buff',id:'starlight_clarity',name:'Starlight Sight Blessing',buffId:'starlightClarity',durationMs:240000,weight:4},
 {kind:'gold',id:'tide_satchel',name:'Driftwood Gold Satchel',goldBase:260,goldPerLevel:18,maxGold:2000,weight:7},
 {kind:'crate',id:'strongbox_crate',name:'Sunken Ironbound Strongbox',crateRank:2,weight:4},
]);
export function pickDailyGiftSurprise({level=1,roll=0}={}){
 if(!Number.isFinite(roll)||roll<0.72)return null;
 let offset=(roll-0.72)*100;
 for(const entry of DAILY_GIFT_SURPRISES){
  if(offset<entry.weight){
   const lvl=Math.max(1,Math.min(100,Math.floor(Number(level)||1)));
   const gold=entry.kind==='gold'?Math.min(entry.maxGold,Math.round((entry.goldBase+lvl*entry.goldPerLevel)/10)*10):0;
   return{kind:entry.kind,id:entry.id,name:entry.name,crateRank:entry.crateRank||null,buffId:entry.buffId||null,durationMs:entry.durationMs||0,gold};
  }
  offset-=entry.weight;
 }
 return null;
}
export function dailyGiftStatus(daily={},now=Date.now()){
 const day=Math.floor(now/86400000),count=Number.isSafeInteger(daily.count)?Math.max(0,daily.count):0,available=!Number.isSafeInteger(daily.day)||day>daily.day;
 const nextCount=count+1,order=['title','profile','fishing','water','hook','companion','vessel','aquarium'];
 const piece=nextCount<=29&&(nextCount-1)%4===0?COLLECTION_BY_ID[FREE_COLLECTION].pieces[order[(nextCount-1)/4]]:null;
 const nextPieceIndex=Math.min(7,Math.ceil(count/4)),nextMilestone=nextPieceIndex*4+1;
 return{available,day,claimCount:count,nextReset:(day+1)*86400000,rewards:{gems:1,gold:0,cosmetics:piece?[piece]:[],crates:[],buff:null},nextKeepsake:count>=29?null:{id:COLLECTION_BY_ID[FREE_COLLECTION].pieces[order[nextPieceIndex]],claimsAway:Math.max(1,nextMilestone-count)}};
}
