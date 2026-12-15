import { ACHIEVEMENTS, GRAND_ACHIEVEMENT_IDS as grandIds } from '../data/AchievementsData.js';
import { achievementGems } from '../data/GemEconomy.js';
import { trophyArtwork } from './TrophyArtwork.js';
import { simpleIcon } from './SimpleIcons.js';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

export function visibleAchievements(save) {
  const chains=new Map(),chosen=new Set();
  for(const achievement of ACHIEVEMENTS)if(achievement.chainId&&!grandIds.has(achievement.id)){const group=chains.get(achievement.chainId)||[];group.push(achievement);chains.set(achievement.chainId,group);}
  for(const group of chains.values()){
    group.sort((a,b)=>a.level-b.level);
    const next=group.find(a=>save.isAchievementUnlocked(a.id)&&!save.isAchievementClaimed(a.id))||group.find(a=>!save.isAchievementUnlocked(a.id))||group.at(-1);
    chosen.add(next.id);
  }
  return ACHIEVEMENTS.filter(a=>(!a.chainId||grandIds.has(a.id)||chosen.has(a.id))&&(!a.id.startsWith('hollow_')||save.isAchievementUnlocked(a.id))&&(!save.data.settings.hideCompletedAchievements||!save.isAchievementClaimed(a.id)))
    .sort((a,b)=>Number(save.isAchievementUnlocked(b.id)&&!save.isAchievementClaimed(b.id))-Number(save.isAchievementUnlocked(a.id)&&!save.isAchievementClaimed(a.id)));
}
export function renderAchievements(save) {
  save.checkAchievements();
  const all=ACHIEVEMENTS.filter(a=>!a.id.startsWith('hollow_')||save.isAchievementUnlocked(a.id));
  const earned=all.filter(a=>save.isAchievementUnlocked(a.id)).length,claimed=all.filter(a=>save.isAchievementClaimed(a.id)).length,ready=earned-claimed;
  const stats=save.data.stats;
  const coin=simpleIcon('coin'),gem=simpleIcon('gem');
  const cards=visibleAchievements(save);
  const claimable=cards.filter(a=>save.isAchievementUnlocked(a.id)&&!save.isAchievementClaimed(a.id));
  const remaining=cards.filter(a=>!claimable.includes(a));
  const card=achievement=>{
    const unlocked=save.isAchievementUnlocked(achievement.id),paid=save.isAchievementClaimed(achievement.id),state=paid?'claimed':unlocked?'ready':'locked';
    const progress=save.getAchievementProgress(achievement),current=Number.isFinite(progress.current)?Math.max(0,progress.current):0,target=Math.max(1,progress.target||1),percent=Math.min(100,Math.round(current/target*100));
    return `<article class="achievement-card achievement-${state}" data-achievement="${achievement.id}" data-state="${state}">
      <div class="ach-icon">${trophyArtwork(achievement.id)}</div><div class="ach-details"><div class="ach-title-row"><h4>${achievement.name}</h4><span class="achievement-state">${paid?'Claimed':unlocked?'Ready to claim':'In progress'}</span></div>
      ${achievement.chainId&&!grandIds.has(achievement.id)?`<div class="achievement-tier">${achievement.chainTitle} · Tier ${achievement.level}/${achievement.totalLevels}</div>`:''}
      <p class="ach-desc">${achievement.description}</p><div class="ach-prog-bar" role="progressbar" aria-label="${escape(achievement.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><div class="ach-prog-fill" style="width:${percent}%"></div></div><div class="ach-prog-label">${Math.min(current,target).toLocaleString()} / ${target.toLocaleString()} · ${percent}%</div>
      <div class="achievement-footer"><span class="achievement-rewards"><span class="trophy-currency-icon">${coin}${achievement.reward.toLocaleString()} gold</span><span class="trophy-currency-icon">${gem}${achievementGems(achievement)} Gems</span></span>${unlocked&&!paid?`<button class="btn btn-primary achievement-claim" type="button" data-claim-achievement="${achievement.id}">Claim rewards</button>`:paid?'<span class="achievement-collected">✓ Collected</span>':'<span class="achievement-locked-note">Complete to claim</span>'}</div></div></article>`;
  };
  const group=(name,items,isGrand)=>items.length?`<section class="achievement-group"><h3>${name} <small class="achievement-group-count">${ACHIEVEMENTS.filter(a=>grandIds.has(a.id)===isGrand).length} milestones</small></h3><div class="achievements-grid">${items.map(card).join('')}</div></section>`:'';
  return `<div class="trophy-room-container"><div class="trophy-career-snapshot">${[['Angler rank',`Lv. ${save.data.level}`],['Total catches',stats.totalFishCaught||0],['Earned gold',Number(stats.totalGoldEarned||0).toLocaleString()],['Deepest dive',`${stats.maxDepthReached||0}m`],['Mythic titans',stats.mythicsCaught||0]].map(([label,value])=>`<div class="stat-pill-box"><span class="stat-lbl">${label}</span><span class="stat-val">${value}</span></div>`).join('')}</div>
    <header class="achievement-toolbar"><div><h2>Achievements</h2><p>${earned} earned · ${claimed} claimed${ready?` · <strong>${ready} ready to claim</strong>`:''}</p></div><label class="achievement-filter"><input type="checkbox" id="hide-completed-achievements" ${save.data.settings.hideCompletedAchievements?'checked':''}>Hide completed achievements<small>Unclaimed rewards stay visible.</small></label></header>
    ${ready?'<p class="achievement-ready-note">A little well-earned treasure. Click a glowing achievement to collect its rewards.</p>':''}
    ${claimable.length?`<section class="achievement-group achievement-ready-group"><h3>Ready to claim <small>${claimable.length} reward${claimable.length===1?'':'s'}</small></h3><div class="achievements-grid">${claimable.map(card).join('')}</div></section>`:''}
    ${group('Grand achievements',remaining.filter(a=>grandIds.has(a.id)),true)}${group('Seafaring achievements',remaining.filter(a=>!grandIds.has(a.id)),false)}
    ${!cards.length?'<p class="achievement-empty">Every achievement has been claimed. Turn off the filter to revisit your collection.</p>':''}</div>`;
}
export function bindAchievementActions(ui,container,playClaim) {
  const refresh=focusId=>{
    const scroller=container.closest('.modal-body')||container.parentElement,top=scroller.scrollTop;
    container.innerHTML=renderAchievements(ui.saveSystem);scroller.scrollTop=top;
    ui.updateTrophyClaimIndicator?.();
    const focus=focusId?container.querySelector(`#${focusId}`):container.querySelector('[data-claim-achievement]');focus?.focus({preventScroll:true});
  };
  container.addEventListener('click',event=>{
    const button=event.target.closest('[data-claim-achievement]'),card=event.target.closest('.achievement-ready');
    const id=button?.dataset.claimAchievement||card?.dataset.achievement;if(!id)return;
    const reward=ui.saveSystem.claimAchievement(id);if(!reward)return;
    playClaim?.();ui.showToast(`Achievement claimed! +${reward.gold.toLocaleString()} gold · +${reward.gems} Gems.`);ui._lastHudSlowCheck=0;refresh();
  });
  container.addEventListener('change',event=>{
    if(event.target.id!=='hide-completed-achievements')return;
    ui.saveSystem.data.settings.hideCompletedAchievements=event.target.checked;ui.saveSystem.save();refresh('hide-completed-achievements');
  });
}
