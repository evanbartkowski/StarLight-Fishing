# Celestial Showcase and matching collections

The Emporium now has 21 matching collections and 165 distinct cosmetics,
including six original Emporium designs outside the matching sets. The original
13 collections have eight pieces: vessel skin, companion skin, hook, fishing trail, water effect,
player title, profile decoration and aquarium ornamentation. Original collection
products and the first-purchase gift are cosmetic only, with no Gems, gold, XP,
luck, fish, inventory capacity, comfort or production bonuses.

The four original Gem packs and eight original mixed voyage/themed bundles
remain available under their existing rules. Daily free shop gifts are separate
from Daily Check in and do not require a purchase or Stripe configuration.

Three additional five-piece collections cover catch animations, fishing lines,
realm passages, treasure reveals and day/night skies. See [Moments and atmosphere](COSMETIC_MOMENTS.md).

Five signature collections additionally include 25 Gems and capped, level-scaled
gold. Their full details and rotation are in [SIGNATURE_COLLECTIONS.md](SIGNATURE_COLLECTIONS.md).

## Collections

| Collection | Identity | Availability |
| --- | --- | --- |
| Tidecourt of the Sun | Seafoam enamel, shellwork, sunlight and flowering tides | Discover Sunlit Shoals |
| Luminous Nocturne | Violet glass, jade lantern jellies and drifting tendrils | Discover Bioluminescent Trench |
| Orrery of Falling Stars | Sapphire, gold astrolabes and meteor script | Discover Astral Shimmerfall |
| Crown of the Drowned City | Celadon, ancient gold, tridents and drowned arches | Discover Sunken Atlantis |
| Veil of the Skywhales | Pearl silk, cloudfeathers and skywhale silhouettes | Discover Whispering Aether Sea |
| Emberglass Covenant | Obsidian, copper, phoenix feathers and glowing embers | Discover Pyroclast Caldera |
| The Unwritten Hour | Violet enamel, hourglasses, clockwork and paradox rings | Discover Eldritch Chrono Void |
| Winter of the Wandering Stars | Glacial blue, snowpearls, lanterns and ice palaces | Winter season or returning Showcase |
| The Lotus Awakens | Rose enamel, sea-glass, drifting petals and lotus gardens | Spring season or returning Showcase |
| The Midnight Masquerade | Velvet violet, eclipse masks and rose-gold water | October season or returning Showcase |
| The Supporter’s Collection | A lighthouse, warm brass, little lanterns and harborlight | Evergreen; cosmetic only |
| Dawn Navigator | Opal, champagne and first-light ribbons | Gift with the first completed purchase, once per captain |
| Tideglass Keepsakes | Sea-glass, pearlwork and beachcomber keepsakes | Earn all eight through free shop gifts |

Original winter, lotus and masquerade pieces are recognized as members of their
new matching collections. Existing ownership is preserved and receives credit.
Skins preserve existing hull geometry, ship levels, pet anatomy and progression.
Water effects and aquarium ornaments are visual layers, not production upgrades.

## Rotation and prices

Seasonal sale prices, sale countdowns and the new Treasury entry flow are documented
in [Tide Renewal](TIDE_RENEWAL.md). The prices below are the ordinary catalog anchors;
the server can apply larger event discounts to the remaining unowned pieces.

Two collections feature during each fixed 48-hour UTC Showcase window: one realm
collection and one returning seasonal collection. The pool repeats, rather than
claiming permanent scarcity. Seasonal sets are purchasable during their actual
season and when they return to the Showcase. Locked realms remain previewable.
The shared definition table is the authoring point for future collection releases;
new original sets and artwork can join this curated pool without replacing saves.

Each normal matching collection has $20.00 in individually purchasable pieces:
vessel $5, companion $3, hook $2.50, trail $2, water $2, title $1, profile $2,
aquarium $2.50. The regular full-set discount is 15% ($17.00), and the Showcase
discount is 20% ($16.00). Supporter pieces total $25.00, with a genuine 20%
full-set discount ($20.00), and no expiry timer. All prices are one-time USD.

Ownership is read from the private wallet. Subtract the listed standalone values
of owned pieces first; apply the set discount to the remainder, rounded to cents.
An empty set costs zero and is marked collected, rather than opening Checkout.
Individual pieces have no additional set discount. The preview shows listed
contents, ownership credit, remaining contents, exact savings and final total.

The original mixed bundles allocate half their regular price to their cosmetics
and half to their Gems/gold. Existing cosmetic ownership receives proportional
credit against that cosmetic half before the active offer discount. Gem packs
have fixed prices and no ownership credit.

## Free gifts and first purchases

`claimGemShopGift` requires an authenticated, non-anonymous captain, not a paid
account. The server owns the UTC day, claim count and rewards. Each claimed day
gives 1 Gem; visits 1, 5, 9, 13, 17, 21, 25 and 29 also unlock the next Tideglass
piece. Missed days never reset progress. Private `gemShopDaily/{uid}` and
`gemShopGiftReceipts/{uid}_{requestId}` prevent double claims and protect retries
across midnight. Gift ownership survives a local progress reset.

The first verified paid checkout in this program receives the eight-piece Dawn
Navigator gift. A wallet flag and the paid receipt are written in the same
transaction as delivery. Concurrent checkouts and webhook retries award it once.
It contains no additional currency or progression rewards. The gift preview
explains this before purchase, and the verified reward reveal identifies it.

## Trusted quotes and refunds

The version-4 offer API issues a fingerprint of the server-owned offer, price
and exact unowned rewards. Checkout rejects a stale displayed quote and ignores
posted amounts, discounts, ownership, levels and rewards. A created Stripe quote
is held for 31 minutes. Existing open quotes are never silently repriced.

If a player acquires a quoted cosmetic through another purchase before the
earlier checkout is delivered, the earlier payment is refunded in full instead
of charging again for those pieces. No rewards or first-purchase gift are granted
for that refunded order. Its reservation is released after the refund succeeds,
so a fresh checkout can use the updated ownership credit. Refund retries use a
Stripe idempotency key. Pending and completed refunds have distinct client copy.

The existing browser game remains client-reported for ordinary earned gameplay.
Paid and shop-gift ownership, credits, receipts and first-purchase flags use the
server-only wallet. Shared aquarium/profile cosmetics are projected only after
the server verifies wallet ownership; balances and ownership lists stay private.

## Previews and performance

Players can toggle individual pieces, choose any vessel level, drag and magnify
the vessel, pause preview motion, and switch between voyage, aquarium and captain
profile views. Previewing never equips an item or changes progression. Owned
pieces equip in the wardrobe. The aquarium ornament renderer is also used in
the real owner/visitor aquarium; profile decorations appear on captain account
cards, the personal scoreboard banner and aquarium social profiles.

Collection illustrations are original vector scenes. Their rasterized sky is
loaded once per preview; the live canvas uses the same ornament renderers as
gameplay, caps its pixel ratio, and avoids painting when offscreen. Collection cards are
static; only the preview, free-gift accent and reward reveal animate. Reduced
motion changes are applied immediately, with frames, observers and listeners
disposed when a modal closes.

## Release checks

Run normal game/backend tests, typecheck and build. Verify rules and real Admin
SDK transactions in the isolated demo emulator, sequentially to avoid fixture
resets between suites:

```powershell
firebase emulators:exec --only firestore --project demo-starlight-fishing --config firebase.rules-test.json "node --test tests/gem-shop.rules.mjs && node --test tests/leaderboard.rules.mjs && node --test functions/tests/showcase.emulator.mjs"
```

Deploy `gemShopOffers`, `claimGemShopGift`, `claimGemShopRewards`, `buyGemStyles`
and `aquariumAction`, together with the rules, before Hosting. Their static
entries in `functions/functions.yaml` are checked against exported handlers.
Older clients receive only the compatible original catalog until upgraded.

Paid checkout and its webhook still require the configuration and test-mode
activation in [Stripe setup](STRIPE_SETUP.md). Free shop gifts and previews work
while `GEM_SHOP_CHECKOUT_ENABLED` is false; local/mock tests never charge a card.
