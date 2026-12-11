import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';

const browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});
try {
 for(const width of [1280,390]) {
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
  await page.route('**/src/main.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:await response.text()+'\nwindow.quickReelQA={save,uiManager,hook,oceanWorld,gameLoop,update,npcSystem,getState:()=>gameState,setState:s=>{gameState=s;hook.state=s;}};'});});
  await page.goto(process.env.GAME_TEST_URL||'http://127.0.0.1:5173/');await page.waitForFunction(()=>window.quickReelQA);
  await page.evaluate(()=>{const{save,npcSystem}=quickReelQA;Object.assign(save.data.settings,{hasSeenTutorial:true,hasStartedAdventure:true,hasSeenOpeningVoyage:true,openingVoyagePending:false,hasSeenCharacterIntroduction:true,hasSeenCaptainWelcome:true,isMuted:true});save.data.stats.totalCasts=8;save.data.coins=1000;save.save();npcSystem.encounterCooldown=1e9;});
  await page.locator('#btn-guest-start').click();await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');await page.evaluate(()=>{quickReelQA.gameLoop.stop();quickReelQA.uiManager.closeModal();});
  for(const [distance,fish] of [[1,false],[4,true],[80,true]]) {
   const result=await page.evaluate(async({distance,fish})=>{
    const{save,hook,oceanWorld,update,setState,uiManager,getState}=quickReelQA;
    // Keep incidental world fish out of this controlled haul.
    for(const entities of Object.values(oceanWorld.entities))if(Array.isArray(entities))entities.length=0;
    hook.reset(oceanWorld.rodTip.x,oceanWorld.rodTip.y);setState('DESCENDING');hook.x=innerWidth*.76;hook.y=oceanWorld.surfaceY+distance;hook.depthMeters=distance/15;hook.maxDepthReachedThisDive=distance/15;hook.reelSpeed=1;
    if(fish){const[{Fish},{FISH_SPECIES}]=await Promise.all([import('/src/entities/Fish.js'),import('/src/data/FishData.js')]);hook.caughtItems=[new Fish(FISH_SPECIES[0],hook.x,hook.y)];}
    const casts=save.data.stats.totalCasts;hook.startReel();for(let i=0;i<30&&uiManager.activeModal!=='catchSummary';i++)update(50);
    return{state:getState(),hook:hook.state,modal:uiManager.activeModal,castsBefore:casts,castsAfter:save.data.stats.totalCasts,caught:hook.caughtItems.length};
   },{distance,fish});
   assert.equal(result.modal,'catchSummary',`${width}px: a reel started ${distance}px below the water must return to the haul, including same-frame returns; ${JSON.stringify(result)}`);
   assert.equal(result.state,'CATCH_SUMMARY');assert.equal(result.castsAfter,result.castsBefore+1);assert.equal(result.caught,fish?1:0);
   await page.evaluate(()=>{for(let i=0;i<3;i++)quickReelQA.update(50);});
   assert.equal(await page.evaluate(()=>quickReelQA.save.data.stats.totalCasts),result.castsAfter,'the voyage must be recorded once');
   await page.locator('#btn-keep-all-catches').click();assert.equal(await page.evaluate(()=>quickReelQA.getState()),'SURFACE_IDLE');
  }
  assert.equal(await page.evaluate(()=>quickReelQA.save.getInventory().filter(i=>i.speciesId).length),2,'both real fish remain in inventory');
  assert.deepEqual(errors,[]);console.log(`PASS quick reel ${width}px: same-frame and ordinary returns, one receipt, retained fish and continued play`);await context.close();
 }
}finally{await browser.close();}
