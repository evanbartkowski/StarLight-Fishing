import assert from 'node:assert/strict';
import {chromium,webkit} from '@playwright/test';

// Sample the composited screen. Reading the sky canvas alone misses flashes
// from the dialog, its backdrop, or the transition to gameplay.
async function sample(page) {
  const png=await page.screenshot({scale:'css'});
  return page.evaluate(async data=>{
    const image=new Image();
    image.src='data:image/png;base64,'+data;
    await image.decode();
    const probe=document.createElement('canvas');
    probe.width=probe.height=32;
    const ctx=probe.getContext('2d');
    ctx.drawImage(image,0,0,32,32);
    const pixels=ctx.getImageData(0,0,32,32).data;
    let white=0,lit=0;
    for(let i=0;i<pixels.length;i+=4){
      if(Math.min(pixels[i],pixels[i+1],pixels[i+2])>225)white++;
      if(pixels[i+2]>16)lit++;
    }
    return {white,lit};
  },png.toString('base64'));
}

for(const engine of [webkit,chromium]){
  const browser=await engine.launch();
  try{
    const portrait={width:390,height:844},landscape={width:844,height:390};
    const page=await browser.newPage({viewport:portrait,deviceScaleFactor:3,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/googleapis\.com|cloudfunctions\.net/,route=>route.abort());
    await page.goto(process.env.GAME_TEST_URL||'http://127.0.0.1:5173/');
    await page.locator('#btn-guest-start').tap();
    const intro=page.locator('#opening-voyage');
    await intro.waitFor();
    let rotated=false,returned=false,lost=false,frames=0,visible=false,recovered=false;
    const start=Date.now();
    while(true){
      assert.ok(Date.now()-start<40000,'intro did not finish');
      const state=await intro.evaluateAll(([d])=>d&&({
        phase:d.dataset.phase,time:Number(d.dataset.time||0),
        fallback:d.classList.contains('voyage-static'),
        lastWord:Number(d.querySelector('.voyage-dialogue p:last-child span:last-child').style.opacity)
      }));
      if(!state)break;
      const {phase,time}=state;
      if(phase==='ready')await page.locator('#voyage-begin').tap();
      if(time>6&&!rotated){await page.setViewportSize(landscape);rotated=true;}
      if(time>10&&!returned){await page.setViewportSize(portrait);returned=true;}
      if(time>13&&!lost){
        assert.equal(await intro.evaluate(d=>d.classList.contains('voyage-static')),false);
        await intro.locator('.voyage-sky').evaluate(c=>c.dispatchEvent(new Event('contextlost')));
        lost=true;
      }
      const {white,lit}=await sample(page);
      frames++;
      assert.ok(white<512,engine.name()+' white screen during '+phase+' at '+time);
      if(phase==='playing'&&time>8&&!lost&&lit>10)visible=true;
      if(state.fallback&&state.lastWord===1&&lit>100)recovered=true;
      await page.waitForTimeout(110);
    }
    assert.ok(visible&&recovered,'visible sky and dialogue before and after losing the canvas');
    await page.locator('#voyage-objective:not([hidden])').waitFor();
    assert.equal(await page.locator('#game-canvas').evaluate(n=>n.inert),false);
    assert.deepEqual(errors,[]);
    console.log('PASS',engine.name(),frames,'frames, mobile rotation, canvas loss, gameplay handoff');
  }finally{await browser.close();}
}
