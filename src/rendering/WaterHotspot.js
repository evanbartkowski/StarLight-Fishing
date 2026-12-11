const colors=['','125,225,229','137,176,255','182,165,255','120,234,209','204,184,255','255,183,118','181,167,255'];
export function drawWaterHotspot(ctx,spot,{time,alpha,seaId,cameraY}){
 const reduced=!!globalThis.__starlightSettings?.reducedMotion,t=reduced?7:time;
 const x=spot.x,y=(reduced?(spot.baseY??spot.y):spot.y)-cameraY,color=colors[seaId]||colors[1];
 ctx.save();ctx.translate(x,y);ctx.globalAlpha*=alpha;
 // A pool of light under the water, rather than a floating marker above it.
 ctx.save();ctx.scale(1,.26);const light=ctx.createRadialGradient(0,14,2,0,14,61);
 light.addColorStop(0,`rgba(${color},.22)`);light.addColorStop(.45,`rgba(${color},.1)`);light.addColorStop(1,`rgba(${color},0)`);
 ctx.fillStyle=light;ctx.fillRect(-64,-48,128,124);ctx.restore();
 // Fish feeding just beneath the surface: silver backs, tiny tails and flashes.
 for(let i=0;i<5;i++){
  const phase=t*.42+i*1.37,fx=Math.sin(phase)*(20+i*4),fy=5+Math.cos(phase*.83+i)*3;
  ctx.save();ctx.translate(fx,fy);ctx.scale(Math.cos(phase)>=0?1:-1,1);ctx.rotate(Math.sin(phase)*.12);
  ctx.fillStyle=`rgba(${color},${.2+Math.max(0,Math.sin(phase*2))*.26})`;
  ctx.beginPath();ctx.moveTo(-5,0);ctx.quadraticCurveTo(0,-2.8,6,0);ctx.quadraticCurveTo(0,2.5,-5,0);ctx.lineTo(-8,-2.5);ctx.lineTo(-8,2.5);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(231,255,246,.48)';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(-3,-.7);ctx.quadraticCurveTo(1,-2,4,-.2);ctx.stroke();ctx.restore();
 }
 // Broken, widening arcs flow with the sea. The castable centre stays obvious.
 for(let ring=0;ring<3;ring++){
  const phase=(t*.32+ring/3)%1,rx=14+phase*41,ry=3+phase*8;
  ctx.lineWidth=1.2-phase*.55;ctx.strokeStyle=`rgba(${color},${(1-phase)*.56})`;
  ctx.beginPath();ctx.ellipse(Math.sin(t*.5+ring)*3,2,rx,ry,-.025,.12,Math.PI*.84);ctx.stroke();
  ctx.strokeStyle=`rgba(231,255,246,${(1-phase)*.5})`;
  ctx.beginPath();ctx.ellipse(0,1,rx*.92,ry,-.025,Math.PI*1.08,Math.PI*1.83);ctx.stroke();
 }
 for(let i=0;i<4;i++){
  const phase=(t*.28+i*.27)%1,px=Math.sin(i*2.7+t*.28)*32,py=3-phase*5;
  ctx.strokeStyle=`rgba(219,255,246,${Math.sin(phase*Math.PI)*.5})`;ctx.lineWidth=.7;
  ctx.beginPath();ctx.ellipse(px,py,1.1+phase,1.1+phase*.5,0,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}
