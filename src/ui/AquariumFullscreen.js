import { isEditableEventTarget } from './FullscreenController.js';
const glyph=on=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="${on?'M3 8h5V3m8 0v5h5M8 21v-5H3m13 5v-5h5':'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5'}"/></svg>`;
export function aquariumFullscreen(owner){
 const frame=owner.root,button=frame.querySelector('#aq-fullscreen');let wasActive=false,lastExit=-Infinity,busy=false;
 const active=()=>document.fullscreenElement===frame||document.webkitFullscreenElement===frame;
 const update=()=>{const on=active();if(wasActive&&!on)lastExit=performance.now();wasActive=on;button.innerHTML=glyph(on)+`<span>${on?'Exit fullscreen':'Fullscreen'}</span>`;button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Exit aquarium fullscreen':'Make aquarium fullscreen');button.disabled=busy;};
 const exit=async()=>{try{if(document.fullscreenElement===frame)await document.exitFullscreen?.();else if(document.webkitFullscreenElement===frame)await document.webkitExitFullscreen?.();}catch{}update();};
 const toggle=async()=>{if(busy)return;busy=true;update();try{if(active())await exit();else if(frame.requestFullscreen)await frame.requestFullscreen({navigationUI:'hide'});else if(frame.webkitRequestFullscreen)await frame.webkitRequestFullscreen();else throw Error('unavailable');}catch{owner.message('Fullscreen is unavailable in this browser. The aquarium still fills the available screen.','info','Fullscreen');}finally{busy=false;update();}};
 button.setAttribute('aria-keyshortcuts','F');
 button.title='Toggle aquarium fullscreen (F)';
 window.addEventListener('keydown',event=>{
   if (!frame.isConnected || event.defaultPrevented || event.isComposing ||
       event.ctrlKey || event.metaKey || event.altKey || event.key?.toLowerCase()!=='f' ||
       (isEditableEventTarget(event.target) && event.target.type!=='range') ||
       document.querySelector('dialog[open]')) return;
   event.preventDefault();
   event.stopPropagation();
   if (!event.repeat) void toggle();
 },{capture:true,signal:owner.abort.signal});
 button.addEventListener('click',toggle,{signal:owner.abort.signal});for(const event of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,update,{signal:owner.abort.signal});update();
 return{active,toggle,exit,recentlyExited:()=>performance.now()-lastExit<350};
}
