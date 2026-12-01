# Starlight Fishing

An atmospheric browser fishing game about exploring seven fantasy seas, collecting unusual catches, and building a personal aquarium. Built with JavaScript, HTML5 Canvas, Web Audio, and Vite.

## Explore, collect, and upgrade

- Discover fish from coastal shoals to the Eldritch Chrono Void, including shiny catches, crown records, legendary creatures, and mythics.
- Earn coins and Angler XP, upgrade your tackle and boat, and meet the requirements to unlock new seas.
- Dodge underwater hazards, including giant wrecks, fossil ribcages, mines, volcanic columns, and monoliths with varied sizes.
- Recover treasure, open loot crates, restore relics, assemble fossils, and track discoveries in the journal.
- Complete quests and achievements, encounter wandering NPCs, and unlock boat companions and seabed traps.
- Fish through changing weather and time of day with ambient ocean audio.

Fresh games begin at **level 0**. Fishing line upgrades reach from **60m to 3,000m**. Chartering a realm unlocks its native ecosystem; a longer line alone does not unlock another realm's fish or treasure.

## Seven distinct ecosystems

Every realm has **39 native fish** (273 native species total), plus special mythic encounters where available. Fish differ in silhouette, markings, movement, size, depth niche, and rarity. Only one migrating species from a neighboring realm can occasionally appear; most catches are exclusive to their home waters.

| Realm | Charter fee | Typical common fish base value | Fish XP multiplier |
| --- | ---: | ---: | ---: |
| Sunlit Shoals | Free | $6 | 1x |
| Bioluminescent Trench | $3,000 | $30 | 1.3x |
| Astral Shimmerfall | $17,500 | $85 | 1.7x |
| Sunken Atlantis | $35,000 | $170 | 2.2x |
| Whispering Aether Sea | $70,000 | $320 | 2.9x |
| Magma Caldera Trench | $140,000 | $700 | 3.8x |
| Eldritch Chrono Void | $1,000,000 | $4,800 | 5x |

Actual sale values also depend on species, size, rarity, shiny/crown status, and gear. Previously unlocked realms remain unlocked.

Deeper water favors rarer and more valuable fish, with unique deep-water species and occasional leviathans in every realm. Slow jellyfish groups start at 40m, solitary hunters at 250m, and rare giant sea monsters at 900m. Hunters pursue the hook briefly before resting.

Each realm adds four signature static hazards, three marine threats, six treasures/fossils, a native mystery cache, and two restorable relics. Coral thickets, glowing spores, meteor shards, clockwork ruins, aether cyclones, volcanic chimneys, and temporal fractures give the waters their own visual identity. Later realms have denser hazards and much more valuable fish, treasures, restored relics, and cache rewards.

Native species occupy shallow nurseries as well as deep habitats, so arriving in a new realm immediately offers new catches. The journal and nautical chart reflect the expanded rosters and economics. The chart requires Angler Level 4 and the Nautical Astrolabe upgrade; realm gates also require the listed level, vessel, and tackle.

## Playing

Sunlit Shoals can contain wide, seeded caverns within the ocean map. The normal
hook keeps descending through rock galleries, mineral formations and native cave
fish and plants; the usual Reel Up control brings it back through the same water.
Caverns appear naturally after the introductory casts. Use `/cave` in Fleet Radio
to create one in the current Sunlit Shoals map; repeated commands retain its remaining catches.
See [Ocean caverns](docs/OCEAN_CAVERNS.md) for the new habitat and validation notes.

Mermaids have seven distinct designs with individual hair colors and sideways swimming. The native family spans common, uncommon, rare and epic catches. **Roseveil, the Pearl Siren** is an exceptionally rare legendary of deep Sunken Atlantis: look below 900m at dawn, dusk or night in clear weather or fog. She has rose hair, an ivory tail and aqua-and-rose fan fins. Previously caught mermaids retain their saved colors. Seahorses share newly drawn curved anatomy and translucent fins, with native leaf, cloud, sundial and hourglass details.

1. Continue as a guest or select a local Captain account.
2. Press and hold on the water to aim, then release to cast. Mouse and touch input are supported.
3. Move the pointer or drag to steer the hook toward catches and away from hazards.
4. Click or tap the water again, or press **Space**, during descent to retrieve early. The hook reels automatically; continue steering on the way up.
5. Manage catches in your inventory, sell them for upgrades, or display favorites in your aquarium.

## Vessel Crew and moonlight

**Vessel Crew** includes two purchasable looks for each of Angela, Evan, Gracie and Sylus. The 12-Gem and 20-Gem looks include original markings and accessories, work with earned or purchased Gems, and stay owned when you switch back to the original appearance. Meet the companion before buying a look. Skins change the actual deck, swimming and flight artwork as well as the crew portrait, and persist with guest and captain progress.

The Moonlit Koi has moon-white, silver-lilac butterfly fins and a crescent marking. Dive Completed labels it **Illusion fish** next to its name. Fish catch areas follow connected bodies, tails and fins through scale, facing and turns, including fast hook sweeps. A brief four-corner flash confirms catches. The night constellation has larger, separated targets below the HUD with visible alignment marks and progress; each completed puzzle still grants its existing reward once.

With the development server running, `npm run test:crew` checks the crew economy, persistence, targeting, pole artwork, Koi labels, and desktop/phone interaction.

## Echoes of the Sea

Surface bottles carry twenty collectible fragments across the seven realms, from the Sunlit Shoals' quiet wisdom to the Chrono Void's final mysteries. Bottles drift in with glass highlights, gentle bobbing, broken reflections and a little stardust. Click or tap a bottle while resting at the surface to unfold its parchment. Fishing keeps priority during a dive; waiting bottles pause while you fish or browse a menu.

Each realm favors its undiscovered fragments before offering older letters. The existing poems, haikus, sea notes, dredged bottles, driftwood bobbers and Phantom Frequency clue remain available. **Field Journal → Echoes of the Sea** records progress and each fragment's found realm, shows sealed memories for undiscovered entries, and lets you reread everything. Guest and captain saves retain the collection through the normal save and cloud snapshot paths.

Achievements mark 1, 5, 10, 15 and 20 discoveries. Remembering all twenty unlocks **Celestial Wake**, a cosmetic gold constellation around your boat. Equip or hide it from the collection page; earning it does not change your selected boat appearance. Reduced motion keeps the paper and decorative lights still.

The catalog and realm assignments live in `src/data/DriftMessages.js`. With the development server running on port 5173, `npm run test:echoes` checks collection, migration, realm changes, duplicates, milestones, guest/captain cloud round trips, desktop/touch controls and the original bottle flows.

## Relic restoration and quiet moments

Underwater relics show the same artifact as the workshop. Restoration uses three tools: brush away sediment, lift barnacles with the detail pick, then polish the surface. Work saves between visits and increases the item's sale value without granting duplicate coins. Drag with a mouse or touch; keys 1-3 select tools, arrows move the tool, and Space cleans.

After five minutes without any pointer movement or button/key input, the captain puts away the rod and silently knits a fish sweater. Any activity ends the animation. Rare fish constellations are smaller, fade out within three minutes, and leave before dawn even after being solved.

## Install and play offline

Use the small download icon in the top-right corner of the start screen. Supported browsers can install Starlight Fishing as an app; the dialog also gives installation steps for Safari. Wait for **Ready for offline play** before disconnecting. Guest fishing, every realm, inventory, restoration and the ending work offline, and progress remains on this device. Signing in, cloud saves, chat, leaderboards and purchases need a connection.

The core download includes all game code, artwork and fonts. The full soundtrack is an optional **153 MB** download with progress and resumable retries. Updates download in the background and wait for an explicit refresh so they cannot replace a running game with mismatched files.

Fish with shared oval/disc bodies now have species-specific anatomy, fins and markings, including amphora handles, a temple-bell clapper, gear spokes, lantern lures, broad grouper jaws, flatfish eyes, glowing krill swarms, coastal sea lions, and volcanic/void bespoke silhouettes. The eight chest ranks have different silhouettes and hardware; realm caches have native materials. Chest artwork is 16% larger, with unchanged catch collision sizes. Pet perches, scales and hit areas follow the chosen boat, including swim and flight positions.

## Dynamic Time, Weather & Events

- Hovering or tapping active HUD pills (including **Survey Mark**, **2x Gold**, **2x XP**, **Siren's Grace**, **Starlight Sight**, **Barnacle Drag**, and **Brine Mist**), **Time of Day** badges, **Weather** indicators, and **Global Event** banners displays detailed descriptions and active gameplay modifiers.
- Dedicated time-of-day and global-event species (**Dawnbreak Rayfin**, **Noonlight Sailfish**, **Moonbeam Koi**, **Amber Sunset Discus**, **Rosemist Angelfish**, **Duskveil Ribbon Eel**, **Nocturne Star-Ray**, **Eventide Cometfish**, **Crimson Eclipse Shark**, **Tempest Bolt Pike**, and **Borealis Mirage Eel**) spawn strictly during their matching time window or global event (**Blood Moon**, **Abyssal Storm**, **Aurora Borealis**).
- Abyssal exploration features four distinct deep-sea submarine varieties (**Abyssal Survey Sub**, **Golden Bathyscaphe**, **Obsidian Trench Interceptor**, and **Clockwork Nautilus Submersible**), while bottled ocean letters carry deeper philosophical seafaring poetry alongside haikus and lore.

## Make it your own

Open **Settings > Customize Appearance** to choose your angler's skin tone, coat, hair, hat color, and headwear, with a live preview. Choices save with the active local profile.

Four companions can join your voyages: Angela the cat (eligible from level 8), Evan the pelican (14), Gracie the dolphin (22), and **Sylus the shark**, who joins automatically at level 36. Existing level-36+ saves also receive Sylus.

Maxed-out upgrades move to the bottom of the shop, leaving available purchases first.

## Personal aquarium

The aquarium opens as a dedicated fullscreen Ocean Sanctuary, with realm-colored bubble transitions, layered underwater scenery, a gradual day/night cycle and relaxing ambient sound. The existing single tank expands from 4 to 45 residents and from 8 to 72 decoration spaces. Existing catches, relics, themes, paid lighting/floors and banked tips migrate in place.

Collect 67 original decorations and 21 backgrounds across seven realm collections. Use the touch-friendly editor to drag, resize, flip, layer and store pieces, with undo/redo and explicit saving. Four purchased foods support happiness, growth and breeding. Healthy same-species adults can raise babies with family records and six rare visual genes; aquarium-born resale stays capped. Only healthy adult legendary residents can very rarely leave server-validated Gem gifts for signed-in captains, collected manually with cooldowns, durable receipts and strict limits. Fish no longer drop Gold, pearls or treasure.

Visitors see the real layout, upgrades, artifacts, growing fish and genes. Canonical-account recovery, refresh and existing tips are retained, with persistent likes, daily visitor counts and limited visitor feeding. Six achievements, activity-earned keepsakes, personal prestige, collections and PNG photo mode complete the sanctuary. Guest saves remain local; registered account economy changes use authoritative transactions. Both Hosting and the updated aquariumAction Function must be deployed for production use.

The Event Horizon Oracle retains its crowned singularity, engraved astrolabe, nebula mantle and star-tipped filaments in the sanctuary and first-catch reveal. See [the sanctuary implementation and validation notes](docs/AQUARIUM_SANCTUARY.md). With Vite running on port 5173, run npm run test:sanctuary; use npm run test:sanctuary:rules for isolated Firestore transaction and privacy checks.

## Saves and accounts

Guest progress remains in browser storage. Online captains have a local save plus a private cloud save; Firebase Authentication verifies their credentials. Full saves are never included in public rankings.

Online captains use Firebase Authentication and private Firestore cloud saves in the configured US `nam5` database. Existing local captains must log in with their password once on the original laptop to migrate. Cloud saves upload every 30 seconds and when hiding the tab; signing in elsewhere loads the last upload. Guests remain local. Simultaneous device writes are rejected when another device has newer progress. A replaced local save is backed up in browser storage. Localhost, a Firebase domain, and a custom domain each have separate browser storage; clearing site data removes local saves.

The World Angler Scoreboard uses Firestore for shared Top 100 rankings by level or coins. Registered captains publish public stats once a minute when changed, and when opening or refreshing the scoreboard. Guests can view rankings but cannot join them. Network failures show explicitly labelled browser-only standings and preserve local progress.

Online captain usernames are case-insensitive and globally unique. Existing local names that collide with an online account cannot claim it without its password. Older local-only leaderboard entries use anonymous identities; online captains use their authenticated account UID. Password credentials go through Firebase Authentication; saves remain private to their owner. The internal email identifier encodes the username and is not a recovery email, so email password recovery is not available. Rankings are client-reported, not protected against edited local saves; rules restrict writes to the owner's row and validate public fields.

## Run locally

Install Node.js and npm compatible with Vite 6, then:

```sh
git clone https://github.com/evanbartkowski/StarLight-Fishing.git
cd StarLight-Fishing
npm ci
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm test` | Run gameplay data and realm regression checks |
| `npm run typecheck` | Check typed gameplay and server contracts |
| `npm run test:browser` | Run Edge browser checks against the local dev server (override with `GAME_TEST_URL`) |
| `npm run test:offline` | Check worker updates and offline play against a production preview (`OFFLINE_TEST_URL`, default port 5180) |
| `npm run build` | Generate the production site in `dist/` |
| `npm run preview` | Preview the existing production build locally |

Run `npm test` for realm roster, spawning, economy, journal, inventory, and rendering regression checks. Run `npm run build` before publishing. To test offline play, run `npm run preview -- --port 5180`, then `npm run test:offline`. Set `TEST_OFFLINE_MUSIC=1` to validate the complete optional soundtrack download locally.

## Firebase Hosting deployment

`firebase.json` serves **`dist/`** and rewrites routes to `index.html`. The build folder is intentionally ignored by Git. This checkout currently has **no GitHub Actions deployment workflow**. `.firebaserc` selects `starlight-fishing`.

**Pushing to GitHub updates source code; it does not publish this site's Firebase Hosting release.** Build the site and deploy it separately, or configure an automatic deployment workflow.

### Manual deployment

Install and authenticate the Firebase CLI:

```sh
npm install -g firebase-tools
firebase login
firebase projects:list
```

Choose the existing project's ID from Firebase, then build and deploy. Replace `YOUR_PROJECT_ID` below with that ID:

```sh
npm ci
npm run build
firebase deploy --only hosting --project YOUR_PROJECT_ID
```

Always rebuild before deploying; otherwise Firebase uploads the previous contents of `dist/`. Confirm the Hosting URL and release in the deployment output. Optionally run `firebase use --add` to save a default project alias in `.firebaserc`.

For the shared leaderboard, the project also needs a default Firestore database in an explicitly chosen region. Once it exists, deploy the anonymous authentication provider, security rules, and both ranking indexes before publishing the client:

```sh
firebase deploy --only auth,firestore --project starlight-fishing
npm run build
firebase deploy --only hosting --project starlight-fishing
```

Allow both Firestore indexes to finish building before verifying the level and money rankings. The Firebase client configuration in `LeaderboardFirebase.js` is public; database access is controlled by `firestore.rules`.

### Automatic deployments from GitHub

For this existing Hosting setup, run:

```sh
firebase init hosting:github --project YOUR_PROJECT_ID
```

Connect `evanbartkowski/StarLight-Fishing`, configure the build command as `npm ci && npm run build`, and select `main` for live deployments. The setup configures deployment credentials in GitHub secrets and generates workflow files. Review and commit the generated files under `.github/workflows/`.

The live workflow must trigger on pushes to `main`, build the site, and deploy to the `live` channel. A preview-channel deployment does not update the live site. Inspect the repository's **Actions** tab for failed builds, missing secrets, or deployment errors.

See the official [Firebase Hosting GitHub integration guide](https://firebase.google.com/docs/hosting/github-integration) and [live deployment guide](https://firebase.google.com/docs/hosting/test-preview-deploy).

## Code map

| Path | Responsibility |
| --- | --- |
| `src/main.js` | Input, game state, and system integration |
| `src/GameLoop.js` | Fixed-step update and rendering loop |
| `src/world/OceanWorld.js` | Ocean rendering and entity population |
| `src/entities/` | Hook, fish, hazards, treasure, and companions |
| `src/data/` | Species, upgrades, zones, loot, quests, and achievements |
| `src/systems/` | Saves, local accounts, weather, quests, and other game systems |
| `src/ui/UIManager.js` | HUD, menus, inventory, and aquarium |
| `src/audio/` | Sound and music management |
| `public/` | Static assets copied into the production build |

The aquarium pantry sells four foods in ration packs. Standard keepsakes use gold; magical designs use Gems. Purchases, placements and earlier paid tank styles persist without another equip charge.

The noticeboard now holds four missions, with six additional short contracts. Three new visitors join the NPC rotation; encounters avoid open menus and have a 90-second cooldown. Pets can rest ashore or come aboard from Journal > Crew, including Gracie the Dolphin. Deep resident fish occupy the full upgraded line range; large Sunlit Shoals hazards begin at 100m.

### Realm specialties and gems

Sunlit Shoals offers relaxed fishing, Bioluminescent Trench has dense schools and jellyfish, Astral Shimmerfall favors rare catches, Atlantis has abundant treasure with slightly larger, less frequent fish, Aether has sparse cloud-born oversized fish, Magma is packed with obstacles, and the Void has the most predators. The chart describes each realm.

The diamond beside gold opens daily login rewards for captain accounts: a 30-day streak with 1 gem on days 1-10, 2 on days 11-20, 3 on days 21-29, and 5 on day 30. The cycle restarts after day 30; missing a day restarts at day 1. Claims reset at midnight UTC. Achievements award 1-3 gems once; crates have a 2% chance of one gem. Gems do not come from selling fish or normal gold rewards. Aquarium styles and angler options are permanent gem purchases; previews are free and owned options can be reused at no cost. Existing styles are preserved, and completed achievements receive their gems once when older saves migrate.


## Latest gameplay changes

- Fish inhabit the entire upgraded line range, with shallow residents in every realm. Vertical swimmers remain near their spawn shelf. Deeper waters favor rare catches, predators, and slightly more obstacles.
- Each realm has a god-tier guardian below 1,600m: a 0.4% encounter chance per eligible dive, large artwork, evasive movement, celestial effects and sounds, and a one-time achievement. Guardians can live in the aquarium.
- Later realms have specialist lionfish, siphonophores, mantis shrimp, spider crabs, storm mantas, scorpionfish, or nautiluses, alongside their sharks, jellyfish, and sea monsters. Pursuit speed and detection increase with realm difficulty.
- Ordinary unshielded return-trip collisions have a 50% chance to drop a random fish. Heavy giants and the strongest specialists consume two shields or guarantee a fish loss. Treasure is not selected as a dropped fish.
- Mid/late fish values, stacked size/shiny bonuses, and XP growth are reduced. Level-up cash is capped at $750. Quests pay according to their assigned realm, count landed catches, and cannot repeat for 30 minutes after claiming. Changing realms cannot inflate a completed contract.
- Boat/line upgrades refresh the surface scene and population immediately. New account isolation is covered by registration and autosave regression tests.
- Settings, traps, Fossils, and the museum have updated layouts. Six discovered fossils or reconstructed sets can be placed in the gallery. Each complete fossil set awards a one-time 3-gem achievement.
- The treasure chart has selectable islands, a compass, and a dotted sailing route. Phone loading/welcome and catch-summary panels stay within the dynamic viewport and scroll internally.

## Core Enhancements & System Balancing

### 1. Obstacle Spawn Balancing
- Obstacle and static hazard spawn rates beyond 1,000 meters have been balanced to avoid dense cluster walls in deep expeditions while maintaining exciting navigation risks.

### 2. Fishing Physics & Hook Stability
- Fixed runaway horizontal steering velocity when hooking fish. Maximum horizontal steering velocity is clamped relative to rod agility, and hooking catches applies instantaneous velocity damping (`vx * 0.25`) to eliminate erratic screen-wide oscillations.

### 3. Persistent Sound Settings & Audio UI
- Audio mute states are preserved across browser refreshes via `localStorage`. The HUD audio toggle automatically reflects the correct muted/unmuted speaker icon on initialization.

### 4. Legendary Fish Rebalancing
- Catchable legendary and mythic fish are now twice as rare across all oceans (`0.006` base weight and halved environmental spawn chances), but reward dedicated anglers with **double their previous selling prices** (`VALUE_BY_RARITY.legendary` doubled from 42 to 84, base sell values doubled).

### 5. Beautiful Mermaid Design & Fluid Art
- Mermaids have been completely redesigned with shimmering scales, pearl chokers, glowing tiaras, and multi-layered flowing hair. Swimming features smooth multi-harmonic sinusoidal tail undulations and natural billow physics.

### 6. Dynamic NPC Dialogue Reward Scaling
- Wandering NPC encounters now scale their Gold and XP rewards based on the player's highest unlocked realm (scaling smoothly from 1.0x in Sunlit Shoals up to 16.0x in Realm 7), making high-sea dialogue rewarding and relevant to late-game progression.

### 7. Rare Noticeboard Quests & Gem Rewards
- High-tier and rare noticeboard quests (such as Apex Predator hunts and Colossal Leviathan challenges) now award bonus Gems (1 to 4 gems per contract), marked with distinct `✨ RARE QUEST` badges.

### 8. Realistic Colossal Creature Motion
- Colossal sea monsters (such as ancient megasharks, kraken tentacles, and leviathans) now feature smooth rotational inertia (`smoothFacing`), realistic turn smoothing, and multi-harmonic aquatic locomotion.

### 9. Realm 6 (Magma Caldera) Obstacle Overhaul
- Caldera obstacles (including volcanic chimneys, magma pillars, and sulfur vents) have been visually overhauled with molten lava veins, pulsing radiant heat glows, thermal distortion halos, and jagged basalt textures.

### 10. Realm 7 (Eldritch Chrono Void) Obstacle & Boat Fixes
- Fixed the Realm 7 boat positioning bug where switching realms caused the vessel to float off-screen or vanish; the vessel position is now dynamically clamped and centered. Colossal void monoliths and temporal fractures now feature pulsing eldritch warning auras and cosmic particulate effects.

### 11. Expanded Legendary & Mythical Roster
- Added seven new realm-themed legendary and mythical species to enrich diversity:
  - *Lagoon Sun Emperor* (Realm 1)
  - *Abyssal Bioluminescent Hydra* (Realm 2)
  - *Cosmic Nova Serpent* (Realm 3)
  - *Atlantean Sun-Crown Leviathan* (Realm 4)
  - *Aetherial Zephyr Kirin* (Realm 5)
  - *Pyrostrom Smoldering Wyrm* (Realm 6)
  - *Eldritch Epoch Devourer* (Realm 7)
- All new species include custom silhouettes, thematic palettes, evasion mechanics, and dedicated almanac icons.

### 12. 100% Reliable Personal Aquarium "To Tank" Button
- Standardized instance ID resolution using string-cast matching (`String(id) === String(instanceId)`) across all aquarium management functions (`isItemInAquarium`, `moveItemToAquarium`, `removeItemFromAquarium`), resolving inconsistent tank transfers.

### 13. Enhanced Inventory & Creature Inspection Modal
- Upgraded the inventory inspection system with an intuitive creature inspection icon and a live animated specimen canvas viewport displaying realistic swimming animations, origin realm badges, and personal crown record indicators.

### 14. Multi-Realm Audio & Soundtrack Integration
- Integrated distinct surface and underwater music tracks from `public/music/` across Realms 2 through 7 with clean state transitions and mutual exclusion to prevent track overlap.
- **Realm 1 (Sunlit Shoals) original soundtrack remains completely unchanged** (`/sprites/seamusic.mp3` on the surface and `/sprites/oceanmusic2.mp3` underwater).

### 15. Realm 7 Fishing Reel Stability & Hard Safety Bounds Clamp
- Resolved the deep abyss camera tracking issue where rapid vertical reel retrieval at extreme depths (~3,000m) could push the hook off-screen.
- Implemented responsive vertical offset interpolation (`12.0 * deltaSec`) and an unbreachable hard safety viewport clamp ensuring the hook is mathematically locked within the active viewport (between 15% and 85% of screen height) at all depths.

### 16. Ultra-Responsive Mouse & Touch Reel Tracking
- Completely overhauled mouse steering responsiveness: horizontal tracking speed factor increased to `8.5 * agility` with immediate acceleration (`14.0 * deltaSec`).
- Fixed screen boundary clamping so high-resolution and ultra-wide displays track the cursor across the entire screen width.
- Catching fish or treasures now cleanly dampens velocity without overwriting `targetX`, preventing sluggish pauses or cursor freezes during active retrieval.

### 17. Surface Background Black Hole Visual Overhaul & Reduced Frequency
- Overhauled the Realm 7 surface background black hole with realistic relativistic astrophysics: Einstein gravitational lensing ring, dual collimated plasma jets with synchrotron shock diamonds, Doppler-boosted 3D accretion disk (approaching blue-shifted matter on left, receding red-shifted matter on right), photon sphere ($1.5 R_s$), and obsidian event horizon.
- Reduced surface spawn frequency to a cinematic 120-second cycle (active for 24s) to preserve rarity and atmosphere.

### 18. Underwater Black Hole Obstacle & Gravitational Accretion Pull
- Added an interactive underwater **Abyssal Black Hole** obstacle to Realm 7.
- Features complete relativistic canvas rendering (accretion disk, photon sphere, and Einstein lensing halo) and active **gravitational accretion pull** that smoothly draws nearby fishing gear toward the singularity.

### 19. Magma Caldera Trench Obstacle Clarifications & Overhaul
- Overhauled all 4 Magma Caldera Trench obstacles into distinct, instantly recognizable volcanic formations:
  1. **Submarine Volcano Caldera Cone**: Stratified basalt tephra base with summit crater lake of boiling molten sulfur and billowing cavitation steam.
  2. **Columnar Basalt & Obsidian Needles**: Geometric hexagonal basalt columns (Giant's Causeway style) with razor-sharp obsidian needles and glowing magma fissures.
  3. **Chained Molten Planetary Core**: Massive fractured magma sphere bound in heavy forged titan iron chain links and glowing tension shackles.
  4. **Colossal Hydrothermal Black Smoker Spire**: Towering stepped mineral chimney erupting superheated black smoker particle plumes with cascading liquid lava flumes.

### 20. Automated Abyss Probe Complete Visual Redesign
- Completely overhauled the deep-sea Automated Abyss Probe (`automated_probe`) from a plain circular outline into a high-tech robotic exploration drone:
  - 4 articulated titanium thruster arms with ducted cowls, ion cavitation jets, and hazard stripes.
  - Sweeping forward laser sensor scanner beam with dynamic conical reticle sweep.
  - Reinforced titanium pressure sphere with hex bolts and circumferential panel seams.
  - Glowing cyclopean optical sensor eye with pupil, reflection glint, and top antenna with flashing red strobe warning beacon.

## Music

The original `seamusic.mp3` and `oceanmusic2.mp3` play in Sunlit Shoals and remain strictly unchanged. Realms 2 through 7 feature unique, curated surface and underwater soundtracks from `public/music/` (including Aquarain, Meditation, Peaceful, Ocean Waves, Tropical House, Ocean Vibes, and atmospheric variations). Transitions between surface and diving modes are seamlessly managed without audio overlap, and muted preferences persist reliably across sessions. Radio overrides realm music until switched off. Sound effects are 20% quieter at the same slider setting.

## Fleet Radio and Gem Store backend

Fleet Radio uses shared Firestore messages, server-acknowledged REST writes, and realtime listeners with metadata updates. Clients show the newest 30 messages from the last 24 hours and remove messages deleted remotely. The two cleanup functions permanently delete excess messages after arrivals and expired messages on a one-minute schedule. **Permanent cleanup requires deploying those functions**; client filtering alone does not erase database records. Backend deletion is asynchronous, so expired records may remain until the next successful cleanup.

The Gem Store presents 10-, 35-, and 100-gem bundles. Stripe prices are configuration, not hardcoded dollar amounts. The signed-in user's `/players/{uid}` wallet streams into the HUD; gameplay-earned gems remain in the captain save. Verified webhook transactions grant purchased gems once per checkout session, including duplicate or concurrent Stripe deliveries. Clients cannot create or increase purchased gem balances. Local gameplay progression and earned gems remain client-reported, so this is not a server-authoritative anti-cheat system.

See [functions/README.md](functions/README.md) for Stripe secrets, prices, webhook setup, retention deployment, and backend tests. Checkout is unavailable until configured. No live purchase is needed for the automated tests.

## Multi-Engine SEO & Search Engine Compatibility

Starlight Fishing is optimized for all major search engines across the globe, including **Google**, **Microsoft Bing**, **DuckDuckGo**, **Brave Search**, and **Yandex**, with automated instant-indexing via the **IndexNow protocol**.

### Automated Components vs. Manual Setup

| Feature | Status | Notes |
| --- | --- | --- |
| **Robots.txt & Sitemap** | Automated | Deployed at `/robots.txt` and `/sitemap.xml` with explicit crawler directives and image sitemap schemas. |
| **IndexNow Protocol** | Automated | Verified key deployed at `/89c1b7f23e4a49688da53f9e2d6b701c.txt`. Triggers on `npm run deploy:hosting`. |
| **Semantic Fallback Content** | Automated | Screen-reader and bot-crawlable `#seo-game-hub` markup renders without JS execution. |
| **Structured Data** | Automated | Schema.org JSON-LD graph (`VideoGame`, `WebApplication`, `BreadcrumbList`, `FAQPage`). |
| **Google Search Console** | Manual (1-time) | Add domain property and verify via Cloudflare DNS TXT record. |
| **Bing Webmaster Tools** | Manual (1-time) | One-click import from Google Search Console (automatically enables DuckDuckGo & Yahoo). |
| **Brave Search** | Manual (1-time) | Submit website directly to Brave Search index. |
| **Cloudflare Security Rules** | Manual (1-time) | Ensure WAF and Bot Management allow verified crawlers and enable Crawl Hints. |

---

### 1. Google Search Console Setup
1. Open [Google Search Console](https://search.google.com/search-console).
2. Click **Add Property** > **Domain** property and enter `starlightfishing.com`.
3. Copy the verification TXT token (`google-site-verification=...`).
4. In [Cloudflare Dashboard](https://dash.cloudflare.com/) > `starlightfishing.com` > **DNS > Records**:
   - Add a `TXT` record with Name `@` and Content `google-site-verification=...`.
5. Return to Google Search Console and click **Verify**.
6. Under **Sitemaps**, submit `sitemap.xml` (URL: `https://starlightfishing.com/sitemap.xml`).
7. In the top search bar, enter `https://starlightfishing.com/`, click **Test Live URL**, and click **Request Indexing**.

### Favicon publishing and Google Search reindexing

The favicon reuses `public/starlight-logo.png`: the blue fish and yellow star on navy. The master logo and game artwork stay unchanged. Small icons trim 4% of the outer background to make the fish and star easier to recognize. The unrelated hook SVG has been retired. Google discovers the PNG/ICO links directly in the homepage HTML; structured data and social image tags do not replace those links.

Generated assets include PNGs at 16, 32, 48, 96, 144, 192, and 512 pixels, a multi-image ICO (16/32/48/96/256), and a 180-pixel Apple touch icon. The manifest uses the same branding; these images are not advertised as maskable.

```sh
# Only needed after changing the master logo. Uses Playwright Chromium or Edge.
npm run favicon:generate
# Builds dist/ and verifies icon bytes, dimensions, references, and robots rules.
npm run build
# Firebase's predeploy hook also builds and verifies, including direct CLI deploys.
npm run deploy:hosting
# Check the public deployment without authentication or browser cookies.
npm run favicon:check:live
```

Commit the generated files in `public/`. Vite copies them unchanged to `dist/`, Firebase Hosting's public directory. The build fails if an icon is missing, has incorrect dimensions, or differs from its source. The homepage and manifest use stable `/starlight-favicon*` URLs, introduced once because Cloudflare retained the legacy icons under their previous seven-day cache policy after deployment. Legacy `/favicon*` assets remain available for cached pages and browser fallback. Stable icon URLs use one-day caching; avoid renaming them on every release. If Cloudflare still serves old icons, purge the affected URLs after deployment (including `/`), and check that a Cloudflare cache rule is not overriding the origin's cache policy.

After deploying:

1. Open [the 96-pixel favicon](https://starlightfishing.com/starlight-favicon-96x96.png), [ICO](https://starlightfishing.com/starlight-favicon.ico), and [Apple icon](https://starlightfishing.com/apple-touch-icon.png). They must return HTTP 200 with image content, without login, cookies, an HTML fallback, or a JavaScript challenge. `npm run favicon:check:live` checks all advertised icons and manifest assets with normal, Googlebot, Googlebot-Image, and Google-Favicon user agents, including MIME types, binary dimensions, restrictive response headers, and robots rules.
2. In [Search Console](https://search.google.com/search-console), select the verified `starlightfishing.com` property and inspect **`https://starlightfishing.com/`**. Run **Test Live URL**, check that crawling and indexing are allowed, and use **View tested page** to confirm the returned HTML contains the favicon links. Then click **Request Indexing** for the homepage. Submitting just an image URL or calling IndexNow does not request Google's homepage reindexing.
3. Keep `https://starlightfishing.com/sitemap.xml` submitted under **Sitemaps**. Googlebot must be able to fetch the homepage, and Googlebot-Image must be able to fetch the favicon. `public/robots.txt` already allows both, plus Google-Favicon; no new blanket crawler exemption is necessary.
4. Check Cloudflare **Security Events** for actual Google crawler requests to `/`, `/robots.txt`, and the icon URLs. A successful request with a Google user-agent string comes from this machine, not Google's IP addresses; it cannot prove that verified Googlebot traffic is allowed. If a rule blocks real crawlers, adjust that rule using Cloudflare's verified-bot field as described below. Search Console's live inspection provides a separate check from Google's infrastructure.
5. Check the hostname shown in Google's result. During the October 21, 2026 audit, the apex homepage and icons returned 200 through Cloudflare, but `https://www.starlightfishing.com/` and its icon URLs returned Firebase **Site Not Found** (404). Google treats each hostname separately. In Firebase Console > Hosting > Custom domains, connect `www.starlightfishing.com` and select the option to redirect requests to `starlightfishing.com`, following [Firebase's custom-domain instructions](https://firebase.google.com/docs/hosting/custom-domain). Alternatively, configure a permanent Cloudflare redirect from `www` to the apex, preserving the path and query string. Verify that both the `www` homepage and favicon requests redirect successfully before requesting reindexing of any indexed `www` homepage. This domain-level setting is outside `firebase.json`; an HTML canonical tag cannot fix a hostname that returns 404.

Google says favicon processing can take **several days to several weeks**, and display is not guaranteed even when the site meets the requirements. Keep the URL stable while waiting. See [Google's favicon guidelines](https://developers.google.com/search/docs/appearance/favicon-in-search) for current eligibility and recrawl guidance.

---

### 2. Bing Webmaster Tools & DuckDuckGo Setup
Bing powers both Bing Search and syndicates search results to **DuckDuckGo**, **Yahoo! Search**, and **Ecosia**.
1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters/).
2. Sign in and select **Import from Google Search Console** (recommended, takes under 30 seconds with no extra DNS steps needed).
   - *Alternative*: Enter `https://starlightfishing.com/` manually and verify via DNS TXT record or the IndexNow key.
3. Verify that `https://starlightfishing.com/sitemap.xml` is listed under **Sitemaps**.
4. DuckDuckGo automatically discovers and indexes pages indexed by Bing and will crawl using `DuckDuckBot` according to `robots.txt`.

---

### 3. Brave Search Webmaster & Submission
Brave Search maintains its own completely independent web crawler (`Bravebot`).
1. Navigate to [Brave Search](https://search.brave.com/) and search for `site:starlightfishing.com`.
2. To submit or register your domain with Brave, visit [Brave Search API & Webmaster Portal](https://api.search.brave.com/).
3. Submit `https://starlightfishing.com/` for priority indexing.
4. `robots.txt` explicitly authorizes `Bravebot` (`User-agent: Bravebot Allow: /`).

---

### 4. IndexNow Protocol & Automated Deployment Workflow
IndexNow is an open protocol created by Microsoft and Yandex that instantly notifies participating search engines (Bing, Yandex, Seznam, Naver) whenever content changes, bypassing normal crawl delays.
- **Verification Key**: `89c1b7f23e4a49688da53f9e2d6b701c`
- **Key Location**: `https://starlightfishing.com/89c1b7f23e4a49688da53f9e2d6b701c.txt`
- **Notification Script**: `scripts/notify-indexnow.js`

To build, deploy to Firebase Hosting, and immediately notify all IndexNow search engines in a single command, run:
```sh
npm run deploy:hosting
```
To notify IndexNow independently:
```sh
npm run indexnow
```

---

### 5. Cloudflare Security & Crawler Audit
To ensure legitimate search bots (Googlebot, Bingbot, DuckDuckBot, Bravebot, YandexBot) are never blocked by Cloudflare firewall settings:

1. **Enable Crawl Hints & IndexNow**:
   - In Cloudflare Dashboard, go to **Speed > Optimization > Content Optimization** (or **Rules > Settings**).
   - Enable **Crawl Hints**: Cloudflare will automatically propagate changes directly to search engines via IndexNow.
2. **Bot protection and verified crawlers**:
   - Review **Security Events** and the rule responsible for any blocked or challenged crawler requests. Check WAF rules, rate limits, bot protection, Access policies, and Workers affecting the homepage, robots.txt, or icons.
   - In a custom blocking/challenge rule, exclude verified bots by adding `and not cf.client.bot` to the existing condition, with parentheses around that condition. For plans using Bot Management, `cf.bot_management.verified_bot` is also available. See [Cloudflare's verified-bot rule example](https://developers.cloudflare.com/waf/custom-rules/use-cases/allow-traffic-from-verified-bots/).
   - Match verified bot identity, rather than trusting a spoofable user-agent string. Limit any exception to the rule/product causing the block; no blanket "skip all security" rule is needed for favicons. Confirm the result in Security Events and Search Console after changes.
3. **SSL/TLS Settings**:
   - In **SSL/TLS > Overview**, ensure encryption mode is set to **Full (strict)**.
   - Under **Edge Certificates**, enable **Always Use HTTPS** and **Automatic HTTPS Rewrites** to eliminate redirect loops between Cloudflare and Firebase Hosting.
4. **Under Attack Mode**:
   - Keep "Under Attack Mode" turned **Off** during standard operation, as it displays an interstitial JavaScript challenge that can deter non-JS search crawlers.

---

### 6. Technical Checklist & Crawl Verification
- **Robots.txt**: `https://starlightfishing.com/robots.txt` (allows all bots and defines explicit rules for Googlebot, Bingbot, DuckDuckBot, Bravebot, and YandexBot).
- **XML Sitemap**: `https://starlightfishing.com/sitemap.xml` (includes canonical URL and Google Image sitemap extension for `starlight-logo.png`).
- **Semantic HTML**: `<main id="seo-game-hub" class="seo-sr-content">` provides an immediate, accessible HTML description of all 7 realms, controls, and game features for crawlers that do not execute JavaScript.
- **Structured Data**: JSON-LD graph with valid `VideoGame`, `WebApplication`, `BreadcrumbList`, and `FAQPage` entities.
- **Performance**: Preconnected Google Fonts, pre-compressed static assets with 7-day edge caching (`stale-while-revalidate`), and instant cache invalidation for `index.html`.


