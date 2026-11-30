const hash=text=>{let n=2166136261;for(const c of String(text))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;};
// Individual clocks and a small active-behavior budget keep a full tank calm.
export function fishBehavior(actor,actors,t,w,h,{reduced=false,feeding=false,editing=false}={}){
 const seed=hash(actor.id);actor.nextBehaviorAt??=t+7+(seed%31);
 if(reduced||feeding||editing){actor.behavior=null;actor.nextBehaviorAt=t+12+(seed%25);return{ax:0,ay:0};}
 if(actor.behavior&&t>=actor.behavior.until){actor.behavior=null;actor.nextBehaviorAt=t+24+(hash(seed+':'+actor.behaviorCount)%43);}
 if(!actor.behavior&&t>=actor.nextBehaviorAt){
  const count=actors.filter(a=>a.behavior).length,limit=Math.min(3,Math.max(1,Math.ceil(actors.length/6)));
  if(count>=limit){actor.nextBehaviorAt=t+4+(seed%7);return{ax:0,ay:0};}
  const n=hash(seed+':'+(actor.behaviorCount=(actor.behaviorCount||0)+1)),kinds=['forage','bubble-chase','glide','curious','duet'];
  let kind=kinds[n%kinds.length];const partner=actors.find(a=>a!==actor&&a.fish&&a.item.speciesId===actor.item.speciesId);
  if(kind==='duet'&&!partner)kind='glide';
  actor.behavior={kind,start:t,until:t+4+n%4,seed:n,partner:partner?.id};
 }
 const b=actor.behavior;if(!b)return{ax:0,ay:0};
 const phase=(t-b.start)/(b.until-b.start),edge=b.seed%2?.78:.22;
 let x=actor.x,y=actor.y,force=18;
 if(b.kind==='forage'){x=w*(.2+(b.seed%61)/100);y=h*.79;}
 if(b.kind==='bubble-chase'){x=w*edge+Math.sin(t*1.5+b.seed)*35;y=h*(.68-phase*.43);force=24;}
 if(b.kind==='curious'){x=w*edge;y=h*(.34+(b.seed%22)/100);force=11;}
 if(b.kind==='glide'){x=w*(1-edge);y=h*(.38+Math.sin(phase*Math.PI)*.15);force=27;}
 if(b.kind==='duet'){const p=actors.find(a=>a.id===b.partner);if(p){x=p.x+Math.cos(phase*Math.PI*2)*65;y=p.y+Math.sin(phase*Math.PI*2)*40;}}
 const dx=x-actor.x,dy=y-actor.y,d=Math.max(40,Math.hypot(dx,dy));return{ax:dx/d*force,ay:dy/d*force};
}
