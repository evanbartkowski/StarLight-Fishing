import {oval,linear,TAU} from './CreatureInk.js';

// Static outlines are shared across the world, catch illustrations and field guide.
const outlines = new Map();
export function drawAberrationFish(c,fish,time) {
  if (!fish.isAberration) return false;
  const t=globalThis.__starlightSettings?.reducedMotion ? 0 : time || 0;
  const {primaryColor:ink,secondaryColor:light,finColor:bone,aberrationStyle:form}=fish;
  const dark='#09091e', wave=Math.sin(t*1.6);
  const glaze=linear(c,0,-15,0,11,light,ink);
  const path=(d,fill=glaze,edge=light,width=.65)=>{
    if(!outlines.has(d)) outlines.set(d,new Path2D(d));
    const p=outlines.get(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);
  };
  const eye=(x,y,r,phase=0)=>{
    c.save();c.translate(x,y);c.scale(1,1-.92*Math.pow(Math.max(0,Math.cos(t*2+phase)),60));
    oval(c,0,0,r,r,dark,bone,.8);
    oval(c,.22*r*Math.sin(t*3+phase),0,r*.46,r*.77,light);
    oval(c,0,0,r*.14,r*.62,dark);oval(c,r*.33,-r*.42,r*.2,r*.2,'white');
    c.restore();
  };
  const tendril=(x,y,length,phase,width)=>{
    c.save();c.translate(x,y);
    for(let k=0;k<12;k++){
      c.rotate(.19*Math.sin(phase+t*2.3-k*.55));
      const r=width*(1-k/13);
      oval(c,0,0,length/16+r*.55,r,ink,light,.35);
      if(k%3===1) oval(c,0,r*.56,r*.28,r*.28,bone);
      c.translate(-length/12,0);
    }
    c.restore();
  };
  c.save();c.lineJoin='round';c.lineCap='round';
  switch(form){
    case 'tentacle':
      for(let i=-3;i<=3;i++){
        c.save();c.rotate(i*.26);tendril(-4,i*2,32-Math.abs(i)*3,i*1.7,3.8);
        eye(-10,i*2,2,i);c.restore();
      }
      oval(c,6,0,15,16+wave,glaze,bone);
      c.translate(10,0);c.rotate(-t*.48);
      oval(c,0,0,11,11,dark,light);
      for(let i=0;i<14;i++){c.rotate(TAU/14);path('M-2 -11L1 -5Q1 -9 2 -11Z',bone,ink);}
      oval(c,0,0,3+wave,3+wave,ink);
      break;
    case 'ribbon':
      for(const side of [-1,1]){
        c.save();c.translate(17,0);c.scale(1,side);
        for(let i=0;i<28;i++){
          const y=k=>Math.sin(k*.32-t*1.9)*Math.min(k*1.7,10);
          c.save();c.translate(-2*i,y(i));c.rotate(Math.atan((y(i)-y(i+1))/2));
          oval(c,0,0,2.6,4-i*.117,side>0?ink:dark,side>0?light:bone,.6);
          if(i%5===2) oval(c,0,0,1,1,'white');
          c.restore();
        }
        c.restore();
      }
      path('M10 -3Q21 -14 31 1L19 0L26 6Q13 10 10 -3Z');eye(20,-3,3,1);
      break;
    case 'ray':
      tendril(-7,0,34,0,1.8);
      for(const side of [-1,1])for(let i=0;i<5;i++){
        c.save();c.translate(14-i*5,side*2);
        c.scale(1,side*(.72+.24*Math.sin(t*1.65-i*.46+side*.3)));
        c.rotate((i-1)*.23);
        path('M-3 0L-6 19L0 29L4 10L3 0Z',i%2?ink:glaze,bone);
        path('M-5 19L3 10L0 26Z',light,light);
        c.restore();
      }
      path('M-15 0L10 -6L24 0L10 6Z',dark);eye(12,0,4,2);
      break;
    case 'veil':
      c.globalAlpha=.68+.2*wave;
      for(let i=-2;i<=2;i++){
        c.save();c.rotate(i*.28+wave*.09);
        path('M-4 0Q-19 -11 -34 -2Q-20 1 -32 7Z',ink+'80',light);
        c.restore();
      }
      path('M-17 0L-6 -16L1 -10Q15 -12 23 0Q8 16 -6 10L-13 15Z',dark);
      path('M-13 0L-5 -5L2 5L10 -2M-5 -5L7 -7',null,bone);
      for(const [x,y] of [[-13,0],[-5,-5],[2,5],[7,-7]])oval(c,x,y,1.6+.5*wave,1.6+.5*wave,'white');
      eye(13,-2,3,3);
      break;
    case 'orb':
      path('M-13 0L-32 -11L-27 0L-32 11Z');
      c.scale(1+.07*wave,1+.11*wave);
      oval(c,0,0,19,18,dark,bone);
      for(let i=0;i<11;i++){
        c.rotate(TAU/11);
        path('M-3 -17Q2 -19 1 -24L4 -17Q-3 -13 1 -8Z',glaze,bone);
      }
      oval(c,0,0,8,8,'#03020a',light,1.5);
      c.rotate(t*.43);oval(c,0,0,25,5,null,light,.85);oval(c,24,1,2,2,bone);
      break;
    case 'lantern':
      tendril(-9,0,24,1,5);
      path('M-17 0Q-5 -25 23 -9L8 -3Q0 7 26 3Q15 25 -17 0Z',glaze,bone);
      path('M7 -3L11 1L12 -5L16 0L18 -8M10 6L14 1L16 6L20 -1L21 5',bone,bone);
      eye(1,-8,5,2);
      c.translate(3,-12);c.rotate(wave*.18);
      path('M0 0Q15 -25 24 -4',null,light,1.6);
      oval(c,24,-3,8,8,bone+'36');oval(c,24,-3,3+wave,3+wave,bone,'white');
      break;
    case 'clock':
      c.rotate(.11*Math.tanh(7*Math.sin(t*3)));
      path('M-10 0L-29 -15L-23 0L-35 10Z');
      oval(c,0,0,15,15,dark,light);
      c.save();c.rotate(-Math.floor(t*2)*TAU/12);
      for(let i=0;i<12;i++){c.rotate(TAU/12);path('M-2 -12V-18H2V-12L0 -9Z',glaze,bone);}
      path('M0 -12V0L8 4',null,bone,1.6);c.restore();
      eye(0,0,4,1);
      for(const d of [-1,1]){
        c.save();c.scale(1,d);c.rotate(.19*Math.sin(t*3));
        path('M7 12Q21 17 34 1L24 7L23 3L19 9L17 5L13 10Z',bone,ink);c.restore();
      }
      break;
    default:
      path('M-18 0L-39 -14L-32 0L-36 9Z');
      path('M-25 0Q-6 -12 14 -7L36 2L22 4L17 9Q-7 10 -25 0Z',dark);
      for(let i=0;i<7;i++){
        c.save();c.translate(12-i*5,Math.sin(i*.86-t*2)*2);c.scale(1,1-i*.08);
        path('M0 -9Q-6 0 1 8Q-3 0 3 -9Z',bone,bone);
        c.translate(0,-3+Math.sin(i+t)*2);path('M-6 -9L-3 -14L3 -7Z');c.restore();
      }
      path('M10 -7L18 -8L36 2L11 0Z');eye(18,-3,3,2);
      tendril(23,5,15,3,1);
  }
  c.restore();return true;
}
