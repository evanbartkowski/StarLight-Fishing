const enterIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg>';
const exitIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h5V3m8 0v5h5M8 21v-5H3m13 5v-5h5"/></svg>';

/** Fullscreen the div inside the dialog: dialog elements cannot be fullscreened. */
export function openingFullscreen({frame,video,button,status,isFinished,isFilmReady}){
 const request=frame.requestFullscreen||frame.webkitRequestFullscreen;
 const nativeRequest=video.webkitEnterFullscreen||video.webkitEnterFullScreen;
 let wasActive=false,lastExit=-Infinity,busy=false;
 const active=()=>document.fullscreenElement===frame||document.fullscreenElement===video||document.webkitFullscreenElement===frame||!!video.webkitDisplayingFullscreen;
 const update=()=>{
  const on=active();if(wasActive&&!on)lastExit=performance.now();wasActive=on;
  button.hidden=!request&&!nativeRequest;button.disabled=isFinished()||busy||(!request&&!isFilmReady());
  button.innerHTML=(on?exitIcon:enterIcon)+`<span class="opening-fullscreen-label">${on?'Exit fullscreen':'Fullscreen'}</span>`;
  button.setAttribute('aria-label',on?'Exit fullscreen':'Enter fullscreen');button.setAttribute('aria-pressed',String(on));button.title=on?'Exit fullscreen (F)':'Fullscreen (F)';
 };
 const exit=async()=>{
  if(document.fullscreenElement===frame||document.fullscreenElement===video)await document.exitFullscreen?.();
  else if(document.webkitFullscreenElement===frame)await document.webkitExitFullscreen?.();
  else if(video.webkitDisplayingFullscreen)(video.webkitExitFullscreen||video.webkitExitFullScreen)?.call(video);
  update();
 };
 const toggle=async()=>{
  if(isFinished()||busy)return;busy=true;update();
  try{
   if(active())await exit();
   else if(request&&document.fullscreenEnabled!==false)await request.call(frame,{navigationUI:'hide'});
   else if(nativeRequest&&isFilmReady())nativeRequest.call(video);
   else throw Error('Fullscreen unavailable');
   if(isFinished()&&active())await exit();
  }catch{status.textContent='Fullscreen is unavailable here. You can keep watching in this view.';status.classList.add('opening-fullscreen-notice');}
  finally{busy=false;update();}
 };
 const click=()=>{void toggle();};button.addEventListener('click',click);
 for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,update);
 for(const name of ['webkitbeginfullscreen','webkitendfullscreen'])video.addEventListener(name,update);
 update();
 return{active,update,toggle,exit,recentlyExited:()=>performance.now()-lastExit<300,cleanup:()=>{
  button.removeEventListener('click',click);
  for(const name of ['fullscreenchange','webkitfullscreenchange'])document.removeEventListener(name,update);
  for(const name of ['webkitbeginfullscreen','webkitendfullscreen'])video.removeEventListener(name,update);
 }};
}
