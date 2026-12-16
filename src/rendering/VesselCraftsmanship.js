import {drawSignatureSail} from './SignatureArtwork.js';
// Hull finishes use the actual authored hull path, before deck fittings and crew.
// Never paint a rectangular effect over a boat: small craft and exotic hulls
// have very different silhouettes. All detail is in the boat's local space.
const TAU = Math.PI * 2;
const tint=(color,alpha)=>/^#[0-9a-f]{6}$/i.test(color)?color+alpha:color;
function line(c, color, width, points) {
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
}
function bead(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
function star(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.28,y-r*.28);
  c.lineTo(x+r,y);c.lineTo(x+r*.28,y+r*.28);c.lineTo(x,y+r);
  c.lineTo(x-r*.28,y+r*.28);c.lineTo(x-r,y);c.lineTo(x-r*.28,y-r*.28);c.closePath();c.fill();
}

export function drawHullCraftsmanship(c,pal,span,h,time,tier){
  c.save();
  try{
    c.clip();
    const depth=c.createLinearGradient(0,-24,0,h);
    depth.addColorStop(0,'#fff4cc40');depth.addColorStop(.28,'#ffffff06');
    depth.addColorStop(.65,'#030c2030');depth.addColorStop(1,'#020713a8');
    c.fillStyle=depth;c.fillRect(-span*1.3,-32,span*2.6,h+40);
    const metal=['submarine','steampunk'].includes(pal.hullStyle);
    // Lapped strakes, staggered board joints and small copper fastening pins.
    for(let row=0;row<5;row++){
      const y=-8+row*9;
      c.strokeStyle=metal?'#070e2260':'#0a101b65';c.lineWidth=.85;c.beginPath();
      c.moveTo(-span*1.1,y);c.quadraticCurveTo(0,y+9,span*1.12,y-1);c.stroke();
      c.strokeStyle='#f8e7b82b';c.lineWidth=.5;c.beginPath();
      c.moveTo(-span*1.1,y+1);c.quadraticCurveTo(0,y+10,span*1.12,y);c.stroke();
      if (pal.classic) {
        const knot = Math.sin(row*9+1)*span*.56;
        const center = y+4*(1-(knot/span)**2)+4;
        for(let j=-2;j<=2;j++){
          c.strokeStyle=j%2?'#ffd4915c':'#35190f75';c.lineWidth=.52;
          c.beginPath();c.moveTo(-span,y+4+j*1.4);
          c.quadraticCurveTo(knot-14,center+j,knot-6,center+j*.78);
          c.bezierCurveTo(knot-1,center+j*1.4,knot+4,center+j*1.35,knot+10,center+j);
          c.quadraticCurveTo(span*.8,center+j,span,y+3+j*1.32);c.stroke();
        }
        c.fillStyle='#421f10a6';c.beginPath();c.ellipse(knot,center,3.2,1.1,-.08,0,TAU);c.fill();
      }
      const count=metal?5:4;
      for(let col=0;col<count;col++){
        const x=(-.85+(col+(row%2)*.5)*1.8/count)*span;
        const yy=y+4*(1-(x/span)**2);
        line(c,'#07132060',.65,[[x,yy+1],[x+1.6,yy+8]]);
        bead(c,x+2.8,yy+3,.65,tint(pal.trim,'99'));
        if(!metal){
          c.strokeStyle='#ffe5a51a';c.lineWidth=.5;c.beginPath();
          c.moveTo(x+5,yy+5);c.quadraticCurveTo(x+span*.1,yy+2,x+span*.22,yy+4);c.stroke();
        }
      }
    }
    applyFinish(c,pal,span,h,time);
    if(tier===0&&pal.hullStyle==='standard')return;
    // Fine inset sheer line and raised metal bolt heads frame every finish.
    c.strokeStyle=pal.trim;c.globalAlpha=.65;c.lineWidth=.8;c.beginPath();
    c.moveTo(-span,-6);c.quadraticCurveTo(0,1,span,-6);c.stroke();c.globalAlpha=1;
    for(let i=0;i<5+Math.min(tier,5);i++){
      const x=(-.88+i*1.76/(4+Math.min(tier,5)))*span;
      bead(c,x,-4+3*(1-(x/span)**2),.9,'#030c1d90');
      bead(c,x-.25,-4.4+3*(1-(x/span)**2),.55,pal.trim);
    }
  }finally{c.restore();}
}

function applyFinish(c,pal,s,h,t){
  const effect=pal.skinEffect;
  if(!effect||effect==='classic')return;
  const wash=c.createLinearGradient(-s,-16,s,h);
  wash.addColorStop(0,tint(pal.secondary,'55'));wash.addColorStop(.4,'#ffffff08');wash.addColorStop(1,tint(pal.glow,'35'));
  c.fillStyle=wash;c.fillRect(-s*1.2,-30,s*2.4,h+40);
  switch(effect){
    case 'gold_plate':case 'rose_sheen':{
      // Brushed metal plates, beveled edges and a narrow travelling reflection.
      const gold=effect==='gold_plate',light=gold?'#fff0a5':'#ffe0d5';
      for(let i=-4;i<=4;i++){
        const x=i*s*.25;
        line(c,'#130c2655',1.6,[[x,-18],[x+s*.09,h]]);
        line(c,light+'80',.65,[[x+1,-18],[x+s*.09+1,h]]);
        for(const y of[-3,18])bead(c,x+3,y,1,light);
      }
      const x=Math.sin(t*.32)*s*1.5;
      const glint=c.createLinearGradient(x-12,0,x+12,0);
      glint.addColorStop(0,'#ffffff00');glint.addColorStop(.5,light+'65');glint.addColorStop(1,'#ffffff00');
      c.fillStyle=glint;c.fillRect(x-12,-24,24,h+30);break;
    }
    case 'celestial_stars':{
      const points=Array.from({length:7},(_,i)=>[(-.84+i*.28)*s,6+Math.sin(i*1.8)*7]);
      line(c,'#dfdcff65',.65,points);
      points.forEach(([x,y],i)=>star(c,x,y,1.4+(Math.sin(t*1.3+i)+1)*.6,i%2?'#fde7ac':'#edf6ff'));
      for(let i=0;i<14;i++)bead(c,Math.sin(i*7.17)*s,Math.cos(i*3.8)*19, .45,'#ded9ffb0');break;
    }
    case 'magma_cracks':{
      const paths=Array.from({length:4},(_,i)=>{
        const x=(-.75+i*.48)*s;return[[x,-15],[x+4,-2],[x-3,5],[x+8,14],[x+2,h]];
      });
      paths.forEach((p,i)=>{
        line(c,'#130c1b',4,p);line(c,'#f65a2070',2.5,p);
        line(c,`rgba(255,204,103,${.65+Math.sin(t*1.3+i)*.12})`,.8,p);
        line(c,'#fb923c90',.65,[p[2],[p[2][0]-9,p[2][1]+5],[p[2][0]-13,p[2][1]+13]]);
      });break;
    }
    case 'pearl_prism':case 'amethyst_facets':{
      const pearl=effect==='pearl_prism',colors=pearl?['#bae6fd30','#f5d0fe45','#fef3c730']:['#ddd6fe38','#7c3aed48','#c4b5fd65'];
      if(pearl){
        const drift=Math.sin(t*.38)*s*.55;
        const nacre=c.createLinearGradient(-s+drift,-12,s+drift,30);
        nacre.addColorStop(0,'#7dd3fc08');nacre.addColorStop(.32,tint(pal.secondary,'50'));
        nacre.addColorStop(.5,'#fffae954');nacre.addColorStop(.66,tint(pal.glow,'45'));nacre.addColorStop(1,'#c4b5fd08');
        c.fillStyle=nacre;c.fillRect(-s*1.2,-30,s*2.4,h+40);
      }
      for(let i=-4;i<4;i++){
        const x=i*s*.28,y=i%2?14:2;
        c.fillStyle=colors[(i+4)%3];c.beginPath();c.moveTo(x,-20);c.lineTo(x+s*.3,y);
        c.lineTo(x+s*.12,h);c.lineTo(x-s*.14,18);c.closePath();c.fill();
        line(c,pearl?'#e0faff60':'#e9d5ff70',.65,[[x,-20],[x+s*.3,y],[x+s*.12,h]]);
        if((i+4)%2===0)star(c,x+s*.3,y,1.7+(Math.sin(t+i)+1)*.3,'#f0f9ff');
      }break;
    }
    case 'neon_circuit':{
      for(let i=-3;i<=3;i++){
        const x=i*s*.26,y=2+(i%2)*8;
        const points=[[x,-12],[x,y],[x+8,y],[x+8,25]];
        line(c,'#06b6d435',3,points);line(c,i%2?'#c4b5fd':'#67e8f9',.75,points);
        bead(c,x+8,25,1.6,'#103044');bead(c,x+8,25,.8,'#a5f3fc');
        bead(c,x,y,1.1,Math.sin(t*1.3+i)>.2?'#f0fdfa':'#22d3ee');
      }break;
    }
    case 'crimson_runes':{
      for(let i=-3;i<=3;i++){
        const x=i*s*.26,y=9+Math.cos(i)*3;
        line(c,'#120d2055',4,[[x-3,y-6],[x+3,y],[x-3,y+6]]);
        line(c,'#ffd5b5b0',.8,[[x-3,y-6],[x+3,y],[x-3,y+6],[x-3,y-6],[x+4,y-3]]);
        bead(c,x,y+9,.6,pal.glow);
      }break;
    }
    case 'emerald_bio':case 'coral_bloom':{
      for(let i=-4;i<=4;i++){
        const x=i*s*.22,y=29-Math.abs(i)*2,spread=4+Math.sin(t*.6+i)*.5;
        const color=effect==='coral_bloom'?(i%2?'#ffc9b6a0':'#f9a8d480'):'#9ffbd590';
        line(c,color,1,[[x,y],[x-1,y-7],[x+spread,y-14],[x+spread,y-19]]);
        line(c,color,.7,[[x-1,y-7],[x-spread,y-12],[x-spread-1,y-17]]);
        bead(c,x+spread,y-19,1.1,color);bead(c,x-spread-1,y-17,.8,color);
      }break;
    }
    case 'indigo_vortex':{
      c.save();c.translate(s*.28,8);c.scale(1,.5);
      for(let i=0;i<4;i++){
        c.strokeStyle=i%2?'#ddd6fe90':'#818cf880';c.lineWidth=.8;c.beginPath();
        c.ellipse(0,0,9+i*9,5+i*4,t*.12+i*.3,0,TAU);c.stroke();
      }
      star(c,0,0,3,'#e0e7ff');c.restore();break;
    }
  }
}

// Clip to the current sail path; keep the cloth's original shape and motion.
export function drawSailCloth(c,left,right,top,bottom,time,signature=null){
  c.save();
  try{
    c.clip();const w=right-left;
    const shade=c.createLinearGradient(left,0,right,0);
    shade.addColorStop(0,'#1b23404a');shade.addColorStop(.4,'#fff9db38');shade.addColorStop(.8,'#ffffff08');shade.addColorStop(1,'#08132855');
    c.fillStyle=shade;c.fillRect(left-12,top-8,w+24,bottom-top+16);
    for(let i=1;i<=4;i++){
      const x=left+w*i/5;
      c.strokeStyle='#5c4d542c';c.lineWidth=.65;c.beginPath();c.moveTo(x,top);
      c.quadraticCurveTo(x+Math.sin(time+i)*2+3,(top+bottom)*.5,x-1,bottom);c.stroke();
      c.strokeStyle='#fffcdf50';c.lineWidth=.45;c.beginPath();c.moveTo(x+1,top);
      c.quadraticCurveTo(x+Math.sin(time+i)*2+4,(top+bottom)*.5,x,bottom);c.stroke();
    }
    for(let y=top+7;y<bottom;y+=8)line(c,'#fff7d460',.6,[[left+2,y],[left+4,y+2]]);
    line(c,'#5c4d5440',.6,[[left,bottom-4],[right,bottom-4]]);
    drawSignatureSail(c,signature,left,right,top,bottom,time);
  }finally{c.restore();}
}

function porthole(c,x,y,r,trim,glass='#8bd9e6'){
  bead(c,x,y,r+1.7,'#071628');bead(c,x,y,r+1,trim);bead(c,x,y,r-1,'#113b50');
  const g=c.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,glass);g.addColorStop(1,'#14314b');
  bead(c,x,y,r-1.8,g);line(c,'#e6fbff99',.6,[[x-r*.4,y+r*.1],[x+r*.15,y-r*.45]]);
  for(let i=0;i<4;i++){const a=i*TAU/4;bead(c,x+Math.cos(a)*r,y+Math.sin(a)*r,.45,'#fff1c3');}
}
function rigging(c,x,top,left,right,bottom){
  line(c,'#e8dbc35c',.65,[[left,bottom],[x,top],[right,bottom]]);
  for(let i=1;i<=7;i++){
    const f=i/8,y=top+(bottom-top)*f;
    line(c,'#d1bea948',.45,[[x+(left-x)*f,y],[x+(right-x)*f,y]]);
  }
}

export function drawVesselFittings(c,pal,v,hw,h,t,exW,exH){
  c.save();
  try{
    const style=pal.hullStyle;
    if(style==='submarine'){
      const sw=Math.max(hw*1.34*exW,74*(hw/70));
      c.beginPath();c.ellipse(0,2,sw*.98,22*exH,0,0,TAU);c.clip();
      for(const x of[-.77,-.45,.46,.77]){
        c.strokeStyle=pal.trim;c.lineWidth=.75;c.beginPath();c.ellipse(sw*x,2,3,18*exH,0,0,TAU);c.stroke();
        for(const y of[-9,0,11])bead(c,sw*x+2,y,.7,'#fff1be');
      }
      const n=v<2?1:v<5?3:5;
      for(let i=0;i<n;i++)porthole(c,(i-(n-1)/2)*sw*.32,3,6.2*exH,pal.trim,'#fef3a5');
      line(c,pal.trim,.8,[[-sw*.7,-10],[-sw*.5,-13],[-sw*.22,-13]]);
      return;
    }
    if(style!=='standard')c.scale(exW,exH);
    const s=hw*(style==='standard'?[.92,.96,1,1.04,1.08,1.15,1.2,1.25,1.35][v]:1.36);
    if(style==='standard'&&v===0){
      // Starter dinghy keeps only modest dark iron oarlock pins and a frayed stern mooring rope.
      for(const x of[-s*.24,s*.24]){
        line(c,'#1d1713',2.2,[[x-1.2,-10.2],[x+1.2,-10.2]]);
        line(c,'#6e5c4a',.75,[[x-1,-11],[x+1,-11]]);
      }
      c.strokeStyle='#b89e76';c.lineWidth=.8;
      c.beginPath();c.ellipse(-s*.42,-11.2,3.1,1.3,0,0,TAU);c.stroke();
      c.strokeStyle='#877050';c.lineWidth=.65;
      c.beginPath();c.ellipse(-s*.42,-11.2,1.7,.7,0,0,TAU);c.stroke();
    }else if(style==='standard'&&v<=4){
      // Oarlocks, a lashed bow rope, small rubbing plates and wheelhouse glazing.
      for(const x of[-s*.4,s*.42]){
        line(c,'#051222',3,[[x-2,-9],[x+3,-9]]);line(c,pal.trim,1,[[x-2,-10],[x+3,-10]]);
      }
      c.strokeStyle='#ecd5a9';c.lineWidth=.65;
      c.beginPath();c.ellipse(-s*.35,-11,3.6,1.7,0,0,TAU);c.ellipse(-s*.35,-11,2,1,0,0,TAU);c.stroke();
      if(v===2)porthole(c,s*.29,10,3.2,pal.trim);
      if(v===3||v===4){
        const top=v===4?-28:-19,bottom=v===4?-18:-11;
        for(const x of[v===4?-5:-8,9]){
          line(c,'#103247',.9,[[x,top],[x,bottom]]);line(c,'#f0fcff90',.65,[[x-4,bottom-2],[x+3,top+2]]);
        }
        if(v===3)for(let x=-s*.4;x<s*.42;x+=8)line(c,'#fff3d335',.65,[[x,-31],[x+2,-26]]);
        if(v===4){
          porthole(c,-s*.32,12,3.3,pal.trim);
          line(c,'#b5c6c5',.7,[[-s*.46,-32],[-s*.46,-17]]);
          bead(c,-s*.46,-17,2.2,pal.trim);
        }
      }
    }else if(style==='pirate'||(style==='standard'&&v>=5)){
      const mast=style==='pirate'?s*.24:v===8?-10: v===7?24:v===6?22:20;
      const top=style==='pirate'?(v<2?-95:-142):v===8?-145:v===7?-132:v===6?-128:-130;
      rigging(c,mast,top,-s*.2,s*.83,-16);
      if(v>=5)rigging(c,style==='pirate'?-s*.38:v===8?-s*.44:-20,style==='pirate'?-125:-108,-s*.76,-s*.12,-17);
      if(style==='pirate'&&v>=2){
        const y=v>=5?-34:-23;
        for(let i=0;i<(v>=5?3:2);i++)porthole(c,-s*.64+i*9,y,2.5,'#caa462','#f6ce8d');
      }
      // Inlaid bow scrolls and stern nameplate above the waterline.
      c.strokeStyle=pal.trim;c.lineWidth=.8;
      for(const dir of[-1,1]){
        c.beginPath();c.moveTo(dir*s*.7,0);c.bezierCurveTo(dir*s*.91,-5,dir*s*.91,10,dir*s*.78,8);
        c.bezierCurveTo(dir*s*.69,6,dir*s*.8,2,dir*s*.82,6);c.stroke();
      }
    }else if(style==='chinese_junk'){
      for(let i=-3;i<=3;i++){
        const x=i*s*.23;line(c,pal.trim,.7,[[x-4,4],[x,0],[x+4,4],[x,8],[x-4,4]]);
      }
      if(v>=2)for(let i=0;i<3;i++){
        const x=-s*.63+i*8,y=v>=5?-40:-25;
        c.fillStyle='#f5cf8790';c.fillRect(x,y,5,v>=5?12:5);line(c,'#542f33',.7,[[x+2.5,y],[x+2.5,y+12]]);
      }
    }else if(style==='viking'){
      const n=v<2?2:v<5?4:6;
      for(let i=0;i<n;i++){
        const x=(-.56+i*1.12/Math.max(1,n-1))*s,y=-6+Math.abs(i-(n-1)/2)*.6;
        c.strokeStyle='#0f172a55';c.lineWidth=.65;c.beginPath();c.arc(x,y,7,0,TAU);c.stroke();
        line(c,'#f0e1bf80',.65,[[x-5,y-5],[x+5,y+5]]);line(c,'#f0e1bf80',.65,[[x+5,y-5],[x-5,y+5]]);
        bead(c,x-.6,y-.8,1.5,'#fff0b5');
      }
      rigging(c,4,v<2?-96:v<5?-118:-135,-s*.63,s*.65,-16);
    }else if(style==='ghost_ship'){
      for(let i=-3;i<=3;i++){
        const x=i*s*.23;line(c,'#8ff5dc80',.65,[[x,5],[x-3,12],[x+3,12],[x,20],[x,5]]);
      }
      rigging(c,s*.22,v<2?-98:-140,-s*.5,s*.81,-16);
      if(v>=5)for(let i=0;i<3;i++)porthole(c,-s*.64+i*10,-27,2.4,'#58aa9c','#9effd7');
    }else if(style==='steampunk'){
      for(const x of[-s*.72,s*.72])porthole(c,x,3,4.5,'#d5a060','#8ee8eb');
      line(c,'#f1bd7370',2,[[-s*.65,15],[-s*.36,15],[-s*.36,8]]);
      line(c,'#fff1b960',.6,[[-s*.65,14],[-s*.37,14],[-s*.37,8]]);
      if(v>=3)for(let i=0;i<3;i++)porthole(c,-s*.63+i*10,-27,3,'#dda751');
      const top=v>=3?-72:-52;
      for(let y=top+8;y<-17;y+=8)line(c,'#f9c47580',.65,[[-s*.56-4,y],[-s*.56+4,y]]);
    }else if(style==='cavern_geode'){
      const cw=hw*1.38;
      for(const [x,top,color]of[[-cw*.7,-38,'#e9b8ff'],[-cw*.52,-46,'#a1ffe9'],[cw*.64,-34,'#c8efff'],[cw*.82,-28,'#f0ddff']]){
        c.fillStyle=color+'80';c.beginPath();c.moveTo(x,top+1);c.lineTo(x+6,-15);c.lineTo(x,-20);c.closePath();c.fill();
        line(c,color,.65,[[x,top+2],[x,-20],[x-6,-15]]);
      }
      for(let i=-3;i<=3;i++){
        const x=i*s*.23;line(c,'#b6f8ea80',.65,[[x,4],[x+4,10],[x,16],[x-4,10],[x,4]]);
        bead(c,x,10,1,'#b0fff1');
      }
    }
  }finally{c.restore();}
}
