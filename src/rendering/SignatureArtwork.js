import {cherryTree} from './CelestialLandmarks.js';
import {COSMETICS} from '../../functions/shared/GemShopCatalog.js';
import {COLLECTION_BY_ID} from '../../functions/shared/CelestialCollections.js';
const TAU=Math.PI*2,MOTIFS=['voyager','sakura','sovereign','divine','crystal'];
const collection=id=>COLLECTION_BY_ID[COSMETICS[id]?.collectionId];
const isSignature=c=>c?.signature===true;
export function signatureCompanionIcon(id){
 const set=collection(id);if(!isSignature(set)||COSMETICS[id]?.slot!=='companion')return null;const[a,b,gold,deep]=set.colors;
 const fox=`<path d="M-8 31Q-75 25-44-24Q-44 7-12 10Q-46-37-13-47Q-22-16 9 22" fill="${a}"/><path d="M-17-13L-24-46L-5-31Q0-35 8-31L25-46L19-12Q17 3 0 10Q-20 0-17-13ZM-11 12Q-26 45 0 45Q26 45 12 12Z" fill="${b}"/><path d="M-15-8Q-9-14-4-8M5-8Q11-14 16-8" fill="none"/><path d="M-3 2H3L0 5Z" fill="${deep}"/><circle cy="-24" r="3" fill="${a}"/>`;
 const phoenix=`${[-1,1].map(side=>`<path d="M2 6Q${side*29}-47 ${side*64}-25Q${side*43}13 2 6Z" fill="${a}"/><path d="M${side*8}4L${side*53}-24M${side*12}1L${side*44}-26M${side*19}-2L${side*35}-27" fill="none"/>`).join('')}<path d="M-9-12Q-22 8 0 30Q22 9 9-12ZM-4 29Q-35 56-4 45L0 54L7 43Q27 54 5 29Z" fill="${b}"/><circle cy="-24" r="13" fill="${a}"/><path d="M11-27L27-20L12-18M-7-36L-2-50L4-38L11-46L10-32" fill="${gold}"/><circle cx="7" cy="-26" r="1.5" fill="${deep}"/>`;
 const dragon=`<path d="M-11 6Q-37-50-63-30L-51 0Q-30-10-25 12ZM11 6Q37-50 63-30L51 0Q30-10 25 12Z" fill="${b}"/><path d="M11 24Q56 56 43 5Q69 29 37 48L0 38" fill="${b}"/><ellipse cy="19" rx="15" ry="24" fill="${b}"/><path d="M-17-17L-22-44L-6-30H9L23-44L19-13Q43-13 26 3Q8 13-14-1Z" fill="${b}"/><path d="M-13-17L-5-15M7-17L15-20" fill="none" stroke="${a}" stroke-width="2"/><path d="M0-38L5-26L0-19L-5-26Z" fill="${a}"/>`;
 return `<g transform="translate(120 76) scale(.87)" stroke="${gold}" stroke-width="1" stroke-linejoin="round">${set.companionForm.endsWith('fox')?fox:set.companionForm==='radiant-phoenix'?phoenix:dragon}</g>`;
}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
function star(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.15,y-r*.15,x+r,y);c.quadraticCurveTo(x+r*.15,y+r*.15,x,y+r);c.quadraticCurveTo(x-r*.15,y+r*.15,x-r,y);c.quadraticCurveTo(x-r*.15,y-r*.15,x,y-r);c.fill();}
function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'48');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function finish(c,fill,stroke,width=1){if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function petal(c,x,y,r,angle,light,gold){c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r,-r,-r*.35,-r*1.6,0,-r*.7);c.bezierCurveTo(r*.35,-r*1.6,r,-r,0,r);finish(c,light,gold,.45);c.restore();}
function feather(c,x,y,length,angle,light,gold){c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-length*.38,-length*.4,-length*.25,-length*.85,0,-length);c.bezierCurveTo(length*.25,-length*.6,length*.32,-length*.2,0,0);finish(c,light,gold,.7);c.beginPath();c.moveTo(0,3);c.lineTo(0,-length*.9);finish(c,null,gold,.5);for(let i=1;i<5;i++){c.beginPath();c.moveTo(0,-length*i/6);c.lineTo(length*.14,-length*(i+1)/6);finish(c,null,gold,.4);}c.restore();}
function crystal(c,x,y,r,light,enamel,gold){c.beginPath();c.moveTo(x,y-r*1.5);c.lineTo(x+r*.65,y-r*.3);c.lineTo(x+r*.5,y+r);c.lineTo(x,y+r*1.35);c.lineTo(x-r*.5,y+r);c.lineTo(x-r*.65,y-r*.3);c.closePath();finish(c,enamel,gold,.6);c.beginPath();c.moveTo(x,y-r*1.5);c.lineTo(x-r*.17,y-r*.2);c.lineTo(x,y+r*1.35);c.lineTo(x+r*.2,y-r*.2);c.closePath();finish(c,light+'a0',null);}
export function drawSignatureGlyph(c,motif,x,y,r,t,colors){
 if(!MOTIFS.includes(motif))return false;const[a,b,gold]=colors;c.save();c.translate(x,y);c.scale(r/20,r/20);
 if(motif==='sakura'){for(let i=0;i<5;i++)petal(c,0,0,13,i*TAU/5+Math.sin(t*.2)*.04,a,gold);dot(c,0,0,3,gold);for(let i=0;i<5;i++)dot(c,Math.sin(i*TAU/5)*5,Math.cos(i*TAU/5)*5,.9,gold);}
 if(motif==='voyager'){c.strokeStyle=gold;c.lineWidth=.65;c.beginPath();c.ellipse(0,0,22,10,t*.08,0,TAU);c.stroke();const pts=[[-15,8],[-7,-9],[5,-4],[14,-15],[19,5]];c.beginPath();pts.forEach(([xx,yy],i)=>i?c.lineTo(xx,yy):c.moveTo(xx,yy));c.stroke();pts.forEach(([xx,yy],i)=>star(c,xx,yy,2+Math.sin(t+i)*.3,a));star(c,0,11,5,gold);}
 if(motif==='sovereign'){c.beginPath();c.moveTo(-19,7);c.lineTo(-22,-13);c.lineTo(-9,-5);c.lineTo(0,-22);c.lineTo(9,-5);c.lineTo(22,-13);c.lineTo(19,7);c.quadraticCurveTo(0,17,-19,7);finish(c,b,gold,1);crystal(c,0,0,6,a,b,gold);c.beginPath();c.ellipse(0,10,21,5,Math.sin(t*.2)*.1,0,TAU);finish(c,null,a,.6);}
 if(motif==='divine'){for(const side of[-1,1])for(let i=0;i<5;i++)feather(c,side*3,9,19+i*1.7,side*(.28+i*.19)+Math.sin(t*.6)*.035,a,gold);c.beginPath();c.ellipse(0,-16,12,4,0,0,TAU);finish(c,null,gold,1);star(c,0,1,5,gold);}
 if(motif==='crystal'){for(let i=0;i<3;i++)crystal(c,(i-1)*12,Math.abs(i-1)*6,i===1?11:7,a,b,gold);for(let i=0;i<7;i++)dot(c,Math.cos(i*TAU/7)*22,Math.sin(i*TAU/7)*17,1.3,i%2?a:gold);}
 c.restore();return true;
}
export function drawSignatureSail(c,motif,left,right,top,bottom,t){
 if(!MOTIFS.includes(motif))return;const set=Object.values(COLLECTION_BY_ID).find(x=>x.signature&&x.motif===motif),colors=set.colors,w=right-left,h=bottom-top;
 c.save();c.globalAlpha=.65;c.strokeStyle=colors[2];c.lineWidth=.6;
 if(motif==='voyager'){const pts=Array.from({length:8},(_,i)=>[left+w*(.15+((i*37)%70)/100),top+h*(.12+i*.1)]);c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();pts.forEach(([x,y],i)=>star(c,x,y,1.4+Math.sin(t*.8+i)*.35,colors[2]));}
 else{drawSignatureGlyph(c,motif,left+w*.53,top+h*.55,Math.min(w*.25,h*.22),t,colors);for(let i=0;i<8;i++)dot(c,left+w*(.2+(i%3)*.3),top+h*(.1+i*.11),.6,colors[2]);}
 c.restore();
}
export function drawSignatureVessel(c,id,layout,t){
 const set=collection(id);if(!isSignature(set))return false;const[a,b,gold,deep]=set.colors,w=layout.halfWidth;c.save();
 const wash=c.createLinearGradient(-w,0,w,28);wash.addColorStop(0,deep+'00');wash.addColorStop(.5,a+'20');wash.addColorStop(1,b+'30');c.fillStyle=wash;c.beginPath();c.moveTo(-w*.92,4);c.quadraticCurveTo(0,18,w*.92,1);c.lineTo(w*.76,20);c.quadraticCurveTo(0,36,-w*.76,22);c.closePath();c.fill();
 c.strokeStyle=gold;c.lineWidth=.8;for(const yy of[3,7,23]){c.beginPath();c.moveTo(-w*.82,yy);c.quadraticCurveTo(0,yy+12,w*.84,yy-2);c.stroke();}
 if(set.motif==='voyager'){const pts=Array.from({length:9},(_,i)=>[-w*.77+i*w*.19,12+Math.sin(i*1.8)*4]);c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();pts.forEach(([x,y],i)=>{glow(c,x,y,5,a);star(c,x,y,1.3+Math.sin(t+i)*.25,a);});}
 if(set.motif==='sakura'){
  for(const side of[-1,1]){c.beginPath();c.moveTo(side*w*.73,0);c.bezierCurveTo(side*w*.7,-24,side*w*.84,-37,side*w*.62,-45);finish(c,null,gold,1.1);for(let i=0;i<5;i++)drawSignatureGlyph(c,'sakura',side*w*(.61+i*.035),-42+i*7,3.6,t+i,set.colors);
   c.save();c.translate(side*w*.7,-16);c.rotate(Math.sin(t*.6+side)*.06);glow(c,0,0,14,gold);c.beginPath();c.roundRect(-4,-5,8,13,2);finish(c,a+'b0',gold,.7);c.beginPath();c.moveTo(-5,-5);c.lineTo(5,-5);c.moveTo(0,8);c.lineTo(0,14);finish(c,null,gold,.6);c.restore();}
 }
 if(set.motif==='sovereign'){for(let i=0;i<7;i++){const x=(-.7+i*.23)*w;crystal(c,x,10,3.8,a,b,gold);c.globalAlpha=.18;c.beginPath();c.moveTo(x,5);c.bezierCurveTo(x+Math.sin(t+i)*8,-7,x-10,-25,x+Math.sin(t*.3+i)*12,-35);finish(c,null,a,2);c.globalAlpha=1;}}
 if(set.motif==='divine'){for(const side of[-1,1])for(let i=0;i<6;i++)feather(c,side*w*.57,-1,15+i*3,side*(.5+i*.13)+Math.sin(t*.5)*.025,a,gold);}
 if(set.motif==='crystal'){for(let i=0;i<9;i++){const x=(-.78+i*.195)*w;crystal(c,x,13,3.3+Math.sin(i)*.8,a,b,gold);dot(c,x,24,1.3,a);}for(const side of[-1,1]){c.beginPath();c.moveTo(side*w*.78,-1);c.bezierCurveTo(side*w*.87,-18,side*w*.73,-22,side*w*.89,-26);c.moveTo(side*w*.83,-10);c.lineTo(side*w*.98,-15);finish(c,null,gold,1);dot(c,side*w*.89,-26,2,a);}}
 dot(c,0,13,8,deep);drawSignatureGlyph(c,set.motif,0,13,6.3,t,set.colors);
 for(let i=0;i<7;i++){const p=(t*.12+i/7)%1,x=(p-.5)*w*1.7,y=-10-Math.sin(p*Math.PI)*14;c.globalAlpha=Math.sin(p*Math.PI)*.55;if(set.motif==='sakura')petal(c,x,y,1.7,p*6,a,gold);else star(c,x,y,1.2,a);}c.restore();return true;
}
export function drawSignatureTrail(c,id,x,y,t,angle=0){
 const set=collection(id);if(!isSignature(set))return false;c.save();c.translate(x,y);c.rotate(angle);
 for(let i=0;i<16;i++){const p=(t*.22+i/16)%1,xx=Math.sin(p*7+i)*9,yy=-p*110;c.globalAlpha=(1-p)*.75;if(set.motif==='sakura')petal(c,xx,yy,2.7,p*6+i,set.colors[0],set.colors[2]);else if(set.motif==='divine')feather(c,xx,yy,5,p*3,set.colors[0],set.colors[2]);else if(set.motif==='crystal')dot(c,xx,yy,1.4+Math.sin(i)*.5,set.colors[i%3]);else if(set.motif==='sovereign'){c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx-7,yy-8,xx+Math.sin(t+i)*5,yy-16);finish(c,null,set.colors[i%3],.7);}else{star(c,xx,yy,1.6,set.colors[i%3]);if(i%3===0){c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+7,yy-12);finish(c,null,set.colors[2],.4);}}}c.restore();return true;
}
export function drawSignatureWater(c,id,w,t){
 const set=collection(id);if(!isSignature(set))return false;c.save();
 for(let i=0;i<5;i++){const p=(t*.16+i/5)%1;c.globalAlpha=(1-p)*.3;c.beginPath();c.ellipse(Math.sin(i*2)*w*.3,29,w*(.25+p*.95),2+p*7,0,0,TAU);finish(c,null,set.colors[i%3],.8);}
 for(let i=0;i<12;i++){const p=(t*.07+i/12)%1,x=(p-.5)*w*2.5,y=29+Math.sin(i*1.9+t*.3)*6;c.globalAlpha=Math.sin(p*Math.PI)*.6;if(set.motif==='sakura')petal(c,x,y,2,p*6,set.colors[0],set.colors[2]);else if(set.motif==='divine')feather(c,x,y,4,p*2,set.colors[0],set.colors[2]);else star(c,x,y,1.2,set.colors[i%3]);}c.restore();return true;
}
export function drawSignatureHook(c,id,t){
 const set=collection(id);if(!isSignature(set))return false;const[a,b,gold]=set.colors;c.save();glow(c,-4,5,25,a);
 c.beginPath();c.moveTo(0,-8);c.lineTo(0,15);c.bezierCurveTo(1,33,-24,29,-18,11);c.lineTo(-12,17);finish(c,null,gold,3);c.beginPath();c.moveTo(-.7,-7);c.lineTo(-.7,14);c.bezierCurveTo(-1,26,-14,26,-17,19);finish(c,null,a,.7);
 drawSignatureGlyph(c,set.motif,-5,1,12,t,set.colors);for(let i=0;i<5;i++){const v=t*.6+i*TAU/5;c.globalAlpha=.5;star(c,Math.cos(v)*21-4,Math.sin(v)*17+5,1.3,set.colors[i%3]);}c.restore();return true;
}
export function drawSignatureCompanion(c,id,x,y,size,t=0,species=null){
 const set=collection(id);if(!isSignature(set)||COSMETICS[id]?.slot!=='companion'||(species&&species!==set.companionSpecies))return false;
 const[a,b,gold,deep]=set.colors,form=set.companionForm;c.save();c.translate(x,y);c.scale(size/100,size/100);c.translate(0,Math.sin(t*.8)*1.4);glow(c,0,-8,56,a);
 const body=c.createLinearGradient(-25,-42,30,40);body.addColorStop(0,a);body.addColorStop(.42,b);body.addColorStop(1,deep);c.lineJoin='round';
 if(form.endsWith('fox')){
  for(let i=0;i<5;i++){c.save();c.translate(0,20);c.rotate((i-2)*.45+Math.sin(t*.8+i)*.075);c.beginPath();c.moveTo(-7,3);c.bezierCurveTo(-24,-8,-38,-45,-16,-56);c.bezierCurveTo(-14,-34,8,-20,7,4);finish(c,body,gold,.85);c.beginPath();c.moveTo(-16,-56);c.quadraticCurveTo(-29,-44,-17,-25);c.quadraticCurveTo(-18,-40,-16,-56);finish(c,a,null);if(form==='cosmic-fox'){star(c,-15,-33,2.3,gold);dot(c,-18,-22,.9,a);}else petal(c,-14,-31,3,i+t*.1,a,gold);c.restore();}
  c.beginPath();c.moveTo(-13,12);c.bezierCurveTo(-28,34,-19,45,1,43);c.bezierCurveTo(26,43,20,22,13,10);c.closePath();finish(c,body,gold,1);c.beginPath();c.ellipse(0,26,9,15,0,0,TAU);finish(c,a+'b0',null);
  c.beginPath();c.moveTo(-18,-19);c.lineTo(-24,-46);c.lineTo(-6,-32);c.quadraticCurveTo(0,-35,7,-31);c.lineTo(23,-46);c.lineTo(19,-18);c.quadraticCurveTo(15,1,0,9);c.quadraticCurveTo(-17,0,-18,-19);finish(c,body,gold,1);
  for(const side of[-1,1]){c.beginPath();c.moveTo(side*18,-35);c.lineTo(side*16,-20);c.lineTo(side*9,-27);finish(c,a+'c0',null);c.beginPath();c.moveTo(side*3,-4);c.quadraticCurveTo(side*9,-14,side*17,-13);c.quadraticCurveTo(side*14,-1,side*4,2);finish(c,a,null);c.beginPath();c.moveTo(side*6,-14);c.quadraticCurveTo(side*12,-18,side*15,-13);finish(c,null,deep,1.4);dot(c,side*12,-14,1.5,gold);}
  c.beginPath();c.moveTo(-3,0);c.lineTo(3,0);c.lineTo(0,3);c.closePath();finish(c,deep,null);drawSignatureGlyph(c,set.motif,0,-24,5,t,set.colors);for(const side of[-1,1]){c.beginPath();c.ellipse(side*9,42,9,3,0,0,TAU);finish(c,a,gold,.7);}if(form==='sakura-fox'){for(let i=0;i<5;i++)petal(c,Math.sin(i*2+t*.25)*43,-33+((t*8+i*19)%68),2.5,i+t*.2,a,gold);}
 }else if(form==='radiant-phoenix'){
  for(const side of[-1,1]){c.save();c.rotate(side*Math.sin(t*1.8)*.07);for(let i=0;i<9;i++)feather(c,side*(6+i*1.3),5-i*.8,32+i*2.2,side*(.32+i*.095),i%3? a:b,gold);c.restore();}
  for(let i=0;i<5;i++){c.save();c.translate(0,17);c.rotate((i-2)*.24+Math.sin(t*.9+i)*.06);feather(c,0,12,27,Math.PI,a,gold);c.restore();}
  c.beginPath();c.moveTo(-10,-12);c.bezierCurveTo(-19,8,-12,27,0,30);c.bezierCurveTo(18,17,19,-1,9,-16);c.closePath();finish(c,body,gold,1);c.beginPath();c.ellipse(1,-23,13,14,-.2,0,TAU);finish(c,a,gold,.9);c.beginPath();c.moveTo(11,-25);c.lineTo(26,-20);c.lineTo(12,-17);c.closePath();finish(c,gold,null);dot(c,7,-25,1.8,deep);dot(c,7.4,-25.5,.5,a);
  for(let i=0;i<3;i++)feather(c,-4+i*3,-32,16+i*3,-.2+i*.2,a,gold);drawSignatureGlyph(c,'divine',0,7,7,t,set.colors);c.beginPath();c.ellipse(1,-45,17,4,0,0,TAU);finish(c,null,gold,1);
 }else if(form==='shadow-dragon'){
  for(const side of[-1,1]){c.save();c.rotate(side*Math.sin(t*1.4)*.085);c.beginPath();c.moveTo(side*9,11);c.bezierCurveTo(side*20,-38,side*42,-43,side*48,-30);c.lineTo(side*42,-8);c.quadraticCurveTo(side*25,-14,side*26,12);c.quadraticCurveTo(side*18,4,side*9,11);finish(c,b+'b0',gold,.9);for(let i=0;i<3;i++){c.beginPath();c.moveTo(side*11,6);c.lineTo(side*(30+i*6),-29+i*5);finish(c,null,a+'99',.65);}c.restore();}
  c.beginPath();c.moveTo(10,23);c.bezierCurveTo(46,48,51,16,33,6);c.bezierCurveTo(61,18,46,57,5,41);c.closePath();finish(c,body,gold,.8);crystal(c,35,7,5,a,b,gold);
  c.beginPath();c.ellipse(0,18,16,25,-.1,0,TAU);finish(c,body,gold,1);c.beginPath();c.ellipse(0,23,8,18,0,0,TAU);finish(c,b,gold,.5);for(let j=0;j<4;j++){c.beginPath();c.moveTo(-7,12+j*7);c.quadraticCurveTo(0,17+j*7,7,12+j*7);finish(c,null,a+'80',.5);}
  c.beginPath();c.moveTo(-16,-20);c.lineTo(-20,-42);c.lineTo(-6,-30);c.lineTo(7,-31);c.lineTo(22,-43);c.lineTo(17,-17);c.quadraticCurveTo(20,0,5,4);c.lineTo(-4,0);c.quadraticCurveTo(-21,-1,-16,-20);finish(c,body,gold,1);c.beginPath();c.moveTo(4,-8);c.quadraticCurveTo(31,-12,26,0);c.quadraticCurveTo(13,9,0,-1);finish(c,b,gold,.9);for(const side of[-1,1]){c.beginPath();c.moveTo(side*5,-20);c.lineTo(side*13,-22);finish(c,null,a,1.5);dot(c,side*10,-21,1,gold);}crystal(c,0,-29,5,a,b,gold);for(const side of[-1,1]){c.beginPath();c.ellipse(side*13,42,10,4,0,0,TAU);finish(c,b,gold,.8);}
 }else{
  c.beginPath();c.moveTo(-12,30);c.bezierCurveTo(-55,49,-45,-1,-10,10);c.bezierCurveTo(25,26,51,0,15,-11);finish(c,null,gold,17);finish(c,null,body,14);finish(c,null,a+'bb',3);
  for(let i=0;i<9;i++){const v=i*.6+.2;crystal(c,Math.sin(v)*26,12+Math.cos(v)*20,3,a,b,gold);}
  c.beginPath();c.moveTo(0,-15);c.bezierCurveTo(-18,-38,16,-41,24,-25);c.quadraticCurveTo(48,-24,35,-9);c.quadraticCurveTo(15,1,0,-15);finish(c,body,gold,1);c.beginPath();c.moveTo(8,-31);c.quadraticCurveTo(-9,-45,-12,-29);c.moveTo(19,-32);c.quadraticCurveTo(29,-47,37,-33);finish(c,null,gold,1.3);dot(c,20,-23,2.1,deep);dot(c,20,-23,1.3,a);for(const side of[-1,1]){c.beginPath();c.moveTo(20,-10);c.bezierCurveTo(20+side*13,-13,34+side*20,5,39+side*15,-3);finish(c,null,a,1);}
  for(let i=0;i<4;i++){c.save();c.translate(-26+i*13,15+Math.sin(i)*15);c.rotate(-.5+i*.3+Math.sin(t*.7+i)*.12);feather(c,0,0,15,1.2,a,gold);c.restore();}for(let i=0;i<7;i++)dot(c,Math.cos(t*.3+i)*45,Math.sin(t*.4+i)*30,1.3,a);
 }
 c.restore();return true;
}
function sakuraBlossom(c,x,y,r,rot,petalFill,centerFill,gold,alpha=1){
 c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha*=alpha;
 for(let i=0;i<5;i++){
  c.save();c.rotate(i*TAU/5);
  c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(-r*.48,-r*.34,-r*.54,-r*.94,-r*.14,-r);
  c.lineTo(0,-r*.8);c.lineTo(r*.14,-r);
  c.bezierCurveTo(r*.54,-r*.94,r*.48,-r*.34,0,0);
  finish(c,petalFill,gold+'55',.35);
  c.restore();
 }
 dot(c,0,0,r*.2,centerFill);
 c.strokeStyle=gold+'cc';c.lineWidth=.4;
 for(let i=0;i<5;i++){const ang=i*TAU/5+.3;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(ang)*r*.36,Math.sin(ang)*r*.36);c.stroke();dot(c,Math.cos(ang)*r*.38,Math.sin(ang)*r*.38,r*.065,gold);}
 c.restore();
}
function sakuraBud(c,x,y,r,angle,fill,gold){
 c.save();c.translate(x,y);c.rotate(angle);
 c.beginPath();c.moveTo(0,r*.5);c.quadraticCurveTo(-r*.58,-r*.2,0,-r);c.quadraticCurveTo(r*.58,-r*.2,0,r*.5);
 finish(c,fill,gold+'55',.35);
 c.fillStyle='#4a2638';c.beginPath();c.arc(0,r*.45,r*.28,0,Math.PI);c.fill();
 c.restore();
}
function drawEternalSakuraAquarium(c,w,h,t,colors){
 const[ivory,rose,gold,deep,blossom]=colors;
 const sway=Math.sin(t*.42),slow=Math.sin(t*.22);
 const scale=Math.min(w/900,h/440);
 c.save();

 // 1. Rich twilight sakura-dusk wash with soft rose horizon bloom.
 const wash=c.createLinearGradient(0,0,0,h);
 wash.addColorStop(0,'#3e224666');wash.addColorStop(.32,'#6d375c36');wash.addColorStop(.72,'#2c1b3d4a');wash.addColorStop(1,'#160f2496');
 c.fillStyle=wash;c.fillRect(0,0,w,h);
 const duskBloom=c.createRadialGradient(w*.74,h*.24,w*.02,w*.74,h*.3,w*.56);
 duskBloom.addColorStop(0,blossom+'28');duskBloom.addColorStop(.45,rose+'14');duskBloom.addColorStop(1,deep+'00');
 c.fillStyle=duskBloom;c.fillRect(0,0,w,h);

 // 2. Soft feathered underwater moonlight shafts (no harsh polygon edges).
 c.save();
 for(let i=0;i<4;i++){
  const bx=w*(.52+i*.11)+Math.sin(t*.24+i*1.3)*9,bw=w*(.09+(i%2)*.035);
  c.save();c.translate(bx,0);c.rotate(.24);
  const beam=c.createLinearGradient(-bw,0,bw,0);
  beam.addColorStop(0,ivory+'00');beam.addColorStop(.35,blossom+'0e');beam.addColorStop(.5,ivory+'18');beam.addColorStop(.65,blossom+'0e');beam.addColorStop(1,ivory+'00');
  const fadeY=c.createLinearGradient(0,0,0,h*.9);
  fadeY.addColorStop(0,'rgba(255,255,255,1)');fadeY.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=beam;c.globalAlpha=.72+.16*Math.sin(t*.3+i);
  c.fillRect(-bw,-h*.06,bw*2,h*.96);
  // Soft vertical veil over lower ray tip for seamless dissolution.
  c.fillStyle=fadeY;c.restore();
 }
 c.restore();

 // 3. Luminous celestial moon with concentric gilded astrolabe orbits in upper right.
 const mx=w*.75,my=h*.23,mr=Math.min(w,h)*.088;
 const moonGlow=c.createRadialGradient(mx,my,mr*.15,mx,my,mr*4.2);
 moonGlow.addColorStop(0,'#fff9eb60');moonGlow.addColorStop(.3,blossom+'2a');moonGlow.addColorStop(.65,rose+'10');moonGlow.addColorStop(1,deep+'00');
 c.fillStyle=moonGlow;c.fillRect(mx-mr*4.2,my-mr*4.2,mr*8.4,mr*8.4);
 c.save();c.translate(mx,my);
 c.globalAlpha=.24;c.strokeStyle=gold;c.lineWidth=.8;
 c.beginPath();c.arc(0,0,mr*1.52,0,TAU);c.stroke();
 c.save();c.rotate(-.26+slow*.03);c.beginPath();c.ellipse(0,0,mr*2.32,mr*.68,0,0,TAU);c.stroke();c.restore();
 c.save();c.rotate(.34-slow*.02);c.globalAlpha=.14;c.beginPath();c.ellipse(0,0,mr*1.92,mr*.52,0,0,TAU);c.stroke();c.restore();
 c.globalAlpha=.66;
 const moonDisc=c.createRadialGradient(-mr*.24,-mr*.24,mr*.08,0,0,mr);
 moonDisc.addColorStop(0,'#fffcf5');moonDisc.addColorStop(.66,ivory);moonDisc.addColorStop(1,blossom+'cc');
 c.fillStyle=moonDisc;c.beginPath();c.arc(0,0,mr,0,TAU);c.fill();
 c.globalAlpha=.14;c.fillStyle=rose;c.beginPath();c.arc(mr*.24,mr*.15,mr*.32,0,TAU);c.arc(-mr*.26,mr*.2,mr*.2,0,TAU);c.fill();
 for(let i=0;i<3;i++){const ang=t*.12+i*TAU/3;c.globalAlpha=.55;star(c,Math.cos(ang)*mr*1.52,Math.sin(ang)*mr*1.52,2.4,i===0?ivory:gold);}
 c.restore();

 // 4. Celestial constellation arc & shimmering upper starlight dust.
 const constPts=[[w*.35,h*.14],[w*.43,h*.19],[w*.51,h*.12],[w*.59,h*.19],[w*.66,h*.14]];
 c.save();c.strokeStyle=gold;c.lineWidth=.65;c.globalAlpha=.22;
 c.beginPath();constPts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
 constPts.forEach(([x,y],i)=>{c.globalAlpha=.34+.26*Math.sin(t*.9+i*1.4);star(c,x,y,2.4+(i%2)*.75,i%2?ivory:gold);});
 for(let i=0;i<24;i++){
  const sx=(i*113.7+w*.09)%w,sy=h*(.05+((i*37)%38)/100);
  c.globalAlpha=.16+.24*Math.sin(t*.75+i*1.8);
  star(c,sx,sy,i%4===0?2.0:1.05,i%3?ivory:gold);
 }
 c.restore();

 // 5. Distant atmospheric sanctuary hills, moonlit torii gate & stone lantern (soft receding depth).
 c.save();
 c.globalAlpha=.38;
 const hill=c.createLinearGradient(0,h*.72,0,h);hill.addColorStop(0,'#2e1c3a');hill.addColorStop(1,'#140d21');
 c.fillStyle=hill;c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.85);
 c.quadraticCurveTo(w*.17,h*.74,w*.35,h*.85);c.quadraticCurveTo(w*.56,h*.92,w*.78,h*.8);c.quadraticCurveTo(w*.92,h*.75,w,h*.82);
 c.lineTo(w,h);c.closePath();c.fill();
 const ts=scale*1.08;
 // Torii gate silhouette on lower-left terrace with soft sakura reflection shimmer.
 c.save();c.translate(w*.2,h*.88);c.scale(ts,ts);c.globalAlpha=.52;c.fillStyle='#2a1732';c.strokeStyle=gold+'88';c.lineWidth=1;
 c.fillRect(-35,-84,9,84);c.fillRect(26,-84,9,84);
 c.beginPath();c.moveTo(-56,-84);c.quadraticCurveTo(0,-73,56,-84);c.lineTo(49,-96);c.quadraticCurveTo(0,-86,-49,-96);c.closePath();c.fill();c.stroke();
 c.fillRect(-42,-69,84,7);c.fillRect(-5,-85,10,16);
 c.restore();
 // Stone garden lantern (toro) on lower-right terrace with warm candle glow + water shimmer.
 c.save();c.translate(w*.82,h*.88);c.scale(ts,ts);c.globalAlpha=.58;
 glow(c,0,-46,38,gold);
 c.fillStyle='#2b1a34';c.strokeStyle=gold+'80';c.lineWidth=.9;
 c.fillRect(-10,-12,20,12);c.fillRect(-5,-36,10,24);c.fillRect(-13,-40,26,5);c.fillRect(-10,-54,20,14);
 c.beginPath();c.moveTo(-21,-54);c.quadraticCurveTo(0,-70,21,-54);c.closePath();c.fill();c.stroke();
 c.fillStyle='#fff6db';c.globalAlpha=.82;c.fillRect(-5,-51,10,8);
 for(let r=0;r<4;r++){c.globalAlpha=.2-r*.04;c.fillStyle=gold;c.fillRect(-11+r*2+Math.sin(t+r)*2,4+r*4,22-r*4,1.6);}
 c.restore();
 c.restore();

 // 6. Soft painterly blossom canopy mist behind the boughs (replaces flat per-cluster circles).
 const canopyMists=[
  [w*.14,h*.14,w*.18,h*.16],[w*.32,h*.20,w*.15,h*.13],[w*.08,h*.34,w*.11,h*.14],
  [w*.86,h*.13,w*.17,h*.15],[w*.68,h*.17,w*.14,h*.12],[w*.90,h*.30,w*.10,h*.13],
 ];
 for(const[cx,cy,rx,ry]of canopyMists){
  c.save();c.translate(cx,cy);c.scale(1,ry/rx);
  const g=c.createRadialGradient(0,0,rx*.08,0,0,rx);
  g.addColorStop(0,blossom+'2c');g.addColorStop(.55,rose+'18');g.addColorStop(1,rose+'00');
  c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore();
 }

 // 7. Organic gnarled ancient cherry boughs & fine forked twigs.
 const drawBranch=(pts,width)=>{
  c.save();c.lineCap='round';c.lineJoin='round';
  c.strokeStyle='#2c172a';c.lineWidth=width;
  c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i+=2){
   if(i+1<pts.length)c.quadraticCurveTo(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]);
   else c.lineTo(pts[i][0],pts[i][1]);
  }
  c.stroke();
  c.strokeStyle=blossom+'48';c.lineWidth=Math.max(.7,width*.22);
  c.translate(0,-width*.22);c.stroke();
  c.restore();
 };
 c.save();c.globalAlpha=.88;
 // Left grand bough + weeping twigs.
 drawBranch([[-w*.03,h*.22],[w*.11,h*.13+sway*2],[w*.25,h*.19+sway*3],[w*.36,h*.24+sway*4],[w*.46,h*.19+sway*5]],Math.max(4.5,13*scale));
 drawBranch([[w*.12,h*.16],[w*.19,h*.06+sway*2],[w*.31,h*.08+sway*3]],Math.max(2.2,6.5*scale));
 drawBranch([[w*.24,h*.19],[w*.29,h*.30+sway*3],[w*.23,h*.41+sway*4]],Math.max(2,5.4*scale));
 drawBranch([[w*.04,h*.21],[w*.08,h*.35+sway*2],[w*.15,h*.45+sway*3]],Math.max(2.2,6*scale));
 drawBranch([[w*.34,h*.22],[w*.38,h*.32+sway*4],[w*.42,h*.35+sway*4]],Math.max(1.5,3.4*scale));
 // Right overhanging bough framing the moon.
 drawBranch([[w*1.03,h*.14],[w*.89,h*.08-sway*2],[w*.77,h*.13-sway*3],[w*.67,h*.18-sway*4],[w*.57,h*.14-sway*5]],Math.max(4.2,11.5*scale));
 drawBranch([[w*.88,h*.10],[w*.84,h*.25-sway*2],[w*.92,h*.37-sway*3]],Math.max(2,5.6*scale));
 drawBranch([[w*.74,h*.14],[w*.69,h*.26-sway*3],[w*.63,h*.30-sway*4]],Math.max(1.8,4.6*scale));
 drawBranch([[w*.95,h*.12],[w*.97,h*.26-sway*2],[w*.93,h*.33-sway*3]],Math.max(1.6,3.8*scale));
 c.restore();

 // 8. Hanging gilded paper lanterns swaying from the cherry boughs.
 const lanterns=[[w*.21,h*.20+sway*2.5,24*scale,0],[w*.86,h*.16-sway*2,22*scale,1.9]];
 for(const[lx0,ly0,cord,phase]of lanterns){
  c.save();c.translate(lx0,ly0);c.rotate(Math.sin(t*.55+phase)*.055);
  c.strokeStyle=gold+'cc';c.lineWidth=.9;c.beginPath();c.moveTo(0,0);c.lineTo(0,cord);c.stroke();
  c.translate(0,cord+8*scale);
  glow(c,0,0,34*scale,gold);
  const lw=8.5*scale,lh=13.5*scale;
  const lg=c.createRadialGradient(0,-lh*.1,1,0,0,lh*1.1);
  lg.addColorStop(0,'#fffaf0');lg.addColorStop(.52,blossom+'e8');lg.addColorStop(1,rose+'d0');
  c.beginPath();c.ellipse(0,0,lw,lh,0,0,TAU);finish(c,lg,gold,.75);
  c.strokeStyle=gold+'88';c.lineWidth=.55;
  c.beginPath();c.moveTo(-lw*.78,-lh*.42);c.quadraticCurveTo(0,-lh*.3,lw*.78,-lh*.42);
  c.moveTo(-lw*.92,0);c.quadraticCurveTo(0,lh*.12,lw*.92,0);
  c.moveTo(-lw*.78,lh*.42);c.quadraticCurveTo(0,lh*.52,lw*.78,lh*.42);c.stroke();
  c.fillStyle='#2f1a2d';c.fillRect(-lw*.55,-lh-1.5,lw*1.1,2.6);c.fillRect(-lw*.48,lh-1,lw*.96,2.2);
  c.strokeStyle=gold;c.lineWidth=.75;c.beginPath();c.moveTo(0,lh+1.2);c.lineTo(0,lh+9*scale);c.stroke();
  c.restore();
 }

 // 9. Lush, varied botanical cherry blossom bouquets & buds (organic overlapping spray).
 const sprays=[
  // Left canopy (dense near root, airy toward tips)
  [w*.02,h*.17,1.25],[w*.06,h*.13,1.35],[w*.10,h*.15,1.22],[w*.14,h*.10,1.28],[w*.18,h*.08,1.15],
  [w*.22,h*.07,1.18],[w*.27,h*.08,1.04],[w*.31,h*.08,.82],[w*.16,h*.17,1.18],[w*.22,h*.19,1.25],
  [w*.27,h*.21,1.16],[w*.32,h*.23,1.12],[w*.37,h*.23,1.02],[w*.42,h*.21,.92],[w*.46,h*.19,.74],
  [w*.27,h*.29,.96],[w*.24,h*.36,.88],[w*.22,h*.41,.72],[w*.05,h*.28,1.05],[w*.08,h*.35,.98],
  [w*.12,h*.42,.86],[w*.16,h*.46,.68],[w*.39,h*.32,.78],
  // Right canopy framing the luminous moon
  [w*.97,h*.12,1.28],[w*.92,h*.09,1.32],[w*.87,h*.11,1.22],[w*.82,h*.10,1.18],[w*.77,h*.13,1.12],
  [w*.71,h*.16,1.06],[w*.65,h*.17,.96],[w*.60,h*.15,.82],[w*.56,h*.14,.68],
  [w*.88,h*.22,1.06],[w*.92,h*.30,.95],[w*.93,h*.37,.78],[w*.70,h*.25,.88],[w*.64,h*.30,.74],
 ];
 const baseR=Math.max(5.5,Math.min(12.2,w*.0132));
 sprays.forEach(([cx,cy,sz],idx)=>{
  const dx=Math.sin(t*.42+idx*.5)*1.3,dy=Math.cos(t*.38+idx*.7)*.9;
  const r0=baseR*sz*1.18;
  // Asymmetric multi-blossom cluster: deep rose shadow -> soft blush -> sunlit ivory top bloom.
  const sub=[
   [-r0*.78,r0*.28,.76,rose+'d8',.72],
   [r0*.72,-r0*.32,.84,blossom+'e4',.82],
   [-r0*.18,-r0*.62,.68,'#f8cde0e0',.78],
   [r0*.12,r0*.08,1.0,ivory+'f4',.92],
  ];
  sub.forEach(([ox,oy,mult,fill,alpha],k)=>{
   if(sz<.85&&k===2)return;
   sakuraBlossom(c,cx+ox+dx,cy+oy+dy,r0*mult,idx*1.23+k*1.15+Math.sin(t*.35+idx)*.04,fill,k===3?'#c96787':'#863457',gold,alpha);
  });
  if(idx%3===0){
   sakuraBud(c,cx+r0*1.1+dx,cy+r0*.55+dy,r0*.42,.6+idx*.5,blossom+'e0',gold);
  }
 });

 // 10. Drifting tumbling sakura petals & rising celestial stardust motes.
 for(let i=0;i<32;i++){
  const speed=.017+(i%5)*.0045,p=(t*speed+i/32)%1;
  const x=((i*91.3+p*w*.26+Math.sin(t*.46+i*1.7)*20)%w+w)%w;
  const y=-12+p*(h+24);
  const r=(2.1+(i%4)*.7)*Math.max(.75,Math.min(1.25,scale*1.1));
  const flutter=.34+.66*Math.abs(Math.cos(t*1.1+i*2.1));
  c.save();c.globalAlpha=Math.sin(p*Math.PI)*(.42+(i%3)*.12);
  c.translate(x,y);c.rotate(p*5.5+i);c.scale(1,flutter);
  petal(c,0,0,r,0,i%3===0?ivory:i%3===1?blossom:'#fad6e5',gold);
  c.restore();
 }
 for(let i=0;i<16;i++){
  const p=(t*.022+i/16)%1;
  const x=(i*127.1+Math.sin(t*.35+i)*14)%w,y=h*(.94-p*.74);
  c.globalAlpha=Math.sin(p*Math.PI)*.46;
  star(c,x,y,i%3===0?2.1:1.2,i%2?ivory:gold);
 }
 c.restore();
}
export function drawSignatureAquarium(c,id,w,h,t){
 const set=collection(id);if(!isSignature(set))return false;const[a,b,gold,deep]=set.colors;
 if(set.motif==='sakura'){drawEternalSakuraAquarium(c,w,h,t,set.colors);return true;}
 c.save();const wash=c.createLinearGradient(0,0,0,h);wash.addColorStop(0,b+'40');wash.addColorStop(1,deep+'80');c.fillStyle=wash;c.fillRect(0,0,w,h);
 for(let i=0;i<5;i++){const x=w*(.12+i*.19),top=h*(.32+(i%2)*.13);c.globalAlpha=.38;c.strokeStyle=gold;c.lineWidth=.8;
  if(set.motif==='crystal'){c.beginPath();c.moveTo(x-w*.06,h*.95);c.lineTo(x-w*.04,top);c.quadraticCurveTo(x,top-h*.1,x+w*.04,top);c.lineTo(x+w*.06,h*.95);finish(c,deep+'90',gold,.8);crystal(c,x,top+h*.15,Math.min(w*.025,18),a,b,gold);for(let j=0;j<4;j++){c.beginPath();c.moveTo(x+w*.055,h*.94);c.quadraticCurveTo(x+w*(.07+j*.01),h*(.83-j*.04),x+w*(.08+j*.014),h*(.8-j*.04));finish(c,null,a,.8);}}
  else{drawSignatureGlyph(c,set.motif,x,top,Math.min(w*.055,37),t+i,set.colors);c.beginPath();c.moveTo(x,h*.94);c.lineTo(x,top+25);finish(c,null,gold,.6);}
 }
 for(let i=0;i<24;i++){const p=(t*.025+i/24)%1,x=(i*73.7)%w,y=(1-p)*h;c.globalAlpha=Math.sin(p*Math.PI)*.4;star(c,x,y,i%5===0?2:1,a);}c.restore();return true;
}
export function signatureIllustration(set,key){
 if(!isSignature(set))return null;const[a,b,gold,deep,water]=set.colors;
 const arc=(x,s)=>`<g transform="translate(${x} 170) scale(${s})" fill="${deep}" stroke="${gold}" stroke-width="1.2"><path d="M-49 124V0Q0-88 49 0V124H30V5Q0-48-30 5V124Z"/><path d="M-55 124H55M-55 115H55M-42-2H-28M28-2H42" fill="none"/></g>`;
 let landmark='';
 if(set.motif==='voyager')landmark=`<g fill="none" stroke="${gold}"><ellipse cx="620" cy="130" rx="137" ry="74" transform="rotate(-22 620 130)"/><ellipse cx="620" cy="130" rx="112" ry="105" stroke-dasharray="1 8"/><path d="M474 171L533 72L601 108L638 32L701 93L756 61M533 72L554 198L648 227L701 93" stroke-opacity=".7"/></g><g fill="${a}">${[[474,171],[533,72],[601,108],[638,32],[701,93],[756,61],[554,198],[648,227]].map(([x,y],i)=>`<path d="M${x} ${y-5}L${x+2} ${y-1}L${x+5} ${y}L${x+1} ${y+2}L${x} ${y+5}L${x-2} ${y+1}L${x-5} ${y}L${x-1} ${y-2}Z"/><circle cx="${x}" cy="${y}" r="${12+i%3*4}" fill="url(#${key}-glow)"/>`).join('')}</g>`;
 if(set.motif==='sakura')landmark=cherryTree(key)+`<g stroke="${gold}"><path d="M431 282V165H500V282M421 164Q465 139 509 164M435 176H496" fill="${deep}"/><path d="M568 151V183M560 183H576V204H560Z" fill="${a}" fill-opacity=".5"/><path d="M710 126V192M703 192H717V212H703Z" fill="${a}" fill-opacity=".5"/></g>`;
 if(set.motif==='sovereign')landmark=`<ellipse cx="619" cy="138" rx="146" ry="136" fill="url(#${key}-glow)"/><circle cx="622" cy="96" r="58" fill="#070614" stroke="${gold}" stroke-opacity=".55" stroke-width="1.5"/><circle cx="634" cy="88" r="53" fill="#0e0a24" opacity=".82"/><path d="M372 280L438 148L474 205L516 74L552 152L588 46L621 18L656 54L692 146L731 62L774 198L812 132L862 280Z" fill="#090718" stroke="${gold}" stroke-opacity=".65"/><path d="M405 280L462 178L505 232L552 108L585 186L621 68L660 182L704 114L752 224L795 162L840 280Z" fill="${deep}" stroke="${a}" stroke-opacity=".35"/><path d="M558 54L572 245M621 18V270M692 146L704 275M474 205L496 276" fill="none" stroke="${a}" stroke-opacity=".4"/><path d="M460 250Q504 170 478 96Q498 158 538 238M658 248Q692 156 668 82Q704 152 728 242M544 268Q574 184 556 118" fill="none" stroke="#04030c" stroke-width="14" stroke-linecap="round" opacity=".55"/><path d="M478 98Q500 54 472 24M670 84Q688 42 664 16M556 118Q538 78 564 46" fill="none" stroke="#080614" stroke-width="7" stroke-linecap="round" opacity=".52"/><g fill="#05040d" stroke="${a}" stroke-opacity=".42" stroke-width=".8"><path d="M454 88q-14-12-27-2 13 2 22 10 10-8 23-9-13-11-18 1Z"/><path d="M532 58q-11-9-22-1 10 1 18 8 8-7 19-8-10-8-15 1Z"/><path d="M712 72q-13-10-25-1 12 1 20 9 9-7 21-8-11-10-16 0Z"/><path d="M768 112q-10-8-19-1 9 1 15 7 7-5 16-6-9-7-12 0Z"/></g><ellipse cx="621" cy="172" rx="124" ry="28" fill="none" stroke="${a}" stroke-opacity=".38"/>`;
 if(set.motif==='divine')landmark=`<circle cx="620" cy="135" r="105" fill="#8ba9e9" fill-opacity=".13"/><circle cx="620" cy="135" r="100" fill="none" stroke="#b7c9fa" stroke-opacity=".4"/><g stroke="#dbca9c" stroke-width="1">${[-1,1].map(side=>`<g transform="translate(620 143) scale(${side} 1)"><path d="M9 10Q42-73 164-105Q150-43 120-14Q74 32 9 10Z" fill="#c4d5f0" fill-opacity=".57"/>${Array.from({length:8},(_,j)=>`<path d="M${10+j*2} ${10-j*.4}Q${71+j*7} ${-4-j*7} ${151-j*9} ${-89+j*8}Q${120-j*3} ${-6+j*2} ${10+j*2} ${10-j*.4}Z" fill="${j%2?'#e9eeff':'#a6bcdf'}" fill-opacity=".56"/>`).join('')}</g>`).join('')}</g><g stroke="#d5c596" stroke-width="1"><path d="M605 120Q620 113 635 120L645 175L657 236Q621 253 583 236L597 175Z" fill="#bdc9e5"/><path d="M608 124Q616 159 605 190L596 238M628 124Q620 178 639 241M613 143L624 143L632 238M603 193Q619 210 640 197" fill="none" stroke="#899fc6"/><path d="M604 124Q584 146 572 157L581 163Q601 153 611 137M635 124Q653 146 666 155L658 163Q641 151 629 137" fill="#dfe9fa"/><path d="M614 104V119Q620 125 626 118V104" fill="#dfe9fa"/><ellipse cx="620" cy="94" rx="13" ry="16" fill="#e0e9fa"/><path d="M607 94Q605 70 625 77Q637 78 634 96L628 84L611 86Z" fill="#9aafd3"/><path d="M613 97H617M624 97H628M617 104Q621 107 624 104" fill="none" stroke="#8193b7"/><ellipse cx="620" cy="65" rx="25" ry="6" fill="none" stroke="#f0d596" stroke-width="1.6"/><circle cx="620" cy="149" r="6" fill="#f3dca2"/><path d="M583 239H657V250H583ZM577 250H663V262H577ZM568 262H672V276H568Z" fill="#8099be"/><path d="M575 267H665M586 246H654" fill="none" stroke="#cedaf1"/></g>`;

 if(set.motif==='crystal')landmark=arc(450,.85)+arc(620,1.15)+arc(788,.85)+`<g stroke="${gold}" stroke-width="1" fill="${b}" fill-opacity=".6">${[505,555,688,738].map((x,i)=>`<path d="M${x} 272L${x-13} 153L${x} ${97+i%2*27}L${x+16} 157L${x+10} 272Z"/><path d="M${x} ${97+i%2*27}V272" fill="none" stroke="${a}"/>`).join('')}</g><path d="M370 286Q356 244 372 228M372 258L351 245M376 270L397 239M835 280Q857 245 840 213M849 247L871 222" fill="none" stroke="${a}" stroke-width="2"/>`;
 const stars=Array.from({length:45},(_,i)=>`<circle cx="${(i*137.3+23)%900}" cy="${18+(i*59.1)%238}" r="${i%7===0?1.5:.6}" fill="${i%3?a:gold}" opacity="${.2+(i%4)*.15}"/>`).join('');
 const waves=Array.from({length:15},(_,i)=>`<path d="M0 ${283+i*10}Q225 ${274+i*10} 450 ${286+i*10}T900 ${282+i*10}" stroke="${i%3?water:gold}" stroke-width="${i%4?.5:1}" fill="none" opacity=".18"/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440" class="celestial-poster signature-poster" role="img" aria-label="${set.name.replace(/'/g,'&#39;')} illustrated collection"><defs><linearGradient id="${key}-sky" x2="1" y2="1"><stop stop-color="${deep}"/><stop offset=".55" stop-color="#0a182c"/><stop offset="1" stop-color="${deep}"/></linearGradient><radialGradient id="${key}-glow"><stop stop-color="${a}" stop-opacity=".5"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient><linearGradient id="${key}-sea" x2="0" y2="1"><stop stop-color="${water}" stop-opacity=".17"/><stop offset="1" stop-color="${deep}"/></linearGradient><clipPath id="${key}-reflection"><rect y="278" width="900" height="162"/></clipPath></defs><rect width="900" height="440" fill="url(#${key}-sky)"/><ellipse cx="620" cy="140" rx="290" ry="210" fill="url(#${key}-glow)"/><g class="signature-sky">${stars}</g><g>${landmark}</g><g clip-path="url(#${key}-reflection)" opacity=".1"><g transform="translate(0 555) scale(1 -1)">${landmark}</g></g><rect y="278" width="900" height="162" fill="url(#${key}-sea)"/><path d="M0 278H900" stroke="${a}" stroke-opacity=".28" stroke-width=".7"/>${waves}</svg>`;
}
