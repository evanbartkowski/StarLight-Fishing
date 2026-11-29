import {showManualOpening} from './opening-fixture.mjs';
import assert from 'node:assert/strict';import {chromium} from '@playwright/test';
const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5173/',browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});
async function open({width=1366,height=900,register=false,reduced=false,denied=false,nativeVideo=false}={}){
 const context=await browser.newContext({viewport:{width,height},serviceWorkers:'block',reducedMotion:reduced?'reduce':'no-preference'}),page=await context.newPage(),errors=[];page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
 await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
 await page.route('**/src/main.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.cinemaGame={save,uiManager,accountManager,hook,oceanWorld,gameLoop,getState:()=>gameState};'});});
 if(denied)await page.addInitScript(()=>Element.prototype.requestFullscreen=()=>Promise.reject(new DOMException('Fullscreen denied','NotAllowedError')));
 if(nativeVideo)await page.addInitScript(()=>{Element.prototype.requestFullscreen=undefined;HTMLElement.prototype.webkitRequestFullscreen=undefined;Object.defineProperty(HTMLVideoElement.prototype,'webkitDisplayingFullscreen',{get(){return!!this._nativeFullscreen;}});HTMLVideoElement.prototype.webkitEnterFullscreen=function(){this._nativeFullscreen=true;this.dispatchEvent(new Event('webkitbeginfullscreen'));};HTMLVideoElement.prototype.webkitExitFullscreen=function(){this._nativeFullscreen=false;this.dispatchEvent(new Event('webkitendfullscreen'));};});
 await page.goto(base);await page.waitForFunction(()=>window.cinemaGame);await page.evaluate(()=>window.cinemaGame.save.data.settings.isMuted=true);
 if(register){await page.evaluate(()=>window.cinemaGame.accountManager.loadCloud=async()=>({authenticate:async()=>({uid:'cinema-local-captain',createdAt:1}),readCloudSave:async()=>null,writeCloudSave:async()=>1,logoutCloud:async()=>{}}));await page.click('#tab-auth-register');await page.fill('#auth-reg-user','PromiseCaptain');await page.fill('#auth-reg-pass','local-test-only');await page.click('#btn-auth-register');}
 else await page.click('#btn-guest-start');
 await showManualOpening(page,'cinemaGame');await page.locator('#opening-voyage').waitFor();return{context,page,errors};
}
try{
 for(const size of [{width:1366,height:900},{width:390,height:844,register:true},{width:320,height:568},{width:844,height:390,reduced:true}]){
  const{context,page,errors}=await open(size);
  assert.equal(await page.locator('#opening-voyage').getAttribute('data-phase'),'prologue');assert.equal(await page.locator('.opening-promise-line').count(),3);
  assert.match(await page.locator('#opening-voyage-prologue').innerText(),/Somewhere beneath these endless waters,\s+the stars are still dreaming\./);
  await page.waitForFunction(()=>{const art=document.querySelector('.opening-ocean-art');return art?.complete&&art.naturalWidth>1000;});
  const lettering=await page.locator('.opening-promise-line').first().evaluate(node=>({color:getComputedStyle(node).color,glow:getComputedStyle(node).textShadow}));
  assert.match(lettering.color,/rgb\(25[0-5], (19\d|2\d\d), (1[0-9]\d|\d\d)\)/,'opening lettering must have a warm gold base');assert.notEqual(lettering.glow,'none');
  assert.equal(await page.locator('video').evaluate(v=>v.paused),true);assert.equal(await page.locator('#game-canvas').evaluate(n=>getComputedStyle(n).visibility),'hidden');
  if(size.width===1366){
   await page.waitForFunction(()=>{const lines=[...document.querySelectorAll('.opening-promise-line')];return Number(getComputedStyle(lines[0]).opacity)>.99&&Number(getComputedStyle(lines[1]).opacity)<.05;});
   await page.screenshot({path:'.qa/cinema-first-thought-1366.png'});
  }
  await page.clock.install();await page.clock.fastForward(8000);assert.equal(await page.locator('#opening-voyage').getAttribute('data-phase'),'prologue','the slower reading sequence must still be active after eight seconds');
  await page.locator('#opening-voyage-play').click();await page.clock.fastForward(18000);assert.equal(await page.locator('#opening-voyage').getAttribute('data-phase'),'prologue');
  assert.ok((await page.locator('.opening-promise-line').evaluateAll(ns=>ns.map(n=>Number(getComputedStyle(n).opacity)))).every(o=>o>.99));
  const bounds=await page.locator('#opening-voyage button').evaluateAll(ns=>ns.filter(n=>n.getClientRects().length).map(n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,bottom:r.bottom,height:r.height};}));assert.ok(bounds.every(r=>r.x>=0&&r.right<=size.width&&r.y>=0&&r.bottom<=size.height&&r.height>=44));
  const copyBounds=await page.locator('.opening-promise-content').boundingBox();assert.ok(copyBounds.y>=60&&copyBounds.y+copyBounds.height<=size.height-65,'the story and begin button must fit between the controls');
  await page.screenshot({path:`.qa/cinema-promise-${size.width}.png`});
  await page.locator('#opening-voyage-fullscreen').click();await page.waitForFunction(()=>document.fullscreenElement?.classList.contains('opening-film-frame'));assert.equal(await page.locator('#opening-voyage-fullscreen').getAttribute('aria-pressed'),'true');
  if(size.width===1366){await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.fullscreenElement);assert.equal(await page.locator('#opening-voyage').count(),1);await page.locator('#opening-voyage-fullscreen').click();await page.waitForFunction(()=>document.fullscreenElement?.classList.contains('opening-film-frame'));}
  await page.locator('#opening-voyage-fullscreen').click();await page.waitForFunction(()=>!document.fullscreenElement);
  await page.locator('#opening-voyage-play').click();await page.locator('#opening-voyage-begin').click();await page.waitForFunction(()=>document.getElementById('opening-voyage')?.dataset.phase==='film'&&document.querySelector('video').currentTime>.2);
  await page.locator('#opening-voyage-fullscreen').click();await page.waitForFunction(()=>document.fullscreenElement?.classList.contains('opening-film-frame'));
  await page.screenshot({path:`.qa/cinema-fullscreen-${size.width}.png`});
  await page.locator('#opening-voyage-skip').click();
  if(!size.reduced){await page.waitForFunction(()=>document.getElementById('opening-voyage')?.dataset.phase==='revealing');assert.equal(await page.locator('#game-canvas').evaluate(n=>getComputedStyle(n).visibility),'visible');assert.equal(await page.evaluate(()=>window.cinemaGame.uiManager.introPlaying),true);assert.equal(await page.locator('#btn-tutorial-ready').count(),1);}
  await page.waitForFunction(()=>!document.getElementById('opening-voyage')&&!window.cinemaGame.uiManager.introPlaying);assert.equal(await page.evaluate(()=>document.fullscreenElement),null);await page.locator('#btn-tutorial-ready').click();
  assert.equal(await page.evaluate(()=>window.cinemaGame.getState()),'SURFACE_IDLE');assert.equal(await page.evaluate(()=>window.cinemaGame.save.data.settings.hasSeenOpeningVoyage),true);
  await page.evaluate(()=>window.cinemaGame.uiManager.openSettings());await page.locator('#btn-rewatch-opening').getByText(/Replay/).waitFor();await page.locator('#btn-rewatch-opening').click();assert.equal(await page.locator('#opening-voyage').getAttribute('data-phase'),'prologue');await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.getElementById('opening-voyage'));assert.equal(await page.evaluate(()=>window.cinemaGame.uiManager.activeModal),'settings');
  assert.deepEqual(errors,[]);console.log(`PASS cinematic intro ${size.width}x${size.height}: three-line promise, paused reading, native fullscreen enter/exit, contained film, black handoff, prepared tutorial, reduced motion and replay`);await context.close();
 }
 for(const options of [{denied:true},{nativeVideo:true}]){
  const{context,page,errors}=await open(options);await page.locator('#opening-voyage-begin').click();await page.waitForFunction(()=>document.getElementById('opening-voyage')?.dataset.phase==='film');await page.locator('#opening-voyage-fullscreen').click();
  if(options.nativeVideo){assert.equal(await page.locator('video').evaluate(v=>v.webkitDisplayingFullscreen),true);await page.locator('#opening-voyage-fullscreen').click();assert.equal(await page.locator('video').evaluate(v=>v.webkitDisplayingFullscreen),false);}
  else assert.match(await page.locator('#opening-voyage-status').innerText(),/fullscreen/i);
  await page.locator('#opening-voyage-skip').click();await page.waitForFunction(()=>!document.getElementById('opening-voyage'));assert.deepEqual(errors,[]);await context.close();
 }
 console.log('PASS fullscreen fallbacks: a denied request keeps inline playback usable; native WebKit video entry and exit work');
}finally{await browser.close();}
