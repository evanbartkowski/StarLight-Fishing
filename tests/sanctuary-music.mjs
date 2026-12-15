import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { openLayoutGame } from './browser-layout-fixture.mjs';

const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openLayoutGame(page);
  await page.evaluate(async () => {
    const { soundManager: sound } = await import('/src/audio/SoundManager.js');
    window.aquariumTestSound = sound;
    layoutGame.save.data.upgrades.personalAquarium = 3;
    layoutGame.save.data.gems = 100;
    layoutGame.save.save();
    sound.setMuted(false);
    sound.setMusicVolume(.5);
    sound.setMusicMode('surface');
    layoutGame.uiManager.openAquariumModal();
  });
  await page.waitForFunction(() => layoutGame.uiManager.sanctuaryPage?.scene);
  await page.waitForFunction(() => !document.getElementById('realm-cloud-transition'));
  await page.locator('[data-panel="music"]').click();
  const tracks = await page.evaluate(async () => Object.values((await import('/functions/shared/SanctuaryCatalog.js')).SANCTUARY_MUSIC));
  assert.equal(tracks.length, 8);
  for (const track of tracks) {
    const button = page.locator(`[data-op="music"][data-catalog="${track.id}"]`);
    if (!(await button.isDisabled())) await button.click();
    await page.waitForFunction(id => {
      const s = window.aquariumTestSound;
      return s.sanctuaryMusicId === id && s.sanctuaryMusic?.readyState >= 2 && !s.sanctuaryMusic.paused && s.sanctuaryMusic.currentTime > .1 && !s._aqMusicFrame;
    }, track.id);
    const report = await page.evaluate(() => {
      const s = window.aquariumTestSound;
      // Routine realm music maintenance must not restart ocean tracks in the tank.
      s.setMusicMode('underwater'); s.keepAliveMusic(); s.syncRecordedMusic();
      return { src: s.sanctuaryMusic.src, volume: s.sanctuaryMusic.volume, duration: s.sanctuaryMusic.duration,
        worldPaused: [s.surfaceMusic, s.underwaterMusic, ...s.realmTracks.values()].every(a => a.paused) };
    });
    assert.ok(report.src.endsWith(track.src));
    assert.ok(report.duration > 10);
    assert.ok(Math.abs(report.volume - .5 * track.gain) < .001);
    assert.equal(report.worldPaused, true);
    console.log(`PASS decoded and playing ${track.id}: ${Math.round(report.duration)} seconds`);
  }
  await page.locator('#aq-music-volume').evaluate(el => { el.value = '23'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  assert.ok(Math.abs(await page.evaluate(async () => (await import('/src/audio/SoundManager.js')).soundManager.sanctuaryMusic.volume) - .23 * .32) < .001);
  await page.locator('#aq-music-mute').click();
  assert.equal(await page.evaluate(async () => (await import('/src/audio/SoundManager.js')).soundManager.sanctuaryMusic.volume), 0);
  await page.locator('#aq-music-mute').click();
  const before = await page.evaluate(() => layoutGame.save.data.gems);
  await page.locator('[data-op="music"][data-catalog="blue_depths"]').click();
  await page.waitForFunction(() => layoutGame.save.data.aquarium.sanctuary.musicId === 'blue_depths');
  assert.equal(await page.evaluate(() => layoutGame.save.data.gems), before, 'reselections are free');
  await page.locator('#aq-exit').click();
  await page.waitForSelector('#aquarium-page', { state: 'detached' });
  await page.waitForFunction(() => {
    const s = window.aquariumTestSound;
    return !s.isSanctuaryActive && !s.getTrackForMode(s.currentSeaId, s.currentMusicMode).paused;
  });
  await page.waitForFunction(() => !document.getElementById('realm-cloud-transition'));
  await page.evaluate(() => { layoutGame.save.load(); layoutGame.uiManager.openAquariumModal(); });
  await page.waitForFunction(() => layoutGame.uiManager.sanctuaryPage?.scene);
  assert.equal(await page.evaluate(() => layoutGame.uiManager.sanctuaryPage.state.musicId), 'blue_depths');
  assert.equal(await page.evaluate(() => layoutGame.uiManager.sanctuaryPage.state.ownedMusic.length), 8);
  assert.equal(await page.evaluate(()=>window.aquariumTestSound.musicVolume),.23);
  assert.equal(await page.evaluate(()=>window.aquariumTestSound.isMuted),false);
  await page.waitForFunction(()=>!document.getElementById('realm-cloud-transition'));
  await page.evaluate(()=>document.activeElement.blur());
  await page.keyboard.press('f');
  await page.waitForFunction(()=>document.fullscreenElement?.id==='aquarium-page');
  await page.keyboard.press('f');
  await page.waitForFunction(()=>!document.fullscreenElement);
  await page.locator('[data-panel="music"]').click();
  await page.locator('#aq-music-mute').click();
  await page.evaluate(()=>layoutGame.save.load());
  assert.deepEqual(await page.evaluate(()=>layoutGame.save.data.settings.aquariumAudio),{volume:.23,muted:true});
  assert.deepEqual(errors, []);
  console.log('PASS aquarium music: eight decoded tracks, purchases, free replay, saved choice, mute/volume, isolated realm audio and ocean resume');
} finally { await browser.close(); }
