# Tide, constellations and harbor polish

All new creature and noticeboard artwork is original procedural Canvas/SVG geometry authored in this repository. It adds no downloaded images, image filters or third-party sprite dependencies.

| Asset | Source and technical frame |
| --- | --- |
| Mermaid family | `src/rendering/MermaidArtwork.js`: horizontal swim pose, shared 148 × 92 preview bounds, seven existing species designs and saved hair colors. Separate far arm, hair masses, torso, tail, clipped fin veins, face and accessories. |
| Bioluminescent salp chain | `src/rendering/TrenchInvertebrateArt.js`: six linked zooids with travelling contractions, translucent muscle bands, apertures and luminous internal organs. 90 × 40 preview bounds. |
| Deep Trench Tardigrade | Same module: overlapping cuticle plates, four pairs of connected lobopods, individual claws and buccal cone. 66 × 50 preview bounds. |
| Completed constellation | `src/systems/EasterEggs.js`: clipped cyan, violet and rose light stamps, 28 interior stars and seven star cores. The solved fish glides clear of the right-hand horizon landmarks. Stamps are cached by the shared water-light renderer. |
| Harbor commissions | `src/ui/HarborNoticeArtwork.js`: illustrated night harbor and seven category engravings. Static vector geometry; no continuous animation loop. |
| Realm finales | `scripts/lib/realm-finale-score.mjs` and `src/data/RealmCeremonyMusic.js`: seven original compositions with distinct tempos, motifs, instrumentation and harmonic plans. Render with `scripts/render-realm-scores.mjs`; use the GeneralUser GS SoundFont license already distributed in `public/audio/realm-mastery/`. Runtime music uses existing mute and volume controls. |

Normal gameplay uses the pre-immersion surface renderer restored from the parent of commit `b2e0801`. Layered water, reactive foam and thermoclines are reserved for storms. The Chrono Void ring has a smaller bounded radius, thinner arcs and fewer orbiting lights.

Full pots discard elapsed catch cycles rather than banking them. Harvest resets the soak clock, preventing a full net from refilling on the next frame. Rewards and quest dispatch remain unchanged.

The ceremony title starts fading at 8.1 seconds, with the perk and musical climax at 9.5 seconds. The complete ceremony remains approximately 18 seconds, including its return fade. Preview commands continue to leave progression untouched.

Validation includes trap regression tests, native desktop/phone rendering and creature animation checks, seven ceremony playback checks, measured audio peaks and release envelopes, and noticeboard claim/layout checks. Reduced motion freezes creature and constellation motion. Readability is checked at native game scale as well as enlarged contact-sheet scale.
