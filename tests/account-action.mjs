import assert from 'node:assert/strict';
import {chromium,webkit} from '@playwright/test';
const safari=process.env.GAME_BROWSER_ENGINE==='webkit';
const browser=await(safari?webkit:chromium).launch({...(safari?{}:{channel:'msedge'}),headless:true});
try{for(const width of[1280,390,320])for(const mode of['resetPassword','signIn']){
 const page=await browser.newPage({viewport:{width,height:850},serviceWorkers:'block'}),errors=[],writes=[];page.on('pageerror',e=>errors.push(e.message));
 const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,authorization,firebase-instance-id-token,x-firebase-appcheck','Access-Control-Allow-Methods':'POST,OPTIONS'};
 await page.route('**/identitytoolkit.googleapis.com/**',route=>route.fulfill({status:200,contentType:'application/json',headers,body:JSON.stringify({email:'captain@example.test',requestType:'PASSWORD_RESET'})}));
 await page.route('**/*cloudfunctions.net/captainAccount',route=>{if(route.request().method()==='POST')writes.push(route.request().postDataJSON().data);return route.fulfill({status:200,contentType:'application/json',headers,body:JSON.stringify({result:{reset:true}})});});
 await page.goto((process.env.GAME_TEST_URL||'http://127.0.0.1:5173/')+'account-action.html?mode='+mode+'&oobCode=valid-recovery-code');await page.locator('#reset-password-form').waitFor({state:'visible'});
 if(mode==='signIn')await page.fill('#reset-email','captain@example.test');
 assert.equal(await page.locator('#reset-new-password').getAttribute('minlength'),'4');assert.equal(await page.locator('#reset-new-password').getAttribute('maxlength'),'42');
 await page.fill('#reset-new-password','tiny');await page.fill('#reset-confirm-password','nope');await page.click('#reset-submit');assert.match(await page.locator('#account-action-status').textContent(),/do not match/);assert.equal(writes.length,0);
 await page.fill('#reset-confirm-password','tiny');await page.click('#reset-submit');await page.waitForFunction(()=>document.getElementById('account-action-status').textContent.includes('Password saved'));
 assert.equal(writes.length,1);assert.deepEqual(writes[0],{action:'reset',code:'valid-recovery-code',password:'tiny',...(mode==='signIn'?{email:'captain@example.test',kind:'emailLink'}:{})});assert.equal(await page.locator('#reset-password-form').isVisible(),false);assert.ok(!page.url().includes('oobCode'));
 await page.screenshot({path:`.qa/account-recovery-${mode}-${width}.png`});assert.deepEqual(errors,[]);console.log(`PASS ${mode} recovery UI ${width}px: form bounds, email proof where required, confirmation, one reset submission and code removal`);await page.close();
}}finally{await browser.close();}
