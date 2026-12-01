import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {openLayoutGame} from './browser-layout-fixture.mjs';
import {cavernRandom} from '../functions/shared/CavernModel.js';
let naturalSeed=17;
while(cavernRandom(((naturalSeed+Math.imul(1,0x9e3779b1))>>>0)^0x83157)()>=.18)naturalSeed++;
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
  for(const width of [1280,390,320]){
    const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('GameLoop'))errors.push(m.text());});
    await openLayoutGame(page);
    await page.evaluate(()=>{
      const {save,hook,oceanWorld,uiManager}=layoutGame;
      save.data.currentSea=1;save.data.upgrades.lineLength=3;save.data.upgrades.maritimeRadio=1;
      save.data.caverns={seed:17,serial:0,visits:0};save.data.stats.totalCasts=0;save.data.inventory=[];
      oceanWorld.populateWorld(save);hook.applyUpgrades(save);hook.capacity=100;
      uiManager.updateHUD(hook,'SURFACE_IDLE');
    });
    await page.locator('#fleet-input').fill('/cave');await page.locator('#fleet-form button[type=submit]').click();
    await page.getByText('Unknown command.',{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>layoutGame.oceanWorld.caverns.region),null,'retired command cannot create a cave');
    assert.equal(await page.evaluate(()=>typeof layoutGame.oceanWorld.caverns.forceSpawn),'undefined');
    await page.evaluate(seed=>{
      const {save,hook,oceanWorld}=layoutGame;
      save.data.caverns={seed,serial:0,visits:0};save.data.stats.totalCasts=4;
      oceanWorld.populateWorld(save);hook.applyUpgrades(save);hook.capacity=100;
    },naturalSeed);
    await page.waitForFunction(()=>!!layoutGame.oceanWorld.caverns.region);
    assert.equal(await page.locator('.hollow-hud,.hollow-enter').count(),0);
    const identity=await page.evaluate(async()=>{
      const w=layoutGame.oceanWorld,c=w.caverns.region,before=w.entities.fish.filter(f=>f.cavernResident);
      const {ChatManager}=await import('/src/systems/ChatManager.js');
      const result=await new ChatManager(layoutGame.save).sendMessage('/cave');
      return {success:result.success,same:c===w.caverns.region,fish:before.length,after:w.entities.fish.filter(f=>f.cavernResident).length};
    });
    assert.equal(identity.success,false);
    assert.equal(identity.same,true);assert.equal(identity.fish,identity.after,'repeat command cannot refill cave catches');
    await page.locator('#fleet-input').blur();
    await page.evaluate(()=>{
      const {hook,oceanWorld,setState}=layoutGame,c=oceanWorld.caverns.region;
      hook.x=innerWidth*.5;hook.targetX=hook.x;hook.y=c.topY-20;hook.vy=264;hook.maxDepthMeters=350;hook.caughtItems=[];
      setState('DESCENDING');
    });
    await page.mouse.move(width*.5,470);
    const start=await page.evaluate(()=>layoutGame.hook.y);
    await page.evaluate(()=>{for(let i=0;i<60;i++)layoutGame.update(16);layoutGame.render();});
    assert.ok(await page.evaluate(y=>layoutGame.hook.y>y+150,start),'normal reel descends through cave entrance');
    const beforeX=await page.evaluate(()=>layoutGame.hook.x);
    await page.keyboard.down('a');await page.evaluate(()=>{for(let i=0;i<14;i++)layoutGame.update(16);});await page.keyboard.up('a');
    assert.ok(await page.evaluate(x=>layoutGame.hook.x<x-12,beforeX),'normal steering remains active');
    const contact=await page.evaluate(()=>{
      const {hook,oceanWorld}=layoutGame,p=oceanWorld.entities.flora.find(f=>f.isCavern);
      p.retraction=0;p.cooldown=0;hook.x=p.x;hook.targetX=p.x;hook.y=p.y-5;
      const y=hook.y;layoutGame.update(16);return {reacted:p.retraction>0,descended:hook.y>y};
    });
    assert.deepEqual(contact,{reacted:true,descended:true});
    await page.evaluate(()=>{
      const {hook,oceanWorld}=layoutGame,c=oceanWorld.caverns.region;
      hook.x=innerWidth*.5;hook.targetX=hook.x;hook.y=c.topY+(c.bottomY-c.topY)*.44;
      for(let i=0;i<40;i++)layoutGame.update(16);layoutGame.render();
    });
    await page.addStyleTag({content:'#toast-notification,#achievement-popup-toast {display:none!important}'});
    await page.screenshot({path:`.qa/ocean-cavern-${width}.png`});
    const travel=await page.evaluate(()=>{
      const {hook,oceanWorld}=layoutGame,c=oceanWorld.caverns.region;let continuous=true,ticks=0;
      while(hook.y<c.bottomY+12&&ticks++<2000){const y=hook.y;layoutGame.update(16);if(hook.y<=y||hook.state!=='DESCENDING'){continuous=false;break;}}
      return {continuous,exited:hook.y>c.bottomY,ticks};
    });
    assert.ok(travel.continuous&&travel.exited,JSON.stringify(travel));
    const caughtId=await page.evaluate(()=>{
      const {hook,oceanWorld,setState}=layoutGame,f=oceanWorld.entities.fish.find(f=>f.cavernResident&&f.state==='SWIMMING');
      hook.x=f.x;hook.targetX=f.x;hook.y=f.y;hook.prevX=f.x;hook.prevY=f.y;setState('DESCENDING');layoutGame.update(16);
      return {id:f.species.id,caught:hook.caughtItems.some(i=>i.species?.id===f.species.id)};
    });
    assert.equal(caughtId.caught,true,'cave fish use the normal hook collision and basket');
    await page.keyboard.press(' ');await page.evaluate(()=>layoutGame.update(16));
    assert.equal(await page.evaluate(()=>layoutGame.hook.state),'REELING');
    await page.evaluate(()=>{for(let i=0;i<6000&&layoutGame.hook.state!=='SURFACED';i++)layoutGame.update(16);});
    await page.locator('#btn-keep-all-catches').click();
    assert.ok(await page.evaluate(id=>layoutGame.save.getInventory().some(i=>i.speciesId===id),caughtId.id),'cave catch reaches the standard inventory');
    await page.evaluate(()=>layoutGame.uiManager.openJournalLogbook('journal'));
    await page.getByText('Life in the caverns',{exact:true}).waitFor();
    assert.equal(await page.locator('.journal-fish-preview[data-species^="cavern_"]').count(),10,'new cave residents appear in the normal field journal');
    await page.locator('#modal-close').click();
    await page.evaluate(()=>{
      layoutGame.save.data.hollow.expedition={seed:5,serial:1,present:true,inCave:true,player:{x:200,y:500}};
      layoutGame.save.save();
    });
    await page.reload();await page.waitForFunction(()=>window.layoutGame);await page.locator('#btn-guest-start').click();
    await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
    assert.equal(await page.locator('.hollow-hud,.hollow-enter').count(),0);
    assert.equal(await page.evaluate(()=>layoutGame.hook.state),'SURFACE_IDLE');
    assert.ok(await page.evaluate(id=>layoutGame.save.getInventory().some(i=>i.speciesId===id),caughtId.id));
    assert.deepEqual(errors,[]);
    console.log(`PASS ${width}px: removed cave command, natural in-map caves, continuous descent/exit, steering, reactive flora, normal catches, Space retrieve, inventory, journal and retired-save migration`);
    await page.close();
  }
}finally{await browser.close();}
