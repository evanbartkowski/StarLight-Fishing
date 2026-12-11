export async function openHarborGame(page,base=process.env.GAME_TEST_URL||'http://127.0.0.1:5182/'){
 await page.route(/googleapis\.com|cloudfunctions\.net/,route=>route.abort());
 await page.route('**/src/main.js*',async route=>{const response=await route.fetch();await route.fulfill({response,body:await response.text()+'\nwindow.harbor={save,uiManager,hook,oceanWorld,worldCycle,gameLoop,npcSystem,accountManager,render,update,getState:()=>gameState,setState:s=>{gameState=s;hook.state=s;}};'});});
 await page.goto(base);await page.waitForFunction(()=>window.harbor);
 await page.evaluate(()=>{const{save,npcSystem}=window.harbor;Object.assign(save.data.settings,{hasSeenTutorial:true,hasStartedAdventure:true,hasSeenOpeningVoyage:true,openingVoyagePending:false,hasSeenCharacterIntroduction:true,hasSeenCaptainWelcome:true,isMuted:true,hideVoyageObjective:true});save.data.stats.totalCasts=8;npcSystem.encounterCooldown=1e9;save.save();});
 await page.click('#btn-guest-start');await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
 await page.evaluate(()=>{const h=window.harbor;h.gameLoop.stop();h.uiManager.closeModal();h.uiManager._saleNoticePending=null;h.uiManager._saleNoticeCleanup?.();h.accountManager.syncCloudSave=async()=>{};h.setState('SURFACE_IDLE');});
}
export function dispatchTouch(target,type,id,x,y){
 const touch={identifier:id,clientX:x,clientY:y,target},event=new Event(type,{bubbles:true,cancelable:true});
 Object.defineProperties(event,{touches:{value:type==='touchend'||type==='touchcancel'?[]:[touch]},changedTouches:{value:[touch]}});
 target.dispatchEvent(event);return event.defaultPrevented;
}
