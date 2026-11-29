import {showManualOpening} from './opening-fixture.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5173/';
const audioOnly=await readFile(new URL('./fixtures/opening-audio-only.webm',import.meta.url));
const browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});
async function open({width=1366,old=false,nonmodal=false,audio=false,broken=false,legacy=false,missingFrames=false,zeroFrameStats=false,noCurrentData=false}={}){
 const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
 await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
 await page.route('**/src/main.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.introGame={save,accountManager,uiManager,hook,oceanWorld,gameLoop,soundManager};'});});
 if(old)await page.addInitScript(()=>{localStorage.setItem('ssf_accounts_v1',JSON.stringify({oldcaptain:{username:'OldCaptain',cloudUid:'old-test-uid'}}));localStorage.setItem('ssf_active_session_v1',JSON.stringify({username:'OldCaptain'}));localStorage.setItem('ssf_save_user_oldcaptain',JSON.stringify({level:80,coins:7654321,currentSea:6,settings:{hasSeenOpeningVoyage:true,hasSeenTutorial:true,hasStartedAdventure:true},stats:{totalCasts:35,totalFishCaught:20}}));});
 if(nonmodal)await page.addInitScript(()=>HTMLDialogElement.prototype.showModal=function(){this.show();});
 if(legacy)await page.addInitScript(()=>{HTMLDialogElement.prototype.showModal=undefined;HTMLVideoElement.prototype.requestVideoFrameCallback=undefined;});
 if(zeroFrameStats)await page.addInitScript(()=>{HTMLVideoElement.prototype.requestVideoFrameCallback=undefined;HTMLVideoElement.prototype.getVideoPlaybackQuality=()=>({totalVideoFrames:0,droppedVideoFrames:0});});
 if(noCurrentData)await page.addInitScript(()=>Object.defineProperty(HTMLMediaElement.prototype,'readyState',{get:()=>0}));
 if(missingFrames)await page.addInitScript(()=>{const original=HTMLVideoElement.prototype.requestVideoFrameCallback;HTMLVideoElement.prototype.requestVideoFrameCallback=function(callback){return original.call(this,(...args)=>{if(!this.currentSrc.endsWith('.mp4'))callback(...args);});};});
 await page.addInitScript(()=>{window.unseenAudio=0;setInterval(()=>{const v=document.querySelector('#opening-voyage-video');if(v&&!v.muted&&v.currentTime>.02&&!document.getElementById('opening-voyage').classList.contains('opening-film-playing'))window.unseenAudio++;},20);});
 if(audio)await page.route('**/videos/*.mp4',r=>r.fulfill({contentType:'audio/webm',body:audioOnly}));
 if(broken)await page.route('**/videos/**',r=>r.abort());
 await page.goto(base);await page.waitForFunction(()=>window.introGame);
 return{context,page,errors};
}
async function picture(page){
 await page.waitForFunction(()=>document.querySelector('video')?.videoWidth>0&&document.querySelector('video')?.currentTime>.5&&document.getElementById('opening-voyage')?.classList.contains('opening-film-playing'));
 return page.locator('video').evaluate(v=>{const c=document.createElement('canvas');c.width=160;c.height=90;const ctx=c.getContext('2d');ctx.drawImage(v,0,0,160,90);const p=ctx.getImageData(0,0,160,90).data;let light=0;for(let i=0;i<p.length;i+=4)if(Math.max(p[i],p[i+1],p[i+2])>24)light++;const r=v.getBoundingClientRect(),top=document.elementFromPoint(innerWidth/2,innerHeight/2);return{light,above:document.getElementById('opening-voyage').contains(top),width:r.width,height:r.height};});
}
try{
 for(const width of [1366,390]){
  const{context,page,errors}=await open({width,old:true,nonmodal:width===390});
  const old=await page.evaluate(()=>localStorage.getItem('ssf_save_user_oldcaptain'));
  await page.evaluate(()=>{const a=window.introGame.accountManager;a.loadCloud=async()=>({authenticate:async()=>({uid:'new-picture-test',createdAt:1}),readCloudSave:async()=>null,writeCloudSave:async()=>1,logoutCloud:async()=>{}});});
  await page.click('#btn-auth-switch-account');await page.click('#tab-auth-register');await page.fill('#auth-reg-user','NewPictureCaptain');await page.fill('#auth-reg-pass','local-test-only');await page.click('#btn-auth-register');await showManualOpening(page);await page.locator('#opening-voyage-begin').click();
  const frame=await picture(page);assert.ok(frame.light>1000,'the intro has real picture pixels');assert.ok(frame.above,'intro must cover the old account scene');assert.equal(frame.width,width);assert.equal(frame.height,900);
  assert.equal(await page.locator('#game-canvas').evaluate(n=>getComputedStyle(n).visibility),'hidden','old account Canvas is hidden during the film');
  assert.equal(await page.evaluate(()=>window.introGame.accountManager.activeUser),'NewPictureCaptain');assert.equal(await page.evaluate(()=>window.introGame.save.data.currentSea),1);
  await page.screenshot({path:`.qa/opening-switch-picture-${width}.png`});await page.locator('#opening-voyage-skip').click();await page.locator('#btn-tutorial-ready').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('ssf_save_user_oldcaptain')),old,'old captain progress remains intact');
  assert.equal(await page.locator('#game-canvas').evaluate(n=>getComputedStyle(n).visibility),'visible');
  await page.evaluate(()=>window.introGame.uiManager.openSettings());await page.locator('#btn-rewatch-opening').click();await page.locator('#opening-voyage-begin').click();assert.ok((await picture(page)).light>1000);
  assert.equal(await page.locator('#opening-voyage').evaluate(node=>node.contains(document.activeElement)),true,'keyboard focus stays in the intro when the story button disappears');await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!document.getElementById('opening-voyage'));assert.equal(await page.evaluate(()=>window.introGame.uiManager.activeModal),'settings');
  assert.deepEqual(errors,[]);console.log(`PASS opening picture ${width}px: old-to-new account transition, actual visible frames, fallback dialog stacking, saved progress, Skip and Settings replay`);await context.close();
 }
 {
  const{context,page,errors}=await open({audio:true});await page.click('#btn-guest-start');await showManualOpening(page);await page.locator('#opening-voyage-begin').click();
  await page.waitForFunction(()=>document.querySelector('video')?.currentSrc.endsWith('.webm'));
  assert.ok((await picture(page)).light>1000,'audio-only MP4 recovers with a real fallback picture');
  assert.equal(await page.evaluate(()=>window.introGame.save.data.settings.hasSeenOpeningVoyage),false);await page.screenshot({path:'.qa/opening-fallback-picture.png'});
  assert.equal(await page.evaluate(()=>window.unseenAudio),0,'a missing picture never plays audible sound');
  await page.locator('#opening-voyage-skip').click();await page.locator('#btn-tutorial-ready').waitFor();assert.deepEqual(errors,[]);console.log('PASS audio-only recovery: a stream with zero picture frames is replaced, actual fallback pixels appear and completion waits');await context.close();
 }
 for(const options of [{legacy:true},{missingFrames:true},{zeroFrameStats:true}]){
  const{context,page,errors}=await open(options);await page.click('#btn-guest-start');await showManualOpening(page);await page.locator('#opening-voyage-begin').click();
  if(options.missingFrames)await page.waitForFunction(()=>document.querySelector('video')?.currentSrc.endsWith('.webm'));
  assert.ok((await picture(page)).light>1000);assert.equal(await page.evaluate(()=>window.unseenAudio),0);
  await page.locator('#opening-voyage-skip').click();await page.locator('#btn-tutorial-ready').waitFor();assert.deepEqual(errors,[]);
  console.log(`PASS picture compatibility: ${options.legacy?'missing native dialog/frame APIs use visible, focused fallback':options.zeroFrameStats?'unimplemented frame counters still recognize real decoded video':'stalled picture callbacks recover through the alternate codec'}`);await context.close();
 }
 {
  const{context,page,errors}=await open({zeroFrameStats:true,noCurrentData:true});await page.click('#btn-guest-start');await showManualOpening(page);await page.locator('#opening-voyage-begin').click();
  await page.waitForFunction(()=>!document.getElementById('opening-voyage'),{},{timeout:16000});await page.locator('#btn-tutorial-ready').waitFor();
  const settings=await page.evaluate(()=>window.introGame.save.data.settings);assert.equal(settings.hasSeenOpeningVoyage,false);assert.equal(settings.openingVoyagePending,true);assert.equal(await page.evaluate(()=>window.unseenAudio),0);
  assert.deepEqual(errors,[]);console.log('PASS unsupported decoder: an advancing clock without current picture data never unmutes or traps the captain');await context.close();
 }
 {
  const{context,page,errors}=await open({broken:true});await page.click('#btn-guest-start');await showManualOpening(page);await page.locator('#btn-tutorial-ready').waitFor();await page.waitForFunction(()=>!window.introGame.uiManager.introPlaying);
  const settings=await page.evaluate(()=>window.introGame.save.data.settings);assert.equal(settings.hasSeenOpeningVoyage,false);assert.equal(settings.openingVoyagePending,true);
  assert.deepEqual(errors,[]);console.log('PASS failed opening: tutorial remains accessible and the unwatched film can retry');await context.close();
 }
}finally{await browser.close();}
