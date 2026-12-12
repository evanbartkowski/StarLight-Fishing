import {HOLLOW_GEAR} from '../../functions/shared/HollowCatalog.js';
import {ENDGAME_UPGRADES} from '../../functions/shared/EndgameCatalog.js';
export const UPGRADE_DEFINITIONS = {
  ...ENDGAME_UPGRADES,
  lineLength: {
    id: 'lineLength',
    name: 'Fishing Line Length',
    icon: '🪢',
    description: 'Extends your fishing line to reach deeper oceanic seas and mythical zones.',
    tiers: [
      { level: 0, cost: 0, depth: 60, reqLevel: 0, label: '60m (Sea 1: Dawnkissed Shores)' },
      { level: 1, cost: 110, depth: 130, reqLevel: 1, label: '130m Maximum Depth' },
      { level: 2, cost: 320, depth: 220, reqLevel: 3, label: '220m Maximum Depth' },
      { level: 3, cost: 900, depth: 350, reqLevel: 6, label: '350m Maximum Depth' },
      { level: 4, cost: 2400, depth: 500, reqLevel: 10, label: '500m Maximum Depth' },
      { level: 5, cost: 6200, depth: 700, reqLevel: 14, label: '700m Maximum Depth' },
      { level: 6, cost: 15500, depth: 950, reqLevel: 19, label: '950m Maximum Depth' },
      { level: 7, cost: 38000, depth: 1250, reqLevel: 22, label: '1250m Maximum Depth' },
      { level: 8, cost: 92000, depth: 1600, reqLevel: 26, label: '1600m Maximum Depth' },
      { level: 9, cost: 210000, depth: 2000, reqLevel: 30, label: '2000m Maximum Depth' },
      { level: 10, cost: 440000, depth: 2450, reqLevel: 35, label: '2450m Maximum Depth' },
      { level: 11, cost: 820000, depth: 3000, reqLevel: 40, label: '3000m Maximum Depth' },
    ],
  },

  hookCapacity: {
    id: 'hookCapacity',
    name: 'Tackle Capacity',
    icon: '🧺',
    description: 'Allows your line to hold more fish, treasures, and fossils on a single cast.',
    tiers: [
      { level: 0, cost: 0, capacity: 3, reqLevel: 0, label: '3 Catches' },
      { level: 1, cost: 125, capacity: 4, reqLevel: 2, label: '4 Catches' },
      { level: 2, cost: 360, capacity: 5, reqLevel: 4, label: '5 Catches' },
      { level: 3, cost: 1000, capacity: 6, reqLevel: 6, label: '6 Catches' },
      { level: 4, cost: 2700, capacity: 8, reqLevel: 9, label: '8 Catches' },
      { level: 5, cost: 7000, capacity: 10, reqLevel: 13, label: '10 Catches' },
      { level: 6, cost: 17500, capacity: 12, reqLevel: 17, label: '12 Catches' },
      { level: 7, cost: 42000, capacity: 14, reqLevel: 21, label: '14 Catches' },
      { level: 8, cost: 98000, capacity: 17, reqLevel: 26, label: '17 Catches' },
      { level: 9, cost: 220000, capacity: 20, reqLevel: 31, label: '20 Catches' },
      { level: 10, cost: 450000, capacity: 22, reqLevel: 36, label: '22 Catches' },
      { level: 11, cost: 800000, capacity: 24, reqLevel: 40, label: '24 Catches' },
    ],
  },

  reelPower: {
    id: 'reelPower',
    name: 'Reel Winch & Motor',
    icon: '⚡',
    description: 'Hauls the fishing line back to the boat faster with higher mechanical torque.',
    tiers: [
      { level: 0, cost: 0, multiplier: 1.0, reqLevel: 0, label: 'Manual Hand-Crank (1.0x)' },
      { level: 1, cost: 140, multiplier: 1.16, reqLevel: 2, label: 'Lubricated Spool (1.16x)' },
      { level: 2, cost: 400, multiplier: 1.32, reqLevel: 4, label: 'Bronze Bearings (1.32x)' },
      { level: 3, cost: 1150, multiplier: 1.48, reqLevel: 7, label: 'Carbon Drag Spool (1.48x)' },
      { level: 4, cost: 3100, multiplier: 1.65, reqLevel: 11, label: 'Precision Gear Drive (1.65x)' },
      { level: 5, cost: 8000, multiplier: 1.84, reqLevel: 16, label: 'Hydro Motor (1.84x)' },
      { level: 6, cost: 20000, multiplier: 2.04, reqLevel: 20, label: 'Twin-Cylinder Winch (2.04x)' },
      { level: 7, cost: 48000, multiplier: 2.25, reqLevel: 25, label: 'Pneumatic Winch (2.25x)' },
      { level: 8, cost: 115000, multiplier: 2.48, reqLevel: 30, label: 'Titan Electric Drive (2.48x)' },
      { level: 9, cost: 260000, multiplier: 2.72, reqLevel: 35, label: 'Turbine Deep Hauler (2.72x)' },
      { level: 10, cost: 520000, multiplier: 2.95, reqLevel: 40, label: 'Apex Abyssal Engine (2.95x)' },
    ],
  },

  highTensionLine: {
    id: 'highTensionLine',
    name: 'Reinforced Braided Line',
    icon: '🧬',
    description: 'Reduces sideways knockback from hazard hits by 5% per tier, up to 40%, keeping your hook easier to steer.',
    tiers: [
      { level: 0, cost: 0, threshold: 100, sweetSpotMult: 1.0, reqLevel: 0, label: 'Mono-Filament (0% less knockback)' },
      { level: 1, cost: 130, threshold: 115, sweetSpotMult: 1.10, reqLevel: 2, label: 'Dual-Core Nylon (5% less knockback)' },
      { level: 2, cost: 360, threshold: 132, sweetSpotMult: 1.20, reqLevel: 5, label: 'Braided Spectra (10% less knockback)' },
      { level: 3, cost: 1000, threshold: 152, sweetSpotMult: 1.32, reqLevel: 9, label: 'Fluorocarbon Weave (15% less knockback)' },
      { level: 4, cost: 2700, threshold: 175, sweetSpotMult: 1.45, reqLevel: 14, label: 'Kevlar Infused (20% less knockback)' },
      { level: 5, cost: 6800, threshold: 202, sweetSpotMult: 1.60, reqLevel: 20, label: 'Carbon Nanotube (25% less knockback)' },
      { level: 6, cost: 17500, threshold: 235, sweetSpotMult: 1.78, reqLevel: 26, label: 'Titanium Filament (30% less knockback)' },
      { level: 7, cost: 44000, threshold: 275, sweetSpotMult: 2.00, reqLevel: 33, label: 'Eldritch Silkline (35% less knockback)' },
      { level: 8, cost: 110000, threshold: 325, sweetSpotMult: 2.25, reqLevel: 40, label: 'Cosmic Chrono-Tether (40% less knockback)' },
    ],
  },

  hookAgility: {
    id: 'hookAgility',
    name: 'Hook Maneuverability',
    icon: '🎯',
    description: 'Sharper steering response underwater to weave between hazards and snatch high-value fish.',
    tiers: [
      { level: 0, cost: 0, speedMult: 1.0, reqLevel: 0, label: 'Standard Lead Sinker (1.0x)' },
      { level: 1, cost: 130, speedMult: 1.14, reqLevel: 2, label: 'Hydro Sinker (1.14x)' },
      { level: 2, cost: 350, speedMult: 1.28, reqLevel: 5, label: 'Finned Hydro-Weight (1.28x)' },
      { level: 3, cost: 950, speedMult: 1.42, reqLevel: 9, label: 'Acrobatic Glider (1.42x)' },
      { level: 4, cost: 2600, speedMult: 1.56, reqLevel: 14, label: 'Vortex Rudders (1.56x)' },
      { level: 5, cost: 6600, speedMult: 1.70, reqLevel: 20, label: 'Sub-Hydraulic Thruster (1.70x)' },
      { level: 6, cost: 17000, speedMult: 1.84, reqLevel: 26, label: 'Gyro-Stabilized Wings (1.84x)' },
      { level: 7, cost: 42000, speedMult: 1.98, reqLevel: 33, label: 'Abyssal Vector Fins (1.98x)' },
      { level: 8, cost: 105000, speedMult: 2.12, reqLevel: 40, label: 'Celestial Slipstream Jet (2.12x)' },
    ],
  },

  fishingRod: {
    id: 'fishingRod',
    name: 'Seven Seas Fishing Rod',
    icon: '🎣',
    description: 'Increases casting arc trajectory and gives a permanent cash bonus on all sales.',
    tiers: [
      { level: 0, cost: 0, castRange: 1.0, sellBonus: 0, reqLevel: 0, label: 'Old Bamboo Pole (+0% Gold)' },
      { level: 1, cost: 175, castRange: 1.10, sellBonus: 0.06, reqLevel: 2, label: 'Cedar Casting Rod (+6% Gold)' },
      { level: 2, cost: 480, castRange: 1.22, sellBonus: 0.13, reqLevel: 4, label: 'Fiberglass Rod (+13% Gold)' },
      { level: 3, cost: 1350, castRange: 1.36, sellBonus: 0.21, reqLevel: 7, label: 'Graphite Elite (+21% Gold)' },
      { level: 4, cost: 3600, castRange: 1.52, sellBonus: 0.30, reqLevel: 11, label: 'Carbon Weave Pro (+30% Gold)' },
      { level: 5, cost: 9200, castRange: 1.70, sellBonus: 0.40, reqLevel: 16, label: 'Titanium Deepsea (+40% Gold)' },
      { level: 6, cost: 24000, castRange: 1.90, sellBonus: 0.51, reqLevel: 20, label: 'Gilded Sovereign (+51% Gold)' },
      { level: 7, cost: 58000, castRange: 2.15, sellBonus: 0.62, reqLevel: 25, label: 'Abyssal Leviathan Spine (+62% Gold)' },
      { level: 8, cost: 140000, castRange: 2.45, sellBonus: 0.73, reqLevel: 30, label: 'Starlight Prism Rod (+73% Gold)' },
      { level: 9, cost: 320000, castRange: 2.80, sellBonus: 0.84, reqLevel: 35, label: 'Poseidon Mythic Trident (+84% Gold)' },
      { level: 10, cost: 650000, castRange: 3.25, sellBonus: 0.95, reqLevel: 40, label: 'Oceanic Creator Staff (+95% Gold)' },
    ],
  },

  boatVessel: {
    id: 'boatVessel',
    name: 'Angler Vessel & Boat',
    icon: '⛵',
    description: 'Upgrade your seafaring craft with greater deck space, stability, and maritime XP mastery.',
    tiers: [
      { level: 0, cost: 0, vesselName: 'Weathered Dinghy', xpBonus: 0, reqLevel: 0, label: 'Weathered Dinghy (Starter)' },
      { level: 1, cost: 260, vesselName: 'Reinforced Skiff', xpBonus: 0.08, reqLevel: 2, label: 'Reinforced Skiff (+8% XP)' },
      { level: 2, cost: 780, vesselName: 'Coastal Dory', xpBonus: 0.16, reqLevel: 5, label: 'Coastal Dory (+16% XP)' },
      { level: 3, cost: 2200, vesselName: 'Harbor Cutter', xpBonus: 0.24, reqLevel: 9, label: 'Harbor Cutter (+24% XP)' },
      { level: 4, cost: 6200, vesselName: 'Expedition Trawler', xpBonus: 0.33, reqLevel: 14, label: 'Expedition Trawler (+33% XP)' },
      { level: 5, cost: 16500, vesselName: 'Grand Schooner', xpBonus: 0.42, reqLevel: 20, label: 'Grand Schooner (+42% XP)' },
      { level: 6, cost: 44000, vesselName: 'Gilded Brigantine', xpBonus: 0.52, reqLevel: 26, label: 'Gilded Brigantine (+52% XP)' },
      { level: 7, cost: 115000, vesselName: 'Mythic Celestial Ketch', xpBonus: 0.63, reqLevel: 33, label: 'Mythic Celestial Ketch (+63% XP)' },
      { level: 8, cost: 290000, vesselName: 'Poseidon Sovereign Galleon', xpBonus: 0.75, reqLevel: 40, label: 'Poseidon Sovereign Galleon (+75% XP)' },
    ],
  },

  abyssalLantern: {
    id: 'abyssalLantern',
    name: 'Abyssal Lantern',
    icon: '🏮',
    description: 'Pierces the murky darkness of Midnight, Magma, and Hadal trenches.',
    tiers: [
      { level: 0, cost: 0, radius: 55, reqLevel: 0, label: 'Candle Beacon (55px)' },
      { level: 1, cost: 160, radius: 85, reqLevel: 2, label: 'Kerosene Lantern (85px)' },
      { level: 2, cost: 460, radius: 120, reqLevel: 5, label: 'Halogen Lamp (120px)' },
      { level: 3, cost: 1250, radius: 165, reqLevel: 9, label: 'Phosphor Lamp (165px)' },
      { level: 4, cost: 3400, radius: 215, reqLevel: 14, label: 'Biolum Array (215px)' },
      { level: 5, cost: 8600, radius: 275, reqLevel: 19, label: 'Phosphor Floodlight (275px)' },
      { level: 6, cost: 21000, radius: 345, reqLevel: 25, label: 'Sunstone Core (345px)' },
      { level: 7, cost: 52000, radius: 425, reqLevel: 32, label: 'Solar Prism Flare (425px)' },
      { level: 8, cost: 125000, radius: 520, reqLevel: 39, label: 'Aura of Aurora (520px)' },
    ],
  },

  treasureSonar: {
    id: 'treasureSonar',
    name: 'Treasure Sonar',
    icon: '📡',
    description: 'Emits sonar pings and directional radar arrows pointing to sunken riches and titans.',
    tiers: [
      { level: 0, cost: 0, levelName: 'None', reqLevel: 0, label: 'Disabled' },
      { level: 1, cost: 280, levelName: 'Acoustic', reqLevel: 2, label: 'Acoustic Pings' },
      { level: 2, cost: 1200, levelName: 'Radar', reqLevel: 6, label: 'Directional Arrows' },
      { level: 3, cost: 5200, levelName: 'SonarPulse', reqLevel: 12, label: 'Wide Pulse Visualizer' },
      { level: 4, cost: 22000, levelName: 'MagnetSonar', reqLevel: 20, label: 'Magnetic Coin Pull' },
      { level: 5, cost: 92000, levelName: 'ApexOmniSonar', reqLevel: 30, label: 'Apex Omni-Sonar' },
    ],
  },

  fossilRadar: {
    id: 'fossilRadar',
    name: 'Paleo Fossil Scanner',
    icon: '🦖',
    description: 'Specialized geo-resonance scanner that boosts fossil discovery rates in deep seabed silt.',
    tiers: [
      { level: 0, cost: 0, fossilBonus: 1.0, reqLevel: 0, label: 'Uncalibrated (1.0x)' },
      { level: 1, cost: 360, fossilBonus: 1.25, reqLevel: 3, label: 'Resonance Tuner (+25% Fossils)' },
      { level: 2, cost: 1200, fossilBonus: 1.55, reqLevel: 7, label: 'Geo-Acoustic Radar (+55% Fossils)' },
      { level: 3, cost: 3800, fossilBonus: 1.95, reqLevel: 12, label: 'Sub-Bottom Profiler (+95% Fossils)' },
      { level: 4, cost: 12500, fossilBonus: 2.45, reqLevel: 19, label: 'Quantum Magnetometer (+145% Fossils)' },
      { level: 5, cost: 40000, fossilBonus: 3.10, reqLevel: 27, label: 'Prehistoric Seismic Array (+210% Fossils)' },
      { level: 6, cost: 120000, fossilBonus: 3.90, reqLevel: 35, label: 'Apex Fossil Illuminator (+290% Fossils)' },
    ],
  },

  lureLuck: {
    id: 'lureLuck',
    name: 'Lure Charm & Luck',
    icon: '✨',
    description: 'Gradually raises discovery of Rare, Epic, Legendary species and prized Golden Shinies with diminishing stacking.',
    tiers: [
      { level: 0, cost: 0, rareBoost: 1.0, shinyChance: 0.002, reqLevel: 0, label: 'Standard Bait (0.2% Shiny)' },
      { level: 1, cost: 220, rareBoost: 1.12, shinyChance: 0.0032, reqLevel: 2, label: 'Silver Spinner (+12% Rare, 0.32% Shiny)' },
      { level: 2, cost: 620, rareBoost: 1.25, shinyChance: 0.0046, reqLevel: 5, label: 'Glow Squid Lure (+25% Rare, 0.46% Shiny)' },
      { level: 3, cost: 1750, rareBoost: 1.40, shinyChance: 0.0062, reqLevel: 9, label: 'Pearl Attractor (+40% Rare, 0.62% Shiny)' },
      { level: 4, cost: 4800, rareBoost: 1.58, shinyChance: 0.0080, reqLevel: 14, label: 'Sirens Feather (+58% Rare, 0.80% Shiny)' },
      { level: 5, cost: 13000, rareBoost: 1.78, shinyChance: 0.0098, reqLevel: 20, label: 'Gilded Minnow Lure (+78% Rare, 0.98% Shiny)' },
      { level: 6, cost: 34000, rareBoost: 2.00, shinyChance: 0.0116, reqLevel: 26, label: 'Starlight Spinner (+100% Rare, 1.16% Shiny)' },
      { level: 7, cost: 88000, rareBoost: 2.24, shinyChance: 0.0134, reqLevel: 33, label: 'Abyssal Angler Charm (+124% Rare, 1.34% Shiny)' },
      { level: 8, cost: 220000, rareBoost: 2.50, shinyChance: 0.0150, reqLevel: 40, label: 'Heart of the Ocean (+150% Rare, 1.50% Shiny)' },
    ],
  },

  lineArmor: {
    id: 'lineArmor',
    name: 'Hook Shield / Line Armor',
    icon: '🛡️',
    description: 'Absorbs hazard impacts without losing hooked fish. Higher tiers add impact stabilization and restore 1 shield after 6 clean catches.',
    tiers: [
      { level: 0, cost: 0, shields: 0, impactGuard: 0, reqLevel: 0, label: 'No Shield (0 Hits)' },
      { level: 1, cost: 240, shields: 1, impactGuard: 0, reqLevel: 3, label: 'Padded Coating (1 Shield)' },
      { level: 2, cost: 720, shields: 2, impactGuard: 0.06, reqLevel: 7, label: 'Reinforced Kevlar (2 Shields)' },
      { level: 3, cost: 2200, shields: 2, impactGuard: 0.14, reqLevel: 12, label: 'Hardened Composite (2 Shields · 14% Guard)' },
      { level: 4, cost: 6400, shields: 3, impactGuard: 0.20, reqLevel: 18, label: 'Diamond Plated (3 Shields · Streak Recharge)' },
      { level: 5, cost: 18000, shields: 3, impactGuard: 0.26, reqLevel: 25, label: 'Titanium Forcefield (3 Shields · 26% Guard)' },
      { level: 6, cost: 50000, shields: 4, impactGuard: 0.32, reqLevel: 32, label: 'Aegis Energy Shield (4 Shields · 32% Guard)' },
      { level: 7, cost: 135000, shields: 5, impactGuard: 0.38, reqLevel: 40, label: 'Chronos Ward (5 Shields · 38% Guard)' },
    ],
  },

  seabedTraps: {
    id: 'seabedTraps',
    name: 'Seabed Drift Pots',
    icon: '🦞',
    description: 'Deploy idle drift traps that passively catch coastal crabs, oysters, and prehistoric bone fragments.',
    tiers: [
      { level: 0, cost: 0, trapCount: 0, maxStorage: 0, reqLevel: 0, label: 'Not Purchased (0 Pots)' },
      { level: 1, cost: 420, trapCount: 1, maxStorage: 4, reqLevel: 2, label: '1 Drift Pot (4 Capacity)' },
      { level: 2, cost: 1250, trapCount: 2, maxStorage: 7, reqLevel: 4, label: '2 Drift Pots (7 Capacity)' },
      { level: 3, cost: 3600, trapCount: 3, maxStorage: 12, reqLevel: 8, label: '3 Coastal Pots (12 Capacity)' },
      { level: 4, cost: 10000, trapCount: 4, maxStorage: 17, reqLevel: 13, label: '4 Heavy Pots (17 Capacity)' },
      { level: 5, cost: 26000, trapCount: 5, maxStorage: 24, reqLevel: 19, label: '5 Commercial Pots (24 Capacity)' },
      { level: 6, cost: 65000, trapCount: 6, maxStorage: 32, reqLevel: 26, label: '6 Abyssal Dredge Cages (32 Capacity)' },
    ],
  },

  seabedTrapBait: {
    id: 'seabedTrapBait',
    name: 'Drift Pot Bait & Rigging',
    icon: '🦐',
    description: 'Upgrade your drift pot bait and deep rigging to unlock lobsters, crystals, sunken relics, fossil fragments, Mystery Crates, and rare Starlight Gems.',
    tiers: [
      { level: 0, cost: 0, baitTier: 0, reqLevel: 0, label: 'Standard Bait (Crabs, Shells & Fossil Bones)' },
      { level: 1, cost: 950, baitTier: 1, reqLevel: 4, label: 'Brine & Kelp Lure (+Gilded Lobsters & Abalone Pearls)' },
      { level: 2, cost: 3400, baitTier: 2, reqLevel: 9, label: 'Luminous Chum Mesh (+Trench Crabs, Star Crystals & Wood Crates)' },
      { level: 3, cost: 11000, baitTier: 3, reqLevel: 15, label: 'Sunken Relic Hooks (+Amphora Shards, Sapphires & Strongboxes)' },
      { level: 4, cost: 32000, baitTier: 4, reqLevel: 22, label: 'Celestial Pheromone Cage (+Astral Pearls, Corsair Chests & Gems)' },
      { level: 5, cost: 85000, baitTier: 5, reqLevel: 30, label: 'Abyssal Sovereign Dredge (+Golden Idols, Abyssal Coffers & Gem Clusters)' },
    ],
  },

  personalAquarium: {
    id: 'personalAquarium',
    name: 'Personal Marine Aquarium',
    icon: '🫧',
    description: 'A luxurious glass marine tank for your vessel cabin. Houses live swimming specimens and ancient relics while generating passive visitor tips.',
    tiers: [
      { level: 0, cost: 0, capacity: 0, reqLevel: 0, label: 'Not Purchased (Locked)' },
      { level: 1, cost: 1200, capacity: 4, reqLevel: 3, label: 'Starter Marine Tank (4 Slots)' },
      { level: 2, cost: 2800, capacity: 8, reqLevel: 6, label: 'Expanded Coral Tank (8 Slots)' },
      { level: 3, cost: 7500, capacity: 13, reqLevel: 10, label: 'Tropical Reef Enclosure (13 Slots)' },
      { level: 4, cost: 19000, capacity: 20, reqLevel: 15, label: 'Grand Oceanic Conservatory (20 Slots)' },
      { level: 5, cost: 48000, capacity: 30, reqLevel: 21, label: 'Abyssal Leviathan Lagoon (30 Slots)' },
      { level: 6, cost: 120000, capacity: 45, reqLevel: 28, label: 'Pantheon Deep Aquarium (45 Slots)' },
    ],
  },

  tackleBox: {
    id: 'tackleBox',
    name: 'Storage Tackle Box',
    icon: '🧰',
    description: 'Expands your permanent inventory storage capacity by +5 slots per upgrade up to Level 100.',
    tiers: Array.from({ length: 101 }, (_, lvl) => {
      const capacity = 15 + lvl * 5;
      const cost = lvl === 0 ? 0 : Math.round(180 * Math.pow(lvl, 1.7) + lvl * 60);
      const reqLevel = Math.min(50, Math.floor(1 + lvl * 0.35));
      return {
        level: lvl,
        cost,
        capacity,
        reqLevel: lvl === 0 ? 0 : reqLevel,
        label: lvl === 0 ? `Starter Tackle Box (${capacity} Slots)` : `Lvl ${lvl} Tackle Box (${capacity} Slots, +5)`,
      };
    }),
  },

  nauticalAstrolabe: {
    id: 'nauticalAstrolabe',
    name: 'Brass Astrolabe & Nautical Compass',
    icon: '🧭',
    description: 'Unlocks the Chart Navigation Minimap, revealing ocean realm coordinates, live school currents, and fast travel routes.',
    tiers: [
      { level: 0, cost: 0, reqLevel: 0, label: 'Uncalibrated (Chart Locked)' },
      { level: 1, cost: 1700, reqLevel: 3, label: 'Calibrated Brass Astrolabe (Minimap Unlocked)' },
    ],
  },

  maritimeRadio: {
    id: 'maritimeRadio',
    name: 'Shortwave Fleet Transceiver',
    icon: '📻',
    description: 'Installs an onboard shortwave radio transceiver on your vessel, unlocking live Fleet Chat with fellow captains across the open seas.',
    tiers: [
      { level: 0, cost: 0, reqLevel: 0, label: 'Uninstalled (Chat Locked)' },
      { level: 1, cost: 1000, reqLevel: 2, label: 'Crystal Fleet Transceiver (Live Chat Unlocked)' },
    ],
  },
};

for(const gear of HOLLOW_GEAR)UPGRADE_DEFINITIONS[gear.id]={id:gear.id,name:gear.name,icon:'◇',description:gear.description,tiers:gear.costs.map((cost,level)=>({level,cost,reqLevel:gear.levels[level],label:level?`${gear.name} ${level===2?'II':'I'}`:'Standard tackle'}))};
