import { EMPORIUM_COMPANIONS, equippedCompanion, equipCompanion, resolveCompanionAlias } from '../../functions/shared/EmporiumCompanions.js';
import { COMPANION_SPECIES, COMPANION_RARITIES, companionVariant } from '../../functions/shared/CompanionCatalog.js';
import { companionArtwork } from '../rendering/EmporiumCompanionArt.js';
import { companionSVG } from '../rendering/MysteryCompanionArt.js';
import { startShopScene } from '../rendering/GemShopArt.js';
import { accountManager } from '../systems/AccountManager.js';
import { soundManager } from '../audio/SoundManager.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

export function ownedCompanionBeasts(save, mysteryCompanion = null) {
  const data = save?.data || {};
  const ownedCosmetics = Array.isArray(data.ownedPremiumCosmetics) ? data.ownedPremiumCosmetics.map(resolveCompanionAlias) : [];
  const activeBundle = equippedCompanion(data);
  const state = mysteryCompanion?.service?.state || data.companion || null;
  const variant = companionVariant(state?.variantId);
  const species = variant ? COMPANION_SPECIES[variant.speciesId] : null;
  const entries = [];

  if (variant && species) {
    const rarityMeta = COMPANION_RARITIES[variant.rarity] || COMPANION_RARITIES.common;
    entries.push({
      kind: 'bonded',
      id: 'bonded',
      name: state?.name || species.name,
      subtitle: `${species.name} · ${variant.name}`,
      story: species.description,
      badge: `${rarityMeta.name} Companion`,
      rarity: variant.rarity || 'common',
      accent: rarityMeta.color || '#d8c593',
      active: !activeBundle,
      variant,
      state,
    });
  }

  for (const pet of EMPORIUM_COMPANIONS) {
    if (!ownedCosmetics.includes(pet.id)) continue;
    entries.push({
      kind: 'bundle',
      id: pet.id,
      collectionId: pet.collectionId,
      name: pet.name,
      subtitle: pet.collectionName,
      story: pet.story,
      badge: 'Exotic Bundle Exclusive',
      rarity: pet.rarity || 'mythic',
      accent: pet.colors[2] || '#e6cf98',
      tint: pet.colors[0] || '#cfe8f2',
      deep: pet.colors[3] || '#12263b',
      active: activeBundle?.id === pet.id,
      pet,
    });
  }

  return entries;
}

export function renderCrewCompanionCollection(save, mysteryCompanion = null) {
  const entries = ownedCompanionBeasts(save, mysteryCompanion);
  if (entries.length < 2) return '';
  const savedIds = save.data.settings?.seenCompanionBeasts;
  const seen = Array.isArray(savedIds) ? savedIds : [];
  const fresh = entries.some(entry => !seen.includes(entry.id));
  return `<button type="button" class="bond-switch${fresh?' has-new':''}" aria-label="Switch companion${fresh?', new companion available':''}" title="Companion Collection" aria-haspopup="dialog">
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor"><path d="M6 24Q6 20 12 15Q16 11 20 15Q26 20 26 24Q26 29 20 27Q16 25 12 27Q6 29 6 24"/><ellipse cx="6" cy="13" rx="3" ry="4"/><ellipse cx="13" cy="8" rx="3" ry="4"/><ellipse cx="21" cy="8" rx="3" ry="4"/><ellipse cx="27" cy="14" rx="3" ry="4"/></svg>
  </button>`;
}

function collectionPanel(entries) {
  const active = entries.find(entry => entry.active) || entries[0];
  const multiple = entries.length > 1;
  const cards = entries.map(entry => {
    const art = entry.kind === 'bonded'
      ? `<div class="crew-companion-card-svg">${companionSVG(entry.variant.id, true, 'full', entry.state)}</div>`
      : `<div class="crew-companion-card-img">${companionArtwork(entry.id)}</div>`;
    return `<article class="crew-companion-card ${entry.active ? 'is-active' : ''}" data-companion-id="${esc(entry.id)}" data-companion-kind="${entry.kind}" style="--pet-accent:${entry.accent}">
      <button type="button" class="crew-companion-select" data-companion-select="${esc(entry.id)}" aria-pressed="${entry.active}">
        <span class="crew-companion-state">${entry.active ? 'Active' : 'Owned'}</span>
        ${art}
        <strong>${esc(entry.name)}</strong>
        <small>${esc(entry.subtitle)}</small>
      </button>
      ${multiple ? `<button type="button" class="btn btn-secondary crew-companion-switch" data-companion-equip="${esc(entry.id)}" ${entry.active ? 'disabled' : ''}>${entry.active ? 'Sailing beside you' : 'Switch to companion'}</button>` : ''}
    </article>`;
  }).join('');

  return `<section class="crew-companion-collection" aria-label="Companion Collection">
    <header class="crew-companion-header">
      <div>
        <h3>Companion Collection</h3>
        <p>${multiple ? 'Switch freely among the companion beasts you own. One accompanies your vessel at a time, and your bonded companion’s passive remains active.' : 'Your owned companion beast sails beside your vessel. Any companion beasts unlocked through bundles will appear here so you can switch between them.'}</p>
      </div>
      <span class="crew-companion-count">${entries.length} owned</span>
    </header>
    <div class="crew-companion-stage" style="--pet-accent:${active.accent}">
      <div class="crew-companion-stage-art" id="crew-companion-stage-art">
        <canvas class="crew-companion-canvas" id="crew-companion-canvas" aria-label="Animated companion preview" ${active.kind === 'bundle' ? '' : 'hidden'}></canvas>
        <div class="crew-companion-bonded-stage" id="crew-companion-bonded-stage" ${active.kind === 'bonded' ? '' : 'hidden'}>${active.kind === 'bonded' ? companionSVG(active.variant.id, true, 'full', active.state) : ''}</div>
      </div>
      <div class="crew-companion-stage-copy">
        <span class="crew-companion-badge" id="crew-companion-badge">${esc(active.badge)}</span>
        <h4 id="crew-companion-name">${esc(active.name)}</h4>
        <p class="crew-companion-subtitle" id="crew-companion-subtitle">${esc(active.subtitle)}</p>
        <p class="crew-companion-story" id="crew-companion-story">${esc(active.story)}</p>
        <div class="crew-companion-stage-actions">
          <span class="crew-companion-status" id="crew-companion-status" role="status">${active.active ? 'Sailing beside your vessel' : 'Ready to sail beside you'}</span>
          ${multiple ? `<button type="button" class="btn btn-primary" id="crew-companion-equip" ${active.active ? 'disabled' : ''}>${active.active ? 'Currently active' : 'Switch to this companion'}</button>` : ''}
        </div>
      </div>
    </div>
    <div class="crew-companion-grid">${cards}</div>
  </section>`;
}

export function bindCrewCompanionCollection(ui, root = document, onChanged = null) {
  if (!root?.addEventListener) return () => {};
  let picker = null;
  const show = (trigger = null) => {
    if (picker) return;
    const save = ui.saveSystem;
    const entries = ownedCompanionBeasts(save, ui.mysteryCompanion);
    if (entries.length < 2) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'bond-picker';
    dialog.setAttribute('aria-label', 'Companion Collection');
    dialog.innerHTML = '<button class="bond-dismiss" type="button" aria-label="Close collection" autofocus>×</button>' + collectionPanel(entries);
    document.body.append(dialog);
    dialog.showModal();
    picker = dialog;
    const stop = bindPicker(ui,dialog.querySelector('.crew-companion-collection'),onChanged);
    const dismiss = () => {
      if (picker !== dialog) return;
      picker = null;
      stop();
      dialog.remove();
      const focusTarget = (trigger?.isConnected && trigger) || root.querySelector?.('.bond-switch');
      if (focusTarget?.isConnected) focusTarget.focus();
    };
    dialog.addEventListener('close',dismiss,{once:true});
    dialog.addEventListener('keydown',event=>event.stopPropagation());
    dialog.querySelector('.bond-dismiss').onclick=()=>dialog.close();
    const button = root.querySelector?.('.bond-switch');
    if (button) {
      button.classList.remove('has-new');
      button.setAttribute('aria-label','Switch companion');
    }
    (save.data.settings ||= {}).seenCompanionBeasts = entries.map(entry=>entry.id);
    save.save();
  };
  const onClick = event => {
    const btn = event.target?.closest?.('.bond-switch');
    if (btn && root.contains(btn)) show(btn);
  };
  root.addEventListener('click', onClick);
  return () => {
    root.removeEventListener('click', onClick);
    picker?.close();
  };
}

function bindPicker(ui,section,onChanged) {
  const save = ui.saveSystem;
  const entries = ownedCompanionBeasts(save, ui.mysteryCompanion);
  if (!entries.length) return () => {};

  let selected = entries.find(entry => entry.active) || entries[0];
  let stopCanvas = () => {};

  const stage = section.querySelector('.crew-companion-stage');
  const canvas = section.querySelector('#crew-companion-canvas');
  const bondedStage = section.querySelector('#crew-companion-bonded-stage');
  const badgeEl = section.querySelector('#crew-companion-badge');
  const nameEl = section.querySelector('#crew-companion-name');
  const subEl = section.querySelector('#crew-companion-subtitle');
  const storyEl = section.querySelector('#crew-companion-story');
  const statusEl = section.querySelector('#crew-companion-status');
  const equipBtn = section.querySelector('#crew-companion-equip');

  const syncStage = () => {
    stopCanvas();
    stopCanvas = () => {};
    const currentBundle = equippedCompanion(save.data);
    const isActive = selected.kind === 'bundle' ? currentBundle?.id === selected.id : !currentBundle;

    if (stage) stage.style.setProperty('--pet-accent', selected.accent);
    if (badgeEl) badgeEl.textContent = selected.badge;
    if (nameEl) nameEl.textContent = selected.name;
    if (subEl) subEl.textContent = selected.subtitle;
    if (storyEl) storyEl.textContent = selected.story;
    if (statusEl) statusEl.textContent = isActive ? 'Sailing beside your vessel' : 'Ready to sail beside you';
    if (equipBtn) {
      equipBtn.disabled = isActive;
      equipBtn.textContent = isActive ? 'Currently active' : 'Switch to this companion';
    }

    if (selected.kind === 'bundle') {
      if (bondedStage) { bondedStage.hidden = true; bondedStage.innerHTML = ''; }
      if (canvas) {
        canvas.hidden = false;
        stopCanvas = startShopScene(canvas, [selected.id], {
          collectionId: selected.collectionId,
          maxFps: 30,
          preview: { mode: 'companion', night: true },
        });
      }
    } else {
      if (canvas) canvas.hidden = true;
      if (bondedStage) {
        bondedStage.hidden = false;
        bondedStage.innerHTML = companionSVG(selected.variant.id, true, 'full', selected.state);
      }
    }

    section.querySelectorAll('[data-companion-select]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.companionSelect === selected.id));
    });
    section.querySelectorAll('.crew-companion-card').forEach(card => {
      const cardId = card.dataset.companionId;
      const cardActive = card.dataset.companionKind === 'bundle' ? currentBundle?.id === cardId : !currentBundle;
      card.classList.toggle('is-active', cardActive);
      card.classList.toggle('is-selected', cardId === selected.id);
      const pill = card.querySelector('.crew-companion-state');
      if (pill) pill.textContent = cardActive ? 'Active' : 'Owned';
      const sw = card.querySelector('[data-companion-equip]');
      if (sw) {
        sw.disabled = cardActive;
        sw.textContent = cardActive ? 'Sailing beside you' : 'Switch to companion';
      }
    });
  };

  const applySelection = entry => {
    if (!entry) return;
    const targetId = entry.kind === 'bundle' ? entry.id : null;
    if (!equipCompanion(save.data, targetId)) return;
    soundManager.playButtonClick();
    save.save();
    accountManager.syncCloudSave().catch(() => {});
    selected = entry;
    syncStage();
    onChanged?.(entry);
  };

  section.querySelectorAll('[data-companion-select]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = entries.find(entry => entry.id === btn.dataset.companionSelect);
      if (!next) return;
      soundManager.playButtonClick();
      selected = next;
      syncStage();
    });
  });

  section.querySelectorAll('[data-companion-equip]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = entries.find(entry => entry.id === btn.dataset.companionEquip);
      applySelection(next);
    });
  });

  equipBtn?.addEventListener('click', () => applySelection(selected));
  syncStage();

  return () => {
    stopCanvas();
    stopCanvas = () => {};
  };
}

export function openCompanionCollection(ui) {
  ui?.openJournalLogbook?.('journal', 'crew');
}
