import { SANCTUARY_TIERS, SANCTUARY_DECOR, SANCTUARY_BACKGROUNDS, SANCTUARY_FOODS, SANCTUARY_MUSIC, SANCTUARY_GENES, BREEDING_RULES, AQUARIUM_LIMITS } from './SanctuaryCatalog.js';
import { AQUARIUM_SPECIES } from './AquariumSpecies.js';

export const HOUR = 3600000;
export const TIP_JAR_INTERVAL_MS = 45000;
export const TIP_JAR_CAPACITIES = Object.freeze([1000, 1500, 4000, 9000, 18000, 32000, 50000]);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const own = (object, key) => Object.hasOwn(object || {}, String(key));
const safeId = id => {
  const s = typeof id === 'string' || typeof id === 'number' ? String(id) : '';
  return /^[\w-]{1,100}$/.test(s) && s !== '__proto__' && s !== 'constructor' && s !== 'prototype' ? s : '';
};
export const LEGACY_COMFORT = {substrate:['sand','pebbles','obsidian','pearl'],lighting:['daylight','moonlight','sunset','rose'],bubbles:['off','gentle','normal']};
function legacyComfort(aq={}) {return Object.fromEntries(Object.entries(LEGACY_COMFORT).map(([key,values])=>[key,values.includes(aq.decor?.[key])?aq.decor[key]:({substrate:'sand',lighting:'daylight',bubbles:'normal'})[key]]));}
function legacyOwnership(aq,comfort){return [...new Set([...Object.entries(comfort).map(([key,value])=>`${key}:${value}`),'substrate:sand','lighting:daylight','bubbles:normal',...(aq?.ownedStyles||[])])].filter(token=>{const [key,value]=token.split(':');return LEGACY_COMFORT[key]?.includes(value);});}
const idOf = item => item.speciesId || item.species?.id || item.id || 'archived';
const cleanName = text => String(text || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 24);
function retireGoldRewards(state) {
  state.rewards = (state.rewards || []).filter(reward => reward?.kind === 'gem');
  state.legacyTips = 0;
}
export const isResidentFish = item => !!item && !item.isRelic && !item.isCrate && !item.isBottle &&
  (!item.type || ['fish', 'common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'].includes(item.type)) && (!item.category || item.category === 'fish');
export const speciesInfo = item => AQUARIUM_SPECIES[idOf(item)] || { id: idOf(item), name: item.name || 'Archived specimen', rarity: 'common', shape: 'oval', zone: item.zone || 1, baseValue: 20, baseWeight: 1, sizeRange: [20, 30], scaleFactor: 1, archived: true };
const ruleCache = new Map();
export function breedingRules(item) {
  const meta = speciesInfo(item);
  if (!ruleCache.has(meta.id)) {
    let hash = 0; for (const c of String(meta.id)) hash = (Math.imul(hash, 31) + c.charCodeAt(0)) >>> 0;
    const base = BREEDING_RULES[meta.rarity] || BREEDING_RULES.common;
    const factor = ['minnow', 'star_weaver'].includes(meta.id) ? 1 : [1, 1.1, 1.25][hash % 3];
    ruleCache.set(meta.id, { ...base, growthHours: base.growthHours * factor, hatchHours: base.hatchHours * factor, cooldownHours: base.cooldownHours * factor });
  }
  return ruleCache.get(meta.id);
}
export const sanctuaryTier = state => SANCTUARY_TIERS[clamp(Math.floor(state?.tier || 0), 0, 6)];

export function tipJarCapacity(stateOrTier) {
  const tier = typeof stateOrTier === 'number' ? stateOrTier : (stateOrTier?.tier || 0);
  return TIP_JAR_CAPACITIES[clamp(Math.floor(tier), 0, TIP_JAR_CAPACITIES.length - 1)] || 250;
}

export function roundedTipGold(value){
  const gold=Number.isFinite(value)?Math.max(0,Math.floor(value)):0;
  const step=gold>=1000?100:gold>=100?10:1;
  return Math.floor(gold/step)*step;
}

export function fishGoldPerMinute(item, care, now = Date.now()) {
  if (!isResidentFish(item)) return 0;
  const meta = speciesInfo(item);
  const rarityRates = { common: 1.5, uncommon: 3, rare: 6, epic: 11, legendary: 20, mythic: 28 };
  const base = meta.isGodTier ? 40 : meta.isMythic ? 28 : (rarityRates[meta.rarity] || 1.5);
  const realm = meta.archived ? 1 : clamp(Math.floor(meta.zone || 1), 1, 7);
  const realmMult = 1 + (realm - 1) * 0.22;
  const growth = growthFraction(item, care, now);
  const growthMult = 0.5 + 0.5 * growth;
  const happiness = clamp(Number.isFinite(care?.happiness) ? care.happiness : 0.74, 0.2, 1);
  const careMult = 0.45 + 0.55 * happiness;
  return base * realmMult * growthMult * careMult;
}

export function aquariumGoldPerMinute(snapshot, state, now = Date.now()) {
  if (!state) return 0;
  let total = 0;
  for (const item of sanctuaryResidents(snapshot, state)) {
    if (!isResidentFish(item)) continue;
    total += fishGoldPerMinute(item, state.fish?.[String(item.instanceId)], now);
  }
  return total;
}

function ensureTipJar(state, now) {
  if (!state.tipJar || typeof state.tipJar !== 'object') {
    state.tipJar = { gold: 0, remainder: 0, lastAt: now, totalCollected: 0 };
  }
  state.tipJar.gold = Math.max(0, Math.floor(Number(state.tipJar.gold) || 0));
  state.tipJar.remainder = clamp(Number(state.tipJar.remainder) || 0, 0, 0.999999);
  state.tipJar.lastAt = Number.isFinite(state.tipJar.lastAt) ? state.tipJar.lastAt : now;
  state.tipJar.totalCollected = Math.max(0, Math.floor(Number(state.tipJar.totalCollected) || 0));
  return state.tipJar;
}

function accrueTipJar(snapshot, state, now, options = {}) {
  const effectiveNow = Number.isFinite(options.rewardNow) ? options.rewardNow : now;
  const jar = ensureTipJar(state, effectiveNow);
  const cap = tipJarCapacity(state);
  const elapsed = Math.min(AQUARIUM_LIMITS.offlineMs, Math.max(0, effectiveNow - jar.lastAt));
  if (jar.gold >= cap) {
    jar.gold = cap;
    jar.remainder = 0;
    jar.lastAt = Math.max(jar.lastAt, effectiveNow);
    return jar;
  }
  const ticks = Math.floor(elapsed / TIP_JAR_INTERVAL_MS);
  if (ticks > 0) {
    const rate = aquariumGoldPerMinute(snapshot, state, now);
    if (rate > 0) {
      const gained = (rate * ticks * TIP_JAR_INTERVAL_MS) / 60000 + jar.remainder;
      const whole = Math.floor(gained);
      jar.gold = Math.min(cap, jar.gold + whole);
      jar.remainder = jar.gold >= cap ? 0 : Math.max(0, gained - whole);
    }
    jar.lastAt = jar.gold >= cap ? Math.max(jar.lastAt, effectiveNow) : jar.lastAt + ticks * TIP_JAR_INTERVAL_MS;
  }
  return jar;
}

export function liveTipJarSnapshot(snapshot, state, now = Date.now(), rewardNow = now) {
  const cap = tipJarCapacity(state);
  const jar = state?.tipJar;
  const baseGold = Math.max(0, Math.floor(Number(jar?.gold) || 0));
  const baseRem = clamp(Number(jar?.remainder) || 0, 0, 0.999999);
  const lastAt = Number.isFinite(jar?.lastAt) ? jar.lastAt : rewardNow;
  const rate = aquariumGoldPerMinute(snapshot, state, now);
  const elapsed = Math.min(AQUARIUM_LIMITS.offlineMs, Math.max(0, rewardNow - lastAt));
  const ticks = Math.floor(elapsed / TIP_JAR_INTERVAL_MS);
  const projected = (rate > 0 && ticks > 0)
    ? Math.min(cap, baseGold + Math.floor(baseRem + (rate * ticks * TIP_JAR_INTERVAL_MS) / 60000))
    : Math.min(cap, baseGold);
  return {
    gold: roundedTipGold(projected),
    storedGold:projected,
    capacity: cap,
    ratePerMin: rate,
    intervalMs: TIP_JAR_INTERVAL_MS,
    totalCollected: Math.max(0, Math.floor(Number(jar?.totalCollected) || 0)),
  };
}

export function sanctuaryResidents(snapshot, state) {
  const selected = new Set((snapshot.aquarium?.slottedItemIds || []).map(String));
  const original = (snapshot.inventory || []).filter(item => selected.has(String(item.instanceId)) && !item.isCrate && item.category !== 'crate');
  return [...original, ...(state.offspring || [])];
}

function freshCare(item, now) {
  const bornAt = Number.isFinite(item.aquariumBornAt) ? item.aquariumBornAt : null;
  const safeInstanceId = safeId(item.instanceId) || 'fish_item';
  return { id: safeInstanceId, speciesId: idOf(item), nickname: cleanName(item.nickname), bornAt,
    adultAt: bornAt === null ? now : bornAt + breedingRules(item).growthHours * HOUR, generation: Math.max(0, Math.floor(item.generation || 0)),
    parents: Array.isArray(item.parents) ? item.parents.slice(0, 2).map(parent => ({ id: safeId(parent.id) || String(parent.id || '').slice(0, 100), name: cleanName(parent.name) })) : [],
    mutation: own(SANCTUARY_GENES, item.geneticMutation) ? item.geneticMutation : null,
    hunger: .76, happiness: .74, lastFedAt: 0, lastFood: null, growthBonus: 0, growthDelay: 0, lastBreedAt: 0, matured: bornAt === null };
}

function synchronizeResidents(snapshot, state, now) {
  if (!state.fish || typeof state.fish !== 'object' || Array.isArray(state.fish)) state.fish = {};
  for (const item of sanctuaryResidents(snapshot, state)) if (isResidentFish(item)) {
    const id = safeId(item.instanceId);
    if (!id) continue;
    if (!Object.hasOwn(state.fish, id)) state.fish[id] = freshCare(item, now);
  }
  // Never delete a care record when a fish returns to the tackle box.
  const owned = new Set([...(snapshot.inventory || []), ...(state.offspring || [])].map(item => safeId(item?.instanceId)).filter(Boolean));
  for (const id of Object.keys(state.fish)) if (!safeId(id) || !owned.has(id)) delete state.fish[id];
}

export function createSanctuary(snapshot = {}, now = Date.now()) {
  const previous = snapshot.aquarium?.sanctuary;
  if (previous?.version > 1) throw new Error('This aquarium was saved by a newer game version. Update the game to open it.');
  if (previous?.version === 1) {
    const restored = structuredClone(previous);
    restored.ownedMusic ||= ['quiet_current'];restored.musicId ||= 'quiet_current';restored.anchors ||= {};
    restored.fish ||= {}; restored.offspring ||= []; restored.nests ||= []; restored.rewards ||= [];
    retireGoldRewards(restored);
    restored.stats ||= {}; restored.stats.tips ||= 0; restored.food ||= { basic: 10 }; restored.discoveredGenes ||= []; restored.pairAttempts ||= {}; restored.events ||= [];
    ensureTipJar(restored, Math.max(now, restored.lastAt || now));
    restored.ownedDecor ||= {}; restored.ownedBackgrounds ||= ['shoals_dawn']; restored.placements ||= [];
    restored.comfort ||= legacyComfort(snapshot.aquarium);restored.legacyStyles ||= legacyOwnership(snapshot.aquarium,restored.comfort);
    restored.tier = Math.max(restored.tier || 0, clamp(snapshot.upgrades?.personalAquarium || 0, 0, 6));
    synchronizeResidents(snapshot, restored, Math.max(now, restored.lastAt || now));
    synchronizeHollow(snapshot,restored,now);
    return restored;
  }
  const aq = snapshot.aquarium || {}, legacyThemes = { reef: 'shoals_dawn', abyss: 'trench_lantern', atlantis: 'palace_hall', nebula: 'void_stars' };
  const tier = clamp(Math.floor(snapshot.upgrades?.personalAquarium || aq.tier || (aq.isUnlocked ? 1 : 0)), 0, 6);
  const backgroundId = legacyThemes[aq.theme] || 'shoals_dawn';
  const ownedBackgrounds = new Set(['shoals_dawn', backgroundId]);
  for (const theme of [...(aq.unlockedThemes || []), ...(aq.ownedStyles || []).filter(id => id.startsWith('theme:')).map(id => id.slice(6))]) {
    if (legacyThemes[theme]) ownedBackgrounds.add(legacyThemes[theme]);
  }
  const state = { version: 1, revision: 0, tier, createdAt: now, lastAt: now, lastRewardAt: now, backgroundId,
    ownedBackgrounds: [...ownedBackgrounds], ownedDecor: { shoals_eelgrass: 2, shoals_rose_coral: 1 },
    placements: [
      { id: 'starter-grass-left', catalogId: 'shoals_eelgrass', x: .1, y: .87, scale: 1, flip: false, layer: 0 },
      { id: 'starter-grass-right', catalogId: 'shoals_eelgrass', x: .88, y: .91, scale: 1.3, flip: true, layer: 2 },
      { id: 'starter-coral', catalogId: 'shoals_rose_coral', x: .73, y: .9, scale: .9, flip: false, layer: 1 },
    ], fish: {}, offspring: [], nests: [], food: { basic: 10, premium: 0, growth: 0, breeding: 0 }, rewards: [], discoveredGenes: [], pairAttempts: {},
    stats: { born: 0, mutations: 0, raised: 0, collectedGold: 0, collectedGems: 0, lastGemAt: 0, visitors: 0, likes: 0, tips: 0 },
    tipJar: { gold: 0, remainder: 0, lastAt: now, totalCollected: 0 },
    milestones: [], events: [], nextId: 0, legacyTips: 0 };
  const oldDecor = { coral: 'shoals_rose_coral', ruins: 'palace_ivory_columns', crystals: 'void_black_crystals' };
  const paidDecor = new Set([aq.decor?.decoration, ...(aq.ownedStyles || []).filter(id => id.startsWith('decoration:')).map(id => id.slice(11))]);
  for (const old of paidDecor) if (oldDecor[old]) state.ownedDecor[oldDecor[old]] ||= 1;
  if (oldDecor[aq.decor?.decoration] && aq.decor.decoration !== 'coral') state.placements.push({ id: 'legacy-garden', catalogId: oldDecor[aq.decor.decoration], x: .31, y: .89, scale: 1, flip: false, layer: 1 });
  synchronizeResidents(snapshot, state, now);
  state.ownedMusic=['quiet_current'];state.musicId='quiet_current';state.anchors={};
  state.comfort=legacyComfort(aq);state.legacyStyles=legacyOwnership(aq,state.comfort);
  synchronizeHollow(snapshot,state,now);
  return state;
}

function synchronizeHollow(snapshot,state,now){
 const allUnlocks=[...(snapshot.hollow?.unlocks||[]),...(snapshot.caverns?.unlocks||[])];
 for(const id of allUnlocks){if(SANCTUARY_DECOR[id])state.ownedDecor[id]=Math.max(1,state.ownedDecor[id]||0);if(SANCTUARY_BACKGROUNDS[id]&&!state.ownedBackgrounds.includes(id))state.ownedBackgrounds.push(id);}
 const allEggs=[...(snapshot.hollow?.eggs||[]),...(snapshot.caverns?.eggs||[])];
 for(const egg of allEggs){if(egg.hatched||!AQUARIUM_SPECIES[egg.speciesId]||state.tier<1)continue;
  if(state.nests.some(n=>n.id===egg.id)||state.offspring.some(n=>n.instanceId===egg.id)){egg.hatched=true;continue;}
  if(sanctuaryResidents(snapshot,state).length+state.nests.length>=sanctuaryTier(state).capacity)break;
  const hatchesInMs=egg.tier==='godTier'?7*60000:egg.tier==='legendary'?6*60000:5*60000;
  state.nests.push({id:egg.id,speciesId:egg.speciesId,createdAt:now,hatchesAt:now+hatchesInMs,generation:1,parents:[],mutation:egg.isGodTier?'bioluminescent':null,hollowEgg:Boolean(egg.hollowEgg),caveEgg:Boolean(egg.caveEgg||egg.tier),tier:egg.tier||'cave',isGodTier:Boolean(egg.isGodTier)});egg.hatched=true;
 }
}

export function growthFraction(item, care, now) {
  if (!care?.bornAt) return 1;
  return clamp(.28 + .72 * ((Math.max(0, now - care.bornAt - (care.growthDelay || 0)) + (care.growthBonus || 0)) / (breedingRules(item).growthHours * HOUR)), .28, 1);
}

export function preferredFood(item, care, now) {
  if (growthFraction(item, care, now) < 1) return 'growth';
  const meta = speciesInfo(item);
  if (['epic', 'legendary'].includes(meta.rarity)) return 'breeding';
  return /shark|ray|dolphin|squid|octopus|serpent|eel/.test(meta.shape) ? 'premium' : /turtle|manatee|dugong|urchin|starfish/.test(meta.shape) ? 'growth' : 'basic';
}

export function sanctuaryPrestige(snapshot, state) {
  const fish = sanctuaryResidents(snapshot, state).filter(isResidentFish), diversity = new Set(fish.map(idOf));
  const weights = { common: 2, uncommon: 5, rare: 12, epic: 25, legendary: 55 };
  const rarity = fish.reduce((n, item) => n + (weights[speciesInfo(item).rarity] || 2), 0);
  const collections = new Set(state.placements.map(item => SANCTUARY_DECOR[item.catalogId]?.realm));
  return Math.round(diversity.size * 8 + rarity + state.discoveredGenes.length * 25 + collections.size * 15 + state.tier * state.tier * 25);
}

export function advanceSanctuary(snapshot, state, now, options = {}) {
  if (!Number.isFinite(now)) throw new Error('Invalid aquarium time.');
  retireGoldRewards(state);
  const safeNow = Math.max(state.lastAt || now, now);
  const elapsed = Math.min(AQUARIUM_LIMITS.offlineMs, Math.max(0, safeNow - (state.lastAt || safeNow)));
  synchronizeResidents(snapshot, state, safeNow);
  synchronizeHollow(snapshot,state,safeNow);
  hatchNursery(snapshot, state, safeNow);
  for (const item of sanctuaryResidents(snapshot, state).filter(isResidentFish)) {
    const care = state.fish[String(item.instanceId)];
    const lived=care.bornAt===null?elapsed:Math.min(elapsed,Math.max(0,safeNow-care.bornAt));
    if (!care.matured && (care.hunger < .35 || care.happiness < .5)) care.growthDelay = (care.growthDelay || 0) + lived * .45;
    care.hunger = clamp(care.hunger - lived / HOUR * .035, 0, 1);
    care.happiness = clamp(care.happiness - lived / HOUR * (care.hunger < .35 ? .018 : .003), .2, 1);
    if (!care.matured && growthFraction(item, care, safeNow) >= 1) { care.matured = true; state.stats.raised++; recordLifeEvent(state,'adult',item,care,safeNow); }
  }
  findBreedingPairs(snapshot, state, safeNow, options);
  accrueTipJar(snapshot, state, safeNow, options);
  generateRewards(snapshot, state, Number.isFinite(options.rewardNow) ? options.rewardNow : safeNow, options);
  unlockSanctuaryMilestones(snapshot, state);
  state.lastAt = safeNow;
  if (snapshot.aquarium) snapshot.aquarium.bankedVisitorTips = 0;
  return state;
}

function randomAt(state, key, options) {
  if (options.random) return clamp(options.random(key), 0, .999999999);
  let hash = 2166136261;
  for (const char of `${state._secret || state.createdAt}:${key}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  hash ^= hash >>> 16; hash = Math.imul(hash, 0x45d9f3b) >>> 0; hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967296;
}

function recordLifeEvent(state,kind,item,care,at){
  state.events ||= [];
  const id=kind+':'+item.instanceId;
  if(state.events.some(e=>e.id===id))return;
  state.events.push({id,kind,fishId:String(item.instanceId),speciesId:idOf(item),name:care.nickname||speciesInfo(item).name,mutation:care.mutation||null,at});
  state.events=state.events.slice(-40);
}

function hatchNursery(snapshot, state, now) {
  for (let i = state.nests.length - 1; i >= 0; i--) {
    const nest = state.nests[i];
    if (nest.hatchesAt > now) continue;
    const meta = AQUARIUM_SPECIES[nest.speciesId];
    if (!meta) { state.nests.splice(i, 1); continue; }
    const adultSize = Math.round((meta.sizeRange[0] + meta.sizeRange[1]) / 2 * 10) / 10;
    const item = { instanceId: nest.id, id: nest.speciesId, speciesId: nest.speciesId, name: meta.name,
      type: 'fish', rarity: meta.rarity, zone: meta.zone, size: Math.round(adultSize * .28 * 10) / 10, adultSize,
      weight: Math.max(.01, Math.round(meta.baseWeight * .03 * 100) / 100), value: Math.max(2, Math.min(250, Math.floor(meta.baseValue * .005))),
      isMythic: !!meta.isMythic, isGodTier: Boolean(nest.isGodTier && meta.isGodTier), gemValue: (nest.isGodTier && meta.isGodTier) ? (meta.gemValue || 12) : 0, isShiny: false, isLocked: true, aquariumBorn: true,
      aquariumBornAt: nest.hatchesAt, generation: nest.generation, parents: nest.parents, geneticMutation: nest.mutation,
      primaryColor: meta.primaryColor, secondaryColor: meta.secondaryColor, finColor: meta.finColor, scaleFactor: meta.scaleFactor,
    };
    if (meta.hairColors?.length) item.hairColor = meta.hairColors[0];
    if (meta.tailColors?.length) item.tailColor = meta.tailColors[0];
    state.offspring.push(item); state.fish[item.instanceId] = freshCare(item, nest.hatchesAt);
    recordLifeEvent(state,'birth',item,state.fish[item.instanceId],nest.hatchesAt);
    state.nests.splice(i, 1); state.stats.born++;
    if (nest.mutation) {
      state.stats.mutations++; if (!state.discoveredGenes.includes(nest.mutation)) state.discoveredGenes.push(nest.mutation);
    }
  }
}

export function breedingStatus(snapshot, state, item, now) {
  const care = state.fish[String(item.instanceId)], meta = speciesInfo(item), rule = breedingRules(item);
  if (!care || meta.archived) return 'An archived species, kept safe here.';
  if (growthFraction(item, care, now) < 1) return 'Growing toward adulthood';
  if (state.nests.some(nest => nest.parents.some(parent => parent.id === String(item.instanceId)))) return 'A nursery place is reserved for this pair';
  if (state.tier < rule.minTier) return `Needs sanctuary tier ${rule.minTier}`;
  if (care.hunger < .6 || care.happiness < .72 || !care.lastFedAt || now - care.lastFedAt > 8 * HOUR) return 'Needs a recent meal and a happy home';
  if (care.lastBreedAt && now - care.lastBreedAt < rule.cooldownHours * HOUR) return 'Resting between broods';
  if (rule.food && care.lastFood !== rule.food) return `Prefers ${SANCTUARY_FOODS[rule.food].name} before breeding`;
  if (rule.night && Math.floor(now / 1000) % 600 < 450) return 'Waits for the sanctuary’s night lights';
  const partner = sanctuaryResidents(snapshot, state).some(other => String(other.instanceId) !== String(item.instanceId) && isResidentFish(other) && idOf(other) === idOf(item) && growthFraction(other, state.fish[String(other.instanceId)], now) >= 1);
  if (!partner) return 'Needs an adult of the same species';
  if (sanctuaryResidents(snapshot, state).length + state.nests.length >= sanctuaryTier(state).capacity) return 'Needs a free nursery place';
  return 'Ready for a healthy pair';
}

function findBreedingPairs(snapshot, state, now, options) {
  const residents = sanctuaryResidents(snapshot, state), max = sanctuaryTier(state).capacity;
  if (residents.length + state.nests.length >= max || state.nests.length >= AQUARIUM_LIMITS.maxPending) return;
  const grouped = new Map();
  for (const item of residents.filter(isResidentFish)) {
    if (breedingStatus(snapshot, state, item, now) !== 'Ready for a healthy pair') continue;
    const group = grouped.get(idOf(item)) || []; group.push(item); grouped.set(idOf(item), group);
  }
  for (const [speciesId, group] of grouped) {
    if (group.length < 2 || state.nests.some(nest => nest.speciesId === speciesId)) continue;
    if (residents.length + state.nests.length >= max || state.nests.length >= AQUARIUM_LIMITS.maxPending) break;
    const [a, b] = group.sort((a, b) => String(a.instanceId).localeCompare(String(b.instanceId)));
    const pair = [String(a.instanceId), String(b.instanceId)].sort().join(':'), rule = breedingRules(a);
    if (state.pairAttempts[pair] && now - state.pairAttempts[pair] < rule.attemptHours * HOUR) continue;
    state.pairAttempts[pair] = now;
    const first = state.fish[String(a.instanceId)], second = state.fish[String(b.instanceId)];
    const seed = `${pair}:${Math.floor(now / (rule.attemptHours * HOUR))}`;
    const boost = first.lastFood === 'breeding' && second.lastFood === 'breeding' ? 1.2 : 1;
    if (randomAt(state, 'breed:' + seed, options) >= Math.min(.9, rule.chance * boost)) continue;
    const inherited = [first.mutation, second.mutation].filter(Boolean);
    let mutation = null;
    if (inherited.length && randomAt(state, 'inherit:' + seed, options) < .2) mutation = inherited[Math.floor(randomAt(state, 'inherit-pick:' + seed, options) * inherited.length)];
    else if (randomAt(state, 'gene-roll:' + seed, options) < .02) mutation = Object.keys(SANCTUARY_GENES)[Math.floor(randomAt(state, 'gene-pick:' + seed, options) * 6)];
    const babyId = `nursery-${++state.nextId}-${Math.floor(now / 1000)}`;
    state.nests.push({ id: babyId, speciesId, createdAt: now, hatchesAt: now + rule.hatchHours * HOUR, mutation,
      generation: Math.max(first.generation, second.generation) + 1,
      parents: [a, b].map(item => ({ id: String(item.instanceId), name: state.fish[String(item.instanceId)].nickname || item.name || speciesInfo(item).name })) });
    for (const care of [first, second]) { care.lastBreedAt = now; care.hunger = Math.max(0, care.hunger - .2); care.happiness = Math.max(.2, care.happiness - .04); }
  }
}

export function sanctuaryRewardProfile(item){
 const meta=speciesInfo(item),rarity=meta.archived?'common':meta.rarity;
 const baseRank=({common:0,uncommon:1,rare:2,epic:3,legendary:4,mythic:5})[rarity]||0;
 const rank=meta.isGodTier?6:meta.isMythic?Math.max(5,baseRank):baseRank;
 const realm=meta.archived?1:clamp(Math.floor(meta.zone||1),1,7);
 const baseLegendGems=1+Math.floor((realm-1)/3);
 const gems=meta.isGodTier?(baseLegendGems+3):meta.isMythic?(baseLegendGems+2):baseLegendGems;
 const gemChance=Math.min(.55,Number((.04*(1+(realm-1)*.35)*(1+Math.max(0,rank-4)*.35)).toFixed(4)));
 return{rarity,realm,speciesId:meta.id,name:meta.name,gems,gemChance};
}

function generateRewards(snapshot, state, now, options) {
  const interval = AQUARIUM_LIMITS.rewardInterval;
  const start = Math.max(state.lastRewardAt || now, now - AQUARIUM_LIMITS.offlineMs);
  const first = Math.floor(start / interval) + 1, last = Math.floor(now / interval);
  const residents = sanctuaryResidents(snapshot, state).filter(item => {
    const meta = speciesInfo(item);
    return isResidentFish(item) && (meta.rarity === 'legendary' || meta.isMythic || meta.isGodTier);
  });
  for (let epoch = first; epoch <= last; epoch++) {
    const at = epoch * interval, day = Math.floor(at / 86400000);
    if (state.generationDay?.day !== day) state.generationDay = { day, gems: 0 };
    if (state.rewards.length >= AQUARIUM_LIMITS.maxRewards) break;
    for (const item of residents) {
      if (state.rewards.length >= AQUARIUM_LIMITS.maxRewards) break;
      const care = state.fish[String(item.instanceId)],profile=sanctuaryRewardProfile(item);
      if (!care || care.happiness < .65 || care.hunger < .45 || growthFraction(item, care, at) < 1) continue;
      const key = `${epoch}:${item.instanceId}`;
      let kind, amount;
      if (options.allowGems === true && at - (state.stats.lastGemAt || 0) >= AQUARIUM_LIMITS.gemCooldown &&
        state.generationDay.gems < AQUARIUM_LIMITS.dailyGems && randomAt(state, 'gem-roll:' + key, options) < profile.gemChance) {
        kind = 'gem'; amount = Math.min(profile.gems,AQUARIUM_LIMITS.dailyGems-state.generationDay.gems); state.stats.lastGemAt = at; state.generationDay.gems+=amount;
      }
      if (kind) state.rewards.push({ id: `r-${epoch}-${String(item.instanceId).replace(/[^\w-]/g, '').slice(0, 70)}`, kind, amount, createdAt: at,sourceId:String(item.instanceId),sourceSpeciesId:profile.speciesId,fishName:care.nickname||profile.name,rarity:profile.rarity,realm:profile.realm,
        x: .12 + randomAt(state, 'reward-x:' + key, options) * .76, y: .32 + randomAt(state, 'reward-y:' + key, options) * .42 });
    }
  }
  state.lastRewardAt = Math.max(state.lastRewardAt || now, now);
}

export function unlockSanctuaryMilestones(snapshot, state) {
  state.milestones ||= [];
  const legends = new Set(sanctuaryResidents(snapshot, state).filter(item => isResidentFish(item) && speciesInfo(item).rarity === 'legendary').map(idOf)).size;
  const conditions = {
    fishing: !!snapshot.journal?.moonlit_koi, crates: (snapshot.stats?.totalCratesOpened || 0) >= 5,
    quests: (snapshot.quests?.completedCount || 0) >= 10, breed: state.stats.born > 0,
    mutation: state.discoveredGenes.length > 0, growth: state.stats.raised > 0, visitors: state.stats.visitors >= 5,
    legendary: legends >= 3, upgrade: state.tier >= 4, prestige: sanctuaryPrestige(snapshot, state) >= 1200,
  };
  for (const item of Object.values(SANCTUARY_DECOR)) {
    if (item.source !== 'earned') continue;
    const isCompleted = item.unlock ? conditions[item.unlock]
      : item.skeletonId ? (snapshot.skeletons?.[item.skeletonId] || 0) >= 4
      : Array.isArray(item.fossilIds) ? !!snapshot.fossilCollectionsRewarded?.[item.fossilCollectionId] || item.fossilIds.every(fid => (snapshot.fossils?.[fid]?.count || 0) > 0)
      : item.relicId ? Boolean(snapshot.relics?.[item.relicId])
      : false;
    if (isCompleted && !state.milestones.includes(item.id)) {
      state.ownedDecor[item.id] = Math.max(1, state.ownedDecor[item.id] || 0);
      state.milestones.push(item.id);
    }
  }
  snapshot.stats ||= {};
  Object.assign(snapshot.stats, { aquariumBreeds: state.stats.born || 0, aquariumMutations: state.discoveredGenes.length,
    aquariumRaised: state.stats.raised || 0, aquariumLegends: legends, aquariumVisitors: state.stats.visitors || 0,
    aquariumTier: state.tier, aquariumPrestige: sanctuaryPrestige(snapshot, state) });
}

export function validatePlacements(placements, state) {
  if (!Array.isArray(placements) || placements.length > sanctuaryTier(state).decorLimit) throw new Error('This aquarium needs more decoration space.');
  const seen = new Set(), counts = {};
  return placements.map(item => {
    if (!item || !/^[\w-]{1,100}$/.test(item.id || '') || seen.has(item.id) || !own(SANCTUARY_DECOR, item.catalogId)) throw new Error('Choose a valid decoration.');
    seen.add(item.id); counts[item.catalogId] = (counts[item.catalogId] || 0) + 1;
    if (counts[item.catalogId] > (state.ownedDecor[item.catalogId] || 0)) throw new Error('You do not own enough copies of that decoration.');
    if (![item.x, item.y, item.scale].every(Number.isFinite) || item.x < .02 || item.x > .98 || item.y < .12 || item.y > .97 || item.scale < .4 || item.scale > 2.5 || !Number.isInteger(item.layer) || item.layer < 0 || item.layer > 3) throw new Error('Place decorations inside the aquarium.');
    return { id: item.id, catalogId: item.catalogId, x: item.x, y: item.y, scale: item.scale, flip: !!item.flip, layer: item.layer };
  });
}

export function validateResidentAnchors(anchors,snapshot,state){
 if(!anchors||typeof anchors!=='object'||Array.isArray(anchors)||Object.keys(anchors).length>50)throw new Error('Choose valid resident positions.');
 const owned=new Set(sanctuaryResidents(snapshot,state).map(item=>String(item.instanceId)));
 return Object.fromEntries(Object.entries(anchors).map(([id,p])=>{if(!owned.has(id))throw new Error('These positions must belong to residents of this aquarium.');if(!p||![p.x,p.y].every(Number.isFinite)||p.x<.04||p.x>.96||p.y<.16||p.y>.94)throw new Error('Place residents inside the aquarium.');return[id,{x:p.x,y:p.y}];}));
}

function spend(snapshot, currency, amount) {
  const field = currency === 'gems' ? 'gems' : 'coins';
  if (!Number.isFinite(snapshot[field]) || snapshot[field] < amount) throw Object.assign(new Error(`You need ${amount.toLocaleString()} ${currency === 'gems' ? 'Gems' : 'gold'}.`), currency === 'gems' ? { reason:'insufficient-gems', cost:amount, balance:Math.max(0,snapshot[field]||0), needed:Math.max(0,amount-(snapshot[field]||0)) } : {});
  snapshot[field] -= amount;
}

export function applySanctuaryAction(snapshot, state, input, now, options = {}) {
  const op = input?.op;
  if (op === 'get' || op === 'advance') return { changed: false };
  if (op === 'music') {
    const track=own(SANCTUARY_MUSIC,input.catalogId)?SANCTUARY_MUSIC[input.catalogId]:null;if(!track)throw new Error('Choose music from the aquarium collection.');state.ownedMusic ||= ['quiet_current'];if(!state.ownedMusic.includes(track.id)){spend(snapshot,'gems',track.price);state.ownedMusic.push(track.id);}state.musicId=track.id;
  } else if (op === 'buy' || op === 'background') {
    const catalog = op === 'buy' ? SANCTUARY_DECOR : SANCTUARY_BACKGROUNDS;
    const item = own(catalog, input.catalogId) ? catalog[input.catalogId] : null;
    if (!item) throw new Error('Choose an item from the aquarium shop.');
    if (item.currency === 'earned' && !(op==='background'&&state.ownedBackgrounds.includes(item.id))) throw new Error('This keepsake must be earned through exploration.');
    const owned = op === 'buy' ? state.ownedDecor[item.id] || 0 : state.ownedBackgrounds.includes(item.id);
    if (!owned && !(snapshot.unlockedSeas || [1]).includes(item.realm)) throw new Error(`Chart realm ${item.realm} before buying this collection.`);
    if (op === 'buy' && owned >= AQUARIUM_LIMITS.maxOwnedCopies) throw new Error('Your storage already holds the maximum copies of this decoration.');
    if (op === 'buy' || !owned) spend(snapshot, item.currency, item.price);
    if (op === 'buy') state.ownedDecor[item.id] = owned + 1;
    else { if (!owned) state.ownedBackgrounds.push(item.id); state.backgroundId = item.id; }
  } else if (op === 'layout') {
    const placements=validatePlacements(input.placements,state),anchors=input.anchors===undefined?state.anchors:validateResidentAnchors(input.anchors,snapshot,state);state.placements=placements;state.anchors=anchors;
  } else if (op === 'legacyStyle') {
    if(!own(LEGACY_COMFORT,input.key)||!LEGACY_COMFORT[input.key].includes(input.value)||!state.legacyStyles?.includes(`${input.key}:${input.value}`)) throw new Error('You do not own that legacy aquarium look.');
    state.comfort[input.key]=input.value;
  } else if (op === 'upgrade') {
    const next = SANCTUARY_TIERS[state.tier + 1];
    if (!next) throw new Error('Your sanctuary is fully expanded.');
    if ((snapshot.level || 0) < next.reqLevel) throw new Error(`This expansion unlocks at Angler Level ${next.reqLevel}.`);
    spend(snapshot, 'gold', next.cost); state.tier = next.tier;
    snapshot.upgrades ||= {}; snapshot.upgrades.personalAquarium = next.tier;
    snapshot.aquarium ||= {}; Object.assign(snapshot.aquarium, { isUnlocked: true, tier: next.tier, maxCapacity: next.capacity });
  } else if (op === 'buyFood') {
    const food = own(SANCTUARY_FOODS, input.foodId) ? SANCTUARY_FOODS[input.foodId] : null;
    if (!food) throw new Error('Choose a fish food.');
    if ((state.food[food.id] || 0) >= 100) throw new Error('There is plenty of this food in storage.');
    spend(snapshot, 'gold', food.cost); state.food[food.id] = (state.food[food.id] || 0) + food.count;
  } else if (op === 'feed') {
    const meals=Array.isArray(input.meals)?input.meals:[{foodId:input.foodId,fishIds:input.fishIds}];
    if(!meals.length||meals.length>12)throw new Error('Scatter up to twelve rations at a time.');
    const residents=sanctuaryResidents(snapshot,state).filter(isResidentFish),costs={},prepared=meals.map(meal=>{
      const food=own(SANCTUARY_FOODS,meal.foodId)?SANCTUARY_FOODS[meal.foodId]:null;
      if(!food)throw new Error('Choose food from the pantry.');costs[food.id]=(costs[food.id]||0)+1;
      const ids=new Set((Array.isArray(meal.fishIds)?meal.fishIds:[]).slice(0,6).map(String)),targets=residents.filter(item=>ids.has(String(item.instanceId)));
      if(!targets.length)throw new Error('Choose fish inside this aquarium to feed.');return{food,targets};
    });
    for(const[id,count]of Object.entries(costs))if((state.food[id]||0)<count)throw new Error('Buy more food from the pantry.');
    const fed=new Set();for(const{food,targets}of prepared){state.food[food.id]--;for(const item of targets){const fid=safeId(item.instanceId);if(!fid)continue;const care=Object.hasOwn(state.fish,fid)?state.fish[fid]:(state.fish[fid]=freshCare(item,now)),preferred=preferredFood(item,care,now)===food.id?1.2:1;care.hunger=clamp(care.hunger+food.nutrition*preferred,0,1);care.happiness=clamp(care.happiness+food.happiness*preferred,.2,1);care.lastFedAt=now;care.lastFood=food.id;if(food.growthBoost&&!care.matured)care.growthBonus=Math.min(breedingRules(item).growthHours*HOUR*.3,care.growthBonus+breedingRules(item).growthHours*HOUR*food.growthBoost);fed.add(fid);}}
    state.lastFeedActionAt=now;return{changed:true,servings:meals.length,fed:[...fed]};
  } else if (op === 'assign') {
    const targetId = safeId(input.instanceId);
    const item = targetId ? (snapshot.inventory || []).find(item => String(item.instanceId) === targetId) : null;
    if (!item || item.isCrate || item.isBottle) throw new Error('Choose a fish or artifact from your tackle box.');
    if (sanctuaryResidents(snapshot, state).length + state.nests.length >= sanctuaryTier(state).capacity) throw new Error('Your sanctuary is full, including reserved nursery places.');
      const anchor = input.position ? validateResidentAnchors({[targetId]:input.position}, {...snapshot, aquarium:{...snapshot.aquarium, slottedItemIds:[...(snapshot.aquarium?.slottedItemIds||[]),item.instanceId]}}, state) : null;
    snapshot.aquarium ||= {}; snapshot.aquarium.slottedItemIds ||= [];
    if (!snapshot.aquarium.slottedItemIds.includes(item.instanceId)) snapshot.aquarium.slottedItemIds.push(item.instanceId);
    synchronizeResidents(snapshot, state, now);
      if(anchor)state.anchors={...state.anchors,...anchor};
  } else if (op === 'remove') {
    const bornIndex = state.offspring.findIndex(item => String(item.instanceId) === input.instanceId);
    if (bornIndex >= 0) {
      if ((snapshot.inventory || []).length >= (options.inventoryCapacity || 15)) throw new Error('Free a tackle-box slot before moving this fish.');
      snapshot.inventory.push(state.offspring.splice(bornIndex, 1)[0]);
    } else snapshot.aquarium.slottedItemIds = (snapshot.aquarium.slottedItemIds || []).filter(id => String(id) !== input.instanceId);
  } else if (op === 'rename') {
    const targetId = safeId(input.instanceId);
    if (!targetId || !sanctuaryResidents(snapshot, state).some(item => String(item.instanceId) === targetId) || !Object.hasOwn(state.fish, targetId)) throw new Error('Choose a fish living in this aquarium.');
    state.fish[targetId].nickname = cleanName(input.name);
  } else if (op === 'rehome') {
    const index = state.offspring.findIndex(item => String(item.instanceId) === input.instanceId);
    if (index < 0) throw new Error('Only aquarium-born fish can be rehomed here.');
    const item = state.offspring[index], care = Object.hasOwn(state.fish, item.instanceId) ? state.fish[item.instanceId] : null;
    if (growthFraction(item, care, now) < 1) throw new Error('Let this baby reach adulthood before rehoming.');
    snapshot.coins = (snapshot.coins || 0) + Math.max(2, Math.min(250, Math.floor(speciesInfo(item).baseValue * .005)));
    state.offspring.splice(index, 1); delete state.fish[item.instanceId];
  } else if (op === 'collectTipJar') {
    const jar = ensureTipJar(state, now);
    const cap = tipJarCapacity(state);
    const amount = roundedTipGold(clamp(Math.floor(jar.gold || 0), 0, cap));
    if (amount <= 0) return { changed: false, collectedGold: 0 };
    snapshot.coins = (snapshot.coins || 0) + amount;
    state.stats.collectedGold = (state.stats.collectedGold || 0) + amount;
    jar.totalCollected = (jar.totalCollected || 0) + amount;
    jar.gold -= amount;
    return { changed: true, collectedGold: amount };
  } else if (op === 'collect') {
    retireGoldRewards(state);
    const index = state.rewards.findIndex(item => item.id === input.rewardId);
    if (index < 0) return { changed: false, duplicate: true };
    const reward = state.rewards[index];
    snapshot.gems = (snapshot.gems || 0) + reward.amount;
    state.stats.collectedGems += reward.amount;
    state.rewards.splice(index, 1);
    return { changed: true, collected: reward };
  } else throw new Error('Unknown aquarium action.');
  return { changed: true };
}

export function ownerSanctuaryView(state) {
  const result = structuredClone(state); retireGoldRewards(result); delete result._secret; return result;
}
