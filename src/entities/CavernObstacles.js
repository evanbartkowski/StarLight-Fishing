import {drawCrabAnatomy,drawJellyAnatomy} from '../rendering/AquaticAnatomy.js';
import { getRealmHazardTheme } from './NaturalHazardArt.js';
// Living Cave Obstacles & Interactive Cavern Discoveries
// Stationary Jellyfish, Territorial Crabs, Carnivorous Plants, Giant Clams, Explorer Journal Pages & Mysterious Eggs
import { drawThreatAura } from '../rendering/ThreatAura.js';
import {drawHazardIntent} from '../rendering/HazardIntent.js';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const CLAM_REWARD_POOLS = {
  1: [{ id: 'clam_pearl', name: 'Iridescent Cavern Pearl', value: 140, gemChance: 0.14 }, { id: 'clam_opal', name: 'Tidepool Opal Shard', value: 190, gemChance: 0.18 }],
  2: [{ id: 'clam_pearl', name: 'Luminous Blacklight Pearl', value: 290, gemChance: 0.18 }, { id: 'clam_gem', name: 'Phosphor Sapphire', value: 360, gemChance: 0.22 }],
  3: [{ id: 'clam_pearl', name: 'Starlight Nacre Pearl', value: 520, gemChance: 0.22 }, { id: 'clam_gem', name: 'Celestial Moonstone', value: 640, gemChance: 0.25 }],
  4: [{ id: 'clam_pearl', name: 'Empress Palace Pearl', value: 880, gemChance: 0.25 }, { id: 'clam_gem', name: 'Orichalcum Emerald', value: 1100, gemChance: 0.28 }],
  5: [{ id: 'clam_pearl', name: 'Sky-Mist Tear Pearl', value: 1450, gemChance: 0.28 }, { id: 'clam_gem', name: 'Aetherite Diamond', value: 1750, gemChance: 0.30 }],
  6: [{ id: 'clam_pearl', name: 'Caldera Fire Pearl', value: 2300, gemChance: 0.30 }, { id: 'clam_gem', name: 'Molten Ruby Heart', value: 2800, gemChance: 0.33 }],
  7: [{ id: 'clam_pearl', name: 'Chronolith Eternity Pearl', value: 3800, gemChance: 0.35 }, { id: 'clam_gem', name: 'Astral Paradox Diamond', value: 4600, gemChance: 0.40 }],
};

export class CavernLivingObstacle {
  constructor(cfg) {
    this.id = cfg.id || `cav_obs_${cfg.kind}_${Math.round(cfg.x)}_${Math.round(cfg.y)}`;
    this.kind = cfg.kind || 'jellyfish'; // 'jellyfish' | 'crab' | 'carnivore' | 'lurker' | 'urchin_mine' | 'stalker_worm' | 'clam'
    this.homeX = cfg.x;
    this.homeY = cfg.y;
    this.x = cfg.x;
    this.y = cfg.y;
    this.side = cfg.side || 'left';
    this.seaId = cfg.seaId || 1;
    this.color = cfg.color || '#67e8f9';
    this.accent = cfg.accent || '#fde047';
    this.phase = cfg.phase || 0;
    this.timer = cfg.phase || 0;
    this.radius = this.kind === 'clam' ? 28
      : this.kind === 'carnivore' ? 23
      : this.kind === 'lurker' ? 20
      : this.kind === 'crab' ? 21
      : this.kind === 'urchin_mine' ? 19
      : this.kind === 'stalker_worm' ? 20
      : 20;
    this.name = {
      jellyfish: 'Cavern Drift-Jelly',
      crab: 'Territorial Stone Crab',
      carnivore: 'Carnivorous Maw-Bloom',
      lurker: 'Crystal Angler-Lurker',
      urchin_mine: 'Spined Geode Urchin',
      stalker_worm: 'Fissure Bobbit Wyrm',
      clam: 'Giant Pearl Clam',
    }[this.kind] || 'Cave Hazard';
    this.damage = this.kind === 'clam' ? 1 : (this.seaId >= 4 ? 2 : 1);
    this.shieldCost = (this.seaId >= 4 && ['carnivore', 'stalker_worm', 'lurker'].includes(this.kind)) ? 2 : 1;
    this.knockback = this.kind === 'clam' ? 42 : 36;
    // Giant Clam open/close plateau timing (~4.4s closed, ~4.6s wide open)
    this.harvested = false;
    this.snapLockTimer = 0;
    this.openAmount = this.kind === 'clam' ? this._sampleClamOpenAmount() : 1;
    // Crab patrol & lunge
    this.alert = 0;
    this.cooldown = 0;
    // Carnivore Mario-style launching vine head + snap animation + seed projectiles
    this.biteProgress = 0;
    this.headX = this.homeX + (this.side === 'right' ? -10 : 10);
    this.headY = this.homeY;
    this.vinePhase = 'idle'; // 'idle' | 'windup' | 'shoot' | 'chomp' | 'retract'
    this.vineTimer = 0;
    this.strikeX = this.headX;
    this.strikeY = this.headY;
    this.strikeStartX = this.headX;
    this.strikeStartY = this.headY;
    this.strikeAngle = this.side === 'right' ? Math.PI : 0;
    this.carnivoreVariant = (Math.round(Math.abs(this.homeY)) % 3 === 0)
      ? 'spore_volley'
      : (this.phase > 3.14 ? 'double_snap' : 'vine_shoot');
    this.projectiles = [];
    if (this.kind === 'carnivore') {
      this.x = this.headX;
      this.y = this.headY;
    }
    this.hasStingTrail = false;
    this.stingTrail = [];
    this._stingTimer = 0;
    this.crabAmbushPhase = this.kind === 'crab' ? 'crouch' : null;
    this.crabAmbushTimer = 0;
    this.wormExtend = this.kind === 'stalker_worm' ? 0.28 : 0;
    this.mineArmLevel = 0;
  }

  _sampleClamOpenAmount() {
    const u = (((this.timer + this.phase * 1.75) % 11.0) + 11.0) % 11.0 / 11.0;
    const smooth = v => v * v * (3 - 2 * v);
    if (u < 0.40) return 0.04;
    if (u < 0.47) return 0.04 + 0.96 * smooth((u - 0.40) / 0.07);
    if (u < 0.89) return 1.0;
    if (u < 0.95) return 0.46; // Quivering warning before shutting
    return 0.46 - 0.42 * smooth((u - 0.95) / 0.05);
  }

  getClamState() {
    if (this.kind !== 'clam') return 'none';
    if (this.openAmount >= 0.58) return 'open';
    if (this.openAmount >= 0.34) return 'closing';
    return 'closed';
  }

  update(dt, hook = null) {
    const sec = dt / 1000;
    this.timer += sec;
    this.cooldown = Math.max(0, this.cooldown - sec);
    this.snapLockTimer = Math.max(0, this.snapLockTimer - sec);
    this.biteProgress = Math.max(0, this.biteProgress - sec * 2.2);

    if (this.kind === 'jellyfish') {
      this.x = this.homeX + Math.sin(this.timer * 0.95) * 14;
      this.y = this.homeY + Math.sin(this.timer * 1.4) * 9;
    } else if (this.kind === 'crab') {
      const dist = hook ? Math.hypot(hook.x - this.x, hook.y - this.y) : 999;
      const dir = this.side === 'right' ? -1 : 1;
      const active = hook && ['DESCENDING', 'REELING'].includes(hook.state);
      this.crabAmbushTimer = Math.max(0, (this.crabAmbushTimer || 0) - sec);
      if (this.crabAmbushPhase === 'crouch') {
        this.alert = Math.max(0, this.alert - sec * 2.5);
        const patrolX = this.homeX + dir * (3.5 + Math.sin(this.timer * 1.45) * 3.8);
        this.x += (patrolX - this.x) * Math.min(1, sec * 4);
        if (active && this.cooldown <= 0 && dist < 116) {
          this.crabAmbushPhase = 'telegraph';
          this.crabAmbushTimer = 0.24;
        }
      } else if (this.crabAmbushPhase === 'telegraph') {
        this.alert = 1;
        this.x = this.homeX + dir * 3 + Math.sin(this.timer * 48) * 1.4;
        if (this.crabAmbushTimer <= 0) {
          this.crabAmbushPhase = 'lunge';
          this.crabAmbushTimer = 0.44;
        }
      } else if (this.crabAmbushPhase === 'lunge') {
        this.alert = 1;
        this.x += (this.homeX + dir * 22 - this.x) * Math.min(1, sec * 15);
        if (this.crabAmbushTimer <= 0) {
          this.crabAmbushPhase = 'retreat';
          this.crabAmbushTimer = 1.25;
        }
      } else {
        this.alert = Math.max(0, this.alert - sec * 2);
        this.x += (this.homeX + dir * 3 - this.x) * Math.min(1, sec * 3.5);
        if (this.crabAmbushTimer <= 0) this.crabAmbushPhase = 'crouch';
      }
    } else if (this.kind === 'carnivore') {
      const dir = this.side === 'right' ? -1 : 1;
      const idleX = this.homeX + dir * 10;
      const idleY = this.homeY + Math.sin(this.timer * 1.8) * 3;
      const hookActive = hook && ['DESCENDING', 'REELING'].includes(hook.state);
      const distToBase = hook ? Math.hypot(hook.x - this.homeX, hook.y - this.homeY) : 999;

      // Update any launched venus seed projectiles
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.x += pr.vx * sec;
        pr.y += pr.vy * sec;
        pr.rot += sec * 9;
        pr.life -= sec;
        if (pr.life <= 0) this.projectiles.splice(i, 1);
      }

      this.vineTimer = Math.max(0, this.vineTimer - sec);
      if (this.vinePhase === 'idle') {
        this.alert = distToBase < 165 ? Math.min(1, this.alert + sec * 3.5) : Math.max(0, this.alert - sec * 2);
        this.headX += (idleX - this.headX) * Math.min(1, sec * 7);
        this.headY += (idleY - this.headY) * Math.min(1, sec * 7);
        const baseAngle = this.side === 'right' ? Math.PI : 0;
        this.strikeAngle = hook && distToBase < 185 ? Math.atan2(hook.y - this.headY, hook.x - this.headX) : baseAngle;
        if (hookActive && this.cooldown <= 0 && distToBase < 148) {
          const dx = hook.x - this.homeX;
          const dy = hook.y - this.homeY;
          const len = Math.max(1, Math.hypot(dx, dy));
          const reach = clamp(len + 16, 64, 104);
          this.strikeAngle = Math.atan2(dy, dx);
          this.strikeX = this.homeX + (dx / len) * reach;
          this.strikeY = this.homeY + (dy / len) * reach;
          this.strikeStartX = this.headX;
          this.strikeStartY = this.headY;
          this.vinePhase = 'windup';
          this.vineTimer = 0.42;
        }
      } else if (this.vinePhase === 'windup') {
        this.alert = 1;
        // Coil head back toward the cliff wall as an unmistakable telegraph before shooting out
        const p = 1 - this.vineTimer / 0.42;
        this.headX = this.homeX + dir * (10 - p * 8) + Math.sin(this.timer * 55) * 1.1;
        this.headY = this.homeY + Math.cos(this.timer * 48) * 1.1;
        if (this.vineTimer <= 0) {
          this.strikeStartX = this.headX;
          this.strikeStartY = this.headY;
          this.vinePhase = 'shoot';
          this.vineTimer = 0.22;
        }
      } else if (this.vinePhase === 'shoot') {
        this.alert = 1;
        const raw = clamp(1 - this.vineTimer / 0.22, 0, 1);
        const ease = 1 - Math.pow(1 - raw, 3);
        this.headX = this.strikeStartX + (this.strikeX - this.strikeStartX) * ease;
        this.headY = this.strikeStartY + (this.strikeY - this.strikeStartY) * ease;
        if (this.vineTimer <= 0) {
          this.headX = this.strikeX;
          this.headY = this.strikeY;
          this.biteProgress = 1;
          this.vinePhase = 'chomp';
          this.vineTimer = this.carnivoreVariant === 'double_snap' ? 0.42 : 0.28;
          if (this.carnivoreVariant === 'spore_volley') {
            const ang = this.strikeAngle;
            for (const spread of [0, -0.24]) {
              const a = ang + spread;
              this.projectiles.push({
                x: this.headX + Math.cos(a) * 12,
                y: this.headY + Math.sin(a) * 12,
                vx: Math.cos(a) * 178,
                vy: Math.sin(a) * 178,
                rot: 0,
                life: 1.45,
                radius: 9,
              });
            }
          }
        }
      } else if (this.vinePhase === 'chomp') {
        this.alert = 1;
        if (this.carnivoreVariant === 'double_snap' && this.vineTimer < 0.22 && this.biteProgress < 0.35) {
          this.biteProgress = 0.95;
        }
        if (this.vineTimer <= 0) {
          this.strikeStartX = this.headX;
          this.strikeStartY = this.headY;
          this.vinePhase = 'retract';
          this.vineTimer = 0.55;
        }
      } else {
        this.alert = Math.max(0, this.alert - sec * 2);
        const raw = clamp(1 - this.vineTimer / 0.55, 0, 1);
        const ease = raw * raw * (3 - 2 * raw);
        this.headX = this.strikeStartX + (idleX - this.strikeStartX) * ease;
        this.headY = this.strikeStartY + (idleY - this.strikeStartY) * ease;
        if (this.vineTimer <= 0) {
          this.vinePhase = 'idle';
          this.cooldown = 1.55;
        }
      }
      this.x = this.headX;
      this.y = this.headY;
    } else if (this.kind === 'lurker') {
      const dist = hook ? Math.hypot(hook.x - this.x, hook.y - this.y) : 999;
      this.y = this.homeY + Math.sin(this.timer * 1.2) * 8;
      if (hook && ['DESCENDING', 'REELING'].includes(hook.state) && dist < 112 && this.cooldown <= 0) {
        this.alert = Math.min(1, this.alert + sec * 5.0);
        const pull = clamp(hook.x - this.homeX, -18, 18);
        this.x += (this.homeX + pull - this.x) * Math.min(1, sec * 4.4);
      } else {
        this.alert = Math.max(0, this.alert - sec * 2.2);
        this.x = this.homeX + Math.sin(this.timer * 0.9) * 10;
      }
    } else if (this.kind === 'urchin_mine') {
      const dist = hook ? Math.hypot(hook.x - this.x, hook.y - this.y) : 999;
      this.alert = dist < 112 ? Math.min(1, this.alert + sec * 4.4) : Math.max(0, this.alert - sec * 1.8);
      const targetArm = this.alert > 0.22 ? 1 : 0;
      this.mineArmLevel += (targetArm - (this.mineArmLevel || 0)) * Math.min(1, sec * 6.0);
    } else if (this.kind === 'stalker_worm') {
      const dist = hook ? Math.hypot(hook.x - this.x, hook.y - this.y) : 999;
      const dir = this.side === 'right' ? -1 : 1;
      if (hook && ['DESCENDING', 'REELING'].includes(hook.state) && dist < 114 && this.cooldown <= 0) {
        this.alert = Math.min(1, this.alert + sec * 5.5);
        this.wormExtend = Math.min(1, (this.wormExtend || 0.28) + sec * 5.2);
        this.x += (this.homeX + dir * 22 - this.x) * Math.min(1, sec * 6.4);
      } else {
        this.alert = Math.max(0, this.alert - sec * 2.2);
        const idleExt = 0.28 + Math.sin(this.timer * 1.65) * 0.06;
        this.wormExtend += (idleExt - (this.wormExtend || 0.28)) * Math.min(1, sec * 3.0);
        this.x += (this.homeX + dir * (3 + Math.sin(this.timer * 1.65) * 2.5) - this.x) * Math.min(1, sec * 3.0);
      }
    } else if (this.kind === 'clam') {
      if (this.snapLockTimer > 0) {
        this.openAmount = 0.04;
      } else {
        this.openAmount = this._sampleClamOpenAmount();
      }
    }
  }

  checkHookInteraction(hook, particles, soundManager, save, cavernState) {
    if (!hook || !['DESCENDING', 'REELING'].includes(hook.state)) return null;
    // Check launched venus-flytrap seed projectiles even if main plant body is away from hook
    if (this.kind === 'carnivore' && this.projectiles?.length && !(hook.hazardCooldown > 0)) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        if (Math.hypot(hook.x - pr.x, hook.y - pr.y) < (pr.radius || 9) + 12) {
          this.projectiles.splice(i, 1);
          hook.kelpSlowTimer = Math.max(hook.kelpSlowTimer || 0, 1.3);
          hook.kelpSlowMultiplier = 0.65;
          hook.takeHazardHit?.(this, particles);
          soundManager?.playClamSnap?.();
          particles?.addFloatingText?.('🌿 VENUS SEED SNAP!', hook.x, hook.y - 24, '#fda4af', 15);
          return { type: 'carnivore_seed_hit' };
        }
      }
    }
    const dist = Math.hypot(hook.x - this.x, hook.y - this.y);
    if (dist > this.radius + 11) return null;

    if (this.kind === 'clam') {
      const clamState = this.getClamState();
      if (clamState === 'open' && !this.harvested) {
        this.harvested = true;
        this.snapLockTimer = 2.6; // Snaps gracefully closed after gifting its pearl!
        const pool = CLAM_REWARD_POOLS[this.seaId] || CLAM_REWARD_POOLS[1];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        const bonusGem = Math.random() < pick.gemChance ? 1 : 0;
        if (save) {
          save.addCoins?.(pick.value);
          if (bonusGem > 0) save.addGems?.(bonusGem);
          if (cavernState) cavernState.clamsHarvested = (cavernState.clamsHarvested || 0) + 1;
        }
        soundManager?.playCrystalChime?.();
        particles?.emitSparkles?.(this.x, this.y, 18, '#fef08a');
        particles?.addFloatingText?.(
          bonusGem > 0 ? `🐚 +$${pick.value} · +1 💎 GEM!` : `🐚 +$${pick.value} ${pick.name}!`,
          this.x,
          this.y - 26,
          '#fef08a',
          16
        );
        return { type: 'clam_reward', reward: pick, bonusGem };
      }
      if (clamState !== 'open' && !(hook.hazardCooldown > 0) && this.cooldown <= 0) {
        this.cooldown = 1.6;
        this.snapLockTimer = 1.4;
        hook.takeHazardHit?.(this, particles);
        soundManager?.playClamSnap?.();
        particles?.addFloatingText?.('💥 CLAM SNAP!', this.x, this.y - 28, '#fb7185', 16);
        return { type: 'clam_snap' };
      }
      return null;
    }

    if (this.cooldown > 0 || (hook.hazardCooldown > 0)) return null;
    this.cooldown = 1.8;
    if (this.kind === 'carnivore') {
      this.biteProgress = 1;
      hook.kelpSlowTimer = Math.max(hook.kelpSlowTimer || 0, 1.4);
      hook.kelpSlowMultiplier = 0.62;
    }
    hook.takeHazardHit?.(this, particles);
    soundManager?.playCaveEchoDrop?.();
    particles?.addFloatingText?.(
      {
        crab: '🦀 CRAB PINCH!',
        carnivore: '🌺 MAW SNAP!',
        lurker: '⚡ LURKER AMBUSH!',
        urchin_mine: '✴️ GEODE SPINES!',
        stalker_worm: '🪱 FISSURE STRIKE!',
        jellyfish: '🪼 JELLY STING!',
      }[this.kind] || '💥 CAVE HAZARD!',
      this.x,
      this.y - 26,
      '#fda4af',
      15
    );
    return { type: `${this.kind}_hit` };
  }

  isHiddenEnemy() {
    if (this.kind === 'clam') return true;
    if (this.hidden || this.disguised) return true;
    if (this.kind === 'crab' && this.crabAmbushPhase === 'crouch') return true;
    return false;
  }

  render(c, cameraY = 0) {
    drawHazardIntent(c,this,cameraY,c.canvas?.height||2000);
    const drawY = this.y - cameraY;
    const t = globalThis.__starlightSettings?.reducedMotion ? 0 : this.timer;
    c.save();
    c.translate(this.x, drawY);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    if (!this.isHiddenEnemy()) {
      drawThreatAura(c, t, this.radius);
    }

    if (this.kind === 'jellyfish') {
      const theme = getRealmHazardTheme(this.seaId);
      const bellPulse = Math.sin(t * 2.8 + this.phase);
      const bellScaleX = 1 + bellPulse * 0.08;
      const bellScaleY = 1 - bellPulse * 0.09;

      // Soft bioluminescent umbrella glow (restrained, translucent)
      const aura = c.createRadialGradient(0, -4, 3, 0, -4, 30);
      aura.addColorStop(0, `${this.color}44`);
      aura.addColorStop(1, `${this.color}00`);
      c.fillStyle = aura;
      c.beginPath(); c.arc(0, -4, 30, 0, TAU); c.fill();

      // Detailed translucent pulsating bell + internal anatomy + rim-anchored tentacles
      c.save();
      c.scale(0.95 * bellScaleX, 0.92 * bellScaleY);
      drawJellyAnatomy(c, { name: this.name }, this.color, this.accent, theme.vein, t);
      c.restore();

      // Internal glowing horseshoe gonads + crackling electrical sting arcs beneath bell rim
      c.save();
      c.scale(bellScaleX, bellScaleY);
      c.fillStyle = `${this.accent}99`;
      for (const gx of [-6, -2, 2, 6]) {
        c.beginPath();
        c.arc(gx, -8, 2.3, 0.2, Math.PI - 0.2);
        c.fill();
      }
      // Subtle electrical sting filaments discharging along lower tentacles
      const arcPhase = (t * 3.8 + this.phase) % 1;
      if (arcPhase < 0.65) {
        c.globalAlpha = (1 - arcPhase / 0.65) * 0.85;
        c.strokeStyle = '#e0f2fe';
        c.lineWidth = 1.25;
        for (const tx of [-9, 0, 9]) {
          const w1 = Math.sin(t * 7 + tx) * 3.5;
          const w2 = Math.cos(t * 6 - tx) * 4.0;
          c.beginPath();
          c.moveTo(tx, 3);
          c.lineTo(tx + w1, 10);
          c.lineTo(tx - w2 * 0.6, 17);
          c.lineTo(tx + w2, 24);
          c.stroke();
        }
      }
      c.restore();
    } else if (this.kind === 'crab') {
      const theme = getRealmHazardTheme(this.seaId);
      const facing = this.side === 'right' ? -1 : 1;
      const isCrouch = this.crabAmbushPhase === 'crouch';
      const isTelegraph = this.crabAmbushPhase === 'telegraph';
      const isLunge = this.crabAmbushPhase === 'lunge';
      const crouchScaleY = isCrouch ? 0.82 : isTelegraph ? 0.90 : isLunge ? 1.06 : 1;
      const stanceY = isCrouch ? 3 : isTelegraph ? -1 : isLunge ? -3 : 0;

      c.save();
      c.scale(facing, 1);

      // Natural stratified cavern-wall rock ledge integrated into the cliff face
      const ledgeGrad = c.createLinearGradient(-26, 4, 22, 22);
      ledgeGrad.addColorStop(0, theme.rockMid);
      ledgeGrad.addColorStop(0.55, theme.rockDark);
      ledgeGrad.addColorStop(1, theme.rockDeep);
      c.fillStyle = ledgeGrad;
      c.strokeStyle = theme.rockDeep;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-26, 2);
      c.lineTo(-14, 7);
      c.lineTo(6, 8);
      c.lineTo(22, 11);
      c.lineTo(18, 17);
      c.lineTo(2, 21);
      c.lineTo(-18, 22);
      c.lineTo(-26, 18);
      c.closePath();
      c.fill();
      c.stroke();

      // Fractured strata highlights & clinging mineral moss along rock platform
      c.strokeStyle = `${theme.rockLight}55`;
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(-20, 9); c.lineTo(14, 11);
      c.moveTo(-14, 15); c.lineTo(10, 16);
      c.stroke();
      c.fillStyle = `${theme.moss}aa`;
      c.beginPath();
      c.ellipse(-10, 8, 9, 2.6, 0.08, 0, TAU);
      c.fill();

      // Subtle under-body contact shadow anchoring the crab onto its stone shelf
      c.fillStyle = 'rgba(2, 6, 23, 0.42)';
      c.beginPath();
      c.ellipse(0, 10, 17, 4.5, 0, 0, TAU);
      c.fill();

      // Articulated crab body with segmented walking legs, hinged pincers & stalked eyes
      c.save();
      c.translate(0, stanceY);
      c.scale(0.76, 0.66 * crouchScaleY);
      const crabPrimary = this.seaId === 6 ? '#9a3412' : this.seaId === 2 ? '#3b526b' : this.seaId === 4 ? '#92623a' : '#8c4b58';
      const crabLight = this.seaId === 6 ? '#fb923c' : this.accent || theme.mineral;
      const crabFin = theme.rockDark;
      drawCrabAnatomy(c, { name: this.name, zone: this.seaId, eyeColor: '#fef08a' }, crabPrimary, crabLight, crabFin, t, { ambushState: this.crabAmbushPhase });
      c.restore();
      c.restore();
    } else if (this.kind === 'carnivore') {
      const theme = getRealmHazardTheme(this.seaId);
      const facing = this.side === 'right' ? -1 : 1;
      const headDx = (this.headX ?? this.x) - this.x;
      const headDy = (this.headY ?? this.y) - this.y;
      const rootOffsetX = this.homeX - this.x;
      const rootOffsetY = this.homeY - this.y;

      // Immersive organic attack telegraph during windup (bioluminescent pollen/sap drift along strike vector — NO artificial dashed line!)
      if (this.vinePhase === 'windup') {
        const sdx = this.strikeX - this.x;
        const sdy = this.strikeY - this.y;
        const sLen = Math.max(1, Math.hypot(sdx, sdy));
        const ux = sdx / sLen, uy = sdy / sLen;
        const px = -uy, py = ux;
        c.save();
        for (let m = 0; m < 6; m++) {
          const prog = ((t * 2.4 + m / 6) % 1);
          const dist = 12 + prog * Math.min(sLen * 0.88, 86);
          const drift = Math.sin(t * 7 + m * 2.1) * (3.5 * prog);
          const mx = ux * dist + px * drift;
          const my = uy * dist + py * drift;
          c.globalAlpha = (1 - prog) * 0.72;
          c.fillStyle = m % 2 === 0 ? '#fde047' : theme.accent;
          c.beginPath();
          c.arc(mx, my, 2.6 * (1 - prog * 0.45), 0, TAU);
          c.fill();
        }
        c.restore();
      }

      // 1. Organic clinging root system gripping fractured cavern stone + twisting multi-strand vine stem
      c.save();
      c.translate(rootOffsetX, rootOffsetY);
      c.save();
      c.scale(facing, 1);
      // Fractured cavern crevice stone pocket
      c.fillStyle = theme.rockDark;
      c.strokeStyle = theme.rockDeep;
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-20, -14); c.lineTo(-9, -18); c.lineTo(-4, -5); c.lineTo(-2, 8); c.lineTo(-10, 19); c.lineTo(-20, 15);
      c.closePath();
      c.fill(); c.stroke();
      // Branching gnarled woody roots clasping over the stone wall
      const rootBranches = [
        [-2, -2, -11, -10, -21, -18],
        [-2, 0, -13, -4, -22, -6],
        [-2, 3, -12, 9, -20, 17],
        [-1, 5, -9, 14, -15, 22],
      ];
      for (const [x0, y0, cx, cy, x1, y1] of rootBranches) {
        c.strokeStyle = theme.kelpDark;
        c.lineWidth = 3.2;
        c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke();
        c.strokeStyle = theme.kelpMid;
        c.lineWidth = 1.2;
        c.stroke();
      }
      // Root-collar moss node
      c.fillStyle = theme.moss;
      c.beginPath(); c.ellipse(-5, 1, 6.5, 5.5, 0.2, 0, TAU); c.fill();
      c.restore();

      // Twisting fibrous vine stem with coiling helical tendril + oriented thorns & leaf bracts
      const vineSpanX = -rootOffsetX + headDx;
      const vineSpanY = -rootOffsetY + headDy;
      const vineLen = Math.hypot(vineSpanX, vineSpanY);
      const coilAmp = this.vinePhase === 'windup' ? 11 : Math.min(9, vineLen * 0.14);
      const bend = Math.sin(t * 4.5 + this.phase) * coilAmp;
      const nx = vineLen > 1 ? -vineSpanY / vineLen : 0;
      const ny = vineLen > 1 ? vineSpanX / vineLen : -1;
      const startX = -facing * 4;
      const ctrlX = (startX + vineSpanX) * 0.5 + nx * bend;
      const ctrlY = vineSpanY * 0.5 + ny * bend;

      const sampleVine = (u) => ({
        x: (1 - u) * (1 - u) * startX + 2 * (1 - u) * u * ctrlX + u * u * vineSpanX,
        y: 2 * (1 - u) * u * ctrlY + u * u * vineSpanY,
      });

      // Outer dark stem shadow + fibrous midtone + specular vine ridge
      c.strokeStyle = theme.kelpDark; c.lineWidth = 6.2;
      c.beginPath(); c.moveTo(startX, 0); c.quadraticCurveTo(ctrlX, ctrlY, vineSpanX, vineSpanY); c.stroke();
      c.strokeStyle = theme.kelpMid; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(startX, -0.5); c.quadraticCurveTo(ctrlX, ctrlY - 0.5, vineSpanX, vineSpanY); c.stroke();

      // Coiling secondary helical tendril spiraling around the primary vine
      c.strokeStyle = theme.kelpLight; c.lineWidth = 1.3;
      c.beginPath();
      const helixSteps = Math.max(8, Math.min(20, Math.floor(vineLen / 7)));
      for (let h = 0; h <= helixSteps; h++) {
        const u = h / helixSteps;
        const p = sampleVine(u);
        const w = Math.sin(u * Math.PI * 4 + t * 2.2) * 3.8;
        if (h === 0) c.moveTo(p.x + nx * w, p.y + ny * w);
        else c.lineTo(p.x + nx * w, p.y + ny * w);
      }
      c.stroke();

      // Curved botanical thorns & small veined leaf bracts along the stem
      const segments = Math.max(2, Math.min(7, Math.floor(vineLen / 17)));
      for (let i = 1; i < segments; i++) {
        const u = i / segments;
        const p = sampleVine(u);
        const sideSign = i % 2 === 0 ? 1 : -1;
        c.fillStyle = theme.kelpDark;
        c.strokeStyle = theme.kelpLight;
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.quadraticCurveTo(p.x + nx * sideSign * 6.5, p.y + ny * sideSign * 6.5, p.x + nx * sideSign * 9 - ny * 2.5, p.y + ny * sideSign * 9 + nx * 2.5);
        c.quadraticCurveTo(p.x + nx * sideSign * 2.5 - ny * 3, p.y + ny * sideSign * 2.5 + nx * 3, p.x - ny * 2.5, p.y + nx * 2.5);
        c.closePath();
        c.fill(); c.stroke();
      }
      c.restore();

      // 2. Organic barbed seed/thorn-spore projectiles (replacing generic red circles)
      for (const pr of this.projectiles || []) {
        c.save();
        c.translate(pr.x - this.x, pr.y - this.y);
        // Subtle trailing spore wisp behind moving seed
        c.strokeStyle = `${theme.mossLight}66`;
        c.lineWidth = 2.0;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(-(pr.vx || 0) * 0.08, -(pr.vy || 0) * 0.08);
        c.stroke();

        c.rotate(pr.rot);
        const rad = pr.radius || 8.5;
        // Curved woody burrs/thorns gripping the seed husk
        c.fillStyle = theme.kelpDark;
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * TAU;
          c.beginPath();
          c.moveTo(Math.cos(ang - 0.18) * rad * 0.72, Math.sin(ang - 0.18) * rad * 0.72);
          c.quadraticCurveTo(Math.cos(ang + 0.15) * rad * 1.15, Math.sin(ang + 0.15) * rad * 1.15, Math.cos(ang + 0.30) * rad * 1.38, Math.sin(ang + 0.30) * rad * 1.38);
          c.lineTo(Math.cos(ang + 0.22) * rad * 0.72, Math.sin(ang + 0.22) * rad * 0.72);
          c.closePath();
          c.fill();
        }
        // Ovoid ribbed organic seed pod husk
        const podGrad = c.createRadialGradient(-rad * 0.25, -rad * 0.25, 1, 0, 0, rad);
        podGrad.addColorStop(0, '#fde047');
        podGrad.addColorStop(0.45, '#be123c');
        podGrad.addColorStop(1, '#4c0519');
        c.fillStyle = podGrad;
        c.strokeStyle = theme.kelpDark;
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(0, 0, rad * 0.92, rad * 0.76, 0, 0, TAU);
        c.fill(); c.stroke();
        // Glowing spore fissure seam across the seed
        c.strokeStyle = '#fef08a';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(-rad * 0.55, 0);
        c.quadraticCurveTo(0, -rad * 0.18, rad * 0.55, 0);
        c.stroke();
        c.restore();
      }

      // 3. Articulated Predatory Botanical Maw (organic sepal calyx, veined jaw lobes, rooted marginal fangs)
      const jawGap = this.vinePhase === 'shoot'
        ? 0.82
        : (this.biteProgress > 0.25 ? 0.06 : (this.vinePhase === 'windup' ? 0.88 : 0.44 + 0.14 * Math.sin(t * 2.5)));
      c.save();
      c.translate(headDx, headDy);
      c.rotate(this.strikeAngle || 0);

      // Bioluminescent nectar lure deep inside the throat
      const lureR = this.vinePhase === 'windup' ? 14 : 9.5;
      const lureGrad = c.createRadialGradient(7, 0, 1, 7, 0, lureR);
      lureGrad.addColorStop(0, '#fef9c3');
      lureGrad.addColorStop(0.5, `${this.accent}88`);
      lureGrad.addColorStop(1, `${this.accent}00`);
      c.fillStyle = lureGrad;
      c.beginPath(); c.arc(7, 0, lureR, 0, TAU); c.fill();

      // Upper and lower hinged botanical jaw lobes with rooted inward-curving thorn-teeth
      for (const s of [-1, 1]) {
        c.save();
        c.rotate(s * jawGap);
        // Inner crimson digestive throat surface
        c.fillStyle = '#881337';
        c.beginPath();
        c.moveTo(-2, 0);
        c.quadraticCurveTo(10, -s * 4, 24, -s * 1);
        c.quadraticCurveTo(14, s * 5, -2, s * 2);
        c.closePath();
        c.fill();

        // Outer sculpted organic jaw leaf/petal with realm botanical shading
        const jawGrad = c.createLinearGradient(-2, s * 10, 24, -s * 3);
        jawGrad.addColorStop(0, theme.kelpDark);
        jawGrad.addColorStop(0.45, theme.kelpMid);
        jawGrad.addColorStop(0.85, '#9f1239');
        jawGrad.addColorStop(1, '#fb7185');
        c.fillStyle = jawGrad;
        c.strokeStyle = theme.rockDeep;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-3, 0);
        c.bezierCurveTo(3, s * 11, 18, s * 10, 25, s * 1);
        c.quadraticCurveTo(12, s * 1.5, -3, 0);
        c.closePath();
        c.fill(); c.stroke();

        // Botanical veins along the outer sepal shell
        c.strokeStyle = `${theme.kelpLight}66`;
        c.lineWidth = 0.85;
        c.beginPath();
        c.moveTo(0, s * 2); c.quadraticCurveTo(11, s * 6.5, 21, s * 2.5);
        c.moveTo(6, s * 3.5); c.lineTo(10, s * 7.5);
        c.moveTo(13, s * 4.5); c.lineTo(16, s * 6.8);
        c.stroke();

        // Properly rooted, curved inward marginal thorn-teeth attached directly to the jaw rim
        c.fillStyle = '#fef9c3';
        c.strokeStyle = '#78350f';
        c.lineWidth = 0.7;
        for (const [tx, len] of [[4, 5.2], [9.5, 6.2], [15, 5.8], [20, 4.4]]) {
          c.beginPath();
          c.moveTo(tx - 1.6, s * 0.8);
          c.quadraticCurveTo(tx - 0.2, -s * len * 0.65, tx - 1.1, -s * len);
          c.quadraticCurveTo(tx + 1.4, -s * len * 0.45, tx + 1.7, s * 0.8);
          c.closePath();
          c.fill(); c.stroke();
        }
        c.restore();
      }

      // Sculpted botanical calyx cup joining the vine neck smoothly into the hinged jaws
      c.fillStyle = theme.kelpDark;
      c.strokeStyle = theme.rockDeep;
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(-9, -5);
      c.quadraticCurveTo(-2, -9, 4, -5);
      c.lineTo(1, 0);
      c.lineTo(4, 5);
      c.quadraticCurveTo(-2, 9, -9, 5);
      c.closePath();
      c.fill(); c.stroke();
      c.restore();
    } else if (this.kind === 'clam') {
      const open = this.openAmount;
      const quiver = (open >= 0.34 && open < 0.58) ? Math.sin(t * 32) * 1.6 : 0;
      c.scale(this.side === 'right' ? -1 : 1, 1);
      c.rotate(Math.PI / 2);
      c.translate(quiver, -2);
      c.fillStyle = '#1e293b';
      c.beginPath(); c.ellipse(0, 13, 27, 8, 0, 0, TAU); c.fill();
      c.fillStyle = '#334155';
      c.beginPath(); c.arc(-15, 11, 4, 0, TAU); c.arc(14, 11, 3.5, 0, TAU); c.fill();
      if (open >= 0.58 && !this.harvested) {
        const pAura = c.createRadialGradient(0, -4, 3, 0, -4, 42);
        pAura.addColorStop(0, 'rgba(254, 240, 138, 0.58)');
        pAura.addColorStop(1, 'rgba(254, 240, 138, 0)');
        c.fillStyle = pAura;
        c.beginPath(); c.arc(0, -4, 42, 0, TAU); c.fill();
      }
      c.fillStyle = '#7c3aed';
      c.strokeStyle = this.color;
      c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(0, 7, 25, 11, 0, 0, Math.PI);
      c.quadraticCurveTo(0, 2, -25, 7);
      c.fill(); c.stroke();
      if (open > 0.36 && !this.harvested) {
        c.save();
        c.globalAlpha = Math.min(1, (open - 0.36) * 2.5);
        c.fillStyle = '#fef9c3'; c.strokeStyle = '#fde047'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(0, -2, 7.5, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(-2.5, -4.5, 2.4, 0, TAU); c.fill();
        c.fillStyle = this.accent;
        c.beginPath(); c.moveTo(11, 2); c.lineTo(15, -5); c.lineTo(19, 2); c.lineTo(15, 6); c.closePath(); c.fill();
        c.restore();
      }
      c.save();
      c.translate(-18, 4);
      c.rotate(-open * 1.05);
      c.fillStyle = '#9333ea'; c.strokeStyle = this.color; c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(18, -3, 25, 11, 0, Math.PI, TAU);
      c.quadraticCurveTo(18, 3, -7, -3);
      c.fill(); c.stroke();
      c.strokeStyle = 'rgba(248, 250, 252, 0.35)'; c.lineWidth = 1;
      for (const rx of [6, 12, 18, 24, 30]) {
        c.beginPath(); c.moveTo(rx, -11); c.lineTo(18, 1); c.stroke();
      }
      c.restore();
    } else if (this.kind === 'lurker') {
      // Intimidating Deep-Sea Anglerfish: organic humped body, hinged articulated lower jaw,
      // rooted curved translucent needle-fangs, veined fins, flowing tail, and glowing esca lure.
      const theme = getRealmHazardTheme(this.seaId);
      const facing = this.side === 'right' ? -1 : 1;
      const tailSway = Math.sin(t * 3.8 + this.phase) * 4.2;
      const finFlutter = Math.sin(t * 5.2 + this.phase) * 0.22;
      const jawOpen = 0.22 + this.alert * 0.42 + Math.sin(t * 2.8) * 0.06;
      const lureBobX = Math.cos(t * 2.4 + this.phase) * 2.0;
      const lureBobY = Math.sin(t * 3.1 + this.phase) * 2.6;

      c.scale(facing, 1);

      // Soft localized esca lantern light (focused directly on lure bulb)
      const escaX = 24 + lureBobX;
      const escaY = -12 + lureBobY;
      const lAura = c.createRadialGradient(escaX, escaY, 1.5, escaX, escaY, 22);
      lAura.addColorStop(0, `${this.accent}88`);
      lAura.addColorStop(0.5, `${this.color}33`);
      lAura.addColorStop(1, `${this.color}00`);
      c.fillStyle = lAura;
      c.beginPath(); c.arc(escaX, escaY, 22, 0, TAU); c.fill();

      // 1. Flowing forked caudal tail fin & dorsal/anal translucent veined fins
      c.fillStyle = `${theme.rockMid}cc`;
      c.strokeStyle = theme.rockDeep;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(-14, -2);
      c.quadraticCurveTo(-22, -6 + tailSway * 0.5, -30, -11 + tailSway);
      c.quadraticCurveTo(-25, tailSway * 0.6, -24, 1 + tailSway * 0.5);
      c.quadraticCurveTo(-26, 7 + tailSway * 0.6, -29, 12 + tailSway);
      c.quadraticCurveTo(-21, 7 + tailSway * 0.4, -14, 4);
      c.closePath();
      c.fill(); c.stroke();
      // Tail fin rays
      c.strokeStyle = `${this.color}77`;
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(-16, 0); c.lineTo(-27, -7 + tailSway * 0.85);
      c.moveTo(-16, 1); c.lineTo(-26, 1 + tailSway * 0.7);
      c.moveTo(-16, 2); c.lineTo(-26, 8 + tailSway * 0.85);
      c.stroke();

      // Spiny dorsal fin crest & ventral anal fin
      c.fillStyle = `${theme.rockDark}dd`;
      c.beginPath();
      c.moveTo(-14, -8); c.quadraticCurveTo(-8, -19, -2, -13); c.lineTo(-6, -7); c.closePath();
      c.moveTo(-13, 8); c.quadraticCurveTo(-9, 16, -4, 11); c.closePath();
      c.fill(); c.stroke();

      // 2. Deep-sea anglerfish organic body & upper cranium (bulbous predatory silhouette)
      const bodyGrad = c.createRadialGradient(2, -6, 3, -2, 2, 24);
      bodyGrad.addColorStop(0, theme.rockLight);
      bodyGrad.addColorStop(0.48, theme.rockDark);
      bodyGrad.addColorStop(1, '#090d16');
      c.fillStyle = bodyGrad;
      c.strokeStyle = '#090d16';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-17, 1);
      c.bezierCurveTo(-15, -12, -2, -17, 10, -13);
      c.quadraticCurveTo(18, -10, 21, -3); // Heavy overhanging upper snout
      c.lineTo(10, -1); // Upper palate line
      c.lineTo(4, 3);
      c.quadraticCurveTo(-4, 13, -15, 7);
      c.closePath();
      c.fill(); c.stroke();

      // Dark cavernous mouth interior visible behind the teeth
      c.fillStyle = '#1f0915';
      c.beginPath();
      c.moveTo(4, -2);
      c.lineTo(20, -3);
      c.lineTo(19, 3 + jawOpen * 12);
      c.lineTo(5, 5 + jawOpen * 5);
      c.closePath();
      c.fill();

      // 3. Articulated hinged lower jaw swinging downward cleanly from the jaw joint at (4, 4)
      c.save();
      c.translate(4, 4);
      c.rotate(jawOpen * 0.62);
      c.fillStyle = theme.rockDark;
      c.strokeStyle = '#090d16';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-1, -1);
      c.lineTo(17, 1);
      c.quadraticCurveTo(18, 6.5, 12, 8);
      c.quadraticCurveTo(4, 9, -2, 5);
      c.closePath();
      c.fill(); c.stroke();
      // Lower jaw rooted inward-curving translucent fangs
      c.fillStyle = '#fef9c3';
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 0.6;
      for (const [fx, h] of [[4, 5.2], [8.2, 6.4], [12.4, 5.8], [15.8, 4.6]]) {
        c.beginPath();
        c.moveTo(fx - 1.2, 0.8);
        c.quadraticCurveTo(fx - 1.4, -h * 0.6, fx - 2.3, -h);
        c.quadraticCurveTo(fx + 0.5, -h * 0.5, fx + 1.2, 0.8);
        c.closePath();
        c.fill(); c.stroke();
      }
      c.restore();

      // Upper jaw rooted inward-curving fangs (seated cleanly along upper lip)
      c.fillStyle = '#fef9c3';
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 0.6;
      for (const [fx, h] of [[9, 4.5], [13, 5.6], [16.8, 5.0], [19.6, 3.8]]) {
        c.beginPath();
        c.moveTo(fx - 1.1, -2.5);
        c.quadraticCurveTo(fx - 1.2, -2.5 + h * 0.55, fx - 2.0, -2.5 + h);
        c.quadraticCurveTo(fx + 0.4, -2.5 + h * 0.45, fx + 1.1, -2.5);
        c.closePath();
        c.fill(); c.stroke();
      }

      // Sculpted gill arch & fanning pectoral fin
      c.strokeStyle = `${theme.rockLight}66`;
      c.lineWidth = 1.2;
      c.beginPath(); c.arc(0, 1, 6.5, -0.7, 0.85); c.stroke();
      c.save();
      c.translate(-2, 3);
      c.rotate(finFlutter);
      c.fillStyle = `${this.color}66`;
      c.strokeStyle = theme.rockDeep;
      c.lineWidth = 1.0;
      c.beginPath();
      c.moveTo(0, 0); c.quadraticCurveTo(-7, 4, -10, 11); c.quadraticCurveTo(-3, 10, 1, 4); c.closePath();
      c.fill(); c.stroke();
      c.restore();

      // Predatory deep-set pale eye beneath heavy brow ridge
      c.fillStyle = '#090d16';
      c.beginPath(); c.arc(10.5, -7.2, 3.2, 0, TAU); c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath(); c.arc(10.8, -7.2, 2.2, 0, TAU); c.fill();
      c.fillStyle = '#090d16';
      c.beginPath(); c.arc(11.4, -7.2, 1.0, 0, TAU); c.fill();

      // Arched cartilaginous dorsal illicium rod + glowing esca lure bulb & trailing filaments
      c.strokeStyle = theme.rockLight;
      c.lineWidth = 1.7;
      c.beginPath();
      c.moveTo(5, -13);
      c.bezierCurveTo(11, -24, 23, -23, escaX, escaY);
      c.stroke();
      c.fillStyle = '#fef9c3';
      c.strokeStyle = this.color;
      c.lineWidth = 1.1;
      c.beginPath(); c.ellipse(escaX, escaY, 3.6, 2.8, 0.3, 0, TAU); c.fill(); c.stroke();
      // Delicate bioluminescent esca filaments
      c.strokeStyle = `${this.accent}bb`;
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(escaX, escaY + 2.5); c.quadraticCurveTo(escaX + 2, escaY + 6, escaX - 1, escaY + 8);
      c.moveTo(escaX + 1.5, escaY + 2); c.quadraticCurveTo(escaX + 4.5, escaY + 5, escaX + 3, escaY + 7);
      c.stroke();
    } else if (this.kind === 'urchin_mine') {
      // Menacing Anchored Spherical Mine (ZERO eyes/face!):
      // Realistic rock-wall mounting collar + tension struts, riveted armored sphere,
      // collared contact spines, subtle warning pulse & arming activation animation.
      const theme = getRealmHazardTheme(this.seaId);
      const facing = this.side === 'right' ? -1 : 1;
      const arm = this.mineArmLevel || 0;
      const pulseFreq = 2.6 + arm * 5.8;
      const warnPulse = 0.5 + 0.5 * Math.sin(t * pulseFreq + this.phase);
      const spineExtend = 1 + arm * 0.24 + warnPulse * (0.04 + arm * 0.08);
      c.scale(facing, 1);

      // 1. Realistic rock-wall mounting bracket, stone pad & twin anchor struts
      c.fillStyle = theme.rockDark;
      c.strokeStyle = theme.rockDeep;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-24, -14); c.lineTo(-14, -12); c.lineTo(-12, 12); c.lineTo(-24, 15);
      c.closePath();
      c.fill(); c.stroke();
      // Bolted steel wall flange & mounting struts clamping mine casing
      c.fillStyle = '#334155';
      c.fillRect(-16, -9, 5, 18);
      c.strokeStyle = '#64748b';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(-12, -6); c.lineTo(-6, -4);
      c.moveTo(-12, 6); c.lineTo(-6, 4);
      c.stroke();

      // Subtle expanding arming shockwave ring when activated by nearby hook
      if (arm > 0.15) {
        const ringProg = (t * 2.1 + this.phase) % 1;
        c.save();
        c.globalAlpha = arm * (1 - ringProg) * 0.55;
        c.strokeStyle = '#fb7185';
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(0, 0, 14 + ringProg * 15, 0, TAU);
        c.stroke();
        c.restore();
      }

      // 2. Detailed radial contact horns / tapered armored spines with collared sockets
      const numSpines = 10;
      for (let i = 0; i < numSpines; i++) {
        const a = (i / numSpines) * TAU + 0.18;
        const cos = Math.cos(a), sin = Math.sin(a);
        const perpX = -sin, perpY = cos;
        const baseR = 10.5;
        const tipR = (i % 2 === 0 ? 22.5 : 19.2) * spineExtend;
        // Spine base mounting collar
        c.fillStyle = '#475569';
        c.beginPath();
        c.arc(cos * baseR, sin * baseR, 2.5, 0, TAU);
        c.fill();
        // Tapered metallic/mineral contact spike
        const sGrad = c.createLinearGradient(cos * baseR, sin * baseR, cos * tipR, sin * tipR);
        sGrad.addColorStop(0, '#334155');
        sGrad.addColorStop(0.65, i % 2 === 0 ? theme.mineral : '#94a3b8');
        sGrad.addColorStop(1, arm > 0.3 ? '#fda4af' : '#f8fafc');
        c.fillStyle = sGrad;
        c.strokeStyle = '#0f172a';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(cos * baseR + perpX * 2.1, sin * baseR + perpY * 2.1);
        c.lineTo(cos * tipR, sin * tipR);
        c.lineTo(cos * baseR - perpX * 2.1, sin * baseR - perpY * 2.1);
        c.closePath();
        c.fill(); c.stroke();
      }

      // 3. Heavy 3D spherical armored mine hull (NO eyes/face!)
      const sphereGrad = c.createRadialGradient(-4, -4, 2, 0, 0, 13.5);
      sphereGrad.addColorStop(0, '#64748b');
      sphereGrad.addColorStop(0.45, theme.hull);
      sphereGrad.addColorStop(0.85, '#1e293b');
      sphereGrad.addColorStop(1, '#090d16');
      c.fillStyle = sphereGrad;
      c.strokeStyle = '#090d16';
      c.lineWidth = 1.6;
      c.beginPath();
      c.arc(0, 0, 12.2, 0, TAU);
      c.fill(); c.stroke();

      // Riveted equatorial structural weld seam
      c.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      c.lineWidth = 1.3;
      c.beginPath();
      c.ellipse(0, 0, 11.8, 4.2, -0.35, 0, TAU);
      c.stroke();

      // Single recessed mechanical proximity sensor aperture at center (amber -> pulsing crimson when armed)
      c.fillStyle = '#090d16';
      c.strokeStyle = '#64748b';
      c.lineWidth = 1.1;
      c.beginPath(); c.arc(0, 0, 4.6, 0, TAU); c.fill(); c.stroke();

      const coreColor = arm > 0.25 ? '#f43f5e' : '#f59e0b';
      const coreGlow = c.createRadialGradient(0, 0, 0.5, 0, 0, 7.5);
      coreGlow.addColorStop(0, '#ffffff');
      coreGlow.addColorStop(0.35, coreColor);
      coreGlow.addColorStop(1, `${coreColor}00`);
      c.save();
      c.globalAlpha = 0.45 + 0.55 * warnPulse;
      c.fillStyle = coreGlow;
      c.beginPath(); c.arc(0, 0, 7.5, 0, TAU); c.fill();
      c.restore();

      c.fillStyle = warnPulse > 0.5 ? '#ffe4e6' : coreColor;
      c.beginPath(); c.arc(0, 0, 2.2, 0, TAU); c.fill();
    } else if (this.kind === 'stalker_worm') {
      // Continuous Articulated Stalker Worm emerging from a fractured cavern-wall burrow
      // (replaces the 4 overlapping ovals with a unified sinuous spine ribbon + chitin rings + mandibles).
      const theme = getRealmHazardTheme(this.seaId);
      const facing = this.side === 'right' ? -1 : 1;
      const extend = this.wormExtend ?? (0.32 + this.alert * 0.68);
      const burrowX = (this.homeX - this.x) * facing - 12;
      c.scale(facing, 1);

      // 1. Realistic fractured cavern-wall burrow embedded cleanly into the cliff stone
      c.fillStyle = theme.rockDark;
      c.strokeStyle = theme.rockDeep;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(burrowX - 10, -18);
      c.lineTo(burrowX + 2, -16);
      c.lineTo(burrowX + 7, -8);
      c.lineTo(burrowX + 6, 8);
      c.lineTo(burrowX + 1, 17);
      c.lineTo(burrowX - 10, 18);
      c.closePath();
      c.fill(); c.stroke();

      // Radial cliff stress cracks radiating around the burrow rim
      c.strokeStyle = theme.rockDeep;
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(burrowX + 2, -14); c.lineTo(burrowX - 6, -22);
      c.moveTo(burrowX + 4, 13); c.lineTo(burrowX - 5, 22);
      c.moveTo(burrowX - 4, 0); c.lineTo(burrowX - 12, -3);
      c.stroke();

      // Deep dark burrow tunnel interior cavity
      c.fillStyle = '#050814';
      c.beginPath();
      c.ellipse(burrowX + 1, 0, 6.2, 13.5, 0, 0, TAU);
      c.fill();

      // 2. Compute smooth 9-node continuous articulated spine from burrow interior out to predatory head
      const reach = 14 + extend * 18;
      const spine = [];
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const sx = burrowX + 1 + u * reach;
        const sy = Math.sin(t * (3.8 + this.alert * 2.2) - u * 3.1 + this.phase) * (2.6 + u * 3.8 * extend);
        const rad = 7.4 - u * 1.4 + Math.sin(u * Math.PI) * 1.1;
        spine.push({ x: sx, y: sy, r: rad });
      }

      // Compute continuous upper & lower ribbon edge contours along spine normals
      const upper = [];
      const lower = [];
      for (let i = 0; i < spine.length; i++) {
        const prev = spine[Math.max(0, i - 1)];
        const next = spine[Math.min(spine.length - 1, i + 1)];
        const dx = next.x - prev.x, dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        upper.push({ x: spine[i].x + nx * spine[i].r, y: spine[i].y + ny * spine[i].r, nx, ny });
        lower.push({ x: spine[i].x - nx * spine[i].r, y: spine[i].y - ny * spine[i].r, nx, ny });
      }

      // Unified continuous organic worm body fill (zero disconnected ovals!)
      const head = spine[spine.length - 1];
      const wormGrad = c.createLinearGradient(burrowX, -9, head.x, 9);
      wormGrad.addColorStop(0, '#1e1b4b');
      wormGrad.addColorStop(0.45, this.seaId === 6 ? '#9a3412' : '#4338ca');
      wormGrad.addColorStop(0.85, this.seaId === 6 ? '#ea580c' : '#6d28d9');
      wormGrad.addColorStop(1, '#312e81');
      c.fillStyle = wormGrad;
      c.strokeStyle = '#090d16';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(upper[0].x, upper[0].y);
      for (let i = 1; i < upper.length; i++) {
        const p0 = upper[i - 1], p1 = upper[i];
        c.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
      }
      c.lineTo(upper[upper.length - 1].x, upper[upper.length - 1].y);
      c.quadraticCurveTo(head.x + 5, head.y, lower[lower.length - 1].x, lower[lower.length - 1].y);
      for (let i = lower.length - 2; i >= 0; i--) {
        const p0 = lower[i + 1], p1 = lower[i];
        c.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
      }
      c.closePath();
      c.fill(); c.stroke();

      // Subtle curved chitinous annular rings, iridescent dorsal ridge & lateral parapodia bristles
      for (let i = 1; i < spine.length - 1; i++) {
        const pt = spine[i];
        const up = upper[i], lo = lower[i];
        // Annular segment crease curving smoothly across body width
        c.strokeStyle = 'rgba(15, 23, 42, 0.55)';
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(up.x, up.y);
        c.quadraticCurveTo(pt.x - 2.2, pt.y, lo.x, lo.y);
        c.stroke();

        // Subtle iridescent dorsal highlight
        c.strokeStyle = `${this.color}88`;
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(up.x - up.nx * 1.4, up.y - up.ny * 1.4);
        c.quadraticCurveTo(pt.x + up.nx * 2.2, pt.y + up.ny * 2.2, pt.x + 1.5, pt.y);
        c.stroke();

        // Fine sensory parapodia bristle tufts along outer flanks
        c.strokeStyle = `${this.accent}99`;
        c.lineWidth = 0.85;
        for (const side of [-1, 1]) {
          const ex = side > 0 ? up.x : lo.x;
          const ey = side > 0 ? up.y : lo.y;
          c.beginPath();
          c.moveTo(ex, ey);
          c.lineTo(ex - 2.2 + up.nx * side * 3.4, ey + up.ny * side * 3.4);
          c.stroke();
        }
      }

      // 3. Armored head plate, twitching antennae & articulated curved scythe mandibles
      const headAngle = Math.atan2(head.y - spine[spine.length - 2].y, head.x - spine[spine.length - 2].x);
      const jawOpen = 0.20 + this.alert * 0.52 + Math.sin(t * 4.5) * 0.06;
      c.save();
      c.translate(head.x, head.y);
      c.rotate(headAngle);

      // Articulated serrated scythe mandibles
      for (const m of [-1, 1]) {
        c.save();
        c.translate(2, m * 3.5);
        c.rotate(m * jawOpen);
        c.fillStyle = '#fef3c7';
        c.strokeStyle = '#78350f';
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(0, -m * 1.2);
        c.quadraticCurveTo(9, m * 3.8, 14, -m * 1.5);
        c.quadraticCurveTo(7, m * 0.4, 0, m * 1.5);
        c.closePath();
        c.fill(); c.stroke();
        c.restore();

        // Twitching sensory antennae
        c.strokeStyle = this.accent;
        c.lineWidth = 1.0;
        c.beginPath();
        c.moveTo(1, m * 4);
        c.quadraticCurveTo(7, m * 11, 11, m * (13 + Math.sin(t * 7 + m) * 2.2));
        c.stroke();
      }

      // Armored cephalic shield + glowing ocelli eyes
      c.fillStyle = '#1e1b4b';
      c.strokeStyle = this.color;
      c.lineWidth = 1.1;
      c.beginPath();
      c.ellipse(0, 0, 5.2, 6.2, 0, 0, TAU);
      c.fill(); c.stroke();
      c.fillStyle = '#fb7185';
      c.beginPath();
      c.arc(2.4, -2.5, 1.5, 0, TAU);
      c.arc(2.4, 2.5, 1.5, 0, TAU);
      c.fill();
      c.restore();

      // Front overlapping lip of fractured burrow rock framing the emerging body cleanly
      c.strokeStyle = theme.rockLight;
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(burrowX + 1, 0, 12.5, Math.PI * 0.62, Math.PI * 1.38);
      c.stroke();
    }

    c.restore();
  }
}

export class CavernDiscoveryNode {
  constructor(cfg) {
    this.kind = cfg.kind; // 'journal' | 'egg'
    this.x = cfg.x;
    this.y = cfg.y;
    this.tier = cfg.tier || 'cave';
    this.phase = cfg.phase || 0;
    this.radius = 20;
    this.collected = false;
    this.timer = 0;
  }

  update(dt) {
    this.timer += dt / 1000;
  }

  render(c, cameraY = 0) {
    if (this.collected) return;
    const drawY = this.y - cameraY + Math.sin(this.timer * 2.2 + this.phase) * 3.5;
    c.save();
    c.translate(this.x, drawY);
    if (this.kind === 'journal') {
      const aura = c.createRadialGradient(0, 0, 2, 0, 0, 26);
      aura.addColorStop(0, 'rgba(253, 230, 138, 0.55)');
      aura.addColorStop(1, 'rgba(253, 230, 138, 0)');
      c.fillStyle = aura;
      c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fill();
      c.rotate(Math.sin(this.timer * 1.4) * 0.14);
      c.fillStyle = '#fef3c7'; c.strokeStyle = '#92400e'; c.lineWidth = 1.6;
      c.beginPath(); c.rect(-10, -13, 20, 26); c.fill(); c.stroke();
      c.strokeStyle = '#b45309'; c.lineWidth = 1.1;
      for (const ly of [-7, -2, 3, 8]) {
        c.beginPath(); c.moveTo(-6, ly); c.lineTo(6, ly); c.stroke();
      }
      c.fillStyle = '#ef4444';
      c.beginPath(); c.arc(6, -9, 3, 0, TAU); c.fill();
    } else {
      // Mysterious glowing cave egg (standard cave, legendary gold, or god-tier astral prism!)
      const col = this.tier === 'godTier' ? '#f0abfc' : this.tier === 'legendary' ? '#fde047' : '#67e8f9';
      const aura = c.createRadialGradient(0, 0, 3, 0, 0, 34);
      aura.addColorStop(0, `${col}88`);
      aura.addColorStop(1, `${col}00`);
      c.fillStyle = aura;
      c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill();

      c.fillStyle = this.tier === 'godTier' ? '#1e1b4b' : '#f8fafc';
      c.strokeStyle = col;
      c.lineWidth = 2.2;
      c.beginPath();
      c.ellipse(0, 0, 11, 15, 0, 0, TAU);
      c.fill(); c.stroke();

      c.fillStyle = col;
      for (const [sx, sy, sr] of [[-4, -4, 2.3], [3, 2, 2.8], [-2, 6, 1.8]]) {
        c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
      }
    }
    c.restore();
  }
}
