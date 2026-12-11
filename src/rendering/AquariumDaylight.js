const TAU=Math.PI*2;
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
const stops=[
 {at:0,water:[14,24,61],light:[151,177,245]},
 {at:.23,water:[93,106,141],light:[244,193,154]},
 {at:.5,water:[40,133,154],light:[211,245,224]},
 {at:.75,water:[111,69,113],light:[249,173,119]},
 {at:1,water:[14,24,61],light:[151,177,245]},
];
export function aquariumDaylight(ms){
 const phase=(((Number.isFinite(ms)?ms:0)%720000)+720000)%720000/720000;
 const i=Math.max(0,stops.findIndex(s=>s.at>phase)-1),a=stops[i],b=stops[i+1],f=ease((phase-a.at)/(b.at-a.at));
 const blend=key=>a[key].map((v,j)=>v+(b[key][j]-v)*f);
 return{phase,night:ease((Math.cos(phase*TAU)+.15)/1.05),water:blend('water'),light:blend('light'),sunset:Math.max(0,1-Math.abs(phase-.75)/.18)};
}
export function paintAquariumDaylight(c,w,h,t,cycle,{foreground=false,reduced=false}={}){
 const time=reduced?0:t,color=cycle.light.map(Math.round).join(','),water=cycle.water.map(Math.round).join(',');c.save();
 if(!foreground){
  const tint=c.createLinearGradient(0,0,0,h);tint.addColorStop(0,`rgba(${water},${.23+cycle.night*.39+cycle.sunset*.1})`);tint.addColorStop(.65,`rgba(${water},${.12+cycle.night*.42})`);tint.addColorStop(1,`rgba(9,19,45,${.05+cycle.night*.43})`);c.fillStyle=tint;c.fillRect(0,0,w,h);
  c.globalCompositeOperation='screen';
  for(let i=0;i<5;i++){const x=w*(.02+i*.25)+Math.sin(time*.055+i)*w*.025,spread=w*(.1+i%2*.07),g=c.createLinearGradient(x,0,x+spread,h);g.addColorStop(0,`rgba(${color},${.075-cycle.night*.04+cycle.sunset*.025})`);g.addColorStop(1,`rgba(${color},0)`);c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+w*.018,0);c.lineTo(x+spread*1.7,h);c.lineTo(x+spread*.6,h);c.fill();}
 }else{
  c.globalCompositeOperation='screen';
  for(let i=0;i<28;i++){const x=((i*.61803%1)*w+Math.sin(time*.09+i)*15+w)%w,y=h*(.22+(i*.38197%1)*.64)+Math.sin(time*.2+i)*7,pulse=.3+.7*Math.sin(time*.45+i*2)**2;c.globalAlpha=(.025+cycle.night*.18)*pulse;c.fillStyle=i%3?'#9fe9df':'#e4c4fb';c.beginPath();c.arc(x,y,.9+(i%3)*.5,0,TAU);c.fill();}
  c.globalAlpha=1;const rim=c.createLinearGradient(0,h*.14,0,h*.24);rim.addColorStop(0,`rgba(${color},${.045+cycle.sunset*.04})`);rim.addColorStop(1,`rgba(${color},0)`);c.fillStyle=rim;c.fillRect(0,h*.14,w,h*.1);
 }c.restore();
}
