/** Original Canvas art. Every effect restores transforms, clips and line styles. */
export function drawRadiationBarrel(ctx, barrel, cameraY, time) {
  ctx.save();
  try {
    ctx.translate(barrel.x,barrel.y-cameraY);
    const haze=ctx.createRadialGradient(0,0,12,0,0,barrel.radius);
    haze.addColorStop(0,'rgba(163,230,53,.16)'); haze.addColorStop(.8,'rgba(163,230,53,.07)'); haze.addColorStop(1,'rgba(163,230,53,0)');
    ctx.fillStyle=haze; ctx.beginPath(); ctx.arc(0,0,barrel.radius,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle=`rgba(190,242,100,${.32+.09*Math.sin(time+barrel.phase)})`; ctx.lineWidth=1.2; ctx.setLineDash([5,7]);
    ctx.beginPath(); ctx.arc(0,0,barrel.radius,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
    ctx.rotate(-.12);
    const metal=ctx.createLinearGradient(-17,0,17,0); metal.addColorStop(0,'#4e6252');metal.addColorStop(.35,'#a1ad68');metal.addColorStop(1,'#425545');
    ctx.fillStyle=metal;ctx.strokeStyle='#263c35';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.roundRect(-16,-22,32,43,5);ctx.fill();ctx.stroke();
    for(const y of [-16,14]){ctx.fillStyle='#40574c';ctx.fillRect(-18,y,36,4);ctx.fillStyle='#b3b781';ctx.fillRect(-16,y,32,1);}
    ctx.fillStyle='#b4b782';ctx.beginPath();ctx.ellipse(0,-22,16,4,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#263b32';ctx.beginPath();ctx.ellipse(8,-22,3,1.5,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#e6dc83';ctx.beginPath();ctx.roundRect(-11,-11,22,23,3);ctx.fill();
    ctx.fillStyle='#2b4033';
    for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3;ctx.beginPath();ctx.arc(0,0,8.5,a-.48,a+.48);ctx.arc(0,0,3.4,a+.48,a-.48,true);ctx.closePath();ctx.fill();}
    ctx.beginPath();ctx.arc(0,0,2.1,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#966749';for(const [x,y]of[[-12,6],[9,10],[-8,-19]]){ctx.beginPath();ctx.ellipse(x,y,2.6,1.5,.4,0,6.28);ctx.fill();}
    ctx.rotate(.12);ctx.fillStyle='#d7efb2';ctx.textAlign='center';ctx.font='600 10px sans-serif';ctx.fillText('RADIATION',0,-36);
    for(let i=0;i<3;i++){const p=(time*.2+i/3)%1;ctx.fillStyle=`rgba(190,242,100,${(1-p)*.4})`;ctx.beginPath();ctx.arc(Math.sin(i*3+time*.25)*20,-25-p*32,1.5,0,6.28);ctx.fill();}
  } finally {ctx.restore();}
}

export function drawMagmaGeyser(ctx,g,cameraY,height) {
  ctx.save();
  try {
    const top=Math.max(-20,g.topY-cameraY), bottom=Math.min(height+20,g.sourceY-cameraY);
    if(bottom<0||top>height)return;
    ctx.translate(g.x,0);
    if(g.phase==='warning') {
      ctx.fillStyle=`rgba(239,68,68,${.14+Math.sin(g.age*2)*.025})`;ctx.fillRect(-g.halfWidth,top,g.halfWidth*2,bottom-top);
      ctx.strokeStyle='#fb7185';ctx.lineWidth=1.5;ctx.setLineDash([8,6]);
      ctx.beginPath();ctx.moveTo(-g.halfWidth,top);ctx.lineTo(-g.halfWidth,bottom);ctx.moveTo(g.halfWidth,top);ctx.lineTo(g.halfWidth,bottom);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle='rgba(255,164,164,.8)';ctx.lineWidth=2;
      for(let y=top+35;y<bottom;y+=75){ctx.beginPath();ctx.moveTo(-9,y+8);ctx.lineTo(0,y);ctx.lineTo(9,y+8);ctx.stroke();}
      // Keep the warning clear of the hook and its hanging haul, even at edges.
      const labelY=Math.max(150,Math.min(height-70,top+160));
      const labelX=Math.max(108,Math.min((g.viewportWidth||ctx.canvas?.width||g.x*2)-108,g.x))-g.x;
      ctx.save();ctx.translate(labelX,0);
      ctx.fillStyle='#431f31';ctx.beginPath();ctx.roundRect(-104,labelY-19,208,42,10);ctx.fill();
      ctx.fillStyle='#fecdd3';ctx.textAlign='center';ctx.font='bold 11px sans-serif';ctx.fillText('MAGMA PRESSURE',0,labelY-3);ctx.font='10px sans-serif';ctx.fillText(`MOVE OUT OF RED · ${Math.max(0,2.6-g.age).toFixed(1)}s`,0,labelY+12);
      ctx.restore();
    } else {
      const front=Math.max(-30,g.frontY-cameraY),fade=g.phase==='fade'?Math.max(0,(4.1-g.age)/.45):1;
      ctx.globalAlpha=fade;
      const glow=ctx.createLinearGradient(-40,0,40,0);glow.addColorStop(0,'rgba(255,92,40,0)');glow.addColorStop(.5,'rgba(255,115,34,.55)');glow.addColorStop(1,'rgba(255,92,40,0)');
      ctx.fillStyle=glow;ctx.fillRect(-42,front,84,bottom-front);
      ctx.fillStyle='#f97333';ctx.beginPath();ctx.moveTo(-26,bottom);
      for(let y=bottom;y>front;y-=32)ctx.lineTo(-23-Math.sin(y*.09+g.age*14)*6,y);
      ctx.lineTo(0,front-15);
      for(let y=front;y<bottom;y+=32)ctx.lineTo(23+Math.sin(y*.1-g.age*16)*6,y);
      ctx.lineTo(26,bottom);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffd47c';ctx.fillRect(-12,front+8,24,Math.max(0,bottom-front-8));
      ctx.fillStyle='#fff1c9';ctx.fillRect(-4,front+20,8,Math.max(0,bottom-front-20));
      ctx.fillStyle='#ffb35c';for(let i=0;i<9;i++){const y=front+((i*127+g.age*460)%Math.max(1,bottom-front));ctx.beginPath();ctx.ellipse(Math.sin(i*11+g.age)*40,y,2,5,-.3,0,6.28);ctx.fill();}
    }
  } finally {ctx.restore();}
}

export function drawAbductor(ctx,a,cameraY) {
  ctx.save();
  try {
    const y=a.y-cameraY;
    if(a.phase==='beam'){
      const beam=ctx.createLinearGradient(a.x,y+9,a.x,a.originalY-cameraY+20);
      beam.addColorStop(0,'rgba(188,173,255,.38)');beam.addColorStop(1,'rgba(153,231,230,.05)');ctx.fillStyle=beam;
      ctx.beginPath();ctx.moveTo(a.x-11,y+6);ctx.lineTo(a.x-45,a.originalY-cameraY+24);ctx.quadraticCurveTo(a.x,a.originalY-cameraY+36,a.x+45,a.originalY-cameraY+24);ctx.lineTo(a.x+11,y+6);ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(208,246,255,.45)';ctx.lineWidth=1;
      for(let i=0;i<3;i++){const p=(a.age*.6+i/3)%1,by=y+20+(a.originalY-a.y-10)*p;ctx.beginPath();ctx.ellipse(a.x,by,12+p*20,3+p*3,0,0,6.28);ctx.stroke();}
    }
    ctx.translate(a.x,y);
    ctx.fillStyle='#b5c9d9';ctx.strokeStyle='#665c99';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.ellipse(0,1,37,10,0,0,6.28);ctx.fill();ctx.stroke();
    ctx.fillStyle='#bcdcf2';ctx.beginPath();ctx.ellipse(0,-2,33,7,0,0,6.28);ctx.fill();
    ctx.fillStyle='rgba(162,229,232,.8)';ctx.beginPath();ctx.ellipse(0,-7,19,17,0,Math.PI,Math.PI*2);ctx.lineTo(19,-5);ctx.quadraticCurveTo(0,2,-19,-5);ctx.closePath();ctx.fill();ctx.stroke();
    if(a.phase==='escape') {
      const f=a.fish,old={x:f.x,y:f.y,scale:f.scale,_inTank:f._inTank,facingScale:f.facingScale};
      ctx.save();ctx.beginPath();ctx.ellipse(0,-10,17,12,0,0,6.28);ctx.clip();ctx.translate(-a.x,-y);
      try{Object.assign(f,{x:a.x,y:a.y-10,scale:Math.min(.35,a.originalScale*.22),_inTank:true,facingScale:1});f.render(ctx,cameraY);}
      finally{Object.assign(f,old);ctx.restore();}
    } else {ctx.fillStyle='#7465a1';for(const x of[-5,5]){ctx.beginPath();ctx.ellipse(x,-12,2,3,-.2,0,6.28);ctx.fill();}}
    ctx.strokeStyle='rgba(244,253,255,.8)';ctx.beginPath();ctx.moveTo(-11,-17);ctx.quadraticCurveTo(-4,-23,3,-21);ctx.stroke();
    for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#ffddba':'#b5f4d0';ctx.beginPath();ctx.ellipse(-25+i*12.5,3+Math.sin(i*.8)*2,2.5,1.8,0,0,6.28);ctx.fill();}
  } finally {ctx.restore();}
}
