// Large-format original portraits: articulated anatomy and luminous filigree.
const TAU=Math.PI*2;
const rand=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const path=(p,d,fill,edge,width=.7)=>{const shape=new Path2D(d);if(fill){p.fillStyle=fill;p.fill(shape);}if(edge){p.strokeStyle=edge;p.lineWidth=width;p.stroke(shape);}return shape;};
const stroke=(p,d,color,width=.65)=>path(p,d,null,color,width);
function tissue(p,d,c,seed){
 const[dark,mid,gold,light]=c,g=p.createLinearGradient(-80,-75,60,70);g.addColorStop(0,light+'bb');g.addColorStop(.18,mid);g.addColorStop(.57,dark);g.addColorStop(1,mid+'bb');
 const shape=path(p,d,g,light+'c0',.75);p.save();p.clip(shape);const random=rand(seed);
 for(let i=0;i<190;i++){const x=(random()-.5)*380,y=(random()-.5)*190;p.globalAlpha=.16+random()*.55;p.fillStyle=i%5?light:gold;p.beginPath();p.arc(x,y,.18+random()*.6,0,TAU);p.fill();}p.restore();return shape;
}
function eye(p,x,y,color){p.fillStyle='#02070d';p.beginPath();p.ellipse(x,y,2.2,1.5,-.15,0,TAU);p.fill();p.fillStyle=color;p.beginPath();p.arc(x+.3,y-.3,.8,0,TAU);p.fill();}
function wake(p,t,color){for(let i=0;i<3;i++)stroke(p,`M-112 ${10+i*6}C-148 ${-13+Math.sin(t*.4+i)*12} -174 ${25+i*8} -205 ${7+Math.sin(t*.5+i)*18}`,color+['55','38','20'][i],.6);}
function whale(p,t,c,chrono){
 const[,,gold,light]=c;p.save();p.translate(-127,-1);p.rotate(Math.sin(t)*.1);tissue(p,'M9-4Q-23-7-41-30Q-55-43-75-40Q-70-8-33 2Q-61 9-75 40Q-43 40-23 18Q-10 6 9 6Z',c,91);stroke(p,'M-3 1Q-38-3-64-29M-3 3Q-36 7-64 30',light+'68');p.restore();
 tissue(p,'M-132-6C-78-48-21-52 40-42C90-36 127-25 142-8Q157 8 138 24C111 47 68 43 18 33C-42 23-92 17-132-6Z',c,12);tissue(p,'M13-45Q29-49 38-65Q49-53 62-39Z',c,65);
 for(let i=0;i<10;i++)stroke(p,`M${-18+i*5} ${16+i*.8}Q68 ${52-i*.6} ${133-i*.5} ${11+i*.5}`,light+'55',.6);
 stroke(p,'M-118-9C-49-46 54-44 129-14',light+'a0',.9);stroke(p,'M57 17Q100 31 140 8',light+'b0',.9);eye(p,118,-4,gold);
 p.save();p.translate(-5,13);p.rotate(Math.sin(t+.6)*.18);tissue(p,'M-19-5Q11 11 42 58Q16 71-31 21Q-40 1-19-5Z',c,97);for(let i=0;i<5;i++)stroke(p,`M${-20+i*4} 5Q5 34 ${31+i} 57`,light+'50');p.restore();
 if(chrono){p.save();p.translate(8,-4);p.rotate(-.23);p.scale(1,.65);p.strokeStyle=gold+'a0';p.lineWidth=.65;p.beginPath();p.arc(0,0,60,0,TAU);p.stroke();for(let i=0;i<24;i++){const a=i*TAU/24,r=56;p.beginPath();p.moveTo(Math.cos(a)*r,Math.sin(a)*r);p.lineTo(Math.cos(a)*(r-4),Math.sin(a)*(r-4));p.stroke();}p.restore();stroke(p,'M-76-17-39-29-4-16 35-24 68-9',light+'a0',.65);for(const[x,y]of[[-76,-17],[-39,-29],[-4,-16],[35,-24],[68,-9]]){p.fillStyle=gold;p.beginPath();p.arc(x,y,1.4,0,TAU);p.fill();}}wake(p,t,light);
}
function jelly(p,t,c){
 const[dark,mid,gold,light]=c;for(let i=0;i<12;i++){const x=(i-5.5)*8,len=90+(i%4)*10;stroke(p,`M${x} 4C${x+Math.sin(t+i)*13} 40 ${x-20} 60 ${x+Math.sin(t*.7+i)*25} ${len}`,i%3?light+'b0':gold+'a0',i%3?.7:1.2);}
 const g=p.createRadialGradient(-15,-25,1,0,-13,72);g.addColorStop(0,'#c9e9ec70');g.addColorStop(.4,mid+'a0');g.addColorStop(1,dark+'44');path(p,'M-72 8C-76-78 66-84 73 8Q48 19 25 7Q0 21-23 8Q-47 18-72 8Z',g,light+'d9',1);
 for(let i=0;i<9;i++){const x=(i-4)*14;stroke(p,`M0-55Q${x*1.3} -46 ${x} 8`,light+'55',.65);}stroke(p,'M-69 6Q-35-8 0 5Q35-9 69 6',light+'cc',1);path(p,'M-22-15Q-20-41 0-28Q22-42 23-15Q11 4 0-7Q-13 6-22-15Z',gold+'39',gold+'90',.7);
 for(let i=0;i<14;i++){const a=Math.PI+i/13*Math.PI;p.fillStyle=light;p.beginPath();p.arc(Math.cos(a)*68,Math.sin(a)*49+6,1.05,0,TAU);p.fill();}
}
function narwhal(p,t,c){
 const[,,gold,light]=c;p.save();p.translate(-100,5);p.rotate(Math.sin(t)*.15);tissue(p,'M8-4Q-22-10-54-27Q-51-5-28 5Q-51 10-57 31Q-22 24 9 7Z',c,33);p.restore();tissue(p,'M-104 2C-65-45 15-49 65-26Q101-19 110-2Q98 24 54 30C-2 38-64 24-104 2Z',c,61);path(p,'M102-4 183-22 112 4Z',gold+'a0',light+'c0',.7);
 for(let i=0;i<12;i++){const x=111+i*5;stroke(p,`M${x} ${-3-(x-111)*.22}l3 5`,light+'80',.5);}for(let i=0;i<5;i++)stroke(p,`M${-39+i*15} -27q-8 15 0 29`,light+'19',.6);
 p.save();p.translate(12,17);p.rotate(Math.sin(t+.8)*.16);tissue(p,'M-18-5Q0 11 22 42Q-2 47-26 14Z',c,44);p.restore();eye(p,85,-7,gold);stroke(p,'M60 12Q87 18 100 5',light+'8c',.7);wake(p,t,light);
}
function sphinx(p,t,c){
 const[,,gold,light]=c;for(const side of[-1,1]){p.save();p.scale(side,1);p.rotate(Math.sin(t)*.07);tissue(p,'M-5-20C-37-34-96-62-160-43Q-134-26-129-6Q-78 6-35 36L-6 23Z',c,17);for(let i=0;i<8;i++)stroke(p,`M-11 ${-15+i*5}Q${-69-i*3} ${-43+i*8} ${-145+i*6} ${-38+i*4}`,gold+'73',.65);path(p,'M-22-24-46-29-77-39-120-42-82-31-51-11-28 4Z',gold+'23',gold+'80',.65);p.restore();}
 tissue(p,'M0-41Q-27-23-20 8L-4 38 4 38 20 8Q27-23 0-41Z',c,62);path(p,'M-17-24-10-38 0-31 10-38 17-24 13-12-13-12Z',gold+'60',gold+'cc',.8);eye(p,-8,-14,light);eye(p,8,-14,light);stroke(p,`M0 30C-26 65 29 63 ${Math.sin(t)*14} 110`,gold+'ab',1);stroke(p,'M-6-2 0 3 6-2',gold,.6);
}
function unicorn(p,t,c){
 const[,,gold,light]=c;tissue(p,'M-110 17C-75-10-30-16 7-9Q19-23 13-49Q12-74 35-84L63-64 70-46Q65-36 51-39L45-21Q53-2 28 21C-7 44-63 38-110 17Z',c,79);path(p,'M35-78 65-126 47-72Z',gold+'bb',light,.7);tissue(p,'M-109 17Q-141-7-170 6Q-153 18-173 39Q-139 45-109 17Z',c,92);
 for(let i=0;i<10;i++){const y=-75+i*9;stroke(p,`M${25-i*.8} ${y}C${-7-i*4} ${y-13} ${-33-i*4} ${y+37+Math.sin(t+i)*6} ${-92-i*4} ${y+5}`,i%3?light+'78':gold+'80',.8);}p.save();p.translate(15,17);p.rotate(Math.sin(t+.8)*.15);tissue(p,'M-2-4Q24 10 39 43Q8 34-13 8Z',c,112);p.restore();eye(p,47,-54,gold);stroke(p,'M50-45 65-43',light+'aa',.65);wake(p,t,light);
}
function phoenix(p,t,c){
 const[,,gold,light]=c;for(const side of[-1,1]){p.save();p.scale(side,1);p.rotate(Math.sin(t)*.08);for(let i=0;i<8;i++){const x=-55-i*14,y=-68+i*13,b=-8-i*3;tissue(p,`M${b}-4Q-64-10 ${x} ${y}Q${x-11} ${y+32} ${b-4} 25Z`,c,i+199);stroke(p,`M${b} 3Q-65-1 ${x} ${y+7}`,gold+'85',.6);}p.restore();}
 tissue(p,'M-26 0Q-10-16 16-10L22-34 37-42 55-28 42-12 26-5Q19 21-7 24L-15 37-25 33Z',c,47);path(p,'M36-36 32-62 44-45 52-60 49-34Z',gold+'80',gold+'bb',.8);eye(p,37,-26,gold);for(let i=0;i<6;i++)stroke(p,`M${-12+i*5} 20C${-42+i*6} 60 ${50-i*13} 70 ${Math.sin(t*.6+i)*30} ${110-i*4}`,i%2?gold+'a0':light+'78',1.1-i*.09);
}
export function paintRealmHero(p,id,time,colors){p.save();p.translate(256,175);p.scale(1.13,1.13);if(id===1||id===7)whale(p,time,colors,id===7);else if(id===2)jelly(p,time,colors);else if(id===3)narwhal(p,time,colors);else if(id===4)sphinx(p,time,colors);else if(id===5)unicorn(p,time,colors);else phoenix(p,time,colors);p.restore();}
