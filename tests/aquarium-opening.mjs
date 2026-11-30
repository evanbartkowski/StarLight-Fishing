import assert from 'node:assert/strict';import {chromium} from '@playwright/test';import {openLayoutGame} from './browser-layout-fixture.mjs';
const b=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await b.newPage({viewport:{width:1280,height:850}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Slow the external clock, keeping the real controller and guest transactions intact.
 await page.route('**/src/systems/SocialFirebase.js*',async route=>{const r=await route.fetch();let body=await r.text();body=body.replace(/export async function serverOffset\(\) \{[\s\S]*?\n\}/,"export async function serverOffset(){return new Promise(resolve=>setTimeout(()=>resolve(0),2500));}");await route.fulfill({response:r,body});});
 await openLayoutGame(page);
 const start=Date.now();await page.evaluate(()=>{layoutGame.uiManager.openAquariumModal();});await page.waitForFunction(()=>!!layoutGame.uiManager.sanctuaryPage?.scene);
 const elapsed=Date.now()-start;console.log('Aquarium first scene:',elapsed+'ms');assert.ok(elapsed<650,'a slow clock must not block aquarium opening');
 await page.waitForFunction(()=>!layoutGame.uiManager.sanctuaryPage.preparing);assert.ok(Date.now()-start<750,'local aquarium controls should be ready without the clock');
 assert.equal(await page.locator('[data-panel="shop"]').isEnabled(),true);
 await page.locator('#aq-exit').click();await page.waitForFunction(()=>!document.getElementById('aquarium-page'));await page.waitForTimeout(2700);assert.equal(await page.locator('#aquarium-page').count(),0);assert.deepEqual(errors,[]);
 console.log('PASS aquarium opening: delayed clock is nonblocking, controls usable, close during clock request stays closed');
 await page.evaluate(async()=>{const {accountManager}=await import('/src/systems/AccountManager.js');accountManager.activeUser='slow-captain';accountManager.syncCloudSave=()=>new Promise(resolve=>window.finishSlowAquariumSync=resolve);layoutGame.uiManager.openAquariumModal();});
 await page.waitForFunction(()=>layoutGame.uiManager.sanctuaryPage?.scene);assert.equal(await page.locator('[data-panel="shop"]').isDisabled(),true,'saved account preview stays read-only until authoritative sync');assert.equal(await page.evaluate(()=>layoutGame.uiManager.sanctuaryPage.preparing),true);
 await page.locator('#aq-exit').click();await page.waitForFunction(()=>!document.getElementById('aquarium-page'));assert.equal(await page.evaluate(()=>layoutGame.uiManager.aquariumEntering),false,'exiting a slow opening immediately permits retry');await page.evaluate(()=>finishSlowAquariumSync());await page.waitForTimeout(200);assert.equal(await page.locator('#aquarium-page').count(),0);assert.deepEqual(errors,[]);
 console.log('PASS account opening: instant saved view, locked controls while syncing, and safe immediate exit');await page.close();
}finally{await b.close();}
