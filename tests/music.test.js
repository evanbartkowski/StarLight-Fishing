import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.Audio = class {
  constructor(src) { this.src = src; this.paused = true; }
  pause() { this.paused = true; }
  play() { this.lastPlayVolume=this.volume; this.paused = false; return Promise.resolve(); }
};
const { SoundManager } = await import('../src/audio/SoundManager.js');

test('the wave tail follows the game music volume and mute after the intro cover has closed',async()=>{
 const {INTRO_MIX_GAIN,voyageSoundscape}=await import('../src/audio/VoyageSoundscape.js');
 const sound=new SoundManager(),sea=voyageSoundscape(null,{musicVolume:.5});sound.introSoundscape=sea;
 sound.setMusicVolume(.23);assert.equal(sea.volume,.23*INTRO_MIX_GAIN);
 sound.setMuted(true);assert.equal(sea.muted,true);sound.setMuted(false);assert.equal(sea.muted,false);
 sea.destroy();sound.applyVolumes();assert.equal(sound.introSoundscape,null);
});

test('volume and mute updates preserve a music fade instead of snapping the game soundtrack to full volume',t=>{
 const previous=globalThis.window;globalThis.window={};
 const sound=new SoundManager();sound.initialized=true;sound.setMusicMode('surface');
 t.after(()=>{sound.setMusicMode('none');if(previous)globalThis.window=previous;else delete globalThis.window;});
 sound.fadeInCurrentMusic(2400);assert.equal(sound.surfaceMusic.volume,0);
 sound.applyVolumes();assert.equal(sound.surfaceMusic.volume,0);
 sound.setMuted(true);sound.setMuted(false);assert.equal(sound.surfaceMusic.volume,0);
 sound.syncRecordedMusic();assert.equal(sound.surfaceMusic.volume,0,'focus recovery must preserve the ongoing intro fade');
});
test('ceremony entry fades the game music to silence before stopping playback',t=>{
 const previousWindow=globalThis.window,previousPerformance=Object.getOwnPropertyDescriptor(globalThis,'performance');let clock=0;
 globalThis.window={};Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>clock}});t.mock.timers.enable({apis:['setInterval']});
 const sound=new SoundManager();sound.initialized=true;sound.setMusicMode('surface');const target=sound.surfaceMusic.volume;
 t.after(()=>{sound.setMusicMode('none');if(previousWindow)globalThis.window=previousWindow;else delete globalThis.window;Object.defineProperty(globalThis,'performance',previousPerformance);});
 sound.fadeOutCurrentMusic(1200);clock=600;t.mock.timers.tick(25);const halfway=sound.surfaceMusic.volume;assert.ok(halfway>target*.3&&halfway<target*.7);
 sound.setMuted(true);sound.setMuted(false);assert.equal(sound.surfaceMusic.volume,halfway);
 clock=1200;t.mock.timers.tick(25);assert.equal(sound.currentMusicMode,'none');assert.equal(sound.surfaceMusic.paused,true);
});

test('the intro music remains gentle after the reveal and takes eight seconds to reach its saved level',t=>{
 const previousWindow=globalThis.window,previousPerformance=Object.getOwnPropertyDescriptor(globalThis,'performance');let clock=0;
 globalThis.window={};Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>clock}});
 t.mock.timers.enable({apis:['setInterval']});
 const sound=new SoundManager();sound.initialized=true;sound.setMusicMode('surface');const target=sound.surfaceMusic.volume;
 t.after(()=>{sound.setMusicMode('none');if(previousWindow)globalThis.window=previousWindow;else delete globalThis.window;Object.defineProperty(globalThis,'performance',previousPerformance);});
 sound.fadeInCurrentMusic();clock=2000;t.mock.timers.tick(25);
 assert.ok(sound.surfaceMusic.volume>0&&sound.surfaceMusic.volume<target*.2,'two seconds after reveal the soundtrack must still be quiet');
 clock=4000;t.mock.timers.tick(25);const half=sound.surfaceMusic.volume;assert.ok(half>target*.3&&half<target*.7);
 sound.setMuted(true);sound.setMuted(false);sound.syncRecordedMusic();assert.equal(sound.surfaceMusic.volume,half,'restoring preferences preserves the slow fade');
 clock=8000;t.mock.timers.tick(25);assert.equal(sound.surfaceMusic.volume,target);
});
test('a reveal arms its fade before the first game-music sample can play',t=>{
 const previousWindow=globalThis.window;globalThis.window={};
 const sound=new SoundManager();sound.initialized=true;sound.setMusicMode('none');
 t.after(()=>{sound.setMusicMode('none');if(previousWindow)globalThis.window=previousWindow;else delete globalThis.window;});
 sound.setMusicMode('surface',{fadeInMs:8000});
 assert.equal(sound.surfaceMusic.lastPlayVolume,0,'playback starts at silence instead of briefly starting at its saved level');
 sound.setMuted(true);sound.setMuted(false);assert.equal(sound.surfaceMusic.volume,0);
});
test('original starter music returns; realms and radio play mutually exclusive recordings', () => {
  const sound = new SoundManager();
  sound.initialized = true;
  sound.setMusicMode('surface');
  assert.equal(sound.surfaceMusic.paused, false);
  assert.equal(sound.surfaceMusic.src, '/sprites/seamusic.mp3');
  sound.setMusicMode('underwater');
  assert.equal(sound.surfaceMusic.paused, true);
  assert.equal(sound.underwaterMusic.paused, false);
  const sources = new Set();
  for (let realm = 2; realm <= 7; realm++) {
    sound.setSeaTrack(realm);
    assert.equal(sound.underwaterMusic.paused, true);
    const playing = [...sound.realmTracks.values()].filter(track => !track.paused);
    assert.equal(playing.length, 1);
    sources.add(playing[0].src);
  }
  assert.equal(sources.size, 6);
  sound.startRadioStation('harbor_breeze');
  assert.equal(sound.radioTrack.paused, false);
  assert.equal([...sound.realmTracks.values()].every(track => track.paused), true);
  sound.setSeaTrack(3);
  assert.equal(sound.radioTrack.paused, false);
  sound.setMuted(true);
  assert.equal(sound.radioTrack.volume, 0);
  sound.setMuted(false);
  sound.stopRadioStation();
  assert.equal(sound.realmTracks.get(3).paused, false);
  sound.setMusicMode('none');
  assert.ok([...sound.realmTracks.values()].every(track => track.paused));
});
