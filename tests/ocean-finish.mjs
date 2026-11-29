import assert from 'node:assert/strict';import {chromium} from '@playwright/test';import {openLayoutGame} from './browser-layout-fixture.mjs';
const browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});
try{for(const width of [1366,390]){
 const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:width===390?2:1}),errors=[];page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='warning'&&/Error.*render|Error drawing/.test(m.text()))errors.push(m.text());});await openLayoutGame(page);
 const art=await page.evaluate(async()=>{
  const[{Fish},{FISH_SPECIES},{specimenThumbnail},{drawAura},{drawThreatAura},{UPGRADE_DEFINITIONS}]=await Promise.all([import('/src/entities/Fish.js'),import('/src/data/FishData.js'),import('/src/ui/SpecimenArtwork.js'),import('/src/rendering/AuraRenderer.js'),import('/src/rendering/ThreatAura.js'),import('/src/data/UpgradesData.js')]);
  const g=window.layoutGame,species=FISH_SPECIES.filter(s=>['cinder_coelacanth','realm_1_deep_1'].includes(s.id)||['mermaid','seahorse'].includes(s.shape));g.save.data.inventory=[];g.save.setUpgradeLevel('personalAquarium',3);g.save.setUpgradeLevel('tackleBox',UPGRADE_DEFINITIONS.tackleBox.tiers.length-1);
  const c=document.createElement('canvas');c.width=c.height=400;const ctx=c.getContext('2d'),states=new Set();
  for(const s of species){const f=new Fish(s,200,200,{shinyChance:0});Object.assign(f,{x:200,y:200,scale:2,direction:1,facingScale:1});const transform=ctx.getTransform().toString();
   for(const t of [0,1.2,3.1]){ctx.clearRect(0,0,400,400);f.wiggleTimer=t;f.render(ctx);if(ctx.getTransform().toString()!==transform)throw Error('Canvas state leaked: '+s.id);states.add(c.toDataURL());}
   const item=g.save.addItemToInventory(f);if(!specimenThumbnail(item).includes('<img'))throw Error('Missing saved art: '+s.id);if(g.save.data.inventory.length<=5)g.save.moveItemToAquarium(item.instanceId);
  }
  const pixels=()=>ctx.getImageData(0,0,400,400).data;ctx.clearRect(0,0,400,400);ctx.save();ctx.translate(200,200);drawAura(ctx,0,'#e8bb60',70,.68,'#fff0be');ctx.restore();let p=pixels(),warm=0;const goldCenter=p[(200*400+200)*4+3];for(let i=0;i<p.length;i+=4)if(p[i]>p[i+1]&&p[i+1]>p[i+2]*1.2&&p[i+3]>20)warm++;
  ctx.clearRect(0,0,400,400);ctx.save();ctx.translate(200,200);drawThreatAura(ctx,1,50);ctx.restore();p=pixels();let red=0;for(let i=0;i<p.length;i+=4)if(p[i]>p[i+1]*1.5&&p[i]>p[i+2]*1.3&&p[i+3]>20)red++;
  const dangerCenter=p[(200*400+200)*4+3];g.uiManager.openInventory();return{species:species.length,frames:states.size,warm,red,goldCenter,dangerCenter};
 });assert.ok(art.species>=10);assert.ok(art.frames>art.species*2);assert.ok(art.warm>300&&art.red>300);assert.ok(art.goldCenter>40);assert.equal(art.dangerCenter,0);
 await page.waitForFunction(()=>[...document.querySelectorAll('.inventory-card img')].every(i=>i.complete&&i.naturalWidth));assert.equal(await page.locator('.inventory-card img.specimen-thumbnail').count(),art.species);await page.screenshot({path:`.qa/ocean-inventory-${width}.png`});
 await page.evaluate(()=>window.layoutGame.uiManager.openJournalLogbook('journal','aquarium'));await page.waitForFunction(()=>document.querySelectorAll('.slot-icon img').length===5&&[...document.querySelectorAll('.slot-icon img')].every(i=>i.complete&&i.naturalWidth));await page.locator('.inhabitant-slot-card.filled').first().scrollIntoViewIfNeeded();await page.screenshot({path:`.qa/ocean-aquarium-${width}.png`});
 assert.deepEqual(errors,[]);console.log(`PASS ocean artwork ${width}px: ${art.species} authentic specimens across three poses, balanced Canvas state, filled gold versus hollow crimson glows, saved inventory and aquarium art`);await page.close();
}}finally{await browser.close();}
