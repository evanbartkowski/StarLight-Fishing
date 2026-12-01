import { isHollowWater } from '../../functions/shared/HollowModel.js';
import { clamOpenness, hollowLifeReward } from '../systems/HollowEcosystem.js';
const TAU=Math.PI*2;
function oval(c,x,y,rx,ry,fill) {
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
}
function stroke(c,color,width,draw) {
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();draw();c.stroke();
}
function jewel(c,x,y,color,size=6) {
  const g=c.createLinearGradient(x-size,y,x+size,y);g.addColorStop(0,'#537b9e');g.addColorStop(.5,color);g.addColorStop(1,'#f4e8ff');
  c.fillStyle=g;c.beginPath();c.moveTo(x,y-size);c.lineTo(x+size*.7,y);c.lineTo(x,y+size);c.lineTo(x-size*.7,y);c.closePath();c.fill();
  stroke(c,'#f1e8fa',.7,()=>{c.moveTo(x,y-size);c.lineTo(x+size*.15,y+size*.6);});
}
export function drawHollowLife(c,n,time,{claimed=false,reduced=false,cave}={}) {
  if(n.kind==='guardian') return;
  const t=reduced?0:time,warning=n.warning||0;
  c.save();c.translate(n.x,n.y);
  if(warning>0) {
    c.globalAlpha=.18+warning*.3;
    stroke(c,'#f1c487',1.6,()=>c.ellipse(0,0,28+warning*10,21+warning*7,0,0,TAU));
    c.globalAlpha=1;
  }
  if(n.kind==='plant') {
    const length=36*(1-(n.retraction||0)*.86);
    for(let i=0;i<7;i++) {
      const x=(i-3)*4,tip=x+Math.sin(t*.8+i+n.phase)*5;
      stroke(c,i%2?'#6bb4a4':'#367e8b',2.2,()=>{c.moveTo(x,6);c.quadraticCurveTo(x-10,-length*.5,tip,-length);});
      for(let j=1;j<4;j++) {
        const y=-length*j/4;
        c.fillStyle=i%2?'#61a99e':'#3e8292';c.beginPath();c.moveTo(x-3,y+5);
        c.quadraticCurveTo(x-16,y+2,x-12,y-6);c.quadraticCurveTo(x-4,y-3,x-3,y+5);c.fill();
      }
    }
    oval(c,0,7,18,4,'#244b60');
  } else if(n.kind==='anemone') {
    oval(c,0,8,22,10,'#625b93');
    const holding=n.trapUntil>time;
    for(let i=0;i<14;i++) {
      const x=Math.cos(i*TAU/14)*20,y=Math.sin(i*TAU/14)*8;
      stroke(c,i%2?'#d4a9dd':'#967fc2',2.6,()=>{c.moveTo(x,y+5);c.bezierCurveTo(x*1.5,y-12,
        holding?x*.2:x*1.7+Math.sin(t*1.5+i)*5,-28,holding?x*.1:x*1.4,-(holding?17:24));});
      oval(c,holding?x*.1:x*1.4,-(holding?17:24),2,2,'#e7cce2');
    }
    oval(c,0,0,9,5,'#302f54');
  } else if(n.kind==='flower') {
    stroke(c,'#5c9eac',3,()=>{c.moveTo(0,12);c.quadraticCurveTo(-6,-4,0,-19);});
    for(let i=0;i<6;i++) {
      c.save();c.translate(0,-21);c.rotate(i*TAU/6+.15);
      const g=c.createLinearGradient(0,0,0,-23);g.addColorStop(0,'#d4c8e4');g.addColorStop(1,'#7ba6cd55');
      c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-15,-9,-7,-23,0,-25);c.bezierCurveTo(8,-20,15,-9,0,0);c.fill();
      c.restore();
    }
    c.shadowColor='#bcebd7';c.shadowBlur=10;oval(c,0,-21,5,5,'#e6f5c8');c.shadowBlur=0;
    if(n.sporesUntil>time) for(let i=0;i<16;i++) {
      const drift=(t*13+i*7)%70;
      c.globalAlpha=.7*(1-drift/80);
      oval(c,Math.sin(i*3.2+t*.3)*drift*.65,-22-drift,1.3,1.3,'#d8f4b8');
    }
  } else if(n.kind==='bubbleVent') {
    oval(c,0,9,25,10,'#283f56');oval(c,-7,2,14,8,'#425f72');oval(c,9,5,13,8,'#536b80');
    oval(c,0,-1,10,4,'#132f45');
    const burst=n.burst??(time/9+n.phase)%1;
    const charging=burst>.6,active=burst>.76;
    for(let i=0;i<(active?18:charging?5:2);i++) {
      const rise=active?(t*120+i*13)%190:4+(t*9+i*8)%25;
      const x=Math.sin(i*7+t*.8)*(active?22:7),y=-rise;
      if(cave&&!isHollowWater(cave,n.x+x,n.y+y,2)) continue;
      c.globalAlpha=active?.65*(1-rise/215):.28;
      stroke(c,charging?'#bceaf1':'#74bacd',1,()=>c.ellipse(x,y,3+i%4,4+i%4,0,0,TAU));
      oval(c,x-1,y-2,1,1,'#d7f5f3');
    }
  } else if(n.kind==='clam') {
    const open=clamOpenness(n,time),reward=hollowLifeReward(n);
    oval(c,0,10,38,13,'#28465a');
    const shell=c.createLinearGradient(0,-28,0,19);shell.addColorStop(0,'#b9afcf');shell.addColorStop(.55,'#6d87a5');shell.addColorStop(1,'#42657b');
    oval(c,0,3,34,17,shell);oval(c,0,1,28,12,'#dccbd7');oval(c,0,-1,24,9,'#715e8a');
    if(!claimed&&open>.2) {
      c.save();c.globalAlpha=open;c.shadowColor='#c6ebd8';c.shadowBlur=12;
      if(reward.hollowReward==='pearl') {oval(c,0,-2,6,6,'#f1e5de');oval(c,-2,-4,2,2,'#ffffff');}
      else jewel(c,0,-3,reward.hollowReward==='treasure'?'#efc879':'#c6a2ef',8);
      c.restore();
    }
    c.save();c.translate(0,3-open*22);c.scale(1,.5+open*.5);
    c.fillStyle=shell;c.beginPath();c.moveTo(-34,0);c.bezierCurveTo(-36,-31,34,-31,34,0);c.quadraticCurveTo(0,12,-34,0);c.fill();
    for(let i=-3;i<=3;i++) stroke(c,'#d4c7de8c',1.1,()=>{c.moveTo(0,4);c.quadraticCurveTo(i*7,-11,i*9,-19+Math.abs(i)*3);});
    stroke(c,'#d2c4d8',1.5,()=>{c.moveTo(-33,0);c.quadraticCurveTo(0,11,33,0);});c.restore();
  } else if(n.kind==='jellyfish') {
    for(let i=0;i<7;i++) stroke(c,i%2?'#b1afdcaa':'#71b7cf99',1.4,()=>{
      c.moveTo((i-3)*5,7);c.bezierCurveTo((i-3)*7+Math.sin(t+i)*5,28,(i-3)*6-8,38,(i-3)*6+Math.sin(t*.8+i)*8,55+i%3*5);
    });
    const bell=c.createRadialGradient(-5,-10,2,0,0,25);bell.addColorStop(0,'#d4d5edaa');bell.addColorStop(.6,'#a5b7dc66');bell.addColorStop(1,'#6999bf33');
    c.fillStyle=bell;c.beginPath();c.moveTo(-23,7);c.bezierCurveTo(-25,-28,25,-28,23,7);c.quadraticCurveTo(0,18,-23,7);c.fill();
    stroke(c,'#b6cbe4aa',1,()=>{c.moveTo(-23,7);c.quadraticCurveTo(0,18,23,7);});oval(c,0,0,6,4,'#d1a6d088');
  } else if(n.kind==='crab') {
    if(n.home) {
      c.save();c.translate(n.home.x-n.x,n.home.y-n.y);
      oval(c,0,14,23,9,'#334756');for(let i=0;i<4;i++) oval(c,-9+i*6,12+i%2*3,3,4,'#c2bea5');c.restore();
    }
    for(const side of [-1,1]) {
      for(let i=0;i<3;i++) stroke(c,'#718897',2,()=>{c.moveTo(side*8,i*3);c.lineTo(side*(20+i*3),4+i*3);c.lineTo(side*(24+i*3),12+i*2);});
      const raised=n.guarding?10:0;
      stroke(c,'#86a9b1',3,()=>{c.moveTo(side*9,-1);c.lineTo(side*23,-5-raised);});
      oval(c,side*25,-7-raised,8,5,'#9ab9bb');
      stroke(c,'#243f53',1.5,()=>{c.moveTo(side*28,-7-raised);c.lineTo(side*22,-7-raised);});
    }
    oval(c,0,0,15,10,'#6f929d');oval(c,-5,-8,2.3,3,'#d2d9b5');oval(c,5,-8,2.3,3,'#d2d9b5');
    stroke(c,'#c2b6d2',1,()=>{c.moveTo(-5,1);c.lineTo(0,-3);c.lineTo(5,1);});
  } else if(n.kind==='carnivore') {
    for(const side of [-1,1]) {
      c.fillStyle='#427a75';c.beginPath();c.moveTo(0,10);c.quadraticCurveTo(side*38,0,side*26,-20);c.quadraticCurveTo(side*10,-13,0,10);c.fill();
    }
    const snapped=(n.snapUntil||0)>time;
    const body=c.createLinearGradient(-15,0,15,0);body.addColorStop(0,'#315e6c');body.addColorStop(.6,'#689083');body.addColorStop(1,'#315064');
    c.fillStyle=body;c.beginPath();c.moveTo(-17,-17);c.bezierCurveTo(-25,29,24,29,17,-17);c.closePath();c.fill();
    oval(c,0,-18,21,snapped?3:10,'#bd9aa0');oval(c,0,-19,16,snapped?1:7,'#222b43');
    if(!snapped) for(let i=0;i<7;i++) {
      c.fillStyle='#e0d2b6';c.beginPath();c.moveTo(-15+i*5,-22);c.lineTo(-12+i*5,-15);c.lineTo(-10+i*5,-22);c.fill();
    }
  } else if(n.kind==='wallDen'||n.kind==='crevice') {
    c.fillStyle='#030f24';c.beginPath();c.moveTo(-25,12);c.lineTo(-18,-8);c.lineTo(-6,-3);c.lineTo(5,-21);c.lineTo(18,-9);c.lineTo(25,14);c.closePath();c.fill();
    stroke(c,'#59768a',1.3,()=>{c.moveTo(-26,12);c.lineTo(-18,-9);c.lineTo(-6,-4);c.lineTo(5,-22);});
    if(n.kind==='wallDen') {
      const out=warning||((n.snapUntil||0)>time?1:0);
      oval(c,0,5-out*9,9+out*6,6,'#526379');
      oval(c,-4,-1-out*7,1.6,1.6,'#d5c595');oval(c,4,-1-out*7,1.6,1.6,'#d5c595');
    } else {
      oval(c,-8,6,6,2,'#729baf');oval(c,4,10,4,1.5,'#94b8bc');
      if(!claimed) {c.shadowColor='#e9d8aa';c.shadowBlur=8;jewel(c,7,-2,'#d5c095',4);}
    }
  } else if(n.kind==='sandfall') {
    for(let i=0;i<38;i++) {
      const y=(t*39+i*19)%160,x=Math.sin(i*12.7)*16+Math.sin(t*.5+y*.02)*4;
      if(cave&&!isHollowWater(cave,n.x+x,n.y+y,2)) continue;
      c.globalAlpha=.15+(1-y/180)*.3;
      stroke(c,'#d9d2b6',i%4===0?1.4:.7,()=>{c.moveTo(x,y);c.lineTo(x+1,y+2+i%3);});
    }
  } else if(n.kind==='shiny') {
    c.globalAlpha=n.stashed?.8:.55;jewel(c,0,0,'#ddc89d',2.5);
  }
  c.restore();
}
