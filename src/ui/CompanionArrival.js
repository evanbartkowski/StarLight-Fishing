import { crewPortrait } from './CrewArtwork.js';
import { PET_DEFINITIONS } from '../data/PetsData.js';

const CREW_PET_IDS = new Set(['cat', 'pelican', 'dolphin', 'shark']);
const DISPLAY_MS = 3500;
const FADE_MS = 420;

let activeCard = null;
let hideTimer = null;
let removeTimer = null;
const arrivalQueue = [];

function isReducedMotion() {
  if (globalThis.__starlightSettings?.reducedMotion) return true;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  }
  return false;
}

function clearTimers() {
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
  if (removeTimer) {
    clearTimeout(removeTimer);
    removeTimer = null;
  }
}

export function clearCompanionArrivalCard() {
  clearTimers();
  arrivalQueue.length = 0;
  if (activeCard?.parentNode) {
    activeCard.parentNode.removeChild(activeCard);
  }
  activeCard = null;
}

function renderCard(petId, options = {}) {
  if (typeof document === 'undefined' || !document.body) return null;
  const def = PET_DEFINITIONS[petId];
  if (!def) return null;

  const reduced = options.reducedMotion ?? isReducedMotion();
  const skinId = options.skinId || options.save?.getPetSkin?.(petId) || 'default';
  const portrait = crewPortrait(petId, skinId);

  const card = document.createElement('div');
  card.className = `companion-arrival-card${reduced ? ' is-reduced-motion' : ''}`;
  card.setAttribute('role', 'status');
  card.setAttribute('aria-live', 'polite');
  card.dataset.petId = petId;

  const portraitWrap = document.createElement('div');
  portraitWrap.className = 'companion-arrival-portrait';
  portraitWrap.innerHTML = portrait;

  const textWrap = document.createElement('div');
  textWrap.className = 'companion-arrival-copy';

  const nameEl = document.createElement('div');
  nameEl.className = 'companion-arrival-name';
  nameEl.textContent = def.name;

  const subEl = document.createElement('div');
  subEl.className = 'companion-arrival-sub';
  subEl.textContent = 'They are waiting in the Journal, under Vessel Crew.';

  textWrap.appendChild(nameEl);
  textWrap.appendChild(subEl);
  card.appendChild(portraitWrap);
  card.appendChild(textWrap);

  document.body.appendChild(card);
  activeCard = card;

  if (!reduced && typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      if (card.isConnected) card.classList.add('is-visible');
    });
  } else {
    card.classList.add('is-visible');
  }

  const duration = Number.isFinite(options.durationMs) ? options.durationMs : DISPLAY_MS;
  const fadeMs = reduced ? 0 : FADE_MS;

  hideTimer = setTimeout(() => {
    hideTimer = null;
    if (!card.isConnected) return;
    if (fadeMs > 0) {
      card.classList.remove('is-visible');
      card.classList.add('is-fading');
      removeTimer = setTimeout(() => {
        removeTimer = null;
        if (card.parentNode) card.parentNode.removeChild(card);
        if (activeCard === card) activeCard = null;
        flushQueue();
      }, fadeMs);
    } else {
      if (card.parentNode) card.parentNode.removeChild(card);
      if (activeCard === card) activeCard = null;
      flushQueue();
    }
  }, duration);

  return card;
}

function flushQueue() {
  if (activeCard || arrivalQueue.length === 0) return;
  const next = arrivalQueue.shift();
  if (next) renderCard(next.petId, next.options);
}

/**
 * Displays a short, non-blocking companion arrival card over the boat for
 * first-time vessel crew arrivals (cat, pelican, dolphin, shark).
 */
export function showCompanionArrivalCard(petId, options = {}) {
  if (!CREW_PET_IDS.has(petId)) return null;
  if (typeof document === 'undefined' || !document.body) return null;
  if (activeCard) {
    if (activeCard.dataset.petId === petId || arrivalQueue.some(item => item.petId === petId)) {
      return activeCard;
    }
    arrivalQueue.push({ petId, options });
    return activeCard;
  }
  return renderCard(petId, options);
}
