import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {openLayoutGame} from './browser-layout-fixture.mjs';
import {mkdir} from 'node:fs/promises';
const path='output/playwright/atelier';
await mkdir(path,{recursive:true});
const b=await chromium.launch();
try{
 for(const width of [1100,390]){
  const errors=[];
  const p=await b.newPage({viewport:{width,height:780}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&/Error:|Fatal/.test(m.text()))errors.push(m.text().slice(0,200))});
  await openLayoutGame(p);
  const shot=async name=>{
    await p.waitForTimeout(400);
    await p.screenshot({path:path+'/'+name+width+'.png'});
  };
  const checks=await p.evaluate(()=>{
    const {save,oceanWorld:w,worldCycle:c,hook,render,uiManager}=layoutGame;
    uiManager.closeModal(); c.getGlobalEvent=()=>({active:false});
    save.data.currentSea=4;save.data.unlockedSeas=[1,2,3,4];save.data.level=24;
    c.clearWeatherEvent();w.populateWorld(save);
    const n=w.entities.fish.length, t=w.entities.treasures.length;
    if(!c.setWeatherEvent('brass_hour',{seaId:4}))throw Error('no brass');
    w.update(16,hook);
    const xy=w.entities.fish.map(f=>[f.x,f.y]);
    for(let i=0;i<40;i++) w.update(16,hook);
    const frozen=w.entities.fish.every((f,i)=>f.x===xy[i][0]&&f.y===xy[i][1]);
    c.weatherEventRemainingSec=30;uiManager.updateHUD(hook,'SURFACE_IDLE');render();
    return {frozen,added:xy.length-n,gears:w.entities.treasures.length-t};
  });
  console.log(width,checks);await shot('brass');
  assert.deepEqual(checks,{frozen:true,added:6,gears:4});
  const state=await p.evaluate(()=>{
    const {oceanWorld:w,worldCycle:c,hook,render}=layoutGame;
    const fish=w.entities.fish.at(-1);
    hook.capacity=5;hook.x=fish.x;hook.y=fish.y;
    hook.addCatch(fish);
    const caught=hook.caughtItems.includes(fish);
    const swimmer=w.entities.fish[1],x=swimmer.x;
    c.weatherEventRemainingSec=.016;w.update(16,hook);render();
    const resumed=!w.clockStopped&&c.brassFade>0&&swimmer.x!==x;
    const before=[...w.entities.fish];
    c.setWeatherEvent('godless_water');w.update(16,hook);c.godlessMix=1;layoutGame.uiManager.updateHUD(hook,'SURFACE_IDLE');render();
    const free=w.entities.fish.filter(f=>f.state==='SWIMMING');
    return {caught,resumed,all:before.length,remaining:free.length,alone:free.every(f=>!f.schoolId&&f.rarity!=='common'),hidden:w.silentShoal.hidden.length};
  });
  console.log(state);await shot('quiet');assert.ok(state.caught&&state.resumed&&state.alone&&state.hidden>0);
  assert.ok(await p.evaluate(()=>{
    const {oceanWorld:w,worldCycle:c,hook,render}=layoutGame;
    const restore=w.silentShoal.hidden.slice();
    c.clearWeatherEvent();w.update(16,hook);c.godlessMix=0;layoutGame.uiManager.updateHUD(hook,'SURFACE_IDLE');render();
    return restore.every(f=>w.entities.fish.includes(f));
  }));
  await p.evaluate(()=>{const m=layoutGame.uiManager.minimapUI;m.isUnlocked=()=>true;m.openChartNavigation()});
  await p.waitForTimeout(350);
  await p.locator('[data-chart-realm="3"]').click();
  await shot('chart');
  assert.equal(await p.locator('.chart-realm-title').innerText(),'Astral Shimmerfall');
  const journal=async tab=>p.evaluate(tab=>{layoutGame.uiManager.closeModal();layoutGame.uiManager.openJournal(tab)},tab);
  await journal('crew');
  assert.equal(await p.locator('.bond-crew').count(),0);
  await p.evaluate(()=>layoutGame.save.data.level=25);
  await journal('crew');
  assert.equal(await p.locator('.bond-crew').count(),1);
  await p.evaluate(()=>layoutGame.save.data.skeletons={megalodonJaw:4,dunkleosteus:4,plesiosaur:4});
  await journal('skeletons');await shot('bones');
  await journal('scoreboard');
  await p.waitForTimeout(300);
  for(const mode of ['level','derby']){
    await p.evaluate(async mode=>{
      const {getCurrentDerby}=await import('/src/systems/WeeklyDerby.js');
      const derby=getCurrentDerby();
      const entries=['Fin','The Silver Admiral','Cora'].map((username,i)=>({id:'id'+i,username,isCurrent:i===1,level:40-i,coins:9000,xp:37,totalFishCaught:55,createdAt:42,weeklyDerby:{...derby,challengeId:derby.id,score:100-i,bestCatchName:'Golden Coelacanth'}}));
      await layoutGame.uiManager.renderScoreboardTab(mode,{entries,online:false});
    },mode);
    await p.locator('.scoreboard-row').first().evaluate(el=>el.scrollIntoView({block:'center'}));
    await shot(mode);
    const positions=await p.locator('.captain-row-actions .scoreboard-inspect-btn').evaluateAll(nodes=>nodes.map(n=>Math.round(n.getBoundingClientRect().x)));
    if(mode==='level'){
      const visits=await p.locator('[data-visit-aquarium]').evaluateAll(els=>els.map(e=>{
        const r=e.getBoundingClientRect();
        return r.width>0&&r.right<=e.closest('td').getBoundingClientRect().right?Math.round(r.x):null;
      }));
      assert.ok(visits.length===3 && visits[0] && new Set(visits).size===1,JSON.stringify(visits));
    }else{
      assert.ok(await p.locator('.derby-standings td:last-child').first().isVisible());
      assert.equal(await p.locator('.derby-standings .badge-you').count(),0);
    }
    console.log(mode,positions);
    assert.ok(positions.length>=3 && new Set(positions).size===1);
  }
  await p.evaluate(()=>layoutGame.npcSystem.handleOptionChosen({action:save=>{save.spendCoins(200);save.addBuff('foggedLens',90000);save.addXp(60);return {message:'The lens clouds over.',success:true}}}));
  await shot('outcome');
  assert.ok(await p.locator('.voyage-outcome .loss').count()>=2);
  assert.deepEqual(errors,[]);
  await p.close();
 }
}finally{await b.close()}
