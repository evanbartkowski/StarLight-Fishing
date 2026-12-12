import { REALM_PROGRESSION } from './BalanceConfig.js';

export const REALM_ECOLOGY = {
  1: { fish: .9, hazards: .72, enemies: .58, treasure: .82, size: 1, value: REALM_PROGRESSION[1].ecologyValue, rarity: REALM_PROGRESSION[1].ecologyRarity, description: 'A calm, fish-rich coast with light hazards and occasional hidden keepsakes.' },
  2: { fish: 1.45, hazards: .85, enemies: 1.65, treasure: .70, size: .85, value: REALM_PROGRESSION[2].ecologyValue, rarity: REALM_PROGRESSION[2].ecologyRarity, description: 'Dense schools fill the glowing trench, but jellyfish blooms and lurking hunters crowd the currents.' },
  3: { fish: .8, hazards: 1.0, enemies: .88, treasure: 1.35, size: 1, value: REALM_PROGRESSION[3].ecologyValue, rarity: REALM_PROGRESSION[3].ecologyRarity, description: 'Sparse, unusual fish gather beneath meteor showers. Rare catches and celestial keepsakes reward patient captains.' },
  4: { fish: .55, hazards: 1.25, enemies: 1.08, treasure: 2.6, size: 1, value: REALM_PROGRESSION[4].ecologyValue, rarity: REALM_PROGRESSION[4].ecologyRarity, description: 'A treasure-rich drowned city: caches and relics lie among crowded ruins guarded by marine sentinels.' },
  5: { fish: .33, hazards: .78, enemies: .80, treasure: 1.05, size: 2.1, value: REALM_PROGRESSION[5].ecologyValue, rarity: REALM_PROGRESSION[5].ecologyRarity, description: 'Quiet expanses shelter a few enormous cloud-born fish. Every native catch is oversized and commands a premium.' },
  6: { fish: .85, hazards: 1.85, enemies: 1.55, treasure: 1.2, size: 1.2, value: REALM_PROGRESSION[6].ecologyValue, rarity: REALM_PROGRESSION[6].ecologyRarity, description: 'Packed volcanic obstacles and aggressive hunters make these hot currents an unforgiving fishing ground.' },
  7: { fish: .68, hazards: 1.35, enemies: 2.0, treasure: 1.35, size: 1.5, value: REALM_PROGRESSION[7].ecologyValue, rarity: REALM_PROGRESSION[7].ecologyRarity, description: 'Huge, rare catches drift through hostile waters where predators and ancient monsters dominate the depths.' },
};
