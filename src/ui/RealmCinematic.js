import {playRealmImpact,preloadRealmImpact} from '../audio/RealmImpact.js';
import {REALM_CINEMATICS} from '../data/RealmCinematics.js';
import {RealmCinematicScene} from '../rendering/RealmCinematicScene.js';
import {VoyageNarration} from '../audio/VoyageNarration.js';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
const symbols=[
 '<path d="M-27 8q14-12 27 0t27 0M-24 17q12-10 24 0t24 0M0-34v8m-24 2 6 6m42-6-6 6"/><path d="M-17-4a17 17 0 0 1 34 0Z"/>',
 '<path d="M-23 0a23 27 0 0 1 46 0q-8 8-15 0-8 8-16 0-7 8-15 0ZM-15 4q-8 18 0 30M0 4q10 16 0 32M15 4q-5 17 4 27"/>',
 '<path d="M0-35 9-10 34 0 9 9 0 35-9 9-34 0-9-10ZM-26-23l-8-8m58 9 10-8m-10 54 8 9"/>',
 '<path d="m-30-18 30-18 30 18ZM-32-12h64M-27 27h54M-22-10v34m15-34v34m15-34v34m15-34v34"/>',
 '<path d="M-24 29Q-20-13 29-34 41-4-10 27ZM-19 25 23-24M-14 9 8 6M-8-4l24-2M1-17h25"/>',
 '<path d="M0-37Q5-12 19-17 40 10 12 30-17 41-26 16-35-3-14-12-16 5-5 9 4-8 0-37ZM1-4Q20 16 3 27-12 29-11 15Z"/>',
 '<path d="M-24-32h48M-24 32h48M-18-29q-2 19 18 29-20 10-18 29m36-58q2 19-18 29 20 10 18 29M-11 22 0 9l11 13Z"/>',
];
export function realmSealSvg(realmId){
 return `<svg class="realm-mastery-seal" viewBox="0 0 180 180" aria-hidden="true"><g transform="translate(90 90)" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"><circle class="realm-seal-orbit" r="77" stroke-width=".65" opacity=".4"/><circle class="realm-seal-draw" r="65" stroke-width="1.2"/><circle r="57" stroke-width=".5" opacity=".55"/>${Array.from({length:24},(_,i)=>`<path d="M0-69v${i%3?3:6}" transform="rotate(${i*15})" stroke-width="${i%3?.7:1.3}" opacity=".7"/>`).join('')}<g stroke-width="1.5">${symbols[realmId-1]}</g><path d="m0-86 3 6-3 6-3-6Zm86 86-6 3-6-3 6-3ZM0 86l-3-6 3-6 3 6Zm-86-86 6-3 6 3-6 3Z" fill="currentColor" stroke="none"/></g></svg>`;
}
export function playRealmCinematic({realmId,muted=false,musicVolume=.5,sfxVolume=.7,audioContext=null,reducedMotion=false,preview=false,onReveal,signal}={}){
 const config=REALM_CINEMATICS[realmId];if(!config)return Promise.resolve('unavailable');
 return new Promise(resolve=>{
  const previousFocus=document.activeElement,dialog=document.createElement('dialog'),motion=matchMedia('(prefers-reduced-motion:reduce)');
  dialog.id='realm-cinematic';dialog.dataset.realm=String(realmId);dialog.dataset.preview=String(preview);dialog.setAttribute('aria-labelledby','realm-conquest-title');dialog.style.setProperty('--realm-mid',config.colors[1]);dialog.style.setProperty('--realm-gold',config.colors[2]);dialog.style.setProperty('--realm-light',config.colors[3]);
  dialog.innerHTML=`<canvas class="realm-cinematic-canvas" aria-hidden="true"></canvas><div class="realm-cinematic-shade" aria-hidden="true"></div><div class="realm-conquest-copy"><h1 id="realm-conquest-title" aria-label="${config.title}"><span class="realm-conquest-prelude">Congratulations on conquering the ${config.ordinal} realm</span><strong class="realm-conquest-name">${config.name}</strong></h1><blockquote>${config.quote}</blockquote></div><section class="realm-perk-reveal" aria-hidden="true">${realmSealSvg(realmId)}<p class="realm-perk-label">A permanent gift of the sea</p><h2>${config.perk.title}</h2><p class="realm-perk-benefit">${config.perk.description}</p></section><div class="realm-cinematic-controls"><button class="realm-cinematic-sound" type="button"></button></div><div class="realm-score-gesture" hidden><button class="realm-score-begin" type="button">Celebrate this realm</button><p>Your ceremony is ready.</p></div><div class="realm-cinematic-veil" aria-hidden="true"></div>`;
  const covered=[...document.body.children].map(node=>({node,inert:node.inert}));for(const{node}of covered)node.inert=true;
  document.body.append(dialog);try{dialog.showModal();}catch{dialog.setAttribute('open','');}
  let impactSound,impactPlayed=false,scene,raf=0,finished=false,loaded=false,started=false,starting=false,visibilityPaused=false,reduced=reducedMotion||motion.matches;
  const title=dialog.querySelector('.realm-conquest-copy'),quote=dialog.querySelector('blockquote'),perk=dialog.querySelector('.realm-perk-reveal'),mute=dialog.querySelector('.realm-cinematic-sound'),gesture=dialog.querySelector('.realm-score-gesture'),begin=dialog.querySelector('.realm-score-begin');
  const score=new VoyageNarration(audioContext,{src:config.score,muted,volume:musicVolume*.75,onEnded:()=>void finish('ended')});score.duration=config.duration;
  const readyTime=performance.now();
  const syncMute=()=>{mute.setAttribute('aria-label',muted?'Unmute ceremony':'Mute ceremony');mute.setAttribute('aria-pressed',String(!muted));mute.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m11 5-5 4H3v6h3l5 4Z"/>${muted?'<path d="m16 9 6 6m0-6-6 6"/>':'<path d="M15 8q5 4 0 8m3-11q8 7 0 14"/>'}</svg>`;};
  const draw=()=>{
   raf=0;if(finished||document.hidden)return;
   const time=started?score.time:(performance.now()-readyTime)/1000;
   scene?.render(started?time:time*.15);dialog.dataset.time=(started?time:0).toFixed(2);
   dialog.classList.toggle('realm-story-visible',started&&time>=.65);
   const storyOpacity=started?smooth((time-.7)/1.15)*(1-smooth((time-config.titleFadeAt)/1.1)):0;
   title.style.opacity=String(storyOpacity);quote.style.opacity=String(started?smooth((time-3.35)/1.35):0);
   const reveal=started?smooth((time-config.revealAt)/.28):0;perk.style.opacity=String(reveal);perk.style.transform='';perk.setAttribute('aria-hidden',String(reveal===0));
   const revealed=started&&time>=config.revealAt;if(revealed&&!impactPlayed){impactPlayed=true;dialog.classList.add('realm-impact');impactSound=playRealmImpact(audioContext,{muted,volume:sfxVolume,realmId});}dialog.classList.toggle('realm-perk-visible',revealed);if(started)dialog.dataset.phase=revealed?'perk':'story';
   if(started&&time>=config.duration-2){void finish('ended');return;}
   score.tick();raf=requestAnimationFrame(draw);
  };
  const run=async()=>{
   if(!loaded||finished||document.hidden||starting)return;starting=true;
   try{const ok=await score.play();if(finished)return;if(document.hidden){score.pause();visibilityPaused=true;return;}gesture.hidden=ok;started=ok;if(!ok){dialog.dataset.phase='ready';begin.focus({preventScroll:true});}}finally{starting=false;}
  };
  const resize=()=>{scene?.resize();scene?.render(score.time);};
  const visibility=()=>{if(document.hidden){visibilityPaused=true;cancelAnimationFrame(raf);score.pause();}else if(visibilityPaused&&!finished){visibilityPaused=false;void run();raf=requestAnimationFrame(draw);}};
  const changeMotion=()=>{reduced=reducedMotion||motion.matches;dialog.classList.toggle('realm-cinematic-reduced',reduced);if(scene)scene.reduced=reduced;};
  async function finish(reason){
   if(finished)return;finished=true;cancelAnimationFrame(raf);dialog.dataset.phase='returning';dialog.classList.add('realm-cinematic-returning');
   if(reason!=='ended')score.pause();
   try{await onReveal?.();}catch(error){console.warn('Realm ceremony handoff failed',error);}
   const tailTime=score.time,tailStart=performance.now();
   const tail=()=>{if(document.hidden)return;scene?.render(tailTime+(performance.now()-tailStart)/1000);raf=requestAnimationFrame(tail);};
   if(!reduced)raf=requestAnimationFrame(tail);
   await wait(reduced?450:reason==='ended'?2000:450);
   cancelAnimationFrame(raf);
   impactSound?.destroy();score.destroy();scene?.destroy();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',resize);motion.removeEventListener?.('change',changeMotion);signal?.removeEventListener('abort',abort);
   dialog.close?.();dialog.remove();for(const{node,inert}of covered)if(node.isConnected)node.inert=inert;
   if(previousFocus?.isConnected)previousFocus.focus?.({preventScroll:true});resolve(reason);
  }
  const abort=()=>void finish('interrupted');
  dialog.addEventListener('cancel',event=>event.preventDefault());dialog.addEventListener('keydown',event=>{event.stopPropagation();if(event.key!=='Tab')return;const controls=[...dialog.querySelectorAll('button')].filter(b=>b.getClientRects().length),first=controls[0],last=controls.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}});
  mute.onclick=()=>{muted=!muted;score.setMuted(muted);impactSound?.setMuted(muted);syncMute();if(!muted&&!score.audioClock&&!score.element&&started){score.pause();void run();}};
  begin.onclick=()=>{audioContext?.resume().catch(()=>{});void run();};
  syncMute();changeMotion();dialog.dataset.phase='loading';window.addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);motion.addEventListener?.('change',changeMotion);signal?.addEventListener('abort',abort,{once:true});
  try{scene=new RealmCinematicScene(dialog.querySelector('canvas'),{realmId,reducedMotion:reduced});scene.render(0);}catch(error){console.warn('Realm water scene unavailable',error);dialog.classList.add('realm-cinematic-fallback');}
  requestAnimationFrame(()=>{dialog.classList.add('realm-cinematic-open');mute.focus({preventScroll:true});});raf=requestAnimationFrame(draw);
  // An unavailable display font must not hold a completed voyage indefinitely.
  const fonts=Promise.race([document.fonts?.ready,wait(3000)]);
  void Promise.allSettled([score.load(),preloadRealmImpact(audioContext,realmId),scene?.ready,fonts]).then(()=>{loaded=true;if(!finished)void run();});
 });
}
