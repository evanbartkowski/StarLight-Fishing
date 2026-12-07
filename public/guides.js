// Progressive enhancements only: every chapter and specimen remains real HTML.
const search=document.getElementById('guide-fish-search');
if(search){
  const rarity=document.getElementById('guide-fish-rarity'),realm=document.getElementById('guide-fish-realm'),count=document.getElementById('guide-fish-count'),more=document.getElementById('guide-fish-more');
  const entries=[...document.querySelectorAll('.sg-specimen')];let limit=24;
  const update=()=>{
    const query=search.value.trim().toLowerCase();let matches=0,shown=0;
    for(const entry of entries){const match=(!query||entry.dataset.name.includes(query))&&(!rarity.value||entry.dataset.rarity===rarity.value)&&(!realm.value||entry.dataset.realm===realm.value);if(match)matches++;entry.hidden=!match||shown>=limit;if(match&&shown<limit)shown++;}
    count.textContent=`${matches} ${matches===1?'discovery':'discoveries'}${shown<matches?` · showing ${shown}`:''}${matches===0?' — try another name or clear a filter.':''}`;more.hidden=shown>=matches;
  };
  for(const field of[search,rarity,realm])field.addEventListener('input',()=>{limit=24;update();});
  more.addEventListener('click',()=>{limit+=48;update();});update();
}
const tiers=[...document.querySelectorAll('[data-guide-tier]')],plans=[...document.querySelectorAll('[data-guide-tier-panel]')];
if(tiers.length){const select=id=>{for(const button of tiers)button.setAttribute('aria-pressed',String(button.dataset.guideTier===id));for(const panel of plans)panel.hidden=panel.dataset.guideTierPanel!==id;};for(const button of tiers)button.addEventListener('click',()=>select(button.dataset.guideTier));select('1');}
if('IntersectionObserver'in window){const links=[...document.querySelectorAll('.sg-toc a[href^="#"]')];const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){for(const link of links)link.classList.toggle('is-reading',link.hash===`#${entry.target.id}`);}}, {rootMargin:'-10% 0px -65% 0px'});for(const chapter of document.querySelectorAll('.sg-section[id]'))observer.observe(chapter);}
