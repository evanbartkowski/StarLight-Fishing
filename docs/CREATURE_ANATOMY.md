# Creature anatomy repair

Original Canvas artwork, authored in the existing fish-local coordinate system. No generated images, external art, new textures, dependencies, save migrations, or changes to movement/collision/reward rules. The ocean, journal, aquarium, thumbnails, and catch cards continue to use the same species IDs and renderer paths.

The visual frame remains a side view for amphibians/eels/coelacanths, dorsal view for crabs/rays, and upright view for seahorses/jellies. Curved ink edges, realm palettes, pale surface highlights and restrained celestial details match the existing art. Appendages are readable at native game scale; larger inspection images expose their connections.

| Family | Geometry and animation |
| --- | --- |
| Abyssal Spore Frog | Shared socket, knee, ankle, palm, knuckle and toe coordinates. Four separate digits with webbing that uses those exact tips. Both eyes sit on the head; the dorsal lantern socket, stalk endpoint and bulb stay connected. |
| Salamanders/axolotls | Closed muscular thigh and calf volumes, separate digit roots, and named skeletal/body proportions. Moon is slender with a long tail and reaching limbs; Ember has a wider head, a membranous tail and external gills; Giant Cave has a broad head, short robust limbs, small eyes and skin folds. Cave, Hollow and Radspine paths use the same connected anatomy. |
| Crabs | Four pairs of thick segmented walking legs with exposed coxae, knees and tapered tarsi. A fixed pincer finger and hinged dactyl close against one another. Catchable, ambush, cavern and mutant crabs retain their theme and warning states. |
| Eels | A 25-station tapered spine carries a travelling wave with a quiet head and progressively larger tail motion. Dorsal and anal membranes reach the caudal tip; a fleshy pectoral fin, operculum and separate mandible articulate from the head. |
| Rays/flatfish | A broad tapered tail root exits a stable disc. Wing motion leaves the central body still; manta cephalic lobes curl rather than forming spikes. Flatfish use their own single body and marginal fin. |
| Seahorses | A continuous tapering spiral replaces the punched-out curl. Armor rings follow its cross sections. Dorsal fin insertions follow the spine, and every regular seahorse uses upright local anatomy, including the void oracle. |
| Golden Coelacanth | Three separate caudal lobes grow from a peduncle. Rounded paired fins have fleshy attachments; staggered scales clip to the body; the eye sits directly on the cheek. |
| Jellies | Outer and inner bell surfaces, radial canals, a defined elliptical rim, twelve rim-rooted tentacles and four separate frilled oral arms. The same bell construction reaches the cavern and ordinary hazard paths. |

`CreatureKinematics.js` is the deterministic source of the shared poses; `ArticulatedLimbs.js` draws volumes around connected bones, and `AquaticAnatomy.js` owns the common aquatic families. Reduced motion fixes decorative articulation at a stable pose. Geometry has fixed sample counts; no game-loop image readback, per-creature blur, or unbounded trail was added.

Validation on December 11, 2026: 482 unit tests; type checking and production build; 684 real-renderer poses across 114 species with both facings and three animation times; 45 hazard/cavern states without non-finite coordinates, clipping, or canvas-state leaks. Existing seahorse/aquarium tests, cave travel at desktop/390/320px, 405 albino specimen renders, and the vessel/collectible rendering matrix also passed.

Local Edge samples (DPR 1, warm cache, no CPU throttle) at 1280x800 and 390x844 held a 16.7 ms median / 16.8 ms p95 animation frame interval; update-and-draw CPU p95 was 2.9 / 2.2 ms in the final sample. This is laboratory evidence for these viewports and hardware, not field performance data.
