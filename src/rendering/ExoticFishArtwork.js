import {TAU,shape,oval,line,linear,eye} from './CreatureInk.js';
export const hasExoticArtwork=s=>s.id==='cinder_coelacanth'||s.id==='realm_1_deep_1';
export function drawExoticFishArtwork(c,s,time=0,fish=null){
 if(!hasExoticArtwork(s))return false;
 c.save();try{c.lineCap='round';c.lineJoin='round';if(s.id==='cinder_coelacanth')cinder(c,time,fish);else glassNautilus(c,time,fish);}finally{c.restore();}return true;
}
function cinder(c,t,fish){
 const heat=fish?.isShiny?fish.shinyColors[1]:'#ff9955',fin=linear(c,0,-18,0,19,'#eebf7a','#a3493c'),beat=Math.sin(t*.65)*1.5;
 // Three-lobed coelacanth tail, living copper membranes and fleshy fin stalks.
 shape(c,p=>{p.moveTo(-21,-5);p.lineTo(-39,-19+beat);p.quadraticCurveTo(-36,-9,-41,-5);p.lineTo(-49,0);p.lineTo(-40,5);p.quadraticCurveTo(-35,11,-39,19+beat);p.lineTo(-21,5);p.closePath();},fin,'#ffd5a0');
 for(const y of [-12,-6,0,6,12])line(c,p=>{p.moveTo(-25,y*.35);p.lineTo(-40,y+beat*.4);},'#ffe4b477',.6);
 for(const[x,y,tip]of[[-12,9,-26],[8,10,-2],[-6,-11,-22]])shape(c,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+5,y+3,x+7,y+9);p.quadraticCurveTo(x+2,y+20+beat,tip,y+14+beat);p.quadraticCurveTo(x-6,y+7,x,y);},fin,'#ffb36b',.7);
 shape(c,p=>{p.moveTo(-17,-9);p.lineTo(-10,-23);p.lineTo(-4,-19);p.lineTo(1,-25);p.lineTo(8,-12);p.closePath();},'#914e48','#f2ba78',.8);
 shape(c,p=>{p.moveTo(-25,0);p.bezierCurveTo(-22,-15,2,-19,19,-9);p.quadraticCurveTo(31,-4,29,4);p.bezierCurveTo(19,15,-16,16,-25,0);p.closePath();},linear(c,0,-14,0,13,'#53606a','#142c39'),'#eab77d',1);
 // Overlapping basalt plates with individually joined ember fissures.
 for(let row=0;row<3;row++)for(let i=0;i<5;i++){const x=-18+i*7+(row%2)*2,y=-7+row*6;shape(c,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+8,y-3,x+8,y+2);p.quadraticCurveTo(x+4,y+7,x,y+3);},row%2?'#34464e':'#46535c',heat,.55);}
 shape(c,p=>{p.moveTo(13,-9);p.quadraticCurveTo(26,-9,29,0);p.quadraticCurveTo(26,10,14,10);p.quadraticCurveTo(19,0,13,-9);},'#3e4550','#ffc38c',.7);
 for(let i=0;i<3;i++)line(c,p=>{p.moveTo(9+i*2,-6);p.quadraticCurveTo(14+i*2,0,10+i*2,6);},heat,1.15);
 shape(c,p=>{p.moveTo(4,6);p.quadraticCurveTo(-1,10,-2,17+beat);p.quadraticCurveTo(10,17,14,10);p.lineTo(10,5);},fin,'#ffd8a0',.8);
 eye(c,23,-3,3.1,heat);line(c,p=>{p.moveTo(24,5);p.quadraticCurveTo(28,6,29,3);},'#f4bb89',.7);
 for(const[x,y]of[[-11,-11],[-3,-13],[4,-12]])oval(c,x,y,.7,.7,'#ffe7a8');
}
function glassNautilus(c,t,fish){
 const w=Math.sin(t*.62),rim=fish?.isShiny?fish.shinyColors[1]:'#e6c98d';
 // A real chambered shell, with translucent panes and a polished pearl rim.
 oval(c,-7,-1,23,24,linear(c,-20,-24,12,23,'#b0dfeb77','#527aaf44'),rim,1.2);
 for(let i=0;i<18;i++){
  const a=i*.6,r=23*Math.exp(-a*.16),next=23*Math.exp(-(a+.6)*.16),inner=r*.36;
  shape(c,p=>{p.moveTo(-7+Math.cos(a)*r,-1+Math.sin(a)*r);p.quadraticCurveTo(-7+Math.cos(a+.3)*(r+1),-1+Math.sin(a+.3)*(r+1),-7+Math.cos(a+.6)*next,-1+Math.sin(a+.6)*next);p.quadraticCurveTo(-7+Math.cos(a+.8)*inner,-1+Math.sin(a+.8)*inner,-7+Math.cos(a+.2)*inner,-1+Math.sin(a+.2)*inner);p.closePath();},i%3===0?'#b8c5ed35':i%3===1?'#b8f3df35':'#e3c9e43d','#e8e7d67a',.45);
 }
 line(c,p=>{for(let i=0;i<=140;i++){const a=i*.1,r=23*Math.exp(-a*.16),x=-7+Math.cos(a)*r,y=-1+Math.sin(a)*r;if(!i)p.moveTo(x,y);else p.lineTo(x,y);}},'#f0e4b9',1.1);
 for(let i=0;i<8;i++){const a=i*TAU/8;oval(c,-7+Math.cos(a)*22,-1+Math.sin(a)*23,1.3,1.3,'#f3efe0','#9eabb9',.4);}
 shape(c,p=>{p.moveTo(-24,-11);p.quadraticCurveTo(-17,-25,-6,-23);p.lineTo(-15,-3);p.quadraticCurveTo(-21,2,-24,-11);},'#e2faff44',null);
 line(c,p=>{p.moveTo(-22,-14);p.quadraticCurveTo(-16,-22,-10,-20);},'#efffffcc',1.2);
 shape(c,p=>{p.moveTo(10,-6);p.quadraticCurveTo(25,-9,29,0);p.quadraticCurveTo(29,10,14,12);p.lineTo(9,5);},linear(c,10,-5,27,10,'#b5ede6','#638dba'),rim,.7);
 // Soft mantle, sapphire eyes and six independently lagging tentacles.
 for(let i=0;i<6;i++){const x=23+i*.9,y=4+i*1.4,tipY=-11+i*6+Math.sin(t*.7-i*.45)*4;line(c,p=>{p.moveTo(x,y);p.bezierCurveTo(34,11+i,42,tipY+9,47-i*1.2,tipY);},'#405b78',2.5);line(c,p=>{p.moveTo(x,y);p.bezierCurveTo(34,11+i,42,tipY+9,47-i*1.2,tipY);},i%2?'#d9d1eb':'#b7e8e5',1.65);}
 shape(c,p=>{p.moveTo(11,-10);p.quadraticCurveTo(16,-24,29,-20+w);p.quadraticCurveTo(28,-12,20,-5);},'#b6dce366',rim,.6);
 eye(c,24,-1,3,'#557bb9');oval(c,25,-2,.6,.6,'#fff');
}
