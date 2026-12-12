// Original vector scenery. Static coral/sand is cached; only ribbons and fronds move.
// These are background layers, with no collision or influence on catches.
const patches=new Map();
const ellipse=(c,x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
function fan(c,x,y,size,color) {
  c.save();c.translate(x,y);c.strokeStyle=color;c.lineCap='round';
  for(let i=-4;i<=4;i++){
    const tip=i*size*.105,top=-size*(1-Math.abs(i)*.055);
    c.lineWidth=2.4;c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(tip*.3,top*.55,tip,top);c.stroke();
    c.lineWidth=.7;
    for(let j=1;j<=4;j++){const p=j/5;c.beginPath();c.moveTo(tip*p*p,top*p);c.quadraticCurveTo(tip*p+(i>=0?1:-1)*size*.13,top*p-size*.09,tip*p+(i>=0?1:-1)*size*.15,top*p-size*.2);c.stroke();}
  }
  c.strokeStyle='#f7c7ae66';c.lineWidth=.6;
  for(let j=1;j<=3;j++){c.beginPath();c.ellipse(0,-size*.65,size*.4*j/3,size*.25*j/3,0,Math.PI,Math.PI*2);c.stroke();}
  c.restore();
}
function branches(c,x,y,size,color) {
  c.save();c.translate(x,y);c.lineCap='round';c.strokeStyle=color;c.lineWidth=5;
  for(let i=-2;i<=2;i++){const bx=i*size*.21,by=-size*(.8-Math.abs(i)*.11);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(bx*.9,-size*.25,bx,by);c.stroke();
    c.lineWidth=2.5;for(const sign of [-1,1]){c.beginPath();c.moveTo(bx*.7,by*.6);c.quadraticCurveTo(bx+sign*size*.19,by*.6,bx+sign*size*.2,by*.9);c.stroke();}c.lineWidth=5;
    ellipse(c,bx,by,2.7,2.7,'#f8ddbb99');
  }c.restore();
}
function staticGarden(c,variant) {
  // A broad, gently scalloped sand cap over eroded limestone. The lower layer fades into water.
  const rock=c.createLinearGradient(0,12,0,130);rock.addColorStop(0,'#467477');rock.addColorStop(.4,'#326470');rock.addColorStop(1,'#285b6900');
  c.fillStyle=rock;c.beginPath();c.moveTo(-190,15);c.bezierCurveTo(-115,-13,-40,20,25,6);c.bezierCurveTo(65,-7,129,2,184,18);c.bezierCurveTo(151,28,166,50,114,57);c.bezierCurveTo(97,68,112,88,70,79);c.bezierCurveTo(20,64,16,108,-20,104);c.bezierCurveTo(-65,99,-57,67,-92,79);c.bezierCurveTo(-145,104,-174,73,-187,65);c.closePath();c.fill();
  c.strokeStyle='#a6ba9b38';c.lineWidth=2;for(let j=0;j<3;j++){c.beginPath();c.moveTo(-157,35+j*13);c.bezierCurveTo(-65,19+j*12,35,52+j*7,139-j*19,33+j*10);c.stroke();}
  c.fillStyle='#bfc49a';c.beginPath();c.moveTo(-189,14);c.bezierCurveTo(-131,-4,-65,7,-28,4);c.bezierCurveTo(38,-10,127,-3,184,18);c.bezierCurveTo(128,27,61,18,12,26);c.bezierCurveTo(-54,32,-129,19,-189,25);c.closePath();c.fill();
  c.strokeStyle='#eff0c977';c.lineWidth=1.3;for(let j=0;j<5;j++){c.beginPath();c.moveTo(-142+j*14,10+j*2);c.bezierCurveTo(-70,1+j*3,21,13+j*3,128-j*7,12+j*1.6);c.stroke();}
  // Folded plate corals and fine ridges give each garden a distinct silhouette.
  for(let i=0;i<5;i++){const x=-127+i*57,y=2-(i%3)*5,r=17+(i*7+variant*3)%13;const col=['#db9e83','#d7b78e','#91bcaa','#b9a1b2'][(i+variant)%4];
    ellipse(c,x,y,r,7,col);ellipse(c,x-2,y-7,r*.79,5,col);ellipse(c,x+4,y-14,r*.6,4,col);
    c.strokeStyle='#fce7c775';c.lineWidth=.8;for(let k=-2;k<=2;k++){c.beginPath();c.moveTo(x,y-14);c.lineTo(x+k*r*.2,y-11);c.stroke();}
  }
  fan(c,-96,0,68+variant*3,variant%2?'#b784a8':'#db9b86');branches(c,70,-1,51+variant*2,'#d19b7f');
  branches(c,141,9,27,'#9fbb97');fan(c,6,3,35,'#ae98b4');
  // Barrel sponges, dark mouths, rounded brain coral, tiny encrusting polyps.
  for(let j=0;j<3;j++){const x=-42+j*10,h=18+j*7;c.fillStyle='#d5b88a';c.beginPath();c.roundRect(x-5,-h,10,h+4,4);c.fill();ellipse(c,x,-h+1,4,2,'#546e6c');}
  ellipse(c,107,5,17,11,'#99bc9b');c.strokeStyle='#598d84';c.lineWidth=1.5;
  for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(96+j*4,8);c.bezierCurveTo(99+j*4,-8,111+j*3,15,115+j*2,-1);c.stroke();}
  for(let i=0;i<28;i++){const x=-170+(i*53+variant*19)%330,y=9+Math.sin(i*2.3)*6;ellipse(c,x,y,1.4,1,'#f2dbaf');}
  ellipse(c,40,17,4,2,'#e9d3b0');ellipse(c,-74,24,3,1.6,'#dcb694');
}
function patch(variant) {
  if(patches.has(variant))return patches.get(variant);
  if(!globalThis.OffscreenCanvas&&!globalThis.document?.createElement)return null;
  const canvas=globalThis.OffscreenCanvas?new OffscreenCanvas(420,270):document.createElement('canvas');canvas.width=420;canvas.height=270;
  const c=canvas.getContext('2d');c.translate(210,125);staticGarden(c,variant);patches.set(variant,canvas);return canvas;
}
function vegetation(c,time,seed,small=false) {
  c.save();c.lineCap='round';
  for(let i=0;i<(small?7:12);i++){
    const x=-146+i*27,h=28+(i*31+seed*11)%65,w=3+(i%3),sway=Math.sin(time*.63+i*.76+seed)*h*.085;
    c.fillStyle=['#3f9782','#5fa58b','#4d9e94'][i%3];c.beginPath();c.moveTo(x-w,7);c.bezierCurveTo(x-w+sway,-h*.3,x-sway,-h*.7,x+sway,-h);c.bezierCurveTo(x+2+sway,-h*.7,x+w-sway,-h*.3,x+w,7);c.fill();
    if(i%3===0&&!small){c.strokeStyle='#b3c59e55';c.lineWidth=.7;c.beginPath();c.moveTo(x,4);c.quadraticCurveTo(x-sway*.3,-h*.6,x+sway,-h);c.stroke();
      for(let leaf=1;leaf<=3;leaf++){const ly=-h*leaf*.21,lx=x+Math.sin(leaf+seed)*4,dir=leaf%2?1:-1;c.beginPath();c.moveTo(lx,ly);c.quadraticCurveTo(lx+dir*19,ly-16,lx+dir*25+sway*.4,ly-4);c.quadraticCurveTo(lx+dir*13,ly+4,lx,ly);c.fill();}
    }
  }c.restore();
}

export function drawShoalsGarden(ctx,{cameraY=0,surfaceY=220,width=1200,height=850,time=0,reducedMotion=false}={}) {
  const t=reducedMotion?0:time;
  ctx.save();
  // Occasional distant reef, kept low in the water and barely visible through the haze.
  for(let row=0;row<1;row++){
    const y=surfaceY+715+row*1250-cameraY*.9;
    if(y<-140||y>height+150)continue;
    ctx.save();ctx.globalAlpha*=.045;ctx.fillStyle='#367e89';
    ctx.beginPath();ctx.moveTo(0,y+100);
    for(let x=-80;x<=width+100;x+=70){const peak=Math.sin(x*.013+row*2)*26;ctx.quadraticCurveTo(x+20,y+peak-30,x+70,y+peak+16);}
    ctx.lineTo(width,height+100);ctx.lineTo(0,height+100);ctx.closePath();ctx.fill();
    for(let x=95;x<width+60;x+=490){ctx.save();ctx.translate(x,y+10+Math.sin(x*.013+row*2)*24);ctx.scale(.4,.4);branches(ctx,0,0,55,'#357e88');ctx.restore();}
    ctx.restore();
  }
  // Alternating side shelves are now rare in Realm 1, leaving most open water unobstructed.
  const scale=Math.max(.42,Math.min(.78,width/1300));
  for(const worldOffset of [580,3420]){
    const i=worldOffset===580?0:1;
    const worldY=surfaceY+worldOffset,y=worldY-cameraY;
    if(y<-165*scale||y>height+160*scale)continue;
    const x=i%2?width-width*.025:width*.025;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.globalAlpha*=.13+(i%2)*.02;
    const garden=patch(i%4);if(garden)ctx.drawImage(garden,-210,-125);else staticGarden(ctx,i%4);vegetation(ctx,t,i);ctx.restore();
  }
  ctx.restore();
}
