import { profilePreviewMarkup, captainCosmeticsMarkup } from './PremiumProfile.js';
import {SanctuaryLifeNotices} from './SanctuaryLifeNotices.js';
import { aquariumFullscreen } from './AquariumFullscreen.js';
import { aquariumHud } from './AquariumHud.js';
import { tipJarMarkup } from '../rendering/TipJarArt.js';
import { captainPickerMarkup, bindCaptainPicker } from './AquariumCaptainPicker.js';
import { SanctuaryDrag } from './SanctuaryDrag.js';
import { aquariumSpecimenArt } from './SanctuarySpecimenArt.js';
import { foodPacketPreview } from '../rendering/SanctuaryFoodArtwork.js';
import { playSeaTransition } from './SeaTransition.js';
import { SanctuaryController } from '../systems/SanctuaryController.js';
import { SanctuaryScene } from '../rendering/SanctuaryScene.js';
import {beginAquariumEditing,finishAquariumEditing,updateLayoutStatus} from './AquariumEditing.js';
import {FishNameplate,hoveredFish} from './FishNameplate.js';
import { sanctuaryPreview } from '../rendering/SanctuaryArtwork.js';
import { SANCTUARY_DECOR as DECOR, SANCTUARY_BACKGROUNDS as BACKGROUNDS, SANCTUARY_FOODS as FOODS, SANCTUARY_MUSIC as MUSIC, SANCTUARY_GENES as GENES, SANCTUARY_TIERS as TIERS, SANCTUARY_REALMS as REALMS } from '../../functions/shared/SanctuaryCatalog.js';
import { createSanctuary, sanctuaryPrestige, growthFraction, preferredFood, breedingStatus, speciesInfo, liveTipJarSnapshot, tipJarCapacity } from '../../functions/shared/SanctuaryModel.js';
import { specimenThumbnail } from './SpecimenArtwork.js';
import { accountManager } from '../systems/AccountManager.js';
import { aquariumAction } from '../systems/SocialFirebase.js';
import { acceptServerSave } from '../systems/PremiumPurchases.js';
import { soundManager } from '../audio/SoundManager.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const duration=ms=>ms>=3600000?`${Math.ceil(ms/360000)/10} hours`:`${Math.max(1,Math.ceil(ms/60000))} min`;
const icons={residents:'M3 12q7-10 15-3l4-3v12l-4-3q-8 7-15-3Zm12-2h.1',pantry:'M7 8h10l2 13H5Zm2 0V3h6v5M9 13h6',shop:'M3 21h18M6 20v-8m6 8V5m6 15V9M4 11q-3-5 2-8 5 3 2 8M10 6q-2-5 2-5 5 2 2 5M16 10q-3-5 2-7 5 2 2 7',edit:'m4 17 1 4 4-1L21 8l-5-5Zm9-11 5 5',collection:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',photo:'M3 6h5l2-3h4l2 3h5v15H3Zm13 7a4 4 0 1 0-8 0 4 4 0 0 0 8 0',upgrade:'M3 21h18M5 21V9l7-6 7 6v12M9 21v-7h6v7',music:'M8 19V5l12-2v14m-12-7 12-2M8 19q-5-4-6 1t6-1m12-2q-5-4-6 1t6-1',social:'M3 12h18m-6-6 6 6-6 6M3 4h6M3 20h6'};
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]||icons.collection}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const button=(label,attrs='',style='')=>`<button type="button" ${attrs} class="aq-button ${style}">${label}</button>`;
const image=(item,bg=false)=>`<img src="${sanctuaryPreview(item,bg)}" alt="${esc(item.name)}" width="240" height="144" loading="lazy">`;
export async function openSanctuary(ui,options={}){
 if(ui.sanctuaryNavigation)return ui.sanctuaryNavigation;
 const navigate=async()=>{
  const old=ui.sanctuaryPage;
  if(old){if(!await finishAquariumEditing(old))return old;await old.controller.settled();await old.fullscreen.exit();}
  return new Promise((resolve,reject)=>playSeaTransition(ui.saveSystem.data.currentSea||1,()=>{
   try{old?.close(true);const page=new SanctuaryPage(ui,options);page.navigationJob=ui.sanctuaryNavigation;page.open().then(resolve,reject);}catch(error){reject(error);}
  }));
 };
 const job=navigate();ui.sanctuaryNavigation=job;
 try{return await job;}finally{if(ui.sanctuaryNavigation===job)ui.sanctuaryNavigation=null;}
}
export class SanctuaryPage {
 constructor(ui,options){Object.assign(this,{ui,options,save:ui.saveSystem,visitor:!!options.host,selectedFood:'basic',shopKind:'decor',realmFilter:0,returnFocus:document.activeElement,abort:new AbortController()});this.controller=new SanctuaryController(this.save);}
 async open(){
  this.ui.closeModal();this.oldModal=null;document.getElementById('modal-overlay').className='modal-overlay-hidden';this.ui.aquariumOpen=true;this.ui.activeModal='aquarium';this.ui.sanctuaryPage=this;
  this.root=document.createElement('section');this.root.id='aquarium-page';this.root.setAttribute('aria-label',this.visitor?'Visiting aquarium':'Your ocean sanctuary');this.root.innerHTML=`<canvas id="aquarium-canvas" tabindex="0" aria-label="Aquarium. Resident and reward controls are also available in the panels."></canvas><header class="aq-header"><div class="aq-stats-group"><div id="aq-wallet" class="aq-wallet" aria-label="Aquarium stats"></div><span id="aq-host-name" hidden></span><p id="aq-subtitle"></p></div><div class="aq-header-actions">${button('Return to sea','id="aq-exit"')}${button(icon('music')+' Music','data-panel="music"')}${button('Fullscreen','id="aq-fullscreen"')}${button('Visit / share','data-panel="social"')}<button type="button" id="aq-tip-jar" class="aq-tip-jar" aria-label="Gold Tip Jar"></button></div></header><div id="aq-status" role="status" aria-live="polite">Opening your sanctuary…</div><div id="aq-visitor-empty" class="aq-empty-visitors" hidden><strong>A quiet aquarium</strong>This captain hasn’t placed any catches on display yet.</div><aside id="aq-panel" class="aq-panel" hidden></aside><nav class="aq-dock" aria-label="Aquarium tools">${(this.visitor?['residents','social','photo']:['residents','pantry','shop','edit','collection','upgrade','photo']).map(id=>button(`${icon(id)}<span>${id[0].toUpperCase()+id.slice(1)}</span>`,`data-panel="${id}"`)).join('')}</nav><div id="aq-feed-indicator" class="aq-feed-indicator" hidden></div><div class="aq-photo-controls" hidden>${button('Back to aquarium','id="aq-photo-back"')}${button('Save photograph','id="aq-download"')}</div>`;
  document.body.append(this.root);if(!this.visitor)this.lifeNotices=new SanctuaryLifeNotices(this.root,this.controller.key);this.blocked=[];for(const el of document.body.children){if(el!==this.root&&el.id!=='realm-cloud-transition'){this.blocked.push([el,el.inert]);el.inert=true;}}
  this.fullscreen=aquariumFullscreen(this);
  this.root.addEventListener('click',e=>this.click(e));this.root.addEventListener('keydown',e=>this.key(e),{signal:this.abort.signal});
  this.root.querySelector('#aq-exit').onclick=()=>this.close();this.root.querySelector('#aq-photo-back').onclick=()=>this.photo(false);this.root.querySelector('#aq-download').onclick=()=>this.download();
  this.preparing=true;this.root.dataset.loading='true';
  for(const b of this.root.querySelectorAll('[data-panel]'))b.disabled=true;
  if(this.visitor){const snapshot={aquarium:{tier:1,slottedItemIds:[]},inventory:[]};this.source={state:createSanctuary(snapshot),items:[],now:()=>Date.now()};}
  else{this.controller.state=createSanctuary(this.save.data);this.source=this.controller;this.refresh();}
  this.scene=new SanctuaryScene(this.root.querySelector('canvas'),this.source,{onLayout:()=>this.syncFrameInsets()});this.syncFrameInsets();this.root.querySelector('#aq-exit').focus();
  this.root.querySelector('#aq-status').textContent=this.visitor?'Finding this captain’s aquarium…':'Updating your saved aquarium…';
  try{
   if(this.visitor){
    const {localExhibit}=await import('./AquariumSocial.js');let exhibit=localExhibit(this.ui,this.options.host,this.options.fallback,true);
    try{exhibit ||= await aquariumAction({action:'visit',host:this.options.host});}catch(error){if(this.options.fallback)try{exhibit=await aquariumAction({action:'visit',host:this.options.fallback});}catch{}exhibit ||= localExhibit(this.ui,this.options.host,this.options.fallback);if(!exhibit)throw error;}
    if(!this.root.isConnected)return;this.exhibit=exhibit;this.host=exhibit.host||this.options.host;
    const snapshot={aquarium:{theme:exhibit.theme,decor:exhibit.decor,tier:exhibit.sanctuary?.tier||1,slottedItemIds:exhibit.items.map(i=>i.instanceId)},inventory:exhibit.items};
    const state=exhibit.sanctuary||createSanctuary(snapshot);state.rewards=[];this.source={state,premiumAppearance:exhibit.premiumAppearance||{},items:exhibit.items,now:()=>Date.now()};
   }else{
    try{await this.controller.open();}catch(error){this.offline=true;this.controller.state=createSanctuary(this.save.data);this.message(`Saved view · ${error.message}`);}
    if(!this.root.isConnected){this.controller.close();return;}this.source=this.controller;this.unsubscribe=this.controller.subscribe(()=>{this.refresh();if(this.panelName&&!this.editor&&this.panelName!=='social')this.panel(this.panelName,true);});
   }
   this.scene.setSource(this.source);this._knownRewards=(this.state?.rewards||[]).length;this.nameplate=new FishNameplate(this.scene.canvas,{container:this.root,id:'aquarium-fish-nameplate'});this.scene.onHoverFrame=()=>{const hoveredReward=(!this.visitor&&!this.editor&&!this.drag&&!this.photoActive&&this.hoverPoint)?this.scene.rewardAt(this.hoverPoint):null;this.scene.hoveredRewardId=hoveredReward?.id||null;this.root.classList.toggle('aq-hover-gem',!!hoveredReward);if(!this.hoverPoint||this.drag||this.photoActive||hoveredReward){this.nameplate.hide();return;}const fish=hoveredFish([...this.scene.actors.values()].map(a=>a.fish).filter(Boolean),this.hoverPoint.x,this.hoverPoint.y);if(!fish){this.nameplate.hide();return;}const pos=this.scene.pointToScreen(fish.x,fish.y),actor=[...this.scene.actors.values()].find(a=>a.fish===fish);this.nameplate.show({...fish,x:pos.x,y:pos.y,scale:(fish.scale||1)*pos.scale},{width:this.scene.w,height:this.scene.h,name:this.state.fish?.[actor?.id]?.nickname});};this.preparing=false;delete this.root.dataset.loading;for(const b of this.root.querySelectorAll('[data-panel]'))b.disabled=false;this.bindCanvas();this.dragController=new SanctuaryDrag(this);this.refresh();this.startTipJarTicker();if(!this.offline)this.root.querySelector('#aq-status').textContent='';this.restoreListeningRoom();soundManager.startSanctuaryAmbient?.();soundManager.startSanctuaryMusic(this.state.musicId||'quiet_current');this.root.querySelector('#aq-exit').focus();if(!this.visitor&&!this.state.tier)this.panel('upgrade');else if(!this.visitor&&localStorage.getItem(this.controller.key+'_aquarium_layout_draft'))this.panel('edit');
  }catch(error){this.message(error.message);const panel=this.root.querySelector('#aq-panel');panel.hidden=false;panel.innerHTML=`<h2>The current is quiet</h2><p>${esc(error.message)}</p>${button('Try again','id="aq-retry"')}`;panel.querySelector('#aq-retry').onclick=()=>openSanctuary(this.ui,this.options);}
  return this;
 }
 get state(){return this.source?.state||this.controller.state;}
 get items(){return this.visitor?this.exhibit.items:this.controller.residents;}
 now(){return this.source?.now?.()||Date.now();}
 message(text,tone='info',title=null){
  if(!this.root?.isConnected)return;const node=this.root.querySelector('#aq-status');
  node.dataset.tone=tone;node.innerHTML='<span class="aq-notice-icon" aria-hidden="true">'+(tone==='success'?'✓':tone==='error'?'!':'✧')+'</span><div><strong>'+esc(title||(tone==='success'?'Done':tone==='error'?'Please try again':'Aquarium'))+'</strong><span>'+esc(text)+'</span></div><button type="button" id="aq-dismiss-notice" aria-label="Dismiss notification">×</button>';
  node.querySelector('button').onclick=()=>{node.textContent='';clearTimeout(this.messageTimer);};node.classList.remove('aq-notice-show');void node.offsetWidth;node.classList.add('aq-notice-show');clearTimeout(this.messageTimer);this.messageTimer=setTimeout(()=>{if(this.root.isConnected)node.textContent='';},tone==='error'?9000:5500);
 }
 refresh(){
  if(!this.state)return;const tier=TIERS[this.state.tier]||TIERS[1];this.root.setAttribute('aria-label',this.visitor?'Visiting '+this.exhibit.username+'’s aquarium':'Your aquarium');const hostLabel=this.root.querySelector('#aq-host-name');hostLabel.hidden=!this.visitor;hostLabel.textContent=this.visitor?'Visiting '+this.exhibit.username:'';this.root.querySelector('#aq-visitor-empty').hidden=!this.visitor||this.items.length>0;
  this.root.querySelector('#aq-wallet').innerHTML=aquariumHud(this,tier);this.root.querySelector('#aq-subtitle').textContent=this.state.nests.length?this.state.nests.length+' nursery places':'';
  const upgrade=this.root.querySelector('.aq-dock [data-panel="upgrade"]');if(upgrade)upgrade.hidden=!TIERS[this.state.tier+1];
  if(!TIERS[this.state.tier+1]&&this.panelName==='upgrade'){this.panelName=null;this.root.querySelector('#aq-panel').hidden=true;}
  if(!this.preparing)this.lifeNotices?.update(this.state.events);if(this.scene)soundManager.startSanctuaryMusic(this.state.musicId||'quiet_current');this.updateFeedIndicator();
  const rewardsCount=(this.state.rewards||[]).length;
  if(!this.preparing&&!this.visitor&&this._knownRewards!==undefined&&rewardsCount>this._knownRewards)this.message('A legendary resident left a Luminous Gem in your tank!','success','Gem Discovered');
  this._knownRewards=rewardsCount;
  this.renderTipJar(false);
  this.syncFrameInsets();
 }
 syncFrameInsets(){
  if(!this.root?.isConnected||!this.scene)return;
  const box=this.scene.canvas.getBoundingClientRect();
  if(box.width<=0||box.height<=0)return;
  const scaleY=this.scene.h/Math.max(1,box.height);
  const scaleX=this.scene.w/Math.max(1,box.width);
  const gap=12;
  let topCss=18,bottomCss=20;
  if(this.photoActive){
   const controls=this.root.querySelector('.aq-photo-controls');
   if(controls&&!controls.hidden){const cr=controls.getBoundingClientRect();if(cr.height>0)bottomCss=Math.max(bottomCss,(box.bottom-cr.top)+gap);}
  }else{
   const header=this.root.querySelector('.aq-header');
   if(header){const hr=header.getBoundingClientRect();if(hr.height>0)topCss=Math.max(topCss,(hr.bottom-box.top)+gap);}
   const dock=this.root.querySelector('.aq-dock');
   if(dock){const dr=dock.getBoundingClientRect();if(dr.height>0)bottomCss=Math.max(bottomCss,(box.bottom-dr.top)+gap);}
  }
  const sideCss=box.width>=760?28:14;
  this.scene.setUiInsets({top:topCss*scaleY,bottom:bottomCss*scaleY,left:sideCss*scaleX,right:sideCss*scaleX});
  this.root.style.setProperty('--aq-ui-top',`${Math.round(topCss)}px`);
  this.root.style.setProperty('--aq-ui-bottom',`${Math.round(bottomCss)}px`);
 }
 tipJarState(){
  if(this.visitor){
   const tips=Math.max(0,Math.floor(this.exhibit?.tipCount??this.state?.stats?.tips??0));
   return {visitor:true,gold:tips,capacity:null,ratePerMin:0};
  }
  return {visitor:false,...liveTipJarSnapshot(this.save.data,this.state,this.now(),this.controller.rewardNow())};
 }
 renderTipJar(allowAddAnim=true){
  const tipJar=this.root?.querySelector('#aq-tip-jar');
  if(!tipJar||!this.state)return;
  const info=this.tipJarState();
  const prevGold=this._lastTipJarGold;
  this._lastTipJarGold=info.gold;
  const canCollect=info.gold>0;
  const rateText=info.ratePerMin>0?`+${info.ratePerMin>=10?Math.round(info.ratePerMin):info.ratePerMin.toFixed(1)}/min from fish`:'Add fish to earn gold';
  const canTipNow=Boolean(info.visitor&&this.exhibit?.canTip&&(this.exhibit?.remaining||0)>0);
  const tipKey=`${info.visitor?'v':'o'}:${info.gold}:${info.capacity||0}:${canCollect?1:0}:${canTipNow?1:0}:${rateText}`;
  const changed=tipJar.dataset.tipKey!==tipKey;
  tipJar.dataset.tipKey=tipKey;
  if(info.visitor){
   if(changed){
    tipJar.classList.toggle('aq-tip-jar-filled',info.gold>0);
    tipJar.classList.toggle('aq-tip-jar-ready',canTipNow);
    tipJar.classList.remove('aq-tip-jar-full');
    tipJar.innerHTML=`<span class="aq-tip-jar-visual">${tipJarMarkup(info.gold)}</span><span class="aq-tip-jar-copy"><small>${canTipNow?'Tip 1 gold':'Tip Jar'}</small><strong>${info.gold.toLocaleString()} gold</strong></span>`;
    tipJar.setAttribute('aria-label',canTipNow?`Tip 1 gold into this aquarium's jar (${info.gold.toLocaleString()} gold accumulated)`:`Gold Tip Jar: ${info.gold.toLocaleString()} gold accumulated`);
    tipJar.title=canTipNow?`Click to tip 1 gold · ${this.exhibit.remaining} daily tips left`:`${info.gold.toLocaleString()} gold tipped · Open Visit / share`;
   }
   return;
  }
  if(changed){
   const full=info.capacity>0&&info.gold>=info.capacity;
   tipJar.classList.toggle('aq-tip-jar-filled',canCollect);
   tipJar.classList.toggle('aq-tip-jar-ready',canCollect);
   tipJar.classList.toggle('aq-tip-jar-full',full);
   const capCompact=info.capacity>=1000?`${info.capacity%1000===0?info.capacity/1000:(info.capacity/1000).toFixed(1)}k`:info.capacity.toLocaleString();
   const label=full?'Jar Full · Collect':canCollect?'Collect Gold':'Tip Jar';
   tipJar.innerHTML=`<span class="aq-tip-jar-visual">${tipJarMarkup(info.gold,info.capacity)}</span><span class="aq-tip-jar-copy"><small>${label}</small><strong>${info.gold.toLocaleString()} / ${capCompact}</strong></span>`;
   tipJar.setAttribute('aria-label',canCollect?`Collect ${info.gold.toLocaleString()} of ${info.capacity.toLocaleString()} gold from Tip Jar (${rateText})`:`Gold Tip Jar: 0 of ${info.capacity.toLocaleString()} gold (${rateText})`);
   tipJar.title=canCollect?`Click to collect ${info.gold.toLocaleString()} / ${info.capacity.toLocaleString()} gold · ${rateText}`:`Holds up to ${info.capacity.toLocaleString()} gold (upgrade aquarium up to 50,000) · ${rateText}`;
  }
  if(allowAddAnim&&prevGold!==undefined&&info.gold>prevGold){
   this.pulseTipJar('aq-tip-jar-adding',`+${(info.gold-prevGold).toLocaleString()}`);
  }
 }
 pulseTipJar(className,burstText=''){
  const tipJar=this.root?.querySelector('#aq-tip-jar');
  if(!tipJar)return;
  tipJar.classList.remove('aq-tip-jar-adding','aq-tip-jar-collecting');
  requestAnimationFrame(()=>{if(tipJar.isConnected)tipJar.classList.add(className);});
  if(burstText){
   const badge=document.createElement('span');
   badge.className=className==='aq-tip-jar-collecting'?'aq-tip-burst aq-tip-burst-collect':'aq-tip-burst';
   badge.textContent=burstText;
   tipJar.append(badge);
   setTimeout(()=>badge.remove(),950);
  }
  clearTimeout(this._tipJarAnimTimer);
  this._tipJarAnimTimer=setTimeout(()=>tipJar.classList.remove('aq-tip-jar-adding','aq-tip-jar-collecting'),900);
 }
 startTipJarTicker(){
  clearInterval(this.tipJarTimer);
  if(this.visitor)return;
  this.tipJarTimer=setInterval(()=>{
   if(!this.root?.isConnected||document.hidden||this.preparing)return;
   this.renderTipJar(true);
  },5000);
 }
 actionFeedback(input,result,notice){
  if(input.op==='collectTipJar'){
   if(result?.collectedGold>0){
    this.message(`Collected ${result.collectedGold.toLocaleString()} gold earned by your aquarium fish.`,'success','Tip Jar Collected');
   }
   return;
  }
  if(input.op==='collect'){
   if(result?.collected){const r=result.collected;const pos=this.scene?.fromTankNorm(r.x,r.y);if(pos)this.scene.celebrate(pos.x,pos.y,'+'+r.amount.toLocaleString()+' '+(r.amount===1?'Gem':'Gems'),'#bcf0ff');}
   return;
  }
  const item=DECOR[input.catalogId]||BACKGROUNDS[input.catalogId]||MUSIC[input.catalogId];let title='Saved',text=notice;
  if(input.op==='buy'){title='Purchased';text=(item?.name||'Decoration')+' added to your storage.';}
  else if(input.op==='background'){title='New scenery';text=(item?.name||'Background')+' is now your aquarium backdrop.';}
  else if(input.op==='buyFood'){title='Pantry restocked';text=(FOODS[input.foodId]?.name||'Food')+' is ready to feed.';}
  else if(input.op==='music'){title='Music selected';text=(item?.name||'Your soundtrack')+' is ready to play.';}
  else if(input.op==='upgrade'){title='Aquarium expanded';text='More room for residents and decorations.';}

  if(text){this.message(text,'success',title);if(this.scene&&['buy','background','upgrade','collect','buyFood','assign','layout'].includes(input.op)){const tank=this.scene.tankRect();this.scene.celebrate(tank.x+tank.w*.5,tank.y+tank.h*.38,title);}if(['buy','background','upgrade','buyFood'].includes(input.op))soundManager.playUpgrade();}
 }
 async act(input,notice){if(this.visitor||this.preparing)return;try{const result=await this.controller.act(input);this.offline=false;this.actionFeedback(input,result,notice);return result;}catch(error){const details=error.details?.reason==='insufficient-gems'?error.details:error.reason==='insufficient-gems'?error:null;if(details&&this.save.gemShop)this.save.gemShop.insufficient(details.cost,details.balance);else this.message(error.message,'error','Action not completed');return null;}}
 async click(event){const b=event.target.closest('button');if(!b||b.disabled||this.preparing)return;
  if(b.id==='aq-tip-jar'){
   if(this.visitor){if(this.exhibit?.canTip&&(this.exhibit?.remaining||0)>0){await this.social('tip',b);return;}this.panel('social');return;}
   const info=this.tipJarState();
   if(info.gold>0){
    soundManager.playCoin();
    this.pulseTipJar('aq-tip-jar-collecting',`+${info.gold.toLocaleString()} gold`);
    const tank=this.scene?.tankRect();
    if(tank)this.scene.celebrate(tank.x+tank.w*.82,tank.y+tank.h*.22,`+${info.gold.toLocaleString()} Gold`,'#fce28b');
    b.disabled=true;try{await this.act({op:'collectTipJar'});}finally{b.disabled=false;}return;
   }
   this.message(info.ratePerMin>0?`Your aquarium fish are steadily filling the Tip Jar (+${info.ratePerMin>=10?Math.round(info.ratePerMin):info.ratePerMin.toFixed(1)} gold/min).`:'Invite fish into your aquarium and they will gently fill the Tip Jar with gold over time.','info','Tip Jar');
   return;
  }
  if(b.dataset.panel){b.dataset.panel==='photo'?this.photo(true):this.panel(b.dataset.panel);return;}
  if(b.id==='aq-collapse'){if(this.editor){void finishAquariumEditing(this);return;}this.panelName=null;this.root.querySelector('#aq-panel').hidden=true;this.updateDock();return;}
  if(b.dataset.op){b.disabled=true;const result=await this.act({op:b.dataset.op,catalogId:b.dataset.catalog,foodId:b.dataset.food,instanceId:b.dataset.fish,rewardId:b.dataset.reward},b.dataset.op==='buy'?'A new keepsake is waiting in storage.':null);if(result?.collected){soundManager.playCoin();const pos=this.scene.fromTankNorm(result.collected.x,result.collected.y);this.scene.flash(pos.x,pos.y);}if(this.panelName&&!this.editor)this.panel(this.panelName,true);b.disabled=false;return;}
  if(b.dataset.inspect){this.inspect(b.dataset.inspect);return;}
  if(b.dataset.foodSelect){this.selectedFood=b.dataset.foodSelect;this.feeding=true;this.panelName=null;this.root.querySelector('#aq-panel').hidden=true;this.message('Tap the water to scatter food. Open Pantry to stop feeding.');this.root.classList.add('aq-feeding');this.updateFeedIndicator();return;}
  if(b.id==='aq-feed-stop'){this.feeding=false;this.root.classList.remove('aq-feeding');this.updateFeedIndicator();this.panel('pantry',true);return;}
  if(b.dataset.shopKind){this.shopKind=b.dataset.shopKind;this.panel('shop',true);return;}
  if(b.dataset.place){try{const id=b.dataset.place;if(this.editor.placements.filter(p=>p.catalogId===id).length>=(this.state.ownedDecor[id]||0))throw Error('Every copy is already placed.');if(this.editor.placements.length>=TIERS[this.state.tier].decorLimit)throw Error('Expand your aquarium for more space.');this.editor.add(id);const placed=this.editor.placements.at(-1);const pos=this.scene.fromTankNorm(placed.x,placed.y);this.scene.celebrate(pos.x,pos.y-35,'Placed');this.message(DECOR[id].name+' has been placed. Your changes save automatically.','success','Decoration placed');this.syncEditor();this.panel('edit',true);}catch(error){this.message(error.message);}return;}
  if(b.dataset.selectDecor){this.editor.selected=b.dataset.selectDecor;this.syncEditor();this.panel('edit',true);return;}
  if(b.dataset.editor){const op=b.dataset.editor;if(op==='done'||op==='save'){await finishAquariumEditing(this);return;}if(op==='retry'){await this.layoutSaver.flush();return;}if(['undo','redo'].includes(op))this.editor[op]();if(op==='store')this.editor.remove(this.editor.selected);if(op==='flip'){const p=this.editor.placements.find(p=>p.id===this.editor.selected);if(p)this.editor.change(p.id,{flip:!p.flip});}this.syncEditor();this.panel('edit',true);return;}
  if(b.id==='aq-rename'){await this.act({op:'rename',instanceId:b.dataset.id,name:this.root.querySelector('#aq-fish-name').value},'Name saved.');this.inspect(b.dataset.id);return;}
  if(b.dataset.social){await this.social(b.dataset.social,b);return;}
  if(b.id==='aq-visit-go'){const {extractAquariumHost}=await import('./AquariumSocial.js');const host=extractAquariumHost(this.root.querySelector('#aq-host-input').value);if(host)openSanctuary(this.ui,{host});else this.message('Enter a captain username or aquarium link.');return;}
  if(b.id==='aq-copy-link'){try{await navigator.clipboard.writeText(this.root.querySelector('#aq-share-link').value);this.message('Aquarium link copied.');}catch{this.root.querySelector('#aq-share-link').select();}}
 }
 panel(name,force=false){if(!this.state)return;if(this.editor&&name!=='edit'){void finishAquariumEditing(this).then(ok=>{if(ok)this.panel(name,force);});return;}if(this.panelName===name&&!force){this.panelName=null;this.root.querySelector('#aq-panel').hidden=true;this.updateDock();return;}this.feeding=false;this.root.classList.remove('aq-feeding');this.updateFeedIndicator();const changing=this.panelName!==name;this.panelName=name;const panel=this.root.querySelector('#aq-panel');if(changing)panel.scrollTop=0;panel.hidden=false;panel.innerHTML=`<div class="aq-panel-heading"><span class="aq-eyebrow">${this.visitor?'VISITING':'YOUR SANCTUARY'}</span>${button('-','id="aq-collapse" aria-label="Collapse panel"')}</div><h2>${{residents:'The ones who call this home',pantry:'A little care, every tide',shop:'Treasures for your garden',edit:'Shape your quiet corner',collection:'Things the ocean remembers',upgrade:'Room for another dream',music:'A soundtrack for slow tides',social:'Leave a light for friends'}[name]}</h2><div id="aq-panel-body"></div>`;this[name+'Panel']?.(panel.querySelector('#aq-panel-body'));if(name==='social')bindCaptainPicker(this);if(name==='collection')this.legacyPanel(panel.querySelector('#aq-panel-body'));if(changing)panel.scrollTop=0;this.updateDock();}
 updateDock(){for(const b of this.root.querySelectorAll('.aq-dock [data-panel]'))b.setAttribute('aria-pressed',String(b.dataset.panel===this.panelName));}

 residentsPanel(body){
 const art=item=>'<span class="aq-item-art" '+(!this.visitor?'data-drag-resident="'+esc(item.instanceId)+'"':'')+' role="img" aria-label="'+esc(item.name||speciesInfo(item).name)+'">'+aquariumSpecimenArt(item)+'</span>';
 body.innerHTML='<p class="aq-note">'+(this.visitor?'Meet the creatures and keepsakes living here.':'Drag a catch from your tackle box into the water, or select a resident to see their care and family.')+'</p><div class="aq-resident-list">'+this.items.map(item=>{const care=this.state.fish[item.instanceId],g=growthFraction(item,care,this.now());return '<button class="aq-resident" data-inspect="'+esc(item.instanceId)+'">'+art(item)+'<span class="aq-resident-copy"><strong>'+esc(care?.nickname||item.name||speciesInfo(item).name)+'</strong><small>'+esc(item.rarity||(care?speciesInfo(item).rarity:'Artifact'))+(g<1?' · Baby':'')+(care?.mutation?' · '+esc(GENES[care.mutation]?.name)+' gene':'')+'</small>'+(care?'<span class="aq-care-meter"><i style="--care:'+Math.round(care.happiness*100)+'%"></i></span><small>Happiness '+Math.round(care.happiness*100)+'% · Fullness '+Math.round(care.hunger*100)+'%</small>':'<small>A keepsake from the open sea</small>')+'</span></button>';}).join('')+'</div>'+(!this.items.length?'<p class="aq-empty">A peaceful place, waiting for your first resident.</p>':'')+this.state.nests.map(n=>'<div class="aq-nursery"><strong>'+ (n.hollowEgg?'An egg from the Hollow':'A new beginning')+'</strong><p>'+esc(speciesInfo({id:n.speciesId}).name)+' · hatches in '+duration(n.hatchesAt-this.now())+'</p></div>').join('');
 if(!this.visitor){const selected=new Set(this.save.data.aquarium.slottedItemIds.map(String)),available=this.save.getInventory().filter(i=>!selected.has(String(i.instanceId))&&!i.isCrate&&!i.isBottle);body.insertAdjacentHTML('beforeend','<h3>Invite from your tackle box</h3><div class="aq-resident-list aq-available-list">'+available.map(item=>'<article class="aq-resident aq-available">'+art(item)+'<div class="aq-resident-copy"><strong>'+esc(item.name||speciesInfo(item).name)+'</strong><small>Drag into the water to choose a place</small>'+button('Add to aquarium','data-op="assign" data-fish="'+esc(item.instanceId)+'"')+'</div></article>').join('')+'</div>'+(!available.length?'<p class="aq-note">Your next catches and artifacts will appear here.</p>':''));}
 }

 inspect(id){const item=this.items.find(i=>String(i.instanceId)===id);if(!item)return;this.panel('residents',true);this.root.querySelector('#aq-panel').scrollTop=0;const body=this.root.querySelector('#aq-panel-body'),care=this.state.fish[id],g=growthFraction(item,care,this.now()),meta=speciesInfo(item);body.innerHTML=`<div class="aq-inspect-art">${specimenThumbnail(item)||icon('collection')}</div><h3>${esc(care?.nickname||item.name||meta.name)}</h3><p class="aq-note">${esc(meta.name)} · ${esc(item.rarity||'artifact')}</p>${care?`<dl class="aq-facts"><dt>Age</dt><dd>${care.bornAt?`${duration(this.now()-care.bornAt)} · ${g<1?'Baby':'Adult'}`:'Wild adult'}</dd><dt>Size</dt><dd>${Math.round((item.adultSize||item.size||30)*g*10)/10} cm · ${Math.round(g*100)}% grown</dd><dt>Family</dt><dd>Generation ${care.generation||0}<br>${esc(care.parents.map(p=>p.name).join(' & ')||'Born in the open sea')}</dd><dt>Gene</dt><dd>${care.mutation?`${esc(GENES[care.mutation]?.name)} · rare lineage`:'Original colors'}</dd><dt>Happiness</dt><dd>${Math.round(care.happiness*100)}%</dd><dt>Fullness</dt><dd>${Math.round(care.hunger*100)}%</dd><dt>Favorite food</dt><dd>${esc(FOODS[preferredFood(item,care,this.now())].name)}</dd><dt>Breeding</dt><dd>${this.visitor?'In the owner’s care':esc(breedingStatus(this.save.data,this.state,item,this.now()))}</dd></dl>`:''}${!this.visitor?`${care?`<label for="aq-fish-name">A name of their own</label><div class="aq-inline"><input id="aq-fish-name" maxlength="24" value="${esc(care.nickname)}" placeholder="${esc(meta.name)}">${button('Name','id="aq-rename" data-id="'+esc(id)+'"')}</div>`:''}<div class="aq-actions">${button('Move to tackle box',`data-op="remove" data-fish="${esc(id)}"`)}${item.aquariumBorn?button(`Rehome · ${Math.max(2,Math.min(250,Math.floor(meta.baseValue*.005)))} gold`,`data-op="rehome" data-fish="${esc(id)}" ${g<1?'disabled':''}`):''}</div>`:''}`;this.root.querySelector('#aq-panel').scrollTop=0;}
 pantryPanel(body){body.innerHTML='<p class="aq-note">Choose a food, then tap the water to scatter it. Every tap releases a ration. Your fish follow the current to their meal.</p>'+(this.feeding?button('Stop scattering food','id="aq-feed-stop"'):'')+Object.values(FOODS).map(food=>'<article class="aq-food"><img class="aq-food-illustration" src="'+foodPacketPreview(food)+'" alt="'+esc(food.name)+'" width="180" height="160"><div><h3>'+esc(food.name)+'</h3><p>'+esc(food.benefit)+'</p><small>'+this.controller.availableFood(food.id)+' rations in your pantry</small><div class="aq-actions">'+button('Scatter food','data-food-select="'+food.id+'" '+(this.controller.availableFood(food.id)?'':'disabled'))+button('Buy '+food.count+' · '+food.cost+' gold','data-op="buyFood" data-food="'+food.id+'"')+'</div></div></article>').join('');}

 shopPanel(body){if(this.shopKind==='music'){this.musicPanel(body);body.insertAdjacentHTML('afterbegin',`<div class="aq-segments">${button('Decorations','data-shop-kind="decor"')}${button('Backgrounds','data-shop-kind="background"')}</div>`);return;}const bg=this.shopKind==='background',catalog=bg?BACKGROUNDS:DECOR;body.innerHTML=`<div class="aq-segments">${button('Decorations',`data-shop-kind="decor" aria-pressed="${!bg}"`)}${button('Backgrounds',`data-shop-kind="background" aria-pressed="${bg}"`)}${button('Music','data-shop-kind="music"')}</div><label for="aq-realm-filter">Collection</label><select id="aq-realm-filter"><option value="0">All seven realms</option>${Object.entries(REALMS).map(([id,r])=>`<option value="${id}" ${Number(id)===this.realmFilter?'selected':''}>${esc(r.name)}</option>`).join('')}</select><div class="aq-shop-grid">${Object.values(catalog).filter(item=>!this.realmFilter||item.realm===this.realmFilter).map(item=>{const owned=bg?this.state.ownedBackgrounds.includes(item.id):this.state.ownedDecor[item.id]||0,earned=item.source==='earned',locked=!owned&&!(this.save.data.unlockedSeas||[1]).includes(item.realm);return `<article class="aq-shop-card ${locked?'aq-locked':''}">${image(item,bg)}<div><small>${esc(REALMS[item.realm].name)}</small><h3>${esc(item.name)}</h3><p>${esc(earned?item.hint:item.description)}</p>${button(bg&&owned?(this.state.backgroundId===item.id?'Selected':'Use background'):earned?(owned?'Earned':'Awaiting discovery'):locked?`Chart realm ${item.realm}`:`${item.price.toLocaleString()} ${item.currency==='gems'?'Gems':'gold'}${!bg&&owned?` · Own ${owned}`:''}`,`data-op="${bg?'background':'buy'}" data-catalog="${item.id}" ${earned&&!(bg&&owned)||locked||bg&&this.state.backgroundId===item.id?'disabled':''}`)}</div></article>`;}).join('')}</div>`;body.querySelector('select').onchange=e=>{this.realmFilter=Number(e.target.value);this.panel('shop',true);};}
 syncEditor(){this.scene.editorMode=true;this.scene.draft=this.editor.placements;this.scene.selected=this.editor.selected;this.scene.selectedResident=this.editor.selectedResident;for(const[id,p]of Object.entries(this.editor.anchors))this.scene.reposition(id,p.x,p.y);}
 editPanel(body){if(!this.editor)beginAquariumEditing(this);this.syncEditor();const selected=this.editor.placements.find(p=>p.id===this.editor.selected);body.innerHTML=`<p class="aq-note">Drag your keepsakes from storage into the water. Move residents or placed pieces directly. Arrow keys move the selected piece. Stored pieces remain yours.</p><div class="aq-actions">${button('Undo',`data-editor="undo" ${this.editor.past.length?'':'disabled'}`)}${button('Redo',`data-editor="redo" ${this.editor.future.length?'':'disabled'}`)}${button('Done editing','data-editor="done"','aq-primary')}</div><p id="aq-autosave" class="aq-autosave" role="status" aria-live="polite"></p><p>${this.editor.placements.length} / ${TIERS[this.state.tier].decorLimit} pieces placed</p>${selected?`<h3>${esc(DECOR[selected.catalogId].name)}</h3><label for="aq-decor-size">Size</label><input id="aq-decor-size" type="range" min="0.4" max="2.5" step="0.05" value="${selected.scale}"><label for="aq-decor-layer">Layer</label><select id="aq-decor-layer">${['Distant garden','Behind the fish','In front of fish','Foreground'].map((s,i)=>`<option value="${i}" ${selected.layer===i?'selected':''}>${s}</option>`).join('')}</select><div class="aq-actions">${button('Flip','data-editor="flip"')}${button('Store / remove','data-editor="store"')}</div>`:'<p class="aq-note">Select a placed piece in the water or below.</p>'}<details><summary>Placed pieces</summary>${this.editor.placements.map(p=>button(esc(DECOR[p.catalogId]?.name),`data-select-decor="${p.id}"`)).join('')}</details><h3>Your keepsakes</h3><div class="aq-storage-grid">${Object.entries(this.state.ownedDecor).filter(([,count])=>count>0).map(([id,count])=>{const used=this.editor.placements.filter(p=>p.catalogId===id).length,item=DECOR[id];return `<article><div class="aq-storage-art" data-drag-decor="${id}" role="img" aria-label="Drag ${esc(item.name)} into the water">${image(item)}</div><h4>${esc(item.name)}</h4><small>${count-used} in storage · ${used} placed</small>${button('Place',`data-place="${id}" ${used>=count?'disabled':''}`)}</article>`;}).join('')}</div>`;
  updateLayoutStatus(this);body.querySelector('#aq-decor-size')?.addEventListener('input',e=>{if(!this.sliderBefore)this.sliderBefore=structuredClone(this.editor.placements);this.editor.placements=this.editor.placements.map(p=>p.id===selected.id?{...p,scale:Number(e.target.value)}:p);this.syncEditor();});body.querySelector('#aq-decor-size')?.addEventListener('change',()=>{if(this.sliderBefore){const next=this.editor.placements;this.editor.placements=this.sliderBefore;this.sliderBefore=null;this.editor.commit(next);this.panel('edit',true);}});body.querySelector('#aq-decor-layer')?.addEventListener('change',e=>{this.editor.change(selected.id,{layer:Number(e.target.value)});this.syncEditor();this.panel('edit',true);});}
 collectionPanel(body){const s=this.state.stats;body.innerHTML=`<div class="aq-prestige"><strong>${sanctuaryPrestige(this.save.data,this.state)}</strong><span>Sanctuary prestige<br><small>Species, rarity, genes, collections & expansions</small></span></div><h3>Gifts in the water</h3><p class="aq-note">Click glowing gifts in the tank, or collect them here. Healthy adult legendary, mythic, and god-tier residents leave rare Gem gifts over time between discoveries.</p>${accountManager.isGuest()?'<p class="aq-note">Sign in for server-verified rare Gem discoveries from legendary residents.</p>':''}<div class="aq-actions">${this.state.rewards.map(r=>button(`Luminous Gem · ${r.amount}`,`data-op="collect" data-reward="${r.id}"`)).join('')||'<small>The water is quiet. Future gifts wait here until collected.</small>'}</div><h3>Living colors · ${this.state.discoveredGenes.length} / 6</h3><div class="aq-genes">${Object.values(GENES).map(g=>`<div class="${this.state.discoveredGenes.includes(g.id)?'':'aq-undiscovered'}" style="--gene:${g.color}"><i></i><span>${this.state.discoveredGenes.includes(g.id)?esc(g.name):'Unknown lineage'}</span></div>`).join('')}</div><h3>Realm collections</h3>${Object.entries(REALMS).map(([realm,r])=>{const all=Object.values(DECOR).filter(d=>d.realm===Number(realm)),owned=all.filter(d=>this.state.ownedDecor[d.id]).length;return `<div class="aq-progress"><span>${esc(r.name)}</span><small>${owned} / ${all.length}</small><progress max="${all.length}" value="${owned}"></progress></div>`;}).join('')}<h3>Small beginnings</h3><p>${s.born} babies welcomed · ${s.raised} raised to adulthood<br>${s.visitors||0} captain visits · ${s.likes||0} likes<br>${s.collectedGems} Gems collected</p><h3>Earned mementos</h3>${Object.values(DECOR).filter(d=>d.source==='earned').map(d=>`<div class="aq-milestone ${this.state.ownedDecor[d.id]?'':'aq-undiscovered'}">${image(d)}<span><strong>${esc(d.name)}</strong><small>${this.state.ownedDecor[d.id]?'Earned · waiting in decoration storage':esc(d.hint)}</small></span></div>`).join('')}`;}
 restoreListeningRoom(){
  window.addEventListener('pagehide',()=>{
   if(this.volumeTimer){clearTimeout(this.volumeTimer);this.volumeTimer=null;this.saveListeningRoom();}
  },{signal:this.abort.signal});
  this.oceanAudio={volume:soundManager.musicVolume,muted:soundManager.isMuted};
  const prefs=this.save.data.settings?.aquariumAudio;
  if(!prefs)return;
  if(Number.isFinite(prefs.volume))soundManager.setMusicVolume(prefs.volume);
  if(typeof prefs.muted==='boolean')soundManager.setMuted(prefs.muted);
 }
 saveListeningRoom(){
  const {musicVolume:volume,isMuted:muted}=soundManager;
  // The selected track and its ownership stay in the authoritative sanctuary.
  if(this.controller.key!==this.save.getActiveStorageKey())return;
  this.save.data.settings.aquariumAudio={volume,muted};
  this.save.save();
  // A server action already in flight can replace the save with its earlier snapshot.
  if(this.controller.busy){
   const update=this.audioUpdate=(this.audioUpdate||0)+1;
   this.controller.actions.then(()=>{
    if(update!==this.audioUpdate||this.controller.key!==this.save.getActiveStorageKey())return;
    const stored=this.save.data.settings.aquariumAudio;
    if(stored?.volume===volume&&stored?.muted===muted)return;
    this.save.data.settings.aquariumAudio={volume,muted};
    this.save.save();
   });
  }
 }
 musicPanel(body){const selected=this.state.musicId||'quiet_current',owned=this.state.ownedMusic||['quiet_current'];body.innerHTML='<div class="aq-music-intro"><span class="aq-eyebrow">THE UNDERWATER LISTENING ROOM</span><p>A little music, a little water. Choose a soundtrack for your sanctuary.</p><label for="aq-music-volume">Music volume</label><input id="aq-music-volume" type="range" min="0" max="100" value="'+Math.round(soundManager.musicVolume*100)+'">'+button(soundManager.isMuted?'Unmute sound':'Mute sound','id="aq-music-mute"')+'</div><div class="aq-music-list">'+Object.values(MUSIC).filter(track=>!this.visitor||track.id===selected).map((track,i)=>'<article class="aq-music-card"><div class="aq-record-art" style="--record:'+track.color+';--rotation:'+i*37+'deg"><i></i><b>'+icon('music')+'</b></div><div><small>'+(selected===track.id?'NOW PLAYING':owned.includes(track.id)?'IN YOUR COLLECTION':track.price+' Gems')+'</small><h3>'+esc(track.name)+'</h3><p>'+esc(track.description)+'</p>'+(!this.visitor?button(selected===track.id?'Playing':owned.includes(track.id)?'Play soundtrack':'Unlock & play · '+track.price+' Gems','data-op="music" data-catalog="'+track.id+'" '+(selected===track.id?'disabled':'')):'<small>Selected by this captain</small>')+'</div></article>').join('')+'</div>';body.querySelector('#aq-music-volume').oninput=e=>{soundManager.setMusicVolume(Number(e.target.value)/100);clearTimeout(this.volumeTimer);this.volumeTimer=setTimeout(()=>{this.volumeTimer=null;this.saveListeningRoom();},150);};body.querySelector('#aq-music-volume').onchange=()=>{clearTimeout(this.volumeTimer);this.volumeTimer=null;this.saveListeningRoom();};body.querySelector('#aq-music-mute').onclick=()=>{soundManager.toggleMute();this.saveListeningRoom();this.panel('music',true);};}
 updateFeedIndicator(){const el=this.root?.querySelector('#aq-feed-indicator');if(!el)return;el.hidden=!this.feeding;if(this.feeding){const food=FOODS[this.selectedFood];el.innerHTML='<img src="'+foodPacketPreview(food)+'" width="48" height="44" alt=""><span><strong>'+esc(food.name)+'</strong><small>'+this.controller.availableFood(food.id)+' rations · tap the water</small></span>'+button('Done','id="aq-feed-stop"');}}
 async dropIntoWater(info,point){if(this.visitor)return;if(info.kind==='decor'){if(!this.editor)this.panel('edit',true);const used=this.editor.placements.filter(p=>p.catalogId===info.id).length;if(used>=(this.state.ownedDecor[info.id]||0)){this.message('Every copy is already in your garden.');return;}if(this.editor.placements.length>=TIERS[this.state.tier].decorLimit){this.message('Expand your sanctuary for more garden space.');return;}this.editor.add(info.id,point);this.syncEditor();this.panel('edit',true);return;}if(info.kind==='resident'){const item=this.save.getInventory().find(i=>String(i.instanceId)===info.id),living=this.items.some(i=>String(i.instanceId)===info.id);if(living){if(!this.editor)this.panel('edit',true);this.editor.moveResident(info.id,point);this.syncEditor();this.panel('edit',true);}else if(item){const result=await this.act({op:'assign',instanceId:info.id,position:point},'A new resident, right where you imagined.');if(result){this.scene.sync();this.scene.reposition(info.id,point.x,point.y);this.panel('residents',true);}}}}

 legacyPanel(body){if(!this.state.comfort||!this.state.legacyStyles?.some(s=>!['substrate:sand','lighting:daylight','bubbles:normal'].includes(s)))return;body.insertAdjacentHTML('beforeend','<details class="aq-legacy"><summary>Your original aquarium looks</summary><p class="aq-note">Your earlier lighting and floor purchases remain yours.</p>'+Object.entries(this.state.comfort).map(([key,current])=>'<label for="aq-legacy-'+key+'">'+key[0].toUpperCase()+key.slice(1)+'</label><select id="aq-legacy-'+key+'" data-legacy-style="'+key+'">'+this.state.legacyStyles.filter(s=>s.startsWith(key+':')).map(s=>{const value=s.split(':')[1];return '<option value="'+value+'" '+(value===current?'selected':'')+'>'+value[0].toUpperCase()+value.slice(1)+'</option>';}).join('')+'</select>').join('')+'</details>');body.querySelectorAll('[data-legacy-style]').forEach(select=>select.onchange=()=>this.act({op:'legacyStyle',key:select.dataset.legacyStyle,value:select.value},'Your original aquarium look is restored.'));}
 upgradePanel(body){const current=TIERS[this.state.tier],next=TIERS[this.state.tier+1],curCap=tipJarCapacity(this.state.tier),nextCap=next?tipJarCapacity(next.tier):curCap;body.innerHTML=`<div class="aq-tier-art">${icon('upgrade')}<span>${this.state.tier} / 6</span></div><h3>${esc(current.name)}</h3><p>${current.capacity} resident places · ${current.decorLimit} decoration spaces · Tip Jar holds up to ${curCap.toLocaleString()} gold</p>${next?`<h3>Next: ${esc(next.name)}</h3><p>${next.capacity} resident places · ${next.decorLimit} decoration spaces · Tip Jar holds up to ${nextCap.toLocaleString()} gold<br>Physically expands your tank size, raises your Tip Jar limit (up to 50,000 gold at max level), and enriches borders and scenery. Every resident and keepsake adapts seamlessly.</p><p class="aq-note">Angler level ${next.reqLevel} · ${next.cost.toLocaleString()} gold</p>${button(this.state.tier?'Expand your sanctuary':'Build your first refuge',`data-op="upgrade" ${(this.save.data.level||0)<next.reqLevel?'disabled':''}`,'aq-primary')}`:'<p>Your aquarium is fully expanded to its grandest size with a 50,000 gold Tip Jar limit.</p>'}`;}
 socialPanel(body){const e=this.exhibit,tips=this.visitor?(e?.tipCount??this.state.stats?.tips??0):(this.state.stats?.tips||0);body.innerHTML=`${this.visitor?profilePreviewMarkup(e.premiumAppearance?.profile,e.premiumAppearance?.title,e.username,{},null,e.premiumAppearance?.borderStyle):captainCosmeticsMarkup(this.save,accountManager.getCurrentUser()||'Guest captain')}${this.visitor?`<p>${esc(e.username)} · ${e.visitors??this.state.stats.visitors??0} visits · ${e.likes??this.state.stats.likes??0} likes · ${tips} gold tipped</p><div class="aq-actions">${button(e.liked?'Liked':'Leave a like',`data-social="like" ${!e.signedIn||e.isOwn||e.liked?'disabled':''}`)}${button('Offer a little food',`data-social="visitorFeed" ${!e.signedIn||e.isOwn||e.canFeed===false?'disabled':''}`)}${button(`Tip 1 gold · Gift 1 Gem (${e.remaining||0} left)`,`data-social="tip" ${!e.canTip||!e.remaining?'disabled':''}`)}</div><p class="aq-note">Food: once per host and three hosts per UTC day. Tips: three total per UTC day. Sign in to leave a like, food or tip.</p>${button('Refresh this aquarium','data-social="refresh"')}`:`<p class="aq-note">Visitors see your saved garden, residents and growing families.</p><p class="aq-note">Tip Jar: <strong>${tips.toLocaleString()} gold</strong> contributed by visitors.</p>${button('Create aquarium link',`data-social="share" ${accountManager.isGuest()?'disabled':''}`)}${accountManager.isGuest()?'<p class="aq-note">Sign in to share across devices.</p>':''}<div id="aq-link-box"></div>`}<h3>Follow another current</h3><label for="aq-host-input">Captain username or aquarium link</label>${captainPickerMarkup()}<div class="aq-actions">${button('Visit aquarium','id="aq-visit-go"')}${this.visitor?button('My aquarium','data-social="home"'):''}</div>`;}
 async social(action,b){b.disabled=true;try{
  if(action==='refresh'){openSanctuary(this.ui,{host:this.host});return;}if(action==='home'){openSanctuary(this.ui);return;}
  if(action==='share'){await this.controller.act({op:'advance'});const result=await aquariumAction({action:'publish',revision:accountManager.cloudSession.revision});const url=new URL(location.href);url.search='';url.searchParams.set('aquarium',result.host);this.root.querySelector('#aq-link-box').innerHTML=`<label for="aq-share-link">Your aquarium link</label><input id="aq-share-link" readonly value="${esc(url.href)}">${button('Copy link','id="aq-copy-link"')}`;this.message('Your aquarium link is ready to copy.','success','Link created');}
  else if(action==='tip'){
   this.save.save();await accountManager.syncCloudSave();const session=accountManager.cloudSession;if(!session||session.busy||session.snapshot!==localStorage.getItem(this.save.getActiveStorageKey()))throw Error('Finish syncing your captain before tipping.');session.busy=true;
   const key=`${this.save.getActiveStorageKey()}_sanctuary_tip_${this.host}`;try{let pending=JSON.parse(localStorage.getItem(key)||'null');pending ||= {host:this.host,requestId:crypto.randomUUID()};localStorage.setItem(key,JSON.stringify(pending));const result=await aquariumAction({action:'tip',...pending});acceptServerSave(this.save,session,result);this.exhibit.remaining=result.remaining;if(Number.isFinite(result.tipCount))this.exhibit.tipCount=result.tipCount;else if(!result.duplicate)this.exhibit.tipCount=(this.exhibit.tipCount||0)+1;localStorage.removeItem(key);this.message('The host received 1 Gem. Thank you for visiting.','success','Gift sent');this.refresh();if(this.panelName==='social')this.panel('social',true);}catch(error){if(['functions/failed-precondition','functions/resource-exhausted','functions/not-found','functions/invalid-argument'].includes(error.code))localStorage.removeItem(key);throw error;}finally{session.busy=false;}
  }else{const result=await aquariumAction({action,host:this.host});Object.assign(this.exhibit,result);Object.assign(this.state.stats,{visitors:result.visitors,likes:result.likes});if(action==='like')this.message('Your like has been added to this aquarium.','success','Like sent');if(action==='visitorFeed'){const tank=this.scene.tankRect();this.scene.releaseFood(tank.x+tank.w*.5,tank.y+tank.h*.3);this.message('A little kindness for this captain’s fish.','success','Fish fed');}if(this.panelName==='social')this.panel('social',true);this.refresh();}
 }catch(error){this.message(error.message);}finally{b.disabled=false;}}
 bindCanvas(){const canvas=this.scene.canvas;canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;this.hoverPoint=this.scene.point(e);const reward=(!this.visitor&&!this.editor&&!this.drag&&!this.photoActive)?this.scene.rewardAt(this.hoverPoint):null;this.scene.hoveredRewardId=reward?.id||null;this.root.classList.toggle('aq-hover-gem',!!reward);},{signal:this.abort.signal});canvas.addEventListener('pointerleave',()=>{this.hoverPoint=null;this.scene.hoveredRewardId=null;this.root.classList.remove('aq-hover-gem');this.nameplate.hide();},{signal:this.abort.signal});
  canvas.addEventListener('pointerdown',e=>{if(this.photoActive||this.leaving||e.button>0)return;const p=this.scene.point(e),tank=this.scene.tankRect();if(!this.visitor&&!this.editor&&this.scene.isPointInTank(p))this.scene.water.splash(p.x-tank.x,p.y-tank.y);
   if(this.editor){const hit=this.scene.decorAt(p,this.editor.placements);
    if(hit){this.editor.selected=hit.id;this.editor.selectedResident=null;this.drag={kind:'decor',id:hit.id,start:p,before:this.editor.snapshot(),x:hit.x,y:hit.y};}
    else{const resident=this.scene.residentAt(p);if(resident){const norm=this.scene.toTankNorm(resident.x,resident.y);this.editor.selectedResident=resident.id;this.editor.selected=null;this.drag={kind:'resident',id:resident.id,start:p,before:this.editor.snapshot(),x:norm.x,y:norm.y};}}
    if(this.drag){canvas.setPointerCapture(e.pointerId);this.syncEditor();this.panel('edit',true);}return;
   }
   if(!this.visitor){const reward=this.scene.rewardAt(p);if(reward){
     if(reward.kind==='gem'&&!this.scene.reduced)this.scene.crystalPulse={x:reward.x,y:reward.y,start:performance.now()};
     this.act({op:'collect',rewardId:reward.id},'A little gift from your fish.').then(r=>{if(r?.collected){this.scene.flash(p.x,p.y);soundManager.playCoin();}});return;}
    if(this.feeding){if(!this.controller.availableFood(this.selectedFood)){this.message('Your pantry is empty. Choose another food or buy more rations.');return;}const fishIds=this.scene.nearest(p,6).map(a=>a.id);if(!fishIds.length){this.message('Invite a fish before scattering food.');return;}const meal=this.controller.queueFeed(this.selectedFood,fishIds);this.scene.releaseFood(p.x,p.y,this.selectedFood);this.updateFeedIndicator();if(performance.now()-(this._lastScatterSound||0)>110){soundManager.playButtonClick();this._lastScatterSound=performance.now();}meal.catch(error=>this.message(error.message)).finally(()=>this.updateFeedIndicator());return;}}
   const resident=this.scene.residentAt(p);if(resident)this.inspect(resident.id);else{const d=this.scene.interact(p);if(d)this.message(d.name);}
  });
  canvas.addEventListener('pointermove',e=>{if(!this.drag)return;const p=this.scene.point(e),d=this.drag,tank=this.scene.tankRect(),x=Math.max(.04,Math.min(.96,d.x+(p.x-d.start.x)/Math.max(1,tank.w))),y=Math.max(.16,Math.min(.94,d.y+(p.y-d.start.y)/Math.max(1,tank.h)));if(d.kind==='resident')this.editor.anchors={...this.editor.anchors,[d.id]:{x,y}};else this.editor.placements=this.editor.placements.map(item=>item.id===d.id?{...item,x,y}:item);this.syncEditor();});
  const finish=()=>{if(!this.drag)return;const next=this.editor.snapshot();this.editor.restore(this.drag.before);this.editor.commit(next.placements,next.anchors);this.drag=null;this.syncEditor();this.panel('edit',true);};canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);
 }

 key(e){if(e.defaultPrevented)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(this.fullscreen.active()||this.fullscreen.recentlyExited()){void this.fullscreen.exit();return;}if(this.photoActive)this.photo(false);else if(this.editor)void finishAquariumEditing(this);else if(this.panelName){this.panelName=null;this.root.querySelector('#aq-panel').hidden=true;}else this.close();}
  if(this.editor&&this.editor.selected&&!['INPUT','SELECT'].includes(e.target.tagName)){const p=this.editor.placements.find(p=>p.id===this.editor.selected),steps={ArrowLeft:[-.01,0],ArrowRight:[.01,0],ArrowUp:[0,-.01],ArrowDown:[0,.01]};if(p&&steps[e.key]){e.preventDefault();const [x,y]=steps[e.key];this.editor.change(p.id,{x:Math.max(.02,Math.min(.98,p.x+x)),y:Math.max(.12,Math.min(.97,p.y+y))});this.syncEditor();}}
  if(e.key==='Tab'){const nodes=[...this.root.querySelectorAll('button:not(:disabled),input,select,canvas[tabindex]')].filter(n=>n.tabIndex>=0&&n.getClientRects().length);if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus();}}
 }
 photo(active){if(this.editor){void finishAquariumEditing(this).then(ok=>{if(ok)this.photo(active);});return;}this.photoActive=active;this.root.classList.toggle('aq-photo-mode',active);this.root.querySelector('.aq-photo-controls').hidden=!active;this.syncFrameInsets();if(active)this.root.querySelector('#aq-photo-back').focus();}
 download(){this.scene.draw(performance.now()/1000);this.scene.canvas.toBlob(blob=>{if(!blob){this.message('The photograph could not be saved.');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='starlight-sanctuary.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png');}
 async close(force=false,keepAudio=false){if(this.editor&&!force&&!await finishAquariumEditing(this))return;if(force){this.dispose(keepAudio);return;}if(this.leaving)return;this.leaving=true;await this.fullscreen.exit();this.root.classList.add('aq-leaving');this.message('Saving your quiet corner…');if(!this.preparing)await this.controller.settled();if(!this.root.isConnected)return;playSeaTransition(this.save.data.currentSea||1,()=>this.dispose());}
 dispose(keepAudio=false){if(this.volumeTimer){clearTimeout(this.volumeTimer);this.volumeTimer=null;this.saveListeningRoom();}this.lifeNotices?.destroy();if(!this.root.isConnected)return;void this.fullscreen?.exit();this.abort.abort();clearTimeout(this.messageTimer);clearInterval(this.tipJarTimer);clearTimeout(this._tipJarAnimTimer);this.unsubscribe?.();this.dragController?.destroy();void this.layoutSaver?.flush();this.nameplate?.destroy();this.controller.close();this.scene?.destroy();soundManager.stopSanctuaryAmbient?.();if(!keepAudio){
   if(this.oceanAudio){
    soundManager.setMusicVolume(this.oceanAudio.volume);
    soundManager.setMuted(this.oceanAudio.muted);
   }
   soundManager.stopSanctuaryMusic?.();
  }this.root.remove();for(const[el,inert]of this.blocked)el.inert=inert;if(this.ui.sanctuaryPage===this){this.ui.aquariumEntering=false;this.ui.aquariumOpen=false;this.ui.activeModal=this.oldModal||null;this.ui.sanctuaryPage=null;if(this.ui.sanctuaryNavigation===this.navigationJob)this.ui.sanctuaryNavigation=null;if(this.oldModal)document.getElementById('modal-overlay').className='modal-overlay-visible';if(this.returnFocus?.isConnected)this.returnFocus.focus();}}
}
