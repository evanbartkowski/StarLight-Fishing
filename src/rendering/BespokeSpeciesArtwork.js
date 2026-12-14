// Bespoke high-craft artwork for requested signature species across all realms.
import { drawLegendaryOrGodTier, hasLegendaryArtwork, LEGENDARY_ARTWORK_IDS } from './LegendaryArtwork.js';

const TAU = Math.PI * 2;

function drawEye(ctx, x, y, r = 2.5, iris = '#38bdf8', glow = false) {
  ctx.save();
  if (glow) {
    ctx.fillStyle = `${iris}44`;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.85, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(x + r * 0.18, y, r * 0.62, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x + r * 0.24, y, r * 0.34, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + r * 0.3, y - r * 0.3, Math.max(0.5, r * 0.25), 0, TAU);
  ctx.fill();
  ctx.restore();
}

export const BESPOKE_SPECIES_IDS = new Set([
  'realm_7_visitor_2',          // Upside-Down Oracle
  'realm_6_basalt_glassfish',   // Basalt Glassfish
  'realm_6_flarecrest_marlin',  // Flarecrest Marlin
  'realm_5_dewdrop_glassfish',  // Dewdrop Glassfish
  'realm_5_aether_sail_emperor',// Aether Sail Emperor
  'realm_7_quantum_veil_ray',   // Quantum Veil Ray
  'realm_3_moonring_discus',    // Moonring Discus
  'realm_3_sundial_seahorse',   // Sundial Seahorse
  'realm_1_visitor_1',          // Sunbeam Whale
  'realm_4_mosaic_tilefish',    // Mosaic Tilefish
  'realm_6_sootfin_perch',      // Sootfin Perch
  'realm_6_molten_copper_eel',  // Molten Copper Eel
  'realm_6_caldera_crownfish',  // Caldera Crownfish
  'chrono_whale',               // Chrono-Tide Whale
  'realm_7_eternity_sail_emperor', // Eternity Sail Emperor
  'realm_7_unwritten_starfish', // Unwritten Starfish
  'realm_4_temple_bell_puffer', // Temple Bell Puffer
  'realm_4_royal_seal_octopus', // Royal Seal Octopus
]);

export function isBespokeSpecies(species) {
  return Boolean(species && (BESPOKE_SPECIES_IDS.has(species.id) || hasLegendaryArtwork(species)));
}

export function drawBespokeSpecies(ctx, species, primary, secondary, finColor, time = 0, appearance = null) {
  if (!isBespokeSpecies(species)) return false;
  if (hasLegendaryArtwork(species) && drawLegendaryOrGodTier(ctx, species, primary, secondary, finColor, time, appearance)) {
    return true;
  }
  const id = species.id;
  const wave = Math.sin(time * 2.4) * 2.6;
  const pCol = typeof primary === 'string' ? primary : (species.primaryColor || '#38bdf8');
  const sCol = typeof secondary === 'string' ? secondary : (species.secondaryColor || '#bae6fd');
  const fCol = typeof finColor === 'string' ? finColor : (species.finColor || '#f59e0b');

  ctx.save();
  try {
    // 1. Upside-Down Oracle (Chrono Void inverted cosmic seahorse with floating aura veil)
    if (id === 'realm_7_visitor_2') {
      ctx.save();
      ctx.scale(1, -1); // Inverted orientation signature!
      // Ethereal cyan veil fins
      ctx.fillStyle = 'rgba(34, 211, 238, 0.42)';
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.bezierCurveTo(-18, -14 + wave, -22, 6 + wave, -9, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Curled prehensile spiral tail
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, 10);
      ctx.bezierCurveTo(-14, 24, 10, 30, 8, 18);
      ctx.stroke();

      // Sleek cosmic seahorse torso & crown
      let grad = pCol;
      try {
        grad = ctx.createLinearGradient(-8, -22, 14, 14);
        grad.addColorStop(0, '#c084fc');
        grad.addColorStop(0.5, pCol);
        grad.addColorStop(1, '#22d3ee');
      } catch { /* fallback */ }
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#e0e7ff';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-4, 12);
      ctx.bezierCurveTo(-14, 0, -9, -15, 2, -20);
      ctx.lineTo(14, -17);
      ctx.lineTo(17, -13);
      ctx.lineTo(6, -11);
      ctx.bezierCurveTo(10, -2, 8, 8, -4, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing Third-Eye Diamond Halo on Forehead
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(2, -21, 5.5, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(2, -21, 1.8, 0, TAU);
      ctx.fill();

      drawEye(ctx, 6, -15.5, 2.3, '#22d3ee', true);
      ctx.restore();
      return true;
    }

    // 2. Basalt Glassfish & Dewdrop Glassfish (Translucent crystal body revealing delicate glowing skeleton)
    if (id === 'realm_6_basalt_glassfish' || id === 'realm_5_dewdrop_glassfish') {
      const isBasalt = id === 'realm_6_basalt_glassfish';
      const l = 21;
      const h = 13.5;

      // Swept translucent veil tail
      ctx.save();
      ctx.globalAlpha *= 0.65;
      ctx.fillStyle = fCol;
      ctx.strokeStyle = isBasalt ? '#fb923c' : '#e0e7ff';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-l + 3, -3);
      ctx.quadraticCurveTo(-l - 9, -h * 0.85, -l - 15, -h * 0.9 - wave * 0.5);
      ctx.quadraticCurveTo(-l - 8, 0, -l - 15, h * 0.9 - wave * 0.5);
      ctx.quadraticCurveTo(-l - 9, h * 0.85, -l + 3, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Angular volcanic glass OR curved cloud-droplet silhouette
      ctx.fillStyle = isBasalt ? 'rgba(239, 68, 68, 0.34)' : 'rgba(233, 213, 255, 0.38)';
      ctx.strokeStyle = isBasalt ? '#f97316' : '#f8fafc';
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      if (isBasalt) {
        ctx.moveTo(-l, 0);
        ctx.lineTo(-l * 0.45, -h);
        ctx.lineTo(l * 0.55, -h * 0.78);
        ctx.lineTo(l + 2, -1);
        ctx.lineTo(l * 0.55, h * 0.78);
        ctx.lineTo(-l * 0.45, h);
      } else {
        ctx.moveTo(-l, 0);
        ctx.bezierCurveTo(-l * 0.6, -h * 1.15, l * 0.5, -h * 1.1, l + 1, -1);
        ctx.bezierCurveTo(l * 0.6, h * 1.08, -l * 0.6, h * 1.15, -l, 0);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Glowing crystal spine & ribs inside the translucent glass body!
      ctx.strokeStyle = isBasalt ? '#fef08a' : '#f9a8d4';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-l * 0.78, 0);
      ctx.lineTo(l * 0.42, 0);
      for (let r = -3; r <= 2; r++) {
        const rx = r * 4.5;
        ctx.moveTo(rx, -6.5);
        ctx.quadraticCurveTo(rx - 1.5, 0, rx, 6.5);
      }
      ctx.stroke();

      // Dewdrop pearl or ember heart
      ctx.fillStyle = isBasalt ? '#fb923c' : '#e0f2fe';
      ctx.beginPath();
      ctx.arc(4, 0, 3.2, 0, TAU);
      ctx.fill();

      drawEye(ctx, l * 0.64, -3, 2.5, isBasalt ? '#fde047' : '#c084fc', true);
      return true;
    }

    // 3. Flarecrest Marlin & Aether Sail Emperor (Regal towering sailfish crests)
    if (id === 'realm_6_flarecrest_marlin' || id === 'realm_5_aether_sail_emperor') {
      const isAether = id === 'realm_5_aether_sail_emperor';
      const len = 29;
      const h = 11.5;

      // Deep forked billfish crescent tail
      ctx.fillStyle = fCol;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-len + 2, -2.5);
      ctx.quadraticCurveTo(-len - 10, -10, -len - 17, -15 + wave * 0.6);
      ctx.quadraticCurveTo(-len - 8, 0, -len - 6, 0);
      ctx.quadraticCurveTo(-len - 8, 0, -len - 17, 15 + wave * 0.6);
      ctx.quadraticCurveTo(-len - 10, 10, -len + 2, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sweeping towering sail dorsal crest
      let sailG = fCol;
      try {
        sailG = ctx.createLinearGradient(-18, -32, 16, -6);
        sailG.addColorStop(0, isAether ? '#f0abfc' : '#fef08a');
        sailG.addColorStop(0.55, isAether ? '#a5b4fc' : '#f97316');
        sailG.addColorStop(1, isAether ? '#38bdf8' : '#dc2626');
      } catch { /* fallback */ }
      ctx.fillStyle = sailG;
      ctx.beginPath();
      ctx.moveTo(-18, -6);
      ctx.quadraticCurveTo(-14, -32 + wave * 0.35, -2, -29 + wave * 0.25);
      ctx.quadraticCurveTo(8, -26, 15, -18);
      ctx.quadraticCurveTo(14, -9, 12, -7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sail ray spines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 0.75;
      for (let sr = 0; sr < 5; sr++) {
        ctx.beginPath();
        ctx.moveTo(-13 + sr * 5.8, -7);
        ctx.lineTo(-10 + sr * 5.2, -26 + sr * 1.4);
        ctx.stroke();
      }

      // Muscular marlin hull + tapered glowing spear bill
      let bodyG = pCol;
      try {
        bodyG = ctx.createLinearGradient(0, -h, 0, h);
        bodyG.addColorStop(0, pCol);
        bodyG.addColorStop(0.65, sCol);
        bodyG.addColorStop(1, '#f8fafc');
      } catch { /* fallback */ }
      ctx.fillStyle = bodyG;
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.bezierCurveTo(-len * 0.55, -h * 1.15, len * 0.45, -h * 1.1, len, -1.5);
      ctx.lineTo(len + 22, -0.5);
      ctx.lineTo(len, 2);
      ctx.bezierCurveTo(len * 0.45, h * 1.05, -len * 0.55, h, -len, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Broad curved pectoral fin
      ctx.fillStyle = fCol;
      ctx.beginPath();
      ctx.moveTo(8, 3);
      ctx.quadraticCurveTo(10, 14, -2, 16 + wave * 0.35);
      ctx.quadraticCurveTo(0, 8, 2, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawEye(ctx, len - 8, -3, 2.5, isAether ? '#c084fc' : '#fef08a', true);
      return true;
    }

    // 4. Quantum Veil Ray (Manta wings tapering into trailing cosmic silk veil ribbons)
    if (id === 'realm_7_quantum_veil_ray') {
      const flap = Math.sin(time * 2.2) * 4;
      // 3 trailing cosmic silk veil ribbons
      for (let v = -1; v <= 1; v++) {
        ctx.strokeStyle = v === 0 ? '#22d3ee' : fCol;
        ctx.lineWidth = v === 0 ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(-14, v * 4);
        ctx.bezierCurveTo(-26, v * 8 + flap, -38, v * 5 - flap, -52, v * 7 + flap * 0.6);
        ctx.stroke();
      }

      // Expansive silk manta wings
      let rayG = pCol;
      try {
        rayG = ctx.createLinearGradient(-15, -26, 22, 26);
        rayG.addColorStop(0, '#c084fc');
        rayG.addColorStop(0.5, pCol);
        rayG.addColorStop(1, sCol);
      } catch { /* fallback */ }
      ctx.fillStyle = rayG;
      ctx.strokeStyle = '#e0e7ff';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(21, -4);
      ctx.lineTo(27, -7);
      ctx.quadraticCurveTo(11, -24, -4, -25 + flap);
      ctx.quadraticCurveTo(-15, -12, -16, 0);
      ctx.quadraticCurveTo(-15, 12, -4, 25 - flap);
      ctx.quadraticCurveTo(11, 24, 27, 7);
      ctx.lineTo(21, 4);
      ctx.quadraticCurveTo(23, 0, 21, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Delicate arcane mandala ring on wings
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(-1, 0, 8, 12, 0, 0, TAU);
      ctx.stroke();

      drawEye(ctx, 11, -5, 2.0, '#67e8f9', true);
      drawEye(ctx, 11, 5, 2.0, '#67e8f9', true);
      return true;
    }

    // 5. Moonring Discus (Jewel discus with luminous silver moon-phase halos & veil fins)
    if (id === 'realm_3_moonring_discus') {
      const r = 17.5;
      // Graceful moon-veil dorsal & anal trailing fins
      ctx.fillStyle = 'rgba(196, 181, 253, 0.62)';
      ctx.strokeStyle = '#e0e7ff';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-4, -r + 2);
      ctx.quadraticCurveTo(-22, -r - 9 + wave * 0.4, -30, -8 + wave * 0.4);
      ctx.quadraticCurveTo(-18, -4, -15, 0);
      ctx.quadraticCurveTo(-18, 4, -30, 8 - wave * 0.4);
      ctx.quadraticCurveTo(-22, r + 9 - wave * 0.4, -4, r - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Discus circular jewel body
      let discG = pCol;
      try {
        discG = ctx.createRadialGradient(4, -4, 2, 0, 0, r * 1.15);
        discG.addColorStop(0, '#f0abfc');
        discG.addColorStop(0.55, pCol);
        discG.addColorStop(1, '#312e81');
      } catch { /* fallback */ }
      ctx.fillStyle = discG;
      ctx.strokeStyle = '#e0e7ff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.12, r, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();

      // Silver moon-ring halo motif + crescent moon
      ctx.strokeStyle = 'rgba(254, 249, 195, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-3, 0, 9.5, 0.5, TAU - 0.5);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-5, 0, 4.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = pCol;
      ctx.beginPath();
      ctx.arc(-3.5, -0.5, 3.4, 0, TAU);
      ctx.fill();

      drawEye(ctx, 11, -4, 2.6, '#fde047', true);
      return true;
    }

    // 6. Sundial Seahorse (Graceful golden-lavender seahorse with brass sundial halo ring)
    if (id === 'realm_3_sundial_seahorse') {
      // Ornate radiating brass sundial halo behind spine
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-4, -4, 14, 0, TAU);
      ctx.stroke();
      for (let hr = 0; hr < 8; hr++) {
        const a = (hr / 8) * TAU;
        ctx.beginPath();
        ctx.moveTo(-4 + Math.cos(a) * 11.5, -4 + Math.sin(a) * 11.5);
        ctx.lineTo(-4 + Math.cos(a) * 16.5, -4 + Math.sin(a) * 16.5);
        ctx.stroke();
      }
      // Sundial gnomon pointer & curled seahorse silhouette
      ctx.fillStyle = pCol;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-3, 14);
      ctx.bezierCurveTo(-18, 28, 12, 32, 7, 19);
      ctx.bezierCurveTo(1, 13, -7, 17, -3, 14);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-4, 12);
      ctx.bezierCurveTo(-15, -1, -9, -15, 2, -20);
      ctx.lineTo(15, -16);
      ctx.lineTo(16, -11);
      ctx.lineTo(6, -10);
      ctx.bezierCurveTo(10, -2, 7, 9, -4, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawEye(ctx, 6, -15, 2.2, '#fde047', true);
      return true;
    }

    // 7. Sunbeam Whale (Majestic warm sunlit humpback with scalloped pectoral wings & sunburst belly)
    if (id === 'realm_1_visitor_1') {
      const tailWave = Math.sin(time * 1.8) * 3.5;
      // Wide scalloped whale tail fluke
      ctx.fillStyle = fCol;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.quadraticCurveTo(-46, -14 + tailWave, -56, -18 + tailWave);
      ctx.quadraticCurveTo(-46, -3 + tailWave * 0.4, -44, tailWave * 0.2);
      ctx.quadraticCurveTo(-46, 3 + tailWave * 0.4, -56, 18 + tailWave);
      ctx.quadraticCurveTo(-46, 14 + tailWave, -34, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Humpback whale hull with warm golden-cream countershading
      let whaleG = pCol;
      try {
        whaleG = ctx.createLinearGradient(0, -18, 0, 18);
        whaleG.addColorStop(0, '#d97706');
        whaleG.addColorStop(0.45, pCol);
        whaleG.addColorStop(1, '#fffbeb');
      } catch { /* fallback */ }
      ctx.fillStyle = whaleG;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.bezierCurveTo(-24, -16, 8, -20, 32, -8);
      ctx.bezierCurveTo(40, -3, 38, 9, 26, 13);
      ctx.bezierCurveTo(4, 18, -22, 12, -36, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sunburst dorsal glint & scalloped humpback flipper
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.0;
      for (let p = 0; p < 5; p++) {
        ctx.beginPath();
        ctx.moveTo(4, 8 + p * 1.5);
        ctx.quadraticCurveTo(16, 9 + p * 1.3, 28 - p * 2, 7 + p * 1.2);
        ctx.stroke();
      }
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.moveTo(8, 6);
      ctx.quadraticCurveTo(2, 24 + wave * 0.3, -12, 26 + wave * 0.4);
      ctx.quadraticCurveTo(-4, 15, 0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawEye(ctx, 24, -2, 2.4, '#0284c7');
      return true;
    }

    // 7. Mosaic Tilefish (Sleek blunt-crowned tilefish with Atlantean inlaid stained-glass tesserae scales & swallowtail)
    if (id === 'realm_4_mosaic_tilefish') {
      // Forked swallowtail fin
      ctx.fillStyle = '#0d9488';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-21, -2);
      ctx.lineTo(-34, -13 + wave * 0.6);
      ctx.quadraticCurveTo(-27, wave * 0.2, -34, 13 + wave * 0.6);
      ctx.lineTo(-21, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Long scalloped golden-emerald dorsal ridge crest & anal ribbon
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-16, -9);
      ctx.quadraticCurveTo(-2, -21, 14, -14);
      ctx.quadraticCurveTo(18, -10, 12, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#14b8a6';
      ctx.beginPath();
      ctx.moveTo(-15, 7);
      ctx.quadraticCurveTo(-4, 15, 5, 8);
      ctx.closePath();
      ctx.fill();

      // Characteristic squared-off tilefish cephalic brow & streamlined torpedo flank
      let tileBodyG = '#10b981';
      try {
        tileBodyG = ctx.createLinearGradient(-22, -13, 24, 12);
        tileBodyG.addColorStop(0, '#0f766e');
        tileBodyG.addColorStop(0.45, '#14b8a6');
        tileBodyG.addColorStop(0.85, '#2563eb');
        tileBodyG.addColorStop(1, '#fef3c7');
      } catch { /* fallback */ }
      ctx.fillStyle = tileBodyG;
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-23, 0);
      ctx.bezierCurveTo(-15, -12, 4, -14, 17, -11);
      ctx.bezierCurveTo(23, -8, 25, -1, 22, 4);
      ctx.quadraticCurveTo(16, 10.5, 4, 10.5);
      ctx.bezierCurveTo(-8, 10.5, -18, 6, -23, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crisp Atlantean beveled stained-glass tesserae tiles clipped inside torso
      ctx.save();
      ctx.clip();
      const tilePalette = ['#2dd4bf', '#3b82f6', '#fbbf24', '#fef3c7', '#10b981'];
      for (let row = -1; row <= 1; row++) {
        for (let col = -3; col <= 1; col++) {
          const tx = col * 7.2 + (row % 2 ? 3.5 : 0);
          const ty = row * 5.2;
          ctx.fillStyle = tilePalette[Math.abs(row * 5 + col) % tilePalette.length];
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(tx, ty - 2.6);
          ctx.lineTo(tx + 3.4, ty);
          ctx.lineTo(tx, ty + 2.6);
          ctx.lineTo(tx - 3.4, ty);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();

      // Golden gill curve, sculpted pectoral fin & jewel-amber eye
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(6, 2);
      ctx.quadraticCurveTo(-2, 7 + wave * 0.25, -4, 13 + wave * 0.25);
      ctx.quadraticCurveTo(2, 9, 8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawEye(ctx, 16.5, -3.5, 2.5, '#fbbf24', true);
      return true;
    }

    // 8. Sootfin Perch (Cute chubby volcanic-ember perch with puffy soot-tipped petal fins & rosy ember cheek)
    if (id === 'realm_6_sootfin_perch') {
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-18, -2);
      ctx.bezierCurveTo(-24, -10, -31, -8 + wave, -30, wave * 0.4);
      ctx.bezierCurveTo(-31, 8 + wave, -24, 10, -18, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Puffy soot-black & ember-rimmed dorsal & ventral paddle fins
      ctx.fillStyle = '#3f3f46';
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.bezierCurveTo(-6, -18, 5, -17, 9, -8.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      let perchG = '#f97316';
      try {
        perchG = ctx.createLinearGradient(0, -12, 0, 12);
        perchG.addColorStop(0, '#44403c');
        perchG.addColorStop(0.42, '#ea580c');
        perchG.addColorStop(1, '#fdba74');
      } catch { /* fallback */ }
      ctx.fillStyle = perchG;
      ctx.strokeStyle = '#292524';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-19, 0);
      ctx.bezierCurveTo(-15, -12.5, 2, -13.5, 14, -9);
      ctx.bezierCurveTo(21, -5.5, 22, 2, 18, 6.5);
      ctx.bezierCurveTo(10, 12, -10, 11.5, -19, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute smoky soot cheek freckles & rosy glow
      ctx.fillStyle = 'rgba(254, 215, 170, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-2, -1, 6, 3.2, -0.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.42)';
      ctx.beginPath();
      ctx.ellipse(12, 3, 2.6, 1.5, 0, 0, TAU);
      ctx.fill();

      // Soot-tipped cute pectoral flipper & bright smile
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(4, 2);
      ctx.bezierCurveTo(-2, 5, -3, 10.5, 3, 9.5 + wave * 0.25);
      ctx.bezierCurveTo(6.5, 8.5, 7, 4, 4, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#292524';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(16.5, 2.2, 1.8, 0.1, 1.6);
      ctx.stroke();
      drawEye(ctx, 13.0, -2.5, 2.8, '#facc15', true);
      return true;
    }

    // 9. Molten Copper Eel (Cute sinuous copper-ribbon eel with scalloped ember crest & shiny gold belly beads)
    if (id === 'realm_6_molten_copper_eel') {
      const ew = Math.sin(time * 3.1) * 3.2;
      // Scalloped amber dorsal frill running along curve
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(-28, ew * 0.6 - 2);
      ctx.bezierCurveTo(-18, -12 + ew, -4, -3 - ew, 10, -10 + ew * 0.3);
      ctx.lineTo(14, -4);
      ctx.lineTo(-26, ew * 0.6 + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      let copperG = '#ea580c';
      try {
        copperG = ctx.createLinearGradient(-30, -8, 24, 8);
        copperG.addColorStop(0, '#9a3412');
        copperG.addColorStop(0.45, '#f97316');
        copperG.addColorStop(0.75, '#fdba74');
        copperG.addColorStop(1, '#ea580c');
      } catch { /* fallback */ }
      ctx.fillStyle = copperG;
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-30, ew * 0.7);
      ctx.bezierCurveTo(-18, -8 + ew, -4, 4 - ew, 12, -5.5);
      ctx.quadraticCurveTo(22, -7, 23, -1);
      ctx.quadraticCurveTo(22, 5.5, 13, 5);
      ctx.bezierCurveTo(-2, 11 - ew, -18, 2 + ew, -30, ew * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shimmering molten copper oval speculars & rosy blush
      ctx.fillStyle = 'rgba(254, 249, 195, 0.6)';
      for (const [cx, cy] of [[-12, ew * 0.2], [0, -ew * 0.25], [10, -1]]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, 3.2, 1.5, 0, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
      ctx.beginPath();
      ctx.ellipse(17.5, 2, 2.2, 1.3, 0, 0, TAU);
      ctx.fill();

      drawEye(ctx, 17.5, -2.2, 2.5, '#facc15', true);
      return true;
    }

    // 10. Caldera Crownfish (Adorable regal lava jewel discus with glowing 3-prong gold crown & scalloped ember fins)
    if (id === 'realm_6_caldera_crownfish') {
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-17, -2);
      ctx.bezierCurveTo(-23, -9, -30, -9 + wave, -28, wave * 0.3);
      ctx.bezierCurveTo(-30, 9 + wave, -23, 9, -17, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Royal 3-prong molten gold crystal crown atop brow
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.lineTo(-9, -20);
      ctx.lineTo(-2, -15.5);
      ctx.lineTo(1, -22);
      ctx.lineTo(4, -15.5);
      ctx.lineTo(10, -19.5);
      ctx.lineTo(7, -11.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      let crownFishG = '#ea580c';
      try {
        crownFishG = ctx.createRadialGradient(4, -3, 2, 0, 0, 20);
        crownFishG.addColorStop(0, '#fed7aa');
        crownFishG.addColorStop(0.45, '#f97316');
        crownFishG.addColorStop(1, '#991b1b');
      } catch { /* fallback */ }
      ctx.fillStyle = crownFishG;
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18.5, 13.5, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();

      // Tiny gold jewel filigree crescent & cute blush
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.78)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(-3, 0, 8, Math.PI * 0.55, Math.PI * 1.45);
      ctx.stroke();
      ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
      ctx.beginPath();
      ctx.ellipse(11, 3.5, 2.4, 1.4, 0, 0, TAU);
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(2, 2);
      ctx.bezierCurveTo(-3, 5, -3, 10, 2, 9 + wave * 0.25);
      ctx.bezierCurveTo(6, 8, 6, 4, 2, 2);
      ctx.closePath();
      ctx.fill();
      drawEye(ctx, 11.2, -2.5, 2.9, '#fbbf24', true);
      return true;
    }

    // 11. Chrono-Tide Whale (Plump cosmic chibi space-whale with celestial brass clock medallion & starry spout halo)
    if (id === 'chrono_whale') {
      const cwBob = Math.sin(time * 2.0) * 1.8;
      // Floating pastel starlight halo bubble over blowhole
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.72)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(12, -20 + cwBob, 8, 2.8, -0.08, 0, TAU);
      ctx.stroke();

      // Tail fluke
      ctx.fillStyle = '#6366f1';
      ctx.strokeStyle = '#e0e7ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-29, 0);
      ctx.quadraticCurveTo(-39, -14 + wave * 0.6, -42, -16 + wave * 0.7);
      ctx.quadraticCurveTo(-35, -3, -34, 0);
      ctx.quadraticCurveTo(-35, 3, -42, 16 + wave * 0.7);
      ctx.quadraticCurveTo(-39, 14 + wave * 0.6, -29, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Plump cozy whale body with deep indigo->amethyst->cream belly gradient
      let cwBody = '#312e81';
      try {
        cwBody = ctx.createLinearGradient(0, -17, 0, 17);
        cwBody.addColorStop(0, '#312e81');
        cwBody.addColorStop(0.55, '#6366f1');
        cwBody.addColorStop(1, '#e0e7ff');
      } catch { /* fallback */ }
      ctx.fillStyle = cwBody;
      ctx.strokeStyle = '#c4b5fd';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-31, 0);
      ctx.bezierCurveTo(-20, -15.5, 8, -18, 26, -7.5);
      ctx.bezierCurveTo(34, -2, 32, 9.5, 22, 12.5);
      ctx.bezierCurveTo(4, 17, -18, 12.5, -31, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Celestial brass-rimmed Chrono-Tide clock dial on flank
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-4, -1, 6.4, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.1;
      const hrAng = time * 0.45;
      ctx.beginPath();
      ctx.moveTo(-4, -1);
      ctx.lineTo(-4 + Math.cos(hrAng) * 4.2, -1 + Math.sin(hrAng) * 4.2);
      ctx.moveTo(-4, -1);
      ctx.lineTo(-4 + Math.cos(hrAng * 3) * 3, -1 + Math.sin(hrAng * 3) * 3);
      ctx.stroke();

      // Chubby happy whale pectoral fin & rosy blush
      ctx.fillStyle = '#a5b4fc';
      ctx.beginPath();
      ctx.moveTo(6, 7);
      ctx.bezierCurveTo(2, 18, -8, 19 + wave * 0.25, -6, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
      ctx.beginPath();
      ctx.ellipse(23, 4.2, 2.8, 1.6, 0, 0, TAU);
      ctx.fill();

      ctx.strokeStyle = '#e0e7ff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(28, 3.2, 2.4, 0.15, 1.6);
      ctx.stroke();
      drawEye(ctx, 21.5, -2, 2.9, '#38bdf8', true);
      return true;
    }

    // 12. Eternity Sail Emperor (Regal cosmic sailfish with anatomically anchored scalloped dorsal sail, fin rays & floating brow halo)
    if (id === 'realm_7_eternity_sail_emperor') {
      const reduced = Boolean(globalThis.__starlightSettings?.reducedMotion);
      const t = reduced ? 0 : time;
      const wTail = reduced ? 0 : wave;

      // Sweeping starry crescent tail with dual lobe taper
      let tailG = '#a855f7';
      try {
        tailG = ctx.createLinearGradient(-20, -12, -35, 12);
        tailG.addColorStop(0, '#6d28d9');
        tailG.addColorStop(0.5, '#ec4899');
        tailG.addColorStop(1, '#fde047');
      } catch { /* fallback */ }
      ctx.fillStyle = tailG;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-19, -2.4);
      ctx.quadraticCurveTo(-26, -9 + wTail * 0.4, -35, -13 + wTail * 0.55);
      ctx.quadraticCurveTo(-26, wTail * 0.15, -24, 0);
      ctx.quadraticCurveTo(-26, wTail * 0.15, -35, 13 + wTail * 0.55);
      ctx.quadraticCurveTo(-26, 9 + wTail * 0.4, -19, 2.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sleek ventral pelvic ribbon fin under belly for sailfish balance
      ctx.fillStyle = 'rgba(168, 85, 247, 0.78)';
      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(4, 7.5);
      ctx.quadraticCurveTo(-3, 13.5 + wTail * 0.2, -13, 12.5 + wTail * 0.35);
      ctx.quadraticCurveTo(-5, 9, -2, 6.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Anatomically anchored towering Eternity Sail dorsal fin (sweeps smoothly from nape to caudal ridge with scalloped crests & bone rays)
      const sailPeaks = [
        { rx: 10.5, ry: -6.8, px: 9.2,  py: -21.5 + Math.sin(t * 2.4) * 0.9 },
        { rx: 6.2,  ry: -8.6, px: 3.4,  py: -27.2 + Math.sin(t * 2.4 - 0.5) * 1.1 },
        { rx: 1.5,  ry: -9.4, px: -2.4, py: -27.8 + Math.sin(t * 2.4 - 1.0) * 1.2 },
        { rx: -3.5, ry: -9.0, px: -8.2, py: -24.6 + Math.sin(t * 2.4 - 1.5) * 1.2 },
        { rx: -8.8, ry: -7.5, px: -13.6, py: -19.2 + Math.sin(t * 2.4 - 2.0) * 1.1 },
        { rx: -13.6, ry: -5.2, px: -18.2, py: -12.8 + Math.sin(t * 2.4 - 2.5) * 0.9 },
      ];
      let eSailG = '#7c3aed';
      try {
        eSailG = ctx.createLinearGradient(0, -28, 0, -5);
        eSailG.addColorStop(0, '#fef08a');
        eSailG.addColorStop(0.22, '#38bdf8');
        eSailG.addColorStop(0.58, '#ec4899');
        eSailG.addColorStop(1, '#3b0764');
      } catch { /* fallback */ }
      ctx.fillStyle = eSailG;
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(11.8, -5.8);
      ctx.quadraticCurveTo(12.2, -14.5, sailPeaks[0].px, sailPeaks[0].py);
      for (let i = 0; i < sailPeaks.length - 1; i++) {
        const cur = sailPeaks[i];
        const nxt = sailPeaks[i + 1];
        const midX = (cur.px + nxt.px) * 0.5;
        const midY = (cur.py + nxt.py) * 0.5 + 2.3; // Graceful scalloped sailfish dip between spines
        ctx.quadraticCurveTo(midX, midY, nxt.px, nxt.py);
      }
      ctx.quadraticCurveTo(-19.5, -7.2, -18.5, -1.6);
      // Root tucked cleanly inside the dorsal body ridge
      ctx.lineTo(11.8, -5.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Luminous golden dorsal fin spines radiating smoothly from the dorsal ridge up into each crest peak
      ctx.strokeStyle = 'rgba(254, 249, 195, 0.78)';
      ctx.lineWidth = 0.8;
      ctx.lineCap = 'round';
      for (const p of sailPeaks) {
        ctx.beginPath();
        ctx.moveTo(p.rx, p.ry + 1.2);
        ctx.quadraticCurveTo((p.rx + p.px) * 0.5 + 1.1, (p.ry + p.py) * 0.5, p.px, p.py + 0.5);
        ctx.stroke();
      }
      // Delicate stardust constellation specks & sheen inside the cosmic sail membrane
      ctx.fillStyle = '#ffffff';
      for (const [sx, sy, sr] of [[5.5, -17.5, 0.9], [0.2, -21.2, 1.1], [-5.2, -18.0, 0.85], [-10.5, -13.6, 0.8], [2.4, -14.2, 0.75]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, TAU);
        ctx.fill();
      }

      // Floating mini royal halo crown positioned cleanly above brow (clear of the dorsal sail)
      const hBob = reduced ? 0 : Math.sin(t * 2.5) * 1.1;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(16.8, -12.6 + hBob, 4.8, 1.65, 0.14, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(16.8, -14.6 + hBob, 1.1, 0, TAU);
      ctx.fill();

      // Plump royal emperor sailfish body & sleek crystal-tipped rostrum
      let eBodyG = '#f43f5e';
      try {
        eBodyG = ctx.createLinearGradient(-20, -9, 26, 9);
        eBodyG.addColorStop(0, '#5b21b6');
        eBodyG.addColorStop(0.5, '#ec4899');
        eBodyG.addColorStop(1, '#fef3c7');
      } catch { /* fallback */ }
      ctx.fillStyle = eBodyG;
      ctx.strokeStyle = '#4c1d95';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-21, 0);
      ctx.bezierCurveTo(-14, -10.2, 4, -10.8, 18, -5.2);
      ctx.lineTo(31, -1); // Sleek crystal-tipped rostrum
      ctx.lineTo(18, 4.4);
      ctx.bezierCurveTo(6, 9.8, -13, 8.4, -21, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle dorsal crest ridge highlight seating the sail into the spine
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-17, -2.5);
      ctx.quadraticCurveTo(-2, -9.8, 12, -6.5);
      ctx.stroke();

      // Glowing miniature eternity/infinity emblem & rosy cheek
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.ellipse(-5, 0, 2.8, 1.8, 0, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0.5, 0, 2.8, 1.8, 0, 0, TAU);
      ctx.stroke();

      ctx.fillStyle = 'rgba(251, 113, 133, 0.5)';
      ctx.beginPath();
      ctx.ellipse(15, 2.5, 2.2, 1.3, 0, 0, TAU);
      ctx.fill();

      drawEye(ctx, 13.5, -2.5, 2.8, '#38bdf8', true);
      return true;
    }

    // 13. Unwritten Starfish (Celestial astral seastar with nebula-glass arms, constellation filigree, astrolabe ring & radiant star heart)
    if (id === 'realm_7_unwritten_starfish') {
      const reduced = Boolean(globalThis.__starlightSettings?.reducedMotion);
      const t = reduced ? 0 : time;

      // Soft translucent cosmic nebula halo behind star arms
      try {
        const aura = ctx.createRadialGradient(0, 0, 3, 0, 0, 29);
        aura.addColorStop(0, 'rgba(224, 231, 255, 0.45)');
        aura.addColorStop(0.45, 'rgba(139, 92, 246, 0.24)');
        aura.addColorStop(0.8, 'rgba(56, 189, 248, 0.10)');
        aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, 29, 0, TAU);
        ctx.fill();
      } catch { /* fallback */ }

      // Rotating fine celestial astrolabe ring & subtle degree ticks orbiting the starfish
      ctx.save();
      ctx.rotate(t * 0.22);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.48)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(0, 0, 24.5, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.32)';
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.arc(0, 0, 20.5, 0.4, Math.PI * 1.65);
      ctx.stroke();
      for (let tick = 0; tick < 12; tick++) {
        const a = (tick / 12) * TAU;
        ctx.strokeStyle = tick % 3 === 0 ? 'rgba(254, 240, 138, 0.68)' : 'rgba(224, 231, 255, 0.32)';
        ctx.lineWidth = tick % 3 === 0 ? 1.0 : 0.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 23.1, Math.sin(a) * 23.1);
        ctx.lineTo(Math.cos(a) * 25.8, Math.sin(a) * 25.8);
        ctx.stroke();
      }
      // Three delicate orbiting golden starlets
      for (let m = 0; m < 3; m++) {
        const ma = m * (TAU / 3) + 0.5;
        const mx = Math.cos(ma) * 24.5;
        const my = Math.sin(ma) * 24.5;
        ctx.fillStyle = m === 0 ? '#fef08a' : '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(mx, my - 2.6);
        ctx.lineTo(mx + 0.8, my - 0.8);
        ctx.lineTo(mx + 2.6, my);
        ctx.lineTo(mx + 0.8, my + 0.8);
        ctx.lineTo(mx, my + 2.6);
        ctx.lineTo(mx - 0.8, my + 0.8);
        ctx.lineTo(mx - 2.6, my);
        ctx.lineTo(mx - 0.8, my - 0.8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Five sculpted, gently undulating cosmic nebula-glass starfish arms
      const armTips = [];
      const armCount = 5;
      let starGrad = '#6366f1';
      try {
        starGrad = ctx.createRadialGradient(-2, -2, 2, 0, 0, 23);
        starGrad.addColorStop(0, '#f5f3ff');
        starGrad.addColorStop(0.28, '#818cf8');
        starGrad.addColorStop(0.65, '#3b0764');
        starGrad.addColorStop(1, '#38bdf8');
      } catch { /* fallback */ }

      ctx.fillStyle = starGrad;
      ctx.strokeStyle = '#e0e7ff';
      ctx.lineWidth = 1.05;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < armCount; i++) {
        const baseA = -Math.PI / 2 + (i * TAU) / armCount;
        const swayA = Math.sin(t * 1.85 + i * 1.3) * 0.085;
        const tipA = baseA + swayA;
        const tipR = 22.8 + Math.sin(t * 2.1 + i) * 0.8;
        const tx = Math.cos(tipA) * tipR;
        const ty = Math.sin(tipA) * tipR;
        armTips.push({ x: tx, y: ty, angle: tipA, r: tipR });

        const prevMidA = baseA - TAU / (armCount * 2);
        const nextMidA = baseA + TAU / (armCount * 2);
        const innerR = 7.8;
        const pMidX = Math.cos(prevMidA) * innerR;
        const pMidY = Math.sin(prevMidA) * innerR;
        const nMidX = Math.cos(nextMidA) * innerR;
        const nMidY = Math.sin(nextMidA) * innerR;
        const c1x = Math.cos(baseA - 0.24) * 14.2;
        const c1y = Math.sin(baseA - 0.24) * 14.2;
        const c2x = Math.cos(baseA + 0.24) * 14.2;
        const c2y = Math.sin(baseA + 0.24) * 14.2;

        if (i === 0) ctx.moveTo(pMidX, pMidY);
        ctx.quadraticCurveTo(c1x, c1y, tx, ty);
        ctx.quadraticCurveTo(c2x, c2y, nMidX, nMidY);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Constellation starlight ridges, glowing celestial nodes & fine star-chart lines along all 5 arms
      ctx.lineCap = 'round';
      for (let i = 0; i < armCount; i++) {
        const tip = armTips[i];
        const midX = tip.x * 0.54;
        const midY = tip.y * 0.54;
        const nearTipX = tip.x * 0.84;
        const nearTipY = tip.y * 0.84;

        // Luminous ridge spine
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(tip.x * 0.2, tip.y * 0.2);
        ctx.lineTo(nearTipX, nearTipY);
        ctx.stroke();

        // Delicate constellation connector linking mid-arm to neighboring arm
        const nextTip = armTips[(i + 1) % armCount];
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(midX, midY);
        ctx.lineTo(nextTip.x * 0.54, nextTip.y * 0.54);
        ctx.stroke();

        // Glowing constellation nodes & starlight arm tip
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(midX, midY, 1.35, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(nearTipX, nearTipY, 1.5, 0, TAU);
        ctx.fill();
      }

      // Radiant 5-pointed celestial compass heart in center disc
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? 6.6 : 2.9;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Luminous opalescent core pearl + subtle crescent reflection
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, TAU);
      ctx.fill();
      return true;
    }

    // 14. Temple Bell Puffer (Ornate Atlantean bronze-bell puffer with cupola crest, verdigris filigree & swaying chime-bells)
    if (id === 'realm_4_temple_bell_puffer') {
      const puffBreath = 1 + Math.sin(time * 2.1) * 0.045;
      const tailFlick = Math.sin(time * 3.6) * 2.4;
      const chimeSwing = Math.sin(time * 2.8) * 1.8;

      // Ornate temple-banner tail fan
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(-14, -3);
      ctx.bezierCurveTo(-22, -10, -29, -8 + tailFlick, -26, tailFlick * 0.4);
      ctx.bezierCurveTo(-29, 8 + tailFlick, -22, 10, -14, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny hanging golden temple chime bells under throat & flanks
      for (const [bx, by, off] of [[5, 11.5, 0], [-4, 12.2, 0.8]]) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate((chimeSwing + off) * 0.08);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 0.95;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 3.8); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-2.2, 7.2); ctx.quadraticCurveTo(-2.4, 3.6, 0, 3.4);
        ctx.quadraticCurveTo(2.4, 3.6, 2.2, 7.2);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Sculpted bronze & seafoam-jade temple-bell dome carapace
      ctx.save();
      ctx.scale(1, puffBreath);
      let bellGrad = pCol || '#14b8a6';
      try {
        bellGrad = ctx.createRadialGradient(4, -5, 2, 0, 0, 20);
        bellGrad.addColorStop(0, '#fef08a');
        bellGrad.addColorStop(0.38, '#2dd4bf');
        bellGrad.addColorStop(0.76, '#0f766e');
        bellGrad.addColorStop(1, '#164e63');
      } catch { /* fallback */ }
      ctx.fillStyle = bellGrad;
      ctx.strokeStyle = '#083344';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(-15.5, 2);
      ctx.bezierCurveTo(-16, -15, -3, -19.5, 9, -14.5);
      ctx.bezierCurveTo(18.5, -10.5, 20, 4, 15.5, 10.5);
      ctx.bezierCurveTo(8, 15.2, -9, 14.5, -15.5, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ornate gilded temple spire finial & Atlantean pearl orb atop dorsal crown
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-4, -15.5);
      ctx.quadraticCurveTo(1, -24.5, 6, -14.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#67e8f9';
      ctx.beginPath(); ctx.arc(1, -23.5, 2.2, 0, TAU); ctx.fill();

      // Fluted golden bronze bell rings & delicate puffer spines along rim
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.86)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(-14, 1); ctx.quadraticCurveTo(1, -3, 16, 1.5);
      ctx.moveTo(-11, -6.5); ctx.quadraticCurveTo(1, -10, 12.5, -5.5);
      ctx.stroke();

      // Delicate emerald-gold diamond frieze dots between bell bands
      ctx.fillStyle = '#fef9c3';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(i * 4.5, -3.5 + Math.abs(i) * 0.4, 1.05, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // Fluttering translucent golden-teal pectoral fin
      ctx.fillStyle = 'rgba(103, 232, 249, 0.78)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(2, 2.5);
      ctx.bezierCurveTo(-4, 4.5, -5, 10.5, 1, 9.5 + tailFlick * 0.25);
      ctx.bezierCurveTo(6.5, 8.5, 7, 4.5, 2, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawEye(ctx, 11.2, -3.0, 2.9, '#fef08a', true);
      // Cute sculpted puffer mouth
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.ellipse(17.5, 2.2, 1.4, 1.8, 0, 0, TAU); ctx.fill();
      return true;
    }

    // 15. Royal Seal Octopus (Regal Atlantean cephalopod with domed velvet mantle, signet seal crest, trident tiara & 6 graceful sucker-lined arms)
    if (id === 'realm_4_royal_seal_octopus') {
      const t = time * 1.45;
      const pulse = Math.sin(t * 1.4) * 0.9;

      // 6 undulating regal tentacles flowing cleanly from collar in layered front/back pairs
      for (let i = 0; i < 6; i++) {
        const isFront = i >= 2 && i <= 4;
        const baseY = -6.5 + i * 2.6;
        const reach = 27 + (i % 2) * 5;
        const tipWave = Math.sin(t * 1.8 + i * 0.88) * (4.2 + (i % 3) * 1.1);
        const midWave = Math.cos(t * 1.5 + i * 0.75) * 3.0;
        const startX = -10;
        const endX = -10 - reach;
        const endY = baseY + tipWave + (i - 2.5) * 2.1;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = isFront ? '#581c87' : '#3b0764';
        ctx.lineWidth = isFront ? 3.8 : 3.0;
        ctx.beginPath();
        ctx.moveTo(startX, baseY);
        ctx.bezierCurveTo(startX - reach * 0.35, baseY + midWave, startX - reach * 0.7, endY - tipWave * 0.5, endX, endY);
        ctx.stroke();

        ctx.strokeStyle = isFront ? '#c084fc' : '#7e22ce';
        ctx.lineWidth = isFront ? 2.1 : 1.6;
        ctx.beginPath();
        ctx.moveTo(startX, baseY);
        ctx.bezierCurveTo(startX - reach * 0.35, baseY + midWave, startX - reach * 0.7, endY - tipWave * 0.5, endX, endY);
        ctx.stroke();

        // Pale gold/ivory sucker beads along outer arm underside
        if (isFront) {
          ctx.fillStyle = '#fef3c7';
          for (let s = 1; s <= 3; s++) {
            const u = s * 0.24;
            const sx = startX - reach * u;
            const sy = baseY + (endY - baseY) * u + midWave * (1 - u) + 1.4;
            ctx.beginPath(); ctx.arc(sx, sy, 0.9, 0, TAU); ctx.fill();
          }
        }
        ctx.restore();
      }

      // Gilded Royal Orichalcum Trident-Crown perched cleanly atop the mantle crest
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-4, -13);
      ctx.lineTo(-7, -21);
      ctx.lineTo(-2, -16.5);
      ctx.lineTo(1.5, -23.5);
      ctx.lineTo(4.5, -16.5);
      ctx.lineTo(9.5, -20.5);
      ctx.lineTo(7, -12.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Domed royal velvet-indigo & plum muscular octopus mantle
      let mantleG = pCol || '#7e22ce';
      try {
        mantleG = ctx.createRadialGradient(5, -5, 3, 0, 0, 22);
        mantleG.addColorStop(0, '#f0abfc');
        mantleG.addColorStop(0.45, '#7e22ce');
        mantleG.addColorStop(0.85, '#3b0764');
        mantleG.addColorStop(1, '#1e1b4b');
      } catch { /* fallback */ }
      ctx.fillStyle = mantleG;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.bezierCurveTo(-13, -14 - pulse * 0.3, 6, -18 - pulse * 0.4, 16, -6);
      ctx.bezierCurveTo(21, 0, 19, 10, 8, 12);
      ctx.bezierCurveTo(-4, 13, -12, 8, -12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Embossed Royal Signet Wax/Gold Seal Emblem on the upper flank
      ctx.save();
      ctx.translate(-1, -2);
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.moveTo(0, -3.2); ctx.lineTo(2.8, 0); ctx.lineTo(0, 3.2); ctx.lineTo(-2.8, 0);
      ctx.closePath(); ctx.fill();
      ctx.restore();

      // Sculpted regal collar & expressive cephalopod golden eyes
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-9, -7); ctx.quadraticCurveTo(-5, 0, -9, 7);
      ctx.stroke();

      drawEye(ctx, 11.5, -2.5, 3.1, '#facc15', true);
      drawEye(ctx, 11.5, 4.5, 2.7, '#fde047', true);
      return true;
    }
  } finally {
    ctx.restore();
  }
  return false;
}
