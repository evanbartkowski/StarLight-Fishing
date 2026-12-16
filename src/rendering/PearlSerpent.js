import {paint,oval,line,shape,wash,linear} from './CreatureInk.js';

const ink='#334377',pearl='#fffefa',gold='#ffe6a0',aqua='#98fbff';
// A wave travels from neck to tail. The lower amplitude at the head
// allows the face to lead while the tail follows a much wider arc.
function spine(u,t){
 const phase=u*11.6+t*1.66;
 return {x:-43+78*u,y:3+Math.sin(phase)*(9.5-7*u)-12*u**9,
  angle:Math.atan2(Math.cos(phase)*11.6*(9.5-7*u)-7*Math.sin(phase)-108*u**8,78),
  radius:.42+3*Math.sin(u*2.15)**.75};
}
function sparkle(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 paint(c,'M0 -1.7 Q.1 -.2 1 0 Q.1 .2 0 1.7 Q-.1 .2 -1 0 Q-.1 -.2 0 -1.7',pearl);
 c.restore();
}
export function drawPearlSerpent(c,t){
 const points=Array.from({length:64},(_,i)=>spine(i/63,t));
 const tail=points[0];
 c.save();c.translate(tail.x,tail.y);c.rotate(tail.angle*.67);
 paint(c,'M1 0 Q-2 -1 -7 -6 Q-8 -2 -5 0 Q-9 1 -10 5 Q-3 5 1 0 Z',wash(c,-9,0,0,0,'#87dbf3aa','#d3aef6',pearl),aqua,.45);
 paint(c,'M0 0 Q-5 1 -9 4 M0 0 L-6 -4',null,pearl,.5);c.restore();
 const edge=(p,offset)=>[p.x-Math.sin(p.angle)*p.radius*offset,p.y+Math.cos(p.angle)*p.radius*offset];
 for(let i=6;i<61;i+=3){
  const p=points[i];c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.scale(p.radius*.3,p.radius*.3);
  paint(c,'M2 -2 Q-1 -5 -5 -6 L-4 -4 L-7 -5 Q-5 -3 -4 0 Z',i%2?'#a8f5fbcc':'#d5bcffdd',pearl,.35);c.restore();
 }
 shape(c,path=>{
  path.moveTo(...edge(tail,-1));
  for(const p of points)path.lineTo(...edge(p,-1));
  for(let i=points.length-1;i>=0;i--)path.lineTo(...edge(points[i],1));
  path.closePath();
 },'#e8f0ff',ink,.62);
 // Continuous nacre bands, followed by overlapping scallops aligned
 // with the tangent of each section of the spine.
 for(const [d,color,width] of [[.79,'#929bd5',.32],[.51,'#bcdafa',.27],[-.62,'#a9f7fd',.35],[-.31,pearl,.45]]){
  shape(c,path=>{
   path.moveTo(...edge(tail,d-width/2));
   for(const p of points)path.lineTo(...edge(p,d-width/2));
   for(let i=63;i>=0;i--)path.lineTo(...edge(points[i],d+width/2));
   path.closePath();
  },color);
 }
 for(let i=6;i<63;i+=2){
  const p=points[i],glint=Math.cos(i*.49+t*2.1);
  c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.scale(.94,p.radius/3);
  paint(c,'M1 -2.8 Q-2 -2.1 .1 -1 M1 -1 Q-1.8 0 1 1 M.1 1 Q-2 2.1 1 2.7',null,'#778ec8aa',.34);
  paint(c,'M1 -1 Q-1.4 0 1 1 Q2 0 1 -1Z',glint>.5?pearl:glint<-.5?'#d8c6f288':'#93edff88');
  if(glint>.82)sparkle(c,.4,-2,.95);
  c.restore();
 }
 const head=points.at(-1);
 c.save();c.translate(head.x,head.y);c.rotate(-.2+.065*Math.sin(t*1.66));
 for(const side of [-1,1]){
  c.save();c.scale(1,side);c.rotate(Math.sin(t*1.5+side)*.09);
  paint(c,'M2 0 Q-5 -5 -13 -5 L-9 -2 L-15 -2 Q-9 3 -1 3 Z',wash(c,-14,0,0,0,'#a57dda99','#7cdce8',pearl),aqua,.38);
  paint(c,'M0 0 L-10 -4 M0 1 L-12 -1',null,pearl,.38);c.restore();
 }
 paint(c,'M-1 -3 Q-9 -8 -10 -14 Q-7 -11 -4 -10 L-4 -14 Q-2 -9 3 -5 Z',linear(c,-7,-14,-5,-3,pearl,'#d49351'),gold,.4);
 paint(c,'M-4 1 Q-6 -6 1 -6 L6 -4 L10 -3 Q14 -2 12 1 Q10 4 3 4 Q-2 5 -4 1Z',wash(c,0,-6,0,5,'#9aeafc',pearl,'#f8f6ff','#afa7e4'),ink,.58);
 paint(c,'M-2 -3 Q1 -4 6 -2 Q1 2 -2 -3 Z',ink);
 oval(c,2,-2,1,1.25,'#20a8b5');oval(c,2,-2,.43,1,ink);oval(c,2.4,-2.5,.45,.45,pearl);
 paint(c,'M-4 -6 Q2 -3 6 -3 L2 -5 L-3 -8 Z',gold,ink,.27);
 paint(c,'M3 1 Q7 3 12 1 M10 -1 L11 -1.5',null,ink,.48);
 oval(c,4,-5.8,1.4,1.4,aqua,gold,.5);sparkle(c,4,-6.3,1.3);
 for(const side of [-1,1])line(c,p=>{
  p.moveTo(10,1);p.bezierCurveTo(15,7,2,6,-2,8+side);
  p.quadraticCurveTo(-8,12+side*2,-17,8+Math.sin(t*2+side)*3);
 },side<0?gold:pearl,.48);
 c.restore();
}
