# Ocean Sanctuary

The existing single personal aquarium is now a fullscreen, upgradeable sanctuary. Open the aquarium HUD button or its journal entry. Sailing, aquarium entry and aquarium exit share a pearl-bubble transition with illustrated sea charms. Existing displayed inventory IDs, tank tiers, unlocked themes and paid decoration styles migrate in place; banked legacy visitor tips become one collectible gold gift.

- 67 original Canvas decorations, including 10 activity/milestone gifts; 28 layered backgrounds across the seven realm collections.
- Six gold expansions preserve the layout and grow fish capacity from 4 to 45 and decoration capacity from 8 to 72. Architecture, borders and lighting evolve with the tier.
- Four foods, individual fullness/happiness, same-species adult breeding, reserved nursery capacity, slow growth, safe neglect and six hereditary color genes. Names, parents and generation persist. Aquarium-born resale is capped at 2–250 gold and never gets a mutation price multiplier.
- Editor supports pointer/touch drops from inventory and storage, resident placement, keyboard arrows, size, flip, four layers, storage, 50-step undo/redo, explicit save and cancel. Economy changes are outside layout history.
- Happy adults produce a bounded queue of up to twelve physical gifts. Pearls and tiny treasures convert to gold. Legendary/mythical Gem chance is 0.04% per eligible ten-minute epoch, with a global 72-hour cooldown and one-Gem UTC-day limit. Gold generation is capped at 600/day and offline advancement at 24 hours.
- Visitors use the same renderer and see actual backgrounds, architecture, layouts, fish, growing babies and genes. Captain likes persist once per host; visits count once per captain per UTC day. Visitor feeding is limited to once per host and three hosts per UTC day. Existing three-per-day gold-to-host-Gem tips remain available.
- Six achievements integrate with the existing trophy system. Gifts also unlock from Moonlit Koi fishing, five crate openings, ten NPC quests and sanctuary milestones. Photo mode hides the interface and downloads the actual tank as PNG.

## Authority and persistence

`functions/shared/SanctuaryCatalog.js` and `SanctuaryModel.js` are shared by the browser and backend. `AquariumSpecies.js` is generated from the game's canonical catch rosters (334 species); run `npm run sanctuary:catalog` after changing those rosters.

Registered account actions run through `aquariumAction` using `functions/sanctuary.js`. A Firestore transaction checks the synchronized save revision, ignores posted reward/state/price/time data, uses a private HMAC seed and server clock, validates stock, capacity, ownership and placement bounds, debits earned then purchased Gems, and writes save, private state, receipt and public exhibit together. Durable request IDs recover uncertain responses without double charging. Visitors cannot address another captain's owner actions. The rules deny direct client access to private state, receipts, visitor markers and feeding limits.

The owner cache lives in the existing save's `aquarium.sanctuary`. The authoritative account record lives at `aquariumSanctuaries/{uid}`. `publicAquarium` explicitly projects display fields and never exposes food stocks, rewards, pair attempts, purchased inventory, prices or seeds. The canonical-account resolver continues to recover legacy leaderboard IDs. Existing live accounts require deployment of the changed Functions along with Hosting before this feature can run in production.

Guest saves stay browser-local and isolated from captain saves. Web Locks (or serialized IndexedDB transactions) prevent simultaneous local collections from paying twice. Guests never generate aquarium Gems. An available server clock permits offline gold settlement; otherwise rewards use elapsed monotonic session time, so refreshes and wall-clock changes do not manufacture reward epochs. Fish care and growth still persist. Registered account economy changes require a cloud connection; an unavailable account opens its cached view until reconnection.

The scene caches the background, runs at 30 frames per second, bounds food/particles/rewards, and stops completely on close. One-shot nursery/reward deadlines and foreground-resume settlement replace Firebase polling. The surrounding fishing simulation and controls are suspended while the aquarium is open. Eight supplied music tracks have a free starter and seven permanent Gem unlocks, with equal-power crossfades and the existing music volume and mute settings. Ocean music pauses inside and resumes on exit; a quiet water bed accompanies the selected track. Audio provenance and hashes are in `assets/aquarium-music.json`. Four illustrated food packets scatter matching morsels, accumulate rather than replace particles, and use an immediate stock reservation and serialized, idempotent batches of up to twelve meals; there is no owner feeding cooldown.

Flowing currents, reflective air streams, animated ripples, seabed caustics and textured rocks enrich the cached scenery. The ending uses original SVG crest, medals and navigation art. Reduced motion removes entrance motion and ambient fish wandering.

## Checks

- `npm test`, `node --test functions/tests/*.test.js`, `npm run typecheck`, `npm run build`
- `npm run test:sanctuary` — model, editor, art, owner/visitor flows at 1280/390/320, touch placement, exact prices, feeding, names, expansions, backgrounds, photos, reload, cross-tab collection, account wallet and lost-response recovery.
- `npm run test:sanctuary:rules` — isolated Firestore emulator privacy rules plus real concurrent account purchase/collection transactions (requires Java 21).
- `node tests/sanctuary-visuals.mjs` — full 45-resident, 72-decoration scenes, all six baby genes and family inspector, native render timing and visual galleries.

Additional aquarium, mermaid, crew, catch-restoration, ocean artwork and browser smoke regressions remain in their existing test commands. Browser tests default to a local Vite server at 127.0.0.1:5173. Test fixtures use disposable browser contexts and the demo Firestore emulator, never production saves.
