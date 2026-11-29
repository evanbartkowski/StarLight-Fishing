import { createSanctuary, advanceSanctuary, applySanctuaryAction, ownerSanctuaryView, sanctuaryResidents, sanctuaryTier, unlockSanctuaryMilestones } from '../../functions/shared/SanctuaryModel.js';
import { accountManager } from './AccountManager.js';
import { aquariumAction, serverOffset } from './SocialFirebase.js';
import { acceptServerSave } from './PremiumPurchases.js';

// IndexedDB transactions are a cross-tab fallback for browsers without Web Locks.
async function serialized(key, callback) {
 if(navigator.locks)return navigator.locks.request(`sanctuary:${key}`,callback);
 const db=await new Promise((resolve,reject)=>{const req=indexedDB.open('starlight-sanctuary-lock',1);req.onupgradeneeded=()=>req.result.createObjectStore('locks');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
 try{return await new Promise((resolve,reject)=>{const tx=db.transaction('locks','readwrite'),req=tx.objectStore('locks').get(key);let result;req.onsuccess=()=>{try{result=callback();if(result?.then)throw Error('Use a synchronous guest transaction.');tx.objectStore('locks').put(Date.now(),key);}catch(error){tx.abort();reject(error);}};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);});}finally{db.close();}
}
export class SanctuaryController {
 constructor(save){this.save=save;this.state=null;this.busy=false;this.listeners=new Set();this.anchor=Date.now();this.clock=performance.now();this.key=save.getActiveStorageKey();}
 now(){return this.anchor+performance.now()-this.clock;}
 get residents(){return sanctuaryResidents(this.save.data,this.state);}
 get tier(){return sanctuaryTier(this.state);}
 subscribe(fn){this.listeners.add(fn);return()=>this.listeners.delete(fn);}
 emit(){for(const fn of this.listeners)fn(this);}
 async open(){if(accountManager.isGuest()){let timer;try{const offset=await Promise.race([serverOffset(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Offline clock')),1200);})]);this.anchor=Date.now()+offset;this.clock=performance.now();this.trustedClock=true;}catch{}finally{clearTimeout(timer);}}await this.act({op:'get'});if(this.closed)return this;this.onStorage=e=>{if(e.key===this.key&&!this.busy){try{this.save.data=JSON.parse(e.newValue);this.state=createSanctuary(this.save.data,this.now());this.emit();}catch{}}};this.onVisibility=()=>{if(!document.hidden&&!this.busy)this.act({op:'advance'}).catch(()=>{});};window.addEventListener('storage',this.onStorage);document.addEventListener('visibilitychange',this.onVisibility);return this;}
 close(){this.closed=true;clearTimeout(this.deadline);window.removeEventListener('storage',this.onStorage);document.removeEventListener('visibilitychange',this.onVisibility);this.listeners.clear();}
 schedule(){clearTimeout(this.deadline);if(this.closed||document.hidden)return;const now=this.now();const next=Math.min(now+600000,...this.state.nests.map(n=>n.hatchesAt));this.deadline=setTimeout(()=>this.act({op:'advance'}).catch(()=>{}),Math.max(1000,next-now+50));}
 async act(input){
  if(!accountManager.isGuest()&&!navigator.onLine)throw Error('Reconnect to change this captain’s aquarium. Your saved sanctuary is safe.');
  if(this.busy)throw Error('Let the current aquarium change finish.');if(this.key!==this.save.getActiveStorageKey())throw Error('Your captain changed. Reopen the aquarium.');this.busy=true;
  try{
   if(accountManager.isGuest()){
    await serialized(this.key,()=>{
     const data=JSON.parse(localStorage.getItem(this.key)||JSON.stringify(this.save.data)),now=Math.max(this.now(),data.aquarium?.sanctuary?.lastAt||0);
     const state=createSanctuary(data,now);
     if(this.rewardOrigin===undefined){this.rewardOrigin=state.lastRewardAt;this.rewardTick=performance.now();}
     // Offline guests advance a monotonic session clock for rewards. Changing
     // the wall clock or refreshing cannot manufacture elapsed reward epochs.
     advanceSanctuary(data,state,now,{allowGems:false,rewardNow:this.trustedClock?now:this.rewardOrigin+performance.now()-this.rewardTick});
     this.lastResult=applySanctuaryAction(data,state,input,now,{allowGems:false,inventoryCapacity:this.save.getInventoryCapacity()});
     unlockSanctuaryMilestones(data,state);
     state.revision++;data.aquarium.sanctuary=ownerSanctuaryView(state);data.aquarium.bankedVisitorTips=0;this.save.data=data;this.save.checkAchievements?.();localStorage.setItem(this.key,JSON.stringify(data));this.state=state;this.anchor=now;this.clock=performance.now();
    });
   }else{
    this.save.save();await accountManager.syncCloudSave();const session=accountManager.cloudSession;
    if(!session||session.busy||session.snapshot!==localStorage.getItem(this.key))throw Error('Reconnect and finish syncing your captain to change this aquarium.');
    session.busy=true;
    const pendingKey=`${this.key}_sanctuary_pending`;
    try{
     const previous=JSON.parse(localStorage.getItem(pendingKey)||'null'),pending=previous||{...input,requestId:crypto.randomUUID()};localStorage.setItem(pendingKey,JSON.stringify(pending));
     const result=await aquariumAction({action:'sanctuary',...pending,revision:session.revision});acceptServerSave(this.save,session,result);if(this.save.gemShop)this.save.gemShop.balance=result.gems;
     this.state=result.sanctuary;this.lastResult=result;this.anchor=result.serverNow;this.clock=performance.now();localStorage.removeItem(pendingKey);
     if(previous&&JSON.stringify([previous.op,previous.catalogId,previous.rewardId])!==JSON.stringify([input.op,input.catalogId,input.rewardId]))throw Error('Your previous change was recovered. Choose the next change again.');
    }catch(error){if(['functions/failed-precondition','functions/invalid-argument','functions/aborted','functions/resource-exhausted'].includes(error.code))localStorage.removeItem(pendingKey);throw error;}finally{session.busy=false;}
   }
   if(!accountManager.isGuest()){this.save.checkAchievements?.();this.save.save();}this.emit();this.schedule();return this.lastResult;
  }finally{this.busy=false;}
 }
}
