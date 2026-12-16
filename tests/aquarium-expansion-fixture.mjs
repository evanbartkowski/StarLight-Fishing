import {openLayoutGame} from './browser-layout-fixture.mjs';
export async function openExpandedAquarium(page,{tier=6}={}){
 await openLayoutGame(page);
 await page.evaluate(async tier=>{
  const {save,uiManager}=layoutGame;const {FISH_SPECIES}=await import('/src/data/FishData.js');
  save.data.coins=900000;save.data.gems=1000;save.data.level=60;save.data.upgrades.personalAquarium=tier;save.data.unlockedSeas=[1,2,3,4,5,6,7];
  const ids=['minnow','golden_seahorse','realm_2_glowroot_horsesea','realm_4_corinthian_seahorse','realm_5_cloudlace_seahorse'];
  save.data.inventory=ids.map((id,i)=>{const s=FISH_SPECIES.find(s=>s.id===id);return{instanceId:'expansion-'+i,speciesId:s.id,name:s.name,rarity:s.rarity,type:'fish',size:30,weight:1,value:s.baseValue||10};});
  save.data.aquarium.slottedItemIds=save.data.inventory.map(i=>i.instanceId);delete save.data.aquarium.sanctuary;save.save();uiManager.openAquariumModal();
 },tier);
 await page.waitForFunction(()=>layoutGame.uiManager.sanctuaryPage?.scene);await page.waitForFunction(()=>!document.getElementById('realm-cloud-transition'));
}
export async function expandInShop(page,tier){
 await page.locator('#aq-exit').click();
 await page.waitForSelector('#aquarium-page',{state:'detached'});
 await page.waitForFunction(()=>!document.getElementById('realm-cloud-transition'));
 await page.evaluate(()=>layoutGame.uiManager.openShop('upgrades'));
 await page.locator('.btn-upgrade[data-upgrade="personalAquarium"]').click({timeout:8000});
 await page.waitForFunction(n=>layoutGame.save.data.upgrades.personalAquarium===n,tier);
 if(tier===6)await page.locator('details:has(#btn-shop-view-aquarium) summary').click();
 await page.locator('#btn-shop-view-aquarium').click();
 await page.waitForFunction(n=>layoutGame.uiManager.sanctuaryPage?.state?.tier===n,tier);
 await page.waitForFunction(()=>!document.getElementById('realm-cloud-transition'));
}
