# Starlight Fishing

An atmospheric browser fishing and ocean exploration game across seven fantasy seas. Cast your line from sunlit coral shores down to explorable coral reefs, ancient subterranean caves, and the Eternal Horizon, discover rare creatures, restore sunken relics, and build your personal Ocean Sanctuary.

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

![Sailing in Dawnkissed Shores](docs/screenshots/surface-voyage.png)

## Seven Realms & Depth Tiers

Fishing lines upgrade from **60 m down to 3,000 m**. Chartering each new realm unlocks a distinct native ecosystem, depth music, hazards, relics, and rare deep-water encounters (`407` canonical aquarium-compatible species total across open waters, caverns, mermaids, and secret mythics).

| Realm | Charter Fee | Base Common Value | XP Multiplier |
| --- | ---: | ---: | ---: |
| 1. Dawnkissed Shores | Free | $10 | 1x |
| 2. Bioluminescent Expanse | $4,000 | $22 | 1.25x |
| 3. Astral Shimmerfall | $18,000 | $42 | 1.55x |
| 4. Forgotten Throne of Atlantis | $55,000 | $68 | 1.9x |
| 5. Divine Aether Sea | $165,000 | $103 | 2.35x |
| 6. Hellfire Abyss | $450,000 | $190 | 2.85x |
| 7. Eternal Horizon *(The Godless Expanse)* | $1,150,000 | $310 | 3.4x |

## Core Features

- **Explorable Coral Reefs & Underwater Caverns:** Dawnkissed Shores features occasional explorable sunlit coral reefs (1–1,000 m depth, 20% chance per run) with anemone updraft currents, harvestable Giant Pearl Clams, and reef-native fauna; deeper dives across all seven realms open procedurally generated stone galleries with glowing crystals, wall flora, explorer journals, rare cave eggs, 4-tier disguised crate mimics, living crabs, carnivorous plants, sideways Giant Clams, and elusive mythological cave legends (plus `/cave` in Fleet Radio).
- **Dynamic Time, Weather & Events:** Time-of-day species and global ocean events (**Blood Moon**, **Abyssal Storm**, **Aurora Borealis**) shift spawns and lighting, with hover/tap tooltips on HUD indicators.
- **Ocean Sanctuary (Aquarium):** Raise, feed, name, and breed your catches in a customizable full-screen habitat featuring realm backgrounds, interactive decorations, rare lineage genes, visitor sharing, and photo mode.
- **Companions, Mystery Eggs & Starlight Emporium:** Unlock boat companions (**Angela**, **Evan**, **Gracie**, and **Sylus**) with arrival cards and equippable skins, hatch a permanent Mystery Egg companion at Level 35, browse the Starlight Emporium's 30-day Monthly Gem Pass and Mystery Crates tab, customize angler attire and rod skins, restore sunken relics, collect bottled poems (**Echoes of the Sea**), and spot the rare Traveling Merchant ship.
- **Offline App Support:** Install directly from the browser for full offline guest play with optional cached soundtrack (~309 MB audio pack).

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
| `npm --prefix functions test` | Run Cloud Functions unit & security tests |
| `npm run typecheck` | Run TypeScript checks (`tsconfig.json`) |
| `npm run build` | Build production assets to `dist/` and verify favicons |
| `npm run preview` | Preview the built `dist/` bundle locally |
| `npm run test:caverns` | Run cavern unit and Playwright viewport checks |
| `npm run test:sanctuary` | Run Sanctuary unit & Playwright checks |
| `npm run test:seo` | Run Playwright static guide & metadata checks |

## Deployment

`firebase.json` serves `dist/` on project `starlight-fishing` (`https://starlightfishing.com/`). Pushing to GitHub updates source control only; deploy hosting with:

```sh
npm run build
npx firebase deploy --only hosting
npm run indexnow
```
