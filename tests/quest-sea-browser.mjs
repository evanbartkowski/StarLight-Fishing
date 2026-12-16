import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {openLayoutGame} from './browser-layout-fixture.mjs';

const browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});
try{
 for(const width of [1366,390]){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:width===390});
  page.setDefaultTimeout(10000);
  const errors=[];
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await openLayoutGame(page);
  await page.evaluate(()=>{
   const {oceanWorld:w,save}=window.layoutGame;
   delete save.data.buffs.cartographerMark;
   w.populateWorld(save);
   window.spawns=Object.entries(w.entities).filter(([,list])=>Array.isArray(list)).map(([key,list])=>[key,list,[...list]]);
  });
  for(const [npc,action] of [['wayward_cartographer','trade_fossil_notes'],['tide_researcher','research_advice']]){
   const idx=await page.evaluate(async([npc,action])=>{
    const {NPC_DEFINITIONS}=await import('/src/systems/NPCSystem.js');
    const {npcSystem}=window.layoutGame;
    npcSystem.triggerEncounter(NPC_DEFINITIONS.find(n=>n.id===npc));
    return npcSystem.activeEncounter.options.findIndex(o=>o.id===action);
   },[npc,action]);
   assert.ok(idx>=0);
   const card=page.locator('.npc-option-card').nth(idx);
   if(width===390)await card.tap();else await card.click();
   await page.waitForFunction(()=>!window.layoutGame.uiManager.activeModal);
   const count=await page.evaluate(()=>{
    const {oceanWorld:w,save}=window.layoutGame;
    if(!save.hasActiveBuff('cartographerMark'))throw Error('missing mark');
    for(const [key,list,old] of window.spawns){
     if(w.entities[key]!==list||list.length!==old.length||old.some((item,i)=>item!==list[i]))throw Error('replaced '+key);
    }
    return w.entities.fish.length;
   });
   assert.ok(count>0);
   console.log(width,action,count,'fish and all entity lists preserved');
  }
  assert.ok(await page.evaluate(()=>Boolean(window.layoutGame.save.data.npcMemories.nell.tip)));
  if(width===390)await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate',{rate:4});
  const report=await page.evaluate(async()=>{
   const {save,uiManager}=window.layoutGame,shop=save.gemShop;
   save.data.level=9;
   if(shop.open()!==false||document.querySelector('.celestial-emporium'))throw Error('Emporium open before level 10');
   save.data.level=10;save.onLevelUp(10);
   if(!document.querySelector('[data-tip="tip_lv10_emporium"]'))throw Error('unlock notification missing');
   const times={};
   let paints=0;
   const clear=CanvasRenderingContext2D.prototype.clearRect;
   CanvasRenderingContext2D.prototype.clearRect=function(...args){
    if(this.canvas.matches('[data-promo],.celestial-preview canvas'))paints++;
    return clear.apply(this,args);
   };
   for(const tab of ['gems','voyages','crates','signature']){
    const start=performance.now();
    shop.tab=tab;shop.render();
    if(tab==='gems'&&!document.querySelector('.celestial-gem-pass'))throw Error('missing monthly pass');
    times[tab]=Math.round(performance.now()-start);
    await new Promise(r=>setTimeout(r,350));
    if(tab==='voyages')document.querySelector('.shelf-companion')?.scrollIntoView({behavior:'instant',block:'center'});
    if(tab==='crates'){
      const pane=document.getElementById('modal-content');
      pane.scrollTop=pane.scrollHeight;
      document.querySelector('[data-buy-classic-crate]')?.scrollIntoView({behavior:'instant',block:'center'});
    }
    await new Promise(r=>setTimeout(r,400));
    if(tab==='voyages'&&!document.querySelector('.shelf-companion:not([data-portrait])'))throw Error('missing companion art');
    if(tab==='crates'&&!document.querySelector('canvas.chest-small-art[data-drawn]'))throw Error('missing chest art '+JSON.stringify(document.querySelector('[data-buy-classic-crate]')?.getBoundingClientRect()));
   }
   const root=document.querySelector('.celestial-emporium');
   const cards=[...root.querySelectorAll('[data-promo]')];
   root.querySelector('[data-tab=signature]').click();
   if(!root.isConnected)throw Error('rebuilt current tab');
   cards.at(-1)?.scrollIntoView({behavior:'instant',block:'center'});
   await new Promise(r=>setTimeout(r,400));
   const offscreen=root.querySelectorAll('.shelf-idle').length;
   const {previewCollection}=await import('/src/ui/CelestialEmporium.js');
   previewCollection(shop,'moonlit-reverie');
   await new Promise(r=>setTimeout(r,500));
   document.getElementById('celestial-motion').click();
   await new Promise(r=>setTimeout(r,180));
   const frozen=paints;
   await new Promise(r=>setTimeout(r,250));
   if(frozen!==paints)throw Error('paused preview still painting');
   document.getElementById('celestial-motion').click();
   await new Promise(r=>setTimeout(r,260));
   if(frozen===paints)throw Error('preview did not resume');
   uiManager.closeModal();
   const end=paints;
   await new Promise(r=>setTimeout(r,250));
   if(end!==paints)throw Error('painting after close');
   CanvasRenderingContext2D.prototype.clearRect=clear;
   shop.tab='crates';shop.render();
   return {times,offscreen,promos:cards.length};
  });
  console.log(width,report);
  assert.ok(report.promos>0&&report.offscreen>0);
  await page.locator('article[data-crate-theme=astral]').screenshot({path:'output/playwright/atelier/astral'+width+'.png'});
  await page.evaluate(async()=>{
   const {showEmporiumCrateRevealDialog}=await import('/src/ui/EmporiumCrateOpener.js');
   showEmporiumCrateRevealDialog(window.layoutGame.save.gemShop,{theme:'astral',name:'Astral Reliquary'},{tier:'epic',rewardName:'Test reward',headline:'Test',gold:10});
  });
  await page.locator('#emp-skip-btn').click();
  await page.locator('#emp-opener-result').waitFor({state:'visible'});
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close();}
