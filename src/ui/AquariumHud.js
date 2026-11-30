import{sanctuaryPrestige}from'../../functions/shared/SanctuaryModel.js';
const paths={residents:'M3 12q7-9 14-3l4-3v12l-4-3q-7 6-14-3Zm10-2h.1',prestige:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',gold:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-6-4h-3l-2 4h6l-2 4h-3',gems:'m3 8 4-5h10l4 5-9 13Zm0 0h18M7 3l5 18 5-18'};
const icon=name=>`<span class="hud-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="${paths[name]||paths.prestige}"/></svg></span>`;
const compact=new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1});
const number=n=>n>=100000?compact.format(n):Math.max(0,Math.floor(n||0)).toLocaleString('en-US');
export function aquariumHud(owner,tier){
 const rows=[['residents','Residents',`${owner.items.length} / ${tier.capacity}`,'capacity-display']];
 if(owner.visitor)rows.push(['prestige','Visits',number(owner.state.stats.visitors||0),'level-display'],['prestige','Likes',number(owner.state.stats.likes||0),'coin-display']);
 else rows.push(['prestige','Prestige',number(sanctuaryPrestige(owner.save.data,owner.state)),'level-display'],['gold','Gold',number(owner.save.data.coins),'coin-display'],['gems','Gems',number(owner.save.getGemBalance()),'gem-display']);
 return rows.map(([id,label,value,cls])=>`<span class="${cls} aq-stat aq-stat-${id}" title="${label}">${icon(id)}<span><span class="aq-stat-label">${label}</span><strong>${value}</strong></span></span>`).join('');
}
