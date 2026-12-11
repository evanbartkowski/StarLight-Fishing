# Stripe setup for the Starlight Emporium

The [Celestial Showcase](CELESTIAL_SHOWCASE.md) also uses this payment flow.
Deploy the updated `createGemCheckoutSession` and `stripeWebhook` when activating
paid checkout so ownership credits, stale-ownership refunds and the first-purchase
gift use the current canonical catalog. `claimGemShopGift` is separate and works
without Stripe secrets.

The browser uses hosted Stripe Checkout. The server owns the catalog, integer USD
prices, discounts, exact rewards, offer deadlines and delivery receipts. New
products use server-owned `price_data`; no Dashboard Price IDs or frontend Stripe
key are required. See [Gem Shop architecture and catalog](GEM_SHOP.md).

## Current activation requirement

Checkout is disabled by default. On December 10, 2026, production inspection found
neither `STRIPE_SECRET_KEY` nor `STRIPE_WEBHOOK_SECRET` in the `starlight-fishing`
Firebase project's Secret Manager, and neither Stripe function was deployed.
The storefront and non-payment functions can be deployed independently. Do not
enable the checkout flag until the following setup and test-mode flow are complete.

## Configure payment functions

Use the existing Firebase project and Node 22. Set secrets interactively; do not
commit credentials or paste them into chat or a document:

```powershell
firebase functions:secrets:set STRIPE_SECRET_KEY --project starlight-fishing
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET --project starlight-fishing
```

In Stripe Workbench, register this HTTPS endpoint for
`checkout.session.completed` and `checkout.session.async_payment_succeeded`:

`https://us-central1-starlight-fishing.cloudfunctions.net/stripeWebhook`

Use that endpoint's signing secret for `STRIPE_WEBHOOK_SECRET`. The Stripe API key
and webhook secret must belong to the same account and payment mode. The function
verifies the exact raw request body before it reads or credits an order.

In the gitignored `functions/.env.starlight-fishing` file, set:

```dotenv
APP_URL=https://starlightfishing.com
GEM_SHOP_CHECKOUT_ENABLED=false
```

Then deploy the payment functions and catalog:

```powershell
firebase deploy --only "functions:gems:createGemCheckoutSession,functions:gems:stripeWebhook,functions:gems:gemShopOffers,functions:gems:claimGemShopRewards,functions:gems:buyGemStyles,functions:gems:buyPremium,functions:gems:aquariumAction,firestore:rules" --project starlight-fishing --non-interactive
```

The old Price-ID checkout path remains for compatibility. Only that legacy path
uses `STRIPE_PRICE_POCKET`, `STRIPE_PRICE_CHEST`, `STRIPE_PRICE_VAULT`, and
`STRIPE_PRICE_ARMORY`; expected prices are $1.99/$4.99/$9.99/$19.99 for
10/35/100/250 Gems. The new shop does not need those variables.

## Verify before enabling real checkout

Use Stripe test mode in an isolated test environment or local Functions emulator
with `.secret.local` and an enabled local flag. Register or forward the webhook
using the signing secret belonging to that endpoint. Do not use a real card.

1. Sign in as a test captain and sync progress. Compare the displayed USD amount,
   exact scaled gold and cosmetics with the Stripe checkout.
2. Complete a test payment. Confirm one paid receipt, one wallet credit and one
   gold claim. Refresh, sign out/in, and replay the webhook: nothing is duplicated.
3. Cancel a checkout; no rewards should appear. An unpaid or forged success URL
   must never reveal rewards. A delayed webhook must leave a pending confirmation.
4. Exercise concurrent checkout requests, an expired offer, and a stale save
   revision. One-time bundles must not charge twice or award twice. Verify a
   duplicate paid-session refund and a refund retry in Stripe test mode.
5. Check the guest, offline, narrow-screen and reduced-motion paths. Confirm that
   owned items remain reusable and no style grants gameplay stat bonuses.

After test mode passes and live-mode secrets and the live endpoint are configured,
set `GEM_SHOP_CHECKOUT_ENABLED=true` and redeploy `gemShopOffers` and
`createGemCheckoutSession`. The flag is checked server-side; changing browser data
cannot enable payments. Return it to false to close checkout without hiding the
collection or preventing already-paid delivery.

## Delivery records and operations

Keep `gemShopOrders`, `gemShopClaims`, `stripeReceipts`, and `premiumReceipts`.
They provide durable retry protection. A webhook failure responds with HTTP 500
so Stripe can retry; it never sends a successful response after a partial credit.
Duplicate bundle payments use an idempotent Stripe refund, and failed refunds
remain marked for retry. Review ordinary refunds and chargebacks operationally;
this release does not automate their game-state reversal.

Local suites use mock Stripe sessions and SDK-signed raw webhook fixtures. They
do not charge a card or prove that the production Stripe account is configured.
