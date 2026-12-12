// Unified Mermaid rendering entry point backed by the external asset-based character renderer.
// Preserves drawMermaid() and mermaidPose() contracts across OceanWorld, Aquarium/Sanctuary, CatchCard, and Almanac.
export {
  mermaidPose,
  preloadMermaidAssets,
  isMermaidAssetReady,
  onMermaidAssetLoaded,
  setMermaidAssetImage,
} from './MermaidAssetRenderer.js';
export {
  registerMermaidAsset,
  getMermaidAssetConfig,
  MERMAID_ASSET_MANIFEST,
} from '../data/MermaidAssetManifest.js';

import { drawAssetMermaid } from './MermaidAssetRenderer.js';

export function drawMermaid(c, s, t = 0, fish = null) {
  return drawAssetMermaid(c, s, t, fish);
}
