import test from 'node:test';
import assert from 'node:assert/strict';
import {VoyageNarration,voyageMediaUrl,INTRO_AUDIO_SRC} from '../src/audio/VoyageNarration.js';

test('streamed audio preserves byte ranges through Hosting while local and offline playback use the core cache',()=>{
 for(const hostname of ['starlightfishing.com','www.starlightfishing.com']){
  assert.equal(voyageMediaUrl(INTRO_AUDIO_SRC,{pageUrl:`https://${hostname}/`,online:true}),'https://starlight-fishing.web.app'+INTRO_AUDIO_SRC);
  assert.equal(voyageMediaUrl(INTRO_AUDIO_SRC,{pageUrl:`https://${hostname}/`,online:false}),INTRO_AUDIO_SRC);
 }
 for(const origin of ['http://127.0.0.1:5173','https://starlight-fishing.web.app'])assert.equal(voyageMediaUrl(INTRO_AUDIO_SRC,{pageUrl:origin,online:true}),INTRO_AUDIO_SRC);
});

test('the supplied welcome playlist also uses the range-preserving endpoint online and its downloaded copy offline',()=>{
 const src='/music/welcome/viramiller-cosmic-serenade-246437.mp3';
 assert.equal(voyageMediaUrl(src,{pageUrl:'https://starlightfishing.com/',online:true}),'https://starlight-fishing.web.app/music/welcome/viramiller-cosmic-serenade-246437.mp3');
 assert.equal(voyageMediaUrl(src,{pageUrl:'https://starlightfishing.com/',online:false}),src);
});

function context(){
 const starts=[],schedule=[],gain={value:1,setTargetAtTime(value){this.value=value;},setValueAtTime(value){this.value=value;},linearRampToValueAtTime(value){this.value=value;}};
 return {currentTime:0,state:'running',destination:{},starts,schedule,gain,
  createGain:()=>({gain,connect(){},disconnect(){}}),
  createOscillator:()=>({frequency:{value:0},detune:{value:0},connect(node){return node;},start(){},stop(){},disconnect(){}}),
  createBufferSource:()=>({connect(){},disconnect(){},start(when,offset){starts.push(offset);schedule.push({when,offset});},stop(){this.onended?.();}}),
 };
}

test('the sea bed and narration share a scheduled start and resume from the same paused word',async()=>{
 const {voyageSoundscape}=await import('../src/audio/VoyageSoundscape.js');
 const ctx=context(),voice=new VoyageNarration(ctx),sea=voyageSoundscape(ctx,{musicVolume:.4});
 assert.equal(typeof sea.play,'function','the sound bed needs a pausable media clock');
 voice.buffer={duration:19.104};sea.buffer={duration:21.9};sea.duration=21.9;
 await Promise.all([voice.play({when:.04}),sea.play({when:.04})]);
 assert.deepEqual(ctx.schedule,[{when:.04,offset:0},{when:.04,offset:0}]);
 assert.equal(voice.time,0,'the clock must not go negative before the scheduled start');
 ctx.currentTime=7.04;voice.pause();sea.pause();ctx.currentTime=20;
 await Promise.all([voice.play({when:20.04}),sea.play({when:20.04})]);
 assert.deepEqual(ctx.schedule.slice(2),[{when:20.04,offset:7},{when:20.04,offset:7}]);
 voice.destroy();sea.destroy();assert.equal(voice.source,null);assert.equal(sea.source,null);
});

test('a finished soundscape releases its source without replaying or retaining a buffer',async()=>{
 const {voyageSoundscape}=await import('../src/audio/VoyageSoundscape.js');
 const ctx=context(),sea=voyageSoundscape(ctx,{musicVolume:.4});sea.buffer={duration:21.9};sea.duration=21.9;
 assert.equal(typeof sea.play,'function','the sound bed needs a disposable media player');
 await sea.play();sea.source.onended();assert.equal(sea.disposed,true);assert.equal(sea.source,null);assert.equal(sea.buffer,null);
 assert.equal(await sea.play(),false);
});

test('the quieter intro mix survives volume changes, mute and the closing fade in both audio paths',async t=>{
 const {INTRO_MIX_GAIN,voyageSoundscape}=await import('../src/audio/VoyageSoundscape.js');
 const ctx=context(),sea=voyageSoundscape(ctx,{musicVolume:.4});
 assert.equal(INTRO_MIX_GAIN,.82);
 assert.equal(ctx.gain.value,.4*.82);
 sea.setMusicVolume(.6);assert.equal(ctx.gain.value,.6*.82);
 sea.setMuted(true);assert.equal(ctx.gain.value,0);
 sea.setMuted(false);assert.equal(ctx.gain.value,.6*.82);
 sea.fadeLevel=.5;sea.applyMix();assert.equal(ctx.gain.value,.6*.5*.82);sea.destroy();
 const previous=globalThis.Audio;
 globalThis.Audio=class{
  constructor(){this.events=new Map();this.duration=25;this.currentTime=0;}
  addEventListener(name,fn){this.events.set(name,fn);}removeEventListener(name){this.events.delete(name);}
  load(){queueMicrotask(()=>this.events.get('loadedmetadata')?.());}pause(){}removeAttribute(){}
 };
 t.after(()=>{if(previous)globalThis.Audio=previous;else delete globalThis.Audio;});
 const native=voyageSoundscape(null,{musicVolume:.4});await native.load();
 assert.equal(native.element.volume,.4*.82);
 native.setMusicVolume(.6);assert.equal(native.element.volume,.6*.82);
 native.fadeLevel=.5;native.applyMix();assert.equal(native.element.volume,.6*.5*.82);
 native.setMuted(true);assert.equal(native.element.muted,true);
 native.setMuted(false);assert.equal(native.element.muted,false);native.destroy();
});

test('pausing resumes from the same narrated word and only natural completion finishes the scene',async()=>{
 const ctx=context();let ended=0;const track=new VoyageNarration(ctx,{onEnded:()=>ended++});track.buffer={duration:19};track.duration=19;
 await track.play();ctx.currentTime=7;assert.equal(track.time,7);
 track.pause();ctx.currentTime=20;assert.equal(track.time,7);assert.equal(ended,0);
 await track.play();assert.deepEqual(ctx.starts,[0,7]);ctx.currentTime=22;assert.equal(track.time,9);
 track.source.onended();assert.equal(ended,1);track.destroy();assert.equal(ended,1);
});
test('voice gain honors mute and volume preferences independently of the music bus',()=>{
 const ctx=context(),track=new VoyageNarration(ctx,{muted:true,volume:.37});assert.equal(ctx.gain.value,0);
 track.setMuted(false);assert.equal(ctx.gain.value,.37);track.setMuted(true);assert.equal(ctx.gain.value,0);track.destroy();
});
test('a missing narration still has a bounded readable timeline and safe cleanup',async()=>{
 let clock=0,ended=0;const track=new VoyageNarration(null,{onEnded:()=>ended++});track.clock=()=>clock;await track.load();await track.play();clock=track.duration;track.tick();track.tick();assert.equal(ended,1);track.destroy();assert.equal(await track.play(),false);
});

test('standard HTML audio preserves narration time and mute when Web Audio is unavailable',async t=>{
 const previous=globalThis.Audio;let media;
 globalThis.Audio=class{
  constructor(src){media=this;this.src=src;this.duration=19.1;this.currentTime=0;this.events=new Map();}
  addEventListener(name,fn){this.events.set(name,fn);}removeEventListener(name){this.events.delete(name);}
  load(){queueMicrotask(()=>this.events.get('loadedmetadata')?.());}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}removeAttribute(name){delete this[name];}
 };
 t.after(()=>{if(previous)globalThis.Audio=previous;else delete globalThis.Audio;});
 const track=new VoyageNarration(null,{volume:.41});await track.load();await track.play();media.currentTime=7.4;assert.equal(track.time,7.4);
 track.pause();assert.equal(media.paused,true);await track.play();assert.equal(track.time,7.4);track.setMuted(true);assert.equal(media.muted,true);
 track.destroy();assert.equal(media.paused,true);assert.equal(media.src,undefined);
});
