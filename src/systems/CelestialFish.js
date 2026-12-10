export const hasCelestialAppearance=item=>item?.isCelestial===true||(item?.isCelestial===undefined&&String(item?.name||'').startsWith('Celestial · '));
export function applyCelestial(fish,{price=true}={}) {
 if(fish.isCelestial)return true;
 fish.isCelestial=true;fish.celestialValueMultiplier=2;
 fish.name=`Celestial · ${fish.name}`;
 fish.lore=`${fish.lore||''} The Heart of the Ocean has woven a living constellation through its fins. Its light belongs to a sky beneath the sea.`.trim();
 if(price)fish.value=Math.round(fish.value*2);
 return true;
}
export function rollCelestial(fish,chance=0,random=Math.random){
 return chance>0&&fish.zone>=1&&fish.zone<=7&&!fish.isThief&&!fish.isGodTier&&!fish.isMythic&&!fish.species?.isLeviathan&&!fish.isSpecialDeep&&random()<chance&&applyCelestial(fish);
}
// An open constellation and silk wake preserve the creature's own silhouette.
export function drawCelestialMantle(ctx,fish,time=0){
 if(!fish.isCelestial)return;
 ctx.save();
 try{
  const t=globalThis.__starlightSettings?.reducedMotion?0:time;
  const ribbon=ctx.createLinearGradient(-60,-20,20,16);
  ribbon.addColorStop(0,'#7770d400');ribbon.addColorStop(.5,'#b6bcf575');ribbon.addColorStop(1,'#e4f5ff18');
  ctx.fillStyle=ribbon;ctx.strokeStyle='#c7d8ff99';ctx.lineWidth=.8;
  const drift=Math.sin(t*.7)*4;
  ctx.beginPath();ctx.moveTo(5,-9);ctx.bezierCurveTo(-18,-31+drift,-34,7,-66,-14+drift);ctx.bezierCurveTo(-39,11,-22,-4,7,7);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(4,-10);ctx.bezierCurveTo(-18,-30+drift,-35,6,-65,-14+drift);ctx.stroke();
  ctx.strokeStyle='#dfc99585';ctx.beginPath();ctx.ellipse(0,0,37,22,-.25,Math.PI*.95,Math.PI*1.9);ctx.stroke();
  for(let i=0;i<6;i++){
   const a=i*.8+t*.08,x=Math.cos(a)*37,y=Math.sin(a)*22,r=i%2?1.6:2.6;
   ctx.fillStyle=i%2?'#f4deb4':'#e7eeff';ctx.globalAlpha=.65+Math.sin(t*.8+i)*.22;
   ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.45,y-r*.3);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();ctx.fill();
  }
 }finally{ctx.restore();}
}
