import {oval,line,paint,wash,linear,TAU} from './CreatureInk.js';

function wheel(c,x,y,r,t){
 c.save();c.translate(x,y);c.rotate(t);
 oval(c,0,0,r,r,null,'#ffdc89',1.5);
 oval(c,0,0,r*.77,r*.77,null,'#ffe7b4',.6);
 for(let i=0;i<20;i++){
  c.rotate(TAU/20);
  line(c,p=>{p.moveTo(0,i%5?r*.9:r*.15);p.lineTo(0,r*1.1);},'#fad394',i%5?1:1.8);
 }
 c.restore();
}
function hourglass(c,frac,t,fade){
 const brass=wash(c,-24,0,24,0,'#70401b','#f6bb55','#fff9c7','#ca7627','#ffe695','#82410f');
 const glass=wash(c,-17,0,17,0,'#fbefcb','#397283','#132946','#477999','#fff4bd');
 const sand=linear(c,0,-29,0,29,'#fff08b','#ff9e22');
 const shape='M-18 -29 C-18 -6 -2 -7 -2 0 C-2 7 -18 6 -18 29 L18 29 C18 6 2 7 2 0 C2 -7 18 -6 18 -29 Z';
 const alpha=c.globalAlpha;
 c.globalAlpha*=fade;
 const glow=c.createRadialGradient(0,0,4,0,0,84);
 glow.addColorStop(0,'#fff7afaa');glow.addColorStop(1,'#ffb63400');
 oval(c,0,0,84,84,glow);
 c.globalAlpha*=.65;wheel(c,0,0,46,t*.08);wheel(c,-32,18,16,-t*.23);wheel(c,34,-16,12,t*.3);c.globalAlpha=alpha*fade;
 paint(c,shape,glass,'#ffeaab',1.7);
 // The changing triangular fill heights conserve sand area.
 const h=25*Math.sqrt(1-frac),b=23*Math.sqrt(frac);
 c.beginPath();c.moveTo(0,0);c.lineTo(-.62*h,-h);c.quadraticCurveTo(0,-h+2, .62*h,-h);c.closePath();c.fillStyle=sand;c.fill();
 c.beginPath();c.moveTo(-17,28);c.quadraticCurveTo(-11,28-b*.7,0,28-b);c.quadraticCurveTo(12,28-b*.7,17,28);c.closePath();c.fill();
 if(frac<1)for(let i=0;i<12;i++)oval(c,Math.sin(i)*.53,((t*1.6+i/12)%1)*(28-b),.7,1,'#ffec87');
 for(const dir of [-1,1]){
  c.save();c.scale(dir,dir);
  paint(c,'M-24 -30 L-21 -30 L-20 -13 L-22 0 L-20 13 L-21 30 L-24 30 L-25 0Z',brass,'#66340d');
  paint(c,'M-27 -29 L-26 -35 L-19 -37 L19 -37 L27 -34 L27 -29 Z',brass,'#7a401d');
  paint(c,'M-4 -35 L0 -43 L4 -35 L0 -31 Z','#8af4ee','#fff6aa',1);
  paint(c,'M-14 -25 Q-13 -13 -4 -8',null,'#ffffffaa',1.4);
  oval(c,-22,0,3,4,brass);c.restore();
 }
 c.globalAlpha=alpha;
}

export function drawRareTide(c,cycle,w,h,surface){
 const id=cycle.weatherEvent,fade=cycle.brassFade,quiet=cycle.godlessMix;
 if(!quiet&&!fade&&id!=='brass_hour')return;
 const still=globalThis.__starlightSettings?.reducedMotion,t=still?0:cycle.timer;
 c.save();
 if(quiet){
  c.globalAlpha=quiet;
  c.globalCompositeOperation='saturation';c.fillStyle='#888';c.fillRect(0,0,w,h);
  c.globalCompositeOperation='source-over';
  c.fillStyle=wash(c,0,0,0,h,'#2022276d','#11131699','#020309d9');c.fillRect(0,0,w,h);
  for(let i=0;i<2;i++){
   c.save();c.globalAlpha=.28*quiet;c.translate((w+450)*((t/60+i*.56)%1)-200,Math.max(surface,0)+h*(.26+.36*i)+12*Math.sin(t*.3));
   c.scale(1.6+i*.8,1.4);
   paint(c,'M-90 17 Q-40 -31 15 -14 L-6 -46 Q23 -41 37 -15 Q72 -8 95 10 Q49 1 15 15 L-12 24 L-2 10 Q-29 6 -90 17Z','#04060b');c.restore();
  }
 }
 if(id==='brass_hour'||fade){
  const frac=fade?1:Math.max(0,1-cycle.weatherEventRemainingSec/60);
  const amount=fade||Math.min(1,frac*60);
  c.globalAlpha=amount;c.fillStyle=linear(c,0,0,0,h,'#ffce583f','#ad78380b');c.fillRect(0,0,w,h);
  for(let i=1;i<=44;i++)oval(c,(i*137.63)%w,(i*87.23)%h,i%4?.8:2,1.15,'#ffe799ac');
  if(surface>10){
   const compact=w<=760;
   c.translate(w*(compact?.82:.73),surface*(compact?.79:.66));
   const s=compact?Math.min(.79,surface/260):Math.min(1.32,surface/170);
   c.scale(s,s);
   hourglass(c,frac,t,amount);
   if(fade&&!still)for(let i=0;i<70;i++){
    const r=19+(1-fade)*(48+(i%11)*5);
    oval(c,r*Math.cos(4*i),r*Math.sin(4*i)-(1-fade)*22,1+i%3*.6,1.7,'#ffe985');
   }
  }
 }
 c.restore();
}
