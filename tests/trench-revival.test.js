import test from 'node:test';import assert from 'node:assert/strict';import {existsSync} from 'node:fs';
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
test('saved catalog gaps reconstruct actual specimens without changing their catalog or value',async()=>{
 assert.ok(existsSync(new URL('../src/data/SpecimenCatalog.js',import.meta.url)),'saved specimen resolver exists');
 const {resolveSavedSpecies}=await import('../src/data/SpecimenCatalog.js');const {specimen}=await import('../src/ui/CatchCard.js');
 const old={speciesId:'realm_5_seraphic_ribbon_eel',name:'Seraphic Ribbon Eel',type:'fish',value:8320};
 assert.equal(resolveSavedSpecies(old).shape,'eel');assert.ok(specimen(old,30,30));assert.equal(old.value,8320);
 assert.ok(specimen({speciesId:'retired_deep_fish',name:'Ancient Ribbon Eel',type:'fish',primaryColor:'#abcdff'},30,30));
 const partial=specimen({species:{id:'retired_partial',name:'Old Ribbon Eel'},type:'fish'},30,30);assert.ok(partial);assert.ok(Number.isFinite(partial.radius));
});
test('merchant shelves are smaller and canonical gem cosmetics cannot be bought with coins',async()=>{
 const {generateMerchantStock,purchaseMerchantOffer}=await import('../src/systems/TravelingMerchant.js');const {SaveSystem}=await import('../src/systems/SaveSystem.js');
 const save=new SaveSystem();save.data.coins=1e7;save.data.gems=0;const stock=generateMerchantStock(2,save,()=>0);
 assert.ok(stock.length<=6);const hat=stock.find(o=>o.type==='hat'),trinket=stock.find(o=>o.type==='trinket');
 assert.equal(hat.currency,'gems');assert.equal(trinket.currency,'gems');assert.equal(purchaseMerchantOffer(hat,save).success,false);
 save.data.gems=100;const before=save.data.coins;assert.equal(purchaseMerchantOffer(hat,save).success,true);assert.equal(save.data.coins,before);assert.equal(save.data.gems,100-hat.price);
 assert.equal(purchaseMerchantOffer(hat,save).success,false);
});
test('mutant giants are deep native threats with bounded habitat and deliberate movement',async()=>{
 const {MARINE_THREATS}=await import('../src/data/MarineThreats.js');const mutants=MARINE_THREATS.filter(s=>s.mutant);
 assert.equal(mutants.length,3);for(const m of mutants){assert.equal(m.zone,2);assert.ok(m.minDepth>=1000);assert.ok(m.isColossal);assert.ok(m.radius>=65);assert.ok(m.speed<=100);}
});
test('merchant gem prices, debits and permanent ownership agree for every cosmetic',async()=>{
 const {merchantPrice,ROD_GEM_PRICES}=await import('../src/data/MerchantPrices.js');const {BOAT_TRINKETS,BOAT_SKIN_OPTIONS}=await import('../src/data/CustomizationData.js');const {SaveSystem}=await import('../src/systems/SaveSystem.js');
 for(const [type,catalog]of [['trinket',BOAT_TRINKETS],['skin',BOAT_SKIN_OPTIONS]])for(const meta of Object.values(catalog).filter(m=>m.cost>0)){assert.deepEqual(merchantPrice(type,meta.id),{currency:'gems',price:meta.cost});}
 for(const [id,price]of Object.entries(ROD_GEM_PRICES)){
  const save=new SaveSystem();save.data.coins=1e7;save.data.gems=price-1;assert.equal(save.purchaseMerchantRodSkin(id,1).success,false);assert.ok(!save.hasRodSkin(id));
  save.data.gems=price;assert.equal(save.purchaseMerchantRodSkin(id,1).success,true);assert.equal(save.data.gems,0);assert.equal(save.data.coins,1e7);
 }
});
test('earned and purchased gems combine once, and failed wallet payments grant nothing',async()=>{
 const {SaveSystem}=await import('../src/systems/SaveSystem.js'),{GemShop}=await import('../src/ui/GemShop.js'),{generateMerchantStock,purchaseMerchantOffer}=await import('../src/systems/TravelingMerchant.js');
 const save=new SaveSystem(),shop=Object.create(GemShop.prototype);Object.assign(shop,{save,ui:{showToast(){}},uid:'qa',ready:true,balance:100,matchesUser:()=>true});save.gemShop=shop;
 const {accountManager}=await import('../src/systems/AccountManager.js');accountManager.activeUser='Buyer';accountManager.accounts={buyer:{cloudUid:'qa'}};save.switchToAccount('Buyer');accountManager.cloudSession={revision:1};accountManager.syncCloudSave=async()=>{save.save();accountManager.cloudSession.snapshot=localStorage.getItem(save.getActiveStorageKey());};
 save.data.gems=1;save.data.coins=50000;const hat=generateMerchantStock(1,save,()=>0).find(o=>o.type==='hat');let calls=0;
 shop.backend=Promise.resolve({shopCall:async(name,input)=>{calls++;const state=structuredClone(save.data);state.gems=0;state.ownedAppearance.push('hat:'+hat.itemId);return{snapshot:JSON.stringify(state),revision:2,gems:98,cosmetics:input.tokens};}});
 assert.equal(await shop.purchase('merchant',{type:'hat',id:hat.itemId},()=>purchaseMerchantOffer(hat,save).success),true);assert.equal(calls,1);assert.equal(save.data.gems,0);assert.equal(shop.balance,98);assert.equal(save.data.coins,50000);assert.ok(save.isAppearanceUnlocked('hat',hat.itemId));
 const rod={type:'rod',itemId:'chrono_halberd',title:'Chrono rod',price:30};shop.backend=Promise.resolve({shopCall:async()=>{throw Error('offline');}});
 assert.equal(await shop.purchase('merchant',{type:'rod',id:rod.itemId},()=>purchaseMerchantOffer(rod,save).success),false);assert.ok(!save.hasRodSkin(rod.itemId));assert.ok(!rod.soldOut);
});
test('legacy salvage migration preserves owned identifiers, prices and aquarium slots',async()=>{
 const {SaveSystem}=await import('../src/systems/SaveSystem.js');const {accountManager}=await import('../src/systems/AccountManager.js');accountManager.activeUser=null;const save=new SaveSystem();save.load();
 save.data.inventory=[{instanceId:'legacy-wood',id:'driftwood_branch',speciesId:'driftwood_branch',type:'fish',name:'Driftwood Branch',value:42}];save.data.aquarium.slottedItemIds=['legacy-wood'];save.save();save.load();
 assert.equal(save.data.inventory[0].type,'trinket');assert.equal(save.data.inventory[0].value,42);assert.deepEqual(save.data.aquarium.slottedItemIds,['legacy-wood']);
});
test('thermal scenery stays at sea depths and smoke tint varies gradually',async()=>{
 const {thermalVentPose,calderaSmokeColor}=await import('../src/rendering/CalderaAtmosphere.js');const v=thermalVentPose(5,800,220);assert.equal((v.y-1000)-(v.y-1200),200);
 for(let t=0;t<240;t+=.1){const a=calderaSmokeColor(t,0,20),b=calderaSmokeColor(t+.1,0,20);assert.ok(Math.abs(a.r-b.r)<=1);assert.ok(a.alpha>=0&&a.alpha<=1);}
});
