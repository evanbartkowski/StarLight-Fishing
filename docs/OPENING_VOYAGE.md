# Opening voyage film

The supplied `videos/starlight finished.mp4` is a 30.93-second 3840×2160, 24 fps H.264/AAC film with subtitles embedded in its picture. The website uses a content-addressed 1280×720 H.264 Main/yuv420p and AAC stereo copy (7,617,715 bytes, approximately 96% smaller). Its original sequence, soundtrack, subtitles and timing are preserved. MP4 metadata is moved to the front for immediate streaming. The original source is unmodified.

The film is loaded only after a new captain is registered or a fresh guest starts. Returning logins and existing guest progress skip it. Seen/skipped completion and pending openings are stored per captain save and participate in normal cloud synchronization. Reloading an unfinished opening resumes that onboarding step. The tutorial opens after completion or skipping.

The full viewport dialog uses the game's navy/seafoam styling, safe-area controls and contained video so subtitles are never cropped. Skip is always available, including during loading and blocked autoplay. Escape also skips; Play/Pause and Sound controls support touch and keyboard focus. The simulation and Canvas rendering wait, recorded/procedural game audio is muted temporarily, and preferences are restored on exit. Hidden tabs pause the film. Reduced-motion preferences remove the exit fade. Skipping aborts remaining video downloads and releases its decoder and event listeners.

The movie is not part of the required offline core or music downloads. An offline first visit or failed media request continues to the tutorial/game, and later play remains available without downloading a film. A loading/stall timeout also prevents a lost connection from trapping the captain.

Verification covers real guest entry, account registration with an isolated test cloud, returning saves, actual decoded playback and video ending, skip and Escape, audio/volume, pause/resume, simulation freeze, tutorial ordering, repeat visits, casting/reeling, focus-safe controls at desktop/phone/landscape sizes, blocked autoplay, unavailable media and reduced motion. Existing gameplay suites and the offline lifecycle remain separate checks.
