const TAU=Math.PI*2;
export function thermalVentPose(index,width,surfaceY){return{x:width*(.12+((index*37%73)/100)),y:surfaceY+1600+index*2400};}
export function calderaSmokeColor(time,offset,age){
 const warmth=(.5+.5*Math.sin((time+offset)*.035))*Math.exp(-age/95)*.56;
 return {r:Math.round(68+181*warmth),g:Math.round(64+51*warmth),b:Math.round(60-38*warmth),alpha:Math.sin(Math.PI*age/150)*(.33+warmth*.18)};
}
export function drawCalderaThermalVents(ctx,width,surfaceY,cameraY,height,time){
 const first=Math.max(0,Math.floor((cameraY-surfaceY-1600)/2400));
 ctx.save();try{
  for(let i=first;i<=first+1;i++){
   const v=thermalVentPose(i,width,surfaceY),y=v.y-cameraY;
   if(y< -30||y>height+230)continue;
   const glow=ctx.createRadialGradient(v.x,y-65,8,v.x,y-65,145);
   glow.addColorStop(0,'rgba(235,103,60,.12)');glow.addColorStop(1,'rgba(235,103,60,0)');
   ctx.fillStyle=glow;ctx.beginPath();ctx.arc(v.x,y-65,145,0,TAU);ctx.fill();
   ctx.fillStyle='#70534a';ctx.beginPath();ctx.moveTo(v.x-31,y+12);ctx.lineTo(v.x-12,y-7);ctx.lineTo(v.x-7,y-27);ctx.lineTo(v.x+7,y-24);ctx.lineTo(v.x+12,y-5);ctx.lineTo(v.x+32,y+12);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#dc985f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(v.x-8,y-25);ctx.lineTo(v.x+7,y-24);ctx.stroke();
   for(let e=0;e<10;e++){const p=((time*13+e*23+i*37)%210)/210,ex=v.x+Math.sin(e*2.4+time*.23+i)*(8+p*24),ey=y-22-p*210;
    ctx.fillStyle=`rgba(246,157,99,${Math.sin(p*Math.PI)*.5})`;ctx.beginPath();ctx.arc(ex,ey,1.3+e%2*.5,0,TAU);ctx.fill();}
  }
 }finally{ctx.restore();}
}
