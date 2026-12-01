# The Hollow of Forgotten Stars

A rare expedition in Sunlit Shoals. Each completed cast closes its discovery roll;
refreshing keeps the current roll, seed, layout, claims, timers, and position.
Nothing announces a spawn. A side-wall opening, mineral light, and small cave fish
invite a closer look. Near the opening, use E or the touch button to follow it.

## Exploring

- WASD / arrows guide the hook in two dimensions. Click or drag to choose a path.
- E / Space touches a nearby discovery. Touch users have the same contextual button.
- R / Escape / Recall follows a navigable line back to the ocean, then reels up.
- Field notes contain the expedition's discovered map, persistent collections,
  recovered keepsakes, creature art and lore. They remain accessible from the Journal.
- `/cave` in Fleet Radio guarantees the current expedition's entrance in Sunlit
  Shoals. Cast normally and follow the wall light. Repeating it keeps the same
  expedition and claimed rewards. Other realms cannot spawn a Hollow.
- `/lv30` raises a lower-level captain to level 30 and adds 1,000,000 Gold, alongside
  normal earned achievements. Captains already above 30 retain their level and XP.
- The five main chambers are always connected. Optional passages require observation:
  mineral echoes, a movable statue, a fissure, a spirit guide, recovered keepsakes,
  or a rare celestial alignment. Closed secrets never block the main route.

## Living chambers

Ribbon ferns retract on contact. Anemones hold the hook for 1.6 seconds before
releasing it, with a nine-second recovery; recall always escapes. Touching a
starlily emits seven seconds of spores that draw nearby small fish into its glow.
Bubble vents charge before a visible upward burst every nine seconds. Their seeded
positions reserve a clear rising column, letting the hook ride them toward upper
passages. Sandfalls pull gently downward, while stronger directional currents
reward careful steering and the currentfinding reel.

Giant clams open and close over twelve seconds. Approach and press E or use the
touch action when the valves open wide. Seeded rewards include pearls, gemstones,
and occasional rare keepsakes; storage limits and durable claim IDs prevent a
second claim after refresh. Wall cracks hide small cave life and recoverable
treasure. Anchored jellyfish, nestkeeper crabs, snapjaw plants and wall dwellers
telegraph before briefly slowing the line. Crabs guard nearby eggs when present,
otherwise a treasure nest.

Each native species has an ecological role: predators pursue smaller fish, nest
guards patrol valuables, camouflage breaks on approach, sediment dwellers surface
elsewhere, curious fish follow, and hurried approaches drive timid fish to cracks.
Shrimp seek larger hosts; wispfish paint misleading copies; hoarders physically
carry loose glints to their nests. Some rare anglers disguise themselves as loose
amethysts. Approximately 1.8% of expeditions contain an immense ancient watcher
that awakens and turns toward the nearby hook. Fish intent, collision, and cached
path following remain separate; unseen or buried fish cannot be caught.

## Content

21 cave-only species use original native Canvas artwork shared by fishing, catch
cards and the aquarium. Six recurring environmental events introduce extra seeded
fish populations, lighting and crystal/current changes. The Hollow includes five
keepsakes, eight achievements, six optional equipment lines, crystal deposits,
treasure, poems, a daily wishing well, a hermit crab merchant, a peaceful distant
guardian, prehistoric remains, reactive mushrooms, and a mirror of future seas.

The celestial chamber appears in approximately 3% of cave layouts. The First Fallen
Star is independently permitted in approximately 3.5%. Eggs appear in approximately
24%; an egg reserves an available aquarium nursery place and hatches in five minutes.
Earned crystal scenery, a cave background, the memory shrine, merchant decorations,
and a lantern for the boat connect exploration with existing collections.

## Ownership and balance

`functions/shared/HollowCatalog.js` owns content. `HollowModel.js` owns deterministic
generation and additive save migration. `src/systems/HollowController.js` owns runtime
input, geometry, claims and interactions. `HollowRenderer.js` caches rock artwork and
draws the living layers; `HollowCreatureArtwork.js` owns creature silhouettes.
`HollowAudio.js` provides an original procedural score through existing volume/mute
settings. No reference pictures or downloaded third-party artwork are shipped.

`HollowEcosystem.js` owns deterministic habitats, timed contact effects and fish
intent. `HollowLifeArtwork.js` draws their current states with native Canvas paths.
The controller applies those intents through its existing water/gate collision
checks, bounded path queries, inventory mutations and expedition save lifecycle.
`main.js` connects the local `/cave` command to `spawnEntrance()`; commands return
local UI feedback without publishing to Fleet Radio.

The live commands are deliberately unlimited for everyone. Forced entrances reuse
the existing expedition and terrain cache. They do not reset its reward claims.
Reward handlers enforce storage and one-time claims; a full tackle box preserves
the merchant's unique lantern, Gold and fragments until there is room.

The discovery chance starts at 10%, increasing quietly after six misses, capped at
32%. Entrance depths favor deeper water and stay within the first sea's 45m range
and current tackle. The default tackle can explore the main route. Fish use the
existing hook and inventory capacities; treasures respect available storage. Crystal
regrowth uses active exploration time and seeded harvest indices. Each expedition
has a two-gem ceiling. Wishes are limited to one per UTC day. Claim records and
earned inventory are written together through the existing atomic save mutation.

## Validation

`node --test tests/hollow-model.test.js` covers a 200-seed layout sweep, closed-gate
connectivity, deterministic generation, discovery probability and depth distribution,
reload/claim stability, daily offerings, aquarium egg hatch idempotency, earned
background ownership, and client/server equipment parity. Normal realm rosters and
starting shop recommendations retain their existing behavior. Browser verification
uses temporary isolated guest saves; it must cover movement, every main chamber,
recall, reload, claims, puzzles, aquarium rewards, and narrow-screen controls.

`npm run test:hollow` runs the model, ecology and local-command checks plus desktop
and phone browser coverage for command submission, keyboard movement, contact
effects, vent lift, clam timing, claim reload, all five chamber routes, earlier
keepsakes/puzzle/merchant/mirror content, field notes and recall. The Vite development
server must be running on port 5173 (or set `GAME_TEST_URL`). Runtime dt is in
milliseconds at `HollowController.update()` and seconds inside the ecosystem.

The release audit also covers rapid repeat claims, harvest cooldowns, repeated
stowing, held hooks in currents, full storage and terrain reuse. Set `HOLLOW_PROFILE`
to an output JSON path when running `node tests/hollow-release.mjs` for three
warmed-up CPU update/render submission samples at desktop and phone viewport sizes.
Those measurements use this machine's headless browser, not physical-phone GPU FPS.

`npm run test:hollow:published` uses only DOM controls and isolated guest storage
against the minified build. Start Vite preview on port 5180 or set
`PUBLISHED_TEST_URL` to the live host. It checks both unlimited commands, a resumed
cave, clam claims across reload, field notes and actual recall without importing
development modules into the page or writing to remote accounts.

The release also refreshes the Functions dependency lock and overrides transitive
`rimraf` to `^6.1.4`, compatible with the configured Node 22 runtime. Older Google
client tooling otherwise retains vulnerable Glob/Minimatch packages despite a
normal audit fix. This removes that chain, while the refreshed lock picks up the
patched Windows `cross-spawn`. Recheck `npm audit --omit=dev` in both package roots
and run the Functions tests and export-load check before backend publication.
