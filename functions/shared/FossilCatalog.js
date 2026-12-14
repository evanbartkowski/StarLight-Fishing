// Realm Fossil Collections: unlocked progressively as captains chart each Fantasy Sea.
// Every fossil has a distinct anatomical shape rendered both underwater and in the journal.
const collectionSpecs = [
  // Realm 1: Dawnkissed Shores
  {
    id: 'tidal_ancestors',
    name: 'Tidal Ancestors',
    zone: 1,
    rewardGems: 2,
    desc: 'Coastal exoskeletons and cartilaginous ray spines preserved in sunlit limestone.',
    specs: [
      ['Horseshoe Crab Impression', 'crab_carapace', 45, 220, 480, 'rare', 'Fossilized domed carapace and segmented telson spine stamped into reef silt.'],
      ['Ancient Ray Cartilage', 'wing_bone', 65, 280, 720, 'epic', 'Mineralized pectoral fin rays spread wide across a coastal sandstone slab.'],
    ],
  },
  {
    id: 'shoal_predators',
    name: 'Shoal Predators',
    zone: 1,
    rewardGems: 2,
    desc: 'Early reef hunters whose serrated fangs and ribbed fossils rest near coral shelves.',
    specs: [
      ['Reef Shark Jawbone', 'jaw', 55, 240, 560, 'rare', 'Calcified cartilage jaw lined with triangular enamel teeth from an ancestral reef hunter.'],
      ['Prehistoric Barracuda Skull', 'skull', 80, 320, 820, 'epic', 'Elongated fossilized cranium with needle-sharp orbital and jaw sockets.'],
    ],
  },

  // Realm 2: Bioluminescent Expanse
  {
    id: 'lantern_age',
    name: 'Lantern Age',
    zone: 2,
    rewardGems: 3,
    desc: 'Phosphor-stained corals and amphibian ribs from forgotten deep-trench grottos.',
    specs: [
      ['Petrified Glow Coral', 'coral', 120, 620, 950, 'rare', 'Calcite branching polyps laced with faint cyan mineral veins.'],
      ['Lantern Salamander Skeleton', 'ribcage', 180, 820, 1450, 'epic', 'Articulated ribcage, tiny webbed limb bones, and crested skull on dark slate.'],
    ],
  },
  {
    id: 'trench_behemoths',
    name: 'Trench Behemoths',
    zone: 2,
    rewardGems: 3,
    desc: 'Heavy plated spines and coiled shells from the abyssal gloom.',
    specs: [
      ['Abyssal Nautilus Spiral', 'spiral', 150, 700, 1100, 'rare', 'Chambered aragonite whorl gleaming with pyritized suture chambers.'],
      ['Devonian Spine-Fin Vertebra', 'vertebra', 220, 920, 1650, 'epic', 'Towering neural spine fused to a dense biconcave vertebral drum.'],
    ],
  },

  // Realm 3: Astral Shimmerfall
  {
    id: 'stellar_remnants',
    name: 'Stellar Remnants',
    zone: 3,
    rewardGems: 4,
    desc: 'Meteor-kissed shells and colossal whale bones bathed in sunken starlight.',
    specs: [
      ['Meteor Ammonite', 'ammonite', 210, 960, 1550, 'rare', 'Cosmic iridescent spiral shell dusted with nickel-iron meteoric flecks.'],
      ['Starwhale Vertebra', 'vertebra', 310, 1280, 2400, 'epic', 'Dense lunar-mineralized whale vertebra with sculpted transverse arches.'],
    ],
  },
  {
    id: 'comet_reliquary',
    name: 'Comet Reliquary',
    zone: 3,
    rewardGems: 4,
    desc: 'Articulated star-serpent bones and chitinous fossils crystalized in stardust.',
    specs: [
      ['Starglass Trilobite', 'trilobite', 240, 1060, 1850, 'rare', 'Three-lobed crystal-veined carapace with intact faceted mineral eye lenses.'],
      ['Celestial Leviathan Jaw', 'jaw', 360, 1420, 2900, 'epic', 'Sweep of fossilized lower mandible studded with opalized predator fangs.'],
    ],
  },

  // Realm 4: Forgotten Throne of Atlantis
  {
    id: 'lost_dynasty',
    name: 'Lost Dynasty',
    zone: 4,
    rewardGems: 5,
    desc: 'Imperial sea reptile remains buried beneath marble temple colonnades.',
    specs: [
      ['Imperial Sea Turtle Shell', 'turtle_shell', 320, 1450, 2600, 'rare', 'Hexagonal scute-plated domed shell encrusted with marbled travertine.'],
      ['Royal Plesiosaur Skeleton', 'ribcage', 420, 1750, 3800, 'epic', 'Long-necked marine reptile skeleton with twin paddle flippers preserved in marble silt.'],
    ],
  },
  {
    id: 'marble_bestiary',
    name: 'Marble Bestiary',
    zone: 4,
    rewardGems: 5,
    desc: 'Sunken bronze-stained skulls and articulated claws kept in Atlantean vaults.',
    specs: [
      ['Poseidon Crab Chelae', 'claws', 340, 1550, 2950, 'rare', 'Pair of massive calcified pincer claws etched with centuries of mineral lime.'],
      ['Drowned Gorgon Skull', 'skull', 460, 1880, 4200, 'epic', 'Broad crested fossil skull with deep orbits and flared temporal horns.'],
    ],
  },

  // Realm 5: Divine Aether Sea
  {
    id: 'skyborn_ancestors',
    name: 'Skyborn Ancestors',
    zone: 5,
    rewardGems: 6,
    desc: 'Feather-light hollow bones and pearlescent spirals drifted from cloud reefs.',
    specs: [
      ['Cloud Nautilus', 'nautilus', 420, 1850, 3600, 'rare', 'Hollow-chambered sky-pearl spiral lighter than seafoam stone.'],
      ['Winged Ray Impression', 'wing_bone', 540, 2150, 5200, 'epic', 'Spreading wing-fin skeleton whose radial bones arch like cathedral vaults.'],
    ],
  },
  {
    id: 'zephyr_ossuary',
    name: 'Zephyr Ossuary',
    zone: 5,
    rewardGems: 6,
    desc: 'Delicate pneumatic skulls and wind-carved serpent spines of the upper mist.',
    specs: [
      ['Aether Heron Skull', 'skull', 450, 1980, 4100, 'rare', 'Slender tapering cranial beak-bone inlaid with pale moonstone silt.'],
      ['Nimbus Serpent Spine', 'spine', 590, 2280, 5800, 'epic', 'Sinuous chain of twelve interlocked ivory sky-serpent vertebrae.'],
    ],
  },

  // Realm 6: Magma Caldera
  {
    id: 'ember_age',
    name: 'Ember Age',
    zone: 6,
    rewardGems: 7,
    desc: 'Charred obsidian jaws and ash-tempered arthropods forged by thermal vents.',
    specs: [
      ['Ashbound Trilobite', 'trilobite', 520, 2250, 4900, 'rare', 'Pyroclastic trilobite carapace outlined in golden brimstone pyrite.'],
      ['Obsidian Mosasaur Jaw', 'jaw', 680, 2550, 7400, 'epic', 'Volcanic-glass-stained predator jaw gleaming with razor enamel teeth.'],
    ],
  },
  {
    id: 'caldera_titans',
    name: 'Caldera Titans',
    zone: 6,
    rewardGems: 7,
    desc: 'Basalt-encased armor plates and magma-forged fangs from primordial vents.',
    specs: [
      ['Caldera Drake Claw', 'claws', 560, 2380, 5600, 'rare', 'Three curved volcanic-iron talons articulated at the knuckle bone.'],
      ['Magma Kraken Beak', 'tooth', 720, 2680, 8400, 'epic', 'Petrified chitin-and-enamel apex fang forged under crushing vent heat.'],
    ],
  },

  // Realm 7: Eternal Horizon
  {
    id: 'before_time',
    name: 'Before Time',
    zone: 7,
    rewardGems: 8,
    desc: 'Chronal bones and star-bound skulls predating the First Dawn of the Seven Seas.',
    specs: [
      ['Chrono Serpent Spine', 'spine', 680, 2650, 8200, 'epic', 'Recursive articulated spine spiraling through violet voidstone matrix.'],
      ['Fractured Leviathan Skull', 'skull', 860, 2920, 12800, 'legendary', 'Split primordial cranium held together by frozen aurora quartz veins.'],
    ],
  },
  {
    id: 'eternal_archive',
    name: 'Eternal Archive',
    zone: 7,
    rewardGems: 8,
    desc: 'Relics older than gravity: star-forged vertebrae and timeless ribcages.',
    specs: [
      ['Epoch Titan Vertebra', 'vertebra', 740, 2760, 9600, 'epic', 'Heavy void-crystallized vertebra inscribed with concentric time-rings.'],
      ['Primordial Starwhale Ribs', 'ribcage', 920, 2980, 14500, 'legendary', 'Monumental sweeping ribcage of the creature that swam before oceans existed.'],
    ],
  },
];

// Additional specimens extend the archive without renumbering any saved finds.
const archiveAdditions = {
  tidal_ancestors:[['Ancestral Trilobite Cast','crab_carapace',40,250,620,'rare','A three-lobed sea wanderer pressed into pale coastal limestone.'],['Reef Crinoid Crown','coral',70,340,840,'epic','Five delicate feeding arms preserved in a fan of honey-colored calcite.']],
  lantern_age:[['Lanternfish Cranial Plate','skull',160,800,1250,'epic','A translucent mineral cast of the light-bearing chambers of an ancient fish.']],
  stellar_remnants:[['Comet Ray Pectoral Fan','wing_bone',240,1240,2200,'epic','Fossil fin rays spread like a meteor shower in amethyst shale.'],['Astral Ammonite Chamber','spiral',310,1450,2800,'epic','A pearl-lined spiral whose sealed chambers hold flecks of starstone.']],
  comet_reliquary:[['Stargazer Jaw Hinge','jaw',280,1420,2600,'epic','Paired mineralized jaw joints from a predator of the ancient star seas.']],
  lost_dynasty:[['Atlantean Marine Reptile Flipper','wing_bone',350,1760,3400,'epic','A broad mosaic of paddle bones beneath the ruins of a drowned dynasty.']],
  skyborn_ancestors:[['Cloudwhale Auditory Bone','vertebra',420,2080,4700,'epic','A dense, ivory-blue ear bone that once carried songs through the aether.'],['Zephyr Serpent Cervical Arch','spine',510,2320,5400,'epic','Sweeping neck arches preserved in wind-polished, opaline stone.']],
  zephyr_ossuary:[['Aether Ray Spiral Cartilage','spiral',490,2260,5200,'epic','Coiled gill supports crystallized in a shell of pearly skyglass.']],
  ember_age:[['Cinder Arthropod Carapace','crab_carapace',580,2540,6700,'epic','An obsidian-sealed shell with coppery joints and a shield of plated basalt.']],
  before_time:[['Pre-Dawn Kirin Hoof Cast','claws',720,2800,11000,'epic','Cloven tracks and slender toe bones caught in stone before the tides had names.'],['First-Sea Leviathan Jaw','jaw',880,2960,14200,'legendary','Ancient cutting plates outlined by silver veins in time-darkened stone.']],
  eternal_archive:[['Timeless Nautiloid Septum','spiral',830,2940,12600,'legendary','A chambered shell whose calcite walls repeat like echoes across the ages.']],
};
for(const collection of collectionSpecs)collection.specs.push(...(archiveAdditions[collection.id]||[]));

export const FOSSIL_COLLECTIONS = Object.freeze(collectionSpecs.map((col, colIdx) => {
  const realmColsBefore = collectionSpecs.slice(0, colIdx).filter(c => c.zone === col.zone).length;
  const species = col.specs.map(([name, fossilShape, minDepth, maxDepth, value, rarity, lore], idx) => {
    const legacySlotIndex = idx<2 ? realmColsBefore*2+idx : 4+realmColsBefore*2+(idx-2);
    return {
      id: `fossil_realm_${col.zone}_${legacySlotIndex + 1}`,
      name,
      collectionId: col.id,
      collection: col.name,
      zone: col.zone,
      category: 'fossil',
      fossilShape,
      minDepth,
      maxDepth,
      value,
      rarity,
      color: '#ded5be',
      glow: rarity === 'legendary' ? '#fcd34d' : rarity === 'epic' ? '#5eead4' : '#93c5fd',
      lore,
    };
  });
  return Object.freeze({
    id: col.id,
    name: col.name,
    zone: col.zone,
    rewardGems: col.rewardGems,
    exhibitId: `fossil_col_${col.id}`,
    desc: col.desc,
    fossilIds: species.map(s => s.id),
    species,
  });
}));

export const REALM_FOSSILS = FOSSIL_COLLECTIONS.flatMap(col => col.species);
