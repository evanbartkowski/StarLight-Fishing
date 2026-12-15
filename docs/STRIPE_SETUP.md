# Stripe Managed Payments operations

Current account, resources and evidence are recorded in [STRIPE_REVIEW.md](STRIPE_REVIEW.md).
All shop payments remain **one-time**. The 30-day pass does not auto-renew.

## Installed configuration

Use **Mesachi Studios**, live account `acct_1UmRnaFJbzUO6UiG`.
The replacement live API key is already installed as Firebase `STRIPE_SECRET_KEY`
version 3. The live webhook signing secret is `STRIPE_WEBHOOK_SECRET` version 1.
Do not reinstall keys just to enable the shop. No publishable key is required for
the existing browser redirect to Stripe-hosted Checkout.

Gitignored `functions/.env.starlight-fishing` contains these non-secret settings:

```dotenv
APP_URL=https://starlightfishing.com
GEM_SHOP_CHECKOUT_ENABLED=true
STRIPE_MANAGED_PAYMENTS_ENABLED=true
STRIPE_ACCOUNT_ID=acct_1UmRnaFJbzUO6UiG
STRIPE_MODE=live
STRIPE_TAX_ENABLED=false
STRIPE_TAX_CODE=txcd_10201000
STRIPE_TAX_BEHAVIOR=exclusive
```

`STRIPE_TAX_ENABLED=false` disables the old direct-tax request parameters.
Managed Payments itself handles tax. Do not send `automatic_tax`, a payment-method
configuration, or an Adaptive Pricing override in its Checkout Sessions.
The retained direct-only `STRIPE_PAYMENT_METHOD_CONFIGURATION` value is ignored
for Managed Payments. No live seller tax registration was added or inferred.
See [Stripe's Managed Payments instructions](https://docs.stripe.com/payments/managed-payments/update-checkout).

Use Node 22 and Stripe SDK 23.3.0. Managed Payments requests explicitly use
`2026-02-25.preview` from the user's blueprint, with `ui_mode: hosted`,
`mode: payment`, stored default Price IDs and `managed_payments.enabled: true`.
The February preview's hosted enum differs from newer APIs' `hosted_page`.
Do not change a reserved operation's parameters or API version during a retry.

Products/default one-time Prices are created and recovered by deterministic ID.
The [reference catalog](STRIPE_CATALOG.json) lists all 187 verified Products
and default one-time Prices. Quotes can vary by level, season and prior ownership.
The backend reuses identical variants and provisions changed quotes on demand.

## Owner review and checkout controls

The deployed shop was already enabled when checked. The controls below describe
the current switch and rollback procedure.

1. Open [Managed Payments settings](https://dashboard.stripe.com/settings/managed-payments)
   in **Mesachi Studios live mode**. Review/complete any enrollment or terms shown.
   The live API accepted an unpaid Managed Payments Session with tax liability
   `stripe`; that probe was expired without a charge. Dashboard enrollment itself
   was not inspected in this session.
2. Payment operation alerts are configured for `evanbartkowski1@gmail.com` through
   enabled Google Cloud alert policy `6988425695597005257`. Verify email delivery.
   Add that support email in Stripe's business profile and link the published contact, terms,
   refund and privacy pages. Review delivery failures in Stripe Workbench and
   unresolved `refundPending` receipts.
3. Review eligibility for digital currency, randomized crates, the in-game casino
   and the 30-day pass with Stripe. Replace the broad API key with a tested,
   restricted server key from Dashboard. Keep the webhook signing secret separate.
   To change availability, edit the checkout flag and redeploy both functions.

```powershell
cd C:\Users\evan\Documents\StarLight-Fishing-main\StarLight-Fishing-sync
npx --yes --package=node@22 --call "firebase deploy --only functions:gems:createGemCheckoutSession,functions:gems:gemShopOffers --project starlight-fishing --non-interactive"
```

4. Open the game, sign in to your captain account and check a pack's quoted price
   and rewards. Follow Checkout through tax calculation. A real paid production
   smoke test must be explicitly intended: never use test cards in live mode.
   Confirm one receipt, one wallet credit and one gold claim after Stripe payment
   confirmation. Check the signed-in return screen and webhook delivery log.

To close purchases again, set the enable flag false and redeploy the same two
functions. Paid fulfillment/refunds continue; never disable the webhook to close
new checkout creation.

## Deployment and webhook

The release includes checkout creation, webhook handling, offer catalog, reward
claim, client messaging and the explicit private operation/event security rules.
To redeploy the reviewed integration, first check the intended checkout flag.

```powershell
npx --yes --package=node@22 --call "firebase deploy --only functions:gems:createGemCheckoutSession,functions:gems:stripeWebhook,functions:gems:gemShopOffers,functions:gems:claimGemShopRewards,functions:gems:claimGemPassDaily,functions:gems:paymentAccount,functions:gems:paymentAdmin,firestore:rules,firestore:indexes,hosting --project starlight-fishing --non-interactive"
```

Use the existing endpoint `we_1UmSwuFJbzUO6UiGMBf04gf5`:

https://us-central1-starlight-fishing.cloudfunctions.net/stripeWebhook

It subscribes to:

- `checkout.session.completed`, `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`, `checkout.session.expired`
- `refund.created`, `refund.updated`, `refund.failed`
- `charge.refunded`, `charge.dispute.created`, `charge.dispute.updated`,
  `charge.dispute.closed` for operational follow-up

The endpoint snapshot API is `2026-11-18.endive`. Raw signatures are verified,
then current Session/Refund objects are retrieved rather than trusting event
snapshots. API and webhook secrets must match the endpoint's account and mode.

If rotating a key later, install it interactively with placeholders in server
configuration; never put the value in a command, source file, browser code or chat:

```powershell
firebase functions:secrets:set STRIPE_SECRET_KEY --project starlight-fishing
firebase functions:secrets:set STRIPE_WEBHOOK_SECRET --project starlight-fishing
```

Redeploy secret-consuming functions after rotation. Do not submit an empty secret.

## Testing and recovery

The existing **Mesachi Studios sandbox** is `acct_1UmODFFUZKcVFJPI`.
Local utilities select Firebase API secret version 1 and assert test mode/account;
they never use the live key for test payments. The Stripe connector currently
exposes only the live account, so sandbox SDK calls used the existing test key.
Test Firebase Auth/Firestore were isolated demo emulators; no cloud captain saves
were changed. The full Managed Payments browser payment, duplicate full-tax refund,
actual Stripe-signed CLI deliveries and gold claims passed. See the review for
exact IDs, totals and limitations. Foreign-currency presentment has mocked coverage.

Run complete client and Functions suites plus the focused payment rules suite
against an isolated Firestore emulator, then build before releasing. Do not use
production Firestore for fixtures. Hosted Checkout returns alone cannot award gems;
status/claims always require the signed-in receipt owner.

Preserve `gemShopOrders`, `gemShopClaims`, `stripeProducts`, `stripeEvents`,
`stripeReceipts` and related durable receipts. Do not delete a request record to
retry or manually add gems for a payment. Unknown Stripe outcomes retain their
exact parameters and idempotency keys. Recover a lost Product response by its
known ID; recover a Session/Refund through its saved ID or original stable key.

For paid-but-undelivered orders, first use Purchase history → Check delivery.
The owner or an operator with a server-issued **paymentAdmin** custom claim can
reconcile a Session. Recovery rechecks Stripe and retries fulfillment under
the original receipt identity. Revenue, catalog and dispute links lead to
the access-controlled Stripe Dashboard. A captain name never grants access.

For persistent delivery failures, locate the stored Session or its `orderId`
metadata in Workbench. Correct the reported error and resend its signed completion
event. The handler retrieves current data and atomically awards once, even if the
browser never returns. A missing/not-ready order returns 500 for retry.

For a duplicate refund, `pending` and `requires_action` are not completed refunds.
Failed/canceled refunds stay blocked and need operator attention. Resend an event
to reconcile the saved Refund ID. If creation timed out before its ID was saved,
resend the Checkout event to retry the original refund operation, never issue a
second refund under a new key. Full duplicate refunds include tax. Ordinary
support refunds and disputes require a recorded operator decision about previously
delivered/spent game rewards; the webhook records follow-up without deleting them.
