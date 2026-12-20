import {ENDGAME_UPGRADES,canUnlockLegacy} from '../../functions/shared/EndgameCatalog.js';
import {simpleIcon} from './SimpleIcons.js';

const symbols={
 chronosFavor:'<path d="M67 34h66M67 94h66M76 36q0 19 24 28Q76 75 76 92m48-56q0 19-24 28 24 11 24 28"/><path d="m87 48 13 12 13-12m-27 39 14-14 14 14Z" fill="url(#gem)"/><circle cx="100" cy="65" r="41" opacity=".3"/><path d="m62 31-4 15 14-4m66 53 4-15-14 4"/>',
 fortuneForgotten:'<path d="m100 26 17 13 20 1-4 20 9 17-18 10-9 18-19-9-20 4-3-21-13-14 15-15 5-20Z" fill="url(#gem)"/><circle cx="101" cy="64" r="23" fill="#182139"/><circle cx="101" cy="64" r="15"/><path d="m101 46 4 13 13 5-13 4-4 14-4-14-14-4 14-5Z" fill="#f6dfac"/>',
 echoesAbyss:'<path d="M56 49q24-26 47-4l13-10-3 25 12 12q-36 24-69-23Z" fill="url(#gem)"/><path d="M145 79q-24 26-47 4L85 93l3-25-12-12q36-24 69 23Z" fill="#b6b6e9" opacity=".7"/><circle cx="74" cy="47" r="2" fill="#fff3cd"/><circle cx="126" cy="81" r="2" fill="#fff3cd"/><path d="M49 68q-7 27 18 37m84-45q7-27-18-37" opacity=".5"/>',
 heartOcean:'<path d="M100 99C42 61 76 28 100 49c24-21 58 12 0 50Z" fill="url(#gem)"/><path d="M100 49q-15 22 0 50m0-50q15 22 0 50M78 58q22 21 44 0M81 78h38" opacity=".65"/><ellipse cx="100" cy="69" rx="49" ry="15" transform="rotate(-24 100 69)"/><path d="m139 38 3 6 7 2-7 2-3 7-2-7-7-2 7-2Z" fill="#fff0c9"/>',
 starlightAscension:'<path d="m100 23 10 29 30-18-18 30 30 10-30 10 18 30-30-18-10 29-10-29-30 18 18-30-30-10 30-10-18-30 30 18Z" transform="translate(0 -8)" fill="url(#gem)"/><path d="m100 35 8 24 24 7-24 8-8 25-8-25-24-8 24-7Z" fill="#fff1c1"/><circle cx="100" cy="66" r="48" opacity=".35"/>',
};
export function endgameArtwork(id,locked=false){
 const chain=angle=>`<g transform="rotate(${angle} 100 65)" fill="none" stroke-linejoin="round">${Array.from({length:13},(_,i)=>`<g transform="translate(${8+i*14} 65)"><rect x="-10" y="-4" width="20" height="8" rx="4" stroke="#080f21" stroke-width="7"/><rect x="-10" y="-4" width="20" height="8" rx="4" stroke="url(#metal)" stroke-width="4"/><path d="M-5-3H5" stroke="#d9d9dc77" stroke-width=".7"/></g>`).join('')}</g>`;
 return `<svg viewBox="0 0 200 132" aria-hidden="true" class="endgame-art"><defs><linearGradient id="gem"><stop stop-color="#f1d6a0"/><stop offset=".45" stop-color="#909fe8"/><stop offset="1" stop-color="#424276"/></linearGradient><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#a9a6ab"/><stop offset=".45" stop-color="#646677"/><stop offset="1" stop-color="#2e344b"/></linearGradient></defs><g fill="none" stroke="#d4c69f" stroke-width="1.6" stroke-linecap="round" class="endgame-emblem">${symbols[id]||'<circle cx="100" cy="65" r="43"/><circle cx="100" cy="65" r="33"/><path d="M62 65L68 41L86 57L100 25L114 57L132 41L138 65L128 89H72Z" fill="url(#gem)"/><path d="M80 98H120M88 107H112"/>'}</g>${locked?`<g class="endgame-chains">${chain(29)}${chain(-29)}${chain(12)}${chain(-12)}${chain(0)}<path d="M92 65V54a8 8 0 0 1 16 0v11" fill="none" stroke="#c7bd9c" stroke-width="4"/><rect x="86" y="62" width="28" height="26" rx="5" fill="#303349" stroke="#c7bd9c"/><circle cx="100" cy="72" r="3" fill="#f1dfac"/><path d="M100 74v5" stroke="#f1dfac" stroke-width="2"/></g>`:''}</svg>`.replaceAll('id="gem"',`id="gem-${id}"`).replaceAll('url(#gem)',`url(#gem-${id})`).replaceAll('id="metal"',`id="metal-${id}"`).replaceAll('url(#metal)',`url(#metal-${id})`);
}
const ENDGAME_VISUAL_THEMES = Object.freeze({
  chronosFavor:       { motion: 'orbit', a: '#a78bfa', b: '#f5d08a', c: '#161b34' },
  fortuneForgotten:   { motion: 'sweep', a: '#fbbf24', b: '#c084fc', c: '#1d1b33' },
  echoesAbyss:        { motion: 'drift', a: '#818cf8', b: '#f472b6', c: '#171732' },
  heartOcean:         { motion: 'pulse', a: '#38bdf8', b: '#f9a8d4', c: '#112138' },
  starlightAscension: { motion: 'orbit', a: '#fde047', b: '#67e8f9', c: '#1a2138' },
  sevenfoldDominion:  { motion: 'orbit', a: '#f472b6', b: '#fbbf24', c: '#231838' },
});
export function renderEndgameCard(save,id){
  const upgrade=ENDGAME_UPGRADES[id];
  const owned=save.getUpgradeLevel(upgrade.id)>0,tier=upgrade.tiers[1],locked=upgrade.secret?!canUnlockLegacy(save.data,upgrade.id):!owned&&save.data.level<tier.reqLevel,goldReady=save.data.coins>=tier.cost,gemCost=Math.ceil(tier.cost/600);
  const vis = ENDGAME_VISUAL_THEMES[upgrade.id] || { motion: 'orbit', a: '#a78bfa', b: '#fbbf24', c: '#151c32' };
  return `<article tabindex="-1" data-upgrade-card="${upgrade.id}" data-upg-motion="${vis.motion}" style="--upg-a:${vis.a};--upg-b:${vis.b};--upg-c:${vis.c}" class="endgame-card ${upgrade.secret?'endgame-secret':''} ${locked?'endgame-locked':owned?'endgame-owned':'endgame-awakened'}" aria-label="${upgrade.secret&&locked?'???':upgrade.name}, ${upgrade.secret?'Unknown unlock':'Level '+tier.reqLevel}${owned?', acquired':locked?', locked':''}">
   <div class="shop-card-fx endgame-card-fx" aria-hidden="true"></div>
   <div class="endgame-art-stage">${endgameArtwork(upgrade.id,locked)}</div><div class="endgame-card-copy"><span class="endgame-level">${upgrade.secret?(locked?'Unlock: ???':'All seven almanacs complete'):`Level ${tier.reqLevel}`}</span><h3>${upgrade.secret&&locked?'???':upgrade.name}</h3>
   ${locked?'':`<p class="endgame-description">${upgrade.description}</p>${owned?'<div class="endgame-status">✧ Permanently awakened</div>':`<div class="endgame-actions"><button class="btn btn-buy btn-upgrade" data-upgrade="${upgrade.id}" ${goldReady?'':'disabled'} aria-label="Acquire ${upgrade.name} for ${tier.cost} gold">Awaken <span class="shop-price">${simpleIcon('coin')}${tier.cost.toLocaleString()}</span></button>${upgrade.goldOnly?'':`<button class="btn btn-secondary btn-sm btn-upgrade-gem" data-upgrade="${upgrade.id}" aria-label="Acquire ${upgrade.name} for ${gemCost} gems">${simpleIcon('gem')}${gemCost.toLocaleString()}</button>`}</div>`}`}</div></article>`;
}
export function renderEndgameShop(save){
 const cards=Object.keys(ENDGAME_UPGRADES).map(id=>renderEndgameCard(save,id)).join('');
 return `<section class="endgame-shop" aria-labelledby="endgame-shop-title"><header><span class="endgame-eyebrow">Beyond the horizon</span><h2 id="endgame-shop-title">Legacies of the Seven Seas</h2><div class="endgame-divider" aria-hidden="true">✦</div></header><div class="endgame-shop-grid">${cards}</div></section>`;
}
