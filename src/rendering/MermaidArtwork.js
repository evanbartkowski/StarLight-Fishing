// Native Canvas mermaids share the game's ink, shading and saved appearance system.
// External asset tools remain available for authoring and explicit preview workflows.
export {
  mermaidPose,
  preloadMermaidAssets,
  isMermaidAssetReady,
  onMermaidAssetLoaded,
  setMermaidAssetImage,
} from './MermaidAssetRenderer.js';
export {
  registerMermaidAsset,
  getMermaidAssetConfig,
  MERMAID_ASSET_MANIFEST,
} from '../data/MermaidAssetManifest.js';

import {getMermaidDesign} from '../data/MermaidDesigns.js';
import {shape,oval,line,paint,wash,TAU} from './CreatureInk.js';

const gold='#ce9259', pearl='#fff4dc', rose='#b76673', violet='#49406e';
function beads(c,x,y,u,v,sag,count,r){
  for(let i=0;i<=count;i++){
    const k=i/count;
    oval(c,x+(u-x)*k,y+(v-y)*k+4*k*(1-k)*sag,r,r,pearl,gold,.14);
  }
}

function shell(c,x,y,r,shade,tilt){
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(r,r);
  paint(c,'M0 4Q-5 3 -5 -1Q-5 -4 -3 -4Q-2 -6 0 -5Q2 -6 3 -4Q6 -3 5 0Q5 3 0 4Z',
    wash(c,0,-5,1,4,pearl,shade,'#b19ae4','#65518c'),gold,.32);
  for(let i=-2;i<=2;i++)line(c,q=>{q.moveTo(0,3.6);q.quadraticCurveTo(i*2,0,i*1.84,-4.8+i*i*.4);},'#fff8eac9',.38);
  oval(c,-1,-2.6,.66,.68,'white');
  c.restore();
}

function portrait(c,d,hair,t){
  c.save();c.translate(107,16);c.rotate(-.285+.045*Math.sin(t*.88));
  const skin=wash(c,-6,-4,5,5,'#e59e97',d.skin,'#fff0de');
  paint(c,'M-9 -4C-8 -12 4 -13 6 -6Q7 -4 6 -1L7.6 1L6.8 1.7Q7.4 3 6.9 3.3C6.4 4.4 7.3 6 5.4 6.85C3.45 7.65 -1 6.6 -6 2.6L-10 0Z',skin,'#a86169',.25);
  oval(c,-1.6,1.5,2.35,1.05,'#ed768849');
  paint(c,'M4 -1L5.4 .7L4.2 .9M3.6 4.9Q5 5.4 5.9 4.4',null,'#cc7773',.22);
  paint(c,'M2.2 3.6Q4 2.7 4.5 3L6.7 2.9Q5.2 5 2.2 3.6Z','#c35466');
  oval(c,4.8,3.65,.7,.15,'#ffd6ce');
  const blink=1-.95*Math.pow(Math.max(0,Math.cos(t*1.4+2)),48);
  for(const far of [true,false]){
    c.save();c.translate(far?5.1:-.8,far?-.95:-.82);c.scale(far?.55:1,1);
    paint(c,'M-2.5 -2.4Q-.9 -3.8 1.6 -2.5',null,'#875364',.36);
    c.scale(1,blink);
    paint(c,'M-2.4 .3Q-.8 -2.4 1.9 0Q.2 1.8 -2.4 .3Z','white');
    oval(c,.48,-.12,1.06,1.21,wash(c,0,-1,0,1,'#271738',d.eye,'#d6c6ff'));
    oval(c,.56,-.4,.59,.8,'#221632');oval(c,.8,-.74,.34,.34,'white');
    paint(c,'M-3.2 -.6Q-2.4 0 -2 -.5Q.1 -2.6 2 .1Q0 -1.7 -2 .6Z','#381d38', '#341c30',.23);
    c.restore();
  }
  paint(c,'M-9 4Q-11 -4 -19 0L-8 3L-6 6Z','#eeadbd',pearl,.35);
  paint(c,'M-17 .1L-8 1L-10 3',null,'#b5799d',.28);
  const floss=wash(c,-12,-14,-5,2,'#625494',hair,'#f8ebff',hair,'#62508d');
  paint(c,'M0 -7C-3 -10 -1 -1 -9 -.5Q-4 1 -9 6Q-7 2 -15 3C-21 -8 -14 -20 0 -13Q11 -14 10 -4Q10 -1 13 -1Q8 1 6 -6Q3 -10 0 -7Z',floss,violet,.32);
  paint(c,'M-15 -6Q-9 -14 -2 -10Q-7 -10 -10 -5M0 -8Q4 -14 9 -6M-12 -1Q-5 -2 -3 -8',null,'#fff9f6b3',.5);
  beads(c,-1,-7,5,-6.8,.45,6,.42);
  oval(c,3,-6,.65,.94,'#7edfff',gold,.26);
  beads(c,-7,4,-7.8,7,0,3,.42);oval(c,-7.8,7.9,.95,1.25,pearl,gold,.3);
  paint(c,'M-12 -4Q-17 -12 -22 -10L-18 -6Q-24 -10 -28 -7Q-24 -7 -21 -3Q-19 -1 -12 -4Z',wash(c,-16,-11,-22,-2,d.fin,d.light,hair),'#fbfbff',.34);
  shell(c,-12,-7,1.04,'#ecb7e5',-.54);
  beads(c,-12,-4,-25,-2,3,10,.51);
  c.save();c.translate(-11,-4);c.rotate(.24);
  shape(c,q=>{for(let i=0;i<10;i++){const a=i*TAU/10-1.57,r=i%2?1.27:3.7;q.lineTo(Math.cos(a)*r,Math.sin(a)*r);}q.closePath();},'#ffdb85',gold,.35);
  c.restore();c.restore();
}

function hairLocks(c,d,hair,t){
  const silk=wash(c,51,10,49,46,'#544880',hair,'#fff2ff','#a1e6ff',hair,'#57497e');
  const reach={lagoon:.84,royal:.96,pearl:.78,moon:1.01,song:.91,chrono:1.06,roseveil:.99}[d.style]||.95;
  for(let i=0;i<5;i++){
    c.save();c.translate(102,11+i*2.8);
    c.rotate(.048*Math.sin(t*1.12+i*.74)-.035*i);
    c.scale(reach*[.9,1,.76,.92,.68][i],1);
    const f=7*Math.sin(t*1.14-i*1.34);
    shape(c,q=>{
      q.moveTo(0,-5);q.bezierCurveTo(-18,-17,-24,21,-43,10+f);
      q.bezierCurveTo(-65,-4+f,-89,3,-80,18+f);
      q.bezierCurveTo(-73,27+f,-68,17,-72,14+f);
      q.bezierCurveTo(-81,23,-75,-2+f,-55,16+f);
      q.bezierCurveTo(-31,40+f,-16,4,-1,10);q.closePath();
    },wash(c,0,-7,-4,26,'#69518b',hair,'#f8e8ff',hair,'#8575be','#493c75'),'#68558c',.38);
    line(c,q=>{q.moveTo(-4,0);q.bezierCurveTo(-24,-5,-26,25,-47,12+f);q.bezierCurveTo(-65,2+f,-79,6,-80,13+f);},i%2?'#9ef9ffb0':'#fff5fbaa',.72);
    line(c,q=>{q.moveTo(-14,10);q.bezierCurveTo(-37,42+f,-52,-5,-64,14+f);q.bezierCurveTo(-73,27+f,-63,26,-61,21+f);},'#cac3ff70',.28);
    c.restore();
  }
  paint(c,'M103 5C113 -1 119 10 117 17Q126 24 111 33Q118 22 108 20Z',silk);
}

function tailFan(c,d,t,tail){
  const wave=Math.sin(t*1.65),kick=Math.sin(t*1.65-.84);
  const gradient=wash(c,57,58,79,85,d.light,tail,'#403879','#231f51');
  // Joint at the caudal peduncle, followed by the two lobes with a delayed beat.
  c.save();c.translate(37,84+wave*5);c.rotate(kick*.21);
  for(const side of [-1,1]){
    c.save();c.rotate(side*.43+.12*Math.sin(t*1.65+side));c.scale(1,side*(d.style==='pearl'?.72:1));
    paint(c,'M2 0C-10 0 -27 -4 -34 15C-24 4 -8 31 -3 18Q1 15 -5 23C10 16 -6 5 2 0Z',
      wash(c,0,0,-5,22,'#514c9d',d.fin+'df','#a2f6ffdf','#fae6ffca',tail+'c0'),'#dad7ff',.48);
    for(let j=0;j<5;j++)line(c,q=>{q.moveTo(0,0);q.bezierCurveTo(-15+j*2,1,-19+j*3,6,-30+j*6,12+j*1.7);},'#fffdfa80',.48);
    c.restore();
  }
  c.restore();
  shape(c,q=>{
    q.moveTo(86,53);q.bezierCurveTo(68,48,67,86+wave*5,36,81+wave*5);
    q.lineTo(36,86+wave*5);q.bezierCurveTo(62,93+wave*5,76,80,92,62);q.closePath();
  },gradient,'#484475',.55);
  c.save();c.clip();
  // Offset scalloped rows follow the same swimming curve as the silhouette.
  for(let i=0;i<11;i++){
    const u=i/10,x=43+u*40,y=84-26*u*u+wave*5*(1-u);
    c.save();c.translate(x,y);c.rotate(-.94*u);
    const rows=2+Math.floor(u*4);
    for(let j=0;j<rows;j++){
      const v=(j-(rows-1)/2)*2.5+1.5;
      oval(c,(j%2)*1.3,v,2.5,1.65,(j+i)%4===0?'#fff1fcc9':j%2?'#a3ffff76':'#bab3ff96','#ffeeff87',.23);
    }
    c.restore();
  }
  c.restore();
  c.save();c.translate(82,54);c.rotate(wave*.12);
  paint(c,'M0 0Q-17 -9 -27 8Q-39 11 -39 19Q-28 12 -22 15L-26 21Q-13 19 0 0Z',wash(c,0,0,-24,16,d.fin+'cc','#b6fbffd1','#ffe5ffb3'),pearl,.4);
  paint(c,'M0 0Q-22 1 -34 15M0 0Q-15 5 -21 14',null,'#fff8ffaf',.5);
  c.restore();
}

export function drawMermaid(c,s,time=0,fish=null){
  if(s?.shape!=='mermaid')return false;
  const d=getMermaidDesign(s);
  const t=globalThis.__starlightSettings?.reducedMotion||fish?.options?.reducedMotion?0:time;
  const hair=fish?.hairColor||d.hairColors[0],tail=fish?.isShiny?fish.shinyColors?.[0]||d.tail:fish?.tailColor||d.tail;
  c.save();
  try{
    c.lineCap='round';c.lineJoin='round';
    c.translate(0,-1+Math.sin(t*.86));c.scale(.83,.73);c.rotate(.37+.026*Math.sin(t*.85));c.translate(-62,-60);
    hairLocks(c,d,hair,t);
    tailFan(c,d,t,tail);
    const skin=wash(c,92,34,108,50,'#db918a',d.skin,'#ffe9d6','#d68983');
    c.save();c.translate(109,31);c.rotate(.09*Math.cos(t*.93));c.translate(-109,-31);
    paint(c,'M106 30C117 27 112 43 113 54Q114 59 119 69L123 72L125 77L123 76L122 74L122 78L120 76L117 72Q104 59 106 49Z',wash(c,105,55,116,52,'#c07978','#ffc8b6',d.skin),rose,.35);
    paint(c,'M105 48Q108 52 114 49L117 59L112 57L109 60L104 56Z',wash(c,105,52,116,58,d.fin+'ab','#eccaffcb',d.light+'82'),pearl,.4);
    paint(c,'M118 70L123 74M117 71L120 75',null,rose,.26);c.restore();
    paint(c,'M102 18Q101 28 94 29C87 31 92 40 91 45Q90 50 80 53Q82 61 92 64C98 53 117 53 113 41Q112 36 113 31L107 28L108 21Z',skin,rose,.34);
    paint(c,'M90 47Q96 53 105 50Q100 51 94 57Q94 52 90 47Z','#b8636a44');
    c.save();c.translate(94,32);c.rotate(-.064*Math.sin(t*1.22));c.translate(-94,-32);
    paint(c,'M98 31Q94 25 87 33L71 41L53 49L42 51L35 54L42 53L37 57L40 57L46 54L43 57L48 56L54 52Q80 47 94 37Q98 35 98 31Z',wash(c,68,40,71,48,'#d78c88',d.skin,'#ffddc9','#cd797e'),rose,.32);
    paint(c,'M42 53L47 53L50 54M39 57L44 53',null,rose,.21);
    paint(c,'M88 32Q77 37 68 36L64 40Q66 39 69 42L71 46L76 43L79 47Q86 43 88 32Z',wash(c,78,35,82,44,d.fin+'af','#fcd6ffba','#cbfbffd9'),pearl,.4);
    beads(c,84,33,87,38,-.85,6,.46);beads(c,52,49,54,52,-.72,4,.5);c.restore();
    beads(c,99,28,110,29,4.5,11,.56);beads(c,98,29,100,42,1,8,.44);
    oval(c,106,34,.97,1.54,d.fin,gold,.25);
    shell(c,102.3,45,1.05,d.bodice,-.55);shell(c,111,45,.85,d.bodice,.45);
    oval(c,107.5,49,1.35,1.9,d.eye,gold,.45);
    beads(c,79,52,95,61,4,14,.6);beads(c,82,52,93,63,2,10,.45);
    shell(c,83,61,.72,d.bodice,.35);
    portrait(c,d,hair,t);
    for(let j=0;j<6;j++){
      const k=(t*.21+j*.29)%1;
      oval(c,38+j*6+Math.sin(j+t)*2,73-j*3-20*k,.44+j*.11,.5+j*.1,null,'rgba(209,253,255,'+Math.sin(k*Math.PI)*.72+')',.27);
    }
  }finally{c.restore();}
  return true;
}
