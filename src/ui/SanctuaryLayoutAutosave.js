// One writer at a time; later edits coalesce while the server acknowledges a layout.
export class SanctuaryLayoutAutosave{
 constructor(write,{onStatus=()=>{},storage=globalThis.localStorage,key,delay=300}={}){this.write=write;this.onStatus=onStatus;this.storage=storage;this.key=key;this.delay=delay;this.pending=null;this.version=0;this.status='saved';}
 statusChanged(status,error){this.status=status;this.error=error;this.onStatus(status,error);}
 queue(snapshot){this.pending=structuredClone(snapshot);this.version++;if(this.key)try{this.storage.setItem(this.key,JSON.stringify(this.pending));}catch{}this.statusChanged('saving');clearTimeout(this.timer);this.timer=setTimeout(()=>void this.flush(),this.delay);}
 async flush(){clearTimeout(this.timer);if(this.flight){await this.flight;if(this.status==='error')return false;if(this.pending)return this.flush();return true;}
  this.flight=(async()=>{while(this.pending){const snapshot=this.pending,version=this.version;this.pending=null;this.statusChanged('saving');try{await this.write(snapshot);}catch(error){this.pending ||= snapshot;this.statusChanged('error',error);return false;}if(this.version===version&&this.key)try{this.storage.removeItem(this.key);}catch{} }this.statusChanged('saved');return true;})();
  try{return await this.flight;}finally{this.flight=null;if(!this.pending)clearTimeout(this.timer);}
 }
}
