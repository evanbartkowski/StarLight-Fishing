import {VoyageNarration} from './VoyageNarration.js';
export const INTRO_SEA_SRC='/audio/voyage-sea-bed-40295b294d45.mp3';
export const INTRO_MIX_GAIN=.82;
export const INTRO_VOICE_GAIN=.98;

// One authored sea recording in both playback paths. Its swell, distant bell,
// speech duck and last wave share the narration clock, including after a pause.
export class VoyageSoundscape extends VoyageNarration {
 constructor(context,{muted=false,musicVolume=.5}={}){
  super(context,{src:INTRO_SEA_SRC,muted,volume:musicVolume*INTRO_MIX_GAIN});
  this.duration=25;this.musicVolume=musicVolume;this.fadeLevel=1;
  this.onEnded=()=>this.destroy();
 }
 setMusicVolume(volume){this.musicVolume=Math.max(0,Math.min(1,volume));this.applyMix();}
 applyMix(){
  if(this.disposed)return;
  this.volume=this.musicVolume*this.fadeLevel*INTRO_MIX_GAIN;
  if(this.element)this.element.volume=this.volume;
  super.setMuted(this.muted);
 }
 fadeOut(duration=900){
  if(this.disposed)return;clearInterval(this.fadeTimer);
  const from=this.fadeLevel,start=performance.now();
  this.fadeTimer=setInterval(()=>{
   const progress=Math.min(1,(performance.now()-start)/duration);
   this.fadeLevel=from*(1-progress)*(1-progress);this.applyMix();
   if(progress===1)this.destroy();
  },25);
 }
 destroy(){clearInterval(this.fadeTimer);super.destroy();}
}
export const voyageSoundscape=(context,options)=>new VoyageSoundscape(context,options);
