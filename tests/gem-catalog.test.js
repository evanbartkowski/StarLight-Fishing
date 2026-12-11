import test from 'node:test';
import assert from 'node:assert/strict';
import { COSMETICS, normalizePremium, shopOffers, scaledGold } from '../functions/shared/GemShopCatalog.js';
import { COSMETIC_PRICES } from '../functions/shared/CosmeticPrices.js';
import { ANGLER_OPTIONS, AQUARIUM_PRICES, BOAT_SKIN_OPTIONS, BOAT_TRINKETS } from '../src/data/CustomizationData.js';
import { PET_SKINS, getPetLook } from '../src/data/PetSkins.js';
import { APPEARANCE_PRICES } from '../src/data/GemEconomy.js';
import { ROD_GEM_PRICES } from '../src/data/MerchantPrices.js';
test('the server style allowlist agrees with every client catalog and excludes earned or coin-only unlocks',()=>{
 const expected={};
 for(const[k,o]of Object.entries(ANGLER_OPTIONS))for(const[v]of o.choices)expected[`angler:${k}:${v}`]=v===o.default?0:APPEARANCE_PRICES[k];
 for(const[k,o]of Object.entries(AQUARIUM_PRICES))for(const[v,c]of Object.entries(o))expected[`aquarium:${k}:${v}`]=c;
 for(const[id,m]of Object.entries(BOAT_SKIN_OPTIONS))if(!m.caveUnlocked&&(m.cost>0||id==='default'))expected[`boatSkin:${id}`]=m.cost;
 for(const[id,m]of Object.entries(BOAT_TRINKETS))if(m.cost>0||id==='none')expected[`boatTrinket:${id}`]=m.cost;
 for(const[id,c]of Object.entries(ROD_GEM_PRICES))expected[`rodSkin:${id}`]=c;
 for(const[p,skins]of Object.entries(PET_SKINS))for(const[id,m]of Object.entries(skins))expected[`petSkin:${p}:${id}`]=m.cost;
 assert.deepEqual(COSMETIC_PRICES,expected);
});
test('premium loadouts persist known owned items and reject unknown or wrong-slot styles',()=>{
 const d=normalizePremium({ownedPremiumCosmetics:['moonwake','moonwake','unknown','orrery'],premiumLoadout:{vessel:'moonwake',hook:'moonwake',fishing:'starfall'}});
 assert.deepEqual(d.ownedPremiumCosmetics,['moonwake','orrery']);assert.deepEqual(d.premiumLoadout,{vessel:'moonwake',hook:null,companion:null,fishing:null,water:null,title:null,profile:null,aquarium:null,catch:null,line:null,transition:null,treasure:null,sky:null,familiar:null});
 assert.ok(Object.values(COSMETICS).every(c=>!('luck'in c)&&!('bonus'in c)));
});
test('bundle gold grows gradually, remains capped and has no unlimited repeatable paid gold source',()=>{
 let last=0;for(let level=0;level<=100;level++){const gold=scaledGold(1,{level,unlockedSeas:[1,2,3,4,5,6,7]});assert.ok(gold>=last&&gold<=500000);last=gold;}
 for(const o of shopOffers({level:100,unlockedSeas:[1,2,3,4,5,6,7]},Date.UTC(2026,11,10)))if(o.repeatable){assert.equal(o.rewards.gold,0);assert.deepEqual(o.rewards.cosmetics,[]);}
});
test('every premium companion coat renders a distinct safe palette for all four crew species',()=>{
 for(const pet of Object.keys(PET_SKINS))for(const id of ['astral-court','frost-court','coral-court']){
  const look=getPetLook(pet,`premium:${id}`);assert.equal(look.colors.body,COSMETICS[id].colors[1]);assert.notDeepEqual(look.colors,getPetLook(pet).colors);
 }
 assert.equal(getPetLook('cat','premium:constructor'),PET_SKINS.cat.default);
});
