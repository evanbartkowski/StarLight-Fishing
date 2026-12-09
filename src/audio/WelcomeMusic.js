import {voyageMediaUrl} from './VoyageNarration.js';

export const WELCOME_TRACKS=Object.freeze([
 '/music/welcome/viramiller-cosmic-serenade-246437.mp3',
 '/music/welcome/land_of_books_youtube-secret-star-alpha-246485.mp3',
 '/music/welcome/sub_clair-space-music-631753.mp3',
 '/music/welcome/valentinalopezz-celestial-melodies-294405.mp3',
 '/music/welcome/patroux-a-long-way-for-a-good-place-309872.mp3',
 '/music/welcome/alexandr2266-chasing-starlight-229782.mp3',
]);

// The first departure is always Cosmic Serenade. A shuffle bag gives every other
// recording a turn, without repeating the song at the boundary between bags.
export class WelcomeMusic {
 constructor(createAudio){this.createAudio=createAudio;this.queue=[];this.active=false;this.level=0;this.envelope=1;}
 nextSource(){
  if(!this.queue.length){
   this.queue=WELCOME_TRACKS.slice(1);
   for(let i=this.queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[this.queue[i],this.queue[j]]=[this.queue[j],this.queue[i]];}
   if(this.queue[0]===this.lastSource)[this.queue[0],this.queue[1]]=[this.queue[1],this.queue[0]];
  }
  return this.queue.shift();
 }
 make(source){
  const audio=this.createAudio(voyageMediaUrl(source));audio.loop=false;audio.preload='auto';
  audio.addEventListener?.('ended',()=>{if(this.active&&this.current===audio)this.advance();});
  audio.addEventListener?.('error',()=>{if(this.active&&this.current===audio&&++this.failures<WELCOME_TRACKS.length)this.advance();});
  return audio;
 }
 start(){
  clearInterval(this.fade);this.envelope=1;
  if(!this.active){this.active=true;this.failures=0;this.queue=[];this.current=this.make(WELCOME_TRACKS[0]);this.lastSource=WELCOME_TRACKS[0];this.upcoming=this.make(this.nextSource());}
  this.apply();this.resume();
 }
 advance(){
  this.current?.pause?.();this.current=this.upcoming||this.make(this.nextSource());
  this.lastSource=WELCOME_TRACKS.find(src=>this.current.src.endsWith(src))||this.current.src;
  this.upcoming=this.make(this.nextSource());this.apply();this.resume();
 }
 resume(){if(this.active&&this.current?.paused)this.current.play?.()?.catch?.(()=>{});}
 setVolume(volume,muted){this.level=muted?0:Math.max(0,Math.min(1,volume))*.42;this.apply();}
 apply(){if(this.current)this.current.volume=this.level*this.envelope;}
 stop(duration=0){
  this.active=false;clearInterval(this.fade);this.upcoming?.pause?.();
  if(!this.current)return;
  const audio=this.current,from=audio.volume;
  if(!duration||typeof window==='undefined'){audio.pause?.();return;}
  const start=performance.now();
  this.fade=setInterval(()=>{this.envelope=Math.max(0,1-(performance.now()-start)/duration);audio.volume=from*this.envelope;if(!this.envelope){clearInterval(this.fade);audio.pause?.();}},25);
 }
}
