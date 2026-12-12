# Mermaid Character Art Assets

This directory holds externally generated transparent WebP/PNG character illustrations rendered by `src/rendering/MermaidAssetRenderer.js` via `src/data/MermaidAssetManifest.js`.

## Replacing Artwork (Zero Gameplay Code Changes)

1. **Direct file replacement:** Drop a replacement transparent WebP (`640x384`, 5:3 horizontal pose facing right with head/torso on the right and tail trailing left) using any species filename below:
   - `realm_4_sunken_coral_mermaid.webp`
   - `realm_4_atlantean_royal_mermaid.webp`
   - `realm_4_gilded_pearl_mermaid.webp`
   - `roseveil_pearl_siren.webp`
   - `realm_7_starlight_void_mermaid.webp`
   - `realm_7_chrono_song_mermaid.webp`
   - `realm_7_celestial_nebula_mermaid.webp`
   - `chrono_void_mermaid.webp`
2. **Layered skeletal pack or sprite sheet override:** Register a config via `registerMermaidAsset(speciesId, config)` or `window.__STARLIGHT_MERMAID_ASSETS__[speciesId]` with:
   - `mode: 'mesh'` (single transparent PNG/WebP deformed by the 2D skeletal tail & independent flowing-hair mesh)
   - `mode: 'layered'` (`layers: { hairBack, tail, body, arms, hairFront, accessory }` each with `{ src, pivotX, pivotY, bone }`)
   - `mode: 'spritesheet'` (`spritesheet: { src, frames, cols, rows, fps, frameWidth, frameHeight }`)
