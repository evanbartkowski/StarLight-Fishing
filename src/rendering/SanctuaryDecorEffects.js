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
   polygon(c,[[-42,-3],[-31,-19],[-14,-26],[6,-21],[27,-26],[42,-11],[34,0]],'#407c8e');
   shape(c,q=>{q.moveTo(-25,-14);q.bezierCurveTo(-37,-51,28,-57,27,-15);q.closePath();},linear(c,-20,-45,25,-15,'#f4d7ce','#8c80bd'),'#e4d4e4',1.2);
   for(let i=-3;i<4;i++)line(c,q=>{q.moveTo(0,-15);q.lineTo(i*7,-38+Math.abs(i)*2);},'#e9c9d7',1.3);
   oval(c,0,-20,12,8,'#b4d5e5','#fff0d5',1.2);oval(c,-3,-23,3,2,'#fff8df');bubbles(c,t,0,-24,16);
  }else if(art==='volcano'){
   polygon(c,[[-58,0],[-37,-37],[-23,-65],[-18,-80],[17,-83],[30,-55],[43,-22],[59,0]],linear(c,-50,-80,40,0,'#5d586a','#26344a'));
   polygon(c,[[-24,-65],[-18,-80],[17,-83],[29,-55],[10,-48],[4,-29],[-5,-51]],'#b55032','#eaaa4b');
   for(const[x,y]of[[-32,-22],[-13,-17],[28,-10],[35,-30]])line(c,q=>{q.moveTo(x,y);q.lineTo(x+7,y-15);q.lineTo(x+1,y-25);},'#ef8c37',1.6);
   oval(c,0,-79,20,6,'#ffcb6a','#f1b66c',1);const active=(t%6)/6;
   if(active<.65)for(let i=0;i<13;i++){const p=(active*1.54+i*.073)%1,x=Math.sin(i*2.3)*p*38,y=-83-Math.sin(p*Math.PI)*(60+(i%4)*9);c.globalAlpha=(1-p)*.9;oval(c,x,y,2.1+(i%3),3.5,'#ff9942');oval(c,x-.5,y-1,1,1.7,'#ffe49a');}c.globalAlpha=1;
   for(let i=0;i<5;i++){const p=(t*.13+i*.2)%1;oval(c,Math.sin(i*2+t*.2)*13,-85-p*65,5+p*9,8+p*9,'#e9ac7020');}
  }else if(art==='ufo'){
   c.translate(0,-52+hover);const beam=.15+Math.sin(t*.9)*.035;shape(c,q=>{q.moveTo(-14,0);q.lineTo(-33,52);q.quadraticCurveTo(0,65,33,52);q.lineTo(14,0);q.closePath();},`rgba(119,239,225,${beam})`);
   oval(c,0,0,56,15,linear(c,0,-14,0,16,'#b9d5e9','#52668f'),'#1d354d',1.4);oval(c,0,-11,27,20,linear(c,0,-31,0,6,'#9eece7','#436ba2'),'#d0f4ed',1.2);
   line(c,q=>{q.moveTo(-17,-23);q.quadraticCurveTo(-8,-31,2,-28);},'#f0ffff',2.3);oval(c,0,0,49,8,'#8898c2','#d5e5f2',1);
   for(let i=0;i<7;i++){const x=-40+i*13.33;oval(c,x,3,3.2,2.2,i===Math.floor((t*2)%7)?'#fff1a1':'#79d8d9');}
   for(let i=0;i<5;i++){const p=(t*.17+i*.2)%1;star(c,Math.sin(i*2+t)*15,10+p*38,1.2,'#b6ffed');}
  }else if(art==='rocket'){
   c.translate(0,-45+hover);const flame=17+Math.sin(t*15)*4;shape(c,q=>{q.moveTo(-9,12);q.quadraticCurveTo(-11,28,0,flame+22);q.quadraticCurveTo(12,27,9,12);q.closePath();},'#70d8f4');polygon(c,[[-5,14],[0,32+Math.sin(t*12)*3],[6,14]],'#fff1c0');
   polygon(c,[[-14,-7],[-29,17],[-15,13],[-9,5]],'#e48a7f');polygon(c,[[14,-7],[29,17],[15,13],[9,5]],'#e48a7f');
   shape(c,q=>{q.moveTo(-14,12);q.bezierCurveTo(-20,-21,-11,-49,0,-61);q.bezierCurveTo(12,-49,20,-21,14,12);q.closePath();},linear(c,-15,-35,14,-15,'#e9f0e9','#90a8c5'),'#243e5b',1.5);
   polygon(c,[[-12,-39],[0,-61],[12,-39]],'#d77b7d');oval(c,0,-21,10,11,'#365d86','#e8d5ac',2);oval(c,-3,-25,3.5,4,'#a5e5ee');line(c,q=>{q.moveTo(-11,9);q.lineTo(11,9);},'#e5c88c',3);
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
