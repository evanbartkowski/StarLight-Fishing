// Small, scoped bell voices; no assets, timers or continuously running audio nodes.
export function playCompanionCue(manager, cue) {
  if (manager.isMuted || !manager.audioCtx || manager.sfxVolume <= 0) return () => {};
  const ctx = manager.audioCtx, nodes = [];
  const notes = cue === 'reveal' ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : cue === 'hatch' ? [261.63, 392, 523.25, 783.99] : cue === 'tick' ? [880] : [392, 587.33, 783.99];
  notes.forEach((frequency, index) => {
    const oscillator = ctx.createOscillator(), gain = ctx.createGain(), start = ctx.currentTime + index * (cue === 'tick' ? 0 : .12), duration = cue === 'tick' ? .05 : .8;
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(manager.sfxVolume * (cue === 'tick' ? .035 : .07), start + .008); gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(start); oscillator.stop(start + duration + .02);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    nodes.push([oscillator, gain]);
  });
  return () => nodes.forEach(([oscillator, gain]) => { try { oscillator.stop(); } catch {} oscillator.disconnect(); gain.disconnect(); });
}
