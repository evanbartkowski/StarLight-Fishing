import {shape,oval,line,linear,TAU} from './CreatureInk.js';

// The colony contracts from its leading zooid toward the trailing zooids.
export function salpChainPose(time=0){return Array.from({length:6},(_,i)=>{const phase=time*1.3-i*.72;return{x:30-i*11.4,y:Math.sin(time*.55-i*.58)*5,angle:Math.cos(time*.55-i*.58)*.16,contraction:1+Math.sin(phase)*.065};});}
export function tardigradeLegs(time=0){
 const xs=[11,1,-9,-17.5];
 return [-1,1].flatMap(side=>xs.map((x,i)=>{
  const a=time*1.35+i*1.18+(side<0?2.1:0);
  const swing=Math.sin(a)*1.75,lift=Math.max(0,Math.cos(a))*2.2;
  const back=i===3?-5.5:i===0?1.8:0;
  return{
   side,index:i,
   hip:{x,y:side<0?4:6.5},
   knee:{x:x+back*.45+swing*.55,y:(side<0?9.2:11.6)-lift*.45},
   foot:{x:x+back+swing,y:(side<0?13.2:17.2)-lift},
  };
 }));
}
export function drawSalpChain(c,t=0){
 const nodes=salpChainPose(t);c.save();c.lineCap='round';c.lineJoin='round';
 line(c,p=>{nodes.forEach((n,i)=>i?p.lineTo(n.x,n.y):p.moveTo(n.x,n.y));},'#92d9da4d',3);
 for(let i=nodes.length-1;i>=0;i--){const n=nodes[i];c.save();c.translate(n.x,n.y);c.rotate(n.angle);c.scale(n.contraction,1/n.contraction);
  const body=linear(c,0,-9,0,9,'#c8eeed77','#416e9e55');
  shape(c,p=>{p.moveTo(-6,-5);p.bezierCurveTo(-4,-10,5,-10,7,-5);p.quadraticCurveTo(10,0,7,5);p.bezierCurveTo(4,10,-4,10,-6,5);p.quadraticCurveTo(-9,0,-6,-5);},body,'#a9e9e38c',.6);
  // Oblique muscle bands wrap the barrel, with a separate inhalant/exhalant aperture.
  for(const x of [-3,0,3])line(c,p=>{p.moveTo(x-1,-7);p.bezierCurveTo(x+4,-4,x-4,4,x+1,7);},'#b8f3ed88',.6);
  oval(c,6,0,1.1,3.2,'#122d4b55','#b3d6ef66',.5);oval(c,-6,0,.8,2.7,'#122d4b55','#a9ead766',.5);
  oval(c,1,3.6,2.25,2.6,linear(c,0,1,2,7,'#f6d29c','#b7839a'));
  const pulse=.5+Math.sin(t*1.3-i*.72)*.15;c.globalAlpha=pulse;oval(c,-.5,-1,3.4,4,'#7ce6e977');c.globalAlpha=1;oval(c,-1,-2,1,1.1,'#e5fff2');
  line(c,p=>{p.moveTo(-4,-5);p.quadraticCurveTo(0,-9,4,-5);},'#eefff7bb',.65);c.restore();
 }c.restore();return true;
}
export function drawTrenchTardigrade(c,t=0){
 const pulse=t?Math.sin(t*1.2)*.022:0;
 const legs=tardigradeLegs(t),ink='#2b475d';
 c.save();
 try{
  c.scale(.72,.72);
  c.lineCap='round';c.lineJoin='round';
  c.scale(1+pulse*.65,1-pulse*.55);
  const drawLeg=l=>{
   const {hip:h,knee:k,foot:f,side,index}=l,far=side<0;
   const lean=index===3?-2.4:1.4;
   const fill=far?'#3e5e74':linear(c,h.x-3,h.y,f.x+2,f.y,'#c3e1ef','#628aa2');
   shape(c,p=>{
    p.moveTo(h.x-3.9,h.y-1.2);
    p.bezierCurveTo(h.x-5.1,k.y-1,f.x-3.5,f.y-2.2,f.x-2.3,f.y);
    p.quadraticCurveTo(f.x+.3,f.y+2,f.x+2.6,f.y-.2);
    p.bezierCurveTo(k.x+4.1,k.y+1,h.x+4.4,h.y+1,h.x+3.6,h.y-.8);
    p.closePath();
   },fill,far?'#243d4faa':ink,far?.55:.7);
   // Plump ankle sleeve fold & translucent rim gleam on near legs
   line(c,p=>{p.moveTo(k.x-2.5,k.y+.8);p.quadraticCurveTo(k.x+.2,k.y+2.2,k.x+2.5,k.y+.6);},far?'#233b4d88':'#2c4a6077',.65);
   if(!far)line(c,p=>{p.moveTo(h.x-2.2,h.y+.6);p.quadraticCurveTo(k.x-2.3,k.y,f.x-1.2,f.y-.6);},'#eef9ff99',.7);
   // 4 slender needle-curved tardigrade claws per foot matching SEM anatomy
   for(let j=0;j<4;j++){
    const s=(j-1.5)*.95,tipX=f.x+s*.95+lean*.55+(far?-.3:.4),tipY=f.y+4.1-Math.abs(j-1.5)*.45;
    line(c,p=>{p.moveTo(f.x+s*.65,f.y+.3);p.quadraticCurveTo(tipX+.9,f.y+2.5,tipX,tipY);},far?'#8ca7b8':'#e8f3fa',far?.5:.75);
   }
  };
  legs.filter(l=>l.side<0).forEach(drawLeg);

  // Plump four-lobed arched water-bear barrel silhouette
  const bodyGrad=c.createRadialGradient(3,-5,2,-1,-1,28);
  bodyGrad.addColorStop(0,'#e9f6fc');bodyGrad.addColorStop(.45,'#a9cfdf');bodyGrad.addColorStop(.82,'#628ca4');bodyGrad.addColorStop(1,'#35586f');
  const silhouette=p=>{
   p.moveTo(-22.5,1);
   p.bezierCurveTo(-24.2,-8.5,-17,-14.8,-9.5,-13.5);
   p.bezierCurveTo(-4,-16.5,2.5,-16,7.5,-13.6);
   p.bezierCurveTo(13,-15.8,19.5,-13.4,23.2,-7.6);
   p.bezierCurveTo(27.2,-4.8,28,3.6,22.2,7.2);
   p.bezierCurveTo(14.5,11.8,4,12.2,-6.5,11.6);
   p.bezierCurveTo(-15,12.5,-22.2,9,-22.5,1);
   p.closePath();
  };
  shape(c,silhouette,bodyGrad,ink,.85);

  // Subtle internal translucent bioluminescent ice-aqua core glow inside clipped cuticle
  c.save();c.beginPath();silhouette(c);c.clip();
  const core=c.createRadialGradient(0,-1,1,0,0,22);
  core.addColorStop(0,'rgba(195,246,255,0.42)');core.addColorStop(.65,'rgba(116,195,222,0.12)');core.addColorStop(1,'rgba(44,82,110,0)');
  c.fillStyle=core;c.fillRect(-25,-18,56,34);
  // 4 sculpted segmental skin folds + micro skin creases (light crest beside dark crease)
  for(const [sx,h] of [[-12.5,10.5],[-2.5,11.5],[7.2,11],[15.2,9.2]]){
   line(c,p=>{p.moveTo(sx-1.5,-h-1);p.bezierCurveTo(sx+2.5,-h*.45,sx+2.6,h*.45,sx-1,h);},'#2744596e',1.35);
   line(c,p=>{p.moveTo(sx-.1,-h-.4);p.bezierCurveTo(sx+3.7,-h*.4,sx+3.8,h*.4,sx+.4,h-.4);},'#f1fbff9e',.9);
   line(c,p=>{p.moveTo(sx-4,-h*.55);p.quadraticCurveTo(sx-2,-h*.25,sx-3.2,h*.2);},'#3c627a44',.6);
  }
  // Dorsal specular rim highlight along arched domes
  for(const [ax,rx] of [[-13.5,5.5],[-4.5,5.8],[4.8,5.4],[13.8,4.6]]){
   line(c,p=>{p.moveTo(ax-rx,-10.2);p.quadraticCurveTo(ax,-13.8,ax+rx,-10.4);},'#f4fcffad',1.05);
  }
  // Tiny pearly cuticular granules on flanks
  for(let i=0;i<7;i++)oval(c,-16+i*5.2,-2.2+Math.sin(i*1.9)*3.8,.55,.65,i%2?'#eefaff77':'#41668044');
  c.restore();

  legs.filter(l=>l.side>0).forEach(drawLeg);

  // Chubby folded cheek & telescopic circular O-mouth snout matching reference
  shape(c,p=>{
   p.moveTo(15.2,-8.2);p.bezierCurveTo(21.5,-11.5,27.8,-6.2,28.8,-1.5);
   p.bezierCurveTo(29.8,3.6,26.2,7.8,20,7.8);p.quadraticCurveTo(16.5,7.2,15.4,4.2);
   p.bezierCurveTo(18.6,1.2,18.2,-4.5,15.2,-8.2);p.closePath();
  },linear(c,17,-10,27,7,'#dcf0f9','#7ca3ba'),ink,.75);
  // Telescopic rim fold + protruding tubular mouth ring
  line(c,p=>{p.moveTo(22.4,-6.8);p.quadraticCurveTo(25.2,-1.5,23.2,5.6);},'#27445966',1.05);
  line(c,p=>{p.moveTo(23.5,-6.2);p.quadraticCurveTo(26.1,-1.5,24.1,5.2);},'#f2fbffaa',.7);
  oval(c,27.4,.8,2.3,2.7,linear(c,25,-3,30,4,'#e5f4f9','#91b4c7'),'#52768c',.6);
  oval(c,27.9,.8,1.05,1.5,'#304d62','#d1e7f1a6',.45);
  for(let j=0;j<6;j++){
   const ang=j*TAU/6;
   line(c,p=>{p.moveTo(28.5+Math.cos(ang)*1.7,.3+Math.sin(ang)*2.2);p.lineTo(28.5+Math.cos(ang)*2.9,.3+Math.sin(ang)*3.5);},'#f0f9ffaa',.45);
  }

  // Cute expressive tardigrade eye, far-eye hint & warm pearlescent blush
  oval(c,20.2,-3.2,2.1,1.15,'rgba(244,164,198,0.34)');
  oval(c,20.8,-5.4,1.8,2.0,'#263c55','#eefaff88',.45);
  oval(c,20.25,-6,.62,.68,'#ffffff');
  oval(c,21.35,-4.8,.32,.35,'#bfefff');
  line(c,p=>{p.moveTo(19,-7.8);p.quadraticCurveTo(20.9,-8.7,22.5,-7.6);},'#2b475d99',.65);
  // Subtle peek of far eye for endearing 3/4 depth
  oval(c,24.6,-5.2,.8,1.0,'#263c55');
  oval(c,24.4,-5.55,.3,.34,'#f4fcff');
 }finally{c.restore();}
 return true;
}
