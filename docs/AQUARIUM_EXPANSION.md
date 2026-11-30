# Aquarium expansion

This update keeps the restored start screen and direct first-play flow. Existing aquarium residents, purchases, backgrounds, layouts and saves retain their identifiers and migration paths.

- Common and uncommon seahorses use a 0.86 visual scale. The aquarium's large-fish scale cap receives the same adjustment, so oversized ordinary seahorses shrink there too. Weight, value, rarity, rare/legendary creatures and swimming behavior are preserved.
- The owner header says **Aquarium** and uses the main game's Outfit typeface and dark HUD pills for Residents, Prestige, Gold and Gems. The old maximum-tier slogan is removed. Upgrade hides immediately at tier six, including after a purchase.
- The captain picker reads the existing public level leaderboard, returns up to 100 unique names, caches the read, and never publishes a score or syncs a private save. It supports filtering, mouse/touch selection, arrows/Enter/Escape, any manually typed name or aquarium link, and a useful offline fallback.
- Fullscreen operates on the whole aquarium, including its controls. It supports the standard and prefixed WebKit element APIs, a toggle button, and the F key. Escape first leaves fullscreen. A denied or unavailable request leaves the aquarium usable and displays a message.
- Eight original illustrated environments form a compact WebP atlas. The background collection expands from 28 to 36 choices with individually authored framing, lighting, landmarks and color treatments. The same renderer paints shop previews and the water scene; image loading failure retains the vector fallback. The atlas loads when the aquarium opens and is included in the offline pack.
- Ten new purchasable decorations: Pearl-shell bubbler, Little lava volcano, Starlight visitor UFO, Starlight rocket ship, Orbiting constellation, Yellow submarine, Crescent moon lantern, Jellybell lamp, Clockwork diving bell and the comet garden. Their bubbles, eruptions, tractor beam, ion flame, orbiting stars and drifting lights are continuous cosmetic effects. Tapping a decoration strengthens its animation briefly. They do not manufacture currency or change catch mechanics.
- Successful purchases, background/music selections, upgrades, placements, collections, renames and saved layouts show clearer notifications. Purchases and major actions also produce a brief water effect and floating label. Notifications allow click-through and have a dismiss button; failures never receive a success effect. Reduced-motion mode freezes decorative motion and removes popup animation.
- Gold, Gems, pearls, treasure chests and wrapped gifts each have a separate illustrated reward design, highlights and a soft halo. Touch pickup areas remain usable on narrow screens.

The new items live in the shared client/server catalog. The affected backend handler is `aquariumAction` (sanctuary transactions, visits and publishing). Deploy its additive catalog update before Hosting so newly visible shop items are already recognized by the server. Other payment and account handlers do not need deployment for this change. Prices, unlock checks, copy limits, balances, atomic actions and receipt replay remain server-owned.

## Artwork provenance and checks

`public/art/aquarium/vistas-v1.webp` derives from one image generated with the built-in image generation tool on November 29, 2026. The brief requested eight original underwater fantasy habitats in a precise 2-column/4-row grid, without text, UI or creatures. The native generated image is 1254 × 1254; the optimized project atlas is normalized to 2048 × 2048 and is approximately 928 KB. Normalization does not imply additional source detail. The atlas has eight equal cells; rendering uses an inset crop to avoid bleeding neighboring cells. No supplied reference photograph is redistributed in it.

The new decoration and gift artwork is original procedural Canvas code. Existing creature art remains shared by the fishing world, collection previews and aquarium. Technical verification uses the browser's image decoder and native Canvas pixel output, including 36 distinct background renders, all ten animated effects at multiple times, five gift designs, nonblank output and Canvas-state restoration. Desktop and narrow-phone in-engine screenshots are stored in ignored `.qa/` artifacts.

## Verification commands

Start `npm run dev` and set `GAME_TEST_URL` if it uses a port other than 5173.

- `npm test`
- `npm --prefix functions test`
- `npm run typecheck`
- `npm run test:aquarium:expansion`
- `npm run test:sanctuary`
- `npm run test:seahorses`
- `npm run test:offline` against the built Hosting emulator, with `OFFLINE_TEST_URL` set.
- `npm run build`

Browser fixtures use temporary guest storage or stubbed account APIs. They do not alter real player saves. Production checks should verify actual public captain suggestions, deployed asset hashes and the service worker, HUD/fullscreen behavior, and offline guest playback. A live paid-currency purchase is not needed for this verification.

## Publication and observed results

The updated `aquariumAction` function deployed successfully in `us-central1`. Hosting version `b7dc6a866c38d4d7` serves offline release `3072848ff0318900`.

- All 262 game unit tests and 28 backend tests pass; typecheck, build and branded-icon checks pass.
- The full aquarium regression suite passes: three viewport sizes, atomic two-tab collections, account transaction recovery, saved layouts, 45 residents and 72 placements, navigation, feeding, all eight music tracks, and audio isolation.
- The expansion browser checks pass at 1280, 390 and 320 px, including real element fullscreen, Escape, search/selection from 100 fixture captains, purchase feedback and backgrounds. Separate checks cover a denied fullscreen request, manual names without suggestions, and immediate Upgrade removal after reaching tier six.
- Short viewport checks pass at 844 × 390 and 320 × 568, with header, panel and dock separated.
- Original fishing-game smoke checks pass at desktop and phone sizes: casting, reeling, shop, inventory, aquarium, Almanac and catch-image export. The creature family passes 204 poses per viewport, both directions and shiny variants, reduced motion and aquarium/discovery rendering.
- Offline lifecycle/update/game checks pass, including save retention, cold start, casting and reeling. Actual production offline aquarium checks additionally decode the entire 2048 × 2048 scenery atlas, open all 36 background choices, change scenery through a durable guest transaction, and show no JavaScript exceptions.
- Live checks match built JS/CSS, the worker and atlas bytes exactly. The live public leaderboard returned **21 available ranked captains** at verification; the picker displays those real entries and supports up to 100. Keyboard selection, the HUD, max tier, fullscreen, all 77 catalog decorations, all 36 backgrounds, guest purchase feedback and the restored start screen pass on 1280 and 390 px layouts.

The live captain read and guest checks perform no paid account purchases and change no existing player records. Final transient logs and screenshots are under ignored `.qa/aquarium-*` paths.
