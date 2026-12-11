const hash=text=>{let n=2166136261;for(const c of String(text))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;};
const profiles={
 seahorse:{family:'seahorse',kinds:['rest','inspect','hover'],speed:18,school:0},
 jelly:{family:'jelly',kinds:['pulse','hover','rise'],speed:19,school:.35},
 hunter:{family:'hunter',kinds:['explore','burst','glide'],speed:55,school:.15},
 leviathan:{family:'leviathan',kinds:['glide','explore','rest'],speed:26,school:.1},
 enchanted:{family:'enchanted',kinds:['hover','inspect','glide','play'],speed:28,school:0},
 ray:{family:'ray',kinds:['glide','rest','explore'],speed:33,school:.2},
 bottom:{family:'bottom',kinds:['forage','inspect','rest'],speed:22,school:0},
 turtle:{family:'turtle',kinds:['glide','inspect','rest'],speed:25,school:0},
 octopus:{family:'octopus',kinds:['inspect','forage','rest','explore'],speed:24,school:0},
 school:{family:'school',kinds:['school-pass','play','explore','burst'],speed:39,school:1},
};
export function fishBehaviorProfile(actor){
 if(actor.movementProfile)return actor.movementProfile;
 const identity=[actor.item?.speciesId,actor.fish?.species?.shape,actor.fish?.species?.id].join(' ').toLowerCase();
 const family=/seahorse|sea_horse/.test(identity)?'seahorse':/jelly|medusa/.test(identity)?'jelly':/octopus|squid|cuttle/.test(identity)?'octopus':/ray|manta|skate/.test(identity)?'ray':/turtle|tortoise/.test(identity)?'turtle':/mermaid|siren|nymph|unicorn|phoenix|dragon|kirin/.test(identity)?'enchanted':/whale|leviathan/.test(identity)?'leviathan':/crab|lobster|snail|clam|flounder|sole|goby|catfish|eel/.test(identity)?'bottom':/tuna|shark|marlin|swordfish|barracuda|dolphin/.test(identity)?'hunter':'school';
 return actor.movementProfile=profiles[family];
}
export function fishBehavior(actor,actors,t,w,h,{reduced=false,feeding=false,editing=false,placements=[],night=0}={}){
 const profile=fishBehaviorProfile(actor),seed=hash(actor.id),calm={ax:0,ay:0,speedScale:feeding?1.15:1+night*(profile.family==='jelly'?.12:-.22),maxSpeed:profile.speed,resting:false};actor.nextBehaviorAt??=t+5+seed%18;
 if(reduced||feeding||editing){actor.behavior=null;actor.nextBehaviorAt=t+8+seed%17;return calm;}
 if(actor.behavior&&t>=actor.behavior.until){actor.behavior=null;actor.nextBehaviorAt=t+12+hash(seed+':'+actor.behaviorCount)%25;}
 if(!actor.behavior&&t>=actor.nextBehaviorAt){
  const count=actors.filter(a=>a.behavior).length,limit=Math.min(5,Math.max(2,Math.ceil(actors.length/5)));
  if(count>=limit){actor.nextBehaviorAt=t+3+seed%5;return calm;}
  const n=hash(seed+':'+(actor.behaviorCount=(actor.behaviorCount||0)+1)),partner=actors.find(a=>a!==actor&&a.fish&&a.item.speciesId===actor.item.speciesId),kind=profile.kinds[n%profile.kinds.length];
  const decor=placements.length?placements[n%placements.length]:null;
  actor.behavior={kind,start:t,until:t+(kind==='burst'?2.5:kind==='rest'?9+n%7:5+n%5),seed:n,partner:partner?.id,decorId:decor?.id,decorX:decor?.x,decorY:decor?.y};
 }
 const b=actor.behavior;if(!b)return calm;
 const phase=(t-b.start)/(b.until-b.start),edge=b.seed%2?.78:.22;let x=w*edge,y=h*(.32+(b.seed%32)/100),force=17,speedScale=1;
 if(b.kind==='rest'){x=Number.isFinite(b.decorX)?b.decorX*w:actor.x;y=profile.family==='seahorse'?h*.63:h*.77;force=5;speedScale=.14;}
 else if(b.kind==='hover'){x=actor.x+Math.sin(t*.25+b.seed)*8;y=actor.y+Math.cos(t*.4+b.seed)*5;force=3;speedScale=.22;}
 else if(b.kind==='pulse'||b.kind==='rise'){x=actor.x+Math.sin(t*.3+b.seed)*25;y=h*(.58-phase*.22);force=10+Math.max(0,Math.sin(phase*Math.PI*5))*14;speedScale=.65;}
 else if(b.kind==='forage'){x=Number.isFinite(b.decorX)?b.decorX*w:w*(.2+(b.seed%61)/100);y=h*.77;force=12;speedScale=.65;}
 else if(b.kind==='inspect'){x=Number.isFinite(b.decorX)?b.decorX*w+Math.cos(phase*Math.PI)*35:w*edge;y=Number.isFinite(b.decorY)?Math.max(h*.25,Math.min(h*.73,b.decorY*h-65)):h*.56;force=13;speedScale=.6;}
 else if(b.kind==='glide'){x=w*(1-edge);y=h*(.4+Math.sin(phase*Math.PI)*.18);force=18;speedScale=.85;}
 else if(b.kind==='burst'){x=w*(1-edge);force=22+Math.sin(phase*Math.PI)*36;speedScale=1+Math.sin(phase*Math.PI)*.45;}
 else if(b.kind==='school-pass'){const p=actors.find(a=>a.id===b.partner);if(p){x=p.x-50;y=p.y+Math.sin(t*.35+b.seed)*18;}force=13;}
 else if(b.kind==='play'){const p=actors.find(a=>a.id===b.partner);x=(p?.x||w*.5)+Math.cos(phase*Math.PI*2)*50;y=(p?.y||h*.5)+Math.sin(phase*Math.PI*2)*24;force=21;}
 else if(b.kind==='explore'&&profile.family==='octopus'){x=w*.5+Math.sin(phase*Math.PI*2)*w*.22;y=h*.55+Math.sin(phase*Math.PI*4)*h*.13;}
 const dx=x-actor.x,dy=y-actor.y,d=Math.max(50,Math.hypot(dx,dy));
 return{ax:dx/d*force,ay:dy/d*force,speedScale,maxSpeed:profile.speed,resting:b.kind==='rest'||b.kind==='hover',decorId:b.decorId,nearDecor:!!b.decorId&&d<90};
}
