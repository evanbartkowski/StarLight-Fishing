import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium,firefox,webkit} from '@playwright/test';
import {openHarborGame,dispatchTouch} from './harbor-interaction-fixture.mjs';
await mkdir('.qa/harbor-images',{recursive:true});
const engine=process.env.HARBOR_BROWSER||'chromium';
const browser=await({chromium,firefox,webkit}[engine]).launch(engine==='chromium'?{channel:'msedge',headless:true}:engine==='webkit'?{executablePath:'C:/Users/evan/AppData/Local/ms-playwright/webkit-2388/Playwright.exe',headless:true}:{executablePath:'C:/Users/evan/AppData/Local/ms-playwright/firefox-1572/firefox/firefox.exe',headless:true});
try{
 for(const [width,height] of [[1280,850],[390,844],[320,640],[844,390],[820,1180],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},...(engine==='firefox'?{}:{hasTouch:width!==1280,isMobile:width<500})});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openHarborGame(page);
  await page.evaluate(()=>{const panel=document.getElementById('fleet-radio');panel.hidden=false;document.getElementById('world-event-banner').hidden=false;document.getElementById('world-event-banner').style.height='75px';window.harbor.uiManager.positionFleet();});
  await page.click('#fleet-toggle');
  const minimized=await page.locator('#fleet-radio').boundingBox();
  await page.click('#fleet-toggle');
  const expanded=await page.locator('#fleet-radio').boundingBox();
  assert.ok(Math.abs(expanded.y-minimized.y)<1.1,`${engine}/${width}: Fleet Radio moved from ${minimized.y} to ${expanded.y}`);
  assert.ok(expanded.x>=0&&expanded.x+expanded.width<=width&&expanded.y+expanded.height<=height,'radio must fit viewport');
  await page.evaluate(()=>{const p=document.getElementById('fleet-messages');for(let i=0;i<25;i++){const row=document.createElement('p');row.textContent=`Captain ${i}: The tide is coming in.`;p.append(row);}p.scrollTop=0;});
  const scrollCaptured=await page.locator('#fleet-messages').evaluate((target,source)=>{const dispatch=eval('('+source+')');return dispatch(target,'touchmove',17,100,200);},dispatchTouch.toString());
  assert.equal(scrollCaptured,false,`${engine}/${width}: non-canvas touch scrolling was captured by fishing`);
  const targetAfterHudMove=await page.evaluate(()=>{const h=window.harbor;h.setState('DESCENDING');h.hook.targetX=100;document.getElementById('fleet-input').dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:innerWidth-30,clientY:200,buttons:0}));const x=h.hook.targetX;h.setState('SURFACE_IDLE');return x;});
  assert.equal(targetAfterHudMove,100,'moving over HUD controls must not steer the hook');
  if(engine==='chromium'&&width===390){
   const session=await page.context().newCDPSession(page),box=await page.locator('#fleet-messages').boundingBox(),x=Math.round(box.x+box.width*.5),start=Math.round(box.y+box.height-8);
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:start}]});
   for(let i=1;i<=10;i++)await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:start-i*6}]});
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(150);
   assert.ok(await page.locator('#fleet-messages').evaluate(n=>n.scrollTop)>20,'real phone swipe must scroll radio messages');await session.detach();
  }
  const focused=await page.evaluate(()=>document.activeElement?.id);
  if(width!==1280&&engine!=='firefox')assert.notEqual(focused,'fleet-input','opening chat must not summon the mobile keyboard');
  if(width===390){
   await page.setViewportSize({width,height:180});
   const send=page.locator('#fleet-form button');await send.scrollIntoViewIfNeeded();
   const visible=await send.evaluate(n=>{const r=n.getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0&&n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});
   assert.equal(visible,true,'radio Send must stay reachable with a short keyboard viewport');
   await page.setViewportSize({width,height});
  }
  await page.screenshot({path:`.qa/harbor-images/radio-${engine}-${width}.png`});
  await page.evaluate(source=>{const dispatch=eval('('+source+')'),canvas=document.getElementById('game-canvas');document.getElementById('fleet-radio').hidden=true;dispatch(canvas,'touchstart',9,innerWidth*.5,140);if(window.harbor.getState()!=='AIMING')throw Error('canvas touch did not aim');dispatch(canvas,'touchcancel',9,innerWidth*.5,140);},dispatchTouch.toString());
  assert.equal(await page.evaluate(()=>window.harbor.getState()),'SURFACE_IDLE','cancelled touch must not leave aiming or cast later');
  if([390,820,844].includes(width)){
   for(const method of ['openSettings','openShop','openCaptainProfile','openAppearance','openWardrobe','openBoatCustomization','openDailyLogin','openJournal','openInventory']){
    await page.evaluate(method=>{window.harbor.uiManager.closeModal();window.harbor.uiManager[method]();},method);
    await page.waitForFunction(()=>Number(getComputedStyle(document.getElementById('modal-overlay')).opacity)>.99);
    const bounds=await page.locator('.modal-card').boundingBox();
    assert.ok(bounds.x>=-1&&bounds.y>=-1&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<=height+1,`${method} exceeds ${width}x${height}`);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${method} creates page overflow`);
    await page.locator('#modal-content').evaluate(n=>{n.scrollTop=n.scrollHeight;});
    if(method==='openSettings'){
     for(const category of ['account','memories','voyage']){const tab=page.locator(`[data-settings-category="${category}"]`);if(engine!=='firefox')await tab.tap();else await tab.click();assert.equal(await tab.getAttribute('aria-pressed'),'true');}
     await page.click('#settings-daily-checkin');await page.click('#daily-back-settings');
     assert.equal(await page.locator('.harbor-settings').count(),1,'daily calendar returns to settings');
    }
    if(width===390&&['openSettings','openAppearance','openDailyLogin'].includes(method))await page.screenshot({path:`.qa/harbor-images/${engine}-${method}-${width}.png`});
   }
   await page.evaluate(()=>{window.harbor.uiManager.closeModal();window.harbor.save.data.level=10;window.harbor.save.gemShop.open('gems');});
   await page.waitForSelector('.celestial-emporium');
   const shop=await page.locator('.modal-card').boundingBox();assert.ok(shop.x>=0&&shop.x+shop.width<=width+1&&shop.y+shop.height<=height+1,'Emporium must fit');
  }
  assert.deepEqual(errors,[]);await page.close();console.log(`${engine}: radio, touch isolation, cancellation and menus pass ${width}x${height}`);
 }
}finally{await browser.close();}
