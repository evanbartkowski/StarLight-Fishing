// Atmospheric World Cycle System: Day/Night Cycle, Dynamic Weather & Global Events
// Synchronized global event cycle triggers every 35 minutes for 5 minutes duration
import { renderFishConstellation } from './EasterEggs.js';

export const GLOBAL_EVENTS = [
  {
    id: 'blood_moon',
    name: 'Blood Moon',
    icon: '🩸',
    description: 'A crimson moon awakens prehistoric horrors! Legendary fish & apex monsters rise from the deep.',
    legendaryMultiplier: 2.5,
    crateMultiplier: 2.0,
    sky: {
      top: '#2b0707',
      middle: '#7f1d1d',
      horizon: '#ef4444',
      sunColor: '#dc2626',
      sunGlow: '#f87171',
      isNight: true,
      ambientLight: 0.75,
    },
  },
  {
    id: 'abyssal_storm',
    name: 'Abyssal Storm',
    icon: '⚡',
    description: 'Electric storm surges dredge lost sunken crates and tempest relics to reachable depths!',
    legendaryMultiplier: 2.0,
    crateMultiplier: 2.5,
    sky: {
      top: '#050b14',
      middle: '#1e1b4b',
      horizon: '#38bdf8',
      sunColor: '#c084fc',
      sunGlow: '#60a5fa',
      isNight: true,
      ambientLight: 0.7,
    },
  },
  {
    id: 'aurora_borealis',
    name: 'Aurora Borealis',
    icon: '🌌',
    description: 'Cosmic lights shimmer across the ocean. Rare mutated & shiny fish glow brightly!',
    legendaryMultiplier: 2.2,
    crateMultiplier: 2.2,
    sky: {
      top: '#022c22',
      middle: '#064e3b',
      horizon: '#34d399',
      sunColor: '#a7f3d0',
      sunGlow: '#38bdf8',
      isNight: true,
      ambientLight: 0.85,
    },
  },
];

export const EVENT_CYCLE_INTERVAL = 35 * 60 * 1000; // 35 minutes cycle
export const EVENT_CYCLE_DURATION = 5 * 60 * 1000;  // 5 minutes duration

export class WorldCycle {
  constructor() {
    this.cycleDuration = 600; // 10 minutes total cycle
    this.timer = 60; // Start at Day (e.g. 60s into cycle)

    this.weatherTimer = 0;
    this.weatherDuration = 180; // Weather shifts every ~3 minutes
    this.weather = 'CLEAR'; // 'CLEAR' | 'FOG' | 'RAIN'
    this.targetWeather = 'CLEAR';
    this.weatherTransition = 1.0;

    // Visual particles for weather
    this.rainDrops = [];
    this.fogBanks = [];
    this.bioPlankton = [];
    this.surfaceRipples = [];
    this.constellationState = { active: false, clicked: new Set(), solved: false, lastNightKey: -1, remainingSec: 0, alpha: 1 };

    this.initFog();
    this.initPlankton();
  }

  ensureNightConstellation(isNight, deltaSec = 0) {
    const nightKey = Math.floor((this._dayCount || 0));
    if (!isNight) {
      if (this.constellationState.active) {
        this.constellationState.active = false;
        this.constellationState.remainingSec = 0;
      }
      return;
    }
    if (this.constellationState.lastNightKey !== nightKey) {
      this.constellationState.lastNightKey = nightKey;
      // Rare starry fish constellation appears on ~14% of nights and departs after ~3 minutes
      const spawn = Math.random() < 0.14;
      this.constellationState.active = spawn;
      this.constellationState.clicked = new Set();
      this.constellationState.solved = false;
      this.constellationState.revealAge = 0;
      this.constellationState.remainingSec = spawn ? Math.min(180, Math.max(1, this.cycleDuration - this.timer - 5)) : 0;
      this.constellationState.alpha = 1;
    }
    if (this.constellationState.active && deltaSec > 0) {
      if(this.constellationState.solved)this.constellationState.revealAge=(this.constellationState.revealAge||0)+deltaSec;
      this.constellationState.remainingSec = Math.max(0, (this.constellationState.remainingSec || 0) - deltaSec);
      this.constellationState.alpha = this.constellationState.remainingSec < 15
        ? Math.max(0, this.constellationState.remainingSec / 15)
        : 1;
      if (this.constellationState.remainingSec <= 0) {
        this.constellationState.active = false;
      }
    }
  }

  initFog() {
    this.fogBanks = [];
    for (let i = 0; i < 8; i++) {
      this.fogBanks.push({
        x: Math.random() * 1600,
        y: 190 + Math.random() * 60,
        radiusX: 120 + Math.random() * 100,
        radiusY: 25 + Math.random() * 20,
        speed: 6 + Math.random() * 8,
        alpha: 0.15 + Math.random() * 0.2,
      });
    }
  }

  initPlankton() {
    this.bioPlankton = [];
    for (let i = 0; i < 40; i++) {
      this.bioPlankton.push({
        x: Math.random() * 1600,
        y: 220 + Math.random() * 500,
        size: 1.5 + Math.random() * 2.5,
        speedY: -3 - Math.random() * 5,
        speedX: (Math.random() - 0.5) * 4,
        pulseOffset: Math.random() * Math.PI * 2,
        alpha: 0.2 + Math.random() * 0.7,
      });
    }
  }

  update(dt, worldWidth, surfaceY) {
    const deltaSec = dt / 1000;
    const nextTime = this.timer + deltaSec;
    this._dayCount = (this._dayCount || 0) + Math.floor(nextTime / this.cycleDuration);
    this.timer = nextTime % this.cycleDuration;
    this.weatherTimer += deltaSec;
    const todNow = this.getTimeOfDay();
    const isNightNow = todNow === 'NIGHT';
    this.ensureNightConstellation(isNightNow, deltaSec);

    // Weather change routine
    if (this.weatherTimer >= this.weatherDuration) {
      this.weatherTimer = 0;
      const roll = Math.random();
      if (roll < 0.55) {
        this.weather = 'CLEAR';
      } else if (roll < 0.80) {
        this.weather = 'RAIN';
      } else {
        this.weather = 'FOG';
      }
    }

    // Update Rain particles if raining or during an Abyssal Storm
    const activeEvent = this.getGlobalEvent();
    const isAbyssalStorm = activeEvent.active && activeEvent.id === 'abyssal_storm';
    if (this.weather === 'RAIN' || isAbyssalStorm) {
      const targetCount = isAbyssalStorm ? 145 : 105;
      while (this.rainDrops.length < targetCount) {
        this.rainDrops.push({
          x: Math.random() * (worldWidth + 140) - 40,
          y: -20 - Math.random() * 140,
          speed: (isAbyssalStorm ? 560 : 460) + Math.random() * 180,
          len: (isAbyssalStorm ? 16 : 11) + Math.random() * 14,
          far: Math.random() < 0.42,
        });
      }

      const windX = isAbyssalStorm ? 135 : 48;
      for (let i = this.rainDrops.length - 1; i >= 0; i--) {
        const drop = this.rainDrops[i];
        const depthMult = drop.far ? 0.72 : 1;
        drop.y += drop.speed * depthMult * deltaSec;
        drop.x -= windX * depthMult * deltaSec;

        if (drop.y >= surfaceY) {
          // Splash ripple on water surface
          if (this.surfaceRipples.length < (isAbyssalStorm ? 68 : 54)) {
            this.surfaceRipples.push({
              x: drop.x,
              y: surfaceY + (Math.random() * 8 - 3),
              radius: 2,
              maxRadius: (isAbyssalStorm ? 13 : 10) + Math.random() * 9,
              alpha: isAbyssalStorm ? 0.78 : 0.62,
              splashH: drop.far ? 0 : (isAbyssalStorm ? 7.5 : 4.5) + Math.random() * 4,
              storm: isAbyssalStorm,
            });
          }
          this.rainDrops.splice(i, 1);
        }
      }
    } else {
      this.rainDrops.length = 0;
    }

    // Update surface ripples
    for (let i = this.surfaceRipples.length - 1; i >= 0; i--) {
      const rip = this.surfaceRipples[i];
      rip.radius += 20 * deltaSec;
      rip.alpha -= 1.8 * deltaSec;
      if (rip.alpha <= 0) {
        this.surfaceRipples.splice(i, 1);
      }
    }

    // Update Fog banks
    this.fogBanks.forEach((fog) => {
      fog.x += fog.speed * deltaSec;
      if (fog.x > worldWidth + 200) {
        fog.x = -200;
      }
    });

    // Update Bioluminescent plankton motes
    this.bioPlankton.forEach((mote) => {
      mote.y += mote.speedY * deltaSec;
      mote.x += mote.speedX * deltaSec;
      mote.pulseOffset += deltaSec * 1.5;

      if (mote.y < surfaceY + 20) {
        mote.y = surfaceY + 600;
        mote.x = Math.random() * worldWidth;
      }
    });
  }

  getGlobalEvent(now = Date.now() + (this.serverOffset || 0)) {
    const cycleTime = now % EVENT_CYCLE_INTERVAL;
    const active = cycleTime < EVENT_CYCLE_DURATION;
    const eventIndex = Math.floor(now / EVENT_CYCLE_INTERVAL) % GLOBAL_EVENTS.length;
    const eventDef = GLOBAL_EVENTS[eventIndex];
    const timeRemainingMs = active ? (EVENT_CYCLE_DURATION - cycleTime) : (EVENT_CYCLE_INTERVAL - cycleTime);

    return {
      active,
      eventIndex,
      ...eventDef,
      timeRemainingSec: Math.ceil(timeRemainingMs / 1000),
      timeRemainingMs,
    };
  }

  getApexSpawnMultiplier() {
    const event = this.getGlobalEvent();
    return event.active ? event.legendaryMultiplier : 1.0;
  }

  getCrateDropMultiplier() {
    const event = this.getGlobalEvent();
    return event.active ? event.crateMultiplier : 1.0;
  }

  // Time of Day state: 'DAWN' (0-90s) | 'DAY' (90-360s) | 'DUSK' (360-450s) | 'NIGHT' (450-600s)
  getTimeOfDay() {
    if (this.timer < 90) return 'DAWN';
    if (this.timer < 360) return 'DAY';
    if (this.timer < 450) return 'DUSK';
    return 'NIGHT';
  }

  getWeather() {
    return this.weather;
  }

  getTimeLabel() {
    const event = this.getGlobalEvent();
    if (event.active) {
      const min = Math.floor(event.timeRemainingSec / 60);
      const sec = event.timeRemainingSec % 60;
      return `${event.icon} ${event.name} (${min}m ${sec}s)`;
    }
    const t = this.getTimeOfDay();
    switch (t) {
      case 'DAWN': return '🌅 Dawn Twilight';
      case 'DAY': return '☀️ Sunlit Noon';
      case 'DUSK': return '🌆 Golden Sunset';
      case 'NIGHT': return '🌙 Biolum Night';
      default: return '☀️ Day';
    }
  }

  getWeatherLabel() {
    const w = this.getWeather();
    switch (w) {
      case 'CLEAR': return '✨ Clear Waters';
      case 'FOG': return '🌫️ Gentle Sea Mist';
      case 'RAIN': return '🌧️ Calming Rain';
      default: return '✨ Clear';
    }
  }

  getWeatherType() {
    const w = this.getWeather();
    switch (w) {
      case 'CLEAR': return { icon: '✨', label: 'Clear' };
      case 'FOG': return { icon: '🌫️', label: 'Mist' };
      case 'RAIN': return { icon: '🌧️', label: 'Rain' };
      default: return { icon: '✨', label: 'Clear' };
    }
  }

  getSkyColors() {
    const event = this.getGlobalEvent();
    if (event.active && event.sky) {
      return event.sky;
    }
    const t = this.getTimeOfDay();
    const progress = this.timer;

    if (t === 'DAWN') {
      // Soft rose gold and pastel amber
      return {
        top: '#3b82f6',
        middle: '#f472b6',
        horizon: '#fef08a',
        sunColor: '#fef08a',
        sunGlow: '#fde047',
        isNight: false,
        ambientLight: 0.9,
      };
    } else if (t === 'DAY') {
      // Azure sky
      return {
        top: '#0284c7',
        middle: '#38bdf8',
        horizon: '#bae6fd',
        sunColor: '#fef08a',
        sunGlow: '#facc15',
        isNight: false,
        ambientLight: 1.0,
      };
    } else if (t === 'DUSK') {
      // Deep sunset violet, crimson, warm gold
      return {
        top: '#312e81',
        middle: '#b91c1c',
        horizon: '#f97316',
        sunColor: '#fdba74',
        sunGlow: '#ea580c',
        isNight: false,
        ambientLight: 0.85,
      };
    } else {
      // Bioluminescent night with moon and stars
      return {
        top: '#020617',
        middle: '#090d23',
        horizon: '#171a3d',
        sunColor: '#e0e7ff',
        sunGlow: '#818cf8',
        isNight: true,
        ambientLight: 0.65,
      };
    }
  }

  renderWeatherEffects(ctx, cameraY, screenWidth, screenHeight, surfaceY) {
    const isNight = this.getTimeOfDay() === 'NIGHT';

    // 1. Night Stars & Moon
    this.ensureNightConstellation(isNight);
    if (isNight && cameraY < surfaceY) {
      ctx.save();
      // Draw subtle twinkling stars in the sky
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 35; i++) {
        const sx = ((i * 127 + 53) % screenWidth);
        const sy = ((i * 91 + 17) % (surfaceY - cameraY));
        const twinkle = 0.4 + Math.sin(this.timer * 2 + i) * 0.4;
        ctx.globalAlpha = twinkle;
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.restore();
      renderFishConstellation(ctx, this.constellationState, screenWidth, surfaceY, cameraY, this.timer);
    }

    // 2. Layered Rain & Abyssal Storm Downpour
    const activeEvent = this.getGlobalEvent();
    const isAbyssalStorm = activeEvent.active && activeEvent.id === 'abyssal_storm';
    if ((this.weather === 'RAIN' || isAbyssalStorm) && this.rainDrops.length > 0 && cameraY < surfaceY) {
      ctx.save();
      const slant = isAbyssalStorm ? 7.2 : 3.2;
      // Soft atmospheric horizon rain haze above the waterline
      const hazeY = surfaceY - cameraY;
      if (hazeY > 0 && hazeY < screenHeight + 80 && typeof ctx.createLinearGradient === 'function') {
        const rainHaze = ctx.createLinearGradient(0, Math.max(0, hazeY - 70), 0, hazeY + 8);
        if (rainHaze && typeof rainHaze.addColorStop === 'function') {
          rainHaze.addColorStop(0, isAbyssalStorm ? 'rgba(99, 102, 241, 0)' : 'rgba(148, 163, 184, 0)');
          rainHaze.addColorStop(1, isAbyssalStorm ? 'rgba(129, 140, 248, 0.24)' : 'rgba(186, 230, 253, 0.16)');
          ctx.fillStyle = rainHaze;
          ctx.fillRect(0, Math.max(0, hazeY - 70), screenWidth, 78);
        }
      }

      // Distant mist-rain sheet
      ctx.strokeStyle = isAbyssalStorm ? 'rgba(165, 180, 252, 0.34)' : 'rgba(186, 230, 253, 0.28)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      this.rainDrops.forEach((drop) => {
        if (!drop.far) return;
        const dy = drop.y - cameraY;
        if (dy > -30 && dy < Math.min(screenHeight + 20, surfaceY - cameraY)) {
          const visibleLength = Math.min(drop.len * 0.78, surfaceY - drop.y);
          ctx.moveTo(drop.x, dy);
          ctx.lineTo(drop.x - slant * 0.8 * visibleLength / drop.len, dy + visibleLength);
        }
      });
      ctx.stroke();

      // Foreground crisp raindrops
      ctx.strokeStyle = isAbyssalStorm ? 'rgba(224, 242, 254, 0.62)' : 'rgba(203, 238, 255, 0.52)';
      ctx.lineWidth = isAbyssalStorm ? 1.55 : 1.3;
      ctx.beginPath();
      this.rainDrops.forEach((drop) => {
        if (drop.far) return;
        const dy = drop.y - cameraY;
        if (dy > -30 && dy < Math.min(screenHeight + 20, surfaceY - cameraY)) {
          const visibleLength = Math.min(drop.len, surfaceY - drop.y);
          ctx.moveTo(drop.x, dy);
          ctx.lineTo(drop.x - slant * visibleLength / drop.len, dy + visibleLength);
        }
      });
      ctx.stroke();

      ctx.restore();
    }

    // Landed drops finish their surface ripple and crisp splash crown after impact.
    if (this.surfaceRipples.length && Math.abs(surfaceY - cameraY) < screenHeight + 20) {
      ctx.save();
      this.surfaceRipples.forEach((rip) => {
        const ry = rip.y - cameraY;
        if (ry > -20 && ry < screenHeight + 20) {
          ctx.strokeStyle = rip.storm
            ? `rgba(199, 210, 254, ${(rip.alpha * 0.85).toFixed(3)})`
            : `rgba(224, 242, 254, ${(rip.alpha * 0.76).toFixed(3)})`;
          ctx.lineWidth = rip.storm ? 1.45 : 1.2;
          ctx.beginPath();
          ctx.ellipse(rip.x, ry, rip.radius, rip.radius * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();
          if (rip.splashH && rip.radius < 6.5) {
            const lift = rip.splashH * (1 - rip.radius / 6.5);
            ctx.fillStyle = `rgba(240, 249, 255, ${(rip.alpha * 0.8).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(rip.x - 2.4, ry - lift, 1.15, 0, Math.PI * 2);
            ctx.arc(rip.x + 2.4, ry - lift * 0.88, 1.05, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
      ctx.restore();
    }

    // 3. Layered Sea Mist / Rolling Coastal Fog clinging to the waterline
    if (this.weather === 'FOG' && cameraY < surfaceY + 180) {
      ctx.save();
      const mistY = surfaceY - cameraY;
      // Soft horizontal luminous mist veil across the horizon
      if (mistY > -60 && mistY < screenHeight + 80 && typeof ctx.createLinearGradient === 'function') {
        const band = ctx.createLinearGradient(0, mistY - 68, 0, mistY + 38);
        if (band && typeof band.addColorStop === 'function') {
          band.addColorStop(0, 'rgba(226, 232, 240, 0)');
          band.addColorStop(0.55, 'rgba(226, 232, 240, 0.28)');
          band.addColorStop(0.78, 'rgba(241, 245, 249, 0.22)');
          band.addColorStop(1, 'rgba(226, 232, 240, 0)');
          ctx.fillStyle = band;
          ctx.fillRect(0, mistY - 68, screenWidth, 106);
        }
      }
      this.fogBanks.forEach((fog, idx) => {
        const fy = fog.y - cameraY + Math.sin(this.timer * 0.4 + idx) * 4;
        if (fy > -70 && fy < screenHeight + 70) {
          try {
            const fogGrad = ctx.createRadialGradient(fog.x, fy, 12, fog.x, fy, fog.radiusX * 1.25);
            fogGrad.addColorStop(0, `rgba(241, 245, 249, ${(fog.alpha * 0.72).toFixed(3)})`);
            fogGrad.addColorStop(0.55, `rgba(226, 232, 240, ${(fog.alpha * 0.34).toFixed(3)})`);
            fogGrad.addColorStop(1, 'rgba(241, 245, 249, 0)');
            ctx.fillStyle = fogGrad;
            ctx.beginPath();
            ctx.ellipse(fog.x, fy, fog.radiusX * 1.25, fog.radiusY * 1.15, 0, 0, Math.PI * 2);
            ctx.fill();
          } catch (e) {}
        }
      });
      ctx.restore();
    }

    // 4. Night Bioluminescent Plankton (High performance dual-arc glow, zero shadowBlur lag)
    if (isNight) {
      ctx.save();
      for (let i = 0; i < this.bioPlankton.length; i++) {
        const mote = this.bioPlankton[i];
        const my = mote.y - cameraY;
        if (my > surfaceY - cameraY && my < screenHeight + 40) {
          const pulse = 0.4 + Math.sin(mote.pulseOffset) * 0.5;
          const a = mote.alpha * pulse;

          // Outer soft glow halo
          ctx.fillStyle = `rgba(56, 189, 248, ${a * 0.25})`;
          ctx.beginPath();
          ctx.arc(mote.x, my, mote.size * 2.2, 0, Math.PI * 2);
          ctx.fill();

          // Bright inner core
          ctx.fillStyle = `rgba(224, 242, 254, ${a * 0.9})`;
          ctx.beginPath();
          ctx.arc(mote.x, my, mote.size * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }
}

export const worldCycle = new WorldCycle();
