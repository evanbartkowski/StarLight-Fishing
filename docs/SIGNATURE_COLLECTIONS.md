# Signature collections

Five new collections add 40 permanent cosmetics, bringing the Emporium to
21 matching collections and 165 cosmetics. Each includes vessel, companion,
hook, trail, water, title, profile and aquarium cosmetics.

| Collection | Art direction | Special lifelong form | Exclusive title |
| --- | --- | --- | --- |
| Celestial Voyager | Sapphire cosmic silk, star-chart sails, silver constellations | Cosmic fox | Starbound Voyager |
| Eternal Sakura | Ivory lacquer, flowering branches, warm lanterns, drifting pink petals | Sakura spirit fox | Keeper of Eternal Spring |
| Abyssal Sovereign | Obsidian, amethyst crystal, runes, translucent shadow wings | Shadow dragon | Sovereign of the Abyss |
| Heaven's Embrace | Ivory feathers, gold inlay, halos, soft first light | Radiant phoenix | Blessed by the Heavens |
| Dreams of Atlantis | Pearlglass facets, coral, iridescent aquatic light | Aquatic dragon | Heir of the Lost Kingdom |

Special forms replace the appearance of the matching lifelong fox, dragon or
phoenix. Other owned crew pets retain their anatomy with matching coats,
markings and aura. The companion preview explicitly names the required species.
No pet, companion ability or progression is included. Existing ownership, bond
level, behavior, name and benefits are preserved.

## Pricing and rewards

Standalone cosmetic prices are vessel $8.00, companion $5.00, hook $3.00,
trail $3.00, water $2.50, title $1.50, profile $3.50 and aquarium $3.50: $30 total.
During its Showcase window, a full bundle is 20% below the actual unowned
standalone values ($24.00 when none are owned). Seasonal events can increase this
to 40% ($18.00); the server supplies the actual price and expiration. Credit owned pieces first, then
apply the discount. The existing quote, receipt, duplicate-refund and ownership
protections also cover these bundles.

Each full bundle includes 25 Gems and server-computed `scaledGold(.15, state)`,
capped at 20,000 gold. Examples: level 0 / realm 1 gives 30; level 20 / realm 1
gives 1,350; level 100 / realm 7 is capped at 20,000. The quote reads the saved
captain progression on the server, rather than posted amounts or levels. The
display shows exact gold for a signed-in captain; guests see the scaling and cap
and are asked to sign in for a quote. Gems and gold are included bonuses, not
invented list-price anchors. Individual pieces contain no currency.

Each full bundle can be purchased once per captain. Cosmetics unlock at verified
fulfillment; Gems credit the private wallet, and gold is applied through the
revisioned save claim. Retries never repeat delivery. If all cosmetic pieces are
already owned, the bundle is marked collected and cannot create a zero-price
currency checkout. Existing bundles, free gifts and first-purchase gifts retain
their contents; seasonal prices follow the event calendar. No signature cosmetic changes stats, luck, fish value,
loot odds, aquarium production or other gameplay rules.

## Rotation and compatibility

Every fixed 48-hour UTC Showcase window features one signature collection,
alongside the existing realm and seasonal picks. All five signature collections
return within a ten-day cycle. Other collections remain previewable, with a
server-timed return countdown. There is no permanent-scarcity claim.

Catalog version 4 exposes these products. Version 3, version 2 and legacy callers
receive compatible offers and Showcase IDs. Existing saves normalize known owned
IDs; all 13 cosmetic slots remain unchanged.

## Art and validation

The original vector/canvas artwork in `SignatureArtwork.js` supplies the actual
vessel ornaments, clipped sail patterns, hooks, trails, ripples, companion forms,
aquarium scenery and matching profile illustrations. Every bundle has an animated
promotional canvas. The previews use the same renderers, offer individual layers,
and include Voyage, Companion, Aquarium and Profile views. Promo canvases cap at
24 FPS, skip drawing offscreen and release observers and animation frames when
the shop closes. Reduced motion produces static compositions.

The art targets are recorded in [signature-art-manifest.json](signature-art-manifest.json).
Review includes native companion size, all nine ship levels and eight hulls,
desktop and narrow layouts, animation, alpha compositing and unchanged gameplay
state. This release uses authored procedural vector assets, so the browser's
render matrix and screenshots validate the emitted pixels instead of raster-file
dimension/alpha scripts.

Paid checkout and Stripe fulfillment still require the activation described in
[STRIPE_SETUP.md](STRIPE_SETUP.md). Preview and free-gift availability do not
imply that paid checkout is active. No live card was charged by the test suite.
