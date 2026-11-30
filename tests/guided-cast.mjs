import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{for(const width of [1280,390]){
 const context=await browser.newContext({viewport:{width,height:850},hasTouch:width<500,serviceWorkers:'block'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
 await page.route('**/src/main.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.guideGame={save,uiManager,hook,oceanWorld,gameLoop,update,npcSystem,getState:()=>gameState};'});});
 await page.goto(process.env.GAME_TEST_URL||'http://127.0.0.1:5174/');await page.waitForFunction(()=>window.guideGame);await page.evaluate(()=>{guideGame.npcSystem.encounterCooldown=1e9;guideGame.save.data.settings.isMuted=true;});await page.click('#btn-guest-start');await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
 assert.equal(await page.locator('#voyage-objective').getAttribute('data-step'),'cast');
 if(width<500)await page.touchscreen.tap(width*.8,380);else await page.mouse.click(width*.8,380);
 await page.waitForFunction(()=>guideGame.getState()==='DESCENDING');
 await page.keyboard.press('ArrowRight');
 await page.waitForFunction(()=>['catch','reel'].includes(guideGame.save.data.settings.firstCastStep));
 // Arrange one ordinary coastal fish at the real hook; run normal collision and landing code.
 const caught=await page.evaluate(async()=>{
  const {Fish}=await import('/src/entities/Fish.js'),{FISH_SPECIES}=await import('/src/data/FishData.js');const g=guideGame;g.gameLoop.stop();
  g.oceanWorld.entities.hazards=[];g.oceanWorld.entities.treasures=[];
  if(!g.hook.caughtItems.length){const fish=new Fish(FISH_SPECIES.find(s=>s.zone===1&&s.rarity==='common'),g.hook.x,g.hook.y);fish.x=g.hook.x;fish.y=g.hook.y;g.oceanWorld.entities.fish=[fish];g.update(16);}
  return {count:g.hook.caughtItems.length,step:g.save.data.settings.firstCastStep};
 });assert.ok(caught.count>0);assert.equal(caught.step,'reel');
 if(width<500)await page.locator('#touch-controls [data-key=" "]').tap();else await page.keyboard.press('Space');
 await page.evaluate(()=>{guideGame.gameLoop.start();});
 await page.locator('#btn-sell-all-catches').waitFor({timeout:20000});
 assert.equal(await page.evaluate(()=>guideGame.save.data.settings.firstCastStep),'sell');
 assert.ok(await page.locator('.first-sale-prompt').isVisible());
 // Keeping remains valid, and selling later from Inventory completes the same lesson.
 await page.locator('#btn-keep-all-catches').click();await page.waitForFunction(()=>guideGame.getState()==='SURFACE_IDLE');
 assert.equal(await page.evaluate(()=>guideGame.save.data.settings.firstCastStep),'sell');
 await page.locator('#voyage-objective-action').click();
 const sold=await page.evaluate(()=>{const g=guideGame;const item=g.save.getInventory().find(i=>i.speciesId||i.species);return g.save.sellInventoryItem(item.instanceId);});assert.ok(sold.gold>0||sold.gems>0);
 await page.evaluate(()=>guideGame.uiManager.closeModal());await page.waitForFunction(()=>guideGame.save.data.settings.firstCastStep==='done');
 await page.locator('#voyage-objective[data-step="objective"]').waitFor();
 await page.screenshot({path:`.qa/guided-cast-complete-${width}.png`});
 await page.reload();await page.waitForFunction(()=>window.guideGame);await page.click('#btn-guest-start');await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');assert.equal(await page.evaluate(()=>guideGame.save.data.settings.firstCastStep),'done');
 assert.equal(await page.locator('#btn-tutorial-ready').count(),0);assert.deepEqual(errors,[]);console.log(`PASS guided cast ${width}px: actual input, steering, real catch collision, reel/landing, keep choice, later sale, objective handoff and saved completion`);await context.close();
}}finally{await browser.close();}
