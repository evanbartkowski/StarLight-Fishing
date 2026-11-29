import { SANCTUARY_REALMS } from '../../functions/shared/SanctuaryCatalog.js';
// Sailing and sanctuary entry share one realm-colored bubble curtain.
export function playSeaTransition(realm,onMidpoint,onComplete){
 document.getElementById('realm-cloud-transition')?.remove();
 const el=document.createElement('div');el.id='realm-cloud-transition';el.className='sea-bubble-transition';el.setAttribute('aria-hidden','true');const colors=SANCTUARY_REALMS[realm]?.colors||SANCTUARY_REALMS[1].colors;el.style.setProperty('--bubble',colors[0]);el.style.setProperty('--bubble-light',colors[2]);
 for(let i=0;i<42;i++){const b=document.createElement('i');b.style.cssText=`left:${(i*31.7)%110-5}%;top:${(i*47.3)%100}%;width:${70+(i*31)%180}px;--delay:${(i%7)*15}ms`;el.append(b);}document.body.append(el);requestAnimationFrame(()=>el.classList.add('phase-in'));
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;setTimeout(()=>{try{onMidpoint?.();}finally{el.classList.add('phase-out');setTimeout(()=>{el.remove();onComplete?.();},reduced?180:620);}},reduced?140:480);
}
