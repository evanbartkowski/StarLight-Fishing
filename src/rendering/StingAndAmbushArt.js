import {drawCrabAnatomy} from './AquaticAnatomy.js';
const TAU = Math.PI * 2;

export function drawCrabAmbush(ctx,threat,r,t){
 const state=threat.ambushState,reduced=!!globalThis.__starlightSettings?.reducedMotion;
 ctx.save();if(state==='hidden'){ctx.globalAlpha*=.84;ctx.translate(0,r*.12);ctx.scale(.95,.74);}else if(state==='telegraph'&&!reduced)ctx.translate(Math.sin(t*7)*.7,-r*.08);else if(state==='lunge'){ctx.translate(r*.08,0);ctx.scale(1.08,.94);}
 ctx.scale(r/27,r/31);
 drawCrabAnatomy(ctx,{name:threat.name||'Stone Crab',zone:threat.zone,eyeColor:state==='telegraph'?'#ef8b85':'#dfc392'},threat.color||'#657e82',threat.glow||'#b6d0b4','#698c91',t,threat);
 ctx.restore();
}

export function drawJellyStingBellAccents(ctx, threat, r, t) {
  if (!threat.hasStingTrail) return;
  ctx.save();
  ctx.fillStyle = threat.glow || '#e879f9';
  ctx.globalAlpha *= 0.85;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(i * r * 0.18, -r * 0.28 + Math.abs(i) * 1.6 + Math.sin(t * 3 + i) * 1.2, 2.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
