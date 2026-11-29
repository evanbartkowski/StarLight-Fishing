import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { openLayoutGame } from './browser-layout-fixture.mjs';

await mkdir('.qa', { recursive: true });
const browser = await chromium.launch({ channel: process.env.GAME_BROWSER_CHANNEL || 'msedge', headless: true });
try {
  for (const width of [1280, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 500 });
    page.setDefaultTimeout(10000);
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (/render error|Error rendering|Error drawing|Error in.*render/i.test(message.text())) errors.push(message.text()); });
    await openLayoutGame(page);
    await page.evaluate(() => {
      const { save, uiManager } = window.layoutGame;
      save.data.pets = { cat: false, pelican: false, dolphin: false, shark: false };
      uiManager.openJournalLogbook('journal', 'crew');
    });
    assert.equal(await page.locator('[data-pet-skin]:not([disabled])').count(), 0, 'unmet pets cannot sell looks');
    await page.evaluate(() => {
      const { save, uiManager } = window.layoutGame;
      for (const id of ['cat', 'pelican', 'dolphin', 'shark']) save.unlockPet(id);
      save.data.gems = 200; uiManager.openJournalLogbook('journal', 'crew');
    });
    assert.equal(await page.locator('.crew-skin-card').count(), 12);
    for (const [pet, skins] of Object.entries({ cat: ['midnight', 'sakura'], pelican: ['storm', 'sunset'], dolphin: ['aurora', 'rose'], shark: ['tiger', 'abyss'] })) {
      for (const skin of skins) {
        await page.locator(`[data-pet-id="${pet}"][data-pet-skin="${skin}"]`).click();
        await page.waitForFunction(({ pet, skin }) => window.layoutGame.save.getPetSkin(pet) === skin && !window.layoutGame.uiManager._petSkinBusy, { pet, skin });
      }
    }
    assert.equal(await page.evaluate(() => window.layoutGame.save.data.gems), 72, 'eight looks debit exactly their displayed prices');
    await page.locator('[data-pet-id="cat"][data-pet-skin="midnight"]').click();
    assert.equal(await page.evaluate(() => window.layoutGame.save.data.gems), 72, 'owned looks equip free');
    assert.equal(await page.locator('[data-pet-id="cat"][data-pet-skin="midnight"]').getAttribute('aria-pressed'), 'true');
    await page.evaluate(() => { const g = window.layoutGame; g.save.load(); g.uiManager.openJournalLogbook('journal', 'crew'); });
    assert.equal(await page.locator('[data-pet-id="cat"][data-pet-skin="midnight"]').isDisabled(), true);
    await page.waitForFunction(() => Number(getComputedStyle(document.getElementById('modal-overlay')).opacity) > .99);
    await page.locator('.crew-card').first().scrollIntoViewIfNeeded();
    assert.equal(await page.locator('.crew-card').evaluateAll(cards => cards.some(card => card.scrollWidth > card.clientWidth + 1)), false);
    await page.screenshot({ path: `.qa/crew-looks-${width}.png` });

    // Actual companion renderers, including flight/swim poses, rather than mockups.
    const art = await page.evaluate(async () => {
      const [{ PET_SKINS }, { ShipsCat, PerchingPelican }, { drawMarinePet }, { specimen }] = await Promise.all([
        import('/src/data/PetSkins.js'), import('/src/entities/BoatCompanions.js'), import('/src/rendering/MarinePetArt.js'), import('/src/ui/CatchCard.js'),
      ]);
      const g = window.layoutGame; g.uiManager.closeModal(); g.setState('SURFACE_IDLE'); g.render();
      for (const [id, pet] of Object.entries({ cat: g.oceanWorld.shipsCat, pelican: g.oceanWorld.pelican, dolphin: g.oceanWorld.dolphin, shark: g.oceanWorld.shark })) {
        if (pet.skinId !== g.save.getPetSkin(id)) throw Error('world companion ignored equipped skin: ' + id);
      }
      const canvas = document.createElement('canvas'); canvas.id = 'crew-skin-sheet'; canvas.width = 1080; canvas.height = 1160;
      canvas.style.cssText = 'position:absolute;left:0;top:0;z-index:999999;width:100%;height:auto;background:#102b3c'; document.body.append(canvas);
      const c = canvas.getContext('2d'), signatures = {};
      c.fillStyle = '#102b3c'; c.fillRect(0, 0, 1080, 1160); c.font = '26px Georgia'; c.fillStyle = '#eadbb5'; c.fillText('Vessel companions · a wardrobe for the sea', 30, 42);
      Object.entries(PET_SKINS).forEach(([petId, skins], row) => {
        signatures[petId] = [];
        Object.values(skins).forEach((skin, col) => {
          const x = 180 + col * 360, y = 150 + row * 220;
          c.save(); c.translate(x, y); c.scale(2.6, 2.6);
          if (petId === 'cat') {
            const cat = new ShipsCat(); cat.skinId = skin.id; cat.tailTimer = .9;
            const pos = cat.getDeckPosition(0); c.translate(-pos.x, -pos.y); cat.render(c, 0);
          } else if (petId === 'pelican') {
            const bird = new PerchingPelican(); bird.skinId = skin.id; bird.flapTimer = .9;
            const pos = bird.getBowspritPosition(0); c.translate(-pos.x, -pos.y); bird.render(c, 0);
          } else drawMarinePet(c, petId, .9, skin.id);
          c.restore();
          c.font = '19px Georgia'; c.textAlign = 'center'; c.fillStyle = '#e6e4d5'; c.fillText(skin.label, x, y + 80);
          c.font = '12px sans-serif'; c.fillStyle = '#9dc6d5'; c.fillText(skin.cost ? skin.cost + ' Gems' : 'Original look', x, y + 102);
          signatures[petId].push(c.getImageData(col * 360, 55 + row * 220, 360, 170).data.reduce((n, v, i) => (n + v * (i % 31 + 1)) % 1000000007, 0));
        });
      });
      // Use the same native koi artwork at a generous inspection size.
      c.save(); const koi = specimen({ speciesId: 'moonlit_koi' }, 870, 1070);
      Object.assign(koi, { scale: 2.4, direction: 1, facingScale: 1, wiggleTimer: .9 }); koi.render(c); c.restore();
      c.font = '16px Georgia'; c.fillStyle = '#e1def3'; c.fillText('Moonlit Koi · Illusion fish', 870, 1140);
      return signatures;
    });
    for (const signatures of Object.values(art)) assert.equal(new Set(signatures).size, 3, 'looks must visibly change the actual pet renderer');
    await page.locator('#crew-skin-sheet').screenshot({ path: `.qa/crew-skins-art-${width}.png` });
    await page.evaluate(async () => {
      document.getElementById('crew-skin-sheet').remove();
      const { specimen } = await import('/src/ui/CatchCard.js');
      const { hook, uiManager, setState } = window.layoutGame;
      const fish = specimen({ speciesId: 'moonlit_koi', name: 'Moonlit Koi' }, 100, 100);
      hook.caughtItems = [fish]; hook.firstCatchItems = [fish]; hook.maxDepthReachedThisDive = 500;
      setState('CATCH_SUMMARY'); uiManager.openCatchSummary(hook, () => setState('SURFACE_IDLE'));
    });
    await page.locator('.illusion-tag').waitFor();
    assert.match(await page.locator('.catch-item-name').innerText(), /Moonlit Koi[\s\S]*Illusion fish/);
    assert.match(await page.locator('#first-catch-meta').innerText(), /Illusion fish/);
    await page.waitForFunction(() => Number(getComputedStyle(document.getElementById('first-catch-spotlight')).opacity) > .99);
    await page.screenshot({ path: `.qa/moonlit-koi-discovery-${width}.png` });

    const points = await page.evaluate(async () => {
      const { worldCycle } = window.layoutGame;
      const { getConstellationScreenCoords } = await import('/src/systems/EasterEggs.js');
      const g = window.layoutGame; g.uiManager.closeModal(); g.setState('SURFACE_IDLE'); g.hook.caughtItems = [];
      worldCycle.timer = 500; worldCycle.constellationState = { active: true, solved: false, clicked: new Set(), lastNightKey: worldCycle._dayCount || 0, remainingSec: 150, alpha: 1 };
      g.update(0); g.render(); return getConstellationScreenCoords(innerWidth, g.oceanWorld.surfaceY, 0);
    });
    await page.waitForFunction(() => Number(getComputedStyle(document.getElementById('modal-overlay')).opacity) < .01);
    for (const point of points) {
      if (width < 500) await page.touchscreen.tap(point.x + 5, point.y + 4); else await page.mouse.click(point.x + 5, point.y + 4);
      await page.evaluate(() => window.layoutGame.render());
    }
    const stars = await page.evaluate(() => { const { worldCycle } = window.layoutGame; return { count: worldCycle.constellationState.clicked.size, solved: worldCycle.constellationState.solved }; });
    assert.deepEqual(stars, { count: 7, solved: true }, 'every visible constellation marker must accept real taps');
    await page.screenshot({ path: `.qa/constellation-markers-${width}.png` });
    const caught = await page.evaluate(async () => {
      const [{ Fish }, { FISH_SPECIES }] = await Promise.all([import('/src/entities/Fish.js'), import('/src/data/FishData.js')]);
      const g = window.layoutGame, fish = new Fish(FISH_SPECIES.find(s => s.shape === 'mermaid'), 200, 2000, { shinyChance: 0 });
      Object.assign(fish, { x: 200, y: 2000, minY: 100, maxY: 10000, scale: 2, facingScale: 1, direction: 1, evasion: null, wiggleTimer: 0 });
      for (const type of ['fish', 'treasures', 'relics', 'hazards', 'powerups', 'flora']) g.oceanWorld.entities[type] = [];
      g.oceanWorld.entities.fish = [fish]; g.setState('DESCENDING');
      Object.assign(g.hook, { x: 80, y: 2025, prevX: 80, prevY: 2025, targetX: 80, caughtItems: [], capacity: 20 });
      g.update(0); return g.hook.caughtItems.length;
    });
    assert.equal(caught, 1, 'real fishing collision must catch a visible mermaid tail');
    assert.deepEqual(errors, []);
    console.log(`PASS crew/targets ${width}px: all eight purchases, free reuse and reload, 12 actual looks, equipped world pets, Koi discovery label, seven real constellation taps, real mermaid-tail catch`);
    await page.close();
  }
} finally { await browser.close(); }
