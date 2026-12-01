import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {openLayoutGame} from './browser-layout-fixture.mjs';

const browser=await chromium.launch({channel:'msedge',headless:true});
try {
  const page=await browser.newPage({viewport:{width:1280,height:850}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await openLayoutGame(page);
  const audit=await page.evaluate(async()=>{
    const {save,hollow:h,hook,setState,uiManager:ui}=layoutGame;
    const {createHollowState}=await import('/functions/shared/HollowModel.js');
    save.data.currentSea=1;save.data.hollow=createHollowState(17);
    h.spawnEntrance();const cave=h.cave,renderer=h.renderer;
    const commandStart=performance.now();
    for(let i=0;i<5;i++)h.spawnEntrance();
    const repeatedCommandMs=(performance.now()-commandStart)/5;
    const reuse=h.cave===cave&&h.renderer===renderer;
    setState('DESCENDING');hook.capacity=0;h.enter();h.reveal=0;
    const anemone=h.life.find(n=>n.kind==='anemone'),current=h.hazards.find(n=>n.kind==='current');
    const old={x:anemone.x,y:anemone.y};
    Object.assign(anemone,{x:current.x,y:current.y});h.player={x:current.x,y:current.y};
    h.trip.elapsed=10;h.update(16);const before={...h.player};h.update(100,{d:true});
    const trapped=Math.hypot(h.player.x-before.x,h.player.y-before.y)<.01;
    Object.assign(anemone,old);h.snag=0;h.route=[];
    // A full tackle box must never consume a unique merchant reward.
    save.data.inventory=Array.from({length:save.getInventoryCapacity()},(_,i)=>({id:'minnow',speciesId:'minnow',instanceId:`full-${i}`,name:'Minnow',type:'fish',rarity:'common',value:1}));
    save.data.coins=3000;h.state.fragments=20;
    h.merchant();document.querySelector('[data-hollow-buy="hollow_lantern_trinket"]').click();
    const merchantSafe=save.data.coins===3000&&h.state.fragments===20&&!h.state.unlocks.includes('hollow_lantern_trinket');
    ui.closeModal();
    const clam=h.life.find(n=>n.kind==='clam');clam.phase=0;h.trip.elapsed=5;h.player={x:clam.x,y:clam.y};
    h.interact();const fullClamSafe=!h.trip.claimed.includes(clam.id)&&save.getInventory().length===save.getInventoryCapacity();
    save.data.inventory=[];
    for(let i=0;i<15;i++){h.interact();ui.closeModal();}
    const clamId=`hollow_${h.trip.seed}_${clam.id}`;
    const singleClam=save.getInventory().filter(i=>i.instanceId===clamId).length===1;
    h.hook.capacity=2;
    const entry=h.fish.find(f=>!h.trip.fishClaimed.includes(f.slot));
    for(let i=0;i<15;i++)h.catchFish(entry);
    const singleFish=save.getInventory().filter(i=>i.instanceId===`hollow_${h.trip.seed}_${entry.slot}`).length===1&&h.haul.length===1;
    h.stowHaul();const stored=save.getInventory().length;h.stowHaul();
    const singleStow=save.getInventory().length===stored&&h.haul.length===0;
    const crystal=h.cave.nodes.find(n=>n.kind==='crystal');h.trip.elapsed=100;
    h.harvest(crystal);const gold=save.data.coins;
    for(let i=0;i<15;i++)h.harvest(crystal);
    const singleHarvest=save.data.coins===gold;
    return {reuse,trapped,merchantSafe,repeatedCommandMs,fullClamSafe,singleClam,singleFish,singleStow,singleHarvest};
  });
  console.log('Release audit:',JSON.stringify(audit));
  if(process.env.HOLLOW_PROFILE) {
    const profile=[];
    for(const width of [1280,390]) {
      await page.setViewportSize({width,height:850});
      for(let run=0;run<3;run++) profile.push(await page.evaluate(({width,run})=>{
        const {hollow:h,uiManager:ui,save}=layoutGame;ui.closeModal();save.data.inventory=[];
        h.player={...h.cave.rooms.find(r=>r.id==='heart')};h.route=[];h.hook.capacity=0;
        const stats={update:[],fish:[],render:[],frame:[]};
        const updateFish=h.updateFish;h.updateFish=function(dt){const s=performance.now();updateFish.call(this,dt);stats.fish.push(performance.now()-s);};
        try {
          for(let i=0;i<240;i++) {
            const start=performance.now();h.update(16);const after=performance.now();layoutGame.render();const end=performance.now();
            if(i>=60){stats.update.push(after-start);stats.render.push(end-after);stats.frame.push(end-start);}
          }
        } finally {h.updateFish=updateFish;}
        stats.fish=stats.fish.slice(60);
        const summarize=a=>{a.sort((a,b)=>a-b);return {average:a.reduce((a,b)=>a+b,0)/a.length,p95:a[Math.floor(a.length*.95)],max:a.at(-1)};};
        return {width,run,fishCount:h.fish.length,habitats:h.life.length,...Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,summarize(v)]))};
      },{width,run}));
    }
    const output=process.env.HOLLOW_PROFILE;
    await writeFile(output,JSON.stringify(profile,null,2));
    console.log('CPU profile:',JSON.stringify(profile));
  }
  assert.equal(audit.reuse,true,'repeated /cave must reuse the same terrain canvas');
  assert.equal(audit.trapped,true,'anemones hold the hook even in currents');
  assert.equal(audit.merchantSafe,true,'full inventory preserves merchant currency and unique item ownership');
  for(const key of ['fullClamSafe','singleClam','singleFish','singleStow','singleHarvest'])assert.equal(audit[key],true,key);
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
