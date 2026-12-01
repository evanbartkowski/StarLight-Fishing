# Starlight Fishing

An atmospheric browser fishing and ocean exploration game across seven fantasy seas. Cast your line from sunlit coral shoals down to ancient subterranean caves and the Eldritch Chrono Void, discover rare creatures, restore sunken relics, and build your personal Ocean Sanctuary.

Built with JavaScript, HTML5 Canvas, Web Audio, and Vite.

Play online: **https://starlightfishing.com/**

<p align="center">
  <img src="docs/screenshots/welcome-title.png" alt="Starlight Fishing title and login screen" width="420" />
</p>

## How to Play

1. Choose **Play Free Now (Instant Guest Sail)** or sign in / register for private Firebase cloud saves.
2. **Press and hold** on the water to aim, then release to cast (mouse or touch).
3. **Steer the hook** by moving your pointer, dragging, or using `A`/`D` / arrow keys to catch fish and avoid hazards.
4. Click, tap **Reel Up**, or press **Space** at any time to haul catches early, sell them for upgrades, or display favorites in your Sanctuary.

![Sailing in Sunlit Shoals](docs/screenshots/surface-voyage.png)

## Seven Realms & Depth Tiers

Fishing lines upgrade from **60 m down to 3,000 m**. Chartering each new realm unlocks a distinct native ecosystem, depth music, hazards, relics, and rare deep-water encounters (`400` canonical aquarium-compatible species total across open waters, caverns, mermaids, and secret mythics).

| Realm | Charter Fee | Base Common Value | XP Multiplier |
| --- | ---: | ---: | ---: |
| 1. Sunlit Shoals | Free | $6 | 1x |
| 2. Bioluminescent Trench | $3,000 | $30 | 1.3x |
| 3. Astral Shimmerfall | $17,500 | $85 | 1.7x |
| 4. Sunken Atlantis | $35,000 | $170 | 2.2x |
| 5. Whispering Aether Sea | $70,000 | $320 | 2.9x |
| 6. Magma Caldera Trench | $140,000 | $700 | 3.8x |
| 7. Eldritch Chrono Void | $1,000,000 | $4,800 | 5x |

## Core Features

- **Underwater Caverns:** Procedurally generated stone galleries spawn in every dive across all seven realms with glowing crystals, wall flora, explorer journals, rare cave eggs, treasure mimics, living crabs, carnivorous plants, sideways Giant Clams, and elusive mythological cave legends (plus `/cave` in Fleet Radio).
- **Dynamic Time, Weather & Events:** Time-of-day species and global ocean events (**Blood Moon**, **Abyssal Storm**, **Aurora Borealis**) shift spawns and lighting, with hover/tap tooltips on HUD indicators.
- **Ocean Sanctuary (Aquarium):** Raise, feed, name, and breed your catches in a customizable full-screen habitat featuring realm backgrounds, interactive decorations, rare lineage genes, visitor sharing, and photo mode.
- **Companions, Traveling Merchant & Gear:** Unlock boat companions (**Angela**, **Evan**, **Gracie**, and **Sylus**) with equippable skins, customize angler attire and rod skins, restore sunken relics, collect bottled poems (**Echoes of the Sea**), and spot the rare Traveling Merchant ship.
- **Offline App Support:** Install directly from the browser for full offline guest play with optional cached soundtrack (~261 MB audio pack).

![Underwater Caverns exploration](docs/screenshots/underwater-caverns.png)

![Personal Ocean Sanctuary aquarium](docs/screenshots/ocean-sanctuary.png)

## Local Development

Requires Node.js compatible with Vite 6:

```sh
git clone https://github.com/evanbartkowski/StarLight-Fishing.git
cd StarLight-Fishing
npm ci
npm run dev
```

Open `http://localhost:5173`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local Vite dev server |
| `npm test` | Run Node unit & ecology regression tests |
| `npm run typecheck` | Run TypeScript checks (`tsconfig.json`) |
| `npm run build` | Build production assets to `dist/` and verify favicons |
| `npm run preview` | Preview the built `dist/` bundle locally |
| `npm run test:caverns` | Run cavern unit and Playwright viewport checks |
| `npm run test:sanctuary` | Run Sanctuary unit & Playwright checks |

## Deployment

`firebase.json` serves `dist/` on project `starlight-fishing` (`https://starlightfishing.com/`). Pushing to GitHub updates source control only; deploy hosting with:

```sh
npm run build
npx firebase deploy --only hosting
npm run indexnow
```
