const TAU=Math.PI*2;
export function hazardCue(enemy){
 if(enemy.isBlackHole)return'pull';
 if((enemy.marineKind==='crab'||enemy.kind==='crab')&&['telegraph','lunge'].includes(enemy.ambushState||enemy.crabAmbushPhase))return'lunge';
 if(enemy.behavior?.attack==='dash')return'dash';if(enemy.behavior?.attack==='shoot')return'projectile';
 if(/lava_pillar|volcano|sulfur.?vent|magma.?vent/i.test(`${enemy.type||''} ${enemy.name||''}`))return'eruption';
 if(enemy.behavior?.mutant||/radiation|radioactive|irradiated/i.test(`${enemy.type||''} ${enemy.name||''}`))return'radiation';return null;
}
export function drawHazardIntent(c,enemy,cameraY=0,height=2000){
 const kind=hazardCue(enemy),attack=enemy.attackState;if(!kind)return;
 const r=enemy.radius||24,y=enemy.y-cameraY;if(y< -r*3-60||y>height+r*3+60)return;
 const reduced=!!globalThis.__starlightSettings?.reducedMotion,t=reduced?0:enemy.timer||0,phase=(t*.28)%1;
 c.save();c.translate(enemy.x,y);c.lineCap='round';c.lineJoin='round';
 if(kind==='pull'||kind==='radiation'){
  const max=kind==='pull'?r*3:r*1.9,color=kind==='pull'?'#c1a4ed':'#b8d687';
  for(let i=0;i<3;i++){const p=(phase+i/3)%1;c.globalAlpha=(1-p)*.25;c.strokeStyle=color;c.lineWidth=1.1;c.beginPath();c.arc(0,0,r*.75+p*(max-r*.75),0,TAU);c.stroke();}
  if(kind==='pull'){c.globalAlpha=.4;c.strokeStyle='#d2b6ed';for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4+t*.06);c.beginPath();c.moveTo(max*.72-6,-4);c.lineTo(max*.72-12,0);c.lineTo(max*.72-6,4);c.stroke();c.restore();}}
 }else if(kind==='eruption'){
  // The plume is decoration inside the existing collision silhouette.
  const power=.35+.65*Math.pow(.5+.5*Math.sin(t*.9),3),top=-r*(.65+power*.65),width=r*.18;
  const g=c.createLinearGradient(0,top,0,r*.3);g.addColorStop(0,'#ffc78b00');g.addColorStop(.35,'#f7995448');g.addColorStop(1,'#ffc18b88');c.fillStyle=g;c.beginPath();c.moveTo(-width,r*.3);c.bezierCurveTo(-width*1.5,-r*.2,-width*.5,top*.7,-width*.25,top);c.quadraticCurveTo(0,top-12,width*.25,top);c.bezierCurveTo(width*.5,top*.7,width*1.5,-r*.2,width,r*.3);c.fill();
  c.globalAlpha=.4;c.strokeStyle='#ffd2a2';c.lineWidth=.8;for(let i=0;i<5;i++){const p=(phase+i*.21)%1,x=Math.sin(i*2.2+t*.4)*width*1.3;c.beginPath();c.moveTo(x,top*p);c.lineTo(x+1,top*p-5);c.stroke();}
 }else if(kind==='lunge'){
  const warning=(enemy.ambushState||enemy.crabAmbushPhase)==='telegraph',dir=enemy.facing||1;
  c.strokeStyle='#ffb18f';c.globalAlpha=warning?.65:.28;c.lineWidth=1.3;
  c.beginPath();c.moveTo(-r*.8,r*.68);c.quadraticCurveTo(0,r*.9,r*.8,r*.68);c.stroke();
  for(let i=0;i<3;i++){const x=dir*(r+12+i*12);c.beginPath();c.moveTo(x-dir*5,-4);c.lineTo(x,0);c.lineTo(x-dir*5,4);c.stroke();}
 }else if(attack&&attack.warning>0){
  const angle=Math.atan2(attack.y,attack.x),urgency=1-Math.max(0,Math.min(1,attack.warning/.45));c.rotate(angle);
  if(kind==='dash'){
   const length=Math.min(340,Math.max(150,r*4.2)),half=Math.max(9,Math.min(27,r*.45));
   c.fillStyle=`rgba(231,103,123,${.035+urgency*.055})`;c.fillRect(r,-half,length,half*2);c.strokeStyle='#f393a5';c.globalAlpha=.3+urgency*.3;c.lineWidth=1;c.setLineDash([8,7]);c.beginPath();c.moveTo(r,-half);c.lineTo(r+length,-half);c.moveTo(r,half);c.lineTo(r+length,half);c.stroke();c.setLineDash([]);
   for(let i=0;i<3;i++){const x=r+40+i*(length-55)/3;c.beginPath();c.moveTo(x-7,-5);c.lineTo(x,0);c.lineTo(x-7,5);c.stroke();}
  }else{
   c.globalAlpha=.38+urgency*.35;c.strokeStyle='#efb3b7';c.lineWidth=1.3;
   for(let i=0;i<3;i++){c.beginPath();c.arc(r*.65,0,18+i*12,-.85,.85);c.stroke();}
   c.setLineDash([2,6]);c.lineWidth=.8;c.beginPath();c.moveTo(r+35,0);c.lineTo(r+145,0);c.stroke();c.setLineDash([]);
  }
 }
 c.restore();
}
