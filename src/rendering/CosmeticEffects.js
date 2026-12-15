import {COSMETICS} from '../../functions/shared/GemShopCatalog.js';
import {drawCollectionGlyph} from './CollectionArtwork.js';
const TAU=Math.PI*2;
const effect=(id,slot)=>Object.hasOwn(COSMETICS,id)&&COSMETICS[id].slot===slot?COSMETICS[id]:null;
const clamp=p=>Math.max(0,Math.min(1,p));
export function cosmeticEffectIcon(slot,[light,enamel,gold]){
 const frame=`<circle cx="120" cy="76" r="45" fill="none" stroke="${gold}" stroke-width=".6" stroke-dasharray="1 5"/>`;
 if(slot==='catch')return `${frame}<path d="M77 78Q104 42 144 64L166 50L162 88L144 80Q107 105 77 78Z" fill="${enamel}" stroke="${gold}"/><circle cx="91" cy="74" r="2" fill="${light}"/><path d="M67 50L77 40M164 107L174 115M64 97L53 102M138 40L143 30" stroke="${light}"/>`;
 if(slot==='line')return `${frame}<path d="M75 24Q183 50 111 115Q95 127 99 101" fill="none" stroke="${light}" stroke-width="2"/><g fill="${gold}"><circle cx="102" cy="34" r="3"/><circle cx="131" cy="54" r="3"/><circle cx="136" cy="83" r="3"/><circle cx="121" cy="106" r="3"/></g>`;
 if(slot==='transition')return `${frame}<g fill="none" stroke="${gold}"><ellipse cx="120" cy="76" rx="39" ry="52"/><ellipse cx="120" cy="76" rx="53" ry="30" transform="rotate(-25 120 76)"/><path d="M74 120L94 101M146 49L167 29" stroke="${light}"/></g><path d="M115 54L139 76L115 98L123 76Z" fill="${enamel}" stroke="${light}"/>`;
 if(slot==='treasure')return `${frame}<path d="M80 77H161L155 117Q120 130 85 117Z" fill="${enamel}" stroke="${gold}"/><path d="M80 64Q81 17 162 53L160 65Z" fill="${enamel}" stroke="${gold}"/><path d="M97 78V120M144 78V119M121 66V37M110 64L94 47M134 65L152 49" fill="none" stroke="${gold}"/><circle cx="122" cy="96" r="6" fill="${light}"/>`;
 if(slot==='sky')return `${frame}<path d="M45 81Q78 31 122 56T199 48L199 67Q164 110 121 78T45 101Z" fill="${light}" opacity=".35"/><path d="M48 89Q92 45 130 70T195 60M53 102Q98 63 137 83T191 78" fill="none" stroke="${gold}"/><path d="M153 28A17 17 0 1 0 175 47A14 14 0 0 1 153 28Z" fill="${gold}"/>`;
 return null;
}
function star(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.18,y-r*.18,x+r,y);c.quadraticCurveTo(x+r*.18,y+r*.18,x,y+r);c.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y);c.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r);c.fill();}
function glow(c,x,y,r,color,alpha='38'){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+alpha);g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
export function drawCosmeticMoment(c,id,kind,x,y,size,phase){
 const e=effect(id,kind);if(!e||!['catch','treasure'].includes(kind))return false;
 const p=clamp(phase),ease=1-(1-p)**3,[light,enamel,gold]=e.colors,fade=Math.sin(p*Math.PI)**.55;
 c.save();c.translate(x,y);c.globalAlpha=fade;glow(c,0,-size*.2,size*1.65,light);
 c.strokeStyle=gold;c.lineWidth=.8;
 for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,size*.2,size*(.45+ease*.7+i*.15),size*(.13+i*.035),-.15,0,TAU);c.stroke();}
 for(let i=0;i<18;i++){const a=i*TAU/18+p*.35,r=size*(.45+ease*.95)*(1+(i%3)*.08);star(c,Math.cos(a)*r,Math.sin(a)*r*.72-size*.2,(i%3===0?2.8:1.3)*fade,e.colors[i%3]);}
 for(const side of [-1,1])for(let j=0;j<3;j++){
  c.save();c.rotate(side*(.35+j*.3));c.strokeStyle=e.colors[j];c.globalAlpha=fade*.55;c.lineWidth=1.1;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(side*size*(.25+j*.1),-size*ease*.4,side*size*.3,-size*ease*1.15,side*size*(.15+j*.12),-size*ease*1.6);c.stroke();
  if(e.motif==='ember'){c.fillStyle=light;c.beginPath();c.moveTo(side*size*.12,-size*.25);c.quadraticCurveTo(side*size*.6,-size*ease,side*size*.17,-size*ease*1.45);c.quadraticCurveTo(side*size*.45,-size*.7,side*size*.12,-size*.25);c.fill();}c.restore();
 }
 if(kind==='treasure'){
  const s=size*.7;c.save();c.translate(0,size*.04);c.fillStyle=enamel;c.strokeStyle=gold;c.lineWidth=1.2;
  c.beginPath();c.moveTo(-s*.7,0);c.lineTo(s*.7,0);c.lineTo(s*.6,s*.62);c.quadraticCurveTo(0,s*.78,-s*.6,s*.62);c.closePath();c.fill();c.stroke();
  for(const sign of [-1,1]){c.beginPath();c.moveTo(sign*s*.45,0);c.lineTo(sign*s*.4,s*.64);c.stroke();}
  const lift=Math.sin(Math.min(1,p*2.6)*Math.PI/2);c.save();c.translate(0,-s*.58*lift);c.scale(1,1-lift*.55);c.beginPath();c.moveTo(-s*.72,0);c.bezierCurveTo(-s*.72,-s*.65,s*.72,-s*.65,s*.72,0);c.closePath();c.fill();c.stroke();c.restore();
  glow(c,0,-s*.24,s*.9,light,'50');drawCollectionGlyph(c,e.motif,0,s*.25,s*.17,p*3,e.colors);c.restore();
 }else{drawCollectionGlyph(c,e.motif,0,-size*(.4+ease*.35),size*.24,p*4,e.colors);}
 c.restore();return true;
}
export function drawLineParticles(c,id,from,control,to,time=0){
 const e=effect(id,'line');if(!e)return false;c.save();
 const span=Math.hypot(to.x-from.x,to.y-from.y),count=Math.min(22,Math.max(4,Math.ceil(span/50)));
 for(let i=0;i<count;i++){const p=(i/count+time*.025)%1,q=1-p,x=q*q*from.x+2*q*p*control.x+p*p*to.x,y=q*q*from.y+2*q*p*control.y+p*p*to.y;c.globalAlpha=.4+Math.sin(i+time)*.18;star(c,x,y,i%4===0?2:1,e.colors[i%3]);}
 c.restore();return true;
}
export function drawCosmeticSky(c,id,w,h,time=0,night=true){
 const e=effect(id,'sky');if(!e||w<=0||h<=0)return false;c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 const ember=e.collectionId==='ember-overture', moon=e.collectionId==='moonlit-reverie';
 if(moon){
   // A silver ephemeris with inclined orbit and intermittent meteor trains.
   c.save();c.translate(.72*w,.29*h);c.rotate(-.32);
   const r=Math.min(w,h)*.13;
   glow(c,0,0,r*1.9,e.colors[1]);
   c.fillStyle=e.colors[0];c.beginPath();c.arc(0,0,r*.5,0,TAU);c.fill();
   for(let j=1;j<=3;j++){
     c.strokeStyle=e.colors[2]+'70';c.beginPath();c.ellipse(0,0,r*j,r*j*.28,0,0,TAU);c.stroke();
     star(c,r*j*Math.cos(time/j),r*j*.28*Math.sin(time/j),3,e.colors[2]);
   }
   c.restore();
   for(let i=0;i<3;i++){
     const u=((time+i*2.35+.35)%7.05)/1.45;
     if(u>=1||time===0)continue;
     const x=w*(.04+i*.13+u*.63),y=h*(.05+i*.09+u*.53);
     const tailX=x-w*.21,tailY=y-h*.177;
     const trail=c.createLinearGradient(tailX,tailY,x,y);
     trail.addColorStop(0,'#9bbaff00');trail.addColorStop(.65,'#b9dcff9a');trail.addColorStop(1,'#fffde9');
     c.save();c.globalAlpha=Math.sin(u*Math.PI);c.fillStyle=trail;
     c.beginPath();c.moveTo(tailX,tailY);c.lineTo(x,y-1.6);c.lineTo(x,y+1.6);c.fill();
     glow(c,x,y,10,e.colors[0]);star(c,x,y,3.5,'#fff');c.restore();
   }
 }else if(ember){
   for(let j=0;j<32;j++){
     const phase=(time*(.084+j%5*.017)+j*.618)%1;
     const x=w*((j*.383)%1)+Math.sin(phase*8+j)*18,y=h*(1-phase);
     c.save();c.globalAlpha=Math.sin(phase*Math.PI)*.83;c.translate(x,y);c.rotate(Math.sin(phase*6+j));
     c.fillStyle=e.colors[j%3];c.beginPath();c.ellipse(0,0,1.2,j%4?2:6,0,0,TAU);c.fill();c.restore();
   }
 }
 const layers=moon?0:ember?2:night?5:3;
 for(let j=0;j<layers;j++){
  c.beginPath();for(let i=0;i<=48;i++){const x=i/48*w,y=h*(.2+j*.065)+Math.sin(x/w*TAU*.7+time*.12+j*.7)*h*.13;i?c.lineTo(x,y):c.moveTo(x,y);}for(let i=48;i>=0;i--){const x=i/48*w,y=h*(.24+j*.065)+Math.sin(x/w*TAU*.7+time*.12+j*.7+.12)*h*.13;c.lineTo(x,y);}c.closePath();
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,e.colors[0]+'00');g.addColorStop(.35,e.colors[j%3]+(night?'35':'20'));g.addColorStop(.7,e.colors[(j+1)%3]+(night?'28':'18'));g.addColorStop(1,e.colors[0]+'00');c.fillStyle=g;c.fill();
 }
 for(let i=0;i<(night?26:10);i++){const x=(i*197.3+time*(night?1:2))%w,y=h*(.08+((i*37)%69)/100);c.globalAlpha=(night?.45:.25)+Math.sin(time*.5+i)*.15;star(c,x,y,i%7===0?2.6:1.2,e.colors[i%3]);}
 c.restore();return true;
}
export function drawCosmeticPortal(c,id,w,h,phase){
 const e=effect(id,'transition');if(!e)return false;const p=clamp(phase),strength=Math.sin(p*Math.PI);c.save();c.translate(w/2,h/2);c.globalAlpha=strength*.85;const r=Math.min(w,h)*(.3+strength*.15);
 glow(c,0,0,r*1.7,e.colors[1]);
 for(let j=0;j<3;j++){c.save();c.rotate((j%2?-1:1)*p*.6+j*.5);c.strokeStyle=e.colors[j];c.lineWidth=j===0?1.4:.6;c.beginPath();c.ellipse(0,0,r*(1+j*.1),r*(.8+j*.08),0,0,TAU);c.stroke();for(let i=0;i<8;i++){const a=i*TAU/8;star(c,Math.cos(a)*r*(1+j*.1),Math.sin(a)*r*(.8+j*.08),j===0?4:2,e.colors[j]);}c.restore();}
 for(let i=0;i<8;i++){const a=i*TAU/8+p*.14;drawCollectionGlyph(c,e.motif,Math.cos(a)*r,Math.sin(a)*r*.8,Math.min(19,r*.09),p*3,e.colors);}
 c.restore();return true;
}
