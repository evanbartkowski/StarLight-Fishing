import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5173/';
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 for(const options of [
  {width:1366},{width:390},{width:320},{width:844,height:390},
  {width:1366,register:true},{width:390,register:true},
  {width:390,pending:true},{width:390,offline:true},
 ]) {
  const {width,height=900,register=false,pending=false,offline=false}=options;
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<500,serviceWorkers:'block'}),page=await context.newPage(),errors=[],movies=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.url().includes('/videos/'))movies.push(r.url());});
  await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
  await page.route('**/src/main.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.firstPlay={save,accountManager,uiManager,hook,npcSystem,soundManager,getState:()=>gameState};'});});
  if(pending)await page.addInitScript(()=>localStorage.setItem('seven_seas_fishing_save_v2',JSON.stringify({coins:4321,settings:{openingVoyagePending:true,isMuted:true,musicVolume:.23},stats:{totalCasts:1}})));
  await page.goto(base);await page.waitForFunction(()=>window.firstPlay);
  await page.evaluate(()=>firstPlay.npcSystem.encounterCooldown=1e9);
  if(offline)await context.setOffline(true);
  if(register){
   await page.evaluate(()=>firstPlay.accountManager.loadCloud=async()=>({authenticate:async()=>({uid:'first-play-test-captain',createdAt:1}),readCloudSave:async()=>null,writeCloudSave:async()=>1,logoutCloud:async()=>{}}));
   await page.locator('#tab-auth-register').click();await page.locator('#auth-reg-user').fill('DirectCaptain');await page.locator('#auth-reg-pass').fill('test-local-only');await page.locator('#btn-auth-register').click();
  }else await page.locator('#btn-guest-start').click();
  await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
  assert.equal(await page.locator('#opening-voyage').count(),0,'first play never opens the message or movie');
  assert.equal(await page.locator('video').count(),0);
  assert.deepEqual(movies,[],'first play never requests opening media');
  assert.equal(await page.evaluate(()=>!!firstPlay.uiManager.introPlaying),false);
  assert.equal(await page.locator('#game-canvas').evaluate(c=>getComputedStyle(c).visibility),'visible');
  assert.equal(await page.locator('#btn-tutorial-ready').count(),0,'first play starts directly with contextual guidance');
  await page.locator('#voyage-objective:not([hidden])').waitFor();
  assert.equal(await page.evaluate(()=>firstPlay.getState()),'SURFACE_IDLE');
  const result=await page.evaluate(()=>({user:firstPlay.accountManager.getCurrentUser(),settings:firstPlay.save.data.settings,coins:firstPlay.save.data.coins,muted:firstPlay.soundManager.isMuted}));
  assert.equal(result.settings.hasStartedAdventure,true);assert.equal(result.settings.openingVoyagePending,false);
  assert.equal(result.settings.hasSeenOpeningVoyage,false,'skipping automatic onboarding does not pretend the film was watched');
  if(register)assert.equal(result.user,'DirectCaptain');
  if(pending){assert.equal(result.coins,4321);assert.equal(result.muted,true);assert.equal(result.settings.musicVolume,.23);}
  if(!offline){await page.reload();await page.locator(register?'#btn-welcome-start':'#btn-guest-start').click();await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');assert.equal(await page.locator('#opening-voyage').count(),0);assert.deepEqual(movies,[]);}
  assert.deepEqual(errors,[]);
  console.log(`PASS direct first play ${width}x${height}: ${register?'registration':pending?'legacy pending intro':offline?'offline guest':'fresh guest'}, guided cast, no handbook/message/movie/download, saved preferences and returning entry`);
  await context.close();
 }
}finally{await browser.close();}
