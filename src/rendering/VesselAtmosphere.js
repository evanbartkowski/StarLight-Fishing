import {waterLight} from './WaterLight.js';
const TAU=Math.PI*2;
export function drawVesselSignature(c,layout,pal,time=0){
 if(globalThis.__starlightSettings?.reducedMotion)time=0;
 const v=layout.tier||0,w=layout.halfWidth||70,style=pal.hullStyle;
 if(style==='submarine'||(style==='standard'&&v===0))return; // Submarines own their silhouette; starter dinghy stays humble and unornamented.
 c.save();c.strokeStyle=pal.trim;c.fillStyle=pal.hull;c.lineWidth=1;c.lineJoin='round';
 if(style==='standard'){
  // A rising stem evolves into a carved figurehead; it stays outside pet perches.
  const x=w*.91,h=5+v*1.7;c.beginPath();c.moveTo(x,-3);c.bezierCurveTo(x+9,-h*.35,x+10,-h,x+5,-h-3);c.quadraticCurveTo(x+17,-h-1,x+17,-h-9);c.quadraticCurveTo(x+23,-h+5,x+9,-h+9);c.lineTo(x+3,5);c.closePath();c.fill();c.stroke();
  if(v>=3){c.strokeStyle=pal.trim;c.lineWidth=.75;for(let i=0;i<3;i++){const xx=-w*.62+i*9;c.beginPath();c.moveTo(xx,-12);c.lineTo(xx,-23-v*.7);c.stroke();}c.beginPath();c.moveTo(-w*.66,-21-v*.7);c.quadraticCurveTo(-w*.5,-27-v*.7,-w*.35,-21-v*.7);c.stroke();}
  if(v>=5){const x=-w*.72,y=-30-(v-5)*7;c.beginPath();c.moveTo(x,-11);c.lineTo(x,y-12);c.stroke();c.fillStyle=pal.sail;c.beginPath();c.moveTo(x,y-12);c.quadraticCurveTo(x+12,y-15+Math.sin(time*.6)*1.1,x+25,y-9);c.lineTo(x+13,y-5);c.lineTo(x,y-6);c.closePath();c.fill();c.stroke();}
  if(v>=7){c.strokeStyle=pal.trim;c.lineWidth=.9;c.beginPath();c.ellipse(w*.93,-21,9+(v-7)*3,4,-.5,Math.PI*.8,TAU+Math.PI*.25);c.stroke();for(let i=0;i<3;i++){const x=w*.9+i*3;c.beginPath();c.moveTo(x,-19-i*2);c.lineTo(x+1,-28-i*2);c.stroke();}}
 }else if(v>=4){
  // Extra carved ribs evolve with all themed hulls without moving their rigs or seats.
  const side=style==='chinese_junk'?-1:1;for(let i=0;i<3;i++){const x=side*w*(.72+i*.045);c.beginPath();c.moveTo(x,3);c.quadraticCurveTo(x+side*7,-9,x+side*4,-20-v);c.stroke();}
 }
 c.restore();
}
export function drawDeckIllumination(c,layout,pal,night=0,time=0){
 if(globalThis.__starlightSettings?.reducedMotion)time=0;
 const v=layout.tier||0,w=layout.halfWidth||70,isSub=pal.hullStyle==='submarine',strength=Math.max(0,Math.min(1,night));
 if(pal.hullStyle==='standard'&&v===0){
  // Humble weathered iron hand-lantern resting low on the bow gunwale (no tall ornate brass davit).
  const x=w*.46,y=-12.8;
  c.save();
  if(strength>0){waterLight(c,x,y,26,pal.glow||'#f3cf8a',strength*(.32+Math.sin(time*.8+x)*.015),.58);waterLight(c,x*.6,y+12,32,pal.glow||'#f3cf8a',strength*.11,.24);}
  c.fillStyle='#2a2420';c.strokeStyle='#544538';c.lineWidth=.75;
  c.fillRect(x-2.4,y-4.5,4.8,5.6);c.strokeRect(x-2.4,y-4.5,4.8,5.6);
  c.fillStyle=strength>.2?'#ffe3a6':'#cbb992';c.globalAlpha=.55+strength*.45;c.fillRect(x-1.4,y-3.4,2.8,3.4);c.globalAlpha=1;
  c.strokeStyle='#4b3e33';c.lineWidth=.8;c.beginPath();c.arc(x,y-4.6,2,Math.PI,0);c.stroke();
  c.restore();
  return;
 }
 const positions=isSub?[[-w*.35,1]]:v<2?[[w*.43,-9]]:[[-w*.66,-10],[w*.67,-10]];
 c.save();for(const[x,y]of positions){
  if(strength>0){waterLight(c,x,y,34+v*2,pal.glow||'#f5d098',strength*(.35+Math.sin(time*.8+x)*.015),.62);waterLight(c,x* .6,y+13,42,pal.glow||'#f5d098',strength*.13,.25);}
  if(isSub)continue;c.strokeStyle=pal.trim;c.lineWidth=.7;c.beginPath();c.moveTo(x,y+11);c.lineTo(x,y-5);c.quadraticCurveTo(x+6,y-9,x+8,y-3);c.stroke();c.fillStyle='#2c313b';c.fillRect(x+4,y-2,7,10);c.strokeRect(x+4,y-2,7,10);c.fillStyle=strength>.2?'#ffe4ad':'#d8c79f';c.globalAlpha=.65+strength*.35;c.fillRect(x+5.5,y,4,6);c.globalAlpha=1;c.strokeStyle=pal.trim;c.beginPath();c.moveTo(x+7.5,y);c.lineTo(x+7.5,y+6);c.stroke();
 }c.restore();
}
