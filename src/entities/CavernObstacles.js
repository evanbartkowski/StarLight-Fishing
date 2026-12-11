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
    this.damage = this.kind === 'crab' ? 1 : this.kind === 'carnivore' ? 1 : 1;
    this.knockback = this.kind === 'clam' ? 42 : 28;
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
    this.hasStingTrail = this.kind === 'jellyfish' && (cfg.hasStingTrail !== undefined ? Boolean(cfg.hasStingTrail) : (Math.round(Math.abs(this.homeX) + Math.abs(this.homeY)) % 2 === 0));
    this.stingTrail = [];
    this._stingTimer = 0.25;
    this.crabAmbushPhase = this.kind === 'crab' ? 'crouch' : null;
    this.crabAmbushTimer = 0;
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
      if (this.hasStingTrail) {
        for (let i = this.stingTrail.length - 1; i >= 0; i--) {
          this.stingTrail[i].life -= sec;
          if (this.stingTrail[i].life <= 0) this.stingTrail.splice(i, 1);
        }
        this._stingTimer -= sec;
        if (this._stingTimer <= 0) {
          this._stingTimer = 0.34;
          this.stingTrail.push({ x: this.x, y: this.y + 8, life: 3.2, maxLife: 3.2, radius: 11 });
          if (this.stingTrail.length > 10) this.stingTrail.shift();
        }
      }
    } else if (this.kind === 'crab') {
      const dist = hook ? Math.hypot(hook.x - this.x, hook.y - this.y) : 999;
      const dir = this.side === 'right' ? -1 : 1;
      const active = hook && ['DESCENDING', 'REELING'].includes(hook.state);
      this.crabAmbushTimer = Math.max(0, (this.crabAmbushTimer || 0) - sec);
      if (this.crabAmbushPhase === 'crouch') {
        this.alert = Math.max(0, this.alert - sec * 2.5);
        this.x += (this.homeX + dir * 2 - this.x) * Math.min(1, sec * 4);
        if (active && this.cooldown <= 0 && dist < 96) {
          this.crabAmbushPhase = 'telegraph';
          this.crabAmbushTimer = 0.28;
        }
      } else if (this.crabAmbushPhase === 'telegraph') {
        this.alert = 1;
        this.x = this.homeX + dir * 3 + Math.sin(this.timer * 48) * 1.4;
        if (this.crabAmbushTimer <= 0) {
          this.crabAmbushPhase = 'lunge';
          this.crabAmbushTimer = 0.42;
        }
      } else if (this.crabAmbushPhase === 'lunge') {
        this.alert = 1;
        this.x += (this.homeX + dir * 16 - this.x) * Math.min(1, sec * 14);
        if (this.crabAmbushTimer <= 0) {
          this.crabAmbushPhase = 'retreat';
          this.crabAmbushTimer = 1.6;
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
        if (hookActive && this.cooldown <= 0 && distToBase < 132) {
          const dx = hook.x - this.homeX;
          const dy = hook.y - this.homeY;
          const len = Math.max(1, Math.hypot(dx, dy));
          const reach = clamp(len + 14, 58, 94);
          this.strikeAngle = Math.atan2(dy, dx);
          this.strikeX = this.homeX + (dx / len) * reach;
          this.strikeY = this.homeY + (dy / len) * reach;
          this.strikeStartX = this.headX;
          this.strikeStartY = this.headY;
          this.vinePhase = 'windup';
          this.vineTimer = 0.50;
        }
      } else if (this.vinePhase === 'windup') {
        this.alert = 1;
        // Coil head back toward the cliff wall as an unmistakable telegraph before shooting out
        const p = 1 - this.vineTimer / 0.50;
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
                vx: Math.cos(a) * 155,
                vy: Math.sin(a) * 155,
                rot: 0,
                life: 1.4,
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
          this.cooldown = 1.95;
        }
      }
      this.x = this.headX;
      this.y = this.headY;
    } else if (this.kind === 'lurker') {
      const dist = hook ? Math.hypot(hook.x - this.x, hook.y - this.y) : 999;
      this.y = this.homeY + Math.sin(this.timer * 1.2) * 8;
      if (hook && ['DESCENDING', 'REELING'].includes(hook.state) && dist < 90 && this.cooldown <= 0) {
        this.alert = Math.min(1, this.alert + sec * 4.5);
        const pull = clamp(hook.x - this.homeX, -12, 12);
        this.x += (this.homeX + pull - this.x) * Math.min(1, sec * 3.8);
      } else {
        this.alert = Math.max(0, this.alert - sec * 2.2);
        this.x = this.homeX + Math.sin(this.timer * 0.9) * 10;
      }
    } else if (this.kind === 'urchin_mine') {
      const dist = hook ? Math.hypot(hook.x - this.x, hook.y - this.y) : 999;
      this.alert = dist < 84 ? Math.min(1, this.alert + sec * 4) : Math.max(0, this.alert - sec * 2);
    } else if (this.kind === 'stalker_worm') {
      const dist = hook ? Math.hypot(hook.x - this.x, hook.y - this.y) : 999;
      const dir = this.side === 'right' ? -1 : 1;
      if (hook && ['DESCENDING', 'REELING'].includes(hook.state) && dist < 85 && this.cooldown <= 0) {
        this.alert = Math.min(1, this.alert + sec * 5);
        this.x += (this.homeX + dir * 15 - this.x) * Math.min(1, sec * 5.2);
      } else {
        this.alert = Math.max(0, this.alert - sec * 2.4);
        this.x += (this.homeX + dir * 4 - this.x) * Math.min(1, sec * 3.0);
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
    if (this.kind === 'jellyfish' && this.stingTrail?.length && !(hook.stingSlowCooldown > 0)) {
      for (let i = this.stingTrail.length - 1; i >= 0; i--) {
        const node = this.stingTrail[i];
        if (Math.hypot(hook.x - node.x, hook.y - node.y) < (node.radius || 11) + 18) {
          this.stingTrail.splice(i, 1);
          hook.applyStingSlow?.(2.4, 0.48, particles);
          return { type: 'jelly_sting_slow' };
        }
      }
    }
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
      const pulse = 1 + Math.sin(t * 2.8) * 0.08;
      // Venomous trailing sting trail for sting-bearing cavern jellies
      if (this.hasStingTrail && this.stingTrail?.length) {
        c.save();
        for (const node of this.stingTrail) {
          const ratio = Math.max(0, Math.min(1, node.life / (node.maxLife || 3.2)));
          const lx = node.x - this.x;
          const ly = node.y - this.y;
          c.globalAlpha = ratio * 0.42;
          c.fillStyle = this.accent || '#e879f9';
          c.beginPath(); c.arc(lx, ly, (node.radius || 11) * (0.5 + ratio * 0.5), 0, TAU); c.fill();
          c.globalAlpha = ratio * 0.85;
          c.fillStyle = '#fae8ff';
          c.beginPath(); c.arc(lx, ly, 2.1, 0, TAU); c.fill();
        }
        c.restore();
      }
      // Soft bioluminescent aura
      const aura = c.createRadialGradient(0, -4, 3, 0, -4, 36);
      aura.addColorStop(0, `${this.color}66`);
      aura.addColorStop(1, `${this.color}00`);
      c.fillStyle = aura;
      c.beginPath(); c.arc(0, -4, 36, 0, TAU); c.fill();

      // Trailing sting tentacles
      for (let i = -3; i <= 3; i++) {
        c.strokeStyle = i % 2 ? this.accent : this.color;
        c.lineWidth = i === 0 ? 2 : 1.4;
        c.beginPath();
        c.moveTo(i * 4, 2);
        c.bezierCurveTo(i * 5 + Math.sin(t * 3 + i) * 5, 13, i * 3 - Math.cos(t * 2.5 + i) * 6, 22, i * 4 + Math.sin(t * 2 + i) * 4, 30);
        c.stroke();
      }
      // Dome bell
      c.fillStyle = this.color;
      c.strokeStyle = '#ffffffaa';
      c.lineWidth = 1.4;
      c.beginPath();
      c.ellipse(0, -4, 18 * pulse, 13 / pulse, 0, Math.PI, TAU);
      c.quadraticCurveTo(0, 4, -18 * pulse, -4);
      c.fill(); c.stroke();
      // Bell photophore spots
      c.fillStyle = this.accent;
      for (const sx of [-7, 0, 7]) {
        c.beginPath(); c.arc(sx, -8, 2.2, 0, TAU); c.fill();
      }
    } else if (this.kind === 'crab') {
      const facing = this.side === 'right' ? -1 : 1;
      const crouchScaleY = this.crabAmbushPhase === 'crouch' ? 0.78 : this.crabAmbushPhase === 'telegraph' ? .86 : this.crabAmbushPhase === 'lunge' ? 1.06 : 1;
      c.scale(facing, crouchScaleY);
      // Carved rock-wall shelf bracket anchoring crab flush into cliff wall
      c.fillStyle = '#1e293b';
      c.beginPath(); c.ellipse(-10, 12, 22, 8, 0, 0, TAU); c.fill();
      c.fillStyle = '#334155';
      c.beginPath(); c.ellipse(2, 12, 20, 6.5, 0, 0, TAU); c.fill();
      // Scuttling armored legs
      c.strokeStyle = '#fb7185';
      c.lineWidth = 2.6;
      for (const lx of [-14, -7, 7, 14]) {
        const lift = Math.sin(t * 7 + lx) * 2.5;
        c.beginPath(); c.moveTo(lx * 0.6, 4); c.lineTo(lx, 10 + lift); c.stroke();
      }
      // Snapping pincers raised when alert
      const clawRaise = this.alert * 7 + Math.sin(t * 5) * 2;
      c.fillStyle = '#f43f5e'; c.strokeStyle = '#fecdd3'; c.lineWidth = 1.3;
      for (const sx of [-17, 17]) {
        c.beginPath();
        c.arc(sx, -4 - clawRaise, 6.5, 0.4, TAU - 0.4);
        c.lineTo(sx, -4 - clawRaise);
        c.closePath(); c.fill(); c.stroke();
      }
      // Carapace shell & crystal barnacles
      c.fillStyle = '#e11d48';
      c.beginPath(); c.ellipse(0, 1, 16, 10, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = this.accent;
      c.beginPath(); c.arc(-4, -2, 3, 0, TAU); c.arc(4, 0, 2.2, 0, TAU); c.fill();
      // Angry stalked eyes
      c.fillStyle = '#fde047';
      c.beginPath(); c.arc(-6, -9, 2.5, 0, TAU); c.arc(6, -9, 2.5, 0, TAU); c.fill();
    } else if (this.kind === 'carnivore') {
      const facing = this.side === 'right' ? -1 : 1;
      const headDx = (this.headX ?? this.x) - this.x;
      const headDy = (this.headY ?? this.y) - this.y;
      const rootOffsetX = this.homeX - this.x;
      const rootOffsetY = this.homeY - this.y;

      // Translucent telegraph sightline during windup so players can dodge the shot
      if (this.vinePhase === 'windup') {
        c.save();
        c.strokeStyle = 'rgba(251, 113, 133, 0.52)';
        c.lineWidth = 2;
        if (typeof c.setLineDash === 'function') c.setLineDash([5, 5]);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(this.strikeX - this.x, this.strikeY - this.y);
        c.stroke();
        if (typeof c.setLineDash === 'function') c.setLineDash([]);
        c.restore();
      }

      // Root socket anchored deep in cave wall + stretchy thorny vine connecting wall root to flying jaw head
      c.save();
      c.translate(rootOffsetX, rootOffsetY);
      c.save();
      c.scale(facing, 1);
      c.fillStyle = '#1e293b';
      c.beginPath(); c.ellipse(-14, 6, 13, 9, 0, 0, TAU); c.fill();
      c.fillStyle = '#14532d';
      c.beginPath(); c.ellipse(-4, 2, 7.5, 6.5, 0, 0, TAU); c.fill();
      c.restore();

      const vineSpanX = -rootOffsetX + headDx;
      const vineSpanY = -rootOffsetY + headDy;
      const vineLen = Math.hypot(vineSpanX, vineSpanY);
      const bend = Math.sin(t * 5) * Math.min(8, vineLen * 0.14);
      const nx = vineLen > 1 ? -vineSpanY / vineLen : 0;
      const ny = vineLen > 1 ? vineSpanX / vineLen : -1;
      const ctrlX = vineSpanX * 0.5 + nx * bend;
      const ctrlY = vineSpanY * 0.5 + ny * bend;

      c.strokeStyle = '#15803d'; c.lineWidth = 5.4;
      c.beginPath(); c.moveTo(-facing * 4, 0); c.quadraticCurveTo(ctrlX, ctrlY, vineSpanX, vineSpanY); c.stroke();
      c.strokeStyle = '#4ade80'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-facing * 4, -1); c.quadraticCurveTo(ctrlX, ctrlY - 1, vineSpanX, vineSpanY); c.stroke();

      // Thorns & tiny leaves spaced along extended Mario vine stem
      const segments = Math.max(2, Math.min(7, Math.floor(vineLen / 18)));
      for (let i = 1; i < segments; i++) {
        const u = i / segments;
        const px = (1 - u) * (1 - u) * (-facing * 4) + 2 * (1 - u) * u * ctrlX + u * u * vineSpanX;
        const py = 2 * (1 - u) * u * ctrlY + u * u * vineSpanY;
        const thornSide = i % 2 === 0 ? 1 : -1;
        c.fillStyle = '#22c55e';
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px + nx * thornSide * 7, py + ny * thornSide * 7 - 2);
        c.lineTo(px + nx * thornSide * 2, py + ny * thornSide * 2 + 4);
        c.closePath(); c.fill();
      }
      c.restore();

      // Drawn snapping Venus flytrap projectiles
      for (const pr of this.projectiles || []) {
        c.save();
        c.translate(pr.x - this.x, pr.y - this.y);
        c.rotate(pr.rot);
        c.fillStyle = '#e11d48'; c.strokeStyle = '#fef08a'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(0, 0, pr.radius || 9, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#ffffff';
        for (let a = 0; a < 4; a++) {
          const ang = a * Math.PI * 0.5;
          c.beginPath();
          c.moveTo(Math.cos(ang - 0.25) * 6, Math.sin(ang - 0.25) * 6);
          c.lineTo(Math.cos(ang) * 12, Math.sin(ang) * 12);
          c.lineTo(Math.cos(ang + 0.25) * 6, Math.sin(ang + 0.25) * 6);
          c.closePath(); c.fill();
        }
        c.restore();
      }

      // Snap head oriented directly along strike angle
      const jawGap = this.vinePhase === 'shoot'
        ? 0.85
        : (this.biteProgress > 0.25 ? 0.08 : (this.vinePhase === 'windup' ? 0.92 : 0.52 + 0.18 * Math.sin(t * 2.6)));
      c.save();
      c.translate(headDx, headDy);
      c.rotate(this.strikeAngle || 0);
      // Glowing bait nectar core inside jaws
      c.fillStyle = `${this.accent}66`;
      c.beginPath(); c.arc(8, 0, this.vinePhase === 'windup' ? 14 : 10, 0, TAU); c.fill();
      c.fillStyle = '#fef08a';
      c.beginPath(); c.arc(8, 0, 3.3, 0, TAU); c.fill();
      // Polka-spotted Mario Piranha/Flytrap jaw petals + interlocking white fangs
      for (const s of [-1, 1]) {
        c.save();
        c.rotate(s * jawGap);
        c.fillStyle = '#9f1239'; c.strokeStyle = '#fda4af'; c.lineWidth = 1.5;
        c.beginPath();
        c.ellipse(10, 0, 14.5, 8, 0, 0, TAU);
        c.fill(); c.stroke();
        c.fillStyle = '#ffe4e6';
        c.beginPath(); c.arc(6, s * 2, 1.9, 0, TAU); c.arc(13, s * 1.4, 1.5, 0, TAU); c.fill();
        c.fillStyle = '#fef9c3';
        for (let tx = 1; tx <= 19; tx += 4.5) {
          c.beginPath();
          c.moveTo(tx - 2, -s * 4); c.lineTo(tx, -s * 9.5); c.lineTo(tx + 2, -s * 4);
          c.fill();
        }
        c.restore();
      }
      c.restore();
    } else if (this.kind === 'clam') {
      const open = this.openAmount;
      const quiver = (open >= 0.34 && open < 0.58) ? Math.sin(t * 32) * 1.6 : 0;
      // Attached sideways to cave wall so shell hinges open horizontally into cave water
      c.scale(this.side === 'right' ? -1 : 1, 1);
      c.rotate(Math.PI / 2);
      c.translate(quiver, -2);
      // Stone barnacle holdfast socket cementing clam hinge straight onto rock wall
      c.fillStyle = '#1e293b';
      c.beginPath(); c.ellipse(0, 13, 27, 8, 0, 0, TAU); c.fill();
      c.fillStyle = '#334155';
      c.beginPath(); c.arc(-15, 11, 4, 0, TAU); c.arc(14, 11, 3.5, 0, TAU); c.fill();
      // Open glow aura when pearl is exposed
      if (open >= 0.58 && !this.harvested) {
        const pAura = c.createRadialGradient(0, -4, 3, 0, -4, 42);
        pAura.addColorStop(0, 'rgba(254, 240, 138, 0.58)');
        pAura.addColorStop(1, 'rgba(254, 240, 138, 0)');
        c.fillStyle = pAura;
        c.beginPath(); c.arc(0, -4, 42, 0, TAU); c.fill();
      }
      // Wall-mounted scalloped base shell
      c.fillStyle = '#7c3aed';
      c.strokeStyle = this.color;
      c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(0, 7, 25, 11, 0, 0, Math.PI);
      c.quadraticCurveTo(0, 2, -25, 7);
      c.fill(); c.stroke();
      // Exposed giant pearl + gemstone cluster while open
      if (open > 0.36 && !this.harvested) {
        c.save();
        c.globalAlpha = Math.min(1, (open - 0.36) * 2.5);
        c.fillStyle = '#fef9c3'; c.strokeStyle = '#fde047'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(0, -2, 7.5, 0, TAU); c.fill(); c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(-2.5, -4.5, 2.4, 0, TAU); c.fill();
        // Side gemstone shard
        c.fillStyle = this.accent;
        c.beginPath(); c.moveTo(11, 2); c.lineTo(15, -5); c.lineTo(19, 2); c.lineTo(15, 6); c.closePath(); c.fill();
        c.restore();
      }
      // Hinged front scalloped shell swinging outward from the wall
      c.save();
      c.translate(-18, 4);
      c.rotate(-open * 1.05);
      c.fillStyle = '#9333ea'; c.strokeStyle = this.color; c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(18, -3, 25, 11, 0, Math.PI, TAU);
      c.quadraticCurveTo(18, 3, -7, -3);
      c.fill(); c.stroke();
      // Scallop shell ribs
      c.strokeStyle = 'rgba(248, 250, 252, 0.35)'; c.lineWidth = 1;
      for (const rx of [6, 12, 18, 24, 30]) {
        c.beginPath(); c.moveTo(rx, -11); c.lineTo(18, 1); c.stroke();
      }
      c.restore();
    } else if (this.kind === 'lurker') {
      const facing = this.side === 'right' ? -1 : 1;
      c.scale(facing, 1);
      // Soft abyssal lantern glow
      const lAura = c.createRadialGradient(20, -14, 2, 20, -14, 28);
      lAura.addColorStop(0, `${this.color}66`);
      lAura.addColorStop(1, `${this.color}00`);
      c.fillStyle = lAura;
      c.beginPath(); c.arc(20, -14, 28, 0, TAU); c.fill();
      // Shimmering crystal fins
      c.fillStyle = this.accent;
      c.beginPath();
      c.moveTo(-14, 0); c.lineTo(-28, -11); c.lineTo(-22, 0); c.lineTo(-27, 11); c.closePath();
      c.fill();
      // Armored angler body & hinged crystal jaw
      c.fillStyle = '#1e293b'; c.strokeStyle = this.color; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(0, 0, 20, 14, 0, 0, TAU); c.fill(); c.stroke();
      const bite = this.alert * 0.28 + Math.sin(t * 3.5) * 0.08;
      c.strokeStyle = '#fef9c3'; c.lineWidth = 1.4;
      for (let fx = 6; fx <= 16; fx += 5) {
        c.beginPath(); c.moveTo(fx, -4 - bite * 6); c.lineTo(fx + 2, 1); c.moveTo(fx, 5 + bite * 6); c.lineTo(fx + 2, 0); c.stroke();
      }
      // Arching dorsal illicium lure + glowing pearl esca
      c.strokeStyle = this.color; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(4, -12); c.quadraticCurveTo(16, -24, 21, -14 + Math.sin(t * 3) * 2); c.stroke();
      c.fillStyle = '#fef9c3';
      c.beginPath(); c.arc(21, -14 + Math.sin(t * 3) * 2, 3.6, 0, TAU); c.fill();
      // Glowing eye
      c.fillStyle = '#fb7185';
      c.beginPath(); c.arc(10, -5, 2.8, 0, TAU); c.fill();
    } else if (this.kind === 'urchin_mine') {
      const facing = this.side === 'right' ? -1 : 1;
      c.scale(facing, 1);
      // Stone wall anchor pad behind urchin
      c.fillStyle = '#1e293b';
      c.beginPath(); c.ellipse(-12, 0, 12, 16, 0, 0, TAU); c.fill();
      const spineExtend = 1 + 0.22 * (this.alert + Math.sin(t * 2.4) * 0.5 + 0.5);
      // Radial razor crystal spines
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        const len = (i % 2 ? 23 : 18) * spineExtend;
        c.fillStyle = i % 2 ? this.accent : this.color;
        c.beginPath();
        c.moveTo(Math.cos(a - 0.14) * 9, Math.sin(a - 0.14) * 9);
        c.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        c.lineTo(Math.cos(a + 0.14) * 9, Math.sin(a + 0.14) * 9);
        c.closePath();
        c.fill();
      }
      // Faceted armored test & bioluminescent cracks
      c.fillStyle = '#312e81'; c.strokeStyle = this.color; c.lineWidth = 1.5;
      c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#fef08a';
      c.beginPath(); c.arc(3, -3, 2.3, 0, TAU); c.arc(3, 3, 2.3, 0, TAU); c.fill();
    } else if (this.kind === 'stalker_worm') {
      const facing = this.side === 'right' ? -1 : 1;
      c.scale(facing, 1);
      // Dark rocky burrow fissure rim on wall
      c.fillStyle = '#0f172a'; c.strokeStyle = '#334155'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(-15, 0, 9, 17, 0, 0, TAU); c.fill(); c.stroke();
      // Segmented iridescent armored body emerging from fissure
      for (let s = 0; s < 4; s++) {
        c.fillStyle = s % 2 ? '#7c3aed' : '#4338ca';
        c.strokeStyle = this.color; c.lineWidth = 1.2;
        c.beginPath(); c.ellipse(-10 + s * 6, Math.sin(t * 4 + s) * 1.5, 7, 9 - s * 0.6, 0, 0, TAU); c.fill(); c.stroke();
      }
      // Sensory antennae twitching + twin curved scythe mandibles
      const jawOpen = 0.25 + this.alert * 0.45 + Math.sin(t * 5) * 0.08;
      c.strokeStyle = '#fef08a'; c.lineWidth = 2.2;
      for (const m of [-1, 1]) {
        c.beginPath();
        c.moveTo(10, m * 4);
        c.quadraticCurveTo(21, m * (9 + jawOpen * 12), 25, m * (2 + jawOpen * 5));
        c.stroke();
        c.strokeStyle = this.accent; c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(8, m * 5); c.quadraticCurveTo(14, m * 14, 18, m * (16 + Math.sin(t * 7 + m) * 2)); c.stroke();
        c.strokeStyle = '#fef08a'; c.lineWidth = 2.2;
      }
      c.fillStyle = '#f43f5e';
      c.beginPath(); c.arc(10, -3, 2.1, 0, TAU); c.arc(10, 3, 2.1, 0, TAU); c.fill();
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
