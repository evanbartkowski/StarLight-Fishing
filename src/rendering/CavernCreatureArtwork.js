const TAU=Math.PI*2;
function oval(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function line(c,color,width,draw){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();draw();c.stroke();}
function fin(c,x,y,sx,sy,color,t){c.save();c.translate(x,y);c.scale(sx,sy);c.fillStyle=color;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-8,-14,-24,-18+Math.sin(t)*3,-26,-5);c.quadraticCurveTo(-24,12,0,0);c.fill();line(c,'#dcecf044',.6,()=>{c.moveTo(0,0);c.lineTo(-23,-5);});c.restore();}
export function drawCavernFish(c,s,time=0,item={}){
  const t=globalThis.__starlightSettings?.reducedMotion?0:time;
  const primary=item.isShiny?'#badbd3':s.primaryColor,light=s.secondaryColor,edge=s.finColor,shape=s.cavernShape;
  const body=c.createLinearGradient(0,-17,0,17);body.addColorStop(0,light);body.addColorStop(.36,primary);body.addColorStop(1,edge);
  c.save();
  // Exclusive Cave Mythicals & Disguised Treasure Mimics
  if(shape && shape.startsWith('mythic_')){
    const halo = c.createRadialGradient(0, 0, 4, 0, 0, 38);
    halo.addColorStop(0, `${light}55`); halo.addColorStop(1, `${light}00`);
    c.fillStyle = halo; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.fill();
    if(shape==='mythic_wyrm'){
      const pts=Array.from({length:20},(_,i)=>({x:-42+i*4.4,y:Math.sin(i*.48-t*2.4)*6}));
      line(c,edge,14,()=>pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)));
      line(c,body,9,()=>pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)));
      for(let i=-2;i<=2;i++)oval(c,i*11,-7+Math.sin(t*2+i)*2,2.2,4,light);
      oval(c,29,-1,10,6.5,body);oval(c,34,-2.5,2.2,2.2,'#0f172a');
      c.restore();return;
    }
    if(shape==='mythic_geode'||shape==='mythic_oracle'){
      for(let i=0;i<6;i++)line(c,i%2?light:edge,2,()=>{c.moveTo(6,6);c.quadraticCurveTo(22,8+i*3+Math.sin(t+i)*5,34,-2+i*3);});
      oval(c,-6,-2,24,22,body);
      for(let i=0;i<5;i++){c.save();c.translate(-8,-2);c.rotate((i-2)*.4);c.fillStyle=light;c.beginPath();c.moveTo(0,-16);c.lineTo(5,-6);c.lineTo(-5,-6);c.closePath();c.fill();c.restore();}
      oval(c,17,7,8,6,edge);oval(c,20,5,2.4,2.4,'#fef08a');
      c.restore();return;
    }
    if(shape==='mythic_seraph'){
      for(const side of [-1,1]){
        c.fillStyle=body;c.beginPath();c.moveTo(22,0);c.bezierCurveTo(6,side*16,-10,side*(36+Math.sin(t*2)*3),-26,side*26);c.quadraticCurveTo(-15,side*8,-18,0);c.closePath();c.fill();
        line(c,light,1.4,()=>{c.moveTo(10,side*5);c.quadraticCurveTo(-6,side*14,-20,side*25);});
      }
      c.strokeStyle='#fde047';c.lineWidth=1.5;c.beginPath();c.ellipse(6,-18,11,3.5,0,0,TAU);c.stroke();
      oval(c,7,0,21,9,body);oval(c,18,-4,2.2,2.2,'#0f172a');
      c.restore();return;
    }
    // mythic_koi, mythic_salamander, mythic_axolotl
    fin(c,-26,0,1.25,1.25,edge,t);
    for(const side of [-1,1])fin(c,-4,side*10,.95,-side*1.1,light,t+side);
    oval(c,0,0,28,14,body);
    if(shape==='mythic_axolotl'||shape==='mythic_salamander'){
      for(const side of [-1,1])for(let g=0;g<3;g++)line(c,light,2.1,()=>{c.moveTo(17,side*5);c.lineTo(14+g*2,side*(15+g*2)+Math.sin(t*3+g)*2);});
    }
    c.fillStyle='#fde047';c.beginPath();c.moveTo(4,-14);c.lineTo(7,-21);c.lineTo(11,-14);c.closePath();c.fill();
    oval(c,20,-3,2.8,2.8,'#ffffff');oval(c,21,-3,1.5,1.5,'#0f172a');
    c.restore();return;
  }
  if(shape && shape.startsWith('mimic_')){
    if(item.disguised){
      const sh = 0.7 + 0.3 * Math.sin(t * 4);
      oval(c,0,0,17,17,`rgba(253, 224, 71, ${0.28 * sh})`);
      c.fillStyle=primary;c.strokeStyle='#fef08a';c.lineWidth=1.8;
      if(s.disguiseKind==='crown'){
        c.beginPath();c.moveTo(-15,8);c.lineTo(-13,-8);c.lineTo(-5,0);c.lineTo(0,-14);c.lineTo(5,0);c.lineTo(13,-8);c.lineTo(15,8);c.closePath();c.fill();c.stroke();
      }else{
        c.beginPath();c.moveTo(0,-15);c.lineTo(13,0);c.lineTo(0,15);c.lineTo(-13,0);c.closePath();c.fill();c.stroke();
      }
      oval(c,-4,-4,3,3,'#ffffff');
      c.restore();return;
    }
    // Revealed fierce mimic creature silhouette!
    for(const side of [-1,1])line(c,edge,2.5,()=>{c.moveTo(0,side*8);c.lineTo(10,side*19+Math.sin(t*6)*3);c.lineTo(19,side*13);});
    oval(c,0,0,22,14,body);
    c.fillStyle='#fef08a';c.beginPath();c.arc(11,-5,3.2,0,TAU);c.arc(11,5,3.2,0,TAU);c.fill();
    c.fillStyle='#0f172a';c.beginPath();c.arc(12,-5,1.6,0,TAU);c.arc(12,5,1.6,0,TAU);c.fill();
    c.restore();return;
  }
  if(shape==='eel'){
    const points=Array.from({length:19},(_,i)=>({x:-49+i*4.5,y:Math.sin(i*.5-t*2)*5*(1-i/22)}));
    line(c,edge,16,()=>points.forEach((p,i)=>i?c.lineTo(p.x,p.y-3):c.moveTo(p.x,p.y-3)));
    line(c,body,10,()=>points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)));
    line(c,light,1,()=>points.forEach((p,i)=>i?c.lineTo(p.x,p.y+2):c.moveTo(p.x,p.y+2)));
    oval(c,29,0,11,6,body);oval(c,34,-2,2.1,2.1,'#102e42');oval(c,34.5,-2.5,.65,.65,'#f2f9e7');
    c.restore();return;
  }
  if(shape==='ray'){
    line(c,primary,3,()=>{c.moveTo(-8,3);c.bezierCurveTo(-26,13,-41,-6,-55,Math.sin(t)*6);});
    for(const side of [-1,1]){
      c.fillStyle=body;c.beginPath();c.moveTo(19,0);c.bezierCurveTo(2,side*14,-10,side*(32+Math.sin(t*2)*3),-24,side*24);c.quadraticCurveTo(-15,side*7,-18,0);c.closePath();c.fill();
      line(c,light,1,()=>{c.moveTo(10,side*4);c.quadraticCurveTo(-8,side*11,-19,side*23);});
      for(let i=0;i<5;i++)oval(c,-10+i*5,side*(8+Math.sin(i)*5),1.2,1.2,'#c6d9e099');
    }
    oval(c,7,0,21,10,body);oval(c,17,-5,2,2,'#18384c');c.restore();return;
  }
  if(shape==='shrimp'){
    for(let i=0;i<7;i++){
      const x=-18+i*6,y=Math.sin(i*.5)*4;
      oval(c,x,y,6,7,body);
      line(c,light,.7,()=>{c.moveTo(x-3,y-5);c.lineTo(x-3,y+4);});
      line(c,edge,.8,()=>{c.moveTo(x,y+4);c.lineTo(x-4,y+13+Math.sin(t*2+i)*2);c.lineTo(x+2,y+15);});
    }
    fin(c,-22,0,.7,.6,edge,t);oval(c,22,-2,8,6,body);oval(c,27,-6,2,2,'#25475a');
    for(let i=0;i<2;i++)line(c,light,.7,()=>{c.moveTo(27,-5);c.quadraticCurveTo(40,-22-i*5,48,-13-i*5);});
    c.restore();return;
  }
  if(shape==='cuttlefish'){
    c.fillStyle=edge;c.beginPath();c.moveTo(17,-10);for(let i=0;i<17;i++)c.lineTo(17-i*3,Math.sin(i*.8+t*3)*3-14);c.quadraticCurveTo(-40,0,-29,11);for(let i=0;i<16;i++)c.lineTo(-29+i*3,Math.sin(i*.8+t*3)*3+14);c.closePath();c.fill();
    oval(c,-6,0,29,13,body);oval(c,20,0,11,10,body);
    for(let i=0;i<5;i++)line(c,i%2?light:primary,2,()=>{c.moveTo(25,1+i*2);c.bezierCurveTo(37,8+i*3,40,-8+Math.sin(t+i)*3,48,2+i*3);});
    for(let i=0;i<7;i++)oval(c,-26+i*5,-2+Math.sin(i)*4,1,1,light);
    oval(c,23,-4,3,3,'#233b50');line(c,'#eef6e3',.8,()=>{c.moveTo(20,-5);c.lineTo(24,-3);c.lineTo(27,-5);});c.restore();return;
  }
  if(shape==='nautilus'){
    for(let i=0;i<7;i++)line(c,i%2?edge:light,1.4,()=>{c.moveTo(8,9);c.quadraticCurveTo(25+i*2,14+Math.sin(t+i)*5,30+i*2,4+i);});
    oval(c,-7,-3,24,23,body);
    line(c,'#665c68',1.2,()=>{for(let i=0;i<=100;i++){const a=i/100*Math.PI*5,r=1+i*.21,x=-7+Math.cos(a)*r,y=-3+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y);}});
    for(let i=0;i<12;i++){const a=i/12*TAU;line(c,'#e8dccc88',.8,()=>{c.moveTo(-7+Math.cos(a)*19,-3+Math.sin(a)*19);c.lineTo(-7+Math.cos(a)*23,-3+Math.sin(a)*23);});}
    oval(c,17,10,7,5,edge);oval(c,21,8,2,2,'#173445');c.restore();return;
  }
  const moth=shape==='mothfin',loach=shape==='loach',coel=shape==='coelacanth',tetra=shape==='tetra';
  const rx=coel?29:loach?30:22,ry=loach?7:tetra?15:coel?14:11;
  fin(c,-rx+4,0,1,moth?1.5:1,edge,t);
  for(const side of [-1,1]){
    fin(c,-6,side*ry*.6,moth?1.2:.7,-side*(moth?1.5:.6),edge,t+side);
    if(coel)fin(c,11,side*10,.65,-side*.7,primary,t);
  }
  if(moth)for(const side of [-1,1]){
    c.fillStyle=light;c.beginPath();c.moveTo(-12,0);c.bezierCurveTo(-38,side*35,8,side*41,13,side*10);c.quadraticCurveTo(4,side*4,-12,0);c.fill();
    for(let i=0;i<4;i++)line(c,edge+'88',.7,()=>{c.moveTo(1,side*6);c.quadraticCurveTo(-8-i*3,side*(13+i*3),-20+i*6,side*(25+i%2*4));});
    oval(c,-8,side*23,3.5,2.7,primary);
  }
  oval(c,0,0,rx,ry,body);
  if(tetra){c.fillStyle=edge;c.beginPath();c.moveTo(-9,-12);c.lineTo(2,-25);c.lineTo(7,-10);c.closePath();c.fill();}
  if(coel)for(let row=-1;row<=1;row++)for(let i=0;i<6;i++)line(c,'#d0d8ba66',.7,()=>c.arc(-18+i*6+(row%2)*3,row*6,3,-.7,1.2));
  else for(let i=0;i<6;i++)oval(c,-16+i*5,-1+Math.sin(i)*2,loach?2:1.3,1,light);
  if(shape==='darter'){line(c,edge,1,()=>{c.moveTo(0,-ry);c.quadraticCurveTo(-10,-22,-15,-10);});oval(c,6,4,3,1.8,'#d1edb8');}
  line(c,'#56748088',.8,()=>{c.moveTo(rx-9,-ry*.6);c.quadraticCurveTo(rx-14,0,rx-9,ry*.7);});
  oval(c,rx-5,-3,2.9,2.9,'#e0c798');oval(c,rx-4.5,-3,1.7,2,'#183342');oval(c,rx-4,-4,.6,.6,'#ffffff');
  line(c,'#476274',.7,()=>{c.moveTo(rx-3,3);c.lineTo(rx,2);});
  c.restore();
}
