import { drawChest } from '../rendering/ChestArtwork.js';
import { RARITY_CONFIG } from '../data/FishData.js';
import { getRandomBottleMessage } from '../data/DriftMessages.js';
import { withCanvasState } from '../rendering/CanvasState.js';
import { positionLineAttachment } from './LineAttachment.js';
import { drawTreasureArtwork } from '../rendering/TreasureArtwork.js';
import { rollCrateMimic, drawCreatureMimicDisguise, drawRevealedMimicBeast } from './CrateMimic.js';

function drawRealmArtifact(ctx, item, time) {
  const name = (item.name || '').toLowerCase();
  const gold = '#f0c66d', edge = item.glow || '#fff1b8';
  ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.strokeStyle = edge; ctx.fillStyle = item.color || '#38bdf8';
  if (/crown|tiara|diadem|coronet/.test(name)) {
    ctx.beginPath(); ctx.moveTo(-20, 10); ctx.lineTo(-17, -11); ctx.lineTo(-6, 0); ctx.lineTo(0, -19); ctx.lineTo(7, 0); ctx.lineTo(18, -12); ctx.lineTo(21, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gold; ctx.fillRect(-19, 10, 39, 5);
    for (const x of [-16, 0, 16]) { ctx.fillStyle = edge; ctx.beginPath(); ctx.arc(x, x ? -8 : -14, 2.8, 0, Math.PI * 2); ctx.fill(); }
  } else if (/compass|orrery|clock|hourglass|sun disk/.test(name)) {
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
    ctx.fillStyle = '#fff4cc'; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(4, 3); ctx.lineTo(0, 1); ctx.lineTo(-4, 3); ctx.closePath(); ctx.fill();
  } else if (/chalice|goblet|crucible|music box/.test(name)) {
    ctx.beginPath(); ctx.moveTo(-16, -13); ctx.lineTo(16, -13); ctx.quadraticCurveTo(13, 3, 5, 5); ctx.lineTo(4, 13); ctx.lineTo(12, 15); ctx.lineTo(12, 19); ctx.lineTo(-12, 19); ctx.lineTo(-12, 15); ctx.lineTo(-4, 13); ctx.lineTo(-5, 5); ctx.quadraticCurveTo(-13, 3, -16, -13); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = gold; ctx.beginPath(); ctx.moveTo(-13, -8); ctx.quadraticCurveTo(0, -3, 13, -8); ctx.stroke();
  } else if (/key|scepter|staff|harp/.test(name)) {
    ctx.strokeStyle = gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-13, 15); ctx.lineTo(11, -10); ctx.stroke();
    ctx.fillStyle = item.color || '#38bdf8'; ctx.beginPath(); ctx.arc(13, -13, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(5, -3); ctx.lineTo(13, 3); ctx.lineTo(9, 7); ctx.stroke();
  } else if (/fossil|tooth|skull|trilobite|fern/.test(name)) {
    ctx.fillStyle = '#ded2ae'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(16, -7, 14, 7); ctx.lineTo(6, 18); ctx.lineTo(-6, 18); ctx.lineTo(-14, 7); ctx.quadraticCurveTo(-16, -7, 0, -20); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8c8068'; ctx.lineWidth = 1.3;
    for (let rib = -8; rib <= 8; rib += 4) { ctx.beginPath(); ctx.moveTo(-10, rib); ctx.lineTo(10, rib); ctx.stroke(); }
  } else if (/bottle|message/.test(name)) {
    // Elegant vintage glass bottle with cork and rolled parchment inside
    ctx.fillStyle = item.color || '#34d399';
    ctx.globalAlpha *= 0.82;
    ctx.beginPath();
    ctx.ellipse(0, 3, 8, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bottle neck & lip
    ctx.fillRect(-3, -16, 6, 8);
    ctx.strokeRect(-3, -16, 6, 8);

    // Cork stopper
    ctx.fillStyle = '#b45309';
    ctx.globalAlpha = 1.0;
    ctx.fillRect(-3.5, -20, 7, 5);

    // Rolled parchment scroll inside
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(0, 3, 3.5, 9, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Red wax ribbon seal on scroll
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-2, 1, 4, 3);

    // Glass shine highlight
    ctx.strokeStyle = '#ffffffbb';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(3, 3, 9, -Math.PI * 0.45, 0.05);
    ctx.stroke();
  } else if (/fire opal|opal cluster/.test(name)) {
    // Fire Opal Cluster: Dark basalt geode matrix encrusted with glowing, iridescent fiery opal crystal facets
    ctx.save();
    // Dark volcanic matrix rock base
    ctx.fillStyle = '#1c1917';
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-18, 12);
    ctx.lineTo(-21, -2);
    ctx.lineTo(-12, -14);
    ctx.lineTo(4, -18);
    ctx.lineTo(19, -8);
    ctx.lineTo(22, 10);
    ctx.lineTo(6, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hot magma vein fissures running through the rock
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-16, 5); ctx.lineTo(-4, 2); ctx.lineTo(12, 8);
    ctx.moveTo(-2, -12); ctx.lineTo(5, -2);
    ctx.stroke();

    // Cluster of 4 faceted Fire Opal gem crystals
    const crystals = [
      { x: -7, y: -4, r: 10, rot: -0.2 },
      { x: 7, y: -5, r: 11, rot: 0.3 },
      { x: 0, y: 5, r: 9, rot: 0.1 },
      { x: -11, y: 7, r: 7, rot: -0.4 },
    ];

    for (let c = 0; c < crystals.length; c++) {
      const cr = crystals[c];
      ctx.save();
      ctx.translate(cr.x, cr.y);
      ctx.rotate(cr.rot);

      // Searing fire opal gem gradient (translucent orange, fiery scarlet, incandescent amber)
      const opGrad = ctx.createRadialGradient(-cr.r * 0.3, -cr.r * 0.3, 0, 0, 0, cr.r);
      opGrad.addColorStop(0, '#fef08a');
      opGrad.addColorStop(0.35, '#fb923c');
      opGrad.addColorStop(0.7, '#ef4444');
      opGrad.addColorStop(1, '#991b1b');
      ctx.fillStyle = opGrad;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.2;

      // Faceted prismatic crystal shape
      ctx.beginPath();
      ctx.moveTo(0, -cr.r);
      ctx.lineTo(cr.r * 0.85, -cr.r * 0.3);
      ctx.lineTo(cr.r * 0.6, cr.r * 0.9);
      ctx.lineTo(-cr.r * 0.6, cr.r * 0.9);
      ctx.lineTo(-cr.r * 0.85, -cr.r * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Iridescent flash facet (green/gold/cyan shimmering play-of-color in natural fire opals)
      const flashPulse = 0.5 + 0.5 * Math.sin(time * 3 + c);
      ctx.fillStyle = c % 2 === 0 ? `rgba(52, 211, 153, ${0.35 * flashPulse})` : `rgba(250, 204, 21, ${0.45 * flashPulse})`;
      ctx.beginPath();
      ctx.moveTo(0, -cr.r * 0.7);
      ctx.lineTo(cr.r * 0.5, -cr.r * 0.1);
      ctx.lineTo(0, cr.r * 0.5);
      ctx.lineTo(-cr.r * 0.4, -cr.r * 0.1);
      ctx.closePath();
      ctx.fill();

      // Sharp glassy surface glint
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-cr.r * 0.25, -cr.r * 0.4, 1.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();
  } else if (/pearl|heart|amber|opal|prism|tear|shard|crystal|gem/.test(name)) {
    ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(17, -8); ctx.lineTo(12, 11); ctx.lineTo(0, 20); ctx.lineTo(-13, 9); ctx.lineTo(-17, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff77'; ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(6, -7); ctx.lineTo(0, 10); ctx.lineTo(-9, -7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, 17); ctx.moveTo(-13, 9); ctx.lineTo(15, -8); ctx.stroke();
  } else {
    ctx.fillStyle = '#684323'; ctx.beginPath(); ctx.roundRect(-18, -12, 36, 27, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gold; ctx.fillRect(-18, -11, 36, 5); ctx.fillRect(-18, 9, 36, 4); ctx.fillRect(-3, -5, 6, 12);
    ctx.fillStyle = edge; ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = edge; ctx.globalAlpha *= .75 + Math.sin(time * 1.3) * .15;
  ctx.beginPath(); ctx.arc(0, -25, 2, 0, Math.PI * 2); ctx.fill();
}

export class Treasure {
  constructor(itemConfig, x, y) {
    this.isTreasure = true;
    this.category = itemConfig.category || 'treasure';
    this.isCrate = !!itemConfig.isCrate || itemConfig.category === 'crate';
    this.isBottle = !!itemConfig.isBottle || itemConfig.id === 'bottle';
    this.crateRank = itemConfig.crateRank || 1;
    this.itemConfig = itemConfig;
    this.zone = itemConfig.zone;
    this.rewardMultiplier = itemConfig.rewardMultiplier || 1;
    this.id = itemConfig.id;
    this.name = itemConfig.name;
    this.rarity = itemConfig.rarity;
    this.rarityColor = RARITY_CONFIG[itemConfig.rarity]?.color || '#ffffff';
    this.rarityGlow = RARITY_CONFIG[itemConfig.rarity]?.glow || '#fde68a';
    this.value = this.isBottle ? 0 : itemConfig.value;
    this.bottleMessage = this.isBottle ? (itemConfig.bottleMessage || getRandomBottleMessage()) : null;
    this.lore = itemConfig.lore;

    this.x = x;
    this.y = y;
    this.baseY = y;
    this.worldScale = itemConfig.worldScale || 1;
    this.radius = (itemConfig.radius || 18) * this.worldScale;
    this.state = 'IDLE'; // 'IDLE' | 'HOOKED' | 'MIMIC_ATTACK'
    this.hook = null;
    this.timer = Math.random() * Math.PI * 2;
    // 4-tier Crate & Chest Mimic roll (~10% of crates; never common fish)
    let mimicSeed = (((this.timer * 683565275) ^ (Math.round(x * 13) * 73856093) ^ (Math.round(y * 17) * 19349663)) >>> 0) || 1;
    const mimicRng = () => {
      mimicSeed = (mimicSeed + 0x6d2b79f5) >>> 0;
      let t = Math.imul(mimicSeed ^ (mimicSeed >>> 15), 1 | mimicSeed);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const mimicRoll = rollCrateMimic(itemConfig, mimicRng);
    this.isMimic = Boolean(mimicRoll);
    this.mimicKind = mimicRoll?.kind || null; // 'crate' | 'chest' | 'creature' | 'void'
    this.mimicCreatureForm = mimicRoll?.creatureForm || null; // 'flounder' | 'jelly' | 'crab'
    this.mimicTell = mimicRoll?.tell || null;
    this.mimicRevealed = false;
    this.mimicBitten = false;
    this.mimicState = this.isMimic ? 'DISGUISED' : null; // 'DISGUISED' | 'TRANSFORMING' | 'LUNGING' | 'RETREATING' | 'GONE'
    this.mimicPhaseTimer = 0;
    this.mimicMorph = 0;
    this.mimicAlpha = 1;
    this.mimicVx = 0;
    this.mimicVy = 0;
  }

  triggerMimicAmbush(hook, particles, soundManager, save) {
    if (!this.isMimic || this.mimicRevealed) return false;
    this.mimicRevealed = true;
    this.state = 'MIMIC_ATTACK';
    this.hook = null;
    this.mimicState = 'TRANSFORMING';
    this.mimicPhaseTimer = 0.26;
    this.mimicMorph = 0.15;
    soundManager?.playHazard?.();
    save?.recordEasterEgg?.('chest_mimic');
    particles?.addTrauma?.(0.32);
    particles?.emitBubbles?.(this.x, this.y, 14, 18);
    particles?.emitSparkles?.(this.x, this.y, 12, this.mimicKind === 'void' ? '#c084fc' : '#f59e0b');
    const warnText = this.mimicKind === 'void'
      ? 'VOID MIMIC!'
      : this.mimicKind === 'chest'
      ? 'IRON MAW MIMIC!'
      : this.mimicKind === 'creature'
      ? 'DISGUISED MIMIC!'
      : 'CRATE MIMIC!';
    particles?.addFloatingText?.(warnText, this.x, this.y - 28, '#fbbf24', 18);
    return true;
  }

  update(dt, worldWidth, hook, particles = null, soundManager = null) {
    const deltaSec = dt / 1000;
    const bobOffset = this.y - (this.baseY + Math.sin(this.timer) * 6);
    this.timer += 2.5 * deltaSec;

    if (this.state === 'MIMIC_ATTACK') {
      this.mimicPhaseTimer = Math.max(0, this.mimicPhaseTimer - deltaSec);
      if (this.mimicState === 'TRANSFORMING') {
        this.mimicMorph = Math.min(1, 1 - this.mimicPhaseTimer / 0.26);
        if (this.mimicPhaseTimer <= 0) {
          this.mimicState = 'LUNGING';
          this.mimicPhaseTimer = 0.56;
          this.mimicMorph = 1;
          const dx = (hook?.x ?? this.x) - this.x;
          const dy = (hook?.y ?? this.y) - this.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const lungeSpeed = this.mimicKind === 'void' ? 370 : this.mimicKind === 'chest' ? 340 : 320;
          this.mimicVx = (dx / dist) * lungeSpeed;
          this.mimicVy = (dy / dist) * lungeSpeed;
        }
      } else if (this.mimicState === 'LUNGING') {
        if (hook && !this.mimicBitten) {
          const dx = hook.x - this.x;
          const dy = hook.y - this.y;
          const dist = Math.max(1, Math.hypot(dx, dy));
          this.mimicVx += ((dx / dist) * 320 - this.mimicVx) * Math.min(1, deltaSec * 2.4);
          this.mimicVy += ((dy / dist) * 320 - this.mimicVy) * Math.min(1, deltaSec * 2.4);
        }
        this.x += this.mimicVx * deltaSec;
        this.y += this.mimicVy * deltaSec;

        const strikeRadius = this.radius * (this.mimicKind === 'chest' || this.mimicKind === 'creature' ? 1.55 : 1.4) + 14;
        if (hook && !this.mimicBitten && !(hook.hazardCooldown > 0) && ['DESCENDING', 'REELING'].includes(hook.state)) {
          const dist = Math.hypot(hook.x - this.x, hook.y - this.y);
          if (dist < strikeRadius) {
            const shieldCost = (this.mimicKind === 'void' || this.mimicKind === 'chest') ? 2 : 1;
            const hitTaken = hook.takeHazardHit?.({
              id: `mimic_${this.mimicKind || 'crate'}`,
              name: 'Mimic',
              shieldCost,
              damage: 2,
              knockback: 145,
              zone: this.zone || 1,
              piercesCooldown: false,
            }, particles);
            if (hitTaken !== false) {
              this.mimicBitten = true;
              soundManager?.playHazardShock?.();
              particles?.addTrauma?.(0.42);
              particles?.emitSparkles?.(this.x, this.y, 16, '#fb923c');
              particles?.addFloatingText?.('CHOMP! MIMIC BITE!', this.x, this.y - 30, '#fb7185', 19);
              this.mimicState = 'RETREATING';
              this.mimicPhaseTimer = 0.78;
              this.mimicVx = -this.mimicVx * 0.45;
              this.mimicVy = Math.abs(this.mimicVy) * 0.35 + 85;
            }
          }
        }
        if (this.mimicPhaseTimer <= 0 && this.mimicState === 'LUNGING') {
          this.mimicState = 'RETREATING';
          this.mimicPhaseTimer = 0.78;
          this.mimicVx *= 0.4;
          this.mimicVy = 95;
        }
      } else if (this.mimicState === 'RETREATING') {
        this.x += this.mimicVx * deltaSec;
        this.y += this.mimicVy * deltaSec;
        this.mimicAlpha = Math.max(0, this.mimicPhaseTimer / 0.78);
        if (this.mimicPhaseTimer <= 0) {
          this.mimicState = 'GONE';
          this.mimicAlpha = 0;
        }
      }
      return;
    }

    if (this.state === 'IDLE') {
      this.y = this.baseY + Math.sin(this.timer) * 6 + bobOffset;
    } else if (this.state === 'HOOKED') {
      positionLineAttachment(this);
    }
  }

  hookTo(hook, slotIndex) {
    this.state = 'HOOKED';
    this.hook = hook;
    this.hookIndex = slotIndex;
    positionLineAttachment(this);
  }

  render(ctx, cameraY = 0) {
    if (this.state === 'HOOKED') positionLineAttachment(this);
    if (!Number.isFinite(this.x) || !Number.isFinite(this.y)) return;
    return withCanvasState(ctx, () => this.renderArtifact(ctx, Number.isFinite(cameraY) ? cameraY : 0));
  }

  renderArtifact(ctx, cameraY) {
    if (this.mimicState === 'GONE' || this.mimicAlpha <= 0.01) return;
    const drawY = this.y - cameraY;

    ctx.save();
    try {
    ctx.translate(this.x, drawY);
    if (this.mimicAlpha < 1) ctx.globalAlpha *= this.mimicAlpha;

    // Glowing aura (translucent halo avoids expensive shadowBlur; never mark mimics with a red warning glow)
    ctx.save();
    try {
    if (!(this.isMimic && this.mimicKind === 'creature' && !this.mimicRevealed)) {
      ctx.save();
      ctx.fillStyle = this.rarityGlow;
      ctx.globalAlpha *= (this.isMimic && this.mimicRevealed ? 0.10 : 0.18);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (this.isMimic && this.mimicRevealed) {
      drawRevealedMimicBeast(ctx, this, this.radius, this.timer);
    } else if (this.isMimic && this.mimicKind === 'creature') {
      drawCreatureMimicDisguise(ctx, this.mimicCreatureForm, this.radius, this.timer);
    } else if (this.isCrate || this.category === 'crate' || this.id === 'pirate_chest' || this.id === 'royal_relic') {
      drawChest(ctx, this.itemConfig, this.radius, this.timer, false, {
        inWater: true,
        hooked: this.state === 'HOOKED',
        tell: this.isMimic ? this.mimicTell : null,
      });
    } else if (drawTreasureArtwork(ctx, this.itemConfig, this.state === 'HOOKED' ? 1 : this.worldScale)) {
      // Shared original art also appears in the tackle box and specimen view.
    } else if (this.itemConfig.realmStyle) {
      drawRealmArtifact(ctx, this.itemConfig, this.timer);
    } else if (this.category === 'fossil') {
      // PREHISTORIC FOSSILS
      if (this.id === 'fossil_trilobite') {
        // Trilobite Carapace
        ctx.fillStyle = '#71717a';
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 16, 0, 0, Math.PI * 2);
        ctx.fill();

        // Segments
        ctx.strokeStyle = '#d4d4d8';
        ctx.lineWidth = 1.8;
        for (let i = -10; i <= 10; i += 5) {
          ctx.beginPath();
          ctx.moveTo(-10, i);
          ctx.lineTo(10, i);
          ctx.stroke();
        }
      } else if (this.id === 'fossil_ammonite') {
        // Spiral Ammonite
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 5; a += 0.2) {
          const r = 2 + a * 0.8;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      } else if (this.id === 'fossil_megalodon') {
        // Megalodon Giant Triangular Tooth
        ctx.fillStyle = '#f1f5f9';
        ctx.beginPath();
        ctx.moveTo(0, 16);
        ctx.lineTo(-14, -12);
        ctx.lineTo(14, -12);
        ctx.closePath();
        ctx.fill();

        // Root gum enamel
        ctx.fillStyle = '#475569';
        ctx.fillRect(-15, -16, 30, 6);
      } else if (this.id === 'fossil_pliosaur') {
        // Pliosaur Marine Skull
        ctx.fillStyle = '#57534e';
        ctx.beginPath();
        ctx.moveTo(-16, -6);
        ctx.lineTo(16, 0);
        ctx.lineTo(-12, 12);
        ctx.closePath();
        ctx.fill();

        // Eye socket cavity
        ctx.fillStyle = '#1c1917';
        ctx.beginPath();
        ctx.arc(-4, -1, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Atlantean Crystal Keystone
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(14, 0);
        ctx.lineTo(0, 18);
        ctx.lineTo(-14, 0);
        ctx.closePath();
        ctx.fill();

        // Glyphs
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // STANDARD SUNKEN TREASURES
      if (this.id === 'pirate_chest' || this.id === 'royal_relic') {
        if (this.isMimic && this.mimicRevealed) {
          // Mimic chest snapped wide open revealing jagged fangs, tongue, and glowing eyes!
          const chompGap = 6 + Math.abs(Math.sin(this.timer * 5)) * 5;
          // Top lid & upper teeth
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-16, -15 - chompGap * 0.5, 32, 9);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(-16, -15 - chompGap * 0.5, 32, 2.5);
          // Bottom jaw
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-16, 4 + chompGap * 0.4, 32, 9);
          // Inner maw + tongue
          ctx.fillStyle = '#450a0a';
          ctx.fillRect(-15, -6 - chompGap * 0.4, 30, 10 + chompGap);
          ctx.fillStyle = '#fb7185';
          ctx.beginPath(); ctx.ellipse(0, 3, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
          // Sharp teeth
          ctx.fillStyle = '#ffffff';
          for (let t = -12; t <= 12; t += 6) {
            ctx.beginPath();
            ctx.moveTo(t - 2, -6 - chompGap * 0.4); ctx.lineTo(t, -1); ctx.lineTo(t + 2, -6 - chompGap * 0.4);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(t - 2, 5 + chompGap * 0.4); ctx.lineTo(t, 0); ctx.lineTo(t + 2, 5 + chompGap * 0.4);
            ctx.fill();
          }
          // Glowing amber predator eyes inside the lid crease
          ctx.fillStyle = '#facc15';
          ctx.beginPath(); ctx.arc(-7, -10 - chompGap * 0.4, 2.4, 0, Math.PI * 2); ctx.arc(7, -10 - chompGap * 0.4, 2.4, 0, Math.PI * 2); ctx.fill();
        } else {
          const isRoyal = this.id === 'royal_relic';
          ctx.fillStyle = isRoyal ? '#b45309' : '#78350f';
          ctx.fillRect(-15, -10, 30, 20);

          ctx.fillStyle = isRoyal ? '#fef08a' : '#facc15';
          ctx.fillRect(-15, -10, 30, 4);
          ctx.fillRect(-15, 6, 30, 4);
          ctx.fillRect(-3, -4, 6, 8); // Lock
        }
      } else if (this.id === 'ocean_heart') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(12, -4);
        ctx.lineTo(0, 14);
        ctx.lineTo(-12, -4);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(6, -4);
        ctx.lineTo(0, 10);
        ctx.closePath();
        ctx.fill();
      } else if (this.id === 'giant_pearl') {
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(0, 4, 14, Math.PI, 0);
        ctx.fill();

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, -2, 7, 0, Math.PI * 2);
        ctx.fill();
      } else if (this.id === 'coin_bag') {
        ctx.fillStyle = '#ca8a04';
        ctx.beginPath();
        ctx.arc(0, 4, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#854d0e';
        ctx.fillRect(-4, -10, 8, 4);

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('$', 0, 7);
      } else if (this.id === 'bottle') {
        ctx.fillStyle = 'rgba(134, 239, 172, 0.75)';
        ctx.fillRect(-6, -8, 12, 18);
        ctx.fillRect(-3, -13, 6, 5);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-3, -15, 6, 3);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(-4, -4, 8, 10);
      } else {
        // Iridescent Shell
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath();
        ctx.arc(0, 2, 11, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 1;
        for (let i = -8; i <= 8; i += 4) {
          ctx.beginPath();
          ctx.moveTo(0, 2);
          ctx.lineTo(i, -9);
          ctx.stroke();
        }
      }
    }

    } finally {
      ctx.restore();
    }
    } finally {
      ctx.restore();
    }
  }
}

