import { SANCTUARY_MUSIC } from '../../functions/shared/SanctuaryCatalog.js';

function pauseWorldMusic(sound) {
  sound.caveMusic?.pause?.();
  for (const track of [sound.surfaceMusic, sound.underwaterMusic, sound.radioTrack, ...(sound.realmTracks?.values() || [])]) {
    track?.pause?.();
  }
  if (sound._fadeInterval) {
    clearInterval(sound._fadeInterval);
    sound._fadeInterval = null;
  }
}

export function updateSanctuaryVolume(sound) {
  const v = sound.isMuted ? 0 : sound.musicVolume;
  if (sound.sanctuaryMusic) {
    sound.sanctuaryMusic.volume = v * (SANCTUARY_MUSIC[sound.sanctuaryMusicId]?.gain || 0.32);
  }
  if (sound.sanctuaryFadingTrack && sound.isMuted) {
    sound.sanctuaryFadingTrack.volume = 0;
  }
}

export function startSanctuaryMusic(sound, id = 'quiet_current') {
  const track = SANCTUARY_MUSIC[id] || SANCTUARY_MUSIC.quiet_current;
  sound.isSanctuaryActive = true;
  pauseWorldMusic(sound);
  sound.applyVolumes();
  if (sound.sanctuaryMusicId === track.id && sound.sanctuaryMusic) {
    updateSanctuaryVolume(sound);
    return;
  }
  if (typeof Audio === 'undefined') return;

  if (sound._aqMusicFrame) {
    cancelAnimationFrame(sound._aqMusicFrame);
    sound._aqMusicFrame = null;
  }
  const prevFading = sound.sanctuaryFadingTrack;
  const old = sound.sanctuaryMusic;
  if (prevFading && prevFading !== old) prevFading.pause?.();

  sound._aqAudioCache ||= new Map();
  let audio = sound._aqAudioCache.get(track.id);
  if (!audio || audio === old) {
    audio = new Audio(track.src);
    sound._aqAudioCache.set(track.id, audio);
  }
  audio.loop = true;
  audio.preload = 'auto';
  try { audio.currentTime = 0; } catch (_) {}
  audio.volume = 0;

  sound.sanctuaryMusic = audio;
  sound.sanctuaryMusicId = track.id;
  sound.sanctuaryFadingTrack = old;
  sound.sanctuaryMusicNeedsGesture = false;

  const play = audio.play?.();
  play?.catch?.(() => {
    if (sound.sanctuaryMusic === audio) sound.sanctuaryMusicNeedsGesture = true;
  });

  // Hold the previous track steady until the new track actually begins buffering/playing so there is zero silence gap,
  // then run a brisk 300ms equal-power crossfade.
  const createdAt = performance.now();
  const oldVolume = old?.volume || 0;
  let fadeStart = null;
  const FADE_MS = 300;
  const MAX_BUFFER_WAIT_MS = 500;

  const fade = (now = performance.now()) => {
    if (sound.sanctuaryMusic !== audio) return;
    const isPlayingReady = !audio.paused && (audio.readyState >= 2 || audio.currentTime > 0);
    if (fadeStart === null) {
      if (isPlayingReady || !old || now - createdAt >= MAX_BUFFER_WAIT_MS) {
        fadeStart = now;
      } else {
        if (old) old.volume = sound.isMuted ? 0 : oldVolume;
        sound._aqMusicFrame = requestAnimationFrame(fade);
        return;
      }
    }
    const p = Math.min(1, (now - fadeStart) / FADE_MS);
    const v = sound.isMuted ? 0 : sound.musicVolume;
    audio.volume = v * track.gain * Math.sin(p * Math.PI * 0.5);
    if (old) old.volume = sound.isMuted ? 0 : oldVolume * Math.cos(p * Math.PI * 0.5);
    if (p < 1) {
      sound._aqMusicFrame = requestAnimationFrame(fade);
    } else {
      old?.pause?.();
      sound.sanctuaryFadingTrack = null;
      sound._aqMusicFrame = null;
    }
  };

  if (typeof requestAnimationFrame === 'function') {
    sound._aqMusicFrame = requestAnimationFrame(fade);
  } else {
    old?.pause?.();
    sound.sanctuaryFadingTrack = null;
    updateSanctuaryVolume(sound);
  }
}

export function stopSanctuaryMusic(sound) {
  if (sound._aqMusicFrame) cancelAnimationFrame(sound._aqMusicFrame);
  sound._aqMusicFrame = null;
  sound.sanctuaryMusic?.pause?.();
  sound.sanctuaryFadingTrack?.pause?.();
  sound.sanctuaryMusic = null;
  sound.sanctuaryFadingTrack = null;
  sound.sanctuaryMusicId = null;
  const active = sound.isSanctuaryActive;
  sound.isSanctuaryActive = false;
  if (active) {
    sound.applyVolumes();
    sound.syncRecordedMusic?.();
    if (sound.activeStation && sound.radioTrack && !sound.isMuted) sound.radioTrack.play?.()?.catch?.(() => {});
  }
}

export function startSanctuaryAmbient(sound) {
  sound.stopSanctuaryAmbient();
  sound.ensureAudio();
  const c = sound.audioCtx;
  if (!c) return;
  const gain = c.createGain();
  gain.gain.value = sound.isMuted ? 0 : sound.musicVolume * 0.025;
  gain.connect(c.destination);
  sound.sanctuaryGain = gain;
  const buffer = c.createBuffer(1, c.sampleRate * 4, c.sampleRate);
  const data = buffer.getChannelData(0);
  let low = 0;
  for (let i = 0; i < data.length; i++) {
    low = (low + Math.random() * 0.04 - 0.02) / 1.02;
    data[i] = low * 5;
  }
  const source = c.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  source.connect(filter);
  filter.connect(gain);
  source.start();
  sound.sanctuaryNodes = [source];
}

export function stopSanctuaryAmbient(sound) {
  for (const node of sound.sanctuaryNodes || []) {
    try {
      node.stop();
      node.disconnect();
    } catch {}
  }
  sound.sanctuaryNodes = [];
  sound.sanctuaryGain?.disconnect();
  sound.sanctuaryGain = null;
}
