const realmTints = ['#5eead4', '#c084fc', '#93c5fd', '#2dd4bf', '#e0e7ff', '#fb7185', '#a78bfa'];

function isReducedMotion() {
  return Boolean(
    globalThis.__starlightSettings?.reducedMotion
    || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  );
}

function drawLightningBolt(ctx, x0, y0, x1, y1, seed, alpha, width = 2.2) {
  if (alpha <= 0.02) return;
  const segments = 7;
  const pts = [{ x: x0, y: y0 }];
  for (let i = 1; i < segments; i++) {
    const f = i / segments;
    const jitter = Math.sin(seed * 19.7 + i * 7.3) * (1 - Math.abs(f - 0.5) * 1.4) * 34;
    pts.push({ x: x0 + (x1 - x0) * f + jitter, y: y0 + (y1 - y0) * f });
  }
  pts.push({ x: x1, y: y1 });

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Outer electric violet-cyan atmospheric bloom (no shadowBlur)
  ctx.strokeStyle = `rgba(125, 211, 252, ${(alpha * 0.34).toFixed(3)})`;
  ctx.lineWidth = width * 4.2;
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();

  // Mid electric arc
  ctx.strokeStyle = `rgba(196, 181, 253, ${(alpha * 0.72).toFixed(3)})`;
  ctx.lineWidth = width * 1.9;
  ctx.stroke();

  // Crisp incandescent core
  ctx.strokeStyle = `rgba(248, 250, 252, ${Math.min(1, alpha * 0.96).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.1, width * 0.85);
  ctx.stroke();

  // Secondary fork splitting off mid-bolt
  const forkStart = pts[3];
  const forkMid = { x: forkStart.x + (seed % 2 ? 22 : -22), y: forkStart.y + (y1 - y0) * 0.16 };
  const forkEnd = { x: forkMid.x + (seed % 2 ? 16 : -18), y: forkMid.y + (y1 - y0) * 0.18 };
  ctx.strokeStyle = `rgba(186, 230, 253, ${(alpha * 0.65).toFixed(3)})`;
  ctx.lineWidth = Math.max(0.9, width * 0.65);
  ctx.beginPath();
  ctx.moveTo(forkStart.x, forkStart.y);
  ctx.lineTo(forkMid.x, forkMid.y);
  ctx.lineTo(forkEnd.x, forkEnd.y);
  ctx.stroke();
  ctx.restore();
}

export function drawEventAtmosphere(ctx, event, time, width, height, surfaceY, cameraY, realm = 1, options = {}) {
  const deadCalmMix = Number.isFinite(options?.deadCalmMix) ? Math.max(0, Math.min(1, options.deadCalmMix)) : null;
  const fadingDeadCalm = (!event || !event.active) && deadCalmMix !== null && deadCalmMix > 0.01;
  if (!fadingDeadCalm && (!event || !event.active)) return;
  const renderEvent = fadingDeadCalm ? { id: 'dead_calm', active: true } : event;
  const reduced = isReducedMotion();
  const t = reduced ? 0 : (Number.isFinite(time) ? time : 0);
  const tint = realmTints[realm - 1] || realmTints[0];
  const drawSurfaceY = surfaceY - cameraY;
  const skyVisible = drawSurfaceY > -40;
  const skyBottom = Math.max(0, Math.min(height, drawSurfaceY));

  ctx.save();
  try {
    if (renderEvent.id === 'aurora_borealis') {
      // Subtle atmospheric emerald-violet ambient wash
      const wash = ctx.createLinearGradient(0, 0, 0, height);
      wash.addColorStop(0, 'rgba(4, 120, 87, 0.14)');
      wash.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
      wash.addColorStop(1, 'rgba(15, 23, 42, 0.04)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      const curtainColors = [
        ['rgba(52, 211, 153, 0)', 'rgba(52, 211, 153, 0.34)', 'rgba(56, 189, 248, 0.18)', 'rgba(167, 139, 250, 0)'],
        ['rgba(167, 139, 250, 0)', 'rgba(167, 139, 250, 0.28)', 'rgba(244, 114, 182, 0.16)', 'rgba(52, 211, 153, 0)'],
        ['rgba(94, 234, 212, 0)', 'rgba(94, 234, 212, 0.30)', 'rgba(125, 211, 252, 0.14)', 'rgba(99, 102, 241, 0)'],
      ];

      const ceiling = skyVisible ? Math.max(height * 0.45, skyBottom) : height * 0.7;
      for (let band = 0; band < 3; band++) {
        const baseY = Math.min(ceiling * (0.28 + band * 0.22), Math.max(46, skyBottom - 26 - band * 18));
        const ribbonH = Math.max(48, Math.min(115, ceiling * 0.45));
        const cols = curtainColors[band];
        const grad = ctx.createLinearGradient(0, baseY - ribbonH * 0.65, 0, baseY + ribbonH * 0.5);
        grad.addColorStop(0, cols[0]);
        grad.addColorStop(0.38, cols[1]);
        grad.addColorStop(0.72, cols[2]);
        grad.addColorStop(1, cols[3]);

        // Flowing vertical drapery folds
        ctx.fillStyle = grad;
        ctx.beginPath();
        const step = Math.max(16, Math.round(width / 36));
        for (let x = 0; x <= width + step; x += step) {
          const wave = Math.sin(x * 0.008 + t * (0.35 + band * 0.1) + band * 1.9) * 22
            + Math.cos(x * 0.017 - t * 0.22 + band) * 9;
          const topY = baseY - ribbonH * 0.62 + wave;
          if (x === 0) ctx.moveTo(x, topY);
          else ctx.lineTo(x, topY);
        }
        for (let x = width + step; x >= 0; x -= step) {
          const wave = Math.sin(x * 0.008 + t * (0.35 + band * 0.1) + band * 1.9) * 26
            + Math.cos(x * 0.014 + t * 0.18 + band) * 10;
          ctx.lineTo(x, baseY + ribbonH * 0.42 + wave);
        }
        ctx.closePath();
        ctx.fill();

        // Vertical shimmering aurora light rays rising softly inside each curtain
        const rayStep = Math.max(24, Math.round(width / 22));
        for (let rx = 12; rx < width; rx += rayStep) {
          const wave = Math.sin(rx * 0.008 + t * (0.35 + band * 0.1) + band * 1.9) * 22;
          const shimmer = 0.08 + 0.14 * (0.5 + 0.5 * Math.sin(t * 1.6 + rx * 0.03 + band));
          const rayTop = Math.max(0, baseY - ribbonH * 0.82 + wave);
          const rayBot = baseY + ribbonH * 0.24 + wave;
          const rg = ctx.createLinearGradient(rx, rayTop, rx, rayBot);
          rg.addColorStop(0, 'rgba(167, 243, 208, 0)');
          rg.addColorStop(0.55, band === 1 ? `rgba(216, 180, 254, ${shimmer.toFixed(3)})` : `rgba(110, 231, 183, ${shimmer.toFixed(3)})`);
          rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.strokeStyle = rg;
          ctx.lineWidth = 4.5 + (rx % 3) * 2;
          ctx.beginPath();
          ctx.moveTo(rx, rayTop);
          ctx.lineTo(rx - 4, rayBot);
          ctx.stroke();
        }

        // Crisp luminous lower aurora edge filament
        ctx.strokeStyle = band === 1 ? 'rgba(244, 180, 224, 0.34)' : 'rgba(167, 243, 208, 0.42)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const wave = Math.sin(x * 0.008 + t * (0.35 + band * 0.1) + band * 1.9) * 24
            + Math.cos(x * 0.014 + t * 0.18 + band) * 9;
          const ly = baseY + ribbonH * 0.16 + wave;
          if (x === 0) ctx.moveTo(x, ly);
          else ctx.lineTo(x, ly);
        }
        ctx.stroke();
      }

      // Shimmering aurora reflection streaks mirrored across the water surface
      if (drawSurfaceY > -40 && drawSurfaceY < height + 20) {
        for (let i = 0; i < 16; i++) {
          const rx = ((i * 97 + Math.sin(t * 0.55 + i) * 24) % width + width) % width;
          const ry = drawSurfaceY + 5 + (i % 5) * 7.5;
          const rw = 22 + (i % 4) * 14;
          const a = (1 - (i % 5) * 0.16) * (0.22 + 0.1 * Math.sin(t * 1.4 + i));
          ctx.fillStyle = i % 3 === 0
            ? `rgba(52, 211, 153, ${a.toFixed(3)})`
            : i % 3 === 1
              ? `rgba(167, 139, 250, ${a.toFixed(3)})`
              : `rgba(56, 189, 248, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(rx, ry, rw, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Drifting celestial star-motes in the aurora sky
      for (let i = 0; i < 20; i++) {
        const sx = ((i * 151 + Math.sin(t * 0.25 + i) * 18) % width + width) % width;
        const sy = ((i * 67 + t * 4) % Math.max(80, skyBottom || height));
        const twinkle = 0.28 + 0.48 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7));
        ctx.fillStyle = i % 2 ? `rgba(167, 243, 208, ${twinkle.toFixed(3)})` : `rgba(221, 214, 254, ${twinkle.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.3 + (i % 2) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (renderEvent.id === 'blood_moon') {
      // Deep crimson lunar veil across sky and upper water
      const wash = ctx.createLinearGradient(0, 0, 0, height);
      wash.addColorStop(0, 'rgba(127, 29, 29, 0.20)');
      wash.addColorStop(0.55, 'rgba(159, 18, 57, 0.13)');
      wash.addColorStop(1, 'rgba(69, 10, 10, 0.06)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      const moonX = width * 0.76;
      const moonY = Math.max(46, Math.min(height * 0.42, drawSurfaceY - 102));
      const moonR = Math.min(44, Math.max(26, width * 0.038));

      if (drawSurfaceY > -60) {
        // Multi-ring scarlet lunar corona
        const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.7, moonX, moonY, moonR * 3.1);
        halo.addColorStop(0, 'rgba(248, 113, 113, 0.44)');
        halo.addColorStop(0.42, 'rgba(225, 29, 72, 0.18)');
        halo.addColorStop(1, 'rgba(159, 18, 57, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR * 3.1, 0, Math.PI * 2);
        ctx.fill();

        // Sculpted crimson moon body with soft gradient & lunar maria
        const disc = ctx.createRadialGradient(moonX - moonR * 0.28, moonY - moonR * 0.28, moonR * 0.15, moonX, moonY, moonR);
        disc.addColorStop(0, '#fecdd3');
        disc.addColorStop(0.32, '#fb7185');
        disc.addColorStop(0.76, '#be123c');
        disc.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = disc;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
        ctx.fill();

        // Subtle dark crimson lunar seas / craters clipped inside moon disc
        ctx.save();
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = 'rgba(127, 29, 29, 0.34)';
        for (const [ox, oy, rx, ry] of [[-0.25, -0.18, 0.28, 0.22], [0.22, 0.12, 0.34, 0.25], [-0.08, 0.34, 0.22, 0.16], [0.32, -0.32, 0.16, 0.14]]) {
          ctx.beginPath();
          ctx.ellipse(moonX + moonR * ox, moonY + moonR * oy, moonR * rx, moonR * ry, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
        // Drifting blood-mist cloud ribbon passing partially across the lower moon
        const cloudDrift = Math.sin(t * 0.18) * moonR * 0.45;
        ctx.fillStyle = 'rgba(69, 10, 10, 0.32)';
        ctx.beginPath();
        ctx.ellipse(moonX + cloudDrift, moonY + moonR * 0.45, moonR * 1.25, moonR * 0.24, -0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Rim highlight arc along lit limb
        ctx.strokeStyle = 'rgba(255, 228, 230, 0.58)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR - 0.8, -Math.PI * 0.88, -Math.PI * 0.16);
        ctx.stroke();

        // Crimson Blood Moon reflection shimmer column rippling on the water surface
        if (drawSurfaceY > -20 && drawSurfaceY < height + 20) {
          const reflCol = ctx.createLinearGradient(moonX, drawSurfaceY, moonX, drawSurfaceY + 62);
          reflCol.addColorStop(0, 'rgba(251, 113, 133, 0.38)');
          reflCol.addColorStop(0.55, 'rgba(190, 18, 60, 0.18)');
          reflCol.addColorStop(1, 'rgba(127, 29, 29, 0)');
          ctx.fillStyle = reflCol;
          ctx.beginPath();
          ctx.moveTo(moonX - moonR * 0.9, drawSurfaceY + 2);
          ctx.lineTo(moonX + moonR * 0.9, drawSurfaceY + 2);
          ctx.lineTo(moonX + moonR * 2.1, drawSurfaceY + 62);
          ctx.lineTo(moonX - moonR * 2.1, drawSurfaceY + 62);
          ctx.closePath();
          ctx.fill();

          for (let r = 0; r < 11; r++) {
            const frac = r / 10;
            const ry = drawSurfaceY + 4 + frac * 50;
            const rw = moonR * (0.95 - frac * 0.42) + Math.sin(t * 2.2 + r * 1.3) * 8;
            const rx = moonX + Math.sin(t * 1.4 + r * 1.9) * (6 + frac * 14);
            ctx.fillStyle = `rgba(254, 205, 211, ${(0.52 * (1 - frac * 0.72)).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(rx, ry, Math.max(6, rw), 1.9, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Rising crimson stardust & blood-moon embers
      for (let i = 0; i < 22; i++) {
        const ex = ((i * 137 + Math.sin(t * 0.35 + i) * 18) % width + width) % width;
        const ey = ((height - ((i * 83 + t * 14) % height)) % height);
        const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.4 + i));
        ctx.fillStyle = i % 3 === 0
          ? `rgba(254, 205, 211, ${alpha.toFixed(3)})`
          : `rgba(251, 113, 133, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (renderEvent.id === 'abyssal_storm') {
      // Abyssal Storm: dramatic rolling tempest cloud canopy, periodic forked lightning + horizon glow,
      // wind-driven luminous rain sheets, storm surface spray, and electric water-crest glints.
      const stormPhase = (t * 0.34) % 1;
      const cycle=Math.floor(t*.34);
      const pulse=peak=>{
        const dt=stormPhase-peak;
        return dt<0?Math.max(0,1+dt*45):Math.exp(-dt*23);
      };
      const flashA=reduced?0:pulse(.22),flashB=reduced?0:pulse(.68)*.88;
      const flash=Math.max(flashA,flashB);
      const wash = ctx.createLinearGradient(0, 0, 0, height);
      wash.addColorStop(0, 'rgba(15, 23, 58, .28)');
      wash.addColorStop(0.5, 'rgba(49, 46, 129, .18)');
      wash.addColorStop(1, 'rgba(14, 116, 144, 0.08)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      if (skyVisible) {
        const horizonY = Math.min(height, Math.max(48, drawSurfaceY));

        // 1. Brooding multi-tier storm anvil clouds rolling across the upper sky
        const cloudY = Math.min(horizonY * 0.34, 68);
        const count=Math.ceil((width+260)/166);
        const cells=Array.from({length:count},(_,i)=>{
          const span=width+260;
          return {x:((i*span/count-t*17)%span+span)%span-130,y:cloudY+Math.sin(i*11)*10,
            rx:112+i%3*14,ry:24+i%2*8};
        });
        // Select a single drifting cloud at the peak of the pulse. Both
        // the discharge and its reflection follow that same cell.
        const second=flashB>flashA;
        const target=width*((second?.72:.28)+.1*Math.sin(cycle*3.7));
        const peak=second?.68:.22;
        const distance=cell=>Math.abs(cell.x+(stormPhase-peak)*17/.34-target);
        const source=cells.reduce((a,b)=>distance(a)<distance(b)?a:b);
        const strikeX=source.x+(target-source.x)*.42;
        const strikeY=source.y+source.ry*.42;
        for(const cell of cells){
          const {x,y,rx,ry}=cell;
          ctx.beginPath();
          for(let j=-2;j<=2;j++){
            const cx=x+j*rx*.34,cy=y+Math.abs(j)*3;
            ctx.moveTo(cx+rx*.46,cy);
            ctx.ellipse(cx,cy,rx*.46,ry*(1.15-Math.abs(j)*.19),0,0,Math.PI*2);
          }
          const shade=ctx.createLinearGradient(x,y-ry,x,y+ry);
          shade.addColorStop(0,'#28275632');shade.addColorStop(.6,'#161e3fb5');shade.addColorStop(1,'#22325020');
          ctx.fillStyle=shade;ctx.fill();
          if(cell===source&&flash>.01){
            const halo=ctx.createRadialGradient(strikeX,strikeY,0,strikeX,strikeY,rx*.78);
            halo.addColorStop(0,'#e3faff');halo.addColorStop(.33,'#acacffc9');halo.addColorStop(1,'#647cf000');
            ctx.save();ctx.globalAlpha*=flash;ctx.fillStyle=halo;ctx.fill();ctx.restore();
          }
        }
        if(flash>.025){
          const endX=strikeX+(second?-20:18);
          drawLightningBolt(ctx,strikeX,strikeY,endX,horizonY-2,cycle+(second?5:1),flash,1.8);
          const refl=ctx.createRadialGradient(endX,drawSurfaceY,0,endX,drawSurfaceY,88);
          refl.addColorStop(0,'#d9fbff');refl.addColorStop(.46,'#818cf885');refl.addColorStop(1,'#818cf800');
          ctx.save();ctx.globalAlpha*=flash*.72;ctx.fillStyle=refl;
          for(let j=0;j<6;j++){
            ctx.beginPath();ctx.ellipse(endX+Math.sin(j*7+t)*7,drawSurfaceY+2+j*4,86-j*10,2-j*.24,0,0,Math.PI*2);ctx.fill();
          }
          ctx.restore();
        }

        // 3. Sweeping wind-driven tempest squall streaks & luminous mist along the waterline
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.26)';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        const streakCount = Math.min(44, Math.max(18, Math.floor(width / 28)));
        for (let i = 0; i < streakCount; i++) {
          const sx = (((i * 89 - t * 210) % (width + 80)) + (width + 80)) % (width + 80) - 40;
          const sy = ((i * 53 + t * 380) % Math.max(40, horizonY));
          const len = Math.min(22 + (i % 3) * 8, Math.max(4, horizonY - sy));
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - len * 0.34, sy + len);
        }
        ctx.stroke();

        // Churning storm spray & glowing tempest haze hugging the wave crests
        if (drawSurfaceY > -24 && drawSurfaceY < height + 24) {
          const mistGrad = ctx.createLinearGradient(0, drawSurfaceY - 26, 0, drawSurfaceY + 18);
          mistGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
          mistGrad.addColorStop(0.55, `rgba(129, 140, 248, ${(0.20).toFixed(3)})`);
          mistGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = mistGrad;
          ctx.fillRect(0, drawSurfaceY - 26, width, 44);

          // Wind-whipped foam spray arcs skimming above the surface
          for (let i = 0; i < 12; i++) {
            const px = (((i * 119 - t * 62) % (width + 100)) + (width + 100)) % (width + 100) - 50;
            const py = drawSurfaceY - 3 - (i % 3) * 4 + Math.sin(t * 3.4 + i) * 3;
            ctx.fillStyle = i % 3 === 0 ? 'rgba(224, 242, 254, 0.42)' : 'rgba(165, 180, 252, 0.32)';
            ctx.beginPath();
            ctx.ellipse(px, py, 14 + (i % 3) * 7, 1.8, -0.14, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Subtle underwater electric currents rippling below surface
      ctx.strokeStyle = tint;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) {
        const y = ((i * 115 + t * 22) % height);
        if (y < drawSurfaceY + 10) continue;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(width * 0.3, y - 34, width * 0.65, y + 34, width, y - 16);
        ctx.stroke();
      }
    } else if (renderEvent.id === 'biolume_bloom') {
      // Biolume Bloom: serene, luminous night water glow with rising dinoflagellate veils & pearl mist
      const wash = ctx.createLinearGradient(0, Math.max(0, drawSurfaceY - 60), 0, height);
      wash.addColorStop(0, 'rgba(14, 116, 144, 0)');
      wash.addColorStop(0.28, 'rgba(20, 184, 166, 0.18)');
      wash.addColorStop(0.7, 'rgba(34, 211, 238, 0.14)');
      wash.addColorStop(1, 'rgba(8, 51, 68, 0.08)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      if (drawSurfaceY > -40 && drawSurfaceY < height + 40) {
        const surfGlow = ctx.createLinearGradient(0, drawSurfaceY - 22, 0, drawSurfaceY + 66);
        surfGlow.addColorStop(0, 'rgba(94, 234, 212, 0)');
        surfGlow.addColorStop(0.35, 'rgba(45, 212, 191, 0.44)');
        surfGlow.addColorStop(0.65, 'rgba(56, 189, 248, 0.20)');
        surfGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = surfGlow;
        ctx.fillRect(0, drawSurfaceY - 22, width, 88);

        for (let r = 0; r < 14; r++) {
          const rx = ((r * 103 + Math.sin(t * 0.45 + r) * 26) % width + width) % width;
          const ry = drawSurfaceY + 4 + (r % 5) * 6.5;
          const alpha = 0.22 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.9 + r));
          ctx.fillStyle = r % 2 === 0 ? `rgba(94, 234, 212, ${alpha.toFixed(3)})` : `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 20 + (r % 4) * 11, 2.0, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Vertical luminous bioluminescent plankton curtains gently swaying underwater
      const topWater = Math.max(0, drawSurfaceY);
      if (topWater < height) {
        for (let i = 0; i < 6; i++) {
          const cx = ((i * 211 + Math.sin(t * 0.28 + i) * 32) % width + width) % width;
          const beam = ctx.createLinearGradient(cx, topWater, cx, height);
          beam.addColorStop(0, 'rgba(94, 234, 212, 0.22)');
          beam.addColorStop(0.5, 'rgba(56, 189, 248, 0.11)');
          beam.addColorStop(1, 'rgba(167, 139, 250, 0)');
          ctx.strokeStyle = beam;
          ctx.lineWidth = 18 + (i % 3) * 8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx, topWater);
          ctx.bezierCurveTo(cx - 24, (topWater + height) * 0.45, cx + 28, (topWater + height) * 0.72, cx - 8, height);
          ctx.stroke();
        }
      }
    } else if (renderEvent.id === 'ashfall') {
      // Ashfall: smoky dirty volcanic haze veiling sky and surface light with warm caldera underglow
      const wash = ctx.createLinearGradient(0, 0, 0, height);
      wash.addColorStop(0, 'rgba(41, 37, 36, 0.36)');
      wash.addColorStop(0.45, 'rgba(68, 64, 60, 0.28)');
      wash.addColorStop(0.75, 'rgba(120, 53, 15, 0.14)');
      wash.addColorStop(1, 'rgba(28, 25, 23, 0.12)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      if (skyVisible) {
        const horizonY = Math.min(height, Math.max(40, drawSurfaceY));
        // Thick drifting volcanic ash smog clouds
        for (let c = 0; c < 6; c++) {
          const cx = (((c * 240 - t * (12 + (c % 2) * 5)) % (width + 280)) + (width + 280)) % (width + 280) - 140;
          const cy = Math.max(24, horizonY - 46 - (c % 3) * 26);
          const rx = 125 + (c % 3) * 32;
          const ag = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
          ag.addColorStop(0, 'rgba(87, 83, 78, 0.56)');
          ag.addColorStop(0.65, 'rgba(68, 64, 60, 0.30)');
          ag.addColorStop(1, 'rgba(41, 37, 36, 0)');
          ctx.fillStyle = ag;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, 34, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // Dirty soot band resting across the water & dimming surface lantern clarity
        if (drawSurfaceY > -40 && drawSurfaceY < height + 40) {
          const soot = ctx.createLinearGradient(0, drawSurfaceY - 48, 0, drawSurfaceY + 40);
          soot.addColorStop(0, 'rgba(87, 83, 78, 0)');
          soot.addColorStop(0.48, 'rgba(87, 83, 78, 0.34)');
          soot.addColorStop(0.76, 'rgba(154, 52, 18, 0.18)');
          soot.addColorStop(1, 'rgba(41, 37, 36, 0)');
          ctx.fillStyle = soot;
          ctx.fillRect(0, drawSurfaceY - 48, width, 88);

          // Drifting smoky ash wisps across the surface horizon & muted ember water shimmer
          for (let s = 0; s < 6; s++) {
            const sx = (((s * 210 - t * (16 + s * 2)) % (width + 180)) + (width + 180)) % (width + 180) - 90;
            const sy = drawSurfaceY - 12 - (s % 3) * 10 + Math.sin(t * 0.9 + s) * 3;
            ctx.fillStyle = s % 2 === 0 ? 'rgba(120, 113, 108, 0.24)' : 'rgba(68, 64, 60, 0.28)';
            ctx.beginPath();
            ctx.ellipse(sx, sy, 68 + (s % 3) * 18, 10 + (s % 2) * 4, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          for (let e = 0; e < 8; e++) {
            const ex = ((e * 155 + Math.sin(t * 0.6 + e) * 20) % width + width) % width;
            const ey = drawSurfaceY + 6 + (e % 4) * 5;
            const ea = 0.14 + 0.10 * Math.sin(t * 2.2 + e);
            ctx.fillStyle = `rgba(234, 88, 12, ${ea.toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(ex, ey, 14 + (e % 3) * 6, 1.8, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    } else if (renderEvent.id === 'starfall') {
      // Starfall: mystical indigo-violet starlit atmosphere & shimmering meteor wake glints on Astral Shimmerfall
      const wash = ctx.createLinearGradient(0, 0, 0, height);
      wash.addColorStop(0, 'rgba(15, 23, 66, 0.22)');
      wash.addColorStop(0.55, 'rgba(49, 46, 129, 0.14)');
      wash.addColorStop(1, 'rgba(17, 24, 39, 0.05)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      if (skyVisible) {
        for (let i = 0; i < 24; i++) {
          const sx = ((i * 149 + 41) % width);
          const sy = ((i * 67 + 19) % Math.max(48, skyBottom || height * 0.5));
          const twinkle = 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.3));
          ctx.fillStyle = i % 3 === 0 ? `rgba(254, 240, 138, ${twinkle.toFixed(3)})` : `rgba(224, 231, 255, ${twinkle.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.2 + (i % 3) * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (drawSurfaceY > -30 && drawSurfaceY < height + 30) {
        for (let r = 0; r < 10; r++) {
          const rx = ((r * 137 + Math.sin(t * 0.4 + r) * 20) % width + width) % width;
          const ry = drawSurfaceY + 5 + (r % 4) * 6;
          const a = 0.18 + 0.14 * Math.sin(t * 1.8 + r);
          ctx.fillStyle = r % 2 === 0 ? `rgba(196, 181, 253, ${a.toFixed(3)})` : `rgba(103, 232, 249, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 24, 1.8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (renderEvent.id === 'dead_calm') {
      // Dead Calm: gradual eerie muted silver-slate color drain, mirror stillness haze, & hushed tense atmosphere
      const calmAlpha = deadCalmMix !== null ? deadCalmMix : 1;
      if (calmAlpha <= 0.005) return;
      ctx.globalAlpha *= calmAlpha;
      const muteVeil = ctx.createLinearGradient(0, 0, 0, height);
      muteVeil.addColorStop(0, 'rgba(26, 42, 70, 0.42)');
      muteVeil.addColorStop(0.55, 'rgba(130, 159, 185, 0.30)');
      muteVeil.addColorStop(1, 'rgba(30, 41, 59, 0.26)');
      ctx.fillStyle = muteVeil;
      ctx.fillRect(0, 0, width, height);

      // Silvery banks of mist and fine, level reflections against glassy water.
      const horizon = Math.max(0, drawSurfaceY);
      for (let i=0;i<5;i++){
        const y = horizon - 20 - i*13;
        const mist = ctx.createLinearGradient(0,y-26,0,y+25);
        mist.addColorStop(0,'#dbf9ff00');mist.addColorStop(.58,'#deefff38');mist.addColorStop(1,'#cef5ff00');
        ctx.fillStyle=mist;
        ctx.beginPath();
        ctx.ellipse(width*((i*.38)%1)+Math.sin(t*.075+i)*28,y,width*.46,24,0,0,Math.PI*2);
        ctx.fill();
      }
      for(let i=0;i<4;i++){
        const phase=(t*.092+i*.27)%1;
        const x=width*(.12+(i*.49)%.76),y=horizon+26+i*16;
        ctx.strokeStyle=`rgba(225,246,255,${.56*Math.sin(phase*Math.PI)})`;
        ctx.lineWidth=1;
        ctx.beginPath();ctx.ellipse(x,y,phase*84,phase*6,0,0,Math.PI*2);ctx.stroke();
      }
      if (drawSurfaceY > -30 && drawSurfaceY < height + 30) {
        // Motionless mirror reflection horizon sheen
        const glass = ctx.createLinearGradient(0, drawSurfaceY - 24, 0, drawSurfaceY + 42);
        glass.addColorStop(0, 'rgba(148, 163, 184, 0)');
        glass.addColorStop(0.5, 'rgba(210, 238, 255, 0.46)');
        glass.addColorStop(1, 'rgba(71, 85, 105, 0)');
        ctx.fillStyle = glass;
        ctx.fillRect(0, drawSurfaceY - 24, width, 66);

        ctx.strokeStyle = 'rgba(226, 232, 240, 0.30)';
        ctx.lineWidth = 1.0;
        for (let r = 0; r < 9; r++) {
          const rx = ((r * 163 + 29) % width);
          const ry = drawSurfaceY + 4 + (r % 4) * 7;
          ctx.beginPath();
          ctx.moveTo(rx - 28, ry);
          ctx.lineTo(rx + 28, ry);
          ctx.stroke();
        }
      }
    } else if (renderEvent.id === 'heat_haze') {
      // Heat Haze: scorching noon glare, shimmering surface mirage ribbons, & warm atmospheric refraction
      const solarWash = ctx.createLinearGradient(0, 0, 0, height);
      solarWash.addColorStop(0, 'rgba(255, 218, 127, 0.28)');
      solarWash.addColorStop(0.45, 'rgba(251, 150, 43, 0.22)');
      solarWash.addColorStop(1, 'rgba(234, 88, 12, 0.04)');
      ctx.fillStyle = solarWash;
      ctx.fillRect(0, 0, width, height);

      if (drawSurfaceY > -60 && drawSurfaceY < height + 60) {
        const glare=ctx.createRadialGradient(width*.69,drawSurfaceY,2,width*.69,drawSurfaceY,width*.31);
        glare.addColorStop(0,'#fffce7bf');glare.addColorStop(.28,'#ffca6963');glare.addColorStop(1,'#ff773300');
        ctx.fillStyle=glare;ctx.fillRect(0,0,width,height);
        // Staggered rising ribbons, rather than a full-frame displacement pass.
        for(let i=0;i<16;i++){
          const x=width*(i+.5)/16,p=(t*.18+i*.37)%1,y=drawSurfaceY-p*104;
          const tilt=10*Math.sin(i+t*1.6);
          ctx.strokeStyle=`rgba(255,248,201,${.31*Math.sin(Math.PI*p)})`;
          ctx.lineWidth=1+i%3;
          ctx.beginPath();ctx.moveTo(x,y+15);
          ctx.bezierCurveTo(x+tilt,y-6,x-tilt,y-20,x+tilt*.6,y-41);ctx.stroke();
        }
        // Mirage horizon distortion ribbons hovering above the water crest
        for (let hBand = 0; hBand < 6; hBand++) {
          const by = drawSurfaceY - 6 - hBand * 6;
          if (by < 0 || by > height) continue;
          const wobble = Math.sin(t * 4.4 + hBand * 1.3) * 14;
          const mirageGrad = ctx.createLinearGradient(0, by - 3, 0, by + 3);
          mirageGrad.addColorStop(0, 'rgba(254, 249, 195, 0)');
          mirageGrad.addColorStop(0.5, `rgba(254, 240, 138, ${(0.36 - hBand * 0.043).toFixed(3)})`);
          mirageGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = mirageGrad;
          ctx.beginPath();
          ctx.moveTo(0, by + Math.sin(t * 3.8 + hBand) * 2.2);
          const segW = Math.max(48, width / 10);
          for (let sx = 0; sx <= width + segW; sx += segW) {
            ctx.lineTo(sx, by + Math.sin(sx * 0.022 + t * 5.2 + hBand * 1.7 + wobble * 0.05) * 2.4);
          }
          ctx.lineTo(width, by + 5);
          ctx.lineTo(0, by + 5);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  } finally {
    ctx.restore();
  }
}
