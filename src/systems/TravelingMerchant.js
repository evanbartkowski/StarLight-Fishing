import {merchantPrice} from '../data/MerchantPrices.js';
// TravelingMerchant.js — Rare roaming sea merchant with realm-themed ships and rotating exotic wares
import {
  ANGLER_OPTIONS,
  BOAT_SKIN_OPTIONS,
  BOAT_TRINKETS,
  EXOTIC_BOAT_HULLS,
  MERCHANT_EXCLUSIVE_HATS,
  MERCHANT_HAT_COSTS,
  ROD_SKINS,
} from '../data/CustomizationData.js';
import { FISH_SPECIES } from '../data/FishData.js';
import { Fish } from '../entities/Fish.js';
import { isSalvageSpecies } from '../data/RealmContent.js';

export const MERCHANT_SHIP_THEMES = {
  1: {
    name: 'Coral Bazaar Caravel',
    merchantTitle: 'Captain Marco, Coral Bazaar',
    quote: '"Fresh reef curiosities, fine captain hats, and hull blueprints—all yours for fair coin!"',
    hull: '#9a3412',
    trim: '#fbbf24',
    sail: '#fef3c7',
    accent: '#fb7185',
    glow: '#fde047',
  },
  2: {
    name: 'Sporelight Explorer Barge',
    merchantTitle: 'Captain Marco, Trench Trader',
    quote: '"Careful with the lantern-caps—I dredged these hull plans straight from the bioluminescent depths!"',
    hull: '#0f2f38',
    trim: '#22d3ee',
    sail: '#a7f3d0',
    accent: '#a3e635',
    glow: '#34d399',
  },
  3: {
    name: 'Starweaver Astral Brig',
    merchantTitle: 'Captain Marco, Starlight Quartermaster',
    quote: '"Stardust clings to the rigging tonight. Care for a hat or an astral coat of lacquer?"',
    hull: '#1e1b4b',
    trim: '#c7d2fe',
    sail: '#e0e7ff',
    accent: '#a855f7',
    glow: '#38bdf8',
  },
  4: {
    name: 'Marble Amphora Trireme',
    merchantTitle: 'Captain Marco, Sovereign Salvager',
    quote: '"Genuine sunken-palace finishes and seaworthy vessels built to sail any tier of the fleet!"',
    hull: '#f1f5f9',
    trim: '#d97706',
    sail: '#10b981',
    accent: '#facc15',
    glow: '#fbbf24',
  },
  5: {
    name: 'Zephyr Sky-Galleon',
    merchantTitle: 'Captain Marco, Cloudburst Merchant',
    quote: '"High-altitude silks keep the hull light. Browse my sky-borne curios before the wind shifts!"',
    hull: '#581c87',
    trim: '#f5d0fe',
    sail: '#f8fafc',
    accent: '#7dd3fc',
    glow: '#f0abfc',
  },
  6: {
    name: 'Basalt Forge Ironclad',
    merchantTitle: 'Captain Marco, Caldera Forgemaster',
    quote: '"Tempered bronze and obsidian armor! Even a starter dinghy can fly these legendary hulls."',
    hull: '#1c1917',
    trim: '#f97316',
    sail: '#44403c',
    accent: '#fde047',
    glow: '#ea580c',
  },
  7: {
    name: 'Chrono-Rift Dimensional Ark',
    merchantTitle: 'Captain Marco, Paradox Peddler',
    quote: '"Out of time, right on schedule. Step aboard before the chronal tide pulls me elsewhere!"',
    hull: '#1e1b4b',
    trim: '#22d3ee',
    sail: '#581c87',
    accent: '#f43f5e',
    glow: '#c084fc',
  },
};

export function getMerchantShipTheme(seaId = 1) {
  return MERCHANT_SHIP_THEMES[seaId] || MERCHANT_SHIP_THEMES[1];
}

function pickFrom(list, count = 1, rng = Math.random) {
  const pool = [...list];
  const out = [];
  while (pool.length && out.length < count) {
    const idx = Math.floor(rng() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

export function getMerchantLevelMultiplier(level = 1) {
  const lvl = Math.max(1, Number(level) || 1);
  return Math.max(0.45, Math.min(1.6, 0.4 + lvl * 0.06));
}

export function scaleMerchantCoinPrice(basePrice, level = 1) {
  if (!Number.isFinite(basePrice) || basePrice <= 0) return 0;
  return Math.max(75, Math.round(basePrice * getMerchantLevelMultiplier(level)));
}

export function generateMerchantStock(seaId = 1, save = null, rng = Math.random) {
  const offers = [];
  const playerLevel = Math.max(1, Number(save?.data?.level) || 1);

  // 1. Special Boat Hull matched to angler progression bracket (usable at ANY ship upgrade level!)
  const hullPool = Object.values(EXOTIC_BOAT_HULLS).filter(h => h.id !== 'standard');
  const unownedHulls = hullPool.filter(h => !save?.hasBoatHull?.(h.id));
  const hullBase = unownedHulls.length ? unownedHulls : hullPool;
  const maxHullCostForLevel = playerLevel <= 5 ? 50000 : playerLevel <= 11 ? 90000 : Infinity;
  const leveledHulls = hullBase.filter(h => (h.cost || 0) <= maxHullCostForLevel);
  const pickedHull = pickFrom(leveledHulls.length ? leveledHulls : hullBase, 1, rng)[0];
  if (pickedHull) {
    offers.push({
      offerId: `hull:${pickedHull.id}`,
      type: 'hull',
      itemId: pickedHull.id,
      title: pickedHull.label,
      subtitle: `Special Boat Hull · Lv.${playerLevel} Rate`,
      desc: pickedHull.desc,
      price: scaleMerchantCoinPrice(pickedHull.cost, playerLevel),
      soldOut: Boolean(save?.hasBoatHull?.(pickedHull.id)),
    });
  }

  // 2. One rotating merchant hat, priced in Gems like wardrobe styles.
  const hatChoices = ANGLER_OPTIONS.hat.choices
    .filter(([val]) => MERCHANT_EXCLUSIVE_HATS.has(val))
    .map(([val, label]) => ({ id: val, label, cost: MERCHANT_HAT_COSTS[val] || 5000 }));
  const unownedHats = hatChoices.filter(h => !save?.isAppearanceUnlocked?.('hat', h.id));
  const pickedHats = pickFrom(unownedHats.length ? unownedHats : hatChoices, Math.min(1, hatChoices.length), rng);
  for (const h of pickedHats) {
    offers.push({
      offerId: `hat:${h.id}`,
      type: 'hat',
      itemId: h.id,
      title: h.label,
      subtitle: 'Exclusive Angler Hat',
      desc: `Unlocks "${h.label}" permanently for your angler wardrobe.`,
      price: h.cost,
      soldOut: Boolean(save?.isAppearanceUnlocked?.('hat', h.id)),
    });
  }

  // 3. Deck trinket; canonical Gem costs survive the merchant route, coin trinkets scale with level.
  const trinketPool = Object.values(BOAT_TRINKETS).filter(t => t.id !== 'none' && !t.prestige);
  const unownedTrinkets = trinketPool.filter(t => !save?.hasBoatTrinket?.(t.id));
  const trinketBase = unownedTrinkets.length ? unownedTrinkets : trinketPool;
  const maxCoinTrinket = playerLevel <= 6 ? 15000 : Infinity;
  const leveledTrinkets = trinketBase.filter(t => t.cost > 0 || (t.coinCost || 0) <= maxCoinTrinket);
  const pickedTrinket = pickFrom(leveledTrinkets.length ? leveledTrinkets : trinketBase, 1, rng)[0];
  if (pickedTrinket) {
    offers.push({
      offerId: `trinket:${pickedTrinket.id}`,
      type: 'trinket',
      itemId: pickedTrinket.id,
      title: pickedTrinket.label,
      subtitle: pickedTrinket.merchantOnly ? 'Merchant Exclusive Trinket' : 'Deck Trinket',
      desc: pickedTrinket.desc,
      price: pickedTrinket.cost > 0 ? pickedTrinket.cost : scaleMerchantCoinPrice(pickedTrinket.coinCost || 8500, playerLevel),
      soldOut: Boolean(save?.hasBoatTrinket?.(pickedTrinket.id)),
    });
  }

  if(playerLevel>=25){
    const collection=Object.values(BOAT_TRINKETS).filter(t=>t.prestige);
    const remaining=collection.filter(t=>!save?.hasBoatTrinket?.(t.id));
    const [t]=pickFrom(remaining,1,rng);
    if(t)offers.push({offerId:'trinket:'+t.id,type:'trinket',itemId:t.id,title:t.label,
      subtitle:'Masterwork deck ornament',desc:t.desc,soldOut:false});
  }

  // 4. Ship finish, with coin-only merchant exclusives scaled by level and existing Gem styles.
  const skinPool = Object.values(BOAT_SKIN_OPTIONS).filter(s => s.id !== 'default' && !s.derbyOnly && !s.caveUnlocked);
  const unownedSkins = skinPool.filter(s => !save?.hasBoatSkin?.(s.id));
  const skinBase = unownedSkins.length ? unownedSkins : skinPool;
  const maxCoinSkin = playerLevel <= 6 ? 28000 : Infinity;
  const leveledSkins = skinBase.filter(s => s.cost > 0 || (s.coinCost || 0) <= maxCoinSkin);
  const pickedSkin = pickFrom(leveledSkins.length ? leveledSkins : skinBase, 1, rng)[0];
  if (pickedSkin) {
    offers.push({
      offerId: `skin:${pickedSkin.id}`,
      type: 'skin',
      itemId: pickedSkin.id,
      title: pickedSkin.label,
      subtitle: pickedSkin.merchantOnly ? 'Merchant Exclusive Finish' : 'Ship Finish',
      desc: pickedSkin.desc,
      price: pickedSkin.cost > 0 ? pickedSkin.cost : scaleMerchantCoinPrice(pickedSkin.coinCost || 14000, playerLevel),
      soldOut: Boolean(save?.hasBoatSkin?.(pickedSkin.id)),
    });
  }

  // 4.5 Fishing Rod Skin (merchant exclusive cosmetic blank & reel, coin options filtered/scaled by level)
  const rodPool = Object.values(ROD_SKINS).filter(r => r.id !== 'classic' && !r.derbyOnly && !r.caveUnlocked);
  const unownedRods = rodPool.filter(r => !save?.hasRodSkin?.(r.id));
  const rodBase = unownedRods.length ? unownedRods : rodPool;
  const maxRodCoin = playerLevel <= 5 ? 10000 : playerLevel <= 10 ? 22000 : Infinity;
  const leveledRods = rodBase.filter(r => (r.coinCost || 0) <= maxRodCoin);
  const pickedRod = pickFrom(leveledRods.length ? leveledRods : rodBase, 1, rng)[0];
  if (pickedRod) {
    offers.push({
      offerId: `rod:${pickedRod.id}`,
      type: 'rod',
      itemId: pickedRod.id,
      title: pickedRod.label,
      subtitle: 'Exclusive Fishing Rod Skin',
      desc: pickedRod.desc,
      price: scaleMerchantCoinPrice(pickedRod.coinCost || 8000, playerLevel),
      soldOut: Boolean(save?.hasRodSkin?.(pickedRod.id)),
    });
  }

  // 5. One native specimen matched in rarity tier & price to the angler's level.
  const allowedRarities = playerLevel <= 3
    ? ['common', 'uncommon']
    : playerLevel <= 7
      ? ['uncommon', 'rare']
      : playerLevel <= 12
        ? ['uncommon', 'rare', 'epic']
        : ['uncommon', 'rare', 'epic', 'legendary'];
  const realmFishBase = FISH_SPECIES.filter(f =>
    f.zone === seaId &&
    !isSalvageSpecies(f) &&
    !f.secretEncounter && !f.caveExclusive &&
    !f.isLeviathan
  );
  const leveledFish = realmFishBase.filter(f => allowedRarities.includes(f.rarity));
  const realmFish = leveledFish.length ? leveledFish : realmFishBase.filter(f => ['uncommon', 'rare', 'epic', 'legendary'].includes(f.rarity));
  const uncaughtFish = realmFish.filter(f => !save?.data?.journal?.[f.id]);
  const fishCandidates = uncaughtFish.length >= 2 ? uncaughtFish : realmFish;
  const pickedFish = pickFrom(fishCandidates, 1, rng);
  for (const sp of pickedFish) {
    const mult = sp.rarity === 'legendary' ? 24 : sp.rarity === 'epic' ? 14 : sp.rarity === 'rare' ? 10 : sp.rarity === 'uncommon' ? 7 : 5;
    const baseFishPrice = Math.max(90, Math.round((sp.baseValue || 20) * mult));
    const price = scaleMerchantCoinPrice(baseFishPrice, playerLevel);
    offers.push({
      offerId: `fish:${sp.id}:${Math.floor(rng() * 100000)}`,
      type: 'fish',
      itemId: sp.id,
      species: sp,
      title: sp.name,
      subtitle: `${(sp.rarity || 'rare').toUpperCase()} Catch Specimen`,
      desc: sp.lore || `A prized specimen sourced from Sea ${seaId}.`,
      price,
      soldOut: false,
    });
  }

  return offers.map((offer) => {
    if (offer.type === 'fish') return { ...offer, currency: 'coins' };
    const canonical = merchantPrice(offer.type, offer.itemId);
    if (!canonical || canonical.currency === 'gems') return { ...offer, ...canonical };
    return {
      ...offer,
      currency: 'coins',
      price: canonical.price > 0 ? scaleMerchantCoinPrice(canonical.price, playerLevel) : 0,
    };
  });
}

export function purchaseMerchantOffer(offer, save, worldTime = 600) {
  if (!offer || !save) return { success: false, reason: 'Merchant unavailable.' };
  if (offer.soldOut) return { success: false, reason: 'Already sold out!' };

  if (offer.type === 'hull') {
    const res = save.purchaseBoatHull(offer.itemId, { fromMerchant: true, coinPrice: offer.price });
    if (res.success) {
      offer.soldOut = true;
      return { success: true, message: `⛵ Purchased & equipped hull: ${offer.title}!` };
    }
    return res;
  }

  if (offer.type === 'hat') {
    const res = save.purchaseMerchantHat(offer.itemId);
    if (res.success) {
      offer.soldOut = true;
      return { success: true, message: `👒 Unlocked & put on "${offer.title}"!` };
    }
    return res;
  }

  if (offer.type === 'trinket') {
    const res = save.purchaseMerchantTrinket(offer.itemId, offer.price);
    if (res.success) {
      offer.soldOut = true;
      return { success: true, message: `🧭 Mounted "${offer.title}" on your deck!` };
    }
    return res;
  }

  if (offer.type === 'skin') {
    const res = save.purchaseMerchantSkin(offer.itemId, offer.price);
    if (res.success) {
      offer.soldOut = true;
      return { success: true, message: `✨ Applied "${offer.title}" ship finish!` };
    }
    return res;
  }

  if (offer.type === 'rod') {
    const res = save.purchaseMerchantRodSkin(offer.itemId, offer.price);
    if (res.success) {
      offer.soldOut = true;
      return { success: true, message: `🎣 Equipped rod skin: ${offer.title}!` };
    }
    return res;
  }

  if (offer.type === 'fish') {
    const sp = offer.species || FISH_SPECIES.find(s => s.id === offer.itemId);
    if (!sp) return { success: false, reason: 'Specimen no longer available.' };
    if (save.isInventoryFull?.()) {
      return { success: false, reason: 'Inventory full! Sell or store a catch to make room.' };
    }
    if (!save.spendCoins(offer.price)) {
      return { success: false, reason: `Need $${offer.price.toLocaleString()} coins for ${sp.name}.` };
    }
    const fish = new Fish(sp, 0, 0, { shinyChance: 0.04 });
    fish.caughtTimeOfDay = worldTime;
    save.recordCatchItem?.(fish);
    save.addItemToInventory?.(fish);
    save.save?.();
    offer.soldOut = true;
    return { success: true, message: `🐟 Purchased ${sp.name} (${fish.size} cm) & added to inventory!`, fish };
  }

  return { success: false, reason: 'Unknown merchant item.' };
}

export function renderTravelingMerchantShip(ctx, state, worldWidth, surfaceY, cameraY = 0, worldHeight = 900, waveTimer = 0) {
  if (!state?.active) return;
  const seaId = state.seaId || 1;
  const theme = getMerchantShipTheme(seaId);
  const drawY = (surfaceY - cameraY) + 2;
  if (drawY < -140 || drawY > worldHeight + 140) return;

  const w = Number.isFinite(worldWidth) && worldWidth > 200 ? worldWidth : 1200;
  const margin = Math.max(92, Math.min(138, w * 0.13));
  const mx = state.corner === 'left' ? margin : Math.max(240, w - margin);
  state.x = mx;

  const t = waveTimer || 0;
  const bob = Math.sin(t * 1.55 + 0.7) * 2.4;
  const tilt = Math.sin(t * 1.15) * 0.028;
  const alpha = Math.max(0, Math.min(1, Number.isFinite(state.alpha) ? state.alpha : 1));
  if (alpha <= 0.01) return;

  ctx.save();
  try {
    ctx.globalAlpha *= alpha;
    ctx.translate(mx, drawY + bob);
    ctx.rotate(tilt);

    // Subtle shimmering ripple beneath merchant vessel
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.52)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 6, 56 + Math.sin(t * 2.1) * 2, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Realm-specific ship architecture
    if (seaId === 5) {
      // Realm 5: Zephyr Sky-Galleon floating cradles + silk cloud balloon above sail
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-26, -12); ctx.lineTo(-14, -68);
      ctx.moveTo(26, -12); ctx.lineTo(14, -68);
      ctx.stroke();
      ctx.fillStyle = theme.sail;
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -80, 26, 15, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = theme.accent;
      ctx.beginPath(); ctx.ellipse(-10, -78, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(10, -78, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
    } else if (seaId === 7) {
      // Realm 7: Orbiting golden Chrono-Rift astrolabe rings behind ark
      ctx.save();
      ctx.translate(0, -34);
      ctx.rotate(t * 0.45);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 14, 0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-t * 0.9);
      ctx.strokeStyle = '#22d3ee';
      ctx.beginPath();
      ctx.ellipse(0, 0, 36, 12, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Main Merchant Vessel Hull
    ctx.fillStyle = theme.hull;
    ctx.strokeStyle = theme.trim;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (seaId === 4) {
      // Trireme hull with forward bronze ram
      ctx.moveTo(-48, -12); ctx.lineTo(-40, 12); ctx.lineTo(44, 12);
      ctx.lineTo(56, 2); ctx.lineTo(46, -12);
    } else if (seaId === 6) {
      // Basalt Ironclad prow
      ctx.moveTo(-48, -14); ctx.lineTo(-42, 13); ctx.lineTo(40, 13);
      ctx.lineTo(54, -2); ctx.lineTo(44, -14);
    } else {
      ctx.moveTo(-50, -14);
      ctx.quadraticCurveTo(-40, 15, 0, 16);
      ctx.quadraticCurveTo(40, 15, 50, -14);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Waterline accent band
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-44, -2);
    ctx.quadraticCurveTo(0, 8, 44, -2);
    ctx.stroke();

    // Realm-distinct cargo deck structures & sails
    const billow = Math.sin(t * 1.4) * 7;
    if (seaId === 6) {
      // Boiler smokestack & glowing furnace grate
      ctx.fillStyle = '#44403c';
      ctx.fillRect(-32, -50, 10, 36);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-34, -53, 14, 4);
      for (let p = 0; p < 3; p++) {
        const cyc = (t * 0.7 + p * 0.33) % 1;
        ctx.fillStyle = `rgba(254, 215, 170, ${(1 - cyc) * 0.5})`;
        ctx.beginPath();
        ctx.arc(-27 - cyc * 14, -56 - cyc * 20, 4 + cyc * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (seaId === 4) {
      // Marble columns & emerald awning
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-28, -42, 4, 30);
      ctx.fillRect(22, -42, 4, 30);
      ctx.fillStyle = theme.sail;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-32, -46, 62, 7);
      ctx.strokeRect(-32, -46, 62, 7);
    } else {
      // Trading Mast & Striped / Patterned Sail
      ctx.strokeStyle = seaId === 2 ? '#14b8a6' : '#78350f';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-8, -72); ctx.stroke();

      ctx.fillStyle = theme.sail;
      ctx.strokeStyle = theme.trim;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-8, -68);
      ctx.lineTo(24, -62);
      ctx.quadraticCurveTo(20 + billow, -40, 22, -20);
      ctx.lineTo(-8, -22);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      if (seaId === 1) {
        // Cheerful amber & coral trading stripes on Shoals sail
        ctx.fillStyle = theme.accent;
        ctx.fillRect(-4, -52, 22, 6);
        ctx.fillRect(-4, -36, 22, 5);
      } else if (seaId === 3) {
        // Golden star crest
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(8, -44, 4.5, 0, Math.PI * 2); ctx.fill();
      } else if (seaId === 7) {
        ctx.strokeStyle = '#22d3ee';
        ctx.beginPath(); ctx.arc(8, -44, 6, 0, Math.PI * 2); ctx.stroke();
      }
    }

    // Stacked Trade Crates & Glowing Merchant Lantern on bow
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-38, -24, 12, 10);
    ctx.strokeStyle = theme.trim;
    ctx.lineWidth = 1;
    ctx.strokeRect(-38, -24, 12, 10);

    // Merchant Captain Marco standing at stern/deck waving
    ctx.fillStyle = theme.accent;
    ctx.fillRect(10, -29, 12, 15);
    ctx.fillStyle = '#fde6c8';
    ctx.beginPath(); ctx.arc(16, -34, 5, 0, Math.PI * 2); ctx.fill();
    // Captain's Tricorne Merchant Hat
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(8, -37); ctx.quadraticCurveTo(16, -45, 24, -37); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1; ctx.stroke();

    // Glowing Hanging Lantern on Bow
    ctx.fillStyle = theme.glow;
    ctx.globalAlpha = alpha * 0.25;
    ctx.beginPath(); ctx.arc(38, -22, 10, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.arc(38, -22, 3.6, 0, Math.PI * 2); ctx.fill();

    // Clickable Floating Banner Pill with remaining dock timer
    const secs = Math.max(0, Math.ceil(state.timer || 0));
    const m = Math.floor(secs / 60);
    const s = String(secs % 60).padStart(2, '0');
    const label = `⛵ Traveling Merchant · ${m}:${s}`;
    ctx.font = 'bold 10px Outfit, sans-serif';
    const tw = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = theme.trim;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(-tw * 0.5, -96, tw, 18, 7);
    else ctx.rect(-tw * 0.5, -96, tw, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -87);
  } finally {
    ctx.restore();
  }
}

export function hitTestTravelingMerchant(state, worldX, worldY, worldWidth, surfaceY) {
  if (!state?.active) return false;
  const w = Number.isFinite(worldWidth) && worldWidth > 200 ? worldWidth : 1200;
  const margin = Math.max(92, Math.min(138, w * 0.13));
  const mx = state.corner === 'left' ? margin : Math.max(240, w - margin);
  state.x = mx;
  return Math.abs(worldX - mx) <= 72 && worldY >= surfaceY - 102 && worldY <= surfaceY + 26;
}
