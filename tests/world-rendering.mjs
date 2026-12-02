import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const logs = [];
  page.on('console', m => { if (['warning', 'error'].includes(m.type()) && !m.text().includes('net::')) logs.push(m.text()); });
  page.on('pageerror', e => logs.push(e.stack));
  await page.route(/googleapis\.com|cloudfunctions\.net|identitytoolkit|securetoken/, r => r.abort());
  await page.goto('http://127.0.0.1:5174/');
  await page.waitForSelector('#game-hud');
  const results = await page.evaluate(async () => {
    const { OceanWorld } = await import('/src/world/OceanWorld.js');
    const { SaveSystem } = await import('/src/systems/SaveSystem.js');
    const { Hook } = await import('/src/entities/Hook.js');
    const { UPGRADE_DEFINITIONS } = await import('/src/data/UpgradesData.js');
    const { Fish } = await import('/src/entities/Fish.js');
    const { FISH_SPECIES } = await import('/src/data/FishData.js');
    const { LEGENDARY_SPECIES } = await import('/src/data/legendaries.js');
    const { worldCycle } = await import('/src/systems/WorldCycle.js');
    const canvas = document.createElement('canvas'); canvas.width = 1280; canvas.height = 800;
    const ctx = canvas.getContext('2d');
    const world = new OceanWorld(canvas);
    const save = new SaveSystem(); save.data.level = 80;
    for (const [key, def] of Object.entries(UPGRADE_DEFINITIONS)) save.data.upgrades[key] = def.tiers.length - 1;
    world.setSaveSystem(save);
    const hook = new Hook(); hook.applyUpgrades(save);
    let depth = 0;
    const origSave = ctx.save.bind(ctx), origRestore = ctx.restore.bind(ctx);
    ctx.save = () => { depth++; origSave(); };
    ctx.restore = () => { depth--; origRestore(); };
    const results = [];
    for (const species of [...FISH_SPECIES, ...LEGENDARY_SPECIES]) {
      for (const shiny of [false, true]) {
        ctx.reset(); depth = 0;
        const fish = new Fish(species, 600, 350); fish.isShiny = shiny;
        try { fish.render(ctx, 0, hook); } catch(e) { results.push({ species: species.id, shiny, error:e.stack }); }
        if (depth !== 0) results.push({species:species.id,shiny,unbalanced:depth});
      }
    }
    for (let sea = 1; sea <= 7; sea++) {
      save.data.currentSea = sea; world.populateWorld(save); world.update(1000/60, hook);
      for (const camera of [0, 1000, 10000, 30000]) {
        ctx.reset(); depth = 0;
        for (const method of ['renderSky', 'renderUnderwaterBackground', 'renderWaterSurface', 'renderBoatAndFisherman']) {
          const before = depth;
          try { world[method](ctx, camera, method === 'renderUnderwaterBackground' ? 800 : false); }
          catch (e) { results.push({ sea, camera, method, error: e.stack }); }
          if (depth !== before) results.push({ sea, camera, method, unbalanced: depth - before });
        }
      }
      results.push({ sea, fish: world.entities.fish.length, hazards: world.entities.hazards.length });
      for (const group of ['fish','hazards','treasures','flora','powerups','shipwrecks']) {
        for (const entity of world.entities[group] || []) {
          ctx.reset(); depth = 0;
          try { entity.render(ctx, entity.y - 350, hook); } catch(e) { results.push({ sea, group, id:entity.id || entity.type?.id, error: e.stack }); }
          if (depth !== 0) results.push({sea,group,unbalanced:depth});
        }
      }
      for(const weather of ['CLEAR','FOG','RAIN']) {
        worldCycle.weather = weather;
        for (const timer of [0,120,400,550]) {
          worldCycle.timer = timer; ctx.reset(); depth = 0;
          try { world.renderUnderwaterBackground(ctx,0,800); world.renderSky(ctx,0); } catch(e) { results.push({sea,weather,timer,error:e.stack}); }
          if(depth !== 0) results.push({sea,weather,timer,unbalanced:depth});
        }
      }
    }
    return results;
  });
  assert.deepEqual(results.filter(result => result.error || result.unbalanced), []);
  assert.deepEqual([...new Set(logs)].filter(message => !message.includes('AudioContext was not allowed')), []);
  console.log('PASS world rendering: every native/mythic species, seven populated realms, shallow/deep views, clear/rain/fog and four times of day, balanced canvas states');
} finally { await browser.close(); }
