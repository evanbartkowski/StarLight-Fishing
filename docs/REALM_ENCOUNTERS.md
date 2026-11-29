# Rare realm encounters

Original Canvas artwork: silver and lavender cloudsilk with flowing contours; a mint glass and lilac saucer carrying the actual fish specimen; olive salvage drums with painted radiation trefoils; red pressure columns and upward amber magma jets. No third-party assets or additional downloads.

- Cloudkissed: 2% of eligible ordinary Aether fish rolls; 1.8 times the original specimen value. The flag, appearance and premium survive keeping, reloads, aquarium transfers and sale. Catalog previews never roll traits. Gods, mythics, leviathans and special deep encounters keep their own appearance.
- Astral abductor: 7–15 minutes of active realm time between opportunities. Chooses one visible free swimmer, approaches, lifts it into the dome and flees. Hooked fish and player inventory are excluded; catching its target before capture cancels the attempt. Separate from the friendly surface trader.
- Caldera pressure: 8–16 minutes of active dives below 80 m between opportunities. A fixed red column warns for 2.6 seconds before a fast upward jet. One hit costs two shields and burns all fish on the current hook, preserving salvage and previously saved inventory. Steering out of the column avoids it. The source accounts for the hook's descent during warning.
- Trench radiation: an 11% chance per populated dive of one barrel site, occasionally two in deeper dives. The 84-pixel ring matches the damage radius. A quarter-second exposure causes one shield of damage, at most once per 1.6 seconds. Radiation preserves the haul.

Damage uses the game's existing shield and impact system. Event timers pause behind modals; active events reset when a dive is repopulated or a realm changes, without resetting rare-event cooldowns. No added intervals, animation loops, persistent particles or physics bodies. At most one magma jet, one abductor and two barrels; offscreen art is culled. Drawing restores all Canvas transforms and styles.

Validation: unit checks cover rarity boundaries, saved values, warning timing, swept collisions, dodging, full-haul loss, salvage reindexing, radiation ticks, target exclusion, cancellation, realm restrictions and paused cooldowns. Browser checks use the main update/render path on desktop and phone, verify saved cloud art, and capture warning, eruption, radiation, capture and escape frames.
