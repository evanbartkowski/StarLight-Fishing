// One catalog for server prices, progression gates, the shop and original art.
import {FOSSIL_COLLECTIONS} from './FossilCatalog.js';
export const SANCTUARY_TIERS = [
  { tier: 0, name: 'A place for the sea', cost: 0, reqLevel: 0, capacity: 0, decorLimit: 0 },
  { tier: 1, name: 'Tidepool refuge', cost: 1200, reqLevel: 3, capacity: 4, decorLimit: 8 },
  { tier: 2, name: 'Coral conservatory', cost: 2800, reqLevel: 6, capacity: 8, decorLimit: 14 },
  { tier: 3, name: 'Moonwater gallery', cost: 7500, reqLevel: 10, capacity: 13, decorLimit: 22 },
  { tier: 4, name: 'Grand ocean sanctuary', cost: 19000, reqLevel: 15, capacity: 20, decorLimit: 34 },
  { tier: 5, name: 'Leviathan lagoon', cost: 48000, reqLevel: 21, capacity: 30, decorLimit: 50 },
  { tier: 6, name: 'Celestial oceanarium', cost: 120000, reqLevel: 28, capacity: 45, decorLimit: 72 },
];
export const SANCTUARY_REALMS = {
  1: { name: 'Dawnkissed Shores', colors: ['#58c8bd', '#edcf8c', '#dc8d9a'], stone: '#c7bba2', plant: '#399f89' },
  2: { name: 'Bioluminescent Expanse', colors: ['#81d7d8', '#a89bdc', '#9fd8a6'], stone: '#627d91', plant: '#6499a2' },
  3: { name: 'Astral Shimmerfall', colors: ['#a7b9e7', '#e4d6b2', '#cab1e3'], stone: '#8794bb', plant: '#8e9bc7' },
  4: { name: 'Forgotten Throne of Atlantis', colors: ['#d6ba75', '#8ac4b0', '#93c4d9'], stone: '#c7c9b5', plant: '#609e94' },
  5: { name: 'Divine Aether Sea', colors: ['#d3bfdc', '#addbe5', '#f1d7cb'], stone: '#cbc4dc', plant: '#a7b9d2' },
  6: { name: 'Hellfire Abyss', colors: ['#efad76', '#c5807f', '#ded3a6'], stone: '#646473', plant: '#b48485' },
  7: { name: 'Eternal Horizon', colors: ['#91b7d7', '#be9fd4', '#d4c7e9'], stone: '#6d779c', plant: '#8898c7' },
};

// id suffix, name, art, currency, price, animation. Every entry has its own motif.
const collections = {
  1: [
    ['eelgrass', 'Tide-ribbon eelgrass', 'grass', 'gold', 120, 'sway'],
    ['rose_coral', 'Rosewater fan coral', 'fan', 'gold', 260, 'sway'],
    ['pearl_clam', 'The dreaming pearl clam', 'clam', 'gems', 5, 'clam'],
    ['tidal_arch', 'Tideworn shell arch', 'arch', 'gold', 420],
    ['sandcastle', 'Little sandbar castle', 'castle', 'gold', 650],
    ['driftwood', 'Driftwood bonsai', 'tree', 'gold', 230, 'sway'],
    ['shipwreck', 'The little homebound shipwreck', 'shipwreck', 'gold', 800],
    ['shell_steps', 'Scallop garden steps', 'steps', 'gold', 380],
    ['lagoon_pavilion', 'Pearl-lagoon pavilion', 'pavilion', 'gems', 9, 'lantern'],
  ],
  2: [
    ['lantern_caps', 'Lantern-cap meadow', 'mushroom', 'gold', 700, 'glow'],
    ['ribbon_kelp', 'Bluefire ribbon kelp', 'ribbon', 'gold', 480, 'sway'],
    ['glow_sponges', 'Singing glass sponges', 'sponge', 'gold', 850, 'glow'],
    ['luminous_geode', 'Open-heart geode', 'geode', 'gems', 6, 'glow'],
    ['diver_lantern', 'The lost diver’s lantern', 'lantern', 'gold', 1000, 'lantern'],
    ['siphon_garden', 'Suspended siphon garden', 'siphon', 'gems', 8, 'sway'],
    ['lantern_portal', 'Lanternwater threshold', 'portal', 'gems', 12, 'portal'],
    ['diving_bell', 'Overgrown diving bell', 'bell', 'gold', 1600],
  ],
  3: [
    ['meteor_garden', 'Garden of fallen meteors', 'meteor', 'gold', 2200, 'glow'],
    ['star_fern', 'Silver starfern', 'fern', 'gold', 1250, 'sway'],
    ['ringed_planet', 'A little borrowed planet', 'planet', 'gems', 10, 'orbit'],
    ['moon_shrine', 'Shrine of the sleeping moon', 'shrine', 'gold', 3400, 'glow'],
    ['comet_willow', 'Comet-glass willow', 'willow', 'gems', 12, 'sway'],
    ['stellar_orrery', 'The sailor’s orrery', 'orrery', 'gems', 14, 'orbit'],
    ['star_pavilion', 'Constellation observatory', 'observatory', 'gold', 4800, 'lantern'],
    ['stardust_fall', 'Stardust waterfall', 'waterfall', 'gems', 16, 'waterfall'],
  ],
  4: [
    ['ivory_columns', 'Ivory-column garden', 'columns', 'gold', 3000],
    ['marble_steps', 'Steps to the drowned throne', 'stairs', 'gold', 3800],
    ['mosaic_gate', 'Emerald mosaic gate', 'gate', 'gold', 5200],
    ['emperors_bust', 'The nameless empress', 'statue', 'gold', 4200],
    ['amphora_garden', 'Amphora herbarium', 'amphora', 'gold', 2600, 'sway'],
    ['sunken_palace', 'Palace of the last tide', 'palace', 'gems', 18, 'lantern'],
    ['tide_clock', 'The clock that remembers', 'clock', 'gems', 14, 'clock'],
    ['orichalcum_portal', 'Orichalcum stargate', 'stargate', 'gems', 20, 'portal'],
  ],
  5: [
    ['cloudgrass', 'Mist-silver cloudgrass', 'cloudgrass', 'gold', 4200, 'sway'],
    ['ivory_fans', 'Ivory feather fans', 'feather', 'gold', 5500, 'sway'],
    ['floating_lanterns', 'Lanterns without anchors', 'lanterns', 'gems', 12, 'float'],
    ['cloud_pagoda', 'Cloudwater pagoda', 'pagoda', 'gems', 20, 'float'],
    ['hanging_waterfall', 'The waterfall that floats', 'floating_fall', 'gems', 18, 'waterfall'],
    ['mist_windmill', 'Mistcatcher windmill', 'windmill', 'gold', 7500, 'windmill'],
    ['rainbow_crystal', 'Opaline rain prism', 'prism', 'gems', 16, 'glow'],
    ['wind_harp', 'Harp of the wandering tide', 'harp', 'gold', 6800, 'sway'],
  ],
  6: [
    ['basalt_spires', 'Basalt cathedral spires', 'spires', 'gold', 6500],
    ['ember_coral', 'Coral of the quiet ember', 'antler', 'gold', 7800, 'glow'],
    ['obsidian_arch', 'Obsidian ember arch', 'rock_arch', 'gold', 9000, 'glow'],
    ['vent_chimney', 'Tiny black-smoker garden', 'vent', 'gold', 8500, 'vent'],
    ['copper_chest', 'Copper captain’s chest', 'chest', 'gems', 15, 'chest'],
    ['serpent_statue', 'The caldera sentinel', 'serpent', 'gold', 12000],
    ['forge_fountain', 'Molten-glass fountain', 'fountain', 'gems', 22, 'waterfall'],
    ['volcanic_fortress', 'Fortress of sleeping fire', 'fortress', 'gems', 25, 'glow'],
  ],
  7: [
    ['time_kelp', 'Kelp from another tomorrow', 'time_kelp', 'gold', 10000, 'sway'],
    ['black_crystals', 'Midnight memory crystals', 'crystals', 'gold', 13000, 'glow'],
    ['broken_hourglass', 'The broken hourglass', 'hourglass', 'gold', 16000, 'clock'],
    ['gravity_rocks', 'Stones that forgot to fall', 'gravity', 'gems', 18, 'float'],
    ['eclipse_shrine', 'Shrine of the final eclipse', 'eclipse', 'gems', 24, 'orbit'],
    ['chrono_portal', 'The door between moments', 'chrono_portal', 'gems', 28, 'portal'],
    ['memory_tree', 'The tree of forgotten stars', 'memory_tree', 'gems', 30, 'sway'],
    ['eternity_castle', 'Castle beyond the last light', 'eternity_castle', 'gems', 35, 'glow'],
  ],
};
const prefixes = ['', 'shoals', 'trench', 'astral', 'palace', 'aether', 'caldera', 'void'];
const baseDecor = Object.entries(collections).flatMap(([realm, entries]) => entries.map(([suffix, name, art, currency, price, animation = 'none'], variant) => ({
  id: `${prefixes[realm]}_${suffix}`, name, realm: Number(realm), art, currency, price, animation, variant,
  description: `${name}. A ${currency === 'gems' ? 'magical keepsake' : 'handcrafted keepsake'} of ${SANCTUARY_REALMS[realm].name}.`,
  source: 'shop', width: ['palace', 'castle', 'fortress', 'eternity_castle', 'pavilion', 'observatory', 'pagoda'].includes(art) ? 170 : 100,
  height: ['tree', 'willow', 'memory_tree', 'portal', 'stargate', 'chrono_portal'].includes(art) ? 160 : 115,
})));
const gifts = [
  ['moonlit_koi', 'Moonwater koi lantern', 2, 'koi_lantern', 'Catch a Moonlit Koi', 'fishing'],
  ['treasure_keeper', 'Treasure keeper’s chest', 1, 'treasure_chest', 'Open five treasure crates', 'crates'],
  ['quest_lantern', 'The helpful captain’s lantern', 4, 'quest_lantern', 'Complete ten NPC quests', 'quests'],
  ['first_brood', 'Pearl nursery cradle', 1, 'nursery', 'Welcome your first baby fish', 'breed'],
  ['mutation_prism', 'Prism of living colors', 3, 'gene_prism', 'Discover your first genetic mutation', 'mutation'],
  ['grown_garden', 'Garden of growing wishes', 5, 'lotus_garden', 'Raise a baby to adulthood', 'growth'],
  ['visitor_lights', 'Lanterns for old friends', 4, 'visitor_lights', 'Receive five captain visits', 'visitors'],
  ['legendary_crown', 'Crown of the collected stars', 7, 'crown_shrine', 'Display three different legendary species', 'legendary'],
  ['sanctuary_throne', 'The sanctuary’s pearl throne', 4, 'pearl_throne', 'Reach aquarium tier four', 'upgrade'],
  ['eternal_garden', 'The garden that remembers', 7, 'eternal_garden', 'Reach prestige 1200', 'prestige'],
].map(([suffix, name, realm, art, hint, unlock], variant) => ({ id: `gift_${suffix}`, name, realm, art, currency: 'earned', price: 0,
  description: hint + '. An exclusive memento of your adventures.', hint, unlock, source: 'earned', animation: 'glow', variant, width: 130, height: 140 }));
const interactiveDecor = [
  ['shoals_pearl_bubbler','Pearl-shell bubbler',1,'bubbler','gold',850,'bubbles','A shell air stone sends shimmering bubbles through the water. Tap it for an extra burst.'],
  ['caldera_mini_volcano','Little lava volcano',6,'volcano','gold',5200,'eruption','A miniature basalt volcano erupts with glowing lava droplets and warm mineral plumes.'],
  ['astral_floating_ufo','Starlight visitor UFO',3,'ufo','gems',14,'float','A floating saucer with orbiting lights and a soft, sweeping tractor beam.'],
  ['astral_starlight_rocket','Starlight rocket ship',3,'rocket','gold',4200,'float','A tiny silver rocket hovers on a bright ion flame, trailing little star bubbles.'],
  ['void_constellation_mobile','Orbiting constellation',7,'constellation','gold',7800,'orbit','Five golden stars turn around a moonstone heart and trace their constellation.'],
  ['shoals_submarine_bubbler','Yellow submarine',1,'submarine','gold',1600,'bubbles','A cheerful brass submarine releases bubbles from its propeller.'],
  ['aether_crescent_lantern','Crescent moon lantern',5,'moon_lantern','gems',12,'float','A pearly crescent carries gently drifting star lanterns.'],
  ['trench_jelly_lamp','Jellybell lamp',2,'jelly_lamp','gold',2100,'float','A glowing glass jellyfish lamp pulses softly above its stone base.'],
  ['palace_clockwork_diver','Clockwork diving bell',4,'diving_bell','gold',3600,'bubbles','An old brass diving bell lights up and vents silver bubbles.'],
  ['void_comet_garden','The comet garden',7,'comet','gems',18,'orbit','A crystal comet travels around a ring of stardust above a midnight garden.'],
].map(([id,name,realm,art,currency,price,animation,description],variant)=>({id,name,realm,art,currency,price,animation,description,variant,source:'shop',width:150,height:190}));
const hollowDecor=[['hollow_crystal_garden','Crystals of the first sea','crystals','Gather all three Hollow crystals'],['hollow_mushroom_lamp','Lampkeeper Mushroom','mushroom','Trade with the cave’s Lampkeeper'],['hollow_keeper_statue','The Sleeping Keeper','statue','Trade with the cave’s Lampkeeper'],['hollow_memory_shrine','The Unfinished Voyage','shrine','Recover all five Hollow keepsakes']].map(([id,name,art,hint],variant)=>({id,name,art,hint,realm:1,variant,currency:'earned',price:0,source:'earned',width:145,height:170,animation:'glow',description:hint+'. A keepsake from the Hollow of Forgotten Stars.'}));
const rareCaveDecor=[
  ['cave_pearl_altar','Mother-of-Pearl Tide Altar','pearl_altar',1,'Rare Giant Clam harvest inside uncharted realm caves'],
  ['cave_crimson_carnivore','Abyssal Maw-Blossom Statue','maw_blossom',3,'Rare treasure reclaimed from territorial cave predators'],
  ['cave_prism_geode','Heart-Crystal Monolith','prism_monolith',5,'Rare crystal resonance drop inside deep crystal caverns'],
  ['cave_crown_clam','Sovereign Giant Clam Shrine','sovereign_clam',7,'Ultra-rare pearl relic hidden in abyssal cavern chambers'],
].map(([id,name,art,realm,hint],variant)=>({id,name,art,hint,realm,variant,currency:'earned',price:0,source:'earned',caveExclusive:true,width:155,height:178,animation:'glow',description:hint+'. Cannot be purchased with gold or gems.'}));

const fossilExhibits=[
  ['fossil_set_megalodonJaw','Megalodon Jaw Exhibit','jaw',1,'Complete all 4 Megalodon Jaw skeleton fragments',{skeletonId:'megalodonJaw'}],
  ['fossil_set_dunkleosteus','Dunkleosteus Armor Exhibit','armor',2,'Complete all 4 Dunkleosteus Armor fragments',{skeletonId:'dunkleosteus'}],
  ['fossil_set_plesiosaur','Plesiosaur Skeleton Exhibit','plesiosaur',4,'Complete all 4 Plesiosaur Skeleton fragments',{skeletonId:'plesiosaur'}],
  ['fossil_col_tidal_ancestors','Tidal Ancestors Diorama','crab_carapace',1,'Complete the Tidal Ancestors fossil collection',{fossilIds:['fossil_realm_1_1','fossil_realm_1_2']}],
  ['fossil_col_shoal_predators','Shoal Predators Mount','jaw',1,'Complete the Shoal Predators fossil collection',{fossilIds:['fossil_realm_1_3','fossil_realm_1_4']}],
  ['fossil_col_lantern_age','Lantern Age Fossil Pedestal','ribcage',2,'Complete the Lantern Age fossil collection',{fossilIds:['fossil_realm_2_1','fossil_realm_2_2']}],
  ['fossil_col_trench_behemoths','Trench Behemoths Display','vertebra',2,'Complete the Trench Behemoths fossil collection',{fossilIds:['fossil_realm_2_3','fossil_realm_2_4']}],
  ['fossil_col_stellar_remnants','Stellar Remnants Plinth','ammonite',3,'Complete the Stellar Remnants fossil collection',{fossilIds:['fossil_realm_3_1','fossil_realm_3_2']}],
  ['fossil_col_comet_reliquary','Comet Reliquary Case','trilobite',3,'Complete the Comet Reliquary fossil collection',{fossilIds:['fossil_realm_3_3','fossil_realm_3_4']}],
  ['fossil_col_lost_dynasty','Lost Dynasty Fossil Shrine','turtle_shell',4,'Complete the Lost Dynasty fossil collection',{fossilIds:['fossil_realm_4_1','fossil_realm_4_2']}],
  ['fossil_col_marble_bestiary','Marble Bestiary Mount','skull',4,'Complete the Marble Bestiary fossil collection',{fossilIds:['fossil_realm_4_3','fossil_realm_4_4']}],
  ['fossil_col_skyborn_ancestors','Skyborn Ancestors Wing Case','wing_bone',5,'Complete the Skyborn Ancestors fossil collection',{fossilIds:['fossil_realm_5_1','fossil_realm_5_2']}],
  ['fossil_col_zephyr_ossuary','Zephyr Ossuary Spine Display','spine',5,'Complete the Zephyr Ossuary fossil collection',{fossilIds:['fossil_realm_5_3','fossil_realm_5_4']}],
  ['fossil_col_ember_age','Ember Age Basalt Fossils','jaw',6,'Complete the Ember Age fossil collection',{fossilIds:['fossil_realm_6_1','fossil_realm_6_2']}],
  ['fossil_col_caldera_titans','Caldera Titans Talon Plinth','claws',6,'Complete the Caldera Titans fossil collection',{fossilIds:['fossil_realm_6_3','fossil_realm_6_4']}],
  ['fossil_col_before_time','Before Time Leviathan Cranium','skull',7,'Complete the Before Time fossil collection',{fossilIds:['fossil_realm_7_1','fossil_realm_7_2']}],
  ['fossil_col_eternal_archive','Eternal Archive Rib Display','ribcage',7,'Complete the Eternal Archive fossil collection',{fossilIds:['fossil_realm_7_3','fossil_realm_7_4']}],
].map(([id,name,fossilKind,realm,hint,req],variant)=>{
  const collection=FOSSIL_COLLECTIONS.find(col=>col.exhibitId===id);
  return {id,name,art:'fossil_exhibit',fossilKind,hint,realm,variant,currency:'earned',price:0,source:'earned',width:140,height:150,animation:'glow',description:hint+'. Museum centerpiece exhibit.',...req,...(collection?{fossilIds:collection.fossilIds,fossilCollectionId:collection.id}:{})};
});

const cabinRelicExhibits=[
  ['brass_compass','Barnacled Brass Compass','compass',1],
  ['diving_helmet','Antique Diving Helmet','helmet',2],
  ['pirate_doubloon','Pirate Doubloon Cache','doubloon',1],
  ['porcelain_tea_set','Porcelain Tea Set Display','teapot',1],
  ['astrolabe','Medieval Brass Astrolabe','astrolabe',3],
  ['antique_sextant','Celestial Brass Sextant','sextant',2],
  ['ship_chronometer','Gilded Marine Chronometer','chronometer',4],
  ['ivory_spyglass',"Navigator's Ivory Spyglass",'spyglass',1],
  ['realm_1_relic_0','Coral Navigator Compass','compass',1],
  ['realm_1_relic_1','Pearl Diver Memorial','memorial',1],
  ['realm_2_relic_0','Lantern Keeper Lens','lens',2],
  ['realm_2_relic_1','Sporeglass Pilgrim Seal','seal',2],
  ['realm_3_relic_0','Fallen Observatory Astrolabe','astrolabe',3],
  ['realm_3_relic_1','Moonwatcher Star Map','star_map',3],
  ['realm_4_relic_0','Atlantean Coronation Seal','seal',4],
  ['realm_4_relic_1','Imperial Clockwork Heart','clock_heart',4],
  ['realm_5_relic_0','Skyfarer Wind Compass','compass',5],
  ['realm_5_relic_1','Aether Harp Fragment','harp',5],
  ['realm_6_relic_0','Caldera Forge Dial','dial',6],
  ['realm_6_relic_1','Obsidian Dragon Tablet','tablet',6],
  ['realm_7_relic_0','Chrononaut Memory Compass','compass',7],
  ['realm_7_relic_1','Last Epoch Testament','testament',7],
].map(([relicId,name,relicKind,realm],variant)=>({id:`relic_decor_${relicId}`,relicId,name,art:'relic_exhibit',relicKind,realm,variant,currency:'earned',price:0,source:'earned',hint:`Find and restore ${name} for the Cabin Shelf`,width:128,height:142,animation:'glow',description:`A restored archaeological exhibit of ${name}.`}));

const grandExhibits = [
  ['tidal_cathedral','Cathedral of the Tides',4,2000000,'A shell-vaulted temple with illuminated stained glass.'],
  ['solar_garden','Hanging Gardens of Dawn',5,4500000,'Pearl-edged blossoms sway under a slowly turning golden sun.'],
  ['epoch_engine','The Celestial Engine',7,8500000,'Three moons orbit a luminous crystal in a gilded orrery.'],
].map(([id,name,realm,price,description],variant)=>({id,art:id,name,realm,price,description,variant,
  source:'shop',currency:'gold',animation:'glow',width:192,height:160}));

export const SANCTUARY_DECOR = Object.freeze(Object.fromEntries([...baseDecor,...grandExhibits, ...gifts, ...interactiveDecor,...hollowDecor,...rareCaveDecor,...fossilExhibits,...cabinRelicExhibits].map(item => [item.id, Object.freeze(item)])));

const backgrounds = [
  ['hollow_grotto','The Hollow of Forgotten Stars',1,'forgotten_stars','earned',0,['#174b70','#08172f','#8d9fbb']],
  ['cavern_star_sanctum','Living Cavern Sanctum',1,'cavern_sanctum','earned',0,['#124554','#061326','#72c5b8']],
  ['shoals_dawn', 'Pearl-sand shallows', 1, 'lagoon', 'gold', 0, ['#2d7e9a', '#12506c', '#dfc992']],
  ['shoals_garden', 'The coral amphitheatre', 1, 'coral', 'gold', 500, ['#32889a', '#175466', '#cfbba6']],
  ['shoals_cove', 'Moon-shell cove', 1, 'cove', 'gems', 6, ['#567ba4', '#193e60', '#b9c5d8']],
  ['trench_lantern', 'Lantern-kelp hollow', 2, 'kelp', 'gold', 1800, ['#286874', '#123447', '#607d86']],
  ['trench_cavern', 'The bluefire grotto', 2, 'grotto', 'gold', 2400, ['#304a72', '#162945', '#7189aa']],
  ['trench_glass', 'Cathedral of glass sponges', 2, 'sponges', 'gems', 10, ['#476b87', '#153549', '#8099aa']],
  ['astral_crater', 'A garden in a fallen star', 3, 'crater', 'gold', 3800, ['#506a93', '#223b62', '#9aaacb']],
  ['astral_moons', 'Beneath the twin moons', 3, 'moons', 'gems', 12, ['#656a9b', '#292f5d', '#b2afce']],
  ['astral_observatory', 'The drowned observatory', 3, 'observatory', 'gold', 5500, ['#516c93', '#1a3857', '#a4aaca']],
  ['palace_hall', 'The emerald audience hall', 4, 'hall', 'gold', 6500, ['#487d80', '#17454f', '#c1c4ae']],
  ['palace_aqueduct', 'The forgotten aqueduct', 4, 'aqueduct', 'gold', 8000, ['#447c87', '#204d64', '#b7bda9']],
  ['palace_gardens', 'Gardens of the pearl empress', 4, 'royal', 'gems', 16, ['#588b91', '#244e63', '#cdd0be']],
  ['aether_roots', 'Islands of floating roots', 5, 'roots', 'gold', 9500, ['#7c8dac', '#425576', '#d0c8dc']],
  ['aether_falls', 'The mistwater terraces', 5, 'terraces', 'gems', 18, ['#7799ad', '#375676', '#c9d1da']],
  ['aether_clouds', 'A palace in the cloud sea', 5, 'cloud_palace', 'gems', 20, ['#8a92b9', '#4a527d', '#d6c6dd']],
  ['caldera_glass', 'Black-glass gardens', 6, 'basalt', 'gold', 14000, ['#806c78', '#403d59', '#85829b']],
  ['caldera_vents', 'The quiet ember springs', 6, 'springs', 'gold', 18000, ['#8b7175', '#44354a', '#a08b8b']],
  ['caldera_cathedral', 'Cathedral of sleeping fire', 6, 'lava_hall', 'gems', 24, ['#84657b', '#3c3152', '#a393a3']],
  ['void_stars', 'Where the lost stars rest', 7, 'starfield', 'gold', 24000, ['#57597f', '#242e54', '#9396b8']],
  ['void_hourglass', 'The sea between seconds', 7, 'time_ruins', 'gems', 28, ['#62658d', '#2a345c', '#a2a1c6']],
  ['void_horizon', 'The last celestial horizon', 7, 'horizon', 'gems', 32, ['#5c6d91', '#202c4d', '#a3aecb']],
  ['shoals_glasshouse', 'The sunbeam glasshouse', 1, 'glasshouse', 'gold', 1400, ['#218ca5', '#073d57', '#dacba8']],
  ['trench_blue_grotto', 'Blue-lantern grotto', 2, 'blue_grotto', 'gems', 9, ['#205c80', '#081d38', '#8195a8']],
  ['astral_moon_garden', 'The moon-tide conservatory', 3, 'moon_garden', 'gems', 12, ['#476d9b', '#162d55', '#b9bdcf']],
  ['palace_pearl_court', 'The pearl empress’s courtyard', 4, 'pearl_court', 'gold', 9500, ['#337b83', '#123e50', '#d0cbb3']],
  ['aether_lotus_pool', 'Lotus waters of the cloud sea', 5, 'lotus_pool', 'gems', 15, ['#718cae', '#354e78', '#ded1d9']],
  ['caldera_ember_reef', 'The living ember reef', 6, 'ember_reef', 'gold', 19000, ['#6b6779', '#25253d', '#a9a2a0']],
  ['void_starlit_vault', 'A vault of sleeping constellations', 7, 'starlit_vault', 'gems', 22, ['#3c5484', '#111d3e', '#9aa6c5']],
  ['shoals_sunbeam_reef','The sunbeam coral garden',1,'reef_sunbeams','gold',2200,['#4baec1','#0e4e70','#e9d5a6']],
  ['trench_jelly_garden','Garden of blue lanterns',2,'jelly_garden','gold',4800,['#326895','#121e4c','#87b9bd']],
  ['astral_lunar_garden','The silver-moon conservatory',3,'moon_conservatory','gems',16,['#8d99da','#2e3b77','#c2c4df']],
  ['palace_golden_court','The golden-tide courtyard',4,'golden_tides','gold',12500,['#58b4ba','#174f66','#e2d2b2']],
  ['aether_waterfall_garden','A thousand falling wishes',5,'wish_falls','gems',22,['#b2abda','#537eaa','#e4d0d7']],
  ['caldera_ember_cathedral','The emberglass cathedral',6,'ember_cathedral','gold',24000,['#9b637b','#33233f','#bb8b7b']],
  ['void_orbital_garden','The ringed-planet observatory',7,'orbital_observatory','gems',28,['#7167ae','#19143c','#c3b4d6']],
  ['void_aurora_cathedral','The aurora ice cathedral',7,'aurora','gems',26,['#72cbd4','#28508b','#d0eef0']],
];
export const SANCTUARY_BACKGROUNDS = Object.freeze(Object.fromEntries(backgrounds.map(([id, name, realm, art, currency, price, colors]) => [id, Object.freeze({
  id, name, realm, art, currency, price, colors, source:currency==='earned'?'earned':'shop',hint:currency==='earned'?'Reach the Heart of the Hollow.':undefined,vista: id === 'void_aurora_cathedral' ? 7 : realm - 1, description: `A layered underwater vista from ${SANCTUARY_REALMS[realm].name}.`,
})])));
export const SANCTUARY_FOODS = Object.freeze({
  basic: { id: 'basic', name: 'Tidegrain pellets', cost: 60, count: 10, nutrition: .3, happiness: .12, benefit: 'Everyday nutrition for every fish.', color: '#e3c99b' },
  premium: { id: 'premium', name: 'Pearl-brine feast', cost: 180, count: 5, nutrition: .5, happiness: .24, benefit: 'A rich meal, especially loved by hunters and rays.', color: '#efb5ba' },
  growth: { id: 'growth', name: 'Greenwater nursery blend', cost: 320, count: 5, nutrition: .38, happiness: .16, growthBoost: .15, benefit: 'Helps babies grow; a favorite of grazers.', color: '#a7d5ab' },
  breeding: { id: 'breeding', name: 'Moonblossom roe', cost: 500, count: 5, nutrition: .45, happiness: .22, breedingBoost: true, benefit: 'Encourages healthy pairs to breed.', color: '#c5b9ed' },
});
export const SANCTUARY_MUSIC = Object.freeze(Object.fromEntries([
  ['quiet_current', 'The quiet current', 'magiksolo-aquarium-fish-132518.mp3', 0, 'Warm, unhurried music for your first underwater home.', '#a8dacc'],
  ['blue_depths', 'Into the blue', 'bransboynd-depth-389669.mp3', 4, 'A soft, spacious journey beneath the glass.', '#9abbe9'],
  ['lofi_lagoon', 'Lo-fi lagoon', 'danyvin-lofi-chill-638526.mp3', 4, 'A little rhythm, a little rain, and nowhere to hurry.', '#d9bd96'],
  ['dreaming_tides', 'Dreaming tides', 'marlowemusic-dreamy-ambient-587567.mp3', 5, 'Long, floating notes for a garden full of stars.', '#bcb8e5'],
  ['fairy_garden', 'A fairy-tale garden', 'mfcc-fairy-tale-fairy-tale-music-593525.mp3', 5, 'An enchanted melody among pearls and swaying leaves.', '#d7bfdc'],
  ['stillwater', 'Stillwater', 'peaceful.mp3', 3, 'A gentle place to pause and watch the water.', '#b7d0b7'],
  ['aquarium_wonder', 'Aquarium wonder', 'welc0mei0-190519-electronica-aquarium-wonder-chill-lo-fi-155490.mp3', 6, 'Dreamy electronica for your own small ocean.', '#9ecdd3'],
  ['moonlit_lofi', 'Moonlit lo-fi', 'zephiramusic-dreamy-lofi-590502.mp3', 5, 'A mellow late-night soundtrack for curious fish.', '#b3c5e3'],
].map(([id,name,file,price,description,color])=>[id,Object.freeze({id,name,src:'/music/aquarium/'+file,price,currency:'gems',description,color,gain:.32})])));
export const SANCTUARY_GENES = Object.freeze({
  albino: { id: 'albino', name: 'Pearl albino', color: '#f4e7e9', filter: 'saturate(.08) brightness(1.6)', rarity: 'rare' },
  golden: { id: 'golden', name: 'Golden', color: '#e3c46f', filter: 'sepia(1) saturate(2.3) hue-rotate(345deg) brightness(1.1)', rarity: 'rare' },
  iridescent: { id: 'iridescent', name: 'Iridescent', color: '#d6b0e1', filter: 'hue-rotate(70deg) saturate(1.3)', rarity: 'epic' },
  translucent: { id: 'translucent', name: 'Glassveil', color: '#b8dfe7', filter: 'saturate(.3) brightness(1.2)', rarity: 'epic' },
  celestial: { id: 'celestial', name: 'Celestial', color: '#c6b9f1', filter: 'hue-rotate(140deg) saturate(1.4)', rarity: 'legendary' },
  bioluminescent: { id: 'bioluminescent', name: 'Bioluminescent', color: '#91e5d6', filter: 'hue-rotate(35deg) saturate(1.7) brightness(1.25)', rarity: 'epic' },
});
export const BREEDING_RULES = Object.freeze({
  common: { growthHours: 6, hatchHours: .25, cooldownHours: 2, attemptHours: 1, chance: .7, minTier: 1, food: null },
  uncommon: { growthHours: 8, hatchHours: .75, cooldownHours: 4, attemptHours: 2, chance: .5, minTier: 2, food: null },
  rare: { growthHours: 12, hatchHours: 1.5, cooldownHours: 8, attemptHours: 4, chance: .3, minTier: 3, food: 'premium' },
  epic: { growthHours: 24, hatchHours: 6, cooldownHours: 24, attemptHours: 8, chance: .15, minTier: 4, food: 'breeding' },
  legendary: { growthHours: 72, hatchHours: 24, cooldownHours: 72, attemptHours: 24, chance: .04, minTier: 5, food: 'breeding', night: true },
});
export const AQUARIUM_LIMITS = Object.freeze({ offlineMs: 24 * 3600000, rewardInterval: 10 * 60000, maxRewards: 12,
  gemCooldown: 4 * 3600000, dailyGems: 3, maxPending: 6, maxOwnedCopies: 12 });
