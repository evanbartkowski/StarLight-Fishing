const TAU=Math.PI*2;
export function drawMermaid(c,s,t=0,fish=null) {
  if(s.shape!=='mermaid' && s.id!=='chrono_void_mermaid')return false;
  const w=Math.sin(t*.65)*2, hair=fish?.hairColor || s.hairColor || ['#ab5067','#4c8e94','#61548f'][((s.zone||1)-1)%3];
  const fill=(draw,col,stroke='#cadfea',width=.65)=>{c.beginPath();draw(c);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}};
  const line=(draw,col,width=1)=>{c.beginPath();draw(c);c.strokeStyle=col;c.lineWidth=width;c.stroke();};
  c.save();
  // Layered, flowing hair behind an adult face and shoulders.
  fill(p=>{p.moveTo(12,-21);p.bezierCurveTo(-2,-30,-14,-10,-33,-14+w);p.bezierCurveTo(-27,-6,-10,-7,-9,3);p.bezierCurveTo(2,7,12,-2,19,-12);p.closePath();},hair,'#c4b4d1',.6);
  for(let i=0;i<4;i++)line(p=>{p.moveTo(10-i*3,-20+i);p.bezierCurveTo(-4,-20+i*2,-12,-9+i*2,-27+i*2,-12+w+i);},'#f3d7d755',.7);
  const g=c.createLinearGradient(-32,12,8,3);g.addColorStop(0,s.finColor||'#8da9d8');g.addColorStop(.5,s.primaryColor||'#559fbb');g.addColorStop(1,'#bce6e2');
  // Graceful tapered tail with two large gauze flukes.
  fill(p=>{p.moveTo(7,2);p.bezierCurveTo(6,16,-12,22,-28,15+w);p.quadraticCurveTo(-5,14,-3,6);p.closePath();},g,'#c6e6e4');
  for(const side of [-1,1])fill(p=>{p.moveTo(-27,15+w);p.quadraticCurveTo(-38,side<0?-1:34,-46,side<0?3:30);p.quadraticCurveTo(-37,18,-27,15+w);},'#9fd7e699','#d6f3ee',.7);
  for(let i=0;i<5;i++)for(let j=0;j<2;j++)line(p=>p.arc(-2-i*4,9+i*1.2+j*3,2,0,Math.PI*.9),'#e0f5ed88',.45);
  // Torso, near arm and shell bodice. No text or tiara.
  fill(p=>{p.moveTo(10,-13);p.quadraticCurveTo(3,-9,4,-1);p.lineTo(9,5);p.lineTo(14,1);p.quadraticCurveTo(13,-6,17,-11);p.closePath();},'#eec5b4','#b38599');
  line(p=>{p.moveTo(6,-8);p.quadraticCurveTo(1,-1,-7,-1);},'#eec5b4',3);
  line(p=>{p.moveTo(15,-8);p.quadraticCurveTo(23,-3,29,-7);},'#f5d6c5',2.7);
  fill(p=>{p.moveTo(5,-5);p.quadraticCurveTo(6,-12,10,-6);p.quadraticCurveTo(14,-12,16,-5);p.quadraticCurveTo(10,-1,5,-5);},'#a894d7','#ece1ee');
  fill(p=>p.ellipse(15,-16,5.2,6.4,.25,0,TAU),'#f5d6c5','#ad7d90',.55);
  fill(p=>{p.moveTo(10,-16);p.bezierCurveTo(5,-25,20,-29,21,-17);p.quadraticCurveTo(17,-21,14,-20);p.lineTo(11,-13);},hair,null);
  line(p=>{p.moveTo(16,-17);p.quadraticCurveTo(18,-18,19,-16.7);},'#35455c',.7);
  fill(p=>p.ellipse(18,-16.8,.65,1,0,0,TAU),'#367886',null);
  fill(p=>p.arc(18.3,-17.2,.25,0,TAU),'#fff',null);
  line(p=>{p.moveTo(17,-13);p.quadraticCurveTo(18.5,-12,19.5,-13);},'#ad6f84',.6);
  fill(p=>p.arc(11,-20.5,1.4,0,TAU),'#f9f1d6','#b9cbd9',.4);
  fill(p=>p.arc(12,-11.5,.8,0,TAU),'#f2e4bf',null);
  c.restore();return true;
}
