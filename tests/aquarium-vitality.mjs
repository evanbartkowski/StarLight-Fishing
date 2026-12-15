import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {openExpandedAquarium} from './aquarium-expansion-fixture.mjs';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{for(const width of [1280,390]){
 const p=await browser.newPage({viewport:{width,height:850},hasTouch:width===390}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.aquariumTransitions=0;new MutationObserver(changes=>{for(const c of changes)for(const n of c.addedNodes)if(n.id==='realm-cloud-transition')window.aquariumTransitions++;}).observe(document,{childList:true,subtree:true});});
 await openExpandedAquarium(p);
 assert.ok(await p.evaluate(()=>window.aquariumTransitions)>=1,'every aquarium entry has bubbles');
 await p.waitForSelector('#realm-cloud-transition',{state:'detached'});
    await p.evaluate(()=>{const a=layoutGame.uiManager.sanctuaryPage,s=a.state;s.rewards=[{id:'test-gift',kind:'gem',amount:2,x:.55,y:.65}];a.save.data.aquarium.sanctuary=structuredClone(s);a.save.save();});
 const canvas=p.locator('#aquarium-canvas'),position={x:width*.55,y:850*.65};
 if(width===390){
  await canvas.tap({position});
  assert.ok(await p.evaluate(()=>layoutGame.uiManager.sanctuaryPage.scene.crystalPulse),'touch triggers crystal light');
 }else{
  await canvas.hover({position});
  await p.waitForFunction(()=>layoutGame.uiManager.sanctuaryPage.scene.hoveredRewardId==='test-gift');
  await canvas.click({position});
 }
 await p.waitForFunction(()=>!layoutGame.save.data.aquarium.sanctuary.rewards.length);
 assert.equal(await p.locator('#aq-status').innerText(),'','collecting gifts does not open the large generic notification');
    assert.equal(await p.evaluate(()=>layoutGame.uiManager.sanctuaryPage.scene.labels.some(l=>l.text==='+2 Gems')),true);
 await p.evaluate(()=>{const a=layoutGame.uiManager.sanctuaryPage,t=a.controller.now();a.state.nests.push({id:'notice-baby',speciesId:'minnow',hatchesAt:t+1200,createdAt:t-100,generation:1,parents:[],mutation:null});a.save.data.aquarium.sanctuary=structuredClone(a.state);a.save.save();a.controller.schedule();});
 await p.locator('.aq-life-notice').waitFor();assert.match(await p.locator('.aq-life-notice').innerText(),/born|hatched/i);
 await p.locator('[data-life-dismiss]').click();await p.evaluate(async()=>{const {breedingRules,HOUR}=await import('/functions/shared/SanctuaryModel.js');const a=layoutGame.uiManager.sanctuaryPage,c=a.state.fish['notice-baby'];c.growthBonus=breedingRules({id:'minnow'}).growthHours*HOUR-(a.controller.now()-c.bornAt)-1200;c.hunger=1;c.happiness=1;a.save.data.aquarium.sanctuary=structuredClone(a.state);a.save.save();a.controller.schedule();});
 await p.locator('.aq-life-notice').waitFor();assert.match(await p.locator('.aq-life-notice').innerText(),/adult/i);await p.locator('[data-life-dismiss]').click();
 await p.locator('[data-panel="shop"]').click();await p.waitForFunction(()=>getComputedStyle(document.getElementById('aq-panel')).opacity==='1');await p.screenshot({path:`.qa/aquarium-vitality-panel-${width}.png`});await p.locator('#aq-collapse').click();
 const motion=await p.evaluate(()=>{const s=layoutGame.uiManager.sanctuaryPage.scene;cancelAnimationFrame(s.raf);let modes=new Set();for(let i=0;i<7200;i++){s.update(1/60,100+i/60);for(const a of s.actors.values())if(a.behavior?.kind)modes.add(a.behavior.kind);}s.draw(220);return{modes:[...modes],finite:[...s.actors.values()].every(a=>Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=0&&a.x<=s.w&&a.y>=0&&a.y<=s.h),particles:s.water.wakes?.length||0};});
 assert.ok(motion.modes.length>=2,'fish have varied occasional behavior');assert.equal(motion.finite,true);assert.ok(motion.particles<=40);await p.screenshot({path:`.qa/aquarium-vitality-water-${width}.png`});
 await p.locator('#aq-exit').click();await p.waitForSelector('#realm-cloud-transition.sea-bubble-transition');await p.waitForSelector('#aquarium-page',{state:'detached'});assert.deepEqual(errors,[]);
 console.log(`PASS aquarium vitality ${width}px: entry/exit bubbles, simple gift amount, birth/adult notifications, varied bounded fish movement and water effects`);await p.close();
}}finally{await browser.close();}
