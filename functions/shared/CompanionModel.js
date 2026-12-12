import { companionVariant, companionBonuses, rollCompanion } from './CompanionCatalog.js';
import { growthForLevel, rollShiny, discoveryDelay, makeDiscovery } from './CompanionLife.js';

export function companionName(value) {
  if (typeof value !== 'string') throw new Error('invalid-argument');
  const name = value.trim().normalize('NFC');
  if (!name || [...name].length > 24 || /[<>\p{Cc}\p{Cf}]/u.test(name)) throw new Error('invalid-argument');
  return name;
}

// Only the server persists this record. The hidden outcome is selected at opening,
// so retries, interrupted hatch animations and changes in level cannot reroll it.
export function advanceCompanion(current, level, action, random, preferences = {}, context = {}) {
  if (!Number.isSafeInteger(level) || level < 0 || level > 1000000 || !['status', 'open', 'hatch', 'acknowledge', 'preferences', 'evolution-acknowledge', 'collect'].includes(action)) throw new Error('invalid-argument');
  const state = current ? { ...current } : { version: 1, phase: 'locked', outcome: null, name: '', visible: true, revealed: false };
  if (!['locked', 'box', 'egg', 'bonded'].includes(state.phase) || (state.outcome && !companionVariant(state.outcome)) || (['egg', 'bonded'].includes(state.phase) && !state.outcome)) throw new Error('failed-precondition');
  state.version = 2;
  state.shiny = state.shiny === true;
  state.growthStage = Math.max(0, Math.min(3, Number.isInteger(state.growthStage) ? state.growthStage : 0));
  state.evolutionSeen = Math.max(0, Math.min(3, Number.isInteger(state.evolutionSeen) ? state.evolutionSeen : 0));
  state.loreRealms = [...new Set((state.loreRealms || []).filter(id => Number.isInteger(id) && id >= 1 && id <= 7))];
  if (state.phase === 'locked' && level >= 25) state.phase = 'box';
  if (action === 'open' && state.phase === 'box') {
    state.outcome = rollCompanion(random()).id;
    state.shiny = rollShiny(random());
    state.phase = 'egg';
  } else if (action === 'open' && state.phase === 'locked') throw new Error('failed-precondition');
  if (action === 'hatch' && state.phase !== 'bonded') {
    if (state.phase !== 'egg' || level < 35) throw new Error('failed-precondition');
    state.phase = 'bonded';
  }
  if (action === 'acknowledge') {
    if (state.phase !== 'bonded') throw new Error('failed-precondition');
    state.revealed = true;
  }
  if (action === 'preferences') {
    if (state.phase !== 'bonded') throw new Error('failed-precondition');
    if (preferences.name !== undefined) state.name = companionName(preferences.name);
    if (preferences.visible !== undefined) {
      if (typeof preferences.visible !== 'boolean') throw new Error('invalid-argument');
      state.visible = preferences.visible;
    }
  }
  if (state.phase === 'bonded') {
    state.growthStage = Math.max(state.growthStage, growthForLevel(level));
    const sea = context.seaId;
    if (Number.isInteger(sea) && sea >= 1 && sea <= 7 && !state.loreRealms.includes(sea)) state.loreRealms.push(sea);
    state.loreRealms.sort((a,b) => a-b);
    if (action === 'evolution-acknowledge' || action === 'acknowledge') state.evolutionSeen = state.growthStage;
    const now = Number.isSafeInteger(context.now) && context.now > 0 ? context.now : 0;
    state.discovery ||= null;
    state.discoverySerial ||= 0;
    if (action === 'collect') {
      if (!preferences.giftId || (state.discovery?.id !== preferences.giftId && state.lastDiscovery?.id !== preferences.giftId)) throw new Error('failed-precondition');
      if (state.discovery?.id === preferences.giftId) {
        state.lastDiscovery = { ...state.discovery }; state.discovery = null;
        state.nextDiscoveryAt = now + discoveryDelay(state.discoverySerial, null, now);
      }
    } else if (now && state.revealed && !state.discovery) {
      if (!state.nextDiscoveryAt) state.nextDiscoveryAt = now + discoveryDelay(state.discoverySerial, null, now);
      else if (now >= state.nextDiscoveryAt) state.discovery = makeDiscovery(state.outcome, ++state.discoverySerial, random(), level, context.seaId || 1);
    }
  } else if (['collect', 'evolution-acknowledge'].includes(action)) throw new Error('failed-precondition');
  return state;
}

export function publicCompanion(state) {
  const bonded = state.phase === 'bonded';
  return { version: 2, phase: state.phase, variantId: bonded ? state.outcome : null, name: state.name || '', visible: state.visible !== false, revealed: !!state.revealed,
    shiny: bonded && !!state.shiny, growthStage: bonded ? state.growthStage || 0 : 0, evolutionSeen: state.evolutionSeen || 0,
    loreRealms: bonded ? state.loreRealms || [] : [], discovery: bonded ? state.discovery || null : null,
    bonuses: bonded ? companionBonuses(state.outcome, state.growthStage) : {} };
}
