import{SANCTUARY_MUSIC}from'../../functions/shared/SanctuaryCatalog.js';
function pauseWorldMusic(sound){sound.caveMusic?.pause?.();for(const track of [sound.surfaceMusic,sound.underwaterMusic,sound.radioTrack,...(sound.realmTracks?.values()||[])])track?.pause?.();if(sound._fadeInterval){clearInterval(sound._fadeInterval);sound._fadeInterval=null;}}
export function updateSanctuaryVolume(sound){const v=sound.isMuted?0:sound.musicVolume;if(sound.sanctuaryMusic)sound.sanctuaryMusic.volume=v*(SANCTUARY_MUSIC[sound.sanctuaryMusicId]?.gain||.32);if(sound.sanctuaryFadingTrack&&sound.isMuted)sound.sanctuaryFadingTrack.volume=0;}
export function startSanctuaryMusic(sound,id='quiet_current'){
 const track=SANCTUARY_MUSIC[id]||SANCTUARY_MUSIC.quiet_current;sound.isSanctuaryActive=true;pauseWorldMusic(sound);sound.applyVolumes();
 if(sound.sanctuaryMusicId===track.id&&sound.sanctuaryMusic){updateSanctuaryVolume(sound);return;}
 if(typeof Audio==='undefined')return;
 if(sound._aqMusicFrame)cancelAnimationFrame(sound._aqMusicFrame);sound.sanctuaryFadingTrack?.pause?.();const old=sound.sanctuaryMusic,audio=new Audio(track.src);audio.loop=true;audio.preload='metadata';audio.volume=0;sound.sanctuaryMusic=audio;sound.sanctuaryMusicId=track.id;sound.sanctuaryFadingTrack=old;sound.sanctuaryMusicNeedsGesture=false;
 const play=audio.play?.();play?.catch?.(()=>{if(sound.sanctuaryMusic===audio)sound.sanctuaryMusicNeedsGesture=true;});
 const start=performance.now(),oldVolume=old?.volume||0;
 const fade=()=>{if(sound.sanctuaryMusic!==audio)return;const p=Math.min(1,(performance.now()-start)/650),v=sound.isMuted?0:sound.musicVolume;audio.volume=v*track.gain*Math.sin(p*Math.PI/2);if(old)old.volume=sound.isMuted?0:oldVolume*Math.cos(p*Math.PI/2);if(p<1)sound._aqMusicFrame=requestAnimationFrame(fade);else{old?.pause?.();sound.sanctuaryFadingTrack=null;sound._aqMusicFrame=null;}};
 if(typeof requestAnimationFrame==='function')sound._aqMusicFrame=requestAnimationFrame(fade);else updateSanctuaryVolume(sound);
}
export function stopSanctuaryMusic(sound){if(sound._aqMusicFrame)cancelAnimationFrame(sound._aqMusicFrame);sound._aqMusicFrame=null;sound.sanctuaryMusic?.pause?.();sound.sanctuaryFadingTrack?.pause?.();sound.sanctuaryMusic=null;sound.sanctuaryFadingTrack=null;sound.sanctuaryMusicId=null;const active=sound.isSanctuaryActive;sound.isSanctuaryActive=false;if(active){sound.applyVolumes();sound.syncRecordedMusic?.();if(sound.activeStation&&sound.radioTrack&&!sound.isMuted)sound.radioTrack.play?.()?.catch?.(()=>{});}}
export function startSanctuaryAmbient(sound){
 sound.stopSanctuaryAmbient();sound.ensureAudio();const c=sound.audioCtx;if(!c)return;
 const gain=c.createGain();gain.gain.value=sound.isMuted?0:sound.musicVolume*.025;gain.connect(c.destination);sound.sanctuaryGain=gain;
 const buffer=c.createBuffer(1,c.sampleRate*4,c.sampleRate),data=buffer.getChannelData(0);let low=0;for(let i=0;i<data.length;i++){low=(low+Math.random()*.04-.02)/1.02;data[i]=low*5;}
 const source=c.createBufferSource();source.buffer=buffer;source.loop=true;const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=420;source.connect(filter);filter.connect(gain);source.start();sound.sanctuaryNodes=[source];
}
export function stopSanctuaryAmbient(sound){for(const node of sound.sanctuaryNodes||[])try{node.stop();node.disconnect();}catch{}sound.sanctuaryNodes=[];sound.sanctuaryGain?.disconnect();sound.sanctuaryGain=null;}
