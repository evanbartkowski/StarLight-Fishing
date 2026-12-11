# Firestore schema and rollout

No SQL database is used. Schemas below describe existing documents and additive
collections. Never copy Stripe secret keys into the frontend or Firestore.

| Path | Fields / ownership |
| --- | --- |
| `players/{uid}` | `gems: nonnegative integer` is the server wallet (purchased Gems and received tips); `cosmetics: string[]`; `updatedAt: Timestamp`. All client writes are denied. Canonical Admin transactions handle debits, ownership, Stripe credits and tips; bundleProducts and pendingBundles hold durable collection/delivery state; firstPurchaseBonused prevents repeated first-purchase gifts. |
| `captainSaves/{uid}` | `snapshot: JSON string`, `revision: positive integer`, `updatedAt: Timestamp`. Premium purchases and tips update both snapshot and revision atomically. Client accepts both to avoid a stale subsequent cloud write. |
| snapshot `gems` | Earned Gems, separate from the wallet. Defaults to zero. Existing offline client trust model retained. |
| snapshot `cratePityCount` | Persistent **pity_counter**; integer 0–9, default zero. Reset on Epic/God; after nine other results, next result is guaranteed Epic/God. |
| snapshot `inventory[]` | **crates_inventory** is the subset with `isCrate === true && !unboxed`. Fields: `instanceId`, `id`, `crateRank` (1–5), `category: 'crate'`, `rarity`, `value`, `unboxed`. No second mutable copy of the vault is introduced. |
| snapshot fish inventory | Adds `weightClass`, `mutation`, `isBoss`; existing size, weight, scale, shiny/crown and speciesId retained. |
| snapshot premium metadata | `unlockedSoundtracks: string[]`, `boatSkins: string[]`, `boatSkin: string`; legacy upgrades/ownership remain intact. |
| `daily_tips/{visitorUid}_{utcDay}` | `uid`, `day = floor(serverMilliseconds/86400000)`, `count: 1..3`, `requests: string[]`, `updatedAt`. One transaction checks this document, spends a coin in visitor save and credits one host wallet Gem. Three tips total across all hosts. Self-tips rejected. |
| `aquariums/{uid}` | `username`, `theme`, `items[]` (display metadata only), `updatedAt`. Published by authenticated callable from private save; visitors use callable. No private snapshot or balances returned. |
| aquariumSanctuaries/{uid} | Server-only authoritative sanctuary: versioned care, owned decorations/backgrounds, layout, food, offspring, nurseries, six genes, bounded gifts, cooldowns and private HMAC seed. Owner cache in snapshot aquarium.sanctuary excludes the seed. |
| sanctuaryReceipts/{uid}_{requestId} | Server-only durable operation signature and creation time. Written atomically with account purchases/rewards; retain for uncertain-response recovery. |
| sanctuaryVisitors/{hostUid}_{visitorUid} | Server-only last counted UTC day and persistent liked flag. Prevents repeated daily visits/likes. |
| sanctuaryFeeding/{visitorUid}_{utcDay} | Server-only daily fed host IDs; at most three, once per host. |
| `aquariumTipReceipts/{visitorUid}_{requestId}` | Server-only durable tipping receipt with `uid`, `host`, `day`, `createdAt`. Prevents duplicate coin debits and Gem credits even when a retry crosses midnight UTC. Retain these receipts. |
| `premiumReceipts/{uid}_{requestId}` | `uid`, `kind`, `cost`, `earnedSpent`, `paidSpent`, `createdAt`. Created in same transaction as debit and delivery. Durable idempotency marker. |
| `gemShopDaily/{uid}` | Server-only last claimed UTC day and cumulative free-shop visit count. |
| `gemShopGiftReceipts/{uid}_{requestId}` | Server-only daily reward receipt, including cross-midnight retry recovery. |
| Snapshot cosmetic loadout | Known owned IDs in 13 slots: vessel, companion, hook, fishing, water, title, profile, aquarium, catch, line, transition, treasure, sky. Shared profile/aquarium appearances are validated against wallet ownership. |
| `gemShopOrders/{uid}_{requestId}` | Server-only immutable catalog quote, rewards, Stripe URL/session and fulfillment flag. |
| `gemShopClaims/{uid}_{productId}` | Server-only one-time reservation and delivered session; retained permanently. |
| `gemShopLimits/{uid}` | Server-only checkout creation rate window and count. |
| `gemCheckouts/{stripeSessionId}` | `uid`, `packageId`, `gems`, `amountTotal`, `currency`, `priceId`, `fulfilled`, `createdAt`. Legacy immutable order intent; new orders contain uid, orderId and version 1. |
| `stripeReceipts/{stripeSessionId}` | `uid`, `gems`, `eventId`, `creditedAt`. Transaction log and idempotency key; new receipts also contain canonical rewards, claimed status, and duplicate-refund state. |
| `catchAnnouncements/{uid}_{instanceId}` | `createdAt`; persistent retry-deduplication marker. |
| `fleetMessages/{id}` | Existing message fields; server may create `kind: 'event'`. Client create rule continues to permit only `kind: 'player'`. |

LocalStorage also stores `_pending_purchase` and `_sanctuary_pending` per account during uncertain network
responses. Retrying resolves the previous request before allowing another debit.

## Migration behavior

1. Back up production saves using your established Firestore export process before
   rollout. This pass has not run a production export or migration.
2. The save loader defaults missing fields and clamps existing pity counters to
   0–9. Existing crate metadata recovery remains active. Existing inventory IDs,
   owned items, realms, coins and wallet balances are preserved.
3. New collections are created lazily by Admin transactions. There is no backfill
   of paid Gems, no re-awarding old achievements, and no destructive document rewrite.
4. Deploy the updated rules and functions together. Admin-only collections are
   explicitly denied to client reads/writes; sanitized callables serve public data.
5. Configure Stripe secrets, register the webhook, and complete the test-mode
   flow in [Stripe setup](STRIPE_SETUP.md). New offers use server-owned price_data.
   Checkout remains off until GEM_SHOP_CHECKOUT_ENABLED is true.
6. Deploy `createGemCheckoutSession`, `stripeWebhook`, `buyPremium`,
   `aquariumAction`, `serverClock`, `announceCatch`, and existing radio-retention
   functions. Register Stripe Checkout completion events and verify test-mode
   fulfillment/retries before live enablement.

Webhook fulfillment validates the paid session against the private order and
credits the wallet, creates its receipt and fulfills the order in one Firestore
transaction. An exception commits none of those writes; a 500 response allows
Stripe retry. Failure before payment never grants Gems. Chargeback/refund policy
is separate from failure rollback and is not automated here.

See [Stripe fulfillment guidance](https://docs.stripe.com/payments/checkout/fulfill-orders)
and [signature verification](https://docs.stripe.com/webhooks/signature).

The sanctuary public projection includes the selected background, tier, bounded placements, current comfort styles and display-only care/lineage. It excludes the private generation seed, rewards, pantry, owned-shop inventory, paid balances and pair attempts. See [Ocean Sanctuary](AQUARIUM_SANCTUARY.md) for clocks, limits and emulator checks.
