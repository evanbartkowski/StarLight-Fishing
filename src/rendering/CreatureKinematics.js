// Deterministic local anatomy. Rendering, not movement/collision, owns these poses.
const TAU=Math.PI*2;
const clock=(t,reduced)=>reduced?0:Number.isFinite(t)?t:0;
const point=(x,y,r=0)=>({x,y,r});
const MORPHS={
 frog:{back:-23,head:28,height:13,headWidth:14,tailLength:0,bulk:1.45,reach:1},
 moon:{back:-16,head:25,height:6,headWidth:7,tailLength:31,bulk:.8,reach:1.22},
 ember:{back:-12,head:29,height:9,headWidth:11,tailLength:29,bulk:1.12,reach:.85},
 giant_cave:{back:-20,head:31,height:8,headWidth:13,tailLength:24,bulk:1.42,reach:.8},
 axolotl:{back:-14,head:28,height:8,headWidth:11,tailLength:30,bulk:1,reach:1},
 salamander:{back:-17,head:27,height:6.8,headWidth:8,tailLength:30,bulk:.95,reach:1.05},
};
function digitsAt(palm,angle,count,length,width){
 const dx=Math.cos(angle),dy=Math.sin(angle),nx=-dy,ny=dx;
 return Array.from({length:count},(_,i)=>{
  const u=(i/(count-1)-.5),root=point(palm.x+nx*u*width,palm.y+ny*u*width),a=angle+u*1.3,len=length*(1-Math.abs(u)*.4);
  return{root,knuckle:point(root.x+Math.cos(a)*len*.57,root.y+Math.sin(a)*len*.57),tip:point(root.x+Math.cos(a+.16)*len,root.y+Math.sin(a+.16)*len)};
 });
}
export function amphibianRig(kind='salamander',time=0,reduced=false){
 const body=MORPHS[kind]||MORPHS[kind.includes('axolotl')?'axolotl':'salamander'],t=clock(time,reduced),frog=kind==='frog';
 const limbs=[];
 for(const far of [true,false])for(const hind of [true,false]){
  const swing=Math.sin(t*(frog?1.7:1.8)+(hind?0:Math.PI)+(far?Math.PI:0)),reach=body.reach,side=far?.66:1;
  const socket=point(hind?body.back*.64:body.head*.32,far?1:body.height*.4);
  const joint=point(socket.x+(hind?-9: -3)*reach+swing*1.3,(frog&&hind?9:12)*side);
  const wrist=point(joint.x+(hind?10:7)*reach+swing*1.1,(frog&&hind?17:18)*side);
  const palm=point(wrist.x+(frog&&hind?-12:hind?-1:3),(frog&&hind?21:20)*side);
  const digits=digitsAt(palm,frog&&hind?Math.PI-.2:hind?1.5:.45,frog?4:hind?5:4,(frog&&hind?10:4.8)*reach,(frog&&hind?7:4.2)*side);
  limbs.push({far,hind,socket,joint,wrist,palm,digits,webTips:frog?digits.map(d=>d.tip):[],upper:(hind?5.2:3.6)*body.bulk*side,lower:(hind?3.5:2.6)*body.bulk*side});
 }
 return{body,limbs,tailSwing:Math.sin(t*1.7-1)*3.2,breath:Math.sin(t*1.3)*.45};
}
export function eelRig(time=0,reduced=false,ribbon=false){
 const t=clock(time,reduced),points=[];
 for(let i=0;i<=24;i++){
  const u=i/24,amplitude=.12+Math.pow(u,1.65)*(ribbon?7.5:5.8);
  points.push(point(27-u*(ribbon?77:71),Math.sin(t*2.1-u*7.4)*amplitude,(1-Math.pow(u,1.35))*(ribbon?4.4:5.4)+.1));
 }
 return points;
}
export function rayRig(time=0,reduced=false){
 const t=clock(time,reduced);return{body:point(0,0),tailRoot:point(-13,0),wingLift:Math.sin(t*1.9)*4.5,tailTip:point(-49,Math.sin(t*.9-1.2)*3)};
}
export function seahorseSpiral(time=0,reduced=false){
 const t=clock(time,reduced),curl=Math.sin(t*.55)*.6,points=[point(-7,9,4.7),point(-9,13,4.6),point(-9.4,17.5,4.5)];
 for(let i=0;i<=40;i++){const u=i/40,a=Math.PI+u*TAU*1.13,r=13*(1-u)+.65;points.push(point(4+Math.cos(a)*r,22+Math.sin(a)*r+curl*u,(1-u)*4.3+.14));}
 return points;
}
export function jellyRig(time=0,reduced=false){
 const t=clock(time,reduced),contraction=.5+.5*Math.cos(t*1.8),radius=17.5-contraction*1.4,rimY=2+contraction*.9,rimDepth=3.1;
 const tentacles=Array.from({length:12},(_,i)=>{
  const a=i*TAU/12,root=point(Math.cos(a)*radius,rimY+Math.sin(a)*rimDepth),length=26+(i%4)*3.8;
  return[root,point(root.x+Math.sin(t*.85+i)*2,root.y+length*.35),point(root.x+Math.sin(t*.85+i-.8)*4,root.y+length*.7),point(root.x+Math.sin(t*.85+i-1.5)*6,root.y+length)];
 });
 const oralArms=Array.from({length:4},(_,i)=>{const x=-5+i*3.3;return[point(x,4),point(x+Math.sin(t*.65+i)*3,17),point(x+Math.sin(t*.65+i-.8)*5,29+(i%2)*3)];});
 return{radius,rimY,rimDepth,crownY:-20-contraction*1.7,tentacles,oralArms};
}
