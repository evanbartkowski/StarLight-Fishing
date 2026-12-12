export const DISCOVERY_NAMES = {
  tide_purse: 'Tidekeeper’s Gold Purse',
  memory_bottle: 'A Message from the Current',
  star_fragment: 'A Fallen Star Fragment',
  gem_cache: 'Starlight Gem Cache',
  loot_crate: 'Sealed Mystery Crate',
  rare_treasure: 'Sunken Heirloom Treasure',
};
export function discoverySVG(kind) {
  const art = kind === 'gem_cache'
    ? '<polygon points="80,20 116,44 128,88 100,132 60,132 32,88 44,44" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="2.5"/><polygon points="80,20 100,66 80,126 60,66" fill="#7dd3fc" opacity=".75"/><path d="M44 44l36 22 36-22M32 88l48-22 48 22" stroke="#f0f9ff" stroke-width="1.6" fill="none"/><path d="M80 42l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fef08a"/>'
    : kind === 'loot_crate'
      ? '<rect x="34" y="46" width="92" height="78" rx="10" fill="#92400e" stroke="#f59e0b" stroke-width="3"/><rect x="34" y="46" width="92" height="22" rx="6" fill="#b45309" stroke="#fde68a" stroke-width="2"/><path d="M56 46v78M104 46v78" stroke="#facc15" stroke-width="4"/><circle cx="80" cy="70" r="9" fill="#fef08a" stroke="#78350f" stroke-width="2.5"/><circle cx="80" cy="70" r="3" fill="#0f172a"/>'
      : kind === 'rare_treasure'
        ? '<path d="M52 38h56l-8 44c-3 18-10 26-20 26s-17-8-20-26z" fill="#f59e0b" stroke="#fef08a" stroke-width="2.5"/><path d="M62 108h36v14H62zM48 122h64v12H48z" fill="#d97706" stroke="#fde68a" stroke-width="2"/><circle cx="80" cy="64" r="9" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2"/><path d="M80 46l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/>'
        : kind === 'tide_purse'
          ? '<path d="M58 45 L102 45 L94 63 Q129 93 112 119 Q80 140 48 119 Q31 93 66 63Z" fill="#b191d9" stroke="#f6ddb0" stroke-width="2"/><path d="M61 61 Q80 71 99 61 M68 45 L62 27 L80 37 L99 27 L93 45" fill="#e9cc92" stroke="#fff0c6" stroke-width="2"/><path d="M80 82 L86 96 L101 100 L86 106 L80 122 L74 106 L59 100 L74 96Z" fill="#fff1bd"/>'
          : kind === 'memory_bottle'
            ? '<path d="M67 29 L93 29 L93 57 Q117 67 115 101 L109 128 Q80 141 51 128 L45 101 Q43 67 67 57Z" fill="#87d9df" fill-opacity=".8" stroke="#d5ffff" stroke-width="2.5"/><path d="M65 23 L95 23 L93 40 L67 40Z" fill="#c99e7c"/><path d="M63 76 L99 70 L102 116 L66 121Z" fill="#fff0d3"/><path d="M72 85 L94 81 M73 94 L92 91 M74 103 L95 100" stroke="#b493aa" stroke-width="2"/><path d="M54 76 Q50 89 54 104" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'
            : '<path d="M80 17 L96 59 L140 74 L104 97 L107 143 L80 117 L51 143 L55 97 L20 74 L64 59Z" fill="#dfc1ff" stroke="#fff4c7" stroke-width="2"/><path d="M80 17 L80 88 L140 74 M80 88 L107 143 M80 88 L20 74 M80 88 L51 143" stroke="#fff7de" stroke-width="1.5"/><path d="M80 52 L89 78 L115 84 L89 94 L80 118 L72 94 L48 84 L72 78Z" fill="#fff9db"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" aria-hidden="true">${art}</svg>`;
}
function star(ctx,x,y,r,color) { ctx.fillStyle=color; ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+1,y-1,x+r,y);ctx.quadraticCurveTo(x+1,y+1,x,y+r);ctx.quadraticCurveTo(x-1,y+1,x-r,y);ctx.quadraticCurveTo(x-1,y-1,x,y-r);ctx.fill(); }
export function drawCompanionAction(ctx, action, color, light, time) {
  if (!action) return;
  const t = action.time, fade = Math.min(1,t*3,(action.duration-t)*2);
  ctx.save(); ctx.globalAlpha *= Math.max(0,fade);
  if (action.kind === 'fire') {
    // Harmless, soft elemental breath curls away from the rigging.
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<18;i++) { const p=(t*.9+i/18)%1,x=15+p*49,y=-6-Math.sin(p*Math.PI)*11+Math.sin(i*2+t*4)*3,r=(1-p)*7+1;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,light);g.addColorStop(.45,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2); }
  } else if(action.kind==='butterflies') {
    for(let i=0;i<3;i++){ const x=Math.cos(t*1.6+i*2)*29,y=-23+Math.sin(t*2+i*3)*12,w=1+Math.abs(Math.sin(t*18+i))*4;ctx.fillStyle=i%2?light:color;ctx.beginPath();ctx.ellipse(x-w,y,w,3,-.4,0,Math.PI*2);ctx.ellipse(x+w,y,w,3,.4,0,Math.PI*2);ctx.fill(); }
  } else if(action.kind==='affection') {
    for(let i=0;i<4;i++){const p=(t*.55+i*.25)%1,x=Math.sin(i*4+t)*18,y=-10-p*35;ctx.fillStyle=i%2?'#ffd3e7':light;ctx.globalAlpha=fade*(1-p);ctx.beginPath();ctx.moveTo(x,y+3);ctx.bezierCurveTo(x-9,y-3,x-4,y-9,x,y-5);ctx.bezierCurveTo(x+4,y-9,x+9,y-3,x,y+3);ctx.fill();}
  } else for(let i=0;i<8;i++) {
    const a=t*.9+i*Math.PI/4, r=17+Math.sin(t*1.4+i)*9, x=Math.cos(a)*r, y=-10+Math.sin(a)*r*.65;
    if(action.kind==='pearls'||action.kind==='lanterns'){ctx.fillStyle=light;ctx.beginPath();ctx.arc(x,y,action.kind==='pearls'?2.8:2,0,Math.PI*2);ctx.fill();}
    else if(action.kind==='flowers'){for(let n=0;n<5;n++){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x+Math.cos(n*1.256)*3,y+Math.sin(n*1.256)*3,2.7,2,0,0,Math.PI*2);ctx.fill();}star(ctx,x,y,1.5,light);}
    else if(action.kind==='feathers'){ctx.fillStyle=light;ctx.beginPath();ctx.ellipse(x,y,1.5,5,a,0,Math.PI*2);ctx.fill();}
    else star(ctx,x,y,2+Math.sin(time*4+i),i%2?color:light);
  }
  ctx.restore();
}
