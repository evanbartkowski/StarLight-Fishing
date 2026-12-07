// Small, scoped bell voices; no assets, timers or continuously running audio nodes.
export function playCompanionCue(manager, cue) {
  if (manager.isMuted || !manager.audioCtx || manager.sfxVolume <= 0) return () => {};
  const ctx = manager.audioCtx, nodes = [];
  const reactions = { bunny:[740,988,1175], otter:[523,659,523], wisp:[880,1320,1760], moth:[1047,1397,1568], fox:[440,660,554], griffin:[587,784,1175], fairy:[1319,1568,2093], dragon:[147,196,294], kirin:[698,1047,1397], phoenix:[784,988,1319,1568] };
  const notes = reactions[cue.replace('pet-', '')] || (cue === 'reveal' ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : cue === 'hatch' ? [261.63, 392, 523.25, 783.99] : cue === 'tick' ? [880] : [392, 587.33, 783.99]);
  notes.forEach((frequency, index) => {
    const oscillator = ctx.createOscillator(), gain = ctx.createGain(), start = ctx.currentTime + index * (cue === 'tick' ? 0 : .12), duration = cue === 'tick' ? .05 : .8;
    oscillator.type = cue === 'pet-dragon' ? 'triangle' : 'sine'; oscillator.frequency.setValueAtTime(frequency, start);
    if(cue.startsWith('pet-'))oscillator.frequency.exponentialRampToValueAtTime(frequency * (cue === 'pet-dragon' ? .75 : 1.08),start+duration*.7);
    gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(manager.sfxVolume * (cue === 'tick' ? .035 : .07), start + .008); gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(start); oscillator.stop(start + duration + .02);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    nodes.push([oscillator, gain]);
  });
  return () => nodes.forEach(([oscillator, gain]) => { try { oscillator.stop(); } catch {} oscillator.disconnect(); gain.disconnect(); });
}
