export function tipJarFillRatio(amount = 0, options = null) {
  const n = Math.max(0, Number(amount) || 0);
  if (n <= 0) return 0;
  const cap = options && typeof options === 'object' ? Number(options.capacity) : NaN;
  if (Number.isFinite(cap) && cap > 0) {
    return Math.min(1, 0.12 + 0.88 * Math.pow(Math.min(1, n / cap), 0.72));
  }
  return Math.min(1, 0.14 + 0.86 * (1 - Math.exp(-n / 10)));
}

let tipJarSvgCounter = 0;

export function tipJarMarkup(amount = 0, capacity = null) {
  const n = Math.max(0, Math.floor(Number(amount) || 0));
  const fill = tipJarFillRatio(n, Number.isFinite(Number(capacity)) && Number(capacity) > 0 ? { capacity: Number(capacity) } : null);
  const clipId = `aq-tip-clip-${++tipJarSvgCounter}`;
  // Interior glass chamber spans y = 14 .. 39 (25px height) inside a compact 36x44 viewBox
  const chamberTop = 14, chamberBottom = 39, chamberH = chamberBottom - chamberTop;
  const fillY = chamberBottom - fill * chamberH;
  const rows = fill > 0 ? Math.max(1, Math.ceil(fill * 5)) : 0;
  let coins = '';
  if (fill > 0) {
    coins += `<path class="aq-tip-gold-body" d="M7 ${fillY.toFixed(1)} Q13 ${(fillY - 2.2).toFixed(1)} 18 ${(fillY + 0.4).toFixed(1)} Q24 ${(fillY - 2.4).toFixed(1)} 29 ${(fillY + 0.3).toFixed(1)} L29 40 L7 40 Z" fill="url(#${clipId}-gold)"/>`;
    for (let r = 0; r < rows; r++) {
      const cy = chamberBottom - 2.6 - r * 4.5;
      if (cy < fillY - 0.5) continue;
      for (let c = 0; c < 4; c++) {
        const cx = 10 + c * 5.2 + (r % 2 ? 1.4 : -0.6);
        coins += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="3.1" ry="1.65" fill="#fbd776" stroke="#b97b1e" stroke-width="0.6"/>`;
      }
    }
    coins += `<circle cx="13" cy="${Math.max(15, fillY + 1.4).toFixed(1)}" r="1.2" fill="#fff9db" opacity="0.88"/>`;
    if (fill >= 0.4) coins += `<path class="aq-tip-sparkle" d="M23 ${(Math.max(13, fillY - 2.5)).toFixed(1)} l1 -2.2 l1 2.2 l2.2 1 l-2.2 1 l-1 2.2 l-1 -2.2 l-2.2 -1 Z" fill="#fff6c4"/>`;
  }
  return `<svg viewBox="0 0 36 44" class="aq-tip-jar-svg" aria-hidden="true">
    <defs>
      <clipPath id="${clipId}">
        <path d="M8.5 12.5 Q7 14 7 19 L7 35 Q7 39.5 11.5 39.5 L24.5 39.5 Q29 39.5 29 35 L29 19 Q29 14 27.5 12.5 Z"/>
      </clipPath>
      <linearGradient id="${clipId}-glass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#9aeefc" stop-opacity="0.36"/>
        <stop offset="48%" stop-color="#194d67" stop-opacity="0.44"/>
        <stop offset="100%" stop-color="#0b283a" stop-opacity="0.68"/>
      </linearGradient>
      <linearGradient id="${clipId}-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffea9b"/>
        <stop offset="45%" stop-color="#efc14c"/>
        <stop offset="100%" stop-color="#be7b1b"/>
      </linearGradient>
      <linearGradient id="${clipId}-lid" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#a78649"/>
        <stop offset="45%" stop-color="#f2db9e"/>
        <stop offset="100%" stop-color="#8b6b37"/>
      </linearGradient>
    </defs>
    <path d="M8.5 12.5 Q7 14 7 19 L7 35 Q7 39.5 11.5 39.5 L24.5 39.5 Q29 39.5 29 35 L29 19 Q29 14 27.5 12.5 Z" fill="url(#${clipId}-glass)" stroke="#b8ecf4" stroke-opacity="0.74" stroke-width="1.25"/>
    <g clip-path="url(#${clipId})">${coins}<circle class="aq-tip-drop-coin" cx="18" cy="11" r="2.2" fill="#ffe896" stroke="#b97b1e" stroke-width="0.55"/></g>
    <path d="M9.5 15 L9.5 33" stroke="#e8fbff" stroke-opacity="0.44" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M26 16 L26 26" stroke="#a6e2f2" stroke-opacity="0.24" stroke-width="1" stroke-linecap="round"/>
    <rect x="7" y="7.5" width="22" height="5" rx="2.2" fill="url(#${clipId}-lid)" stroke="#f8e8b8" stroke-opacity="0.78" stroke-width="0.9"/>
    <rect x="13" y="9" width="10" height="1.8" rx="0.9" fill="#172c3c"/>
    ${n > 0 ? '<circle class="aq-tip-glint" cx="29.5" cy="6" r="1.4" fill="#ffe89c" opacity="0.9"/><circle class="aq-tip-glint" cx="6.2" cy="10" r="1" fill="#bfefff" opacity="0.8"/>' : ''}
  </svg>`;
}

export function drawTipJar(ctx, fillRatio = 0.35) {
  const fill = Math.max(0, Math.min(1, Number(fillRatio) || 0));
  ctx.save(); ctx.translate(615, 253);
  ctx.fillStyle = '#05182366'; ctx.beginPath(); ctx.ellipse(25, 68, 36, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#765b32'; ctx.beginPath(); ctx.roundRect(-2, 3, 55, 11, 4); ctx.fill();
  ctx.fillStyle = '#d7bc78'; ctx.beginPath(); ctx.roundRect(-3, 1, 56, 7, 3); ctx.fill();
  ctx.fillStyle = '#263b43'; ctx.beginPath(); ctx.roundRect(10, 3, 30, 3, 1.5); ctx.fill();
  const glass = ctx.createLinearGradient(0, 10, 48, 65);
  glass.addColorStop(0, '#c9f7ffb8'); glass.addColorStop(.24, '#4da5be55'); glass.addColorStop(.72, '#0b3b55a8'); glass.addColorStop(1, '#092a3dbb');
  ctx.fillStyle = glass; ctx.strokeStyle = '#d8f7f4'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(1, 9, 48, 56, 10); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(2, 10, 46, 54, 9); ctx.clip();
  if (fill > 0) {
    const baseY = 63 - fill * 44;
    ctx.fillStyle = '#f5bd4f';
    ctx.fillRect(2, baseY, 46, 65 - baseY);
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(9 + i * 8, baseY + i % 2 * 3, 6, 3, .2, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fce7a4'; ctx.beginPath(); ctx.arc(13, Math.max(16, baseY - 2), 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#effbfa55'; ctx.fillRect(6, 15, 4, 30);
  ctx.restore();
  ctx.fillStyle = '#12384b'; ctx.strokeStyle = '#9cdbe0'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(8, 23, 34, 20, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4d98d'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('THANKS', 25, 32);
  ctx.fillStyle = '#70d4d0'; ctx.beginPath(); ctx.arc(25, 38, 2, 0, Math.PI * 2); ctx.fill();
  ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#e4fbf4'; ctx.fillText('TIP JAR', 25, -8);
  ctx.fillStyle = '#a5f3fc99'; ctx.beginPath(); ctx.arc(4, -2, 2.5, 0, Math.PI * 2); ctx.arc(49, -13, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
