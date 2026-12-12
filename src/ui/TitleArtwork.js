import {COSMETICS} from '../../functions/shared/GemShopCatalog.js';
import {cosmeticRarity} from '../../functions/shared/ProfileCosmetics.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const hashId=str=>[...String(str||'voyager')].reduce((acc,ch)=>((acc*33+ch.charCodeAt(0))>>>0),5381);
const darken=(hex,k)=>{
  if(typeof hex!=='string'||!/^#[0-9a-f]{6}$/i.test(hex))return '#0f2436';
  return '#'+[1,3,5].map(i=>clamp(Math.round(parseInt(hex.slice(i,i+2),16)*k),0,255).toString(16).padStart(2,'0')).join('');
};

const titles={
  Voyager:{id:'none',rarity:'common',colors:['#b9cdd5','#1c3443','#e5c98b'],motif:'voyager-default'},
  'Tideborne Angler':{id:'tide_angler',rarity:'epic',colors:['#67e8f9','#0e4c6b','#e0f2fe'],motif:'wave'},
  'Cavern Spelunker':{id:'cave_spelunker',rarity:'rare',colors:['#7dd3fc','#1e3a5f','#d2f4ff'],motif:'spelunker'},
  'Crystal Chronicler':{id:'crystal_seeker',rarity:'epic',colors:['#d8b4fe','#3b246b','#fef08a'],motif:'crystal'},
  'Sovereign of the Deep Caves':{id:'cave_sovereign',rarity:'legendary',colors:['#5eead4','#0f3d3e','#fde68a'],motif:'crown'},
};

const uidPrefix=()=>Math.random().toString(36).slice(2,7);

export function resolveTitleMeta(label='Voyager',premiumId=null){
  const paid=premiumId&&Object.hasOwn(COSMETICS,premiumId)?COSMETICS[premiumId]:null;
  const meta=paid||titles[label]||Object.values(titles).find(t=>t.id===label)||titles.Voyager;
  const rarity=cosmeticRarity(meta);
  const [light='#a5e8f5',mid='#163d58',gold='#f5d996',deep]=meta.colors||[];
  const dark=deep||darken(mid,paid?.slot==='title'?.38:.72);
  const hueB=darken(mid,1.15);
  return {
    id:meta.id||'none',
    name:paid?.name||meta.label||label||'Voyager',
    rarity,
    motif:meta.motif||paid?.theme||'wave',
    light,
    mid,
    hueB,
    dark,
    gold,
    seed:hashId(meta.id||label),
  };
}

/**
 * Generates unique layered flowing SVG art specific to each title's motif and seed.
 * Zero emojis; designed to animate smoothly inside both HUD pills and profile banners.
 */
export function titleFlowArtSvg(meta,{compact=false}={}){
  const uid=`tf_${meta.id.replace(/[^a-z0-9]/gi,'_')}_${uidPrefix()}`;
  const {light,mid,hueB,dark,gold,motif,seed}=meta;
  const shift=(seed%19)-9;
  const waveAmp=4+(seed%4);
  const w=240,h=compact?44:60;
  let flowLayers='';

  if(motif==='wave'||motif==='glass'||motif==='pearl'){
    flowLayers=`
      <g class="tflow-drift-slow" opacity=".75">
        <path d="M-240 ${h*.58} Q-180 ${h*.36-waveAmp} -120 ${h*.58} T0 ${h*.58} T120 ${h*.58} T240 ${h*.58} T360 ${h*.58} V${h} H-240 Z" fill="${mid}" fill-opacity=".55"/>
      </g>
      <g class="tflow-drift-fast" opacity=".82">
        <path d="M-240 ${h*.72} Q-180 ${h*.54+waveAmp} -120 ${h*.72} T0 ${h*.72} T120 ${h*.72} T240 ${h*.72} T360 ${h*.72} V${h} H-240 Z" fill="${light}" fill-opacity=".28"/>
        <path d="M-240 ${h*.72} Q-180 ${h*.54+waveAmp} -120 ${h*.72} T0 ${h*.72} T120 ${h*.72} T240 ${h*.72} T360 ${h*.72}" fill="none" stroke="${gold}" stroke-width="1.35" stroke-opacity=".75"/>
      </g>
      <g class="tflow-rise" fill="${light}">
        <circle cx="${38+shift}" cy="${h*.76}" r="1.4" opacity=".65"/><circle cx="${132-shift}" cy="${h*.62}" r="1.9" opacity=".5"/>
        <circle cx="${204+shift}" cy="${h*.72}" r="1.3" opacity=".7"/><circle cx="${86+shift}" cy="${h*.84}" r="1.1" opacity=".55"/>
      </g>`;
  } else if(motif==='spelunker'||motif==='crystal'||motif==='atlantis'){
    flowLayers=`
      <g class="tflow-shimmer" opacity=".7">
        <path d="M${-20} ${h} L${38+shift} 0 L${74+shift} 0 L${16} ${h} Z" fill="url(#${uid}beam)" opacity=".55"/>
        <path d="M${95-shift} ${h} L${152-shift} 0 L${184-shift} 0 L${128-shift} ${h} Z" fill="url(#${uid}beam)" opacity=".45"/>
        <path d="M${182+shift} ${h} L${230+shift} 0 L${252+shift} 0 L${204+shift} ${h} Z" fill="url(#${uid}beam)" opacity=".5"/>
      </g>
      <g fill="none" stroke="${light}" stroke-opacity=".45" stroke-width="1.1">
        <polygon points="${18},${h} ${26+shift*.2},${h*.36} ${36},${h}" fill="${mid}" fill-opacity=".55"/>
        <polygon points="${206},${h} ${215-shift*.2},${h*.32} ${225},${h}" fill="${light}" fill-opacity=".28"/>
        <polygon points="${122+shift},0 ${128+shift},${h*.46} ${134+shift},0" fill="${gold}" fill-opacity=".35"/>
      </g>
      <g class="tflow-pulse" fill="${gold}">
        <path d="M${48+shift} ${h*.3} l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
        <path d="M${176-shift} ${h*.64} l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" fill="${light}"/>
      </g>`;
  } else if(motif==='crown'||motif==='sovereign'||motif==='ember'||motif==='eclipse'){
    flowLayers=`
      <g class="tflow-drift-slow" opacity=".78">
        <path d="M-240 ${h*.62} C-140 ${h*.28} -40 ${h*.86} 60 ${h*.5} S220 ${h*.3} 340 ${h*.58} V${h} H-240 Z" fill="${mid}" fill-opacity=".48"/>
      </g>
      <g class="tflow-rise" fill="${gold}">
        <circle cx="${34+shift}" cy="${h*.8}" r="1.7" opacity=".8"/><circle cx="${88-shift}" cy="${h*.68}" r="1.2" opacity=".75"/>
        <circle cx="${146+shift}" cy="${h*.84}" r="1.9" opacity=".7"/><circle cx="${196-shift}" cy="${h*.62}" r="1.4" opacity=".85"/>
      </g>
      <path class="tflow-aurora" d="M8 ${h*.42} Q72 ${h*.12} 126 ${h*.48} T232 ${h*.38}" fill="none" stroke="${gold}" stroke-width="1.4" stroke-opacity=".68"/>
      <path d="M18 ${h*.26} Q120 ${h*.86} 222 ${h*.26}" fill="none" stroke="${light}" stroke-width=".9" stroke-opacity=".35"/>`;
  } else if(motif==='sakura'||motif==='bloom'){
    flowLayers=`
      <g class="tflow-drift-slow" opacity=".68">
        <path d="M-240 ${h*.66} Q-140 ${h*.36} -40 ${h*.66} T160 ${h*.66} T360 ${h*.66} V${h} H-240 Z" fill="${mid}" fill-opacity=".42"/>
      </g>
      <g class="tflow-petals" fill="${light}">
        <ellipse cx="${34+shift}" cy="${h*.28}" rx="4.2" ry="2.2" transform="rotate(26 ${34+shift} ${h*.28})" opacity=".8"/>
        <ellipse cx="${96-shift}" cy="${h*.58}" rx="3.8" ry="2.0" transform="rotate(-18 ${96-shift} ${h*.58})" fill="${gold}" opacity=".7"/>
        <ellipse cx="${164+shift}" cy="${h*.34}" rx="4.5" ry="2.2" transform="rotate(38 ${164+shift} ${h*.34})" opacity=".85"/>
        <ellipse cx="${208-shift}" cy="${h*.72}" rx="3.4" ry="1.8" transform="rotate(-32 ${208-shift} ${h*.72})" fill="${gold}" opacity=".65"/>
      </g>`;
  } else if(motif==='medusa'||motif==='aether'||motif==='divine'||motif==='aurora'){
    flowLayers=`
      <g class="tflow-aurora">
        <path d="M-20 ${h*.64} Q55 ${h*.16} 125 ${h*.58} T260 ${h*.38} V${h} H-20 Z" fill="url(#${uid}beam)" opacity=".75"/>
        <path d="M-20 ${h*.4} Q75 ${h*.82} 150 ${h*.34} T260 ${h*.56}" fill="none" stroke="${light}" stroke-width="1.5" stroke-opacity=".62"/>
        <path d="M-20 ${h*.56} Q85 ${h*.18} 165 ${h*.66} T260 ${h*.34}" fill="none" stroke="${gold}" stroke-width="1.15" stroke-opacity=".55"/>
      </g>
      <g class="tflow-pulse" fill="${gold}">
        <circle cx="${44+shift}" cy="${h*.3}" r="1.4"/><circle cx="${138-shift}" cy="${h*.7}" r="1.7"/><circle cx="${208+shift}" cy="${h*.32}" r="1.5"/>
      </g>`;
  } else {
    // voyager, orrery, chrono, frost, harbor, lantern, dawn, orrery-drake, comet
    flowLayers=`
      <g class="tflow-shimmer" opacity=".72">
        <path d="M-40 ${h*.75} Q60 ${h*.22} 140 ${h*.62} T280 ${h*.24}" fill="none" stroke="url(#${uid}beam)" stroke-width="4"/>
      </g>
      <g class="tflow-orbit" style="transform-origin:120px ${h*.5}px" fill="none" stroke="${gold}" stroke-opacity=".42">
        <ellipse cx="120" cy="${h*.5}" rx="${68+Math.abs(shift)}" ry="${h*.38}" stroke-width="1"/>
        <ellipse cx="120" cy="${h*.5}" rx="${104-Math.abs(shift)}" ry="${h*.26}" stroke="${light}" stroke-width=".85" stroke-dasharray="6 4"/>
      </g>
      <g class="tflow-pulse" fill="${light}">
        <path d="M${30+shift} ${h*.34} l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8Z" fill="${gold}"/>
        <path d="M${210-shift} ${h*.64} l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6Z"/>
        <circle cx="${90+shift}" cy="${h*.24}" r="1.2"/><circle cx="${164-shift}" cy="${h*.76}" r="1.4"/>
      </g>`;
  }

  return `<svg class="title-flow-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="${uid}bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${dark}"/>
        <stop offset="52%" stop-color="${mid}"/>
        <stop offset="100%" stop-color="${hueB}"/>
      </linearGradient>
      <linearGradient id="${uid}beam" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${light}" stop-opacity="0"/>
        <stop offset="50%" stop-color="${light}" stop-opacity=".55"/>
        <stop offset="100%" stop-color="${gold}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#${uid}bg)"/>
    ${flowLayers}
  </svg>`;
}

export function applyHudTitleBadge(badgeEl,level,titleMeta=null){
  if(!badgeEl)return;
  const lvl=Math.max(0,Math.floor(Number(level)||0));
  const hasTitle=!!(titleMeta&&titleMeta.id&&titleMeta.id!=='none'&&titleMeta.label&&titleMeta.label!=='Voyager');
  if(!hasTitle){
    badgeEl.classList?.remove('is-titled');
    badgeEl.removeAttribute?.('data-title-id');
    badgeEl.removeAttribute?.('data-title-motif');
    badgeEl.textContent=`Lv. ${lvl}`;
    return;
  }
  const meta=resolveTitleMeta(titleMeta.label||titleMeta.name,titleMeta.id);
  if(!meta.id||meta.id==='none')meta.id=String(titleMeta.id);
  meta.name=titleMeta.label||titleMeta.name||meta.name;
  if(Array.isArray(titleMeta.colors)&&titleMeta.colors.length>=3){
    meta.light=titleMeta.colors[0];meta.mid=titleMeta.colors[1];meta.gold=titleMeta.colors[2];
    meta.dark=titleMeta.colors[3]||darken(meta.mid,.48);meta.hueB=darken(meta.mid,1.18);
  }
  badgeEl.classList?.add('is-titled');
  badgeEl.setAttribute?.('data-title-id',meta.id);
  badgeEl.setAttribute?.('data-title-motif',meta.motif);
  badgeEl.style?.setProperty('--title-light',meta.light);
  badgeEl.style?.setProperty('--title-dark',meta.dark);
  badgeEl.style?.setProperty('--title-gold',meta.gold);
  badgeEl.innerHTML=`<span class="level-badge-flow" aria-hidden="true">${titleFlowArtSvg(meta,{compact:true})}</span><span class="level-badge-label">Lv. ${lvl} · ${esc(meta.name)}</span>`;
}

export function titleBannerMarkup(label='Voyager',premiumId=null){
  const meta=resolveTitleMeta(label,premiumId);
  const {id,name,rarity,light,dark,gold}=meta;
  const crystal=meta.motif==='crystal'||meta.motif==='spelunker';
  const crown=meta.motif==='crown'||rarity==='legendary'||rarity==='mythic';
  const glyph=crystal?'<path d="m17 19 7-10 7 10-7 14Zm7-10v24m-7-14h14"/>':crown?'<path d="m10 24-2-12 10 7 6-11 6 11 10-7-2 12Zm0 5h28"/>':'<path d="M7 18q8-10 16 0t18 0M7 26q8-10 16 0t18 0"/>';
  return `<span class="angler-title-banner" data-title-id="${esc(id)}" data-title-motif="${esc(meta.motif)}" data-title-rarity="${rarity}" style="--title-light:${light};--title-dark:${dark};--title-gold:${gold}"><span class="angler-title-flow" aria-hidden="true">${titleFlowArtSvg(meta,{compact:false})}</span><svg class="angler-title-art" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true"><path d="M14 3h212l11 11v32l-11 11H14L3 46V14Z" fill="none" stroke="${gold}" stroke-opacity=".55" stroke-width="1.3"/><path d="M18 7h204M18 53h204M7 18v24m226-24v24" fill="none" stroke="${light}" stroke-opacity=".32"/><g fill="none" stroke="${gold}" stroke-width="1" transform="translate(0 8) scale(.7)">${glyph}</g></svg><span class="angler-title-text">${esc(name)}</span></span>`;
}
