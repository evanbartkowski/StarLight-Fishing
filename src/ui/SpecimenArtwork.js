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
    const canvas = document.createElement('canvas'); canvas.width = 224; canvas.height = 144;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const fish = specimen(item, 112, 72);
    if (!fish) return '';
    fish.scale = 1.2; fish.direction = 1; fish.facingScale = 1; fish.crown = null; fish.wiggleTimer = .9;
    if(item.hairColor)fish.hairColor=item.hairColor;
    fish.render(ctx);
    const pixels = ctx.getImageData(0, 0, 224, 144).data;
    let left=224, top=144, right=0, bottom=0;
    for(let y=0;y<144;y++)for(let x=0;x<224;x++)if(pixels[(y*224+x)*4+3]>12){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
    const thumb=document.createElement('canvas');thumb.width=144;thumb.height=96;
    if(right>=left){
      const width=right-left+9,height=bottom-top+9,scale=Math.min(136/width,88/height);
      thumb.getContext('2d').drawImage(canvas,left-4,top-4,width,height,(144-width*scale)/2,(96-height*scale)/2,width*scale,height*scale);
    }
    const dataUrl = thumb.toDataURL();
    const isMermaid = fish.species?.shape === 'mermaid';
    if (isMermaid && !isMermaidAssetReady(fish.species.id)) {
      preloadMermaidAssets([fish.species.id]);
      return `<img class="specimen-thumbnail" src="${dataUrl}" width="144" height="96" alt="${escape(item.name || item.species?.name || 'Fish specimen')}" decoding="async">`;
    }
    cache.set(key, dataUrl);
    if(cache.size>192)cache.delete(cache.keys().next().value);
  }
  return `<img class="specimen-thumbnail" src="${cache.get(key)}" width="144" height="96" alt="${escape(item.name || item.species?.name || 'Fish specimen')}" decoding="async">`;
}
