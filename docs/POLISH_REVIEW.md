# December 14, 2026 visual polish

## Changes

All artwork is original procedural Canvas/SVG artwork using the existing game
palette and drawing helpers. No new downloaded or generated image assets are required.

| Area | Result |
| --- | --- |
| Quasar Crown Squid | Flowing eight-arm silhouette, suckers, nebula mantle, accretion crown, bipolar light jets and fixed-count star motes. |
| Mermaids | Native creature rendering replaces the default raster mesh. Saved hair/tail palettes remain, with asynchronous hair, arm, tail and fluke motion and distinct family silhouettes. External asset authoring tools remain available explicitly. |
| Moonveil Sky Manta | Layered translucent wings, fine ribs, trailing filaments, pearl brow, crescent and restrained drifting stars. |
| Golden Coelacanth | Removes the accidental black outline around the upper highlight, refines the eye/face, and sheds twelve bounded gold motes. |
| Crowned Reef Leviathan | Armored reef-dragon silhouette, branched crown, predatory brow, breathing jaw, teeth and layered scales. |
| Tardigrade | Smaller artwork with a softer eye and mouth tube. Game statistics are unchanged. |
| Profile | Subtle static glow on voyage and gambling statistic numbers. |
| Aquarium decorations | Faceted crystal material, beveled masonry, window inlays, plant veins and shaded leaves. Static architecture is cached; living decorations continue animating. |
| Tip jar | 1119 gold displays/collects as 1100. Smaller values use ten-gold or single-gold steps. Uncollected gold and fractional earnings remain in the jar. |
| Realm completion | The live realm resumes underneath a transparent scene of three nearly invisible chains separating and fading. The overlay does not intercept input, has bounded artwork, and cleans up on completion, abort or page hiding. |
| Atmosphere | Frame-rate-independent 10-second weather and 12-second sky envelopes crossfade rain, fog, clouds, stars, sky colors, underwater rays and reflections. Gameplay weather/time changes remain authoritative immediately. |
| Starlight Tide blessing | Verified pass receipts open a purchase welcome. Daily rewards have a dedicated celestial dialog, once-per-day automatic prompting, server-authoritative claims and a settled Continue action. Prompts wait through account entry, aquarium views and realm ceremonies. |
| Mystery crates | Responsive six-theme shelf, engraved detail and rivets, hover/focus glow, a lifting lid and opening light seam. Offscreen cards skip rendering; reveal particles stop with their canvas. Odds/reveal dialogs are centered and scroll within narrow screens. |

## Verification

- 590 client tests and 113 Functions tests pass. Behavioral coverage includes
  rounded-tip collection without lost remainders, continuous atmosphere envelopes,
  native mermaid palettes/paths and bounded chain scenes.
- Browser mermaid-family checks pass at 1280px and 390px: 17 creatures, 204 poses,
  five family silhouettes, saved colors, reduced motion, thumbnails, aquarium
  animation and legendary discovery.
- Aquarium browser checks pass at both widths: 38 distinct backgrounds, ten animated
  keepsakes, five reward designs, balanced Canvas state and actual placements.
- All 34 cached decoration variants retain at least 99.7% of native painted-pixel
  coverage, allowing small antialiasing differences.
- Browser blessing checks pass: purchase welcome, exactly one claim on Continue,
  no repeated automatic prompt, daily popup, 30-day status and no mobile overflow.
- All six crate designs pass desktop/mobile hover, lid and light-seam checks.
  Drop rates remain available before opening. Reduced-motion reveal immediately
  shows its result without animation. Profile renders 18 glowing voyage statistics.
- The actual realm cinematic hands off to the visible live world and one transparent,
  noninteractive chain canvas. Reduced-motion and aborted scenes remove the canvas.
  The long narration clock was accelerated only in the local test fixture.
- Production build and favicon checks pass. The existing large-bundle warning remains.

Final headless Chromium performance sample: six revised creatures submitted in
0.54 ms per render batch; live scene median frame interval 16.7 ms and 95th
percentile 16.8 ms. Seven static decoration samples take approximately
0.029–0.041 ms each natively and 0.0013–0.0015 ms cached. These are local CPU
submission/frame timings, not a guarantee for every device or GPU.

Ignored `.qa/output/playwright` contains the final creature gallery, blessing,
crate, odds, profile and realm-handoff screenshots. Visual fixtures use local
state and stubbed reward responses; no real purchase or production captain save
was created for the art checks. Live checkout retains its existing closed state;
see [STRIPE_REVIEW.md](STRIPE_REVIEW.md) for payment readiness.

## Release

Code release `801fbdf` was pushed to `origin/main` and deployed successfully on
December 14, 2026. Hosting, Firestore rules and five Node 22 functions were released:
`aquariumAction`, `gemShopOffers`, `claimGemShopRewards`, `createGemCheckoutSession`
and `stripeWebhook`. The aquarium function supplies rounded collections; the shop
functions expose the verified pass-receipt type used by the purchase welcome.

At 12:55 p.m. Eastern, both `https://starlightfishing.com` and
`https://starlight-fishing.web.app` returned HTTP 200 and exact SHA-256 matches for
all five entry assets, including main JavaScript, world/art modules and CSS.
Main asset: `main-CWDC2G5i.js`, SHA-256
`044cae045d08631e4861d9c07b5d292d7029428a143f1edcfd807654585d47d6`.

Fresh live browser checks on both origins passed the blessing hero, six detailed
crate cards, hover light/lid effects, mobile odds-dialog bounds and no document
overflow at 1280px/390px, with no page exceptions. Deployed payment probes passed:
signed harmless event 200, tampered signature 400, webhook GET 405 and guest
checkout 401. The public catalog still reports checkout disabled, Managed Payments
enabled and exclusive tax. Two isolated payment security-rule emulator tests pass.
