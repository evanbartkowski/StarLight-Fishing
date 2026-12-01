import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {openLayoutGame} from './browser-layout-fixture.mjs';

const browser=await chromium.launch({channel:'msedge',headless:true});
try {
  for(const width of [1280,390]) {
    const page=await browser.newPage({viewport:{width,height:850}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await openLayoutGame(page);
    await page.evaluate(async()=>{
      const {createHollowState}=await import('/functions/shared/HollowModel.js');
      const {save,uiManager}=layoutGame; save.data.coins=100;save.data.gems=0;
      save.data.upgrades.maritimeRadio=1;save.data.level=2;save.data.xp=12;
      save.data.hollow=createHollowState(innerWidth<600?9:17);
      uiManager.updateHUD(layoutGame.hook,'SURFACE_IDLE');
    });
    const command=async text=>{
      await page.locator('#fleet-input').fill(text);
      await page.locator('#fleet-form button[type=submit]').click();
      await page.waitForFunction(()=>document.querySelector('#fleet-input').value==='');
    };
    await command('/lv30');
    assert.equal(await page.evaluate(()=>layoutGame.save.data.level),30);
    assert.ok(await page.evaluate(()=>layoutGame.save.data.coins>=1000100));
    await command('/cave');
    const seed=await page.evaluate(()=>layoutGame.hollow.trip.seed);
    assert.equal(await page.evaluate(()=>layoutGame.hollow.trip.present),true);
    await command('/cave');
    assert.equal(await page.evaluate(()=>layoutGame.hollow.trip.seed),seed);
    await page.evaluate(()=>{layoutGame.save.data.currentSea=2;});
    await command('/cave');
    assert.equal(await page.evaluate(()=>layoutGame.hollow.trip.seed),seed);
    assert.ok((await page.locator('#toast-notification').textContent()).includes('first realm'));
    await page.evaluate(()=>{
      const {save,hollow,hook,setState}=layoutGame;
      save.data.currentSea=1;hook.capacity=60;setState('DESCENDING');
      hook.x=hollow.trip.xFraction*hollow.world.worldWidth;hook.y=hollow.world.surfaceY+hollow.trip.depth*15;
      hollow.outside(16,'DESCENDING',hollow.world.worldWidth,0);
    });
    await page.locator('.hollow-enter').click();
    await page.locator('.hollow-hud').waitFor();
    await page.addStyleTag({content:'#toast-notification,#achievement-popup-toast {display:none!important}'});
    await page.evaluate(()=>{document.getElementById('fleet-radio').hidden=true;});
    await page.evaluate(()=>{layoutGame.hollow.update(16);layoutGame.hollow.reveal=0;layoutGame.render();});
    await page.screenshot({path:`.qa/hollow-life-${width}.png`});
    const moved=await page.evaluate(()=>{
      const {hollow}=layoutGame;const x=hollow.player.x;
      for(let i=0;i<20;i++)layoutGame.update(16);
      return x;
    });
    await page.keyboard.down('d');
    await page.evaluate(()=>{for(let i=0;i<20;i++)layoutGame.update(16);});
    await page.keyboard.up('d');
    assert.ok(await page.evaluate(x=>layoutGame.hollow.player.x>x+10,moved),'keyboard guides the actual hook');

    const interactions=await page.evaluate(()=>{
      const {hollow,save}=layoutGame;
      const restore=()=>{hollow.snag=0;hollow.hitCooldown=0;hollow.route=[];hollow.pathTime=0;};
      const plant=hollow.life.find(n=>n.kind==='plant');
      hollow.player={x:plant.x,y:plant.y};hollow.update(100);const retracted=plant.retraction;
      const flower=hollow.life.find(n=>n.kind==='flower');
      hollow.player={x:flower.x,y:flower.y};hollow.update(100);const spores=flower.sporesUntil>hollow.trip.elapsed;
      const anemone=hollow.life.find(n=>n.kind==='anemone');
      hollow.player={x:anemone.x,y:anemone.y};hollow.update(16);
      const x=hollow.player.x;hollow.update(100,{d:true});const held=Math.abs(hollow.player.x-x)<.01;
      for(let i=0;i<20;i++) hollow.update(100);
      const released=anemone.trapUntil<hollow.trip.elapsed;
      const vent=hollow.life.find(n=>n.kind==='bubbleVent');vent.phase=0;
      hollow.trip.elapsed=8;hollow.player={x:vent.x,y:vent.y-40};restore();
      const y=hollow.player.y;hollow.update(100);const lifted=hollow.player.y<y-10;
      const clam=hollow.life.find(n=>n.kind==='clam');clam.phase=0;hollow.player={x:clam.x,y:clam.y};
      const before=save.getInventory().length;hollow.trip.elapsed=0;hollow.interact();
      const closed=save.getInventory().length===before;
      hollow.trip.elapsed=5;hollow.interact();
      const claimed=hollow.trip.claimed.includes(clam.id);
      hollow.interact();const noDuplicate=save.getInventory().filter(i=>i.instanceId===`hollow_${hollow.trip.seed}_${clam.id}`).length===1;
      layoutGame.uiManager.closeModal();
      hollow.spawnEntrance();
      const commandKeepsClaim=hollow.trip.claimed.includes(clam.id);
      hollow.persist();
      const claimId=clam.id;
      const rooms=[];
      for(const room of hollow.cave.rooms.filter(r=>!r.optional)) {
        hollow.player={x:room.x,y:room.y};hollow.update(16);rooms.push(hollow.currentRoom);
      }
      hollow.player={...hollow.cave.start};hollow.update(16);layoutGame.render();
      return {retracted,spores,held,released,lifted,closed,claimed,noDuplicate,commandKeepsClaim,claimId,rooms};
    });
    assert.ok(interactions.retracted>.5,'plants retract on actual hook contact');
    for(const key of ['spores','held','released','lifted','closed','claimed','noDuplicate','commandKeepsClaim']) assert.equal(interactions[key],true,key);
    assert.equal(new Set(interactions.rooms).size,5,'all five main chambers remain visitable');
    await page.evaluate(()=>{
      const h=layoutGame.hollow;h.player={...h.cave.rooms[1]};h.trip.elapsed=44;h.update(16);h.reveal=0;
      document.querySelector('#toast-notification').style.opacity=0;document.querySelector('#achievement-popup-toast').style.opacity=0;
      layoutGame.render();
    });
    await page.screenshot({path:`.qa/hollow-grotto-life-${width}.png`});
    const routes=await page.evaluate(()=>{
      const h=layoutGame.hollow,results=[];h.player={...h.cave.start};h.route=[];
      for(const id of ['grotto','sanctuary','abyss','heart']) {
        const room=h.cave.rooms.find(r=>r.id===id),accepted=h.navigate(room);
        let ticks=0;
        while(Math.hypot(h.player.x-room.x,h.player.y-room.y)>23&&ticks++<4000)h.update(33);
        results.push({id,accepted,ticks,arrived:Math.hypot(h.player.x-room.x,h.player.y-room.y)<=23});
      }
      return results;
    });
    assert.ok(routes.every(r=>r.accepted&&r.arrived),`main routes remain passable with living obstacles: ${JSON.stringify(routes)}`);
    const earlierFeatures=await page.evaluate(()=>{
      const {hollow:h,save,uiManager:ui}=layoutGame;
      for(const n of h.cave.nodes.filter(n=>n.kind==='relic')) {h.player={x:n.x,y:n.y};h.interact();ui.closeModal();}
      const relics=h.state.relics.length===5&&h.state.unlocks.includes('hollow_memory_shrine');
      h.crystalPuzzle();for(const tone of h.cave.puzzleOrder)document.querySelector(`[data-tone="${tone}"]`).click();
      const puzzle=h.trip.opened.includes('crystals');
      h.state.fragments=20;save.data.coins=3000;h.merchant();
      document.querySelector('[data-hollow-buy="hollow_mushroom_lamp"]').click();
      const merchant=h.state.unlocks.includes('hollow_mushroom_lamp')&&h.state.fragments===19&&save.data.coins===2810;
      ui.closeModal();h.showLore('mirror');const mirror=!!document.querySelector('.hollow-panel img');ui.closeModal();
      return {relics,puzzle,merchant,mirror};
    });
    assert.ok(Object.values(earlierFeatures).every(Boolean),`earlier expedition content: ${JSON.stringify(earlierFeatures)}`);
    await page.locator('[data-map]').click();
    await page.locator('.modal-card').waitFor({state:'visible'});
    await page.evaluate(()=>layoutGame.uiManager.closeModal());
    assert.equal(await page.evaluate(()=>layoutGame.hollow.active),true,'closing notes continues exploration');
    await page.reload();await page.waitForFunction(()=>window.layoutGame);
    await page.locator('#btn-guest-start').click();
    await page.waitForFunction(()=>layoutGame.hollow.active);
    await page.evaluate(()=>layoutGame.gameLoop.stop());
    assert.equal(await page.evaluate(id=>layoutGame.hollow.trip.claimed.includes(id),interactions.claimId),true,'reward claim survives reload');
    await page.locator('[data-recall]').click();
    await page.evaluate(()=>{const {hollow}=layoutGame;for(let i=0;i<5000&&hollow.active;i++)hollow.update(16);});
    assert.equal(await page.evaluate(()=>layoutGame.hollow.active),false,'recall reaches the ocean');
    assert.deepEqual(errors,[]);
    console.log(`PASS ${width}px: real chat commands, cave entry, five rooms, plant/spore/trap/vent/clam interactions, field notes, claim reload and recall`);
    await page.close();
  }
} finally {await browser.close();}
