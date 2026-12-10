import assert from 'node:assert/strict';
import {chromium,webkit} from '@playwright/test';
const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5173/';
// This suite checks account eligibility and handoff, with a short media fixture.
// opening-voyage.mjs exercises the complete supplied narration and word clock.
const shortVoice=Buffer.alloc(44+8000*2*3);shortVoice.write('RIFF');shortVoice.writeUInt32LE(shortVoice.length-8,4);shortVoice.write('WAVEfmt ',8);shortVoice.writeUInt32LE(16,16);shortVoice.writeUInt16LE(1,20);shortVoice.writeUInt16LE(1,22);shortVoice.writeUInt32LE(8000,24);shortVoice.writeUInt32LE(16000,28);shortVoice.writeUInt16LE(2,32);shortVoice.writeUInt16LE(16,34);shortVoice.write('data',36);shortVoice.writeUInt32LE(shortVoice.length-44,40);
const safari=process.env.GAME_BROWSER_ENGINE==='webkit';
const browser=await(safari?webkit:chromium).launch({...(safari?{}:{channel:'msedge'}),headless:true});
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
  await page.route('**/audio/first-voyage-*',r=>r.fulfill({status:200,contentType:'audio/wav',body:shortVoice}));
  await page.route('**/src/main.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.firstPlay={save,accountManager,uiManager,hook,npcSystem,soundManager,getState:()=>gameState};'});});
  if(pending)await page.addInitScript(()=>localStorage.setItem('seven_seas_fishing_save_v2',JSON.stringify({coins:4321,settings:{openingVoyagePending:true,isMuted:true,musicVolume:.23},stats:{totalCasts:1}})));
  await page.goto(base);await page.waitForFunction(()=>window.firstPlay);
  await page.evaluate(()=>firstPlay.npcSystem.encounterCooldown=1e9);
  if(offline)await context.setOffline(true);
  if(register){
   await page.evaluate(()=>firstPlay.accountManager.loadCloud=async()=>({authenticate:async()=>{await new Promise(r=>setTimeout(r,500));return{uid:'first-play-test-captain',createdAt:1};},readCloudSave:async()=>null,writeCloudSave:async()=>1,logoutCloud:async()=>{}}));
   await page.locator('#tab-auth-register').click();await page.locator('#auth-reg-user').fill('DirectCaptain');await page.locator('#auth-reg-pass').fill('test-local-only');await page.locator('#btn-auth-register').click();
  }else await page.locator('#btn-guest-start').click();
  await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
  if(!pending){
   await page.locator('#opening-voyage').waitFor();
   assert.equal(await page.locator('#opening-voyage').getAttribute('data-entry'),'welcome');
   assert.equal(await page.evaluate(()=>firstPlay.uiManager.introPlaying),true);
   if(register)await page.waitForFunction(()=>Number(document.querySelector('#opening-voyage')?.dataset.time)>.15);
   assert.equal(await page.locator('#voyage-skip, #voyage-pause').count(),0);
   await page.locator('#opening-voyage').waitFor({state:'detached'});
   await page.locator('#new-captain-welcome').waitFor();
   assert.equal(await page.locator('#new-captain-welcome h2').textContent(),`Welcome to Starlight Fishing, ${register?'DirectCaptain':'Guest Mariner'}!`);
   assert.equal(await page.locator('#new-captain-welcome p').textContent(),'Let the stars guide you.');
   assert.equal(await page.locator('#new-captain-welcome').evaluate(n=>getComputedStyle(n).pointerEvents),'none');
  }else {assert.equal(await page.locator('#opening-voyage').count(),0,'a legacy voyage does not replay an introduction');assert.equal(await page.locator('#new-captain-welcome').count(),0);}
  assert.equal(await page.locator('video').count(),0);
  assert.deepEqual(movies,[],'first play never requests opening media');
  assert.equal(await page.evaluate(()=>!!firstPlay.uiManager.introPlaying),false);
  assert.equal(await page.locator('#game-canvas').evaluate(c=>getComputedStyle(c).visibility),'visible');
  assert.equal(await page.locator('#btn-tutorial-ready').count(),0,'first play starts directly with contextual guidance');
  await page.locator('#voyage-objective:not([hidden])').waitFor();
  assert.equal(await page.evaluate(()=>firstPlay.getState()),'SURFACE_IDLE');
  const result=await page.evaluate(()=>({user:firstPlay.accountManager.getCurrentUser(),settings:firstPlay.save.data.settings,coins:firstPlay.save.data.coins,muted:firstPlay.soundManager.isMuted}));
  assert.equal(result.settings.hasStartedAdventure,true);assert.equal(result.settings.openingVoyagePending,false);
  assert.equal(result.settings.hasSeenOpeningVoyage,false,'the retired film is never marked as watched');
  assert.equal(!!result.settings.hasSeenCharacterIntroduction,!pending);
  assert.equal(!!result.settings.hasSeenCaptainWelcome,!pending);
  if(register)assert.equal(result.user,'DirectCaptain');
  if(pending){assert.equal(result.coins,4321);assert.equal(result.muted,true);assert.equal(result.settings.musicVolume,.23);}
  if(!offline){await page.reload();await page.locator(register?'#btn-welcome-start':'#btn-guest-start').click();await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');assert.equal(await page.locator('#opening-voyage').count(),0);assert.equal(await page.locator('#new-captain-welcome').count(),0);assert.deepEqual(movies,[]);}
  await page.evaluate(()=>firstPlay.uiManager.openSettings());
  assert.equal(await page.locator('#btn-rewatch-opening').count(),0);
  assert.doesNotMatch(await page.locator('#modal-content').textContent(),/Revisit your first voyage|Replay Opening Film/i);
  assert.deepEqual(errors,[]);
  console.log(`PASS character entry ${width}x${height}: ${register?'registration':pending?'legacy pending intro':offline?'offline guest':'fresh guest'}, one-time narrated introduction, clean settings, no retired movie, saved preferences and returning entry`);
  await context.close();
 }
}finally{await browser.close();}
