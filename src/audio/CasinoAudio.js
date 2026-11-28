// Short, original synthesized foley. Shares the game's SFX gain; no downloads.
function bus(manager){
  if(manager.isMuted||manager.sfxVolume<=0)return null;
  manager.ensureAudio();const ctx=manager.audioCtx;if(!ctx)return null;
  if(!manager._casinoGain){manager._casinoGain=ctx.createGain();manager._casinoGain.connect(ctx.destination);}
  manager._casinoGain.gain.setValueAtTime(manager.sfxVolume*.085,ctx.currentTime);
  manager._casinoNodes ||= new Set();return ctx;
}
function note(manager,frequency,delay,duration,type='sine',amplitude=.7){
  const ctx=bus(manager);if(!ctx||manager._casinoNodes.size>=28)return;
  const oscillator=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+delay;
  oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,start);oscillator.frequency.exponentialRampToValueAtTime(frequency*.78,start+duration);
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(amplitude,start+.004);gain.gain.exponentialRampToValueAtTime(.001,start+duration);
  oscillator.connect(gain);gain.connect(manager._casinoGain);
  const entry={oscillator,gain};manager._casinoNodes.add(entry);
  oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();manager._casinoNodes.delete(entry);};
  oscillator.start(start);oscillator.stop(start+duration+.01);
}
export function playCasinoCue(manager,kind){
  if(kind==='win')for(const [i,f]of [659.25,830.61,987.77,1318.51].entries())note(manager,f,i*.075,.24,'sine',.7);
  else if(kind==='push')for(const [i,f]of [587.33,659.25].entries())note(manager,f,i*.1,.17,'sine',.5);
  else if(kind==='lose')for(const [i,f]of [293.66,246.94].entries())note(manager,f,i*.1,.14,'triangle',.4);
  else if(kind==='card')note(manager,760+Math.random()*35,0,.055,'triangle',.45);
  else if(kind==='land'){note(manager,1100,0,.09,'triangle',.5);note(manager,550,.04,.13,'sine',.4);}
  else{note(manager,1300,0,.06,'triangle',.45);note(manager,1750,.035,.07,'sine',.3);}
}
export function playCasinoSpin(manager,duration=3.6){
  // Bounded, increasingly spaced ticks follow the wheel's deceleration.
  for(let i=0;i<15;i++){const p=i/15;note(manager,1100-i*24,Math.pow(p,1.65)*duration,.04+i*.001,'triangle',.4);}
}
export function stopCasinoSounds(manager){
  for(const {oscillator,gain}of manager._casinoNodes||[]){try{oscillator.stop();}catch{}oscillator.disconnect();gain.disconnect();}
  manager._casinoNodes?.clear();
}
