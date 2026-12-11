# Starlight backend

Node 22 Cloud Functions, using Firebase Admin and Stripe. Install and test from this directory:

```sh
npm ci
npm test
```

## Stripe configuration

Follow the [complete Stripe setup guide](../docs/STRIPE_SETUP.md) for all four
bundles, Firebase secrets, webhook registration, hosted testing and live rollout.
The new Emporium uses canonical server-owned Stripe `price_data` for four Gem
packs and themed bundles. Its prices, cosmetics, milestones and gold formula are
documented in [Gem Shop](../docs/GEM_SHOP.md). Guests cannot purchase. Checkout
requires configured secrets and `GEM_SHOP_CHECKOUT_ENABLED=true`; it defaults off.

A signed webhook validates a private order and credits the wallet atomically.
Receipts prevent duplicate credit on retries. Success-page parameters never grant
Gems. Refund/chargeback gem reversals are not automated.

## Permanent radio cleanup

```sh
firebase deploy --only "functions:trimFleetRadio,functions:expireFleetRadio,firestore:rules" --project starlight-fishing
```

`trimFleetRadio` runs after each message is created and transactionally removes all but the newest 30. `expireFleetRadio` runs every minute and permanently removes messages at least 24 hours old, including during periods with no players online. Concurrent triggers serialize through Firestore transactions. Existing long histories are drained in batches. Client-side expiry is immediate when the game updates, but physical database cleanup follows the next successful asynchronous invocation. Monitor function errors; a client alone cannot guarantee permanent deletion.

## Reference documentation

- [Firebase callable functions](https://firebase.google.com/docs/functions/callable)
- [Firebase environment variables and secrets](https://firebase.google.com/docs/functions/config-env)
- [Stripe webhook signature verification](https://docs.stripe.com/webhooks/signature)
- [Firestore realtime listeners and metadata events](https://firebase.google.com/docs/firestore/query-data/listen)
# Economy additions (2026-10-03)

The fourth bundle requires `STRIPE_PRICE_ARMORY` (250 Gems, USD $19.99). Existing
Pocket/Chest/Vault prices must be USD $1.99/$4.99/$9.99 respectively; checkout now
rejects mismatched Stripe Prices. Deploy `buyPremium`, `aquariumAction`,
`serverClock`, and `announceCatch` along with the existing checkout and radio
functions. See [database rollout](../docs/DATABASE_SCHEMA.md) for document schemas,
save-version handling, transaction guarantees, and the client-reported gameplay
trust boundary. No production rollout is performed by the local test commands.

## Captain accounts and recovery

`captainAccount` privately resolves usernames, verifies credentials with Firebase
Authentication, reserves unique captain names, and requests Firebase password
reset emails. `captainNames` and `captainAuthLimits` are server-only collections;
clients cannot read them. Passwords and email addresses never enter leaderboards.
Firebase owns password hashing; cloud accounts have no local password verifier.
The old credential prefix is supported only for compatibility with legacy accounts.
Guest conversion copies the full save and keeps the original guest backup.

Production Auth settings require 12–128 characters for new passwords, retain
existing-password sign-in, and enable email enumeration protection. Authorized
domains include `starlightfishing.com` and the existing Firebase domains. Keep
these settings when changing the Auth configuration; recovery links return to
the custom domain. Existing captains can verify and attach an email in Settings
without changing their UID or losing their username.

Run the recovery integration test with
`firebase emulators:exec --only auth,firestore --project demo-starlight-fishing --config firebase.accounts-test.json "node functions/tests/captain-accounts.emulator.mjs"`.
It uses local emulators, including their email action outbox, and never sends
real recovery mail or changes production accounts.
