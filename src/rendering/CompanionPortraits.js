import {paint,oval,line,wash,TAU} from './CreatureInk.js';

const gold='#ffd989',ivory='#fff5d6',ink='#151126';

function gleam(c,x,y,size,color){
  c.save();c.translate(x,y);c.scale(size,size);
  paint(c,'M0 -1Q.12 -.1 .78 0Q.12 .1 0 1Q-.12 .1 -.78 0Q-.12 -.1 0 -1Z',color);
  c.restore();
}
function bloom(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+'aa');g.addColorStop(1,color+'00');
  oval(c,x,y,r,r,g);
}

export function drawMonarch(c,pet,t){
  const beat=t*3.5+.28*Math.sin(t*1.4);
  const goldEdge='#ffe8bf', plum='#291b57';
  // Dust detaches in the wake of each wing tip.
  for(let i=0;i<24;i++){
    const age=(t*.52+i*.618)%1,side=i%2?1:-1;
    const x=side*(18+16*Math.cos(i*1.32)+age*10),y=-14+age*52+7*Math.sin(i+age*4);
    gleam(c,x,y,(.8+1.5*Math.sin(i+t*4)**2)*Math.sin(age*Math.PI),[ivory,'#80faff','#e1aaff'][i%3]);
  }
  bloom(c,0,0,39,'#6253da');
  for(const side of [-1,1]){
    c.save();c.scale(side*(.84+.16*Math.cos(beat-.75)),1);
    c.rotate(.055*Math.sin(beat-.9));
    // Tapering swallowtails and three scalloped hindwing cells.
    paint(c,'M1 0C20 -13 38 -2 34 11Q34 16 29 17Q30 23 23 23C18 28 27 42 13 47Q19 38 13 32Q8 31 8 24Q1 23 1 0Z',
      wash(c,4,-2,23,32,'#1c2157','#593ab0','#d881e8','#784baf','#24275e'),goldEdge,.66);
    paint(c,'M4 3Q23 2 31 7Q32 17 21 14ZM4 5Q16 11 22 17Q19 26 14 24ZM4 7Q14 24 12 27Q5 24 4 7Z',
      wash(c,9,4,20,23,'#e6baff','#624ccd','#7bf1ff'),plum,.67);
    paint(c,'M15 26Q21 31 16 44M5 1Q23 5 33 2M7 6L27 18M10 13L20 28',null,gold,.48);
    oval(c,22,12,5.8,6.3,plum,goldEdge,.7);
    oval(c,22,12,4.1,4.7,wash(c,22,8,22,17,'#210e5b','#8b62da','#8cffff'));
    gleam(c,22,12,3.4,ivory);
    for(let j=0;j<6;j++)oval(c,13+j*2.8,28-j*2.2,.61,.83,goldEdge);
    c.restore();

    c.save();c.scale(side*(.77+.23*Math.cos(beat)),1);c.rotate(.075*Math.sin(beat));
    const shift=Math.sin(t*1.7)*4;
    paint(c,'M1 -5C6 -23 19 -35 45 -42Q41 -36 47 -31Q48 -26 44 -23Q48 -16 41 -13Q42 -6 36 -6Q36 3 27 2Q17 6 2 1Z',
      wash(c,4,0,42,-38,plum,'#794fb6','#34277d','#0b173e'),goldEdge,.75);
    paint(c,'M3 -4C9 -26 28 -32 40 -36Q21 -22 3 -4ZM4 -3Q25 -28 38 -29Q35 -17 4 -3ZM5 -2Q31 -17 37 -16Q33 -7 5 -2ZM6 0Q27 -6 33 -5Q25 3 6 0Z',
      wash(c,6,-4,35+shift,-29,'#ffc2e8','#9872ff','#63deff','#ddd2ff'),goldEdge,.46);
    paint(c,'M7 -8Q17 -22 28 -24L17 -13ZM13 -4Q27 -12 32 -13L26 -9Z','#382878a6');
    paint(c,'M3 -3C17 -17 40 -18 42 -38M6 -8Q23 -31 39 -34M6 -1Q30 -4 42 -17',null,'#fffdeaa8',.45);
    const points=[[16,-20],[23,-23],[28,-18],[32,-27],[39,-30]];
    line(c,q=>{for(const [x,y] of points)q.lineTo(x,y);},'#fff7da',.35);
    for(const [x,y] of points)gleam(c,x,y,1.6+.7*Math.cos(t*2+x),ivory);
    for(const [x,y] of [[44,-30],[41,-22],[38,-14],[33,-8],[27,-2]]){
      oval(c,x,y,1.18,1.6,'#cefaff');oval(c,x-2.2,y-.3,.47,.66,ivory);
    }
    gleam(c,15,-12,2.8+Math.sin(beat),ivory);
    c.restore();
  }
  paint(c,'M-1 -9Q-5 -25 -14 -23Q-18 -22 -14 -20M1 -9Q5 -25 14 -23Q18 -22 14 -20',null,gold,.68);
  oval(c,0,6,2.5,14,wash(c,-2,0,2,0,plum,'#b187fb',plum),gold,.42);
  for(let i=0;i<5;i++)oval(c,0,5+i*2.5,2-i*.16,.42,gold);
  oval(c,0,-4,3.2,6,plum,gold,.6);oval(c,0,-10,2.3,2.35,'#5cc6dd',goldEdge,.55);
  gleam(c,0,-4,3,'#f6ffff');
}

function hound(c,side,t){
  const king=side===0;
  c.save();
  c.translate(side*23,(king?-17:-7)+1.2*Math.sin(t*2.12+side*2));
  c.rotate(side*.19+.055*Math.sin(t*(1.04+side*.13)+side*1.8));
  if(!king)c.scale(side*.82,.82);
  const mane=side<0?'#301731':side>0?'#391619':'#21132d';
  const fire=side<0?'#bb86ff':side>0?'#ff5023':'#ffb73a';
  const edge=side<0?'#ab6ed9':'#ce693c';
  // Profiles look away from the central crowned head.
  paint(c,'M-9 -7L-16 -18L-16 -6L-20 3L-15 1L-18 12L-12 8L-12 18L-5 13L0 20L6 14L13 17L12 8L18 12L15 2L19 3L15 -8L16 -18L7 -8Z',
    wash(c,0,-10,0,19,mane,'#110c1c',edge),ink,.85);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    paint(c,'M7 -8Q21 -14 16 -25Q15 -17 5 -16L3 -9Z',wash(c,8,-22,14,-8,ivory,edge,mane),ink,.54);
    paint(c,'M10 -14L13 -12M13 -16L15 -15M7 1L14 8L9 6L10 12',null,edge,.63);
    c.restore();
  }
  c.translate(king?0:4,0);
  paint(c,'M-12 -5Q-12 -14 0 -14Q12 -14 12 -4L15 1L10 2L9 10L3 15L-4 15L-10 8L-10 3L-14 2Z',
    wash(c,-9,-10,8,6,'#573045',mane,'#100c18'),ink,.72);
  if(king){
    paint(c,'M-9 -9Q-6 -14 -12 -18L-4 -15Q-3 -19 -6 -22Q2 -20 4 -14L10 -17L7 -10L1 -6L-2 -11Z',wash(c,0,-22,0,-8,edge,mane,'#241221'));
    paint(c,'M-5 -16Q-2 -15 0 -10L2 -14L1 -8',null,fire,.65);
  }else if(side<0){
    paint(c,'M-8 -14L-3 -21L1 -16L7 -22L6 -11L-4 -6Z','#35234b',edge,.72);
  }else{
    paint(c,'M-11 -4L-3 -13L3 -15L2 -10L-4 -6L-6 0Z','#6f261e',fire,.7);
  }
  paint(c,'M-12 -4L-15 1L-9 -1L-7 2L-11 1L-9 6M12 -4L15 1L9 -1L7 2L11 1L9 6',null,edge,.65);
  const blink=1-.9*Math.max(0,Math.sin(2*t+side*1.8))**36;
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    paint(c,'M1 -4L11 -9L9 -5L12 -4L6 -1L3 -2Z','#0b0812');
    bloom(c,5,-3,6,fire);
    c.translate(0,-2);c.scale(1,blink);c.translate(0,2);
    paint(c,'M2 -3Q6 -6 9 -5L6 -1L3 -1Z',fire,fire,.7);
    paint(c,'M3 -3L8 -4L5 -2Z',ivory);
    c.restore();
  }
  c.translate(king?0:2,0);
  c.save();c.translate(0,1.3*Math.sin(3*t+side));
  paint(c,'M-8 4Q0 0 8 4L5 14Q0 18 -5 14Z','#170817',edge,.55);
  paint(c,'M-4 14Q-1 8 0 11Q3 6 4 14Z',fire);
  paint(c,'M-6 12L-4 8L-3 14L-1 12L1 14L4 9L5 13Z',ivory);
  c.restore();
  paint(c,'M-3 -3L-9 3L-7 7L0 5L7 7L9 3L3 -3Z',wash(c,0,-3,0,7,mane,'#745055','#30202a'),ink,.5);
  paint(c,'M-7 6L-5 12L-4 5L-2 8L0 5L2 8L4 5L6 11L7 6Z',ivory);
  paint(c,'M-4 1Q0 -1 4 1L3 4L0 6L-3 4Z','#090813');
  paint(c,'M-2 1Q0 .4 2 1',null,'#cb9b97',.48);
  c.restore();
}
export function drawKerberos(c,pet,t){
  bloom(c,0,1,48,'#df3620');
  for(let j=-5;j<=5;j++){
    const x=j*7,top=-33+Math.sin(t*3+j)*6;
    shapeFlame(c,x,top,t+j,j<0?'#ab5aff':'#ff6c25');
  }
  const steel=wash(c,-27,0,27,0,'#502143','#160e25','#55202c');
  paint(c,'M-26 24Q-35 9 -18 -6L0 -14L20 -5Q34 10 26 26L22 35L11 35L7 26L-8 26L-12 35L-18 35Z',steel,ink,1);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    paint(c,'M10 9L25 4L28 13L23 15L21 32L27 38L23 41L8 40L10 36L8 24Z',steel,ink,.82);
    for(let i=0;i<3;i++){
      c.save();c.translate(0,i*5);
      paint(c,'M10 11L25 8L23 14L13 18Z',wash(c,14,10,20,15,'#ac5745','#402039'),gold,.48);
      c.restore();
    }
    for(let i=0;i<3;i++)oval(c,13+i*4,38,2.8,3.8,'#301829',ink,.5);
    paint(c,'M12 39L13 43L15 39M16 39L18 43L19 39M20 39L22 43L23 39',ivory);
    c.restore();
  }
  // A split breast mane hides the haunches between the planted forelegs.
  paint(c,'M-10 15L0 11L10 15L7 24L10 29L4 27L0 34L-3 28L-7 31L-6 25L-10 27Z',
    wash(c,0,12,0,33,'#682731','#241426','#0d0c18'),ink,.5);
  for(const side of [-1,1,0])hound(c,side,t);
  paint(c,'M-15 8L0 13L15 8L10 18L0 27L-10 18Z',steel,gold,.7);
  for(let i=-3;i<=3;i++)oval(c,i*4,15-Math.abs(i)*1.4,1.5,1.8,'#995934',gold,.5);
  bloom(c,0,19,10,'#ff541e');
  gleam(c,0,18,5+Math.sin(t*2),ivory);
}
function shapeFlame(c,x,top,t,color){
  c.save();c.translate(x,21);c.scale(1,(21-top)/50);c.rotate(.1*Math.sin(t*2));
  paint(c,'M-5 2Q-14 -21 -3 -29Q-4 -25 0 -22Q8 -32 1 -50C16 -29 1 -20 6 -15Q12 -17 10 -25Q17 -6 6 2Z',
    wash(c,0,-50,0,3,color+'16',color+'c8',color+'00'));
  c.restore();
}

export function drawGoblin(c,pet,t){
  const dark='#1a2022',shade='#375140',light='#c1df7a',copper='#d69254';
  const skin=wash(c,-12,-9,12,12,'#697e44',light,'#7caa56',shade);
  const leather=wash(c,-10,0,10,0,'#2a1925','#975031','#4b2330');
  const breath=Math.sin(t*2.6),snicker=Math.max(0,Math.cos(t*1.7))**10;
  // Planted, pointed boots and striped narrow breeches.
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(0,side*1.2);
    paint(c,'M2 15L13 16L11 31L14 39L6 41L4 29Z',wash(c,3,20,13,28,'#402232','#79343a','#35192c'),dark,.85);
    paint(c,'M5 22L11 20M5 26L11 24M6 30L11 28',null,copper,.76);
    paint(c,'M4 30L15 29L13 35L15 40Q24 40 23 35Q27 44 17 45L6 45L7 37Z',leather,ink,.88);
    paint(c,'M5 32L14 31M8 39L14 37M8 43Q19 44 22 42',null,copper,.68);
    c.restore();
  }
  c.translate(0,breath*.76);
  paint(c,'M-16 -1L-13 -6L-4 -7L10 -5L16 -1L10 13L16 23L6 21L2 25L-4 21L-13 24L-11 10Z',leather,dark,.92);
  paint(c,'M-8 -2L1 10L7 -4L1 15Z','#d7b07a');
  paint(c,'M-8 -3L-2 4L-9 0L-5 7L-2 10M8 -1L6 5L9 3L4 11',null,copper,.6);
  paint(c,'M-12 11L12 9L13 14L-12 16Z','#301b1c',ink,.5);
  paint(c,'M-4 11L3 10L4 15L-3 16Z','#513a24',gold,1);
  oval(c,-.5,13,1,.55,gold);
  // Cross-body pouch with a brass button, and a patched waistcoat.
  paint(c,'M6 13Q16 9 16 16Q18 23 7 21Z','#753922',ink,.65);
  paint(c,'M6 13L11 17L16 13',null,copper,.7);oval(c,11,16,1.1,1,gold);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(12,0);
    c.rotate(side===1?-.3+.11*breath:-.12-.18*snicker);
    paint(c,'M-3 -3Q4 -5 5 3L8 13L6 18L2 24L-1 21L2 12Z',skin,dark,.75);
    paint(c,'M-4 0Q-1 -7 5 -3L8 5L5 4L5 7L-2 6Z',leather,dark,.66);
    paint(c,'M1 15L7 16L5 20L-1 19Z','#8b432d',dark,.54);
    paint(c,'M-1 19L5 20L5 24L4 29L2 25L1 30L0 26L-2 29L-2 23L-5 24Z',skin,dark,.55);
    c.restore();
  }
  c.translate(-1,-16+snicker*1.25);c.rotate(-.09+.11*snicker+.04*Math.sin(t*1.26));
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.rotate(side*.03*Math.sin(t*4)+snicker*.13);
    paint(c,'M10 -8Q25 -11 37 -20Q34 -12 29 -6L26 -7L27 -4Q22 6 11 5Z',skin,dark,.86);
    paint(c,'M14 -5L32 -15Q22 -5 20 1Q20 -5 14 0Z',wash(c,12,0,30,-12,'#834441','#e79768'),shade,.42);
    if(side<0)oval(c,22,2,2.2,3.4,null,gold,1);
    c.restore();
  }
  // Temple tufts sweep behind a hooked nose and a lopsided grin.
  paint(c,'M-16 -3L-19 -16L-14 -14L-18 -26L-7 -19L-9 -30Q2 -26 5 -21L17 -26L15 -18L22 -19L13 -8Z',
    wash(c,0,-29,3,-7,'#7b7946','#304234','#18211e'),dark,.68);
  paint(c,'M-14 -16L-10 -13M-5 -24L0 -18M4 -17L13 -22',null,'#a7a465',.6);
  paint(c,'M-15 -6Q-17 -18 -5 -19Q10 -22 14 -13L16 -3L14 0L17 3L11 6Q7 16 0 16L-6 13L-11 7L-16 5L-13 1Z',skin,dark,.92);
  paint(c,'M-12 1L-5 3L-11 4ZM8 2L14 0L11 4ZM-7 -14Q0 -17 8 -14Q0 -15 -7 -14','#49703d');
  const glance=1.1*Math.sin(t*.9)+snicker;
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(7,side===1?-5.3:-4);
    c.rotate(-.27);
    oval(c,0,0,6.5,4.65,'#283326');
    c.save();c.scale(1,1-.94*Math.max(0,Math.sin(t*2.25+side*.12))**36);
    oval(c,0,0,5.35,3.5,wash(c,0,-4,0,4,'#ef7526','#ffdb44','#fff295'));
    oval(c,-1+side*glance,0,1.1,3.35,ink);oval(c,side*glance,-1.25,.66,.66,'white');c.restore();
    paint(c,'M-6 -1Q-1 -9 7 -6L10 -8L8 -4L3 -4Q0 -4 -6 -1Z','#283a22',dark,.49);
    c.restore();
  }
  paint(c,'M-10 4Q-3 9 12 3Q1 19 -10 4Z','#271523',shade,.46);
  paint(c,'M-9 5L-7 9L-6 6L-4 9L-3 7L0 9L1 7L4 8L5 6L8 8L9 4L11 4L7 11L6 8L4 11L3 9L0 12L-2 10L-3 12L-6 10Z','#f6d991');
  paint(c,'M-2 -7C0 -2 -1 2 -4 3Q-2 6 4 5Q8 3 4 1L1 -6',wash(c,-2,0,4,3,light,'#91ad51','#527037'),shade,.45);
  oval(c,3.5,3.7,1.1,.62,dark);oval(c,-1,2.2,.9,.45,'#ece698');
  paint(c,'M8 -14L10 -10M11 -3L12 3M-12 1L-9 3M-3 13L2 14',null,'#ead586',.56);
}
