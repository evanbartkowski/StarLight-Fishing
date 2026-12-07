import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
await mkdir('.qa/companion-life',{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
  for(const width of [1280,390,320]) {
    const context=await browser.newContext({viewport:{width,height:950},reducedMotion:width===320?'reduce':'no-preference'});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/Error in .*render|Fatal boat/.test(m.text()))errors.push(m.text());});
    await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
    await page.route('**/src/main.js*',async route=>{const response=await route.fetch();await route.fulfill({response,body:`${await response.text()}\nwindow.bondTest={save,uiManager,hook,oceanWorld,gameLoop,chatManager,companionSystem,mysteryCompanion,update,render,npcSystem};`});});
    await page.addInitScript(()=>localStorage.setItem('seven_seas_fishing_save_v2',JSON.stringify({level:44,coins:1000,xp:0,settings:{hasSeenTutorial:true,isMuted:true,hasStartedAdventure:true}})));
    await page.goto(process.env.GAME_TEST_URL||'http://127.0.0.1:5173/');await page.waitForFunction(()=>window.bondTest);await page.click('#btn-guest-start');
    await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
    await page.evaluate(async()=>{const g=window.bondTest;g.gameLoop.stop();g.uiManager.closeModal();g.npcSystem.encounterCooldown=1e9;g.save.data.level=44;localStorage.setItem(`${g.save.getActiveStorageKey()}_mystery_companion_preview_v1`,JSON.stringify({version:1,phase:'bonded',outcome:'bunny_moon',revealed:true,visible:true,name:'Moonbeam'}));await g.companionSystem.refresh(true);});
    if(await page.locator('#voyage-objective-dismiss').isVisible())await page.locator('#voyage-objective-dismiss').click();
    if(await page.locator('#fleet-radio:not(.fleet-minimized)').isVisible())await page.locator('#fleet-toggle').click();
    const tick=()=>page.evaluate(async()=>{const g=window.bondTest;g.update(50);g.render();await new Promise(requestAnimationFrame);g.render();g.update(50);g.render();});
    const settleModal=async()=>{await page.waitForFunction(()=>getComputedStyle(document.getElementById('modal-overlay')).opacity==='1');await page.evaluate(async()=>{await Promise.all(document.getElementById('modal-container').getAnimations().map(a=>a.finished.catch(()=>{})));});};
    for(const [level,stage,bonus] of [[45,1,.05],[55,2,.06],[65,3,.07]]) {
      await page.evaluate(async level=>{const g=window.bondTest;await g.chatManager.sendMessage(`/lvl${level}`);await g.companionSystem.refresh(true);g.update(50);},level);
      await page.locator('#bond-evolution').waitFor();
      assert.equal(await page.evaluate(()=>window.bondTest.companionSystem.state.growthStage),stage);
      assert.equal(await page.evaluate(()=>window.bondTest.save.getCompanionBonus('xp')),bonus);
      assert.equal(await page.locator('.bond-evolution-art svg').count(),2);
      await settleModal();
      await page.screenshot({path:`.qa/companion-life/evolution-${level}-${width}.png`});
      await page.click('#bond-evolution-accept');await page.waitForFunction(stage=>window.bondTest.companionSystem.state.evolutionSeen===stage,stage);
    }
    await tick();await page.locator('#companion-pet-button').waitFor({state:'visible'});await page.click('#companion-pet-button');
    assert.equal(await page.evaluate(()=>window.bondTest.mysteryCompanion.life.behavior.action.kind),'affection');
    assert.equal(await page.evaluate(()=>window.bondTest.hook.state),'SURFACE_IDLE');
    await page.evaluate(()=>window.bondTest.uiManager.openJournal('crew'));
    assert.match(await page.locator('.bond-ability').first().innerText(),/\+7%/);
    await page.locator('.bond-lore summary').click();assert.equal(await page.locator('.bond-chapters .is-unlocked').count(),4);
    assert.match(await page.locator('.bond-origin').innerText(),/silver orchards/);
    await settleModal();await page.locator('.bond-lore').scrollIntoViewIfNeeded();
    await page.screenshot({path:`.qa/companion-life/chronicle-${width}.png`,fullPage:true});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.click('#bond-visibility');await page.waitForFunction(()=>window.bondTest.companionSystem.state.visible===false);
    assert.equal(await page.evaluate(()=>window.bondTest.save.getCompanionBonus('xp')),.07);
    await page.click('#bond-visibility');await page.waitForFunction(()=>window.bondTest.companionSystem.state.visible===true);
    await page.evaluate(async()=>{const g=window.bondTest;g.uiManager.closeModal();g.save.data.currentSea=6;await g.companionSystem.refresh(true);const key=`${g.save.getActiveStorageKey()}_mystery_companion_preview_v1`,record=JSON.parse(localStorage.getItem(key));record.nextDiscoveryAt=Date.now()-1000;localStorage.setItem(key,JSON.stringify(record));await g.companionSystem.refresh(true);});
    await tick();await page.locator('#companion-discovery-button').waitFor({state:'visible'});
    const before=await page.evaluate(()=>window.bondTest.save.data.coins),gift=await page.evaluate(()=>window.bondTest.companionSystem.state.discovery);
    await page.click('#companion-discovery-button');await page.locator('#bond-collect').waitFor();await settleModal();await page.screenshot({path:`.qa/companion-life/discovery-${width}.png`});
    await page.click('#bond-collect');await page.waitForFunction(()=>window.bondTest.companionSystem.state.discovery===null);
    assert.equal(await page.evaluate(()=>window.bondTest.save.data.coins),before+gift.coins);
    assert.ok((await page.evaluate(()=>window.bondTest.companionSystem.state.loreRealms)).includes(6));
    assert.equal(await page.evaluate(()=>window.bondTest.companionSystem.state.variantId),'bunny_moon');
    await page.evaluate(async()=>{const g=window.bondTest;const key=`${g.save.getActiveStorageKey()}_mystery_companion_preview_v1`,record=JSON.parse(localStorage.getItem(key));record.outcome='dragon_ember';record.shiny=true;localStorage.setItem(key,JSON.stringify(record));await g.companionSystem.refresh(true);g.update(50);g.render();});
    await page.locator('#modal-overlay').waitFor({state:'hidden'});
    await tick();
    await page.evaluate(()=>{const g=window.bondTest;g.mysteryCompanion.life.behavior.action={kind:'fire',time:2,duration:5};g.render();});
    await page.screenshot({path:`.qa/companion-life/shiny-dragon-${width}.png`});
    await page.evaluate(()=>window.bondTest.uiManager.openJournal('crew'));
    await page.locator('.bond-life .bond-shiny').waitFor({state:'visible'});
    assert.match(await page.locator('.bond-life .bond-shiny').innerText(),/Shiny/);
    await settleModal();await page.locator('.bond-crew-main').scrollIntoViewIfNeeded();
    await page.screenshot({path:`.qa/companion-life/shiny-crew-${width}.png`});
    if(width===1280) {
      const result=await page.evaluate(async()=>{
        const {COMPANION_VARIANTS,COMPANION_SPECIES}=await import('/functions/shared/CompanionCatalog.js');
        const {companionSVG}=await import('/src/rendering/MysteryCompanionArt.js');
        let count=0;
        for(const v of COMPANION_VARIANTS)for(let growthStage=0;growthStage<4;growthStage++)for(const shiny of [false,true])for(const layer of ['full','body','limbs']){
          const svg=companionSVG(v.id,false,layer,{growthStage,shiny});const doc=new DOMParser().parseFromString(svg,'image/svg+xml');if(doc.querySelector('parsererror'))throw Error(`Invalid ${v.id}:${growthStage}:${shiny}:${layer}`);
          const image=new Image();image.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;await image.decode();count++;
        }
        const host=document.createElement('div');host.id='art-review';host.style='position:fixed;inset:0;z-index:999999;overflow:auto;background:#101a2b;color:#e7d9c4;padding:20px;font:14px Georgia';
        host.innerHTML=`<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:1150px"><b>First Light · 35</b><b>Awakened · 45</b><b>Starbound · 55</b><b>Eternal · 65</b><b>Shiny Eternal · 65</b>${Object.keys(COMPANION_SPECIES).map(id=>{const v=COMPANION_VARIANTS.find(v=>v.speciesId===id);return [0,1,2,3,3].map((growthStage,i)=>`<div style="padding:6px;background:#19243b;border-radius:12px;text-align:center">${companionSVG(v.id,false,'full',{growthStage,shiny:i===4})}<span>${COMPANION_SPECIES[id].name}</span></div>`).join('');}).join('')}</div>`;
        document.body.appendChild(host);return count;
      });
      assert.equal(result,720);await page.setViewportSize({width:1280,height:2800});await page.locator('#art-review>div').screenshot({path:'.qa/companion-life/evolution-art-roster.png'});
    }
    assert.deepEqual(errors,[]);await context.close();console.log(`PASS companion life ${width}: three evolutions, lore, interactions, hidden benefits, persistent finds, shiny artwork`);
  }
}finally{await browser.close();}
