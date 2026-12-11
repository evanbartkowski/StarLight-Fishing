export function drawDominionAura(c,x,y,time=0){
 const tau=Math.PI*2;c.save();c.translate(x,y);const g=c.createRadialGradient(0,0,0,0,0,67);g.addColorStop(0,'#fff2b755');g.addColorStop(1,'#d6b3ff00');c.fillStyle=g;c.fillRect(-67,-67,134,134);c.strokeStyle='#eecb8b99';c.lineWidth=.7;
 for(let j=0;j<2;j++){c.beginPath();c.ellipse(0,5,29+j*9,11+j*4,time*.14*(j?-1:1),0,tau);c.stroke();}
 for(let i=0;i<7;i++){const a=i*tau/7+time*.25,x=Math.cos(a)*38,y=Math.sin(a)*24;c.fillStyle=i%2?'#e4d6ff':'#fff0b5';c.beginPath();c.moveTo(x,y-4);c.lineTo(x+1.3,y-1);c.lineTo(x+4,y);c.lineTo(x+1,y+1.3);c.lineTo(x,y+4);c.lineTo(x-1,y+1);c.lineTo(x-4,y);c.lineTo(x-1,y-1);c.fill();}c.restore();
}
