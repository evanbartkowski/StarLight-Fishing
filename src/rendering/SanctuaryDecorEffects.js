import {oval,line,shape,linear,TAU} from './CreatureInk.js';
const kinds=new Set(['bubbler','volcano','ufo','rocket','constellation','submarine','moon_lantern','jelly_lamp','diving_bell','comet']);
const polygon=(c,points,fill,stroke='#17324b')=>shape(c,q=>{points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();},fill,stroke,1.2);
function star(c,x,y,r,fill){const points=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,s=i%2?r*.43:r;points.push([x+Math.cos(a)*s,y+Math.sin(a)*s]);}polygon(c,points,fill,'#fff0bf');}
function bubbles(c,t,x,y,count=12){for(let i=0;i<count;i++){const p=(t*.19+i*.137)%1,bx=x+Math.sin(t*1.6+i*2.4)*(5+p*16),by=y-p*140,r=2+(i%3)*1.3;c.globalAlpha=(1-p)*.78;oval(c,bx,by,r,r,'#92e4ef25','#c5f4fa',.7);oval(c,bx-r*.25,by-r*.3,r*.25,r*.25,'#f4ffff');}c.globalAlpha=1;}
export function drawInteractiveAquariumDecor(c,item,t=0,night=0){
 if(!kinds.has(item.art))return false;c.save();c.lineCap='round';c.lineJoin='round';
 try{const art=item.art,hover=Math.sin(t*.7+item.variant)*3;
  oval(c,0,3,37,5,'#07172760');
  if(art==='bubbler'){
   polygon(c,[[-44,-3],[-33,-21],[-14,-28],[6,-22],[28,-28],[44,-12],[35,0]],linear(c,-40,-28,35,0,'#589eb2','#284d5e'));
   shape(c,q=>{q.moveTo(-26,-14);q.bezierCurveTo(-38,-53,29,-59,28,-15);q.closePath();},linear(c,-22,-48,26,-14,'#fae2da','#7b6fb0'),'#f1e4f3',1.3);
   for(let i=-3;i<4;i++)line(c,q=>{q.moveTo(0,-15);q.lineTo(i*7.5,-39+Math.abs(i)*2.2);},'#f8dce8',1.4);
   oval(c,0,-20,12.5,8.5,linear(c,-8,-26,8,-14,'#fffbeb','#93c5fd'),'#fef3c7',1.3);oval(c,-3,-23,3.2,2.2,'#ffffff');bubbles(c,t,0,-24,16);
  }else if(art==='volcano'){
   polygon(c,[[-60,0],[-39,-38],[-24,-66],[-18,-82],[18,-84],[31,-56],[45,-22],[60,0]],linear(c,-50,-84,45,0,'#6b6478','#1e293b'));
   polygon(c,[[-24,-66],[-18,-82],[18,-84],[29,-56],[10,-48],[4,-29],[-5,-51]],linear(c,-18,-84,18,-35,'#fb923c','#9a3412'),'#fde047');
   for(const[x,y]of[[-32,-22],[-13,-17],[28,-10],[35,-30]])line(c,q=>{q.moveTo(x,y);q.lineTo(x+7,y-15);q.lineTo(x+1,y-25);},'#fb923c',1.7);
   oval(c,0,-80,21,6.5,'#fde047','#f59e0b',1.2);const active=(t%6)/6;
   if(active<.65)for(let i=0;i<13;i++){const p=(active*1.54+i*.073)%1,x=Math.sin(i*2.3)*p*38,y=-83-Math.sin(p*Math.PI)*(60+(i%4)*9);c.globalAlpha=(1-p)*.9;oval(c,x,y,2.1+(i%3),3.5,'#ff9942');oval(c,x-.5,y-1,1,1.7,'#ffe49a');}c.globalAlpha=1;
   for(let i=0;i<5;i++){const p=(t*.13+i*.2)%1;oval(c,Math.sin(i*2+t*.2)*13,-85-p*65,5+p*9,8+p*9,'#e9ac7024');}
  }else if(art==='ufo'){
   c.translate(0,-52+hover);const beam=.16+Math.sin(t*.9)*.035;shape(c,q=>{q.moveTo(-14,0);q.lineTo(-34,52);q.quadraticCurveTo(0,66,34,52);q.lineTo(14,0);q.closePath();},`rgba(125,249,235,${beam})`);
   oval(c,0,0,57,15.5,linear(c,0,-14,0,16,'#d8eefc','#475569'),'#1e293b',1.4);oval(c,0,-11,28,20.5,linear(c,0,-31,0,6,'#cffafe','#3b82f6'),'#e0f2fe',1.3);
   line(c,q=>{q.moveTo(-17,-23);q.quadraticCurveTo(-8,-31,2,-28);},'#ffffff',2.5);oval(c,0,0,50,8.5,linear(c,-48,0,48,0,'#94a3b8','#cbd5e1'),'#e2e8f0',1.1);
   for(let i=0;i<7;i++){const x=-40+i*13.33;oval(c,x,3,3.3,2.3,i===Math.floor((t*2)%7)?'#fef08a':'#67e8f9');}
   for(let i=0;i<5;i++){const p=(t*.17+i*.2)%1;star(c,Math.sin(i*2+t)*15,10+p*38,1.3,'#a5f3fc');}
  }else if(art==='rocket'){
   c.translate(0,-45+hover);const flame=17+Math.sin(t*15)*4;shape(c,q=>{q.moveTo(-9,12);q.quadraticCurveTo(-11,28,0,flame+22);q.quadraticCurveTo(12,27,9,12);q.closePath();},'#67e8f9');polygon(c,[[-5,14],[0,32+Math.sin(t*12)*3],[6,14]],'#fef9c3');
   polygon(c,[[-14,-7],[-29,17],[-15,13],[-9,5]],'#fb7185');polygon(c,[[14,-7],[29,17],[15,13],[9,5]],'#fb7185');
   shape(c,q=>{q.moveTo(-14,12);q.bezierCurveTo(-20,-21,-11,-49,0,-61);q.bezierCurveTo(12,-49,20,-21,14,12);q.closePath();},linear(c,-15,-35,14,-15,'#f8fafc','#94a3b8'),'#1e293b',1.5);
   polygon(c,[[-12,-39],[0,-61],[12,-39]],'#e11d48');oval(c,0,-21,10.5,11.5,'#1d4ed8','#fde68a',2.2);oval(c,-3,-25,3.8,4.2,'#bae6fd');line(c,q=>{q.moveTo(-11,9);q.lineTo(11,9);},'#facc15',3.2);
  }else if(art==='constellation'||art==='comet'){
   oval(c,0,-6,32,7,'#435475','#bcbbd8',1);line(c,q=>{q.moveTo(0,-6);q.lineTo(0,-72);},'#b5c4df',1);
   c.save();c.translate(0,-79+hover);c.rotate(-.25);oval(c,0,0,55,23,null,'#adc4ed99',1);oval(c,0,0,39,39,null,'#b4a5d955',.8);
   if(art==='comet'){const a=t*.45,x=Math.cos(a)*55,y=Math.sin(a)*23;for(let i=8;i>0;i--)oval(c,x-i*3,y+i*.9,(9-i)*.65,(9-i)*.5,'#9be2ed55');star(c,x,y,11,'#b4eafa');}
   else for(let i=0;i<5;i++){const a=i*TAU/5+t*.17;star(c,Math.cos(a)*49,Math.sin(a)*24,6+i%2*2,['#f1d894','#b5e1ef','#d8beed'][i%3]);}
   oval(c,0,0,14,14,linear(c,-12,-12,12,12,'#d5e5f4','#829cc4'),'#dfd3ed',1);c.restore();
  }else if(art==='submarine'){
   c.translate(0,-25+hover*.25);oval(c,0,0,43,21,linear(c,0,-20,0,21,'#f6d47c','#b97937'),'#573f39',1.4);polygon(c,[[-42,-9],[-58,-18],[-55,9],[-39,10]],'#c1843c');
   line(c,q=>{q.moveTo(-2,-20);q.lineTo(-2,-37);q.lineTo(11,-37);},'#bc9052',7);for(const x of[-22,0,22]){oval(c,x,0,8,9,'#4e89a1','#fff0ae',2);oval(c,x-2,-3,2,2,'#c5f4f3');}bubbles(c,t,-49,-12,9);
  }else if(art==='moon_lantern'){
   c.translate(0,-59+hover);shape(c,q=>{q.moveTo(15,-36);q.bezierCurveTo(-41,-51,-50,31,7,33);q.bezierCurveTo(-20,17,-17,-14,15,-36);q.closePath();},linear(c,-35,-30,7,32,'#fff0b6','#b1b4db'),'#f7e6ba',1.2);
   for(let i=0;i<3;i++){const x=4+i*17,y=14+i%2*18;line(c,q=>{q.moveTo(x,-13);q.lineTo(x,y);},'#e4d8af',.8);star(c,x,y,6-i,'#f4ddb0');}
  }else if(art==='jelly_lamp'){
   oval(c,0,-4,27,7,'#526a80','#a5cbd1',1);line(c,q=>{q.moveTo(0,-5);q.lineTo(0,-68);},'#98b5c4',2);c.translate(0,-79+hover);
   shape(c,q=>{q.moveTo(-30,5);q.bezierCurveTo(-38,-44,37,-44,30,5);q.quadraticCurveTo(0,15,-30,5);q.closePath();},'#95b5e4bb','#bee9fa',1.2);
   for(let i=0;i<5;i++)line(c,q=>{q.moveTo((i-2)*11,6);q.bezierCurveTo((i-2)*12+Math.sin(t+i)*9,25,(i-2)*8-8,35,(i-2)*10,49);},['#c5aff0','#99e2e4','#eff1d6'][i%3],1.8);
  }else if(art==='diving_bell'){
   shape(c,q=>{q.moveTo(-31,-9);q.lineTo(-31,-44);q.bezierCurveTo(-31,-83,31,-83,31,-44);q.lineTo(31,-9);q.closePath();},linear(c,-31,-40,31,-15,'#b79758','#526476'),'#273c4d',1.5);
   oval(c,0,-37,16,18,'#30647e','#e7c783',3);oval(c,-5,-43,5,6,'#c2edeb');polygon(c,[[-37,-10],[-37,0],[37,0],[37,-10]],'#a5926a');bubbles(c,t,30,-61,9);
  }
 }finally{c.restore();}return true;
}
