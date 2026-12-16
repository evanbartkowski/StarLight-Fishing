import {getRealmDepthZones} from '../data/RealmDepths.js';
import {waterLight} from './WaterLight.js';
import {creatureAppearance,lureIntensity} from './CreatureRadiance.js';
import {blendColor} from './AtmosphereBlend.js';
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const palettes={1:['#9aeee0','#155263','#effde5','#e9c98c'],2:['#98eddf','#163c53','#d3fbf3','#baa5ee'],3:['#b9c9f2','#263756','#e4e2ff','#cab7eb'],4:['#9fddcb','#193e49','#ddf8df','#e1c187'],5:['#cbd1ee','#303b62','#f4edff','#e7d1a5'],6:['#f0a085','#58222b','#ffdfb4','#efb568'],7:['#b6b6ee','#242044','#e6d9ff','#d3bddf']};
export function opticalState({timer=60,cycleDuration=600,weather='CLEAR',event=null,weatherEvent=null,deadCalmMix=null}={}){
 const phase=((timer/cycleDuration)%1+1)%1;
 const night=clamp(-Math.cos((phase-.37)*TAU)/.8);
 const dawn=Math.exp(-Math.pow((phase-.1)/.08,2)),dusk=Math.exp(-Math.pow((phase-.675)/.09,2));
 const localId=!event?weatherEvent:null;
 return{
  night,warm:clamp(dawn+dusk),
  storm:event==='abyssal_storm'||weather==='STORM'?1:weather==='RAIN'?.48:0,
  abyssal:event==='abyssal_storm'?1:0,
  rain:weather==='RAIN'&&!localId?1:0,
  fog:weather==='FOG'&&!localId?1:0,
  blood:event==='blood_moon'?1:0,
  aurora:event==='aurora_borealis'?1:0,
  biolumeBloom:localId==='biolume_bloom'?1:0,
  ashfall:localId==='ashfall'?1:0,
  starfall:localId==='starfall'?1:0,
  deadCalm:deadCalmMix!==null?clamp(deadCalmMix):(localId==='dead_calm'?1:0),
  heatHaze:localId==='heat_haze'?1:0,
 };
}
export function depthOptics(depth,realm=1){
 const d=Math.max(0,Number.isFinite(depth)?depth:0),zones=getRealmDepthZones(realm),pressure=clamp(d/2800),trench=clamp((d-zones[1].minDepth)/Math.max(1,zones[3].minDepth-zones[1].minDepth));
 return{pressure,trench,visibility:clamp(1-trench*.66,.2,1),warm:clamp(1-d/240)};
}
export function surfaceChop(x,t,storm=0,windScale=1){
 const w=Math.max(0,Number.isFinite(windScale)?windScale:1);
 return (Math.sin(x*.015+t*2.2)*5+Math.sin(x*.035-t*1.5)*3+Math.sin(x*.008+t*.8)*4)*w+storm*(Math.sin(x*.062+t*3.2)*6+Math.sin(x*.027-t*4.1)*5);
}
function contour(c,w,y,t,wave,offset=0){c.beginPath();for(let x=0;x<=w+12;x+=12){const yy=y+wave(x,t)+offset;x?c.lineTo(x,yy):c.moveTo(x,yy);}}

export class OceanOptics{
 constructor(){this.state=opticalState();this.time=0;this.bursts=[];this.previous=null;this.realm=0;this.storm=0;}
 get dramaticWater(){return this.state.storm>=.75;}
 get enhancedSurface(){return this.dramaticWater||this.state.storm>=.45||this.state.blood>=.5||this.state.aurora>=.5||this.state.fog>=.5||this.state.biolumeBloom>=.5||this.state.ashfall>=.5||this.state.starfall>=.5||this.state.deadCalm>.01||this.state.heatHaze>=.5;}
 update(world,dt,hook,cycle){
  const step=clamp(dt/1000,0,.05),event=cycle.getGlobalEvent?.(),localEvent=cycle.getWeatherEvent?.();this.time+=step;
  this.state=opticalState({timer:cycle.timer,cycleDuration:cycle.cycleDuration,weather:cycle.weather,event:event?.active?event.id:null,weatherEvent:localEvent?.active?localEvent.id:null,deadCalmMix:(localEvent?.id==='dead_calm'&&cycle?.weatherEvent!=='dead_calm')?1:(Number.isFinite(cycle?.deadCalmMix)?cycle.deadCalmMix:null)});this.storm+=(this.state.storm-this.storm)*Math.min(1,step*1.8);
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
  const baseTopTint=s.blood?'#f47286':s.abyssal?'#818cf8':s.aurora?'#6ee7b7':s.biolumeBloom?'#2dd4bf':s.starfall?'#a5b4fc':s.ashfall?'#a87058':s.heatHaze?'#fde047':s.fog?'#cbd5e1':light;
  const baseCrestTint=s.blood?'#fecdd3':s.abyssal?'#bae6fd':s.aurora?'#a7f3d0':s.biolumeBloom?'#99f6e4':s.starfall?'#e0e7ff':s.ashfall?'#d6b49d':s.heatHaze?'#fef9c3':s.fog?'#f1f5f9':foam;
  const calm=s.deadCalm||0;
  const topTint=calm>.005?blendColor(baseTopTint,'#94a3b8',calm):baseTopTint;
  const crestTint=calm>.005?blendColor(baseCrestTint,'#cbd5e1',calm):baseCrestTint;
  const g=c.createLinearGradient(0,y-6,0,y+thickness+18);g.addColorStop(0,topTint);g.addColorStop(.24,s.night>.6?topTint+'a8':topTint+'d6');g.addColorStop(.58,deep+'d4');g.addColorStop(1,deep+'00');
  contour(c,w,y,t,wave,0);for(let x=w+12;x>=0;x-=12)c.lineTo(x,y+wave(x,t)*.65+thickness);c.closePath();c.fillStyle=g;c.fill();
  contour(c,w,y,t,wave,thickness*.7);c.strokeStyle=deep+'9c';c.lineWidth=3.5;c.stroke();
  contour(c,w,y,t,wave,-.6);c.strokeStyle=crestTint;c.lineWidth=(2.1+this.storm*1.35)*(1-calm)+1.2*calm;c.stroke();
  contour(c,w,y,t,wave,2.8);c.strokeStyle=topTint+'80';c.lineWidth=.95;c.stroke();
  if(s.heatHaze){
   // Double shimmer mirage crest offset slightly above the shimmering water
   c.save();c.globalAlpha=.38;c.strokeStyle='#fef9c3';c.lineWidth=1.1;
   c.beginPath();for(let x=0;x<=w+16;x+=16){const yy=y+wave(x,t)-2.5+Math.sin(x*.04+t*5.6)*2.1;x?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();
   c.restore();
  }
  if(this.storm>.35){
   const capCount=Math.max(8,Math.floor(w/95));
   for(let i=0;i<capCount;i++){
    const cx=(((i*131+t*(28+this.storm*24))%(w+80))+(w+80))%(w+80)-40;
    const wy=y+wave(cx,t);
    c.globalAlpha=.28+this.storm*.34;
    c.fillStyle=s.abyssal&&i%3===0?'#c4b5fd':crestTint;
    c.beginPath();c.ellipse(cx,wy-.5,11+this.storm*11,2.2+this.storm*1.2,0,0,TAU);c.fill();
   }
   c.globalAlpha=1;
  }
  const baseReflected=s.blood?'#fb7185':s.abyssal?'#a5b4fc':s.aurora?'#5eead4':s.biolumeBloom?'#5eead4':s.starfall?'#c7d2fe':s.ashfall?'#c29072':s.heatHaze?'#fef08a':s.warm>.2?gold:light;
  const reflected=calm>.005?blendColor(baseReflected,'#cbd5e1',calm):baseReflected;
  const reflSpeed=1-calm*.9,reflAlpha=1-calm*.55,reflAmp=1-calm*.8;
  for(let i=0;i<15;i++){const spread=12+i*4,x=w*.2+Math.sin(t*.5*reflSpeed+i*.6)*spread*.35,yy=y+12+i*3.7;c.globalAlpha=(1-i/16)*(.16+s.warm*.17+s.aurora*.14+s.blood*.14+s.abyssal*.15+s.biolumeBloom*.24+s.starfall*.16+s.heatHaze*.18)*reflAlpha;c.strokeStyle=reflected;c.lineWidth=i%4===0?1.9:.85;c.beginPath();c.moveTo(x-spread,yy);c.quadraticCurveTo(x,yy+Math.sin(t*reflSpeed+i)*1.5*reflAmp,x+spread,yy);c.stroke();}c.globalAlpha=1;
  const b=world.boat;if(b){
   const hw=b.opticHalfWidth||b.width*(.5+(b.vesselLevel||0)*.045),bx=b.x;
   c.fillStyle='#081a2b';c.globalAlpha=.19+s.night*.1;c.beginPath();c.ellipse(bx,y+12,hw*.98,8+this.storm*2,0,0,TAU);c.fill();c.globalAlpha=1;
   const wakeStrength=1-calm*.82;
   for(const side of[-1,1])for(let i=0;i<4;i++){const p=(t*.14*wakeStrength+i/4)%1,xx=bx+side*(hw*.75+p*50),yy=y+5+p*25;c.globalAlpha=(1-p)*(.15+this.storm*.1+(s.biolumeBloom?.18:0))*wakeStrength;c.strokeStyle=s.biolumeBloom?'#5eead4':foam;c.lineWidth=1.1;c.beginPath();c.moveTo(bx+side*hw*.75,y+4);c.quadraticCurveTo(xx,yy+7,xx+side*(24+p*15),yy+2);c.stroke();}
   for(let i=0;i<14;i++){const side=i%2?1:-1,p=(t*.28*wakeStrength+i*.13)%1,xx=bx+side*(hw*(.8+p*.25));c.globalAlpha=(1-p)*.55*wakeStrength;c.fillStyle=s.biolumeBloom?'#99f6e4':foam;c.beginPath();c.ellipse(xx,y+wave(xx,t)*.55+3+p*10,1.2+p*2,.6+p*.5,0,0,TAU);c.fill();}
   c.globalAlpha=1;
   const deckGlowColor=s.ashfall?'#8f7254':gold;
   const deckGlowAlpha=s.ashfall?.12:(s.night>.2||s.biolumeBloom?Math.max(s.night,.45)*.21:0);
   if(deckGlowAlpha>0){waterLight(c,bx-hw*.65,y+17,s.ashfall?36:27,deckGlowColor,deckGlowAlpha,.3);waterLight(c,bx+hw*.65,y+17,s.ashfall?36:27,deckGlowColor,deckGlowAlpha,.3);}
   if(s.biolumeBloom){waterLight(c,bx,y+16,hw*1.35,'#2dd4bf',.20,.32);}
  }
  for(const burst of this.bursts){const p=burst.age/1.9,spread=10+p*62;c.globalAlpha=(1-p)*.65;c.strokeStyle=foam;c.lineWidth=1.3;c.beginPath();c.ellipse(burst.x,y+3,spread,2+p*7,0,0,TAU);c.stroke();for(let i=0;i<7;i++){const a=i*2.4,xx=burst.x+Math.cos(a)*spread*.6,yy=y-Math.sin(Math.min(1,p*2)*Math.PI)*18*burst.energy+i%2*2;c.fillStyle=foam;c.beginPath();c.ellipse(xx,yy,1.2,2*(1-p)+.5,a,0,TAU);c.fill();}}
  c.restore();
 }
 drawDepthLight(c,world,cameraY,h){
  const top=Math.max(0,world.surfaceY-cameraY),w=world.worldWidth;if(top>=h)return;
  const s=this.state,t=globalThis.__starlightSettings?.reducedMotion?0:this.time,[light,deep,,gold]=palettes[world.currentSeaId]||palettes[1],depth=Math.max(0,(cameraY-world.surfaceY)/world.pixelsPerMeter),d=depthOptics(depth,world.currentSeaId);
  c.save();c.beginPath();c.rect(0,top,w,h-top);c.clip();
  c.fillStyle='#030918';c.globalAlpha=(s.night*(.15+d.pressure*.13))*(s.biolumeBloom?.42:1);c.fillRect(0,top,w,h-top);c.globalAlpha=1;
  if(s.biolumeBloom){c.fillStyle='rgba(20, 184, 166, 0.14)';c.fillRect(0,top,w,h-top);}
  if(s.deadCalm>.01){c.fillStyle=`rgba(100, 116, 139, ${(0.16*s.deadCalm).toFixed(3)})`;c.fillRect(0,top,w,h-top);}
  if(s.ashfall){c.fillStyle='rgba(68, 64, 60, 0.18)';c.fillRect(0,top,w,h-top);}
  const surface=world.surfaceY-cameraY;
  if(surface>-260){const wash=c.createLinearGradient(0,surface,0,surface+260);wash.addColorStop(0,s.blood?'#c9445d66':s.biolumeBloom?'#2dd4bf52':s.ashfall?'#78716c55':s.heatHaze?'#fef08a42':s.warm>.15?gold+'35':light+'18');wash.addColorStop(1,deep+'00');c.fillStyle=wash;c.fillRect(0,top,w,Math.max(0,Math.min(h-top,surface+260-top)));}
  if(s.storm>.1){c.globalAlpha=.08+s.storm*.05;c.strokeStyle=light;c.lineWidth=1;for(let i=0;i<6;i++){const yy=top+((i*113+t*21)%(h-top+100));c.beginPath();c.moveTo(-20,yy);c.bezierCurveTo(w*.3,yy-15,w*.65,yy+22,w+20,yy-8);c.stroke();}c.globalAlpha=1;}
  if(s.aurora||s.biolumeBloom){for(let i=0;i<3;i++){c.fillStyle=s.biolumeBloom?['#5eead424','#22d3ee1e','#a7f3d018'][i]:['#9ae8ce15','#c2a7ef16','#92d4ec14'][i];c.beginPath();const x=w*(.15+i*.33)+Math.sin(t*.2+i)*25;c.moveTo(x,top);c.bezierCurveTo(x-35,h*.35,x+45,h*.7,x+15,h);c.lineTo(x+90,h);c.bezierCurveTo(x+60,h*.7,x+30,h*.3,x+55,top);c.fill();}}
  // Distant silhouettes belong to a depth band, well behind catchable creatures.
  if(d.trench>.3){c.globalAlpha=.035+d.pressure*.035;c.fillStyle='#020715';for(let i=0;i<2;i++){const x=w*(.26+i*.5)+Math.sin(t*.045+i)*26,yy=h*(.3+i*.44);c.beginPath();c.moveTo(x-90,yy);c.bezierCurveTo(x-40,yy-24,x+62,yy-20,x+95,yy);c.quadraticCurveTo(x+113,yy-17,x+131,yy-7);c.lineTo(x+121,yy+5);c.quadraticCurveTo(x+63,yy+25,x-90,yy);c.fill();}}c.restore();
 }
 drawCreatures(c,world,cameraY,h){
  const lights=[],s=this.state;let used=0;
  // Scanning stops at a small visible budget; every glow stamp is cached.
  for(const fish of world.entities.fish){const y=fish.y-cameraY;if(y< -110||y>h+110)continue;const p=creatureAppearance(fish);const isLanternBloom=s.biolumeBloom&&fish.isLanternFish;const emission=p.emission||(isLanternBloom?'#5eead4':null);if(!emission)continue;
   const reduced=!!globalThis.__starlightSettings?.reducedMotion,pulse=p.angler?lureIntensity(fish.auraTime||0,fish._radiancePhase||0,reduced):reduced?.8:.8+Math.sin((fish.auraTime||0)*.45)*.12;
   const r=Math.min(130,(isLanternBloom?62:50)+fish.scale*26),alpha=(.14+s.night*.18+(isLanternBloom?.16:0))*pulse;waterLight(c,fish.x,y,r,emission,alpha);lights.push({x:fish.x,y:fish.y,r,color:emission,alpha});if(++used>=(isLanternBloom?12:8))break;
  }
  // A light on nearby rock/enemy edges keeps creatures attached to their environment.
  let edges=0;for(const hazard of world.entities.hazards){if(edges>=6)break;const y=hazard.y-cameraY;if(y< -90||y>h+90)continue;for(const light of lights){const dist=Math.hypot(light.x-hazard.x,light.y-hazard.y);if(dist>light.r+(hazard.radius||20))continue;const a=(1-clamp(dist/(light.r+(hazard.radius||20))))*light.alpha;c.save();c.globalAlpha=a;c.strokeStyle=light.color;c.lineWidth=3;c.beginPath();c.arc(hazard.x,y,(hazard.radius||20)*.94,Math.atan2(light.y-hazard.y,light.x-hazard.x)-1,Math.atan2(light.y-hazard.y,light.x-hazard.x)+1);c.stroke();c.restore();edges++;break;}}
 }
 drawThermoclines(c,world,cameraY,h){
  const heatMirage=this.state.heatHaze>=.5;
  if(!this.dramaticWater&&!heatMirage)return;
  const w=world.worldWidth,t=globalThis.__starlightSettings?.reducedMotion?0:this.time,palette=palettes[world.currentSeaId]||palettes[1];c.save();
  if(this.dramaticWater){
   const pressure=depthOptics(Math.max(0,(cameraY-world.surfaceY)/world.pixelsPerMeter),world.currentSeaId).pressure;
   if(pressure>.35){c.strokeStyle=palette[0];c.lineWidth=1;for(const side of[-1,1])for(let j=0;j<2;j++){c.globalAlpha=(pressure-.35)*(.07-j*.02);c.beginPath();for(let y=0;y<=h+24;y+=24){const x=(side<0?w*.025:w*.975)+side*j*8+Math.sin(y*.014+t*.25+j)*pressure*4;y?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}}
   for(const zone of getRealmDepthZones(world.currentSeaId).slice(1)){
    const y=world.surfaceY+zone.minDepth*world.pixelsPerMeter-cameraY;if(y< -75||y>h+75)continue;
    const veil=c.createLinearGradient(0,y-35,0,y+50);veil.addColorStop(0,palette[0]+'00');veil.addColorStop(.45,palette[0]+'17');veil.addColorStop(.62,palette[1]+'48');veil.addColorStop(1,palette[1]+'00');c.fillStyle=veil;c.fillRect(0,y-35,w,85);
    for(let j=0;j<3;j++){c.globalAlpha=.13-j*.025;c.strokeStyle=palette[j%2];c.lineWidth=1.4-j*.3;c.beginPath();for(let x=0;x<=w+20;x+=20){const yy=y+j*8+Math.sin(x*.009+t*.35+j)*7+Math.sin(x*.03-t*.25)*1.4;x?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();}
    c.globalAlpha=.2;c.fillStyle=palette[0];for(let i=0;i<9;i++){const x=(i*157+t*2)%w;c.fillRect(x,y+Math.sin(x*.02+t*.3)*8,1,.7);}
   }
  }
  if(heatMirage){
   const bands=getRealmDepthZones(world.currentSeaId);
   for(let bIdx=0;bIdx<bands.length;bIdx++){
    const zone=bands[bIdx];
    const baseDepth=bIdx===0?25:zone.minDepth;
    const mirageShift=Math.sin(t*1.1+bIdx*1.9)*14;
    const y=world.surfaceY+baseDepth*(world.pixelsPerMeter||8)-cameraY+mirageShift;
    if(y< -90||y>h+90)continue;
    const shim=c.createLinearGradient(0,y-18,0,y+24);
    shim.addColorStop(0,'rgba(254, 240, 138, 0)');
    shim.addColorStop(.48,'rgba(254, 240, 138, 0.22)');
    shim.addColorStop(1,'rgba(251, 146, 60, 0)');
    c.fillStyle=shim;c.fillRect(0,y-18,w,42);
    for(let g=0;g<2;g++){
     c.globalAlpha=g===0?.34:.18;
     c.strokeStyle=g===0?'#fef08a':'#fdba74';
     c.lineWidth=g===0?1.3:.95;
     c.beginPath();
     for(let x=0;x<=w+24;x+=24){
      const yy=y+(g*11-4)+Math.sin(x*.014+t*3.8+g*2.1)*5.5+Math.cos(x*.032-t*2.4)*2.2;
      x?c.lineTo(x,yy):c.moveTo(x,yy);
     }
     c.stroke();
    }
    const apparentM=Math.max(5,Math.round(baseDepth+mirageShift*.8));
    c.globalAlpha=.46;c.fillStyle='#fef3c7';c.font='600 11px Outfit, sans-serif';
    c.fillText(`${zone.name} ~${apparentM}m`,18+Math.sin(t*2.5+bIdx)*4,y-7);
   }
  }
  c.restore();
 }
 drawAstralRing(c,world,cameraY){
  if(world.currentSeaId!==7)return;
  const y=world.surfaceY-cameraY;
  if(y<25)return;
  const w=world.worldWidth,reduced=!!globalThis.__starlightSettings?.reducedMotion,t=reduced?0:this.time;
  const x=w*.74,cy=y*.50,r=Math.min(80,w*.11,y*.32);
  const tilt=-.22 + (reduced?0:Math.sin(t*.11)*.024);
  const spin=t*.12;
  const counterSpin=-t*.072;

  c.save();
  c.beginPath();c.rect(0,0,w,y-2);c.clip();

  // Lowkey ambient violet-indigo celestial aura behind the void ring
  waterLight(c,x,cy,r*2.05,'#a79ae8',.085,.48);
  waterLight(c,x,cy,r*1.25,'#c8d8f8',.045,.42);

  c.translate(x,cy);
  c.rotate(tilt);

  // Subtle dark hollow void heart (gives depth to the front/back spinning ring passes)
  const coreR=r*.48;
  const coreGrad=c.createRadialGradient(0,0,coreR*.15,0,0,coreR);
  coreGrad.addColorStop(0,'rgba(5, 6, 20, 0.42)');
  coreGrad.addColorStop(.68,'rgba(12, 14, 38, 0.24)');
  coreGrad.addColorStop(1,'rgba(12, 14, 38, 0)');
  c.fillStyle=coreGrad;
  c.beginPath();c.arc(0,0,coreR,0,TAU);c.fill();

  // Helper to draw a gently tapered spinning elliptical arc in 3D tilted perspective
  const drawSpinArc=(rx,ry,startAng,span,color,alpha,width,wispWave=0)=>{
   const steps=14;
   const x0=Math.cos(startAng)*rx,y0=Math.sin(startAng)*ry;
   const x1=Math.cos(startAng+span)*rx,y1=Math.sin(startAng+span)*ry;
   const grad=c.createLinearGradient(x0,y0,x1,y1);
   grad.addColorStop(0,color+'00');
   grad.addColorStop(.45,color);
   grad.addColorStop(.78,color);
   grad.addColorStop(1,color+'00');
   c.save();
   c.globalAlpha=alpha;
   c.strokeStyle=grad;
   c.lineWidth=width;
   c.lineCap='round';
   c.beginPath();
   for(let s=0;s<=steps;s++){
    const f=s/steps;
    const a=startAng+f*span;
    const wave=wispWave?Math.sin(f*Math.PI)*Math.sin(t*.75+a*2.2)*wispWave:0;
    const px=Math.cos(a)*(rx+wave);
    const py=Math.sin(a)*(ry+wave*.55) - (wispWave?Math.sin(f*Math.PI)*wispWave*.45:0);
    if(s===0)c.moveTo(px,py);else c.lineTo(px,py);
   }
   c.stroke();
   c.restore();
  };

  // Faint continuous orbital tracks
  c.strokeStyle='#b6b1e638';c.lineWidth=.75;c.beginPath();c.ellipse(0,0,r*1.56,r*.35,0,0,TAU);c.stroke();
  c.strokeStyle='#a7bde328';c.lineWidth=.5;c.beginPath();c.ellipse(0,0,r*1.36,r*.29,0,0,TAU);c.stroke();
  c.strokeStyle='#ead5b62e';c.lineWidth=.55;c.beginPath();c.ellipse(0,0,r*1.74,r*.41,0,0,TAU);c.stroke();

  // Slowly spinning luminous ring segments (front arcs brighter, back arcs softer)
  for(let i=0;i<3;i++){
   const a=spin + i*(TAU/3);
   const front=Math.sin(a+.55)>0;
   drawSpinArc(r*1.56,r*.35,a,1.28,i===1?'#f0ddb8':'#dfd3f8',front?.58:.26,front?1.35:.8);
  }
  for(let i=0;i<2;i++){
   const a=counterSpin + i*Math.PI;
   const front=Math.sin(a+.6)>0;
   drawSpinArc(r*1.74,r*.41,a,1.15,'#c7d9f7',front?.38:.18,front?.95:.55);
  }

  // Lowkey flowing celestial wisps drifting smoothly along and off the spinning ring
  c.save();
  c.globalCompositeOperation='screen';
  const wispColors=['#c4b5fd','#a5c8f5','#f2dfbb','#a5e3f0','#d8b4fe','#b4c6fc'];
  for(let i=0;i<6;i++){
   const a=spin*(i%2===0?1:-.68) + i*(TAU/6);
   const radScale=1.24 + (i%3)*.25;
   const rx=r*radScale,ry=r*(.26 + (i%3)*.075);
   const span=.78 + (i%3)*.24;
   const pulse=.74 + .26*Math.sin(t*.55 + i*1.4);
   // Soft ethereal silk mist ribbon
   drawSpinArc(rx,ry,a,span,wispColors[i],.22*pulse,5.2,3.8);
   // Fine luminous silk core thread inside each wisp
   drawSpinArc(rx,ry,a+.08,span*.84,wispColors[i],.42*pulse,1.15,2.4);

   // Graceful trailing cosmic wisp curling softly outward from the spinning ring
   const tailAng=a+span*.86;
   const tx=Math.cos(tailAng)*rx,ty=Math.sin(tailAng)*ry;
   const tangX=-Math.sin(tailAng)*r*(i%2===0?.44:.34),tangY=Math.cos(tailAng)*r*(i%2===0?.16:.13);
   const ex=tx+tangX+Math.cos(tailAng)*r*.18,ey=ty+tangY-r*.10+Math.sin(t*.6+i)*3.5;
   const wg=c.createLinearGradient(tx,ty,ex,ey);
   wg.addColorStop(0,wispColors[i]+'6e');
   wg.addColorStop(.55,wispColors[i]+'2c');
   wg.addColorStop(1,wispColors[i]+'00');
   c.strokeStyle=wg;
   c.lineWidth=i%2===0?2.6:1.7;
   c.globalAlpha=.68*pulse;
   c.beginPath();
   c.moveTo(tx,ty);
   c.quadraticCurveTo((tx+ex)*.5+Math.sin(t*.5+i)*5,(ty+ey)*.5-5,ex,ey);
   c.stroke();
  }

  // Quiet drifting stardust motes orbiting along the spinning void ring
  for(let i=0;i<14;i++){
   const a=spin*(i%3===0?1.35:i%3===1?.82:-.58) + i*(TAU/14);
   const orbitR=r*(1.32 + (i%4)*.15);
   const orbitY=r*(.28 + (i%4)*.045);
   const depthBright=Math.sin(a)>0?1:.45;
   const mx=Math.cos(a)*orbitR;
   const my=Math.sin(a)*orbitY + Math.sin(t*.7+i*1.9)*1.4;
   c.globalAlpha=(.22 + .24*Math.sin(t*.9+i*2.1))*depthBright;
   c.fillStyle=i%3===0?'#f4e3bd':i%3===1?'#d9ccff':'#c4e6ff';
   c.beginPath();
   c.arc(mx,my,i%5===0?1.3:.7,0,TAU);
   c.fill();
  }
  c.restore();
  c.restore();
 }
}
