import {shape,oval,line,linear} from './CreatureInk.js';

// Shared joints keep the torso, hands, tail and hair attached throughout the stroke.
export function mermaidPose(t){return{tail:Math.sin(t*.55)*3.2,fluke:Math.sin(t*.55-.8)*3,hair:Math.sin(t*.42-1)*2.6,arm:Math.sin(t*.4+.8)*1.6,head:Math.sin(t*.35)*.35};}
export function drawMermaid(c,s,t=0,fish=null){
 if(s.shape!=='mermaid'&&s.id!=='chrono_void_mermaid')return false;
 const p=mermaidPose(t),hair=fish?.hairColor||s.hairColor||'#7074a3',primary=fish?.isShiny?fish.shinyColors[0]:s.primaryColor||'#65aab1',fin=fish?.isShiny?fish.shinyColors[2]:s.finColor||'#b8a9d7';
 const hx=20,hy=-17+p.head,tailX=-32,tailY=12+p.tail,skin='#f3d2bf',shade='#bd8d96';
 c.save();try{c.lineCap='round';c.lineJoin='round';
  shape(c,q=>{q.moveTo(hx+4,hy-6);q.bezierCurveTo(hx-7,hy-18,-10,-18,-35,-22+p.hair);q.quadraticCurveTo(-25,-14,-32,-10+p.hair);q.quadraticCurveTo(-17,-12,-20,-4+p.hair*.5);q.bezierCurveTo(-5,-5,11,1,hx+2,hy+6);q.closePath();},linear(c,4,-30,-22,-7,hair,'#263b61'),'#c8d7df',.55);
  for(let i=0;i<5;i++)line(c,q=>{q.moveTo(17-i*1.1,-25+i*.8+p.head);q.bezierCurveTo(5,-30+i*2,-8,-12-i,-27-i,-19+i*2+p.hair);},i%2?'#edf3ea55':'#93c1d366',.55);
  // Far arm, soft elbow and small connected fingers.
  line(c,q=>{q.moveTo(13,-8);q.bezierCurveTo(7,-3,4,2+p.arm,-4,1+p.arm);},shade,3.2);
  line(c,q=>{q.moveTo(13,-8);q.bezierCurveTo(7,-3,4,2+p.arm,-4,1+p.arm);},skin,2.4);
  for(let i=0;i<3;i++)line(c,q=>{q.moveTo(-3,1+p.arm);q.lineTo(-6-i*.8,-1+i*1.2+p.arm);},skin,.7);
  // Continuous taper into two translucent, independently lagging flukes.
  shape(c,q=>{q.moveTo(7,1);q.bezierCurveTo(11,15,-11,23,tailX,tailY+2);q.quadraticCurveTo(-13,13+p.tail*.3,-1,3);q.closePath();},linear(c,4,1,-22,23,'#b9e3d8',primary),'#b7e4de',.75);
  for(const side of [-1,1]){
   shape(c,q=>{q.moveTo(tailX+1,tailY);q.bezierCurveTo(-41,tailY+side*4,-48,tailY+side*21+p.fluke,-57,tailY+side*16+p.fluke);q.bezierCurveTo(-51,tailY+side*2,-41,tailY-side*2,tailX+1,tailY);},'#badce276',fin,.7);
   for(let i=0;i<3;i++)line(c,q=>{q.moveTo(tailX,tailY);q.quadraticCurveTo(-43,tailY+side*(4+i*3),-53+i*2,tailY+side*(11+i*3)+p.fluke);},'#effff166',.45);
  }
  shape(c,q=>{q.moveTo(2,9);q.quadraticCurveTo(-4,3,-13,9+p.tail*.2);q.quadraticCurveTo(-15,16,-8,18);},'#d4c8e650',fin,.5);
  for(let row=0;row<3;row++)for(let i=0;i<5;i++){const x=-1-i*4,y=8+row*2.5+i*.55+p.tail*i*.02;line(c,q=>q.arc(x,y,1.65,.1,Math.PI-.1),'#e4f4de88',.45);}
  // Shoulder, neck and fully covered pearlescent shell bodice.
  shape(c,q=>{q.moveTo(hx-4,hy+5);q.lineTo(hx,hy+6);q.quadraticCurveTo(18,-7,15,-4);q.lineTo(9,5);q.quadraticCurveTo(5,7,1,2);q.quadraticCurveTo(7,-4,9,-11);q.quadraticCurveTo(14,-12,hx-4,hy+5);q.closePath();},skin,shade,.55);
  shape(c,q=>{q.moveTo(9,-9);q.quadraticCurveTo(13,-12,15,-7);q.quadraticCurveTo(18,-9,17,-4);q.lineTo(9,4);q.quadraticCurveTo(5,5,3,1);q.closePath();},linear(c,8,-9,10,4,'#d4cbe8','#859ec6'),'#e8e1e9',.6);
  for(let i=0;i<3;i++)line(c,q=>{q.moveTo(11+i*1.5,-7);q.lineTo(7+i*2,1);},'#f6ecdf77',.4);
  line(c,q=>{q.moveTo(17,-7);q.bezierCurveTo(22,-2+p.arm*.4,24,1+p.arm,32,-3+p.arm);},shade,3.6);
  line(c,q=>{q.moveTo(17,-7);q.bezierCurveTo(22,-2+p.arm*.4,24,1+p.arm,32,-3+p.arm);},skin,2.7);
  for(let i=0;i<3;i++)line(c,q=>{q.moveTo(31,-3+p.arm);q.quadraticCurveTo(34,-4+i*.8+p.arm,35+i*.5,-5+i*1.1+p.arm);},skin,.7);
  // Adult face with bright eyes, lashes, blush and a small smile.
  shape(c,q=>{q.moveTo(hx-5,hy-4);q.quadraticCurveTo(hx+2,hy-11,hx+6,hy-3);q.lineTo(hx+7,hy+1);q.quadraticCurveTo(hx+5,hy+8,hx,hy+7);q.quadraticCurveTo(hx-6,hy+5,hx-5,hy-4);},linear(c,hx-5,hy-6,hx+5,hy+7,'#ffe5ce',skin),shade,.55);
  oval(c,hx+3,hy+3,2,1.1,'#ed9f9d55');
  line(c,q=>{q.moveTo(hx+.6,hy-1.8);q.quadraticCurveTo(hx+3.6,hy-3.6,hx+5.2,hy-1.8);q.lineTo(hx+6,hy-3);},'#3e4b64',.8);
  oval(c,hx+3,hy-1,1.15,1.55,'#487d8e');oval(c,hx+3.2,hy-.9,.48,1,'#243c56');oval(c,hx+3.5,hy-1.7,.43,.43,'#fffaf0');
  line(c,q=>{q.moveTo(hx+1,hy-4);q.quadraticCurveTo(hx+3,hy-5,hx+5,hy-3.8);},'#765779',.5);
  line(c,q=>{q.moveTo(hx+5.3,hy+.1);q.lineTo(hx+6.2,hy+1.8);q.lineTo(hx+5.1,hy+2);},shade,.4);
  line(c,q=>{q.moveTo(hx+1.6,hy+4.4);q.quadraticCurveTo(hx+3.5,hy+5.6,hx+5,hy+4.1);},'#b46b86',.6);
  // Swept fringe and a pearl hair comb, without royal headwear.
  shape(c,q=>{q.moveTo(hx-5,hy+1);q.bezierCurveTo(hx-12,hy-7,hx-5,hy-13,hx+1,hy-10);q.quadraticCurveTo(hx+7,hy-10,hx+7,hy-4);q.quadraticCurveTo(hx+2,hy-10,hx-1,hy-5);q.lineTo(hx-3,hy+2);},hair,'#d1d4e066',.5);
  oval(c,hx-3,hy+1.5,1.1,1.8,skin,shade,.4);oval(c,hx-3,hy+4,.9,1.1,'#ece7cc','#9eabb9',.35);
  for(let i=0;i<3;i++)oval(c,hx-5+i*1.7,hy-6.5-i*.6,.85,.85,'#f0ead4','#aab6c4',.3);
 }finally{c.restore();}return true;
}
