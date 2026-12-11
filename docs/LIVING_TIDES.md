# Living tides, ceremonies, and angler categories

## Fishing and discoveries

Decorative sonar/shield rings, gold hook markers, the constellation cross, and
the landing-target circle are removed. Shield, sonar, lantern and constellation
bonuses, underwater illumination, the actual fishing line and premium cosmetics
remain functional.

Surface drift starts after 90–180 active surface seconds, then checks every
150–300 active surface seconds. Bottles occupy 28% of those discoveries; driftwood
remains available. Deep treasure bottles have one fifth of their previous weight.
Existing bottle contents, archives, Sea Echoes and achievement counts are intact.

## Aquarium ecology

Movement profiles distinguish schooling fish, hunters, leviathans, rays, turtles,
jellies, seahorses, bottom dwellers, cephalopods and enchanted creatures. Individual
clocks choose from resting, hovering, inspecting decorations, foraging, exploring,
gliding, rising, pulsing, school passes, play and bursts. Steering, drag and speed
limits ease between activities; separation keeps residents apart. Feeding and
editing take precedence. Decorative interactions are visual and never spend food,
award currency or alter fish care.

A continuous twelve-minute light cycle blends dawn, daylight, sunset and moonlit
water. It changes the cached habitat's tint, ray colors, surface lighting and
bioluminescent particles without rebuilding the background. The phase is derived
from the clock and needs no save migration. Movement retains the existing 30 FPS
scene cap and honors reduced motion.

## Realm ceremonies

Each ceremony lasts sixteen seconds. Its original score builds into a reveal at
7.6 seconds, followed by a low impact, harmonic chimes, a seal slam, restrained
light burst and small shake. Reduced motion removes the slam, shake and burst.
Music and impact respect their respective saved volume levels and mute.

Creature atlases are composited into a separate reflection source. The visible
sky never draws a creature; only refracted water bands sample that source. Seven
palettes, myths, large realm names, meteors, particles and transitions preserve
each realm's identity. Existing once-only perk awards and preview commands are
unchanged.

`scripts/render-realm-scores.mjs` renders the seven scores using FluidSynth,
GeneralUser GS and FFmpeg. The instrument license remains beside the tracks.
Measured raw scores are approximately -20.1 to -20.5 LUFS, with true peaks between
-7.6 and -5.6 dBFS. Superseded score URLs remain available for open older tabs,
while only the current seven scores enter the offline pack.

## Customization and sale notices

Your Angler has categories for appearance, headwear, rods, titles, borders,
backgrounds and the wardrobe. Only the selected section is visible. Unsaved
appearance previews survive category changes. Legacy and premium titles have
distinct illustrated banners and consistent equipped indicators; equipping a
legacy title clears the premium title override.

Major sale notices wait until entry and any pending realm ceremony finish, then
appear beneath gold. They open Sales & Bundles when
clicked, and remove themselves after 8.2 seconds. Session storage records the
account/event/start boundary so refresh and re-entry cannot repeat the notice.
Fishing guidance shifts down while the notice is present to avoid overlap.

Validation includes automated game/server tests, typecheck/build, eighteen
customization layouts, fourteen phone/landscape ceremony layouts, a pixel check
for all seven reflection-only scenes, a simulated four-minute aquarium session,
and the existing aquarium editing, feeding, reload, photo and visitor flows.
