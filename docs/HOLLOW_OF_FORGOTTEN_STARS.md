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
- The five main chambers are always connected. Optional passages require observation:
  mineral echoes, a movable statue, a fissure, a spirit guide, recovered keepsakes,
  or a rare celestial alignment. Closed secrets never block the main route.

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
