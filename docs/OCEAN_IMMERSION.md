# Ocean immersion

The rendering changes preserve the existing realm palettes, fish habitats, attack timings, collision geometry, rewards, and save format. No migration or account-data update is required.

- `OceanOptics` layers the surface lip, reflected light, boat wakes, hook crossings, weather light, depth veils, pressure lines, distant silhouettes, and Chrono Void ring. Weather intensity eases into storm chop. Thermoclines use the existing realm habitat boundaries and render over fish; the line and hook render afterward for readability.
- `CreatureRadiance` adds slow lure flashes, bounded eel ribbons, albino eyes and shadow rules, and water light. The native enhanced fish renderer records its real eye positions so albino overlays follow the anatomy and hooked pose. Original species objects stay unchanged.
- `VesselAtmosphere` adds evolving hull fittings and night lanterns behind companions and the angler. Existing vessel rigs and perches retain their coordinates.
- `HazardIntent` reads existing attack states: committed dash lanes, projectile arcs, pull and radiation rings, crab warning poses, and volcanic columns. Jelly trails drift within their existing collision radii. It does not create attacks or alter their timing or damage.
- Catch cards use static realm-colored artwork, a specimen scaled to the caught length, earned trait seals, legible measurements, and PNG export. Portrait cropping happens only when opening a card, using a separate specimen; the saved catch is never edited.

## Rendering limits

Lighting uses cached 128-pixel stamps with at most 24 cached colors, eight visible creature lights, and six nearby hazard highlights. Hook crossings keep six bursts for at most 1.9 seconds. Eel ribbons keep 12 samples for at most 1.15 seconds and clear on large position changes. Depth silhouettes and thermocline geometry use fixed counts and viewport culling. No game-loop pixel readback or new full-screen blur is used. Reduced motion freezes decorative oscillation and prevents new eel trails.

## Verification, December 11, 2026

`npm test`: 474 passed. Functions: 84 passed. Type checking and production build passed. `npm run test:immersion` exercises native albino rendering for 405 specimens (including legacy mutations), balanced canvas state, all 72 hull/tier combinations with companions and night lighting, and an exportable catch card without changing the saved traits.

Additional browser checks covered 126 boat/facing combinations, 432 collectible renders, immediate and ordinary reeling at desktop and phone sizes, catch/sell persistence and layout at six viewport sizes, cave travel at 1280/390/320 pixels, and aquarium creature rendering including reduced motion. Art was inspected across all seven realms, the surface and deep water, storm/Blood Moon/aurora/dawn light, thermoclines, caves, hazard cues, vessel tiers, and catch cards.

Local performance samples used Edge, DPR 1, a warm cache, no CPU throttling, and real populated worlds. Four 120-frame requestAnimationFrame samples at 1280x800 and 390x844 measured a 16.7 ms median and approximately 16.8 ms p95 frame interval; update-plus-render CPU p95 was 1.5-2.0 ms in the final sample, with no sampled interval over 34 ms. These are local laboratory results, not a guarantee for other hardware. The earlier 14-scene render-submission comparison had different entity populations, so it is not treated as an exact before/after speed comparison.
