// Small reusable light stamps. No full-screen blur or pixel readback in the game loop.
const stamps=new Map();
export function waterLight(ctx,x,y,r,color='#9cebe1',alpha=.18,stretch=1){
 if(!Number.isFinite(x+y+r)||r<=0||alpha<=0)return;
 const key=/^#[\da-f]{6}$/i.test(color)?color:'#9cebe1';let stamp=stamps.get(key);
 if(!stamp){
  const canvas=globalThis.document?.createElement?.('canvas');if(!canvas)return;canvas.width=canvas.height=128;const c=canvas.getContext('2d');if(!c)return;
  const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,key+'c0');g.addColorStop(.25,key+'70');g.addColorStop(.65,key+'1c');g.addColorStop(1,key+'00');c.fillStyle=g;c.fillRect(0,0,128,128);stamp=canvas;
  if(stamps.size>=24)stamps.delete(stamps.keys().next().value);stamps.set(key,stamp);
 }
 ctx.save();ctx.globalAlpha*=Math.max(0,Math.min(1,alpha));ctx.globalCompositeOperation='screen';ctx.drawImage(stamp,x-r,y-r*stretch,r*2,r*2*stretch);ctx.restore();
}
