const rows = [
  ['lantern_darter','Cavern Lantern Darter','common','darter','oval',.72,9,.12,[8,15],'#67cfc4','#d4f2cc','#369b9b','hover'],
  ['opal_tetra','Opal Glass Tetra','common','tetra','oval',.8,12,.18,[9,18],'#a5c8e2','#f0e2f3','#8b9bc9','hover'],
  ['copper_loach','Copperveil Cave Loach','common','loach','oval',.9,14,.3,[13,24],'#b9895d','#e7ceb1','#767b67','bottom_feeder'],
  ['glass_shrimp','Cathedral Glass Shrimp','uncommon','shrimp','shrimp',.85,24,.1,[8,16],'#adc5d6','#eef8f3','#b39ab9','hover'],
  ['mothfin','Moonpetal Mothfin','uncommon','mothfin','oval',1.05,28,.45,[15,27],'#a996cb','#efdee9','#c2b2de','hover'],
  ['ribbon_eel','Mineral Ribbon Eel','uncommon','eel','eel',1.05,32,1.1,[34,65],'#668c9f','#c7d8cf','#aeb79c','sine_wave'],
  ['velvet_ray','Blue Velvet Cavern Ray','rare','ray','ray',1.18,65,2.8,[35,62],'#4f7399','#a6cfce','#a59ac9','diagonal_glide'],
  ['amber_coelacanth','Amber-Eyed Coelacanth','rare','coelacanth','oval',1.15,78,4.4,[42,75],'#657e79','#c4ae7c','#4a606b','hover'],
  ['prism_cuttlefish','Prism Mantle Cuttlefish','epic','cuttlefish','cuttlefish',1.18,150,2.3,[28,47],'#9279ab','#e6d0d9','#77b9b7','jet_burst'],
  ['crown_nautilus','Crownstone Nautilus','legendary','nautilus','nautilus',1.3,260,5.2,[38,64],'#c5ab85','#f1e2c7','#81aeaf','hover'],
];
export const CAVERN_FISH = Object.freeze(rows.map(([key,name,rarity,cavernShape,shape,scaleFactor,baseValue,baseWeight,sizeRange,primaryColor,secondaryColor,finColor,movementType])=>Object.freeze({
  id:`cavern_${key}`,name,rarity,cavernShape,shape,scaleFactor,baseValue,baseWeight,sizeRange,
  primaryColor,secondaryColor,finColor,movementType,zone:1,minDepth:0,maxDepth:450,
  caveExclusive:true,isBioluminescent:true,swimSpeed:rarity==='common'?.55:.4,wiggleSpeed:2.2,xpMultiplier:1,
  description:`A cave-native ${name.toLowerCase()} found among the open mineral passages beneath Dawnkissed Shores.`,
  lore:'A resident of the living caverns below the shoals. Its pale markings catch the light from the stone.',
})));

// Additional Realm 2..7 Cave-Exclusive Species + Exclusive Cave Mythicals (1..7) + Mimic Disguise Creatures
const realmRows = [
  // Realm 1 additional exotic + mythical
  ['cave_sun_tetra','Shoals Pearl Tetra','uncommon','tetra','oval',.95,45,.25,[12,22],'#7dd3fc','#fef3c7','#38bdf8','hover',1,false,false,true],
  ['cavern_mythic_1','Opal Sovereign Koi','legendary','mythic_koi','oval',2.2,1920,26,[110,175],'#fb7185','#fef08a','#38bdf8','sine_wave',1,false,true,true],
  // Realm 2: Bioluminescent Expanse Caverns
  ['cavern_spore_goby','Sporecap Cave Goby','common','darter','oval',.88,36,.35,[12,22],'#34d399','#a7f3d0','#10b981','hover',2,false,false,true],
  ['cavern_uv_eel','Blacklight Cave Eel','rare','eel','eel',1.25,180,2.4,[45,80],'#818cf8','#22d3ee','#c084fc','sine_wave',2,false,false,true],
  ['cavern_mythic_2','Abyssal Crystal Wyrm','legendary','mythic_wyrm','eel',2.45,3840,48,[160,260],'#22d3ee','#c084fc','#34d399','sine_wave',2,false,true,true,[2],{type:'smoke',smokeColor:'#22d3ee',cooldown:4.2,label:'💎 CRYSTAL MIST VEIL!'}],
  // Realm 3: Astral Shimmerfall Caverns
  ['cavern_starglass_shrimp','Starglass Grotto Shrimp','uncommon','shrimp','shrimp',1.0,95,.22,[12,24],'#c4b5fd','#e0e7ff','#67e8f9','hover',3,false,false,true],
  ['cavern_comet_mothfin','Cometwing Mothfin','rare','mothfin','oval',1.3,310,1.9,[24,42],'#a5b4fc','#f0abfc','#67e8f9','diagonal_glide',3,false,false,true],
  ['cavern_mythic_3','Astral Geode Leviathan','legendary','mythic_geode','nautilus',2.6,6560,88,[190,310],'#818cf8','#fef08a','#38bdf8','hover',3,false,true,true],
  // Realm 4: Forgotten Throne of Atlantis Vaults
  ['cavern_marble_loach','Marble Vault Loach','common','loach','oval',1.0,120,.9,[22,40],'#e2e8f0','#facc15','#10b981','bottom_feeder',4,false,false,false],
  ['cavern_brass_coelacanth','Clockwork Cave Coelacanth','rare','coelacanth','oval',1.4,480,6.5,[55,92],'#d97706','#2dd4bf','#fef3c7','hover',4,false,false,true],
  ['cavern_mythic_4','Sunken Oracle Sphinx-Fish','legendary','mythic_oracle','cuttlefish',2.65,9200,115,[200,320],'#10b981','#fef08a','#fbbf24','diagonal_glide',4,false,true,true,[4],{type:'teleport',blinkDist:105,cooldown:4.3,label:'🏛️ ORACLE RIFT BLINK!'}],
  // Realm 5: Divine Aether Sky-Cisterns
  ['cavern_cloud_darter','Cloudmist Cistern Darter','uncommon','darter','oval',1.05,210,.55,[16,30],'#f5d0fe','#f8fafc','#c084fc','hover',5,false,false,true],
  ['cavern_zephyr_ray','Zephyr Grotto Ray','rare','ray','ray',1.45,740,5.2,[52,88],'#a855f7','#e0f2fe','#f472b6','diagonal_glide',5,false,false,true],
  ['cavern_mythic_5','Cloudstone Seraph Manta','legendary','mythic_seraph','ray',2.8,12000,130,[230,370],'#e879f9','#fef9c3','#7dd3fc','diagonal_glide',5,false,true,true],
  // Realm 6: Magma Caldera Lava Tubes
  ['cavern_ember_loach','Embervein Tube Loach','uncommon','loach','oval',1.15,320,1.6,[26,46],'#f97316','#fde047','#991b1b','bottom_feeder',6,false,false,true],
  ['cavern_obsidian_cuttlefish','Obsidian Tube Cuttlefish','rare','cuttlefish','cuttlefish',1.45,1100,4.8,[42,72],'#44403c','#fb923c','#fde047','jet_burst',6,false,false,true],
  ['cavern_mythic_6','Caldera Diamond Salamander','legendary','mythic_salamander','coelacanth',2.9,15600,155,[240,390],'#ea580c','#fef08a','#38bdf8','lunge',6,false,true,true],
  // Realm 7: Eternal Horizon Paradox Cavities
  ['cavern_null_nautilus','Paradox Rift Nautilus','rare','nautilus','nautilus',1.45,1650,9.5,[48,84],'#7c3aed','#67e8f9','#f43f5e','hover',7,false,false,true],
  ['cavern_epoch_eel','Chronolith Mirror Eel','epic','eel','eel',1.55,3400,11.0,[68,118],'#38bdf8','#f472b6','#fde047','sine_wave',7,false,false,true],
  ['cavern_mythic_7','Chronolith Void Axolotl','legendary','mythic_axolotl','coelacanth',3.1,20800,190,[260,420],'#7c3aed','#22d3ee','#f472b6','figure_eight',7,false,true,true,[7],{type:'teleport',blinkDist:115,cooldown:4.2,label:'⏳ PARADOX BLINK!'}],
  // Unique New Grotto Creatures & Fun Mythological Cave Legends
  ['grotto_crystal_axolotl','Crystal Whisker Axolotl','rare','axolotl','oval',1.28,260,3.2,[24,42],'#f472b6','#bae6fd','#38bdf8','figure_eight',2,false,false,true],
  ['grotto_amethyst_nautilus','Amethyst Geode Nautilus','rare','geode_nautilus','nautilus',1.35,440,5.6,[32,56],'#a855f7','#e0e7ff','#67e8f9','spiral',3,false,false,true],
  ['grotto_stained_angel','Cathedral Stained Angelfish','epic','stained_angel','oval',1.38,680,4.1,[28,48],'#818cf8','#fef08a','#34d399','diagonal_glide',4,false,false,true],
  ['grotto_lantern_jelly','Bellsong Cave Medusozoan','uncommon','cave_jelly','cuttlefish',1.22,190,1.4,[18,32],'#38bdf8','#f5d0fe','#c084fc','vertical_pulse',5,false,false,true],
  ['grotto_obsidian_manta','Emberglass Veil Manta','epic','ray','ray',1.48,1450,9.2,[48,84],'#fb923c','#fde047','#e11d48','diagonal_glide',6,false,false,true],
  ['grotto_mythic_kitsune','Nine-Tail Foxfire Koi','legendary','mythic_kitsune','oval',2.45,7600,64,[145,235],'#f472b6','#fef9c3','#38bdf8','figure_eight',3,true,true,true,null,{type:'teleport',blinkDist:105,cooldown:4.0,label:'✨ FOXFIRE BLINK!'}],
  ['grotto_mythic_sphinx','Gilded Oracle Sphinx-Ray','legendary','mythic_sphinx','ray',2.75,13800,120,[185,295],'#fbbf24','#2dd4bf','#f43f5e','diagonal_glide',4,true,true,true,null,{type:'smoke',smokeColor:'#d97706',cooldown:4.0,label:'🏛️ ORACLE INCENSE VEIL!'}],
  ['grotto_mythic_phoenix','Caldera Ember Phoenix-Wyrm','legendary','mythic_phoenix','eel',2.95,21500,165,[220,360],'#fb7185','#fde047','#f97316','sine_wave',6,true,true,true,null,{type:'smoke',smokeColor:'#fb7185',cooldown:3.8,label:'🔥 PHOENIX ASH BURST!'}],
];

// Rare creatures disguised as valuable treasures until the hook draws close!
const mimicRows = [
  ['cavern_mimic_crown','Gilded Crown Ambush-Crab','rare','mimic_crab','oval',1.35,980,7.5,[32,58],'#fbbf24','#fb7185','#f59e0b','lunge',1,'crown'],
  ['cavern_mimic_pearl','Abyssal Pearl Mimic-Eel','rare','mimic_angler','eel',1.4,1550,9.5,[40,68],'#22d3ee','#fef08a','#38bdf8','lunge',2,'sapphire'],
  ['cavern_mimic_sapphire','Sapphire Jewel Angler','epic','mimic_angler','oval',1.45,2200,12.0,[42,74],'#38bdf8','#1e3a8a','#fde047','lunge',3,'sapphire'],
  ['cavern_mimic_chalice','Opal Chalice Octopus','epic','mimic_octopus','cuttlefish',1.5,3800,14.5,[48,82],'#c084fc','#fef08a','#34d399','jet_burst',4,'chalice'],
  ['cavern_mimic_cloud','Nimbus Coin Mimic-Ray','epic','mimic_ray','ray',1.55,5400,18.0,[56,96],'#f0abfc','#bae6fd','#fde047','lunge',5,'crown'],
  ['cavern_mimic_ember','Molten Ruby Mimic-Ray','legendary','mimic_ray','ray',1.65,7200,24.0,[65,112],'#ef4444','#fde047','#f97316','lunge',6,'ruby'],
  ['cavern_mimic_chrono','Chronolith Relic Mimic-Squid','legendary','mimic_octopus','cuttlefish',1.75,11500,32.0,[72,126],'#7c3aed','#22d3ee','#f472b6','jet_burst',7,'chalice'],
];

export const REALM_CAVERN_FISH = Object.freeze(realmRows.map(([id,name,rarity,cavernShape,shape,scaleFactor,baseValue,baseWeight,sizeRange,primaryColor,secondaryColor,finColor,movementType,zone,isMythic,caveMythic,isBioluminescent,caveSeas,customEvasion])=>Object.freeze({
  id,name,rarity,cavernShape,shape,scaleFactor,baseValue,baseWeight,sizeRange,primaryColor,secondaryColor,finColor,movementType,zone,
  caveSeas:Array.isArray(caveSeas)&&caveSeas.length?Object.freeze([...caveSeas]):Object.freeze([zone]),
  minDepth:0,maxDepth:3000,caveExclusive:true,isMythic:Boolean(isMythic),caveMythic:Boolean(caveMythic),
  isBioluminescent:Boolean(isBioluminescent),
  swimSpeed:caveMythic?.62:rarity==='common'?.55:.45,wiggleSpeed:caveMythic?3.1:2.3,xpMultiplier:1+(zone-1)*.35+(isMythic?1.5:caveMythic?.75:0),
  evasion:customEvasion||(caveMythic?{type:'dash',cooldown:1.7,speedMult:3.6,label:'CAVERN SURGE!'}:undefined),
  description:caveMythic?`A legendary mythological creature haunting subterranean Realm ${zone} caverns with ancient magic.`:`A rare subterranean species native to Realm ${zone} underwater caves.`,
  lore:caveMythic?`${name} weaves through hidden crystal chambers, confounding careless anglers with spectral motion and cavern tricks.`:`Adapted to eternal stone shelter beneath Realm ${zone}.`,
})));

export const CAVERN_MYTHICAL_FISH = Object.freeze(REALM_CAVERN_FISH.filter(f => f.caveMythic));

export const CAVERN_MIMIC_FISH = Object.freeze(mimicRows.map(([id,name,rarity,cavernShape,shape,scaleFactor,baseValue,baseWeight,sizeRange,primaryColor,secondaryColor,finColor,movementType,zone,disguiseKind])=>Object.freeze({
  id,name,rarity,cavernShape,shape,scaleFactor,baseValue,baseWeight,sizeRange,primaryColor,secondaryColor,finColor,movementType,zone,
  minDepth:20,maxDepth:3000,caveExclusive:true,isTreasureMimic:true,disguiseKind,isBioluminescent:true,
  swimSpeed:.85,wiggleSpeed:3.4,xpMultiplier:1.6+(zone-1)*.3,
  evasion:{type:'dash',cooldown:1.8,speedMult:3.8,label:'TREASURE AMBUSH!'},
  description:`Disguises itself inside glowing cavern treasure caches until a hook comes close!`,
  lore:`Gleams like priceless sunken treasure along cave ledges—only when an angler reaches for it do bright eyes and claws snap into view.`,
})));

export const ALL_CAVERN_CREATURES = Object.freeze([...CAVERN_FISH, ...REALM_CAVERN_FISH, ...CAVERN_MIMIC_FISH]);

export const CAVERN_FLORA = Object.freeze([
  {id:'cavern_lace_fern',name:'Silver Lace Cave Fern',kind:'lacefern',color:'#71aaa0',tip:'#c4ddd0'},
  {id:'cavern_bell_fungus',name:'Pearl Bell Fungus',kind:'bellfungus',color:'#aaa0c3',tip:'#e3ded1'},
  {id:'cavern_ribbon_anemone',name:'Velvet Ribbon Anemone',kind:'anemone',color:'#a68fb4',tip:'#dfbcd0'},
  {id:'cavern_spore_orchid',name:'Moonseed Spore Orchid',kind:'orchid',color:'#9fbbca',tip:'#e1edbc'},
  {id:'cavern_glass_reeds',name:'Opal Glass Reeds',kind:'glassreeds',color:'#76b4b2',tip:'#d6e7ed'},
]);

export const CAVERN_STYLES = Object.freeze([
  {id:'opal',seaId:1,name:'Opal Tide Cavern',rock:'#263e50',edge:'#537280',water:'#163d4c',light:'#9ccfc9',crystal:'#67e8f9',features:['crystal_fan','pearl_shelf','mineral_veins','bubble_seep']},
  {id:'amber',seaId:1,name:'Amber Cathedral',rock:'#3b3d43',edge:'#8b7b67',water:'#183841',light:'#dbc19a',crystal:'#fde047',features:['fossil_ribs','sandfall','mineral_veins','stone_arch']},
  {id:'roots',seaId:1,name:'The Rootwater Gallery',rock:'#293f40',edge:'#6b8275',water:'#143d40',light:'#b1cda4',crystal:'#6ee7b7',features:['hanging_roots','pearl_shelf','sandfall','stone_arch']},
  {id:'limestone_vault',seaId:1,name:'Sunken Limestone Arch',rock:'#28364a',edge:'#698199',water:'#13364b',light:'#93c5fd',crystal:'#38bdf8',features:['stone_arch','crystal_fan','fossil_ribs','bubble_seep']},
  {id:'basalt',seaId:2,name:'Blue Basalt Hall',rock:'#232d45',edge:'#4e6485',water:'#102646',light:'#7dd3fc',crystal:'#22d3ee',features:['glow_fungi','crystal_fan','bubble_seep','mineral_veins']},
  {id:'mycelium',seaId:2,name:'Phosphor Mycelium Grotto',rock:'#1e1b4b',edge:'#5b4b8a',water:'#17123c',light:'#c084fc',crystal:'#34d399',features:['glow_fungi','crystal_fan','hanging_roots','bubble_seep']},
  {id:'starglass',seaId:3,name:'Starglass Geode Hollow',rock:'#1e254f',edge:'#6170a8',water:'#11173b',light:'#a5b4fc',crystal:'#e0e7ff',features:['wall_stars','star_crystal','crystal_fan','stone_arch']},
  {id:'comet',seaId:3,name:'Comet-Rift Sinkhole',rock:'#2d224f',edge:'#7c5da6',water:'#161136',light:'#f0abfc',crystal:'#67e8f9',features:['wall_stars','star_crystal','fossil_ribs','stone_arch']},
  {id:'atlantis_catacomb',seaId:4,name:'Drowned Marble Catacomb',rock:'#274746',edge:'#9aa896',water:'#0f3235',light:'#5eead4',crystal:'#fde047',features:['atlantis_pillar','stone_arch','pearl_shelf','crystal_fan']},
  {id:'aqueduct_vault',seaId:4,name:'Orichalcum Aqueduct Vault',rock:'#2a3c3b',edge:'#a88952',water:'#122d33',light:'#fbbf24',crystal:'#2dd4bf',features:['atlantis_pillar','stone_arch','pearl_shelf','bubble_seep']},
  {id:'cloudstone',seaId:5,name:'Cloudstone Mist Cavern',rock:'#39305e',edge:'#9282b8',water:'#221c47',light:'#f5d0fe',crystal:'#bae6fd',features:['aether_wisps','hanging_roots','crystal_fan','stone_arch']},
  {id:'skyroot',seaId:5,name:'Skyroot Aether Cistern',rock:'#2c3f63',edge:'#7aa0c4',water:'#192b4c',light:'#bae6fd',crystal:'#e879f9',features:['aether_wisps','pearl_shelf','stone_arch','crystal_fan']},
  {id:'magma_tube',seaId:6,name:'Obsidian Magma Tube',rock:'#291a1c',edge:'#8c3b2b',water:'#2e1010',light:'#fb923c',crystal:'#fde047',features:['magma_vein','crystal_fan','bubble_seep','fossil_ribs']},
  {id:'sulfur_cathedral',seaId:6,name:'Pyrite Sulfur Cathedral',rock:'#362520',edge:'#a1622e',water:'#2a150f',light:'#facc15',crystal:'#f97316',features:['magma_vein','stone_arch','crystal_fan','bubble_seep']},
  {id:'paradox_rift',seaId:7,name:'Paradox Quartz Rift',rock:'#1c163d',edge:'#6c4499',water:'#0d0a26',light:'#67e8f9',crystal:'#f472b6',features:['chrono_gear','wall_stars','crystal_fan','stone_arch']},
  {id:'eventide_hollow',seaId:7,name:'Eventide Void Hollow',rock:'#141a36',edge:'#4c5f9e',water:'#080c1f',light:'#c084fc',crystal:'#22d3ee',features:['chrono_gear','wall_stars','fossil_ribs','bubble_seep']},
]);

export const CAVERN_STYLES_BY_REALM = Object.freeze(
  [1, 2, 3, 4, 5, 6, 7].reduce((acc, seaId) => {
    acc[seaId] = Object.freeze(CAVERN_STYLES.filter(s => s.seaId === seaId));
    return acc;
  }, {})
);

export const CAVE_JOURNAL_PAGES = Object.freeze([
  { id: 'page_1', realm: 1, realmName: 'Dawnkissed Shores', num: 1, chapter: 1, title: 'I. The Opening Under the Reef', summary: 'Captain Veren logs a singing rift beneath Dawnkissed Shores where living opals pulse against tides.', body: 'Captain Veren logs a singing rift beneath Dawnkissed Shores where living opals pulse against the sunlit stone.' },
  { id: 'page_2', realm: 2, realmName: 'Bioluminescent Expanse', num: 2, chapter: 2, title: 'II. Lanterns Without Wicks', summary: 'In the bioluminescent depths, crystal veins awaken when brushed—lighting up shy lantern fish in stone alcoves.', body: 'In the bioluminescent depths, bioluminescent crystal veins awaken when brushed—lighting up shy lantern fish in carved alcoves.' },
  { id: 'page_3', realm: 3, realmName: 'Astral Shimmerfall', num: 3, chapter: 3, title: 'III. Gems That Bite Back', summary: 'Warning scribbled in charcoal beneath Astral Shimmerfall: not every sunken crown in the caves is gold.', body: 'Warning scribbled in charcoal beneath Astral Shimmerfall: not every sunken crown inside the caves is harmless gold—watch closely before the claw moves.' },
  { id: 'page_4', realm: 4, realmName: 'Forgotten Throne of Atlantis', num: 4, chapter: 4, title: 'IV. Guardians of the Stone Shelves', summary: 'Ancient Atlantean vaults conceal pitcher-vines, stone crabs, and giant clams opening by tide-rhythm.', body: 'Sunken marble vaults hold carnivorous pitcher-vines, territorial stone crabs, and ancient clams whose pearly jaws open to a hidden rhythm.' },
  { id: 'page_5', realm: 5, realmName: 'Divine Aether Sea', num: 5, chapter: 5, title: 'V. Chambers Beyond the Sky-Sea', summary: 'Even Cloudstone cisterns hold roots and echoing water—each sea hides a deeper twin beneath its waves.', body: 'Even Cloudstone sky-cisterns shelter drifting roots and echoing grotto water—every realm hides a deeper twin beneath its tides.' },
  { id: 'page_6', realm: 6, realmName: 'Hellfire Abyss', num: 6, chapter: 6, title: 'VI. Nests of Warmth', summary: 'Resting in sheltered thermal eddies of Hellfire Abyss are pearlescent eggs untouched for centuries.', body: 'Resting beside basalt thermal eddies in the Hellfire Abyss are pearlescent eggs untouched for centuries, pulsing with quiet warmth.' },
  { id: 'page_7', realm: 7, realmName: 'Eternal Horizon', num: 7, chapter: 7, title: 'VII. Heart Beneath Eternity', summary: 'When all seven realm journals are reunited beneath the Horizon, every cavern current opens to the explorer.', body: 'When all seven realm journals are reunited beneath the Eternal Horizon, the sea itself remembers its first explorer and guides their hook toward hidden wealth.' },
]);

export const CAVE_JOURNAL_PERK = Object.freeze({
  id: 'explorer_chart',
  name: "Forgotten Explorer's Chart",
  summary: '+12% sale gold on all catches & +15% rare & crate discovery luck',
  saleMult: 1.12,
  rareMult: 1.15,
});

export const CAVE_MASTERY_REWARDS = Object.freeze({
  hullId: 'cavern_geode',
  boatHullId: 'cavern_geode',
  boatHullLabel: 'Spelaean Geode Dreadnought',
  skinId: 'abyssal_geode',
  boatSkinId: 'abyssal_geode',
  boatSkinLabel: 'Abyssal Crystal Enamel',
  rodSkinId: 'spelaean_crystal',
  rodSkinLabel: 'Spelaean Crystal Rod',
  aquariumBgId: 'cavern_star_sanctum',
  aquariumBgLabel: 'Living Cavern Sanctum',
  titleId: 'cave_sovereign',
  titleLabel: 'Sovereign of the Deep Caves',
});
