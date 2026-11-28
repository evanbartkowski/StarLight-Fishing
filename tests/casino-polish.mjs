import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {openLayoutGame} from './browser-layout-fixture.mjs';
const browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});
try{
 for(const width of [1366,390,320]){
  const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message));
  await openLayoutGame(page);
  const hud=await page.evaluate(async()=>{
   const {worldCycle}=await import('/src/systems/WorldCycle.js');const {save,uiManager,hook}=window.layoutGame;
   worldCycle.getGlobalEvent=()=>({active:false});
   for(const tod of ['DAWN','DAY','DUSK','NIGHT'])for(const weather of ['CLEAR','FOG','RAIN']){
    worldCycle.getTimeOfDay=()=>tod;worldCycle.weather=weather;uiManager.updateHUD(hook,'SURFACE_IDLE');
    for(const id of ['hud-time-text','hud-weather-text','hud-weather-badge-icon'])if(!document.getElementById(id).querySelector('svg'))throw Error('Missing HUD illustration '+id);
   }
   worldCycle.getTimeOfDay=()=> 'DAY';worldCycle.weather='CLEAR';uiManager.updateHUD(hook,'SURFACE_IDLE');
   save.checkAchievements();save.data.coins=1000;save.data.gems=10;
   const {CasinoTable}=await import('/src/systems/CasinoTable.js');const spin=CasinoTable.prototype.spin,deal=CasinoTable.prototype.deal;
   window.casinoPocket=7;CasinoTable.prototype.spin=function(bet,stake,cur){return spin.call(this,bet,stake,cur,window.casinoPocket);};
   const card=rank=>({rank,suit:'S',isRed:false});
   window.casinoDeck=[card('10'),card('6'),card('7'),card('9'),card('10')];
   CasinoTable.prototype.deal=function(stake,cur){return deal.call(this,stake,cur,window.casinoDeck);};
   return {emojis:/\p{Extended_Pictographic}/u.test(document.querySelector('.hud-left').textContent),bucket:!!document.querySelector('.basket-icon svg')};
  });assert.equal(hud.emojis,false);assert.equal(hud.bucket,true);
  await page.screenshot({path:`.qa/casino-hud-${width}.png`});
  await page.evaluate(()=>{const g=window.layoutGame;g.oceanWorld.spawnGamblerIsland('right');g.uiManager.openGamblerIslandModal(g.oceanWorld.gamblerIsland);});
  await page.waitForFunction(()=>Number(getComputedStyle(document.getElementById('modal-overlay')).opacity)>=.99);
  assert.equal(await page.locator('[data-rbet]').count(),4);assert.equal(await page.locator('[data-rbet="green"], #roulette-lucky-num').count(),0);
  assert.doesNotMatch(await page.locator('#modal-overlay').innerText(),/Captain Lucky|Floating Parlour/);
  assert.equal(await page.locator('.casino-panel').evaluate(n=>n.scrollWidth>n.clientWidth+1),false);
  await page.screenshot({path:`.qa/casino-roulette-${width}.png`});
  await page.locator('#btn-roulette-spin').click();
  assert.equal(await page.evaluate(()=>window.layoutGame.save.data.coins),1050);
  const first=await page.locator('#roulette-wheel-disc').evaluate(n=>getComputedStyle(n).transform);
  await page.waitForTimeout(180);const later=await page.locator('#roulette-wheel-disc').evaluate(n=>getComputedStyle(n).transform);assert.notEqual(first,later);
  assert.equal(await page.locator('.casino-panel button:not(:disabled), .casino-panel input:not(:disabled)').count(),0);
  await page.waitForFunction(()=>document.querySelector('.roulette-stage')?.dataset.landed==='7');
  assert.match(await page.locator('.casino-result-banner').innerText(),/7 · RED · ODD/);
  await page.screenshot({path:`.qa/casino-landed-${width}.png`});
  await page.locator('[data-casino-cur="gems"]').click();await page.locator('[data-casino-preset="2"]').click();await page.locator('[data-rbet="even"]').click();
  await page.evaluate(()=>window.casinoPocket=26);await page.locator('#btn-roulette-spin').click();assert.equal(await page.evaluate(()=>window.layoutGame.save.data.gems),12);
  await page.locator('#modal-close').click();const afterClose=await page.evaluate(()=>window.layoutGame.save.data.gems);assert.equal(afterClose,12);
  await page.evaluate(()=>{const g=window.layoutGame;g.uiManager.openGamblerIslandModal(g.oceanWorld.gamblerIsland);});
  await page.locator('[data-casino-tab="blackjack"]').click();await page.locator('#btn-bj-deal').click();
  await page.waitForFunction(()=>document.querySelector('.casino-panel')?.dataset.state==='playing');
  assert.equal(await page.locator('.card-back').count(),1);assert.equal(await page.locator('.playing-card').count(),4);
  assert.match(await page.locator('.bj-hand-section').last().innerText(),/17/);
  await page.screenshot({path:`.qa/casino-blackjack-${width}.png`});
  await page.locator('#btn-bj-stand').click();await page.waitForFunction(()=>document.querySelector('.casino-result-banner')?.classList.contains('result-win'));
  assert.equal(await page.evaluate(()=>window.layoutGame.save.data.coins),1100);assert.equal(await page.locator('.card-back').count(),0);
  await page.screenshot({path:`.qa/casino-blackjack-result-${width}.png`});
  await page.locator('#btn-bj-deal').click();await page.waitForFunction(()=>document.querySelector('.casino-panel')?.dataset.state==='playing');
  await page.locator('#modal-close').click();assert.equal(await page.evaluate(()=>window.layoutGame.save.data.coins),1150);assert.equal(await page.evaluate(()=>window.layoutGame.save.data.casinoRound),null);
  await page.evaluate(()=>{const g=window.layoutGame;g.uiManager.openGamblerIslandModal(g.oceanWorld.gamblerIsland);});
  await page.locator('[data-casino-tab="blackjack"]').click();await page.locator('#btn-bj-deal').click();await page.waitForFunction(()=>document.querySelector('.casino-panel')?.dataset.state==='playing');
  await page.reload();await page.waitForFunction(()=>window.layoutGame);await page.click('#btn-guest-start');
  assert.equal(await page.evaluate(()=>window.layoutGame.save.data.coins),1200);assert.equal(await page.evaluate(()=>window.layoutGame.save.data.casinoRound),null);
  if(width===1366){
   await page.evaluate(async()=>{const {CasinoTable}=await import('/src/systems/CasinoTable.js');const deal=CasinoTable.prototype.deal;CasinoTable.prototype.deal=function(stake,cur){return deal.call(this,stake,cur,['10','10','7','6','9','5'].map(rank=>({rank,suit:'S',isRed:false})));};const g=window.layoutGame;g.gameLoop.stop();g.oceanWorld.spawnGamblerIsland('right');g.uiManager.openGamblerIslandModal(g.oceanWorld.gamblerIsland);});
   await page.locator('[data-casino-tab="blackjack"]').click();await page.locator('#btn-bj-deal').click();await page.waitForFunction(()=>document.querySelector('.casino-panel')?.dataset.state==='playing');await page.locator('#btn-bj-double').click();await page.waitForFunction(()=>document.querySelector('.casino-result-banner')?.classList.contains('result-win'));
   assert.equal(await page.evaluate(()=>window.layoutGame.save.data.coins),1300);assert.equal(await page.locator('.playing-card').count(),6);
  }
  assert.deepEqual(errors,[]);
  console.log(`PASS casino ${width}px: illustrated HUD, four bets, animated exact wheel landing, locked wagers, gold/gem settlement, card reveal, close/reload recovery and no overflow`);
  await page.close();
 }
 const page=await browser.newPage();await openLayoutGame(page);
 const audio=await page.evaluate(async()=>{
  const {playCasinoCue,playCasinoSpin}=await import('/src/audio/CasinoAudio.js');
  const render=async(kind,volume=.7,muted=false)=>{
   const context=new OfflineAudioContext(1,48000,48000),manager={audioCtx:context,sfxVolume:volume,isMuted:muted,ensureAudio(){}};
   if(kind==='spin')playCasinoSpin(manager,.7);else playCasinoCue(manager,kind);
   const data=(await context.startRendering()).getChannelData(0);let energy=0,peak=0;for(const n of data){energy+=n*n;peak=Math.max(peak,Math.abs(n));}return {energy,peak};
  };
  const cues={};for(const kind of ['chip','card','spin','land','win','push','lose'])cues[kind]=await render(kind);
  return {cues,quiet:await render('win',.2),muted:await render('win',.7,true)};
 });
 for(const [kind,sample]of Object.entries(audio.cues))assert.ok(sample.peak>.003&&sample.peak<.3,`${kind} has audible, unclipped audio`);
 assert.ok(audio.quiet.energy<audio.cues.win.energy*.12);assert.equal(audio.muted.energy,0);
 console.log('PASS casino audio: seven synthesized cues render samples, volume scales energy and mute is silent');await page.close();
}finally{await browser.close();}
