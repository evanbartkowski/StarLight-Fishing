import {drawEmporiumCompanion,companionArtwork} from './EmporiumCompanionArt.js';
import {drawSignatureCompanion,signatureCompanionIcon} from './SignatureArtwork.js';
export {drawSignatureCompanion} from './SignatureArtwork.js';
import {cosmeticEffectIcon,drawCosmeticMoment,drawLineParticles,drawCosmeticSky,drawCosmeticPortal} from './CosmeticEffects.js';
export {drawCosmeticMoment} from './CosmeticEffects.js';
import { COSMETICS, PRODUCTS } from '../../functions/shared/GemShopCatalog.js';
import { drawVesselHull, drawVesselForeground, getVesselLayout } from './VesselRenderer.js';
import { drawMarinePet } from './MarinePetArt.js';
import { cosmeticCollection, collectionIllustration, drawCollectionVessel, drawCollectionHook, drawCollectionGlyph, drawCollectionTrail, drawCollectionWater, drawCollectionAquarium } from './CollectionArtwork.js';
import { drawAngler } from '../data/CustomizationData.js';
import { specimen } from '../ui/CatchCard.js';
import { FISH_SPECIES } from '../data/FishData.js';
import {drawMasterpieceAtmosphere} from './CollectionMasterpieces.js';

const TAU = Math.PI * 2;
const style = id => Object.hasOwn(COSMETICS, id) ? COSMETICS[id] : null;
export function premiumLook(save, slot) {
  const id = save?.data?.premiumLoadout?.[slot];
  return save?.data?.ownedPremiumCosmetics?.includes(id) && style(id)?.slot === slot ? id : null;
}
function star(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y-r); ctx.quadraticCurveTo(x+r*.18, y-r*.18, x+r, y); ctx.quadraticCurveTo(x+r*.18, y+r*.18, x, y+r); ctx.quadraticCurveTo(x-r*.18, y+r*.18, x-r, y); ctx.quadraticCurveTo(x-r*.18, y-r*.18, x, y-r); ctx.fill();
}
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0, `${color}35`); g.addColorStop(1, `${color}00`); ctx.fillStyle=g; ctx.fillRect(x-r,y-r,r*2,r*2);
}
export function drawPremiumVessel(ctx, id, layout, time = 0) {
  if(drawCollectionVessel(ctx,id,layout,time))return;
  const c = style(id); if (!c) return;
  const w = layout.halfWidth, gold = c.colors[2], offset = layout.hullStyle === 'submarine' ? 5 : 0;
  ctx.save();
  // Ornament follows the existing hull's scale; it never changes the ship geometry.
  ctx.strokeStyle = gold; ctx.lineWidth = .8; ctx.globalAlpha = .85;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side*w*.08, 10+offset); ctx.bezierCurveTo(side*w*.28,-2+offset,side*w*.42,24+offset,side*w*.7,7+offset); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side*w*.16, 12+offset); ctx.bezierCurveTo(side*w*.36,4+offset,side*w*.48,20+offset,side*w*.62,10+offset); ctx.stroke();
    for(let i=0;i<4;i++) { const x=side*w*(.24+i*.1); star(ctx,x,11+Math.sin(i*1.7)*2+offset,1.4,gold); }
  }
  ctx.save(); ctx.translate(0,11+offset);
  ctx.fillStyle='#142844'; ctx.beginPath(); ctx.arc(0,0,6.8,0,TAU); ctx.fill(); ctx.strokeStyle=gold; ctx.stroke();
  if (c.theme==='sun') { star(ctx,0,0,5,gold); for(let i=0;i<8;i++){const a=i*TAU/8;ctx.beginPath();ctx.moveTo(Math.cos(a)*8,Math.sin(a)*8);ctx.lineTo(Math.cos(a)*10,Math.sin(a)*10);ctx.stroke();} }
  else if(c.theme==='rose'){ for(let i=0;i<5;i++){ctx.save();ctx.rotate(i*TAU/5);ctx.fillStyle=c.colors[0];ctx.beginPath();ctx.ellipse(0,-2.5,1.7,3.5,0,0,TAU);ctx.fill();ctx.restore();} }
  else { ctx.strokeStyle=c.colors[0];ctx.lineWidth=2;ctx.beginPath();ctx.arc(1,-1,4,.6,5.2);ctx.stroke();star(ctx,2,1,2.5,gold); }
  ctx.restore();
  ctx.globalAlpha=.55;
  for(let i=0;i<7;i++){const a=time*.22+i*2.4,x=Math.sin(a)*w*.8,y=-18-Math.cos(a*.7)*9;star(ctx,x,y,1+Math.sin(a)*.4,c.colors[i%3]);}
  if(c.theme==='aurora'){ctx.globalAlpha=.22;ctx.lineWidth=2;for(let j=0;j<2;j++){ctx.strokeStyle=c.colors[j];ctx.beginPath();for(let i=0;i<=24;i++){const x=(i/24-.5)*w*1.7,y=-24+Math.sin(i*.24-time*.8+j)*5; i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}}
  ctx.restore();
}
export function drawPremiumHook(ctx, id, time = 0) {
  if(drawCollectionHook(ctx,id,time))return true;
  const c = style(id); if(!c) return false;
  ctx.save(); const [light,shade,gold]=c.colors;
  const g=ctx.createLinearGradient(-18,0,7,24);g.addColorStop(0,light);g.addColorStop(.5,gold);g.addColorStop(1,shade);
  glow(ctx,-5,11,32,light);ctx.strokeStyle=g;ctx.lineWidth=3;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(0,14);ctx.bezierCurveTo(0,30,-20,27,-17,12);ctx.lineTo(-14,17);ctx.stroke();
  ctx.lineWidth=.75;ctx.strokeStyle=gold;ctx.beginPath();ctx.ellipse(-5,9,22,10,time*.35,0,TAU);ctx.stroke();
  ctx.save();ctx.translate(-5,9);ctx.rotate(-time*.25);ctx.beginPath();ctx.ellipse(0,0,17,20,.6,0,TAU);ctx.stroke();star(ctx,17,0,3,light);ctx.restore();
  if(id==='seraph'){for(const s of[-1,1]){ctx.fillStyle=`${light}aa`;ctx.beginPath();ctx.moveTo(-5,2);ctx.bezierCurveTo(s*28,-18,s*28,3,-5,9);ctx.fill();ctx.stroke();}}
  if(id==='eclipse'){ctx.strokeStyle=shade;ctx.lineWidth=2;ctx.beginPath();ctx.arc(-5,9,22,time*.3,time*.3+3.8);ctx.stroke();}
  ctx.fillStyle=light;ctx.beginPath();ctx.arc(0,-3,2.8,0,TAU);ctx.fill();star(ctx,-5,10,3,gold);ctx.restore();return true;
}
export function drawCompanionRegalia(ctx, id, x, y, size = 18, time = 0) {
  const c=style(id);if(!c)return;ctx.save();ctx.translate(x,y);
  if(c.collectionId){
    for(let j=0;j<2;j++){ctx.strokeStyle=c.colors[j];ctx.lineWidth=.6;ctx.globalAlpha=.4;ctx.beginPath();ctx.ellipse(0,-size*.45,size*(1.1+j*.15),size*(.45+j*.12),Math.sin(time*.3)*.15,0,TAU);ctx.stroke();}
    for(let i=0;i<7;i++){const a=time*.4+i*TAU/7;ctx.globalAlpha=.55;star(ctx,Math.cos(a)*size*1.25,-size*.5+Math.sin(a)*size*.6,1.3,c.colors[i%3]);}ctx.globalAlpha=1;
    glow(ctx,0,-size*.8,size*1.6,c.colors[0]);drawCollectionGlyph(ctx,c.motif,0,-size*.85,size*.5,time,c.colors);ctx.restore();return;}
  glow(ctx,0,-size*.5,size*1.8,c.colors[0]);
  ctx.strokeStyle=c.colors[2];ctx.lineWidth=.8;ctx.globalAlpha=.85;ctx.beginPath();ctx.ellipse(0,-size*.85,size*.7,size*.18,-.08,0,TAU);ctx.stroke();
  for(let i=0;i<5;i++){const a=time*.4+i*TAU/5;star(ctx,Math.cos(a)*size*.78,-size*.85+Math.sin(a)*size*.24,1.3,c.colors[i%3]);}
  ctx.fillStyle=c.colors[1];ctx.strokeStyle=c.colors[2];ctx.beginPath();ctx.moveTo(-size*.28,-size*.72);ctx.lineTo(-size*.4,-size*1.04);ctx.lineTo(-size*.13,-size*.91);ctx.lineTo(0,-size*1.2);ctx.lineTo(size*.13,-size*.91);ctx.lineTo(size*.4,-size*1.04);ctx.lineTo(size*.28,-size*.72);ctx.closePath();ctx.fill();ctx.stroke();
  star(ctx,0,-size*.93,2.1,c.colors[0]);ctx.restore();
}
export function drawFishingEffect(ctx,id,x,y,time=0,angle=0){
  if(drawCollectionTrail(ctx,id,x,y,time,angle))return;
  const c=style(id);if(!c)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  for(let i=0;i<14;i++){const phase=(time*.32+i/14)%1,yy=-phase*108,xx=Math.sin(phase*9+time+i)*10;
    ctx.globalAlpha=(1-phase)*.65;star(ctx,xx,yy,1.1+(1-phase)*1.2,c.colors[i%3]);
    if(i%3===0){ctx.strokeStyle=c.colors[0];ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+5,yy-9);ctx.stroke();}}
  ctx.restore();
}
let gemArtworkSeq = 0;
// Small cards are inexpensive static vector illustrations; only the main preview animates.
export function gemArtwork(theme='moon',kind='bundle') {
  if(COSMETICS[kind]?.slot==='familiar')return companionArtwork(kind);
  const artId = `${theme}_${kind}_${++gemArtworkSeq}`;
  const palette=(COSMETICS[kind]?.colors)||{moon:['#b9e8ff','#728ccb','#e5d3a2'],sun:['#ffe0a0','#cb8645','#fff1ca'],violet:['#e2bdff','#8b6bc4','#d8e6ff'],aurora:['#a0f3d7','#659fba','#e0dcff'],ice:['#d2f6ff','#6d9ad2','#fff0d2'],rose:['#ffd0e0','#ab78ac','#f8daa0'],ember:['#f9bd8a','#875f94','#f9dea8']}[theme]||['#caecff','#7c98d4','#f0d9a1'];
  const [a,b,c]=palette, dots=Array.from({length:15},(_,i)=>`<circle cx="${14+(i*47)%212}" cy="${8+(i*29)%127}" r="${i%3===0?1.1:.5}" fill="${a}" opacity="${.2+i%4*.14}"/>`).join('');
  const item=COSMETICS[kind]||COSMETICS[PRODUCTS.find(p=>p.id===kind)?.cosmetics[0]];
  const emblem=signatureCompanionIcon(kind)||cosmeticEffectIcon(item?.slot,palette)||(item?.slot==='vessel'?`<path d="M49 90Q112 106 191 79L175 111Q110 133 65 111Z" fill="${b}" stroke="${c}" stroke-width="1.5"/><path d="M59 98Q120 113 182 89M66 108Q118 125 177 102M79 104L82 118M106 110L107 123M139 109L139 121M165 103L164 115" fill="none" stroke="${c}" stroke-width=".6"/><path d="M121 24V99M75 45Q116 30 162 40M121 26Q140 23 151 32L121 35" stroke="${c}" fill="${a}"/><path d="M117 40Q100 58 81 78Q99 75 117 85ZM126 39Q152 54 163 77Q143 71 126 85Z" fill="${a}" fill-opacity=".78" stroke="${c}"/><path d="M117 40Q113 59 117 85M126 39Q128 62 126 85M78 46L61 93M162 40L183 84" fill="none" stroke="${c}" stroke-width=".6"/><path d="M174 89Q204 81 184 66Q198 68 190 84" fill="none" stroke="${a}" stroke-width="2"/><circle cx="122" cy="108" r="5" fill="#102336" stroke="${c}"/><path d="M122 104V112M118 108H126" stroke="${c}"/>`
    :item?.slot==='hook'?`<g fill="none" stroke="${c}"><ellipse cx="120" cy="75" rx="46" ry="22" transform="rotate(-28 120 75)"/><ellipse cx="120" cy="75" rx="34" ry="48" transform="rotate(22 120 75)"/><circle cx="120" cy="75" r="41" stroke-dasharray="1 7"/><path d="M127 32V87Q127 117 102 108Q86 100 96 81L104 91" stroke="${a}" stroke-width="5" stroke-linecap="round"/><path d="M127 32V87Q127 117 102 108" stroke="#fff" stroke-width=".8"/><circle cx="127" cy="28" r="6"/><circle cx="81" cy="54" r="3" fill="${a}"/><circle cx="161" cy="90" r="4" fill="${c}"/></g>`
    :item?.slot==='companion'?`<ellipse cx="120" cy="75" rx="54" ry="16" fill="none" stroke="${c}" transform="rotate(-12 120 75)"/><path d="M85 76L77 45L101 61L120 30L139 61L163 45L155 76Q120 87 85 76Z" fill="${b}" stroke="${c}" stroke-width="1.5"/><path d="M85 76Q120 87 155 76L152 88Q120 101 88 88Z" fill="${a}" fill-opacity=".5" stroke="${c}"/><path d="M120 42L125 58L120 67L115 58Z" fill="${a}"/><g fill="${c}"><circle cx="77" cy="43" r="3"/><circle cx="120" cy="28" r="3"/><circle cx="163" cy="43" r="3"/><circle cx="98" cy="85" r="2"/><circle cx="120" cy="89" r="2"/><circle cx="142" cy="85" r="2"/></g><path d="M98 106Q120 115 142 106" fill="none" stroke="${a}"/><circle cx="120" cy="114" r="3" fill="${c}"/>`
    :item?.slot==='fishing'?Array.from({length:5},(_,i)=>`<g transform="translate(${78+i*21} ${42+(i%3)*22})"><path d="M0 -10V-4" stroke="${c}"/><path d="M0 -4L5 2L4 13L0 17L-4 13L-5 2Z" fill="${a}" fill-opacity=".6" stroke="${c}"/><path d="M-2 17L-4 32M1 19L4 40" fill="none" stroke="${a}" stroke-opacity=".5"/></g>`).join(''):item?.slot==='water'?`<g fill="none" stroke="${a}" stroke-width="1.4"><path d="M53 64Q84 39 116 65T184 65M48 83Q79 58 110 84T190 84M58 101Q94 81 126 105T180 103"/><circle cx="121" cy="74" r="32" stroke="${c}" stroke-width=".7"/></g>`:item?.slot==='title'?`<path d="M72 46Q94 32 120 46Q146 32 169 46L162 103Q140 117 120 103Q95 117 78 103Z" fill="${b}" stroke="${c}"/><path d="M91 59H151M92 71H147M98 84H144M106 95H133" stroke="${a}" fill="none"/>`:item?.slot==='profile'?`<g fill="none" stroke="${c}"><ellipse cx="120" cy="74" rx="35" ry="48"/><ellipse cx="120" cy="74" rx="42" ry="54" stroke-dasharray="1 6"/></g><circle cx="120" cy="61" r="12" fill="${a}" opacity=".7"/><path d="M97 98Q96 76 120 76Q144 76 143 98" fill="${b}" stroke="${a}"/>`:item?.slot==='aquarium'?`<path d="M69 112V58Q120 0 171 58V112H154V60Q120 20 86 60V112Z" fill="${b}" stroke="${c}"/><path d="M92 111Q120 100 149 111M89 121Q120 109 153 121" fill="none" stroke="${a}"/>`:null);
  return `<svg viewBox="0 0 240 150" aria-hidden="true" class="gem-art"><defs><radialGradient id="g${artId}"><stop stop-color="${b}" stop-opacity=".38"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient><linearGradient id="f${artId}" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs><ellipse cx="120" cy="81" rx="104" ry="68" fill="url(#g${artId})"/>${dots}<g class="gem-art-orbit" fill="none" stroke="${c}" stroke-width=".75" opacity=".48"><g class="gem-art-ring-a"><ellipse cx="120" cy="77" rx="69" ry="37" transform="rotate(-23 120 77)"/><circle cx="182" cy="52" r="2.6" fill="${c}" stroke="none"/><circle cx="58" cy="102" r="1.9" fill="${a}" stroke="none"/></g><g class="gem-art-ring-b"><ellipse cx="120" cy="77" rx="54" ry="56" stroke-dasharray="3 6"/><circle cx="120" cy="21" r="2.2" fill="${a}" stroke="none"/><circle cx="120" cy="133" r="1.8" fill="${c}" stroke="none"/></g><path d="M32 121Q120 103 208 121M58 131Q120 121 181 131" opacity=".5"/></g><g class="gem-art-crystal">${emblem||`<path d="M120 23L151 53L143 99L120 119L97 99L89 53Z" fill="url(#f${artId})" stroke="${a}"/><path d="M120 23L108 58L120 119L132 58ZM89 53L108 58L97 99M151 53L132 58L143 99M108 58H132" fill="none" stroke="${a}" stroke-opacity=".6"/><path d="M120 23L108 58L89 53Z" fill="#fff" opacity=".4"/>`}</g><g class="gem-art-stars"><path class="gem-art-star-a" d="M174 31Q175 39 183 40Q175 41 174 49Q173 41 165 40Q173 39 174 31Z" fill="${c}"/><circle class="gem-art-star-b" cx="58" cy="90" r="3" fill="${c}"/><path class="gem-art-star-b" d="M117 134H123M120 131V137" stroke="${c}"/><path class="gem-art-star-a" d="M62 34l1.5 4.2 4.2 1.5-4.2 1.5L62 45.4l-1.5-4.2-4.2-1.5 4.2-1.5z" fill="${a}" opacity=".85"/></g></svg>`;
}

// Reuse decoded art through layer and tab switches, bounding retained surfaces.
const backdrops=new Map();
function previewBackdrop(id){
  if(!id)return null;
  if(!backdrops.has(id)){
    const image=new Image();
    image.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(collectionIllustration(id,{backdrop:true}))}`;
    backdrops.set(id,image);
    if(backdrops.size>6)backdrops.delete(backdrops.keys().next().value);
  }
  return backdrops.get(id);
}

export function startShopScene(canvas, ids, { vessel=0, hullStyle='standard', collectionId=null, preview=null, appearance=null, maxFps=60 }={}) {
  const ctx=canvas.getContext('2d');if(!ctx)return()=>{};
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');let reduced=motionPreference.matches,frame=0,stopped=false,start=performance.now();
  let visible=true,lastPaint=-Infinity;
  const scheduleDraw=()=>{if(!stopped&&!frame&&!reduced&&!preview?.paused&&visible&&!document.hidden&&canvas.isConnected)frame=requestAnimationFrame(draw);};
  const visibility=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{const was=visible;visible=entries[0]?.isIntersecting===true;if(visible&&!was&&!stopped){if(reduced||preview?.paused)repaint();else scheduleDraw();}});visibility?.observe(canvas);
  const onDocVisibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else if(!stopped&&visible){if(reduced||preview?.paused)repaint();else scheduleDraw();}};
  document.addEventListener('visibilitychange',onDocVisibility);
  const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{if((reduced||preview?.paused)&&!stopped&&visible)repaint();}):null;resize?.observe(canvas);
  const motionChange=event=>{reduced=event.matches;cancelAnimationFrame(frame);frame=0;if(!stopped)draw(performance.now());};motionPreference.addEventListener('change',motionChange);
  const objects=ids.map(style).filter(Boolean), palette=objects[0]?.colors||['#acdce9','#a693cb','#e4c88f'];
  const collection=ids.length ? collectionId||objects.find(o=>o.collectionId)?.collectionId : null;
  const image=previewBackdrop(collection);
  const repaint=()=>{
    cancelAnimationFrame(frame);
    lastPaint=-Infinity;
    draw(performance.now());
  };
  if(image&&!image.complete)image.addEventListener('load',repaint,{once:true});
  const mode=preview?.mode||'voyage';
  const displayFish=Array.from({length:mode==='aquarium'?4:mode==='catch'?1:0},(_,i)=>specimen({speciesId:FISH_SPECIES[i*3].id,instanceId:`preview-fish-${i}`},0,0));
  function draw(timestamp){
    frame=0;
    if(stopped||!canvas.isConnected)return;
    if(!visible||document.hidden)return;
    if(!reduced&&timestamp-lastPaint<1000/maxFps){scheduleDraw();return;}lastPaint=timestamp;
    const rect=canvas.getBoundingClientRect(),w=Math.max(1,rect.width),h=Math.max(1,rect.height),dpr=Math.min(devicePixelRatio||1,1.6);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const t=reduced?0:preview?.paused?(preview.frozenTime||0):(timestamp-start)/1000-(preview?.pausedDuration||0);
    const daytime=preview?.night===false;
    const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,daytime?'#7298b8':'#071527');bg.addColorStop(.55,daytime?'#b9c3cf':'#10172e');bg.addColorStop(1,daytime?'#667e9e':'#091d2b');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    if(image?.naturalWidth){ctx.save();ctx.globalAlpha=daytime?.3:1;ctx.drawImage(image,0,0,w,h);ctx.restore();drawMasterpieceAtmosphere(ctx,collection,w,h,t);}else{glow(ctx,w*.55,h*.37,w*.46,palette[1]);glow(ctx,w*.2,h*.3,w*.3,palette[0]);}
    if(mode==='line'){
      const id=ids.find(id=>style(id)?.slot==='line');
      if(id){
        const from={x:w*.32,y:-12},to={x:w*(.55+.1*Math.sin(t*.8)),y:h*.69+Math.cos(t)*6};
        const control={x:w*(.63+.15*Math.sin(t*.72)),y:h*.24};
        ctx.save();
        for(const [color,weight] of [[palette[1]+'50',8],[palette[0],1.7]]){
          ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.beginPath();ctx.moveTo(from.x,from.y);
          ctx.quadraticCurveTo(control.x,control.y,to.x,to.y);ctx.stroke();
        }
        ctx.scale(2,2);
        const half=p=>({x:p.x/2,y:p.y/2});
        drawLineParticles(ctx,id,half(from),half(control),half(to),t);
        ctx.translate(to.x/2,to.y/2);ctx.rotate(.13*Math.cos(t*.8));
        ctx.strokeStyle=palette[2];ctx.lineWidth=2;ctx.beginPath();
        ctx.arc(0,0,2,0,TAU);ctx.moveTo(0,2);ctx.lineTo(0,10);ctx.arc(-5,10,5,0,Math.PI);ctx.stroke();
        ctx.restore();
      }
      scheduleDraw();return;
    }
    const skyEffect=ids.find(id=>style(id)?.slot==='sky');if(skyEffect)drawCosmeticSky(ctx,skyEffect,w,h*.72,t,preview?.night!==false);
    if(mode==='sky'){scheduleDraw();return;}
    if(['catch','treasure','transition'].includes(mode)){if(mode==='catch'&&displayFish[0]){const f=displayFish[0];f.x=w/2;f.y=h*.64+Math.sin(t*.7)*3;f.scale=Math.min(w/160,h/120);f.render(ctx,0);}const id=ids.find(id=>style(id)?.slot===mode);if(mode==='transition'){if(id)drawCosmeticPortal(ctx,id,w,h,reduced?.5:((t+.95)%3)/3);}else if(id)drawCosmeticMoment(ctx,id,mode,w/2,h*.62,Math.min(w*.2,h*.32),reduced?.42:((t+.85)%2.8)/2.8);scheduleDraw();return;}
    if(mode==='companion'){const familiar=ids.find(id=>style(id)?.slot==='familiar');if(familiar)drawEmporiumCompanion(ctx,familiar,w*.5,h*.54,familiar.startsWith('jormungandr')?Math.min(w*.87,h*1.76):Math.min(h*.82,w*.72),t);const pet=ids.find(id=>style(id)?.slot==='companion');if(pet){if(!drawSignatureCompanion(ctx,pet,w*.5,h*.58,Math.min(h*.7,w*.48),t)){
      ctx.save();ctx.translate(w*.5,h*.58);const k=Math.min(h/120,w/180);ctx.scale(k,k);
      drawMarinePet(ctx,'dolphin',t,`premium:${pet}`);ctx.restore();
    }drawCompanionRegalia(ctx,pet,w*.5,h*.33,Math.min(22,h*.07),t);}scheduleDraw();return;}
    if(mode==='aquarium'){
      const id=ids.find(id=>style(id)?.slot==='aquarium');if(id)drawCollectionAquarium(ctx,id,w,h,t);
      for(let i=0;i<displayFish.length;i++){const f=displayFish[i];if(!f)continue;f.x=w*(.23+i*.18)+Math.sin(t*.28+i)*14;f.y=h*(.43+(i%2)*.2)+Math.sin(t*.4+i)*5;f.render(ctx,0);}
      scheduleDraw();return;
    }
    if(mode==='profile'){
      const c=cosmeticCollection(ids.find(id=>style(id)?.slot==='profile'))||cosmeticCollection(ids[0]);
      ctx.save();ctx.translate(w*.5,h*.59);ctx.scale(Math.min(w/260,h/130),Math.min(w/260,h/130));ctx.strokeStyle=palette[2];ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(0,-15,43,51,0,0,TAU);ctx.stroke();drawAngler(ctx,appearance,0,9,{time:t});if(c)drawCollectionGlyph(ctx,c.motif,0,-74,14,t,c.colors);ctx.restore();
      scheduleDraw();return;
    }
    for(let i=0;i<66;i++){const x=(i*137.61)%w,y=(i*71.23)%(h*.67);ctx.globalAlpha=.18+(Math.sin(t*.6+i)*.5+.5)*.5;star(ctx,x,y,i%9===0?2:1,palette[i%3]);}ctx.globalAlpha=1;
    const horizon=h*.72;
    ctx.strokeStyle=`${palette[0]}40`;ctx.lineWidth=.6;
    for(let j=0;j<13;j++){ctx.beginPath();for(let i=0;i<=40;i++){const x=i/40*w,y=horizon+j*j*.4+Math.sin(x*.014+t*.5+j)*(.7+j*.07);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}
    ctx.save();ctx.translate(w*(objects.some(o=>o.slot==='familiar')?.54:.4)+(preview?.pan||0),horizon-19+Math.sin(t)*2);const scale=Math.min(w/410,h/(vessel>=5?245:215))*(preview?.zoom||1);ctx.scale(scale,scale);
    const id=ids.find(id=>style(id)?.slot==='vessel'),layout=getVesselLayout(vessel,170,42,hullStyle),skinColor=style(id)?.colors[1]||'#546b91';
    const c=style(id),skinMeta=c?{hullTint:c.colors[1],sailTint:c.colors[0],secondaryColor:c.colors[2],glow:c.colors[0],effect:c.signature?c.motif:'classic'}:null;
    const options={hullStyle,skinColor:c?c.colors[2]:skinColor,skinMeta,night:daytime?0:1};
    const boat=()=>{drawVesselHull(ctx,vessel,170,42,t,options);if(id)drawPremiumVessel(ctx,id,layout,t);drawVesselForeground(ctx,vessel,170,42,t,options);};
    const water=ids.find(id=>style(id)?.slot==='water');if(water)drawCollectionWater(ctx,water,layout.halfWidth,t);
    ctx.save();ctx.translate(0,36);ctx.scale(1,-.42);ctx.globalAlpha=.17;boat();ctx.restore();boat();
    ctx.restore();
    const familiar=ids.find(id=>style(id)?.slot==='familiar');if(familiar)drawEmporiumCompanion(ctx,familiar,w*(familiar.startsWith('jormungandr')?.194:.17),horizon-(['astral-monarch-familiar','goblin-arcanist-familiar'].includes(familiar)?38:2),familiar.startsWith('jormungandr')?Math.min(w*.32,204):Math.min(w*.29,80),t,2);
    const pet=!familiar&&ids.find(id=>style(id)?.slot==='companion');
    if(pet){ctx.save();ctx.translate(w*.23,horizon+23+Math.sin(t*.6)*3);ctx.scale(.85,.85);if(!drawSignatureCompanion(ctx,pet,0,0,74,t))drawMarinePet(ctx,'dolphin',t,`premium:${pet}`);drawCompanionRegalia(ctx,pet,0,-8,19,t);ctx.restore();}
    const hook=ids.find(id=>style(id)?.slot==='hook'),effect=ids.find(id=>style(id)?.slot==='fishing');
    const line=ids.find(id=>style(id)?.slot==='line');
    if(hook||effect||line){ctx.save();ctx.translate(w*.79,h*.58+Math.sin(t*.7)*3);ctx.scale(1.7,1.7);ctx.strokeStyle=style(line)?.colors[0]||'#d5e6ee88';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(0,-h*.26);ctx.lineTo(0,-3);ctx.stroke();if(line)drawLineParticles(ctx,line,{x:0,y:-h*.26},{x:0,y:-h*.13},{x:0,y:-3},t);if(effect)drawFishingEffect(ctx,effect,0,0,t);if(hook)drawPremiumHook(ctx,hook,t);else{ctx.strokeStyle=palette[0];ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,16);ctx.arc(-7,16,7,0,Math.PI);ctx.stroke();}ctx.restore();}
    scheduleDraw();
  }
  draw(start);const stop=()=>{stopped=true;cancelAnimationFrame(frame);frame=0;image?.removeEventListener('load',repaint);document.removeEventListener('visibilitychange',onDocVisibility);visibility?.disconnect();resize?.disconnect();motionPreference.removeEventListener('change',motionChange);};
  stop.repaint=repaint;
  return stop;
}
