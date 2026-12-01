// Original, bounded procedural score. The existing music/SFX sliders own every gain.
export class HollowAudio {
  constructor(sound) {
    this.sound = sound;
    this.voices = [];
    this.active = false;
    this.timer = 0;
  }
  start() {
    if (this.active) return;
    this.active = true;
    this.sound.ensureAudio();
    this.sound.setMusicMode("none");
    const c = this.sound.audioCtx;
    if (!c) return;
    this.gain = c.createGain();
    this.gain.gain.value = 0;
    this.gain.connect(c.destination);
    for (const [i, f] of [65.406, 98, 130.812, 196.0].entries()) {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = "sine";
      o.frequency.value = f;
      o.detune.value = i % 2 ? 4 : -4;
      g.gain.value = i < 2 ? 0.42 : 0.16;
      o.connect(g);
      g.connect(this.gain);
      o.start();
      this.voices.push({ o, g });
    }
    this.update(0);
  }
  update(dt) {
    if (!this.active) return;
    this.timer += dt;
    const c = this.sound.audioCtx;
    if (this.gain && c)
      this.gain.gain.setTargetAtTime(
        this.sound.isMuted || document.hidden
          ? 0
          : this.sound.musicVolume *
              0.045 *
              (0.8 + Math.sin(this.timer * 0.07) * 0.12),
        c.currentTime,
        0.4,
      );
    if (this.timer > this.nextChime) {
      this.chime(261.63 + Math.sin(this.timer * 0.1) * 35, 0.3);
      this.nextChime = this.timer + 12;
    }
    this.nextChime ??= 8;
  }
  chime(f = 440, volume = 1) {
    const s = this.sound,
      c = s.audioCtx;
    if (!c || s.isMuted || document.hidden || this.chimes >= 4) return;
    this.chimes = (this.chimes || 0) + 1;
    const o = c.createOscillator(),
      g = c.createGain(),
      delay = c.createDelay(0.6),
      echo = c.createGain();
    const now = c.currentTime;
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(s.sfxVolume * 0.055 * volume, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
    o.connect(g);
    g.connect(c.destination);
    g.connect(delay);
    delay.delayTime.value = 0.24;
    delay.connect(echo);
    echo.gain.value = 0.26;
    echo.connect(c.destination);
    o.start();
    o.stop(now + 2);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
      delay.disconnect();
      echo.disconnect();
      this.chimes--;
    };
  }
  stop() {
    if (!this.active) return;
    this.active = false;
    for (const { o, g } of this.voices) {
      try {
        o.stop();
      } catch {}
      o.disconnect();
      g.disconnect();
    }
    this.voices = [];
    this.gain?.disconnect();
    this.gain = null;
    this.sound.setMusicMode("underwater");
  }
}
