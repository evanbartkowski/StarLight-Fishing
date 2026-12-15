// Local creature coordinates. Trails use bounded phases so previews and residents
// need no particle arrays, timers or independent animation loops.
const tau=Math.PI*2;
function oval(c,x,y,a,b,color,angle=0){
  c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fillStyle=color;c.fill();
}
function stroke(c,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function finish(c,color,edge,width=.65){
  c.closePath();c.fillStyle=color;c.fill();if(edge)stroke(c,edge,width);
}
function facet(c,color,x,y,u,v,a,b){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(a,b);finish(c,color);
}
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+'bf');g.addColorStop(.42,color+'54');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function iris(c,x,y,r,angle=0){
  oval(c,x,y,r*1.25,r*.82,'#1a0e35',angle);
  oval(c,x,y,r,r*.59,'#ff668f',angle);
  oval(c,x,y,r*.62,r*.48,'#ffd497');
  oval(c,x,y,r*.21,r*.55,'#210e30');
  oval(c,x+r*.33,y-r*.2,r*.13,r*.13,'#fff');
}
export function phantomWake(c,t){
  if(globalThis.__starlightSettings?.reducedMotion)return;
  const opacity=c.globalAlpha;
  for(let i=0;i<13;i++){
    const p=(t*.135+i*.618)%1,side=i%2?1:-1;
    const x=-8-p*(24+i%5*4),y=side*(5+i*7%19+Math.sin(t*.58+i)*3+p*6);
    c.globalAlpha=opacity*Math.sin(p*Math.PI)*.94;
    const r=(1+i%4*.48)*(1-p*.54);
    oval(c,x,y,r*1.34,r*1.07,'#9c78ff88',side*.55);
    oval(c,x,y,r*1.22,r,'#02010b',side*.55);
  }
  c.globalAlpha=opacity;
}
export function phantomMantle(c,t){
  const flap=Math.sin(t*2.3)*2;
  for(const side of [-1,1]){
    c.save();c.scale(1,side);
    c.beginPath();c.moveTo(10,3);c.quadraticCurveTo(-1,13,-9,29-flap);
    c.bezierCurveTo(-16,20,-16,13,-13,5);c.quadraticCurveTo(-4,9,10,3);
    finish(c,'#090923de','#b488ff',.58);
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(6-i*3,5);
      c.quadraticCurveTo(-5-i*3,9,-9-i*1.4,24-i*4-flap*.6);
      stroke(c,i===0?'#67eeff':'#9473e9',.65);
      oval(c,-9-i*1.4,24-i*4-flap*.6,1,.85,'#f7ddff');
    }
    c.beginPath();c.moveTo(18,2);c.quadraticCurveTo(27,4,30,10);
    c.quadraticCurveTo(23,7,14,8);finish(c,'#32216a','#a98bff');
    c.restore();
  }
  oval(c,0,0,10,3.8,'#110c30');
  facet(c,'#c69aff',-6,0,3,-2.6,8,0);facet(c,'#6ef4ef',-6,0,3,2.6,8,0);
}

export function epochDevourer(c,time){
  const t=globalThis.__starlightSettings?.reducedMotion?0:time*.34;
  c.save();c.lineJoin='round';c.lineCap='round';
  const wave=Math.sin(t)*3;
  // A shattered astronomical dial drifting behind the segmented mantle.
  glow(c,-6,0,31,'#7934c2');
  c.save();c.translate(-6,0);c.rotate(t*.07);
  for(let i=0;i<12;i++){
    c.rotate(tau/12);
    c.beginPath();c.arc(0,0,23,0,.42);stroke(c,'#ceab82b8',.9);
    c.beginPath();c.arc(0,0,21.4,.02,.39);stroke(c,'#a5c9ff77',.44);
    facet(c,'#eed095',22,-1,27,0,22,1);
  }
  c.restore();
  for(const sign of [-1,1]){
    for(let i=0;i<4;i++){
      const tip=-47+i*6, y=sign*(5+i*5+Math.sin(t*.85+i*1.4)*4);
      c.beginPath();c.moveTo(6,sign*(3+i));
      c.bezierCurveTo(-9,sign*(18+i*2),-34,y+wave*2,tip,y);
      c.bezierCurveTo(-31,y+wave*2+3*sign,-6,sign*(28+i),10,sign*5);
      finish(c,'#271541',i%2?'#ac77d8':'#568bab',.66);
    }
  }
  const body=c.createLinearGradient(0,-15,0,15);
  body.addColorStop(0,'#7597c5');body.addColorStop(.3,'#503384');body.addColorStop(.65,'#261743');body.addColorStop(1,'#0b263c');
  c.beginPath();c.moveTo(-50,wave);
  c.bezierCurveTo(-22,7+wave,0,-32,28,-8);
  c.lineTo(31,4);c.bezierCurveTo(12,25,-16,6,-50,wave);
  finish(c,body,'#97bbce');
  for(let i=0;i<6;i++){
    const x=-30+i*7, r=3+i*1.65, y=wave*(1-i*.19);
    c.beginPath();c.moveTo(x+3,y-r*.78);c.lineTo(x-r*.76,y-r*1.7);
    c.quadraticCurveTo(x-1,y,x-5,y+r*.77);c.lineTo(x+5,y+r*.25);
    c.quadraticCurveTo(x+2,y,x+3,y-r*.78);finish(c,body,'#9684bd');
    iris(c,x+1,y,r*.24,-.25);
  }
  // Hooked horns, multiple ocelli and curved fangs frame a deep split jaw.
  c.beginPath();c.moveTo(10,-6);c.quadraticCurveTo(1,-24,-13,-25);
  c.quadraticCurveTo(-2,-18,3,-7);finish(c,'#594678','#e0b793');
  c.beginPath();c.moveTo(12,-8);c.lineTo(7,5);c.lineTo(33,13);c.lineTo(40,-6);
  finish(c,'#110b24');
  for(let i=0;i<7;i++){
    const x=17+i*3.2;
    facet(c,'#ffe0ba',x,-6,x+2.8,-6,x+.6,i%3===0?4:.2);
    facet(c,'#e2c4c2',x,8,x+2.7,9,x+2,i%2?4:1);
  }
  c.beginPath();c.moveTo(1,-7);c.lineTo(-3,-20);c.lineTo(16,-12);c.lineTo(25,-14);
  c.quadraticCurveTo(39,-12,41,-3);c.lineTo(19,-4);c.lineTo(12,6);c.lineTo(7,1);
  finish(c,body,'#d3abe1');
  c.beginPath();c.moveTo(7,2);c.quadraticCurveTo(23,12,39,7);
  c.quadraticCurveTo(23,23,7,10);c.lineTo(0,15);finish(c,body,'#b18ccb');
  glow(c,20,-8,7,'#ed387f');iris(c,20,-8,4,.29);iris(c,12,-10,2,.25);
  c.beginPath();c.moveTo(8,-15);c.lineTo(23,-10);c.lineTo(30,-12);stroke(c,'#ffdc9a',1);
  oval(c,35,-7,1.7,.8,'#1e102b',-.4);
  c.restore();return true;
}

export function lanternDetails(c,time){
  const t=globalThis.__starlightSettings?.reducedMotion?0:time*.38;
  c.save();
  for(let i=0;i<6;i++){
    const x=-17+i*6,y=-8-Math.sin(i*.52)*4;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-2,y-6,x-9,y-8+Math.sin(t+i)*2);
    c.quadraticCurveTo(x-3,y+1,x-3,y+6);finish(c,'#266996','#91f5df',.55);
    c.beginPath();c.moveTo(x,1);c.quadraticCurveTo(x-6,-3,x-2,y+2);stroke(c,'#adfff596',.58);
    oval(c,x,2,1.2,1.2,'#abfff1');
  }
  for(let i=0;i<3;i++){
    const y=5+i*6;
    c.beginPath();c.moveTo(-25,-2+i*2);
    c.quadraticCurveTo(-36,y*.3,-44,y+Math.sin(t+i)*2);stroke(c,'#8fede999',.75);
  }
  c.beginPath();c.moveTo(25,3);c.quadraticCurveTo(31,2,38,1);stroke(c,'#10233c',1.25);
  for(let i=0;i<4;i++)facet(c,'#cfebea',29+i*2,2,30+i*2,2,30+i*2,4-i*.36);
  glow(c,39,-20,12,'#65ffee');oval(c,39,-20,2.35,2.35,'#fffcdc');
  c.beginPath();c.arc(39,-20,4.3,0,tau);stroke(c,'#fff7c1a3',.6);
  const alpha=c.globalAlpha;
  if(t)for(let i=0;i<3;i++){
    const clock=t*.12+i*.337,cycle=Math.floor(clock),p=(clock-cycle)*2.35;
    if(p>=1)continue;
    const n=Math.sin((cycle+1)*34.51+i*3.25)*173.1, angle=n*tau;
    const x=-15+i*13+Math.cos(angle)*29*p,y=3+Math.sin(angle)*24*p-p*9;
    c.globalAlpha=alpha*Math.sin(Math.PI*p);
    glow(c,x,y,7,'#7bfffd');oval(c,x,y,1.9,1.9,'#c7fff8');oval(c,x-.6,y-.6,.72,.72,'white');
  }
  c.restore();
}

export function geodeCrown(c,t){
  glow(c,-7,-8,22,'#829ffe');
  for(let i=0;i<7;i++){
    c.save();c.translate(-6,-2);c.rotate((i-3)*.34);
    const peak=24+Math.sin(i*Math.PI/6)*6+(i%2)*4;
    c.beginPath();c.moveTo(-4,-16);c.lineTo(-3.1,-peak+6);c.lineTo(0,-peak);
    c.lineTo(3.6,-peak+6);c.lineTo(4,-16);c.lineTo(0,-13);
    finish(c,'#49378d','#d7edff',.6);
    facet(c,'#87dfff',0,-peak,-3.1,-peak+6,-4,-16);
    facet(c,'#9c75f4',0,-peak,3.6,-peak+6,0,-13);
    facet(c,'#3996e6',0,-peak,-4,-16,0,-13);
    facet(c,'#eefaff',0,-peak,-3.1,-peak+6,.4,-peak+9);
    oval(c,0,-17,1,1,'#fff1a1');
    c.restore();
  }
  oval(c,-7,-2,6.6,6.6,'#2a226a');glow(c,-7,-2,7,'#6bcfff');
  const r=4.2+.5*Math.sin(t);
  facet(c,'#eeebff',-7,-2-r,-10,-2,-7,-2+r);facet(c,'#76dffe',-7,-2-r,-4,-2,-7,-2+r);
}
