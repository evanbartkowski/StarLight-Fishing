import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {createHollowState,generateHollow} from '../functions/shared/HollowModel.js';
import {createHollowLife} from '../src/systems/HollowEcosystem.js';

// Exercise the actual published bundle using only DOM controls and isolated saves.
// This test never signs in or writes to a remote captain/account.
const base=process.env.PUBLISHED_TEST_URL||'http://127.0.0.1:5180/';
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
  for(const width of [1280,390]) {
    const context=await browser.newContext({viewport:{width,height:850},hasTouch:width<600});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('GameLoop'))errors.push(m.text());});
    await page.route(/googleapis\.com|cloudfunctions\.net|identitytoolkit|securetoken/,r=>r.abort());
    await page.addInitScript(initial=>{
      if(!localStorage.getItem('seven_seas_fishing_save_v2'))localStorage.setItem('seven_seas_fishing_save_v2',JSON.stringify(initial));
    },{level:2,coins:10,currentSea:1,upgrades:{maritimeRadio:1},hollow:createHollowState(9),
      settings:{hasSeenTutorial:true,hasSeenOpeningVoyage:true,hasStartedAdventure:true,isMuted:true}});
    const readSave=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('seven_seas_fishing_save_v2')));
    const start=async()=>{
      await page.locator('#btn-guest-start').click();
      await page.waitForFunction(()=>document.querySelector('#welcome-popup').style.display==='none');
    };
    const command=async text=>{
      await page.locator('#fleet-input').fill(text);
      await page.locator('#fleet-form button[type=submit]').click();
      await page.waitForFunction(()=>document.querySelector('#fleet-input').value==='');
    };
    await page.goto(base);await start();
    await command('/lv30');const first=await readSave();
    assert.equal(first.level,30);assert.ok(first.coins>=1000010);
    await command('/lv30');assert.ok((await readSave()).coins>=first.coins+1000000,'unlimited command remains available');
    await command('/cave');const initial=await readSave();
    assert.equal(initial.hollow.expedition.present,true);
    await command('/cave');assert.equal((await readSave()).hollow.expedition.seed,initial.hollow.expedition.seed);
    const trip=initial.hollow.expedition,cave=generateHollow(trip.seed);
    const clam=createHollowLife(cave).find(n=>n.kind==='clam');
    await page.evaluate(({clam,elapsed})=>{
      const key='seven_seas_fishing_save_v2',save=JSON.parse(localStorage.getItem(key));
      Object.assign(save.hollow.expedition,{inCave:true,player:{x:clam.x,y:clam.y},elapsed});
      localStorage.setItem(key,JSON.stringify(save));
    },{clam,elapsed:((.4-clam.phase+1)%1)*12});
    await page.reload();await start();await page.locator('.hollow-hud').waitFor();
    await page.waitForTimeout(800);
    const claimId=`hollow_${trip.seed}_${clam.id}`;
    await page.keyboard.press('e');
    await page.waitForFunction(id=>JSON.parse(localStorage.getItem('seven_seas_fishing_save_v2')).inventory.some(i=>i.instanceId===id),claimId);
    await page.screenshot({path:`.qa/hollow-published-${width}.png`});
    await page.reload();await start();await page.locator('.hollow-hud').waitFor();
    assert.equal((await readSave()).inventory.filter(i=>i.instanceId===claimId).length,1);
    await page.locator('[data-map]').click();await page.locator('.hollow-panel').waitFor();
    await page.locator('#modal-close').click();
    assert.equal(await page.locator('.hollow-hud').isVisible(),true);
    await page.locator('[data-recall]').click();
    await page.locator('.hollow-hud').waitFor({state:'detached',timeout:20000});
    assert.deepEqual(errors,[]);
    console.log(`PASS published ${width}px: boot, unlimited local commands, cave resume, timed clam, durable claim, field notes and recall (${base})`);
    await context.close();
  }
} finally {await browser.close();}
