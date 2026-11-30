// Birth/adulthood events come from the authoritative aquarium state. Local
// acknowledgement avoids repeating the same celebration on every sync or visit.
export class SanctuaryLifeNotices {
 constructor(root,key){
  this.key=key+'_aquarium_life_seen';this.queue=[];this.known=new Set();
  try{this.seen=new Set(JSON.parse(localStorage.getItem(this.key)||'[]'));}catch{this.seen=new Set();}
  this.root=document.createElement('aside');this.root.className='aq-life-notices';this.root.setAttribute('aria-live','polite');this.root.setAttribute('aria-label','Aquarium milestones');root.append(this.root);
 }
 update(events=[]){for(const e of events)if(!this.seen.has(e.id)&&!this.known.has(e.id)){this.known.add(e.id);this.queue.push(e);}this.next();}
 next(){
  if(this.active||!this.root.isConnected||!this.queue.length)return;
  const e=this.queue.shift();this.active=e;this.seen.add(e.id);
  try{localStorage.setItem(this.key,JSON.stringify([...this.seen].slice(-160)));}catch{}
  const card=document.createElement('div');card.className='aq-life-notice';
  const art=document.createElement('span');art.className='aq-life-art';art.innerHTML='<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M9 26Q15 12 31 20l6-5v17l-6-5Q17 36 9 26Z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="27" cy="23" r="1.5" fill="currentColor"/><path d="m12 8 1.5 4.5L18 14l-4.5 1.5L12 20l-1.5-4.5L6 14l4.5-1.5Z" fill="currentColor"/></svg>';
  const text=document.createElement('div'),title=document.createElement('strong'),body=document.createElement('span');title.textContent=e.kind==='birth'?'A little one is born':'All grown up';body.textContent=e.name+(e.kind==='birth'?' has hatched in your aquarium.':' is now an adult.')+(e.mutation?' A rare '+e.mutation+' lineage.':'');text.append(title,body);
  const dismiss=document.createElement('button');dismiss.type='button';dismiss.dataset.lifeDismiss='';dismiss.setAttribute('aria-label','Dismiss aquarium milestone');dismiss.textContent='×';dismiss.onclick=()=>this.dismiss();card.append(art,text,dismiss);this.root.append(card);this.timer=setTimeout(()=>this.dismiss(),7000);
 }
 dismiss(){clearTimeout(this.timer);this.root.replaceChildren();this.active=null;this.next();}
 destroy(){clearTimeout(this.timer);this.root.remove();}
}
