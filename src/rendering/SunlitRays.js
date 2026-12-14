// One small feathered texture, shared by every shaft. No per-frame pixel work,
// blur filters or full-screen offscreen buffers on mobile GPUs.
let shaft;
function rayTexture(){
 if(shaft)return shaft;
 if(typeof OffscreenCanvas!=='function'&&typeof document==='undefined')return null;
 const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(96,320):document.createElement('canvas');
 canvas.width=96;canvas.height=320;const c=canvas.getContext('2d'),pixels=c.createImageData(96,320);
 for(let y=0;y<320;y++){
  const depth=y/319,width=.42+depth*.5,fade=Math.pow(1-depth,1.8)*Math.min(1,y/5);
  for(let x=0;x<96;x++){
   const cross=(x/95-.5)*2/width;
   const light=Math.exp(-cross*cross*3.8)*.9+Math.exp(-cross*cross*10)*.1;
   const p=(y*96+x)*4;pixels.data[p]=208+depth*20;pixels.data[p+1]=243;pixels.data[p+2]=250;
   pixels.data[p+3]=Math.round(255*light*fade);
  }
 }
 c.putImageData(pixels,0,0);shaft=canvas;return shaft;
}
export function drawSunlitRays(ctx,{surfaceY,width,height,time=0,night=false,weather='CLEAR',nightMix=night?1:0,weatherMix,reduced=false}){
 const length=830;if(surfaceY>=height||surfaceY+length<0)return;
 const t=reduced?0:time,texture=rayTexture(),count=Math.min(7,Math.ceil(width/220)+1);
 if(!texture)return;
 const weatherDim=weatherMix?1-weatherMix.RAIN*.42-weatherMix.FOG*.28:weather==='RAIN'?.58:weather==='FOG'?.72:1;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.imageSmoothingEnabled=true;
 for(let i=0;i<count;i++){
  const x=-55+i*width/Math.max(1,count-1)+Math.sin(t*.19+i*2.1)*24;
  const reach=length-(i%3)*100,slant=150+Math.sin(t*.13+i*.8)*44;
  const breadth=190+(i%3)*55+Math.sin(t*.33+i)*8;
  ctx.save();ctx.globalAlpha*=(.22-nightMix*.145)*weatherDim*(.82+Math.sin(t*.63+i*1.7)*.14);
  ctx.transform(1,0,slant/reach,1,x,surfaceY-3);
  ctx.drawImage(texture,-breadth/2,0,breadth,reach);
  // A much softer neighbouring shaft catches the small shifting surface facets.
  ctx.globalAlpha*=.4;ctx.drawImage(texture,-breadth*.8,4,breadth*1.65,reach*.78);ctx.restore();
 }
 // Sparse suspended specks catch the light, staying below the surface and out of the abyss.
 for(let i=0;i<12;i++){
  const x=(i*137+Math.sin(t*.23+i)*12)%(width+40),y=surfaceY+35+(i*83+t*3)%(length-100);
  if(y<0||y>height)continue;
  ctx.globalAlpha=(.22-nightMix*.14)*weatherDim*(.5+.5*Math.sin(t*.8+i));ctx.fillStyle='#d4f8f2';
  ctx.beginPath();ctx.ellipse(x,y,.75+(i%2)*.4,1.2,0,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
