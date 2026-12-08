import assert from 'node:assert/strict';import {chromium} from '@playwright/test';import {openLayoutGame} from './browser-layout-fixture.mjs';
const b=await chromium.launch({channel:'msedge',headless:true});
try{for(const [width,height] of [[1280,850],[390,844],[320,568],[844,390]]){
 const p=await b.newPage({viewport:{width,height}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await openLayoutGame(p);
 await p.evaluate(()=>{const {save,uiManager}=layoutGame;save.data.level=8;save.data.coins=1200;save.data.gems=4;uiManager.openShop();});await p.waitForFunction(()=>getComputedStyle(document.getElementById('modal-overlay')).opacity==='1');
 await p.screenshot({path:`.qa/refine-shop-${width}.png`});
 assert.equal(await p.locator('[data-shop-filter],#shop-search').count(),0);assert.equal(await p.locator('#shop-gems').innerText(),'Visit the Gem Store');
 await p.locator('#shop-show-recommendation').click();assert.equal(await p.locator('[data-upgrade-card="lineLength"]').isVisible(),true);
 await p.locator('.btn-upgrade[data-upgrade="reelPower"]').click();assert.equal(await p.evaluate(()=>layoutGame.save.getUpgradeLevel('reelPower')),1);assert.equal(await p.evaluate(()=>layoutGame.save.data.coins),1050);
 await p.evaluate(()=>layoutGame.uiManager.openDailyLogin());assert.equal(await p.locator('.daily-reward-day').count(),30);assert.equal(await p.locator('.daily-day-art svg').count(),30);assert.doesNotMatch(await p.locator('.daily-rewards').innerText(),/\p{Extended_Pictographic}/u);assert.equal(await p.locator('#claim-daily-gems').isDisabled(),true,'guests cannot collect account rewards');
 await p.screenshot({path:`.qa/refine-calendar-${width}.png`});
 const bounds=await p.locator('.daily-rewards').evaluate(n=>({scroll:n.scrollWidth,width:n.clientWidth}));assert.ok(bounds.scroll<=bounds.width+1,'calendar does not overflow horizontally');
 await p.evaluate(async()=>{const {accountManager}=await import('/src/systems/AccountManager.js');accountManager.activeUser='calendar-fixture';accountManager.syncCloudSave=async()=>{};layoutGame.save.data.dailyLogin={lastDay:null,streak:0};layoutGame.uiManager.openDailyLogin();});
 const before=await p.evaluate(()=>layoutGame.save.getGemBalance());await p.locator('#claim-daily-gems').click();assert.equal(await p.evaluate(()=>layoutGame.save.getGemBalance()),before+2);assert.equal(await p.locator('#claim-daily-gems').isDisabled(),true);assert.equal(await p.locator('.daily-reward-day.claimed').count(),1);
 assert.deepEqual(errors,[]);console.log(`PASS harbor ${width}x${height}: simplified shop, recommendation, exact upgrade purchase, 30 illustrated days, responsive calendar and once-only check-in`);await p.close();
}}finally{await b.close();}
