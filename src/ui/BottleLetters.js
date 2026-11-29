import { normalizeBottleMessage, SEA_ECHOES, SEA_ECHO_IDS } from '../data/DriftMessages.js';
import { FANTASY_SEAS } from '../entities/SeasData.js';
import { soundManager } from '../audio/SoundManager.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const realmName = id => FANTASY_SEAS.find(realm => realm.id === Number(id))?.name;
const star = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m24 5 4 14 14 5-14 4-4 15-4-15-14-4 14-5Z"/><circle cx="24" cy="24" r="14"/></svg>';
const bottle = '<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M19 5h10v5H19zM20 10v11q-8 4-8 11v14q0 9 12 9t12-9V32q0-7-8-11V10"/><path d="M18 33q6-5 12 0v14q-6 3-12 0zM19 38h10M19 42h8M16 29v15"/></svg>';
const categoryLabels = {
  poem: "A sailor's poem", haiku: "A sailor's drifting haiku", lore: 'An ancient sea note',
  nostalgic: 'A distant memory', funny: 'A humorous note', dumb: 'A silly drift note',
  life: 'A thought on life', useful: 'An angler’s secret',
};

/** The same reader serves surface bottles, dredged letters, inventory and the journal. */
export function openBottleLetter(ui, rawMessage, returnToMessages = false, onReturn = null) {
  let message = normalizeBottleMessage(rawMessage);
  ui.saveSystem.keepBottleMessage(message);
  message = ui.saveSystem.getBottleMessages().find(saved => message.id ? saved.id === message.id : saved.text === message.text) || message;
  const isEcho = SEA_ECHO_IDS.has(message.id);
  const progress = ui.saveSystem.getEchoesProgress();
  const origin = realmName(message.foundRealmId);
  ui._bottleReturnAction = returnToMessages ? () => ui.openJournalLogbook('journal', 'messages') : onReturn;
  ui.activeModal = 'bottleMessage';

  if (message.unlocksFrequency === '7.77') {
    const newlyFound = ui.saveSystem.unlockFrequency777?.();
    ui.saveSystem.recordEasterEgg?.('secret_freq_clue');
    if (newlyFound) ui.showToast('Phantom Frequency unlocked! Select Station 7.77 in your Coastal Radio.');
  }
  ui.openModal(isEcho ? 'Echoes of the Sea' : 'Message from the Sea', `
    <section class="bottle-reader" aria-labelledby="bottle-letter-title">
      <div class="bottle-reader-motes" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<i style="--mote:${i}"></i>`).join('')}</div>
      <article class="echo-parchment">
        <div class="echo-letter-seal" aria-hidden="true">${star}</div>
        <p class="echo-letter-kind">${isEcho ? 'A memory the tide carried home' : escape(categoryLabels[message.category || message.type] || 'A letter from the sea')}</p>
        <h3 id="bottle-letter-title">${escape(message.title)}</h3>
        <div class="echo-letter-flourish" aria-hidden="true"><span></span></div>
        <div id="bottle-message-text">${escape(message.text).replace(/\n/g, '<br>')}</div>
        <p class="echo-letter-hand">${escape(message.author || 'An unknown hand')}</p>
        <div class="echo-letter-origin">${bottle}<span>${origin ? `Found in ${escape(origin)}` : 'Carried from uncharted waters'}</span></div>
      </article>
      <div class="bottle-reader-footer">
        <p>${isEcho ? `${progress.count} / ${progress.total} echoes remembered` : 'Preserved among your bottle letters'}<span>Saved in your field journal</span></p>
        <button class="btn btn-primary" id="btn-bottle-close" type="button">${returnToMessages ? 'Back to Echoes of the Sea' : onReturn ? 'Return to your finds' : 'Return to the sea'}</button>
      </div>
    </section>`, 'bottle-letter');
  // The existing cork and glass harmonics already respect mute and SFX volume.
  soundManager.playBottlePickup();
  document.getElementById('btn-bottle-close').addEventListener('click', () => ui.closeModal());
}

export function renderSeaEchoes(ui) {
  const container = document.getElementById('journal-tab-content');
  if (!container) return;
  const save = ui.saveSystem, messages = save.getBottleMessages();
  const progress = save.getEchoesProgress(), found = new Map(messages.map(message => [message.id, message]));
  const legacy = messages.filter(message => !SEA_ECHO_IDS.has(message.id));
  container.innerHTML = `
    <section class="sea-echoes" aria-labelledby="echoes-heading">
      <header class="echoes-heading"><div class="echoes-heading-art">${bottle}</div><div><h3 id="echoes-heading">Echoes of the Sea</h3><p>Some words are never lost. They wait for the tide to find you.</p></div></header>
      <div class="echoes-progress"><span>Fragments remembered</span><strong>${progress.count} / ${progress.total}</strong>
        <progress value="${progress.count}" max="${progress.total}" aria-label="Echoes of the Sea collection progress"></progress></div>
      <aside class="echoes-reward ${progress.complete ? 'is-unlocked' : ''}">${star}<div><strong>${progress.complete ? 'Celestial Wake unlocked' : 'The sea remembers its keepers'}</strong>
        <p>${progress.complete ? 'A quiet constellation of gold follows your boat. A gift for remembering every echo.' : 'Remember all twenty fragments to unlock a celestial boat aura. Purely cosmetic; yours to equip.'}</p>
        ${progress.complete ? `<button type="button" class="btn btn-secondary" id="btn-echoes-aura" aria-pressed="${Boolean(save.data.settings.echoesAuraEnabled)}">${save.data.settings.echoesAuraEnabled ? 'Hide celestial wake' : 'Equip celestial wake'}</button>` : ''}</div></aside>
      <div class="bottle-letter-list">
        ${FANTASY_SEAS.map(realm => {
          const poems = SEA_ECHOES.filter(poem => poem.realmId === realm.id);
          const count = poems.filter(poem => found.has(poem.id)).length;
          return `<section class="echoes-realm" data-realm="${realm.id}" aria-label="${escape(realm.name)} fragments"><h4>${escape(realm.name)}<span>${count} / ${poems.length}</span></h4><div class="echoes-grid">
            ${poems.map(poem => {
              const saved = found.get(poem.id);
              return saved ? `<button type="button" class="echo-card" data-echo-id="${poem.id}" data-letter-index="${messages.indexOf(saved)}"><span class="echo-card-art">${bottle}</span><span class="echo-card-copy"><strong>${escape(poem.title)}</strong><span>${realmName(saved.foundRealmId) ? `Found in ${escape(realmName(saved.foundRealmId))}` : 'Origin unrecorded'}</span></span><span class="echo-card-read">Read</span></button>` :
                `<div class="echo-card echo-card--locked" aria-label="Undiscovered poem in ${escape(realm.name)}"><span class="echo-card-art">${bottle}<b>?</b></span><span class="echo-card-copy"><strong>A sealed memory</strong><span>Still drifting in these waters</span></span></div>`;
            }).join('')}</div></section>`;
        }).join('')}
        <section class="echoes-older-letters"><h4>Letters from passing tides <span>${legacy.length}</span></h4><p>Your other poems, haikus, memories and sea notes are kept here.</p>
          ${legacy.length ? `<div class="echoes-legacy-grid">${legacy.map(message => `<button type="button" class="echo-legacy-letter" data-letter-index="${messages.indexOf(message)}">${bottle}<span><strong>${escape(message.title)}</strong><span>${escape(categoryLabels[message.category || message.type] || 'A letter from the sea')}</span></span></button>`).join('')}</div>` : '<p class="echoes-empty">Find a floating bottle or dredge one up to begin this part of your archive.</p>'}
        </section>
      </div>
    </section>`;
  for (const button of container.querySelectorAll('[data-letter-index]')) {
    button.addEventListener('click', () => ui.showBottleMessage(messages[Number(button.dataset.letterIndex)], true));
  }
  container.querySelector('#btn-echoes-aura')?.addEventListener('click', () => {
    save.setEchoesAuraEnabled(!save.data.settings.echoesAuraEnabled);
    renderSeaEchoes(ui);
  });
}
