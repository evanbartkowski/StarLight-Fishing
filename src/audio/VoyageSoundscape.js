import {voyageMediaUrl} from './VoyageNarration.js';
// A quiet original D-minor pad beneath the supplied narration and its sea sounds.
// This has its own gain; game buses stay muted until the prepared scene is visible.
export function voyageSoundscape(context,{muted=false,musicVolume=.5}={}){
 if(muted||musicVolume<=0)return null;
 if(!context)return mediaSoundscape(musicVolume);
 const mix=context.createGain(),nodes=[],now=context.currentTime,target=Math.max(0,Math.min(1,musicVolume))*.025;
 mix.gain.setValueAtTime(0,now);mix.gain.linearRampToValueAtTime(target,now+3);mix.connect(context.destination);
 for(const [i,hz]of[146.832,220,261.626,329.628].entries()){
  const voice=context.createOscillator(),gain=context.createGain();voice.type='sine';voice.frequency.value=hz;voice.detune.value=i%2?3:-3;gain.gain.value=i===0?.42:.16;
  voice.connect(gain).connect(mix);voice.start();nodes.push(voice,gain);
 }
 let stopped=false,level=1;
 return{
  pause(){if(!stopped)mix.gain.setTargetAtTime(0,context.currentTime,.12);},
  resume(){if(!stopped)mix.gain.setTargetAtTime(target*level,context.currentTime,.55);},
  setLevel(value){level=value;if(!stopped)mix.gain.setTargetAtTime(target*level,context.currentTime,.06);},
  stop(){if(stopped)return;stopped=true;mix.gain.setTargetAtTime(0,context.currentTime,.22);setTimeout(()=>{for(const node of nodes){try{node.stop?.();node.disconnect();}catch{}}mix.disconnect();},1200);},
 };
}

function mediaSoundscape(volume){
 if(typeof Audio==='undefined')return null;
 // A quiet baked copy keeps the same mix in WebViews without Web Audio.
 const audio=new Audio(voyageMediaUrl('/audio/voyage-pad-21e4f61d2174.mp3'));audio.preload='auto';audio.volume=Math.max(0,Math.min(1,volume));let stopped=false;
 const resume=()=>{if(!stopped)audio.play()?.catch?.(()=>{});};resume();
 return{pause(){audio.pause();},resume,setLevel(value){if(!stopped)audio.volume=Math.max(0,Math.min(1,volume))*value;},stop(){
  if(stopped)return;stopped=true;const initial=audio.volume,start=performance.now();
  const timer=setInterval(()=>{audio.volume=initial*Math.max(0,1-(performance.now()-start)/800);},40);
  setTimeout(()=>{clearInterval(timer);audio.pause();audio.removeAttribute('src');audio.load();},850);
 }};
}
