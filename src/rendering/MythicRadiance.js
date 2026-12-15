import {oval,shape,line,TAU} from './CreatureInk.js';

// The corona stays behind the body, including through turns and hook attachment.
export function drawMythicRadiance(c,s,x,y,scale,t,orbits){
 const a=s.primaryColor||'#cab4ff',b=s.secondaryColor||'#affbff';
 const flame=/wyrm|phoenix/.test(s.id),tidal=/hydra|siren/.test(s.id);
 const astral=/star|cosmic|epoch/.test(s.id);
 const count=flame?11:tidal?7:astral?13:9, phase=t*(flame?.84:tidal?.36:.52);
 const breath=1+.04*Math.sin(phase*2);
 c.save();c.translate(x,y);c.scale(scale*breath,scale*breath*.69);
 const halo=c.createRadialGradient(0,0,6,0,0,71);
 halo.addColorStop(0,'#fffadc90');halo.addColorStop(.38,b+'74');halo.addColorStop(.68,a+'4c');halo.addColorStop(1,a+'00');
 oval(c,0,0,71,71,halo);
 const beam=c.createLinearGradient(0,-64,0,-16);
 beam.addColorStop(0,b+'00');beam.addColorStop(.4,b+'56');beam.addColorStop(1,a+'00');
 for(let i=0;i<count;i++){
  const u=i/(astral?count:count-1),wave=Math.sin(phase*2+i);
  c.save();c.rotate(astral?u*TAU+phase*.22:(u-.5)*2.75+wave*.04);c.scale(1,.84+wave*.1+(i%2)*.12);
  shape(c,p=>{p.moveTo(-5,-16);p.lineTo(flame?wave*8:0,-66);p.lineTo(5,-16);},beam);
  c.restore();
 }
 if(orbits)for(let j=0;j<2;j++){
  c.save();c.rotate((j?1:-1)*(.21+.08*Math.sin(phase)));
  line(c,p=>p.ellipse(0,0,55-j*4,36+j*7,0,phase+j*3,phase+j*3+4.5),j?b+'a6':'#fff8de99',.83);
  c.restore();
 }
 for(let i=0;i<12;i++){
  const u=i*TAU/12+phase*.35,r=1.2+1.8*(.5+.5*Math.sin(i*2.64+phase*4));
  const px=Math.cos(u)*54,py=Math.sin(u)*41+Math.sin(i+phase)*5;
  if(flame){
   const lift=(phase*.38+i*.618)%1;
   c.save();c.globalAlpha*=Math.sin(lift*Math.PI);
   oval(c,px,py-lift*18,r*.6,r*1.6,i%2?'#fff4a8':b);
   c.restore();continue;
  }
  if(astral&&i%3===0){
   shape(c,p=>{p.moveTo(px,py-r*3);p.lineTo(px+r*.4,py-r*.5);p.lineTo(px+2*r,py);p.lineTo(px+r*.4,py+r*.5);p.lineTo(px,py+r*3);p.lineTo(px-r*.4,py+r*.5);p.lineTo(px-2*r,py);p.lineTo(px-r*.4,py-r*.5);},'#fffce5');
   continue;
  }
  if(tidal&&i%2){oval(c,px,py,r*.75,r,null,b,.7);continue;}
  shape(c,p=>{p.moveTo(px,py-2*r);p.lineTo(px+r,py);p.lineTo(px,py+2*r);p.lineTo(px-r,py);},i%3?'#fff9dd':b);
 }
 c.restore();
}
