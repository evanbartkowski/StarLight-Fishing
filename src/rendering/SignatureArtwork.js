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
export function drawSignatureAquarium(c,id,w,h,t){
 const set=collection(id);if(!isSignature(set))return false;const[a,b,gold,deep]=set.colors;c.save();const wash=c.createLinearGradient(0,0,0,h);wash.addColorStop(0,b+'40');wash.addColorStop(1,deep+'80');c.fillStyle=wash;c.fillRect(0,0,w,h);
 for(let i=0;i<5;i++){const x=w*(.12+i*.19),top=h*(.32+(i%2)*.13);c.globalAlpha=.38;c.strokeStyle=gold;c.lineWidth=.8;
  if(set.motif==='sakura'){c.beginPath();c.moveTo(x,h);c.bezierCurveTo(x-w*.05,h*.6,x+w*.07,h*.45,x,top);c.moveTo(x,h*.62);c.quadraticCurveTo(x-w*.09,h*.4,x-w*.15,h*.48);finish(c,null,b,3);for(let j=0;j<9;j++)drawSignatureGlyph(c,'sakura',x+Math.sin(j*2)*w*.095,top+h*.03+j*h*.03,Math.min(8,w*.018),t+j,set.colors);}
  else if(set.motif==='crystal'){c.beginPath();c.moveTo(x-w*.06,h*.95);c.lineTo(x-w*.04,top);c.quadraticCurveTo(x,top-h*.1,x+w*.04,top);c.lineTo(x+w*.06,h*.95);finish(c,deep+'90',gold,.8);crystal(c,x,top+h*.15,Math.min(w*.025,18),a,b,gold);for(let j=0;j<4;j++){c.beginPath();c.moveTo(x+w*.055,h*.94);c.quadraticCurveTo(x+w*(.07+j*.01),h*(.83-j*.04),x+w*(.08+j*.014),h*(.8-j*.04));finish(c,null,a,.8);}}
  else{drawSignatureGlyph(c,set.motif,x,top,Math.min(w*.055,37),t+i,set.colors);c.beginPath();c.moveTo(x,h*.94);c.lineTo(x,top+25);finish(c,null,gold,.6);}
 }
 for(let i=0;i<24;i++){const p=(t*.025+i/24)%1,x=(i*73.7)%w,y=(1-p)*h;c.globalAlpha=Math.sin(p*Math.PI)*.4;if(set.motif==='sakura')petal(c,x,y,2,p*7,a,gold);else star(c,x,y,i%5===0?2:1,a);}c.restore();return true;
}
export function signatureIllustration(set,key){
 if(!isSignature(set))return null;const[a,b,gold,deep,water]=set.colors;
 const arc=(x,s)=>`<g transform="translate(${x} 170) scale(${s})" fill="${deep}" stroke="${gold}" stroke-width="1.2"><path d="M-49 124V0Q0-88 49 0V124H30V5Q0-48-30 5V124Z"/><path d="M-55 124H55M-55 115H55M-42-2H-28M28-2H42" fill="none"/></g>`;
 let landmark='';
 if(set.motif==='voyager')landmark=`<g fill="none" stroke="${gold}"><ellipse cx="620" cy="130" rx="137" ry="74" transform="rotate(-22 620 130)"/><ellipse cx="620" cy="130" rx="112" ry="105" stroke-dasharray="1 8"/><path d="M474 171L533 72L601 108L638 32L701 93L756 61M533 72L554 198L648 227L701 93" stroke-opacity=".7"/></g><g fill="${a}">${[[474,171],[533,72],[601,108],[638,32],[701,93],[756,61],[554,198],[648,227]].map(([x,y],i)=>`<path d="M${x} ${y-5}L${x+2} ${y-1}L${x+5} ${y}L${x+1} ${y+2}L${x} ${y+5}L${x-2} ${y+1}L${x-5} ${y}L${x-1} ${y-2}Z"/><circle cx="${x}" cy="${y}" r="${12+i%3*4}" fill="url(#${key}-glow)"/>`).join('')}</g>`;
 if(set.motif==='sakura')landmark=`<circle cx="658" cy="99" r="66" fill="url(#${key}-glow)"/><g fill="none" stroke="${gold}" stroke-width="1.8"><path d="M830 287Q746 241 789 154Q813 93 739 49M789 154Q744 108 681 131M796 114Q847 56 892 89M753 231Q700 196 645 218"/></g><g>${Array.from({length:40},(_,i)=>{const x=668+(i*47)%226,y=49+(i*31)%192;return `<g transform="translate(${x} ${y})" fill="${i%3?a:b}" stroke="${gold}" stroke-width=".5">${Array.from({length:5},(_,j)=>`<path d="M0 0Q-12-13 0-14Q12-13 0 0Z" transform="rotate(${j*72})"/>`).join('')}<circle r="2" fill="${gold}"/></g>`;}).join('')}</g><g stroke="${gold}"><path d="M431 282V165H500V282M421 164Q465 139 509 164M435 176H496" fill="${deep}"/><path d="M570 84V130M562 130H578V151H562Z" fill="${a}" fill-opacity=".5"/><path d="M608 118V165M601 165H615V185H601Z" fill="${a}" fill-opacity=".5"/></g>`;
 if(set.motif==='sovereign')landmark=`<ellipse cx="619" cy="143" rx="131" ry="130" fill="url(#${key}-glow)"/><path d="M425 278L487 136L520 215L558 54L586 163L621 19L657 160L691 57L728 211L760 130L820 278Z" fill="${deep}" stroke="${gold}" stroke-opacity=".65"/><path d="M558 54L572 245L621 280L691 57M621 19V263M487 136L520 277M760 130L728 277" fill="none" stroke="${a}" stroke-opacity=".45"/><ellipse cx="621" cy="170" rx="111" ry="28" fill="none" stroke="${a}" stroke-opacity=".4"/>`;
 if(set.motif==='divine')landmark=`<circle cx="619" cy="128" r="84" fill="none" stroke="${gold}" stroke-width="1.4"/><circle cx="619" cy="128" r="100" fill="none" stroke="${a}" stroke-dasharray="1 7"/>${[-1,1].map(side=>`<g transform="translate(619 151) scale(${side} 1)" fill="${a}" fill-opacity=".3" stroke="${gold}">${Array.from({length:9},(_,i)=>`<path d="M8 15Q${65+i*8} ${-45-i*6} ${88+i*8} ${-79+i*9}Q${81+i*8} ${-9+i*5} 8 15Z"/>`).join('')}</g>`).join('')}${arc(620,.8)}<path d="M598 240H642M590 251H650M582 263H658" stroke="${gold}" fill="none"/>`;
 if(set.motif==='crystal')landmark=arc(450,.85)+arc(620,1.15)+arc(788,.85)+`<g stroke="${gold}" stroke-width="1" fill="${b}" fill-opacity=".6">${[505,555,688,738].map((x,i)=>`<path d="M${x} 272L${x-13} 153L${x} ${97+i%2*27}L${x+16} 157L${x+10} 272Z"/><path d="M${x} ${97+i%2*27}V272" fill="none" stroke="${a}"/>`).join('')}</g><path d="M370 286Q356 244 372 228M372 258L351 245M376 270L397 239M835 280Q857 245 840 213M849 247L871 222" fill="none" stroke="${a}" stroke-width="2"/>`;
 const stars=Array.from({length:45},(_,i)=>`<circle cx="${(i*137.3+23)%900}" cy="${18+(i*59.1)%238}" r="${i%7===0?1.5:.6}" fill="${i%3?a:gold}" opacity="${.2+(i%4)*.15}"/>`).join('');
 const waves=Array.from({length:15},(_,i)=>`<path d="M0 ${283+i*10}Q225 ${274+i*10} 450 ${286+i*10}T900 ${282+i*10}" stroke="${i%3?water:gold}" stroke-width="${i%4?.5:1}" fill="none" opacity=".18"/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440" class="celestial-poster signature-poster" role="img" aria-label="${set.name.replace(/'/g,'&#39;')} illustrated collection"><defs><linearGradient id="${key}-sky" x2="1" y2="1"><stop stop-color="${deep}"/><stop offset=".55" stop-color="#0a182c"/><stop offset="1" stop-color="${deep}"/></linearGradient><radialGradient id="${key}-glow"><stop stop-color="${a}" stop-opacity=".5"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient><linearGradient id="${key}-sea" x2="0" y2="1"><stop stop-color="${water}" stop-opacity=".17"/><stop offset="1" stop-color="${deep}"/></linearGradient><clipPath id="${key}-reflection"><rect y="278" width="900" height="162"/></clipPath></defs><rect width="900" height="440" fill="url(#${key}-sky)"/><ellipse cx="620" cy="140" rx="290" ry="210" fill="url(#${key}-glow)"/><g class="signature-sky">${stars}</g><g>${landmark}</g><g clip-path="url(#${key}-reflection)" opacity=".1"><g transform="translate(0 555) scale(1 -1)">${landmark}</g></g><rect y="278" width="900" height="162" fill="url(#${key}-sea)"/><path d="M0 278H900" stroke="${a}" stroke-opacity=".28" stroke-width=".7"/>${waves}</svg>`;
}
