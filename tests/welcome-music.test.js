import test from 'node:test';
import assert from 'node:assert/strict';

// Only the browser media boundary is replaced; playlist/mode selection is real.
globalThis.Audio=class extends EventTarget {
 constructor(src){super();this.src=src;this.paused=true;this.volume=1;this.currentTime=0;}
 play(){this.paused=false;return Promise.resolve();}
 pause(){this.paused=true;}
 load(){}
};
const {SoundManager}=await import('../src/audio/SoundManager.js');
test('welcome starts with Cosmic Serenade, then plays each of the five other supplied songs before repeating',()=>{
 const sound=new SoundManager();sound.initialized=true;sound.setMusicMode('menu');
 assert.ok(sound.menuMusic,'a dedicated welcome playlist is available');
 assert.match(sound.menuMusic.current.src,/viramiller-cosmic-serenade-246437/);
 assert.equal(sound.surfaceMusic.paused,true);
 const heard=new Set();
 for(let i=0;i<5;i++){sound.menuMusic.current.dispatchEvent(new Event('ended'));assert.doesNotMatch(sound.menuMusic.current.src,/cosmic-serenade/);heard.add(sound.menuMusic.current.src);}
 assert.equal(heard.size,5);sound.setMusicMode('none');
});
test('welcome music honors mute and volume, and cannot restart over the introduction or game',()=>{
 const sound=new SoundManager();sound.initialized=true;sound.setMusicMode('menu');
 assert.ok(sound.menuMusic);
 sound.setMusicVolume(.31);const level=sound.menuMusic.current.volume;assert.ok(level>0&&level<=.31);
 sound.setMuted(true);assert.equal(sound.menuMusic.current.volume,0);
 sound.setMuted(false);assert.equal(sound.menuMusic.current.volume,level);
 const menu=sound.menuMusic.current;sound.setMusicMode('none');menu.dispatchEvent(new Event('ended'));sound.syncRecordedMusic();
 assert.equal(menu.paused,true);assert.equal(sound.surfaceMusic.paused,true);
 sound.setMusicMode('surface');assert.equal(sound.surfaceMusic.paused,false);assert.equal(menu.paused,true);
});
