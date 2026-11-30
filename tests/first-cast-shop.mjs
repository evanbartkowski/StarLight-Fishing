import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5174/';
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 for(const [width,height] of [[1280,850],[390,844],[320,740],[844,390]]) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<500,serviceWorkers:'block'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
  await page.route('**/src/main.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.firstCast={save,uiManager,hook,oceanWorld,gameLoop,update,render,npcSystem,getState:()=>gameState};'});});
  await page.goto(base);await page.waitForFunction(()=>window.firstCast);
  await page.evaluate(()=>{firstCast.npcSystem.encounterCooldown=1e9;firstCast.save.data.settings.isMuted=true;});
  await page.click('#btn-guest-start');await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
  assert.equal(await page.locator('.modal-overlay-visible').count(),0,'first sail must start in the water without a handbook');
  assert.equal(await page.locator('#btn-tutorial-ready').count(),0,'handbook must be optional');
  await page.locator('#voyage-objective:not([hidden])').waitFor();
  assert.match(await page.locator('#voyage-objective').innerText(),/first cast/i);
  await page.screenshot({path:`.qa/first-cast-shoals-${width}.png`});
  await page.evaluate(()=>{firstCast.gameLoop.stop();firstCast.save.data.level=1;firstCast.uiManager.openShop();});
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('modal-overlay')).opacity==='1');
  assert.ok(await page.locator('[data-shop-available] .btn-upgrade[data-upgrade="lineLength"]').isVisible(),'usable line upgrade belongs in the first group');
  assert.equal(await page.locator('[data-shop-locked]').getAttribute('open'),null,'future equipment starts collapsed');
  assert.match(await page.locator('.shop-recommendation').innerText(),/Reach 130m/);
  await page.screenshot({path:`.qa/first-cast-shop-${width}.png`});
  await page.evaluate(()=>{firstCast.save.data.coins=160;firstCast.uiManager.openShop();});
  await page.locator('.btn-upgrade[data-upgrade="lineLength"]').click();
  assert.equal(await page.evaluate(()=>firstCast.save.getUpgradeLevel('lineLength')),1);
  assert.equal(await page.evaluate(()=>firstCast.save.data.coins),0);
  await page.evaluate(()=>{firstCast.uiManager.closeModal();firstCast.uiManager.updateHUD(firstCast.hook,'SURFACE_IDLE');});
  await page.locator('#voyage-objective-dismiss').click();
  assert.equal(await page.locator('#voyage-objective').isVisible(),false);
  await page.reload();await page.waitForFunction(()=>window.firstCast);await page.click('#btn-guest-start');await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
  assert.equal(await page.locator('#voyage-objective').isVisible(),false,'dismissal persists across reload');
  assert.deepEqual(errors,[]);console.log(`PASS first cast/shop ${width}x${height}: direct sail, optional tracker, usable-first grouped shop, depth recommendation, exact purchase and persistent dismissal`);await context.close();
 }
}finally{await browser.close();}
