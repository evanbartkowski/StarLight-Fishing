import{oval,line,shape,linear,TAU}from'./CreatureInk.js';
const poly=(c,p,fill,stroke='#34506b')=>shape(c,q=>{p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();},fill,stroke,1);
export function drawSanctuaryReward(c,reward,t=0){
 const kind=reward.kind,color=({common:'#94a3b8',uncommon:'#22c55e',rare:'#38bdf8',epic:'#a855f7',legendary:'#eab308',mythic:'#c4b5fd',god_tier:'#f0abfc'})[reward.rarity]||(kind==='gem'?'#b5c5ff':kind==='pearl'?'#e9e3f4':'#f5d999');c.save();
 try{const halo=c.createRadialGradient(0,-3,3,0,-3,32);halo.addColorStop(0,color+'55');halo.addColorStop(1,color+'00');c.fillStyle=halo;c.fillRect(-34,-38,68,73);
  for(let i=0;i<4;i++){const a=i*TAU/4+t*.25,r=24+Math.sin(t*1.5+i)*3,x=Math.cos(a)*r,y=Math.sin(a)*r;c.globalAlpha=.4+Math.sin(t*2+i)*.2;line(c,q=>{q.moveTo(x-2,y);q.lineTo(x+2,y);q.moveTo(x,y-2);q.lineTo(x,y+2);},'#fff3cc',1);}c.globalAlpha=1;
  if(kind==='gem'){
   poly(c,[[-16,-9],[-8,-19],[9,-19],[17,-8],[0,17]],'#7b9fe2','#d7e8ff');poly(c,[[-16,-9],[-4,-7],[0,17]],'#6879cf');poly(c,[[-8,-19],[-4,-7],[7,-7],[9,-19]],'#c9e7ff');poly(c,[[7,-7],[17,-8],[0,17]],'#a6c4f8');line(c,q=>{q.moveTo(-12,-10);q.lineTo(14,-10);q.moveTo(-3,-16);q.lineTo(1,-12);},'#ffffff',1.4);
  }else if(kind==='pearl'){
   shape(c,q=>{q.moveTo(-22,9);q.bezierCurveTo(-26,-4,23,-6,24,10);q.quadraticCurveTo(0,24,-22,9);q.closePath();},'#c2a5c2','#e7d3d6',1.2);for(let i=-3;i<4;i++)line(c,q=>{q.moveTo(i*6,9);q.lineTo(i*4,17-Math.abs(i));},'#f3e1dc',.8);oval(c,0,1,12,13,linear(c,-10,-10,12,13,'#fffdf1','#b7b5e5'),'#f9e7e5',1.2);oval(c,-4,-4,4,4,'#ffffff');
  }else if(kind==='treasure'){
   poly(c,[[-22,-5],[14,-9],[23,-2],[23,15],[-16,20],[-22,14]],'#7b5c61');poly(c,[[-22,-5],[-22,-16],[13,-20],[23,-13],[23,-2],[14,-9]],'#d2a879','#ffe0a0');poly(c,[[14,-9],[23,-2],[23,15],[14,10]],'#64556e');for(const x of[-13,10])line(c,q=>{q.moveTo(x,-16);q.lineTo(x,15);},'#edcb85',3);poly(c,[[-4,-4],[4,-5],[4,5],[-4,6]],'#ffe6a4');oval(c,0,0,1.5,2,'#5b4858');
  }else if(kind==='legacy'){
   poly(c,[[-19,-8],[7,-12],[21,-5],[21,15],[-5,21],[-19,14]],'#789cc5','#dbe8f0');poly(c,[[-19,-8],[-5,0],[21,-5],[7,-12]],'#c9e0e6');poly(c,[[-5,0],[21,-5],[21,15],[-5,21]],'#6787b9');line(c,q=>{q.moveTo(-3,-10);q.lineTo(7,-2);q.lineTo(7,18);q.moveTo(-19,2);q.lineTo(-5,10);q.lineTo(21,4);},'#f4d8a2',3);oval(c,-2,-14,8,4,null,'#ffe7b4',2.5);oval(c,10,-16,7,4,null,'#ffe7b4',2.5);
  }else{
   oval(c,0,2,16,19,linear(c,-15,-15,15,20,'#ffe8a4','#ca8e40'),'#fff1bd',1.4);oval(c,-1,0,11,14,null,'#b87e3d',1.2);line(c,q=>{q.moveTo(-5,-8);q.lineTo(4,-8);q.lineTo(0,-1);q.lineTo(5,4);q.lineTo(-5,4);},'#fff2c7',2);line(c,q=>{q.moveTo(-10,-9);q.quadraticCurveTo(-14,-1,-10,7);},'#fff8dd',1.5);
  }
 }finally{c.restore();}
}
