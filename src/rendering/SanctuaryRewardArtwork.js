import{oval,line,shape,linear,TAU}from'./CreatureInk.js';
const poly=(c,p,fill,stroke='#34506b',w=1)=>shape(c,q=>{p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();},fill,stroke,w);
const sparkle=(c,x,y,r,col='#fffdf2')=>shape(c,q=>{
 q.moveTo(x,y-r);q.quadraticCurveTo(x,y,x+r,y);q.quadraticCurveTo(x,y,x,y+r);
 q.quadraticCurveTo(x,y,x-r,y);q.quadraticCurveTo(x,y,x,y-r);q.closePath();
},col,null);
export function drawSanctuaryReward(c,reward,t=0,hovered=false){
 const kind=reward.kind,color=({common:'#94a3b8',uncommon:'#22c55e',rare:'#38bdf8',epic:'#a855f7',legendary:'#eab308',mythic:'#c4b5fd',god_tier:'#f0abfc'})[reward.rarity]||(kind==='gem'?'#8fe8ff':kind==='pearl'?'#e9e3f4':'#f5d999');c.save();
 try{const pulse=t?Math.sin(t*2.6):0;
  const focus=Number(hovered),hoverBoost=1+.14*focus;
  const haloR=kind==='gem'?(40+pulse*3.5)*(1+.2*focus):32;
  const halo=c.createRadialGradient(0,-1,3,0,-1,haloR);
  halo.addColorStop(0,kind==='gem'?('rgba(236,251,255,'+(.6+.2*focus)+')'):color+'55');
  halo.addColorStop(.45,kind==='gem'?'#b7e9ff58':color+'40');
  halo.addColorStop(1,color+'00');
  c.fillStyle=halo;c.fillRect(-haloR,-haloR,haloR*2,haloR*2);
  if(kind==='gem'){
   // Soft rotating pastel starlight rays behind cute collectible Gems
   c.save();c.globalCompositeOperation='screen';
   for(let i=0;i<6;i++){
    const a=i*TAU/6+t*.36,len=(25+Math.sin(t*2.2+i)*4.5)*(1+.18*focus);
    c.globalAlpha=(.22+.12*focus)+.12*Math.sin(t*2+i);
    line(c,q=>{q.moveTo(0,-1);q.lineTo(Math.cos(a)*len,-1+Math.sin(a)*len);},i%2?'#f5d0fe':'#bae6fd',2.1);
   }
   c.restore();
  }
  if(kind==='gem'){
   c.save();
   c.scale(hoverBoost,hoverBoost);
   // Subtle hover selection shimmer ring so pickup affordance feels crisp and joyful
   if(hovered){
    c.save();
    c.globalAlpha=focus; c.strokeStyle='#fff7d694';c.lineWidth=1;
    c.beginPath();c.arc(0,-1,23+Math.sin(t*5)*1.4,0,TAU);c.stroke();
    c.restore();
   }
   // Plump, cute star-cut pastel celestial jewel silhouette (soft rounded crown & luminous heart-cut pavilion)
   const outerFill=linear(c,-16,-19,16,18,'#a5f3fc','#818cf8');
   shape(c,q=>{
    q.moveTo(0,-18.5);
    q.quadraticCurveTo(10,-18.2,16.5,-9.2);
    q.quadraticCurveTo(19.2,-4.8,15.8,1.5);
    q.quadraticCurveTo(8.5,13.5,0,17.2);
    q.quadraticCurveTo(-8.5,13.5,-15.8,1.5);
    q.quadraticCurveTo(-19.2,-4.8,-16.5,-9.2);
    q.quadraticCurveTo(-10,-18.2,0,-18.5);
    q.closePath();
   },outerFill,'#f0f9ff',1.45);
   // Iridescent jewel facets (pastel sky crown, lavender-pink side facets, vivid aqua-sapphire pavilion)
   poly(c,[[-15.2,-7.6],[-6.8,-4.8],[0,16.4]],'#60a5fa',null);
   poly(c,[[6.8,-4.8],[15.2,-7.6],[0,16.4]],'#c084fc',null);
   poly(c,[[-6.8,-4.8],[6.8,-4.8],[0,16.4]],linear(c,0,-5,0,16,'#bae6fd','#6366f1'),null);
   poly(c,[[-9.2,-15.2],[9.2,-15.2],[15.2,-7.6],[6.8,-4.8],[-6.8,-4.8],[-15.2,-7.6]],linear(c,-12,-16,12,-5,'#ffffff','#bae6fd'),'#e0f2fe',.75);
   // Luminous inner crown table & blush-opalescent highlight
   poly(c,[[-6.5,-13.2],[6.5,-13.2],[9.4,-8.2],[-9.4,-8.2]],linear(c,-7,-13,7,-8,'#ffffff','#f5d0fe'),null);
   // Crisp jewel facet glints & cute glossy cheek-shine
   line(c,q=>{q.moveTo(-13.5,-7.6);q.lineTo(13.5,-7.6);q.moveTo(-6.8,-4.8);q.lineTo(0,15.6);q.moveTo(6.8,-4.8);q.lineTo(0,15.6);},'#ffffffb8',1.05);
   oval(c,-6.2,-11.2,3.4,1.65,'#ffffffeb');
   oval(c,5.4,-10.2,1.6,1.0,'#fdf4ffd9');
   if(focus){
    c.save();
    c.globalAlpha=focus;
    const edge=[[-16,-7],[-11,-15],[0,-18],[11,-15],[16,-7],[0,17]];
    poly(c,edge,null,'#ceffff',1.1);
    c.clip();
    const x=t?Math.sin(t*2.4)*19:0;
    const flash=c.createLinearGradient(x-9,-4,x+8,2);
    ['#edbfff00','#a5fffc66','#fffdebdd','#ffcaec66','#bbdeff00'].forEach((col,i)=>flash.addColorStop(i/4,col));
    c.fillStyle=flash;c.fillRect(-18,-20,36,40);
    c.restore();
    drawCrystalSparks(c,t,focus);
   }
   // Cute twinkling 4-point star sparkles dancing across & around the gem
   const sparks=[
    {x:-15,y:-15,r:4.8,ph:0,col:'#fffdf2'},
    {x:17,y:-12,r:4.2,ph:1.4,col:'#fef08a'},
    {x:14,y:12,r:3.8,ph:2.7,col:'#f5d0fe'},
    {x:-14,y:10,r:3.4,ph:4.1,col:'#bae6fd'},
    {x:-3.2,y:-10.8,r:3.6,ph:0.8,col:'#ffffff'},
    {x:7.5,y:1.5,r:3.1,ph:3.3,col:'#fffbeb'},
   ];
   for(const sp of sparks){
    const tw=t?(.45+.55*Math.pow(.5+.5*Math.sin(t*3.8+sp.ph),1.6)):.85;
    const dx=t?Math.sin(t*1.6+sp.ph)*1.4:0;
    const dy=t?Math.cos(t*1.4+sp.ph)*1.4:0;
    c.save();
    c.globalAlpha=Math.min(1,tw*(.95+.2*focus));
    sparkle(c,sp.x+dx,sp.y+dy,sp.r*(.65+.45*tw),sp.col);
    c.restore();
   }
   c.restore();
  }else{
   for(let i=0;i<4;i++){const a=i*TAU/4+t*.35,r=24+Math.sin(t*1.8+i)*3,x=Math.cos(a)*r,y=Math.sin(a)*r;c.globalAlpha=.55+Math.sin(t*2.2+i)*.25;line(c,q=>{q.moveTo(x-3,y);q.lineTo(x+3,y);q.moveTo(x,y-3);q.lineTo(x,y+3);},'#fff8d6',1.2);}c.globalAlpha=1;
   if(kind==='pearl'){
    shape(c,q=>{q.moveTo(-22,9);q.bezierCurveTo(-26,-4,23,-6,24,10);q.quadraticCurveTo(0,24,-22,9);q.closePath();},'#c2a5c2','#e7d3d6',1.2);for(let i=-3;i<4;i++)line(c,q=>{q.moveTo(i*6,9);q.lineTo(i*4,17-Math.abs(i));},'#f3e1dc',.8);oval(c,0,1,12,13,linear(c,-10,-10,12,13,'#fffdf1','#b7b5e5'),'#f9e7e5',1.2);oval(c,-4,-4,4,4,'#ffffff');
   }else if(kind==='treasure'){
    poly(c,[[-22,-5],[14,-9],[23,-2],[23,15],[-16,20],[-22,14]],'#7b5c61');poly(c,[[-22,-5],[-22,-16],[13,-20],[23,-13],[23,-2],[14,-9]],'#d2a879','#ffe0a0');poly(c,[[14,-9],[23,-2],[23,15],[14,10]],'#64556e');for(const x of[-13,10])line(c,q=>{q.moveTo(x,-16);q.lineTo(x,15);},'#edcb85',3);poly(c,[[-4,-4],[4,-5],[4,5],[-4,6]],'#ffe6a4');oval(c,0,0,1.5,2,'#5b4858');
   }else if(kind==='legacy'){
    poly(c,[[-19,-8],[7,-12],[21,-5],[21,15],[-5,21],[-19,14]],'#789cc5','#dbe8f0');poly(c,[[-19,-8],[-5,0],[21,-5],[7,-12]],'#c9e0e6');poly(c,[[-5,0],[21,-5],[21,15],[-5,21]],'#6787b9');line(c,q=>{q.moveTo(-3,-10);q.lineTo(7,-2);q.lineTo(7,18);q.moveTo(-19,2);q.lineTo(-5,10);q.lineTo(21,4);},'#f4d8a2',3);oval(c,-2,-14,8,4,null,'#ffe7b4',2.5);oval(c,10,-16,7,4,null,'#ffe7b4',2.5);
   }else{
    oval(c,0,2,16,19,linear(c,-15,-15,15,20,'#ffe8a4','#ca8e40'),'#fff1bd',1.4);oval(c,-1,0,11,14,null,'#b87e3d',1.2);line(c,q=>{q.moveTo(-5,-8);q.lineTo(4,-8);q.lineTo(0,-1);q.lineTo(5,4);q.lineTo(-5,4);},'#fff2c7',2);line(c,q=>{q.moveTo(-10,-9);q.quadraticCurveTo(-14,-1,-10,7);},'#fff8dd',1.5);
   }
  }
 }finally{c.restore();}
}

export function drawCrystalSparks(c,t,strength,spread=0){
 c.save();c.globalAlpha*=strength;
 for(let i=0;i<8;i++){
  const a=i*TAU/8+t*.25,r=25+spread+3*Math.sin(t*3+i);
  sparkle(c,r*Math.cos(a),r*Math.sin(a),2.6+1.5*Math.sin(4*t+i),i%2?'#c0ffff':'#fff6d3');
 }
 c.restore();
}
