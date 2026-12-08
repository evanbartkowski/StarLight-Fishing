// Seven original artifact designs. Paths are cached once and shared by the
// restoration desk, ocean, haul, and Cabin Shelf through the relic catalog.
const paths=new Map();
function path(c,d,fill,stroke='#9b825c',w=.8){let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p);}if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}}
function ring(c,x,y,r,fill,stroke,w=1){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
const metal=(c,light='#fff0c1',mid='#c7a269',dark='#71583d')=>{const g=c.createLinearGradient(-20,-26,19,26);g.addColorStop(0,light);g.addColorStop(.4,mid);g.addColorStop(.65,light);g.addColorStop(1,dark);return g;};
function jewel(c,x,y,r,color='#89e1d8'){path(c,`M${x} ${y-r} L${x+r*.7} ${y} L${x} ${y+r} L${x-r*.7} ${y}Z`,color,'#f1e9cc',.6);path(c,`M${x} ${y-r} V${y+r} M${x-r*.7} ${y} L${x} ${y-r*.2} L${x+r*.7} ${y}`,null,'#ffffff90',.6);}
function ticks(c,r,color,count=24){c.strokeStyle=color;c.lineWidth=.65;for(let i=0;i<count;i++){const a=i*Math.PI*2/count;path(c,`M${Math.cos(a)*r} ${Math.sin(a)*r} L${Math.cos(a)*(r-(i%3?2:4))} ${Math.sin(a)*(r-(i%3?2:4))}`,null,color,.65);}}
function needle(c,time,color){c.save();c.rotate(-.5+Math.sin(time*.45)*.13);path(c,'M0 -15 L4 0 L0 12 L-4 0Z',color,'#f8efd6',.65);path(c,'M0 -15 L0 12 L-4 0Z','#ffffff55',null);ring(c,0,0,2.2,'#f5dfac','#9d7d54',.5);c.restore();}
function gear(c,x,y,r,color,angle=0){c.save();c.translate(x,y);c.rotate(angle);let d='';for(let i=0;i<40;i++){const a=i*Math.PI/20,rr=r*(i%4<2?1:.83);d+=`${i?'L':'M'}${Math.cos(a)*rr} ${Math.sin(a)*rr} `;}path(c,d+'Z',color,'#6c5748',.55);ring(c,0,0,r*.5,'#172d3a','#e1c084',.65);for(let i=0;i<4;i++){const a=i*Math.PI/2;path(c,`M0 0 L${Math.cos(a)*r*.7} ${Math.sin(a)*r*.7}`,null,'#c8a86c',.8);}ring(c,0,0,1.1,'#f2e6bb');c.restore();}
export const PREMIUM_RELIC_IDS=Object.freeze(['realm_1_relic_0','realm_4_relic_0','realm_5_relic_0','realm_6_relic_0','realm_7_relic_0','realm_6_relic_1','realm_4_relic_1']);
export function drawPremiumRelic(c,id,time=0){
 if(!PREMIUM_RELIC_IDS.includes(id))return false;
 c.save();c.lineCap='round';c.lineJoin='round';const gold=metal(c);
 if(id==='realm_1_relic_0'){
  // Coral Navigator: a nacre scallop, living coral branches and sea-glass rose.
  path(c,'M-22 15 Q-32 -5 -19 -18 Q-8 -28 0 -25 Q11 -28 24 -14 Q32 1 21 17 L12 24 L-13 24Z',metal(c,'#fff0df','#d6b6a0','#896d7c'),'#b89b87',1);
  for(let i=-2;i<=2;i++)path(c,`M${i*3} 20 Q${i*10} 4 ${i*10} ${-19+Math.abs(i)*3}`,null,'#f7e0c7',.8);
  path(c,'M-21 19 L-25 1 L-21 -5 M-24 8 L-29 3 M21 20 L26 4 L22 -4 M25 10 L30 5',null,'#d38c94',2.1);
  ring(c,0,0,18,'#2f6466',gold,2);ring(c,0,0,14,'#164452','#a6dacb',.8);ticks(c,13,'#b5e3cc',16);needle(c,time,'#89e5d3');jewel(c,0,22,4,'#f8efd7');
 }else if(id==='realm_4_relic_0'){
  // Coronation Seal: an enamel shield beneath a five-pointed imperial crown.
  path(c,'M-22 -15 L-15 -22 L15 -22 L23 -14 L21 14 Q11 24 0 29 Q-13 25 -22 13Z',gold,'#786146',1);
  path(c,'M-17 -12 L17 -12 L15 12 Q8 20 0 23 Q-10 19 -16 10Z','#245b61','#c6d8bd',.8);
  path(c,'M-19 -15 L-24 -29 L-12 -22 L-7 -31 L0 -22 L8 -31 L13 -22 L24 -29 L19 -15Z',gold,'#9a794b',.8);
  [-16,0,16].forEach(x=>jewel(c,x,-20,2.4,'#9de2cf'));
  path(c,'M0 15 V-8 M-10 -3 Q-9 5 0 3 Q9 5 10 -3 M-10 -3 L-13 0 M10 -3 L13 0 M-3 -6 L0 -10 L3 -6',null,'#ebd7a3',1.8);
  for(const s of[-1,1])path(c,`M${s*18} 12 Q${s*30} 3 ${s*22} -3 M${s*21} 8 L${s*27} 6 M${s*23} 3 L${s*28} 0`,null,'#91c8b4',1.3);
  jewel(c,0,4,5,'#8ee2d5');
 }else if(id==='realm_5_relic_0'){
  // Skyfarer: swept silver wings carry a suspended azure compass.
  for(const side of[-1,1]){c.save();c.scale(side,1);path(c,'M8 4 Q19 -15 31 -18 L27 -7 L31 -9 L25 3 L29 1 Q23 13 12 13Z',metal(c,'#f0f4ee','#a5c2d4','#6f839d'),'#dbe4dc',.65);for(let i=0;i<4;i++)path(c,`M${13+i*2} 6 L${27-i} ${-11+i*5}`,null,'#e9e5cf',.8);c.restore();}
  ring(c,0,0,16,'#496d94',gold,2);ring(c,0,0,12,'#9dbccf','#e0e9de',.8);ticks(c,11,'#4d6c89',12);needle(c,time,'#f0dbad');
  path(c,'M-8 -18 Q0 -30 8 -18 M0 -24 V-30',null,'#eeddb5',1.3);jewel(c,0,-27,4,'#cceaf5');path(c,'M-4 17 L0 27 L4 17',null,'#f3ddae',1.1);jewel(c,0,23,3,'#a0d8ed');
 }else if(id==='realm_6_relic_0'){
  // Forge Dial: a basalt instrument with a molten core and tempered copper teeth.
  gear(c,0,0,28,metal(c,'#eac498','#b48065','#574452'));
  path(c,'M-18 -18 L0 -25 L18 -17 L23 0 L17 19 L0 25 L-20 17 L-25 0Z','#373645','#cc9674',1);
  ring(c,0,0,19,'#362b3a','#f3b684',1.2);ring(c,0,0,16,'#7c444b','#ffbb78',2);ring(c,0,0,12,'#352d41','#da896d',.7);ticks(c,15,'#fbd3a1',12);
  for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI*2/3);path(c,'M-4 -19 L0 -29 L5 -19 L3 -14 L-3 -14Z',gold,'#765443',.7);c.restore();}
  c.save();c.rotate(-.7+Math.sin(time*.4)*.2);path(c,'M-2 5 L0 -17 L3 4Z','#ffe0a4','#cf8363',.8);c.restore();jewel(c,0,0,5,'#ffad6c');
 }else if(id==='realm_7_relic_0'){
  // Chrononaut: a displaced, orbiting clock face inside an asymmetric astrolabe.
  ring(c,0,0,23,null,'#bea0dc',1.4);c.save();c.rotate(-.48);c.scale(1,.5);ring(c,0,0,31,null,'#e5cda7',1.5);c.restore();
  path(c,'M-19 -9 L-9 -22 L5 -20 L17 -11 L18 8 L8 21 L-6 19 L-21 5Z',metal(c,'#bcb2d5','#79658f','#443653'),'#d5b8e4',1);
  ring(c,0,0,16,'#292c49','#ccb8df',1);ticks(c,14,'#cbbbe6',12);c.save();c.rotate(time*.12);path(c,'M0 -13 L3 -3 L12 0 L3 3 L0 13 L-3 3 L-12 0 L-3 -3Z','#b8d4e6','#eddfce',.6);c.restore();
  path(c,'M-3 -6 Q-3 -2 2 1 Q6 5 3 7 M3 -6 Q3 -2 -2 1 Q-6 5 -3 7 M-5 -7 H5 M-5 8 H5',null,'#f3d9a9',.9);
  jewel(c,24,-16,4,'#d6bdff');jewel(c,-24,16,3,'#9fd9e8');
 }else if(id==='realm_6_relic_1'){
  // Obsidian Dragon Tablet: chipped volcanic glass with a carved dragon relief.
  path(c,'M-20 -27 L12 -29 L24 -17 L21 1 L24 18 L12 28 L-20 25 L-25 12 L-22 -3Z',metal(c,'#66556e','#302e43','#171f31'),'#a47b77',1.2);
  path(c,'M-16 -21 L10 -23 L18 -15 L16 18 L8 22 L-16 19Z','#292537','#e0a376',.65);
  path(c,'M-10 15 Q12 21 12 4 Q10 -5 2 -3 Q-3 -2 1 5 Q-12 5 -11 -7 Q-10 -16 1 -16 L7 -22 L7 -14 L15 -12 L7 -8 Q3 -10 0 -7 Q12 -7 14 4 Q17 22 -2 21Z','#ad7465','#f4bd84',.8);
  path(c,'M-4 -4 L-16 -14 L-12 0 L-6 -3 M2 7 L12 -1 L9 11 M-16 16 L-19 19 M14 -24 L17 -21 M20 12 L17 15',null,'#edb17f',1);
  ring(c,5,-13,1.1,'#fff0b4');jewel(c,0,10,3,'#f9bc7d');
 }else{
  // Clockwork Heart: exposed opposing gears, ruby light and fine filigree piping.
  path(c,'M0 27 Q-32 7 -25 -14 Q-19 -29 -5 -21 L0 -16 L6 -22 Q22 -29 27 -12 Q32 6 0 27Z',gold,'#795943',1.1);
  path(c,'M0 21 Q-26 4 -21 -12 Q-17 -23 -6 -16 L0 -10 L7 -17 Q19 -22 22 -11 Q26 4 0 21Z','#283845','#f0d3a0',1);
  gear(c,-10,-7,9,gold,time*.2);gear(c,10,-5,10,gold,-time*.18);gear(c,0,10,7,gold,time*.2);
  path(c,'M-18 -18 Q-22 -29 -13 -29 L-13 -23 M17 -18 Q22 -28 13 -29 L13 -24 M-21 3 Q-14 5 -12 14 M21 3 Q14 5 12 14',null,'#f2d5a0',1.3);
  path(c,'M0 11 Q-12 3 -8 -3 Q-4 -7 0 -2 Q5 -8 9 -2 Q12 4 0 11Z','#bf677b','#ffd4b8',.8);path(c,'M-4 -2 L0 2 L4 -2 L0 8Z','#f6b2b1',null);
  for(const [x,y]of[[-21,-11],[21,-10],[0,23]])ring(c,x,y,1.3,'#fff1c6','#896a4d',.5);
 }
 c.restore();return true;
}
