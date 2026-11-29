export const OPENING_VIDEO_SRC = '/videos/starlight-opening-7ab1fedf4e.mp4';

export function openingVideoUrl(pageUrl = globalThis.location?.href) {
  const page = new URL(pageUrl);
  // The custom-domain proxy rewrites compressed byte ranges. The project's
  // own Hosting endpoint serves the same film with correct media range reads.
  const origin = ['starlightfishing.com','www.starlightfishing.com'].includes(page.hostname)
    ? 'https://starlight-fishing.web.app' : page.origin;
  return new URL(OPENING_VIDEO_SRC, origin).href;
}
const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7Z"/></svg>';
const pauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
const soundIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4ZM15 8q5 4 0 8M18 5q8 7 0 14"/></svg>';

/** The movie is requested only when opened, never on the title screen. */
export function playOpeningVoyage({src = openingVideoUrl(), muted = false, volume = .5} = {}) {
  if (navigator.onLine === false) return Promise.resolve('unavailable');
  return new Promise(resolve => {
    const previousFocus = document.activeElement;
    const dialog = document.createElement('dialog');
    dialog.id = 'opening-voyage'; dialog.setAttribute('aria-labelledby','opening-voyage-title');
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
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let finished = false, stallTimer = null, hiddenWasPlaying = false, waitingForGesture = false, userPaused = false;
    const syncSound = () => {
      const silent = video.muted || video.volume === 0;
      audio.querySelector('span').textContent = silent ? 'Sound off' : 'Sound on';
      audio.setAttribute('aria-label',silent ? 'Turn intro sound on' : 'Mute intro sound');
      audio.setAttribute('aria-pressed',String(!silent));
    };
    const syncPlay = () => {
      const paused = video.paused;
      play.innerHTML = (paused ? playIcon : pauseIcon)+`<span>${paused ? 'Play' : 'Pause'}</span>`;
      play.setAttribute('aria-label',paused ? 'Play intro' : 'Pause intro');
    };
    const clearStall = () => { clearTimeout(stallTimer); stallTimer = null; };
    const finish = async reason => {
      if (finished) return;
      finished = true; clearStall(); video.pause();
      document.removeEventListener('visibilitychange',visibility);
      dialog.classList.add('opening-film-leaving');
      if (!reducedMotion) await new Promise(done=>setTimeout(done,240));
      video.removeAttribute('src'); video.load(); // Abort the remaining download when skipped.
      dialog.close(); dialog.remove();
      if(previousFocus?.isConnected && previousFocus.getClientRects().length)previousFocus.focus({preventScroll:true});
      resolve(reason);
    };
    const armStall = () => {
      clearStall();
      if(finished || userPaused)return;
      if(!document.hidden && !waitingForGesture)stallTimer=setTimeout(()=>finish('unavailable'),12000);
    };
    const start = async () => {
      if(finished)return;
      waitingForGesture=false;userPaused=false;
      try { await video.play(); }
      catch {
        if(finished)return;
        video.muted=true; syncSound();
        try { await video.play(); }
        catch { if(finished)return; waitingForGesture=true;clearStall();status.textContent='Press Play to begin, or skip to the sea.';syncPlay(); }
      }
    };
    const visibility = () => {
      if(document.hidden){hiddenWasPlaying=!video.paused;video.pause();clearStall();}
      else if(hiddenWasPlaying){hiddenWasPlaying=false;armStall();void start();}
    };
    video.muted=muted;video.volume=Math.max(0,Math.min(1,volume));syncSound();
    skip.addEventListener('click',()=>finish('skipped'));
    dialog.addEventListener('cancel',event=>{event.preventDefault();void finish('skipped');});
    dialog.addEventListener('keydown',event=>event.stopPropagation());
    play.addEventListener('click',()=>{if(video.paused){userPaused=false;armStall();void start();}else{userPaused=true;video.pause();clearStall();}});
    audio.addEventListener('click',()=>{video.muted=!(video.muted||video.volume===0);if(!video.muted&&video.volume===0)video.volume=.5;syncSound();if(waitingForGesture)void start();});
    video.addEventListener('play',syncPlay);video.addEventListener('pause',syncPlay);
    video.addEventListener('playing',()=>{clearStall();status.textContent='';dialog.classList.add('opening-film-playing');});
    video.addEventListener('waiting',()=>{if(!userPaused)status.textContent='Preparing your voyage…';armStall();});
    video.addEventListener('stalled',armStall);
    video.addEventListener('ended',()=>finish('ended'));
    video.addEventListener('error',()=>finish('unavailable'));
    video.addEventListener('volumechange',syncSound);
    video.addEventListener('timeupdate',()=>{if(Number.isFinite(video.duration)&&video.duration>0){progress.max=video.duration;progress.value=video.currentTime;}});
    document.addEventListener('visibilitychange',visibility);
    document.body.append(dialog);dialog.showModal();skip.focus({preventScroll:true});
    video.src=src;armStall();void start();
  });
}
