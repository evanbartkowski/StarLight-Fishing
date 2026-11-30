import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5173/';
const browser=await chromium.launch({channel:'msedge',headless:true});
try {
 for(const javascriptEnabled of [false,true])for(const width of [320,390,1366]){
  const page=await browser.newPage({viewport:{width,height:900},javaScriptEnabled:javascriptEnabled,serviceWorkers:'block'});
  await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
  await page.goto(base);if(javascriptEnabled)await page.waitForSelector('#game-hud');
  const schema=await page.locator('script[type="application/ld+json"]').textContent(),graph=JSON.parse(schema)['@graph'];
  assert.ok(graph.some(x=>x['@type']==='Organization'),'publisher has a stable Organization entity');
  assert.ok(!schema.includes('aggregateRating'),'ratings require real published evidence');
  assert.equal(await page.locator('h1').count(),1,'one clear brand heading');
  assert.equal(await page.locator('#seo-game-hub,.game-guide-links').count(),0,'the original start screen has no added guide or navigation');
  assert.equal(await page.locator('.welcome-creator').textContent(),'created by: Evan Bartkowski');
  assert.ok(await page.locator('#btn-guest-start').isVisible(),'instant guest play stays visible');
  assert.equal(await page.locator('body').evaluate(n=>n.scrollWidth<=innerWidth),true,'no horizontal page overflow');
  if(!javascriptEnabled)assert.equal(await page.locator('#loading-screen').isVisible(),false,'no-JS readers can access the guide');
  await page.screenshot({path:`.qa/start-restored-${javascriptEnabled?'js':'nojs'}-${width}.png`});
  console.log(`PASS restored start screen, accurate schema and responsive layout: ${width}px, JavaScript ${javascriptEnabled}`);await page.close();
 }
}finally{await browser.close();}
