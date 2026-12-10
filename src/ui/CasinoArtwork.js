import {ROULETTE_POCKETS,getRouletteColor} from '../systems/CasinoRules.js';
import {simpleIcon} from './SimpleIcons.js';
const colors={red:'#eb214b',black:'#101321',green:'#0ab57d'};
const point=(r,a)=>[140+r*Math.cos(a),140+r*Math.sin(a)].map(v=>v.toFixed(3)).join(' ');
export function rouletteArtwork(rotation=0,result=null){
  const step=Math.PI*2/37;
  const pockets=ROULETTE_POCKETS.map((n,i)=>{
    const angle=-Math.PI/2+i*step,a=angle-step/2,b=angle+step/2;
    return `<g data-pocket="${n}"><path d="M${point(118,a)} A118 118 0 0 1 ${point(118,b)} L${point(79,b)} A79 79 0 0 0 ${point(79,a)}Z" fill="${colors[getRouletteColor(n)]}" stroke="${result?.pocket===n?'#fff1bb':'#d1b99d'}" stroke-width="${result?.pocket===n?2.5:.6}"/><text x="140" y="46" transform="rotate(${i*360/37} 140 140)" text-anchor="middle" dominant-baseline="middle" fill="#fff8e9" font-size="10" font-family="Outfit,sans-serif" font-weight="600">${n}</text></g>`;
  }).join('');
  return `<div class="roulette-stage" data-landed="${result?.pocket??''}" aria-label="Roulette wheel${result?`, landed on ${result.pocket} ${result.color}`:''}">
    <svg class="roulette-wheel" id="roulette-wheel-disc" viewBox="0 0 280 280" aria-hidden="true" style="transform:rotate(${rotation}deg)"><defs><linearGradient id="casino-wheel-gold" x2=".8" y2="1"><stop stop-color="#fff1b1"/><stop offset=".3" stop-color="#c18929"/><stop offset=".55" stop-color="#ffe398"/><stop offset="1" stop-color="#b47722"/></linearGradient><radialGradient id="casino-wheel-felt"><stop stop-color="#116b50"/><stop offset="1" stop-color="#06392f"/></radialGradient></defs><circle cx="140" cy="140" r="134" fill="#38152c" stroke="url(#casino-wheel-gold)" stroke-width="4"/><circle cx="140" cy="140" r="127" fill="none" stroke="#ffe491" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/><circle cx="140" cy="140" r="122" fill="url(#casino-wheel-gold)"/>${pockets}<circle cx="140" cy="140" r="77" fill="url(#casino-wheel-felt)" stroke="url(#casino-wheel-gold)" stroke-width="3"/><circle cx="140" cy="140" r="68" fill="none" stroke="#e4c36b" stroke-width=".8"/><circle cx="140" cy="140" r="63" fill="none" stroke="#3be7b5" stroke-width="1" stroke-dasharray="1 8" stroke-linecap="round"/></svg>
    <svg class="roulette-ball-track" id="roulette-ball-track" viewBox="0 0 280 280" aria-hidden="true"><circle cx="140" cy="32" r="4.4" fill="#fff5df" stroke="#bca889" stroke-width="1"/></svg>
    <svg class="roulette-pointer" viewBox="0 0 280 280" aria-hidden="true"><path d="m140 6-7 13h14Z" fill="#f3dbab" stroke="#9b7f68"/></svg>
    <div class="roulette-center ${result?'has-result':''}">${result?`<strong>${result.pocket}</strong><small class="pocket-color-${result.color}">${result.color}</small>`:`${simpleIcon('spade')}<small>Drifting<br/>Casino</small>`}</div>
  </div>`;
}
const suits={'♠':'spade','♥':'heart','♦':'diamond','♣':'club',S:'spade',H:'heart',D:'diamond',C:'club'};
export function cardArtwork(card,{hidden=false,fresh=false}={}){
  if(hidden)return `<div class="playing-card card-back${fresh?' card-arriving':''}" aria-label="Face-down dealer card"><span>${simpleIcon('spade')}</span><i></i></div>`;
  const suit=suits[card?.suit]||'spade',red=card?.isRed||['heart','diamond'].includes(suit),rank=card?.rank||'?';
  const pips=rank==='A'?1:Number(rank)||0;
  return `<div class="playing-card ${red?'card-red':'card-black'}${fresh?' card-arriving':''}" aria-label="${rank} of ${suit}s"><span class="card-corner">${rank}${simpleIcon(suit)}</span><div class="card-pips ${pips===1?'single-pip':''}">${pips?Array.from({length:pips},()=>simpleIcon(suit)).join(''):`<span class="card-royal">${simpleIcon('fish')}</span>`}</div><span class="card-corner bottom-corner">${rank}${simpleIcon(suit)}</span></div>`;
}
