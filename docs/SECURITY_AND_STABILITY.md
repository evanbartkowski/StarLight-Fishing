# Security and stability audit - December 10, 2026

This release fixes reproduced failures and tightens the existing trust boundaries.
It is not a claim that all bugs have been eliminated or that the site is unhackable.

## Fixed and hardened

- Production chat rejects currency, level and cavern debug commands. Local Vite
  development retains them; `/intro` and `/realm1` through `/realm7` remain public.
  The development flag is a convenience guard, never a server authorization check.
- Chat writes authenticate with the captain account instead of the independent
  anonymous read session. The name-claim service binds an immutable private
  `captainProfiles/{uid}` identity. Firestore requires that exact identity on every
  message. Client-supplied sender labels cannot create system badges, and only
  Admin-written `event` records with `senderId: server` receive those badges.
  Existing captains establish their identity automatically before their next send.
  Malformed encoded aquarium links remain plain text instead of throwing when clicked.
- Cloud saves start at revision 1 and advance exactly one revision per write.
  Reused/skipped revisions, cross-account writes and rapid consecutive writes are
  rejected. Paid wallets, payment receipts, identities and rate budgets remain
  inaccessible to client writes.
- Catch announcements tolerate malformed inventories without function retries.
  Their fish names come from the canonical catalog, their captain names from the
  private identity record, and Divine crate announcements use the known loot name.
  A transactional budget allows at most three events per captain per UTC minute;
  existing receipt deduplication still prevents duplicate delivery.
- Corrupt numeric save fields and invalid upgrade tiers recover safely while
  retaining the journal. Malformed offspring, nests and parent entries cannot
  break public aquarium projection or expose private save fields.
- The Hosting CSP blocks inline executable scripts and event-handler attributes,
  disallows injected base URLs, and limits forms to the same origin. Inline styles
  remain supported for the game's generated artwork. Existing media, fonts,
  Firebase, Stripe and framing rules are preserved.

## Performance and gameplay evidence

A real 15-fish landing previously wrote the complete local save 56 times in one
update. Grouping catch records, quest dispatch and inventory insertion in the
existing atomic mutation reduces that to 10 writes, an 82% reduction, while
retaining all 15 journal catches and inventory items. Catch rewards still commit
before their visual reveal. No art quality, physics rate or particle density was
reduced to obtain this result.

The seven-realm surface/depth CPU capture on this Windows/Edge machine had normal
render p95 values of 0.2-1.0 ms and update p95 values of 0.1-0.3 ms. This measures
JavaScript/Canvas submission work, not GPU completion or actual phone thermals.
It does not guarantee frame rates on every device.

Validation includes the complete game and backend unit suites, actual Firestore
rules, transactional commerce and announcement tests, real Auth registration and
recovery in emulators, and a browser send through the authenticated chat client.
An injected caller label becomes the registered captain name and signed-out
delivery is rejected. No production chat message or card charge is used for tests.

Desktop/mobile gameplay smoke covers casting, returning, inventory, interruption
during a crate reveal, shop, aquarium, journal, and catch-image export. Responsive
layout and offline lifecycle tests pass. The production build also exercises CSP
script/handler rejection, blocked cheat commands and preserved realm previews.
The Hosting emulator omits custom headers, so local policy checks explicitly
apply the configured CSP; the deployed response headers must also be verified.

Both npm audits report zero known dependency vulnerabilities at audit time.
A tracked-file scan found no private-key blocks, live Stripe keys or webhook
secrets. Firebase's public application configuration is not a private credential.

## Remaining trust limits

This is an offline-capable, client-simulated game. Local progression, earned Gems,
catch reports and leaderboard totals can still be edited by someone controlling
their browser and uploaded to their own save. Exact revision checks prevent stale
overwrites; they do not prove that a catch or earned reward was legitimate. Paid
wallet writes and Stripe fulfillment remain server controlled, but this release
does not certify the earned economy as cheat-proof.

Preventing that class of cheating requires authoritative reward issuance and
verification on the server, including an earned-currency ledger and validated
leaderboard events. App Check also requires registered attestation configuration
and a staged rollout; it is not silently enabled here. The requested legacy short
password policy remains compatible with existing captains, subject to Firebase
Auth protections and the account service's attempt limits.

Paid Stripe checkout remains disabled pending its credentials and activation.
Do not describe preview/free-gift availability as proof of live payment activation.

References: [Firebase rules conditions](https://firebase.google.com/docs/firestore/security/rules-conditions),
[Firebase App Check](https://firebase.google.com/docs/app-check), and
[MDN CSP guidance](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).
