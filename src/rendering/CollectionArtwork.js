import {nocturne,volcano,hourglass} from './CelestialLandmarks.js';
import {realmCollectionArtwork} from './RealmCollectionArtwork.js';
import {companionThumbnail} from './EmporiumCompanionArt.js';
import {livingProfileScene} from '../ui/LivingProfileScenes.js';
import {drawSignatureGlyph,drawSignatureVessel,drawSignatureHook,drawSignatureTrail,drawSignatureWater,drawSignatureAquarium,signatureIllustration} from './SignatureArtwork.js';
import { COLLECTION_BY_ID } from '../../functions/shared/CelestialCollections.js';
import { COSMETICS } from '../../functions/shared/GemShopCatalog.js';
import {masterpieceIllustration,drawEmberPhoenix} from './CollectionMasterpieces.js';
const TAU=Math.PI*2;
let artSerial=0;
export const cosmeticCollection=id=>COLLECTION_BY_ID[COSMETICS[id]?.collectionId]||null;
export function drawCollectionGlyph(ctx,motif,x,y,r,t,colors){
 if(motif==='ember'){drawEmberPhoenix(ctx,x,y,r,t,colors);return;}
 if(drawSignatureGlyph(ctx,motif,x,y,r,t,colors))return;
 const[a,b,gold]=colors;ctx.save();ctx.translate(x,y);ctx.scale(r/20,r/20);ctx.strokeStyle=gold;ctx.fillStyle=b;ctx.lineWidth=.8;ctx.lineJoin='round';
 if(motif==='sun'){
  ctx.fillStyle=`${a}66`;ctx.beginPath();ctx.moveTo(0,13);ctx.bezierCurveTo(-31,6,-28,-12,-20,-13);ctx.bezierCurveTo(-20,-26,-8,-25,-6,-19);ctx.bezierCurveTo(-2,-31,7,-26,7,-19);ctx.bezierCurveTo(17,-27,23,-19,21,-13);ctx.bezierCurveTo(32,-10,27,7,0,13);ctx.fill();ctx.stroke();
  ctx.globalAlpha=.65;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(0,12);ctx.quadraticCurveTo(i*3,-5,i*6,-18+Math.abs(i)*2);ctx.stroke();}ctx.globalAlpha=1;
  const pearl=ctx.createRadialGradient(-2,7,0,0,9,7);pearl.addColorStop(0,'#fff7dc');pearl.addColorStop(1,gold);ctx.fillStyle=pearl;ctx.beginPath();ctx.ellipse(0,10,7,5,0,0,TAU);ctx.fill();
  ctx.save();ctx.rotate(Math.sin(t*.2)*.045);for(let i=0;i<7;i++){const angle=Math.PI*1.1+i*Math.PI*.8/6;ctx.beginPath();ctx.moveTo(Math.cos(angle)*27,Math.sin(angle)*27-1);ctx.lineTo(Math.cos(angle)*30,Math.sin(angle)*30-1);ctx.stroke();}ctx.restore();
 }else if(['bloom','frost','glass'].includes(motif)){
  const n=motif==='frost'?6:motif==='glass'?4:8;
  for(let i=0;i<n;i++){ctx.save();ctx.rotate(i*TAU/n+(motif==='sun'?t*.035:Math.sin(t*.3)*.08));ctx.beginPath();ctx.moveTo(0,-3);ctx.bezierCurveTo(-7,-10,-7,-16,0,-20);ctx.bezierCurveTo(7,-16,7,-10,0,-3);ctx.fillStyle=i%2?a:b;ctx.globalAlpha=.7+Math.sin(t*.8+i)*.08;ctx.fill();ctx.globalAlpha=1;ctx.stroke();if(motif==='frost'){ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(0,-20);ctx.moveTo(-4,-12);ctx.lineTo(0,-15);ctx.lineTo(4,-12);ctx.stroke();}ctx.restore();}
  ctx.fillStyle=gold;ctx.beginPath();ctx.arc(0,0,3,0,TAU);ctx.fill();
 }else if(motif==='medusa'){
  const bell=ctx.createRadialGradient(0,-5,1,0,-10,20);bell.addColorStop(0,`${a}aa`);bell.addColorStop(1,`${b}44`);ctx.fillStyle=bell;ctx.beginPath();ctx.moveTo(-18,-3);ctx.bezierCurveTo(-17,-28,17,-28,18,-3);for(let i=0;i<4;i++)ctx.quadraticCurveTo(14-i*9,2,9-i*9,-3);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.globalAlpha=.5;for(const xx of [-11,0,11]){ctx.beginPath();ctx.moveTo(xx,-3);ctx.quadraticCurveTo(xx*.7,-18,0,-22);ctx.stroke();}ctx.globalAlpha=1;
  for(let i=0;i<6;i++){const xx=(i-2.5)*6;ctx.beginPath();ctx.moveTo(xx,-2);ctx.bezierCurveTo(xx+Math.sin(t+i)*4,8,xx-Math.cos(t+i)*6,17,xx+Math.sin(t*.6+i)*5,28-(i%3)*3);ctx.strokeStyle=i%2?gold:a;ctx.stroke();}
  ctx.strokeStyle=a;ctx.lineWidth=2.6;ctx.globalAlpha=.42;for(const side of[-1,1]){ctx.beginPath();ctx.moveTo(side*4,0);ctx.bezierCurveTo(side*17,9,-side*10,13,side*5,21);ctx.quadraticCurveTo(side*12,25,side*4,30);ctx.stroke();}ctx.globalAlpha=1;
 }else if(motif==='atlantis'){
  ctx.beginPath();ctx.moveTo(0,20);ctx.lineTo(0,-20);ctx.moveTo(-12,-16);ctx.lineTo(-12,-5);ctx.quadraticCurveTo(0,3,12,-5);ctx.lineTo(12,-16);ctx.stroke();
  for(const xx of[-12,0,12]){ctx.fillStyle=a;ctx.beginPath();ctx.moveTo(xx,-23);ctx.lineTo(xx-3,-15);ctx.lineTo(xx+3,-15);ctx.closePath();ctx.fill();}
 }else if(motif==='aether'||motif==='ember'){
  for(const side of[-1,1]){ctx.save();ctx.scale(side,1);ctx.rotate(Math.sin(t*(motif==='ember'?.8:.45))*.055);ctx.beginPath();ctx.moveTo(0,14);ctx.bezierCurveTo(12,4,15,-12,21,-20);ctx.bezierCurveTo(0,-17,-3,-4,0,14);ctx.fillStyle=`${a}99`;ctx.fill();ctx.stroke();for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(2+i*.7,10-i*4);ctx.quadraticCurveTo(10+i,-i*4,19-i,-16+i*3);ctx.stroke();}ctx.restore();}
  ctx.beginPath();ctx.moveTo(0,20);ctx.lineTo(0,-17);ctx.stroke();
 }else if(motif==='lantern'){
  ctx.fillStyle=`${a}55`;ctx.beginPath();ctx.moveTo(-10,-12);ctx.lineTo(10,-12);ctx.lineTo(8,15);ctx.lineTo(-8,15);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-13,-12);ctx.quadraticCurveTo(0,-24,13,-12);ctx.moveTo(-11,16);ctx.lineTo(11,16);ctx.moveTo(-7,-13);ctx.quadraticCurveTo(-5,-27,3,-26);ctx.stroke();ctx.fillStyle=gold;ctx.beginPath();ctx.ellipse(Math.sin(t*1.2)*.3,3,3+Math.sin(t*2.3)*.25,7+Math.sin(t*1.7)*.5,0,0,TAU);ctx.fill();
 }else{
  ctx.beginPath();ctx.arc(0,0,19,0,TAU);ctx.stroke();ctx.save();ctx.rotate(t*.12);ctx.beginPath();ctx.ellipse(0,0,24,9,.5,0,TAU);ctx.stroke();ctx.restore();
  if(motif==='chrono'){for(let i=0;i<12;i++){const v=i*TAU/12;ctx.beginPath();ctx.moveTo(Math.cos(v)*15,Math.sin(v)*15);ctx.lineTo(Math.cos(v)*18,Math.sin(v)*18);ctx.stroke();}ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(t*.1)*11,Math.sin(t*.1)*11);ctx.moveTo(0,0);ctx.lineTo(0,-14);ctx.stroke();}
  else if(motif==='eclipse'){ctx.fillStyle=b;ctx.beginPath();ctx.arc(4,-3,13,0,TAU);ctx.fill();ctx.stroke();}
  else{ctx.fillStyle=a;ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(3,-3);ctx.lineTo(13,0);ctx.lineTo(3,3);ctx.lineTo(0,13);ctx.lineTo(-3,3);ctx.lineTo(-13,0);ctx.lineTo(-3,-3);ctx.closePath();ctx.fill();}
 }ctx.restore();
}
export function drawCollectionVessel(ctx,id,layout,t){
 if(drawSignatureVessel(ctx,id,layout,t))return true;
 const c=cosmeticCollection(id);if(!c)return false;const w=layout.halfWidth,[a,b,gold]=c.colors;ctx.save();ctx.strokeStyle=gold;ctx.lineWidth=.7;
 for(const side of[-1,1]){
  ctx.beginPath();ctx.moveTo(side*9,12);ctx.bezierCurveTo(side*w*.25,-1,side*w*.45,28,side*w*.82,6);ctx.stroke();
  for(let i=0;i<5;i++){const x=side*w*(.2+i*.12),y=13+Math.sin(i*1.3)*2;ctx.beginPath();ctx.ellipse(x,y,3,1.6,side*.3,0,TAU);ctx.stroke();}
  if(['bloom','aether','ember'].includes(c.motif)){ctx.fillStyle=`${a}99`;ctx.beginPath();ctx.moveTo(side*w*.5,-7);ctx.bezierCurveTo(side*w*.8,-19,side*w*.93,-22,side*w*.8,-4);ctx.bezierCurveTo(side*w*.6,0,side*w*.55,-3,side*w*.5,-7);ctx.fill();ctx.stroke();}
 }
 ctx.fillStyle=c.colors[3];ctx.beginPath();ctx.arc(0,12,9,0,TAU);ctx.fill();ctx.stroke();drawCollectionGlyph(ctx,c.motif,0,12,7,t,c.colors);
 ctx.globalAlpha=.6;for(let i=0;i<5;i++){const x=Math.sin(t*.18+i*2.4)*w*.8,y=-16+Math.sin(t*.4+i)*5;ctx.fillStyle=a;ctx.beginPath();ctx.arc(x,y,.8,0,TAU);ctx.fill();}ctx.restore();return true;
}
export function drawCollectionHook(ctx,id,t){
 if(drawSignatureHook(ctx,id,t))return true;
 const c=cosmeticCollection(id);if(!c)return false;ctx.save();const[a,b,gold]=c.colors;
 ctx.strokeStyle=gold;ctx.lineWidth=2.8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(0,15);ctx.bezierCurveTo(0,30,-21,27,-17,12);ctx.lineTo(-13,17);ctx.stroke();
 ctx.strokeStyle=a;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(-.9,0);ctx.lineTo(-.9,16);ctx.bezierCurveTo(-2,25,-15,24,-16,18);ctx.stroke();
 drawCollectionGlyph(ctx,c.motif,-4,4,13,t,c.colors);ctx.fillStyle=a;ctx.beginPath();ctx.arc(0,-3,2,0,TAU);ctx.fill();ctx.restore();return true;
}
export function drawCollectionTrail(ctx,id,x,y,t,angle=0){
 if(drawSignatureTrail(ctx,id,x,y,t,angle))return true;
 const c=cosmeticCollection(id);if(!c)return false;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.lineWidth=.65;
 for(let i=0;i<12;i++){const p=(t*.26+i/12)%1,xx=Math.sin(p*8+t*.3+i)*10,yy=-p*110;ctx.globalAlpha=(1-p)*.6;ctx.strokeStyle=c.colors[i%3];ctx.fillStyle=c.colors[i%3];
  if(['medusa','lantern','frost'].includes(c.motif)&&i%3===0)drawCollectionGlyph(ctx,c.motif==='frost'?'lantern':c.motif,xx,yy,3.2,t,c.colors);
  else if(['aether','bloom','glass','ember'].includes(c.motif)){ctx.save();ctx.translate(xx,yy);ctx.rotate(p*3+i);ctx.beginPath();ctx.ellipse(0,0,1.5,3.8,0,0,TAU);ctx.fill();ctx.restore();}
  else if(c.motif==='chrono'||c.motif==='orrery'){ctx.beginPath();ctx.arc(xx,yy,2+p,0,TAU*.8);ctx.stroke();}
  else{ctx.beginPath();ctx.moveTo(xx,yy-3);ctx.lineTo(xx+1,yy);ctx.lineTo(xx+3,yy+1);ctx.lineTo(xx,yy+2);ctx.lineTo(xx-1,yy+4);ctx.lineTo(xx-2,yy+1);ctx.closePath();ctx.fill();}
 }ctx.restore();return true;
}
export function drawCollectionWater(ctx,id,width,t=0){
 if(drawSignatureWater(ctx,id,width,t))return true;
 const c=cosmeticCollection(id);if(!c)return;ctx.save();ctx.lineWidth=.75;
 for(let j=0;j<5;j++){ctx.globalAlpha=.28-j*.035;ctx.strokeStyle=c.colors[j%3];ctx.beginPath();for(let i=0;i<=32;i++){const x=(i/32-.5)*width*2.4,y=27+j*4+Math.sin(i*.23-t*.65+j)*(.8+j*.3);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}
 for(let i=0;i<8;i++){const p=(t*.05+i/8)%1,x=(p-.5)*width*2.4,y=30+Math.sin(i*2.1+t*.3)*5;ctx.globalAlpha=Math.sin(p*Math.PI)*.45;drawCollectionGlyph(ctx,c.motif,x,y,2.2,t,c.colors);}ctx.restore();
}
export function drawCollectionAquarium(ctx,id,w,h,t=0){
 if(drawSignatureAquarium(ctx,id,w,h,t))return true;
 const c=cosmeticCollection(id);if(!c)return;ctx.save();const[a,b,gold,deep]=c.colors;
 const wash=ctx.createLinearGradient(0,0,0,h);wash.addColorStop(0,`${b}28`);wash.addColorStop(1,`${deep}55`);ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
 // An ornamental backdrop sits behind residents, food and interactive decorations.
 for(let i=0;i<5;i++){const x=w*(.1+i*.2),base=h*.93,top=h*(.37+(i%2)*.11);ctx.globalAlpha=.34;ctx.strokeStyle=gold;ctx.lineWidth=Math.max(.8,w/1100);
  if(['atlantis','chrono','lantern','frost'].includes(c.motif)){ctx.fillStyle=`${deep}88`;ctx.fillRect(x-w*.025,top,w*.05,base-top);ctx.strokeRect(x-w*.025,top,w*.05,base-top);ctx.beginPath();ctx.moveTo(x-w*.055,top);ctx.quadraticCurveTo(x,top-h*.12,x+w*.055,top);ctx.stroke();}
  else{ctx.beginPath();ctx.moveTo(x,base);ctx.bezierCurveTo(x-w*.07,base-h*.2,x+w*.07,top+h*.1,x,top);ctx.stroke();
   for(let j=0;j<7;j++){const side=j%2?1:-1,yy=base-h*(.06+j*.035),xx=x+Math.sin(j+t*.14)*w*.006;ctx.globalAlpha=.17;ctx.fillStyle=j%3?a:b;ctx.beginPath();ctx.moveTo(xx,yy);ctx.bezierCurveTo(xx+side*w*.035,yy-h*.06,xx+side*w*.06,yy-h*.035,xx+side*w*.065,yy-h*.065);ctx.bezierCurveTo(xx+side*w*.045,yy+h*.005,xx+side*w*.015,yy+h*.015,xx,yy);ctx.fill();ctx.stroke();}}
  ctx.globalAlpha=.55;drawCollectionGlyph(ctx,c.motif,x,top-h*.03,Math.min(w*.025,16),t+i,c.colors);
 }
 for(let i=0;i<20;i++){const p=(t*.018+i*.11)%1,x=(i*79.3)%w+Math.sin(t*.3+i)*5,y=h*(1-p);ctx.globalAlpha=.25*Math.sin(p*Math.PI);ctx.fillStyle=a;ctx.beginPath();ctx.arc(x,y,i%3?1:1.8,0,TAU);ctx.fill();}ctx.restore();
}
export function collectionIllustration(collection,{backdrop=false}={}){
 const c=typeof collection==='string'?COLLECTION_BY_ID[collection]:collection;if(!c)return'';
 if(c.companionCollection)return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440" class="celestial-poster companion-collection-art" role="img" aria-label="${c.name}">${livingProfileScene(c)}<ellipse cx="450" cy="334" rx="110" ry="14" fill="${c.colors[2]}" opacity=".1"/>${backdrop?'':`<image href="${companionThumbnail(c.pieces.familiar)}" x="220" y="55" width="460" height="320"/>`}</svg>`;
 const realmArt=realmCollectionArtwork(c);if(realmArt)return realmArt;
 const masterpiece=masterpieceIllustration(c,`masterpiece-${++artSerial}`,{backdrop});if(masterpiece)return masterpiece;
 if(c.signature)return signatureIllustration(c,`signature-${++artSerial}`);
 const[a,b,gold,deep,water]=c.colors,key=`collection-${++artSerial}`,stars=Array.from({length:62},(_,i)=>`<circle cx="${(i*137.3+29)%900}" cy="${15+(i*73.1)%255}" r="${i%9===0?1.5:.65}" fill="${i%4===0?gold:a}" opacity="${.2+(i%5)*.12}"/>`).join('');
 const arch=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${deep}" stroke="${gold}" stroke-width="1.2"><path d="M-49 132V8Q0-66 49 8V132H31V12Q0-38-31 12V132Z"/><path d="M-55 132H55M-55 123H55M-47 11H-30M30 11H47" fill="none"/><path d="M-21 124V25Q0-9 21 25V124" fill="${b}" fill-opacity=".12"/></g>`;
 let landmark='';
 if(c.motif==='sun')landmark=`<circle cx="620" cy="125" r="66" fill="url(#${key}-sun)"/><path d="M396 267Q530 225 670 265Q766 244 900 269V320H396Z" fill="${deep}"/><g stroke="${gold}" fill="none" opacity=".7"><path d="M690 251Q697 176 674 143M674 143Q634 111 610 140Q648 130 674 143Q711 104 750 136Q711 126 674 143Q707 147 730 177"/><path d="M493 263Q488 199 535 185Q561 195 565 264M504 261V211Q533 175 553 212V263"/></g>`;
 else if(c.motif==='medusa')landmark=nocturne(key);
 else if(c.motif==='orrery')landmark=`<defs><linearGradient id="${key}-meteor" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${a}" stop-opacity="0"/><stop offset="70%" stop-color="${gold}" stop-opacity=".72"/><stop offset="100%" stop-color="#ffffff" stop-opacity="1"/></linearGradient></defs><g stroke="url(#${key}-meteor)" stroke-linecap="round">${[[332,36,412,92,2.2],[410,16,522,94,2.8],[496,24,578,84,1.9],[670,22,764,88,2.5],[736,42,844,116,2.1],[362,118,452,182,1.8],[690,118,786,184,2.2],[546,18,622,74,1.7],[780,14,864,72,2.3]].map(([x1,y1,x2,y2,w])=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"/><circle cx="${x2}" cy="${y2}" r="${w*.95}" fill="#ffffff" stroke="none"/>`).join('')}</g><g transform="translate(607 145)" stroke="${gold}" fill="none" stroke-width="1"><circle r="87"/><circle r="68" stroke-dasharray="1 8"/><ellipse rx="128" ry="34" transform="rotate(-26)"/><ellipse rx="52" ry="105" transform="rotate(24)"/><circle r="46" fill="url(#${key}-sun)"/><path d="M-140 46L-81 1L-29 26L9-26L71 8L125-47" stroke-opacity=".34"/><g fill="${a}"><circle cx="-112" cy="46" r="4"/><circle cx="70" cy="56" r="3.5"/><circle cx="38" cy="-78" r="3"/></g></g>`;
 else if(c.motif==='atlantis')landmark=arch(422,162,.82)+arch(584,122,1.16)+arch(748,162,.82)+`<polygon points="510,0 595,0 645,274 532,274" fill="${a}" opacity=".07"/><polygon points="622,0 688,0 742,274 662,274" fill="${gold}" opacity=".07"/><path d="M475 268Q510 198 486 144Q508 192 528 268M658 268Q682 186 656 126Q690 182 708 268" fill="none" stroke="${water}" stroke-width="3" opacity=".55"/><path d="M495 130Q584 6 675 130M512 122Q584 34 658 122M584 74V32" fill="none" stroke="${gold}" stroke-width="1.35"/><path d="M565 190l10-32 10 18 11-18 10 32z" fill="${b}" fill-opacity=".45" stroke="${gold}" stroke-width="1.2"/><circle cx="584" cy="29" r="5" fill="${a}" stroke="${gold}" stroke-width="1"/>`;
 else if(c.motif==='aether')landmark=`<defs><linearGradient id="${key}-whale" x1="0" y1="0" x2="1" y2=".9"><stop offset="0%" stop-color="#f5e6ff"/><stop offset="35%" stop-color="#9be7ff"/><stop offset="68%" stop-color="#c4b5fd"/><stop offset="100%" stop-color="#f9a8d4"/></linearGradient><linearGradient id="${key}-belly" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb" stop-opacity=".85"/><stop offset="100%" stop-color="#fbcfe8" stop-opacity=".4"/></linearGradient></defs><g fill="${a}" opacity=".16"><path d="M336 209Q390 142 441 180Q503 114 561 171Q630 132 685 184Q752 142 828 210Q601 247 336 209Z"/><path d="M410 283Q517 238 584 263Q704 227 824 277Z"/></g><path d="M446 141Q524 68 656 131Q692 152 746 123L772 95Q768 152 732 171Q664 212 554 176Q508 173 476 188L497 158Q464 156 446 141Z" fill="url(#${key}-whale)" fill-opacity=".86" stroke="${gold}" stroke-width="1.3"/><path d="M474 148Q548 181 654 156Q618 190 548 175Q500 166 474 148Z" fill="url(#${key}-belly)"/><path d="M562 162Q572 208 608 199L618 173" fill="#e0f2fe" fill-opacity=".7" stroke="${gold}" stroke-width="1"/><path d="M510 129q58-23 114 5" fill="none" stroke="#ffffff" stroke-width="1" stroke-dasharray="2 6" opacity=".8"/><circle cx="496" cy="136" r="2.6" fill="#1e1b4b"/><circle cx="497" cy="135" r="1" fill="#ffffff"/>`;
 else if(c.motif==='ember')landmark=volcano(key);
 else if(c.motif==='chrono')landmark=hourglass(key);
 else if(c.motif==='frost')landmark=`<circle cx="605" cy="112" r="66" fill="url(#${key}-sun)"/><path d="M362 272L428 185L464 236L520 113L567 193L604 70L643 190L693 119L742 231L783 177L843 272Z" fill="${b}" fill-opacity=".3" stroke="${a}" stroke-opacity=".55"/><path d="M520 113L534 255M604 70V263M693 119L675 259M464 236H742" stroke="${gold}" stroke-width=".7" fill="none"/>`;
 else if(c.motif==='bloom')landmark=`<g transform="translate(601 216)" fill="${b}" stroke="${gold}" stroke-width="1">${[-68,-40,-15,15,40,68].map(v=>`<path d="M0 40Q${v*2}-52 ${v} -100Q${v*.1}-43 0 40Z" fill-opacity=".5"/>`).join('')}<path d="M-140 46Q-66 0 0 45Q73 6 144 45Q0 89-140 46Z" fill="${water}" fill-opacity=".3"/></g>`;
 else if(c.motif==='eclipse')landmark=`<circle cx="610" cy="136" r="83" fill="${deep}" stroke="${gold}" stroke-width="2"/><circle cx="635" cy="123" r="78" fill="${b}" fill-opacity=".18"/><path d="M531 173Q604 248 686 171M546 188Q611 219 673 185M550 105Q575 65 615 65" fill="none" stroke="${a}" stroke-opacity=".5"/>`;
 else if(c.motif==='lantern')landmark=`<path d="M532 279L547 116H596L612 279Z" fill="${deep}" stroke="${gold}"/><path d="M539 113V80H605V113ZM533 80L572 49L611 80Z" fill="${b}" fill-opacity=".5" stroke="${gold}"/><path d="M548 113L273 175L279 80ZM595 113L855 74L858 174Z" fill="${gold}" fill-opacity=".09"/><path d="M572 117V269M550 181H594M546 220H600" fill="none" stroke="${gold}" stroke-opacity=".4"/><circle cx="572" cy="99" r="8" fill="${a}"/>`;
 else if(c.motif==='glass')landmark=`<g transform="translate(606 169)" stroke="${gold}" stroke-width="1">${Array.from({length:9},(_,i)=>`<path d="M0 0L${Math.cos(i*TAU/9)*100} ${Math.sin(i*TAU/9)*100}L${Math.cos((i+1)*TAU/9)*100} ${Math.sin((i+1)*TAU/9)*100}Z" fill="${i%2?a:b}" fill-opacity="${.12+i%3*.09}"/>`).join('')}<circle r="118" fill="none" stroke-opacity=".4"/></g>`;
 else landmark=`<circle cx="609" cy="205" r="88" fill="url(#${key}-sun)"/><path d="M486 162Q506 145 525 164Q545 142 566 160M666 95Q683 82 696 97Q711 84 729 95" fill="none" stroke="${gold}"/><path d="M320 275Q602 231 880 275" fill="none" stroke="${a}" stroke-opacity=".5"/>`;
 const waves=Array.from({length:15},(_,i)=>`<path d="M${i%3*31} ${289+i*9}Q225 ${280+i*9} 450 ${291+i*9}T${900-i%4*30} ${290+i*9}" fill="none" stroke="${i%3===0?gold:water}" stroke-width="${i%4===0?1:.5}" opacity="${.1+(i%3)*.035}"/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440" ${backdrop?'':`role="img" aria-label="${c.name} collection illustration"`} class="celestial-poster"><defs><linearGradient id="${key}-sky" x2="1" y2="1"><stop stop-color="${deep}"/><stop offset=".6" stop-color="#0a1628"/><stop offset="1" stop-color="${deep}"/></linearGradient><radialGradient id="${key}-sun"><stop stop-color="${a}" stop-opacity=".55"/><stop offset=".7" stop-color="${b}" stop-opacity=".18"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient><linearGradient id="${key}-sea" x2="0" y2="1"><stop stop-color="${water}" stop-opacity=".12"/><stop offset="1" stop-color="${deep}" stop-opacity=".65"/></linearGradient></defs><rect width="900" height="440" fill="url(#${key}-sky)"/><ellipse cx="610" cy="164" rx="265" ry="185" fill="url(#${key}-sun)"/>${stars}<g opacity=".9">${landmark}</g><rect y="273" width="900" height="167" fill="url(#${key}-sea)"/><path d="M0 274H900" stroke="${a}" stroke-opacity=".3" stroke-width=".6"/>${waves}<path d="M30 30H115M30 30V85M870 30H785M870 30V85M30 410H115M30 410V355M870 410H785M870 410V355" stroke="${gold}" stroke-opacity=".25" fill="none" stroke-width=".6"/></svg>`;
}
