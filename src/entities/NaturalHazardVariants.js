// Handcrafted visual variants for coastal wrecks, boulders, logs, and deadly kelp beds.
// Keeps zero shadowBlur, balanced save/restore stacks, finite geometry, and reduced-motion safety.
import { floraMotionPhase, drawRootedBase, drawTaperedBlade } from '../rendering/FloraHelpers.js';

const TAU = Math.PI * 2;

export function drawWreckVariant(ctx, r, time, styleIdx, theme, seaId) {
  const motion = floraMotionPhase(time, { phase: styleIdx * 1.7, speed: 1.15 });
  const sway = motion.reduced ? 0 : Math.sin(motion.t * 1.6) * r * 0.06;

  if (styleIdx === 1) {
    // Variant 1: Capsized Ornate Stern Quarterdeck with gilt-trimmed transom windows, stern lantern & jutting rudder
    ctx.rotate(-0.24 + (motion.reduced ? 0 : Math.sin(motion.t * 0.55) * 0.02));

    // Shattered vertical rudder blade & sternpost jutting up at stern end
    ctx.fillStyle = theme.woodDark;
    ctx.strokeStyle = '#120d0a';
    ctx.lineWidth = Math.max(1.5, r * 0.044);
    ctx.beginPath();
    ctx.moveTo(r * 0.66, -r * 0.14);
    ctx.lineTo(r * 0.96, -r * 0.28);
    ctx.lineTo(r * 1.02, r * 0.28);
    ctx.lineTo(r * 0.70, r * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iron pintle hinges on rudder
    ctx.fillStyle = '#334155';
    ctx.fillRect(r * 0.64, -r * 0.04, r * 0.24, r * 0.06);
    ctx.fillRect(r * 0.66, r * 0.16, r * 0.24, r * 0.06);

    // Main curved quarterdeck hull with fractured forward waist
    const hullG = ctx.createLinearGradient(0, -r * 0.55, 0, r * 0.62);
    hullG.addColorStop(0, theme.woodLight);
    hullG.addColorStop(0.45, theme.woodMid);
    hullG.addColorStop(0.85, theme.woodDark);
    hullG.addColorStop(1, '#120d0a');
    ctx.fillStyle = hullG;
    ctx.strokeStyle = '#120d0a';
    ctx.lineWidth = Math.max(1.8, r * 0.052);
    ctx.beginPath();
    ctx.moveTo(-r * 0.92, r * 0.24);
    // Jagged torn timber ribs on broken forward edge
    ctx.lineTo(-r * 0.72, -r * 0.08);
    ctx.lineTo(-r * 0.56, r * 0.04);
    ctx.lineTo(-r * 0.36, -r * 0.24);
    ctx.lineTo(-r * 0.14, -r * 0.12);
    // Tall rising stern castle & curved transom crown
    ctx.lineTo(r * 0.10, -r * 0.52);
    ctx.quadraticCurveTo(r * 0.48, -r * 0.64, r * 0.82, -r * 0.44);
    ctx.lineTo(r * 0.74, r * 0.42);
    ctx.quadraticCurveTo(r * 0.16, r * 0.66, -r * 0.46, r * 0.54);
    ctx.lineTo(-r * 0.92, r * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curved strake seams & stern decorative gilt trim clipped inside hull
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(18, 12, 8, 0.58)';
    ctx.lineWidth = Math.max(1.0, r * 0.028);
    for (const py of [-0.14, 0.06, 0.25, 0.42]) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.94, r * (py + 0.14));
      ctx.quadraticCurveTo(0, r * (py + 0.04), r * 0.86, r * (py - 0.06));
      ctx.stroke();
    }
    // Weathered gold filigree molding band along stern gallery
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = Math.max(1.8, r * 0.05);
    ctx.beginPath();
    ctx.moveTo(r * 0.06, -r * 0.42);
    ctx.quadraticCurveTo(r * 0.44, -r * 0.50, r * 0.78, -r * 0.36);
    ctx.stroke();
    ctx.restore();

    // Three arched stern captain's cabin windows with dark glass & muntin lattice
    for (let i = 0; i < 3; i++) {
      const wx = r * (0.14 + i * 0.20);
      const wy = -r * (0.28 + (i === 1 ? 0.04 : 0));
      const ww = r * 0.13;
      const wh = r * 0.19;
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = Math.max(1.2, r * 0.032);
      ctx.beginPath();
      ctx.moveTo(wx - ww * 0.5, wy + wh * 0.5);
      ctx.lineTo(wx - ww * 0.5, wy - wh * 0.18);
      ctx.quadraticCurveTo(wx, wy - wh * 0.62, wx + ww * 0.5, wy - wh * 0.18);
      ctx.lineTo(wx + ww * 0.5, wy + wh * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Subtle turquoise pane gleam & cross bar
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(wx, wy - wh * 0.4);
      ctx.lineTo(wx, wy + wh * 0.45);
      ctx.moveTo(wx - ww * 0.45, wy + wh * 0.04);
      ctx.lineTo(wx + ww * 0.45, wy + wh * 0.04);
      ctx.stroke();
    }

    // Broken wrought-iron stern lantern perched atop the sternpost
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = Math.max(1.3, r * 0.034);
    ctx.beginPath();
    ctx.moveTo(r * 0.74, -r * 0.44);
    ctx.lineTo(r * 0.82, -r * 0.74);
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(r * 0.73, -r * 0.72);
    ctx.lineTo(r * 0.91, -r * 0.72);
    ctx.lineTo(r * 0.87, -r * 0.56);
    ctx.lineTo(r * 0.77, -r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draped olive kelp ribbons & weathered barnacles
    ctx.strokeStyle = seaId === 1 ? 'rgba(77, 124, 15, 0.78)' : theme.mossLight;
    ctx.lineWidth = Math.max(1.3, r * 0.036);
    for (const [kx, ky, kh] of [[-r * 0.52, r * 0.36, 0.18], [r * 0.08, r * 0.54, 0.20], [r * 0.58, r * 0.40, 0.16]]) {
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.bezierCurveTo(kx + sway * 0.5, ky + r * kh * 0.4, kx - sway * 0.4, ky + r * kh * 0.75, kx + sway, ky + r * kh);
      ctx.stroke();
    }
    return true;
  }

  if (styleIdx === 2) {
    // Variant 2: Split-Keel Fishing Trawler / Schooner with tilted twin masts, tangled cargo net, glass buoys & wooden barrels
    ctx.rotate(0.08 + (motion.reduced ? 0 : Math.sin(motion.t * 0.7) * 0.018));

    // Twin tilted broken masts
    ctx.strokeStyle = theme.woodDark;
    ctx.lineWidth = Math.max(2.2, r * 0.072);
    ctx.beginPath();
    ctx.moveTo(-r * 0.32, r * 0.05);
    ctx.lineTo(-r * 0.54, -r * 0.82);
    ctx.moveTo(r * 0.28, r * 0.05);
    ctx.lineTo(r * 0.44, -r * 0.68);
    ctx.stroke();

    // Tangled fishing net draped in a sagging catenary between the two masts
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.46)';
    ctx.lineWidth = Math.max(0.9, r * 0.022);
    for (let row = 0; row < 4; row++) {
      const yOff = row * r * 0.085;
      ctx.beginPath();
      ctx.moveTo(-r * 0.50 + row * r * 0.04, -r * 0.68 + yOff);
      ctx.quadraticCurveTo(0, -r * 0.22 + yOff + sway * 0.5, r * 0.40 - row * r * 0.03, -r * 0.56 + yOff);
      ctx.stroke();
    }
    for (let col = -2; col <= 2; col++) {
      const cx = col * r * 0.16;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.05, -r * 0.56);
      ctx.quadraticCurveTo(cx + sway * 0.3, -r * 0.34, cx + r * 0.04, -r * 0.16);
      ctx.stroke();
    }

    // Two antique green-glass fishing floats caught in the net
    for (const [fx, fy] of [[-r * 0.16, -r * 0.36], [r * 0.18, -r * 0.32]]) {
      ctx.fillStyle = '#0d9488';
      ctx.strokeStyle = '#134e4a';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(fx, fy + sway * 0.25, r * 0.068, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(204, 251, 241, 0.65)';
      ctx.beginPath();
      ctx.arc(fx - r * 0.02, fy - r * 0.02 + sway * 0.25, r * 0.022, 0, TAU);
      ctx.fill();
    }

    // Split two-piece trawler hull cracked apart in the center
    const hullG = ctx.createLinearGradient(0, -r * 0.22, 0, r * 0.56);
    hullG.addColorStop(0, theme.woodLight);
    hullG.addColorStop(0.55, theme.woodMid);
    hullG.addColorStop(1, '#1a120d');
    ctx.fillStyle = hullG;
    ctx.strokeStyle = '#140e0a';
    ctx.lineWidth = Math.max(1.7, r * 0.05);

    // Left hull half
    ctx.beginPath();
    ctx.moveTo(-r * 0.96, -r * 0.12);
    ctx.lineTo(-r * 0.14, -r * 0.04);
    ctx.lineTo(-r * 0.02, r * 0.16);
    ctx.lineTo(-r * 0.16, r * 0.48);
    ctx.quadraticCurveTo(-r * 0.68, r * 0.48, -r * 0.96, -r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right hull half tilted slightly opposite
    ctx.beginPath();
    ctx.moveTo(r * 0.12, -r * 0.08);
    ctx.lineTo(r * 0.92, -r * 0.22);
    ctx.quadraticCurveTo(r * 0.86, r * 0.42, r * 0.28, r * 0.52);
    ctx.lineTo(r * 0.06, r * 0.30);
    ctx.lineTo(r * 0.18, r * 0.10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lashed wooden cargo barrel & weathered crate resting on deck
    ctx.fillStyle = theme.woodCut;
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-r * 0.46, -r * 0.14, r * 0.13, r * 0.09, -0.1, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(-r * 0.52, -r * 0.22);
    ctx.lineTo(-r * 0.50, -r * 0.06);
    ctx.moveTo(-r * 0.40, -r * 0.22);
    ctx.lineTo(-r * 0.38, -r * 0.06);
    ctx.stroke();

    // Deckhouse cabin silhouette on right half with brass porthole
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.beginPath();
    ctx.rect(r * 0.34, -r * 0.34, r * 0.34, r * 0.22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(r * 0.51, -r * 0.23, r * 0.06, 0, TAU);
    ctx.fill();
    ctx.stroke();
    return true;
  }

  // Variant 3: Coral-Crowned Brigantine Bow with long bowsprit, shredded jib sail, carved figurehead & chain anchor
  ctx.rotate(-0.10 + (motion.reduced ? 0 : Math.sin(motion.t * 0.62) * 0.02));

  // Long sweeping forward bowsprit jutting far upper-left + tattered triangular jib sail
  ctx.strokeStyle = theme.woodDark;
  ctx.lineWidth = Math.max(2.4, r * 0.08);
  ctx.beginPath();
  ctx.moveTo(-r * 0.28, -r * 0.08);
  ctx.lineTo(-r * 1.16, -r * 0.64);
  ctx.stroke();
  ctx.strokeStyle = theme.woodLight;
  ctx.lineWidth = Math.max(0.9, r * 0.028);
  ctx.beginPath();
  ctx.moveTo(-r * 0.32, -r * 0.11);
  ctx.lineTo(-r * 1.12, -r * 0.63);
  ctx.stroke();

  // Shredded jib sail fluttering beneath bowsprit
  ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(-r * 1.08, -r * 0.60);
  ctx.lineTo(-r * 0.44, -r * 0.24);
  ctx.quadraticCurveTo(-r * 0.56 + sway, -r * 0.06, -r * 0.74 + sway * 0.8, -r * 0.14);
  ctx.lineTo(-r * 0.86 + sway, -r * 0.28);
  ctx.lineTo(-r * 0.98 + sway * 0.7, -r * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sweeping pointed prow hull broken sharply behind midship
  const prowG = ctx.createLinearGradient(-r * 0.6, -r * 0.35, r * 0.5, r * 0.6);
  prowG.addColorStop(0, theme.woodLight);
  prowG.addColorStop(0.48, theme.woodMid);
  prowG.addColorStop(1, '#120d0a');
  ctx.fillStyle = prowG;
  ctx.strokeStyle = '#120d0a';
  ctx.lineWidth = Math.max(1.8, r * 0.052);
  ctx.beginPath();
  ctx.moveTo(-r * 0.68, -r * 0.22);
  ctx.lineTo(r * 0.44, -r * 0.34);
  ctx.lineTo(r * 0.62, -r * 0.10);
  ctx.lineTo(r * 0.48, r * 0.14);
  ctx.lineTo(r * 0.66, r * 0.36);
  ctx.lineTo(r * 0.36, r * 0.56);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.58, -r * 0.48, r * 0.26);
  ctx.quadraticCurveTo(-r * 0.66, r * 0.02, -r * 0.68, -r * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal curved hull planking lines
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(18, 12, 8, 0.55)';
  ctx.lineWidth = Math.max(1.0, r * 0.026);
  for (const py of [-0.10, 0.08, 0.26, 0.42]) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, r * py);
    ctx.quadraticCurveTo(-r * 0.08, r * (py + 0.12), r * 0.70, r * (py - 0.04));
    ctx.stroke();
  }
  ctx.restore();

  // Carved golden-oak crest figurehead mounted gracefully under the bowsprit knee
  ctx.fillStyle = '#d4a359';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-r * 0.60, -r * 0.18);
  ctx.quadraticCurveTo(-r * 0.88, -r * 0.24, -r * 0.90, -r * 0.06);
  ctx.quadraticCurveTo(-r * 0.80, r * 0.08, -r * 0.56, r * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy iron anchor hanging from hawsepipe + coral fan growing over broken stern deck
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1.6, r * 0.044);
  ctx.beginPath();
  ctx.moveTo(-r * 0.34, r * 0.10);
  ctx.lineTo(-r * 0.36, r * 0.54 + sway * 0.3);
  ctx.moveTo(-r * 0.50, r * 0.44 + sway * 0.3);
  ctx.quadraticCurveTo(-r * 0.36, r * 0.68 + sway * 0.3, -r * 0.22, r * 0.44 + sway * 0.3);
  ctx.stroke();

  // Organic branching reef coral cluster sprouting on the shattered upper gunwale
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = seaId === 1 ? '#e11d48' : theme.accent;
  ctx.lineWidth = Math.max(2.6, r * 0.068);
  for (const [cx1, cy1, tx, ty] of [
    [0.06, -0.44, -0.04, -0.58],
    [0.20, -0.48, 0.22, -0.66],
    [0.34, -0.44, 0.42, -0.58],
  ]) {
    ctx.beginPath();
    ctx.moveTo(r * 0.20, -r * 0.30);
    ctx.quadraticCurveTo(r * cx1, r * cy1, r * tx, r * ty);
    ctx.stroke();
    // Lit coral branchlet tips
    ctx.fillStyle = seaId === 1 ? '#fda4af' : theme.mineral;
    ctx.beginPath();
    ctx.arc(r * tx, r * ty, r * 0.036, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  return true;
}

export function drawBoulderVariant(ctx, r, styleIdx, theme, seaId) {
  const stoneGrad = ctx.createLinearGradient(-r * 0.8, -r * 0.85, r * 0.8, r * 0.85);
  stoneGrad.addColorStop(0, theme.rockLight);
  stoneGrad.addColorStop(0.44, theme.rockMid);
  stoneGrad.addColorStop(0.82, theme.rockDark);
  stoneGrad.addColorStop(1, theme.rockDeep);

  if (styleIdx === 1) {
    // Variant 1: Split Twin-Pillar Sea Monolith cleaved down the middle by a deep mineral chasm
    const drawHalf = (pts, litX) => {
      ctx.fillStyle = stoneGrad;
      ctx.strokeStyle = theme.rockDeep;
      ctx.lineWidth = Math.max(1.7, r * 0.06);
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(px * r, py * r) : ctx.moveTo(px * r, py * r)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = `${theme.rockLight}5a`;
      ctx.beginPath();
      ctx.moveTo(pts[0][0] * r, pts[0][1] * r);
      ctx.lineTo(pts[1][0] * r, pts[1][1] * r);
      ctx.lineTo(pts[2][0] * r, pts[2][1] * r);
      ctx.lineTo(litX * r, 0);
      ctx.closePath();
      ctx.fill();
    };
    drawHalf([[-0.92, 0.54], [-0.78, -0.34], [-0.36, -0.92], [-0.06, -0.44], [-0.14, 0.14], [-0.08, 0.78], [-0.62, 0.84]], -0.46);
    drawHalf([[0.12, -0.52], [0.46, -0.84], [0.88, -0.22], [0.94, 0.48], [0.56, 0.82], [0.06, 0.76], [0.16, 0.16]], 0.44);

    // Glowing mineral vein peeking inside the shadowed fissure
    ctx.strokeStyle = `${theme.vein}99`;
    ctx.lineWidth = Math.max(1.2, r * 0.042);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.36);
    ctx.lineTo(r * 0.03, r * 0.16);
    ctx.lineTo(-r * 0.02, r * 0.56);
    ctx.stroke();

    // Moss cap on left spire
    ctx.fillStyle = seaId === 6 ? `${theme.accent}aa` : `${theme.moss}cc`;
    ctx.beginPath();
    ctx.moveTo(-r * 0.70, -r * 0.46);
    ctx.quadraticCurveTo(-r * 0.44, -r * 0.96, -r * 0.16, -r * 0.60);
    ctx.quadraticCurveTo(-r * 0.44, -r * 0.52, -r * 0.70, -r * 0.46);
    ctx.fill();
    return true;
  }

  if (styleIdx === 2) {
    // Variant 2: Natural Eroded Sea-Arch / Hollow Reef Outcrop (open arch through stone)
    ctx.fillStyle = stoneGrad;
    ctx.strokeStyle = theme.rockDeep;
    ctx.lineWidth = Math.max(1.8, r * 0.062);
    ctx.beginPath();
    ctx.moveTo(-r * 0.94, r * 0.68);
    ctx.lineTo(-r * 0.86, -r * 0.22);
    ctx.lineTo(-r * 0.48, -r * 0.82);
    ctx.lineTo(r * 0.12, -r * 0.90);
    ctx.lineTo(r * 0.68, -r * 0.58);
    ctx.lineTo(r * 0.96, r * 0.12);
    ctx.lineTo(r * 0.84, r * 0.74);
    ctx.lineTo(r * 0.38, r * 0.78);
    // Arch inner opening rising up and curving smoothly across
    ctx.quadraticCurveTo(r * 0.34, r * 0.04, 0, -r * 0.06);
    ctx.quadraticCurveTo(-r * 0.36, r * 0.06, -r * 0.40, r * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunlit upper arch crown bevel
    ctx.fillStyle = `${theme.rockLight}66`;
    ctx.beginPath();
    ctx.moveTo(-r * 0.76, -r * 0.24);
    ctx.lineTo(-r * 0.46, -r * 0.76);
    ctx.lineTo(r * 0.10, -r * 0.84);
    ctx.lineTo(r * 0.56, -r * 0.54);
    ctx.lineTo(r * 0.10, -r * 0.38);
    ctx.lineTo(-r * 0.42, -r * 0.26);
    ctx.closePath();
    ctx.fill();

    // Moss / mineral overhang draping into the arch throat
    ctx.fillStyle = seaId === 6 ? `${theme.accent}aa` : `${theme.moss}cc`;
    ctx.beginPath();
    ctx.moveTo(-r * 0.36, -r * 0.74);
    ctx.quadraticCurveTo(r * 0.06, -r * 0.92, r * 0.42, -r * 0.66);
    ctx.quadraticCurveTo(r * 0.06, -r * 0.54, -r * 0.36, -r * 0.74);
    ctx.fill();

    // Inner arch shadow contour
    ctx.strokeStyle = theme.rockDeep;
    ctx.lineWidth = Math.max(1.5, r * 0.05);
    ctx.beginPath();
    ctx.moveTo(-r * 0.36, r * 0.58);
    ctx.quadraticCurveTo(-r * 0.28, -r * 0.04, 0, -r * 0.08);
    ctx.quadraticCurveTo(r * 0.28, -r * 0.04, r * 0.36, r * 0.58);
    ctx.stroke();
    return true;
  }

  // Variant 3: Stacked Terraced Shale / Basalt Slabs with stepped shelves & side rubble
  const slabs = [
    { y: r * 0.42, w: r * 0.98, h: r * 0.36, tilt: 0.04 },
    { y: -r * 0.02, w: r * 0.78, h: r * 0.32, tilt: -0.07 },
    { y: -r * 0.46, w: r * 0.52, h: r * 0.28, tilt: 0.05 },
  ];
  for (const sl of slabs) {
    ctx.save();
    ctx.translate(0, sl.y);
    ctx.rotate(sl.tilt);
    ctx.fillStyle = stoneGrad;
    ctx.strokeStyle = theme.rockDeep;
    ctx.lineWidth = Math.max(1.6, r * 0.052);
    ctx.beginPath();
    ctx.moveTo(-sl.w, sl.h * 0.45);
    ctx.lineTo(-sl.w * 0.86, -sl.h * 0.55);
    ctx.lineTo(sl.w * 0.82, -sl.h * 0.62);
    ctx.lineTo(sl.w, sl.h * 0.40);
    ctx.lineTo(sl.w * 0.45, sl.h * 0.62);
    ctx.lineTo(-sl.w * 0.55, sl.h * 0.60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `${theme.rockLight}64`;
    ctx.fillRect(-sl.w * 0.76, -sl.h * 0.52, sl.w * 1.48, sl.h * 0.24);
    ctx.restore();
  }
  // Small moss tuft & faceted barnacle on the stepped shelf
  ctx.fillStyle = seaId === 6 ? `${theme.accent}aa` : `${theme.mossLight}bb`;
  ctx.beginPath();
  ctx.ellipse(-r * 0.42, -r * 0.16, r * 0.22, r * 0.07, -0.08, 0, TAU);
  ctx.fill();
  return true;
}

export function drawLogVariant(ctx, r, time, styleIdx, theme) {
  const motion = floraMotionPhase(time, { phase: styleIdx * 2.1, speed: 0.7 });
  const driftTilt = (styleIdx === 1 ? 0.12 : -0.10) + (motion.reduced ? 0 : Math.sin(motion.t) * 0.065);
  ctx.rotate(driftTilt);
  const len = r * 0.94;
  const radY = r * 0.30;

  if (styleIdx === 1) {
    // Variant 1: Gnarled Uprooted Driftwood Root-Snag with splayed tree roots & dangling kelp
    const woodG = ctx.createLinearGradient(0, -radY, 0, radY);
    woodG.addColorStop(0, theme.woodLight);
    woodG.addColorStop(0.5, theme.woodMid);
    woodG.addColorStop(1, '#180d07');
    ctx.fillStyle = woodG;
    ctx.strokeStyle = '#180d07';
    ctx.lineWidth = Math.max(1.5, r * 0.055);
    ctx.beginPath();
    ctx.moveTo(-len * 0.62, -radY * 1.05);
    ctx.quadraticCurveTo(0, -radY * 0.55, len * 0.96, -radY * 0.34);
    ctx.lineTo(len * 0.84, radY * 0.22);
    ctx.quadraticCurveTo(0, radY * 0.85, -len * 0.62, radY * 1.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Four gnarled clutching uprooted tree roots flaring from the left buttress
    ctx.lineCap = 'round';
    const rootCurves = [
      [[-len * 0.52, -radY * 0.82], [-len * 0.92, -radY * 1.68], [-len * 1.12, -radY * 1.24]],
      [[-len * 0.58, -radY * 0.28], [-len * 0.98, -radY * 0.52], [-len * 1.16, -radY * 0.08]],
      [[-len * 0.58, radY * 0.32],  [-len * 0.96, radY * 0.68],  [-len * 1.12, radY * 1.12]],
      [[-len * 0.46, radY * 0.82],  [-len * 0.72, radY * 1.54],  [-len * 0.96, radY * 1.66]],
    ];
    for (const [p0, p1, p2] of rootCurves) {
      ctx.strokeStyle = '#180d07';
      ctx.lineWidth = Math.max(3.4, r * 0.13);
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]);
      ctx.stroke();
      ctx.strokeStyle = theme.woodMid;
      ctx.lineWidth = Math.max(2.0, r * 0.08);
      ctx.stroke();
      ctx.strokeStyle = theme.woodLight;
      ctx.lineWidth = Math.max(0.9, r * 0.032);
      ctx.stroke();
    }

    // Wrapped bark grain & moss pad along upper curve
    ctx.strokeStyle = '#180d0788';
    ctx.lineWidth = Math.max(1.0, r * 0.036);
    ctx.beginPath();
    ctx.moveTo(-len * 0.45, -radY * 0.16);
    ctx.quadraticCurveTo(len * 0.12, radY * 0.14, len * 0.82, -radY * 0.08);
    ctx.stroke();
    ctx.fillStyle = `${theme.moss}cc`;
    ctx.beginPath();
    ctx.ellipse(-len * 0.08, -radY * 0.78, len * 0.34, radY * 0.28, -0.06, 0, TAU);
    ctx.fill();
    return true;
  }

  // Variant 2: Iron-Bound Sunken Ship Timber / Pier Piling with corroded iron bands, spikes & coiled rope
  const beamG = ctx.createLinearGradient(0, -radY, 0, radY);
  beamG.addColorStop(0, theme.woodLight);
  beamG.addColorStop(0.45, theme.woodMid);
  beamG.addColorStop(1, '#1a110a');
  ctx.fillStyle = beamG;
  ctx.strokeStyle = '#140c07';
  ctx.lineWidth = Math.max(1.6, r * 0.056);
  ctx.beginPath();
  ctx.moveTo(-len * 0.92, -radY * 0.88);
  ctx.lineTo(len * 0.84, -radY * 0.88);
  ctx.lineTo(len * 0.98, -radY * 0.34);
  ctx.lineTo(len * 0.80, radY * 0.06);
  ctx.lineTo(len * 0.96, radY * 0.56);
  ctx.lineTo(len * 0.78, radY * 0.88);
  ctx.lineTo(-len * 0.92, radY * 0.88);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plank grain splits
  ctx.strokeStyle = '#180d0788';
  ctx.lineWidth = 1.0;
  for (const fy of [-0.36, 0.08, 0.46]) {
    ctx.beginPath();
    ctx.moveTo(-len * 0.84, radY * fy);
    ctx.lineTo(len * 0.78, radY * fy);
    ctx.stroke();
  }

  // Corroded iron collar bands & protruding bolts
  for (const bx of [-len * 0.56, len * 0.34]) {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.fillRect(bx, -radY * 0.96, r * 0.14, radY * 1.92);
    ctx.strokeRect(bx, -radY * 0.96, r * 0.14, radY * 1.92);
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(bx + r * 0.07, -radY * 0.45, r * 0.032, 0, TAU);
    ctx.arc(bx + r * 0.07, radY * 0.45, r * 0.032, 0, TAU);
    ctx.fill();
  }

  // Coiled mooring rope wound around center of timber
  ctx.strokeStyle = '#d6b482';
  ctx.lineWidth = Math.max(2.0, r * 0.072);
  for (let c = -1; c <= 1; c++) {
    ctx.beginPath();
    ctx.moveTo(c * r * 0.085 - r * 0.04, -radY * 0.94);
    ctx.quadraticCurveTo(c * r * 0.085 + r * 0.04, 0, c * r * 0.085 - r * 0.02, radY * 0.94);
    ctx.stroke();
  }
  return true;
}

export function drawPlantVariant(ctx, r, time, styleIdx, theme, seaId) {
  const motion = floraMotionPhase(time, { phase: styleIdx * 1.9, speed: 1.55 });
  const baseY = r * 0.58;
  const thornAccent = seaId === 1 ? '#dc2626' : seaId === 6 ? '#f97316' : '#f43f5e';

  // Jagged anchor stone
  drawRootedBase(ctx, {
    type: 'rock',
    x: 0,
    y: r * 0.70,
    width: r * (styleIdx === 2 ? 1.88 : 1.52),
    height: r * 0.42,
    light: theme.rockLight,
    mid: theme.rockMid,
    dark: theme.rockDeep,
    seed: styleIdx + 3,
  });

  if (styleIdx === 1) {
    // Variant 1: Towering Twin-Spiral Whip Kelp Pillar with wicked sickle thorns & dark spore pods
    const stems = [
      { bx: -r * 0.24, tilt: -0.26, h: r * 1.72, w: r * 0.21, phase: 0.3, front: false },
      { bx: r * 0.24,  tilt: 0.24,  h: r * 1.68, w: r * 0.20, phase: 1.8, front: false },
      { bx: -r * 0.08, tilt: -0.06, h: r * 1.98, w: r * 0.25, phase: 0.9, front: true },
      { bx: r * 0.10,  tilt: 0.09,  h: r * 1.86, w: r * 0.23, phase: 2.5, front: true },
    ];
    for (const st of stems) {
      const sway = motion.reduced ? 0 : Math.sin(motion.t + st.phase) * r * 0.24;
      const sway2 = motion.reduced ? 0 : Math.cos(motion.t * 1.5 + st.phase) * r * 0.09;
      const grad = ctx.createLinearGradient(st.bx, baseY, st.bx + sway, baseY - st.h);
      grad.addColorStop(0, '#08120c');
      grad.addColorStop(0.5, theme.kelpDark);
      grad.addColorStop(1, theme.kelpLight);
      const sample = drawTaperedBlade(ctx, {
        baseX: st.bx, baseY, height: st.h, baseWidth: st.w, lean: st.tilt,
        sway, sway2, segments: 20, serration: 0.68,
        fillStyle: grad, strokeStyle: '#070f0a', lineWidth: Math.max(1.2, r * 0.04),
        midribColor: `${theme.kelpLight}bb`, midribWidth: Math.max(1.0, r * 0.036),
        serrationHighlight: `${theme.mineral}ee`,
      });
      // Crimson venomous spore bladders clinging along tall stalks
      for (const u of [0.42, 0.72]) {
        const pt = sample(u);
        const dir = u === 0.42 ? -1 : 1;
        ctx.fillStyle = thornAccent;
        ctx.strokeStyle = '#09100d';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(pt.x + dir * st.w * 0.7, pt.y, r * 0.065, r * 0.095, dir * 0.45, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    }
    return true;
  }

  // Variant 2: Sprawling Bramble-Kelp Snare Thicket with wide jagged canopy & criss-crossing thorn arches
  const stems = [
    { bx: -r * 0.60, tilt: -0.68, h: r * 1.18, w: r * 0.20, phase: 0.2 },
    { bx: r * 0.58,  tilt: 0.66,  h: r * 1.16, w: r * 0.20, phase: 1.7 },
    { bx: -r * 0.34, tilt: -0.40, h: r * 1.48, w: r * 0.23, phase: 2.6 },
    { bx: r * 0.32,  tilt: 0.38,  h: r * 1.44, w: r * 0.22, phase: 3.4 },
    { bx: -r * 0.12, tilt: -0.14, h: r * 1.62, w: r * 0.24, phase: 1.1 },
    { bx: r * 0.12,  tilt: 0.14,  h: r * 1.56, w: r * 0.23, phase: 2.0 },
  ];
  for (const st of stems) {
    const sway = motion.reduced ? 0 : Math.sin(motion.t + st.phase) * r * 0.16;
    const grad = ctx.createLinearGradient(st.bx, baseY, st.bx + sway, baseY - st.h);
    grad.addColorStop(0, '#0a160e');
    grad.addColorStop(0.5, theme.kelpDark);
    grad.addColorStop(1, theme.kelpMid);
    drawTaperedBlade(ctx, {
      baseX: st.bx, baseY, height: st.h, baseWidth: st.w, lean: st.tilt,
      sway, sway2: 0, segments: 16, serration: 0.66,
      fillStyle: grad, strokeStyle: '#070f0a', lineWidth: Math.max(1.2, r * 0.04),
      midribColor: `${theme.kelpLight}99`, midribWidth: Math.max(0.95, r * 0.032),
      serrationHighlight: `${thornAccent}cc`,
    });
  }
  // Interlocking thorny snare vines arching low across the front of the thicket
  ctx.save();
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const flex = motion.reduced ? 0 : Math.sin(motion.t * 1.7 + side) * r * 0.10;
    ctx.strokeStyle = '#09100d';
    ctx.lineWidth = Math.max(2.6, r * 0.085);
    ctx.beginPath();
    ctx.moveTo(side * r * 0.72, baseY + r * 0.04);
    ctx.quadraticCurveTo(0, baseY - r * 0.68 + flex, -side * r * 0.54, baseY - r * 0.22);
    ctx.stroke();
    ctx.strokeStyle = theme.kelpMid;
    ctx.lineWidth = Math.max(1.2, r * 0.038);
    ctx.stroke();
  }
  ctx.restore();
  return true;
}
