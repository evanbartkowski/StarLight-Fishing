import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {openHarborGame} from './harbor-interaction-fixture.mjs';
await mkdir('.qa/harbor-images',{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 for(const width of [1280,390]){
  const page=await browser.newPage({viewport:{width,height:850},hasTouch:width<500});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await openHarborGame(page);
  await page.evaluate(()=>{const h=window.harbor;h.worldCycle.timer=180;h.worldCycle.weather='CLEAR';h.worldCycle.getGlobalEvent=()=>({active:false,id:'aurora_borealis'});h.oceanWorld.spawnUnionPicket=true;h.oceanWorld.populateWorld(h.save);h.oceanWorld.causticTimer=6;h.oceanWorld.hotspotManager.timer=12;h.oceanWorld.hotspotManager.update(0);h.render();});
  const school=await page.evaluate(()=>window.harbor.oceanWorld.entities.fish.filter(f=>f.isUnionFish).map(f=>f.unionSign));assert.equal(new Set(school).size,3);
  await page.screenshot({path:`.qa/harbor-images/harbor-art-${width}.png`});
  const result=await page.evaluate(async()=>{
   const{drawSunlitRays}=await import('/src/rendering/SunlitRays.js'),{drawWaterHotspot}=await import('/src/rendering/WaterHotspot.js');
   const c=document.createElement('canvas');c.width=720;c.height=520;const ctx=c.getContext('2d',{willReadFrequently:true});
   const stamp=(opts={})=>{ctx.clearRect(0,0,720,520);drawSunlitRays(ctx,{surfaceY:0,width:720,height:520,time:4,...opts});return ctx.getImageData(0,0,720,520).data;};
   const sum=bytes=>bytes.reduce((n,v,i)=>n+(i%4===3?v:0),0);
   const day=sum(stamp()),night=sum(stamp({night:true})),deep=sum(stamp({surfaceY:-1000}));
   const stillA=Array.from(stamp({reduced:true,time:0})),stillB=Array.from(stamp({reduced:true,time:60}));
   const a=stamp({time:0}),b=stamp({time:9});let changed=0;for(let i=3;i<a.length;i+=4)if(a[i]!==b[i])changed++;
   const sheet=document.createElement('canvas');sheet.id='harbor-art-sheet';sheet.width=720;sheet.height=620;const s=sheet.getContext('2d');s.fillStyle='#101e30';s.fillRect(0,0,720,620);
   s.font='15px Georgia';s.fillStyle='#e6d6ad';s.fillText('Seven seas · living feeding ripples',28,29);
   for(let realm=1;realm<=7;realm++){const x=realm%2?180:530,y=65+Math.floor((realm-1)/2)*72;s.strokeStyle='#34676c';s.beginPath();s.moveTo(x-110,y);s.lineTo(x+110,y);s.stroke();drawWaterHotspot(s,{x,y},{time:12,alpha:1,seaId:realm,cameraY:0});s.fillStyle='#9cb7c9';s.font='11px Georgia';s.fillText(`Realm ${realm}`,x-100,y-13);}
   const{renderFishEasterEggOverlay,UNION_SIGNS}=await import('/src/systems/EasterEggs.js');
   s.fillStyle='#e6d6ad';s.font='15px Georgia';s.fillText('Hand-lettered protest placards',28,370);
   let maxTextWidth=0;for(const text of UNION_SIGNS){const fish={isUnionFish:true,unionSign:text,direction:1};s.save();s.translate(180,480);renderFishEasterEggOverlay(s,fish,null,0);s.restore();maxTextWidth=Math.max(maxTextWidth,fish._placardWidth);}
   s.fillStyle='#101e30';s.fillRect(0,385,720,235);
   [UNION_SIGNS[5],UNION_SIGNS[11],UNION_SIGNS[13],UNION_SIGNS[34]].forEach((text,i)=>{s.save();s.translate(105+i*173,490);renderFishEasterEggOverlay(s,{isUnionFish:true,unionSign:text,direction:1},null,0);s.restore();});
   document.body.replaceChildren(sheet);document.body.style.overflow='auto';return{day,night,deep,still:JSON.stringify(stillA)===JSON.stringify(stillB),changed,maxTextWidth};
  });
  assert.ok(result.day>result.night*2);assert.equal(result.deep,0,'rays must not restart at a deep camera');assert.equal(result.still,true);assert.ok(result.changed>1000);assert.ok(result.maxTextWidth<=130);
  if(width===1280)await page.locator('#harbor-art-sheet').screenshot({path:'.qa/harbor-images/hotspots-placards.png'});
  assert.deepEqual(errors,[]);console.log(`Native harbor art ${width}px: seven palettes, animated/quiet rays, true depth fade, bounded placards`,result);await page.close();
 }
}finally{await browser.close();}
