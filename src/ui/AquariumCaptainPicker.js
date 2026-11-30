import{leaderboardManager}from'../systems/LeaderboardManager.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function captainPickerMarkup(){return `<div class="aq-captain-combobox"><div class="aq-captain-input-row"><input id="aq-host-input" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="aq-captain-options" aria-describedby="aq-captain-hint" autocomplete="off" maxlength="300"><button class="aq-button" id="aq-captain-toggle" type="button" aria-label="Show top 100 captains" aria-controls="aq-captain-options"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button></div><div id="aq-captain-options" class="aq-captain-options" role="listbox" aria-label="Top 100 captains ranked by level" hidden></div><p id="aq-captain-hint" class="aq-note">Type any captain name, paste a link, or choose from the top 100.</p></div>`;}
export function bindCaptainPicker(owner){
 const input=owner.root.querySelector('#aq-host-input'),list=owner.root.querySelector('#aq-captain-options'),toggle=owner.root.querySelector('#aq-captain-toggle'),hint=owner.root.querySelector('#aq-captain-hint');let matches=[],selected=-1,open=false,failed=false;
 const options={signal:owner.abort.signal};
 const close=()=>{open=false;list.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');};
 const choose=name=>{input.value=name;close();input.focus();input.dispatchEvent(new Event('change',{bubbles:true}));};
 const render=()=>{if(!input.isConnected)return;const query=input.value.trim().toLowerCase();matches=(owner.captainSuggestions||[]).map((entry,i)=>({...entry,rank:i+1})).filter(row=>!query||row.username.toLowerCase().includes(query));selected=-1;
  list.innerHTML=matches.map((row,i)=>`<button type="button" tabindex="-1" role="option" aria-selected="false" id="aq-captain-${i}" class="aq-captain-option" data-captain="${esc(row.username)}"><span class="aq-captain-rank">${row.rank}</span><span><strong>${esc(row.username)}</strong><small>Level ${row.level.toLocaleString()}</small></span></button>`).join('')||'<p class="aq-note">'+(failed?'Suggestions are offline. You can still type any captain name.':owner.captainSuggestions?'No ranked match. You can still visit the name you entered.':'Loading ranked captains…')+'</p>';
  const field=input.getBoundingClientRect(),panel=input.closest('.aq-panel').getBoundingClientRect(),above=field.top-panel.top-12,below=panel.bottom-field.bottom-12;
  list.dataset.direction=above>below?'up':'down';list.style.maxHeight=Math.max(80,Math.min(230,Math.max(above,below)))+'px';
  list.hidden=!open;input.setAttribute('aria-expanded',String(open));};
 const load=async()=>{if(owner.captainSuggestions)return;failed=false;hint.textContent='Loading the top 100 captains…';try{owner.captainSuggestions=await leaderboardManager.getPublicCaptains();if(!input.isConnected)return;hint.textContent=`${owner.captainSuggestions.length} ranked captains. You can also type any name or aquarium link.`;render();}catch{failed=true;if(input.isConnected){hint.textContent='Captain suggestions are unavailable. You can still type a name or aquarium link.';close();}}};
 input.addEventListener('focus',()=>{open=true;render();void load();},options);
 input.addEventListener('input',()=>{open=true;render();},options);
 toggle.addEventListener('click',()=>{if(open){close();return;}input.focus();open=true;render();void load();},options);
 list.addEventListener('pointerdown',e=>e.preventDefault(),options);
 list.addEventListener('click',e=>{const row=e.target.closest('[data-captain]');if(row)choose(row.dataset.captain);},options);
 input.addEventListener('keydown',e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();e.stopPropagation();open=true;if(list.hidden)render();if(!matches.length)return;selected=(selected+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;const rows=[...list.querySelectorAll('[role="option"]')];rows.forEach((r,i)=>r.setAttribute('aria-selected',String(i===selected)));input.setAttribute('aria-activedescendant',rows[selected].id);rows[selected].scrollIntoView({block:'nearest'});}
  else if(e.key==='Enter'){e.preventDefault();e.stopPropagation();if(open&&selected>=0)choose(matches[selected].username);else if(open&&matches.length===1)choose(matches[0].username);else{close();owner.root.querySelector('#aq-visit-go').click();}}
  else if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();close();}else if(e.key==='Tab')close();
 },options);
 owner.root.addEventListener('pointerdown',e=>{if(!e.target.closest('.aq-captain-combobox'))close();},options);
 if(owner.captainSuggestions)render();
}
