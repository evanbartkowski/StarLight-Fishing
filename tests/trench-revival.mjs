import assert from 'node:assert/strict';import {chromium} from '@playwright/test';import {openLayoutGame} from './browser-layout-fixture.mjs';
const browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});
try{for(const width of [1366,390]){
 const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:width===390?2:1}),errors=[];page.setDefaultTimeout(15000);
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='warning'&&/Error.*render|Error drawing/.test(m.text()))errors.push(m.text());});
 await openLayoutGame(page);
 await page.evaluate(async()=>{
  const [{Fish},{FISH_SPECIES},{LEGENDARY_SPECIES},{MARINE_THREATS},{Hazard},{RealmEncounters},{accountManager}]=await Promise.all([import('/src/entities/Fish.js'),import('/src/data/FishData.js'),import('/src/data/legendaries.js'),import('/src/data/MarineThreats.js'),import('/src/entities/Hazard.js'),import('/src/systems/RealmEncounters.js'),import('/src/systems/AccountManager.js')]);
  const g=window.layoutGame;window.revivalQa={Fish,FISH_SPECIES,LEGENDARY_SPECIES,MARINE_THREATS,Hazard,RealmEncounters,accountManager};
  g.save.setUpgradeLevel('personalAquarium',3);g.save.data.level=50;
  const gold=g.save.createInventoryItem(new Fish(LEGENDARY_SPECIES.find(s=>s.id==='golden_coelacanth'),100,8000,{shinyChance:0}));
  g.save.data.inventory=[{id:'driftwood_branch',speciesId:'driftwood_branch',instanceId:'old-wood',name:'Driftwood Branch',type:'fish',rarity:'common',value:42},{id:'sunken_artifact',speciesId:'sunken_artifact',instanceId:'old-relic',name:'Sunken Swamp Relic',type:'fish',rarity:'rare',value:240},{speciesId:'realm_5_seraphic_ribbon_eel',instanceId:'old-seraph',name:'Seraphic Ribbon Eel',type:'fish',rarity:'legendary',value:8320,size:200},gold,{speciesId:'retired_ribbon_fish',instanceId:'unknown-old',name:'Ancient Ribbon Eel',type:'fish',rarity:'rare',value:120,primaryColor:'#8ab8da'}];
  g.save.data.aquarium.slottedItemIds=g.save.data.inventory.map(i=>i.instanceId);g.save.save();g.save.load();g.uiManager.openAquariumModal();
 });
 await page.waitForFunction(()=>layoutGame.uiManager.sanctuaryPage?.scene&&!layoutGame.uiManager.sanctuaryPage.preparing);await page.waitForSelector('#realm-cloud-transition',{state:'detached'});await page.locator('[data-panel="residents"]').click();await page.waitForFunction(()=>document.querySelectorAll('[data-inspect]').length===5);
 await page.waitForFunction(()=>[...document.querySelectorAll('.aq-item-art img')].every(i=>i.complete&&i.naturalWidth>0));
 const icons=await page.locator('.aq-resident .aq-item-art').evaluateAll(ns=>ns.map(n=>({count:n.querySelectorAll('svg,img').length,w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));
 assert.ok(icons.every(i=>i.count===1&&i.w>=20&&i.h>=20));
 await page.locator('[data-inspect]').first().scrollIntoViewIfNeeded();await page.screenshot({path:`.qa/revival-aquarium-${width}.png`});
 await page.locator('#aq-exit').click();await page.waitForSelector('#aquarium-page',{state:'detached'});await page.waitForSelector('#realm-cloud-transition',{state:'detached'});await page.evaluate(()=>window.layoutGame.uiManager.openInventory());await page.waitForFunction(()=>[...document.querySelectorAll('.inventory-card img')].every(i=>i.complete&&i.naturalWidth>0));
 assert.equal(await page.locator('.inventory-card').count(),5);assert.equal(await page.locator('.inventory-card .specimen-thumbnail').count(),3);
 assert.equal(await page.locator('svg[data-treasure="driftwood_branch"]').count(),1);assert.equal(await page.locator('svg[data-treasure="sunken_artifact"]').count(),1);
 await page.screenshot({path:`.qa/revival-inventory-${width}.png`});
 await page.evaluate(()=>window.layoutGame.uiManager.closeModal());
 await page.waitForFunction(()=>Number(getComputedStyle(document.getElementById('modal-overlay')).opacity)<.01);
 const art=await page.evaluate(()=>{
  const {Fish,FISH_SPECIES,LEGENDARY_SPECIES,MARINE_THREATS,Hazard}=window.revivalQa,c=document.createElement('canvas');c.width=1200;c.height=370;const ctx=c.getContext('2d');
  ctx.fillStyle='#132737';ctx.fillRect(0,0,1200,370);const before=ctx.getTransform().toString();const signatures=[];
  MARINE_THREATS.filter(m=>m.mutant).forEach((m,i)=>{const h=new Hazard(m,200+i*400,170);h.smoothFacing=1;h.timer=.8;h.render(ctx);if(ctx.getTransform().toString()!==before)throw Error('Mutant canvas transform leaked');ctx.fillStyle='#deefde';ctx.textAlign='center';ctx.font='15px sans-serif';ctx.fillText(m.name,200+i*400,345);signatures.push(ctx.getImageData(i*400,0,400,310).data.filter(v=>v>128).length);});
  const photo=document.createElement('img');photo.id='revival-monster-sheet';photo.src=c.toDataURL();photo.style.cssText='position:fixed;inset:150px 0 auto;z-index:99999;width:100%;background:#132737';document.body.append(photo);
  const glow=document.createElement('canvas');glow.width=320;glow.height=240;const p=glow.getContext('2d');
  const sp=LEGENDARY_SPECIES.find(s=>s.id==='golden_coelacanth'),f=new Fish(sp,160,100,{shinyChance:0,disableRainbowLights:true});f.x=160;f.y=100;f.scale=2;f.isAquarium=true;f.wiggleTimer=.9;f.auraTime=0;f.render(p);
  const off=[...p.getImageData(160,160,1,1).data];f.options.disableRainbowLights=false;p.clearRect(0,0,320,240);f.render(p);const on=[...p.getImageData(160,160,1,1).data];
  return {off,on,signatures};
 });
 assert.ok(art.off[0]>art.off[2]&&art.off[3]>0,'gold backdrop survives rainbow-off');assert.deepEqual(art.off,art.on);assert.equal(new Set(art.signatures).size,3);
 await page.locator('#revival-monster-sheet').screenshot({path:`.qa/revival-mutants-${width}.png`});await page.evaluate(()=>document.getElementById('revival-monster-sheet').remove());
 const population=await page.evaluate(()=>{
  const g=window.layoutGame,{MARINE_THREATS}=window.revivalQa;g.uiManager.closeModal();g.save.data.currentSea=2;g.save.data.upgrades.lineLength=11;g.save.data.level=50;
  const random=Math.random;let seed=77883;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const seen=new Set();let max=0;
  try{for(let dive=0;dive<40;dive++){g.oceanWorld.populateWorld(g.save);const enemies=g.oceanWorld.entities.hazards.filter(h=>h.behavior.mutant);max=Math.max(max,enemies.length);for(const h of enemies){seen.add(h.type);if(h.y<g.oceanWorld.surfaceY+h.behavior.minDepth*15)throw Error('Mutant spawned shallow');}}}finally{Math.random=random;}
  return {seen:seen.size,max};
 });assert.equal(population.seen,3);assert.ok(population.max<=3);
 await page.evaluate(()=>{
  const g=window.layoutGame,h=g.hook,w=g.oceanWorld;g.save.data.currentSea=6;w.populateWorld(g.save);g.setState('DESCENDING');Object.assign(h,{x:innerWidth*.65,y:2500,prevX:innerWidth*.65,prevY:2500,targetX:innerWidth*.65,vy:240,maxDepthMeters:3000,shields:4,caughtItems:[]});
  for(const type of ['fish','hazards','flora','powerups','treasures','relics'])w.entities[type]=[];g.update(0);w.realmEncounters.spawnGeyser(w,h);g.render();
 });await page.screenshot({path:`.qa/revival-magma-warning-${width}.png`});
 const beam=await page.evaluate(()=>{const g=window.layoutGame,w=g.oceanWorld,h=g.hook,e=w.realmEncounters;for(let i=0;i<26;i++)e.update(100,w,h,true,2100);const start=e.geyser.sourceY;const before=h.shields;e.update(100,w,h,true,2100);e.checkHook(h);g.render();return{start,screenBottom:2100+w.worldHeight,damage:before-h.shields};});
 assert.ok(beam.start>=beam.screenBottom+79);assert.equal(beam.damage,2);await page.screenshot({path:`.qa/revival-magma-beam-${width}.png`});
 const radio=await page.evaluate(()=>{
  const g=window.layoutGame,a=window.revivalQa.accountManager;g.setState('SURFACE_IDLE');g.uiManager.closeModal();for(let i=0;i<25;i++)g.update(50);a.activeUser='RadioLayout';g.save.setUpgradeLevel('maritimeRadio',1);g.uiManager._focusedCaptain='RadioLayout';g.uiManager.updateHUD(g.hook,'SURFACE_IDLE');g.uiManager.showAccountChat();g.render();
  const panel=document.getElementById('fleet-radio');panel.hidden=false;document.getElementById('fleet-toggle').click();
  const box=panel.getBoundingClientRect(),mute=document.getElementById('btn-mute').getBoundingClientRect(),hud=document.getElementById('game-hud').getBoundingClientRect();a.activeUser=null;
  return {top:box.top,right:box.right,left:box.left,muteBottom:mute.bottom,muteWidth:mute.width,hudBottom:hud.bottom};
 });assert.ok(radio.left>=0&&radio.right<=width);assert.ok(Math.abs(radio.top-(radio.muteWidth?radio.muteBottom:radio.hudBottom)-6)<2);
 await page.screenshot({path:`.qa/revival-radio-${width}.png`});
 const shop=await page.evaluate(async()=>{
  const {generateMerchantStock}=await import('/src/systems/TravelingMerchant.js');const g=window.layoutGame;document.getElementById('fleet-radio').hidden=true;g.save.data.gems=100;g.save.data.coins=100000;const stock=generateMerchantStock(2,g.save,()=>0);
  g.uiManager.openTravelingMerchantModal({active:true,seaId:2,timer:160,stock});return{stock:stock.length,gems:g.save.data.gems,coins:g.save.data.coins,hat:stock.findIndex(o=>o.type==='hat'),price:stock.find(o=>o.type==='hat').price};
 });assert.equal(shop.stock,6);await page.locator(`[data-merchant-buy="${shop.hat}"]`).getByText(/Gems/).waitFor();await page.locator(`[data-merchant-buy="${shop.hat}"]`).click();
 await page.waitForFunction(({gems,price})=>window.layoutGame.save.data.gems===gems-price,shop);assert.equal(await page.evaluate(()=>window.layoutGame.save.data.coins),shop.coins);
 assert.equal(await page.locator(`[data-merchant-buy="${shop.hat}"]`).isDisabled(),true);await page.screenshot({path:`.qa/revival-merchant-${width}.png`});
 assert.deepEqual(errors,[]);console.log(`PASS trench revival ${width}px: recovered legacy/retired icons, three unique bounded deep mutants, independent gold aura, bottom-up magma, radio alignment, six merchant offers and correct gem payment`);await page.close();
}}finally{await browser.close();}
