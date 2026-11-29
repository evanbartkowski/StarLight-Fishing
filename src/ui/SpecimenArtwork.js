import { specimen } from './CatchCard.js';
import { hasCloudkissedAppearance } from '../systems/Cloudkissed.js';
const cache = new Map();
const escape = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/** One static render per appearance; list cards never start animation loops. */
export function specimenThumbnail(item) {
  const key = JSON.stringify([item.speciesId || item.species?.id || item.id, !!item.isShiny, item.mutation, !!item.isAberration, item.hairColor, hasCloudkissedAppearance(item)]);
  if (!cache.has(key)) {
    const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 200;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const fish = specimen(item, 160, 100);
    if (!fish) return '';
    fish.scale = 1.8; fish.direction = 1; fish.facingScale = 1; fish.crown = null; fish.wiggleTimer = .9;
    if(item.hairColor)fish.hairColor=item.hairColor;
    fish.render(ctx);
    const pixels = ctx.getImageData(0, 0, 320, 200).data;
    let left=320, top=200, right=0, bottom=0;
    for(let y=0;y<200;y++)for(let x=0;x<320;x++)if(pixels[(y*320+x)*4+3]>12){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
    const thumb=document.createElement('canvas');thumb.width=144;thumb.height=96;
    if(right>=left){
      const width=right-left+9,height=bottom-top+9,scale=Math.min(136/width,88/height);
      thumb.getContext('2d').drawImage(canvas,left-4,top-4,width,height,(144-width*scale)/2,(96-height*scale)/2,width*scale,height*scale);
    }
    cache.set(key,thumb.toDataURL());
    if(cache.size>192)cache.delete(cache.keys().next().value);
  }
  return `<img class="specimen-thumbnail" src="${cache.get(key)}" width="144" height="96" alt="${escape(item.name || item.species?.name || 'Fish specimen')}" decoding="async">`;
}
