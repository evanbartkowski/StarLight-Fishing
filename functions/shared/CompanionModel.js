import { companionVariant, companionBonuses, rollCompanion } from './CompanionCatalog.js';

export function companionName(value) {
  if (typeof value !== 'string') throw new Error('invalid-argument');
  const name = value.trim().normalize('NFC');
  if (!name || [...name].length > 24 || /[<>\p{Cc}\p{Cf}]/u.test(name)) throw new Error('invalid-argument');
  return name;
}

// Only the server persists this record. The hidden outcome is selected at opening,
// so retries, interrupted hatch animations and changes in level cannot reroll it.
export function advanceCompanion(current, level, action, random, preferences = {}) {
  if (!Number.isSafeInteger(level) || level < 0 || level > 1000000 || !['status', 'open', 'hatch', 'acknowledge', 'preferences'].includes(action)) throw new Error('invalid-argument');
  const state = current ? { ...current } : { version: 1, phase: 'locked', outcome: null, name: '', visible: true, revealed: false };
  if (!['locked', 'box', 'egg', 'bonded'].includes(state.phase) || (state.outcome && !companionVariant(state.outcome)) || (['egg', 'bonded'].includes(state.phase) && !state.outcome)) throw new Error('failed-precondition');
  if (state.phase === 'locked' && level >= 25) state.phase = 'box';
  if (action === 'open' && state.phase === 'box') {
    state.outcome = rollCompanion(random()).id;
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
  return state;
}

export function publicCompanion(state) {
  const bonded = state.phase === 'bonded';
  return { version: 1, phase: state.phase, variantId: bonded ? state.outcome : null, name: state.name || '', visible: state.visible !== false, revealed: !!state.revealed,
    bonuses: bonded ? companionBonuses(state.outcome) : {} };
}
