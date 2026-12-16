import {paint, oval, wash} from './CreatureInk.js';

const swarm = [[-12,-5,.46,-.38],[-13,5,.37,.42],[1,-7,.32,.25],[11,5,.34,-.46],[1,1,.69,-.1]];
export function drawCopepodSwarm(c,t){
  c.lineCap='round';
  for(const [x,y,size,angle] of swarm){
    const phase=t*1.9+x, kick=Math.sin(phase);
    c.save();
    c.translate(x+1.6*kick,y+1.35*Math.cos(phase*.74+y));
    c.rotate(angle+.22*Math.sin(phase*.77));
    c.scale(size,size);
    const shell=wash(c,0,-5,0,5,'#f6fffa','#86edec','#3988a5','#c7f9e6');
    paint(c,'M-4 -2L-12 -1L-17 -4L-14 0L-18 4L-11 1L-4 2Z',shell,'#abf5ff',.65);
    paint(c,'M-9 0Q-2 -7 6 -5C13 -4 13 4 6 5Q-2 6 -9 0Z',shell,'#eefff9',.72);
    paint(c,'M-11 -1L-11 1M-8 -2L-8 2M-5 -3Q-3 0 -5 3M-2 -4Q0 0 -2 4M2 -5Q4 0 2 5',null,'#184165',.75);
    oval(c,7,-1,2.15,2.15,'#8c203a','#fff1ae',.7);
    oval(c,7.5,-1.6,.79,.79,'#fff');
    for(const sign of [-1,1]){
      c.save(); c.scale(1,sign);c.translate(6,3);c.rotate(.33*kick);
      paint(c,'M0 0Q6 4 10 3L15 7M10 3L16 4M-5 1Q-6 5 -12 5M-8 0L-11 3L-15 3',null,'#d5fffa',1);
      c.restore();
    }
    c.restore();
  }
}

export function drawDrownedOak(c,r,time,variant){
  c.scale(r/50,r/50);
  c.rotate(-.19+.048*Math.sin(time*.79+variant));
  if(variant%3===1){
    c.scale(-1,.93);
    paint(c,'M-9 6L-18 27L-31 32L-22 32L-26 39L-10 29L1 9Z','#483426','#2f241c',2);
  }else if(variant%3===2){
    paint(c,'M1 -7L-5 -31L-2 -36L4 -24L13 -29L6 -20L10 -8Z','#68492d','#302519',1.6);
    paint(c,'M-15 9L-38 29L-25 24L-28 34L-10 21L-2 7Z','#382d24','#261d18',2);
    oval(c,-12,18,4,2,'#79834a');
  }
  const wood=wash(c,0,-18,0,17,'#96a16c','#a06a3e','#6a422e','#412e24','#192f2f');
  paint(c,'M-22 -8L-23 -19L-33 -29L-31 -33L-21 -26L-19 -40L-15 -38L-16 -23L-8 -10M17 1L24 22L39 29L35 33L23 30L20 36L16 24L5 10',wood,'#2c2823',1.6);
  paint(c,'M-42 -11L-28 -16L-7 -14L9 -17L35 -14L48 -7L36 -6L50 -1L43 2L48 8L32 7L42 15L22 13L4 17L-15 14L-42 13Z',wood,'#282b25',1.7);
  paint(c,'M-30 -9Q-18 -14 -4 -9L12 -13L32 -11M-28 -5L-9 -6L2 -4Q20 -12 40 -5M-30 5L-13 4Q-1 11 14 5L36 5M-30 11Q-20 8 -4 12L11 10L33 12M-17 -15L-20 -22L-28 -29',null,'#352119',1.7);
  paint(c,'M-33 -8Q-17 -12 -4 -8L12 -11M-26 7L-12 6Q3 12 11 7M13 -5L34 -7L43 -4M-7 -2L-18 0L-28 -1',null,'#efc28299',1.1);
  oval(c,-38,0,10,14,'#be8b55','#3c2922',2);
  for(let n=1;n<=4;n++)oval(c,-37-n*.4,1,n*1.88,n*2.9,null,'#724127',.9);
  paint(c,'M-46 -6L-40 -2L-42 0L-37 1M-38 5L-36 11L-32 13',null,'#39251d',1.5);
  oval(c,1,0,7,4,'#5b3422','#c68b4e',1);
  oval(c,2,-.25,4,2.4,'#221c18');
  paint(c,'M12 -5L19 -20L31 -24L32 -21L24 -17L26 -13L21 -15L19 -6Z','#715038','#3c3021',1.3);
  for(const x of [-31,-25,-20,-8,9,23,28]){
    const y=-13+2*Math.sin(x);
    oval(c,x,y,5.5,3.1,'#46643b');
    oval(c,x-2,y-2,2.8,1.9,'#849756');
    c.strokeStyle='#69914c';c.lineWidth=1.7;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4,y+6,x+4*Math.sin(time+x),y+10+5*Math.cos(x));c.stroke();
  }
  for(const x of [-29,-25,-22,12,16,19,28]){
    const y=6+3*Math.sin(x);
    oval(c,x,y,2.45,2.2,'#d8c5a0','#443527',.7);
    oval(c,x+.35,y-.4,1.15,1.05,'#665d45');
  }
}
