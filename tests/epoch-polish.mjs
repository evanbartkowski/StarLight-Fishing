import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { openLayoutGame } from './browser-layout-fixture.mjs';

const browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL || 'msedge',headless:true});
try {
  for(const width of [1366,390]) {
    const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.setDefaultTimeout(10000);
    page.on('pageerror',e=>errors.push(e.message));
    await openLayoutGame(page);
    const art=await page.evaluate(async()=>{
      const [{Fish},{FISH_SPECIES},{ABERRATIONS_CATALOG},{specimenThumbnail},{specimen},{trophyArtwork},{ACHIEVEMENTS}]=await Promise.all([
        import('/src/entities/Fish.js'),import('/src/data/FishData.js'),import('/src/data/aberrations.config.js'),import('/src/ui/SpecimenArtwork.js'),import('/src/ui/CatchCard.js'),import('/src/ui/TrophyArtwork.js'),import('/src/data/AchievementsData.js')]);
      const {save,uiManager,hook}=window.layoutGame;save.setUpgradeLevel('personalAquarium',3);save.data.level=50;
      uiManager.showLevelTutorialTip({title:'A level tip',text:'Reel controls must remain available.'});
      uiManager.updateHUD(hook,'DESCENDING');
      if(getComputedStyle(document.getElementById('level-tip-banner')).display!=='none')throw Error('Level tip obscures fishing controls');
      const samples=[FISH_SPECIES.find(f=>f.id==='realm_1_deity'),FISH_SPECIES.find(f=>f.shape==='mermaid'),FISH_SPECIES.find(f=>f.id==='realm_7_wormhole_sturgeon')];
      for(const [i,s] of samples.entries()){
        const fish=new Fish(s,200,10000,{shinyChance:0,aberrationChance:i===2?1:0});
        save.recordCatchItem(fish);const item=save.addItemToInventory(fish);save.moveItemToAquarium(item.instanceId);
        if(i===2){const restored=specimen(item,100,100);if(!restored.isAberration||restored.name!==fish.name)throw Error('Mutation lost in owned specimen');}
      }
      const canvas=document.createElement('canvas');canvas.width=400;canvas.height=300;const ctx=canvas.getContext('2d');
      const before=ctx.getTransform().toString(),shapeCount=[];
      for(const ab of Object.values(ABERRATIONS_CATALOG)){
        const fish=specimen({speciesId:ab.baseSpeciesId,isAberration:true},200,150);if(!fish)throw Error('Unreachable aberration '+ab.baseSpeciesId);
        fish.render(ctx);if(ctx.getTransform().toString()!==before)throw Error('Canvas state leak');shapeCount.push(specimenThumbnail({speciesId:ab.baseSpeciesId,isAberration:true}));
      }
      uiManager.openJournalLogbook('journal','aquarium');
      return {mutations:shapeCount.length,badges:new Set(ACHIEVEMENTS.map(a=>trophyArtwork(a.id))).size,expectedBadges:ACHIEVEMENTS.length};
    });
    assert.equal(art.mutations,8);assert.equal(art.badges,art.expectedBadges);
    await page.waitForFunction(()=>window.layoutGame.uiManager.sanctuaryPage?.scene); await page.waitForFunction(()=>!document.getElementById('realm-cloud-transition')); await page.locator('[data-panel="residents"]').click(); await page.waitForFunction(()=>[...document.querySelectorAll('.aq-resident img')].length===3 && [...document.querySelectorAll('.aq-resident img')].every(i=>i.complete&&i.naturalWidth>0));
    assert.equal(await page.locator('.aq-resident img').count(),3);
    assert.equal(await page.locator('.aq-resident').evaluateAll(nodes=>new Set(nodes.map(n=>n.querySelector('img')?.src)).size),3);
    await page.waitForFunction(()=>Number(getComputedStyle(document.getElementById('aq-panel')).opacity)>=.99);
    await page.locator('.aq-resident').first().scrollIntoViewIfNeeded();
    await page.screenshot({path:`.qa/epoch-aquarium-${width}.png`});
    await page.evaluate(()=>{const g=window.layoutGame;for(const pet of ['cat','pelican','dolphin','shark'])g.save.data.pets[pet]=true;g.uiManager.openJournalLogbook('journal','crew');});
    await page.waitForFunction(()=>document.querySelectorAll('.crew-art-portrait svg').length===4);
    await page.screenshot({path:`.qa/epoch-crew-${width}.png`});
    await page.evaluate(()=>window.layoutGame.uiManager.openJournalLogbook('logbook'));
    const trophy=await page.locator('.trophy-room-container').evaluate(node=>({emoji:/\p{Extended_Pictographic}/u.test(node.textContent),icons:node.querySelectorAll('.ach-icon svg,.milestone-badge-icon svg').length,cards:node.querySelectorAll('.achievement-card,.milestone-hero-card').length,currencySvgs:node.querySelectorAll('.trophy-currency-icon svg').length,overflow:node.scrollWidth>node.clientWidth+1}));
    assert.equal(trophy.emoji,false);assert.equal(trophy.icons,trophy.cards);assert.ok(trophy.cards>=25);assert.ok(trophy.currencySvgs>=trophy.cards*2);assert.equal(trophy.overflow,false);
    await page.screenshot({path:`.qa/epoch-trophies-${width}.png`});
    await page.evaluate(async()=>{
      // Use the game's instance; Vite may give a direct import a different HMR URL.
      const {leaderboardManager}=window.layoutGame;
      window.epochScore=4;window.epochReads=0;
      leaderboardManager.loadBackend=async()=>({readScores:async()=>{window.epochReads++;return [{id:'qa-other',username:'SkyCaptain',level:window.epochScore,xp:0,coins:900,totalGoldEarned:900,totalFishCaught:9,maxDepthReached:180,createdAt:1}];}});
      leaderboardManager.readCache=new Map();
      await window.layoutGame.uiManager.openJournalLogbook('journal','scoreboard');
    });
    await page.waitForFunction(()=>document.querySelector('#journal-tab-content')?.textContent.includes('SkyCaptain'));
    const oldScore=await page.locator('#journal-tab-content').innerText();
    await page.evaluate(()=>{window.epochScore=88;window.dispatchEvent(new Event('focus'));});
    await page.waitForFunction(()=>window.epochReads>=2&&document.querySelector('#journal-tab-content')?.textContent.includes('88')).catch(async error=>{throw Error(error.message+' '+JSON.stringify(await page.evaluate(()=>({reads:window.epochReads,active:window.layoutGame.uiManager.activeModal,tab:document.querySelector('#tab-scoreboard')?.className,hidden:document.hidden,watch:typeof window.layoutGame.uiManager._scoreboardCleanup,text:document.querySelector('#journal-tab-content')?.textContent.slice(-120)}))));});
    assert.notEqual(await page.locator('#journal-tab-content').innerText(),oldScore);
    await page.evaluate(()=>{window.layoutGame.uiManager.openJournalLogbook('journal','crew');window.epochReadBefore=window.epochReads;window.dispatchEvent(new Event('focus'));});
    assert.equal(await page.evaluate(()=>window.epochReads),await page.evaluate(()=>window.epochReadBefore));

    const ufo=await page.evaluate(async()=>{
      const g=window.layoutGame;g.uiManager.closeModal();g.setState('SURFACE_IDLE');g.save.data.currentSea=3;g.oceanWorld.populateWorld(g.save);
      const {worldCycle}=await import('/src/systems/WorldCycle.js');worldCycle.constellationState.active=false;
      g.oceanWorld.skyEncounters.update(16,3,true,g.save);g.oceanWorld.skyEncounters.spawn('ufo',3,g.save);g.render();
      const p=g.oceanWorld.skyEncounters.traderPosition(innerWidth,g.oceanWorld.surfaceY),rect=document.getElementById('game-canvas').getBoundingClientRect();
      return {x:rect.left+p.x,y:rect.top+p.y};
    });
    await page.mouse.click(ufo.x,ufo.y);
    await page.waitForFunction(()=>window.layoutGame.uiManager.activeModal==='traveling_merchant');
    assert.match(await page.locator('#modal-overlay').innerText(),/Starfarer Exchange/);
    const fishIndex=await page.evaluate(()=>window.layoutGame.oceanWorld.skyEncounters.trader.stock.findIndex(o=>o.type==='fish'));
    const inventoryBefore=await page.evaluate(()=>window.layoutGame.save.data.inventory.length);
    await page.locator(`[data-merchant-buy="${fishIndex}"]`).click();
    assert.equal(await page.evaluate(()=>window.layoutGame.save.data.inventory.length),inventoryBefore+1);
    assert.equal(await page.locator(`[data-merchant-buy="${fishIndex}"]`).isDisabled(),true);
    await page.screenshot({path:`.qa/epoch-ufo-shop-${width}.png`});
    await page.evaluate(()=>{const g=window.layoutGame;for(let i=0;i<181;i++)g.oceanWorld.skyEncounters.update(1000,3,true,g.save);});
    await page.waitForFunction(()=>document.querySelector('#merchant-time-left')?.textContent==='Departed');
    assert.equal(await page.locator('[data-merchant-buy]:enabled').count(),0);
    assert.deepEqual(errors,[]);
    console.log(`PASS epoch ${width}px: actual aquarium portraits, eight durable mutations, ${art.expectedBadges} original badges, live scoreboard, clickable UFO shop and expiry`);
    await page.close();
  }
}finally{await browser.close();}
