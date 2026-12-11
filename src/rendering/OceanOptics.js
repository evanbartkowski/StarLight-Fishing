import {getRealmDepthZones} from '../data/RealmDepths.js';
import {waterLight} from './WaterLight.js';
import {creatureAppearance,lureIntensity} from './CreatureRadiance.js';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const palettes={1:['#9aeee0','#155263','#effde5','#e9c98c'],2:['#98eddf','#163c53','#d3fbf3','#baa5ee'],3:['#b9c9f2','#263756','#e4e2ff','#cab7eb'],4:['#9fddcb','#193e49','#ddf8df','#e1c187'],5:['#cbd1ee','#303b62','#f4edff','#e7d1a5'],6:['#f0a085','#58222b','#ffdfb4','#efb568'],7:['#b6b6ee','#242044','#e6d9ff','#d3bddf']};
export function opticalState({timer=60,cycleDuration=600,weather='CLEAR',event=null}={}){
 const phase=((timer/cycleDuration)%1+1)%1;
 const night=clamp(-Math.cos((phase-.37)*TAU)/.8);
 const dawn=Math.exp(-Math.pow((phase-.1)/.08,2)),dusk=Math.exp(-Math.pow((phase-.675)/.09,2));
 return{night,warm:clamp(dawn+dusk),storm:event==='abyssal_storm'||weather==='STORM'?1:weather==='RAIN'?.48:0,blood:event==='blood_moon'?1:0,aurora:event==='aurora_borealis'?1:0};
}
export function depthOptics(depth,realm=1){
 const d=Math.max(0,Number.isFinite(depth)?depth:0),zones=getRealmDepthZones(realm),pressure=clamp(d/2800),trench=clamp((d-zones[1].minDepth)/Math.max(1,zones[3].minDepth-zones[1].minDepth));
 return{pressure,trench,visibility:clamp(1-trench*.66,.2,1),warm:clamp(1-d/240)};
}
export function surfaceChop(x,t,storm=0){
 return Math.sin(x*.015+t*2.2)*5+Math.sin(x*.035-t*1.5)*3+Math.sin(x*.008+t*.8)*4+storm*(Math.sin(x*.062+t*3.2)*6+Math.sin(x*.027-t*4.1)*5);
}
function contour(c,w,y,t,wave,offset=0){c.beginPath();for(let x=0;x<=w+12;x+=12){const yy=y+wave(x,t)+offset;x?c.lineTo(x,yy):c.moveTo(x,yy);}}

export class OceanOptics{
 constructor(){this.state=opticalState();this.time=0;this.bursts=[];this.previous=null;this.realm=0;this.storm=0;}
 get dramaticWater(){return this.state.storm>=.75;}
 update(world,dt,hook,cycle){
  const step=clamp(dt/1000,0,.05),event=cycle.getGlobalEvent?.();this.time+=step;
  this.state=opticalState({timer:cycle.timer,cycleDuration:cycle.cycleDuration,weather:cycle.weather,event:event?.active?event.id:null});this.storm+=(this.state.storm-this.storm)*Math.min(1,step*1.8);
  for(let i=this.bursts.length-1;i>=0;i--){this.bursts[i].age+=step;if(this.bursts[i].age>1.9)this.bursts.splice(i,1);}
  if(this.realm!==world.currentSeaId){this.realm=world.currentSeaId;this.previous=null;this.bursts.length=0;}
  if(!this.dramaticWater){this.bursts.length=0;this.previous=hook?{y:hook.y}:null;return;}
  if(!hook)return;
  const previous=this.previous,y=hook.y,surface=world.surfaceY;
  if(previous&&Math.abs(y-previous.y)<160&&((previous.y<surface&&y>=surface&&['CASTING','DESCENDING'].includes(hook.state))||(previous.y>surface&&y<=surface&&['REELING','SURFACED'].includes(hook.state)))){
   if(this.bursts.length>=6)this.bursts.shift();this.bursts.push({x:hook.x,age:0,energy:clamp(Math.abs(hook.vy||180)/450,.3,1)});
  }
  this.previous={y};
 }
 drawSurface(c,world,cameraY){
  const y=world.surfaceY-cameraY,w=world.worldWidth,t=globalThis.__starlightSettings?.reducedMotion?0:world.waveTimer,s=this.state,[light,deep,foam,gold]=palettes[world.currentSeaId]||palettes[1],wave=(x,time)=>world.getWaveHeight(x,time),thickness=15+this.storm*8;
  c.save();
  // A dark submerged lip and a translucent, sky-lit upper layer have separate contours.
  const g=c.createLinearGradient(0,y-6,0,y+thickness+15);g.addColorStop(0,s.blood?'#eb8390':light);g.addColorStop(.22,s.night>.6?light+'a0':light+'d0');g.addColorStop(.55,deep+'d0');g.addColorStop(1,deep+'00');
  contour(c,w,y,t,wave,0);for(let x=w+12;x>=0;x-=12)c.lineTo(x,y+wave(x,t)*.65+thickness);c.closePath();c.fillStyle=g;c.fill();
  contour(c,w,y,t,wave,thickness*.7);c.strokeStyle=deep+'9c';c.lineWidth=3.5;c.stroke();
  contour(c,w,y,t,wave,-.6);c.strokeStyle=s.blood?'#ffc5c8':foam;c.lineWidth=1.9+this.storm;c.stroke();
  contour(c,w,y,t,wave,2.8);c.strokeStyle=light+'77';c.lineWidth=.8;c.stroke();
  const reflected=s.blood?'#ec637b':s.warm>.2?gold:light;
  for(let i=0;i<15;i++){const spread=12+i*4,x=w*.2+Math.sin(t*.5+i*.6)*spread*.35,yy=y+12+i*3.7;c.globalAlpha=(1-i/16)*(.15+s.warm*.17);c.strokeStyle=reflected;c.lineWidth=i%4===0?1.8:.8;c.beginPath();c.moveTo(x-spread,yy);c.quadraticCurveTo(x,yy+Math.sin(t+i)*1.5,x+spread,yy);c.stroke();}c.globalAlpha=1;
  const b=world.boat;if(b){
   const hw=b.opticHalfWidth||b.width*(.5+(b.vesselLevel||0)*.045),bx=b.x;
   c.fillStyle='#081a2b';c.globalAlpha=.19+s.night*.1;c.beginPath();c.ellipse(bx,y+12,hw*.98,8+this.storm*2,0,0,TAU);c.fill();c.globalAlpha=1;
   for(const side of[-1,1])for(let i=0;i<4;i++){const p=(t*.14+i/4)%1,xx=bx+side*(hw*.75+p*50),yy=y+5+p*25;c.globalAlpha=(1-p)*(.15+this.storm*.1);c.strokeStyle=foam;c.lineWidth=1.1;c.beginPath();c.moveTo(bx+side*hw*.75,y+4);c.quadraticCurveTo(xx,yy+7,xx+side*(24+p*15),yy+2);c.stroke();}
   for(let i=0;i<14;i++){const side=i%2?1:-1,p=(t*.28+i*.13)%1,xx=bx+side*(hw*(.8+p*.25));c.globalAlpha=(1-p)*.55;c.fillStyle=foam;c.beginPath();c.ellipse(xx,y+wave(xx,t)*.55+3+p*10,1.2+p*2,.6+p*.5,0,0,TAU);c.fill();}
   c.globalAlpha=1;if(s.night>.2){waterLight(c,bx-hw*.65,y+17,27,gold,s.night*.21,.3);waterLight(c,bx+hw*.65,y+17,27,gold,s.night*.21,.3);}
  }
  for(const burst of this.bursts){const p=burst.age/1.9,spread=10+p*62;c.globalAlpha=(1-p)*.65;c.strokeStyle=foam;c.lineWidth=1.3;c.beginPath();c.ellipse(burst.x,y+3,spread,2+p*7,0,0,TAU);c.stroke();for(let i=0;i<7;i++){const a=i*2.4,xx=burst.x+Math.cos(a)*spread*.6,yy=y-Math.sin(Math.min(1,p*2)*Math.PI)*18*burst.energy+i%2*2;c.fillStyle=foam;c.beginPath();c.ellipse(xx,yy,1.2,2*(1-p)+.5,a,0,TAU);c.fill();}}
  c.restore();
 }
 drawDepthLight(c,world,cameraY,h){
  const top=Math.max(0,world.surfaceY-cameraY),w=world.worldWidth;if(top>=h)return;
  const s=this.state,t=globalThis.__starlightSettings?.reducedMotion?0:this.time,[light,deep,,gold]=palettes[world.currentSeaId]||palettes[1],depth=Math.max(0,(cameraY-world.surfaceY)/world.pixelsPerMeter),d=depthOptics(depth,world.currentSeaId);
  c.save();c.beginPath();c.rect(0,top,w,h-top);c.clip();
  c.fillStyle='#030918';c.globalAlpha=s.night*(.15+d.pressure*.13);c.fillRect(0,top,w,h-top);c.globalAlpha=1;
  const surface=world.surfaceY-cameraY;
  if(surface>-260){const wash=c.createLinearGradient(0,surface,0,surface+260);wash.addColorStop(0,s.blood?'#c9445d66':s.warm>.15?gold+'35':light+'18');wash.addColorStop(1,deep+'00');c.fillStyle=wash;c.fillRect(0,top,w,Math.max(0,Math.min(h-top,surface+260-top)));}
  if(s.storm>.1){c.globalAlpha=.08+s.storm*.05;c.strokeStyle=light;c.lineWidth=1;for(let i=0;i<6;i++){const yy=top+((i*113+t*21)%(h-top+100));c.beginPath();c.moveTo(-20,yy);c.bezierCurveTo(w*.3,yy-15,w*.65,yy+22,w+20,yy-8);c.stroke();}c.globalAlpha=1;}
  if(s.aurora){for(let i=0;i<3;i++){c.fillStyle=['#9ae8ce15','#c2a7ef16','#92d4ec14'][i];c.beginPath();const x=w*(.15+i*.33)+Math.sin(t*.2+i)*25;c.moveTo(x,top);c.bezierCurveTo(x-35,h*.35,x+45,h*.7,x+15,h);c.lineTo(x+90,h);c.bezierCurveTo(x+60,h*.7,x+30,h*.3,x+55,top);c.fill();}}
  // Distant silhouettes belong to a depth band, well behind catchable creatures.
  if(d.trench>.3){c.globalAlpha=.035+d.pressure*.035;c.fillStyle='#020715';for(let i=0;i<2;i++){const x=w*(.26+i*.5)+Math.sin(t*.045+i)*26,yy=h*(.3+i*.44);c.beginPath();c.moveTo(x-90,yy);c.bezierCurveTo(x-40,yy-24,x+62,yy-20,x+95,yy);c.quadraticCurveTo(x+113,yy-17,x+131,yy-7);c.lineTo(x+121,yy+5);c.quadraticCurveTo(x+63,yy+25,x-90,yy);c.fill();}}c.restore();
 }
 drawCreatures(c,world,cameraY,h){
  const lights=[],s=this.state;let used=0;
  // Scanning stops at a small visible budget; every glow stamp is cached.
  for(const fish of world.entities.fish){const y=fish.y-cameraY;if(y< -110||y>h+110)continue;const p=creatureAppearance(fish);if(!p.emission)continue;
   const reduced=!!globalThis.__starlightSettings?.reducedMotion,pulse=p.angler?lureIntensity(fish.auraTime||0,fish._radiancePhase||0,reduced):reduced?.8:.8+Math.sin((fish.auraTime||0)*.45)*.12;
   const r=Math.min(125,50+fish.scale*26),alpha=(.14+s.night*.18)*pulse;waterLight(c,fish.x,y,r,p.emission,alpha);lights.push({x:fish.x,y:fish.y,r,color:p.emission,alpha});if(++used>=8)break;
  }
  // A light on nearby rock/enemy edges keeps creatures attached to their environment.
  let edges=0;for(const hazard of world.entities.hazards){if(edges>=6)break;const y=hazard.y-cameraY;if(y< -90||y>h+90)continue;for(const light of lights){const dist=Math.hypot(light.x-hazard.x,light.y-hazard.y);if(dist>light.r+(hazard.radius||20))continue;const a=(1-clamp(dist/(light.r+(hazard.radius||20))))*light.alpha;c.save();c.globalAlpha=a;c.strokeStyle=light.color;c.lineWidth=3;c.beginPath();c.arc(hazard.x,y,(hazard.radius||20)*.94,Math.atan2(light.y-hazard.y,light.x-hazard.x)-1,Math.atan2(light.y-hazard.y,light.x-hazard.x)+1);c.stroke();c.restore();edges++;break;}}
 }
 drawThermoclines(c,world,cameraY,h){
  if(!this.dramaticWater)return;
  const w=world.worldWidth,t=globalThis.__starlightSettings?.reducedMotion?0:this.time,palette=palettes[world.currentSeaId]||palettes[1];c.save();
  const pressure=depthOptics(Math.max(0,(cameraY-world.surfaceY)/world.pixelsPerMeter),world.currentSeaId).pressure;
  if(pressure>.35){c.strokeStyle=palette[0];c.lineWidth=1;for(const side of[-1,1])for(let j=0;j<2;j++){c.globalAlpha=(pressure-.35)*(.07-j*.02);c.beginPath();for(let y=0;y<=h+24;y+=24){const x=(side<0?w*.025:w*.975)+side*j*8+Math.sin(y*.014+t*.25+j)*pressure*4;y?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}}
  for(const zone of getRealmDepthZones(world.currentSeaId).slice(1)){
   const y=world.surfaceY+zone.minDepth*world.pixelsPerMeter-cameraY;if(y< -75||y>h+75)continue;
   const veil=c.createLinearGradient(0,y-35,0,y+50);veil.addColorStop(0,palette[0]+'00');veil.addColorStop(.45,palette[0]+'17');veil.addColorStop(.62,palette[1]+'48');veil.addColorStop(1,palette[1]+'00');c.fillStyle=veil;c.fillRect(0,y-35,w,85);
   for(let j=0;j<3;j++){c.globalAlpha=.13-j*.025;c.strokeStyle=palette[j%2];c.lineWidth=1.4-j*.3;c.beginPath();for(let x=0;x<=w+20;x+=20){const yy=y+j*8+Math.sin(x*.009+t*.35+j)*7+Math.sin(x*.03-t*.25)*1.4;x?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();}
   c.globalAlpha=.2;c.fillStyle=palette[0];for(let i=0;i<9;i++){const x=(i*157+t*2)%w;c.fillRect(x,y+Math.sin(x*.02+t*.3)*8,1,.7);}
  }c.restore();
 }
 drawAstralRing(c,world,cameraY){
  if(world.currentSeaId!==7)return;const y=world.surfaceY-cameraY;if(y<25)return;const w=world.worldWidth,t=globalThis.__starlightSettings?.reducedMotion?0:this.time;
  c.save();c.beginPath();c.rect(0,0,w,y-2);c.clip();const x=w*.74,cy=y*.52,r=Math.min(76,w*.105,y*.31);waterLight(c,x,cy,r*1.7,'#b7a7ea',.075,.46);
  c.translate(x,cy);c.rotate(-.21);c.strokeStyle='#b6b1e64d';c.lineWidth=.7;c.beginPath();c.ellipse(0,0,r*1.55,r*.34,0,0,TAU);c.stroke();c.strokeStyle='#ead5b666';c.lineWidth=.5;c.beginPath();c.ellipse(0,0,r*1.7,r*.39,0,.05,Math.PI+.5);c.stroke();
  c.strokeStyle='#e5d5ee99';c.lineWidth=.9;c.beginPath();c.ellipse(0,0,r*1.55,r*.34,0,.14,Math.PI*.84);c.stroke();c.strokeStyle='#a7bde333';c.lineWidth=.4;c.beginPath();c.ellipse(0,0,r*1.39,r*.29,0,.1,Math.PI*1.2);c.stroke();
  for(let i=0;i<9;i++){const a=i*2.4+t*.025;c.globalAlpha=.3+Math.sin(a*3)*.12;c.fillStyle=i%3?'#b6c5ec':'#f1dfb7';c.beginPath();c.arc(Math.cos(a)*r*1.65,Math.sin(a)*r*.38,i===0?1.15:.55,0,TAU);c.fill();}c.restore();
 }
}
