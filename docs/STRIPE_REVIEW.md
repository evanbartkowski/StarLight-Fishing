# Stripe integration review

Updated December 14, 2026 for starlightfishing.com in StarLight-Fishing-sync.

## Accepted integration

Use **Mesachi Studios**, live account `acct_1UmRnaFJbzUO6UiG`, with Stripe
Managed Payments. The official `stripe_implementation_planner` guide
`iguide_61VvqziututpdpQVX41FJbzUO6UiG` reached accepted status for browser-based,
full-page hosted Managed Payments. It supersedes the earlier direct Payments guide.

The user explicitly selected **existing one-time purchases**, overriding the pasted
blueprint's subscription template. Gems, cosmetics and the nonrenewing 30-day pass
use `mode: payment`. There are no automatically renewing subscriptions.

The confirmed Product tax code is `txcd_10201000`, with exclusive USD Prices:
applicable tax is added at Checkout. Managed Payments controls tax calculation,
payment methods and Adaptive Pricing. Do not pass `automatic_tax`,
`adaptive_pricing`, `payment_method_configuration` or `payment_method_types` in
Managed Payments Session requests. The older direct Stripe Tax path remains
compatible with existing orders; its seller-registration requirement does not
apply to the Managed Payments path. No live seller tax registrations were added.

References: [Managed Payments setup](https://docs.stripe.com/payments/managed-payments/set-up),
[update Checkout](https://docs.stripe.com/payments/managed-payments/update-checkout),
[eligibility](https://docs.stripe.com/payments/managed-payments/eligibility).

## Implementation

- Firebase Auth authorizes every purchase and receipt/reward claim for its owner.
  Guests cannot purchase. The browser follows the returned Stripe URL using
  `location.assign`; a return URL or Session ID never authorizes a reward.
- Server-owned quotes freeze price, rewards, expiry, account/mode, tax behavior
  and API version before contacting Stripe. Repeated requests retain their
  original Session, including fulfilled/refunded requests after expiry.
- Managed Payments uses a real Product and its default one-time Price. A quoted
  SKU has a deterministic Product ID derived from account/mode, catalog item,
  price and rewards. Different sale prices and scaled bundles get separate SKUs;
  identical quotes share resources without putting customer identity on Products.
- `stripeProducts` records reserve exact parameters/idempotency keys before API
  calls. Recovery retrieves the known deterministic ID, never searches/lists for
  lost work. Product/default Price IDs and then exact Session parameters are saved
  before Session creation. Retries resend frozen parameters with stable keys.
- Stripe SDK is 23.3.0. Managed Payments requests explicitly use the blueprint's
  `2026-02-25.preview` version. That preview requires `ui_mode: hosted`;
  `hosted_page` requires a later version. The original direct path uses
  `2026-11-18.endive` and `hosted_page`. Both are hosted web redirects.
- Raw-body Stripe SDK signature verification precedes all webhook handling.
  Payment/refund events retrieve current Sessions/Refunds from Stripe. Early
  payment events can attach the Session ID to a reserved order. Missing orders
  and mismatches return 500 so delivery retries.
- Managed fulfillment verifies complete/paid status, mode, stored Price/Product,
  quantity, USD subtotal and tax arithmetic. Stripe's integration-currency totals
  remain the validation basis; customer presentment amount/currency are recorded
  separately. Currency conversion is not treated as an incorrect USD payment.
- Wallet, receipt, claim and `stripeEvents` audit writes share one transaction.
  Transaction failure rolls back the event marker as well as rewards. Duplicate
  events cannot award a second time. Client access to operations/events is denied.
- Duplicate/changed-ownership payments grant nothing and refund the full charged
  amount including tax. Stored Refund IDs are retrieved on retry. Only succeeded
  is shown as refunded; pending/requires_action/failed/canceled stay delivery-blocked.
  Fresh confirmed success can follow an earlier failure; older nonfinal results
  cannot overwrite terminal outcomes. Return messaging preserves the support reference.
- Ordinary refunds and disputes create durable operational follow-up markers and
  warnings. They do not automatically reverse spent gems or permanent items.

## Account and resources

`STRIPE_SECRET_KEY` version 3 was verified as a live key for Mesachi Studios;
`charges_enabled` and `details_submitted` are true. Version 1 belongs to the
separate sandbox `acct_1UmODFFUZKcVFJPI`. Sandbox helpers explicitly select that
version and verify test mode/account before use. No keys are stored in source or
printed. Hosted redirects do not require a publishable key in browser code.

Live endpoint: `we_1UmSwuFJbzUO6UiGMBf04gf5`, URL
`https://us-central1-starlight-fishing.cloudfunctions.net/stripeWebhook`.
Its signing secret is Firebase `STRIPE_WEBHOOK_SECRET` version 1. The endpoint's
snapshot version remains `2026-11-18.endive`; the handler retrieves current
objects with the configured server API version rather than trusting snapshots.

Live Products/default Prices created through the Stripe connector for the current
winter-sale quotes (tax exclusive):

| Catalog item | USD cents | Product | Default Price |
| --- | ---: | --- | --- |
| pocket | 159 | slf_68a2243b815a38e5f7046e1bdb8bd345dbfa78db | price_1UmTT1FJbzUO6UiG7zYifRdF |
| chest | 399 | slf_524029f2088df57ef0d9d935993dffe16e453b04 | price_1UmTTeFJbzUO6UiGqcoNJy0P |
| vault | 799 | slf_ee549358707b25dafb947d1082d4bc9d30c124df | price_1UmTV3FJbzUO6UiGA0YpRmkP |
| armory | 1599 | slf_5354538ec1acf1410995d472e289da900c880f93 | price_1UmTWFFJbzUO6UiGVdaWE0Lm |

The [complete catalog](STRIPE_CATALOG.json) lists 187 unique live Products, their
one-time default Prices, amounts in USD cents, images and reference rewards.
The four prior gem pack IDs were reused. All 187 were retrieved and checked for
active status, price ID, amount, currency, tax code, exclusive behavior and artwork
URL. Sale, progress and ownership variants are provisioned on demand. The shared
catalog is authoritative. The JSON file is an audit snapshot.

A live unpaid eligibility probe was accepted with `managed_payments.enabled=true`
and tax liability `stripe`. Retrieval with the February preview API also succeeded.
The Session `cs_live_a0py6Wkp41MNpWWnqww9Ft68HikewAnJ3PCYZZP4QpT7DTF2T83e8ZnUeJ`
was expired, with no PaymentIntent and no charge. This confirms API acceptance;
it does not establish a completed live payment or every Dashboard onboarding condition.

The former direct-only payment-method configurations remain available for older
configuration: live `pmc_1UmSx0FJbzUO6UiGoByLdNg3`, sandbox
`pmc_1UmSYZFUZKcVFJPIZqMweoOW`. Managed Payments does not send either ID.
The supplied private head-office address remains in Stripe settings, not this repo.

## Verification

The release passed 598 client tests, 127 Functions tests, 11 isolated Firestore rules tests, a production build and favicon checks.
The build retains the existing large-chunk warning. Mocked production routes cover
retried/completed requests, lost responses, early/duplicate/out-of-order events,
transaction rollback, owner/amount/currency/Price checks and refund states.

Actual Managed Payments browser purchases used the Mesachi Studios sandbox with
isolated Firebase Auth/Firestore emulators. Each charged **399 USD cents + 80 cents
UK VAT = 479 cents**. The first delivered 25 gems, 12,910 gold and Moonwake plus
the one-time first-purchase gift. Four concurrent gold claims left 13,010 coins
and 45 wallet gems from starting balances 100 coins/20 gems. The second purchase
received a succeeded full **479-cent** refund and no additional rewards.

- Paid Session: `cs_test_a0CmerFbOumQSFfLOzTIPluw12uZTVtdWT9AGUz3F5fqxV1bE78tEFZ4c5`
- Duplicate Session: `cs_test_a0ygHlAsq8nyIZHSitX4OAG7zhuCsPL1CNpFnXInBivvLuOI0lxspORkHE`
- Refund: `re_3UmTYiFUZKcVFJPI0kZ1bB25`

The official Stripe CLI forwarded **four actual Stripe-signed deliveries** to the
production webhook handler: two checkout.session.completed, refund.created and
refund.updated. All returned HTTP 200 and committed event audits. The CLI signing
secret remained only in memory. This tested Stripe-originated delivery to the
local handler, not a completed live payment to the deployed endpoint.

## Maryland sandbox and browser checks

Stripe Checkout was exercised with isolated Firebase Auth and Firestore emulators,
the production callable and webhook handlers and a local browser transport.
A declined card followed by a successful sandbox payment for First Light showed
$3.99 plus $0.24 Maryland tax. The tablet-width return skipped Set Sail and
displayed the reward reveal. Purchase history reconciliation returned Delivered
and a receipt. A 390px pass purchase showed $5.29 including Maryland tax, opened
the new welcome dialog and credited 30 gems. Claiming the day added five more.
The wallet reached 80 gems and the save retained 13,010 coins and Moonwake after
browser storage was cleared and the same test identity loaded from the emulator.

An additional canceled Checkout returned directly to the shop. Expiring that
unpaid sandbox Session left 80 gems and two receipts. Stripe CLI forwarded both
signed completion events and the expiration to the handler with HTTP 200.
The all-product test exercised 187 eligible server quotes, exact rewards and
duplicate delivery with Stripe test doubles. No 187-transaction payment run was
performed. Foreign-currency settlement, physical wallet payments, a second
physical device and live charge delivery remain unverified.

## Production and owner review

- Production already reported checkout enabled. Offers report Managed Payments
  and exclusive tax. The seven payment functions were active on Node 22. The
  order history index is ready. Payment history, recovery and the administrator
  console use server-side UID checks and a signed **paymentAdmin** claim for
  administrator operations. No production administrator was assigned during this review.
- Stripe returned one enabled webhook matching the URL above and all 11 event
  types listed in [the runbook](STRIPE_SETUP.md). A signed harmless production
  probe returned 200, a tampered payload 400, GET 405 and guest checkout, history
  and administration requests 401. No live charge, refund or payout was initiated.
- The account has charges and payouts enabled and no currently due verification
  fields. Its descriptor reads STARLIGHT FISHING. Link handles receipts, eligible
  payment methods and statement presentation under [Managed Payments](https://docs.stripe.com/payments/managed-payments/how-it-works).
  The account has a game logo and colors. The hosted Link UI remains standardized.
- [Support](https://starlightfishing.com/support.html), [terms](https://starlightfishing.com/terms.html),
  [privacy](https://starlightfishing.com/privacy.html) and [refunds](https://starlightfishing.com/refunds.html)
  cover one-time billing, pass terms, nonredeemable items and delivery support.
  Stripe's account support email and URL were still empty. Set the confirmed email
  and support page in [Dashboard](https://dashboard.stripe.com/settings/public).
  Google Cloud policy 6988425695597005257 includes checkout, webhook, refund
  follow-up and reconciliation failures. Email delivery was not exercised.
- Review [Stripe eligibility](https://docs.stripe.com/payments/managed-payments/eligibility)
  with Stripe for virtual currency, randomized rewards, casino features and the
  limited-duration pass. The chosen tax category describes permanent downloaded
  games. API acceptance alone cannot establish product approval. No new paid
  service terms or tax registrations were submitted.
- [Maryland Business Tax Tip 29, page 28](https://www.marylandcomptroller.gov/content/dam/mdcomp/tax/legal-publications/tips/business/bustip29.pdf)
  covers online games and virtual items. Confirm the seller's filing and
  registration duties for any sales outside Stripe's merchant-of-record coverage,
  and business and income tax responsibilities, with a qualified adviser.
- Replace the full access production key with a [restricted key](https://docs.stripe.com/keys-best-practices)
  after testing required product, price, Session, PaymentIntent, charge, dispute
  and duplicate-refund operations. Keep API credentials and endpoint signing
  secrets separate. Do not store a secret in the repository.
