# Trench creatures and Caldera repairs

Original code-authored Canvas art uses cool slate, aged jade, pale lime photophores, fine outlines and round eyes. No downloaded images, new textures or third-party licenses are needed. Native contact sheets compare the frog, coelacanth and reef leviathan before/after; the three mutant enemies have separate readable silhouettes.

- Abyssal Spore Frog: broad head, raised eyes, muscular folded hind legs, webbed toes, luminous skin pores and a delicate deep-sea lure.
- Golden Coelacanth: three-lobed tail, fleshy paired fins, overlapping gilded armor scales, heavy gill covers and an emerald iris.
- Crowned Reef Leviathan: a living branching coral crest, pearl polyps, reef-colored scales, flowing barbels and a broad fluked tail. Its crest replaces literal royal headwear.
- Isotope Maw, Cobalt Carapace Colossus and Radspine Abyssal Axolotl: rare native giants beginning at 1,050, 1,550 and 2,050 m. At most three mutant giants populate a dive. They use the existing habitat, chase, rest, collision and damage systems, with slower pursuit and two-shield impacts.

Legendary gold backdrops use cached warm glow sprites independently of the rainbow setting. Optional rainbow glints remain switchable. Inventory cards reuse cached specimen art rather than redrawing every fish on each opening; thumbnail pixel scanning is half its previous size. A display-only catalog archive reconstructs retired named fish without changing active spawn pools, journal completion or saved values. Legacy salvage retains its identity, price and aquarium slot while using actual object artwork. Missing legacy measurements no longer print undefined or invented zero weights.

The Caldera's screen-following square came from a radially shaded rectangle with clipped edges, anchored at 55% of the viewport. Thermal scenery now consists of deterministic world-depth vents with circular feathered glows and locally anchored embers, culled outside view. Smoke ages and drifts more slowly, tint changes continuously over a roughly three-minute cycle, and puffs fade in/out at their age boundaries.

Geysers retain their rare eight-to-sixteen-minute active-dive interval and 2.6-second red warning. Their source tracks the lower viewport during warning and locks into world coordinates at eruption. Warning/jet art is rendered after darkness, so it stays readable at depth; the warning uses CSS pixel bounds on high-DPI displays. Hits clear fish from the hook and preserve/reindex salvage. Existing saved inventory is untouched.

Merchant shelves contain six offers: one hull, hat, trinket, finish, rod and fish. Canonical wardrobe/trinket/finish Gem costs apply through the merchant too; premium gilded/prism/chrono rods cost 15/18/30 Gems. Hulls, basic rods, fish and coin-only exclusives retain coin prices. The same price resolver drives cards, affordability and deductions. Existing wallet transactions combine earned/purchased Gems and restore permanent cosmetic ownership; failed transactions grant nothing. Closing a pending purchase does not reopen the shop.

Minimized Fleet Radio anchors below the visible sound button, falling back below the HUD when that button is hidden on phones. Resize observers and toggle events reposition it, without per-frame layout polling.

Verification covers catalog fallback/migration, all cosmetic price contracts, earned-plus-paid settlement and failure, smoke continuity, deep spawn bounds/caps, independent gold glows, real aquarium/inventory icons, high-DPI magma warnings and damage, radio placement, native art and Canvas transform balance on desktop and phone. Population sampling uses enough dives to measure sparse salvage reliably.
