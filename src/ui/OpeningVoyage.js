export const OPENING_VIDEO_SRC = '/videos/starlight-opening-7ab1fedf4e.mp4';
export const OPENING_VIDEO_FALLBACK_SRC = '/videos/starlight-opening-fallback-a674f5d97b.webm';

export function openingVideoUrl(pageUrl = globalThis.location?.href, source = OPENING_VIDEO_SRC) {
  const page = new URL(pageUrl);
  // The custom-domain proxy rewrites compressed byte ranges. The project's
  // own Hosting endpoint serves the same film with correct media range reads.
  const origin = ['starlightfishing.com','www.starlightfishing.com'].includes(page.hostname)
    ? 'https://starlight-fishing.web.app' : page.origin;
  return new URL(source, origin).href;
}
const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7Z"/></svg>';
const pauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
const soundIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4ZM15 8q5 4 0 8M18 5q8 7 0 14"/></svg>';

/** The movie is requested only when opened, never on the title screen. */
export function playOpeningVoyage({src = openingVideoUrl(), fallbackSrc = openingVideoUrl(undefined, OPENING_VIDEO_FALLBACK_SRC), muted = false, volume = .5} = {}) {
  if (navigator.onLine === false) return Promise.resolve('unavailable');
  return new Promise(resolve => {
    const previousFocus = document.activeElement;
    const dialog = document.createElement('dialog');
    dialog.id = 'opening-voyage'; dialog.setAttribute('aria-labelledby','opening-voyage-title');
    // Keep the film above the Canvas even when native top-layer dialogs are
    // unavailable. Critical bounds also survive an interrupted stylesheet load.
    dialog.style.cssText='position:fixed;inset:0;width:100vw;max-width:none;height:100vh;max-height:none;margin:0;padding:0;border:0;background:#040b17;z-index:2147483647;overflow:hidden;';
    dialog.style.height='100dvh';
    dialog.innerHTML = `<div class="opening-film-frame">
      <video id="opening-voyage-video" playsinline preload="none" aria-label="Starlight Fishing opening film"></video>
      <header class="opening-film-header"><span id="opening-voyage-title"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z"/></svg> Starlight Fishing</span>
        <button id="opening-voyage-skip" type="button" autofocus>Skip intro <span aria-hidden="true">›</span></button></header>
      <p id="opening-voyage-status" role="status">Preparing your voyage…</p>
      <footer class="opening-film-footer"><div class="opening-film-controls">
        <button id="opening-voyage-play" type="button" aria-label="Pause intro">${pauseIcon}<span>Pause</span></button>
        <button id="opening-voyage-sound" type="button">${soundIcon}<span></span></button>
      </div><progress id="opening-voyage-progress" aria-label="Opening film progress" value="0" max="1"></progress></footer>
    </div>`;
    const video = dialog.querySelector('video'), skip = dialog.querySelector('#opening-voyage-skip');
    const play = dialog.querySelector('#opening-voyage-play'), audio = dialog.querySelector('#opening-voyage-sound');
    const status = dialog.querySelector('#opening-voyage-status'), progress = dialog.querySelector('progress');
    dialog.querySelector('.opening-film-frame').style.cssText='position:relative;width:100%;height:100%;';
    video.style.cssText='display:block;width:100%;height:100%;object-fit:contain;background:#040b17;';
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let finished = false, stallTimer = null, hiddenWasPlaying = false, waitingForGesture = false, userPaused = false;
    let sourceIndex=-1,generation=0,frameHandle=null,hasPicture=false,playing=false,lastFrameAt=0,lastFrameCount=0,requestedMuted=muted;
    const sources=[...new Set([src,fallbackSrc].filter(Boolean))];
    const covered=[...document.body.children].map(node=>({node,inert:node.inert}));
    const hidden=['game-canvas','game-hud'].map(id=>document.getElementById(id)).filter(Boolean).map(node=>({node,visibility:node.style.visibility}));
    for(const {node}of covered)node.inert=true;
    for(const {node}of hidden)node.style.visibility='hidden';
    const syncSound = () => {
      const silent = requestedMuted || video.volume === 0;
      audio.querySelector('span').textContent = silent ? 'Sound off' : 'Sound on';
      audio.setAttribute('aria-label',silent ? 'Turn intro sound on' : 'Mute intro sound');
      audio.setAttribute('aria-pressed',String(!silent));
    };
    const applySound=()=>{video.muted=!hasPicture||requestedMuted;syncSound();};
    const syncPlay = () => {
      const paused = video.paused;
      play.innerHTML = (paused ? playIcon : pauseIcon)+`<span>${paused ? 'Play' : 'Pause'}</span>`;
      play.setAttribute('aria-label',paused ? 'Play intro' : 'Pause intro');
    };
    const clearStall = () => { clearTimeout(stallTimer); stallTimer = null; };
    const cancelFrame=()=>{if(frameHandle!==null)video.cancelVideoFrameCallback?.(frameHandle);frameHandle=null;};
    const finish = async reason => {
      if (finished) return;
      finished = true; clearStall(); clearInterval(pictureWatch);cancelFrame();video.muted=true;video.pause();
      document.removeEventListener('visibilitychange',visibility);
      dialog.classList.add('opening-film-leaving');
      if (!reducedMotion) await new Promise(done=>setTimeout(done,240));
      video.removeAttribute('src'); video.load(); // Abort the remaining download when skipped.
      dialog.close?.(); dialog.remove();
      for(const {node,inert}of covered)if(node.isConnected)node.inert=inert;
      for(const {node,visibility}of hidden)if(node.isConnected)node.style.visibility=visibility;
      if(previousFocus?.isConnected && previousFocus.getClientRects().length)previousFocus.focus({preventScroll:true});
      resolve(reason);
    };
    const recover=()=>{if(finished)return;if(sourceIndex+1<sources.length)loadSource();else void finish('unavailable');};
    const armStall = () => {
      clearStall();
      if(finished || userPaused)return;
      if(!document.hidden && !waitingForGesture)stallTimer=setTimeout(recover,12000);
    };
    const start = async () => {
      if(finished)return;
      const attempt=generation;
      waitingForGesture=false;userPaused=false;
      try { await video.play(); }
      catch {
        if(finished||attempt!==generation)return;
        requestedMuted=true;applySound();
        try { await video.play(); }
        catch { if(finished||attempt!==generation)return; waitingForGesture=true;clearStall();status.textContent='Press Play to begin, or skip to the sea.';syncPlay(); }
      }
    };
    const markFrame=()=>{
      if(hasPicture){lastFrameAt=performance.now();return;}
      const rect=video.getBoundingClientRect(),top=document.elementFromPoint(innerWidth/2,innerHeight/2);
      if(!video.videoWidth||!video.videoHeight||rect.width<innerWidth-2||rect.height<innerHeight-2||!dialog.contains(top))return;
      lastFrameAt=performance.now();
      if(!hasPicture){hasPicture=true;clearStall();status.textContent='';dialog.classList.add('opening-film-playing');applySound();if(!userPaused&&!video.paused)void start();}
    };
    const watchFrames=()=>{
      if(typeof video.requestVideoFrameCallback!=='function')return;
      const attempt=generation;
      frameHandle=video.requestVideoFrameCallback(()=>{frameHandle=null;if(finished||attempt!==generation)return;markFrame();watchFrames();});
    };
    const checkDecodedFrame=()=>{
      if(typeof video.requestVideoFrameCallback==='function')return;
      const quality=video.getVideoPlaybackQuality?.();
      const count=quality?quality.totalVideoFrames-quality.droppedVideoFrames:video.webkitDecodedFrameCount;
      if(Number.isFinite(count)){if(count>lastFrameCount){lastFrameCount=count;markFrame();}}
      else if(video.readyState>=2&&video.videoWidth&&video.videoHeight)markFrame();
    };
    const loadSource=()=>{
      generation++;sourceIndex++;video.pause();cancelFrame();clearStall();hasPicture=false;playing=false;lastFrameCount=0;lastFrameAt=performance.now();applySound();
      dialog.classList.remove('opening-film-playing');status.textContent=sourceIndex?'Adjusting the picture…':'Preparing your voyage…';
      video.src=sources[sourceIndex];video.load();watchFrames();armStall();if(!userPaused)void start();
    };
    // Audio can advance and fire "playing" with no usable picture. Require
    // actual presented frames, including after playback starts or resumes.
    const pictureWatch=setInterval(()=>{
      if(finished||userPaused||waitingForGesture||document.hidden)return;
      checkDecodedFrame();
      if(playing&&video.readyState>=3&&performance.now()-lastFrameAt>4500){video.muted=true;recover();}
    },500);
    const visibility = () => {
      if(document.hidden){hiddenWasPlaying=!video.paused;video.pause();clearStall();}
      else if(hiddenWasPlaying){hiddenWasPlaying=false;lastFrameAt=performance.now();armStall();void start();}
    };
    video.volume=Math.max(0,Math.min(1,volume));applySound();
    skip.addEventListener('click',()=>finish('skipped'));
    dialog.addEventListener('cancel',event=>{event.preventDefault();void finish('skipped');});
    dialog.addEventListener('keydown',event=>{
      event.stopPropagation();
      if(event.key==='Escape'){event.preventDefault();void finish('skipped');}
      if(event.key==='Tab'){const controls=[skip,play,audio],first=controls[0],last=controls.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
    });
    play.addEventListener('click',()=>{if(video.paused){userPaused=false;armStall();void start();}else{userPaused=true;video.pause();clearStall();}});
    audio.addEventListener('click',()=>{requestedMuted=!(requestedMuted||video.volume===0);if(!requestedMuted&&video.volume===0)video.volume=.5;applySound();if(waitingForGesture)void start();});
    video.addEventListener('play',syncPlay);video.addEventListener('pause',syncPlay);
    video.addEventListener('loadedmetadata',()=>{if(!video.videoWidth||!video.videoHeight)recover();});
    video.addEventListener('loadeddata',checkDecodedFrame);
    video.addEventListener('playing',()=>{playing=true;lastFrameAt=performance.now();checkDecodedFrame();if(hasPicture){clearStall();status.textContent='';}});
    video.addEventListener('waiting',()=>{playing=false;if(!userPaused)status.textContent='Preparing your voyage…';armStall();});
    video.addEventListener('stalled',armStall);
    video.addEventListener('ended',()=>hasPicture?finish('ended'):recover());
    video.addEventListener('error',recover);
    video.addEventListener('volumechange',syncSound);
    video.addEventListener('timeupdate',()=>{checkDecodedFrame();if(Number.isFinite(video.duration)&&video.duration>0){progress.max=video.duration;progress.value=video.currentTime;}});
    document.addEventListener('visibilitychange',visibility);
    document.body.append(dialog);
    try{dialog.showModal();}catch{dialog.setAttribute('open','');dialog.style.display='block';}
    skip.focus({preventScroll:true});loadSource();
  });
}
