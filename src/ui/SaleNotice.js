import {activeShopEvent,claimSaleNotice} from '../../functions/shared/ShopEvents.js';
export function showSaleNotice(ui){
 const save=ui.saveSystem,key=save.getActiveStorageKey();
 ui._saleNoticePending=key;
 if(ui._launchingGame||ui.introPlaying||ui.realmCinematicPlaying||ui.activeModal||ui.aquariumOpen||Object.values(save.data.realmMastery||{}).some(record=>record.pending))return;
 const event=activeShopEvent(save.gemShop?.serverTime?.()||Date.now());
 let storage;try{storage=sessionStorage;}catch{}
 ui._saleNoticePending=null;if(!claimSaleNotice(event,key,storage))return;
 ui._saleNoticeCleanup?.();const note=document.createElement('button');note.type='button';note.className='sale-login-notice';note.setAttribute('aria-label',`${event.name}. Open the Gem Shop.`);
 const name=document.createElement('strong');name.textContent=event.name;const detail=document.createElement('span');detail.textContent=`Up to ${event.maxDiscount}% off selected collections`;note.append(name,detail);
 const anchor=document.getElementById('hud-coins');if(!anchor)return;document.getElementById('game-hud').append(note);document.documentElement.classList.add('sale-notice-active');
 const position=()=>{const r=anchor.getBoundingClientRect(),width=Math.min(270,innerWidth-24);note.style.width=width+'px';note.style.left=Math.max(12,Math.min(innerWidth-width-12,r.left))+'px';note.style.top=(r.bottom+10)+'px';document.documentElement.style.setProperty('--sale-clearance',(note.getBoundingClientRect().height+19)+'px');};
 let timer;const close=()=>{clearTimeout(timer);window.removeEventListener('resize',position);note.remove();document.documentElement.classList.remove('sale-notice-active');if(ui._saleNoticeCleanup===close)ui._saleNoticeCleanup=null;};ui._saleNoticeCleanup=close;
 note.onclick=()=>{close();if(key===save.getActiveStorageKey())save.gemShop?.open('showcase');};position();window.addEventListener('resize',position);timer=setTimeout(close,8200);
}
