import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const browser=await chromium.launch({channel:'msedge',headless:true});
try {for(const width of [390,1366]){
 const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
 await page.route('**/src/main.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.journalQA={save,uiManager,npcSystem};'});});
 await page.goto(process.env.GAME_TEST_URL||'http://127.0.0.1:5173/');await page.waitForFunction(()=>window.journalQA);
 await page.evaluate(()=>{const {save,npcSystem}=journalQA;save.data.settings.hasSeenTutorial=true;save.setUpgradeLevel('personalAquarium',1);npcSystem.encounterCooldown=1e9;});
 await page.locator('#btn-guest-start').click();await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
 if(await page.locator('#btn-mobile-menu-toggle').isVisible())await page.locator('#btn-mobile-menu-toggle').click();
 await page.locator('#btn-journal').click();await page.waitForSelector('#view-journal');
 assert.equal(await page.locator('#tab-aquarium').count(),0,'the Journal has no duplicate Aquarium tab');
 for(const id of ['tab-fieldlog','tab-messages','tab-crew','tab-relics'])assert.equal(await page.locator('#'+id).count(),1);
 await page.screenshot({path:`.qa/journal-after-${width}.png`});await page.locator('#modal-close').click();
 if(await page.locator('#btn-mobile-menu-toggle').isVisible()&&!await page.locator('#btn-aquarium-hud').isVisible())await page.locator('#btn-mobile-menu-toggle').click();
 await page.locator('#btn-aquarium-hud').click();await page.waitForSelector('#aquarium-page');
 assert.ok(await page.locator('#aquarium-page').isVisible(),'the outer HUD still opens the aquarium');
 await page.screenshot({path:`.qa/aquarium-after-${width}.png`});assert.deepEqual(errors,[]);
 console.log(`PASS Journal navigation and outer Aquarium control at ${width}px`);await page.close();
}}finally{await browser.close();}
