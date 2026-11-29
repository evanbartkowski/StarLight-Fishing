import {OPENING_PROMISE_LINES,OPENING_TIMINGS} from '../systems/OpeningVoyage.js';
import {openingFullscreen} from './OpeningFullscreen.js';
export const OPENING_VIDEO_SRC='/videos/starlight-opening-7ab1fedf4e.mp4';
export const OPENING_VIDEO_FALLBACK_SRC='/videos/starlight-opening-fallback-a674f5d97b.webm';

export function openingVideoUrl(pageUrl=globalThis.location?.href,source=OPENING_VIDEO_SRC){
 const page=new URL(pageUrl);
 // The Hosting endpoint preserves media byte ranges through the custom-domain proxy.
 const origin=['starlightfishing.com','www.starlightfishing.com'].includes(page.hostname)?'https://starlight-fishing.web.app':page.origin;
 return new URL(source,origin).href;
}
const playIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7Z"/></svg>';
const pauseIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
const soundIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4ZM15 8q5 4 0 8M18 5q8 7 0 14"/></svg>';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const painted=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));

/** One contained sequence: promise, decoded film, black handoff, prepared game. */
export function playOpeningVoyage({src=openingVideoUrl(),fallbackSrc=openingVideoUrl(undefined,OPENING_VIDEO_FALLBACK_SRC),muted=false,volume=.5,onReveal=null,prologue=true}={}){
 if(navigator.onLine===false)return Promise.resolve('unavailable');
 return new Promise(resolve=>{
  const previousFocus=document.activeElement,dialog=document.createElement('dialog');
  dialog.id='opening-voyage';dialog.setAttribute('aria-labelledby','opening-voyage-title');dialog.setAttribute('aria-describedby','opening-promise-copy');
  // Explicit bounds and stacking remain usable without native modal-dialog support.
  dialog.style.cssText='position:fixed;inset:0;width:100vw;max-width:none;height:100vh;max-height:none;margin:0;padding:0;border:0;background:#000;z-index:2147483647;overflow:hidden;';
  dialog.style.height='100dvh';
  for(const key of ['firstLine','lineSpacing','lineReveal','filmFade','black','reveal']){
   dialog.style.setProperty('--opening-'+key,OPENING_TIMINGS[key]+'ms');
  }
  dialog.innerHTML='<div class="opening-film-frame">'+
   '<video id="opening-voyage-video" playsinline preload="none" aria-label="Starlight Fishing opening film"></video>'+
   '<section id="opening-voyage-prologue" class="opening-film-prologue" aria-label="The dreaming sea">'+
    '<div class="opening-ocean-scene" aria-hidden="true"><img class="opening-ocean-art" src="/art/opening/dreaming-sea.webp" alt="" decoding="async" fetchpriority="high">'+
     '<div class="opening-ocean-light"></div><div class="opening-ocean-motes">'+
     Array.from({length:16},(_,i)=>'<i style="--mote-x:'+((i*47+11)%100)+'%;--mote-y:'+((i*31+17)%100)+'%;--mote-delay:'+(-i*.87)+'s;--mote-size:'+(i%3===0?3:2)+'px"></i>').join('')+'</div></div>'+
    '<div class="opening-promise-content"><svg class="opening-promise-emblem" viewBox="0 0 100 74" aria-hidden="true"><path d="M8 37h23m38 0h23M50 6l5 22 17 9-17 8-5 23-5-23-17-8 17-9Z"/><circle cx="50" cy="37" r="20"/><circle cx="50" cy="37" r="3"/></svg><div id="opening-promise-copy">'+
    OPENING_PROMISE_LINES.map((text,i)=>'<p class="opening-promise-line" style="--promise-line:'+i+'">'+text+'</p>').join('')+
    '</div><div class="opening-promise-rule" aria-hidden="true"><span></span></div><button id="opening-voyage-begin" type="button">Follow the starlight <span aria-hidden="true">›</span></button></div></section>'+
   '<header class="opening-film-header"><span id="opening-voyage-title"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z"/></svg> Starlight Fishing</span><button id="opening-voyage-skip" type="button" autofocus>Skip intro <span aria-hidden="true">›</span></button></header>'+
   '<p id="opening-voyage-status" role="status"></p>'+
   '<footer class="opening-film-footer"><div class="opening-film-controls"><button id="opening-voyage-play" type="button" aria-label="Pause intro">'+pauseIcon+'<span>Pause</span></button><button id="opening-voyage-sound" type="button">'+soundIcon+'<span></span></button><button id="opening-voyage-fullscreen" type="button" aria-label="Enter fullscreen" aria-keyshortcuts="f"></button></div><progress id="opening-voyage-progress" aria-label="Opening film progress" value="0" max="1"></progress></footer>'+
   '<div class="opening-film-exit-veil" aria-hidden="true"></div></div>';
  const video=dialog.querySelector('video'),frame=dialog.querySelector('.opening-film-frame'),story=dialog.querySelector('#opening-voyage-prologue');
  const skip=dialog.querySelector('#opening-voyage-skip'),begin=dialog.querySelector('#opening-voyage-begin'),play=dialog.querySelector('#opening-voyage-play'),audio=dialog.querySelector('#opening-voyage-sound');
  const status=dialog.querySelector('#opening-voyage-status'),progress=dialog.querySelector('progress');
  frame.style.cssText='position:relative;width:100%;height:100%;background:#000;';
  video.style.cssText='display:block;width:100%;height:100%;object-fit:contain;background:#000;';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let phase=prologue?'prologue':'loading',finished=false,stallTimer=null,userPaused=false,waitingForGesture=false,hiddenWasPlaying=false;
  let sourceIndex=-1,generation=0,frameHandle=null,hasPicture=false,playing=false,lastFrameAt=0,lastFrameCount=0,lastMediaTime=0,requestedMuted=muted,holdingFirstFrame=false;
  let storyTimer=null,storyStartedAt=0,storyRemaining=OPENING_TIMINGS.prologue;
  const sources=[...new Set([src,fallbackSrc].filter(Boolean))],covered=[...document.body.children].map(node=>({node,inert:node.inert}));
  const hidden=['game-canvas','game-hud'].map(id=>document.getElementById(id)).filter(Boolean).map(node=>({node,visibility:node.style.visibility}));
  for(const{node}of covered)node.inert=true;
  for(const{node}of hidden)node.style.visibility='hidden';
  const setPhase=value=>{phase=value;dialog.dataset.phase=value;};
  const syncSound=()=>{
   const silent=requestedMuted||video.volume===0;audio.querySelector('span').textContent=silent?'Sound off':'Sound on';
   audio.setAttribute('aria-label',silent?'Turn intro sound on':'Mute intro sound');audio.setAttribute('aria-pressed',String(!silent));
  };
  const applySound=()=>{video.muted=finished||!hasPicture||phase!=='film'||requestedMuted;syncSound();};
  const syncPlay=()=>{
   const paused=userPaused||waitingForGesture||(phase==='film'&&video.paused);
   play.innerHTML=(paused?playIcon:pauseIcon)+'<span>'+(paused?'Play':'Pause')+'</span>';play.setAttribute('aria-label',paused?'Play intro':'Pause intro');
  };
  const fullscreen=openingFullscreen({frame,video,button:dialog.querySelector('#opening-voyage-fullscreen'),status,isFinished:()=>finished,isFilmReady:()=>phase==='film'});
  const clearStall=()=>{clearTimeout(stallTimer);stallTimer=null;};
  const cancelFrame=()=>{if(frameHandle!==null)video.cancelVideoFrameCallback?.(frameHandle);frameHandle=null;};
  const holdStory=()=>{
   if(storyTimer!==null){storyRemaining=Math.max(0,storyRemaining-(performance.now()-storyStartedAt));clearTimeout(storyTimer);storyTimer=null;}
   dialog.classList.add('opening-prologue-paused');
  };
  const runStory=()=>{
   if(finished||phase!=='prologue'||userPaused||document.hidden)return;
   dialog.classList.remove('opening-prologue-paused');storyStartedAt=performance.now();storyTimer=setTimeout(beginFilm,storyRemaining);
  };
  const finish=async reason=>{
   if(finished)return;
   finished=true;clearTimeout(storyTimer);storyTimer=null;clearStall();clearInterval(pictureWatch);cancelFrame();fullscreen.update();
   setPhase('ending');dialog.classList.add('opening-film-ending');dialog.querySelectorAll('button').forEach(button=>button.disabled=true);
   const duration=reduced?0:OPENING_TIMINGS.black,initialVolume=video.volume,fadeStarted=performance.now();
   const audioFade=duration&&!video.paused&&!video.muted?setInterval(()=>{video.volume=initialVolume*Math.max(0,1-(performance.now()-fadeStarted)/duration);},40):null;
   await wait(duration);clearInterval(audioFade);video.muted=true;video.pause();
   try{await fullscreen.exit();}catch{}
   // Prepare the selected account and guide under opaque black. Input stays locked.
   for(const{node,visibility}of hidden)if(node.isConnected)node.style.visibility=visibility;
   try{await onReveal?.();}catch(error){console.warn('Opening scene handoff failed:',error);}
   await painted();setPhase('revealing');dialog.classList.add('opening-film-leaving');
   await wait(reduced?0:OPENING_TIMINGS.reveal);
   document.removeEventListener('visibilitychange',visibility);fullscreen.cleanup();
   video.removeAttribute('src');video.load();dialog.close?.();dialog.remove();
   for(const{node,inert}of covered)if(node.isConnected)node.inert=inert;
   const focus=document.getElementById('btn-tutorial-ready')||previousFocus;
   if(focus?.isConnected&&focus.getClientRects().length)focus.focus({preventScroll:true});
   resolve(reason);
  };
  const recover=()=>{if(finished)return;if(sourceIndex+1<sources.length)loadSource();else void finish('unavailable');};
  const armStall=()=>{clearStall();if(!finished&&!userPaused&&phase!=='prologue'&&!document.hidden&&!waitingForGesture)stallTimer=setTimeout(recover,12000);};
  const start=async()=>{
   if(finished||phase==='prologue'||holdingFirstFrame)return;
   const attempt=generation;waitingForGesture=false;userPaused=false;
   try{await video.play();}
   catch{
    if(finished||attempt!==generation||userPaused||document.hidden)return;requestedMuted=true;applySound();
    try{await video.play();}
    catch{if(finished||attempt!==generation||userPaused||document.hidden)return;waitingForGesture=true;clearStall();status.textContent='Press Play to begin, or skip to the sea.';syncPlay();}
   }
  };
  const revealFilm=async()=>{
   const attempt=generation;holdingFirstFrame=true;video.pause();clearStall();status.textContent='';dialog.classList.add('opening-story-leaving');
   await wait(reduced?0:OPENING_TIMINGS.filmFade);
   if(finished||attempt!==generation)return;
   // Keep keyboard controls inside the dialog when the focused story button disappears.
   if(story.contains(document.activeElement))skip.focus({preventScroll:true});
   story.hidden=true;holdingFirstFrame=false;setPhase('film');dialog.classList.add('opening-film-playing');applySound();fullscreen.update();syncPlay();
   if(!userPaused&&!document.hidden)void start();
  };
  const markFrame=()=>{
   if(finished||phase==='prologue')return;
   if(hasPicture){lastFrameAt=performance.now();return;}
   const rect=video.getBoundingClientRect(),top=document.elementFromPoint(innerWidth/2,innerHeight/2);
   if(!video.videoWidth||!video.videoHeight||rect.width<innerWidth-2||rect.height<innerHeight-2||!dialog.contains(top))return;
   hasPicture=true;lastFrameAt=performance.now();void revealFilm();
  };
  const watchFrames=()=>{
   if(typeof video.requestVideoFrameCallback!=='function')return;const attempt=generation;
   frameHandle=video.requestVideoFrameCallback(()=>{frameHandle=null;if(finished||attempt!==generation)return;markFrame();watchFrames();});
  };
  const checkDecodedFrame=()=>{
   if(phase==='prologue'||typeof video.requestVideoFrameCallback==='function')return;
   const quality=video.getVideoPlaybackQuality?.(),count=quality?quality.totalVideoFrames-quality.droppedVideoFrames:video.webkitDecodedFrameCount;
   if(Number.isFinite(count)&&count>lastFrameCount){lastFrameCount=count;markFrame();}
   // Some WebKit engines expose frame statistics but always return zero.
   // Require current picture data and an advancing clock when those APIs are absent.
   else if((!Number.isFinite(count)||count===0)&&video.readyState>=2&&video.videoWidth&&video.videoHeight&&video.currentTime>lastMediaTime){lastMediaTime=video.currentTime;markFrame();}
  };
  const loadSource=()=>{
   generation++;sourceIndex++;video.pause();cancelFrame();clearStall();hasPicture=false;holdingFirstFrame=false;playing=false;lastFrameCount=0;lastMediaTime=0;lastFrameAt=performance.now();
   if(phase!=='prologue')setPhase('loading');
   applySound();dialog.classList.remove('opening-film-playing');status.textContent=sourceIndex?'Adjusting the picture…':'Preparing your voyage…';
   // Buffer while the promise is read, without starting its picture or soundtrack.
   video.preload='auto';video.src=sources[sourceIndex];video.load();watchFrames();armStall();if(phase!=='prologue'&&!userPaused)void start();
  };
  function beginFilm(){
   if(finished||phase!=='prologue')return;
   clearTimeout(storyTimer);storyTimer=null;userPaused=false;dialog.classList.remove('opening-prologue-paused');dialog.classList.add('opening-story-leaving');
   setPhase('loading');lastFrameAt=performance.now();fullscreen.update();syncPlay();armStall();void start();
  }
  const pictureWatch=setInterval(()=>{
   if(finished||phase==='prologue'||userPaused||waitingForGesture||document.hidden||holdingFirstFrame)return;
   checkDecodedFrame();if((!hasPicture&&video.currentTime>4.5)||(playing&&video.readyState>=3&&performance.now()-lastFrameAt>4500)){video.muted=true;recover();}
  },500);
  const visibility=()=>{
   if(finished)return;
   if(phase==='prologue'){if(document.hidden){hiddenWasPlaying=!userPaused;holdStory();}else if(hiddenWasPlaying){hiddenWasPlaying=false;runStory();}return;}
   if(document.hidden){hiddenWasPlaying=!userPaused;video.pause();clearStall();}
   else if(hiddenWasPlaying){hiddenWasPlaying=false;lastFrameAt=performance.now();if(!holdingFirstFrame){armStall();void start();}}
  };
  video.volume=Number.isFinite(Number(volume))?Math.max(0,Math.min(1,Number(volume))):.5;applySound();
  skip.addEventListener('click',()=>{void finish('skipped');});begin.addEventListener('click',beginFilm);
  dialog.addEventListener('cancel',event=>{event.preventDefault();if(!fullscreen.active()&&!fullscreen.recentlyExited())void finish('skipped');});
  dialog.addEventListener('keydown',event=>{
   event.stopPropagation();
   if(event.key==='Escape'){event.preventDefault();if(fullscreen.active())void fullscreen.toggle();else if(!fullscreen.recentlyExited())void finish('skipped');}
   if(event.key?.toLowerCase()==='f'&&!event.ctrlKey&&!event.metaKey&&!event.altKey){event.preventDefault();void fullscreen.toggle();}
   if(event.key==='Tab'){
    const controls=[...dialog.querySelectorAll('button')].filter(node=>!node.disabled&&node.getClientRects().length),first=controls[0],last=controls.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
   }
  });
  play.addEventListener('click',()=>{
   if(phase==='prologue'){userPaused=!userPaused;if(userPaused){holdStory();dialog.classList.add('opening-story-read');}else runStory();syncPlay();return;}
   if(holdingFirstFrame){userPaused=!userPaused;syncPlay();return;}
   if(video.paused){userPaused=false;armStall();void start();}else{userPaused=true;video.pause();clearStall();}
  });
  audio.addEventListener('click',()=>{requestedMuted=!(requestedMuted||video.volume===0);if(!requestedMuted&&video.volume===0)video.volume=.5;applySound();if(waitingForGesture)void start();});
  video.addEventListener('play',syncPlay);video.addEventListener('pause',()=>{playing=false;syncPlay();});
  video.addEventListener('loadedmetadata',()=>{if(!video.videoWidth||!video.videoHeight)recover();fullscreen.update();});video.addEventListener('loadeddata',checkDecodedFrame);
  video.addEventListener('playing',()=>{playing=true;lastFrameAt=performance.now();checkDecodedFrame();if(phase==='film'){clearStall();status.textContent='';}});
  video.addEventListener('waiting',()=>{playing=false;if(!userPaused&&phase!=='prologue')status.textContent='Preparing your voyage…';armStall();});
  video.addEventListener('stalled',armStall);video.addEventListener('ended',()=>hasPicture?finish('ended'):recover());video.addEventListener('error',recover);video.addEventListener('volumechange',syncSound);
  video.addEventListener('timeupdate',()=>{checkDecodedFrame();if(Number.isFinite(video.duration)&&video.duration>0){progress.max=video.duration;progress.value=video.currentTime;}});
  document.addEventListener('visibilitychange',visibility);document.body.append(dialog);setPhase(phase);
  if(!prologue){story.hidden=true;dialog.classList.add('opening-story-leaving');}
  try{dialog.showModal();}catch{dialog.setAttribute('open','');dialog.style.display='block';}
  skip.focus({preventScroll:true});loadSource();if(prologue)runStory();
 });
}
