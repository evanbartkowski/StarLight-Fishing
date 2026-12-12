import {INTRO_DURATION} from '../systems/OpeningVoyage.js';
export const INTRO_AUDIO_SRC='/audio/first-voyage-c1ece0c6545a.mp3';
export function voyageMediaUrl(source,{pageUrl=globalThis.location?.href,online=globalThis.navigator?.onLine!==false}={}){
 if(!pageUrl||!online)return source;
 const page=new URL(pageUrl);
 // The custom-domain proxy discards byte ranges. Native streaming needs the
 // Hosting media endpoint; offline playback stays on its own cached origin.
 return ['starlightfishing.com','www.starlightfishing.com'].includes(page.hostname)&&(source.startsWith('/audio/')||source.startsWith('/music/welcome/'))?new URL(source,'https://starlight-fishing.web.app').href:source;
}

// Buffer playback retains the gesture-unlocked AudioContext across account
// creation's network round trip. Pauses always preserve the narration clock.
export class VoyageNarration {
 constructor(context,{src=INTRO_AUDIO_SRC,muted=false,volume=.7,onEnded=()=>{}}={}){
  this.context=context;this.src=src;this.muted=muted;this.volume=Math.max(0,Math.min(1,volume));this.onEnded=onEnded;this.offset=0;this.duration=INTRO_DURATION;this.playing=false;this.disposed=false;
  this.abort=new AbortController();
  if(context){this.gain=context.createGain();this.gain.gain.value=muted?0:this.volume;this.gain.connect(context.destination);}
 }
 async load(){
  if(!this.context){await this.loadElement();return;}
  const timer=setTimeout(()=>this.abort.abort(),7000);
  try{const response=await fetch(this.src,{signal:this.abort.signal});if(!response.ok)throw Error('Narration unavailable');const buffer=await this.context.decodeAudioData(await response.arrayBuffer());if(!this.disposed){this.buffer=buffer;this.duration=buffer.duration;}}
  catch(error){if(!this.disposed&&error.name!=='AbortError')await this.loadElement();this.silentFallback=!this.element;}finally{clearTimeout(timer);}
 }
 async loadElement(){
  if(typeof Audio==='undefined')return;
  const audio=new Audio(voyageMediaUrl(this.src));audio.preload='auto';audio.volume=this.volume;audio.muted=this.muted||this.volume===0;this.element=audio;
  const loaded=await new Promise(resolve=>{
   let timer;const finish=ok=>{clearTimeout(timer);audio.removeEventListener('loadedmetadata',metadata);audio.removeEventListener('error',error);resolve(ok);};
   const metadata=()=>finish(Number.isFinite(audio.duration)&&audio.duration>0),error=()=>finish(false);
   audio.addEventListener('loadedmetadata',metadata);audio.addEventListener('error',error);timer=setTimeout(error,7000);audio.load();
  });
  if(this.disposed)return;
  if(!loaded){audio.pause();audio.removeAttribute('src');audio.load();this.element=null;this.silentFallback=true;return;}
  this.duration=audio.duration;audio.onended=()=>{if(this.playing&&!this.disposed){this.offset=this.duration;this.playing=false;this.onEnded();}};
  audio.onerror=()=>{if(this.disposed)return;this.offset=audio.currentTime||this.offset;this.element=null;this.playing=false;this.silentFallback=true;void this.play();};
 }
 clock(){return this.audioClock?this.context.currentTime:performance.now()/1000;}
 get time(){return Math.min(this.duration,this.element?this.element.currentTime:this.offset+(this.playing?Math.max(0,this.clock()-this.started):0));}
 async play({when}={}){
  if(this.disposed)return false;
  if(this.playing)return true;
  if(this.element){try{await this.element.play();if(this.disposed){this.element?.pause();return false;}this.playing=true;return true;}catch{return false;}}
  if(this.buffer&&!this.muted&&this.volume>0&&this.context.state!=='running'){
   const resume=this.context.resume().catch(()=>{});await Promise.race([resume,new Promise(r=>setTimeout(r,180))]);
   if(this.disposed)return false;
   if(this.context.state!=='running')return false;
  }
  this.audioClock=!!this.buffer&&this.context.state==='running';
  this.started=this.audioClock?Math.max(this.context.currentTime,when??this.context.currentTime):this.clock();this.playing=true;
  if(this.audioClock){this.source=this.context.createBufferSource();this.source.buffer=this.buffer;this.source.connect(this.gain);this.source.onended=()=>{if(this.playing&&!this.disposed){this.offset=this.duration;this.playing=false;this.onEnded();}};this.source.start(this.started,this.offset);}
  return true;
 }
 tick(){if(this.playing&&!this.source&&!this.element&&this.time>=this.duration){this.offset=this.duration;this.playing=false;this.onEnded();}}
 slowEnding(rate=.64,rampSeconds=.28){
  if(this.disposed||this._endingSlowed||!this.playing)return;
  this._endingSlowed=true;
  const target=Math.max(.4,Math.min(1,Number(rate)||.64));
  const ramp=Math.max(.05,Number(rampSeconds)||.28);
  const rem=Math.max(0,this.duration-this.time);
  const rampBuf=ramp*(1+target)*.5;
  const tailWall=rem<=rampBuf?(rem/((1+target)*.5)):(ramp+(rem-rampBuf)/target);
  if(this.source&&this.context){
   const now=this.context.currentTime;
   if(this.source.playbackRate?.setValueAtTime&&this.source.playbackRate?.linearRampToValueAtTime){
    this.source.playbackRate.setValueAtTime(1,now);
    this.source.playbackRate.linearRampToValueAtTime(target,now+ramp);
   }
   if(!this.muted&&this.gain?.gain?.setValueAtTime&&this.gain?.gain?.linearRampToValueAtTime&&tailWall>.45){
    const fadeStart=now+Math.max(.1,tailWall-.35);
    this.gain.gain.setValueAtTime(this.volume,fadeStart);
    this.gain.gain.linearRampToValueAtTime(0,now+tailWall);
   }
  }else if(this.element){
   try{this.element.preservesPitch=false;this.element.webkitPreservesPitch=false;this.element.mozPreservesPitch=false;}catch{}
   clearInterval(this._rateTimer);
   const start=performance.now(),rampMs=ramp*1000;
   this._rateTimer=setInterval(()=>{
    if(this.disposed||!this.element){clearInterval(this._rateTimer);return;}
    const p=Math.min(1,(performance.now()-start)/rampMs);
    try{this.element.playbackRate=1-(1-target)*p;}catch{}
    if(p>=1)clearInterval(this._rateTimer);
   },20);
  }
 }
 pause(){clearInterval(this._rateTimer);if(!this.playing)return;this.offset=this.time;this.playing=false;if(this.element)this.element.pause();if(this.source){this.source.onended=null;this.source.stop();this.source.disconnect();this.source=null;}}
 setMuted(muted){this.muted=muted;if(this.element)this.element.muted=muted||this.volume===0;if(this.gain)this.gain.gain.setTargetAtTime(muted?0:this.volume,this.context.currentTime,.06);}
 destroy(){clearInterval(this._rateTimer);if(this.disposed)return;this.pause();this.disposed=true;this.abort.abort();if(this.source){this.source.onended=null;this.source.disconnect();this.source=null;}this.gain?.disconnect();if(this.element){this.element.onended=this.element.onerror=null;this.element.pause();this.element.removeAttribute('src');this.element.load();this.element=null;}this.buffer=null;}
}
