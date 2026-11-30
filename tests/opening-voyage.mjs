import {showManualOpening} from './opening-fixture.mjs';
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5173/';
const browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});

async function open({width=1366,height=900,reducedMotion=false,broken=false,blocked=false,requireMuted=false,muted=false}={}) {
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<500,reducedMotion:reducedMotion?'reduce':'no-preference'}),page=await context.newPage(),errors=[],movieRequests=[];
 page.setDefaultTimeout(16000);page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(request.url().includes('/videos/'))movieRequests.push(request.url());});
 await page.route(/googleapis\.com|cloudfunctions\.net/,route=>route.abort());
 await page.route('**/src/main.js*',async route=>{const response=await route.fetch();await route.fulfill({response,body:await response.text()+'\nwindow.introGame={save,accountManager,uiManager,hook,oceanWorld,gameLoop,npcSystem,soundManager,update,render,getState:()=>gameState};'});});
 if(broken)await page.route('**/videos/**',route=>route.abort());
 if(blocked)await page.addInitScript(()=>{HTMLMediaElement.prototype.play=function(){return Promise.reject(new DOMException('Gesture needed','NotAllowedError'));};});
 if(requireMuted)await page.addInitScript(()=>{const original=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){return this.muted?original.call(this):Promise.reject(new DOMException('Muted playback only','NotAllowedError'));};});
 if(muted)await page.addInitScript(()=>localStorage.setItem('seven_seas_fishing_save_v2',JSON.stringify({settings:{isMuted:true,musicVolume:.35}})));
 await page.goto(base);await page.waitForFunction(()=>window.introGame);
 await page.evaluate(()=>{window.introGame.npcSystem.encounterCooldown=1e9;});
 assert.equal(movieRequests.length,0,'title screen must not download the movie');
 return {context,page,errors,movieRequests};
}
async function tutorialThenSail(page) {
 await page.waitForFunction(()=>!document.getElementById('opening-voyage')&&!window.introGame.uiManager.introPlaying);
 await page.locator('#btn-tutorial-ready').waitFor();await page.locator('#btn-tutorial-ready').click();
 assert.equal(await page.evaluate(()=>window.introGame.getState()),'SURFACE_IDLE');
}
try {
 for(const size of [{width:1366,height:900},{width:390,height:844},{width:320,height:568},{width:844,height:390}]) {
  const {context,page,errors,movieRequests}=await open(size);await page.click('#btn-guest-start');await showManualOpening(page);await page.locator('#opening-voyage-begin').click();
  await page.waitForFunction(()=>document.getElementById('opening-voyage')?.dataset.phase==='film'&&!document.querySelector('video').paused&&document.querySelector('video').currentTime>.2);
  assert.equal(await page.locator('#opening-voyage').evaluate(n=>n.matches(':modal')),true);
  assert.equal(await page.locator('#btn-tutorial-ready').isVisible(),false);
  assert.ok(movieRequests.length>0);
  const movie=await page.locator('video').evaluate(v=>({width:v.videoWidth,height:v.videoHeight,duration:v.duration,inline:v.playsInline}));
  assert.deepEqual({width:movie.width,height:movie.height,inline:movie.inline},{width:1280,height:720,inline:true});assert.ok(movie.duration>30&&movie.duration<32);
  const before=await page.evaluate(()=>({wave:window.introGame.oceanWorld.waveTimer,hook:window.introGame.hook.y,casts:window.introGame.save.data.stats.totalCasts}));
  await page.keyboard.press('i');await page.waitForTimeout(200);
  assert.deepEqual(await page.evaluate(()=>({wave:window.introGame.oceanWorld.waveTimer,hook:window.introGame.hook.y,casts:window.introGame.save.data.stats.totalCasts})),before);
  assert.equal(await page.evaluate(()=>window.introGame.soundManager.isMuted),true);
  const bounds=await page.locator('#opening-voyage button').evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length).map(n=>{const r=n.getBoundingClientRect();return{height:r.height,left:r.left,right:r.right,top:r.top,bottom:r.bottom};}));
  assert.ok(bounds.every(r=>r.height>=44&&r.left>=0&&r.right<=size.width&&r.top>=0&&r.bottom<=size.height));
  await page.locator('#opening-voyage-play').click();assert.equal(await page.locator('video').evaluate(v=>v.paused),true);
  const time=await page.locator('video').evaluate(v=>v.currentTime);await page.waitForTimeout(150);assert.ok(Math.abs(await page.locator('video').evaluate(v=>v.currentTime)-time)<.05);
  await page.locator('#opening-voyage-play').click();await page.waitForFunction(()=>!document.querySelector('video').paused);
  const wasMuted=await page.locator('video').evaluate(v=>v.muted);await page.locator('#opening-voyage-sound').click();assert.equal(await page.locator('video').evaluate(v=>v.muted),!wasMuted);
  await page.locator('video').evaluate(v=>new Promise(resolve=>{v.addEventListener('seeked',resolve,{once:true});v.currentTime=5;}));
  await page.screenshot({path:`.qa/opening-voyage-${size.width}x${size.height}.png`});
  if(size.width===844)await page.keyboard.press('Escape');else await page.locator('#opening-voyage-skip').click();
  await tutorialThenSail(page);
  assert.equal(await page.evaluate(()=>window.introGame.save.data.settings.hasSeenOpeningVoyage),true);
  assert.equal(await page.evaluate(()=>window.introGame.soundManager.isMuted),false);
  await page.reload();await page.click('#btn-guest-start');await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
  assert.equal(await page.locator('#opening-voyage').count(),0);
  if(size.width===1366||size.width===390){await page.mouse.click(size.width*.76,500);await page.waitForFunction(()=>window.introGame.hook.depthMeters>2);await page.locator('#btn-manual-reel-up:visible, #touch-controls button:visible').click();await page.locator('#btn-keep-all-catches').waitFor({timeout:25000});}
  assert.deepEqual(errors,[]);console.log(`PASS opening ${size.width}x${size.height}: actual video, deferred download, frozen simulation/audio, controls and bounds, skip/Escape, tutorial, durable first visit and working cast/reel`);await context.close();
 }
 // Real registration handler and AccountManager, using an isolated fake cloud.
 {
  const {context,page,errors}=await open({width:390});
  await page.evaluate(()=>{const a=window.introGame.accountManager;a.loadCloud=async()=>({authenticate:async()=>({uid:'intro-test-new-captain',createdAt:1}),readCloudSave:async()=>null,writeCloudSave:async()=>1,logoutCloud:async()=>{}});});
  await page.click('#tab-auth-register');await page.fill('#auth-reg-user','IntroCaptain');await page.fill('#auth-reg-pass','test-local-only');await page.click('#btn-auth-register');await showManualOpening(page);await page.locator('#opening-voyage-begin').click();
  await page.waitForFunction(()=>document.getElementById('opening-voyage-video')?.currentTime>.2);
  await page.locator('video').evaluate(v=>{v.currentTime=v.duration-.25;});await tutorialThenSail(page);
  const data=await page.evaluate(()=>({user:window.introGame.accountManager.getCurrentUser(),settings:window.introGame.save.data.settings,guest:JSON.parse(localStorage.getItem('seven_seas_fishing_save_v2')||'{}')}));
  assert.equal(data.user,'IntroCaptain');assert.equal(data.settings.hasSeenOpeningVoyage,true);assert.ok(!data.guest.settings?.hasSeenOpeningVoyage);
  assert.deepEqual(errors,[]);console.log('PASS registration opening: actual account creation path, natural video ending, tutorial follows, account-specific saved completion');await context.close();
 }
 for(const options of [{broken:true},{blocked:true},{reducedMotion:true},{requireMuted:true},{muted:true}]){
  const {context,page,errors}=await open(options);await page.click('#btn-guest-start');await showManualOpening(page);
  if(!options.broken){await page.locator('#opening-voyage').waitFor();await page.locator('#opening-voyage-begin').click();if(options.blocked)await page.getByText('Press Play to begin, or skip to the sea.').waitFor();
   if(options.requireMuted||options.muted){await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.1);assert.equal(await page.locator('video').evaluate(v=>v.muted),true);}
   await page.keyboard.press('Escape');}
  await tutorialThenSail(page);assert.equal(await page.evaluate(()=>window.introGame.soundManager.isMuted),!!options.muted);assert.deepEqual(errors,[]);await context.close();
 }
 console.log('PASS opening fallbacks: unavailable media, blocked autoplay, reduced motion and keyboard exit never strand the player');
 {
  const {context,page,errors}=await open();await page.clock.install();await page.click('#btn-guest-start');await showManualOpening(page);await page.locator('#opening-voyage-begin').click();
  await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.2);await page.locator('#opening-voyage-play').click();
  await page.locator('video').evaluate(v=>v.dispatchEvent(new Event('waiting')));
  await page.clock.fastForward(13000);await page.clock.runFor(300);
  assert.equal(await page.locator('#opening-voyage').count(),1);assert.equal(await page.locator('video').evaluate(v=>v.paused),true);
  await page.locator('#opening-voyage-skip').click();await page.clock.runFor(300);await tutorialThenSail(page);
  assert.deepEqual(errors,[]);await context.close();
 }
 {
  const {context,page,errors,movieRequests}=await open();await context.setOffline(true);await page.click('#btn-guest-start');
  await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');assert.equal(await page.evaluate(()=>introGame.getState()),'SURFACE_IDLE');assert.equal(await page.locator('#btn-tutorial-ready').count(),0);assert.equal(movieRequests.length,0);assert.deepEqual(errors,[]);await context.close();
 }
 console.log('PASS opening resilience: a paused film survives delayed buffering, and a fresh offline guest can start without a video download');
} finally {await browser.close();}
