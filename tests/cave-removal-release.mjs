import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import {chromium} from '@playwright/test';

await mkdir('.qa', { recursive: true });
const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5180/';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  for(const width of [1280,390]){
    const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<600}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('GameLoop'))errors.push(m.text());});
    // Isolated guest data; release checks never write to a real account or Fleet Radio.
    await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
    await page.addInitScript(()=>{
      if(localStorage.getItem('cave-removal-fixture'))return;
      localStorage.setItem('cave-removal-fixture','1');
      localStorage.setItem('seven_seas_fishing_save_v2',JSON.stringify({
        level:30,currentSea:1,coins:50,upgrades:{lineLength:2,hookCapacity:5,maritimeRadio:1},
        stats:{totalCasts:0},caverns:{seed:17,serial:0,visits:0},
        hollow:{seed:17,expedition:{seed:5,serial:1,present:true,inCave:true,player:{x:200,y:500}}},
        settings:{hasSeenTutorial:true,hasStartedAdventure:true,isMuted:true}
      }));
    });
    await page.goto(base);
    assert.equal(await page.locator('.auth-user-badge .auth-user-avatar').count(),2);
    assert.equal(await page.locator('.welcome-sail-art').count(),0);
    assert.ok(await page.locator('#btn-welcome-start').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=20));
    await page.locator('#btn-guest-start').click();
    await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
    for(const command of ['/cave',' /CAVE ']){
      await page.locator('#fleet-input').fill(command);
      await page.locator('#fleet-form button[type=submit]').click();
      await page.waitForFunction(()=>document.getElementById('fleet-input').value==='');
      await page.getByText('A cavern is ready in this map. Cast normally and keep descending through it.',{exact:true}).waitFor();
    }
    await page.locator('#fleet-input').blur();
    assert.equal(await page.locator('.hollow-hud,.hollow-enter').count(),0);
    await page.mouse.click(width*.55,500);
    await page.waitForFunction(()=>parseFloat(document.getElementById('hud-depth').textContent)>70,null,{timeout:15000});
    const depth=parseFloat(await page.locator('#hud-depth').textContent());
    await page.waitForFunction(depth=>parseFloat(document.getElementById('hud-depth').textContent)>depth+1,depth);
    await page.screenshot({path:`.qa/cave-removal-release-${width}.png`});
    const reel=page.locator('#btn-manual-reel-up');
    if(await reel.isVisible())await reel.click();else await page.locator('#touch-controls button').click();
    await page.locator('#btn-keep-all-catches').waitFor({timeout:25000});
    await page.locator('#btn-keep-all-catches').click();
    const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('seven_seas_fishing_save_v2')));
    assert.ok(data.caverns.visits>=1,'an actual normal cast reaches the command-spawned map cavern');
    assert.equal(data.hollow.expedition,null,'old expedition save positions cannot return');
    assert.deepEqual(errors,[]);
    console.log(`PASS release ${width}px at ${base}: /cave creates the new map cavern, no old scene, normal descent/retrieve, migrated save, text-only larger Set Sail`);
    await page.close();
  }
}finally{await browser.close();}
