import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {openLayoutGame} from './browser-layout-fixture.mjs';
const browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});
try{
 for(const width of [1366,768,390]){
  const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<1000});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  await openLayoutGame(page);
  await page.evaluate(()=>{
   const {uiManager,save}=window.layoutGame;
   save.data.level=60;save.data.upgrades.nauticalAstrolabe=1;save.data.unlockedSeas=[1,2,3,4,5,6,7];
   uiManager.minimapUI.openChartNavigation();
  });
  await page.waitForTimeout(450);
  assert.equal(await page.locator('[data-chart-emblem]').count(),7);
  assert.equal(await page.locator('[data-chart-emblem=\"7\"]').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  await page.locator('svg:has([data-chart-emblem])').first().screenshot({path:'output/playwright/atelier/chart'+width+'.png'});
  await page.evaluate(()=>{
   const {uiManager,save}=window.layoutGame;
   uiManager.closeModal();uiManager.openJournal();
  });
  await page.waitForTimeout(450);
  await page.screenshot({path:'output/playwright/atelier/guide'+width+'.png'});
  for(let sea=1;sea<=7;sea++){
   const pill=page.locator('.almanac-pill-btn[data-zone=sea_'+sea+']');
   await pill.click();
   const realm=(await pill.innerText()).trim();
   if(sea===4) assert.equal(realm,'Throne of Atlantis');
   assert.equal(await page.locator('.almanac-cavern-heading h3').allTextContents().then(headings=>headings.join('|')),'Life in the '+realm+' Cavernas');
   const ids=await page.locator('canvas[data-species]').evaluateAll(nodes=>nodes.map(node=>node.dataset.species));
   assert.equal(new Set(ids).size,ids.length);
   if(sea===4){
    const heights=await page.locator('.almanac-pill-btn').evaluateAll(nodes=>nodes.map(n=>n.offsetHeight));
    assert.equal(new Set(heights).size,1,'realm buttons should share a height at '+width);
    await page.screenshot({path:'output/playwright/atelier/atlantis'+width+'.png'});
   }
  }
  await page.locator('[data-zone=aberrations]').first().click();
  assert.equal(await page.locator('.silhouette .specimen-thumbnail').count(),8);
  await page.evaluate(async()=>{
   const {uiManager,save}=window.layoutGame;
   const {ABERRATIONS_CATALOG}=await import('/src/data/aberrations.config.js');
   for(const id in ABERRATIONS_CATALOG)save.data.aberrations[id]=1;
   uiManager.closeModal();uiManager.openJournal();
  });
  await page.locator('[data-zone=aberrations]').first().click();
  await page.locator('.journal-discovered').first().evaluate(el=>el.scrollIntoView());
  await page.waitForTimeout(300);
  await page.screenshot({path:'output/playwright/atelier/mutations'+width+'.png'});
  await page.evaluate(async()=>{
   const {uiManager}=window.layoutGame;
   await uiManager.renderScoreboardTab('level',{online:true,entries:['heavens-embrace','skywhale-veil','emberglass-covenant','moonlit-reverie',null].map((key,i)=>({
    username:['Orion','TwentyLetterCaptain','Thalassa','Nocturne','Briar'][i],id:'local'+i,level:65-i,coins:123456789,profileAppearance:key?{background:key+'-profile',title:'dawn-navigator-title'}:null
   }))});
   document.querySelector('.scoreboard-table').scrollIntoView();
  });
  await page.waitForTimeout(180);
  await page.screenshot({path:'output/playwright/atelier/score'+width+'.png'});
  const heights=await page.locator('.scoreboard-row').evaluateAll(els=>els.map(e=>e.offsetHeight));
  assert.equal(heights.length,5);
  assert.equal(new Set(heights).size,1);
  await page.locator('.scoreboard-inspect-btn').first().click();
  await page.waitForSelector('.player-inspect-view');
  await page.screenshot({path:'output/playwright/atelier/inspect'+width+'.png'});
  await page.evaluate(()=>window.layoutGame.uiManager.closeModal());
  const report=await page.evaluate(async()=>{
   const {COLLECTIONS}=await import('/functions/shared/CelestialCollections.js');
   const {previewCollection}=await import('/src/ui/CelestialEmporium.js');
   const {save,uiManager}=window.layoutGame;
   const shop=save.gemShop;
   const snapshot=()=>JSON.stringify([save.data.premiumLoadout,save.data.ownedPremiumCosmetics,save.data.inventory]);
   const before=snapshot();
   let tested=0;
   for(const c of COLLECTIONS){
    previewCollection(shop,c.id);
    const root=document.querySelector('.celestial-preview');
    const layers=[...root.querySelectorAll('[data-layer]')];
    if(layers.length!==Object.keys(c.pieces).length)throw Error(c.id+' missing layers');
    for(const layer of layers)layer.checked=false;
    for(const [slot,id] of Object.entries(c.pieces)){
     const layer=layers.find(l=>l.dataset.layer===id);
     layer.click();
     const mode=root.querySelector('[data-preview-mode][aria-pressed=true]')?.dataset.previewMode;
     const expected=({title:'profile',familiar:'companion'})[slot]||(['catch','treasure','transition','profile','aquarium','companion','line','sky'].includes(slot)?slot:'voyage');
     if(mode!==expected)throw Error(id+' '+mode+' expected '+expected);
     await new Promise(requestAnimationFrame);
     const canvas=root.querySelector('canvas');
     if(!canvas.width||!canvas.height)throw Error(id+' canvas');
     if(before!==snapshot())throw Error(id+' changed save');
     tested++;layer.click();
    }
    uiManager.closeModal();
   }
   if(before!==snapshot())throw Error('loadout changed');
   return tested;
  });
  console.log(width,report,errors);
  assert.ok(report>=177);assert.deepEqual(errors,[]);
  if(width===1366){
   await page.evaluate(async()=>{
    const {EMPORIUM_COMPANIONS:pets}=await import('/functions/shared/EmporiumCompanions.js');
    const {drawEmporiumCompanion}=await import('/src/rendering/EmporiumCompanionArt.js');
    const canvas=document.createElement('canvas');canvas.width=900;canvas.height=460;
    canvas.id='sheet';canvas.style.cssText='position:fixed;inset:0;background:#0c2238;z-index:2147483647';document.body.append(canvas);
    const ctx=canvas.getContext('2d');
    pets.forEach((pet,i)=>drawEmporiumCompanion(ctx,pet.id,150+(i%3)*300,115+Math.floor(i/3)*230,220,1.25));
   });
   await page.locator('#sheet').screenshot({path:'output/playwright/atelier/companions.png'});
  }
  await page.close();
 }
}finally{await browser.close();}
