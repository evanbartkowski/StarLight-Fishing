import{SANCTUARY_REALMS}from'../../functions/shared/SanctuaryCatalog.js';
const charm=i=>i%3===0?'<svg viewBox="0 0 80 80" aria-hidden="true"><path d="m40 12 8 18 20-2-12 16 8 20-21-8-17 13 2-22-17-11 22-4Z" fill="#f4dbab" stroke="#fff7de" stroke-width="1.2"/><circle cx="34" cy="39" r="1.5" fill="#6f91a2"/><circle cx="44" cy="38" r="1.5" fill="#6f91a2"/><path d="M37 43q3 3 6-1" fill="none" stroke="#9caeac" stroke-width="1"/></svg>':i%3===1?'<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M19 40c0-29 42-29 42 0q-10 12-21 0-11 12-21 0Z" fill="#e6e4f2aa" stroke="#fff7e9"/><path d="M27 45q-8 8 0 16m13-16q-6 8 0 20m13-20q10 8 0 15" fill="none" stroke="#f9e9ef" stroke-width="1.4"/><circle cx="34" cy="32" r="1.5" fill="#7d95b1"/><circle cx="46" cy="32" r="1.5" fill="#7d95b1"/></svg>':'<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M17 45Q8 20 40 14q32 6 23 31L40 61Z" fill="#eadcd4aa" stroke="#fff0d9"/><path d="M40 57 24 26m16 31V19m0 38 16-31" fill="none" stroke="#fcf3dd" stroke-width="1.2"/><circle cx="40" cy="47" r="5" fill="#f6efdb"/></svg>';
let active=null;
const TRANSITION_PALETTES = {
 3: { theme: 'purple', colors: ['#a855f7', '#7c3aed', '#e9d5ff'] },
 4: { theme: 'green', colors: ['#10b981', '#059669', '#bbf7d0'] },
 7: { theme: 'rainbow', colors: ['#c084fc', '#22d3ee', '#fbcfe8'], pearls: ['#fb7185', '#fb923c', '#fde047', '#4ade80', '#22d3ee', '#818cf8', '#c084fc'] },
};
export function playSeaTransition(realm,onMidpoint,onComplete){
 active?.finish();
 const palette=TRANSITION_PALETTES[realm],colors=palette?.colors||SANCTUARY_REALMS[realm]?.colors||SANCTUARY_REALMS[1].colors,reduced=matchMedia('(prefers-reduced-motion:reduce)').matches,el=document.createElement('div');
 el.id='realm-cloud-transition';el.className='sea-bubble-transition';el.dataset.bubbleTheme=palette?.theme||'pearl';el.setAttribute('aria-hidden','true');el.style.setProperty('--bubble',colors[0]);el.style.setProperty('--bubble-light',colors[2]);el.innerHTML='<div class="sea-bubble-veil"></div><div class="sea-bubble-ribbon ribbon-a"></div><div class="sea-bubble-ribbon ribbon-b"></div>';
 for(let i=0;i<34;i++){
  const b=document.createElement('i'),size=55+(i*37)%160;
  b.className='sea-pearl-bubble';b.style.cssText=`left:${(i*31.7)%116-8}%;top:${(i*47.3)%110-5}%;width:${size}px;--delay:${(i%6)*15}ms;--drift:${Math.sin(i)*32}px;--tilt:${(i%2?1:-1)*(i%5)*4}deg`;
  if(palette)b.style.setProperty('--pearl',palette.pearls?.[i%palette.pearls.length]||colors[0]);
  if(i%5===0)b.innerHTML=charm(i);el.append(b);
 }
 document.body.append(el);let mid=false,done=false,midTimer,endTimer;const finish=()=>{if(done)return;done=true;clearTimeout(midTimer);clearTimeout(endTimer);if(!mid){mid=true;onMidpoint?.();}el.remove();if(active?.el===el)active=null;onComplete?.();};active={el,finish};requestAnimationFrame(()=>el.classList.add('phase-in'));midTimer=setTimeout(()=>{if(done)return;mid=true;try{onMidpoint?.();}finally{el.classList.add('phase-out');endTimer=setTimeout(finish,reduced?180:650);}},reduced?140:500);return{finish,element:el};
}
