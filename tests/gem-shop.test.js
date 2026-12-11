import test from 'node:test';
import assert from 'node:assert/strict';
const storage = new Map();
globalThis.localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: key => storage.delete(key) };
const { accountManager } = await import('../src/systems/AccountManager.js');
const { SaveSystem } = await import('../src/systems/SaveSystem.js');
const { GemShop } = await import('../src/ui/GemShop.js');
function fixture() {
  storage.clear();
  accountManager.activeUser = 'Buyer';
  accountManager.accounts = { buyer: { cloudUid: 'uid-buyer' }, other: { cloudUid: 'uid-other' } };
  const save = new SaveSystem();
  const shop = Object.assign(Object.create(GemShop.prototype), { save, ui: { showToast() {} }, balance: 0, ready: false });
  save.gemShop = shop;
  accountManager.syncCloudSave = async () => { save.save(); accountManager.cloudSession ||= { revision: 1 }; accountManager.cloudSession.snapshot = localStorage.getItem(save.getActiveStorageKey()); };
  accountManager.cloudSession = { revision: 1 };
  return { save, shop };
}

test('an authoritative browse-only catalog clearly reports that purchases are unavailable',()=>{
 const {shop}=fixture();shop.authoritative=true;shop.checkoutAvailable=false;
 assert.equal(shop.shopStatus(),'Purchases are currently unavailable. You can preview designs and equip owned cosmetics.');
 shop.checkoutAvailable=true;assert.ok(shop.shopStatus().includes('Secure checkout with Stripe'));
 shop.authoritative=false;assert.ok(shop.shopStatus().startsWith('Loading'));
});

test('free shop gifts work while checkout is disabled and send no client reward or date',async()=>{
 const{save,shop}=fixture();shop.uid='uid-buyer';shop.authoritative=true;shop.checkoutAvailable=false;shop.matchesUser=()=>true;
 let sent,reveal;shop.reveal=value=>{reveal=value;};shop.backend=Promise.resolve({shopCall:async(name,input)=>{sent={name,input};return{granted:true,gems:1,cosmetics:['premium:tideglass-title'],serverNow:123,dailyGift:{day:0,available:false},rewards:{gems:1,gold:0,cosmetics:['tideglass-title']}};}});
 assert.equal(await shop.claimGift(),true);assert.equal(sent.name,'claimGemShopGift');assert.deepEqual(Object.keys(sent.input),['requestId']);assert.equal(save.getGemBalance(),1);assert.ok(save.data.ownedPremiumCosmetics.includes('tideglass-title'));assert.equal(reveal.source,'daily');
});
test('an arriving gift response cannot change another captain after an account switch',async()=>{
 const{save,shop}=fixture();shop.uid='uid-buyer';shop.authoritative=true;shop.matchesUser=(uid=shop.uid)=>shop.uid===uid;let finish;shop.backend=Promise.resolve({shopCall:()=>new Promise(resolve=>finish=resolve)});
 const pending=shop.claimGift();await new Promise(resolve=>setTimeout(resolve,0));shop.uid='uid-other';finish({granted:true,gems:99,cosmetics:['premium:tideglass-title'],dailyGift:{day:0},rewards:{gems:1,gold:0,cosmetics:[]}});
 assert.equal(await pending,false);assert.equal(shop.balance,0);assert.ok(!save.data.ownedPremiumCosmetics.includes('tideglass-title'));
});

test('wallet updates affect only the matching loaded captain and clear on sign-out', () => {
  const { save, shop } = fixture();
  save.data.gems = 2;
  shop.receive({ uid: 'uid-buyer', gems: 10, ready: true, cosmetics: ['angler:coat:#0d9488'] });
  assert.equal(save.getGemBalance(), 12);
  assert.ok(save.data.ownedAppearance.includes('coat:#0d9488'));
  shop.receive({ uid: 'uid-other', gems: 100, ready: true, cosmetics: ['angler:hat:cap'] });
  assert.equal(save.getGemBalance(), 2);
  assert.ok(!save.data.ownedAppearance.includes('hat:cap'));
  save.switchToAccount('Other');
  assert.equal(shop.getBalance(), 100);
  assert.ok(save.data.ownedAppearance.includes('hat:cap'), 'a wallet that arrived before the account loaded must restore ownership afterward');
  shop.receive(null);
  assert.equal(shop.getBalance(), 0);
});

test('style purchases combine earned and purchased gems once, then owned styles are free', async () => {
  const { save, shop } = fixture();
  save.data.gems = 1;
  shop.receive({ uid: 'uid-buyer', gems: 10, ready: true });
  let requests = 0;
  shop.backend = Promise.resolve({ shopCall: async (name, input) => {
    requests++;
    assert.equal(name, 'buyGemStyles'); assert.equal(input.revision, 1);
    assert.deepEqual(input.tokens, ['angler:coat:#0d9488']);
    assert.equal('cost' in input, false);
    return { snapshot: JSON.stringify({ ...save.data, gems: 0, ownedAppearance: ['coat:#0d9488'] }), revision: 2, gems: 8, cosmetics: input.tokens };
  } });
  const look = { ...save.data.appearance, coat: '#0d9488' };
  assert.equal(await shop.purchase('angler', look, () => save.purchaseAppearance(look)), true);
  assert.equal(save.data.gems, 0);
  assert.equal(save.getGemBalance(), 8);
  assert.equal(save.data.appearance.coat, look.coat);
  assert.equal(await shop.purchase('angler', look, () => save.purchaseAppearance(look)), true);
  assert.equal(requests, 1);
});

test('failed wallet transactions leave earned gems and appearance intact', async () => {
  const { save, shop } = fixture();
  save.data.gems = 1;
  shop.receive({ uid: 'uid-buyer', gems: 10, ready: true });
  shop.backend = Promise.resolve({ shopCall: async () => { throw new Error('Offline'); } });
  const before = { ...save.data.appearance };
  const look = { ...before, coat: '#0d9488' };
  assert.equal(await shop.purchase('angler', look, () => save.purchaseAppearance(look)), false);
  assert.deepEqual(save.data.appearance, before);
  assert.equal(save.data.gems, 1);
});
