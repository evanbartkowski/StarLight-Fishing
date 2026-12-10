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
      { level: 0, cost: 0, depth: 60, reqLevel: 0, label: '60m (Sea 1: Sunlit Shoals)' },
      { level: 1, cost: 160, depth: 130, reqLevel: 1, label: '130m Maximum Depth' },
      { level: 2, cost: 420, depth: 220, reqLevel: 2, label: '220m Maximum Depth' },
      { level: 3, cost: 1050, depth: 350, reqLevel: 4, label: '350m Maximum Depth' },
      { level: 4, cost: 2600, depth: 500, reqLevel: 6, label: '500m Maximum Depth' },
      { level: 5, cost: 6500, depth: 700, reqLevel: 8, label: '700m Maximum Depth' },
      { level: 6, cost: 15500, depth: 950, reqLevel: 11, label: '950m Maximum Depth' },
      { level: 7, cost: 36000, depth: 1250, reqLevel: 14, label: '1250m Maximum Depth' },
      { level: 8, cost: 82000, depth: 1600, reqLevel: 17, label: '1600m Maximum Depth' },
      { level: 9, cost: 180000, depth: 2000, reqLevel: 21, label: '2000m Maximum Depth' },
      { level: 10, cost: 360000, depth: 2450, reqLevel: 25, label: '2450m Maximum Depth' },
      { level: 11, cost: 680000, depth: 3000, reqLevel: 29, label: '3000m Maximum Depth' },
    ],
  },

  hookCapacity: {
    id: 'hookCapacity',
    name: 'Tackle Capacity',
    icon: '🧺',
    description: 'Allows your line to hold more fish, treasures, and fossils on a single cast.',
    tiers: [
      { level: 0, cost: 0, capacity: 3, reqLevel: 0, label: '3 Catches' },
      { level: 1, cost: 180, capacity: 4, reqLevel: 2, label: '4 Catches' },
      { level: 2, cost: 450, capacity: 5, reqLevel: 3, label: '5 Catches' },
      { level: 3, cost: 1100, capacity: 7, reqLevel: 4, label: '7 Catches' },
      { level: 4, cost: 2600, capacity: 9, reqLevel: 6, label: '9 Catches' },
      { level: 5, cost: 6200, capacity: 11, reqLevel: 8, label: '11 Catches' },
      { level: 6, cost: 14500, capacity: 14, reqLevel: 11, label: '14 Catches' },
      { level: 7, cost: 33000, capacity: 17, reqLevel: 14, label: '17 Catches' },
      { level: 8, cost: 75000, capacity: 21, reqLevel: 18, label: '21 Catches' },
      { level: 9, cost: 160000, capacity: 25, reqLevel: 22, label: '25 Catches' },
      { level: 10, cost: 330000, capacity: 30, reqLevel: 26, label: '30 Catches' },
      { level: 11, cost: 600000, capacity: 36, reqLevel: 31, label: '36 Catches' },
    ],
  },

  reelPower: {
    id: 'reelPower',
    name: 'Reel Winch & Motor',
    icon: '⚡',
    description: 'Hauls the fishing line back to the boat faster with higher mechanical torque.',
    tiers: [
      { level: 0, cost: 0, multiplier: 1.0, reqLevel: 0, label: 'Manual Hand-Crank (1.0x)' },
      { level: 1, cost: 150, multiplier: 1.15, reqLevel: 2, label: 'Lubricated Spool (1.15x)' },
      { level: 2, cost: 400, multiplier: 1.32, reqLevel: 3, label: 'Bronze Bearings (1.32x)' },
      { level: 3, cost: 1000, multiplier: 1.52, reqLevel: 5, label: 'Carbon Drag Spool (1.52x)' },
      { level: 4, cost: 2400, multiplier: 1.75, reqLevel: 7, label: 'Precision Gear Drive (1.75x)' },
      { level: 5, cost: 5500, multiplier: 2.02, reqLevel: 10, label: 'Hydro Motor (2.02x)' },
      { level: 6, cost: 12500, multiplier: 2.34, reqLevel: 13, label: 'Twin-Cylinder Winch (2.34x)' },
      { level: 7, cost: 28000, multiplier: 2.70, reqLevel: 17, label: 'Pneumatic Winch (2.70x)' },
      { level: 8, cost: 65000, multiplier: 3.12, reqLevel: 21, label: 'Titan Electric Drive (3.12x)' },
      { level: 9, cost: 145000, multiplier: 3.60, reqLevel: 26, label: 'Turbine Deep Hauler (3.60x)' },
      { level: 10, cost: 300000, multiplier: 4.15, reqLevel: 32, label: 'Apex Abyssal Engine (4.15x)' },
    ],
  },

  highTensionLine: {
    id: 'highTensionLine',
    name: 'Reinforced Braided Line',
    icon: '🧬',
    description: 'Reduces sideways knockback from hazard hits by 5% per tier, up to 40%, keeping your hook easier to steer.',
    tiers: [
      { level: 0, cost: 0, threshold: 100, sweetSpotMult: 1.0, reqLevel: 0, label: 'Mono-Filament (0% less knockback)' },
      { level: 1, cost: 180, threshold: 115, sweetSpotMult: 1.10, reqLevel: 2, label: 'Dual-Core Nylon (5% less knockback)' },
      { level: 2, cost: 450, threshold: 132, sweetSpotMult: 1.20, reqLevel: 4, label: 'Braided Spectra (10% less knockback)' },
      { level: 3, cost: 1150, threshold: 152, sweetSpotMult: 1.32, reqLevel: 6, label: 'Fluorocarbon Weave (15% less knockback)' },
      { level: 4, cost: 2900, threshold: 175, sweetSpotMult: 1.45, reqLevel: 9, label: 'Kevlar Infused (20% less knockback)' },
      { level: 5, cost: 7000, threshold: 202, sweetSpotMult: 1.60, reqLevel: 13, label: 'Carbon Nanotube (25% less knockback)' },
      { level: 6, cost: 17000, threshold: 235, sweetSpotMult: 1.78, reqLevel: 17, label: 'Titanium Filament (30% less knockback)' },
      { level: 7, cost: 40000, threshold: 275, sweetSpotMult: 2.00, reqLevel: 22, label: 'Eldritch Silkline (35% less knockback)' },
      { level: 8, cost: 95000, threshold: 325, sweetSpotMult: 2.25, reqLevel: 28, label: 'Cosmic Chrono-Tether (40% less knockback)' },
    ],
  },

  hookAgility: {
    id: 'hookAgility',
    name: 'Hook Maneuverability',
    icon: '🎯',
    description: 'Sharper steering response underwater to weave between hazards and snatch high-value fish.',
    tiers: [
      { level: 0, cost: 0, speedMult: 1.0, reqLevel: 0, label: 'Standard Lead Sinker (1.0x)' },
      { level: 1, cost: 160, speedMult: 1.12, reqLevel: 2, label: 'Hydro Sinker (1.12x)' },
      { level: 2, cost: 420, speedMult: 1.26, reqLevel: 3, label: 'Finned Hydro-Weight (1.26x)' },
      { level: 3, cost: 1050, speedMult: 1.42, reqLevel: 5, label: 'Acrobatic Glider (1.42x)' },
      { level: 4, cost: 2500, speedMult: 1.60, reqLevel: 8, label: 'Vortex Rudders (1.60x)' },
      { level: 5, cost: 6000, speedMult: 1.82, reqLevel: 11, label: 'Sub-Hydraulic Thruster (1.82x)' },
      { level: 6, cost: 14500, speedMult: 2.08, reqLevel: 15, label: 'Gyro-Stabilized Wings (2.08x)' },
      { level: 7, cost: 33000, speedMult: 2.38, reqLevel: 20, label: 'Abyssal Vector Fins (2.38x)' },
      { level: 8, cost: 78000, speedMult: 2.75, reqLevel: 26, label: 'Celestial Slipstream Jet (2.75x)' },
    ],
  },

  fishingRod: {
    id: 'fishingRod',
    name: 'Seven Seas Fishing Rod',
    icon: '🎣',
    description: 'Increases casting arc trajectory and gives a permanent cash bonus on all sales.',
    tiers: [
      { level: 0, cost: 0, castRange: 1.0, sellBonus: 0, reqLevel: 0, label: 'Old Bamboo Pole (+0% Gold)' },
      { level: 1, cost: 250, castRange: 1.10, sellBonus: 0.05, reqLevel: 2, label: 'Cedar Casting Rod (+5% Gold)' },
      { level: 2, cost: 640, castRange: 1.22, sellBonus: 0.11, reqLevel: 4, label: 'Fiberglass Rod (+11% Gold)' },
      { level: 3, cost: 1600, castRange: 1.36, sellBonus: 0.18, reqLevel: 6, label: 'Graphite Elite (+18% Gold)' },
      { level: 4, cost: 3800, castRange: 1.52, sellBonus: 0.27, reqLevel: 9, label: 'Carbon Weave Pro (+27% Gold)' },
      { level: 5, cost: 9000, castRange: 1.70, sellBonus: 0.38, reqLevel: 12, label: 'Titanium Deepsea (+38% Gold)' },
      { level: 6, cost: 22000, castRange: 1.90, sellBonus: 0.51, reqLevel: 16, label: 'Gilded Sovereign (+51% Gold)' },
      { level: 7, cost: 50000, castRange: 2.15, sellBonus: 0.67, reqLevel: 20, label: 'Abyssal Leviathan Spine (+67% Gold)' },
      { level: 8, cost: 115000, castRange: 2.45, sellBonus: 0.86, reqLevel: 25, label: 'Starlight Prism Rod (+86% Gold)' },
      { level: 9, cost: 250000, castRange: 2.80, sellBonus: 1.10, reqLevel: 30, label: 'Poseidon Mythic Trident (+110% Gold)' },
      { level: 10, cost: 500000, castRange: 3.25, sellBonus: 1.40, reqLevel: 36, label: 'Oceanic Creator Staff (+140% Gold)' },
    ],
  },

  boatVessel: {
    id: 'boatVessel',
    name: 'Angler Vessel & Boat',
    icon: '⛵',
    description: 'Upgrade your seafaring craft with greater deck space, stability, and maritime prestige.',
    tiers: [
      { level: 0, cost: 0, vesselName: 'Weathered Dinghy', xpBonus: 0, reqLevel: 0, label: 'Weathered Dinghy (Starter)' },
      { level: 1, cost: 420, vesselName: 'Reinforced Skiff', xpBonus: 0.08, reqLevel: 2, label: 'Reinforced Skiff (+8% XP)' },
      { level: 2, cost: 1150, vesselName: 'Coastal Dory', xpBonus: 0.18, reqLevel: 4, label: 'Coastal Dory (+18% XP)' },
      { level: 3, cost: 3000, vesselName: 'Harbor Cutter', xpBonus: 0.30, reqLevel: 7, label: 'Harbor Cutter (+30% XP)' },
      { level: 4, cost: 7500, vesselName: 'Expedition Trawler', xpBonus: 0.45, reqLevel: 11, label: 'Expedition Trawler (+45% XP)' },
      { level: 5, cost: 18500, vesselName: 'Grand Schooner', xpBonus: 0.62, reqLevel: 15, label: 'Grand Schooner (+62% XP)' },
      { level: 6, cost: 46000, vesselName: 'Gilded Brigantine', xpBonus: 0.82, reqLevel: 20, label: 'Gilded Brigantine (+82% XP)' },
      { level: 7, cost: 110000, vesselName: 'Mythic Celestial Ketch', xpBonus: 1.05, reqLevel: 26, label: 'Mythic Celestial Ketch (+105% XP)' },
      { level: 8, cost: 260000, vesselName: 'Poseidon Sovereign Galleon', xpBonus: 1.35, reqLevel: 33, label: 'Poseidon Sovereign Galleon (+135% XP)' },
    ],
  },

  abyssalLantern: {
    id: 'abyssalLantern',
    name: 'Abyssal Lantern',
    icon: '🏮',
    description: 'Pierces the murky darkness of Midnight, Magma, and Hadal trenches.',
    tiers: [
      { level: 0, cost: 0, radius: 55, reqLevel: 0, label: 'Candle Beacon (55px)' },
      { level: 1, cost: 220, radius: 85, reqLevel: 2, label: 'Kerosene Lantern (85px)' },
      { level: 2, cost: 560, radius: 120, reqLevel: 4, label: 'Halogen Lamp (120px)' },
      { level: 3, cost: 1400, radius: 165, reqLevel: 6, label: 'Phosphor Lamp (165px)' },
      { level: 4, cost: 3400, radius: 215, reqLevel: 9, label: 'Biolum Array (215px)' },
      { level: 5, cost: 8000, radius: 275, reqLevel: 13, label: 'Phosphor Floodlight (275px)' },
      { level: 6, cost: 18500, radius: 345, reqLevel: 17, label: 'Sunstone Core (345px)' },
      { level: 7, cost: 45000, radius: 425, reqLevel: 22, label: 'Solar Prism Flare (425px)' },
      { level: 8, cost: 105000, radius: 520, reqLevel: 28, label: 'Aura of Aurora (520px)' },
    ],
  },

  treasureSonar: {
    id: 'treasureSonar',
    name: 'Treasure Sonar',
    icon: '📡',
    description: 'Emits sonar pings and directional radar arrows pointing to sunken riches and titans.',
    tiers: [
      { level: 0, cost: 0, levelName: 'None', reqLevel: 0, label: 'Disabled' },
      { level: 1, cost: 350, levelName: 'Acoustic', reqLevel: 2, label: 'Acoustic Pings' },
      { level: 2, cost: 1400, levelName: 'Radar', reqLevel: 5, label: 'Directional Arrows' },
      { level: 3, cost: 5500, levelName: 'SonarPulse', reqLevel: 10, label: 'Wide Pulse Visualizer' },
      { level: 4, cost: 20000, levelName: 'MagnetSonar', reqLevel: 16, label: 'Magnetic Coin Pull' },
      { level: 5, cost: 78000, levelName: 'ApexOmniSonar', reqLevel: 24, label: 'Apex Omni-Sonar' },
    ],
  },

  fossilRadar: {
    id: 'fossilRadar',
    name: 'Paleo Fossil Scanner',
    icon: '🦖',
    description: 'Specialized geo-resonance scanner that boosts fossil discovery rates in deep seabed silt.',
    tiers: [
      { level: 0, cost: 0, fossilBonus: 1.0, reqLevel: 0, label: 'Uncalibrated (1.0x)' },
      { level: 1, cost: 480, fossilBonus: 1.25, reqLevel: 3, label: 'Resonance Tuner (+25% Fossils)' },
      { level: 2, cost: 1350, fossilBonus: 1.55, reqLevel: 6, label: 'Geo-Acoustic Radar (+55% Fossils)' },
      { level: 3, cost: 4000, fossilBonus: 1.95, reqLevel: 10, label: 'Sub-Bottom Profiler (+95% Fossils)' },
      { level: 4, cost: 12000, fossilBonus: 2.45, reqLevel: 15, label: 'Quantum Magnetometer (+145% Fossils)' },
      { level: 5, cost: 36000, fossilBonus: 3.10, reqLevel: 21, label: 'Prehistoric Seismic Array (+210% Fossils)' },
      { level: 6, cost: 100000, fossilBonus: 3.90, reqLevel: 28, label: 'Apex Fossil Illuminator (+290% Fossils)' },
    ],
  },

  lureLuck: {
    id: 'lureLuck',
    name: 'Lure Charm & Luck',
    icon: '✨',
    description: 'Gradually raises discovery of Rare, Epic, Legendary species and prized Golden Shinies.',
    tiers: [
      { level: 0, cost: 0, rareBoost: 1.0, shinyChance: 0.002, reqLevel: 0, label: 'Standard Bait (0.2% Shiny)' },
      { level: 1, cost: 260, rareBoost: 1.12, shinyChance: 0.004, reqLevel: 2, label: 'Silver Spinner (+12% Rare, 0.4% Shiny)' },
      { level: 2, cost: 680, rareBoost: 1.28, shinyChance: 0.006, reqLevel: 4, label: 'Glow Squid Lure (+28% Rare, 0.6% Shiny)' },
      { level: 3, cost: 1850, rareBoost: 1.48, shinyChance: 0.008, reqLevel: 7, label: 'Pearl Attractor (+48% Rare, 0.8% Shiny)' },
      { level: 4, cost: 4600, rareBoost: 1.72, shinyChance: 0.010, reqLevel: 11, label: 'Sirens Feather (+72% Rare, 1.0% Shiny)' },
      { level: 5, cost: 11500, rareBoost: 2.02, shinyChance: 0.012, reqLevel: 15, label: 'Gilded Minnow Lure (+102% Rare, 1.2% Shiny)' },
      { level: 6, cost: 28000, rareBoost: 2.38, shinyChance: 0.014, reqLevel: 20, label: 'Starlight Spinner (+138% Rare, 1.4% Shiny)' },
      { level: 7, cost: 65000, rareBoost: 2.82, shinyChance: 0.016, reqLevel: 26, label: 'Abyssal Angler Charm (+182% Rare, 1.6% Shiny)' },
      { level: 8, cost: 155000, rareBoost: 3.35, shinyChance: 0.020, reqLevel: 33, label: 'Heart of the Ocean (+235% Rare, 2.0% Shiny)' },
    ],
  },

  lineArmor: {
    id: 'lineArmor',
    name: 'Hook Shield / Line Armor',
    icon: '🛡️',
    description: 'Absorbs hazard impacts (mines, shocks, urchins) without losing hooked fish.',
    tiers: [
      { level: 0, cost: 0, shields: 0, reqLevel: 0, label: 'No Shield (0 Hits)' },
      { level: 1, cost: 240, shields: 1, reqLevel: 2, label: 'Padded Coating (1 Hit)' },
      { level: 2, cost: 700, shields: 2, reqLevel: 4, label: 'Reinforced Kevlar (2 Hits)' },
      { level: 3, cost: 1900, shields: 3, reqLevel: 7, label: 'Hardened Composite (3 Hits)' },
      { level: 4, cost: 5200, shields: 4, reqLevel: 11, label: 'Diamond Plated (4 Hits)' },
      { level: 5, cost: 14500, shields: 5, reqLevel: 16, label: 'Titanium Forcefield (5 Hits)' },
      { level: 6, cost: 40000, shields: 6, reqLevel: 22, label: 'Aegis Energy Shield (6 Hits)' },
      { level: 7, cost: 105000, shields: 8, reqLevel: 29, label: 'Chronos Ward (8 Hits)' },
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
