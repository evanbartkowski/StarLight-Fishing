import {expandInShop} from './aquarium-expansion-fixture.mjs';
import assert from 'node:assert/strict';import{chromium}from'@playwright/test';import{openExpandedAquarium}from'./aquarium-expansion-fixture.mjs';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{for(const width of[1280,390,320]){
 const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<500}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await openExpandedAquarium(page);
 assert.equal(await page.locator('#aq-title,.aq-header .aq-eyebrow').count(),0,'the header starts directly with the stat badges');
 assert.equal(await page.locator('#aq-wallet .aq-stat').count(),4,'the aquarium uses normal HUD stat badges');assert.equal(await page.locator('[data-panel="upgrade"]').isVisible(),false,'max-tier upgrades disappear');
 await page.locator('#aq-fullscreen').click();await page.waitForFunction(()=>document.fullscreenElement?.id==='aquarium-page');await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.fullscreenElement);assert.equal(await page.locator('#aquarium-page').isVisible(),true,'Escape leaves fullscreen without closing the aquarium');
 await page.evaluate(()=>{layoutGame.leaderboardManager.getPublicCaptains=async()=>Array.from({length:100},(_,i)=>({username:`Captain${String(i+1).padStart(3,'0')}`,level:100-i}));});
 await page.locator('[data-panel="social"]').first().click();await page.locator('#aq-host-input').focus();await page.waitForFunction(()=>document.querySelectorAll('.aq-captain-option').length===100);assert.equal(await page.locator('.aq-captain-option').count(),100);await page.locator('#aq-host-input').fill('095');assert.equal(await page.locator('.aq-captain-option').count(),1);await page.locator('.aq-captain-option').click();assert.equal(await page.locator('#aq-host-input').inputValue(),'Captain095');
 await page.screenshot({path:`.qa/aquarium-captains-${width}.png`});
 await page.locator('[data-panel="shop"]').click();const before=await page.evaluate(()=>layoutGame.save.data.coins);await page.locator('[data-op="buy"][data-catalog="shoals_pearl_bubbler"]').click();await page.waitForFunction(()=>layoutGame.save.data.aquarium.sanctuary.ownedDecor.shoals_pearl_bubbler===1);
 assert.ok(await page.locator('#aq-status').isVisible(),'purchases show a clear notification');assert.match(await page.locator('#aq-status').innerText(),/bubbler/i);assert.ok((await page.evaluate(()=>layoutGame.save.data.coins))<before);
 await page.locator('[data-shop-kind="background"]').click();assert.ok(await page.locator('.aq-shop-card').count()>=36);await page.locator('[data-op="background"][data-catalog="void_aurora_cathedral"]').click();await page.waitForFunction(()=>layoutGame.save.data.aquarium.sanctuary.backgroundId==='void_aurora_cathedral');
 await page.locator('#aq-collapse').click();await page.screenshot({path:`.qa/aquarium-expanded-${width}.png`});
 assert.deepEqual(errors,[]);console.log(`PASS aquarium expansion ${width}px: HUD, max tier, fullscreen, 100 captain suggestions, purchase feedback and new background`);await context.close();
}
 const page=await browser.newPage({viewport:{width:1280,height:900}});await openExpandedAquarium(page,{tier:5});
 await expandInShop(page,6);assert.equal(await page.locator('[data-panel="upgrade"]').isVisible(),false,'reaching max tier immediately removes Upgrade');
 await page.evaluate(()=>{const aq=layoutGame.uiManager.sanctuaryPage;aq.root.requestFullscreen=()=>Promise.reject(new DOMException('Denied','NotAllowedError'));});await page.locator('#aq-fullscreen').click();await page.waitForFunction(()=>document.getElementById('aq-status').textContent.includes('unavailable'));assert.equal(await page.locator('#aq-fullscreen').isEnabled(),true);
 await page.evaluate(()=>{layoutGame.leaderboardManager.getPublicCaptains=async()=>{throw Error('Offline');};});await page.locator('[data-panel="social"]').first().click();await page.locator('#aq-host-input').focus();await page.waitForFunction(()=>document.getElementById('aq-captain-hint').textContent.includes('unavailable'));await page.locator('#aq-host-input').fill('UnrankedCaptain');assert.equal(await page.locator('#aq-visit-go').isEnabled(),true);
 console.log('PASS dynamic max-tier removal, denied fullscreen recovery and manual captain entry when suggestions are offline');await page.close();
}finally{await browser.close();}
