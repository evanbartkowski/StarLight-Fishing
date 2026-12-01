import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {cavernRandom} from '../functions/shared/CavernModel.js';

const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5180/';
let seed=1;
// Startup and guest entry can each populate the map. Both must discover naturally.
while(![1,2,3].every(serial=>cavernRandom(((seed+Math.imul(serial,0x9e3779b1))>>>0)^0x83157)()<.18))seed++;
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  for(const width of [1280,390]){
    const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<600}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('GameLoop'))errors.push(m.text());});
    // Isolated guest data; release checks never write to a real account or Fleet Radio.
    await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
    await page.addInitScript(seed=>{
      if(localStorage.getItem('cave-removal-fixture'))return;
      localStorage.setItem('cave-removal-fixture','1');
      localStorage.setItem('seven_seas_fishing_save_v2',JSON.stringify({
        level:30,currentSea:1,coins:50,upgrades:{lineLength:2,hookCapacity:5,maritimeRadio:1},
        stats:{totalCasts:4},caverns:{seed,serial:0,visits:0},
        hollow:{seed:17,expedition:{seed:5,serial:1,present:true,inCave:true,player:{x:200,y:500}}},
        settings:{hasSeenTutorial:true,hasStartedAdventure:true,isMuted:true}
      }));
    },seed);
    await page.goto(base);
    assert.equal(await page.locator('.auth-user-badge .auth-user-avatar').count(),2);
    assert.equal(await page.locator('#btn-welcome-start .welcome-sail-art').count(),2);
    await page.locator('#btn-guest-start').click();
    await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
    for(const command of ['/cave',' /CAVE ','/cave anything']){
      await page.locator('#fleet-input').fill(command);
      await page.locator('#fleet-form button[type=submit]').click();
      await page.waitForFunction(()=>document.getElementById('fleet-input').value==='');
      await page.getByText('Unknown command.',{exact:true}).waitFor();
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
    assert.ok(data.caverns.visits>=1,'an actual normal cast reaches the naturally generated map cavern');
    assert.equal(data.hollow.expedition,null,'old expedition save positions cannot return');
    assert.deepEqual(errors,[]);
    console.log(`PASS release ${width}px at ${base}: removed commands, no old scene, natural cavern descent/retrieve, migrated save, paired login icons`);
    await page.close();
  }
}finally{await browser.close();}
