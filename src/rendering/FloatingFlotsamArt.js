// FloatingFlotsamArt.js — Rare, realm-specific floating surface objects with custom buoyancy & canvas art.
const TAU = Math.PI * 2;

export const FLOTSAM_PHYSICS = Object.freeze({
  wooden_barrel: Object.freeze({ bobSpeed: 1.02, bobAmp: 3.3, pitchAmp: 0.14, baseTilt: 0.16, waterlineOffset: 3, speedMin: 5.0, speedMax: 8.5, radius: 22 }),
  radioactive_barrel: Object.freeze({ bobSpeed: 0.9, bobAmp: 2.7, pitchAmp: 0.11, baseTilt: -0.14, waterlineOffset: 4, speedMin: 4.5, speedMax: 7.5, radius: 22 }),
  shipwreck_debris: Object.freeze({ bobSpeed: 1.45, bobAmp: 3.7, pitchAmp: 0.19, baseTilt: 0.05, waterlineOffset: 1, speedMin: 6.2, speedMax: 10.5, radius: 25 }),
  crystalline_fragment: Object.freeze({ bobSpeed: 1.16, bobAmp: 4.1, pitchAmp: 0.09, baseTilt: -0.04, waterlineOffset: -1, speedMin: 5.4, speedMax: 9.0, radius: 22 }),
  ancient_relic: Object.freeze({ bobSpeed: 0.98, bobAmp: 3.1, pitchAmp: 0.12, baseTilt: 0.12, waterlineOffset: 2, speedMin: 5.0, speedMax: 8.2, radius: 22 }),
});

export const REALM_FLOTSAM_CATALOG = Object.freeze({
  1: Object.freeze([
    Object.freeze({
      id: 'shoals_oak_barrel', kind: 'wooden_barrel', name: 'Weathered Oak Barrel',
      description: 'An iron-banded sea cask encrusted with salt-bleached barnacles.',
      valueMult: 1.0, palette: Object.freeze({ primary: '#8f5632', dark: '#4d2b18', light: '#c38554', metal: '#5a6672', accent: '#3d8b58', water: '#82d7cc' }),
    }),
    Object.freeze({
      id: 'shoals_shipwreck_debris', kind: 'shipwreck_debris', name: 'Sunbleached Shipwreck Debris',
      description: 'Splintered hull ribs and a weathered helm spoke bound in hemp rope.',
      valueMult: 1.08, palette: Object.freeze({ primary: '#7e5234', dark: '#3f2414', light: '#b78962', metal: '#c9a35b', accent: '#3c8559', water: '#8adbd0' }),
    }),
  ]),
  2: Object.freeze([
    Object.freeze({
      id: 'trench_radioactive_barrel', kind: 'radioactive_barrel', name: 'Corroded Isotope Drum',
      description: 'A dented deep-sea containment drum leaking faint phosphorescent vapor.',
      valueMult: 1.2, palette: Object.freeze({ primary: '#394c52', dark: '#1a272c', light: '#687f85', hazard: '#d9c648', glow: '#5ef29d', water: '#4dd4c2' }),
    }),
    Object.freeze({
      id: 'trench_abyssal_wreck', kind: 'shipwreck_debris', name: 'Abyssal Wreckage Timber',
      description: 'Waterlogged deck beams webbed in glowing trench barnacles.',
      valueMult: 1.12, palette: Object.freeze({ primary: '#32404d', dark: '#16202a', light: '#5c7282', metal: '#6a8b8e', accent: '#4de2cc', water: '#46c4b8' }),
    }),
  ]),
  3: Object.freeze([
    Object.freeze({
      id: 'astral_starglass_cluster', kind: 'crystalline_fragment', name: 'Astral Starglass Cluster',
      description: 'Buoyant starlight quartz refracting slivers of midnight constellations.',
      valueMult: 1.32, gemChance: 0.22, palette: Object.freeze({ primary: '#7c7ee0', dark: '#2d2b66', light: '#d8e4ff', facet: '#9be7f5', accent: '#f4db9f', water: '#98a9f0' }),
    }),
    Object.freeze({
      id: 'astral_astrolabe_relic', kind: 'ancient_relic', name: 'Celestial Astrolabe Fragment',
      description: 'A gilded navigator’s ring inlaid with a pale crescent moonstone.',
      valueMult: 1.38, gemChance: 0.25, variant: 'astrolabe', palette: Object.freeze({ primary: '#cfa663', dark: '#5e4220', light: '#f6e1ae', stone: '#c2e4f8', accent: '#e5d4ff', water: '#9ab4eb' }),
    }),
  ]),
  4: Object.freeze([
    Object.freeze({
      id: 'atlantis_gilded_amphora', kind: 'ancient_relic', name: 'Gilded Atlantean Amphora',
      description: 'A fluted marble vessel sealed in sea-glass and antique gold filigree.',
      valueMult: 1.36, gemChance: 0.25, variant: 'amphora', palette: Object.freeze({ primary: '#d4ccb8', dark: '#5c584c', light: '#f5efe0', stone: '#5cc4b0', accent: '#e7c278', water: '#68cbb8' }),
    }),
    Object.freeze({
      id: 'atlantis_cargo_cask', kind: 'wooden_barrel', name: 'Sunken Merchant Cask',
      description: 'A copper-hooped trading cask tangled in coral and sea-gold.',
      valueMult: 1.18, palette: Object.freeze({ primary: '#6d442d', dark: '#361f14', light: '#a36e4c', metal: '#b8784a', accent: '#4ebea9', water: '#6ac9b8' }),
    }),
    Object.freeze({
      id: 'atlantis_galleon_debris', kind: 'shipwreck_debris', name: 'Galleon Prow Debris',
      description: 'Carved mahogany ribs with brass studs and a strip of faded sailcloth.',
      valueMult: 1.22, palette: Object.freeze({ primary: '#643829', dark: '#301912', light: '#9c634b', metal: '#e2bd73', accent: '#62c4b4', water: '#71cdbe' }),
    }),
  ]),
  5: Object.freeze([
    Object.freeze({
      id: 'aether_crystal_shard', kind: 'crystalline_fragment', name: 'Aether Prism Shard',
      description: 'A buoyant sky-quartz cluster drifting on silver cloud-ripples.',
      valueMult: 1.38, gemChance: 0.24, palette: Object.freeze({ primary: '#a2b7e8', dark: '#465480', light: '#f4f7ff', facet: '#cbeff7', accent: '#f3e1b4', water: '#c0d2f0' }),
    }),
    Object.freeze({
      id: 'aether_temple_relic', kind: 'ancient_relic', name: 'Sky-Temple Chime Relic',
      description: 'A weather-burnished bronze cloud-chime echoing softly over the swells.',
      valueMult: 1.42, gemChance: 0.26, variant: 'astrolabe', palette: Object.freeze({ primary: '#d9c596', dark: '#6a5b3d', light: '#fbf2d6', stone: '#cde6fa', accent: '#d8cbff', water: '#b8cae8' }),
    }),
  ]),
  6: Object.freeze([
    Object.freeze({
      id: 'caldera_radioactive_barrel', kind: 'radioactive_barrel', name: 'Thermal Containment Drum',
      description: 'A scorched pressurized iron drum venting warm chartreuse-amber steam.',
      valueMult: 1.35, palette: Object.freeze({ primary: '#493c3d', dark: '#22181a', light: '#7b6460', hazard: '#e6b445', glow: '#95f564', water: '#d98c66' }),
    }),
    Object.freeze({
      id: 'caldera_geode_fragment', kind: 'crystalline_fragment', name: 'Volcanic Geode Cluster',
      description: 'Porous basalt buoying a crown of luminous ember-amber crystal spires.',
      valueMult: 1.42, gemChance: 0.24, palette: Object.freeze({ primary: '#d9784a', dark: '#472122', light: '#ffe0b3', facet: '#f6a868', accent: '#ffdf8c', water: '#d68868' }),
    }),
    Object.freeze({
      id: 'caldera_obsidian_relic', kind: 'ancient_relic', name: 'Obsidian Crucible Relic',
      description: 'A buoyant volcanic-pumice reliquary veined with gilded caldera runes.',
      valueMult: 1.46, gemChance: 0.28, variant: 'amphora', palette: Object.freeze({ primary: '#443640', dark: '#1c151c', light: '#7a6370', stone: '#f29a57', accent: '#f0c372', water: '#cf8264' }),
    }),
  ]),
  7: Object.freeze([
    Object.freeze({
      id: 'void_chrono_relic', kind: 'ancient_relic', name: 'Fractured Chrono-Relic',
      description: 'A tarnished brass dial etched with silent hours that tick against the tide.',
      valueMult: 1.55, gemChance: 0.3, variant: 'chrono', palette: Object.freeze({ primary: '#c8b27c', dark: '#463b29', light: '#f4e5bd', stone: '#b29df0', accent: '#9ae5e8', water: '#988fd4' }),
    }),
    Object.freeze({
      id: 'void_prism_cluster', kind: 'crystalline_fragment', name: 'Void Prism Cluster',
      description: 'Iridescent amethyst-indigo shards hovering just above dark temporal ripples.',
      valueMult: 1.5, gemChance: 0.28, palette: Object.freeze({ primary: '#8a6ad1', dark: '#27194a', light: '#e8d9ff', facet: '#a2d9f5', accent: '#f2d9a0', water: '#9385cf' }),
    }),
  ]),
});

export function pickRealmFlotsamMeta(realmId = 1, random = Math.random) {
  const list = REALM_FLOTSAM_CATALOG[realmId] || REALM_FLOTSAM_CATALOG[1];
  const idx = Math.min(list.length - 1, Math.max(0, Math.floor(random() * list.length)));
  return list[idx];
}

function drawWaterlineAndReflection(ctx, x, drawY, t, width, waterColor, accentGlow = null) {
  ctx.save();
  ctx.translate(x, drawY + 11);
  // Broken water reflections anchored beneath the floating silhouette.
  ctx.fillStyle = waterColor;
  for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = 0.14 - i * 0.028;
    const rw = Math.max(6, width * (0.68 - i * 0.14));
    ctx.fillRect(-rw * 0.5 + Math.sin(t * 1.4 + i * 1.2) * 2.2, i * 3.1, rw, 1.8);
  }
  if (accentGlow) {
    const g = ctx.createRadialGradient(0, 1, 1, 0, 2, width * 0.95);
    g.addColorStop(0, accentGlow + '33');
    g.addColorStop(1, accentGlow + '00');
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(-width, -7, width * 2, 18);
  }
  // Two soft elliptical waterline ripples expanding gently.
  const pulse = (t * 0.45) % 1;
  ctx.strokeStyle = '#d8eef4';
  ctx.lineWidth = 0.85;
  ctx.globalAlpha = 0.26 * (1 - pulse * 0.45);
  ctx.beginPath();
  ctx.ellipse(0, -2, width * (0.62 + pulse * 0.22), 2.8 + pulse * 1.1, 0, 0.12, Math.PI - 0.12);
  ctx.stroke();
  ctx.globalAlpha = 0.14;
  ctx.beginPath();
  ctx.ellipse(0, 0.5, width * 0.88, 3.8, 0, Math.PI + 0.15, TAU - 0.15);
  ctx.stroke();
  ctx.restore();
}

function drawWoodenBarrel(ctx, p, t) {
  // Coopered oak barrel resting semi-horizontally in the swell.
  const bodyGrad = ctx.createLinearGradient(0, -13, 0, 12);
  bodyGrad.addColorStop(0, p.light);
  bodyGrad.addColorStop(0.45, p.primary);
  bodyGrad.addColorStop(1, p.dark);

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = p.dark;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-14, -9);
  ctx.quadraticCurveTo(0, -14, 14, -9);
  ctx.quadraticCurveTo(18, 0, 14, 9);
  ctx.quadraticCurveTo(0, 13, -14, 9);
  ctx.quadraticCurveTo(-18, 0, -14, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal curved wood stave grooves.
  ctx.strokeStyle = p.dark + 'aa';
  ctx.lineWidth = 0.8;
  for (const sy of [-5, 0, 5]) {
    ctx.beginPath();
    ctx.moveTo(-14.5, sy);
    ctx.quadraticCurveTo(0, sy + (sy === 0 ? 1.5 : sy * 0.24), 14.5, sy);
    ctx.stroke();
  }

  // Barrel end cap visible on the tilted left face.
  ctx.fillStyle = p.dark;
  ctx.beginPath();
  ctx.ellipse(-13.5, 0, 3.3, 8.6, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = p.light + '88';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // Oxidized iron / copper hoops with rivets.
  ctx.strokeStyle = p.metal;
  ctx.lineWidth = 2.3;
  for (const hx of [-9.5, 8.5]) {
    ctx.beginPath();
    ctx.moveTo(hx, -10.3);
    ctx.quadraticCurveTo(hx + 2.4, 0, hx, 10.3);
    ctx.stroke();
    ctx.strokeStyle = '#d7e2e855';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(hx - 0.8, -9.2);
    ctx.quadraticCurveTo(hx + 1.5, -1, hx - 0.8, 7.5);
    ctx.stroke();
    ctx.strokeStyle = p.metal;
    ctx.lineWidth = 2.3;
  }

  // Brass bung stopper on top stave.
  ctx.fillStyle = '#d8b068';
  ctx.strokeStyle = p.dark;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.ellipse(1, -6.5, 2.5, 1.6, -0.1, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Clinging sea-moss & tiny barnacles near the wet lower rim.
  ctx.fillStyle = p.accent;
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  ctx.arc(-3, 7.5, 3.1, Math.PI, TAU);
  ctx.arc(1.5, 8.2, 2.4, Math.PI, TAU);
  ctx.fill();
  ctx.fillStyle = '#e5dfd0';
  for (const [bx, by] of [[5, 6.5], [7.2, 5.2], [-6.5, 6.2]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 1.25, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawRadioactiveBarrel(ctx, p, t) {
  const pulse = 0.65 + 0.35 * Math.sin(t * 2.4);
  // Subtle eerie isotope aura beneath the corroded lid.
  const aura = ctx.createRadialGradient(4, -5, 1, 4, -3, 21);
  aura.addColorStop(0, p.glow + '3a');
  aura.addColorStop(1, p.glow + '00');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(4, -3, 21, 0, TAU);
  ctx.fill();

  // Heavy industrial corrugated steel drum tilted in the tide.
  const steel = ctx.createLinearGradient(0, -12, 0, 12);
  steel.addColorStop(0, p.light);
  steel.addColorStop(0.42, p.primary);
  steel.addColorStop(1, p.dark);
  ctx.fillStyle = steel;
  ctx.strokeStyle = p.dark;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-16, -10.5, 32, 21, 4);
  ctx.fill();
  ctx.stroke();

  // Weathered yellow/amber hazard stripe band around midsection.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-15.5, -10, 31, 20, 3.6);
  ctx.clip();
  ctx.fillStyle = p.hazard + 'cc';
  ctx.fillRect(-7.5, -10.5, 15, 21);
  ctx.fillStyle = '#1b2024cc';
  for (let i = -2; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-8 + i * 5.2, -11);
    ctx.lineTo(-5.4 + i * 5.2, -11);
    ctx.lineTo(-10.4 + i * 5.2, 11);
    ctx.lineTo(-13 + i * 5.2, 11);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Raised steel rolling ribs + dented seam highlight.
  ctx.strokeStyle = p.light + 'aa';
  ctx.lineWidth = 1.6;
  for (const rx of [-8.5, 8.5]) {
    ctx.beginPath();
    ctx.moveTo(rx, -10.5);
    ctx.lineTo(rx, 10.5);
    ctx.stroke();
  }
  ctx.strokeStyle = p.dark;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(-14.2, 0, 2.4, 9.2, 0, 0, TAU);
  ctx.stroke();

  // Compact trefoil isotope badge centered on the barrel.
  ctx.fillStyle = p.hazard;
  ctx.strokeStyle = '#182024';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(0, 0, 5.2, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#161c20';
  for (let i = 0; i < 3; i++) {
    const a = i * (TAU / 3) - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 3.9, a - 0.36, a + 0.36);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = p.hazard;
  ctx.beginPath();
  ctx.arc(0, 0, 1.3, 0, TAU);
  ctx.fill();

  // Glowing isotope seep crack & tiny rising bubbles near upper-right cap.
  ctx.strokeStyle = p.glow;
  ctx.lineWidth = 1.3;
  ctx.globalAlpha = 0.55 + 0.35 * pulse;
  ctx.beginPath();
  ctx.moveTo(9, -8.5);
  ctx.quadraticCurveTo(12, -4, 10.5, 0.5);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const bp = (t * 0.55 + i / 3) % 1;
    ctx.globalAlpha = Math.sin(bp * Math.PI) * 0.72;
    ctx.fillStyle = p.glow;
    ctx.beginPath();
    ctx.arc(10.5 + Math.sin(t * 2 + i * 2) * 2.5, -10 - bp * 12, 1.4 - bp * 0.6, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawShipwreckDebris(ctx, p, t) {
  const ropeSway = Math.sin(t * 1.6) * 2.2;
  // Curved broken hull planks lashed together at slight angles.
  const plankGrad = ctx.createLinearGradient(-20, -8, 20, 10);
  plankGrad.addColorStop(0, p.light);
  plankGrad.addColorStop(0.55, p.primary);
  plankGrad.addColorStop(1, p.dark);

  // Back splintered plank.
  ctx.save();
  ctx.rotate(-0.14);
  ctx.fillStyle = p.dark;
  ctx.strokeStyle = '#1b110c';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-21, -3);
  ctx.lineTo(15, -6);
  ctx.lineTo(20, -2.5);
  ctx.lineTo(16, 2);
  ctx.lineTo(-19, 3.5);
  ctx.lineTo(-23, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Foreground hull rib + deck boards.
  ctx.fillStyle = plankGrad;
  ctx.strokeStyle = p.dark;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(-20, 2);
  ctx.quadraticCurveTo(-4, -3, 18, 0);
  ctx.lineTo(22, 4.5);
  ctx.lineTo(16, 8);
  ctx.quadraticCurveTo(-2, 5.5, -18, 8.5);
  ctx.lineTo(-22, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wood grain & rusted brass bolt heads.
  ctx.strokeStyle = p.dark + 'aa';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(-16, 4.5); ctx.quadraticCurveTo(0, 2.2, 16, 4.2);
  ctx.stroke();
  ctx.fillStyle = p.metal;
  for (const bx of [-11, 2, 13]) {
    ctx.beginPath();
    ctx.arc(bx, 4.5, 1.3, 0, TAU);
    ctx.fill();
  }

  // Half-submerged broken ship wheel arc sticking up on the left.
  ctx.strokeStyle = p.light;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(-5, 1, 9.5, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.strokeStyle = p.metal;
  ctx.lineWidth = 1.1;
  for (const ang of [Math.PI * 1.2, Math.PI * 1.5, Math.PI * 1.8]) {
    ctx.beginPath();
    ctx.moveTo(-5, 1);
    ctx.lineTo(-5 + Math.cos(ang) * 12.5, 1 + Math.sin(ang) * 12.5);
    ctx.stroke();
  }
  ctx.fillStyle = p.metal;
  ctx.beginPath();
  ctx.arc(-5, 1, 2.5, 0, TAU);
  ctx.fill();

  // Trailing frayed hemp rope / tattered sail ribbon drifting in the water.
  ctx.strokeStyle = '#d9c69e';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(10, 3);
  ctx.quadraticCurveTo(16, 8 + ropeSway * 0.5, 22, 6 + ropeSway);
  ctx.stroke();

  // Clinging moss or bioluminescent barnacles.
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.arc(7, 2, 2.6, Math.PI, TAU);
  ctx.arc(10.5, 2.8, 2.0, Math.PI, TAU);
  ctx.fill();
}

function drawCrystallineFragment(ctx, p, t) {
  const shimmer = 0.6 + 0.4 * Math.sin(t * 2.1);
  // Subtle refractive aura around the crystal cluster.
  const aura = ctx.createRadialGradient(0, -4, 2, 0, -2, 24);
  aura.addColorStop(0, p.facet + '42');
  aura.addColorStop(0.6, p.primary + '16');
  aura.addColorStop(1, p.primary + '00');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -2, 24, 0, TAU);
  ctx.fill();

  // Porous dark stone / crystal raft base at the waterline.
  ctx.fillStyle = p.dark;
  ctx.beginPath();
  ctx.ellipse(0, 6.5, 15, 4.2, 0, 0, TAU);
  ctx.fill();

  const drawSpire = (ox, oy, w, h, tilt, fillA, fillB) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(tilt);
    const g = ctx.createLinearGradient(-w, -h, w, 2);
    g.addColorStop(0, fillA);
    g.addColorStop(0.55, fillB);
    g.addColorStop(1, p.dark);
    ctx.fillStyle = g;
    ctx.strokeStyle = p.light + 'cc';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, -h * 0.34);
    ctx.lineTo(w * 0.72, 4);
    ctx.lineTo(-w * 0.72, 4);
    ctx.lineTo(-w, -h * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Internal bright facet ridge.
    ctx.fillStyle = p.light + '66';
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w * 0.25, -h * 0.3);
    ctx.lineTo(0, 3.5);
    ctx.lineTo(-w * 0.35, -h * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawSpire(-9, 5.5, 4.6, 13.5, -0.34, p.facet, p.primary);
  drawSpire(8.5, 5.5, 4.4, 12.5, 0.32, p.light, p.primary);
  drawSpire(-1, 5.5, 6.4, 21.5, -0.04, p.light, p.primary);
  drawSpire(4, 6, 3.4, 9.5, 0.16, p.facet, p.primary);

  // Two delicate orbiting starlight glints.
  ctx.fillStyle = p.accent;
  for (let i = 0; i < 2; i++) {
    const a = t * 1.1 + i * Math.PI;
    const sx = Math.cos(a) * 14, sy = -7 + Math.sin(a * 1.4) * 5;
    const sr = (i === 0 ? 2.5 : 1.7) * shimmer;
    ctx.globalAlpha = 0.45 + 0.45 * shimmer;
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr); ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35);
    ctx.lineTo(sx + sr, sy); ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35);
    ctx.lineTo(sx, sy + sr); ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35);
    ctx.lineTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawAncientRelic(ctx, p, variant, t) {
  const glint = 0.55 + 0.45 * Math.sin(t * 1.8);
  if (variant === 'amphora') {
    // Fluted gilded marble amphora / caldera crucible floating semi-buoyantly.
    const body = ctx.createLinearGradient(-10, -13, 10, 10);
    body.addColorStop(0, p.light);
    body.addColorStop(0.55, p.primary);
    body.addColorStop(1, p.dark);
    ctx.fillStyle = body;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(4, -14);
    ctx.lineTo(3.2, -9);
    ctx.bezierCurveTo(12, -6, 13, 6, 4.5, 11);
    ctx.lineTo(-4.5, 11);
    ctx.bezierCurveTo(-13, 6, -12, -6, -3.2, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin classical handles.
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 3.5, -11.5);
      ctx.bezierCurveTo(s * 11, -13, s * 12, -4, s * 7.5, -1.5);
      ctx.stroke();
    }
    // Engraved gold band & jewel inlay.
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-9.2, 0.5);
    ctx.quadraticCurveTo(0, 3, 9.2, 0.5);
    ctx.stroke();
    ctx.fillStyle = p.stone;
    ctx.beginPath();
    ctx.moveTo(0, -5.5); ctx.lineTo(3, -1.5); ctx.lineTo(0, 2.5); ctx.lineTo(-3, -1.5); ctx.closePath();
    ctx.fill();
    // Flared rim.
    ctx.fillStyle = p.accent;
    ctx.fillRect(-5.5, -15.5, 11, 2.2);
  } else {
    // Astrolabe / Chrono-Relic: gilded antique celestial ring with inlaid gem & ticking hand.
    const aura = ctx.createRadialGradient(0, -2, 2, 0, -2, 20);
    aura.addColorStop(0, p.stone + '38');
    aura.addColorStop(1, p.stone + '00');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -2, 20, 0, TAU);
    ctx.fill();

    // Outer engraved brass ring.
    const gold = ctx.createLinearGradient(-13, -13, 13, 13);
    gold.addColorStop(0, p.light);
    gold.addColorStop(0.55, p.primary);
    gold.addColorStop(1, p.dark);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(0, -1, 12.2, 0, TAU);
    ctx.stroke();

    // Inner filigree ellipse & degree ticks.
    ctx.strokeStyle = p.accent + 'cc';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(0, -1, 10.5, 4.6, -0.38, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * (TAU / 8);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 9.5, -1 + Math.sin(a) * 9.5);
      ctx.lineTo(Math.cos(a) * 11.4, -1 + Math.sin(a) * 11.4);
      ctx.stroke();
    }

    // Center moonstone / chrono core + gentle hand.
    ctx.fillStyle = p.stone;
    ctx.beginPath();
    ctx.arc(0, -1, 4.1, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = p.light;
    ctx.lineWidth = 0.85;
    ctx.stroke();

    if (variant === 'chrono') {
      const hand = Math.floor(t * 1.5) * 0.52;
      ctx.strokeStyle = p.light;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(Math.cos(hand - Math.PI / 2) * 8.2, -1 + Math.sin(hand - Math.PI / 2) * 8.2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.65 * glint;
      ctx.beginPath();
      ctx.arc(-1.1, -2.2, 1.3, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Top suspension crown loop.
    ctx.strokeStyle = p.light;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -15, 2.5, 0, TAU);
    ctx.stroke();
  }
}

export function drawFloatingFlotsam(ctx, item, cameraY = 0) {
  const meta = item.meta || REALM_FLOTSAM_CATALOG[1][0];
  const phys = FLOTSAM_PHYSICS[meta.kind] || FLOTSAM_PHYSICS.wooden_barrel;
  const p = meta.palette;
  const t = item.bobTimer || 0;
  const drawY = item.y - cameraY;
  const tilt = phys.baseTilt + Math.sin(t * 0.78) * phys.pitchAmp;
  const width = meta.kind === 'shipwreck_debris' ? 38 : 28;
  const waterGlow = meta.kind === 'radioactive_barrel' ? p.glow : meta.kind === 'crystalline_fragment' ? p.facet : meta.kind === 'ancient_relic' ? p.stone : null;

  drawWaterlineAndReflection(ctx, item.x, drawY, t, width, p.water, waterGlow);

  ctx.save();
  ctx.translate(item.x, drawY + phys.waterlineOffset * 0.4);
  ctx.rotate(tilt);

  if (meta.kind === 'wooden_barrel') drawWoodenBarrel(ctx, p, t);
  else if (meta.kind === 'radioactive_barrel') drawRadioactiveBarrel(ctx, p, t);
  else if (meta.kind === 'shipwreck_debris') drawShipwreckDebris(ctx, p, t);
  else if (meta.kind === 'crystalline_fragment') drawCrystallineFragment(ctx, p, t);
  else drawAncientRelic(ctx, p, meta.variant || 'amphora', t);

  ctx.restore();

  // Subtle surface waterline lap across the bottom edge so the object sits *in* the water.
  ctx.save();
  ctx.strokeStyle = p.water + '88';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(item.x - width * 0.56, drawY + 9.5);
  ctx.quadraticCurveTo(item.x, drawY + 11.2 + Math.sin(t * 1.4) * 1.0, item.x + width * 0.56, drawY + 9.5);
  ctx.stroke();
  ctx.restore();
}
