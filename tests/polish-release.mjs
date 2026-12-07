import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { openLayoutGame } from './browser-layout-fixture.mjs';
const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5173/';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  for(const width of [1280,390]){
    const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await openLayoutGame(page,base);
    await page.evaluate(async()=>{
      const g=window.layoutGame;g.save.data.settings.hideVoyageObjective=true;g.uiManager.voyageObjective.root.hidden=true;
      const {DriftBottle,DriftWood}=await import('/src/entities/DriftItems.js');
      g.oceanWorld.driftItems.items=[new DriftBottle(90,g.oceanWorld.surfaceY),new DriftWood(innerWidth-80,g.oceanWorld.surfaceY)];
      g.save.data.pets={cat:false,pelican:false,dolphin:false,shark:false};g.save.data.level=0;g.setState('SURFACE_IDLE');g.render();
    });
    const surface=await page.evaluate(()=>window.layoutGame.oceanWorld.surfaceY);
    for(const[x,type]of [[90,'bottle'],[width-80,'driftwood']]){
      await page.mouse.move(x,surface);
      assert.equal(await page.locator('#game-canvas').evaluate(n=>n.style.cursor),'pointer',`${type} advertises a click`);
      assert.equal(await page.evaluate(()=>window.layoutGame.oceanWorld.driftItems.items.length),2,'hover must not collect');
    }
    await page.mouse.move(width*.5,surface+90);
    assert.equal(await page.locator('#game-canvas').evaluate(n=>n.style.cursor),'crosshair');
    await page.mouse.move(90,surface);
    await page.evaluate(()=>{const g=window.layoutGame;g.oceanWorld.driftItems.items[0].x=40;g.update(50);g.update(50);});
    assert.equal(await page.locator('#game-canvas').evaluate(n=>n.style.cursor),'crosshair','a drifting item clears a stationary pointer');
    await page.mouse.move(width-80,surface);await page.mouse.down();await page.mouse.up();
    assert.equal(await page.evaluate(()=>window.layoutGame.oceanWorld.driftItems.items.length),1);
    assert.equal(await page.evaluate(()=>window.layoutGame.hook.state),'SURFACE_IDLE','collecting driftwood does not cast');
    assert.deepEqual(errors,[]);console.log(`PASS ${width}px: bottle/log cursors, stationary drift, read-only hover and real pickup`);await page.close();
  }
  const guide=await browser.newPage({viewport:{width:1280,height:900}});
  await guide.goto(new URL('encyclopedia.html',base).href);
  await guide.locator('#guide-fish-search').fill('Silver Minnow');
  assert.equal(await guide.locator('.sg-specimen:not([hidden])').count(),1);
  await guide.locator('.sg-specimen:not([hidden]) summary').click();
  assert.match(await guide.locator('.sg-specimen[open]').innerText(),/Silver Minnow/);
  await guide.locator('#guide-fish-search').fill('no-such-sea-creature');
  assert.equal(await guide.locator('.sg-specimen:not([hidden])').count(),0);
  assert.match(await guide.locator('#guide-fish-count').innerText(),/try another/i);
  await guide.goto(new URL('aquarium-guide.html',base).href);await guide.locator('[data-guide-tier="6"]').click();
  assert.equal(await guide.locator('[data-guide-tier-panel]:not([hidden])').count(),1);
  assert.match(await guide.locator('[data-guide-tier-panel="6"]').innerText(),/45/);
  await guide.screenshot({path:'.qa/polish/aquarium-planner.png'});
  console.log('PASS public guides: real species search, empty result guidance and six-tier aquarium planner');await guide.close();
}finally{await browser.close();}
