// Enemy warnings use a hollow crimson perimeter, never a collectible's gold bloom.
let texture=null;
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
function glow(){
 if(texture)return texture;
 const c=globalThis.document?.createElement?.('canvas');if(!c)return null;c.width=c.height=160;const p=c.getContext('2d');if(!p)return null;
 const g=p.createRadialGradient(80,80,0,80,80,76);g.addColorStop(0,'#f43f5e00');g.addColorStop(.57,'#f43f5e00');g.addColorStop(.72,'#f43f5e50');g.addColorStop(.86,'#ef444426');g.addColorStop(1,'#ef444400');p.fillStyle=g;p.fillRect(0,0,160,160);texture=c;return c;
}
export function drawThreatAura(ctx,time,radius,{colossal=false,quiet=false}={}){
 const t=reduced?.matches?0:time,r=radius*1.16+3,pulse=.5+.5*Math.sin(t*1.8),sprite=glow();
 ctx.save();try{
  ctx.globalAlpha*=quiet ? .68 : 1;
  if(sprite){ctx.save();ctx.globalAlpha*=.65+pulse*.12;ctx.drawImage(sprite,-r*1.25,-r*1.25,r*2.5,r*2.5);ctx.restore();}
  ctx.strokeStyle=`rgba(255,87,112,${.66+pulse*.17})`;ctx.lineWidth=colossal?2.1:1.5;ctx.setLineDash([6,5]);ctx.lineDashOffset=-t*3;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#ff6079';
  for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2+Math.PI/4);ctx.beginPath();ctx.moveTo(r+2,-3);ctx.lineTo(r+8,0);ctx.lineTo(r+2,3);ctx.closePath();ctx.fill();ctx.restore();}
 }finally{ctx.restore();}
}
