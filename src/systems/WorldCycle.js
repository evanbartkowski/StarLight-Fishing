// Atmospheric World Cycle System: Day/Night Cycle, Dynamic Weather & Global Events
// Synchronized global event cycle triggers every 35 minutes for 5 minutes duration
import { renderFishConstellation } from './EasterEggs.js';
import { CRATE_RANKS } from '../data/CrateData.js';
import {AtmosphereBlend} from '../rendering/AtmosphereBlend.js';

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

// Special localized & conditional World Weather Events (distinct from the 35m synchronized GLOBAL_EVENTS)
export const WEATHER_EVENTS = {
  biolume_bloom: {
    id: 'biolume_bloom',
    name: 'Biolume Bloom',
    badgeLabel: 'Biolume',
    icon: 'biolume_bloom',
    allowedRealms: [2],
    allowedTimes: ['NIGHT'],
    weight: 0.17,
    durationSec: 170,
    legendaryMultiplier: 1.25,
    crateMultiplier: 1.15,
    description: 'Bioluminescent light floods the Bioluminescent Expanse at night and lures lantern fish toward the surface.',
    sky: {
      top: '#03081a',
      middle: '#0a2246',
      horizon: '#0e7490',
      sunColor: '#99f6e4',
      sunGlow: '#2dd4bf',
      isNight: true,
      ambientLight: 0.78,
    },
  },
  ashfall: {
    id: 'ashfall',
    name: 'Ashfall',
    badgeLabel: 'Ashfall',
    icon: 'ashfall',
    allowedRealms: [6],
    allowedTimes: null,
    weight: 0.18,
    durationSec: 175,
    legendaryMultiplier: 1.35,
    crateMultiplier: 1.1,
    description: 'Gray volcanic ash and embers veil the Hellfire Abyss; crust fish, vent weed, and rare magma species surge.',
    sky: {
      top: '#1c1917',
      middle: '#44403c',
      horizon: '#78716c',
      sunColor: '#d6d3d1',
      sunGlow: '#ea580c',
      isNight: false,
      ambientLight: 0.56,
    },
  },
  starfall: {
    id: 'starfall',
    name: 'Starfall',
    badgeLabel: 'Starfall',
    icon: 'starfall',
    allowedRealms: [3],
    allowedTimes: null,
    weight: 0.13,
    durationSec: 165,
    legendaryMultiplier: 1.35,
    crateMultiplier: 1.85,
    description: 'Slow meteors rain across Astral Shimmerfall, raising glowing ripple rings that can conceal a Celestial Crate.',
    sky: {
      top: '#080b24',
      middle: '#1e1b4b',
      horizon: '#4338ca',
      sunColor: '#e0e7ff',
      sunGlow: '#a5b4fc',
      isNight: true,
      ambientLight: 0.80,
    },
  },
  godless_water: {
    id:'godless_water',name:'Godless Water',badgeLabel:'Godless Water',icon:'godless_water',
    allowedRealms:null,allowedTimes:null,weight:.022,durationSec:105,legendaryMultiplier:1,crateMultiplier:1,
    description:'The color drains from the sea. Common fish vanish and only a few solitary swimmers remain.',
  },
  brass_hour: {
    id:'brass_hour',name:'Brass Hour',badgeLabel:'Brass Hour',icon:'brass_hour',
    allowedRealms:[4],allowedTimes:null,weight:.035,durationSec:60,legendaryMultiplier:1,crateMultiplier:1,
    description:'The fish of Atlantis hang still for one minute. Search for clockwork creatures, cogs and lost instruments.',
  },
  dead_calm: {
    id: 'dead_calm',
    name: 'Dead Calm',
    badgeLabel: 'Dead Calm',
    icon: 'dead_calm',
    allowedRealms: null,
    allowedTimes: null,
    weight: 0.045,
    durationSec: 160,
    legendaryMultiplier: 1.95,
    crateMultiplier: 1.0,
    description: 'Windless eerie silence stills muted waters. Ordinary fish scatter while dangers, Legendaries, and Mythics prowl.',
    sky: {
      top: '#1e293b',
      middle: '#475569',
      horizon: '#64748b',
      sunColor: '#cbd5e1',
      sunGlow: '#94a3b8',
      isNight: false,
      ambientLight: 0.64,
    },
  },
  heat_haze: {
    id: 'heat_haze',
    name: 'Heat Haze',
    badgeLabel: 'Heat Haze',
    icon: 'heat_haze',
    allowedRealms: null,
    allowedTimes: ['DAY'],
    weight: 0.075,
    durationSec: 155,
    legendaryMultiplier: 1.25,
    crateMultiplier: 1.0,
    description: 'Blistering noon shimmers warp depth bands; shallow fish retreat deep away from the scorching surface.',
    sky: {
      top: '#0369a1',
      middle: '#38bdf8',
      horizon: '#fef08a',
      sunColor: '#fef9c3',
      sunGlow: '#f59e0b',
      isNight: false,
      ambientLight: 1.08,
    },
  },
};

export function isWeatherEventEligible(eventId, { seaId = 1, timeOfDay = 'DAY', weather = null, globalEventActive = false } = {}) {
  const def = WEATHER_EVENTS[eventId];
  if (!def || globalEventActive) return false;
  const realm = Number(seaId) || 1;
  if (Array.isArray(def.allowedRealms) && !def.allowedRealms.includes(realm)) return false;
  if (Array.isArray(def.allowedTimes) && !def.allowedTimes.includes(timeOfDay)) return false;
  // Explicit safety guard: a clear daytime state never rolls Biolume Bloom.
  if (eventId === 'biolume_bloom' && (timeOfDay !== 'NIGHT' || realm !== 2)) return false;
  if (eventId === 'heat_haze' && timeOfDay !== 'DAY') return false;
  if (weather && eventId === 'biolume_bloom' && weather === 'CLEAR' && timeOfDay === 'DAY') return false;
  return true;
}

export class WorldCycle {
  constructor() {
    this.cycleDuration = 600; // 10 minutes total cycle
    this.timer = 60; // Start at Day (e.g. 60s into cycle)

    this.weatherTimer = 0;
    this.weatherDuration = 180; // Weather shifts every ~3 minutes
    this.weather = 'CLEAR'; // 'CLEAR' | 'FOG' | 'RAIN'
    this.targetWeather = 'CLEAR';
    this.weatherTransition = 1.0;
    this.weatherMix={CLEAR:1,RAIN:0,FOG:0};

    // Localized/conditional special weather event (mutually exclusive with GLOBAL_EVENTS and RAIN/FOG)
    this.godlessMix=0;
    this.brassFade=0;
    this.deadCalmMix = 0;
    this.weatherEvent = null;
    this.weatherEventRemainingSec = 0;
    this.currentSeaId = 1;

    // Visual particles for weather & special events
    this.rainDrops = [];
    this.fogBanks = [];
    this.bioPlankton = [];
    this.surfaceRipples = [];
    this.ashFlakes = [];
    this.starfallMeteors = [];
    this.starfallRings = [];
    this._starfallSpawnCooldown = 1.4;
    this.constellationState = { active: false, clicked: new Set(), solved: false, lastNightKey: -1, remainingSec: 0, alpha: 1 };

    this.initFog();
    this.initPlankton();
  }

  setRealm(seaId) {
    const id = Number(seaId) || 1;
    if (this.currentSeaId !== id) {
      this.currentSeaId = id;
      this.starfallMeteors.length = 0;
      this.starfallRings.length = 0;
      this.ashFlakes.length = 0;
      this.validateWeatherEvent(id);
    }
    return this.currentSeaId;
  }

  validateWeatherEvent(seaId = this.currentSeaId) {
    if (!this.weatherEvent) return false;
    const globalActive = Boolean(this.getGlobalEvent()?.active);
    const eligible = isWeatherEventEligible(this.weatherEvent, {
      seaId,
      timeOfDay: this.getTimeOfDay(),
      weather: this.weather,
      globalEventActive: globalActive,
    });
    if (!eligible || this.weatherEventRemainingSec <= 1e-8) {
      this.clearWeatherEvent();
      return false;
    }
    return true;
  }

  clearWeatherEvent() {
    if(this.weatherEvent==='brass_hour'&&this.weatherEventRemainingSec<=1e-8)this.brassFade=1;
    this.weatherEvent = null;
    this.weatherEventRemainingSec = 0;
    this.ashFlakes.length = 0;
    this.starfallMeteors.length = 0;
    this.starfallRings.length = 0;
  }

  setWeatherEvent(eventId, { seaId = this.currentSeaId, durationSec = null } = {}) {
    if (!eventId) {
      this.clearWeatherEvent();
      return true;
    }
    const id = Number(seaId) || this.currentSeaId || 1;
    const globalActive = Boolean(this.getGlobalEvent()?.active);
    if (!isWeatherEventEligible(eventId, { seaId: id, timeOfDay: this.getTimeOfDay(), globalEventActive: globalActive })) {
      return false;
    }
    this.setRealm(id);
    const def = WEATHER_EVENTS[eventId];
    this.weatherEvent = def.id;
    this.weather = 'CLEAR';
    this.brassFade=0;
    this.weatherEventRemainingSec = def.id==='brass_hour'?60:Number.isFinite(durationSec) && durationSec > 0 ? durationSec : (def.durationSec || 165);
    this.weatherTimer = 0;
    if (def.id !== 'ashfall') this.ashFlakes.length = 0;
    if (def.id !== 'starfall') {
      this.starfallMeteors.length = 0;
      this.starfallRings.length = 0;
    } else {
      this._starfallSpawnCooldown = 0.6;
    }
    return true;
  }

  rollWeather({ seaId = this.currentSeaId, random = Math.random, bypassGlobalCheck = false } = {}) {
    const id = Number(seaId) || this.currentSeaId || 1;
    this.currentSeaId = id;
    const tod = this.getTimeOfDay();
    const globalActive = !bypassGlobalCheck && Boolean(this.getGlobalEvent()?.active);

    this.weatherTimer = 0;
    if (!globalActive) {
      const eligibleEvents = Object.values(WEATHER_EVENTS).filter(ev =>
        isWeatherEventEligible(ev.id, { seaId: id, timeOfDay: tod, weather: this.weather, globalEventActive: false })
      );
      if (eligibleEvents.length > 0) {
        // Reduce special intervals by 12% without changing relative weights.
        let roll = random() / .88;
        for (const ev of eligibleEvents) {
          if (roll < ev.weight) {
            // A synchronized world event would interrupt the last grains.
            const next=this.getGlobalEvent();
            if(ev.id==='brass_hour'&&!next?.active&&next?.timeRemainingMs<60000)break;
            if(!this.setWeatherEvent(ev.id,{seaId:id}))break;
            return { type: 'event', id: ev.id, weather: this.weather };
          }
          roll -= ev.weight;
        }
      }
    }

    this.clearWeatherEvent();
    const wRoll = random();
    if (wRoll < 0.55) {
      this.weather = 'CLEAR';
    } else if (wRoll < 0.80) {
      this.weather = 'RAIN';
    } else {
      this.weather = 'FOG';
    }
    return { type: 'weather', id: null, weather: this.weather };
  }

  getWeatherEvent(seaId = this.currentSeaId) {
    if (!this.weatherEvent) return { active: false, id: null };
    if (!this.validateWeatherEvent(seaId)) return { active: false, id: null };
    const def = WEATHER_EVENTS[this.weatherEvent];
    if (!def) return { active: false, id: null };
    return {
      active: true,
      ...def,
      timeRemainingSec: Math.ceil(this.weatherEventRemainingSec),
    };
  }

  getDisplayEvent(seaId = this.currentSeaId) {
    const globalEv = this.getGlobalEvent();
    if (globalEv?.active) return globalEv;
    const localEv = this.getWeatherEvent(seaId);
    if (localEv?.active) return localEv;
    return null;
  }

  serialize() {
    return {
      timer: this.timer,
      weather: this.weather,
      weatherEvent: this.weatherEvent,
      weatherEventRemainingSec: this.weatherEventRemainingSec,
    };
  }

  deserialize(state = {}) {
    if (Number.isFinite(state.timer)) {
      this.timer = ((state.timer % this.cycleDuration) + this.cycleDuration) % this.cycleDuration;
    }
    if (['CLEAR', 'RAIN', 'FOG'].includes(state.weather)) {
      this.weather = state.weather;
    }
    this.clearWeatherEvent();
    this.weatherTimer=0;this.godlessMix=0;this.brassFade=0;this.deadCalmMix=0;
    const saved=WEATHER_EVENTS[state.weatherEvent];
    if(saved && saved.id!=='dead_calm' && Number.isFinite(state.weatherEventRemainingSec) && state.weatherEventRemainingSec>0){
      this.weatherEvent=saved.id;
      this.weatherEventRemainingSec=Math.min(saved.durationSec,state.weatherEventRemainingSec);
      this.validateWeatherEvent(this.currentSeaId);
    }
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

  update(dt, worldWidth, surfaceY, seaId = null, playing = true) {
    if (seaId != null) this.setRealm(seaId);
    const deltaSec = dt / 1000;
    const nextTime = this.timer + deltaSec;
    this._dayCount = (this._dayCount || 0) + Math.floor(nextTime / this.cycleDuration);
    this.timer = nextTime % this.cycleDuration;
    if(playing)this.weatherTimer+=deltaSec;
    this.brassFade=Math.max(0,this.brassFade-deltaSec/1.85);
    const todNow = this.getTimeOfDay();
    const isNightNow = todNow === 'NIGHT';
    this.ensureNightConstellation(isNightNow, deltaSec);

    if (this.weatherEvent) {
      this.weatherEventRemainingSec = Math.max(0, (this.weatherEventRemainingSec || 0) - deltaSec);
      this.validateWeatherEvent(this.currentSeaId);
    }

    // Weather change routine
    if (playing && !this.weatherEvent && this.weatherTimer >= this.weatherDuration) {
      this.rollWeather({ seaId: this.currentSeaId });
    }

    // Update Rain particles if raining or during an Abyssal Storm (suppressed when a special local weatherEvent is active)
    const activeEvent = this.getGlobalEvent();
    const activeWeatherEv = this.getWeatherEvent(this.currentSeaId);
    const weatherEvId = activeWeatherEv.active ? activeWeatherEv.id : null;
    this.godlessMix=Math.max(0,Math.min(1,this.godlessMix+(weatherEvId==='godless_water'?1:-1)*deltaSec/5));
    this.deadCalmMix = Math.max(0, Math.min(1, this.deadCalmMix + (weatherEvId === 'dead_calm' ? 1 : -1) * deltaSec / 6.5));
    const isAbyssalStorm = activeEvent.active && activeEvent.id === 'abyssal_storm';
    const visualStep=1-Math.exp(-Math.min(1,deltaSec)/10);
    for(const kind of ['CLEAR','RAIN','FOG'])this.weatherMix[kind]+=(((isAbyssalStorm?'RAIN':this.weather)===kind?1:0)-this.weatherMix[kind])*visualStep;
    this._skyBlend ||= new AtmosphereBlend(this.getRawSkyColors());
    this._skyBlend.update(this.getRawSkyColors(),Math.min(1,deltaSec));
    if (!weatherEvId && (this.weather === 'RAIN' || isAbyssalStorm || this.weatherMix.RAIN>.005)) {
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

    // Update Fog banks (smoothly slows down during Dead Calm windlessness)
    const windSpeedScale = Math.max(0, 1 - (this.deadCalmMix || 0));
    this.fogBanks.forEach((fog) => {
      fog.x += fog.speed * windSpeedScale * deltaSec;
      if (fog.x > worldWidth + 200) {
        fog.x = -200;
      }
    });

    // Update Bioluminescent plankton motes (faster radiant rise during Biolume Bloom)
    const planktonRiseBoost = weatherEvId === 'biolume_bloom' ? 1.55 : 1;
    this.bioPlankton.forEach((mote) => {
      mote.y += mote.speedY * planktonRiseBoost * deltaSec;
      mote.x += mote.speedX * deltaSec;
      mote.pulseOffset += deltaSec * (weatherEvId === 'biolume_bloom' ? 2.4 : 1.5);

      if (mote.y < surfaceY + 14) {
        mote.y = surfaceY + 600;
        mote.x = Math.random() * worldWidth;
      }
    });

    // Ashfall: drifting gray ash flakes & glowing embers between/beneath them
    if (weatherEvId === 'ashfall') {
      const targetAsh = 72;
      while (this.ashFlakes.length < targetAsh) {
        this.ashFlakes.push({
          x: Math.random() * (worldWidth + 120) - 60,
          y: Math.random() * Math.max(240, surfaceY + 140),
          vx: -10 - Math.random() * 18,
          vy: 14 + Math.random() * 20,
          size: 1.5 + Math.random() * 2.8,
          swayPhase: Math.random() * Math.PI * 2,
          isEmber: Math.random() < 0.24,
          rot: Math.random() * Math.PI,
          alpha: 0.42 + Math.random() * 0.46,
        });
      }
      for (const flake of this.ashFlakes) {
        flake.swayPhase += deltaSec * (flake.isEmber ? 3.2 : 1.8);
        flake.x += (flake.vx + Math.sin(flake.swayPhase) * 14) * deltaSec;
        flake.y += (flake.isEmber ? flake.vy * 0.58 : flake.vy) * deltaSec;
        flake.rot += deltaSec * (flake.isEmber ? 1.8 : 0.9);
        if (flake.y > surfaceY + 185 || flake.x < -70) {
          flake.x = Math.random() * (worldWidth + 100);
          flake.y = -12 - Math.random() * 40;
        }
      }
    } else if (this.ashFlakes.length) {
      this.ashFlakes.length = 0;
    }

    // Starfall: slow meteors falling from sky -> glowing ripple rings on surfaceY (some hiding a Celestial Crate)
    if (weatherEvId === 'starfall') {
      this._starfallSpawnCooldown = (this._starfallSpawnCooldown || 0) - deltaSec;
      if (this._starfallSpawnCooldown <= 0 && this.starfallMeteors.length < 2) {
        this._starfallSpawnCooldown = 2.6 + Math.random() * 2.2;
        const targetX = Math.max(80, Math.min(worldWidth - 80, worldWidth * (0.14 + Math.random() * 0.72)));
        const startY = Math.max(-40, surfaceY - (195 + Math.random() * 70));
        const startX = targetX - (110 + Math.random() * 85) * (Math.random() < 0.5 ? 1 : -1);
        const speed = 58 + Math.random() * 26;
        const dist = Math.max(40, Math.hypot(targetX - startX, surfaceY - startY));
        this.starfallMeteors.push({
          x: startX,
          y: startY,
          targetX,
          targetY: surfaceY,
          vx: ((targetX - startX) / dist) * speed,
          vy: ((surfaceY - startY) / dist) * speed,
          tailLen: 36 + Math.random() * 18,
          hue: Math.random() < 0.5 ? 'cyan' : 'gold',
        });
      }

      for (let i = this.starfallMeteors.length - 1; i >= 0; i--) {
        const m = this.starfallMeteors[i];
        m.x += m.vx * deltaSec;
        m.y += m.vy * deltaSec;
        if (m.y >= m.targetY) {
          const activeCrateRings = this.starfallRings.filter(r => r.hasCrate && !r.crateCollected).length;
          const hasCrate = activeCrateRings < 1 && Math.random() < 0.28;
          if (this.starfallRings.length >= 7) this.starfallRings.shift();
          this.starfallRings.push({
            x: m.x,
            y: m.targetY + 2,
            age: 0,
            maxAge: hasCrate ? 16 : 9,
            hasCrate,
            crateCollected: false,
            hue: m.hue,
            seed: Math.random() * Math.PI * 2,
          });
          if (typeof this.onStarfallImpact === 'function') {
            try { this.onStarfallImpact({ x: m.x, y: m.targetY, hasCrate }); } catch (_) {}
          }
          this.starfallMeteors.splice(i, 1);
        }
      }

      for (let i = this.starfallRings.length - 1; i >= 0; i--) {
        const r = this.starfallRings[i];
        r.age += deltaSec;
        if (r.age >= r.maxAge || r.crateCollected) {
          this.starfallRings.splice(i, 1);
        }
      }
    } else if (this.starfallMeteors.length || this.starfallRings.length) {
      this.starfallMeteors.length = 0;
      this.starfallRings.length = 0;
    }
  }

  hitTestStarfallRing(worldX, worldY) {
    if (!Number.isFinite(worldX) || !Number.isFinite(worldY) || !this.starfallRings.length) return null;
    for (let i = this.starfallRings.length - 1; i >= 0; i--) {
      const r = this.starfallRings[i];
      if (!r.hasCrate || r.crateCollected) continue;
      const dx = worldX - r.x;
      const dy = (worldY - r.y) * 2.1;
      if (dx * dx + dy * dy <= 34 * 34) {
        return r;
      }
    }
    return null;
  }

  claimStarfallRing(worldX, worldY) {
    const ring = this.hitTestStarfallRing(worldX, worldY);
    if (!ring) return null;
    ring.crateCollected = true;
    const celestial = CRATE_RANKS.find(c => c.id === 'crate_celestial') || CRATE_RANKS[4];
    return { crate: { ...celestial }, x: ring.x, y: ring.y };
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
    const localEv = this.getWeatherEvent();
    return (event.active ? event.legendaryMultiplier : 1.0) * (localEv.active ? (localEv.legendaryMultiplier || 1.0) : 1.0);
  }

  getCrateDropMultiplier() {
    const event = this.getGlobalEvent();
    const localEv = this.getWeatherEvent();
    return (event.active ? event.crateMultiplier : 1.0) * (localEv.active ? (localEv.crateMultiplier || 1.0) : 1.0);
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
    const localEv = this.getWeatherEvent();
    if (localEv.active) {
      const min = Math.floor(localEv.timeRemainingSec / 60);
      const sec = localEv.timeRemainingSec % 60;
      return `${localEv.name} (${min}m ${sec}s)`;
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
    const localEv = this.getWeatherEvent();
    if (localEv.active) return localEv.name;
    const w = this.getWeather();
    switch (w) {
      case 'CLEAR': return '✨ Clear Waters';
      case 'FOG': return '🌫️ Gentle Sea Mist';
      case 'RAIN': return '🌧️ Calming Rain';
      default: return '✨ Clear';
    }
  }

  getWeatherType() {
    const localEv = this.getWeatherEvent();
    if (localEv.active) {
      return { icon: localEv.icon, label: localEv.badgeLabel || localEv.name, eventId: localEv.id };
    }
    const w = this.getWeather();
    switch (w) {
      case 'CLEAR': return { icon: '✨', label: 'Clear' };
      case 'FOG': return { icon: '🌫️', label: 'Mist' };
      case 'RAIN': return { icon: '🌧️', label: 'Rain' };
      default: return { icon: '✨', label: 'Clear' };
    }
  }

  getSkyColors() {
    this._skyBlend ||= new AtmosphereBlend(this.getRawSkyColors());
    return this._skyBlend.value;
  }

  getRawSkyColors() {
    const event = this.getGlobalEvent();
    if (event.active && event.sky) {
      return {...event.sky,eventActive:true};
    }
    const localEv = this.getWeatherEvent();
    if (localEv.active && localEv.sky) {
      return {...localEv.sky,eventActive:true};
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
    if (this.getSkyColors().nightMix>.005 && cameraY < surfaceY) {
      ctx.save();
      // Draw subtle twinkling stars in the sky
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 35; i++) {
        const sx = ((i * 127 + 53) % screenWidth);
        const sy = ((i * 91 + 17) % (surfaceY - cameraY));
        const twinkle = 0.4 + Math.sin(this.timer * 2 + i) * 0.4;
        ctx.globalAlpha = twinkle*this.getSkyColors().nightMix;
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.restore();
      ctx.save();ctx.globalAlpha*=this.getSkyColors().nightMix;
      renderFishConstellation(ctx, this.constellationState, screenWidth, surfaceY, cameraY, this.timer);ctx.restore();
    }

    // 2. Layered Rain & Abyssal Storm Downpour
    const activeEvent = this.getGlobalEvent();
    const isAbyssalStorm = activeEvent.active && activeEvent.id === 'abyssal_storm';
    if (this.weatherMix.RAIN>.005 && this.rainDrops.length > 0 && cameraY < surfaceY) {
      ctx.save();
      ctx.globalAlpha*=this.weatherMix.RAIN;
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
    if (this.weatherMix.FOG>.005 && cameraY < surfaceY + 180) {
      ctx.save();
      ctx.globalAlpha*=this.weatherMix.FOG;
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

    // 4. Night Bioluminescent Plankton (High performance dual-arc glow, boosted & vivid during Biolume Bloom)
    const activeLocalEv = this.getWeatherEvent(this.currentSeaId);
    const localEvId = activeLocalEv.active ? activeLocalEv.id : null;
    if (this.getSkyColors().nightMix>.005 || localEvId === 'biolume_bloom') {
      const isBloom = localEvId === 'biolume_bloom';
      ctx.save();
      ctx.globalAlpha*=isBloom?1:this.getSkyColors().nightMix;
      for (let i = 0; i < this.bioPlankton.length; i++) {
        const mote = this.bioPlankton[i];
        const my = mote.y - cameraY;
        if (my > surfaceY - cameraY && my < screenHeight + 40) {
          const pulse = 0.4 + Math.sin(mote.pulseOffset) * 0.5;
          const a = Math.min(1, mote.alpha * pulse * (isBloom ? 1.45 : 1));
          const rad = mote.size * (isBloom ? 2.9 : 2.2);

          // Outer soft glow halo
          ctx.fillStyle = isBloom
            ? (i % 2 === 0 ? `rgba(45, 212, 191, ${a * 0.34})` : `rgba(56, 189, 248, ${a * 0.32})`)
            : `rgba(56, 189, 248, ${a * 0.25})`;
          ctx.beginPath();
          ctx.arc(mote.x, my, rad, 0, Math.PI * 2);
          ctx.fill();

          // Bright inner core
          ctx.fillStyle = isBloom ? `rgba(204, 251, 241, ${Math.min(1, a * 0.95)})` : `rgba(224, 242, 254, ${a * 0.9})`;
          ctx.beginPath();
          ctx.arc(mote.x, my, mote.size * (isBloom ? 1.15 : 0.9), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 5. Ashfall particles: drifting volcanic gray ash flakes with glowing embers beneath & between them
    if (localEvId === 'ashfall' && this.ashFlakes.length) {
      ctx.save();
      // Pass 1: glowing embers visible beneath/between ash flakes
      for (const flake of this.ashFlakes) {
        if (!flake.isEmber) continue;
        const fy = flake.y - cameraY;
        if (fy < -20 || fy > screenHeight + 20) continue;
        const flicker = 0.65 + 0.35 * Math.sin(flake.swayPhase * 1.9);
        ctx.fillStyle = `rgba(249, 115, 22, ${(flake.alpha * 0.32 * flicker).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(flake.x, fy, flake.size * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(254, 240, 138, ${(flake.alpha * 0.92 * flicker).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(flake.x, fy, flake.size * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
      // Pass 2: soft tumbling gray ash flakes across sky and surface haze
      for (const flake of this.ashFlakes) {
        if (flake.isEmber) continue;
        const fy = flake.y - cameraY;
        if (fy < -20 || fy > screenHeight + 20) continue;
        ctx.save();
        ctx.translate(flake.x, fy);
        ctx.rotate(flake.rot);
        ctx.fillStyle = flake.size > 2.8
          ? `rgba(148, 163, 184, ${(flake.alpha * 0.78).toFixed(3)})`
          : `rgba(203, 213, 225, ${(flake.alpha * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, flake.size * 1.15, flake.size * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 6. Starfall: slow meteors falling from sky & glowing impact ripple rings hiding occasional Celestial Crates
    if (localEvId === 'starfall') {
      if (this.starfallMeteors.length && cameraY < surfaceY + 60) {
        ctx.save();
        const horizonScreenY = surfaceY - cameraY;
        for (const m of this.starfallMeteors) {
          const mx = m.x;
          const my = m.y - cameraY;
          if (my > horizonScreenY + 8 || my < -80) continue;
          const norm = Math.max(1, Math.hypot(m.vx, m.vy));
          const tx = mx - (m.vx / norm) * m.tailLen;
          const ty = my - (m.vy / norm) * m.tailLen;
          if (typeof ctx.createLinearGradient === 'function') {
            const grad = ctx.createLinearGradient(tx, ty, mx, my);
            grad.addColorStop(0, m.hue === 'gold' ? 'rgba(253, 224, 71, 0)' : 'rgba(103, 232, 249, 0)');
            grad.addColorStop(0.55, m.hue === 'gold' ? 'rgba(253, 224, 71, 0.45)' : 'rgba(165, 180, 252, 0.5)');
            grad.addColorStop(1, 'rgba(255, 255, 255, 0.96)');
            ctx.strokeStyle = grad;
          } else {
            ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
          }
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(mx, my);
          ctx.stroke();

          ctx.fillStyle = m.hue === 'gold' ? 'rgba(253, 224, 71, 0.28)' : 'rgba(103, 232, 249, 0.28)';
          ctx.beginPath();
          ctx.arc(mx, my, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(mx, my, 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (this.starfallRings.length && Math.abs(surfaceY - cameraY) < screenHeight + 80) {
        ctx.save();
        for (const r of this.starfallRings) {
          const ry = r.y - cameraY;
          if (ry < -40 || ry > screenHeight + 40) continue;
          const fadeIn = Math.min(1, r.age * 2.5);
          const fadeOut = Math.max(0, Math.min(1, (r.maxAge - r.age) / 2.2));
          const alpha = fadeIn * fadeOut;
          const expand = Math.min(1, r.age / 2.4);
          const rad = (r.hasCrate ? 22 : 16) + expand * 18 + Math.sin(this.timer * 2.4 + r.seed) * 3;
          const strokeRgb = r.hasCrate ? '253, 224, 71' : (r.hue === 'gold' ? '196, 181, 253' : '103, 232, 249');
          ctx.strokeStyle = `rgba(${strokeRgb}, ${(alpha * (r.hasCrate ? 0.86 : 0.62)).toFixed(3)})`;
          ctx.lineWidth = r.hasCrate ? 2.1 : 1.5;
          ctx.beginPath();
          ctx.ellipse(r.x, ry, rad, rad * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(224, 242, 254, ${(alpha * 0.45).toFixed(3)})`;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.ellipse(r.x, ry, rad * 0.62, rad * 0.21, 0, 0, Math.PI * 2);
          ctx.stroke();

          if (r.hasCrate && !r.crateCollected) {
            const pulse = 0.65 + 0.35 * Math.sin(this.timer * 4.2 + r.seed);
            ctx.fillStyle = `rgba(253, 224, 71, ${(alpha * 0.30 * pulse).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(r.x, ry, 14, 5.5, 0, 0, Math.PI * 2);
            ctx.fill();
            // Crisp four-point star glint hinting at the concealed Celestial Crate
            ctx.fillStyle = `rgba(255, 251, 235, ${(alpha * 0.94 * pulse).toFixed(3)})`;
            const s = 5.2 * pulse;
            ctx.beginPath();
            ctx.moveTo(r.x, ry - s * 1.4);
            ctx.lineTo(r.x + s * 0.35, ry - s * 0.35);
            ctx.lineTo(r.x + s * 1.4, ry);
            ctx.lineTo(r.x + s * 0.35, ry + s * 0.35);
            ctx.lineTo(r.x, ry + s * 1.4);
            ctx.lineTo(r.x - s * 0.35, ry + s * 0.35);
            ctx.lineTo(r.x - s * 1.4, ry);
            ctx.lineTo(r.x - s * 0.35, ry - s * 0.35);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }
    }
  }
}

export const worldCycle = new WorldCycle();
