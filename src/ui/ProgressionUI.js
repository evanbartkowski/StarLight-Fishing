import {applyCaptainTheme} from './PremiumProfile.js';
import {simpleIcon} from './SimpleIcons.js';
export function updateProgressionUI(ui){
 const level=document.getElementById('hud-level');if(!level)return;
 const entries=ui.saveSystem.getUnseenProgression(),has=entries.length>0;
 level.classList.toggle('has-new-unlocks',has);level.setAttribute('aria-label',has?`Your profile: ${entries.length} new unlocks`:'Your profile');
 level.title=has?`${entries.length} new unlocks - view your profile`:'Your profile';
 let badge=level.querySelector?.('.progression-notice-icon');
 if(has&&!badge){badge=document.createElement('span');badge.className='progression-notice-icon';badge.setAttribute('aria-hidden','true');badge.innerHTML=simpleIcon('clear');level.append(badge);}if(!has)badge?.remove();
 applyCaptainTheme(ui.saveSystem);
 document.querySelectorAll?.('[data-unlock-section]').forEach(el=>el.classList.toggle('has-new-unlocks',entries.some(e=>e.section===el.dataset.unlockSection)));
}
export function bindProgressionReview(ui,root=document.getElementById('modal-content')){
 if(!root)return;
 const unseen=new Set(ui.saveSystem.data.progressionNotices?.unseen||[]),targets=[...root.querySelectorAll('[data-unlock-id]')];
 targets.forEach(el=>{if(unseen.has(el.dataset.unlockId)){el.classList.add('is-new-unlock');const badge=document.createElement('span');badge.className='new-unlock-label';badge.textContent='New';el.append(badge);}});
 const timers=new Map(),pending=new Set();let flushTimer;
 const flush=()=>{clearTimeout(flushTimer);if(pending.size){ui.saveSystem.markProgressionSeen([...pending]);pending.clear();}};
 const seen=el=>{if(!el?.dataset.unlockId||!el.classList.contains('is-new-unlock'))return;pending.add(el.dataset.unlockId);clearTimeout(flushTimer);flushTimer=setTimeout(flush,24);root.querySelectorAll('[data-unlock-id]').forEach(other=>{if(other.dataset.unlockId===el.dataset.unlockId){other.classList.remove('is-new-unlock');other.querySelector('.new-unlock-label')?.remove();}});};
 const inspect=e=>seen(e.target.closest?.('[data-unlock-id]'));
 root.addEventListener('pointerover',inspect);root.addEventListener('focusin',inspect);
 const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(changes=>{for(const change of changes){const el=change.target;clearTimeout(timers.get(el));if(change.isIntersecting&&change.intersectionRatio>=.65)timers.set(el,setTimeout(()=>{if(el.isConnected&&!document.hidden)seen(el);observer?.unobserve(el);},1100));}},{threshold:[.65]});
 targets.filter(el=>unseen.has(el.dataset.unlockId)).forEach(el=>observer?.observe(el));
 const previous=ui._activeModalCleanup;ui._activeModalCleanup=()=>{observer?.disconnect();timers.forEach(clearTimeout);flush();root.removeEventListener('pointerover',inspect);root.removeEventListener('focusin',inspect);previous?.();};
 bindProfileMotion(ui,root);
}
export function bindProfileMotion(ui,root){
 if(typeof IntersectionObserver==='undefined'||!root?.querySelectorAll)return;
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('captain-motion-visible',e.isIntersecting)),{rootMargin:'20px'});
 root.querySelectorAll('.captain-portrait-card,.profile-style-preview,.wardrobe-art').forEach(el=>{el.classList.add('captain-motion-managed');observer.observe(el);});
 const visibility=()=>root.classList.toggle('captain-motion-suspended',document.hidden||!!globalThis.__starlightSettings?.reducedMotion);visibility();document.addEventListener('visibilitychange',visibility);
 const previous=ui._activeModalCleanup;ui._activeModalCleanup=()=>{observer.disconnect();document.removeEventListener('visibilitychange',visibility);previous?.();};
}
export function profileReturnButton(ui,root=document.getElementById('modal-content')){
 if(!root||root.querySelector('.captain-return'))return;
 const button=document.createElement('button');button.type='button';button.className='btn btn-secondary captain-return';button.innerHTML='<span aria-hidden="true">&larr;</span> Back to profile';button.onclick=()=>ui.openCaptainProfile();root.prepend(button);
}
export function decorateCustomization(ui){
 const root=document.getElementById('modal-content');if(!root)return;
 profileReturnButton(ui,root);root.classList.add('captain-customization-content');
 root.querySelectorAll('[data-boat-type]').forEach(el=>{el.dataset.unlockId=`${{hull:'hull',trinket:'trinket',skin:'skin'}[el.dataset.boatType]}:${el.dataset.boatId}`;});
 root.querySelectorAll('[data-rod-skin]').forEach(el=>el.dataset.unlockId='rod:'+el.dataset.rodSkin);
 root.querySelectorAll('[data-player-title]').forEach(el=>el.dataset.unlockId='title:'+el.dataset.playerTitle);
 root.querySelectorAll('[data-look-key]').forEach(el=>el.dataset.unlockId=`angler:${el.dataset.lookKey}:${el.dataset.lookValue}`);
 bindProgressionReview(ui,root);
}
