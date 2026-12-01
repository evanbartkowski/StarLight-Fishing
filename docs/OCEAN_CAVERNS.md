# Caverns in the ocean map

Caverns are wide geological sections of Sunlit Shoals. The normal hook, line,
camera, depth meter and catch basket continue through them. There is no entrance
button, alternate map, cave HUD, manual vertical steering or recall mode. Click,
Space and the usual Reel Up button retrieve through the same ocean.

After the introductory casts, a new Shoals map has an 18% cavern chance. Caverns
can also be created with `/cave` in Fleet Radio while in Sunlit Shoals. The command
uses the normal map and line; repeated commands reuse its remaining catches.
Map repopulation chooses a fresh seeded layout. Lines from 60m to 3,000m are
supported; cavern depth stays inside the equipped line, with large formations
capped at 420m. A short starting line gets a smaller cave.

The four geological themes are Opal Tide Cavern, Amber Cathedral, Rootwater
Gallery and Blue Basalt Hall. Seeded shapes vary their wall contours, alcoves,
mineral fans, fossil ribs, sandfalls, roots, arch shadows, bubble seeps and pearl
shelves. Every sampled cross-section retains at least 69% of the screen as open
water. Banks guide the hook horizontally and never stop its vertical movement.

Ten new cave-native catches have bespoke Canvas artwork: Lantern Darter, Opal
Glass Tetra, Copperveil Loach, Cathedral Glass Shrimp, Moonpetal Mothfin, Mineral
Ribbon Eel, Blue Velvet Ray, Amber-Eyed Coelacanth, Prism Mantle Cuttlefish and
Crownstone Nautilus. Rarity and storage use the normal catch system. Cave fish
remain between the banks and do not enter ordinary realm spawn pools. Their
canonical aquarium records are generated alongside the rest of the fish catalog.

Five native plants have individual silhouettes: Silver Lace Fern, Pearl Bell
Fungus, Velvet Ribbon Anemone, Moonseed Spore Orchid and Opal Glass Reeds. Touch
retracts their growth; orchid spores attract nearby cave fish. None stops descent.
Population counts are bounded to 14 fish, 18 plants, 16 formations and four treasures.

The former Hollow controller, map generation, expedition UI, gear offers and
music are removed. Legacy catches, aquarium eggs and owned decorations remain
save-compatible. Legacy expedition positions are discarded on load. The remaining
Hollow catalog/art files support those already-owned items.

`CavernModel.js` generates plain seeded data and water boundaries.
`CavernSystem.js` populates normal ocean entity lists and updates their habitat.
`CavernArtwork.js`, `CavernCreatureArtwork.js` and `CavernFlora.js` draw the new art.
`main.js` keeps its normal fishing update/render flow and applies bank constraints
after `Hook.update()`; the normal line capacity and depth limits still apply.

Run `npm run test:caverns` with Vite on port 5173. It includes a 450-layout sweep
across phone and desktop widths, command behavior, legacy migration and browser
checks of continuous descent/exit, steering, flora contact, hook catches, Space
retrieval, normal inventory recording and reload. `npm run sanctuary:catalog:check`
checks client/server species parity.

`npm run test:caverns:release` checks the minified release on preview port 5180
(or `GAME_TEST_URL`). It checks the new map command, migrates an old expedition
save and verifies a normal cast through the created cavern, on desktop
and phone widths. The fixture uses isolated guest storage and blocks backend writes.
