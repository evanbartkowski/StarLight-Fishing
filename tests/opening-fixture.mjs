// Media tests opt in explicitly now that account entry never launches a film.
export async function showManualOpening(page,fixture='introGame'){
 await page.waitForFunction(()=>document.getElementById('welcome-popup').style.display==='none');
 if(await page.locator('#btn-tutorial-ready').count())await page.locator('#btn-tutorial-ready').click();
 await page.evaluate(fixture=>{const{uiManager,save}=window[fixture];save.data.settings.hasSeenTutorial=false;void uiManager.watchOpeningVoyage({onReveal:()=>{uiManager.openTutorial();save.data.settings.hasSeenTutorial=true;save.save();}});},fixture);
}
