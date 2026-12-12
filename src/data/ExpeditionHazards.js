export const EXPEDITION_HAZARDS = [
  { id: 'human_diver', name: 'Scuba Diver', seas: [4], naturalKind: 'diver', expedition: true, minDepth: 120, maxDepth: 950, damage: 1, knockback: 30, radius: 22, color: '#38bdf8', glow: '#fde047', moveSpeed: 32 },
  { id: 'deep_submarine', name: 'Survey Submarine', seas: [1, 2, 3, 4, 7], naturalKind: 'submarine', expedition: true, minDepth: 1350, maxDepth: 4000, damage: 2, knockback: 75, radius: 100, color: '#334155', glow: '#38bdf8', moveSpeed: 16 },
  { id: 'falling_starglass', name: 'Falling Starglass Shard', seas: [5, 7], naturalKind: 'starglass', motion: 'falling', minDepth: 220, maxDepth: 3000, damage: 2, knockback: 54, radius: 26, color: '#a5b4fc', glow: '#c084fc' },
  { id: 'falling_stalactite', name: 'Falling Obsidian Stalactite', seas: [2, 4], naturalKind: 'stalactite', motion: 'falling', minDepth: 240, maxDepth: 3000, damage: 2, knockback: 56, radius: 28, color: '#64748b', glow: '#fb923c' },
  { id: 'automated_probe', name: 'Automated Abyss Probe', seas: [4, 6, 7], naturalKind: 'probe', motion: 'probe', minDepth: 240, maxDepth: 3000, damage: 1, knockback: 45, radius: 28, color: '#eab308', glow: '#f43f5e' },
];
