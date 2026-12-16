import {openExpandedAquarium} from './aquarium-expansion-fixture.mjs';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 for(const width of [1100,390]){
  const p=await browser.newPage({viewport:{width,height:800},hasTouch:width<500});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await openExpandedAquarium(p);
  await p.evaluate(()=>{layoutGame.save.data.coins=20000000;layoutGame.save.save();});
  assert.equal(await p.locator('[data-panel="upgrade"],[data-panel="collection"]').count(),0);
  const snap=name=>p.screenshot({path:'output/playwright/atelier/'+name+width+'.png'});
  await p.locator('[data-panel="shop"]').click();
  const ids=['tidal_cathedral','solar_garden','epoch_engine'];
  for(const id of ids){
   const btn=p.locator('[data-op="buy"][data-catalog="'+id+'"]');
   await btn.scrollIntoViewIfNeeded();
   await p.waitForFunction(id=>document.querySelector('img[data-preview="'+id+'"]').naturalWidth>0,id);
   if(id==='solar_garden')await snap('shop');
   await btn.click();
   await p.waitForFunction(id=>layoutGame.save.data.aquarium.sanctuary.ownedDecor[id]===1,id);
  }
  assert.equal(await p.evaluate(()=>layoutGame.save.data.coins),5000000);
  await p.locator('[data-panel="edit"]').click();
  for(const id of ids){
   await p.locator('[data-place="'+id+'"]').click();
   await p.evaluate(x=>{
    const a=layoutGame.uiManager.sanctuaryPage;
    a.editor.change(a.editor.selected,{x,y:.8,scale:innerWidth<500?.58:1.3});
    a.syncEditor();
   },.21+.29*ids.indexOf(id));
  }
  await p.locator('[data-editor="done"]').click();
  await p.waitForFunction(()=>!layoutGame.uiManager.sanctuaryPage.editor);
  await p.waitForFunction(()=>layoutGame.save.data.aquarium.sanctuary.placements.some(a=>a.catalogId==='epoch_engine'));
  await snap('gallery');
  if(width>500){
   const count=await p.evaluate(async()=>{
    const {SANCTUARY_DECOR}=await import('/functions/shared/SanctuaryCatalog.js');
    const {sanctuaryPreview}=await import('/src/rendering/SanctuaryArtwork.js');
    const grid=document.createElement('div');
    grid.style='position:fixed;inset:0;z-index:2147483647;display:grid;grid-template-columns:repeat(9,120px);background:black;align-content:start';
    document.body.appendChild(grid);
    for(const item of Object.values(SANCTUARY_DECOR).filter(i=>i.source==='shop')){
     const img=new Image(120,72);img.src=sanctuaryPreview(item);grid.appendChild(img);
    }
    await Promise.all([...grid.children].map(img=>img.decode()));
    return new Set([...grid.children].map(img=>img.src)).size;
   });
   assert.equal(count,70);await snap('catalog');
  }
  assert.deepEqual(errors,[]);await p.close();console.log(width,'gallery purchase, placement, save passed');
 }
}finally{await browser.close();}
