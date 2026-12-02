// CavernAudio.js — Echoing subterranean music, ambiance & delay-bus cave sound effects
export const CAVE_MUSIC_PLAYLISTS = {
  1: ['/music/diff_style-fluid-cave-197584.mp3', '/music/nojisuma-cave-9207.mp3'],
  2: ['/music/luminouspresence-the-cave-220274.mp3', '/music/nojisuma-cave-9207.mp3'],
  3: ['/music/meditativetiger-crystal-sound-bath-in-a-himalayan-water-cave-415137.mp3', '/music/light_music-cave-of-life-192436.mp3'],
  4: ['/music/openmindaudio-ancient-ruins-background-music-hidden-stone-chamber-565092.mp3'],
  5: ['/music/iuvenis-subterranean-serenade-serenata-subterranea-288134.mp3', '/music/light_music-cave-of-life-192436.mp3'],
  6: ['/music/szegvaria-cave-temple-atmo-orchestral-drone-thriller-9357.mp3'],
  7: ['/music/light_music-cave-of-life-192436.mp3', '/music/iuvenis-subterranean-serenade-serenata-subterranea-288134.mp3'],
};

const CAVE_TRACK_GAINS = {
  'fluid-cave': 0.36,
  'nojisuma-cave': 0.34,
  'the-cave': 0.34,
  'crystal-sound-bath': 0.35,
  'cave-of-life': 0.32,
  'ancient-ruins': 0.34,
  'subterranean-serenade': 0.35,
  'cave-temple-atmo': 0.34,
};

export function getCavePlaylistForSea(seaId = 1) {
  return CAVE_MUSIC_PLAYLISTS[Number(seaId) || 1] || CAVE_MUSIC_PLAYLISTS[1];
}

function getCaveTrackGain(src = '') {
  const match = Object.entries(CAVE_TRACK_GAINS).find(([key]) => String(src).includes(key));
  return match ? match[1] : 0.34;
}

function createCaveAudio(src) {
  if (typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(src);
      audio.preload = 'auto';
      return audio;
    } catch (_) {}
  }
  return {
    src,
    volume: 0,
    loop: false,
    paused: true,
    currentTime: 0,
    addEventListener() {},
    play() {
      this.paused = false;
      return Promise.resolve();
    },
    pause() {
      this.paused = true;
    },
    load() {},
  };
}

function targetCaveMusicVolume(sound, src = '') {
  if (!sound.caveActive || sound.isMuted || sound.isSanctuaryActive || sound.isEndgameActive || sound.activeStation) return 0;
  return Math.max(0, Math.min(1, (sound.musicVolume ?? 0.5) * getCaveTrackGain(src)));
}

function getCaveAudioForSea(sound, seaId = 1) {
  const id = Number(seaId) || 1;
  if (!sound._caveMusicMap) sound._caveMusicMap = new Map();
  if (!sound._caveMusicMap.has(id)) {
    const playlist = getCavePlaylistForSea(id);
    let idx = 0;
    const audio = createCaveAudio(playlist[0]);
    audio.loop = playlist.length <= 1;
    audio.volume = 0;
    audio.addEventListener?.('ended', () => {
      if (playlist.length <= 1 || !sound.caveActive || (Number(sound.caveSeaId) || 1) !== id) return;
      idx = (idx + 1) % playlist.length;
      audio.src = playlist[idx];
      audio.currentTime = 0;
      audio.volume = targetCaveMusicVolume(sound, audio.src);
      if (audio.volume > 0) audio.play?.()?.catch?.(() => {});
    });
    sound._caveMusicMap.set(id, audio);
  }
  return sound._caveMusicMap.get(id);
}

export function equalPowerEase(progress, rising = true) {
  const p = Math.max(0, Math.min(1, Number(progress) || 0));
  return rising ? Math.sin(p * Math.PI * 0.5) : 1 - Math.cos(p * Math.PI * 0.5);
}

const CAVE_WORLD_DUCK_FLOOR = 0.2;

function fadeCaveMusicTo(sound, audio, targetVol, durationMs, pauseOnZero = false) {
  if (!audio) return;
  if (sound._caveMusicFade && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(sound._caveMusicFade);
    sound._caveMusicFade = null;
  }
  if (typeof window === 'undefined' || typeof requestAnimationFrame !== 'function' || durationMs <= 0) {
    audio.volume = targetVol;
    if (pauseOnZero && targetVol <= 0.001) audio.pause?.();
    else if (targetVol > 0.001 && audio.paused) audio.play?.()?.catch?.(() => {});
    return;
  }
  if (targetVol > 0.001 && audio.paused) audio.play?.()?.catch?.(() => {});
  const start = performance.now();
  const startVol = Number.isFinite(audio.volume) ? audio.volume : 0;
  const rising = targetVol >= startVol;
  const tick = () => {
    const p = Math.min(1, (performance.now() - start) / durationMs);
    const ease = equalPowerEase(p, rising);
    const liveTarget = (sound.isMuted || sound.isSanctuaryActive || sound.isEndgameActive || sound.activeStation) ? 0 : targetVol;
    audio.volume = Math.max(0, Math.min(1, startVol + (liveTarget - startVol) * ease));
    if (p < 1) {
      sound._caveMusicFade = requestAnimationFrame(tick);
    } else {
      sound._caveMusicFade = null;
      if (pauseOnZero && liveTarget <= 0.001) audio.pause?.();
    }
  };
  sound._caveMusicFade = requestAnimationFrame(tick);
}

function fadeWorldDuckTo(sound, targetDuck, durationMs) {
  if (sound._caveDuckFade && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(sound._caveDuckFade);
    sound._caveDuckFade = null;
  }
  const clampedTarget = Math.max(CAVE_WORLD_DUCK_FLOOR, Math.min(1, targetDuck));
  const startDuck = typeof sound._caveWorldDuck === 'number'
    ? sound._caveWorldDuck
    : (clampedTarget < 1 ? 1 : CAVE_WORLD_DUCK_FLOOR);
  if (typeof window === 'undefined' || typeof requestAnimationFrame !== 'function' || durationMs <= 0) {
    sound._caveWorldDuck = clampedTarget;
    sound.applyVolumes?.();
    return;
  }
  const start = performance.now();
  const rising = clampedTarget >= startDuck;
  const tick = () => {
    const p = Math.min(1, (performance.now() - start) / durationMs);
    const ease = equalPowerEase(p, rising);
    sound._caveWorldDuck = Math.max(CAVE_WORLD_DUCK_FLOOR, Math.min(1, startDuck + (clampedTarget - startDuck) * ease));
    sound.applyVolumes?.();
    if (p < 1) {
      sound._caveDuckFade = requestAnimationFrame(tick);
    } else {
      sound._caveDuckFade = null;
      sound._caveWorldDuck = clampedTarget;
      sound.applyVolumes?.();
    }
  };
  sound._caveDuckFade = requestAnimationFrame(tick);
}

export function setCaveAmbience(sound, active, seaId = 1) {
  const nextActive = Boolean(active);
  const nextSeaId = Number(seaId) || 1;
  const changed = sound._lastCaveActive !== nextActive || sound._lastCaveSeaId !== nextSeaId;
  sound._lastCaveActive = nextActive;
  sound._lastCaveSeaId = nextSeaId;
  sound.caveActive = nextActive;
  sound.caveSeaId = nextSeaId;

  if (changed) {
    const prevMusic = sound.caveMusic;
    if (nextActive && !sound.isSanctuaryActive && !sound.isEndgameActive && !sound.activeStation) {
      const track = getCaveAudioForSea(sound, nextSeaId);
      if (prevMusic && prevMusic !== track) {
        fadeCaveMusicTo(sound, prevMusic, 0, 750, true);
      }
      sound.caveMusic = track;
      fadeCaveMusicTo(sound, track, targetCaveMusicVolume(sound, track.src), 1200, false);
      fadeWorldDuckTo(sound, CAVE_WORLD_DUCK_FLOOR, 1200);
    } else {
      if (prevMusic) {
        fadeCaveMusicTo(sound, prevMusic, 0, 1300, true);
      }
      fadeWorldDuckTo(sound, 1.0, 1100);
    }
  }

  if (!sound._caveGain && !nextActive) return;
  if (!sound.audioCtx && !nextActive) return;

  if (nextActive && !sound._caveGain) {
    sound.ensureAudio?.();
    const ctx = sound.audioCtx;
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);

    // Subterranean delay-feedback bus for natural cavern reverberation
    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.28, ctx.currentTime);
    const fbFilter = ctx.createBiquadFilter();
    fbFilter.type = 'lowpass';
    fbFilter.frequency.setValueAtTime(980, ctx.currentTime);
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.36, ctx.currentTime);

    delay.connect(fbFilter);
    fbFilter.connect(feedback);
    feedback.connect(delay);
    delay.connect(master);

    // Deep resonant cave wind / subterranean drone
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 3.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(145 + (nextSeaId % 4) * 28, ctx.currentTime);
    bp.Q.setValueAtTime(2.6, ctx.currentTime);

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.26, ctx.currentTime);

    noise.connect(bp);
    bp.connect(droneGain);
    droneGain.connect(master);
    droneGain.connect(delay);
    try { noise.start(); } catch (_) {}

    // Subtle crystalline echo intervals while inside cave walls
    const chimeTimer = setInterval(() => {
      if (!sound.caveActive || sound.isMuted || !sound.audioCtx || sound.audioCtx.state !== 'running') return;
      if (Math.random() < 0.58) {
        playCaveEchoDrop(sound, true);
      }
    }, 3400);

    sound._caveGain = master;
    sound._caveEchoDelay = delay;
    sound._caveNodes = [noise, bp, droneGain, delay, fbFilter, feedback];
    sound._caveTimer = chimeTimer;
  }

  updateCaveVolume(sound);
}

export function updateCaveVolume(sound) {
  if (sound.caveMusic) {
    const vol = targetCaveMusicVolume(sound, sound.caveMusic.src);
    if (!sound._caveMusicFade) {
      sound.caveMusic.volume = vol;
      if (vol <= 0.001) sound.caveMusic.pause?.();
      else if (sound.caveMusic.paused) sound.caveMusic.play?.()?.catch?.(() => {});
    }
  }
  const ctx = sound.audioCtx;
  if (!ctx || !sound._caveGain) return;
  const now = ctx.currentTime;
  const active = sound.caveActive && !sound.isMuted && !sound.isSanctuaryActive && !sound.isEndgameActive;
  const target = active ? Math.max(0.0001, (sound.musicVolume ?? 0.5) * 0.14) : 0.0001;
  try {
    sound._caveGain.gain.cancelScheduledValues(now);
    sound._caveGain.gain.setTargetAtTime(target, now, active ? 0.45 : 0.35);
  } catch (_) {}
}

export function stopCaveAmbience(sound) {
  sound.caveActive = false;
  sound._lastCaveActive = false;
  sound._caveWorldDuck = 1;
  if (sound._caveDuckFade && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(sound._caveDuckFade);
    sound._caveDuckFade = null;
  }
  if (sound._caveMusicFade && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(sound._caveMusicFade);
    sound._caveMusicFade = null;
  }
  if (sound.caveMusic) {
    sound.caveMusic.volume = 0;
    sound.caveMusic.pause?.();
  }
  for (const track of sound._caveMusicMap?.values() || []) {
    track.volume = 0;
    track.pause?.();
  }
  sound.applyVolumes?.();
  if (sound._caveTimer) {
    clearInterval(sound._caveTimer);
    sound._caveTimer = null;
  }
  for (const node of sound._caveNodes || []) {
    try {
      node.stop?.();
      node.disconnect?.();
    } catch (_) {}
  }
  sound._caveNodes = [];
  if (sound._caveGain) {
    try { sound._caveGain.disconnect?.(); } catch (_) {}
    sound._caveGain = null;
  }
  sound._caveEchoDelay = null;
}

function playWithEcho(sound, freqStart, freqEnd, duration, type = 'sine', gainPeak = 0.09) {
  if (sound.isMuted || !sound.audioCtx) return;
  sound.ensureAudio?.();
  const ctx = sound.audioCtx;
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const scale = (sound.sfxVolume ?? 0.7) * gainPeak;
  const delays = [0, 0.21, 0.45];
  delays.forEach((dt, idx) => {
    const g = ctx.createGain();
    const osc = ctx.createOscillator();
    osc.type = type;
    const t0 = now + dt;
    osc.frequency.setValueAtTime(freqStart * (1 - idx * 0.015), t0);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + duration);
    }
    const amp = Math.max(0.0002, scale * Math.pow(0.46, idx));
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(amp, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(sound._caveEchoDelay || ctx.destination);
    if (sound._caveEchoDelay) g.connect(ctx.destination);
    osc.onended = () => {
      try { osc.disconnect(); g.disconnect(); } catch (_) {}
    };
    try {
      osc.start(t0);
      osc.stop(t0 + duration + 0.03);
    } catch (_) {}
  });
}

export function playCaveEchoDrop(sound, ambientOnly = false) {
  const base = ambientOnly ? 740 + Math.random() * 520 : 620 + Math.random() * 240;
  playWithEcho(sound, base, base * 1.48, 0.28, 'sine', ambientOnly ? 0.045 : 0.09);
}

export function playCrystalChime(sound) {
  playWithEcho(sound, 987.77, 1318.5, 0.42, 'triangle', 0.085);
}

export function playClamSnap(sound) {
  playWithEcho(sound, 175, 58, 0.22, 'sawtooth', 0.14);
}

export function playEggDiscover(sound) {
  playWithEcho(sound, 523.25, 1046.5, 0.55, 'sine', 0.12);
}
