import {oval,shape,line,linear,wash,paint,TAU} from './CreatureInk.js';
import {coralReefBounds,reefBlend} from '../../functions/shared/CoralReefModel.js';

export function coralColony(c,kind,color,tip,t){
 const ink='#133745',sway=Math.sin(t)*4;
 c.save();c.lineCap='round';c.lineJoin='round';
 if(kind==='anemone'||kind==='tube_sponge'){
  const tube=kind==='tube_sponge',n=tube?6:17;
  for(let i=0;i<n;i++){
   const u=i/(n-1),x=u*68-34,y=-26-Math.sin(u*Math.PI)*22+Math.sin(i*11)*10;
   const dx=x+Math.sin(t*1.5+i)*3,r=tube?6:2.3;
   const stalk=p=>{p.moveTo(x*.54,0);p.bezierCurveTo(x*.4,y*.5,x+sway,y*.58,dx,y);};
   line(c,stalk,ink,r*2.4);
   line(c,stalk,linear(c,0,0,0,y,ink,color),r*2.1);
   line(c,stalk,'#fff6cd45',r*.45);
   oval(c,dx,y,r,tube?3:r,tube?ink:tip,tube?color:tip,tube?2:.45);
  }
 }else if(kind==='brain'){
  oval(c,0,-14,32,23,wash(c,0,-38,0,9,tip,color,ink),ink);
  for(let i=-3;i<=3;i++){
   const h=Math.sqrt(1-(i/4)**2)*17;
   line(c,p=>{for(let j=0;j<=20;j++){const x=i*8+Math.sin(j*.66+i)*2,y=-14+(j/10-1)*h;j?p.lineTo(x,y):p.moveTo(x,y);}},'#fff5d68a',2);
  }
 }else if(kind==='table'){
  for(let i=0;i<5;i++){
   const x=Math.sin(i*7)*19,y=-9-i*9,r=32-i*3;
   oval(c,x,y,r,9,linear(c,x,y-8,x,y+8,color,ink),ink);
   oval(c,x,y-4,r,5,color,tip,1.1);
   for(let j=0;j<8;j++)oval(c,x+r*Math.sin(j*2.5)*.78,y-4+Math.cos(j*3)*2,1,.8,tip);
  }
 }else{
  const fan=kind==='sea_fan',n=fan?15:7;
  const pigment=wash(c,0,1,0,-82,ink,color,color,tip);
  for(let i=0;i<n;i++){
   const a=(i/(n-1)-.5)*2.25,h=64+13*Math.sin(i*4);
   const x=Math.sin(a)*h*.78+sway,y=-Math.cos(a)*h;
   const branch=p=>{p.moveTo(0,0);p.bezierCurveTo(0,-22,x*.84,y*.52,x,y);};
   line(c,branch,ink,fan?2.9:6);line(c,branch,pigment,fan?2:5);
   for(let j=1;j<5;j++){
    const u=j*.18,xx=x*u,yy=y*u-6;
    const dir=(j+i)%2?1:-1;
    const endX=xx+dir*(fan?7:10),endY=yy-(fan?9:14);
    line(c,p=>{p.moveTo(xx,yy);p.quadraticCurveTo(endX,yy+2,endX,endY);},pigment,fan?1.1:3.5);
    oval(c,endX,endY,fan?.9:1.9,fan?.9:1.9,tip);
   }
   oval(c,x,y,fan?1.2:2.6,fan?1.2:2.6,tip);
  }
 }
 c.restore();
}

export function reefVista(c,reef,cameraY,h,t,quiet=false){
 const {width:w,topY,bottomY,style:s}=reef;
 const start=Math.max(cameraY,topY),end=Math.min(cameraY+h,bottomY);
 c.save();
 for(let i=0;i<6;i++){
  const x=w*(.02+i*.16)+Math.sin(t*.31+i)*21;
  const g=c.createLinearGradient(x,0,x+64,0);
  g.addColorStop(0,s.ray+'00');g.addColorStop(.5,s.ray+(i%3?'18':'2c'));g.addColorStop(1,s.ray+'00');
  c.fillStyle=g;c.save();c.translate(-65,0);c.transform?.(1,0,.22,1,0,0);for(let row=start;row<end;row+=32){
   c.globalAlpha=reefBlend(reef,row);c.fillRect(x,row-cameraY,64,Math.min(32,end-row));
  }c.restore();
 }
 // Distant reef pillars and silvery shoals, anchored in world coordinates.
 const step=270;
 for(let j=Math.max(0,Math.floor((start-topY)/step)-1);j<=(end-topY)/step+1;j++){
  const y=topY+(j+.8)*step-cameraY;
  for(const k of [-1,1]){
   c.save();c.globalAlpha*=reefBlend(reef,y+cameraY);c.translate(w*(k<0?.19:.81),y);c.scale(k*w/930,.86+.18*Math.sin(j*7+k));
   const fade=linear(c,0,-136,0,100,s.rock+'8c',s.rock+'00');
   paint(c,'M-168 98Q-101 21 -75 -25L-60 -28L-46 -79L-14 -86L4 -134L38 -137L77 -80L144 -61L196 91Z',fade);
   for(let l=0;l<5;l++){
    const bx=l*27-52,by=-73-56*Math.sin(l*.85);
    oval(c,bx,by,25,5,s.edge+'66');
    c.save();c.translate(bx,by);c.scale(.6+.3*Math.sin(l*8),.75);
    paint(c,'M-3 1 L-5 -12 Q-29 -20 -19 -37 Q-18 -20 -6 -22 L-9 -45 Q-4 -52 -4 -33 L-2 -23 Q16 -32 11 -50 Q24 -31 2 -16 L3 -9 Q21 -14 21 -25 Q28 -8 3 -4 L3 1 Z',s.rock+'6d');
    c.restore();
   }
   c.restore();
  }
  if(quiet)continue;
  c.save();c.globalAlpha=.34*reefBlend(reef,y-124+cameraY);
  for(let i=0;i<9;i++){
   const x=(w+125)*((t*.022+j*.41)%1)-60+Math.sin(i*5)*41,dy=y-124+Math.cos(i*3)*12+i*4;
   oval(c,x,dy,5,1.8,s.ray);
   shape(c,p=>{p.moveTo(x-4,dy);p.lineTo(x-9,dy-3);p.lineTo(x-9,dy+3);},s.ray);
  }
  c.restore();
 }
 c.restore();
}

export function drawTerraces(c,reef,cameraY,h,t){
 const {style:s,width:w,topY,bottomY}=reef;
 const step=Math.min(146,(bottomY-topY)/2.3);
 for(const [side,sign] of [['left',1],['right',-1]]){
  const bias=sign===1?.66:.96;
  const first=Math.max(0,Math.floor((cameraY-topY-80)/step));
  for(let j=first;j<(cameraY+h+145-topY)/step;j++){
   const y=topY+(j+bias+.092*Math.sin(j*11+sign))*step;
   if(y>bottomY-8)break;
   const x=coralReefBounds(reef,y)[side],phase=reef.seed%17+j*2.19+sign;
   const size=Math.min(1.12,w/630,step/125)*(.92+.11*Math.sin(phase));
   c.save();c.globalAlpha*=reefBlend(reef,y);c.translate(x,y-cameraY);c.scale(sign*size,size);
   const dark='#0c3344';
   paint(c,'M-190 -9Q-140 -33 -105 -14L-59 -27L-23 -16L9 -12L25 -4L17 7L-6 13L-35 42L-122 51L-211 35Z',wash(c,0,-28,0,39,s.edge,s.rock,dark));
   paint(c,'M-164 -13Q-124 -27 -109 -18Q-80 -32 -52 -22L-18 -17L21 -6Q-32 -1 -90 -9Z',wash(c,0,-27,0,-6,s.rock,s.edge,s.sand));
   for(let i=0;i<11;i++){
    const dx=-15-i*14,dy=-6+9*Math.sin(phase+i);
    oval(c,dx,dy+12,5+i%4*2,3+i%4,dark+'9a');
    oval(c,dx-2,dy+9,3+i%4,1,s.edge);
   }
   for(let i=0;i<9;i++){
    const bx=-118+i*8,by=-52-48*Math.sin(i*2.5)**2,ex=bx+Math.sin(t+phase+i)*10;
    shape(c,p=>{p.moveTo(bx,-18);p.quadraticCurveTo(bx-16,by*.67,ex,by);p.quadraticCurveTo(bx+8,by*.53,bx+3,-18);},linear(c,0,-12,0,by,dark,i%2?'#61bb90':'#46dbbf'));
   }
   const types=s.id==='lagoon_atoll'?['table','brain','sea_fan']:s.id==='staghorn_garden'?['staghorn','sea_fan','tube_sponge']:['sea_fan','anemone','table'];
   c.save();c.translate(-69,-15);c.scale(1.24,1.25);coralColony(c,types[j%3],s.coralA,s.sand,t+phase);c.restore();
   c.save();c.translate(-10,-7);c.scale(.7,.67);coralColony(c,types[(j+1)%3],s.coralC,s.ray,t-phase);c.restore();
   for(let i=0;i<9;i++)oval(c,-44+Math.cos(i*2)*15,-8+Math.sin(i*4)*6,4+i%3,3,i%2?s.coralB:s.coralA,s.sand,.5);
   c.restore();
  }
 }
}

export function reefBloom(c,node,y,t){
 c.save();c.translate(node.x,y);
 const glow=c.createRadialGradient(0,0,1,0,0,42);
 glow.addColorStop(0,'#fff4a3a0');glow.addColorStop(1,'#83fff300');
 oval(c,0,0,42,42,glow);
 c.rotate(t*.28);
 for(let i=0;i<9;i++){
  c.rotate(TAU/9);
  const h=node.spent?8:16+Math.sin(t*1.8+i)*2;
  oval(c,0,-h*.64,4,h*.64,node.spent?'#477589':'#fb9790','#fff2a8',.8);
 }
 oval(c,0,0,7,7,node.spent?'#25526b':'#ffe584','#fff6d9',1.2);
 if(!node.spent)paint(c,'M0 -8L2 -2L9 0L2 2L0 8L-2 2L-9 0L-2 -2Z','white');
 c.restore();
}
