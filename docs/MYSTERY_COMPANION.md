# Mystery egg and lifelong companion

Implemented in the nested `StarLight-Fishing-sync` checkout. This document describes the local implementation; it is not a deployment receipt.

## Playing and testing

- At Level 25 a sealed box waits beside the boat on the surface in every realm. Click it, focus its accessible button and press Enter, or inspect it in Field Journal → Vessel Crew.
- Opening reserves a secret outcome and gives the egg. The egg waits until Level 35. Captains already above either milestone catch up in the same order.
- At Level 35, return to the surface to hatch. The server commits ownership before the hatching cinematic and spinner. Skipping, closing, disconnecting or reloading cannot select another pet. An interrupted reveal can be resumed from the egg or Vessel Crew.
- Vessel Crew contains the companion, rarity, variant, description, passive, name editor and visibility control. Hiding the creature keeps the passive active. A gameplay reset does not delete the separate bond.
- Chat commands `/lvl25` and `/lvl35` set that exact level with zero current-level XP and save immediately. They can lower the displayed level for milestone testing; they do not clear the egg or companion. These commands intentionally change progression, just like the existing `/lv30` command, and remain local rather than publishing a Fleet message.
- Run `npm run dev -- --host 127.0.0.1` for a local preview. A development guest uses a visibly labeled, separately stored preview bond. It cannot overwrite an account bond. The preview is persistent and has no reroll command. Production builds do not enable this local reward path.
- Published companions require a signed-in captain and the deployed callable. Guests can see the milestone box and field guide; opening explains the sign-in requirement. Network failures preserve the server record and offer retry. Each new session verifies the bond online before activating its benefits; after verification a temporary connection loss does not remove it.

## Roster and balance

There are 10 species, each with one base appearance and two additional color variants. All 30 are obtainable; variants have identical passive strength within their species. Every appearance within a rarity is equally likely.

The shared workspace also contains 20 decorative spinner creatures. Their cards are explicitly labeled "Decorative illusion" and excluded from the reward pool; the spinner explains that only the 30 field-guide appearances can be awarded. These do not change ownership, rarity odds or passives.

| Rarity | Total probability | Species and passive |
| --- | ---: | --- |
| Common | 20% | Moonlight Bunny: +4% earned XP; Pearl Otter: +4% catch sale gold |
| Uncommon | 25% | Lantern Wisp: +8% lantern radius; Dreamwing Moth: +6% treasure discovery |
| Rare | 27% | Starborne Kitsune: +4% rare/epic encounter weights; Starlight Griffin: +4% reeling speed |
| Epic | 18% | Astral Seraph: +5% relative shiny chance; Primordial Dragon: 6% less obstacle knockback |
| Legendary | 8% | Tideglass Kirin: +5% legendary encounter weight |
| Mythical | 2% | Yin-Yang Phoenix of Creation: +5% steering agility |

Encounter and shiny benefits multiply their existing weights/chances; they do not add percentage points. Treasure applies to the normal underwater treasure distribution. Gold applies through the existing catch-sale multiplier, not arbitrary currency grants. Resistance multiplies remaining knockback after line upgrades. XP and gold compose with existing temporary buffs once. There is one passive per companion, with no rarity strength escalation, stacking or paid reroll.

## Persistence and trust boundary

`companionAction` is an authenticated callable using Admin SDK transactions. `companionBonds/{uid}` holds a versioned private state machine, hidden outcome, revision, name, visibility and reveal acknowledgement. Clients cannot read, create, replace or delete that document, including their own. The callable returns the selected variant only after hatching and derives all bonuses from the shared canonical catalog. Local gameplay JSON never grants ownership. A cloud-save edit, game reset, duplicate request, concurrent device, repeated level command or changed animation cannot replace a committed outcome.

The callable reads milestone eligibility from the captain's existing cloud save, validates its level type/range, and explicitly rejects posted level/outcome/bonus parameters. **The existing game still lets a captain upload client-reported gameplay progression.** This implementation cannot prove that XP or levels in those existing snapshots were legitimately earned, and the requested level commands deliberately bypass normal leveling. Complete progression anti-cheat would require migrating catches, XP and rewards to an authoritative server simulation/ledger. The companion record and random choice are authoritative; the broader legacy progression is not. This limitation must not be described as complete server-validated progression.

Deployment, when requested, must include the new callable, rules and frontend together:

```powershell
npm run build
firebase deploy --only "functions:companionAction,firestore:rules,hosting" --project starlight-fishing
```

## Art, motion and performance

All art is original code-authored SVG in `CompanionIllustrations.js` and `MysteryCompanionArt.js`, using the game's existing illustrated 2D style: soft pastel materials, small expressive faces, gold celestial details and restrained glow. No external images or licenses are required. The box and egg have their own artwork. Creature silhouettes, palettes and vectors are shared by the world, spinner, reveal and field guide.

Only one creature is drawn in the world. Cached body/limb bitmaps animate wings, ears, tails or flame independently; species-specific paths hop, rest, orbit, flutter, prance, soar, trace a figure-eight, undulate, trot or rise. Periodic flourishes include a pearl toss, hops, a soaring arc and small starbursts. A boat-layout anchor adapts to hull/tier, boat motion, viewport and realm; a clear overhead lane keeps creatures away from the captain. Rendering culls away from the surface, respects visibility and reduced motion, and uses at most nine tiny analytic particles. The spinner uses 85 cards and a 13.2-second compositor animation, following 2.8 seconds of hatching and ending with a 1.2-second winner pause. It has scoped cleanup; procedural bell sounds respect mute/SFX settings and disconnect after use.

## Verification

```powershell
npm test
npm --prefix functions test
npm run typecheck
npm run build
node tests/mystery-companion.mjs
firebase emulators:exec --only firestore --project demo-starlight-fishing --config firebase.rules-test.json "node --test --test-concurrency=1 functions/tests/companion.emulator.mjs tests/leaderboard.rules.mjs"
```

Browser verification uses isolated saves and blocks production Firebase requests. It covers desktop/phone widths, box reload, egg discovery, hatch/spinner, acknowledgement, renaming, visibility/passive retention, reload, command replay and reduced motion. Screenshots are written to `.qa/companion-*.png`. Database tests use the demo emulator for real concurrent transactions and forbidden client access. Run database test files serially because the existing leaderboard suite clears the shared emulator database between cases.
