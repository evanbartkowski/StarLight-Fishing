# Captain profile and cosmetic progression

The level badge opens the captain profile. Vessel customization, Your Angler,
Your Wardrobe, and Borders & Backgrounds have direct return buttons. The wardrobe
is independent of the Emporium. Its filters, collection ownership, equipped states,
and previews use the existing permanent premium inventory and renderers.

## Profile rewards

The starter frame and default sky remain available. Special rewards are permanent:

| Reward | Requirement | Rarity |
| --- | --- | --- |
| Moonlit Silver border | Catch 100 fish | Rare |
| Chart of Wandering Stars background | Catch 100 fish | Rare |
| Golden Starlight border | Earn 100,000 gold | Epic |
| Aurora Weave border | Discover three realms | Epic |
| Seven Tides of Moonlight background | Claim seven daily check-ins | Epic |
| Tideglass Reliquary background | Open 25 loot crates | Epic |
| Lanterns of the Longest Night background | Claim a December or January check-in | Legendary |
| Heart of the Aurora background | Catch 25 legendary fish | Legendary |
| Crown of the Leviathan border | Catch 10 mythic titans | Legendary |
| The Keeper's Constellation background | Earn Keepers of Wonder | Legendary |
| The Sevenfold Halo border / The Eighth Sky background | Complete all seven almanacs | Mythic |

Purchased and daily Emporium gift backgrounds remain compatible. A matching frame
takes its palette from the collection; earned borders can be mixed with any
background. Existing captains retain their currently equipped legacy border.
The update awards retroactive earned cosmetics without repeating old equipment
notifications. No currencies, fish, upgrades, or achievements are removed.

## Persistent unlock notices

`progressionNotices` tracks known and unseen stable item IDs. The HUD is updated
when the save changes, rather than scanning progression every animation frame.
New items glow in the profile and customization sections. Hover, keyboard focus,
or viewing at least 65% of a card for 1.1 seconds acknowledges it. Visibility
acknowledgements are batched into one save. Offscreen or hidden cards stay unread.

Statistics have individual prestige thresholds. Large values use compact text
with the full number available in the tooltip. Gold and gem gambling statistics
use different thresholds. Equipped cosmetics tint the HUD and modal accents
while text retains its readable foreground colors.

## Scoreboard and performance

The display-only `captainAppearances` callable accepts at most 50 public ranking
IDs, reads canonical saves and wallets, and returns only allowlisted appearance
fields. Paid backgrounds and titles require wallet ownership. It never returns
save snapshots, currency balances, receipts, credentials, or private profile data.
The browser caches these looks for five minutes; a failed lookup does not hide
the rankings. Current-player cosmetics update immediately. Custom scenery
overrides podium row styling; uncustomized captains keep their rank treatment.

Only a single live wardrobe preview canvas runs, capped at 30 FPS. Card scenery
uses transform/opacity animation, pauses offscreen, and respects reduced motion.
Wardrobe lists are paginated to avoid rendering the entire cosmetic catalog.
Canvas portrait/equipment thumbnails are cached. Modal cleanup stops previews,
observers, timers, and acknowledgement handlers.

Validation: `npm test`, `npm test --prefix functions`, `npm run typecheck`,
`npm run build`, desktop/mobile browser smoke and restoration flows, and the
profile browser scenarios for gating, previews, notices, persistence, navigation,
large numbers, reduced motion, and scoreboard appearance precedence.
