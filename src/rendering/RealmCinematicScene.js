import {Fish} from '../entities/Fish.js';
import {FISH_SPECIES} from '../data/FishData.js';
import {LEGENDARY_SPECIES} from '../data/legendaries.js';
import {REALM_CINEMATICS} from '../data/RealmCinematics.js';
import {paintRealmHero} from './RealmCeremonyFauna.js';
const TAU=Math.PI*2;
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c;};
export const REALM_AURORA_THEMES = Object.freeze({
  1: Object.freeze({ main: [56, 214, 198], shifts: [[250, 208, 134], [251, 160, 178], [104, 232, 224]] }),   // Dawnkissed Shores: sunlit turquoise + dawn gold & rose
  2: Object.freeze({ main: [34, 211, 238], shifts: [[52, 211, 153], [167, 139, 250], [125, 211, 252]] }),   // Bioluminescent Expanse: biolum cyan + emerald & mystic violet
  3: Object.freeze({ main: [152, 162, 255], shifts: [[103, 232, 249], [232, 121, 249], [254, 240, 138]] }), // Astral Shimmerfall: starlit indigo + cyan & orchid
  4: Object.freeze({ main: [36, 196, 152], shifts: [[246, 204, 96], [45, 212, 191], [153, 246, 228]] }),    // Forgotten Throne of Atlantis: royal emerald + imperial gold
  5: Object.freeze({ main: [232, 168, 252], shifts: [[147, 197, 253], [251, 207, 232], [254, 243, 199]] }), // Divine Aether Sea: celestial lilac + sky blue & blush
  6: Object.freeze({ main: [249, 126, 48], shifts: [[244, 63, 94], [250, 204, 21], [216, 132, 218]] }),     // Hellfire Abyss: molten ember + crimson & solar gold
  7: Object.freeze({ main: [168, 85, 247], shifts: [[34, 211, 238], [244, 63, 94], [129, 140, 248]] }),     // Eternal Horizon: chrono violet + singularity cyan & rose
});

function mixRgb(a, b, k) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

function rgbaStr(rgb, a) {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a.toFixed(3)})`;
}

export function drawRealmAuroraField(p, w, hh, t, realmId, reduced = false) {
  const theme = REALM_AURORA_THEMES[realmId] || REALM_AURORA_THEMES[1];
  const tm = reduced ? 0.6 : t;
  const shiftPos = ((tm * 0.16) % theme.shifts.length + theme.shifts.length) % theme.shifts.length;
  const idxA = Math.floor(shiftPos);
  const idxB = (idxA + 1) % theme.shifts.length;
  const frac = shiftPos - idxA;
  const accentA = mixRgb(theme.shifts[idxA], theme.shifts[idxB], frac);
  const accentB = mixRgb(theme.shifts[(idxA + 1) % theme.shifts.length], theme.shifts[(idxA + 2) % theme.shifts.length], frac);
  // Keep the realm's primary theme color dominant while shifting gracefully through complementary aurora tones
  const coreRgb = mixRgb(theme.main, accentA, 0.24 + 0.12 * Math.sin(tm * 0.45));
  const crownRgb = mixRgb(theme.main, accentB, 0.56);

  p.save();
  p.globalCompositeOperation = 'screen';

  // Soft wide luminous aurora backdrop bloom centered behind the realm title
  const fieldGrad = p.createRadialGradient(w * 0.5, hh * 0.30, w * 0.04, w * 0.5, hh * 0.30, w * 0.46);
  fieldGrad.addColorStop(0, rgbaStr(coreRgb, 0.20));
  fieldGrad.addColorStop(0.55, rgbaStr(crownRgb, 0.10));
  fieldGrad.addColorStop(1, rgbaStr(crownRgb, 0));
  p.fillStyle = fieldGrad;
  p.fillRect(0, 0, w, hh * 0.72);

  // Three undulating translucent aurora borealis curtain ribbons sweeping behind the realm name
  const ribbons = [
    { baseY: hh * 0.34, height: hh * 0.24, speed: 0.38, freq: 2.3, phase: 0.2, alpha: 0.30, rgb: coreRgb, topRgb: crownRgb },
    { baseY: hh * 0.27, height: hh * 0.21, speed: -0.29, freq: 3.1, phase: 2.1, alpha: 0.24, rgb: mixRgb(theme.main, accentA, 0.36), topRgb: accentB },
    { baseY: hh * 0.40, height: hh * 0.18, speed: 0.22, freq: 1.8, phase: 4.3, alpha: 0.20, rgb: mixRgb(theme.main, accentB, 0.28), topRgb: accentA },
  ];

  const steps = 28;
  for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
    const rb = ribbons[rIdx];
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = w * (0.04 + u * 0.92);
      const env = Math.sin(u * Math.PI);
      const waveY = (
        Math.sin(u * rb.freq * Math.PI + tm * rb.speed + rb.phase) * hh * 0.052 +
        Math.cos(u * (rb.freq + 1.4) * Math.PI - tm * rb.speed * 0.7 + rb.phase) * hh * 0.024
      ) * (0.35 + 0.65 * env);
      const y = rb.baseY + waveY;
      const colH = rb.height * (0.45 + 0.55 * env) * (0.85 + 0.15 * Math.sin(u * 9 + tm * 0.8 + rIdx));
      pts.push({ x, y, colH, env, u });
    }

    // Flowing vertical-feathered aurora curtain fill
    const g = p.createLinearGradient(0, rb.baseY + hh * 0.07, 0, rb.baseY - rb.height * 1.15);
    g.addColorStop(0, rgbaStr(rb.rgb, 0));
    g.addColorStop(0.18, rgbaStr(rb.rgb, rb.alpha));
    g.addColorStop(0.55, rgbaStr(rb.topRgb, rb.alpha * 0.72));
    g.addColorStop(1, rgbaStr(rb.topRgb, 0));
    p.fillStyle = g;
    p.beginPath();
    p.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) p.lineTo(pts[i].x, pts[i].y);
    for (let i = pts.length - 1; i >= 0; i--) p.lineTo(pts[i].x, pts[i].y - pts[i].colH);
    p.closePath();
    p.fill();

    // Glowing lower aurora fold rim
    p.strokeStyle = rgbaStr(mixRgb(rb.rgb, [255, 255, 255], 0.35), rb.alpha * 0.68);
    p.lineWidth = 1.6;
    p.beginPath();
    p.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) p.lineTo(pts[i].x, pts[i].y);
    p.stroke();

    // Delicate vertical aurora light rays dancing inside the ribbon fold
    if (rIdx < 2) {
      for (let i = 2; i < pts.length - 2; i += 2) {
        const pt = pts[i];
        const shimmer = 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(tm * 1.35 + i * 0.9 + rIdx * 2.1), 2);
        const rg = p.createLinearGradient(pt.x, pt.y, pt.x, pt.y - pt.colH * 0.92);
        rg.addColorStop(0, rgbaStr(rb.rgb, 0));
        rg.addColorStop(0.25, rgbaStr(rb.rgb, rb.alpha * 0.62 * shimmer * pt.env));
        rg.addColorStop(1, rgbaStr(rb.topRgb, 0));
        p.strokeStyle = rg;
        p.lineWidth = Math.max(2, w * 0.0045);
        p.beginPath();
        p.moveTo(pt.x, pt.y);
        p.lineTo(pt.x + Math.sin(tm * 0.4 + i) * 6, pt.y - pt.colH * 0.92);
        p.stroke();
      }
    }
  }

  p.restore();
}

export function createCutsceneMeteors(rand, colors) {
  const [, , gold, light] = colors;
  const templates = [
    // 1. Long graceful left-to-right sky skimmer with gentle gravity arc
    { x: 0.08 + rand() * 0.16, y: 0.09 + rand() * 0.12, dx: 0.34 + rand() * 0.14, dy: 0.16 + rand() * 0.09, curve: 0.042, duration: 1.38, period: 6.8 + rand() * 1.6, offset: 0.9 + rand() * 0.9, tailSpan: 0.32, width: 1.8, tint: gold, core: '#fffdf2', sparks: 4, style: 'skimmer' },
    // 2. Brisk right-to-left high-altitude silver-blue flash
    { x: 0.88 - rand() * 0.14, y: 0.06 + rand() * 0.11, dx: -(0.28 + rand() * 0.14), dy: 0.17 + rand() * 0.08, curve: -0.028, duration: 0.92, period: 7.9 + rand() * 1.8, offset: 2.8 + rand() * 1.1, tailSpan: 0.36, width: 1.5, tint: light, core: '#f4fbff', sparks: 3, style: 'flash' },
    // 3. Serene mid-sky arcing celestial drifter (left-to-right, subtle lift then droop)
    { x: 0.18 + rand() * 0.22, y: 0.22 + rand() * 0.14, dx: 0.29 + rand() * 0.13, dy: 0.12 + rand() * 0.08, curve: 0.052, duration: 1.56, period: 9.4 + rand() * 2.0, offset: 4.5 + rand() * 1.2, tailSpan: 0.28, width: 1.6, tint: '#f6e7c8', core: '#ffffff', sparks: 5, style: 'drifter' },
    // 4. Steep wish-star plunge (right-to-left) with bright flare peak
    { x: 0.72 + rand() * 0.18, y: 0.05 + rand() * 0.09, dx: -(0.18 + rand() * 0.11), dy: 0.30 + rand() * 0.12, curve: 0.032, duration: 0.88, period: 8.6 + rand() * 2.1, offset: 6.1 + rand() * 1.3, tailSpan: 0.34, width: 1.7, tint: gold, core: '#fff9e6', sparks: 4, style: 'plunge' },
    // 5. Delicate upper counter-sweep (right-to-left, wide shallow curve)
    { x: 0.94 - rand() * 0.12, y: 0.16 + rand() * 0.14, dx: -(0.36 + rand() * 0.14), dy: 0.10 + rand() * 0.07, curve: -0.044, duration: 1.24, period: 10.6 + rand() * 2.2, offset: 1.9 + rand() * 1.4, tailSpan: 0.30, width: 1.35, tint: light, core: '#f7fdff', sparks: 3, style: 'sweep' },
    // 6. Distant low-altitude horizon grazer (soft reflection in the water)
    { x: 0.12 + rand() * 0.24, y: 0.42 + rand() * 0.15, dx: 0.26 + rand() * 0.14, dy: 0.07 + rand() * 0.06, curve: 0.022, duration: 1.42, period: 11.4 + rand() * 2.4, offset: 7.4 + rand() * 1.4, tailSpan: 0.26, width: 1.2, tint: light, core: '#fffdf7', sparks: 2, style: 'grazer' },
  ];
  return templates;
}
export function sampleShootingStarPath(m, u, w, hh) {
  const c = clamp(u);
  // Smooth ease-out kinematic progression: bright brisk entry, graceful deceleration across the sky
  const e = 1 - Math.pow(1 - c, 1.55);
  const bx = (m.x + m.dx * e) * w;
  const by = (m.y + m.dy * e) * hh;
  const vx = m.dx * w;
  const vy = m.dy * hh;
  const len = Math.max(1, Math.hypot(vx, vy));
  // Perpendicular normal for smooth natural arc curvature in true pixel space
  const nx = -vy / len;
  const ny = vx / len;
  const arch = Math.sin(e * Math.PI) * m.curve * Math.min(w, hh * 1.8);
  return { x: bx + nx * arch, y: by + ny * arch };
}
function glow(p,x,y,r,color,alpha=1){
 const g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'ae');g.addColorStop(.25,color+'45');g.addColorStop(1,color+'00');
 p.save();p.globalAlpha*=alpha;p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2);p.restore();
}
function line(p,d,color,width=1){p.strokeStyle=color;p.lineWidth=width;p.stroke(new Path2D(d));}
function star(p,x,y,r,color){p.fillStyle=color;p.beginPath();p.moveTo(x,y-r);p.lineTo(x+r*.28,y-r*.28);p.lineTo(x+r,y);p.lineTo(x+r*.28,y+r*.28);p.lineTo(x,y+r);p.lineTo(x-r*.28,y+r*.28);p.lineTo(x-r,y);p.lineTo(x-r*.28,y-r*.28);p.closePath();p.fill();}
function moon(p,x,y,r,color,{dark=false,rings=false}={}){
 glow(p,x,y,r*3.7,color,.65);const g=p.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);g.addColorStop(0,dark?'#162039':color);g.addColorStop(1,dark?'#070b17':'#8d94b34d');p.fillStyle=g;p.beginPath();p.arc(x,y,r,0,TAU);p.fill();
 p.strokeStyle=color+'a0';p.lineWidth=.8;p.beginPath();p.arc(x,y,r,0,TAU);p.stroke();
 if(rings){p.strokeStyle=color+'58';p.lineWidth=1.1;p.beginPath();p.ellipse(x,y,r*1.8,r*.38,-.35,0,TAU);p.stroke();p.beginPath();p.ellipse(x,y,r*1.95,r*.42,-.35,0,TAU);p.stroke();}
}
function island(p,x,y,s,light){
 const g=p.createLinearGradient(0,y,0,y+s*.8);g.addColorStop(0,'#596079');g.addColorStop(.35,'#272d48');g.addColorStop(1,'#171f3c00');p.fillStyle=g;
 p.beginPath();p.moveTo(x-s,y);p.lineTo(x-s*.45,y+s*.22);p.lineTo(x-s*.15,y+s*.75);p.lineTo(x+s*.2,y+s*.48);p.lineTo(x+s*.7,y+s*.12);p.lineTo(x+s,y);p.closePath();p.fill();
 p.fillStyle=light+'42';p.beginPath();p.ellipse(x,y,s,s*.09,0,0,TAU);p.fill();
 p.strokeStyle=light+'38';p.lineWidth=1;for(let i=0;i<5;i++){p.beginPath();p.moveTo(x-s*.7+i*s*.31,y+s*.03);p.lineTo(x-s*.37+i*s*.18,y+s*(.3+ i%2*.2));p.stroke();}
}
function crystal(p,x,y,w,h,color){
 const g=p.createLinearGradient(x-w,y-h,x+w,y);g.addColorStop(0,color+'9c');g.addColorStop(.45,'#29345c');g.addColorStop(.5,color+'a0');g.addColorStop(1,'#263355');p.fillStyle=g;p.strokeStyle=color+'99';p.lineWidth=.8;
 p.beginPath();p.moveTo(x,y-h);p.lineTo(x+w,y-h*.58);p.lineTo(x+w*.67,y);p.lineTo(x-w*.62,y);p.lineTo(x-w,y-h*.61);p.closePath();p.fill();p.stroke();line(p,`M${x} ${y-h}V${y}M${x-w} ${y-h*.61}L${x} ${y-h*.45}L${x+w} ${y-h*.58}`,color+'65',.8);
}
function column(p,x,y,h,w,color,broken=false){
 const g=p.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#102d31');g.addColorStop(.38,color+'60');g.addColorStop(.6,color+'31');g.addColorStop(1,'#123035');p.fillStyle=g;p.fillRect(x-w/2,y-h,w,h);
 p.strokeStyle=color+'45';p.lineWidth=.8;for(let i=1;i<5;i++){const xx=x-w/2+i*w/5;p.beginPath();p.moveTo(xx,y-h+7);p.lineTo(xx,y);p.stroke();}
 p.fillStyle=color+'52';p.fillRect(x-w*.68,y-h,w*1.36,5);p.fillRect(x-w*.62,y-h+7,w*1.24,3);p.fillRect(x-w*.72,y-5,w*1.44,5);
 if(broken)line(p,`M${x-w/2} ${y-h*.71}l${w*.6} 8l${-w*.25} 8l${w*.7} 5`,'#081e29',2);
}
function atmosphere(p,w,h,config){
 const[a,b,gold,light]=config.colors,rand=random(314+config.id*101);
 const bg=p.createLinearGradient(0,0,0,h);bg.addColorStop(0,a);bg.addColorStop(.7,a);bg.addColorStop(1,b);p.fillStyle=bg;p.fillRect(0,0,w,h);
 // Soft, irregular clouds are cached once, then advected as entire layers.
 for(let i=0;i<42;i++){const x=rand()*w,y=rand()*h*.8,r=(.03+rand()*.12)*w;glow(p,x,y,r,i%3?light:b,.015+rand()*.045);}
 p.save();p.globalAlpha=.8;
 if(config.scene==='shoals'){
  moon(p,w*.73,h*.68,h*.12,gold);glow(p,w*.7,h,w*.6,'#d8b183',.3);
  p.fillStyle='#0a293448';p.beginPath();p.moveTo(0,h);p.bezierCurveTo(w*.05,h*.7,w*.18,h*.75,w*.31,h);p.fill();
  p.fillStyle='#123b4144';p.beginPath();p.moveTo(w,h);p.bezierCurveTo(w*.89,h*.74,w*.83,h*.82,w*.74,h);p.fill();
  for(let i=0;i<8;i++){const x=w*(.02+i*.024);line(p,`M${x} ${h}Q${x+10} ${h*.85} ${x-12} ${h*.75+i%3*8}`,light+'25',1.1);}
 }else if(config.scene==='bioluminescence'){
  glow(p,w*.5,h*.87,w*.52,light,.27);
  for(const side of[-1,1]){p.save();p.translate(side<0?0:w,0);p.scale(-side,1);p.fillStyle='#020d16';p.beginPath();p.moveTo(0,0);p.lineTo(w*.21,0);p.bezierCurveTo(w*.35,h*.12,w*.07,h*.28,w*.16,h*.49);p.bezierCurveTo(w*.02,h*.53,w*.09,h*.78,w*.12,h);p.lineTo(0,h);p.closePath();p.fill();
   for(let i=0;i<16;i++){const y=h*(.17+i*.048),x=w*(.07+Math.sin(i*.7)*.035);glow(p,x,y,w*.015,i%2?light:'#a77dee',.32);p.fillStyle=light+'55';p.beginPath();p.ellipse(x,y,3+i%3,1.7,0,0,TAU);p.fill();}p.restore();}
  for(let i=0;i<7;i++){const x=w*(.1+i*.14);line(p,`M${x} ${h}C${x-26} ${h*.78} ${x+31} ${h*.67} ${x-8} ${h*.5}`,light+'18',2);}
 }else if(config.scene==='shimmerfall'){
  moon(p,w*.76,h*.27,h*.105,gold,{rings:true});
  for(let i=0;i<12;i++){const side=i<6?i:12-i,x=i<6?w*(-.02+side*.045):w*(1.02-side*.045),height=h*(.2+rand()*.45);crystal(p,x,h,w*(.018+rand()*.025),height,i%2?light:'#bca6e5');}
  for(let i=0;i<6;i++){const x=w*(.15+i*.14);glow(p,x,h*.68,w*.045,light,.07);}
 }else if(config.scene==='atlantis'){
  moon(p,w*.73,h*.31,h*.073,gold,{rings:true});
  for(const side of[-1,1]){p.save();p.translate(side<0?0:w,0);p.scale(-side,1);
   for(let i=0;i<4;i++){const x=w*(.025+i*.065),height=h*(.65-i*.11);column(p,x,h,height,w*.025,gold,i===2);}
   p.strokeStyle=gold+'42';p.lineWidth=4;p.beginPath();p.moveTo(w*.023,h*.35);p.quadraticCurveTo(w*.12,h*.06,w*.22,h*.67);p.stroke();
   for(let i=0;i<7;i++)line(p,`M${w*(.01+i*.018)} ${h}q18 -40 2 -70t8 -50`,light+'25',1);p.restore();}
  p.strokeStyle=gold+'26';p.lineWidth=.8;for(let i=0;i<6;i++)p.strokeRect(w*.43+i*3,h*.78+i*2,w*.14-i*6,h*.22);
 }else if(config.scene==='aether'){
  moon(p,w*.72,h*.2,h*.09,gold);glow(p,w*.5,h*.9,w*.7,light,.15);
  island(p,w*.1,h*.48,w*.13,light);island(p,w*.87,h*.34,w*.14,gold);island(p,w*.61,h*.1,w*.06,light);
  for(const[x,y]of[[.08,.49],[.14,.49],[.84,.35],[.89,.35]]){const g=p.createLinearGradient(0,h*y,0,h);g.addColorStop(0,light+'62');g.addColorStop(1,light+'00');p.fillStyle=g;p.fillRect(x*w,y*h,w*.008,h*(1-y));}
 }else if(config.scene==='hellfire'){
  moon(p,w*.72,h*.26,h*.09,gold,{dark:true});glow(p,w*.5,h,w*.58,'#e98d51',.45);
  for(const side of[-1,1]){p.save();p.translate(side<0?0:w,0);p.scale(-side,1);for(let i=0;i<8;i++){const x=w*(-.02+i*.027),height=h*(.2+rand()*.5);p.fillStyle=i%2?'#201722':'#281e2b';p.beginPath();p.moveTo(x,h);p.lineTo(x-w*.015,h-height);p.lineTo(x+w*.008,h-height-12);p.lineTo(x+w*.025,h-height*.75);p.lineTo(x+w*.026,h);p.closePath();p.fill();line(p,`M${x+w*.008} ${h-height+6}L${x+w*.014} ${h-height*.45}l-3 20`,gold+'49',.8);}p.restore();}
 }else{
  moon(p,w*.5,h*.45,h*.18,gold,{dark:true});
  p.save();p.translate(w*.5,h*.45);p.rotate(-.28);p.scale(1,.4);
  for(let i=0;i<4;i++){p.strokeStyle=[light+'70',gold+'55','#af89d353','#d19fbe42'][i];p.lineWidth=i===0?2:1;p.beginPath();p.arc(0,0,h*(.35+i*.017),0,TAU);p.stroke();}p.restore();
  for(let i=0;i<9;i++)glow(p,rand()*w,rand()*h,w*.1,i%2?light:'#9569ae',.04);
 }
 p.restore();
 // Horizon scatter provides a shared physical waterline without flattening palettes.
 const rim=p.createLinearGradient(0,h-25,0,h);rim.addColorStop(0,light+'00');rim.addColorStop(1,light+'29');p.fillStyle=rim;p.fillRect(0,h-25,w,25);
}
async function actorAtlas(species,reduced,heroConfig=null){
 const fish=new Fish(species,256,192,{disableSpecialRolls:true,shinyChance:0});fish.x=256;fish.y=192;fish.scale=2;fish.facingScale=1;fish.direction=1;fish.crown=null;fish.isAquarium=true;fish._inTank=true;
 const frames=[];let left=512,top=384,right=0,bottom=0;
 for(let i=0;i<(reduced?1:8);i++){
  const c=canvas(512,384),p=c.getContext('2d',{willReadFrequently:true});fish.wiggleTimer=i*TAU/8;fish.auraTime=i*.25;
  if(heroConfig)paintRealmHero(p,heroConfig.id,i*TAU/8,heroConfig.colors);else fish.render(p);
  p.save();p.globalCompositeOperation='source-atop';p.globalAlpha=.16;p.fillStyle=heroConfig?.colors?.[3]||'#bddbea';p.fillRect(0,0,512,384);p.restore();
  const pixels=p.getImageData(0,0,512,384).data;
  for(let y=0;y<384;y+=2)for(let x=0;x<512;x+=2)if(pixels[(y*512+x)*4+3]>8){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}
  frames.push(c);
  if(i%2===1)await new Promise(requestAnimationFrame);
 }
 const bounds={x:Math.max(0,left-10),y:Math.max(0,top-10),w:Math.min(512,right-left+22),h:Math.min(384,bottom-top+22)};
 return{frames,bounds};
}
export class RealmCinematicScene{
 constructor(target,{realmId,reducedMotion=false}={}){
  this.canvas=target;this.ctx=target.getContext('2d',{alpha:false});this.config=REALM_CINEMATICS[realmId];this.reduced=reducedMotion;this.actors=[];this.disposed=false;this.resize();
  this.ready=this.prepareActors();
 }
 async prepareActors(){
  const catalog=[...FISH_SPECIES,...LEGENDARY_SPECIES];
  for(const[index,id]of this.config.creatures.entries()){if(this.disposed)return;const species=catalog.find(s=>s.id===id);if(!species)continue;const atlas=await actorAtlas(species,this.reduced,index===0?this.config:null);if(this.disposed){atlas.frames.forEach(c=>c.width=1);return;}this.actors.push(atlas);}
 }
 resize(){
  const r=this.canvas.getBoundingClientRect();this.w=Math.max(1,r.width);this.h=Math.max(1,r.height);this.horizon=this.h*(this.w<600?.71:.68);
  this.ratio=Math.min(devicePixelRatio||1,this.w<600?1.25:1.5);this.canvas.width=Math.ceil(this.w*this.ratio);this.canvas.height=Math.ceil(this.h*this.ratio);
  const scale=Math.min(1,1280/this.w);this.skyLayer=canvas(this.w*scale,this.horizon*scale);this.backdrop=canvas(this.w*scale,this.horizon*scale);this.reflectionLayer=canvas(this.w*scale,this.horizon*scale);
  const p=this.backdrop.getContext('2d');p.scale(scale,scale);atmosphere(p,this.w,this.horizon,this.config);
  const rand=random(916+this.config.id);
  this.stars=Array.from({length:this.w<600?180:380},(_,i)=>({
   x:rand(),
   y:rand(),
   r:.3+rand()*.95,
   phase:rand()*TAU,
   speed:.35+rand()*.55,
   drift:(.0016 + (i%3)*.0012)*(rand()<.5?.85:1.15),
  }));
  this.skyClouds=Array.from({length:this.w<600?7:12},(_,i)=>({
   x:rand(),
   y:.1 + rand()*.55,
   rx:.13 + rand()*.18,
   ry:.035 + rand()*.045,
   speed:.0045 + rand()*.0075,
   alpha:.04 + rand()*.055,
   hue:i%2===0?this.config.colors[3]:this.config.colors[2],
   phase:rand()*TAU,
  }));
  this.meteors=createCutsceneMeteors(rand,this.config.colors);
  this.glints=Array.from({length:72},(_,i)=>({x:rand(),z:(i+rand())/72,span:.007+rand()*.052,phase:rand()*TAU}));
 }
 sky(time){
  const p=this.skyLayer.getContext('2d'),w=this.w,hh=this.horizon,t=this.reduced?0:time,[,mid,gold,light]=this.config.colors,s=this.skyLayer.width/w;
  p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,this.skyLayer.width,this.skyLayer.height);p.drawImage(this.backdrop,0,0);p.setTransform(s,0,0,s,0,0);
  p.save();p.globalCompositeOperation='screen';

  // Softly drifting translucent celestial cloud layers tinted to the realm
  for(const cl of this.skyClouds||[]){
   const cx=((cl.x + t*cl.speed)%1.3 - .15)*w;
   const cy=cl.y*hh + Math.sin(t*.25 + cl.phase)*hh*.022;
   const rx=cl.rx*w, ry=cl.ry*hh;
   p.save();
   p.translate(cx,cy);
   p.scale(1, ry/Math.max(1,rx));
   glow(p,0,0,rx,cl.hue,cl.alpha*(.85+.15*Math.sin(t*.4+cl.phase)));
   p.restore();
  }

  // Slowly drifting parallax starfield with bright starlight flares
  for(const point of this.stars){
   const sx=((point.x + t*point.drift)%1)*w;
   const sy=point.y*hh;
   const pulse=.5+.5*Math.sin(t*point.speed+point.phase);
   p.globalAlpha=.14+pulse*pulse*.62;
   p.fillStyle=point.r>.92?gold:light;
   p.beginPath();p.arc(sx,sy,point.r,0,TAU);p.fill();
   if(point.r>.96)star(p,sx,sy,2.4+pulse*.9,light);
  }
  p.globalAlpha=1;

  // Color-shifting luminous aurora field anchored to the realm's primary theme behind the realm name
  drawRealmAuroraField(p,w,hh,t,this.config.id,this.reduced);

  // Realm-tailored live sky phenomenon layers
  if(this.config.scene==='shoals'){
   // Radiant dawn sun-ray beams & floating pearl-gold dust
   for(let i=0;i<5;i++){
    const bx=w*(.22+i*.15)+Math.sin(t*.2+i)*18;
    p.save();p.globalAlpha=.045+.025*Math.sin(t*.5+i);
    const rg=p.createLinearGradient(bx,0,bx+30,hh);
    rg.addColorStop(0,gold+'88');rg.addColorStop(1,light+'00');
    p.fillStyle=rg;
    p.beginPath();p.moveTo(bx-14,0);p.lineTo(bx+26,0);p.lineTo(bx+88,hh);p.lineTo(bx-20,hh);p.closePath();p.fill();
    p.restore();
   }
  } else if(this.config.scene==='bioluminescence'){
   // Bioluminescent Expanse aurora arches & rising cyan/lavender spores
   for(let i=0;i<3;i++){
    const ay=hh*(.22+i*.16)+Math.sin(t*.28+i)*10;
    p.globalAlpha=.07+.03*Math.sin(t*.6+i);
    p.strokeStyle=i%2?'#81d7d8':'#b18ef0';p.lineWidth=14-i*3;
    p.beginPath();p.moveTo(-w*.1,ay);p.bezierCurveTo(w*.28,ay-hh*.18,w*.68,ay+hh*.15,w*1.1,ay-hh*.06);p.stroke();
   }
  } else if(['shimmerfall','aether','chrono'].includes(this.config.scene)){
   for(let i=0;i<4;i++){const y=hh*(.14+i*.145),phase=t*.17+i*1.4;p.globalAlpha=.065+.025*Math.sin(t*.45+i);p.strokeStyle=i%2?gold:light;
    for(let j=0;j<5;j++){p.lineWidth=j===2?.8:2.2;p.beginPath();p.moveTo(-w*.1,y+Math.sin(phase)*hh*.05+j*2);p.bezierCurveTo(w*.2,y-hh*.15+Math.sin(phase+1)*hh*.03,w*.47,y+hh*.2,w*.63,y+Math.sin(phase+2)*hh*.05);p.bezierCurveTo(w*.81,y-hh*.15,w*.93,y+hh*.13,w*1.1,y+hh*.02);p.stroke();}}
  } else if(this.config.scene==='atlantis'){
   // Submerged royal sun-shafts cutting through emerald sky mist
   for(let i=0;i<4;i++){
    const sx=w*(.18+i*.21)+Math.sin(t*.18+i)*15;
    p.globalAlpha=.05+.02*Math.sin(t*.5+i);p.fillStyle=gold+'70';
    p.beginPath();p.moveTo(sx,0);p.lineTo(sx+28,0);p.lineTo(sx-22,hh);p.lineTo(sx-54,hh);p.closePath();p.fill();
   }
  } else if(this.config.scene==='hellfire'){
   // Swirling ash haze & volcanic horizon flare
   glow(p,w*.5,hh*.92,w*.48,'#f97316',.08+.04*Math.sin(t*.8));
  }

  const falling=this.config.scene==='shimmerfall',embers=this.config.scene==='hellfire';
  for(let i=0;i<(falling?32:18);i++){
   const phase=((t*(falling?.072:.022)+i*.173)%1+1)%1,x=((i*.61803)%1)*w,y=(embers?1-phase:phase)*hh;
   p.globalAlpha=Math.sin(phase*Math.PI)*.48;
   if(falling){p.strokeStyle=light+'6c';p.lineWidth=.7;p.beginPath();p.moveTo(x,y-26);p.lineTo(x-5,y);p.stroke();star(p,x-5,y,2,gold);}
   else{glow(p,x+Math.sin(t*.25+i)*22,y,2.2+i%2,embers?'#f0b371':light,.85);}
  }
  if(this.config.scene==='chrono'){
   // Slowly spinning void eclipse ring with lowkey flowing celestial wisps
   p.save();
   p.translate(w*.5,hh*.45);
   const ringR=hh*.37;
   const tilt=-.28 + Math.sin(t*.12)*.018;
   p.rotate(tilt);

   // Subtle counter-rotating gossamer cosmic wisps curling around the void ring
   for(let wIdx=0;wIdx<6;wIdx++){
    const baseAng=wIdx*(TAU/6) + t*(wIdx%2===0?.095:-.062);
    const arcSpan=.55 + (wIdx%3)*.18;
    const rad=ringR*(.93 + (wIdx%3)*.085);
    const col=wIdx%3===0?light:wIdx%3===1?'#c4b5fd':gold;
    p.save();
    p.lineCap='round';
    p.beginPath();
    const steps=16;
    for(let s=0;s<=steps;s++){
     const frac=s/steps;
     const a=baseAng + frac*arcSpan;
     const flutter=Math.sin(frac*Math.PI)*(Math.sin(t*.7 + wIdx*1.7 + frac*4)*hh*.016);
     const rx=(rad + flutter)*Math.cos(a);
     const ry=(rad*.4 + flutter*.55)*Math.sin(a) - Math.sin(frac*Math.PI)*hh*.012;
     if(s===0)p.moveTo(rx,ry);else p.lineTo(rx,ry);
    }
    p.strokeStyle=col;
    p.globalAlpha=.11 + .07*Math.sin(t*.5 + wIdx);
    p.lineWidth=4.2 - (wIdx%2)*1.2;
    p.stroke();
    p.globalAlpha=.24 + .09*Math.sin(t*.5 + wIdx);
    p.lineWidth=1.15;
    p.stroke();
    p.restore();
   }

   // Slowly rotating fine astronomical ring markings in tilted perspective
   p.save();
   p.scale(1,.4);
   p.rotate(t*.075);
   for(let i=0;i<36;i++){
    const a=i*TAU/36,r=hh*.39;
    p.globalAlpha=i%3?.22:.52;
    p.strokeStyle=i%3?light:gold;
    p.lineWidth=.9;
    p.beginPath();
    p.moveTo(Math.cos(a)*r,Math.sin(a)*r);
    p.lineTo(Math.cos(a)*(r+(i%3?5:13)),Math.sin(a)*(r+(i%3?5:13)));
    p.stroke();
   }
   p.restore();
   p.restore();
  }

  // Slow celestial pulse & varied, true-tangent curved shooting stars sweeping across the sky
  glow(p,w*.48,hh*.55,w*.42,light,.045+.025*Math.sin(t*.65));
  if(!this.reduced){
   for(let mi=0;mi<(this.meteors||[]).length;mi++){
    const m=this.meteors[mi];
    const cycle=((t-m.offset)%m.period+m.period)%m.period;
    if(cycle>=m.duration)continue;
    const f=cycle/m.duration;
    // Asymmetric brightness curve: swift luminous ignition peaking around f=0.35, silky fade out
    const env=Math.pow(Math.sin(f*Math.PI),.78)*(1-f*.28);
    const tailLen=Math.min(f*.92,m.tailSpan*(.55+.45*Math.sin(f*Math.PI)));
    const uStart=Math.max(0,f-tailLen);
    const head=sampleShootingStarPath(m,f,w,hh);
    const tailEnd=sampleShootingStarPath(m,uStart,w,hh);
    if(Math.hypot(head.x-tailEnd.x,head.y-tailEnd.y)<1.5)continue;

    // Sample exact points along the curved trajectory so the wake always aligns with flight direction
    const segs=8;
    const pts=[];
    for(let s=0;s<=segs;s++)pts.push(sampleShootingStarPath(m,uStart+(f-uStart)*(s/segs),w,hh));

    p.save();
    p.lineCap='round';
    p.lineJoin='round';

    // Outer soft atmospheric bloom wake
    const outerGrad=p.createLinearGradient(tailEnd.x,tailEnd.y,head.x,head.y);
    outerGrad.addColorStop(0,m.tint+'00');
    outerGrad.addColorStop(.55,m.tint+'44');
    outerGrad.addColorStop(1,m.tint+'bb');
    p.globalAlpha=env*.58;
    p.strokeStyle=outerGrad;
    p.lineWidth=m.width*3.2;
    p.beginPath();
    pts.forEach((pt,idx)=>idx?p.lineTo(pt.x,pt.y):p.moveTo(pt.x,pt.y));
    p.stroke();

    // Inner razor-crisp hot needle core along the exact curved path
    const coreGrad=p.createLinearGradient(tailEnd.x,tailEnd.y,head.x,head.y);
    coreGrad.addColorStop(0,m.tint+'00');
    coreGrad.addColorStop(.35,m.tint+'99');
    coreGrad.addColorStop(.82,m.core+'ee');
    coreGrad.addColorStop(1,'#ffffff');
    p.globalAlpha=env*.94;
    p.strokeStyle=coreGrad;
    p.lineWidth=m.width;
    p.beginPath();
    pts.forEach((pt,idx)=>idx?p.lineTo(pt.x,pt.y):p.moveTo(pt.x,pt.y));
    p.stroke();

    // Soft glowing head flare + delicate 4-point star glint
    glow(p,head.x,head.y,6.5+m.width*2.6,m.tint,env*.75);
    p.globalAlpha=env*.96;
    star(p,head.x,head.y,2.2+m.width*.95,m.core);

    // Subtle lingering spark dust along the true trajectory
    for(let k=1;k<=m.sparks;k++){
     const su=f - tailLen*(k/(m.sparks+1.2));
     if(su<=0.02)continue;
     const sp=sampleShootingStarPath(m,su,w,hh);
     const driftX=Math.sin(t*5+mi*3+k*2.1)*(1.8+k*.6);
     const driftY=Math.cos(t*4+mi*2+k*1.7)*(1.5+k*.5)+k*.8;
     const sAlpha=env*(1-k/(m.sparks+1.4))*.72;
     p.globalAlpha=sAlpha;
     p.fillStyle=k%2?m.core:m.tint;
     p.beginPath();
     p.arc(sp.x+driftX,sp.y+driftY,.75+(m.sparks-k)*.18,0,TAU);
     p.fill();
    }
    p.restore();
   }
  }
  p.restore();
 }
 reflections(time){
  const p=this.reflectionLayer.getContext('2d'),w=this.w,hh=this.horizon,t=this.reduced?0:time,s=this.reflectionLayer.width/w;
  p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,this.reflectionLayer.width,this.reflectionLayer.height);p.drawImage(this.skyLayer,0,0);p.setTransform(s,0,0,s,0,0);
  for(const[ i,actor]of this.actors.entries()){
   const x=w*([.22,.8,.62][i])+Math.sin(t*.073+i*2)*w*.055,y=hh*([.78,.78,.9][i])+Math.sin(t*.22+i)*this.h*.014;
   const dw=Math.min(w*[.38,.13,.09][i],[470,185,130][i]),dh=dw*actor.bounds.h/actor.bounds.w,index=this.reduced?0:(t*.7+i)%actor.frames.length,base=Math.floor(index),blend=index-base;
   p.save();p.translate(x,y);if(i===1)p.scale(-1,1);p.globalAlpha=[.72,.58,.46][i]*(1-blend);const b=actor.bounds;p.drawImage(actor.frames[base],b.x,b.y,b.w,b.h,-dw/2,-dh/2,dw,dh);
   if(blend>0){p.globalAlpha=[.72,.58,.46][i]*blend;p.drawImage(actor.frames[(base+1)%actor.frames.length],b.x,b.y,b.w,b.h,-dw/2,-dh/2,dw,dh);}p.restore();
  }
 }
 render(time=0){
  if(this.disposed)return;const p=this.ctx,w=this.w,h=this.h,hh=this.horizon,water=h-hh,t=this.reduced?0:time,[dark,mid,gold,light]=this.config.colors;
  this.sky(time);this.reflections(time);p.setTransform(this.ratio,0,0,this.ratio,0,0);p.fillStyle=dark;p.fillRect(0,0,w,h);p.drawImage(this.skyLayer,0,0,w,hh);
  const sea=p.createLinearGradient(0,hh,0,h);sea.addColorStop(0,mid);sea.addColorStop(.12,dark);sea.addColorStop(1,'#020711');p.fillStyle=sea;p.fillRect(0,hh,w,water);
  p.save();p.globalCompositeOperation='screen';
  // A genuine mirrored scene, refracted into moving horizontal ribbons.
  const ratio=this.skyLayer.width/w,bands=this.w<600?54:78;
  for(let i=0;i<bands;i++){const z=i/bands,dy=water/bands+.3,sourceY=hh-(z*water+dy)*1.45,sourceH=dy*1.45;if(sourceY<0)continue;
   const drift=Math.sin(t*.65+z*33)*(1.2+z*14)+Math.sin(t*.31+z*12)*z*7;p.globalAlpha=.4*Math.pow(1-z,1.2);p.drawImage(this.reflectionLayer,0,sourceY*ratio,this.reflectionLayer.width,sourceH*ratio,drift,hh+z*water,w,dy);
  }
  const swell=ease((time-6)/1.6)*(1-ease((time-12)/2));glow(p,w*.5,hh+10,w*.26,gold,.08+swell*.13);
  for(const g of this.glints){const z=g.z,x=g.x*w+Math.sin(t*.23+g.phase)*w*.018,y=hh+Math.pow(z,1.55)*water,span=w*g.span*(.15+z*1.7),fold=Math.sin(t*.8+g.phase);
   p.globalAlpha=(.055+.12*(.5+.5*fold))*(1-z*.4);p.strokeStyle=g.z>.7?light:(g.phase>3?gold:light);p.lineWidth=.5+z*.7;p.beginPath();p.moveTo(x-span,y);p.bezierCurveTo(x-span*.2,y+fold*(1+z*2),x+span*.4,y-fold*(1+z),x+span,y);p.stroke();
  }
  p.globalAlpha=.45;p.strokeStyle=light;p.lineWidth=.65;p.beginPath();p.moveTo(0,hh);p.bezierCurveTo(w*.3,hh+Math.sin(t*.45)*1.3,w*.65,hh-1,w,hh);p.stroke();p.restore();

  const impact=Math.max(0,time-this.config.revealAt);if(!this.reduced&&time>=this.config.revealAt&&impact<1.7){p.save();p.globalCompositeOperation='screen';const strength=(1-impact/1.7)**2;glow(p,w*.5,h*.33,Math.min(w,h)*(.2+impact*.5),gold,strength*.19);p.strokeStyle=light+'55';p.globalAlpha=strength*.6;p.lineWidth=1.4;p.beginPath();p.ellipse(w*.5,hh+5,w*(.06+impact*.45),8+impact*25,0,0,TAU);p.stroke();for(let i=0;i<28;i++){const a=i*TAU/28,r=(15+impact*150)*(1+i%3*.2);star(p,w*.5+Math.cos(a)*r,h*.3+Math.sin(a)*r*.6,1.2+i%2,gold);}p.restore();}
  const shade=p.createRadialGradient(w*.5,h*.41,Math.min(w,h)*.16,w*.5,h*.45,Math.max(w,h)*.74);shade.addColorStop(0,'#00000000');shade.addColorStop(.55,'#00000012');shade.addColorStop(1,'#000000b3');p.fillStyle=shade;p.fillRect(0,0,w,h);
 }
 destroy(){this.disposed=true;for(const a of this.actors)for(const c of a.frames)c.width=1;this.actors=[];this.skyLayer.width=1;this.backdrop.width=1;this.reflectionLayer.width=1;}
}
