import { AquariumMigration } from './AquariumMigration.js';
import { aquariumDaylight, paintAquariumDaylight } from './AquariumDaylight.js';
import { fishBehavior, fishBehaviorProfile, fishSwimBounds } from './SanctuaryFishBehavior.js';
import { SanctuarySkyFrame, aquariumTankRect } from './SanctuarySkyFrame.js';
import { premiumLook } from './GemShopArt.js';
import { drawCollectionAquarium } from './CollectionArtwork.js';
import { sanctuaryVistaRevision, drawSanctuaryHabitatMotion } from './SanctuaryVistas.js';
import { drawCrystalSparks, drawSanctuaryReward } from './SanctuaryRewardArtwork.js';
import { SanctuaryWater } from './SanctuaryWater.js';
import { drawFoodMorsel } from './SanctuaryFoodArtwork.js';
import { specimen } from '../ui/CatchCard.js';
import { drawRelicArtifact } from './RelicArtwork.js';
import { RELIC_TYPES } from '../data/RelicsData.js';
import { drawTreasureArtwork } from './TreasureArtwork.js';
import { SANCTUARY_DECOR, SANCTUARY_BACKGROUNDS, SANCTUARY_FOODS } from '../../functions/shared/SanctuaryCatalog.js';
import { growthFraction, speciesInfo, isResidentFish } from '../../functions/shared/SanctuaryModel.js';
import { drawSanctuaryDecor, drawSanctuaryBackground } from './SanctuaryArtwork.js';
import { oval, line, TAU } from './CreatureInk.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function sanctuaryRelativeScale(actor, residentCount, tw, th) {
  const fish = actor.fish;
  const raw = Math.max(0.45, actor.baseScale || 1);
  const species = fish.species || {};
  const seahorseAdj = (species.shape === 'seahorse' && ['common', 'uncommon'].includes(fish.rarity)) ? 0.86 : 1;
  // Preserve distinct relative sizes across tiny minnows, mid-sized reef swimmers, and huge leviathans without overcrowding.
  const tierScaled = raw <= 1.0
    ? 0.50 + raw * 0.36
    : raw <= 2.0
      ? 0.86 + (raw - 1.0) * 0.52
      : 1.38 + Math.pow(raw - 2.0, 0.74) * 0.54;
  const bounds = fish.artworkBounds || { width: 85, height: 60 };
  const crowd = residentCount <= 8 ? 1 : Math.max(0.75, 1 - (residentCount - 8) * 0.0085);
  const span = Math.min(tw, th * 1.65);
  const share = species.shape === 'mermaid' ? 0.23 : (residentCount > 18 ? 0.32 : 0.38);
  const maxByWidth = (span * share) / Math.max(48, bounds.width);
  const maxByHeight = (th * 0.42) / Math.max(38, bounds.height);
  return Math.max(0.38, Math.min(tierScaled * seahorseAdj * crowd, maxByWidth, maxByHeight));
}

export class SanctuaryScene {
  constructor(canvas, source, callbacks = {}) {
    this.canvas = canvas;
    this.c = canvas.getContext('2d');
    this.source = source;
    this.callbacks = callbacks;
    this.actors = new Map();
    this.food = [];
    this.flashes = [];
    this.labels = [];
    this.awakenings = new Map();
    this.water = new SanctuaryWater();
    this.migration = new AquariumMigration();
    this.skyFrame = new SanctuarySkyFrame();
    this.uiInsets = null;
    this._displayTier = Math.max(1, Number(source?.state?.tier) || 1);
    this._prevTank = null;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced = this.motion.matches || !!globalThis.__starlightSettings?.reducedMotion;
    this.last = performance.now();
    this.frame = 0;
    this._lastTickMs = this.last;
    this._destroyed = false;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
    this.sync();
    this.draw(performance.now() / 1000);
    this.loop = this.loop.bind(this);
    this.onWake = () => {
      if (this._destroyed || document.hidden) return;
      const now = performance.now();
      this.last = now;
      this.frame = 0;
      if (now - this._lastTickMs > 150) {
        this._lastTickMs = now;
        cancelAnimationFrame(this.raf);
        this.raf = requestAnimationFrame(this.loop);
      }
    };
    document.addEventListener('visibilitychange', this.onWake);
    window.addEventListener('focus', this.onWake);
    window.addEventListener('pageshow', this.onWake);
    this.heartbeat = setInterval(() => {
      if (!this._destroyed && !document.hidden && performance.now() - this._lastTickMs > 2200) {
        this.last = performance.now();
        this.frame = 0;
        this._lastTickMs = this.last;
        cancelAnimationFrame(this.raf);
        this.raf = requestAnimationFrame(this.loop);
      }
    }, 2500);
    this.raf = requestAnimationFrame(this.loop);
  }

  targetTier() {
    const raw = Number(this.state?.tier);
    return Number.isFinite(raw) ? clamp(raw, 0, 6) : 1;
  }

  setUiInsets(insets) {
    if (!insets) {
      this.uiInsets = null;
      return;
    }
    const next = {
      top: Math.max(0, Math.ceil(insets.top || 0)),
      bottom: Math.max(0, Math.ceil(insets.bottom || 0)),
      left: Math.max(0, Math.ceil(insets.left || 0)),
      right: Math.max(0, Math.ceil(insets.right || 0)),
    };
    const cur = this.uiInsets;
    if (cur && cur.top === next.top && cur.bottom === next.bottom && cur.left === next.left && cur.right === next.right) return;
    this.uiInsets = next;
    this.cacheKey = null;
  }

  tankRect() {
    const tier = Number.isFinite(this._displayTier) ? this._displayTier : this.targetTier();
    return aquariumTankRect(this.w, this.h, tier, this.uiInsets);
  }

  toTankNorm(x, y, tank = this.tankRect()) {
    return {
      x: (x - tank.x) / Math.max(1, tank.w),
      y: (y - tank.y) / Math.max(1, tank.h),
    };
  }

  fromTankNorm(nx, ny, tank = this.tankRect()) {
    return {
      x: tank.x + nx * tank.w,
      y: tank.y + ny * tank.h,
    };
  }

  isPointInTank(point, pad = 6) {
    const tank = this.tankRect();
    return point.x >= tank.x + pad && point.x <= tank.x + tank.w - pad && point.y >= tank.y + pad && point.y <= tank.y + tank.h - pad;
  }

  decorScale(scale = 1, tank = this.tankRect()) {
    return scale * Math.min(1.4, Math.max(0.66, tank.w / 960));
  }

  decorAt(point, placements = this.state?.placements || []) {
    const tank = this.tankRect();
    return [...placements].sort((a, b) => b.layer - a.layer).find(p => {
      const item = SANCTUARY_DECOR[p.catalogId];
      if (!item) return false;
      const s = this.decorScale(p.scale, tank);
      const px = tank.x + p.x * tank.w;
      const py = tank.y + p.y * tank.h;
      return Math.abs(point.x - px) < item.width * s * 0.5 && point.y >= py - item.height * s && point.y <= py + 10;
    });
  }

  pointToScreen(x, y) {
    return { x, y, scale: 1 };
  }

  remapActorsForTank(nextTank) {
    const prev = this._prevTank;
    if (prev && (prev.x !== nextTank.x || prev.y !== nextTank.y || prev.w !== nextTank.w || prev.h !== nextTank.h)) {
      for (const a of this.actors.values()) {
        const nx = clamp((a.x - prev.x) / Math.max(1, prev.w), 0.08, 0.92);
        const ny = clamp((a.y - prev.y) / Math.max(1, prev.h), 0.2, 0.88);
        a.x = nextTank.x + nx * nextTank.w;
        a.y = nextTank.y + ny * nextTank.h;
        if (a.fish) {
          a.fish.x = a.x;
          a.fish.y = a.y;
        }
      }
      for (const f of this.food) {
        const nx = clamp((f.x - prev.x) / Math.max(1, prev.w), 0.04, 0.96);
        const ny = clamp((f.y - prev.y) / Math.max(1, prev.h), 0.06, 0.94);
        f.x = nextTank.x + nx * nextTank.w;
        f.y = nextTank.y + ny * nextTank.h;
      }
    }
    this._prevTank = { x: nextTank.x, y: nextTank.y, w: nextTank.w, h: nextTank.h };
  }

  resize() {
    const box = this.canvas.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0) return;
    this.displayWidth = box.width;
    this.displayHeight = box.height;
    this.w = Math.max(640, box.width);
    this.h = Math.max(260, box.height) * this.w / Math.max(1, box.width);
    this.dpr = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = Math.round(box.width * this.dpr);
    this.canvas.height = Math.round(box.height * this.dpr);
    this.cacheKey = null;
    this.callbacks.onLayout?.(this);
    this.remapActorsForTank(this.tankRect());
  }

  setSource(source) {
    const prevTank = this.tankRect();
    const positions = new Map([...this.actors].map(([id, a]) => [id, this.toTankNorm(a.x, a.y, prevTank)]));
    this.source = source;
    this._displayTier = this.targetTier();
    this.cacheKey = null;
    this.actors.clear();
    const nextTank = this.tankRect();
    this._prevTank = { x: nextTank.x, y: nextTank.y, w: nextTank.w, h: nextTank.h };
    this.sync();
    for (const [id, a] of this.actors) {
      const p = positions.get(id);
      if (p) {
        a.x = nextTank.x + clamp(p.x, 0.08, 0.92) * nextTank.w;
        a.y = nextTank.y + clamp(p.y, 0.2, 0.88) * nextTank.h;
        if (a.fish) {
          a.fish.x = a.x;
          a.fish.y = a.y;
        }
      }
    }
  }

  get state() { return this.source.state; }
  get items() { return this.source.residents || this.source.items || []; }
  now() { return this.source.now?.() || Date.now(); }

  point(event) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: (event.clientX - r.left) * this.w / Math.max(1, r.width),
      y: (event.clientY - r.top) * this.h / Math.max(1, r.height),
    };
  }

  nearest(point, count = 1) {
    return [...this.actors.values()]
      .filter(a => a.fish)
      .sort((a, b) => Math.hypot(a.x - point.x, a.y - point.y) - Math.hypot(b.x - point.x, b.y - point.y))
      .slice(0, count);
  }

  rewardAt(point) {
    const tank = this.tankRect();
    const hitR = Math.max(38, 34 * this.w / Math.max(1, this.displayWidth));
    return (this.state.rewards || []).find(r => Math.hypot(tank.x + r.x * tank.w - point.x, tank.y + r.y * tank.h - point.y) < hitR);
  }

  residentAt(point) {
    return [...this.actors.values()]
      .sort((a, b) => Math.hypot(a.x - point.x, a.y - point.y) - Math.hypot(b.x - point.x, b.y - point.y))
      .find(a => Math.hypot(a.x - point.x, a.y - point.y) < Math.max(26, a.radius));
  }

  fishAt(point) {
    return this.nearest(point, 1).find(a => Math.hypot(a.x - point.x, a.y - point.y) < Math.max(25, a.radius));
  }

  releaseFood(x, y, foodId = 'basic') {
    const tank = this.tankRect();
    const fx = clamp(x, tank.x + 16, tank.x + tank.w - 16);
    const fy = clamp(y, tank.y + 18, tank.y + tank.h - 24);
    const food = SANCTUARY_FOODS[foodId] || SANCTUARY_FOODS.basic;
    this.water.splash(fx - tank.x, fy - tank.y, food.color);
    const batch = Array.from({ length: 18 }, (_, i) => ({
      x: fx + Math.cos(i * 2.4) * Math.sqrt(i) * 2.8,
      y: fy - Math.sin(i * 1.7) * 8,
      vx: Math.cos(i * 2.4) * 18,
      vy: 8 + (i % 5) * 2,
      angle: i * 1.8,
      life: 11,
      seed: i,
      kind: food.id,
      color: food.color,
    }));
    this.food = [...this.food, ...batch].slice(-160);
  }

  reposition(id, nx, ny) {
    const a = this.actors.get(String(id));
    if (!a) return;
    const tank = this.tankRect();
    a.x = tank.x + clamp(nx, 0.04, 0.96) * tank.w;
    a.y = tank.y + clamp(ny, 0.16, 0.94) * tank.h;
    if (a.fish) {
      a.fish.x = a.x;
      a.fish.y = a.y;
    }
  }

  flash(x, y, color = '#e6d1a2') {
    this.flashes.push({ x, y, color, life: 1 });
    if (this.flashes.length > 12) this.flashes.shift();
  }

  celebrate(x, y, text, color = '#f5df9f') {
    const tank = this.tankRect();
    const cx = clamp(x, tank.x + 28, tank.x + tank.w - 28);
    const cy = clamp(y, tank.y + 32, tank.y + tank.h - 24);
    this.flash(cx, cy, color);
    this.water.ripple?.(cx - tank.x, cy - tank.y, performance.now() / 1000);
    this.labels.push({ x: cx, y: cy, text, color, life: 1.5 });
    if (this.labels.length > 8) this.labels.shift();
  }

  interact(point) {
    const hit = this.decorAt(point, this.state.placements || []);
    if (!hit) return null;
    this.awakenings.set(hit.id, performance.now() / 1000 + 4);
    this.flash(point.x, point.y, '#d4e7c8');
    return SANCTUARY_DECOR[hit.catalogId];
  }

  sync() {
    const tank = this.tankRect();
    const ids = new Set();
    this.items.forEach((item, i) => {
      const id = String(item.instanceId);
      ids.add(id);
      if (!this.actors.has(id)) {
        const defaultNx = isResidentFish(item) ? (0.2 + ((i * 0.147) % 0.6)) : (0.25 + ((i * 0.17) % 0.5));
        const defaultNy = isResidentFish(item) ? (0.28 + ((i * 0.119) % 0.44)) : 0.88;
        const anchor = this.state.anchors?.[id];
        const x = tank.x + clamp(anchor?.x ?? defaultNx, 0.08, 0.92) * tank.w;
        const y = tank.y + clamp(anchor?.y ?? defaultNy, 0.18, 0.92) * tank.h;
        const fish = isResidentFish(item) ? specimen(item, x, y) : null;
        const dir = i % 2 ? 1 : -1;
        this.actors.set(id, {
          id,
          item,
          fish,
          x,
          y,
          vx: dir * (18 + (i % 5) * 3),
          vy: 0,
          cruiseDir: dir,
          stallTime: 0,
          seed: i,
          baseScale: fish?.aquariumBaseScale || fish?.scale || 1,
          radius: 30,
        });
      }
    });
    for (const id of this.actors.keys()) {
      if (!ids.has(id)) this.actors.delete(id);
    }
  }

  update(dt, t) {
    const safeDt = Number.isFinite(dt) ? clamp(dt, 0.001, 0.05) : 0.016;
    const safeT = Number.isFinite(t) ? t : performance.now() / 1000;
    this.reduced = this.motion.matches || !!globalThis.__starlightSettings?.reducedMotion;

    this.migration.update(safeDt,this.reduced);
    // Smoothly animate tank expansion when the captain upgrades tiers.
    const goalTier = this.targetTier();
    if (!Number.isFinite(this._displayTier)) this._displayTier = goalTier;
    else if (Math.abs(goalTier - this._displayTier) > 0.002) {
      if (this.reduced) this._displayTier = goalTier;
      else this._displayTier += (goalTier - this._displayTier) * (1 - Math.exp(-safeDt * 6.5));
      if (Math.abs(goalTier - this._displayTier) <= 0.004) this._displayTier = goalTier;
      this.cacheKey = null;
    }

    const tank = this.tankRect();
    this.remapActorsForTank(tank);
    this.sync();

    const actors = [...this.actors.values()];
    const night = aquariumDaylight(this.now()).night;
    const fishCount = actors.filter(a => a.fish).length;

    for (const a of actors) {
      if (!a.fish) {
        // Keep placed relic/artifact keepsakes cleanly anchored inside the tank floor
        const anchor = this.state.anchors?.[a.id];
        if (anchor) {
          a.x = tank.x + clamp(anchor.x, 0.06, 0.94) * tank.w;
          a.y = tank.y + clamp(anchor.y, 0.2, 0.92) * tank.h;
        }
        continue;
      }

      if (!Number.isFinite(a.x) || !Number.isFinite(a.y)) {
        a.x = tank.x + tank.w * 0.5;
        a.y = tank.y + tank.h * 0.5;
      }
      if (!Number.isFinite(a.vx) || !Number.isFinite(a.vy)) {
        a.cruiseDir = a.seed % 2 ? 1 : -1;
        a.vx = a.cruiseDir * 18;
        a.vy = 0;
      }

      const care = this.state.fish?.[a.id];
      const growth = growthFraction(a.item, care, this.now());
      a.fish.scale = sanctuaryRelativeScale(a, fishCount, tank.w, tank.h) * growth;
      const artBounds = a.fish.artworkBounds || { width: 85, height: 60 };
      a.radius = clamp(Math.max(artBounds.width, artBounds.height) * a.fish.scale * 0.34, 14, Math.min(tank.w, tank.h) * 0.22);

      const profile = fishBehaviorProfile(a);
      const isMermaid = a.fish.species?.shape === 'mermaid';
      const bounds = fishSwimBounds(a, tank);
      const { minX, maxX, minY, maxY, safeW, safeH } = bounds;

      let ax = 0;
      let ay = Math.sin(safeT * 0.55 + a.seed) * (isMermaid ? 1.8 : 3.2);

      // Gentle neighbor separation and same-species schooling
      for (const b of actors) {
        if (b === a || !b.fish) continue;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d = Math.hypot(dx, dy) || 1;
        const space = (a.radius + b.radius) * 0.92;
        if (d < space) {
          const push = (space - d) * 0.44;
          ax += (dx / d) * push;
          ay += (dy / d) * push;
        } else if (d < 200 && speciesInfo(a.item).id === speciesInfo(b.item).id) {
          ax += (b.vx - a.vx) * 0.06 * profile.school;
          ay += (b.y - a.y) * 0.024 * profile.school;
        }
      }

      if (this.food.length) {
        let target = this.food[0];
        let bestDistSq = (target.x - a.x) ** 2 + (target.y - a.y) ** 2;
        for (let fi = 1; fi < this.food.length; fi++) {
          const f = this.food[fi];
          const dSq = (f.x - a.x) ** 2 + (f.y - a.y) ** 2;
          if (dSq < bestDistSq) { bestDistSq = dSq; target = f; }
        }
        const dx = target.x - a.x;
        const dy = target.y - a.y;
        const d = Math.sqrt(bestDistSq) || 1;
        ax += (dx / d) * 38;
        ay += (dy / d) * 30;
        if (d < 16) {
          target.life = 0;
          this.flash(target.x, target.y, '#bddeb9');
        }
      }

      const behavior = fishBehavior(a, actors, safeT, tank.w, tank.h, {
        reduced: this.reduced,
        feeding: this.food.length > 0,
        editing: this.editorMode,
        placements: this.state.placements || [],
        night,
        tank,
      });
      ax += behavior.ax;
      ay += behavior.ay;

      if (behavior.nearDecor) this.awakenings.set(behavior.decorId, safeT + 1);
      if (a.behavior && safeT - (a.lastWake || 0) > 0.55) {
        a.lastWake = safeT;
        this.water.fishWake(a.x - tank.x, a.y - tank.y, a.behavior.kind, safeT);
      }

      // Predictive soft wall avoidance zone so creatures curve cleanly inward before ever touching glass
      const turnZoneX = Math.min(safeW * 0.22, Math.max(28, a.radius * 1.25));
      const turnZoneY = Math.min(safeH * 0.22, Math.max(22, a.radius * 0.9));

      if (a.x < minX + turnZoneX) {
        const depth = clamp((minX + turnZoneX - a.x) / Math.max(1, turnZoneX), 0, 1);
        ax += (34 + 92 * depth * depth);
        a.cruiseDir = 1;
        if (a.behavior && (a.behavior.lapEdge ?? 0.5) < 0.5) a.behavior.lapEdge = 0.78;
      } else if (a.x > maxX - turnZoneX) {
        const depth = clamp((a.x - (maxX - turnZoneX)) / Math.max(1, turnZoneX), 0, 1);
        ax -= (34 + 92 * depth * depth);
        a.cruiseDir = -1;
        if (a.behavior && (a.behavior.lapEdge ?? 0.5) > 0.5) a.behavior.lapEdge = 0.22;
      }

      if (a.y < minY + turnZoneY) {
        const depth = clamp((minY + turnZoneY - a.y) / Math.max(1, turnZoneY), 0, 1);
        ay += (24 + 68 * depth * depth);
      } else if (a.y > maxY - turnZoneY) {
        const depth = clamp((a.y - (maxY - turnZoneY)) / Math.max(1, turnZoneY), 0, 1);
        ay -= (24 + 68 * depth * depth);
      }

      if (!this.editorMode && (!this.reduced || this.food.length)) {
        const targetSpeed = Math.max(14, behavior.maxSpeed * behavior.speedScale);
        a.speedLimit ??= profile.speed;
        a.speedLimit += (targetSpeed - a.speedLimit) * (1 - Math.exp(-safeDt * 2.4));
        const speed = Math.max(12, a.speedLimit);

        a.vx = clamp(a.vx + ax * safeDt, -speed, speed);
        a.vy = clamp((a.vy + ay * safeDt) * Math.exp(-safeDt * (isMermaid ? 0.9 : 0.42)), -speed * (isMermaid ? 0.28 : 0.62), speed * (isMermaid ? 0.28 : 0.62));

        // Maintain natural forward propulsion so fish never stall in place
        const minCruise = isMermaid ? 18 : 11;
        const speedMag = Math.hypot(a.vx, a.vy);
        if (!this.food.length && Math.abs(a.vx) < minCruise) {
          const dir = a.cruiseDir || (a.x > tank.x + tank.w * 0.5 ? -1 : 1);
          a.vx += dir * safeDt * 34;
        }

        // Rolling anti-stall detector: breaks any equilibrium deadlock smoothly toward open water
        if (!this.food.length && speedMag < minCruise * 0.55) {
          a.stallTime = (a.stallTime || 0) + safeDt;
          if (a.stallTime > 0.85) {
            a.stallTime = 0;
            a.behavior = null;
            a.cruiseDir = a.x > tank.x + tank.w * 0.5 ? -1 : 1;
            a.vx = a.cruiseDir * Math.max(minCruise * 1.15, speed * 0.52);
            a.vy = ((tank.y + tank.h * 0.5) - a.y) * 0.16;
          }
        } else {
          a.stallTime = Math.max(0, (a.stallTime || 0) - safeDt * 2);
        }

        let nextX = a.x + a.vx * safeDt;
        let nextY = a.y + a.vy * safeDt;

        // Hard boundary safety bounce prevents any pinning along walls, surface, or seabed
        if (nextX <= minX) {
          nextX = minX;
          a.cruiseDir = 1;
          a.vx = Math.max(minCruise, Math.abs(a.vx) * 0.72);
        } else if (nextX >= maxX) {
          nextX = maxX;
          a.cruiseDir = -1;
          a.vx = -Math.max(minCruise, Math.abs(a.vx) * 0.72);
        }

        if (nextY <= minY) {
          nextY = minY;
          a.vy = Math.max(3, Math.abs(a.vy) * 0.55);
        } else if (nextY >= maxY) {
          nextY = maxY;
          a.vy = -Math.max(3, Math.abs(a.vy) * 0.55);
        }

        a.x = nextX;
        a.y = nextY;
      } else {
        a.x = clamp(a.x, minX, maxX);
        a.y = clamp(a.y, minY, maxY);
      }

      a.fish.x = a.x;
      a.fish.y = a.y;
      if (Math.abs(a.vx) >= 3.2 || !a.fish.direction) {
        a.fish.direction = a.vx >= 0 ? 1 : -1;
      }
      a.fish.facingScale += (a.fish.direction - a.fish.facingScale) * Math.min(1, safeDt * 4.5);
      a.fish.wiggleTimer += safeDt * (isMermaid ? 1.0 : (2.2 + Math.abs(a.vx) * 0.036));
      a.fish.auraTime += safeDt;
      if (isMermaid) {
        const speedNorm = clamp(Math.hypot(a.vx, a.vy) / 36, 0.55, 1.35);
        a.fish._mermaidEffort = (a.fish._mermaidEffort ?? 1) + (speedNorm - (a.fish._mermaidEffort ?? 1)) * Math.min(1, safeDt * 3.0);
        const targetAngle = clamp(Math.atan2(a.vy, Math.max(12, Math.abs(a.vx))) * 0.34, -0.11, 0.11);
        a.fish.swimAngle = (a.fish.swimAngle || 0) + (targetAngle - (a.fish.swimAngle || 0)) * Math.min(1, safeDt * 4.2);
      } else {
        a.fish.swimAngle = clamp(a.vy * 0.004, -0.12, 0.12);
      }
    }

    for (const f of this.food) {
      f.y += safeDt * (f.vy || 12);
      f.x = clamp(f.x + safeDt * ((f.vx || 0) + Math.sin(safeT * 0.7 + f.seed) * 3), tank.x + 12, tank.x + tank.w - 12);
      f.vx *= Math.max(0, 1 - safeDt * 1.5);
      f.angle += safeDt * 0.6;
      f.life -= safeDt;
    }
    this.food = this.food.filter(f => f.life > 0 && f.y < tank.y + tank.h * 0.92);
    for (const label of this.labels) label.life -= safeDt;
    this.labels = this.labels.filter(label => label.life > 0);
    for (const f of this.flashes) f.life -= safeDt;
    this.flashes = this.flashes.filter(f => f.life > 0);
  }

  draw(t) {
    const c = this.c;
    const w = this.w;
    const h = this.h;
    const bg = SANCTUARY_BACKGROUNDS[this.state.backgroundId] || SANCTUARY_BACKGROUNDS.shoals_dawn;
    const cycle = aquariumDaylight(this.now());
    const night = cycle.night;
    const tank = this.tankRect();
    const tw = Math.max(120, Math.ceil(tank.w));
    const th = Math.max(100, Math.ceil(tank.h));
    const tierInt = Math.max(1, Math.round(this._displayTier || this.state.tier || 1));
    const key = `${tw}:${th}:${bg.id}:${tierInt}:${this.state.comfort?.substrate}:${sanctuaryVistaRevision()}`;

    c.setTransform(this.canvas.width / w, 0, 0, this.canvas.height / h, 0, 0);
    this.skyFrame.drawOuterSky(c, w, h, tank, bg, cycle, t, this.reduced);

    if (this.cacheKey !== key) {
      this.background = document.createElement('canvas');
      this.background.width = tw;
      this.background.height = th;
      const bc = this.background.getContext('2d');
      drawSanctuaryBackground(bc, bg, tw, th, tierInt);
      const floor = this.state.comfort?.substrate;
      if (floor && floor !== 'sand') {
        bc.save();
        bc.fillStyle = ({ pebbles: '#8c929c', obsidian: '#303b50', pearl: '#d3d4c3' })[floor] || '#a2b3b0';
        bc.globalAlpha = 0.7;
        bc.beginPath();
        bc.moveTo(0, th);
        bc.lineTo(0, th * 0.93);
        bc.quadraticCurveTo(tw * 0.5, th * 0.86, tw, th * 0.94);
        bc.lineTo(tw, th);
        bc.fill();
        bc.globalAlpha = 0.8;
        for (let i = 0; i < 95; i++) {
          oval(bc, (i * 43.73) % tw, th * (0.94 + (i % 6) * 0.008), floor === 'pebbles' ? 3 : 1.4, floor === 'pebbles' ? 2 : 1, i % 3 ? '#e0dcc5' : '#586d7d');
        }
        bc.restore();
      }
      this.cacheKey = key;
    }

    c.save();
    try {
      c.beginPath();
      c.roundRect(tank.x, tank.y, tank.w, tank.h, tank.r);
      c.clip();

      // Tank-local interior environment (background, vistas, currents, seabed, water life)
      c.save();
      c.translate(tank.x, tank.y);
      c.drawImage(this.background, 0, 0, tank.w, tank.h);
      drawCollectionAquarium(c, premiumLook(this.source.save, 'aquarium') || this.source.premiumAppearance?.aquarium, tank.w, tank.h, this.reduced ? 0 : t);
      drawSanctuaryHabitatMotion(c, bg, tank.w, tank.h, t, this.reduced);
      paintAquariumDaylight(c, tank.w, tank.h, t, cycle, { reduced: this.reduced });
      const light = this.state.comfort?.lighting;
      if (light && light !== 'daylight') {
        c.fillStyle = ({ moonlight: '#849bdc16', sunset: '#e6b77718', rose: '#d7a3c81a' })[light] || '#00000000';
        c.fillRect(0, 0, tank.w, tank.h);
      }
      this.water.drawCurrent(c, tank.w, tank.h, t, night, this.reduced);
      if (!this.reduced) this.migration.draw(c,tank.w,tank.h);
      this.water.drawLife(c, tank.w, tank.h, t, this.reduced);

      const placements = this.draft || this.state.placements || [];
      const drawLayer = layer => {
        for (let i = 0; i < placements.length; i++) {
          const p = placements[i];
          if (p.layer !== layer) continue;
          const item = SANCTUARY_DECOR[p.catalogId];
          if (!item) continue;
          c.save();
          c.translate(p.x * tank.w, p.y * tank.h);
          const s = this.decorScale(p.scale, tank);
          c.scale(p.flip ? -s : s, s);
          const awake = (this.awakenings.get(p.id) || 0) > t;
          drawSanctuaryDecor(c, item, this.reduced ? 0 : t * (awake ? 3 : 1), awake ? 1 : night);
          if (p.id === this.selected) {
            c.strokeStyle = '#e6d29a';
            c.lineWidth = 1 / s;
            c.setLineDash([4 / s, 4 / s]);
            c.strokeRect(-item.width * 0.5, -item.height, item.width, item.height + 8);
            c.setLineDash([]);
          }
          c.restore();
        }
      };
      drawLayer(0);
      drawLayer(1);
      c.restore();

      // Bioluminescence & resident creatures rendered in canvas coordinates (clamped inside tank clip)
      const isDarkAq = night > 0.12 || light === 'moonlight' || bg.id === 'cavern_star_sanctum' || bg.id === 'hollow_grotto' || bg.realm >= 5;
      if (isDarkAq) {
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (const a of this.actors.values()) {
          if (!a.fish) continue;
          const sp = a.fish.species || a.species || {};
          const isBio = Boolean(a.fish.isBioluminescent || sp.isBioluminescent || sp.cavernShape || sp.hollowShape || sp.zone === 2 || a.fish.isMythic || a.fish.isGodTier || a.item?.geneticMutation === 'bioluminescent');
          if (!isBio) continue;
          const rad = (46 + 38 * Math.max(0.5, a.fish.scale || 1)) * (a.fish.isGodTier ? 1.45 : 1);
          const glowHex = sp.crystalColor || a.fish.rarityColor || '#38bdf8';
          const gr = c.createRadialGradient(a.x, a.y, 3, a.x, a.y, rad);
          gr.addColorStop(0, `${glowHex}66`);
          gr.addColorStop(0.45, `${glowHex}24`);
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = gr;
          c.beginPath();
          c.arc(a.x, a.y, rad, 0, TAU);
          c.fill();
        }
        c.restore();
      }

      for (const a of this.actors.values()) {
        if (a.fish) {
          if (a.fish.isLegendary || a.fish.isMythic) {
            const color = a.fish.isMythic ? '#cdb3eb' : '#ead6a0';
            for (let i = 0; i < 7; i++) {
              oval(c, a.x - a.fish.direction * (18 + i * 9) * a.fish.scale, a.y + Math.sin(t + i) * 5, (7 - i) * 0.45, (7 - i) * 0.45, `${color}${Math.round((7 - i) * 13).toString(16).padStart(2, '0')}`);
            }
            oval(c, a.x, a.y, 42 * a.fish.scale, 24 * a.fish.scale, null, `${color}22`, 1);
          }
          a.fish.render(c);
        } else {
          c.save();
          c.translate(a.x, a.y);
          const ks = 0.65 * Math.min(1, Math.max(0.75, tank.w / 960));
          c.scale(ks, ks);
          if (a.item.isRelic) {
            const relic = a.item.relicType || RELIC_TYPES.find(r => r.id === a.item.id);
            if (relic) drawRelicArtifact(c, relic, t, !a.item.restored);
          } else {
            drawTreasureArtwork(c, a.item, 0.8);
          }
          c.restore();
        }
      }

      // Foreground decor, nests, rewards, bubbles, surface, and daylight overlay in tank-local coordinates
      c.save();
      c.translate(tank.x, tank.y);
      drawLayer(2);
      drawLayer(3);

      if (this.placementPreview) {
        const p = this.placementPreview;
        const px = p.x * tank.w;
        const py = p.y * tank.h;
        c.save();
        c.globalAlpha = 0.65;
        if (p.kind === 'decor' && SANCTUARY_DECOR[p.id]) {
          c.translate(px, py);
          const ps = this.decorScale(1, tank);
          c.scale(ps, ps);
          drawSanctuaryDecor(c, SANCTUARY_DECOR[p.id], t, night);
        } else {
          oval(c, px, py, 30, 18, '#b7dfcd20', '#c8e5c9', 1);
        }
        c.restore();
      }

      for (const [i, nest] of (this.state.nests || []).entries()) {
        const x = tank.w * (0.28 + i * 0.09);
        const y = tank.h * 0.91;
        const shell = nest.tier === 'godTier' ? '#1e1b4b' : nest.tier === 'legendary' ? '#fef08a' : nest.caveEgg ? '#0f766e' : '#ebe3bf';
        const rim = nest.tier === 'godTier' ? '#e879f9' : nest.tier === 'legendary' ? '#f59e0b' : nest.caveEgg ? '#5eead4' : '#c2c69d';
        if (nest.tier === 'godTier' || nest.tier === 'legendary' || nest.caveEgg) {
          oval(c, x, y - 8, 15, 16, nest.tier === 'godTier' ? 'rgba(232,121,249,0.22)' : nest.tier === 'legendary' ? 'rgba(250,204,21,0.2)' : 'rgba(94,234,212,0.18)');
        }
        oval(c, x, y, 18, 6, '#9cb5a4');
        oval(c, x, y - 8, 8, 11, shell, rim);
        oval(c, x - 2, y - 11, 2.5, 3.5, nest.tier === 'godTier' ? '#f5d0fe' : '#fff8e8');
      }

      const now=performance.now();
      const blend=this.reduced?1:1-Math.exp(-Math.min(60,now-(this.focusTime??now))/100);
      this.focusTime=now;
      this.rewardFocus??=new WeakMap();
      if(this.crystalPulse){
        const {x,y,start}=this.crystalPulse,age=(now-start)/550;
        if(age>=1)this.crystalPulse=null;
        else{
          c.save();c.translate(x*tank.w,y*tank.h);
          drawCrystalSparks(c,t,1-age,age*26);
          c.restore();
        }
      }
      for (const reward of this.state.rewards || []) {
        const x = reward.x * tank.w;
        const y = reward.y * tank.h + (this.reduced ? 0 : Math.sin(t * 1.5 + reward.x) * 3);
        c.save();
        c.translate(x, y);
        const size = Math.max(1.12, Math.min(1.6, w / Math.max(1, this.displayWidth) * 1.12));
        c.scale(size, size);
        const old=this.rewardFocus.get(reward)||0;
        const focus=old+(Number(this.hoveredRewardId===reward.id)-old)*blend;
        if(focus>.001)this.rewardFocus.set(reward,focus);
        else this.rewardFocus.delete(reward);
        drawSanctuaryReward(c, reward, this.reduced ? 0 : t, focus>.001?focus:0);
        c.restore();
      }

      this.water.drawBubbles(c, tank.w, tank.h, t, this.state.comfort?.bubbles || 'normal', this.reduced);
      this.water.drawRipples(c, t);
      for (let i = 0; i < 12; i++) {
        const x = (i * 113.7 + t * 2) % tank.w;
        const y = tank.h * (0.07 + (i % 4) * 0.025);
        line(c, q => { q.moveTo(x, y); q.quadraticCurveTo(x + 18, y + Math.sin(t * 0.3 + i) * 4, x + 55, y); }, '#d9f3e51a', 0.8);
      }
      this.water.drawSurface(c, tank.w, tank.h, t, night, this.reduced);
      paintAquariumDaylight(c, tank.w, tank.h, t, cycle, { foreground: true, reduced: this.reduced });
      const surface = c.createLinearGradient(0, 0, 0, tank.h * 0.15);
      surface.addColorStop(0, '#d5f4f025');
      surface.addColorStop(1, '#d5f4f000');
      c.fillStyle = surface;
      c.fillRect(0, 0, tank.w, tank.h * 0.15);
      c.restore();

      // Canvas-space selection ring, food morsels, flashes, and floating celebration labels
      if (this.selectedResident) {
        const a = this.actors.get(this.selectedResident);
        if (a) oval(c, a.x, a.y, Math.max(25, a.radius + 8), Math.max(18, a.radius * 0.6), null, '#dfdfbca0', 1);
      }
      for (const f of this.food) drawFoodMorsel(c, f.kind, f.x, f.y, 1.2, f.angle);
      for (const f of this.flashes) {
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8;
          const d = (1 - f.life) * 36;
          oval(c, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, f.life * 2, f.life * 2, f.color);
        }
      }
      for (const label of this.labels) {
        c.save();
        c.globalAlpha = Math.min(1, label.life * 2);
        c.textAlign = 'center';
        c.font = '700 ' + Math.max(18, 18 * w / Math.max(1, this.displayWidth)) + 'px Outfit, sans-serif';
        c.strokeStyle = '#0a233edd';
        c.lineWidth = 4;
        const y = label.y - (this.reduced ? 0 : (1.5 - label.life) * 27);
        const half = c.measureText(label.text).width / 2 + 10;
        const x = clamp(label.x, tank.x + half, tank.x + tank.w - half);
        c.strokeText(label.text, x, y);
        c.fillStyle = label.color;
        c.fillText(label.text, x, y);
        c.restore();
      }
    } finally {
      c.restore();
    }

    this.skyFrame.drawTankFrame(c, w, h, tank, cycle, tierInt, t, this.reduced);
    this.onHoverFrame?.();
  }

  loop(stamp) {
    this._lastTickMs = performance.now();
    try {
      if (!document.hidden && stamp - this.frame > 32) {
        const rawDt = (stamp - this.last) / 1000;
        const dt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(0.05, rawDt) : 0.016;
        this.last = stamp;
        this.frame = stamp;
        this.update(dt, stamp / 1000);
        this.draw(stamp / 1000);
      } else if (document.hidden || stamp < this.last) {
        this.last = stamp;
        this.frame = 0;
      }
    } finally {
      if (!this._destroyed) this.raf = requestAnimationFrame(this.loop);
    }
  }

  destroy() {
    this._destroyed = true;
    cancelAnimationFrame(this.raf);
    clearInterval(this.heartbeat);
    document.removeEventListener('visibilitychange', this.onWake);
    window.removeEventListener('focus', this.onWake);
    window.removeEventListener('pageshow', this.onWake);
    this.observer.disconnect();
    this.actors.clear();
    this.food = [];
  }
}
