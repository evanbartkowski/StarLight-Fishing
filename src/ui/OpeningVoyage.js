import {INTRO_CUES,INTRO_DIALOGUE} from '../systems/OpeningVoyage.js';
import {VoyageSky} from '../rendering/VoyageSky.js';
import {VoyageNarration} from '../audio/VoyageNarration.js';
import {INTRO_VOICE_GAIN,voyageSoundscape} from '../audio/VoyageSoundscape.js';
import {descendWelcome} from './WelcomeDescent.js';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const painted=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const soundArt='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m11 5-5 4H3v6h3l5 4ZM15 8q5 4 0 8m3-11q8 7 0 14"/></svg>';

export function playOpeningVoyage({muted=false,musicVolume=.5,voiceVolume=.7,audioContext=null,reducedMotion=false,onReveal=null,prepare=null,welcomeElement=null,src}={}){
 return new Promise(resolve=>{
  const previousFocus=document.activeElement,dialog=document.createElement('dialog');
  dialog.id='opening-voyage';dialog.setAttribute('aria-label','Your voyage begins');dialog.setAttribute('aria-describedby','voyage-spoken-dialogue');
  dialog.innerHTML=`<canvas class="voyage-sky" aria-hidden="true"></canvas><div class="voyage-text-shade" aria-hidden="true"></div>
   <div class="voyage-dialogue" aria-hidden="true">${[INTRO_CUES.slice(0,3),INTRO_CUES.slice(3)].map(cues=>`<p>${cues.map(cue=>cue.text.split(' ').map((word,i)=>`<span class="voyage-word" data-time="${cue.words[i]}">${word}</span>`).join(' ')).join(' ')}</p>`).join('')}</div>
   <p id="voyage-spoken-dialogue" class="voyage-sr-only">${INTRO_DIALOGUE}</p>
   <div class="voyage-gesture" hidden><button type="button" id="voyage-begin">Begin voyage</button><p>Your story is ready.</p></div>
   <div class="voyage-controls"><button type="button" id="voyage-sound">${soundArt}</button></div>
   <div class="voyage-depth-glow" aria-hidden="true"></div>
   <svg class="voyage-depth-trails" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:14},(_,i)=>{const x=-170+i*103;return `<path d="M${x} -160 Q${500+(x-500)*.8} 390 ${500+(x-500)*.38} 1160" style="--trail-index:${i};stroke:${i%5===0?'#d9c69b':i%2?'#8294c7':'#90c3de'}"/>`;}).join('')}</svg>
   <div class="voyage-blackout" aria-hidden="true"></div>`;
  const covered=[...document.body.children].map(node=>({node,inert:node.inert}));for(const{node}of covered)node.inert=true;
  document.body.append(dialog);try{dialog.showModal();}catch{dialog.setAttribute('open','');}
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),canvas=dialog.querySelector('.voyage-sky');
  const reduce=()=>reducedMotion||motion.matches;
  let sky=null;
  // A failed canvas allocation or lost context must not strand the modal
  // or stop the narration clock. The CSS seascape stays behind the words.
  const fallback=()=>{
   dialog.classList.add('voyage-static');
   sky?.destroy();sky=null;
  };
  canvas.addEventListener('contextlost',fallback,{once:true});
  try{sky=new VoyageSky(canvas,{reducedMotion:reduce()});}catch{fallback();}
  const paint=(time,loading=false)=>{
   if(!sky)return;
   try{
    if(loading)sky.renderLoading(time);
    else sky.render(time);
   }catch{fallback();}
  };
  const words=[...dialog.querySelectorAll('.voyage-word')].map(node=>({node,time:Number(node.dataset.time),opacity:-1}));
  const toggle=dialog.querySelector('#voyage-sound'),begin=dialog.querySelector('#voyage-begin'),gesture=dialog.querySelector('.voyage-gesture');
  let finished=false,loaded=false,visibilityPaused=false,raf=0,lastFrame=-1,started=false,starting=false;
  const ambience=voyageSoundscape(audioContext,{muted,musicVolume});
  const narration=new VoyageNarration(audioContext,{src,muted,volume:voiceVolume*INTRO_VOICE_GAIN,onEnded:()=>void finish('ended')});
  const ready=Promise.race([Promise.allSettled([Promise.resolve().then(()=>prepare?.()),document.fonts?.ready]),wait(7000)]);
  const syncAudio=()=>{toggle.setAttribute('aria-label',muted?'Unmute introduction':'Mute introduction');toggle.setAttribute('aria-pressed',String(!muted));toggle.classList.toggle('voyage-muted',muted);};
  const waitingStart=performance.now();
  const paintWaiting=()=>{raf=0;if(finished||started||document.hidden)return;paint((performance.now()-waitingStart)/1000,true);raf=requestAnimationFrame(paintWaiting);};
  const draw=()=>{
   raf=0;if(finished||document.hidden)return;
   const time=narration.time;dialog.dataset.time=time.toFixed(2);
   if(sky && (lastFrame<0 || (!sky.reduced && time-lastFrame>(sky.mobile ? 1/30 : 0)))){
    paint(time);lastFrame=time;
   }
   for(const word of words){const opacity=Math.max(0,Math.min(1,(time-word.time+.12)/.48));if(opacity!==word.opacity&&(opacity===0||opacity===1||Math.abs(opacity-word.opacity)>.015)){word.node.style.opacity=String(opacity);word.opacity=opacity;}}
   // The final sentence settles before the live sea sinks into the abyss.
   // Its last wave bridges the descent, reveal and longer game-music fade.
   if(time>=narration.duration-(reduce() ? .5 : 1.52))void finish('ended');
   narration.tick();if(!finished&&narration.playing)raf=requestAnimationFrame(draw);
  };
  const run=async()=>{
   if(!loaded||finished||document.hidden||starting)return;starting=true;
   try{
    const when=audioContext?.state==='running'?audioContext.currentTime+.04:undefined;
    const [voiceReady,seaReady]=await Promise.all([narration.play({when}),ambience.silentFallback?true:ambience.play({when})]);
    if(finished||document.hidden){narration.pause();ambience.pause();if(document.hidden&&!finished)visibilityPaused=true;return;}
    if(voiceReady&&seaReady){
     gesture.hidden=true;started=true;dialog.dataset.phase='playing';cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);
    }else{
     narration.pause();ambience.pause();gesture.hidden=false;dialog.dataset.phase='ready';begin.focus({preventScroll:true});
     cancelAnimationFrame(raf);raf=requestAnimationFrame(paintWaiting);
    }
   }finally{starting=false;}
  };
  async function finish(reason){
   if(finished)return;finished=true;dialog.dataset.phase='ending';cancelAnimationFrame(raf);
   const reduced=reduce(),cover=reduced?250:reason==='ended'?2800:220,reveal=reduced?250:reason==='ended'?2150:650;
   if(reason!=='ended'){narration.pause();ambience.fadeOut(850);}
   else if(!reduced){narration.slowEnding(.64,.28);}
   dialog.style.setProperty('--voyage-cover-ms',cover+'ms');dialog.style.setProperty('--voyage-reveal-ms',reveal+'ms');
   dialog.classList.add('voyage-ending');dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
   const descentStart=performance.now(),sceneTime=narration.time;
   const descend=()=>{raf=0;if(document.hidden)return;const elapsed=Math.min(cover,performance.now()-descentStart);paint(sceneTime+elapsed/1000);dialog.dataset.descent=(elapsed/cover).toFixed(3);if(elapsed<cover)raf=requestAnimationFrame(descend);};
   if(!reduced)raf=requestAnimationFrame(descend);
   await wait(cover);cancelAnimationFrame(raf);raf=0;
   await (reason==='ended'?ready:Promise.race([ready,wait(150)]));
   if(ambience.silentFallback)ambience.destroy();
   try{await onReveal?.({soundscape:ambience.disposed?null:ambience});}catch(error){console.warn('Voyage scene handoff failed',error);}
   await painted();dialog.classList.add('voyage-revealing');dialog.dataset.phase='revealing';await wait(reveal);narration.destroy();
   document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',resize);motion.removeEventListener?.('change',motionChange);
   sky?.destroy();dialog.close?.();dialog.remove();for(const{node,inert}of covered)if(node.isConnected)node.inert=inert;
   const focus=document.getElementById('game-canvas')||previousFocus;if(focus?.isConnected)focus.focus?.({preventScroll:true});resolve(reason);
  }
  const resize=()=>{try{sky?.resize();}catch{fallback();}paint(started?narration.time:0,!started);};
  const motionChange=()=>{if(sky)sky.reduced=reduce();dialog.classList.toggle('voyage-reduced',reduce());paint(started?narration.time:0,!started);};motionChange();
  const visibility=()=>{
   if(document.hidden){visibilityPaused=true;cancelAnimationFrame(raf);narration.pause();if(finished)ambience.destroy();else ambience.pause();}
   else if(visibilityPaused&&!finished){visibilityPaused=false;void run();if(!started)raf=requestAnimationFrame(paintWaiting);}
  };
  begin.onclick=()=>{audioContext?.resume().catch(()=>{});void run();};
  toggle.onclick=()=>{
   muted=!muted;narration.setMuted(muted);ambience.setMuted(muted);
   if(!muted&&started&&narration.playing&&!narration.audioClock&&!narration.element){narration.pause();ambience.pause();void run();}
   syncAudio();
  };
  dialog.addEventListener('cancel',event=>event.preventDefault());
  dialog.addEventListener('keydown',event=>{
   if(dialog.classList.contains('voyage-entering')){if(event.key==='Tab')event.preventDefault();return;}
   if(event.key!=='Tab')return;const buttons=[...dialog.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length),first=buttons[0],last=buttons.at(-1);
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
  });
  syncAudio();if(!welcomeElement)toggle.focus({preventScroll:true});document.addEventListener('visibilitychange',visibility);window.addEventListener('resize',resize);motion.addEventListener?.('change',motionChange);
  dialog.dataset.phase='loading';const entrance=welcomeElement?descendWelcome(dialog,welcomeElement,{reducedMotion:reduce()}):Promise.resolve();raf=requestAnimationFrame(paintWaiting);
  void Promise.allSettled([narration.load(),ambience.load(),entrance]).then(results=>{if(results[0].status==='rejected')narration.silentFallback=true;if(results[1].status==='rejected')ambience.silentFallback=true;loaded=true;if(!finished){if(welcomeElement)toggle.focus({preventScroll:true});void run();}});
 });
}
