import test from 'node:test';
import assert from 'node:assert/strict';
import {COSMETICS,normalizePremium,shopOffers} from '../functions/shared/GemShopCatalog.js';
import {COLLECTION_BY_ID,collectionPrice} from '../functions/shared/CelestialCollections.js';
import * as pets from '../functions/shared/EmporiumCompanions.js';
import {emporiumCompanionPose,drawEmporiumCompanion} from '../src/rendering/EmporiumCompanionArt.js';
import {getVesselLayout} from '../src/rendering/VesselRenderer.js';
test('six exotic companion pets are bundle-exclusive with no standalone companion offers and preserve legacy aliases',()=>{
 assert.equal(typeof pets.equippedCompanion,'function');assert.equal(pets.EMPORIUM_COMPANIONS.length,6);
 const expectedNames=[
  'Jörmungandr, the World Serpent',
  'Astral Monarch',
  'Kerberos, the Infernal Guardian',
  'Abyssal Dreadlord',
  'Nessus, the Forgotten Leviathan',
  'Goblin',
 ];
 assert.deepEqual(pets.EMPORIUM_COMPANIONS.map(p=>p.name),expectedNames);
 const offers=shopOffers({level:1,unlockedSeas:[1]},Date.UTC(2026,11,11));
 assert.ok(!offers.some(o=>o.pieceSlot==='familiar'));
 assert.ok(!offers.some(o=>o.section==='companions'));
 for(const pet of pets.EMPORIUM_COMPANIONS){const c=COLLECTION_BY_ID[pet.collectionId];assert.equal(COSMETICS[pet.id]?.slot,'familiar');assert.ok(c.companionCollection);assert.ok(!offers.find(o=>o.collectionId===c.id&&o.pieceSlot==='familiar'));const bundle=offers.find(o=>o.productId===c.id);assert.equal(bundle.section,'voyages');assert.ok(bundle.eligible);assert.ok(bundle.rewards.cosmetics.includes(pet.id));assert.equal(bundle.rewards.gems,0);assert.equal(bundle.rewards.gold,0);}
 const legacy={ownedPremiumCosmetics:['vesper-orrery-familiar'],premiumLoadout:{familiar:'vesper-orrery-familiar'}};
 normalizePremium(legacy);
 assert.deepEqual(legacy.ownedPremiumCosmetics,['jormungandr-serpent-familiar']);
 assert.equal(pets.equippedCompanion(legacy)?.id,'jormungandr-serpent-familiar');
});
test('owning several pets permits only one equipped companion and rejects forged ownership',()=>{
 assert.equal(typeof pets.equipCompanion,'function');const [a,b,c]=pets.EMPORIUM_COMPANIONS,state={ownedPremiumCosmetics:[a.id,b.id],premiumLoadout:{},companion:{variantId:'earned_friend'}};
 assert.equal(pets.equipCompanion(state,a.id),true);assert.equal(pets.equippedCompanion(state).id,a.id);
 assert.equal(pets.equipCompanion(state,b.id),true);assert.equal(pets.equippedCompanion(state).id,b.id);
 assert.equal(pets.equipCompanion(state,c.id),false);assert.equal(pets.equippedCompanion(state).id,b.id);
 assert.equal(pets.equipCompanion(state,null),true);assert.equal(pets.equippedCompanion(state),null);assert.equal(state.companion.variantId,'earned_friend');
 state.premiumLoadout.familiar=c.id;normalizePremium(state);assert.equal(state.premiumLoadout.familiar,null);assert.deepEqual(state.ownedPremiumCosmetics,[a.id,b.id]);
});
test('bundle ownership credit uses real individual prices and never re-awards an owned pet',()=>{
 assert.equal(typeof pets.equipCompanion,'function');const pet=pets.EMPORIUM_COMPANIONS[0],c=COLLECTION_BY_ID[pet.collectionId],price=collectionPrice(c,[`premium:${pet.id}`],15);
 assert.equal(price.ownedCredit,c.prices.familiar);assert.ok(!price.newItems.includes(pet.id));assert.equal(price.total,Math.round(price.subtotal*.85));assert.equal(collectionPrice(c,Object.values(c.pieces).map(id=>'premium:'+id),15).total,0);
});

test('companions stay on screen with bounded motion for every hull and vessel rank',()=>{
 for(const width of [320,390,844,1440])for(const hull of ['standard','pirate','submarine','chinese_junk','viking','ghost_ship','steampunk','cavern_geode'])for(let rank=0;rank<=8;rank++)for(const pet of pets.EMPORIUM_COMPANIONS){
  const boat={x:width/2,width:140,height:40},layout=getVesselLayout(rank,140,40,hull),rest=emporiumCompanionPose(pet,0,boat,layout,width,220,true);
  assert.deepEqual(rest,emporiumCompanionPose(pet,90,boat,layout,width,220,true));
  for(const t of [0,.5,2,9,90]){const p=emporiumCompanionPose(pet,t,boat,layout,width,220);assert.ok(p.x-p.size/2>=0&&p.x+p.size/2<=width);assert.ok(Math.abs(p.y-rest.y)<=5.1);assert.ok(Object.values(p).every(Number.isFinite));assert.ok(p.facing===1||p.facing===-1);}
 }
});

test('every companion restores the canvas stack so it cannot distort the next world drawing',()=>{
 let depth=0;const gradient={addColorStop(){}};
 const ctx=new Proxy({save(){depth++;},restore(){depth--;assert.ok(depth>=0);},createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>k in o?o[k]:(...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n));}});
 for(const p of pets.EMPORIUM_COMPANIONS)for(const time of [0,1,9]){assert.equal(drawEmporiumCompanion(ctx,p.id,120,100,100,time),true);assert.equal(depth,0,p.id+' leaked a canvas save');}
});

test('companion bundles display USD price on purchase button, centered reveal cards, and require Gem purchase confirmation',async()=>{
 const storage=new Map();
 const origLocal=globalThis.localStorage;
 const origDoc=globalThis.document;
 const origWindow=globalThis.window;
 const origMatchMedia=globalThis.matchMedia;
 globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}});
 let openHtml='',confirmDialog=null,cancelClick=null,confirmClick=null;
 const mockEl=(tag)=>({tagName:tag,dataset:{},children:[],style:{setProperty(){}},attributes:{},setAttribute(k,v){this.attributes[k]=v;},getAttribute(k){return this.attributes[k]??null;},append(...kids){this.children.push(...kids);},querySelectorAll(){return [];},querySelector(sel){
  if(sel==='[data-cancel-confirm]')return {set onclick(fn){cancelClick=fn;}};
  if(sel==='[data-confirm-buy]')return {disabled:false,querySelector:()=>({textContent:''}),set onclick(fn){confirmClick=fn;}};
  if(sel==='#gem-wallet-total')return {textContent:''};
  return null;
 },addEventListener(){},removeEventListener(){},showModal(){this.open=true;},close(){this.open=false;},remove(){},getBoundingClientRect:()=>({width:400,height:300}),isConnected:true,focus(){},click(){}});
 globalThis.document={
  body:{append(el){confirmDialog=el;},classList:{toggle(){}}},
  head:{querySelector:()=>null,appendChild(){}},
  activeElement:null,
  hidden:false,
  getElementById(id){
   if(id==='celestial-gem-confirm')return null;
   if(id==='gem-reveal-collection'||id==='gem-reveal-close')return {};
   return null;
  },
  querySelector(){return mockEl('div');},
  querySelectorAll(){return [];},
  createElement(tag){
   if(tag==='canvas')return {getContext:()=>null,style:{},width:100,height:100,isConnected:false};
   return mockEl(tag);
  },
  addEventListener(){},removeEventListener(){},
 };
 globalThis.window={addEventListener(){},removeEventListener(){}};
 try{
  const {accountManager}=await import('../src/systems/AccountManager.js');
  const {SaveSystem}=await import('../src/systems/SaveSystem.js');
  const {GemShop}=await import('../src/ui/GemShop.js');
  const {renderEmporium}=await import('../src/ui/CelestialEmporium.js');
  accountManager.activeUser='Tester';
  accountManager.accounts={tester:{cloudUid:'uid-test'}};
  const save=new SaveSystem();
  save.data.gems=300;
  save.save();
  const ui={activeModal:'gem-shop',openModal(_t,html){openHtml=html;},closeModal(){},showToast(){},updateHud(){},openWardrobe(){}};
  const shop=Object.assign(Object.create(GemShop.prototype),{
   save,ui,uid:'uid-test',balance:0,ready:true,authoritative:true,checkoutAvailable:true,tab:'voyages',
   matchesUser:()=>true,refresh:async()=>{},clock:{server:Date.now(),local:0},
  });
  shop.backend=Promise.resolve({shopCall:async()=>({}),startCheckout:async()=>''});
  renderEmporium(shop);
  assert.ok(openHtml.includes('$5.94 USD'),'Primary USD CTA shows actual bundle USD price instead of Collect this set');
  assert.ok(!openHtml.includes('Collect this set'));
  assert.ok(!openHtml.includes('Complete the set'));
  assert.ok(openHtml.includes('celestial-gem-alt-inline')&&openHtml.includes('162')&&openHtml.includes('Gems'));

  const pending=shop.purchaseCompanionBundleWithGems('jormungandr-serpent');
  assert.ok(confirmDialog?.innerHTML.includes('Confirm Starlight Gem Purchase'));
  assert.ok(confirmDialog?.innerHTML.includes('Jörmungandr, the World Serpent'));
  assert.equal(save.data.gems,300,'Gems are untouched while awaiting confirmation');
  cancelClick();
  assert.equal(await pending,false);
  assert.equal(save.data.gems,300);

  const confirmed=await shop.purchaseCompanionBundleWithGems('jormungandr-serpent',{confirmed:true});
  assert.equal(confirmed,true);
  assert.ok(save.data.ownedPremiumCosmetics.includes('jormungandr-serpent-familiar'));
  assert.ok(openHtml.includes('data-count="3"'));
  assert.ok(openHtml.includes('Jörmungandr, the World Serpent'));
 }finally{
  globalThis.localStorage=origLocal;
  globalThis.document=origDoc;
  globalThis.window=origWindow;
  globalThis.matchMedia=origMatchMedia;
 }
});
