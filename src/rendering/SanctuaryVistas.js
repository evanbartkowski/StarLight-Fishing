// Vector habitats with a cached still layer and living vegetation. No image downloads.
const TAU=Math.PI*2;
const seedOf=text=>[...String(text)].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,17);
const noise=n=>{const a=Math.sin(n*127.1+23.4)*43758.5453;return a-Math.floor(a);};
export const preloadSanctuaryVistas=()=>Promise.resolve(true);
export const sanctuaryVistaRevision=()=>2;
export function drawSanctuaryVista(c,bg,w,h){
 const seed=seedOf(bg.art||bg.id),[top,bottom,sand]=bg.colors;c.save();
 const water=c.createLinearGradient(0,0,w*.25,h);water.addColorStop(0,top);water.addColorStop(.62,bottom);water.addColorStop(1,bottom);c.fillStyle=water;c.fillRect(0,0,w,h);
 const glow=c.createRadialGradient(w*(.22+noise(seed)*.56),h*.14,0,w*.5,h*.35,w*.8);glow.addColorStop(0,top+'38');glow.addColorStop(1,top+'00');c.fillStyle=glow;c.fillRect(0,0,w,h);
 for(let layer=0;layer<3;layer++){
  c.globalAlpha=.055+layer*.022;c.fillStyle=layer===2?sand:'#a1b9b7';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*(.77+layer*.045));
  for(let i=0;i<12;i++){const x=i*w/11,y=h*(.79+layer*.04)+(noise(seed+i*7+layer*31)-.5)*h*.065;c.quadraticCurveTo(x,y-h*.025,x+w/22,y);}
  c.lineTo(w,h);c.closePath();c.fill();
 }
 for(let side=0;side<2;side++)for(let i=0;i<3;i++){
  const x=side?w*(.91+noise(seed+i)*.1):w*(noise(seed+i*3)*.09),y=h*(.86+noise(seed+i*5)*.05),rx=w*(.035+noise(seed+i*11)*.04);
  c.globalAlpha=.1;c.fillStyle=sand;c.beginPath();c.ellipse(x,y,rx,rx*(.5+noise(seed+i)*.5),0,Math.PI,TAU);c.fill();
 }
 c.globalAlpha=.12;c.strokeStyle=sand;c.lineWidth=1;
 if(bg.realm===4){for(const x of [.13,.88]){c.strokeRect(w*x,h*.68,w*.018,h*.2);c.beginPath();c.ellipse(w*(x+.01),h*.68,w*.025,h*.008,0,0,TAU);c.stroke();}}
 if(bg.realm===3||bg.realm===7){for(let i=0;i<13;i++){const x=noise(seed+i*13)*w,y=h*(.18+noise(seed+i*17)*.5);c.fillStyle=bg.colors[i%3];c.fillRect(x,y,i%4===0?2:1,i%4===0?2:1);}}
 if(bg.art==='aurora'){const veil=c.createLinearGradient(0,h*.1,w,h*.6);veil.addColorStop(0,'#a3d6d000');veil.addColorStop(.5,'#a3d6d020');veil.addColorStop(1,'#b8a4d000');c.globalAlpha=1;c.fillStyle=veil;c.fillRect(0,0,w,h*.7);}
 c.restore();return true;
}
export function drawSanctuaryHabitatMotion(c,bg,w,h,time=0,reduced=false){
 const t=reduced?0:time,seed=seedOf(bg.art||bg.id);c.save();c.lineCap='round';
 for(let side=0;side<2;side++)for(let i=0;i<5;i++){
  const x=(side?.92:.06)*w+(noise(seed+i*13)-.5)*w*.09,y=h*(.91+noise(seed+i*17)*.025),height=h*(.045+noise(seed+i*3)*.075),sway=Math.sin(t*.48+i*.83+seed%8)*height*.08;
  c.globalAlpha=.18;c.fillStyle=bg.colors[(i+1)%3];c.beginPath();c.moveTo(x-2,y);c.bezierCurveTo(x-4+sway*.6,y-height*.3,x-sway*.5,y-height*.75,x+sway,y-height);c.bezierCurveTo(x+2+sway*.5,y-height*.65,x+4-sway*.4,y-height*.3,x+2,y);c.fill();
  if(i%2===0){c.strokeStyle=bg.colors[2];c.lineWidth=.8;c.globalAlpha=.12;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-sway*.3,y-height*.65,x+sway,y-height);c.stroke();}
 }
 for(let i=0;i<9;i++){const x=(noise(seed+i*19)*w+Math.sin(t*.18+i)*w*.012+w)%w,y=(noise(seed+i*23)*h-t*(1+i%3)+h*100)%h;c.globalAlpha=.07+Math.sin(t*.5+i)*.025;c.fillStyle=bg.colors[2];c.beginPath();c.ellipse(x,y,.8+i%2*.4,.8+i%2*.4,0,0,TAU);c.fill();}
 c.restore();
}
