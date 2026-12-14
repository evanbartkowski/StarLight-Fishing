import { specimen } from './CatchCard.js';
import {treasureSvg} from '../rendering/TreasureArtwork.js';
import {isSalvageSpecies} from '../data/RealmContent.js';
import { hasCloudkissedAppearance } from '../systems/Cloudkissed.js';
import {hasCelestialAppearance} from '../systems/CelestialFish.js';
import { isMermaidAssetReady, onMermaidAssetLoaded, preloadMermaidAssets } from '../rendering/MermaidAssetRenderer.js';
const cache = new Map();
onMermaidAssetLoaded(() => {
  for (const k of [...cache.keys()]) {
    if (/mermaid|roseveil/i.test(k)) cache.delete(k);
  }
});
const escape = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/** One static render per appearance; list cards never start animation loops. */
export function specimenThumbnail(item) {
  const id=item.speciesId||item.species?.id||item.id;
  if(isSalvageSpecies({id}))return treasureSvg({...item,speciesId:id})||'';
  const key = JSON.stringify([item.speciesId || item.species?.id || item.id,item.name,item.primaryColor,item.finColor,!!item.isShiny,item.mutation,item.geneticMutation,!!item.isAberration,item.hairColor,hasCloudkissedAppearance(item),hasCelestialAppearance(item),item.rareTrait || null]);
  if (!cache.has(key)) {
    const isMermaidLike = /mermaid|roseveil/i.test(String(id || item.name || ''));
    const scratchW = isMermaidLike ? 256 : 224;
    const scratchH = isMermaidLike ? 160 : 144;
    const canvas = document.createElement('canvas'); canvas.width = scratchW; canvas.height = scratchH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const fish = specimen(item, scratchW / 2, scratchH / 2);
    if (!fish) return '';
    const isMermaid = fish.species?.shape === 'mermaid';
    fish.scale = isMermaid ? 1.0 : 1.2; fish.direction = 1; fish.facingScale = 1; fish.crown = null; fish.wiggleTimer = .9;
    if(item.hairColor)fish.hairColor=item.hairColor;
    fish.render(ctx);
    const pixels = ctx.getImageData(0, 0, scratchW, scratchH).data;
    let left=scratchW, top=scratchH, right=0, bottom=0;
    for(let y=0;y<scratchH;y++)for(let x=0;x<scratchW;x++)if(pixels[(y*scratchW+x)*4+3]>12){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
    const thumb=document.createElement('canvas');thumb.width=144;thumb.height=96;
    if(right>=left){
      const width=right-left+10,height=bottom-top+10,scale=Math.min(134/width,86/height);
      thumb.getContext('2d').drawImage(canvas,Math.max(0,left-5),Math.max(0,top-5),Math.min(scratchW,width),Math.min(scratchH,height),(144-width*scale)/2,(96-height*scale)/2,width*scale,height*scale);
    }
    const dataUrl = thumb.toDataURL();
    if (isMermaid && !isMermaidAssetReady(fish.species.id)) {
      preloadMermaidAssets([fish.species.id]);
      return `<img class="specimen-thumbnail" src="${dataUrl}" width="144" height="96" alt="${escape(item.name || item.species?.name || 'Fish specimen')}" decoding="async">`;
    }
    cache.set(key, dataUrl);
    if(cache.size>192)cache.delete(cache.keys().next().value);
  }
  return `<img class="specimen-thumbnail" src="${cache.get(key)}" width="144" height="96" alt="${escape(item.name || item.species?.name || 'Fish specimen')}" decoding="async">`;
}
