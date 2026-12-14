// External Asset & Skeletal/Mesh Rig Manifest for Mermaid Character Rendering.
// Artists can replace any WebP/PNG under public/assets/mermaids/ or register layered / spritesheet packs
// via registerMermaidAsset() or globalThis.__STARLIGHT_MERMAID_ASSETS__ without modifying gameplay code.

const defaultRig = (overrides = {}) => Object.freeze({
  tailEndU: 0.56,
  headStartU: 0.61,
  headEndU: 0.80,
  hairRegion: Object.freeze({ u0: 0.36, u1: 0.61, vSplit: 0.44 }),
  tailAmp: 4.5,
  flukeAmp: 7.8,
  hairAmp: 3.4,
  clothAmp: 1.4,
  armAmp: 2.3,
  torsoBob: 1.35,
  torsoPitch: 0.022,
  waveSpeed: 1.55,
  hairSpeed: 1.10,
  armSpeed: 1.15,
  slices: 26,
  ...overrides,
});

const meshAsset = (id, rig = {}, extra = {}) => ({
  id,
  mode: 'mesh',
  src: `/assets/mermaids/${id}.webp`,
  width: 640,
  height: 384,
  // Target logical draw footprint inside the 148x92 mermaid local coordinate frame (leaves safe headroom for tail & hair undulation)
  drawWidth: extra.drawWidth || 134,
  drawHeight: extra.drawHeight || 80,
  offsetX: extra.offsetX || 0,
  offsetY: extra.offsetY || 0,
  baseHairHex: extra.baseHairHex || null,
  baseTailHex: extra.baseTailHex || null,
  auraTint: extra.auraTint || '#93c5fd',
  rig: defaultRig(rig),
});

export const MERMAID_ASSET_MANIFEST = {
  realm_4_sunken_coral_mermaid: meshAsset(
    'realm_4_sunken_coral_mermaid',
    { tailEndU: 0.56, headStartU: 0.61, headEndU: 0.80, hairRegion: { u0: 0.37, u1: 0.61, vSplit: 0.44 }, tailAmp: 4.4, flukeAmp: 7.6, hairAmp: 3.3, waveSpeed: 1.52 },
    { baseHairHex: '#1fe3c8', baseTailHex: '#1f8b9b', auraTint: '#5eead4' },
  ),
  realm_4_atlantean_royal_mermaid: meshAsset(
    'realm_4_atlantean_royal_mermaid',
    { tailEndU: 0.55, headStartU: 0.61, headEndU: 0.80, hairRegion: { u0: 0.35, u1: 0.61, vSplit: 0.44 }, tailAmp: 4.6, flukeAmp: 8.0, hairAmp: 3.6, waveSpeed: 1.48 },
    { baseHairHex: '#f59e0b', baseTailHex: '#1d9470', auraTint: '#f9a8d4' },
  ),
  realm_4_gilded_pearl_mermaid: meshAsset(
    'realm_4_gilded_pearl_mermaid',
    { tailEndU: 0.55, headStartU: 0.61, headEndU: 0.80, hairRegion: { u0: 0.37, u1: 0.61, vSplit: 0.44 }, tailAmp: 4.4, flukeAmp: 7.6, hairAmp: 3.3, waveSpeed: 1.55 },
    { baseHairHex: '#7c4632', baseTailHex: '#17966d', auraTint: '#6ee7b7' },
  ),
  roseveil_pearl_siren: meshAsset(
    'roseveil_pearl_siren',
    { tailEndU: 0.56, headStartU: 0.61, headEndU: 0.80, hairRegion: { u0: 0.34, u1: 0.61, vSplit: 0.45 }, tailAmp: 4.8, flukeAmp: 8.2, hairAmp: 3.8, waveSpeed: 1.42 },
    { baseHairHex: '#ff3b7f', baseTailHex: '#f6d59a', auraTint: '#fda4af', drawWidth: 136, drawHeight: 81 },
  ),
  realm_7_starlight_void_mermaid: meshAsset(
    'realm_7_starlight_void_mermaid',
    { tailEndU: 0.55, headStartU: 0.61, headEndU: 0.80, hairRegion: { u0: 0.36, u1: 0.61, vSplit: 0.44 }, tailAmp: 4.5, flukeAmp: 7.8, hairAmp: 3.5, waveSpeed: 1.46 },
    { baseHairHex: '#a855f7', baseTailHex: '#5e64c4', auraTint: '#c4b5fd' },
  ),
  realm_7_chrono_song_mermaid: meshAsset(
    'realm_7_chrono_song_mermaid',
    { tailEndU: 0.56, headStartU: 0.61, headEndU: 0.80, hairRegion: { u0: 0.34, u1: 0.61, vSplit: 0.45 }, tailAmp: 4.7, flukeAmp: 8.0, hairAmp: 3.7, waveSpeed: 1.50 },
    { baseHairHex: '#ff4d9e', baseTailHex: '#2f97c4', auraTint: '#7dd3fc' },
  ),
  realm_7_celestial_nebula_mermaid: meshAsset(
    'realm_7_celestial_nebula_mermaid',
    { tailEndU: 0.55, headStartU: 0.61, headEndU: 0.80, hairRegion: { u0: 0.34, u1: 0.61, vSplit: 0.45 }, tailAmp: 4.7, flukeAmp: 8.0, hairAmp: 3.7, waveSpeed: 1.42 },
    { baseHairHex: '#1e293b', baseTailHex: '#3b4ca8', auraTint: '#a5b4fc', drawWidth: 134, drawHeight: 81 },
  ),
  chrono_void_mermaid: meshAsset(
    'chrono_void_mermaid',
    { tailEndU: 0.56, headStartU: 0.61, headEndU: 0.80, hairRegion: { u0: 0.34, u1: 0.61, vSplit: 0.45 }, tailAmp: 4.8, flukeAmp: 8.2, hairAmp: 3.8, waveSpeed: 1.44 },
    { baseHairHex: '#e879f9', baseTailHex: '#5084d4', auraTint: '#e879f9', drawWidth: 136, drawHeight: 81 },
  ),
};

const runtimeOverrides = new Map();

/**
 * Allows replacing or extending any mermaid species asset at runtime with custom PNG/WebP artwork,
 * multi-layer skeletal packs (`mode: 'layered'`), or animated sprite sheets (`mode: 'spritesheet'`),
 * without modifying gameplay code.
 */
export function registerMermaidAsset(speciesId, config) {
  if (!speciesId || !config || typeof config !== 'object') return false;
  runtimeOverrides.set(speciesId, {
    ...MERMAID_ASSET_MANIFEST[speciesId],
    ...config,
    id: speciesId,
    rig: defaultRig({ ...(MERMAID_ASSET_MANIFEST[speciesId]?.rig || {}), ...(config.rig || {}) }),
  });
  return true;
}

export function getMermaidAssetConfig(speciesId) {
  const globalOverride = globalThis.__STARLIGHT_MERMAID_ASSETS__?.[speciesId];
  if (globalOverride && typeof globalOverride === 'object') {
    const base = MERMAID_ASSET_MANIFEST[speciesId] || MERMAID_ASSET_MANIFEST.realm_4_sunken_coral_mermaid;
    return {
      ...base,
      ...globalOverride,
      id: speciesId,
      rig: defaultRig({ ...(base?.rig || {}), ...(globalOverride.rig || {}) }),
    };
  }
  if (runtimeOverrides.has(speciesId)) return runtimeOverrides.get(speciesId);
  return MERMAID_ASSET_MANIFEST[speciesId] || MERMAID_ASSET_MANIFEST.realm_4_sunken_coral_mermaid;
}

export function listMermaidAssetIds() {
  return [...new Set([...Object.keys(MERMAID_ASSET_MANIFEST), ...runtimeOverrides.keys()])];
}
