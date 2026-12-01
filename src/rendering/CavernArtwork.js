import {cavernBounds,cavernRandom} from '../../functions/shared/CavernModel.js';
const TAU=Math.PI*2;
const oval=(c,x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();};
function stroke(c,color,width,draw){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();draw();c.stroke();}
function crystal(c,x,y,size,color){
  const g=c.createLinearGradient(x-size,y,x+size,y);g.addColorStop(0,'#344c60');g.addColorStop(.55,color);g.addColorStop(1,'#dbe5dc');
  c.fillStyle=g;c.beginPath();c.moveTo(x,y-size);c.lineTo(x+size*.38,y-size*.6);c.lineTo(x+size*.3,y+size*.3);c.lineTo(x-size*.3,y+size*.3);c.lineTo(x-size*.4,y-size*.5);c.closePath();c.fill();
  stroke(c,'#ebf5e966',.7,()=>{c.moveTo(x,y-size);c.lineTo(x+size*.03,y+size*.2);});
}
export class CavernArtwork{
  constructor(cave){
    this.cave=cave;const rng=cavernRandom(cave.seed^0x57da21);
    this.stones=Array.from({length:Math.min(160,Math.ceil((cave.bottomY-cave.topY)/35))},()=>({
      t:rng(),side:rng()<.5?'left':'right',rx:12+rng()*34,ry:8+rng()*24,offset:rng()*45,angle:rng()*.7}));
  }
  render(c,cameraY,height,time=0){
    const cave=this.cave,top=cave.topY-cameraY,bottom=cave.bottomY-cameraY;
    if(bottom<-80||top>height+80)return;
    const reduced=globalThis.__starlightSettings?.reducedMotion,t=reduced?0:time;
    c.save();c.beginPath();c.rect(0,top,cave.width,bottom-top);c.clip();
    const water=c.createLinearGradient(0,top,0,bottom);
    water.addColorStop(0,'#102b3300');water.addColorStop(.12,cave.style.water+'e8');water.addColorStop(.86,cave.style.water+'e8');water.addColorStop(1,'#102b3300');
    c.fillStyle=water;c.fillRect(0,Math.max(-10,top),cave.width,Math.min(height+20,bottom)-Math.max(-10,top));
    // Broad arch shadows sit behind the open water; they never interrupt the line.
    const rock=c.createLinearGradient(0,0,cave.width,0);rock.addColorStop(0,cave.style.rock);rock.addColorStop(.5,cave.style.edge);rock.addColorStop(1,cave.style.rock);
    for(const side of ['left','right']){
      const points=[];
      for(let y=cave.topY;y<=cave.bottomY+1;y+=18){const q=Math.min(cave.bottomY,y);points.push({x:cavernBounds(cave,q)[side],y:q-cameraY});}
      points.push({x:cave.width*(side==='left'?0:1),y:bottom});
      c.fillStyle=rock;c.beginPath();c.moveTo(side==='left'?-1:cave.width+1,top);
      for(const p of points)c.lineTo(p.x,p.y);c.lineTo(side==='left'?-1:cave.width+1,bottom);c.closePath();c.fill();
      c.globalAlpha=.24;stroke(c,cave.style.light,1.5,()=>{
        let first=true;for(const p of points.slice(0,-1)){first?c.moveTo(p.x,p.y):c.lineTo(p.x,p.y);first=false;}
      });c.globalAlpha=1;
    }
    for(const s of this.stones){
      const y=cave.topY+s.t*(cave.bottomY-cave.topY),drawY=y-cameraY;
      if(drawY<-70||drawY>height+70)continue;
      const b=cavernBounds(cave,y),sign=s.side==='left'?-1:1;
      const x=b[s.side]+sign*(s.rx*.8+s.offset);
      c.save();c.translate(x,drawY);c.rotate(s.angle*sign);
      const g=c.createLinearGradient(-s.rx,-s.ry,s.rx,s.ry);g.addColorStop(0,cave.style.edge);g.addColorStop(.45,cave.style.rock);g.addColorStop(1,'#162d3a');
      oval(c,0,0,s.rx,s.ry,g);stroke(c,cave.style.edge+'70',.8,()=>{c.moveTo(-s.rx*.5,-s.ry*.4);c.quadraticCurveTo(0,-s.ry*.6,s.rx*.6,-s.ry*.1);});c.restore();
    }
    for(const f of cave.features){
      if(f.y-cameraY<-200||f.y-cameraY>height+150)continue;
      c.save();c.translate(f.x,f.y-cameraY);c.scale(f.side==='right'?-1:1,1);
      const color=cave.style.light;
      if(f.kind==='crystal_fan'){
        for(let i=0;i<5;i++){c.save();c.rotate((i-2)*.28+.6);crystal(c,i*5,0,f.size*(.45+(i%3)*.14),color);c.restore();}
      }else if(f.kind==='fossil_ribs'){
        stroke(c,'#b9b5a988',2,()=>{c.moveTo(-5,-40);c.quadraticCurveTo(30,0,-6,65);});
        for(let i=0;i<8;i++)stroke(c,'#c4bfae99',2.5,()=>{c.moveTo(8+Math.sin(i*.5)*10,-35+i*12);c.bezierCurveTo(49,-39+i*12,60,-20+i*12,31,-20+i*12);});
      }else if(f.kind==='hanging_roots'){
        for(let i=0;i<8;i++)stroke(c,i%2?'#7b8d7d':'#577869',1+i%2,()=>{c.moveTo(-12+i*3,-45);c.bezierCurveTo(16+i*4,-12,3+i*4,25,19+i*3+Math.sin(t*.3+i)*2,55-i%3*8);});
      }else if(f.kind==='sandfall'){
        for(let i=0;i<29;i++){const y=(t*32+i*19)%150,x=Math.sin(i*7)*13+8;c.globalAlpha=.18+(1-y/160)*.26;stroke(c,'#d8d1b5',.8,()=>{c.moveTo(x,y-50);c.lineTo(x,y-47);});}
      }else if(f.kind==='bubble_seep'){
        oval(c,0,12,21,7,'#233c4b');oval(c,5,9,12,5,cave.style.edge);
        for(let i=0;i<9;i++){const y=(t*29+i*15)%135;c.globalAlpha=(1-y/150)*.38;stroke(c,color,1,()=>c.ellipse(10+Math.sin(i*3+t*.4)*10,-y,2+i%3,3+i%3,0,0,TAU));}
      }else if(f.kind==='pearl_shelf'){
        oval(c,5,10,25,7,cave.style.edge);oval(c,8,5,19,4,'#afbdac55');
        for(let i=0;i<4;i++){oval(c,-3+i*8,3-i%2*3,3,3.1,'#cfd2c0');oval(c,-4+i*8,2-i%2*3,1,1,'#edf1dd');}
      }else if(f.kind==='stone_arch'){
        c.globalAlpha=.3;stroke(c,cave.style.edge,10,()=>{c.moveTo(-15,60);c.bezierCurveTo(35,-80,110,-65,155,-10);});
        stroke(c,color,.8,()=>{c.moveTo(-11,55);c.bezierCurveTo(33,-70,100,-58,150,-10);});
      }else{
        for(let i=0;i<5;i++)stroke(c,color+'55',.8,()=>{c.moveTo(-20,-45+i*19);c.lineTo(4,-28+i*16);c.lineTo(12,-14+i*14);c.lineTo(31,-2+i*13);});
      }
      c.restore();
    }
    // Restrained suspended mineral motes, with a fixed count independent of play time.
    c.globalAlpha=.3;
    for(let i=0;i<22;i++){
      const y=cave.topY+(i/22)*(cave.bottomY-cave.topY),drawY=y-cameraY;
      if(drawY<0||drawY>height)continue;
      const {left,right}=cavernBounds(cave,y),x=left+(right-left)*(.15+((i*.618)%1)*.7);
      oval(c,x+Math.sin(t*.2+i)*5,drawY+Math.sin(t*.3+i)*4,.8,.8,cave.style.light);
    }
    c.restore();
  }
}
