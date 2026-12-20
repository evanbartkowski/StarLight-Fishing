import assert from 'node:assert/strict';
import {chromium,webkit} from '@playwright/test';
import {openLayoutGame} from './browser-layout-fixture.mjs';

for(const [engine,width,height] of [[chromium,1280,850],[chromium,390,844],[webkit,390,844],[webkit,844,390]]){
 const browser=await engine.launch({headless:true});
 try{
  const phone=width<500||height<500;
  const page=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await openLayoutGame(page);
  await page.evaluate(()=>{
   const {save,uiManager}=layoutGame;
   Object.assign(save.data,{level:100,coins:3550,gems:100});
   uiManager.openShop();
  });
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('modal-overlay')).opacity==='1');
  const buy=async(id,gem=false)=>{
   const card=page.locator('[data-upgrade-card="'+id+'"]');
   const button=card.locator(gem?'.btn-upgrade-gem':'.btn-upgrade');
   await button.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
   await page.waitForTimeout(150);
   const before=await card.evaluate(n=>{
    window.purchaseCard=n;
    return {top:n.getBoundingClientRect().top,level:layoutGame.save.getUpgradeLevel(n.dataset.upgradeCard)};
   });
   // Use screen coordinates so Playwright can't reposition the list on a retry.
   const {x,y,width,height}=await button.boundingBox();
   if(phone)await page.touchscreen.tap(x+width/2,y+height/2);
   else await page.mouse.click(x+width/2,y+height/2);
   await page.waitForFunction(({id,level})=>layoutGame.save.getUpgradeLevel(id)===level+1,{id,level:before.level},{timeout:3000});
   await page.waitForTimeout(350);
   const after=await card.evaluate(n=>({
    same:n===window.purchaseCard,top:n.getBoundingClientRect().top,scroll:document.getElementById('modal-content').scrollTop,
    purse:[...document.querySelectorAll('.shop-purse-slot')].map(n=>n.getAttribute('aria-label')),
    expected:[layoutGame.save.data.coins+' gold',layoutGame.save.data.gems+' gems']
   }));
   assert.ok(after.same&&after.scroll>0&&Math.abs(after.top-before.top)<2,JSON.stringify({id,gem,before,after,errors}));
   assert.deepEqual(after.purse,after.expected);
  };
  await buy('boatVessel');
  await buy('boatVessel',true);
  assert.match(await page.locator('[data-upgrade-card="boatVessel"] .shop-tier-label').innerText(),/Tier 2 /);
  await buy('nauticalAstrolabe');
  assert.ok(await page.locator('[data-upgrade-card="nauticalAstrolabe"] .shop-status').isVisible());
  await buy('personalAquarium');
  assert.ok(await page.locator('#btn-shop-view-aquarium').isVisible());
  assert.ok(await page.locator('.btn-upgrade[data-upgrade="seabedTraps"]').isDisabled());
  await page.evaluate(()=>{layoutGame.save.data.coins=16000000;layoutGame.uiManager.openShop();});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await buy('chronosFavor');
  assert.ok(await page.locator('[data-upgrade-card="chronosFavor"].endgame-owned').isVisible());
  assert.ok(await page.locator('[data-upgrade-card="fortuneForgotten"] .btn-upgrade').isDisabled());
  assert.deepEqual(errors,[]);
  console.log('PASS',engine.name(),width,height);
 }finally{await browser.close();}
}
