import assert from 'node:assert/strict';import {chromium} from '@playwright/test';
const base=process.env.GAME_TEST_URL||'http://127.0.0.1:5173/',browser=await chromium.launch({channel:process.env.GAME_BROWSER_CHANNEL||'msedge',headless:true});
try{for(const width of [1366,390]){
 const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(e.message));
 await page.route(/googleapis\.com|cloudfunctions\.net/,r=>r.abort());
 await page.route('**/src/main.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:await r.text()+'\nwindow.scoreGame={save,uiManager,accountManager,leaderboardManager,gameLoop};'});});
 await page.addInitScript(()=>{localStorage.setItem('ssf_accounts_v1',JSON.stringify({scorecaptain:{username:'ScoreCaptain',cloudUid:'score-uid',createdAt:123}}));localStorage.setItem('ssf_active_session_v1',JSON.stringify({username:'ScoreCaptain'}));localStorage.setItem('ssf_save_user_scorecaptain',JSON.stringify({level:4,coins:25,settings:{hasSeenTutorial:true,hasSeenOpeningVoyage:true},stats:{totalCasts:2,totalFishCaught:2}}));});
 await page.goto(base);await page.waitForFunction(()=>window.scoreGame);
 assert.equal(await page.evaluate(()=>window.scoreGame.leaderboardManager.inFlight.size),0,'welcome screen never publishes an un-restored local score');
 await page.evaluate(async()=>{
  const g=window.scoreGame,{getCurrentDerby}=await import('/src/systems/WeeklyDerby.js'),derby=getCurrentDerby();window.scoreWrites=[];window.scoreReads=[];window.remoteLevel=8;
  const fresh={...g.save.data,level:30,coins:500,settings:{...g.save.data.settings,hasSeenTutorial:true,hasSeenOpeningVoyage:true},weeklyDerby:{weekId:derby.weekId,challengeId:derby.id,score:12.7,bestCatchName:'Nautilus'}};
  g.accountManager.loadCloud=async()=>({readCloudSave:async()=>({snapshot:JSON.stringify(fresh),revision:1}),writeCloudSave:async()=>2,logoutCloud:async()=>{}});
  g.leaderboardManager.loadBackend=async()=>({publishScore:async(key,score,uid)=>{window.scoreWrites.push({key,score,uid});return uid;},readScores:async(mode,challenge)=>{window.scoreReads.push({mode,challenge});return[{id:'score-uid',username:'ScoreCaptain',level:g.save.data.level,xp:0,coins:g.save.data.coins,totalFishCaught:2,totalGoldEarned:500,maxDepthReached:100,createdAt:123,weeklyDerby:fresh.weeklyDerby},{id:'other',username:'SeaFriend',level:window.remoteLevel,xp:0,coins:200,totalFishCaught:1,totalGoldEarned:200,maxDepthReached:20,createdAt:456,weeklyDerby:{...fresh.weeklyDerby,score:50}}];}});
 });
 await page.click('#btn-welcome-start');await page.waitForFunction(()=>window.scoreWrites.length>0&&document.getElementById('welcome-popup').style.display==='none');
 const first=await page.evaluate(()=>window.scoreWrites[0]);assert.equal(first.score.coins,500);assert.equal(first.score.level,30);assert.equal(first.score.weeklyDerby.score,12.7);assert.equal(first.uid,'score-uid');assert.equal(first.score.inventory,undefined);
 await page.evaluate(()=>{const g=window.scoreGame;g.gameLoop.stop();g.save.data.coins=750;window.dispatchEvent(new Event('online'));});await page.waitForFunction(()=>window.scoreWrites.at(-1).score.coins===750);
 await page.evaluate(()=>window.scoreGame.uiManager.openJournalLogbook('journal','scoreboard'));await page.getByText('SeaFriend',{exact:true}).waitFor();
 assert.equal(await page.locator('.row-current-user .badge-you').count(),1);
 await page.evaluate(()=>{window.remoteLevel=88;window.dispatchEvent(new Event('focus'));});await page.waitForFunction(()=>document.querySelector('#journal-tab-content').textContent.includes('88'));
 await page.locator('[data-sort="derby"]').click();await page.waitForFunction(()=>window.scoreReads.some(r=>r.mode==='derby'&&r.challenge?.id));await page.screenshot({path:`.qa/ocean-scoreboard-${width}.png`});
 await page.evaluate(()=>window.scoreGame.uiManager.openJournalLogbook('journal','crew'));const reads=await page.evaluate(()=>window.scoreReads.length);await page.evaluate(()=>window.dispatchEvent(new Event('focus')));assert.equal(await page.evaluate(()=>window.scoreReads.length),reads);
 assert.deepEqual(errors,[]);console.log(`PASS native score sync ${width}px: cloud restore before publishing, public-only fields, fractional derby score, reconnect upload, live remote ranks, derby query and stopped hidden refresh`);await page.close();
}}finally{await browser.close();}
