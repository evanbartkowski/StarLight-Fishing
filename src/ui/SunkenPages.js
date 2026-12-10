import { SUNKEN_PAGES, SUNKEN_PAGE_BY_ID } from '../data/SunkenPages.js';
import { FANTASY_SEAS } from '../entities/SeasData.js';
import { sunkenPageArt, sunkenScrollIcon } from '../rendering/SunkenPageArt.js';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const realmName=id=>FANTASY_SEAS.find(s=>s.id===id)?.name||'uncharted water';

export function renderSunkenFinds(items,save){
  const finds=items.filter(item=>item.isSunkenPage&&SUNKEN_PAGE_BY_ID.has(item.pageId));
  if(!finds.length)return'';
  return `<section class="sunken-dive-finds" aria-labelledby="sunken-finds-title"><header>${sunkenScrollIcon}<div><small>Carried up from the quiet</small><h3 id="sunken-finds-title">Sunken pages</h3></div></header><div class="sunken-find-grid">${finds.map((item,i)=>{
    const page=SUNKEN_PAGE_BY_ID.get(item.pageId);
    return`<button type="button" class="sunken-find" data-read-sunken-page="${page.id}" style="--ink:${page.ink};--leaf-delay:${i*.12}s" aria-label="Unfurl ${escape(page.title)}"><span class="sunken-find-paper"><span class="sunken-find-art">${sunkenPageArt(page)}</span><span class="sunken-find-copy"><small>A recovered manuscript</small><strong>${escape(page.title)}</strong><span>${escape(page.author)}</span><span class="sunken-find-read">Unfurl the page <i aria-hidden="true">↗</i></span></span></span></button>`;
  }).join('')}</div><p class="sunken-find-saved">Dried and preserved in your journal. These pages take no space in your hold.</p></section>`;
}

export function bindSunkenFinds(ui,onReturn){
  document.querySelectorAll('[data-read-sunken-page]').forEach(button=>button.addEventListener('click',()=>openSunkenPage(ui,button.dataset.readSunkenPage,onReturn)));
}

export function openSunkenPage(ui,id,onReturn=null){
  const page=SUNKEN_PAGE_BY_ID.get(id),entry=ui.saveSystem.data.sunkenPages?.[id];
  if(!page||!entry)return;
  ui.saveSystem.markSunkenPageRead(id);
  ui._sunkenPageReturnAction=onReturn||(()=>ui.openJournalLogbook('journal','pages'));
  ui.activeModal='sunkenPage';
  const plain=!!ui.saveSystem.data.settings.manuscriptPrint;
  ui.openModal('A page the sea kept',`
    <section class="sunken-reader ${plain?'is-print':''}" style="--ink:${page.ink}" aria-labelledby="sunken-page-title">
      <div class="sunken-reader-toolbar"><span>${escape(realmName(entry.realmId))} · ${Math.round(entry.depth)}m</span><button type="button" id="sunken-script-toggle" aria-pressed="${plain}">${plain?'Handwritten script':'Clear print'}</button></div>
      <div class="sunken-unfurl">
        <article class="sunken-manuscript">
          <header class="sunken-manuscript-heading"><span class="sunken-archive-number">LEAF ${String(SUNKEN_PAGES.indexOf(page)+1).padStart(2,'0')} · RECOVERED WRITINGS</span><h3 id="sunken-page-title">${escape(page.title)}</h3><p class="sunken-page-date">${escape(page.date)}</p></header>
          <div class="sunken-page-illustration">${sunkenPageArt(page)}</div>
          <div class="sunken-page-writing">${page.paragraphs.map(text=>`<p>${escape(text)}</p>`).join('')}</div>
          <footer class="sunken-page-signature"><span aria-hidden="true">❦</span><p>${escape(page.author)}</p></footer>
          <p class="sunken-conservator-note"><span>In the margin</span>${escape(page.note)}</p>
        </article>
        <span class="sunken-paper-roll sunken-paper-roll--top" aria-hidden="true"></span><span class="sunken-paper-roll sunken-paper-roll--bottom" aria-hidden="true"></span>
      </div>
      <div class="sunken-reader-footer"><span>Preserved in your journal · ${ui.saveSystem.getSunkenPages().length} / ${SUNKEN_PAGES.length} pages</span><button type="button" class="btn btn-secondary" id="sunken-page-return">${onReturn?'Return to your finds':'Back to sunken pages'}</button></div>
    </section>`,'sunken-page');
  document.getElementById('sunken-page-return').addEventListener('click',()=>ui.closeModal());
  document.getElementById('sunken-script-toggle').addEventListener('click',event=>{
    const print=document.querySelector('.sunken-reader').classList.toggle('is-print');
    event.currentTarget.setAttribute('aria-pressed',String(print));event.currentTarget.textContent=print?'Handwritten script':'Clear print';
    ui.saveSystem.data.settings.manuscriptPrint=print;ui.saveSystem.save();
  });
}

export function renderSunkenArchive(ui){
  const container=document.getElementById('journal-tab-content');if(!container)return;
  const archive=ui.saveSystem.data.sunkenPages||{},count=Object.keys(archive).length;
  container.innerHTML=`<section class="sunken-archive"><header class="sunken-archive-heading">${sunkenScrollIcon}<div><small>The drowned world, in its own hand</small><h3>Sunken pages</h3><p>Letters left unsent. Accounts never settled. Small things the sea could not bear to lose.</p></div></header><div class="sunken-archive-progress"><span>Manuscripts preserved</span><strong>${count} / ${SUNKEN_PAGES.length}</strong><progress value="${count}" max="${SUNKEN_PAGES.length}" aria-label="Sunken pages collection"></progress></div>${FANTASY_SEAS.map(realm=>{
    const pages=SUNKEN_PAGES.filter(p=>p.realmId===realm.id);
    return`<section class="sunken-archive-realm"><h4>${escape(realm.name)}<small>${pages.filter(p=>archive[p.id]).length} / ${pages.length}</small></h4><div class="sunken-archive-grid">${pages.map(page=>archive[page.id]?`<button type="button" class="sunken-archive-card" data-read-sunken-page="${page.id}" style="--ink:${page.ink}"><span class="sunken-archive-plate">${sunkenPageArt(page)}</span><span class="sunken-archive-card-copy"><strong>${escape(page.title)}</strong><span>${escape(page.author)}</span><small>${archive[page.id].read?'Read again':'Unread manuscript'}</small></span></button>`:`<div class="sunken-archive-card is-undiscovered">${sunkenScrollIcon}<span><strong>A hand not yet found</strong><span>Still beneath these waters</span></span></div>`).join('')}</div></section>`;
  }).join('')}</section>`;
  bindSunkenFinds(ui,()=>ui.openJournalLogbook('journal','pages'));
}
