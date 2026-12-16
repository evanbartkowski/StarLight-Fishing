import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {openLayoutGame} from './browser-layout-fixture.mjs';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 for(const width of [1280,390,320]){
  const page=await browser.newPage({viewport:{width,height:width===320?640:840},hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openLayoutGame(page);
  const snap=async id=>{
   await page.waitForTimeout(420);
   await page.screenshot({path:'output/playwright/atelier/'+id+width+'.png'});
  };
  await page.evaluate(()=>{const {save}=layoutGame;save.data.level=45;save.gemShop.open('moments');});
  await snap('bundles');
  await page.locator('[data-collection="moonlit-reverie"] .celestial-card-actions [data-preview]').first().click({timeout:4000});
  await snap('pieces');
  const stage=page.locator('#gem-preview-scene');
  const pixels=()=>stage.evaluate(c=>{
   const rgba=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
   let count=0;
   for(let i=0;i<rgba.length;i+=28)count+=rgba[i]+rgba[i+1]+rgba[i+2];
   return count;
  });
  for(const name of ['moonlit-reverie','ember-overture','aurora-depths']){
   if(name!=='moonlit-reverie')await page.evaluate(async name=>{
    const {previewCollection}=await import('/src/ui/CelestialEmporium.js');
    previewCollection(layoutGame.save.gemShop,name);
   },name);
   const selectors=page.locator('.effect-select');
   assert.equal(await selectors.count(),5);
   const sums=new Set();
   for(const button of await selectors.all()){
    await button.click({timeout:3000});
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    const id=await button.getAttribute('data-layer');
    const active=await page.locator('[data-preview-mode][aria-pressed=true]').getAttribute('data-preview-mode');
    assert.equal(active,await page.evaluate(async id=>(await import('/functions/shared/GemShopCatalog.js')).COSMETICS[id].slot,id));
    const frame=await pixels();
    assert.ok(frame>0);sums.add(frame);
    await page.waitForTimeout(180);
    assert.notEqual(frame,await pixels(),id+' should animate');
    const bounds=await stage.boundingBox();
    assert.ok(bounds.y>=0&&bounds.y+bounds.height<=page.viewportSize().height,JSON.stringify({bounds,id,width}));
    if(active==='treasure'&&name==='moonlit-reverie')await snap('treasure');
   }
   assert.equal(sums.size,5);
   console.log(width,name,'all five effects animate');
  }
  for(const id of ['jormungandr-serpent','abyssal-dreadlord']){
   await page.evaluate(async id=>{
    const {previewCollection}=await import('/src/ui/CelestialEmporium.js');
    previewCollection(layoutGame.save.gemShop,id);
   },id);
   await snap(id);
   const before=await pixels();await page.waitForTimeout(170);
   assert.notEqual(await pixels(),before);
   await page.locator('[data-preview-mode="voyage"]').click();
   await snap(id+'-deck');
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(async()=>{
   const {previewCollection}=await import('/src/ui/CelestialEmporium.js');
   previewCollection(layoutGame.save.gemShop,'moonlit-reverie');
  });
  assert.equal(await page.locator('#celestial-motion').isDisabled(),true);
  await page.locator('[data-preview-mode="treasure"]').click();
  await page.waitForTimeout(450);
  const frozen=await pixels();
  await stage.evaluate(canvas=>{
   const ctx=canvas.getContext('2d'),clear=ctx.clearRect.bind(ctx);
   canvas.paints=0;
   ctx.clearRect=(...args)=>{canvas.paints++;clear(...args);};
  });
  await page.waitForTimeout(220);
  assert.equal(await stage.evaluate(canvas=>canvas.paints),0,'reduced motion must stop the animation loop');
  await page.locator('[data-preview-mode="line"]').click();
  assert.notEqual(frozen,await pixels());
  assert.deepEqual(errors,[]);
  assert.ok(await page.evaluate(()=>{const el=document.querySelector('#modal-content');return el.scrollWidth<=el.clientWidth+1;}));
  await page.close();console.log(width,'companions, layout and reduced motion passed');
 }
}finally{await browser.close();}
