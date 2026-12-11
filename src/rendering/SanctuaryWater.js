import{oval,line,shape,linear,TAU}from'./CreatureInk.js';
const noise=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v);};
function rock(c,x,y,rx,ry,seed,palette){c.save();c.translate(x,y);oval(c,3,ry*.5,rx*1.15,ry*.3,'#0a203f30');const points=Array.from({length:11},(_,i)=>{const a=i*TAU/11,r=.79+noise(seed+i)*.25;return[Math.cos(a)*rx*r,Math.sin(a)*ry*r];});shape(c,q=>{points.forEach(([a,b],i)=>i?q.lineTo(a,b):q.moveTo(a,b));q.closePath();},linear(c,-rx,-ry,rx,ry,palette[0],palette[1]),palette[2],.6);shape(c,q=>{q.moveTo(-rx*.72,-ry*.2);q.quadraticCurveTo(-rx*.2,-ry*1.15,rx*.6,-ry*.35);q.lineTo(rx*.2,ry*.1);q.lineTo(-rx*.4,ry*.15);q.closePath();},'#e0e2c517');for(let i=0;i<4;i++)line(c,q=>{const xx=(noise(seed+i*3)-.5)*rx;q.moveTo(xx,-ry*.4);q.lineTo(xx+rx*.15,0);q.lineTo(xx+rx*.05,ry*.3);},'#122d4725',.7);for(let i=0;i<18;i++)oval(c,(noise(seed+i*7)-.5)*rx*1.6,(noise(seed+i*11)-.5)*ry*1.4,.6,.6,i%2?'#b9c6b830':'#132d4530');c.restore();}
export function drawNaturalSeabed(c,bg,w,h){
 const sand=bg.colors[2];shape(c,q=>{q.moveTo(0,h);q.lineTo(0,h*.895);q.bezierCurveTo(w*.2,h*.85,w*.4,h*.955,w*.64,h*.9);q.quadraticCurveTo(w*.87,h*.85,w,h*.91);q.lineTo(w,h);q.closePath();},linear(c,0,h*.87,0,h,sand,bg.colors[1]));
 c.save();c.globalAlpha=.3;for(let i=0;i<16;i++)line(c,q=>{const y=h*(.899+i*.007);q.moveTo(-20,y);q.bezierCurveTo(w*.3,y-h*.025,w*.66,y+h*.02,w+20,y-h*.015);},i%3?'#e4e1c4':'#314d69',i%3?.7:1.2);c.restore();
 for(let i=0,count=Math.min(4400,Math.floor(w*h/170));i<count;i++){const x=noise(i*3+bg.realm)*w,y=h*(.91+noise(i*7)*.09),s=.3+noise(i*11)*1.1;c.globalAlpha=.08+noise(i*17)*.22;c.fillStyle=i%3===0?'#f6ead2':'#253e57';c.fillRect(x,y,s,s*.65);}c.globalAlpha=1;
 const palette=bg.realm===6?['#66717a','#282e43','#344557']:bg.realm===7?['#7e8da8','#293553','#566080']:['#96aba8','#365466','#6b888c'];
 for(let layer=0;layer<2;layer++)for(let i=0;i<10;i++){const side=i%2,edge=(side?.9:.08)*w,x=edge+(noise(i+layer*29)-.5)*w*.18,y=h*(.89+layer*.07)+noise(i*13)*h*.025,rx=w*(.018+noise(i+41)*.047),ry=rx*(.4+noise(i+79)*.5);c.save();c.globalAlpha=layer?.8:.45;rock(c,x,y,rx,ry,i+layer*31,palette);c.restore();}
 // Tiny natural shells and resting pearls are scenery, separate from rewards.
 for(let i=0;i<10;i++){const x=noise(i*37+8)*w,y=h*(.94+noise(i*13)*.045),s=2+noise(i)*3;oval(c,x,y,s*1.2,s*.5,'#e1dcc0','#879f9a',.4);line(c,q=>{q.moveTo(x-s*.5,y);q.lineTo(x+s*.5,y);},'#9bab9f',.3);}
}
export {aquariumDaylight} from './AquariumDaylight.js';
export class SanctuaryWater{
 constructor(){this.bubbles=new Map();this.tile=document.createElement('canvas');this.tile.width=this.tile.height=384;this.paintCaustics();this.pattern=null;this.ripples=[];this.wakes=[];}
 paintCaustics(){const c=this.tile.getContext('2d'),n=384;c.clearRect(0,0,n,n);c.lineWidth=1.2;c.lineCap='round';c.strokeStyle='#c2f2da';for(let row=-1;row<8;row++)for(let col=-1;col<8;col++){const x=col*64+(row%2)*32,y=row*55;const points=Array.from({length:6},(_,i)=>{const a=i*TAU/6,r=29+noise(row*19+col*7+i)*8;return[x+Math.cos(a)*r,y+Math.sin(a)*r];});c.beginPath();points.forEach(([px,py],i)=>{const p=points[(i+1)%6];if(!i)c.moveTo(px,py);c.quadraticCurveTo((px+p[0])/2+(noise(i+col)-.5)*10,(py+p[1])/2+(noise(i+row)-.5)*10,p[0],p[1]);});c.stroke();}c.globalCompositeOperation='destination-over';c.lineWidth=5;c.strokeStyle='#99dacc18';c.stroke();}
 bubbleSprite(tint){if(!this.bubbles.has(tint)){const canvas=document.createElement('canvas');canvas.width=canvas.height=40;const c=canvas.getContext('2d');const g=c.createRadialGradient(14,12,1,20,20,16);g.addColorStop(0,'#f6fff522');g.addColorStop(.6,'#b8e7df00');g.addColorStop(.91,tint+'50');g.addColorStop(1,'#effff022');oval(c,20,20,16,16,g,tint+'b0',1.2);c.strokeStyle='#fcfff6b0';c.lineWidth=1.8;c.beginPath();c.arc(20,20,12,Math.PI*1.12,Math.PI*1.62);c.stroke();oval(c,26,29,2.5,1,'#bbdcec70');this.bubbles.set(tint,canvas);}return this.bubbles.get(tint);}
 splash(x,y,color='#c8e5d8'){this.ripples.push({x,y,at:performance.now()/1000,color});if(this.ripples.length>12)this.ripples.shift();}
 fishWake(x,y,kind,t){this.wakes.push({x,y,kind,at:t});this.wakes=this.wakes.slice(-40);}
 drawLife(c,w,h,t,reduced=false){
  const time=reduced?0:t;c.save();
  // Tiny suspended plankton follow separate depths, with rare silver glints.
  for(let i=0;i<48;i++){const depth=.35+noise(i*19)*.65,x=(noise(i*17)*w+time*(1.2+depth*2))%w,y=h*(.2+noise(i*23)*.67)+Math.sin(time*.28+i)*9;
   const pulse=.3+.7*Math.max(0,Math.sin(time*.6+i*4))**10;c.globalAlpha=(.08+depth*.12)*pulse;oval(c,x,y,.65+depth*.9,.5+depth*.6,'#d7f5e5');
  }
  if(!reduced)for(let i=0;i<3;i++){const x=w*(.16+i*.34)+Math.sin(time*.09+i)*w*.07,y=h*(.36+i*.14);c.globalAlpha=.055;c.strokeStyle='#b4eadb';c.lineWidth=.65;
   c.beginPath();for(let j=0;j<30;j++){const a=j*.11+time*.06,r=12+j*1.7,px=x+Math.cos(a)*r*1.7,py=y+Math.sin(a)*r*.35;j?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();
  }
  this.wakes=this.wakes.filter(p=>t-p.at<2.4&&t>=p.at);
  for(const p of this.wakes){const f=(t-p.at)/2.4;c.globalAlpha=(1-f)*.32;for(let i=0;i<3;i++){const x=p.x+Math.sin(i*2.3+f*3)*(3+f*12),y=p.y-f*(p.kind==='forage'?6:28)+i*3;
   if(p.kind==='forage')oval(c,x,y,.9+f, .5,'#d8c9a5');else oval(c,x,y,1.2+f*1.5,1.2+f*1.5,null,'#d3f7ed',.6);
  }}c.restore();
 }
 drawCurrent(c,w,h,t,night,reduced=false){
  if(!this.pattern)this.pattern=c.createPattern(this.tile,'repeat');const time=reduced?0:t;
  // Refracted caustics travel more strongly across the sand than open water.
  c.save();c.beginPath();c.rect(12,h*.88,w-24,h*.12-12);c.clip();c.globalCompositeOperation='screen';c.globalAlpha=.16-night*.07;c.translate(-time*4%384,h*.86);c.transform(1,0,.5,.25,0,0);c.fillStyle=this.pattern;c.fillRect(-h,0,w+h*2,h);c.restore();
  c.save();c.globalAlpha=.024;c.lineWidth=.8;c.strokeStyle='#b5e5dd';for(let i=0;i<9;i++){const y=h*(.18+i*.081)+Math.sin(time*.18+i)*9;line(c,q=>{q.moveTo(-30,y);q.bezierCurveTo(w*.25,y+Math.sin(time*.2+i)*19,w*.7,y-18,w+30,y+8);},'#d4eee9',.7);}c.restore();
 }
 drawSurface(c,w,h,t,night,reduced=false){const time=reduced?0:t,surface=h*.165;c.save();const g=c.createLinearGradient(0,surface-16,0,surface+45);g.addColorStop(0,'#d5f5e400');g.addColorStop(.35,'#d5f5e419');g.addColorStop(1,'#b5e7e100');shape(c,q=>{q.moveTo(10,surface);for(let x=10;x<w-9;x+=12)q.lineTo(x,surface+Math.sin(x*.018+time*.6)*2.5+Math.sin(x*.047-time*.4));q.lineTo(w-10,surface+40);q.lineTo(10,surface+40);q.closePath();},g);for(let i=0;i<3;i++)line(c,q=>{q.moveTo(12,surface+i*3);for(let x=12;x<w-11;x+=10)q.lineTo(x,surface+i*3+Math.sin(x*.018+time*.6+i*.4)*2.5);},i?'#c4efe517':'#dbffef40',i?.6:1.2);c.restore();
  c.save();const left=c.createLinearGradient(0,0,24,0);left.addColorStop(0,'#d6f7ee1a');left.addColorStop(.4,'#d6f7ee07');left.addColorStop(1,'#d6f7ee00');c.fillStyle=left;c.fillRect(0,0,24,h);c.translate(w,0);c.scale(-1,1);c.fillRect(0,0,24,h);c.restore();
 }
 drawBubbles(c,w,h,t,setting='normal',reduced=false){if(setting==='off')return;const count=setting==='gentle'?22:56,time=reduced?0:t,tint='#bde8e2',sprite=this.bubbleSprite(tint);c.save();for(let i=0;i<count;i++){const life=14+(i%9)*2,phase=(time+noise(i*5)*life)%life/life,y=h*(.96-phase*.78),side=i%3===0?.14:i%3===1?.87:noise(i*11),x=w*side+Math.sin(time*.5+i)*8+Math.sin(y*.012+i)*5,r=(i%8===0?9:3+noise(i*17)*3.8)*(1-phase*.25);c.globalAlpha=.42+noise(i*31)*.37;c.drawImage(sprite,x-r,y-r,r*2,r*2);}c.restore();}
 drawRipples(c,t){this.ripples=this.ripples.filter(r=>t-r.at<1.4);for(const r of this.ripples){const f=(t-r.at)/1.4;if(f<0)continue;c.save();c.globalAlpha=(1-f)*.5;c.strokeStyle=r.color;c.lineWidth=1-f*.7;oval(c,r.x,r.y,8+f*40,3+f*14,null,r.color,1-f*.6);for(let i=0;i<5;i++){const a=i*TAU/5;oval(c,r.x+Math.cos(a)*(8+f*30),r.y+Math.sin(a)*(4+f*12),1-f*.7,1-f*.7,r.color);}c.restore();}}
}
