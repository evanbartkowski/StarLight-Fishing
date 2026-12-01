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
  caveExclusive:true,swimSpeed:rarity==='common'?.55:.4,wiggleSpeed:2.2,xpMultiplier:1,
  description:`A cave-native ${name.toLowerCase()} found among the open mineral passages beneath Sunlit Shoals.`,
  lore:'A resident of the living caverns below the shoals. Its pale markings catch the light from the stone.',
})));
export const CAVERN_FLORA = Object.freeze([
  {id:'cavern_lace_fern',name:'Silver Lace Cave Fern',kind:'lacefern',color:'#71aaa0',tip:'#c4ddd0'},
  {id:'cavern_bell_fungus',name:'Pearl Bell Fungus',kind:'bellfungus',color:'#aaa0c3',tip:'#e3ded1'},
  {id:'cavern_ribbon_anemone',name:'Velvet Ribbon Anemone',kind:'anemone',color:'#a68fb4',tip:'#dfbcd0'},
  {id:'cavern_spore_orchid',name:'Moonseed Spore Orchid',kind:'orchid',color:'#9fbbca',tip:'#e1edbc'},
  {id:'cavern_glass_reeds',name:'Opal Glass Reeds',kind:'glassreeds',color:'#76b4b2',tip:'#d6e7ed'},
]);
export const CAVERN_STYLES = Object.freeze([
  {id:'opal',name:'Opal Tide Cavern',rock:'#263e50',edge:'#537280',water:'#163d4c',light:'#9ccfc9',features:['crystal_fan','pearl_shelf','mineral_veins','bubble_seep']},
  {id:'amber',name:'Amber Cathedral',rock:'#3b3d43',edge:'#8b7b67',water:'#183841',light:'#dbc19a',features:['fossil_ribs','sandfall','mineral_veins','stone_arch']},
  {id:'roots',name:'The Rootwater Gallery',rock:'#293f40',edge:'#6b8275',water:'#143d40',light:'#b1cda4',features:['hanging_roots','pearl_shelf','sandfall','stone_arch']},
  {id:'basalt',name:'Blue Basalt Hall',rock:'#293342',edge:'#617286',water:'#16334b',light:'#a8b9d8',features:['crystal_fan','bubble_seep','fossil_ribs','mineral_veins']},
]);
