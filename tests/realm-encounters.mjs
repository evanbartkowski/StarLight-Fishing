import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { openLayoutGame } from './browser-layout-fixture.mjs';

const browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});
try {
  for(const width of [1366,390]) {
    const page=await browser.newPage({viewport:{width,height:900}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='warning'&&/render|Fatal/i.test(m.text()))errors.push(m.text());});
    await openLayoutGame(page);
    const results=await page.evaluate(async()=>{
      const [{Fish},{FISH_SPECIES},{specimen},{specimenThumbnail},{RealmEncounters}]=await Promise.all([
        import('/src/entities/Fish.js'),import('/src/data/FishData.js'),import('/src/ui/CatchCard.js'),import('/src/ui/SpecimenArtwork.js'),import('/src/systems/RealmEncounters.js')]);
      const g=window.layoutGame,w=g.oceanWorld,h=g.hook,e=w.realmEncounters;
      const s=FISH_SPECIES.find(s=>s.id==='realm_5_cottoncloud_puffer'),f=new Fish(s,200,400,{cloudChance:1,shinyChance:0});
      const item=g.save.addItemToInventory(f);g.save.save();g.save.load();
      const owned=g.save.data.inventory.find(i=>i.instanceId===item.instanceId),restored=specimen(owned,200,150);
      if(!restored.isCloudkissed||owned.value!==f.value)throw Error('Cloudkissed save roundtrip failed');
      const ordinary=specimen({...owned,isCloudkissed:false,name:s.name},200,150);
      if(specimenThumbnail(owned)===specimenThumbnail({...owned,isCloudkissed:false}))throw Error('Cloud trait missing from thumbnail cache');
      const canvas=document.createElement('canvas');canvas.width=700;canvas.height=320;const ctx=canvas.getContext('2d');
      ctx.fillStyle='#443c74';ctx.fillRect(0,0,700,320);ctx.fillStyle='#e9efff';ctx.font='18px sans-serif';ctx.fillText('Aether · ordinary',55,40);ctx.fillText('Cloudkissed · +80% value',355,40);
      ordinary.x=175;ordinary.scale=3;ordinary.render(ctx);restored.x=505;restored.scale=3;restored.render(ctx);
      const image=document.createElement('img');image.id='realm-trait-art';image.src=canvas.toDataURL();image.style.cssText='position:fixed;inset:130px 0 auto;width:100%;z-index:9999;background:#443c74';document.body.append(image);
      window.realmQa={Fish,FISH_SPECIES,RealmEncounters};return {cloud:restored.isCloudkissed,value:owned.value};
    });
    assert.ok(results.cloud);assert.ok(results.value>0);
    await page.locator('#realm-trait-art').screenshot({path:`.qa/aether-clouds-${width}.png`});
    await page.evaluate(()=>document.getElementById('realm-trait-art').remove());
    // Actual world rendering and collision entry, with a full hook (hazards must still work).
    await page.evaluate(()=>{
      const g=window.layoutGame,w=g.oceanWorld,h=g.hook;g.save.data.currentSea=6;w.populateWorld(g.save);g.setState('REELING');
      Object.assign(h,{x:innerWidth/2,y:2500,prevX:innerWidth/2,prevY:2500,shields:4,capacity:1});
      const f=new window.realmQa.Fish(window.realmQa.FISH_SPECIES[0],h.x,h.y);h.caughtItems=[f];f.hookTo(h,0);
      w.entities.hazards=[];w.entities.flora=[];w.entities.powerups=[];w.entities.fish=[];w.entities.treasures=[];w.entities.relics=[];
      w.realmEncounters.spawnGeyser(w,h);w.realmEncounters.update(500,w,h,true);g.update(0);g.render();
    });
    await page.screenshot({path:`.qa/magma-warning-${width}.png`});
    const magma=await page.evaluate(()=>{
      const g=window.layoutGame,w=g.oceanWorld,h=g.hook;
      for(let i=0;i<22;i++)w.realmEncounters.update(100,w,h,true);
      g.update(0);g.render();return {haul:h.caughtItems.length,shields:h.shields,damage:h.tookDamage};
    });
    assert.deepEqual(magma,{haul:0,shields:2,damage:true});
    await page.screenshot({path:`.qa/magma-eruption-${width}.png`});
    await page.evaluate(()=>{
      const g=window.layoutGame,w=g.oceanWorld,h=g.hook;w.realmEncounters.reset(w);
      Object.assign(h,{x:innerWidth/2,y:2500,prevX:innerWidth/2,prevY:2500,targetX:innerWidth/2,vx:0,vy:-420,shields:4,hazardCooldown:0,tookDamage:false});
      const f=new window.realmQa.Fish(window.realmQa.FISH_SPECIES[0],h.x,h.y);h.caughtItems=[f];f.hookTo(h,0);w.realmEncounters.spawnGeyser(w,h);
    });
    await page.keyboard.down('ArrowRight');
    await page.evaluate(()=>{for(let i=0;i<12;i++)window.layoutGame.update(50);});
    await page.keyboard.up('ArrowRight');
    const dodged=await page.evaluate(()=>{const g=window.layoutGame;for(let i=0;i<62;i++)g.update(50);return{shields:g.hook.shields,haul:g.hook.caughtItems.length,damage:g.hook.tookDamage};});
    assert.deepEqual(dodged,{shields:4,haul:1,damage:false});
    await page.evaluate(()=>{
      const g=window.layoutGame,w=g.oceanWorld,h=g.hook;g.save.data.currentSea=2;w.populateWorld(g.save);w.realmEncounters.rng=()=>0;w.realmEncounters.populate(w,500);g.setState('REELING');
      const b=w.realmEncounters.barrels[0];Object.assign(h,{x:b.x+b.radius+25,y:b.y,prevX:b.x+b.radius+25,prevY:b.y,shields:4,hazardCooldown:0,caughtItems:[]});
      w.entities.hazards=[];w.entities.flora=[];w.entities.powerups=[];w.entities.fish=[];w.entities.treasures=[];w.entities.relics=[];g.update(0);g.render();
    });
    await page.screenshot({path:`.qa/radiation-site-${width}.png`});
    const radiation=await page.evaluate(()=>{
      const g=window.layoutGame,w=g.oceanWorld,h=g.hook,b=w.realmEncounters.barrels[0];h.x=b.x;h.prevX=h.x;
      for(let i=0;i<8;i++){h.x=b.x;h.prevX=b.x;h.y=b.y;h.vx=0;h.vy=0;g.update(50);}return h.shields;
    });
    assert.equal(radiation,3);
    await page.evaluate(()=>{
      const g=window.layoutGame,w=g.oceanWorld,h=g.hook;g.save.data.currentSea=3;w.populateWorld(g.save);w.realmEncounters.rng=()=>0;g.setState('SURFACE_IDLE');
      for(let i=0;i<25;i++)g.update(50); // Settle the real camera after the previous underwater case.
      w.skyEncounters.trader=null;w.ufoState.active=false;
      const f=new window.realmQa.Fish(window.realmQa.FISH_SPECIES.find(s=>s.zone===3&&!s.isLeviathan),innerWidth/2,400);f.x=innerWidth/2;f.y=400;w.entities.fish=[f];
      h.caughtItems=[];w.realmEncounters.spawnAbduction(w,h);for(let i=0;i<22;i++)w.realmEncounters.update(100,w,h,true);g.update(0);g.render();
    });
    await page.screenshot({path:`.qa/ufo-abduction-${width}.png`});
    const abducted=await page.evaluate(()=>{
      const g=window.layoutGame,w=g.oceanWorld;for(let i=0;i<15;i++)w.realmEncounters.update(100,w,g.hook,true);g.render();return {fish:w.entities.fish.length,phase:w.realmEncounters.abduction.phase};
    });
    assert.deepEqual(abducted,{fish:0,phase:'escape'});
    await page.screenshot({path:`.qa/ufo-escape-${width}.png`});
    const transforms=await page.evaluate(()=>{
      const {RealmEncounters}=window.realmQa,g=window.layoutGame,w=g.oceanWorld,h=g.hook,e=new RealmEncounters(()=>0);
      const c=document.createElement('canvas');c.width=800;c.height=900;const ctx=c.getContext('2d');ctx.translate(12,9);ctx.globalAlpha=.6;ctx.setLineDash([3,2]);
      const state=()=>JSON.stringify([ctx.getTransform().toString(),ctx.globalAlpha,ctx.getLineDash()]);const before=state();
      w.currentSeaId=2;e.populate(w,500);e.renderUnderwater(ctx,e.barrels[0].y-400,900);if(state()!==before)return false;
      w.currentSeaId=6;Object.assign(h,{state:'REELING',x:400,y:2500});e.spawnGeyser(w,h);e.renderUnderwater(ctx,2100,900);if(state()!==before)return false;
      e.update(1000,w,h,true);e.update(1000,w,h,true);e.update(800,w,h,true);e.renderUnderwater(ctx,2100,900);return state()===before;
    });
    assert.equal(transforms,true);assert.deepEqual(errors,[]);
    console.log(`PASS realm encounters ${width}px: durable Cloudkissed art/value, telegraphed magma full-haul hit, radiation proximity, visible UFO capture/escape, balanced Canvas state`);
    await page.close();
  }
}finally{await browser.close();}
