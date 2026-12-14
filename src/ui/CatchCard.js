import {catchCardProfile} from './CatchCardProfile.js';
import {drawCatchCard} from './CatchCardArtwork.js';
import { applyAberration } from '../systems/Aberrations.js';
import { resolveSavedSpecies } from '../data/SpecimenCatalog.js';
import { applyCloudkissed, hasCloudkissedAppearance } from '../systems/Cloudkissed.js';
import {applyCelestial,hasCelestialAppearance} from '../systems/CelestialFish.js';
import { Fish } from '../entities/Fish.js';
import { RARITY_CONFIG } from '../data/FishData.js';
import { getSeaById } from '../entities/SeasData.js';

/** Restore a specimen without changing its saved traits or the species catalog. */
export function specimen(item, x, y, options = {}) {
  const species = resolveSavedSpecies(item);
  if (!species) return null;
  const fish = new Fish(species, x, y, { shinyChance: 0, surfaceY: options.surfaceY ?? 0, hairColor: item.hairColor || species.hairColor, tailColor: item.tailColor || species.tailColor, rareTrait: item.rareTrait || null });
  for (const key of ['size', 'weight', 'weightClass', 'mutation', 'isShiny', 'crown', 'rareTrait', 'rareTraitLabel', 'rareTraitMult']) if (item[key] !== undefined) fish[key] = item[key];
  fish.rarity=item.rarity||fish.rarity;fish.isLegendary=fish.isLegendary||fish.rarity==='legendary';fish.isMythic=fish.isMythic||!!item.isMythic;
  fish.geneticMutation = item.geneticMutation || null;
  if (item.isAberration) applyAberration(fish, item, { price: false });
  if (hasCloudkissedAppearance(item)) applyCloudkissed(fish, { price: false });
  if (hasCelestialAppearance(item)) applyCelestial(fish, { price: false });
  fish.x = x;
  fish.y = y;
  fish.minY = options.minY ?? 35;
  fish.maxY = options.maxY ?? 320;
  fish.isAquarium = true;
  fish._inTank = true;
  const sizeAvg = species.sizeRange ? (species.sizeRange[0] + species.sizeRange[1]) / 2 : 30;
  const sizeMult = item.size && sizeAvg ? Math.max(0.78, Math.min(1.38, item.size / sizeAvg)) : 1;
  fish.aquariumBaseScale = Math.max(0.45, (item.scaleFactor || species.scaleFactor || 1) * sizeMult);
  fish.scale = Math.min(2, item.scaleFactor || item.scale || species.scaleFactor || 1);
  return fish;
}

export function openCatchCard(ui, item, player, onBack) {
  ui.activeModal = 'catch-card';
  const fish=specimen(item,400,220),realm=getSeaById(item.zone||item.species?.zone||fish?.species?.zone)||{name:'Dawnkissed Shores',topColor:'#228e9e',bottomColor:'#071d36'},profile=catchCardProfile(item,fish?.species||item.species||{}),rarity=RARITY_CONFIG[item.rarity||fish?.rarity]||{color:'#b7d7dd'};
  const esc=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  ui.openModal('Catch Card',`<div class="catch-collector-card"><canvas id="share-catch" width="800" height="540" role="img" aria-label="${esc(item.name)} catch card from ${esc(realm.name)}"></canvas><div class="catch-card-caption"><strong>${esc(item.name||'A discovery from the deep')}</strong><span>${profile.length.toLocaleString()} cm &middot; ${profile.weight.toLocaleString()} kg</span></div>${profile.badges.length?`<p class="catch-card-badges">${profile.badges.map(esc).join(' &middot; ')}</p>`:''}<div class="catch-share-actions"><button class="btn btn-primary" id="copy-catch">Copy image</button><button class="btn btn-secondary" id="download-catch">Download PNG</button><button class="btn btn-secondary" id="back-catch">Back to catch</button></div></div>`);
  const canvas=document.getElementById('share-catch'),ctx=canvas.getContext('2d');
  drawCatchCard(ctx,item,player,realm,profile,fish,item.isGodTier?'#dfb6f1':rarity.color);
  const blob = () => new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('Could not export image.')), 'image/png'));
  document.getElementById('copy-catch').onclick = async () => {
    try {
      if (!globalThis.ClipboardItem || !navigator.clipboard?.write) throw new Error('Image copy is unavailable; use Download PNG.');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob() })]);
      ui.showToast('Catch image copied.');
    } catch (error) { ui.showToast(error.message); }
  };
  document.getElementById('download-catch').onclick = async () => {
    try {
      const url = URL.createObjectURL(await blob());
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'starlight-catch.png'; anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { ui.showToast(error.message); }
  };
  document.getElementById('back-catch').onclick = onBack;
}
