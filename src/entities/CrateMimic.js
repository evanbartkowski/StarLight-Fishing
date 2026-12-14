// CrateMimic.js — 4-tier crate & chest mimic disguises, subtle tells, and ambush beast art.
// Spawn rate: ~1 in 10 crates. Never applied to common fish. No bright red warning glow.

export const MIMIC_SPAWN_CHANCE = 0.10;

const CHEST_MIMIC_IDS = new Set([
  'crate_gold',
  'pirate_chest',
  'crate_atlantis',
  'royal_relic',
  'realm_4_cache',
]);

const CREATURE_MIMIC_FORMS = ['flounder', 'jelly', 'crab'];

export function isChestMimicEligible(itemConfig) {
  if (!itemConfig) return false;
  if (CHEST_MIMIC_IDS.has(itemConfig.id)) return true;
  if (itemConfig.crateRank === 3 || itemConfig.crateRank === 7) return true;
  if (itemConfig.zone === 4 && (itemConfig.isCrate || itemConfig.category === 'crate')) return true;
  return false;
}

export function isCrateOrChestItem(itemConfig) {
  if (!itemConfig || itemConfig.species || itemConfig.shape) return false;
  return Boolean(
    itemConfig.isCrate
    || itemConfig.category === 'crate'
    || itemConfig.id === 'pirate_chest'
    || itemConfig.id === 'royal_relic'
  );
}

/**
 * Rolls whether a spawned crate/chest is a mimic and chooses its disguise tier
 * in rarity order: crate (usual) > chest (pirate/Atlantis only) > creature > void (almost never).
 */
export function rollCrateMimic(itemConfig, rng = Math.random) {
  if (!isCrateOrChestItem(itemConfig)) return null;
  if (itemConfig.isMimic === false) return null;

  const forced = itemConfig.isMimic === true || Boolean(itemConfig.mimicKind);
  if (!forced && rng() >= MIMIC_SPAWN_CHANCE) return null;

  let kind = itemConfig.mimicKind || null;
  if (!kind) {
    const tierRoll = rng();
    if (tierRoll < 0.02) {
      kind = 'void';
    } else if (tierRoll < 0.12) {
      kind = 'creature';
    } else if (tierRoll < 0.32 && isChestMimicEligible(itemConfig)) {
      kind = 'chest';
    } else {
      kind = 'crate';
    }
  } else if (kind === 'chest' && !isChestMimicEligible(itemConfig) && !itemConfig.forceChestMimic) {
    kind = 'crate';
  }

  let creatureForm = null;
  let tell = 'late_glint';
  if (kind === 'void') {
    tell = 'mismatched_shadow';
  } else if (kind === 'creature') {
    creatureForm = itemConfig.mimicCreatureForm
      || CREATURE_MIMIC_FORMS[Math.floor(rng() * CREATURE_MIMIC_FORMS.length) % CREATURE_MIMIC_FORMS.length];
    tell = 'uncanny_geometry';
  } else if (kind === 'chest') {
    tell = 'blink_lock';
  } else {
    tell = itemConfig.mimicTell || (rng() < 0.5 ? 'late_glint' : 'offset_rivet');
  }

  return { kind, creatureForm, tell };
}

/**
 * Draws the subtle uncanny-geometry disguise for creature mimics:
 * - flounder that is too square
 * - jelly whose bell has sharp corners
 * - crab whose shell is a latched box lid
 */
export function drawCreatureMimicDisguise(ctx, form, radius = 22, time = 0) {
  const s = (radius / 22);
  const reduced = Boolean(globalThis.__starlightSettings?.reducedMotion);
  const t = reduced ? 0 : time;
  ctx.save();
  try {
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (form === 'flounder') {
      // A flounder that is suspiciously square — boxy flatfish body with right-angled corners & faint plank seam
      const wag = Math.sin(t * 2.2) * 2.2;
      // Boxy tail fin
      ctx.fillStyle = '#8b7355';
      ctx.strokeStyle = '#3f3122';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-21, -7);
      ctx.lineTo(-31, -11 + wag);
      ctx.lineTo(-31, 11 + wag);
      ctx.lineTo(-21, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Too-square flatfish torso with crisp 90-degree corners
      const bodyGrad = ctx.createLinearGradient(0, -14, 0, 14);
      bodyGrad.addColorStop(0, '#a68b67');
      bodyGrad.addColorStop(0.55, '#8c7250');
      bodyGrad.addColorStop(1, '#5e4b34');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-21, -14);
      ctx.lineTo(19, -14);
      ctx.lineTo(24, -4);
      ctx.lineTo(24, 4);
      ctx.lineTo(19, 14);
      ctx.lineTo(-21, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle straight seam & tiny plank-like speckle rows
      ctx.strokeStyle = 'rgba(56, 40, 24, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-19, -4); ctx.lineTo(18, -4);
      ctx.moveTo(-19, 5); ctx.lineTo(18, 5);
      ctx.stroke();

      // Both flounder eyes perched near the squared front corner
      for (const ey of [-6.5, 2.5]) {
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath(); ctx.arc(14, ey, 3.1, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3f3122'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(14.8, ey, 1.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (form === 'jelly') {
      // A jellyfish whose bell has crisp angular corners instead of a smooth dome
      const pulse = Math.sin(t * 2.4) * 1.6;
      // Trailing tentacles beneath the flat bottom rim
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.72)';
      ctx.lineWidth = 1.6;
      for (let i = -3; i <= 3; i++) {
        const bx = i * 5.2;
        ctx.beginPath();
        ctx.moveTo(bx, 6);
        ctx.quadraticCurveTo(bx + Math.sin(t * 2 + i) * 3, 15, bx - Math.sin(t * 2 + i) * 2.5, 24 + (i % 2 ? 3 : 0));
        ctx.stroke();
      }

      // Cornered hexagonal/trapezoid translucent bell
      const bellGrad = ctx.createLinearGradient(0, -18, 0, 7);
      bellGrad.addColorStop(0, 'rgba(186, 230, 253, 0.85)');
      bellGrad.addColorStop(0.55, 'rgba(96, 165, 250, 0.68)');
      bellGrad.addColorStop(1, 'rgba(56, 189, 248, 0.52)');
      ctx.fillStyle = bellGrad;
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-19, 6 + pulse * 0.4);
      ctx.lineTo(-19, -9);
      ctx.lineTo(-10, -18);
      ctx.lineTo(10, -18);
      ctx.lineTo(19, -9);
      ctx.lineTo(19, 6 + pulse * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle straight corner rib creases inside the bell
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-10, -18); ctx.lineTo(-10, 5);
      ctx.moveTo(10, -18); ctx.lineTo(10, 5);
      ctx.stroke();
    } else {
      // A crab whose shell is unmistakably a latched wooden/iron box lid
      const scurry = Math.sin(t * 3.0) * 1.5;
      // Crab legs
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = 2.4;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const ly = -2 + i * 5;
          ctx.beginPath();
          ctx.moveTo(side * 16, ly);
          ctx.lineTo(side * 24, ly + 4 + (i % 2 ? scurry : -scurry));
          ctx.lineTo(side * 27, ly + 10);
          ctx.stroke();
        }
        // Small tucked pincers
        ctx.fillStyle = '#c2410c';
        ctx.beginPath();
        ctx.ellipse(side * 20, -11, 5.5, 3.8, side * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Lid-shell carapace: rectangular beveled crate lid with metal corner straps & tiny brass keyhole
      ctx.fillStyle = '#7c3f21';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.rect(-19, -12, 38, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-19, -12, 5, 22);
      ctx.fillRect(14, -12, 5, 22);
      // Tiny brass latch at front edge of shell
      ctx.fillStyle = '#e5b459';
      ctx.fillRect(-3.5, 4, 7, 7);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-1, 6.5, 2, 3);
      // Eye stalks peeking from under the lid rim
      for (const ex of [-7, 7]) {
        ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(ex, -12); ctx.lineTo(ex, -17); ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(ex, -17.5, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex + 0.6, -18.1, 0.7, 0, Math.PI * 2); ctx.fill();
      }
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Draws the revealed giant ambush mimic predator (zero shadowBlur).
 */
export function drawRevealedMimicBeast(ctx, treasure, radius = 24, time = 0) {
  const kind = treasure.mimicKind || 'crate';
  const morph = Math.max(0, Math.min(1, treasure.mimicMorph ?? 1));
  const reduced = Boolean(globalThis.__starlightSettings?.reducedMotion);
  const t = reduced ? 0 : time;
  const chomp = 0.5 + 0.5 * Math.sin(t * 14);
  const scale = (radius / 22) * (1.05 + morph * (kind === 'chest' || kind === 'creature' ? 0.72 : 0.58));

  ctx.save();
  try {
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (kind === 'void') {
      // Something that does not finish transforming: fractured drifting crate faces, asymmetric incomplete limbs & flickering eyes
      const jitter = reduced ? 0 : Math.sin(t * 23) * 1.8;
      // Shifting dark void core
      ctx.fillStyle = '#0c041a';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-26, -14 + jitter);
      ctx.lineTo(-4, -28);
      ctx.lineTo(27, -11 - jitter);
      ctx.lineTo(18, 24);
      ctx.lineTo(-14, 21 + jitter);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Half-unfolded splintered crate planes that refuse to settle into one anatomy
      const panels = [
        [-28, -22, 20, 14, -0.35 + Math.sin(t * 5) * 0.14],
        [10, -24, 22, 13, 0.42 - Math.cos(t * 6) * 0.12],
        [-24, 9, 24, 14, 0.24 + Math.sin(t * 4.5) * 0.1],
      ];
      for (const [px, py, pw, ph, rot] of panels) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.fillStyle = '#24113d';
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 1.2;
        ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
        ctx.strokeRect(-pw * 0.5, -ph * 0.5, pw, ph);
        ctx.restore();
      }

      // Incomplete reaching tendrils/ribs flickering mid-morph
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.1;
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2 + t * 0.7;
        const reach = 24 + (i % 2 ? 12 : 6) * morph;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 8, Math.sin(ang) * 8);
        ctx.quadraticCurveTo(Math.cos(ang + 0.4) * reach * 0.65, Math.sin(ang - 0.3) * reach * 0.75, Math.cos(ang) * reach, Math.sin(ang) * reach);
        ctx.stroke();
      }

      // Asymmetric half-formed eyes & staggered jaw teeth inside the rift
      ctx.fillStyle = '#f0abfc';
      for (const [ex, ey, er] of [[-7, -6, 3.2], [9, -2, 2.1], [-1, 8, 2.6]]) {
        ctx.beginPath(); ctx.arc(ex + jitter * 0.3, ey, er, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#090214';
        ctx.beginPath(); ctx.ellipse(ex + jitter * 0.3, ey, er * 0.35, er * 0.85, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f0abfc';
      }
      ctx.fillStyle = '#f8fafc';
      for (let i = -2; i <= 2; i++) {
        const tx = i * 7;
        ctx.beginPath();
        ctx.moveTo(tx - 2, -2); ctx.lineTo(tx + 1, 6 + (i % 2) * 3); ctx.lineTo(tx + 3, -2); ctx.closePath(); ctx.fill();
      }
    } else if (kind === 'creature') {
      const form = treasure.mimicCreatureForm || 'crab';
      if (form === 'flounder') {
        // Giant predator flatfish: massive wide hinged jaws & flaring fins
        const flap = Math.sin(t * 7) * 4;
        ctx.fillStyle = '#6e583d';
        ctx.strokeStyle = '#291e12';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-34, 0);
        ctx.quadraticCurveTo(-18, -26 - flap * 0.4, 18, -18);
        ctx.lineTo(30, -8 - chomp * 6);
        ctx.lineTo(12, 0);
        ctx.lineTo(30, 10 + chomp * 6);
        ctx.lineTo(18, 19);
        ctx.quadraticCurveTo(-18, 26 + flap * 0.4, -34, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Gaping maw & curved fangs
        ctx.fillStyle = '#2a0910';
        ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(29, -8 - chomp * 6); ctx.lineTo(29, 10 + chomp * 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fef9c3';
        for (let i = 0; i < 4; i++) {
          const tx = 14 + i * 4;
          ctx.beginPath(); ctx.moveTo(tx, -4 - i * 1.1); ctx.lineTo(tx + 2, 2); ctx.lineTo(tx + 3.5, -4 - i * 1.1); ctx.fill();
          ctx.beginPath(); ctx.moveTo(tx, 5 + i * 1.1); ctx.lineTo(tx + 2, 0); ctx.lineTo(tx + 3.5, 5 + i * 1.1); ctx.fill();
        }
        for (const ey of [-9, -2]) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(6, ey, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(7, ey, 1.5, 0, Math.PI * 2); ctx.fill();
        }
      } else if (form === 'jelly') {
        // Giant angular predator jellyfish with surging tentacles
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.8;
        for (let i = -3; i <= 3; i++) {
          const bx = i * 6.5;
          ctx.beginPath();
          ctx.moveTo(bx, 6);
          ctx.bezierCurveTo(bx + Math.sin(t * 7 + i) * 7, 16, bx - Math.cos(t * 6 + i) * 8, 25, bx + Math.sin(t * 8 + i) * 6, 34);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-26, 8); ctx.lineTo(-26, -12); ctx.lineTo(-14, -24); ctx.lineTo(14, -24); ctx.lineTo(26, -12); ctx.lineTo(26, 8); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Glowing jagged core mouth beneath the bell
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(-16, -2, 32, 10 + chomp * 4);
        ctx.fillStyle = '#e0f2fe';
        for (let tx = -12; tx <= 12; tx += 6) {
          ctx.beginPath(); ctx.moveTo(tx - 2, -2); ctx.lineTo(tx, 6); ctx.lineTo(tx + 2, -2); ctx.fill();
        }
      } else {
        // Giant lid-shell crab predator with colossal pincers & snapping carapace jaw
        ctx.strokeStyle = '#9a3412';
        ctx.lineWidth = 3.2;
        for (const side of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            const ly = -2 + i * 6;
            ctx.beginPath(); ctx.moveTo(side * 20, ly); ctx.lineTo(side * 33, ly + 7); ctx.lineTo(side * 36, ly + 16); ctx.stroke();
          }
          // Giant raised snapping pincers
          ctx.fillStyle = '#dc2626';
          ctx.strokeStyle = '#450a0a';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(side * 18, -10);
          ctx.quadraticCurveTo(side * 34, -26 - chomp * 4, side * 38, -12);
          ctx.lineTo(side * 27, -12);
          ctx.lineTo(side * 35, -3 + chomp * 3);
          ctx.quadraticCurveTo(side * 24, 0, side * 16, -6);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#7c3f21';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.fillRect(-24, -18, 48, 28);
        ctx.strokeRect(-24, -18, 48, 28);
        ctx.fillStyle = '#3b0712';
        ctx.fillRect(-20, -2, 40, 10 + chomp * 4);
        ctx.fillStyle = '#fef9c3';
        for (let tx = -16; tx <= 16; tx += 8) {
          ctx.beginPath(); ctx.moveTo(tx - 2.5, -2); ctx.lineTo(tx, 6); ctx.lineTo(tx + 2.5, -2); ctx.fill();
        }
      }
    } else if (kind === 'chest') {
      // Larger iron maw: heavy riveted iron/gold jaws, snapping hinges & double fangs
      const gap = 8 + chomp * 9;
      // Dark cavernous throat
      ctx.fillStyle = '#1f0710';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 12 + gap * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      // Upper heavy arched iron-gold jaw
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-29, -4 - gap * 0.45);
      ctx.bezierCurveTo(-28, -32 - gap * 0.45, 28, -32 - gap * 0.45, 29, -4 - gap * 0.45);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Lower riveted iron jaw
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-28, 4 + gap * 0.4, 56, 15);
      ctx.strokeRect(-28, 4 + gap * 0.4, 56, 15);
      // Iron band ribs along jaws
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(-20, -22 - gap * 0.45, 5, 18);
      ctx.fillRect(15, -22 - gap * 0.45, 5, 18);
      // Double iron fangs
      ctx.fillStyle = '#f8fafc';
      for (let tx = -22; tx <= 22; tx += 7.5) {
        ctx.beginPath();
        ctx.moveTo(tx - 3, -4 - gap * 0.45); ctx.lineTo(tx, 5 - gap * 0.1); ctx.lineTo(tx + 3, -4 - gap * 0.45); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx - 2.6, 5 + gap * 0.4); ctx.lineTo(tx, -2 + gap * 0.1); ctx.lineTo(tx + 2.6, 5 + gap * 0.4); ctx.closePath(); ctx.fill();
      }
      // Blinking predator eyes under the brow band
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(-9, -15 - gap * 0.45, 3.3, 0, Math.PI * 2); ctx.arc(9, -15 - gap * 0.45, 3.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.ellipse(-9, -15 - gap * 0.45, 1.1, 2.8, 0, 0, Math.PI * 2); ctx.ellipse(9, -15 - gap * 0.45, 1.1, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      // Usual loot-crate mimic: lid hinged open the WRONG WAY into a giant crate-beast with plank jaws & iron bands for ribs!
      const gap = 9 + chomp * 8;
      // Curving iron bands splayed outward like skeletal ribs
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3.2;
      for (let i = -2; i <= 2; i++) {
        const rx = i * 9;
        ctx.beginPath();
        ctx.moveTo(rx, -14 - gap * 0.35);
        ctx.quadraticCurveTo(rx * 1.45, 0, rx, 15 + gap * 0.35);
        ctx.stroke();
      }
      // Dark gullet behind the iron rib cage
      ctx.fillStyle = '#240812';
      ctx.fillRect(-24, -10 - gap * 0.35, 48, 20 + gap * 0.7);
      // Upper plank jaw (hinged backward/wrong-way at a stark jagged angle)
      ctx.save();
      ctx.translate(-24, -9 - gap * 0.35);
      ctx.rotate(-0.22 - chomp * 0.14);
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      ctx.fillRect(0, -10, 52, 11);
      ctx.strokeRect(0, -10, 52, 11);
      // Splintered plank teeth hanging from upper lid
      ctx.fillStyle = '#fde68a';
      for (let tx = 6; tx <= 46; tx += 8) {
        ctx.beginPath(); ctx.moveTo(tx - 3, 1); ctx.lineTo(tx, 10); ctx.lineTo(tx + 3, 1); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Lower plank jaw hinged downward
      ctx.save();
      ctx.translate(-24, 9 + gap * 0.35);
      ctx.rotate(0.18 + chomp * 0.14);
      ctx.fillStyle = '#6b2f0e';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      ctx.fillRect(0, 0, 52, 11);
      ctx.strokeRect(0, 0, 52, 11);
      ctx.fillStyle = '#fef3c7';
      for (let tx = 8; tx <= 46; tx += 8) {
        ctx.beginPath(); ctx.moveTo(tx - 2.8, 0); ctx.lineTo(tx, -9); ctx.lineTo(tx + 2.8, 0); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Hungry amber eyes tucked inside the shadowed crate mouth
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(-8, -3, 2.8, 0, Math.PI * 2); ctx.arc(8, -3, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(-7.6, -3, 1.2, 0, Math.PI * 2); ctx.arc(8.4, -3, 1.2, 0, Math.PI * 2); ctx.fill();
    }
  } finally {
    ctx.restore();
  }
}
