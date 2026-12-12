import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { openLayoutGame } from './browser-layout-fixture.mjs';

await mkdir('.qa', { recursive: true });
const browser = await chromium.launch({ channel: process.env.GAME_BROWSER_CHANNEL || 'msedge', headless: true });
try {
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 500 });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await openLayoutGame(page);
    const report = await page.evaluate(async () => {
      const [{ FISH_SPECIES }, { LEGENDARY_SPECIES }, { drawMermaid }, { drawSeahorse }, { specimenThumbnail }, { specimen }] = await Promise.all([
        import('/src/data/FishData.js'), import('/src/data/legendaries.js'), import('/src/rendering/MermaidArtwork.js'),
        import('/src/rendering/SeahorseArtwork.js'), import('/src/ui/SpecimenArtwork.js'), import('/src/ui/CatchCard.js'),
      ]);
      const family = [...FISH_SPECIES, ...LEGENDARY_SPECIES].filter(s => ['mermaid', 'seahorse'].includes(s.shape));
      const violations = [], silhouettes = new Set(); let poses = 0;
      const bounds = canvas => {
        const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
        let left = canvas.width, top = canvas.height, right = 0, bottom = 0, count = 0;
        for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) if (data[(y * canvas.width + x) * 4 + 3] > 25) {
          left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y); count++;
        }
        return { left, right, top, bottom, count, width: right - left, height: bottom - top };
      };
      for (const species of family) for (const direction of [-1, 1]) for (const isShiny of [false, true]) {
        const fish = specimen({ speciesId: species.id, isShiny }, 170, 120);
        Object.assign(fish, { scale: 1.2, crown: null, direction, facingScale: direction });
        const canvas = document.createElement('canvas'); canvas.width = 340; canvas.height = 240;
        const c = canvas.getContext('2d');
        for (const time of [0, 1.8, 6.2]) {
          c.clearRect(0, 0, 340, 240); fish.wiggleTimer = time; fish.render(c); poses++;
          const b = bounds(canvas);
          if (b.count < 400 || b.left < 3 || b.right > 337 || b.top < 3 || b.bottom > 237) violations.push(species.id + ': blank or cropped pose');
          if (!c.getTransform().isIdentity || c.globalAlpha !== 1) violations.push(species.id + ': leaked Canvas state');
        }
        // Direct anatomy fits the discovery preview and respects reduced motion.
        if (species.id === 'realm_7_deep_1') continue;
        canvas.width = 148; canvas.height = 92;
        const draw = species.shape === 'mermaid' ? drawMermaid : drawSeahorse;
        const picture = time => { c.clearRect(0, 0, 148, 92); c.save(); c.translate(74, 46); draw(c, species, time, fish); c.restore(); return canvas.toDataURL(); };
        const first = picture(0), next = picture(4);
        if (first === next) violations.push(species.id + ': frozen normal animation');
        const b = bounds(canvas);
        if (b.left < 2 || b.right > 145 || b.top < 2 || b.bottom > 89) violations.push(species.id + ': anatomy exceeds preview bounds');
        if (species.shape === 'mermaid' && b.width < b.height * 1.4) violations.push(species.id + ': upright mermaid');
        fish.options.reducedMotion = true;
        if (picture(0) !== picture(4)) violations.push(species.id + ': reduced motion ignored');
        if (species.shape === 'mermaid' && !isShiny && direction === 1) {
          picture(.9); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#ffffff'; c.fillRect(0, 0, 148, 92);
          silhouettes.add(canvas.toDataURL()); c.globalCompositeOperation = 'source-over';
        }
      }
      // A native-scale in-engine contact sheet, alongside original full-size artwork.
      const sheet = document.createElement('div'); sheet.id = 'mermaid-family-gallery';
      sheet.style.cssText = 'position:absolute;inset:0 auto auto 0;width:100%;min-height:100vh;z-index:999999;background:#102333;padding:20px;box-sizing:border-box;color:#e2e8df';
      sheet.innerHTML = '<h2 style="font:28px Georgia;margin:4px 0 20px;color:#f3dcad">Daughters of the drowned stars</h2><div id="family-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px"></div>';
      document.body.append(sheet);
      const grid = sheet.querySelector('#family-grid');
      for (const species of family) {
        const card = document.createElement('div'); card.style.cssText = 'background:#142c3d;border-radius:16px;padding:12px;text-align:center';
        const canvas = document.createElement('canvas'); canvas.width = 360; canvas.height = 210; canvas.style.cssText = 'width:100%;height:auto';
        const c = canvas.getContext('2d'), fish = specimen({ speciesId: species.id }, 180, 105);
        Object.assign(fish, { scale: 1.95, direction: 1, facingScale: 1, crown: null, wiggleTimer: .9 }); fish.render(c);
        card.append(canvas); const title = document.createElement('div'); title.textContent = species.name; title.style.cssText = 'font:17px Georgia;color:#f0ddbb'; card.append(title);
        const detail = document.createElement('div'); detail.textContent = species.rarity.toUpperCase() + ' · ' + (species.zone === 4 ? 'Forgotten Throne of Atlantis' : 'Realm ' + species.zone);
        detail.style.cssText = 'font:11px sans-serif;letter-spacing:1px;margin:8px 0;color:#a8c2cb'; card.append(detail);
        const thumb = document.createElement('div'); thumb.innerHTML = specimenThumbnail({ speciesId: species.id, name: species.name });
        thumb.querySelector('img').style.cssText = 'width:96px;height:64px'; card.append(thumb); grid.append(card);
      }
      window.familySamples = family;
      return { violations, poses, silhouettes: silhouettes.size, family: family.length };
    });
    assert.deepEqual(report.violations, []);
    assert.ok(report.silhouettes >= 4, 'mermaids must differ in silhouette as well as hair color');
    await page.waitForFunction(() => [...document.querySelectorAll('#mermaid-family-gallery img')].every(img => img.complete && img.naturalWidth));
    await page.locator('#mermaid-family-gallery').screenshot({ path: `.qa/mermaid-family-${width}.png` });
    await page.evaluate(async () => {
      document.getElementById('mermaid-family-gallery').remove();
      const { specimen } = await import('/src/ui/CatchCard.js');
      const { save, uiManager } = window.layoutGame;
      save.setUpgradeLevel('personalAquarium', 3); save.data.inventory = []; save.data.aquarium.slottedItemIds = [];
      for (const id of ['realm_4_sunken_coral_mermaid', 'realm_7_chrono_song_mermaid', 'roseveil_pearl_siren', 'realm_2_glowroot_horsesea']) {
        const fish = specimen({ speciesId: id, hairColor: id === 'roseveil_pearl_siren' ? '#d95578' : undefined }, 180, 120);
        fish.name = fish.species.name; save.recordCatchItem(fish);
        const item = save.addItemToInventory(fish); save.moveItemToAquarium(item.instanceId);
      }
      save.save(); window.familyHair = save.data.inventory.map(item => item.hairColor);
      save.load();
      if (JSON.stringify(window.familyHair) !== JSON.stringify(save.data.inventory.map(item => item.hairColor))) throw Error('Reload changed caught hair colors');
      uiManager.openAquariumModal();
    });
    await page.waitForFunction(() => document.querySelector('#aquarium-canvas'));
    await page.waitForFunction(() => !document.getElementById('realm-cloud-transition'));
    const aquarium = page.locator('#aquarium-canvas');
    const before = await aquarium.evaluate(c => c.toDataURL());
    await page.waitForFunction(image => document.getElementById('aquarium-canvas').toDataURL() !== image, before);
    await aquarium.scrollIntoViewIfNeeded();
    await aquarium.screenshot({ path: `.qa/mermaid-tank-${width}.png` });
    await page.screenshot({ path: `.qa/mermaid-aquarium-${width}.png` });
    await page.evaluate(async () => {
      const { specimen } = await import('/src/ui/CatchCard.js');
      const { hook, uiManager, setState } = window.layoutGame; uiManager.closeModal();
      const fish = specimen({ speciesId: 'roseveil_pearl_siren', hairColor: '#d95578' }, 100, 100);
      hook.caughtItems = [fish]; hook.firstCatchItems = [fish]; hook.maxDepthReachedThisDive = 1500;
      setState('CATCH_SUMMARY'); uiManager.openCatchSummary(hook, () => setState('SURFACE_IDLE'));
    });
    await page.locator('#first-catch-title').filter({ hasText: 'Roseveil' }).waitFor();
    await page.waitForFunction(() => Number(getComputedStyle(document.getElementById('modal-overlay')).opacity) > .99);
    await page.waitForFunction(() => Number(getComputedStyle(document.getElementById('first-catch-spotlight')).opacity) > .99);
    assert.ok(await page.locator('#first-catch-reveal-canvas').evaluate(canvas => {
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      return data.reduce((sum, value, i) => sum + (i % 4 === 3 && value > 30 ? 1 : 0), 0) > 800;
    }), 'legendary discovery must show the real mermaid artwork');
    await page.screenshot({ path: `.qa/roseveil-discovery-${width}.png` });
    assert.deepEqual(errors, []);
    console.log(`PASS mermaid family ${width}px: ${report.family} creatures, ${report.poses} poses, ${report.silhouettes} mermaid silhouettes, reduced motion, thumbnails, saved hair, animated aquarium, legendary reveal`);
    await page.close();
  }
} finally { await browser.close(); }
