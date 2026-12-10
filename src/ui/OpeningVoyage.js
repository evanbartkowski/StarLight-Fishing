import {INTRO_CUES,INTRO_DIALOGUE} from '../systems/OpeningVoyage.js';
import {VoyageSky} from '../rendering/VoyageSky.js';
import {VoyageNarration} from '../audio/VoyageNarration.js';
import {voyageSoundscape} from '../audio/VoyageSoundscape.js';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const painted=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const soundArt='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m11 5-5 4H3v6h3l5 4ZM15 8q5 4 0 8m3-11q8 7 0 14"/></svg>';
const pauseArt='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14m8-14v14"/></svg>';
const playArt='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7Z"/></svg>';

export function playOpeningVoyage({muted=false,musicVolume=.5,voiceVolume=.7,audioContext=null,reducedMotion=false,onReveal=null,prepare=null,src}={}){
 return new Promise(resolve=>{
  const previousFocus=document.activeElement,dialog=document.createElement('dialog');
  dialog.id='opening-voyage';dialog.setAttribute('aria-label','Your voyage begins');dialog.setAttribute('aria-describedby','voyage-spoken-dialogue');
  dialog.innerHTML=`<canvas class="voyage-sky" aria-hidden="true"></canvas><div class="voyage-text-shade" aria-hidden="true"></div>
   <div class="voyage-dialogue" aria-hidden="true">${[INTRO_CUES.slice(0,3),INTRO_CUES.slice(3)].map(cues=>`<p>${cues.map(cue=>cue.text.split(' ').map((word,i)=>`<span class="voyage-word" data-time="${cue.words[i]}">${word}</span>`).join(' ')).join(' ')}</p>`).join('')}</div>
   <p id="voyage-spoken-dialogue" class="voyage-sr-only">${INTRO_DIALOGUE}</p>
   <div class="voyage-gesture" hidden><button type="button" id="voyage-begin">Begin voyage</button><p>Your story is ready.</p></div>
   <div class="voyage-controls"><div><button type="button" id="voyage-sound">${soundArt}</button><button type="button" id="voyage-pause" aria-label="Pause introduction">${pauseArt}</button></div><button type="button" id="voyage-skip">Skip intro</button></div>
   <div class="voyage-blackout" aria-hidden="true"></div>`;
  const covered=[...document.body.children].map(node=>({node,inert:node.inert}));for(const{node}of covered)node.inert=true;
  document.body.append(dialog);try{dialog.showModal();}catch{dialog.setAttribute('open','');}
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),sky=new VoyageSky(dialog.querySelector('canvas'),{reducedMotion:reducedMotion||motion.matches});
  const words=[...dialog.querySelectorAll('.voyage-word')].map(node=>({node,time:Number(node.dataset.time),opacity:-1}));
  const toggle=dialog.querySelector('#voyage-sound'),pause=dialog.querySelector('#voyage-pause'),skip=dialog.querySelector('#voyage-skip'),begin=dialog.querySelector('#voyage-begin'),gesture=dialog.querySelector('.voyage-gesture');
  let finished=false,loaded=false,userPaused=false,visibilityPaused=false,raf=0,lastFrame=-1,started=false,starting=false;
  const ambience=voyageSoundscape(audioContext,{muted,musicVolume});
  const narration=new VoyageNarration(audioContext,{src,muted,volume:voiceVolume,onEnded:()=>void finish('ended')});
  const ready=Promise.race([Promise.allSettled([sky.ready,Promise.resolve().then(()=>prepare?.()),document.fonts?.ready]),wait(7000)]);
  const syncAudio=()=>{toggle.setAttribute('aria-label',muted?'Unmute introduction':'Mute introduction');toggle.setAttribute('aria-pressed',String(!muted));toggle.classList.toggle('voyage-muted',muted);};
  const syncPause=()=>{pause.innerHTML=userPaused||!gesture.hidden?playArt:pauseArt;pause.setAttribute('aria-label',userPaused||!gesture.hidden?'Play introduction':'Pause introduction');};
  const waitingStart=performance.now();
  const paintWaiting=()=>{raf=0;if(finished||started||document.hidden)return;sky.renderLoading((performance.now()-waitingStart)/1000);raf=requestAnimationFrame(paintWaiting);};
  const draw=()=>{
   raf=0;if(finished||document.hidden)return;
   const time=narration.time;dialog.dataset.time=time.toFixed(2);
   if(time!==lastFrame){sky.render(time);lastFrame=time;}
   for(const word of words){const opacity=Math.max(0,Math.min(1,(time-word.time+.12)/.48));if(opacity!==word.opacity&&(opacity===0||opacity===1||Math.abs(opacity-word.opacity)>.015)){word.node.style.opacity=String(opacity);word.opacity=opacity;}}
   // Begin after the last sentence has landed. The final wave carries the
   // 700 ms closing cover and 1300 ms reveal, beyond the voice recording's end.
   if(time>=narration.duration-(sky.reduced?.5:1.45))void finish('ended');
   narration.tick();if(!finished&&narration.playing)raf=requestAnimationFrame(draw);
  };
  const run=async()=>{
   if(!loaded||finished||userPaused||document.hidden||starting)return;starting=true;
   try{
    const when=audioContext?.state==='running'?audioContext.currentTime+.04:undefined;
    const [voiceReady,seaReady]=await Promise.all([narration.play({when}),ambience.silentFallback?true:ambience.play({when})]);
    if(finished||userPaused||document.hidden){narration.pause();ambience.pause();if(document.hidden&&!userPaused&&!finished)visibilityPaused=true;return;}
    if(voiceReady&&seaReady){
     gesture.hidden=true;started=true;dialog.dataset.phase='playing';syncPause();cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);
    }else{
     narration.pause();ambience.pause();gesture.hidden=false;dialog.dataset.phase='ready';syncPause();begin.focus({preventScroll:true});
     cancelAnimationFrame(raf);raf=requestAnimationFrame(paintWaiting);
    }
   }finally{starting=false;}
  };
  async function finish(reason){
   if(finished)return;finished=true;dialog.dataset.phase='ending';cancelAnimationFrame(raf);
   if(reason!=='ended'){narration.pause();ambience.fadeOut(850);}
   const reduced=sky.reduced,cover=reduced?250:reason==='ended'?700:220,reveal=reduced?250:reason==='ended'?1300:650;
   dialog.style.setProperty('--voyage-cover-ms',cover+'ms');dialog.style.setProperty('--voyage-reveal-ms',reveal+'ms');
   dialog.classList.add('voyage-ending');dialog.querySelectorAll('button').forEach(b=>b.disabled=true);await wait(cover);
   await (reason==='ended'?ready:Promise.race([ready,wait(150)]));
   if(ambience.silentFallback)ambience.destroy();
   try{await onReveal?.({soundscape:ambience.disposed?null:ambience});}catch(error){console.warn('Voyage scene handoff failed',error);}
   await painted();dialog.classList.add('voyage-revealing');dialog.dataset.phase='revealing';await wait(reveal);narration.destroy();
   document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',resize);motion.removeEventListener?.('change',motionChange);
   sky.destroy();dialog.close?.();dialog.remove();for(const{node,inert}of covered)if(node.isConnected)node.inert=inert;
   const focus=document.getElementById('game-canvas')||previousFocus;if(focus?.isConnected)focus.focus?.({preventScroll:true});resolve(reason);
  }
  const resize=()=>{sky.resize();started?sky.render(narration.time):sky.renderLoading(0);};
  const motionChange=()=>{sky.reduced=reducedMotion||motion.matches;dialog.classList.toggle('voyage-reduced',sky.reduced);started?sky.render(narration.time):sky.renderLoading(0);};motionChange();
  const visibility=()=>{
   if(document.hidden){visibilityPaused=!userPaused;cancelAnimationFrame(raf);narration.pause();if(finished)ambience.destroy();else ambience.pause();}
   else if(visibilityPaused&&!finished){visibilityPaused=false;if(!userPaused)void run();if(!started)raf=requestAnimationFrame(paintWaiting);}
  };
  skip.onclick=()=>void finish('skipped');begin.onclick=()=>{audioContext?.resume().catch(()=>{});userPaused=false;void run();};
  pause.onclick=()=>{userPaused=!userPaused;if(userPaused){narration.pause();ambience.pause();cancelAnimationFrame(raf);}else void run();syncPause();};
  toggle.onclick=()=>{
   muted=!muted;narration.setMuted(muted);ambience.setMuted(muted);
   if(!muted&&started&&!userPaused&&narration.playing&&!narration.audioClock&&!narration.element){narration.pause();ambience.pause();void run();}
   syncAudio();
  };
  dialog.addEventListener('cancel',event=>{event.preventDefault();void finish('skipped');});
  dialog.addEventListener('keydown',event=>{
   if(event.code==='Space'&&event.target===dialog){event.preventDefault();pause.click();}
   if(event.key!=='Tab')return;const buttons=[...dialog.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length),first=buttons[0],last=buttons.at(-1);
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
  });
  syncAudio();skip.focus({preventScroll:true});document.addEventListener('visibilitychange',visibility);window.addEventListener('resize',resize);motion.addEventListener?.('change',motionChange);
  sky.renderLoading(0);dialog.dataset.phase='loading';raf=requestAnimationFrame(paintWaiting);
  void Promise.allSettled([narration.load(),ambience.load()]).then(results=>{if(results[0].status==='rejected')narration.silentFallback=true;if(results[1].status==='rejected')ambience.silentFallback=true;loaded=true;if(!finished)void run();});
 });
}
