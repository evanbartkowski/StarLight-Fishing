import {activeShopEvent} from './ShopEvents.js';
import { COLLECTION_COSMETICS, COLLECTION_BY_ID, COSMETIC_SLOTS, collectionProducts, collectionPrice, collectionGemPrice, showcaseWindow } from './CelestialCollections.js';
import { resolveCompanionAlias } from './EmporiumCompanions.js';
import { MONTHLY_GEM_PASS, monthlyGemPassStatus } from './MonthlyGemPass.js';
// Shared display catalog. Only the server can authorize a checkout or award items.
export const CATALOG_VERSION = 6;
export const DAY = 86400000;
const cosmetic = (id, name, slot, theme, description, colors, extra = {}) => Object.freeze({ id, name, slot, theme, description, colors, ...extra });
export const COSMETICS = Object.freeze(Object.fromEntries([
  cosmetic('moonwake', 'Moonwake Marquetry', 'vessel', 'moon', 'Pearl inlay, a silver crescent prow and a quiet procession of orbiting stars.', ['#bcefff', '#8299dc', '#e9d7a7']),
  cosmetic('orrery', 'The Wandering Orrery', 'hook', 'sun', 'A gilded hook suspended inside a turning, miniature celestial instrument.', ['#f8d989', '#e7a664', '#fff0ca']),
  cosmetic('astral-court', 'Astral Court', 'companion', 'violet', 'Pearlescent violet crew coats, an orbiting pearl crown and drifting stardust. Crowns also adorn your lifelong companion.', ['#dfbfff', '#aa85e9', '#fff0c8']),
  cosmetic('starfall', 'Falling Constellations', 'fishing', 'violet', 'A constellation of violet and silver embers follows your deployed hook.', ['#d1b5ff', '#99dcea', '#fff2d0']),
  cosmetic('sovereign', 'Sunken Sovereign', 'vessel', 'sun', 'Midnight enamel, flowing gold filigree and a radiant sun medallion.', ['#ffd984', '#d48a4f', '#f6e6b5']),
  cosmetic('seraph', 'Seraph of the Deep', 'hook', 'moon', 'An opaline crescent hook cradled by two delicate, animated fins.', ['#b9f3ed', '#8aaedb', '#fff5dc']),
  cosmetic('aurora', 'Aurora Silk', 'vessel', 'aurora', 'Teal silk light glides over a hull traced with the northern constellations.', ['#91f2d6', '#a09be9', '#e7e3b5']),
  cosmetic('frost-court', 'Winter Halo', 'companion', 'ice', 'Glacial-blue crew coats, an icy star diadem and softly orbiting snow pearls. The diadem fits your lifelong companion too.', ['#c2efff', '#8caeea', '#f0f7ff']),
  cosmetic('solstice', 'Solstice Lanterns', 'fishing', 'ice', 'Tiny golden lantern lights sail through a trail of shimmering frost.', ['#c5edff', '#ead098', '#f2f5ff']),
  cosmetic('lotus', 'Lotus Tide', 'vessel', 'rose', 'Rose enamel, flowering gold vines and petals that drift above the gunwale.', ['#f4bfd5', '#c892c3', '#f6dfa5']),
  cosmetic('eclipse', 'Eclipse Reliquary', 'hook', 'ember', 'A dark solar ring, warm ember arcs and a finely etched copper hook.', ['#f6bc82', '#bd85cc', '#ffe7c0']),
  cosmetic('coral-court', 'Pearl Masquerade', 'companion', 'rose', 'Sea-glass crew coats, a coral tiara, pink pearls and warm golden light. The tiara also fits your lifelong companion.', ['#ffc5d5', '#7de0d2', '#ffeab5']),
  cosmetic('derby-sovereign', 'Sovereign of Seven Tides', 'title', 'sun', 'Weekly Derby exclusive title awarded to podium champions.', ['#fef08a', '#31215e', '#fde047'], { derbyOnly: true, rarity: 'mythic', motif: 'crown' }),
  cosmetic('derby-champion', 'Starlight Derby Champion', 'title', 'aurora', 'Weekly Derby exclusive title honoring top-tier tournament captains.', ['#a7f3d0', '#163858', '#fde68a'], { derbyOnly: true, rarity: 'legendary', motif: 'stars' }),
  cosmetic('derby-tidebreaker', 'Tidebreaker Victor', 'title', 'moon', 'Weekly Derby exclusive title earned by finishing in the weekly Top 3.', ['#bae6fd', '#1d3257', '#e9d7a7'], { derbyOnly: true, rarity: 'epic', motif: 'wave' }),
...COLLECTION_COSMETICS,
].map(c => {
  const collection=c.collectionId?COLLECTION_BY_ID[c.collectionId]:Object.values(COLLECTION_BY_ID).find(set=>Object.values(set.pieces).includes(c.id));
  return [c.id,Object.freeze(collection?{...c,collectionId:collection.id,motif:collection.motif}:c)];
})));
const bundle = (id, name, amount, gems, goldUnits, cosmetics, description, unlock = {}) => Object.freeze({ id, name, amount, gems, goldUnits, cosmetics, description, ...unlock });
export const PRODUCTS = Object.freeze([
  bundle('pocket', 'Pocket of Gems', 199, 10, 0, [], 'A little starlight for something you love.'),
  bundle('chest', 'Gem Chest', 499, 35, 0, [], 'A chest of possibilities, yours to choose.'),
  bundle('vault', 'Captain’s Gem Vault', 999, 100, 0, [], 'A constellation of gems for your collection.'),
  bundle('armory', 'Ocean of Starlight', 1999, 250, 0, [], 'Our largest gem pack. No random rewards.'),
  bundle('starter', 'First Light · Starter', 499, 25, .35, ['moonwake'], 'Every great voyage begins beneath a single star.'),
  bundle('advanced', 'Astral Navigator · Advanced', 999, 60, .55, ['orrery', 'starfall'], 'Chart your own path through an ocean of stars.', { level: 15, realm: 3 }),
  bundle('master', 'Master Voyager', 1999, 140, .8, ['sovereign', 'astral-court'], 'For the captain whose wake has become a legend.', { level: 35, realm: 4 }),
  bundle('celestial', 'Celestial Sovereign', 2499, 200, 1, ['aurora', 'seraph', 'starfall'], 'Wear the light that sleeps between the worlds.', { level: 50, realm: 6 }),
  bundle('winter', 'Winter of the Wandering Stars', 1249, 60, .45, ['frost-court', 'solstice'], 'Lanterns for the longest night. A little warmth for the sea.'),
  bundle('spring', 'The Lotus Awakens', 1249, 60, .45, ['lotus', 'coral-court'], 'The tide carries blossoms where no garden has ever grown.'),
  bundle('eclipse', 'The Midnight Masquerade', 1249, 60, .45, ['eclipse', 'astral-court'], 'An ember in the dark, a story beneath the mask.'),
  ...collectionProducts(),
  bundle('anniversary', 'Another Year Beneath the Stars', 999, 70, .45, ['coral-court', 'starfall'], 'The ocean remembers the day you first set sail.'),
]);
export function progression(state = {}) {
  const level = Number.isFinite(state.level) ? Math.min(100, Math.max(0, Math.floor(state.level))) : 0;
  const realm = Math.max(1, ...(Array.isArray(state.unlockedSeas) ? state.unlockedSeas.filter(n => Number.isInteger(n) && n >= 1 && n <= 7) : []));
  return { level, realm };
}
export function scaledGold(units, state) {
  const { level, realm } = progression(state);
  return Math.round(Math.min(500000, (180 + 22 * level ** 2) * (1 + .12 * (realm - 1))) * units / 10) * 10;
}
export function shopOffers(state = {}, now = Date.now(), { owned = [], createdAt = null, cosmetics = [], gemPass = null } = {}) {
  owned = Array.isArray(owned) ? owned.map(resolveCompanionAlias) : [];
  cosmetics = Array.isArray(cosmetics) ? cosmetics.map(token => token?.startsWith?.('premium:') ? `premium:${resolveCompanionAlias(token.slice(8))}` : token) : [];
  const eventSale=activeShopEvent(now);
  const passStatus = monthlyGemPassStatus(gemPass || {}, now);
  const utc = new Date(now), year = utc.getUTCFullYear(), month = utc.getUTCMonth();
  const cycle = Math.floor(now / (3 * DAY)), rotating = ['winter', 'spring', 'eclipse'];
  const featured = rotating[cycle % rotating.length];
  const season = month === 11 || (month === 0 && utc.getUTCDate() <= 5) ? 'winter'
    : month >= 2 && month <= 3 ? 'spring' : month === 9 ? 'eclipse' : null;
  const seasonEnd = season === 'winter' ? Date.UTC(month === 11 ? year + 1 : year, 0, 6)
    : season === 'spring' ? Date.UTC(year, 4, 1) : Date.UTC(year, 10, 1);
  const born = createdAt ? new Date(createdAt) : null;
  let anniversary = null;
  if (born && Number.isFinite(born.getTime()) && year > born.getUTCFullYear()) {
    const start = Date.UTC(year, born.getUTCMonth(), born.getUTCDate());
    if (now >= start && now < start + 7 * DAY) anniversary = start;
  }
  const p = progression(state);
  const standardOffers = PRODUCTS.filter(product => product.id !== 'anniversary' || anniversary !== null).map(product => {
    if (product.collectionId) {
      const c=COLLECTION_BY_ID[product.collectionId],showcase=showcaseWindow(now),featured=showcase.collections.includes(c.id),active=c.signature?featured:!c.season||c.season===season||featured;
      let returnsAt=null;if(c.signature&&!active){for(let n=1;n<=5;n++){const next=showcaseWindow(showcase.endsAt+(n-1)*2*DAY);if(next.collections.includes(c.id)){returnsAt=next.startsAt;break;}}}
      const piece=!!product.pieceSlot,discount=piece?0:!active?0:c.signature?eventSale.signatureDiscount:c.moments?(c.id===['moonlit-reverie','ember-overture','aurora-depths'][eventSale.momentIndex]?eventSale.momentDiscount:(eventSale.promotional?35:15)):c.season?eventSale.collectionDiscount:featured?20:(c.baseDiscount??15),pricing=collectionPrice(c,cosmetics,discount,product.pieceSlot||null);
      const gemPricing=c.companionCollection&&!piece?collectionGemPrice(c,cosmetics,discount):null;
      const section=piece?'pieces':c.companionCollection?'voyages':c.supporter?'supporter':featured?'showcase':c.season?'collections-season':c.moments?'moments':c.signature?'signature':'realms';
      const originalEnd=featured?showcase.endsAt:c.season===season?seasonEnd:null;const endsAt=c.companionCollection?null:discount?Math.min(originalEnd||Infinity,eventSale.endsAt):originalEnd;
      return {productId:product.id,offerId:endsAt?`${product.id}_${section}_${endsAt}`:product.id,name:product.name,description:product.description,section,collectionId:c.id,pieceSlot:product.pieceSlot||null,signature:!!c.signature,returnsAt,season:c.season||null,amount:pricing.total,regularAmount:pricing.subtotal,gemPrice:gemPricing?gemPricing.gemTotal:null,gemPricing,discount,currency:'usd',endsAt,available:active,eligible:active&&(!c.realm||(Array.isArray(state.unlockedSeas)?state.unlockedSeas:[1]).includes(c.realm)),requirement:!active?'Returns in a future Showcase':c.realm?`Discover ${c.realmName}`:null,owned:owned.includes(product.id)||pricing.total===0,repeatable:false,pricing,rewards:{gems:piece?0:(c.gems||0),gold:piece?0:Math.min(c.goldCap||500000,scaledGold(c.goldUnits||0,state)),cosmetics:pricing.newItems}};
    }
    const pack = !product.cosmetics.length;
    let section = pack ? 'gems' : ['starter', 'advanced', 'master', 'celestial'].includes(product.id) ? 'voyages' : 'atelier';
    let discount = 0, endsAt = null, event = null;
    if (product.id === season) { section = 'season'; discount = 20; endsAt = seasonEnd; event = season; }
    else if (product.id === 'anniversary') { section = 'season'; discount = 20; endsAt = anniversary + 7 * DAY; event = 'anniversary'; }
    else if (product.id === featured) { section = 'tides'; discount = 10; endsAt = (cycle + 1) * 3 * DAY; }
    // A season must never hide the rotating shelf entirely.
    else if (featured === season && product.id === rotating[(cycle + 1) % 3]) { section = 'tides'; discount = 10; endsAt = (cycle + 1) * 3 * DAY; }
    if(eventSale.promotional){discount=pack?eventSale.gemDiscount:Math.max(discount,product.id==='winter'?45:20);endsAt=Math.min(endsAt||Infinity,eventSale.endsAt);}
    const ownership=new Set(cosmetics),included=product.cosmetics.filter(id=>ownership.has(`premium:${id}`));
    const ownedCredit=product.cosmetics.length?Math.round(product.amount*.5*included.length/product.cosmetics.length):0;
    const subtotal=product.amount-ownedCredit;
    const offerId = endsAt ? `${product.id}_${section}_${endsAt}` : product.id;
    const eligible = !product.level || p.level >= product.level || p.realm >= product.realm;
    return { productId: product.id, offerId, name: product.name, description: product.description, section, season: event,
      amount: Math.round(subtotal * (100 - discount) / 100), regularAmount: subtotal,
      pricing:{listSubtotal:product.amount,ownedCredit,subtotal,discountPercent:discount,discountAmount:subtotal-Math.round(subtotal*(100-discount)/100),total:Math.round(subtotal*(100-discount)/100),ownedItems:included,newItems:product.cosmetics.filter(id=>!ownership.has(`premium:${id}`))}, discount, currency: 'usd', endsAt,
      eligible, requirement: product.level ? `Level ${product.level} or realm ${product.realm}` : null,
      owned: !pack && owned.includes(product.id), repeatable: pack,
      rewards: { gems: product.gems, gold: scaledGold(product.goldUnits, state), cosmetics: product.cosmetics.filter(id=>!ownership.has(`premium:${id}`)) } };
  });
  const passOffer = {
    productId: MONTHLY_GEM_PASS.id,
    offerId: MONTHLY_GEM_PASS.id,
    name: MONTHLY_GEM_PASS.name,
    shortName: MONTHLY_GEM_PASS.shortName,
    description: MONTHLY_GEM_PASS.description,
    terms: MONTHLY_GEM_PASS.terms,
    section: 'gems',
    isMonthlyPass: true,
    amount: MONTHLY_GEM_PASS.amount,
    regularAmount: MONTHLY_GEM_PASS.amount,
    discount: 0,
    currency: 'usd',
    endsAt: null,
    available: true,
    eligible: passStatus.canRenew,
    requirement: passStatus.canRenew ? null : `Pass stacked to maximum ${MONTHLY_GEM_PASS.maxStackDays} days`,
    owned: false,
    repeatable: true,
    passDetails: {
      durationDays: MONTHLY_GEM_PASS.durationDays,
      instantGems: MONTHLY_GEM_PASS.instantGems,
      dailyGems: MONTHLY_GEM_PASS.dailyGems,
      totalGems: MONTHLY_GEM_PASS.totalGems,
      directEquivalentGems: MONTHLY_GEM_PASS.directEquivalentGems,
    },
    pricing: {
      listSubtotal: MONTHLY_GEM_PASS.amount,
      ownedCredit: 0,
      subtotal: MONTHLY_GEM_PASS.amount,
      discountPercent: 0,
      discountAmount: 0,
      total: MONTHLY_GEM_PASS.amount,
      ownedItems: [],
      newItems: [],
    },
    rewards: { gems: MONTHLY_GEM_PASS.instantGems, gold: 0, cosmetics: [] },
  };
  return [passOffer, ...standardOffers];
}
export function normalizePremium(state) {
  state.ownedPremiumCosmetics = [...new Set((Array.isArray(state.ownedPremiumCosmetics) ? state.ownedPremiumCosmetics : []).map(resolveCompanionAlias).filter(id => Object.hasOwn(COSMETICS, id)))];
  state.premiumLoadout = Object.fromEntries(COSMETIC_SLOTS.map(slot => {
    const id = resolveCompanionAlias(state.premiumLoadout?.[slot]);
    return [slot, state.ownedPremiumCosmetics.includes(id) && COSMETICS[id]?.slot === slot ? id : null];
  }));
  return state;
}
export function publicPremiumAppearance(state={},tokens=[]){
  const owned=new Set(tokens);
  const appearance=Object.fromEntries(['title','profile','aquarium'].flatMap(slot=>{
    const id=state.premiumLoadout?.[slot];
    return Object.hasOwn(COSMETICS,id)&&COSMETICS[id].slot===slot&&owned.has(`premium:${id}`)?[[slot,id]]:[];
  }));
  if(['starlight','silver','aurora','none'].includes(state.profileCustomization?.border))appearance.borderStyle=state.profileCustomization.border;
  return appearance;
}
