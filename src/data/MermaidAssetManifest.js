// External Asset & Skeletal/Mesh Rig Manifest for Mermaid Character Rendering.
// Artists can replace any WebP/PNG under public/assets/mermaids/ or register layered / spritesheet packs
// via registerMermaidAsset() or globalThis.__STARLIGHT_MERMAID_ASSETS__ without modifying gameplay code.

const defaultRig = (overrides = {}) => Object.freeze({
  tailEndU: 0.58,
  hairRegion: Object.freeze({ u0: 0.28, u1: 0.72, vSplit: 0.43 }),
  tailAmp: 6.4,
  flukeAmp: 9.2,
  hairAmp: 4.8,
  torsoBob: 2.0,
  torsoPitch: 0.052,
  waveSpeed: 1.85,
  hairSpeed: 1.42,
  slices: 28,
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
    { tailEndU: 0.58, hairRegion: { u0: 0.36, u1: 0.73, vSplit: 0.42 }, tailAmp: 6.2, flukeAmp: 8.8, hairAmp: 4.6, waveSpeed: 1.82 },
    { baseHairHex: '#1fe3c8', baseTailHex: '#1f8b9b', auraTint: '#5eead4' },
  ),
  realm_4_atlantean_royal_mermaid: meshAsset(
    'realm_4_atlantean_royal_mermaid',
    { tailEndU: 0.57, hairRegion: { u0: 0.34, u1: 0.72, vSplit: 0.42 }, tailAmp: 6.6, flukeAmp: 9.4, hairAmp: 5.0, waveSpeed: 1.78 },
    { baseHairHex: '#f59e0b', baseTailHex: '#1d9470', auraTint: '#f9a8d4' },
  ),
  realm_4_gilded_pearl_mermaid: meshAsset(
    'realm_4_gilded_pearl_mermaid',
    { tailEndU: 0.57, hairRegion: { u0: 0.36, u1: 0.73, vSplit: 0.42 }, tailAmp: 6.2, flukeAmp: 8.8, hairAmp: 4.6, waveSpeed: 1.86 },
    { baseHairHex: '#7c4632', baseTailHex: '#17966d', auraTint: '#6ee7b7' },
  ),
  roseveil_pearl_siren: meshAsset(
    'roseveil_pearl_siren',
    { tailEndU: 0.58, hairRegion: { u0: 0.30, u1: 0.74, vSplit: 0.44 }, tailAmp: 6.8, flukeAmp: 9.6, hairAmp: 5.3, waveSpeed: 1.72 },
    { baseHairHex: '#ff3b7f', baseTailHex: '#f6d59a', auraTint: '#fda4af', drawWidth: 136, drawHeight: 81 },
  ),
  realm_7_starlight_void_mermaid: meshAsset(
    'realm_7_starlight_void_mermaid',
    { tailEndU: 0.57, hairRegion: { u0: 0.36, u1: 0.73, vSplit: 0.42 }, tailAmp: 6.4, flukeAmp: 9.0, hairAmp: 4.9, waveSpeed: 1.76 },
    { baseHairHex: '#a855f7', baseTailHex: '#5e64c4', auraTint: '#c4b5fd' },
  ),
  realm_7_chrono_song_mermaid: meshAsset(
    'realm_7_chrono_song_mermaid',
    { tailEndU: 0.58, hairRegion: { u0: 0.30, u1: 0.72, vSplit: 0.44 }, tailAmp: 6.6, flukeAmp: 9.4, hairAmp: 5.1, waveSpeed: 1.80 },
    { baseHairHex: '#ff4d9e', baseTailHex: '#2f97c4', auraTint: '#7dd3fc' },
  ),
  realm_7_celestial_nebula_mermaid: meshAsset(
    'realm_7_celestial_nebula_mermaid',
    { tailEndU: 0.56, hairRegion: { u0: 0.28, u1: 0.72, vSplit: 0.44 }, tailAmp: 6.6, flukeAmp: 9.4, hairAmp: 5.2, waveSpeed: 1.70 },
    { baseHairHex: '#1e293b', baseTailHex: '#3b4ca8', auraTint: '#a5b4fc', drawWidth: 134, drawHeight: 81 },
  ),
  chrono_void_mermaid: meshAsset(
    'chrono_void_mermaid',
    { tailEndU: 0.57, hairRegion: { u0: 0.28, u1: 0.72, vSplit: 0.44 }, tailAmp: 6.8, flukeAmp: 9.6, hairAmp: 5.3, waveSpeed: 1.74 },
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
