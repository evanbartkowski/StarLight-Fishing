import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium,webkit} from '@playwright/test';
const safari=process.env.GAME_BROWSER_ENGINE==='webkit';
const browser=await(safari?webkit:chromium).launch({...(safari?{}:{channel:'msedge'}),headless:true});
await mkdir('.qa',{recursive:true});
try{
 for(const options of [{width:1366,height:900,natural:true},{width:390,height:844,reduced:true,natural:true,muted:true},{width:320,height:568,broken:true},{width:844,height:390,blocked:true}]){
  const {width,height,natural=false,reduced=false,muted=false,broken=false,blocked=false}=options,phone=width<500||height<500;
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:phone?3:1,isMobile:phone,hasTouch:phone,reducedMotion:reduced?'reduce':'no-preference',serviceWorkers:'block'}),page=await context.newPage(),errors=[],movies=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/videos/'))movies.push(r.url());});
  await page.addInitScript(()=>{
   globalThis.__introEndingAt=0;globalThis.__introClosedAt=0;
   new MutationObserver(()=>{const intro=document.getElementById('opening-voyage');if(intro?.dataset.phase==='ending'&&!__introEndingAt)__introEndingAt=performance.now();if(!intro&&__introEndingAt&&!__introClosedAt)__introClosedAt=performance.now();}).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['data-phase']});
   globalThis.__voiceDecoded=[];globalThis.__voiceDecodeError='';globalThis.__voiceElements=[];globalThis.__seaElements=[];globalThis.__seaSources=[];
   globalThis.__gameTrackStarts=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(this.src.includes('/sprites/seamusic.mp3'))__gameTrackStarts.push(this.volume);return play.call(this);};
   const AudioNative=Audio;window.Audio=function(...args){const audio=new AudioNative(...args);if(String(args[0]).includes('/audio/first-voyage-'))__voiceElements.push(audio);if(String(args[0]).includes('/audio/voyage-sea-bed-'))__seaElements.push(audio);return audio;};
   if(globalThis.AudioBufferSourceNode){const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(when,...args){if(this.buffer?.duration>24.9&&this.buffer?.duration<25.1){const item={source:this,when,active:true};__seaSources.push(item);this.addEventListener('ended',()=>item.active=false);}return start.call(this,when,...args);};}
   if(typeof AudioContext==='undefined')return;const decode=AudioContext.prototype.decodeAudioData;
   AudioContext.prototype.decodeAudioData=function(...args){return decode.apply(this,args).then(buffer=>{__voiceDecoded.push(buffer.duration);return buffer;},error=>{__voiceDecodeError=error.name;throw error;});};
  });
  await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
  await page.route('**/src/main.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.introGame={save,uiManager,hook,npcSystem,soundManager,gameLoop};'});});
  if(broken)await page.route('**/audio/first-voyage-*',r=>r.abort());
  if(blocked)await page.addInitScript(()=>{
   if(typeof AudioContext==='undefined'){globalThis.__introBlocked=true;const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){return __introBlocked?Promise.reject(new DOMException('Gesture required','NotAllowedError')):play.call(this);};return;}
   globalThis.__introBlocked=true;const state=Object.getOwnPropertyDescriptor(AudioContext.prototype,'state')||Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'state'),resume=AudioContext.prototype.resume;
   Object.defineProperty(AudioContext.prototype,'state',{configurable:true,get(){return __introBlocked?'suspended':state.get.call(this);}});
   AudioContext.prototype.resume=function(){return __introBlocked?Promise.resolve():resume.call(this);};
  });
  await page.addInitScript(muted=>{if(!localStorage.getItem('seven_seas_fishing_save_v2'))localStorage.setItem('seven_seas_fishing_save_v2',JSON.stringify({settings:{isMuted:muted,musicVolume:.23,sfxVolume:.41}}));},muted);
  await page.goto(process.env.GAME_TEST_URL||'http://127.0.0.1:5173/');await page.waitForFunction(()=>window.introGame);
  assert.equal(await page.evaluate(()=>introGame.soundManager.currentMusicMode),'menu','refresh selects the welcome playlist before any gesture');
  assert.match(await page.evaluate(()=>introGame.soundManager.menuMusic.current.src),/viramiller-cosmic-serenade/);
  await page.evaluate(()=>{introGame.npcSystem.encounterCooldown=1e9;});
  const press=async s=>phone?page.locator(s).tap():page.locator(s).click();
  await press('#btn-guest-start');await page.locator('#opening-voyage').waitFor();
  assert.equal(await page.locator('#opening-voyage').getAttribute('data-entry'),'welcome','new captains enter through the welcome-screen descent');
  if(!reduced){
   await page.waitForTimeout(900);
   const entry=await page.locator('#opening-voyage').evaluate(n=>{const scene=n.querySelector('.voyage-entry-scene');return{phase:n.dataset.phase,time:Number(n.dataset.time||0),menu:!!scene?.querySelector('#welcome-popup'),y:scene?new DOMMatrixReadOnly(getComputedStyle(scene).transform).m42:0};});
   assert.ok(entry.phase==='entering'&&entry.menu&&entry.y>25&&entry.time===0,'the actual menu sinks before the narrated timeline begins');
   await page.screenshot({path:`.qa/intro-entry-${safari?'webkit':'chromium'}-${width}.png`});
  }
  assert.equal(await page.locator('#voyage-pause, #voyage-skip').count(),0,'the introduction only exposes its sound control');
  assert.equal(await page.locator('video').count(),0);assert.deepEqual(movies,[]);
  assert.equal(await page.locator('#opening-voyage').evaluate(n=>Math.round(n.getBoundingClientRect().height)),height);
  assert.ok(await page.locator('#game-canvas').evaluate(n=>n.inert));
  if(blocked){await page.locator('#voyage-begin').waitFor();await page.evaluate(()=>{__introBlocked=false;});await press('#voyage-begin');}
  await page.waitForFunction(()=>Number(document.getElementById('opening-voyage')?.dataset.time)>.25).catch(async error=>{throw Error(error.message+' '+JSON.stringify(await page.evaluate(()=>({hidden:document.hidden,phase:document.getElementById('opening-voyage')?.dataset,contextState:introGame.soundManager.audioCtx?.state,contextTime:introGame.soundManager.audioCtx?.currentTime,decoded:__voiceDecoded,decodeError:__voiceDecodeError,media:__voiceElements.map(a=>({time:a.currentTime,paused:a.paused,error:a.error?.code}))}))));});
  assert.equal(await page.locator('.voyage-entry-scene').count(),0,'the entry layer is released after its descent');
  assert.equal(await page.locator('#welcome-popup').evaluate(n=>n.style.display),'none');
  if(natural)assert.ok(await page.evaluate(()=>__voiceDecoded.some(duration=>duration>19&&duration<19.2)||__voiceElements.some(audio=>audio.duration>19&&audio.currentTime>0)),`the supplied voice actually plays: ${await page.evaluate(()=>__voiceDecodeError)}`);
  if(natural)assert.ok(await page.evaluate(()=>__seaSources.some(item=>item.active&&item.source.context.currentTime>item.when)||__seaElements.some(audio=>!audio.paused&&audio.currentTime>0)),'the sea swell must actually play before the first spoken line');
  assert.equal(await page.evaluate(()=>introGame.soundManager.isMuted),true,'game audio cannot compete with the narration');
  const casts=await page.evaluate(()=>introGame.save.data.stats.totalCasts);await page.locator('#game-canvas').evaluate(n=>n.click());assert.equal(await page.evaluate(()=>introGame.save.data.stats.totalCasts),casts);
  if(natural){
   await page.waitForFunction(()=>Number(document.getElementById('opening-voyage')?.dataset.time)>7);
   const time=Number(await page.locator('#opening-voyage').getAttribute('data-time')),frame=await page.locator('.voyage-sky').evaluate(c=>c.toDataURL());
   await page.keyboard.press('Escape');await page.waitForTimeout(350);
   assert.ok(Number(await page.locator('#opening-voyage').getAttribute('data-time'))>time,'Escape does not skip or pause the narration');
   assert.equal(await page.locator('.voyage-sky').evaluate(c=>c.toDataURL())===frame,reduced,'motion changes the scene while reduced motion stays completely still');
   await page.waitForFunction(()=>Number(document.getElementById('opening-voyage')?.dataset.time)>17.4);
   assert.equal(await page.locator('.voyage-word').evaluateAll(nodes=>nodes.filter(n=>Number(getComputedStyle(n).opacity)>.99).length),23);
   await page.screenshot({path:`.qa/intro-final-${safari?'webkit':'chromium'}-${width}.png`});
   if(!reduced){
    await page.waitForFunction(()=>document.querySelector('#opening-voyage')?.dataset.phase==='ending');await page.waitForTimeout(1000);
    const descent=await page.locator('#opening-voyage').evaluate(n=>{const sky=getComputedStyle(n.querySelector('canvas')),m=new DOMMatrixReadOnly(sky.transform);return{y:m.m42,opacity:Number(sky.opacity),black:Number(getComputedStyle(n.querySelector('.voyage-blackout')).opacity)};});
    assert.ok(descent.y>25&&descent.opacity>.5&&descent.black<.5,'the visible sea sinks down before the abyss becomes black');
    await page.screenshot({path:`.qa/intro-abyss-${safari?'webkit':'chromium'}-${width}.png`});
   }
   await page.locator('#opening-voyage').waitFor({state:'detached',timeout:7000});
   const handoff=await page.evaluate(()=>__introClosedAt-__introEndingAt);assert.ok(reduced?handoff<1000:handoff>4700&&handoff<5600,`the abyss descent and gentle reveal overlap the final wave (${handoff} ms, reduced=${reduced})`);
   assert.equal(await page.evaluate(()=>!!introGame.soundManager.introSoundscape&&!introGame.soundManager.introSoundscape.disposed),true,'the sea continues beyond the visual reveal');
  }else{
   await page.locator('#voyage-sound').focus();await page.keyboard.press('Tab');assert.ok(await page.locator('#voyage-sound').evaluate(n=>n===document.activeElement));
   await page.locator('#opening-voyage').waitFor({state:'detached',timeout:26000});
  }
  await page.waitForFunction(()=>!introGame.uiManager.introPlaying&&!introGame.uiManager._launchingGame);
  assert.equal(await page.locator('#game-canvas').evaluate(n=>n.inert),false);
  const settings=await page.evaluate(()=>introGame.save.data.settings);assert.equal(settings.hasSeenCharacterIntroduction,true);assert.equal(settings.musicVolume,.23);assert.equal(settings.sfxVolume,.41);assert.equal(settings.isMuted,muted);
  assert.equal(await page.evaluate(()=>introGame.soundManager.isMuted),muted);
  assert.equal(await page.evaluate(()=>introGame.soundManager.currentMusicMode),'surface');
  assert.ok(await page.evaluate(()=>introGame.soundManager._musicFade?.level<.25),'the game music remains gentle when intro input unlocks');
  assert.ok(await page.evaluate(()=>__gameTrackStarts.length>0&&__gameTrackStarts.every(level=>level===0)),'native game playback starts at silence without a full-volume blip');
  await page.locator('#voyage-objective:not([hidden])').waitFor();
  await page.reload();await page.waitForFunction(()=>window.introGame);assert.equal(await page.evaluate(()=>introGame.soundManager.currentMusicMode),'menu');await press('#btn-guest-start');await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');assert.equal(await page.locator('#opening-voyage').count(),0);
  assert.deepEqual(errors,[]);console.log(`PASS ${safari?'WebKit':'Chromium'} ${width}x${height}: ${natural?'natural narration finish, synchronized words, uninterrupted scene':'natural fallback finish, keyboard focus'}, ${reduced?'static reduced-motion scene, ':''}${broken?'audio failure fallback, ':''}${blocked?'gesture recovery, ':''}safe scene handoff, saved audio preferences, welcome music after refresh, no replay`);await context.close();
 }
}finally{await browser.close();}
