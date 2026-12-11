# Starlight Emporium

The [Celestial Showcase expansion](CELESTIAL_SHOWCASE.md) adds matching eight-piece
collections, ownership credits, daily free gifts and first-purchase cosmetics.
Its version-2 catalog and pricing details supersede the original presentation
described below; the original four Gem packs and mixed bundles remain supported.

The Gem Shop is a celestial harbor with a reflecting water scene, original vector
product art, live cosmetic previews, an owned collection and a verified reward
reveal. Reduced motion uses a still scene and removes particle bursts. The modal
owns and disposes its animation frame, countdown timer and visibility listener.
Guests can browse every design and continue earning Gems through play.

## Catalog and value

`functions/shared/GemShopCatalog.js` is shared display data and the server's
canonical product catalog. Amounts are integer USD cents. There are four repeatable
gem packs (10/$1.99, 35/$4.99, 100/$9.99, 250/$19.99) and eight single-purchase
bundles, including the captain's anniversary bundle when eligible.

| Bundle | Regular USD | Gems | Gold units | Exclusive cosmetics | Unlock |
| --- | ---: | ---: | ---: | --- | --- |
| First Light / Starter | 4.99 | 25 | .35 | Moonwake vessel finish | Everyone |
| Astral Navigator / Advanced | 9.99 | 60 | .55 | Orrery hook, Starfall effect | Level 15 or realm 3 |
| Master Voyager | 19.99 | 140 | .8 | Sovereign vessel, Astral Court companion skin | Level 35 or realm 4 |
| Celestial Sovereign | 24.99 | 200 | 1 | Aurora vessel, Seraph hook, Starfall effect | Level 50 or realm 6 |
| Winter of the Wandering Stars | 12.49 | 60 | .45 | Winter Halo companion skin, Solstice effect | Everyone |
| The Lotus Awakens | 12.49 | 60 | .45 | Lotus vessel, Pearl Masquerade companion skin | Everyone |
| The Midnight Masquerade | 12.49 | 60 | .45 | Eclipse hook, Astral Court companion skin | Everyone |
| Another Year Beneath the Stars | 9.99 | 70 | .45 | Pearl Masquerade, Starfall effect | Account anniversary |

Gold is `round10(min(500000, (180 + 22 * level²) * (1 + .12 * (realm - 1))) * units)`.
Level is bounded to 0–100, realm to 1–7. Each bundle's gold is available once per
captain, across all offer rotations. Repeatable gem packs contain no gold.
Cosmetics have no luck, XP, fish value, capacity or other gameplay bonuses.
Companion skins recolor the four crew pets and add animated diadems; the same
diadems fit lifelong companions without replacing their species artwork.
Vessel finishes preserve ship geometry, upgrades, exotic hulls and angler anchors.

## Real offer windows

Featured themed offers rotate on fixed three-day UTC boundaries for 10% off.
The same themed bundle is available at its regular price outside its promotion.
Winter runs December 1–January 5, spring March–April, and the masquerade October,
with 20% discounts. These collections return; the UI makes no permanent-scarcity
claim. A captain's anniversary uses Firebase Auth's trusted creation date, begins
after the first year and runs for seven UTC days at 20% off. It remains one
purchase per captain, rather than an annual source of repeated rewards.

The client anchors countdowns to `serverNow` with `performance.now()`, refreshes
after tab visibility changes, disables ended offers, and backs off failed
expiration refreshes. Checkout recomputes eligibility and the offer window on the
server. Its immutable quote holds the price and exact rewards for 31 minutes;
a valid paid session can be delivered after the storefront window closes.

## Payment and delivery boundary

- `gemShopOffers`: sanitized public catalog; signed-in progression is read from
  the private cloud save. No posted level, rewards, price, discount or clock is
  accepted as authority. Only a verified owner's receipt can be returned.
- `createGemCheckoutSession`: authenticated, server-priced Stripe `price_data`,
  durable request IDs, per-captain rate limits, one-time bundle reservations and
  a Stripe idempotency key. Reusing a request with another offer is rejected.
- `stripeWebhook`: verifies the raw Stripe signature; validates paid status,
  session, owner, quote hash, amount and currency; updates wallet and receipt in
  one Admin transaction. A second paid checkout for an already-delivered bundle
  is refunded with an idempotency key. Failed refunds remain pending for retry.
- `claimGemShopRewards`: atomically adds the frozen gold and permanent ownership
  to a matching cloud-save revision. A receipt cannot award gold twice. Gold
  waits for this safe reconciliation rather than asynchronously overwriting a
  save while someone is fishing. Pending deliveries survive lost redirects.
- `buyGemStyles`: canonical token allowlist, server-read earned Gems, paid-wallet
  debit, ownership, revision and durable receipt in one transaction. It replaces
  the former client-priced direct Firestore debit. Regenerate its allowlist with
  `node scripts/generate-cosmetic-prices.mjs` when ordinary style catalogs change;
  the game test suite checks complete price parity.

`players/{uid}` is owner-readable and client-write-denied. Orders, reservations,
limits and receipts are server-only. A success URL is never payment proof. Owned
premium cosmetics can be restored from the wallet after a local progress reset.

The existing game remains a client-reported save system: earned Gems, level,
realm discovery and ordinary offline progression can be edited by a modified
client. This release protects paid-wallet mutations and commerce receipts; it
does not make the entire browser game server-authoritative. Ordinary manual
refunds and chargebacks still require operator review; automatic refund handling
here is specifically for duplicate bundle payments.

## Activation and validation

See [Stripe setup](STRIPE_SETUP.md). Checkout stays disabled unless the server
environment sets `GEM_SHOP_CHECKOUT_ENABLED=true`. Browsing, previews, equipping
owned items, earned Gem purchases and secure paid-wallet spending work separately.

Run `npm test`, `npm test --prefix functions`, `npm run typecheck`, `npm run build`,
and the isolated rules emulator:

```powershell
firebase emulators:exec --only firestore --project demo-starlight-fishing --config firebase.rules-test.json "node --test tests/gem-shop.rules.mjs tests/leaderboard.rules.mjs"
```

The tests cover price tampering, eligibility, UTC expiry, bounded gold, revision
conflicts, concurrent webhook retries, late payments, duplicate refunds and their
retry, legacy receipts, private records, and direct-wallet-write rejection.

The Moments & atmosphere expansion adds independently equipable catch, line,
realm travel, treasure and sky cosmetics: [COSMETIC_MOMENTS.md](COSMETIC_MOMENTS.md).
