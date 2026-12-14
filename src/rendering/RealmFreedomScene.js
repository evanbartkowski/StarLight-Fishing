const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
export function realmFreedomFrame(seconds){
 const t=Math.max(0,seconds);return{opacity:.16*smooth(t/.85)*(1-smooth((t-2.6)/1.9)),separation:smooth((t-.9)/2),links:66};
}
/** Transparent artwork over the actual, live realm: no screenshot, duplicate world or filters. */
export function playRealmFreedom({reducedMotion=false,signal}={}){
 if(typeof document==='undefined'||signal?.aborted)return Promise.resolve();
 return new Promise(resolve=>{
  const canvas=document.createElement('canvas');canvas.className='realm-freedom-canvas';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
  const c=canvas.getContext('2d'),began=performance.now();let raf=0,done=false;
  const resize=()=>{const ratio=Math.min(devicePixelRatio||1,1.5);canvas.width=innerWidth*ratio;canvas.height=innerHeight*ratio;c.setTransform(ratio,0,0,ratio,0,0);};
  const finish=()=>{if(done)return;done=true;cancelAnimationFrame(raf);canvas.remove();window.removeEventListener('resize',resize);signal?.removeEventListener('abort',finish);document.removeEventListener('visibilitychange',visibility);resolve();};
  const visibility=()=>{if(document.hidden)finish();};
  const draw=()=>{
   if(done)return;const time=(performance.now()-began)/1000,f=realmFreedomFrame(reducedMotion?time*3:time);c.clearRect(0,0,innerWidth,innerHeight);
   if(time>(reducedMotion?1.6:4.8)){finish();return;}
   c.strokeStyle='#d7e7f1';c.lineWidth=.8;
   for(let chain=0;chain<3;chain++)for(let j=0;j<22;j++){
    const side=j<11?-1:1,fracture=Math.abs(j-10.5),split=reducedMotion?0:f.separation;
    const x=innerWidth*(j/21)+side*split*(35+fracture*4),y=innerHeight*(.2+chain*.26)+Math.sin(j*.25+chain)*innerHeight*.045+split*(fracture*fracture*.5+side*7);
    c.save();c.translate(x,y);c.rotate((chain-1)*.12+side*split*.35);c.globalAlpha=f.opacity*(.6+(j%3)*.2);c.beginPath();c.ellipse(0,0,innerWidth/43,3.3+(j%2)*1.5,0,0,Math.PI*2);c.stroke();c.restore();
   }
   if(!reducedMotion&&f.separation>0)for(let i=0;i<16;i++){const life=f.separation,angle=i*2.399;c.globalAlpha=f.opacity*.7*(1-life);c.fillStyle='#e0f4ff';c.fillRect(innerWidth*.5+Math.cos(angle)*life*130,innerHeight*.47+Math.sin(angle)*life*90,1.1,1.1);}
   raf=requestAnimationFrame(draw);
  };
  resize();window.addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);signal?.addEventListener('abort',finish,{once:true});raf=requestAnimationFrame(draw);
 });
}
