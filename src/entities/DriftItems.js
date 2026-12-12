// DriftItems.js — Floating bottles with messages, craftable driftwood, and rare realm-specific surface flotsam
import { getRandomBottleMessage, DRIFTWOOD_BOBBERS } from '../data/DriftMessages.js';
import { FLOTSAM_PHYSICS, pickRealmFlotsamMeta, drawFloatingFlotsam } from '../rendering/FloatingFlotsamArt.js';

export class DriftBottle {
  constructor(x, y, { message, direction, random = Math.random, reducedMotion = false } = {}) {
    this.x = x;
    this.y = y;
    this.baseY = y;
    this.speed = (direction || (random() < 0.5 ? 1 : -1)) * (6 + random() * 5);
    this.bobTimer = random() * Math.PI * 2;
    this.age = 0;
    this.reducedMotion = reducedMotion;
    this.radius = 16;
    this.type = 'bottle';

    // Pick a random message
    this.message = message || getRandomBottleMessage({ random });

    // Color variant (sea green or clear aqua glass)
    this.tint = ['#48b99a', '#5ed3c0', '#88a8e8', '#65bdb4', '#b8a4d9', '#d5a26c', '#9298d9'][(this.message.realmId || 1) - 1];
  }

  update(dt, surfaceY) {
    const sec = dt / 1000;
    this.age += sec;
    if (!this.reducedMotion) this.bobTimer += sec * 1.1;
    this.x += this.speed * sec;
    this.y = surfaceY + Math.sin(this.bobTimer) * 4 - 4;
  }

  render(ctx, cameraY = 0) {
    const drawY = this.y - cameraY;
    const angle = Math.sin(this.bobTimer * .7) * .2 + .38;

    // A short broken reflection and two soft ripples anchor the glass to the water.
    ctx.save();
    ctx.translate(this.x, drawY + 15);
    ctx.fillStyle = this.tint;
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = .12 - i * .023;
      ctx.fillRect(-5 + Math.sin(this.bobTimer + i) * 2, i * 3, 10 - i, 1.7);
    }
    ctx.globalAlpha = .25;
    ctx.strokeStyle = '#c8d9c4'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.ellipse(0, -3, 17, 3, 0, .2, Math.PI - .2); ctx.stroke();
    ctx.globalAlpha = .12;
    ctx.beginPath(); ctx.ellipse(1, 0, 23, 4, 0, Math.PI + .15, Math.PI * 2 - .15); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(this.x, drawY);
    ctx.rotate(angle);

    // Bottle glass body
    const glass = ctx.createLinearGradient(-8, 0, 8, 0);
    glass.addColorStop(0, '#0d363e'); glass.addColorStop(.4, this.tint); glass.addColorStop(1, '#123a49');
    ctx.fillStyle = glass;
    ctx.globalAlpha = .94;
    ctx.beginPath();
    ctx.ellipse(0, 2, 7, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = this.tint; ctx.lineWidth = .9; ctx.stroke();

    // Bottle neck
    ctx.fillRect(-3, -15, 6, 8);

    // Cork stopper
    ctx.fillStyle = '#b45309';
    ctx.globalAlpha = 1.0;
    ctx.fillRect(-3.5, -18, 7, 4);
    ctx.strokeStyle = '#f2d197'; ctx.lineWidth = .8;
    ctx.strokeRect(-3.5, -18, 7, 4);

    // Rolled parchment inside
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(0, 2, 3, 7, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a45d43'; ctx.fillRect(-3, 0, 6, 2);

    // Glass shine highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(2, 2, 8, -Math.PI * 0.4, 0);
    ctx.stroke();

    ctx.restore();

    // Four bounded points of celestial dust; no particle allocations or extra loop.
    ctx.save();
    ctx.strokeStyle = '#f5dfa2'; ctx.lineWidth = .8;
    for (let i = 0; i < 4; i++) {
      const phase = this.bobTimer * .5 + i * 1.57;
      const x = this.x + Math.cos(phase) * (15 + i * 3), y = drawY - 6 + Math.sin(phase * 1.3) * 15;
      const size = i === 0 ? 2.7 : 1.3;
      ctx.globalAlpha = .12 + (Math.sin(phase * 1.8) + 1) * .16;
      ctx.beginPath();ctx.moveTo(x - size, y);ctx.lineTo(x + size, y);ctx.moveTo(x, y - size);ctx.lineTo(x, y + size);ctx.stroke();
    }
    ctx.restore();
  }

  hitTest(worldX, worldY) {
    const dx = worldX - this.x;
    const dy = worldY - this.y;
    return (dx * dx + dy * dy) < 24 * 24;
  }
}

export class DriftWood {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.baseY = y;
    this.speed = (Math.random() < 0.5 ? 1 : -1) * (8 + Math.random() * 6);
    this.bobTimer = Math.random() * Math.PI * 2;
    this.radius = 18;
    this.type = 'driftwood';

    // Random bobber that can be carved from this driftwood
    this.bobber = DRIFTWOOD_BOBBERS[Math.floor(Math.random() * DRIFTWOOD_BOBBERS.length)];
  }

  update(dt, surfaceY) {
    const sec = dt / 1000;
    this.bobTimer += sec * 1.8;
    this.x += this.speed * sec;
    this.y = surfaceY + Math.sin(this.bobTimer * 0.8) * 3 - 2;
  }

  render(ctx, cameraY = 0) {
    const drawY = this.y - cameraY;
    const angle = Math.sin(this.bobTimer * 0.7) * 0.18;

    // Subtle waterline ripples so driftwood blends cohesively with the ocean surface.
    ctx.save();
    ctx.translate(this.x, drawY + 8);
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = '#c8dde4';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 3, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(this.x, drawY);
    ctx.rotate(angle);

    // Weathered cedar log
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-16, -5, 32, 10, 4);
    ctx.fill();

    // Wood grain lines
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-12, -2); ctx.lineTo(12, -2);
    ctx.moveTo(-10, 2); ctx.lineTo(10, 2);
    ctx.stroke();

    // Green sea moss patch
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(-4, -4, 3, 0, Math.PI);
    ctx.fill();

    ctx.restore();
  }

  hitTest(worldX, worldY) {
    const dx = worldX - this.x;
    const dy = worldY - this.y;
    return (dx * dx + dy * dy) < 24 * 24;
  }
}

export class DriftFlotsam {
  constructor(x, y, { realmId = 1, meta = null, direction, random = Math.random, reducedMotion = false } = {}) {
    this.realmId = realmId;
    this.meta = meta || pickRealmFlotsamMeta(realmId, random);
    this.kind = this.meta.kind;
    this.type = 'flotsam';
    const phys = FLOTSAM_PHYSICS[this.kind] || FLOTSAM_PHYSICS.wooden_barrel;
    this.phys = phys;
    this.x = x;
    this.y = y;
    this.baseY = y;
    const dir = direction || (random() < 0.5 ? 1 : -1);
    this.speed = dir * (phys.speedMin + random() * (phys.speedMax - phys.speedMin));
    this.bobTimer = random() * Math.PI * 2;
    this.age = 0;
    this.reducedMotion = reducedMotion;
    this.radius = phys.radius;
  }

  update(dt, surfaceY) {
    const sec = dt / 1000;
    this.age += sec;
    if (!this.reducedMotion) this.bobTimer += sec * this.phys.bobSpeed;
    this.x += this.speed * sec;
    this.y = surfaceY + Math.sin(this.bobTimer) * this.phys.bobAmp - 3;
  }

  render(ctx, cameraY = 0) {
    drawFloatingFlotsam(ctx, this, cameraY);
  }

  hitTest(worldX, worldY) {
    const dx = worldX - this.x;
    const dy = worldY - this.y;
    const hitR = Math.max(26, this.radius + 4);
    return (dx * dx + dy * dy) < hitR * hitR;
  }
}

export class DriftItemManager {
  constructor(worldWidth, surfaceY, { random = Math.random } = {}) {
    this.worldWidth = worldWidth;
    this.surfaceY = surfaceY;
    this.items = [];
    this.random = random;
    this.realmId = 1;
    this.spawnTimer = 90 + this.random() * 90;
  }

  setContext(realmId, saveSystem) {
    const accountKey = saveSystem?.getActiveStorageKey?.() || saveSystem?.storageKey || 'guest';
    if (this.realmId !== realmId || this.accountKey !== accountKey) {
      this.items = [];
      this.spawnTimer = 90 + this.random() * 90;
    }
    this.realmId = realmId;
    this.accountKey = accountKey;
    this.saveSystem = saveSystem;
  }

  resize(worldWidth) {
    this.worldWidth = worldWidth;
  }

  update(dt, surfaceY, surfaceActive = true) {
    // Keep a waiting discovery safe while the player fishes or reads a modal.
    if (!surfaceActive) return;
    const sec = dt / 1000;
    this.surfaceY = surfaceY;
    this.spawnTimer -= sec;

    // An irregular quiet interval, with only one drift item on the water at a time.
    if (this.spawnTimer <= 0 && this.items.length < 1) {
      this.spawnTimer = 150 + this.random() * 150;
      const fromLeft = this.random() < .5;
      const x = fromLeft ? 22 : this.worldWidth - 22;
      const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !!globalThis.__starlightSettings?.reducedMotion || false;
      const roll = this.random();
      if (roll < .28) {
        const message = getRandomBottleMessage({ realmId: this.realmId,
          discoveredIds: (this.saveSystem?.getBottleMessages?.() || []).map(entry => entry.id), random: this.random });
        this.items.push(new DriftBottle(x, surfaceY, { message, direction: fromLeft ? 1 : -1,
          random: this.random, reducedMotion }));
      } else if (roll < .39) {
        this.items.push(new DriftFlotsam(x, surfaceY, {
          realmId: this.realmId,
          direction: fromLeft ? 1 : -1,
          random: this.random,
          reducedMotion,
        }));
      } else {
        const wood = new DriftWood(x, surfaceY);
        wood.speed = Math.abs(wood.speed) * (fromLeft ? 1 : -1);
        this.items.push(wood);
      }
    }

    // Update items
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.update(dt, surfaceY);

      // Despawn if drifted completely off screen
      if (it.x < -80 || it.x > this.worldWidth + 80 || it.age > 180) {
        this.items.splice(i, 1);
      }
    }
  }

  render(ctx, cameraY = 0) {
    this.items.forEach((it) => it.render(ctx, cameraY));
  }

  checkPickup(worldX, worldY) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (it.hitTest(worldX, worldY)) {
        this.items.splice(i, 1);
        if (it.type === 'bottle') {
          return { type: 'bottle', message: it.message };
        } else if (it.type === 'driftwood') {
          return { type: 'driftwood', data: { bobber: it.bobber } };
        } else if (it.type === 'flotsam') {
          return { type: 'flotsam', data: it.meta, kind: it.kind, realmId: it.realmId };
        }
      }
    }
    return null;
  }

  hoveredItem(worldX, worldY) {
    if (!Number.isFinite(worldX) || !Number.isFinite(worldY)) return null;
    for (let i = this.items.length - 1; i >= 0; i--) if (this.items[i].hitTest(worldX, worldY)) return this.items[i];
    return null;
  }
}
