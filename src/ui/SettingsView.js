import {SETTINGS_ART,BOAT_UI_ART} from './CustomVectorArt.js';
import {DAILY_GIFT_BADGE} from './JournalPresentation.js';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function settingsView({settings:s,guest,profile,cloudStatus,cloudPending,cloudSession,seenEndgame,dailyStatus,fullscreenActive=false}) {
 const toggle=(id,label,checked)=>`<label class="harbor-toggle" for="${id}"><span>${label}</span><input type="checkbox" id="${id}" ${checked?'checked':''}><i aria-hidden="true"></i></label>`;
 const slider=(id,label,value)=>`<div class="setting-item setting-slider-row"><label for="${id}">${label}<output class="setting-val-pill" id="${id}-val">${Math.round(value*100)}%</output></label><input type="range" id="${id}" min="0" max="1" step="0.05" value="${value}"></div>`;
 return `<div class="harbor-settings">
 <nav class="settings-category-nav" aria-label="Settings categories">${[['voyage','Your voyage',SETTINGS_ART.preferences],['account','Captain & save',SETTINGS_ART.cloudSave],['memories','Memories',BOAT_UI_ART.tabSkins]].map(([id,name,art],i)=>`<button type="button" data-settings-category="${id}" aria-pressed="${i===0}" aria-controls="settings-panel-${id}"><span aria-hidden="true">${art}</span>${name}</button>`).join('')}</nav>
 <div id="settings-panel-voyage" class="settings-wrapper settings-panel" data-settings-panel="voyage">
 <button type="button" class="settings-daily-link" id="settings-daily-checkin">${DAILY_GIFT_BADGE}<span><strong>Daily Check-In</strong><small>${dailyStatus.available?`Day ${dailyStatus.nextStreak} treasure is ready`:dailyStatus.claimed?'Collected today · View your calendar':'Your calendar, streak & upcoming rewards'}</small></span><span aria-hidden="true">›</span></button>
 <section class="settings-section settings-card-elevated"><h3><span class="settings-sec-icon">${SETTINGS_ART.audio}</span>Sound & atmosphere</h3>${slider('music-vol','Music',s.musicVolume??.5)}${slider('sfx-vol','Voice & sound effects',s.sfxVolume??.7)}</section>
 <section class="settings-section settings-card-elevated settings-preferences-card"><h3><span class="settings-sec-icon">${SETTINGS_ART.preferences}</span>Fishing preferences</h3>
 ${toggle('setting-always-ask','Ask to keep or sell each catch',s.alwaysAskOnCatch)}
 ${toggle('setting-voyage-objective','Fishing guidance & objectives',!s.hideVoyageObjective)}
 ${toggle('setting-hide-traps','Hide seabed traps & buoys',s.hideSeabedTraps)}
 ${toggle('setting-hover-names','Names on hover',s.showHoverNames!==false)}
 ${toggle('setting-legendary-rainbow','Rare fish rainbow lighting',!s.disableLegendaryRainbowLights)}
 ${toggle('setting-shop-recommendation','Show Recommended Next in Shop',s.showShopRecommendation!==false)}
 ${toggle('setting-fullscreen','Fullscreen mode (Press F)',Boolean(fullscreenActive))}
 </section></div>
 <div id="settings-panel-account" class="settings-wrapper settings-panel" data-settings-panel="account" hidden>
 <section class="settings-section settings-card-elevated settings-account-card">${profile}<h3><span class="settings-sec-icon">${SETTINGS_ART.cloudSave}</span>${guest?'Keep your voyage':'Your captain account'}</h3><p id="cloud-save-status" class="settings-cloud-status">${esc(cloudStatus)}</p><div class="settings-btn-row">${guest?'<button class="btn btn-primary" id="btn-upgrade-guest">Create account & keep progress</button>':`<button class="btn btn-secondary" id="btn-recovery-email">Recovery email</button><button class="btn btn-primary" id="btn-cloud-save" ${cloudPending?'':'hidden'}>${cloudSession?'Sync pending progress':'Reconnect cloud save'}</button>`}</div></section>
 <details class="settings-section settings-danger-card"><summary><span class="settings-sec-icon">${SETTINGS_ART.danger}</span>Save data management</summary><p class="settings-danger-warning">Resetting permanently erases this captain’s progress, upgrades and collections. To request full cloud account erasure, contact <a href="mailto:evanbartkowski1@gmail.com">evanbartkowski1@gmail.com</a> (<a href="/privacy-policy" target="_blank" rel="noopener">Privacy</a> · <a href="/terms-of-service" target="_blank" rel="noopener">Terms</a> · <a href="/support.html" target="_blank" rel="noopener">Support</a>).</p><button class="btn btn-danger" id="btn-trigger-reset">Reset all game progress</button></details></div>
 <div id="settings-panel-memories" class="settings-wrapper settings-panel" data-settings-panel="memories" hidden>
 <section class="settings-section settings-epilogue-card" data-memory-theme="intro"><div class="settings-memory-fx" aria-hidden="true"></div><span class="settings-memory-art" aria-hidden="true">${BOAT_UI_ART.tabSkins}</span><div><h3>Opening voyage</h3><p>The night a fallen star first woke the sleeping sea.</p></div><button class="btn btn-primary" id="btn-rewatch-intro">Rewatch Introduction</button></section>
 ${seenEndgame?`<section class="settings-section settings-epilogue-card" data-memory-theme="endgame"><div class="settings-memory-fx" aria-hidden="true"></div><span class="settings-memory-art" aria-hidden="true">${SETTINGS_ART.cloudSave}</span><div><h3>End Game Credits</h3><p>Beyond the last horizon, where every current returns to light.</p></div><button class="btn btn-primary" id="btn-rewatch-endgame">Rewatch End Credits</button></section>`:''}</div></div>`;
}
export function bindSettingsCategories(root) {
 root.querySelectorAll('[data-settings-category]').forEach(button=>button.addEventListener('click',()=>{
  root.querySelectorAll('[data-settings-category]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  root.querySelectorAll('[data-settings-panel]').forEach(panel=>panel.hidden=panel.dataset.settingsPanel!==button.dataset.settingsCategory);
  document.getElementById('modal-content').scrollTop=0;
 }));
}
