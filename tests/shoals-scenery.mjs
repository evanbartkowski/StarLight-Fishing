import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {openLayoutGame} from './browser-layout-fixture.mjs';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{for(const width of [1280,390]){
 const page=await browser.newPage({viewport:{width,height:850}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await openLayoutGame(page);
 const result=await page.evaluate(async()=>{
  const {drawShoalsGarden}=await import('/src/rendering/ShoalsGarden.js');
  const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=850;const c=canvas.getContext('2d');
  const draw=(time,reducedMotion=false)=>{c.clearRect(0,0,canvas.width,canvas.height);drawShoalsGarden(c,{width:canvas.width,height:850,surfaceY:220,time,reducedMotion});return c.getImageData(0,0,canvas.width,850).data;};
  const a=draw(0),b=draw(4),r1=draw(2,true),r2=draw(7,true);
  let filled=0,animated=0,reducedDifference=0;for(let i=3;i<a.length;i+=4){if(a[i]>40)filled++;if(a[i]!==b[i])animated++;if(r1[i]!==r2[i])reducedDifference++;}
  const start=performance.now();for(let i=0;i<80;i++)drawShoalsGarden(c,{width:canvas.width,height:850,surfaceY:220,cameraY:400,time:i/60});
  layoutGame.uiManager.closeModal();layoutGame.render();return {filled,animated,reducedDifference,identity:c.getTransform().isIdentity,ms:(performance.now()-start)/80};
 });
 assert.ok(result.filled>0&&result.filled<width*25,'occasional edge scenery leaves the starting water mostly clear');assert.ok(result.animated>10,'sparse plant silhouettes still move');assert.equal(result.reducedDifference,0);assert.equal(result.identity,true);assert.ok(result.ms<20,'cached backgrounds stay within a frame');
 await page.screenshot({path:`.qa/shoals-garden-${width}.png`});assert.deepEqual(errors,[]);console.log(`PASS shoals scenery ${width}px: visible coral/sand/reefs, moving vegetation, stable reduced motion, restored canvas state; ${result.ms.toFixed(2)}ms cached draw`);await page.close();
}}finally{await browser.close();}
