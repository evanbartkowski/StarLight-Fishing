let active = null;
let beatActive = null;

export function stopCrateCelebration() {
  active?.();
  active = null;
  beatActive?.();
  beatActive = null;
}

export const crateWinTier = loot =>
  loot.isDivine ? 'divine' : loot.grade === 'super_good' ? 'jackpot' : loot.grade === 'super_bad' ? 'hazard' : 'fair';

const SEA_LIGHTS = {
  1: { core: '#fef08a', beam: '#38bdf8', label: 'Sunlit sea-light breaks from the latch...' },
  2: { core: '#67e8f9', beam: '#2dd4bf', label: 'A deep bioluminescent gleam spills out...' },
  3: { core: '#c7d2fe', beam: '#818cf8', label: 'Starlight streams out from the cracked seal...' },
  4: { core: '#fef08a', beam: '#14b8a6', label: 'Atlantean emerald-gold rises from the seam...' },
  5: { core: '#fbcfe8', beam: '#7dd3fc', label: 'Aether mist drifts bright from the lid...' },
  6: { core: '#fde047', beam: '#f97316', label: 'Warm caldera light vents past the clasp...' },
  7: { core: '#e9d5ff', beam: '#38bdf8', label: 'Horizon starlight spills across the deck...' },
};

export function crateSeaTheme(crate, rank = 1) {
  const inferredSea = crate?.zone || crate?.realm || (rank <= 1 ? 1 : rank === 2 ? 2 : rank === 3 ? 4 : rank === 4 ? 2 : rank === 5 ? 3 : rank === 6 ? 6 : rank === 7 ? 4 : 7);
  return SEA_LIGHTS[Math.max(1, Math.min(7, Number(inferredSea) || 1))] || SEA_LIGHTS[1];
}

export function crateMaterialKind(rank = 1) {
  if (rank === 1) return 'wood';
  if (rank === 2) return 'iron';
  if (rank === 5 || rank === 8) return 'celestial';
  if (rank === 6) return 'magma';
  if (rank === 7) return 'atlantis';
  if (rank === 4) return 'abyssal';
  return 'gold';
}

/**
 * Short boat-deck opening beat: latch gives way -> sea-colored light -> material flourish
 * (wood spills sand & a bobber, iron clinks with steel sparks, celestial opens on a star).
 */
export function playCrateOpeningBeat(crate, rank, stageEl, soundManager) {
  beatActive?.();
  beatActive = null;
  if (!stageEl || typeof document === 'undefined') return () => {};

  const reduced = Boolean(globalThis.__starlightSettings?.reducedMotion)
    || (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const material = crateMaterialKind(rank);
  const sea = crateSeaTheme(crate, rank);

  stageEl.classList.remove('crate-latch-shake');
  void stageEl.offsetWidth;
  if (!reduced) stageEl.classList.add('crate-latch-shake');

  try {
    soundManager?.playReelClick?.(1.1);
    if (material === 'iron') {
      setTimeout(() => { try { soundManager?.playCoin?.(); } catch {} }, reduced ? 0 : 180);
    } else if (material === 'celestial') {
      setTimeout(() => { try { soundManager?.playRareChime?.(); } catch {} }, reduced ? 0 : 210);
    }
  } catch {}

  const canvas = document.createElement('canvas');
  canvas.className = 'crate-celebration crate-beat-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100010';
  document.body.append(canvas);
  const c = canvas.getContext('2d');
  if (!c) {
    canvas.remove();
    return () => {};
  }

  const w = window.innerWidth || 1024;
  const h = window.innerHeight || 768;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const rect = stageEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const started = performance.now();
  const totalMs = reduced ? 180 : 880;
  let frame = 0;
  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    canvas.remove();
    if (beatActive === stop) beatActive = null;
  };
  beatActive = stop;

  const draw = now => {
    if (stopped) return;
    const p = (now - started) / totalMs;
    if (p >= 1 || !stageEl.isConnected) {
      stop();
      return;
    }
    const t = reduced ? 0.55 : p;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);

    // 1. Light from the sea it came from
    const beamAlpha = Math.sin(Math.min(1, t) * Math.PI) * 0.62;
    const grad = c.createRadialGradient(cx, cy, 4, cx, cy, 42 + t * 105);
    grad.addColorStop(0, sea.core);
    grad.addColorStop(0.42, `${sea.beam}88`);
    grad.addColorStop(1, `${sea.beam}00`);
    c.save();
    c.globalAlpha = beamAlpha;
    c.fillStyle = grad;
    c.beginPath();
    c.arc(cx, cy, 42 + t * 105, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // 2. Material-specific deck beat
    c.save();
    c.globalAlpha = Math.max(0, 1 - t * 0.92);
    if (material === 'wood') {
      // Wood crate spills warm beach sand grains and a hopping red-and-white bobber
      for (let i = 0; i < 24; i++) {
        const ang = -Math.PI * 0.85 + (i / 23) * Math.PI * 0.7;
        const speed = 38 + (i % 5) * 18;
        const sx = cx + Math.cos(ang) * speed * t;
        const sy = cy + Math.sin(ang) * speed * t + t * t * 92;
        c.fillStyle = i % 2 ? '#fde68a' : '#d6b37c';
        c.beginPath();
        c.arc(sx, sy, 1.5 + (i % 3) * 0.65, 0, Math.PI * 2);
        c.fill();
      }
      const bx = cx + 28 * t;
      const by = cy - Math.sin(t * Math.PI) * 56 + t * 24;
      c.save();
      c.translate(bx, by);
      c.rotate(t * 4.5);
      c.fillStyle = '#ef4444';
      c.beginPath(); c.arc(0, 0, 8, Math.PI, 0); c.fill();
      c.fillStyle = '#f8fafc';
      c.beginPath(); c.arc(0, 0, 8, 0, Math.PI); c.fill();
      c.strokeStyle = '#1e293b'; c.lineWidth = 1.4;
      c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.stroke();
      c.restore();
    } else if (material === 'iron') {
      // Iron box clinks with metallic ring shockwave and crisp silver sparks
      c.strokeStyle = '#e2e8f0';
      c.lineWidth = 2.2 * (1 - t);
      c.beginPath();
      c.arc(cx, cy, 18 + t * 76, 0, Math.PI * 2);
      c.stroke();
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + 0.2;
        const r0 = 20 + t * 54;
        const r1 = r0 + 12 * (1 - t);
        c.strokeStyle = i % 2 ? '#f8fafc' : '#94a3b8';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
        c.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        c.stroke();
      }
    } else if (material === 'celestial') {
      // Celestial crate opens on a radiant 4-point star
      const sr = 12 + Math.sin(t * Math.PI) * 44;
      c.fillStyle = '#fffbeb';
      c.strokeStyle = sea.beam;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(cx, cy - sr);
      c.lineTo(cx + sr * 0.24, cy - sr * 0.24);
      c.lineTo(cx + sr, cy);
      c.lineTo(cx + sr * 0.24, cy + sr * 0.24);
      c.lineTo(cx, cy + sr);
      c.lineTo(cx - sr * 0.24, cy + sr * 0.24);
      c.lineTo(cx - sr, cy);
      c.lineTo(cx - sr * 0.24, cy - sr * 0.24);
      c.closePath();
      c.fill();
      c.stroke();
    } else {
      // Gold/Atlantis/Magma/Abyssal themed latch flare
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2;
        const dist = 22 + t * 74;
        c.fillStyle = i % 2 ? sea.core : sea.beam;
        c.beginPath();
        c.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 2.2 * (1 - t * 0.5), 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();

    frame = requestAnimationFrame(draw);
  };

  draw(started);
  return stop;
}

export function playCrateCelebration(loot, rank, target, crate = null) {
  active?.();
  active = null;
  if (!target || typeof document === 'undefined') return () => {};
  const tier = crateWinTier(loot);
  const material = crateMaterialKind(rank);
  const sea = crateSeaTheme(crate, rank);
  const colors = {
    divine: ['#fff1ac', '#e5c5ff', '#9cf3ff'],
    jackpot: ['#e0b9ff', '#ffdc82', '#b5ddff'],
    fair: ['#72ddff', '#a3fff0', sea.core],
    hazard: ['#fb923c', '#5eead4', '#f87171'],
  }[tier];
  const reduced = Boolean(globalThis.__starlightSettings?.reducedMotion)
    || (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  target.dataset.winTier = tier;
  target.classList.add('crate-win-reveal');
  const canvas = document.createElement('canvas');
  canvas.className = 'crate-celebration';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100010';
  document.body.append(canvas);
  const c = canvas.getContext('2d');
  if (!c) {
    canvas.remove();
    return () => {};
  }
  const w = window.innerWidth || 1024;
  const h = window.innerHeight || 768;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const rect = target.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + Math.min(rect.height / 2, 140);
  const started = performance.now();
  let frame = 0;
  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    canvas.remove();
    if (active === stop) active = null;
  };
  active = stop;

  const draw = now => {
    if (stopped) return;
    const p = (now - started) / (reduced ? 350 : tier === 'divine' ? 2800 : 1950);
    if (p >= 1 || !target.isConnected) {
      stop();
      return;
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const t = reduced ? 0.4 : p;
    c.globalAlpha = Math.max(0, 1 - t);

    const count = tier === 'divine' ? 72 : tier === 'jackpot' ? 50 : tier === 'hazard' ? 38 : 34;
    for (let i = 0; i < count; i++) {
      const a = i * 2.399;
      const spread = (tier === 'hazard' ? 115 : 130 + rank * 5) * t;
      const xx = x + Math.cos(a) * spread * (1 + (i % 3) * 0.17);
      const yy = y + Math.sin(a) * spread * (tier === 'fair' ? 0.68 : 0.95) + t * t * (tier === 'hazard' ? 76 : 44);
      c.fillStyle = colors[i % 3];
      c.strokeStyle = colors[i % 3];
      c.lineWidth = 1.2;
      c.beginPath();
      if (tier === 'hazard') {
        // Even a bad roll puts on a show: tumbling kelp strips, splashing brine rings & flying splinters
        if (i % 3 === 0) {
          c.strokeStyle = '#34d399';
          c.lineWidth = 2.2;
          c.moveTo(xx - 6, yy);
          c.quadraticCurveTo(xx, yy - 6 * Math.sin(t * 10 + i), xx + 6, yy + 2);
          c.stroke();
        } else if (i % 3 === 1) {
          c.strokeStyle = '#bae6fd';
          c.arc(xx, yy, 2.6 + (i % 3), 0, Math.PI * 2);
          c.stroke();
        } else {
          c.fillStyle = '#fb923c';
          c.fillRect(xx - 3, yy - 1.5, 6, 3);
        }
      } else if (material === 'wood' && i % 4 === 0) {
        c.fillStyle = '#fde68a';
        c.arc(xx, yy, 2.2, 0, Math.PI * 2);
        c.fill();
      } else if (tier === 'fair') {
        c.arc(xx, yy, 2 + (i % 3), 0, Math.PI * 2);
        c.stroke();
      } else {
        const r = i % 5 === 0 ? 5.5 : 2.2;
        c.moveTo(xx, yy - r);
        c.lineTo(xx + 1.2, yy - 1.2);
        c.lineTo(xx + r, yy);
        c.lineTo(xx + 1.2, yy + 1.2);
        c.lineTo(xx, yy + r);
        c.lineTo(xx - 1.2, yy + 1.2);
        c.lineTo(xx - r, yy);
        c.lineTo(xx - 1.2, yy - 1.2);
        c.fill();
      }
    }

    if (tier === 'divine' || material === 'celestial') {
      c.strokeStyle = '#fff0b5';
      c.lineWidth = 1.4;
      c.beginPath();
      c.ellipse(x, y, 30 + t * 150, 13 + t * 36, -0.2, 0, Math.PI * 2);
      c.stroke();
    }
    frame = requestAnimationFrame(draw);
  };

  draw(started);
  return stop;
}
