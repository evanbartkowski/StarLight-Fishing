export const REALM_PERK_VOOSH_ASSETS = Object.freeze([
 '/audio/realm-mastery/perk-voosh-1.mp3',
 '/audio/realm-mastery/perk-voosh-2.mp3',
 '/audio/realm-mastery/perk-voosh-3.mp3',
]);

let vooshCycleIndex = 0;
const decodedCache = new Map(); // src -> Promise<AudioBuffer|null>

export function pickRealmVooshAsset(realmId = null) {
 if (Number.isInteger(realmId) && realmId >= 1) {
  const idx = (realmId - 1 + vooshCycleIndex++) % REALM_PERK_VOOSH_ASSETS.length;
  return REALM_PERK_VOOSH_ASSETS[idx];
 }
 return REALM_PERK_VOOSH_ASSETS[vooshCycleIndex++ % REALM_PERK_VOOSH_ASSETS.length];
}

export function preloadRealmImpact(context, realmId = null) {
 const src = Number.isInteger(realmId) && realmId >= 1
  ? REALM_PERK_VOOSH_ASSETS[(realmId - 1) % REALM_PERK_VOOSH_ASSETS.length]
  : REALM_PERK_VOOSH_ASSETS[0];
 const targets = [src, ...REALM_PERK_VOOSH_ASSETS.filter(u => u !== src)];
 if (!context || typeof fetch !== 'function') return Promise.resolve(null);
 const loadOne = (url) => {
  if (decodedCache.has(url)) return decodedCache.get(url);
  const job = fetch(url)
   .then(res => (res.ok ? res.arrayBuffer() : null))
   .then(buf => (buf && typeof context.decodeAudioData === 'function' ? context.decodeAudioData(buf.slice(0)) : null))
   .catch(() => null);
  decodedCache.set(url, job);
  return job;
 };
 return Promise.all(targets.map(loadOne)).then(arr => arr[0] || null);
}

function playSynthFallback(context, volume) {
 const now = context.currentTime;
 const gain = context.createGain();
 const nodes = [];
 gain.gain.value = Math.min(1, volume) * 0.19;
 gain.connect(context.destination);
 const tone = (frequency, end, life, amplitude, type = 'sine') => {
  const osc = context.createOscillator(), env = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  osc.frequency.exponentialRampToValueAtTime(end, now + life);
  env.gain.setValueAtTime(0.0001, now);
  env.gain.exponentialRampToValueAtTime(amplitude, now + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, now + life);
  osc.connect(env); env.connect(gain);
  osc.start(now); osc.stop(now + life + 0.05);
  nodes.push(osc, env);
 };
 tone(108, 33, 0.62, 0.6, 'triangle');
 tone(523, 520, 1.2, 0.18);
 tone(784, 780, 1.4, 0.12);
 const timer = setTimeout(() => destroy(), 1800);
 let disposed = false;
 function destroy() {
  if (disposed) return;
  disposed = true;
  clearTimeout(timer);
  for (const node of nodes) { try { node.stop?.(); } catch {} node.disconnect(); }
  gain.disconnect();
 }
 return { destroy, setMuted(value) { gain.gain.setTargetAtTime(value ? 0 : Math.min(1, volume) * 0.19, context.currentTime, 0.025); } };
}

export function playRealmImpact(context, { muted = false, volume = 0.7, realmId = null } = {}) {
 if (muted || volume <= 0) return { destroy() {}, setMuted() {} };
 const src = pickRealmVooshAsset(realmId);
 const targetGain = Math.min(1, Math.max(0, volume)) * 0.78;
 let disposed = false;
 let isMuted = muted;
 let activeAudioEl = null;
 let activeGain = null;
 let activeSource = null;
 let fallbackHandle = null;
 let cleanupTimer = 0;

 const playHtmlFallback = () => {
  if (disposed) return;
  if (typeof Audio === 'function') {
   try {
    const el = new Audio(src);
    el.volume = isMuted ? 0 : targetGain;
    activeAudioEl = el;
    el.play?.().catch(() => {
     if (!disposed && context?.state === 'running') fallbackHandle = playSynthFallback(context, volume);
    });
    cleanupTimer = setTimeout(() => destroy(), 3800);
    return;
   } catch { /* fall through to synth */ }
  }
  if (context?.state === 'running') fallbackHandle = playSynthFallback(context, volume);
 };

 const playDecoded = (buffer) => {
  if (disposed) return;
  if (!buffer || !context || context.state !== 'running') {
   playHtmlFallback();
   return;
  }
  try {
   const gain = context.createGain();
   gain.gain.value = isMuted ? 0 : targetGain;
   gain.connect(context.destination);
   const source = context.createBufferSource();
   source.buffer = buffer;
   source.connect(gain);
   source.start(context.currentTime);
   activeGain = gain;
   activeSource = source;
   const lifeMs = Math.max(1200, Math.ceil((buffer.duration || 2.5) * 1000) + 150);
   cleanupTimer = setTimeout(() => destroy(), lifeMs);
  } catch {
   playHtmlFallback();
  }
 };

 if (context && context.state === 'running' && typeof fetch === 'function') {
  const existing = decodedCache.get(src);
  if (existing) {
   existing.then(playDecoded, () => playHtmlFallback());
  } else {
   const job = fetch(src)
    .then(res => (res.ok ? res.arrayBuffer() : null))
    .then(buf => (buf && typeof context.decodeAudioData === 'function' ? context.decodeAudioData(buf.slice(0)) : null))
    .catch(() => null);
   decodedCache.set(src, job);
   job.then(playDecoded, () => playHtmlFallback());
  }
 } else {
  playHtmlFallback();
 }

 function destroy() {
  if (disposed) return;
  disposed = true;
  clearTimeout(cleanupTimer);
  if (activeSource) { try { activeSource.stop(); } catch {} try { activeSource.disconnect(); } catch {} activeSource = null; }
  if (activeGain) { try { activeGain.disconnect(); } catch {} activeGain = null; }
  if (activeAudioEl) { try { activeAudioEl.pause(); activeAudioEl.currentTime = 0; } catch {} activeAudioEl = null; }
  fallbackHandle?.destroy();
  fallbackHandle = null;
 }

 return {
  src,
  destroy,
  setMuted(value) {
   isMuted = !!value;
   if (activeGain && context) activeGain.gain.setTargetAtTime(isMuted ? 0 : targetGain, context.currentTime, 0.025);
   if (activeAudioEl) activeAudioEl.volume = isMuted ? 0 : targetGain;
   fallbackHandle?.setMuted(isMuted);
  },
 };
}
