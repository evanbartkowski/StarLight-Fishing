import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {openLayoutGame} from './browser-layout-fixture.mjs';

const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 for(const width of [1280,390]) {
  const page=await browser.newPage({viewport:{width,height:850}}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await openLayoutGame(page);
  await page.clock.install({time:new Date('2026-11-30T12:00:00Z')});
  await page.clock.pauseAt(new Date('2026-11-30T12:00:01Z'));
  await page.evaluate(()=>{
   const {save,uiManager}=layoutGame;
   save.data.unlockedSeas=[1,2,3,4,5,6,7];
   uiManager.minimapUI.sailToSea(5);
  });
  const root=page.locator('#realm-cloud-transition');
  assert.equal(await root.getAttribute('data-transition-kind'),'cloud','realm travel must use clouds');
  assert.ok(await root.locator('.realm-cloud-shape').count()>0,'realm travel paints actual cloud shapes');
  assert.equal(await root.locator('.realm-cloud-shape path[stroke], .realm-cloud-mass path[stroke]').count(),0,'cloud banks use soft shading without prominent contour or interior lines');
  assert.equal(await root.locator('.sea-pearl-bubble').count(),0,'realm travel must not create bubbles');
  await page.clock.runFor(550);
  const coverage=await root.evaluate(node=>{
   // The virtual timer clock does not advance the native CSS animation clock.
   // Sample the painted entrance endpoint before checking its cloud geometry.
   getComputedStyle(node.firstElementChild).opacity;
   for(const animation of node.getAnimations({subtree:true}))animation.finish();
   const paths=[...node.querySelectorAll('.realm-cloud-shape > path:first-of-type, .realm-cloud-mass > path:first-of-type')].map(path=>({path,bounds:path.getBoundingClientRect(),inverse:path.getScreenCTM().inverse()}));
   let uncovered=0,samples=0;
   const xs=[.5],ys=[.5];
   for(let x=16;x<innerWidth;x+=24)xs.push(x);xs.push(innerWidth-.5);
   for(let y=16;y<innerHeight;y+=24)ys.push(y);ys.push(innerHeight-.5);
   for(const y of ys)for(const x of xs){
    samples++;
    if(!paths.some(({path,bounds,inverse})=>x>=bounds.left&&x<=bounds.right&&y>=bounds.top&&y<=bounds.bottom&&path.isPointInFill(new DOMPoint(x,y).matrixTransform(inverse))))uncovered++;
   }
   return{uncovered,samples};
  });
  assert.equal(coverage.uncovered,0,'actual cloud shapes must cover the center, corners and edges before the realm changes');
  await page.screenshot({path:`.qa/cloud-after-${width}.png`});
  await page.clock.runFor(1400);
  assert.equal(await root.count(),0);
  assert.equal(await page.evaluate(()=>layoutGame.oceanWorld.currentSeaId),5);

  await page.evaluate(()=>{
   const {save,uiManager}=layoutGame;
   save.data.level=30;save.data.upgrades.personalAquarium=2;
   save.data.inventory=[{id:'minnow',speciesId:'minnow',instanceId:'transition-fish',name:'Silver Minnow',type:'fish',rarity:'common'}];
   save.data.aquarium.slottedItemIds=['transition-fish'];save.save();
   void uiManager.openAquariumModal();
  });
  await root.waitFor();
  assert.equal(await root.getAttribute('data-transition-kind'),'aquarium');
  assert.equal(await root.locator('.sea-pearl-bubble').count(),38,'aquariums keep the airy pearls with just four extra bubbles');
  assert.equal(await root.locator('.sea-bubble-ribbon').count(),2);
  assert.equal(await root.locator('.realm-cloud-shape').count(),0);
  await page.clock.runFor(1400);
  await page.waitForFunction(()=>layoutGame.uiManager.sanctuaryPage&&!layoutGame.uiManager.sanctuaryPage.preparing);
  await page.evaluate(()=>{void layoutGame.uiManager.sanctuaryPage.close();});
  await root.waitFor();
  assert.equal(await root.getAttribute('data-transition-kind'),'aquarium','returning from an aquarium also uses bubbles');
  await page.clock.runFor(1400);
  assert.equal(await page.locator('#aquarium-page').count(),0);
  assert.equal(await root.count(),0);

  await page.evaluate(async()=>{
   const {playSeaTransition,playRealmCloudTransition}=await import('/src/ui/SeaTransition.js');
   window.transitionCalls=[];
   playSeaTransition(1,()=>transitionCalls.push('aquarium-mid'),()=>transitionCalls.push('aquarium-done'));
   playRealmCloudTransition(5,()=>transitionCalls.push('cloud-mid'),()=>transitionCalls.push('cloud-done'));
  });
  assert.equal(await root.count(),1,'a replacement transition cleans up the previous overlay');
  await page.clock.runFor(1400);
  assert.deepEqual(await page.evaluate(()=>transitionCalls),['aquarium-mid','aquarium-done','cloud-mid','cloud-done']);
  assert.equal(await root.count(),0);

  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>{layoutGame.uiManager.playCloudTransition(()=>window.reducedCloudDone=true);});
  assert.equal(await root.getAttribute('data-transition-kind'),'cloud');
  assert.equal(await root.locator('.realm-cloud-shape,.sea-pearl-bubble').count(),0);
  await page.clock.runFor(350);
  assert.equal(await page.evaluate(()=>window.reducedCloudDone),true);
  assert.equal(await root.count(),0);
  await page.evaluate(async()=>{const {playSeaTransition}=await import('/src/ui/SeaTransition.js');playSeaTransition(1,()=>window.reducedAquariumDone=true);});
  assert.equal(await root.getAttribute('data-transition-kind'),'aquarium');
  assert.equal(await root.locator('.realm-cloud-shape,.sea-pearl-bubble').count(),0);
  await page.clock.runFor(350);
  assert.equal(await page.evaluate(()=>window.reducedAquariumDone),true);
  assert.equal(await root.count(),0);
  assert.deepEqual(errors,[]);
  console.log(`PASS ${width}px: realm clouds, aquarium entry/exit bubbles, shared interruption cleanup, callback order and reduced motion`);
  await page.close();
 }
} finally {await browser.close();}
