// @ts-check
import { SANCTUARY_BACKGROUNDS, SANCTUARY_DECOR, SANCTUARY_GENES, SANCTUARY_MUSIC } from './SanctuaryCatalog.js';
/** Restrict public exhibits to display data; never expose private save snapshots.
 * @param {import('../economy-types.js').AquariumSnapshot} snapshot
 * @param {string} username
 */
export function publicAquarium(snapshot = {}, username) {
  // Account existence is checked by the resolver. An unupgraded captain still
  // has an empty public tank; unselected inventory always remains private.
  const slots = new Set((Array.isArray(snapshot.aquarium?.slottedItemIds) ? snapshot.aquarium.slottedItemIds : []).map(String));
  const fields = ['instanceId', 'id', 'speciesId', 'name', 'rarity', 'size', 'weight', 'weightClass', 'mutation', 'scaleFactor', 'isShiny', 'crown', 'type', 'category', 'isRelic', 'restored', 'isMythic', 'isGodTier', 'isAberration', 'aberrationId', 'baseSpeciesId', 'hairColor', 'primaryColor', 'secondaryColor', 'finColor', 'zone'];
  const rawSanctuary = snapshot.aquarium?.sanctuary;
  const babies = (Array.isArray(rawSanctuary?.offspring) ? rawSanctuary.offspring : []).slice(0, 45).filter(item=>item&&typeof item==='object'&&typeof item.instanceId==='string');
  for (const baby of babies) slots.add(String(baby.instanceId));
  fields.push('geneticMutation', 'aquariumBorn', 'aquariumBornAt', 'adultSize', 'generation');
  const fishAliases = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
  const seen = new Set();
  const items = [...(Array.isArray(snapshot.inventory) ? snapshot.inventory : []), ...babies].filter(item => item && slots.has(String(item.instanceId)) && !item.isCrate && item.type !== 'crate' && item.category !== 'crate' && (!item.type || ['fish', 'relic', 'trinket', 'treasure', 'fossil'].includes(item.type) || fishAliases.includes(item.type))).slice(0, 50)
    .filter(item => { const key=String(item.instanceId); if(seen.has(key))return false;seen.add(key);return true; })
    .map(item => {
      const obj = Object.fromEntries(fields.filter(key => item[key] !== undefined && ['string', 'number', 'boolean'].includes(typeof item[key])).map(key => [key, item[key]]));
      obj.speciesId ||= typeof item.species?.id === 'string' ? item.species.id : obj.id || 'archived';
      obj.name ||= typeof item.species?.name === 'string' ? item.species.name : 'Archived specimen';
      if (!obj.type || fishAliases.includes(String(obj.type))) obj.type = obj.isRelic ? 'relic' : 'fish';
      return obj;
    });
  const decor = Object.fromEntries(['substrate', 'decoration', 'lighting', 'bubbles']
    .filter(key => typeof snapshot.aquarium?.decor?.[key] === 'string')
    .map(key => [key, String(snapshot.aquarium?.decor?.[key]).slice(0, 24)]));
  const theme = ['reef', 'abyss', 'atlantis', 'nebula'].includes(snapshot.aquarium?.theme || '') ? snapshot.aquarium?.theme : 'reef';
  const sanctuary = rawSanctuary?.version === 1 ? {
    version: 1, tier: Math.max(0, Math.min(6, Math.floor(rawSanctuary.tier || 0))),
    musicId: Object.hasOwn(SANCTUARY_MUSIC,String(rawSanctuary.musicId))?String(rawSanctuary.musicId):'quiet_current',
    anchors: Object.fromEntries(items.filter(item=>rawSanctuary.anchors?.[String(item.instanceId)]).map(item=>{const p=rawSanctuary.anchors?.[String(item.instanceId)]||{x:.5,y:.7};return[String(item.instanceId),{x:Math.max(.04,Math.min(.96,Number(p.x)||.5)),y:Math.max(.16,Math.min(.94,Number(p.y)||.7))}];})),
    comfort: Object.fromEntries(['substrate','lighting','bubbles'].filter(key=>typeof rawSanctuary.comfort?.[key]==='string').map(key=>[key,String(rawSanctuary.comfort?.[key]).slice(0,24)])),
    backgroundId: Object.hasOwn(SANCTUARY_BACKGROUNDS, rawSanctuary.backgroundId) ? rawSanctuary.backgroundId : 'shoals_dawn',
    placements: (Array.isArray(rawSanctuary.placements) ? rawSanctuary.placements : []).slice(0, 72).filter(p => p && Object.hasOwn(SANCTUARY_DECOR,p.catalogId) && [p.x,p.y,p.scale,p.layer].every(Number.isFinite)).map(p => ({id:String(p.id).slice(0,100),catalogId:p.catalogId,x:Math.max(.02,Math.min(.98,p.x)),y:Math.max(.12,Math.min(.97,p.y)),scale:Math.max(.4,Math.min(2.5,p.scale)),flip:!!p.flip,layer:Math.max(0,Math.min(3,Math.floor(p.layer)))})),
    fish: Object.fromEntries(items.filter(item => rawSanctuary.fish?.[String(item.instanceId)]).map(item => {
      const care=rawSanctuary.fish[String(item.instanceId)];
      return [item.instanceId,{nickname:String(care.nickname||'').slice(0,24),bornAt:Number(care.bornAt)||null,growthBonus:Math.max(0,Number(care.growthBonus)||0),growthDelay:Math.max(0,Number(care.growthDelay)||0),generation:Math.max(0,Math.floor(care.generation||0)),mutation:care.mutation&&Object.hasOwn(SANCTUARY_GENES,care.mutation)?care.mutation:null,hunger:Math.max(0,Math.min(1,Number(care.hunger)||0)),happiness:Math.max(0,Math.min(1,Number(care.happiness)||0)),parents:(Array.isArray(care.parents)?care.parents:[]).slice(0,2).filter(p=>p&&typeof p==='object').map(p=>({name:String(p.name||'').slice(0,24)}))}];
    })),
    nests: (Array.isArray(rawSanctuary.nests)?rawSanctuary.nests:[]).slice(0,6).filter(n=>n&&typeof n==='object'&&typeof n.id==='string'&&typeof n.speciesId==='string').map(n=>({id:String(n.id).slice(0,100),speciesId:String(n.speciesId).slice(0,100),hatchesAt:Number(n.hatchesAt)||0})),
    stats: {visitors:Math.max(0,Math.floor(rawSanctuary.stats?.visitors||0)),likes:Math.max(0,Math.floor(rawSanctuary.stats?.likes||0)),tips:Math.max(0,Math.floor(rawSanctuary.stats?.tips||snapshot.tipCount||0))},
  } : undefined;
  return { username: String(username || 'Captain').slice(0, 40), theme, decor, items, ...(sanctuary ? {sanctuary} : {}) };
}
