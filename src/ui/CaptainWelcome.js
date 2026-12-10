export const CAPTAIN_WELCOME_DURATION = 6600;
const stars=[[5,29,5],[12,70,4],[21,12,6],[29,85,3],[38,5,3],[49,91,5],[61,9,5],[70,83,4],[81,17,4],[90,63,6],[96,35,3],[16,46,2]];
const star='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m10 1 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/></svg>';
let dismissCurrent=null;

export function dismissCaptainWelcome(){dismissCurrent?.();}
export function prepareCaptainWelcome(){
  if(document.fonts?.load)void Promise.allSettled([document.fonts.load('400 42px "Sea Antiqua"'),document.fonts.load('400 24px "Sea Manuscript"')]);
}

/** A visual greeting over the live game: no modal, focus change or input lock. */
export function showCaptainWelcome(playerName,{reducedMotion=false}={}){
  dismissCaptainWelcome();
  const root=document.createElement('section');root.id='new-captain-welcome';
  root.setAttribute('role','status');root.setAttribute('aria-live','polite');root.setAttribute('aria-atomic','true');
  root.dataset.reducedMotion=String(reducedMotion);root.style.setProperty('--captain-welcome-duration',CAPTAIN_WELCOME_DURATION+'ms');
  root.innerHTML=`<div class="captain-welcome-scene"><div class="captain-welcome-stars" aria-hidden="true">${stars.map(([x,y,size],i)=>`<span style="--star-x:${x}%;--star-y:${y}%;--star-size:${size}px;--star-delay:${-i*.37}s">${star}</span>`).join('')}</div><div class="captain-welcome-copy"><svg class="captain-welcome-crown" viewBox="0 0 180 30" aria-hidden="true"><path d="M5 15h57m56 0h57"/><path d="m90 2 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z"/><circle cx="68" cy="15" r="1.2"/><circle cx="112" cy="15" r="1.2"/></svg><h2><span>Welcome to Starlight Fishing,</span> <strong></strong></h2><p>Let the stars guide you.</p><div class="captain-welcome-horizon" aria-hidden="true"></div></div></div>`;
  // Names remain text, including punctuation, unicode and markup-like characters.
  const name=String(playerName||'Guest Mariner').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,40)||'Guest Mariner';
  root.querySelector('strong').textContent=name+'!';
  let timer;
  const dismiss=()=>{clearTimeout(timer);root.removeEventListener('animationend',ended);root.remove();if(dismissCurrent===dismiss)dismissCurrent=null;};
  const ended=event=>{if(event.target===root)dismiss();};
  root.addEventListener('animationend',ended);dismissCurrent=dismiss;
  document.body.append(root);timer=setTimeout(dismiss,CAPTAIN_WELCOME_DURATION+200);
  return dismiss;
}
