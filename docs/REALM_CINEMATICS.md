# Realm completion ceremonies

Every realm has an original 24-second ceremony, environment, creature portrait,
quote, orchestral arrangement and animated mastery seal. The score's fifth bar
opens at 10.67 seconds; the permanent perk appears at 10.8 seconds. A two-second
visual dissolve and a 6.5-second game-music fade carry the player back to the sea.

`RealmMastery.js` reconciles the live fish roster with distinct journal discoveries.
Completion awards the existing boolean perk and creates a persistent pending
ceremony. Playback commits its receipt before loading audio. Subsequent catches,
reloads, repeated checks and manual perk claims cannot award it again.
Previously claimed legacy perks migrate as already celebrated; completed but
unclaimed realms receive their perk and a queued ceremony. Playback waits for
the surface and an unobstructed game screen, preserving the completed-dive flow.

`/realm1` through `/realm7` are available in production as local cinematic previews. They use the
same presentation without reconciling collections, awarding perks or recording
completion. Commands are handled locally and never broadcast to chat.

The renderer caches environment geometry and eight animation frames per creature,
caps pixel density, and refracts the actual scene into horizontal water bands.
Reduced motion freezes environmental and creature movement. Tab visibility pauses
the score clock. Autoplay denial exposes a gesture button for the same music.
No narration or extra spoken lines are used.

## Original score and instrument credits

The seven MIDI arrangements are authored in `scripts/render-realm-scores.py`.
Strings, cello, French horn, harp, flute, celesta, choir, timpani and a restrained
cymbal crescendo are rendered with FluidSynth 2.6.3 and GeneralUser GS 2.0.3 by
S. Christian Collins. The GeneralUser GS License 2.0 allows recordings made
with its samples to be used in private and commercial music production.

- Instrument source: https://www.schristiancollins.com/generaluser
- Instrument documentation: https://github.com/mrbumpy409/GeneralUser-GS
- Renderer: https://www.fluidsynth.org/
- License copy: `public/audio/realm-mastery/INSTRUMENT-LICENSE.txt`

The SoundFont and synthesizer binaries are development tools and are not shipped.
Only the mastered MP3 recordings are distributed. To reproduce the score, supply
local paths using `--synth`, `--soundfont` and `--ffmpeg`. The script writes content-
hashed recordings and updates `src/data/RealmScoreAssets.js`. Mastering targets
-21 LUFS with -1.8 dBTP headroom before the player's music slider and scene gain.
