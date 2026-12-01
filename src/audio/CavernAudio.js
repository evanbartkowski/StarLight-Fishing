// CavernAudio.js — Echoing subterranean ambiance & delay-bus cave sound effects
export function setCaveAmbience(sound, active, seaId = 1) {
  sound.caveActive = Boolean(active);
  sound.caveSeaId = seaId || 1;
  if (!sound._caveGain && !active) return;
  if (!sound.audioCtx && !active) return;

  if (active && !sound._caveGain) {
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
    bp.frequency.setValueAtTime(145 + (seaId % 4) * 28, ctx.currentTime);
    bp.Q.setValueAtTime(2.6, ctx.currentTime);

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.35, ctx.currentTime);

    noise.connect(bp);
    bp.connect(droneGain);
    droneGain.connect(master);
    droneGain.connect(delay);
    try { noise.start(); } catch (_) {}

    // Subtle crystalline echo intervals while inside cave walls
    const chimeTimer = setInterval(() => {
      if (!sound.caveActive || sound.isMuted || !sound.audioCtx || sound.audioCtx.state !== 'running') return;
      if (Math.random() < 0.65) {
        playCaveEchoDrop(sound, true);
      }
    }, 2900);

    sound._caveGain = master;
    sound._caveEchoDelay = delay;
    sound._caveNodes = [noise, bp, droneGain, delay, fbFilter, feedback];
    sound._caveTimer = chimeTimer;
  }

  updateCaveVolume(sound);
}

export function updateCaveVolume(sound) {
  const ctx = sound.audioCtx;
  if (!ctx || !sound._caveGain) return;
  const now = ctx.currentTime;
  const target = sound.caveActive && !sound.isMuted ? Math.max(0.0001, (sound.musicVolume ?? 0.5) * 0.22) : 0.0001;
  try {
    sound._caveGain.gain.cancelScheduledValues(now);
    sound._caveGain.gain.setTargetAtTime(target, now, sound.caveActive ? 0.45 : 0.35);
  } catch (_) {}
}

export function stopCaveAmbience(sound) {
  sound.caveActive = false;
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
