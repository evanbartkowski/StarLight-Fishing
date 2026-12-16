import {drawRareTide} from './rendering/RareTideArt.js';
import './ui/HarborNoticeboard.css';
import './ui/TideRenewal.css';
import {FishNameplate,hoveredEntity} from './ui/FishNameplate.js';
import { initializeInstallGame } from './ui/InstallGame.js';
import { createTouchControls } from './ui/TouchControls.js';
import { serverOffset } from './systems/SocialFirebase.js';
import { visitAquarium } from './ui/AquariumSocial.js';
import './style.css';
import './ui/GemShop.css';
import './ui/CelestialEmporium.css';
import './ui/SanctuaryPage.css';
import './ui/AquariumPolish.css';
import './ui/SeaTransition.css';
import './ui/OpeningVoyage.css';
import './ui/BottleLetters.css';
import './ui/AquariumSocial.css';
import './ui/CrewSkins.css';
import './ui/MysteryCompanion.css';
import './ui/BrowserLayout.css';
import './ui/VoyageProgression.css';
import './ui/HarborRefinement.css';
import './ui/DailyCalendar.css';
import './ui/AquariumLiving.css';
import './ui/JournalPolish.css';
import './ui/CasinoPolish.css';
import './ui/CasinoNightlife.css';
import './ui/VoyageAccountPolish.css';
import './ui/JournalRefinement.css';
import './ui/HarborRelease.css';
import './ui/HarborCraftsmanship.css';
import './ui/SunkenPages.css';
import './ui/CaptainWelcome.css';
import './ui/HarborSignals.css';
import './ui/EndgameShop.css';
import './ui/RealmCinematic.css';
import './ui/CaptainStudio.css';
import './ui/LivingTides.css';
import './ui/HarborComfort.css';
import './ui/CatchCard.css';
import './ui/StarlightAtelier.css';
import './ui/CollectionStudio.css';
import './ui/Voyage.css';
import {advanceDailyGift} from './ui/DailyHud.js';
import { GameLoop } from './GameLoop.js';
import { soundManager } from './audio/SoundManager.js';
import { saveSystem } from './systems/SaveSystem.js';
import { ParticleSystem } from './systems/ParticleSystem.js';
import { Hook } from './entities/Hook.js';
import { positionLineAttachment } from './entities/LineAttachment.js';
import { PIP_PROJECTION_EXTENT } from './rendering/LanternPipArtwork.js';
import { drawTreasureArtwork } from './rendering/TreasureArtwork.js';
import { OceanWorld } from './world/OceanWorld.js';
import { UIManager } from './ui/UIManager.js';
import { UPGRADE_DEFINITIONS } from './data/UpgradesData.js';
import { CRATE_RANKS } from './data/CrateData.js';
import { TrapSystem } from './systems/TrapSystem.js';
import { checkRandomPetEncounter } from './data/PetsData.js';
import { QuestSystem } from './systems/QuestSystem.js';
import { NPCSystem } from './systems/NPCSystem.js';
import { recordNPCDive } from './systems/NPCMemory.js';
import { MinimapUI } from './ui/MinimapUI.js';
import { ZoneManager } from './systems/ZoneManager.js';
import { worldCycle } from './systems/WorldCycle.js';
import { ChatManager } from './systems/ChatManager.js';
import { surfaceInteractionAt } from './systems/SurfaceInteractions.js';
import { CompanionSystem } from './systems/CompanionSystem.js';
import { MysteryCompanion } from './ui/MysteryCompanion.js';
import { leaderboardManager } from './systems/LeaderboardManager.js';
import { accountManager } from './systems/AccountManager.js';
import { recordDerbyDive } from './systems/WeeklyDerby.js';
import { GemShop } from './ui/GemShop.js';
import { handleConstellationClick, createGhostCaptainEncounter } from './systems/EasterEggs.js';
import { AfkManager } from './systems/AfkManager.js';
import { IdleTooltipController } from './systems/IdleTooltipController.js';
import { isEditableEventTarget, toggleDocumentFullscreen } from './ui/FullscreenController.js';

// Setup canvas and rendering context
const canvas = document.querySelector('#game-canvas');
const ctx = canvas.getContext('2d');
const oceanNameplate=new FishNameplate(canvas,{id:'ocean-fish-nameplate'});let oceanHover=null;
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const p=getCanvasCoords(e);oceanHover={x:p.x,y:p.y};});
canvas.addEventListener('pointerleave',()=>{oceanHover=null;oceanNameplate.hide();});
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
globalThis.__starlightSettings ||= {};
globalThis.__starlightSettings.reducedMotion = motionPreference.matches;
motionPreference.addEventListener?.('change', event => { globalThis.__starlightSettings.reducedMotion = event.matches; });

let dpr = Math.min(window.devicePixelRatio || 1, window.matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
let screenWidth = window.innerWidth;
let screenHeight = window.innerHeight;

let oceanWorld = null;
let uiManager = null;
let zoneManager = null;
let canvasRect = null;

function handleResize() {
  dpr = Math.min(window.devicePixelRatio || 1, window.matchMedia('(pointer: coarse)').matches ? 1.5 : 2);
  screenWidth = window.innerWidth;
  screenHeight = window.innerHeight;

  canvas.width = screenWidth * dpr;
  canvas.height = screenHeight * dpr;
  canvas.style.width = `${screenWidth}px`;
  canvas.style.height = `${screenHeight}px`;
  canvasRect = canvas.getBoundingClientRect();

  if (oceanWorld) {
    oceanWorld.resize(screenWidth, screenHeight);
  }
}

window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => {
  setTimeout(handleResize, 150);
});

// Core systems
const save = saveSystem;
save.load();
// Choose the welcome playlist before zone setup can touch the game soundtrack.
// Attempt playback on every load; browsers that require a gesture retry below.
soundManager.setMusicVolume(save.data.settings.musicVolume ?? .5);
soundManager.setSfxVolume(save.data.settings.sfxVolume ?? .7);
soundManager.setMuted(!!save.data.settings.isMuted);
soundManager.setMusicMode('menu');

// Publish only after the chosen captain's save has finished account setup.
// Local saving remains independent of the network.
let leaderboardReady=false;
const syncLeaderboard = () => { if(leaderboardReady&&!document.hidden) return leaderboardManager.sync(save).catch(() => {}); };
setInterval(syncLeaderboard, 30000);
setInterval(() => { if (!document.hidden && !accountManager._revisionConflict) accountManager.syncCloudSave(); }, 30000);
window.addEventListener('online', () => accountManager.syncCloudSave());
document.addEventListener('visibilitychange', () => { if (document.hidden) accountManager.syncCloudSave(); });
window.addEventListener('online', syncLeaderboard);
document.addEventListener('visibilitychange', () => {if(!document.hidden)syncLeaderboard();});
syncLeaderboard();

const trapSystem = new TrapSystem(save);
const particles = new ParticleSystem();
const hook = new Hook();

// Off-tab title alert & chime system
const originalTitle = document.title || 'Starlight Fishing';
let titleNotificationInterval = null;

function notifyTitle(msg) {
  if (!document.hidden) return;
  if (titleNotificationInterval) clearInterval(titleNotificationInterval);
  let toggle = false;
  titleNotificationInterval = setInterval(() => {
    if (!document.hidden) {
      clearInterval(titleNotificationInterval);
      titleNotificationInterval = null;
      document.title = originalTitle;
      return;
    }
    document.title = toggle ? msg : originalTitle;
    toggle = !toggle;
  }, 1000);
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    if (titleNotificationInterval) {
      clearInterval(titleNotificationInterval);
      titleNotificationInterval = null;
    }
    document.title = originalTitle;
  }
});

let chatManager = null;

function notifyRareCatch(fish) {
  const name = typeof fish === 'string' ? fish : fish?.name || 'Rare Fish';
  soundManager.playRareChime();
  notifyTitle(`🌟 Rare Catch: ${name}!`);

}

trapSystem.onTrapFull = () => {
  if (trapSystem.getTrapCount() <= 0) return;
  soundManager.playRareChime();
  notifyTitle('🪤 Seabed Traps Full!');
  if (uiManager) {
    uiManager.showToast('🪤 Your seabed drift pots are full and ready to harvest!');
  }
};

// Game State Machine:
// 'SURFACE_IDLE' -> 'AIMING' -> 'CASTING' -> 'DESCENDING' -> 'REELING' -> 'CATCH_SUMMARY'
let gameState = 'SURFACE_IDLE';

// Camera tracking
let cameraY = 0;
let targetCameraY = 0;

// Input tracking
const mousePos = { x: screenWidth * 0.5, y: screenHeight * 0.5 };
let isMouseDown = false;
const keysDown = {};
const touchControls = createTouchControls(() => { if (gameState === 'DESCENDING') hook.startReel(); });
let lastSteerMode = 'mouse'; // 'keyboard' | 'mouse'
const lastPointerPos = { x: 0, y: 0 };

// Core quest system
const questSystem = new QuestSystem(save);

// Initialize entities and managers
oceanWorld = new OceanWorld(canvas);
oceanWorld.setTrapSystem(trapSystem);
oceanWorld.setSaveSystem(save);
handleResize();

uiManager = new UIManager(save, triggerCast, startDive, trapSystem, questSystem);
const companionSystem = new CompanionSystem(save, { preview: import.meta.env.DEV });
save.companion = companionSystem;
const mysteryCompanion = new MysteryCompanion(companionSystem, uiManager, oceanWorld, soundManager);
uiManager.mysteryCompanion = mysteryCompanion;
oceanWorld.skyEncounters.onArrival = () => uiManager.showToast('A star trader is hovering nearby. Click the saucer to trade.');
oceanWorld.onMerchantSpawn = () => {
  soundManager.playRareChime?.();
  uiManager?.showToast('⛵ A Traveling Merchant vessel just anchored nearby! Click their ship to browse rare wares!');
};
save.gemShop = new GemShop(save, uiManager);
chatManager = new ChatManager(save);
chatManager.onCaveCommand = () => oceanWorld.caverns.spawnInMap();
chatManager.onIntroCommand = () => {
  if (uiManager.introPlaying || uiManager.realmCinematicPlaying || uiManager.aquariumOpen || uiManager._launchingGame || gameState === 'ENDGAME_SCENE') return false;
  void uiManager.introduceNewCaptain();
  return true;
};
chatManager.onRealmPreview = realmId => {
  if(uiManager.introPlaying||uiManager.realmCinematicPlaying||uiManager.aquariumOpen||uiManager._launchingGame||gameState==='ENDGAME_SCENE')return false;
  void uiManager.playRealmCompletion(realmId,{preview:true});return true;
};
uiManager.setChatManager(chatManager);
let lastClockSyncAt = 0;
const syncEventClock = () => {
  const now = Date.now();
  if (now - lastClockSyncAt < 60000) return;
  lastClockSyncAt = now;
  serverOffset().then(offset => { worldCycle.serverOffset = offset; }).catch(() => {});
};
const scheduleIdleTask = (fn, timeout = 2500) => {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => fn(), { timeout });
  } else {
    setTimeout(fn, 1200);
  }
};
scheduleIdleTask(syncEventClock);
setInterval(() => { if (!document.hidden) syncEventClock(); }, 5 * 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncEventClock(); });
const aquariumHost = new URLSearchParams(location.search).get('aquarium');
if (aquariumHost) {
  const visitButton = document.createElement('button'); visitButton.className = 'btn btn-secondary';
  visitButton.textContent = 'Visit Shared Aquarium'; visitButton.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:100';
  visitButton.onclick = () => visitAquarium(uiManager, aquariumHost); document.body.appendChild(visitButton);
}

// A redirect is never proof of payment. Only a verified server receipt can reveal rewards.
try {
  save.gemShop.returnSession = sessionStorage.getItem('starlight_checkout_return');
  let inFlight = null;
  try {
    const rawInFlight = sessionStorage.getItem('starlight_checkout_in_flight');
    sessionStorage.removeItem('starlight_checkout_in_flight');
    const parsedInFlight = rawInFlight ? JSON.parse(rawInFlight) : null;
    if (parsedInFlight && Date.now() - (parsedInFlight.at || 0) < 2 * 60 * 60 * 1000) inFlight = parsedInFlight;
  } catch {}
  const urlParams = new URLSearchParams(window.location.search);
  const checkoutStatus = urlParams.get('checkout');
  if (checkoutStatus === 'success') {
    save.gemShop.pendingReturnView = 'success';
    if (inFlight?.tab) save.gemShop.returnTab = inFlight.tab;
    const returnedSession = urlParams.get('session_id');
    if (/^cs_[\w]{1,240}$/.test(returnedSession || '')) {
      save.gemShop.returnSession = returnedSession;
      sessionStorage.setItem('starlight_checkout_return', returnedSession);
      save.gemShop.verifyReturn();
    }
    urlParams.delete('checkout');
    urlParams.delete('session_id');
    const cleanSearch = urlParams.toString();
    const newUrl = window.location.pathname + (cleanSearch ? '?' + cleanSearch : '') + window.location.hash;
    window.history.replaceState({}, document.title, newUrl);
  } else if (checkoutStatus === 'cancelled' || inFlight) {
    save.gemShop.pendingReturnView = 'cancelled';
    if (inFlight?.tab) save.gemShop.returnTab = inFlight.tab;
    uiManager.showToast('Checkout cancelled. No gems were purchased.');
    if (checkoutStatus === 'cancelled') {
      urlParams.delete('checkout');
      const cleanSearch = urlParams.toString();
      const newUrl = window.location.pathname + (cleanSearch ? '?' + cleanSearch : '') + window.location.hash;
      window.history.replaceState({}, document.title, newUrl);
    }
  }
  if (save.gemShop.pendingReturnView && !accountManager.isGuest() && accountManager.hasAccount(accountManager.getCurrentUser())) {
    void uiManager.resumeFromCheckout?.();
  }
  window.addEventListener('pageshow', (event) => {
    let bfFlight = null;
    try {
      const raw = sessionStorage.getItem('starlight_checkout_in_flight');
      if (raw) {
        sessionStorage.removeItem('starlight_checkout_in_flight');
        bfFlight = JSON.parse(raw);
      }
    } catch {}
    if (!event.persisted && !bfFlight) return;
    if (save.gemShop) {
      save.gemShop.checkoutBusy = false;
      if (bfFlight && !save.gemShop.pendingReturnView) {
        if (bfFlight.tab) save.gemShop.returnTab = bfFlight.tab;
        if (uiManager.activeModal !== 'gem-shop') {
          save.gemShop.pendingReturnView = 'cancelled';
          save.gemShop.tryPendingReturnView();
        } else {
          save.gemShop.setReturnMessage('Checkout was canceled. You can resume shopping when ready.');
          save.gemShop.refresh({ force: true });
        }
      }
    }
  });
} catch (e) {
  console.warn('Checkout return param handling error:', e);
}

questSystem.onQuestCompleted = (q) => {
  uiManager.showToast(`📋 Noticeboard Mission Complete: ${q.title}! Claim your reward!`);
};

// Atmospheric NPC System & Multi-Zone Exploration System
const npcSystem = new NPCSystem(save, soundManager, uiManager, { world: oceanWorld, cycle: worldCycle });

// Initialize ZoneManager driving dynamic visual architecture and zone mechanics
zoneManager = new ZoneManager(save, oceanWorld, uiManager);
oceanWorld.setZoneManager(zoneManager);
uiManager.setZoneManager(zoneManager);

const minimapUI = new MinimapUI(save, soundManager, uiManager, oceanWorld, zoneManager);
uiManager.setMinimapUI(minimapUI);
uiManager.onAccountSwitched = () => {
  companionSystem.ensureIdentity();
  companionSystem.refresh(true);
  mysteryCompanion.postponed = false;
  save.save();
  accountManager.syncCloudSave();
  leaderboardReady=true;
  syncLeaderboard();
  if (save.data.settings) {
    if (typeof save.data.settings.musicVolume === 'number') soundManager.setMusicVolume(save.data.settings.musicVolume);
    if (typeof save.data.settings.sfxVolume === 'number') soundManager.setSfxVolume(save.data.settings.sfxVolume);
    if (typeof save.data.settings.isMuted === 'boolean') soundManager.setMuted(save.data.settings.isMuted);
    uiManager.syncMuteButton();
  }
  hook.applyUpgrades(save);
  oceanWorld.setSaveSystem(save);
  oceanWorld.populateWorld(save);
  zoneManager.setZone(save.data.currentZone || 'sunken_shallows');
  soundManager.setSeaTrack(save.getCurrentSea());
  cameraY = 0;
  targetCameraY = 0;
  gameState = 'SURFACE_IDLE';
  hook.reset(oceanWorld.rodTip.x, oceanWorld.rodTip.y);
  oceanWorld.updateRodTip();
  uiManager.updateHUD(hook, gameState);
};

uiManager.onUpgradePurchased = () => {
  hook.applyUpgrades(save);
  oceanWorld.setSaveSystem(save);
  oceanWorld.populateWorld(save);
  if (['SURFACE_IDLE', 'AIMING'].includes(gameState)) {
    hook.reset(oceanWorld.rodTip.x, oceanWorld.rodTip.y);
    cameraY = 0;
    targetCameraY = 0;
    gameState = 'SURFACE_IDLE';
  }
  oceanWorld.updateRodTip();
  uiManager.updateHUD(hook, gameState);
};

uiManager.onModalClosed = (meta = {}) => {
  isMouseDown = false;
  if (gameState === 'AIMING') {
    gameState = 'SURFACE_IDLE';
  } else if (gameState === 'CATCH_SUMMARY' && !meta.skipDiveReset) {
    startDive();
  }
};
uiManager.onIntroClosed = () => {
  isMouseDown = false;
  pointerDownState = null;
  Object.keys(keysDown).forEach(key => { keysDown[key] = false; });
};
uiManager.onIntroReveal = () => { render(); };
uiManager.onRealmMasteryRevealed = () => { hook.applyUpgrades(save); };
uiManager.onIntroPrepare = async () => {
  // Account population completes in this turn. Warm its real render paths and
  // buffer the first sea's music while the cinematic still covers the viewport.
  await Promise.resolve();
  const track = soundManager.getTrackForMode(save.getCurrentSea(), 'surface');
  if (track) { track.preload = 'auto'; track.load?.(); }
  uiManager.introRevealing = true;
  try { render(); } finally { uiManager.introRevealing = false; }
};

minimapUI.onSailToSea = (sea) => {
  gameState = 'SURFACE_IDLE';
  cameraY = 0;
  targetCameraY = 0;
  if (typeof handleResize === 'function') {
    handleResize();
  }
  oceanWorld.populateWorld(save);
  oceanWorld.boat.x = (typeof screenWidth === 'number' && screenWidth > 200 ? screenWidth : (oceanWorld.worldWidth || 1200)) * 0.5;
  oceanWorld.updateRodTip();
  const preservedCatches = Array.isArray(hook.caughtItems) ? [...hook.caughtItems] : [];
  hook.applyUpgrades(save);
  hook.reset(oceanWorld.rodTip.x, oceanWorld.rodTip.y);
  if (preservedCatches.length > 0) {
    hook.caughtItems = preservedCatches;
  }
  soundManager.setSeaTrack(sea.id);
  uiManager.updateHUD(hook, gameState);
  uiManager.announceZoneEntry(sea);
};

uiManager.onManualReel = () => {
  if (gameState === 'DESCENDING' || hook.state === 'DESCENDING') {
    hook.startReel();
    particles.addFloatingText('REELING UP!', hook.x, hook.y - 25, '#38bdf8', 16);
  }
};

// Initialize world cycle from persistent save
if (worldCycle && typeof worldCycle.deserialize === 'function') {
  worldCycle.setRealm?.(save.getCurrentSea());
  worldCycle.deserialize({
    timer: save.data.worldTime,
    weather: save.data.currentWeather,
    weatherEvent: save.data.weatherEvent,
    weatherEventRemainingSec: save.data.weatherEventRemainingSec,
  });
}
if (worldCycle) {
  worldCycle.onStarfallImpact = ({ hasCrate }) => {
    if (soundManager.currentMusicMode === 'menu' || soundManager.isSanctuaryActive || soundManager.isEndgameActive) return;
    if (cameraY < oceanWorld.surfaceY + 60) {
      soundManager.playStarfallSplash?.(hasCrate);
    }
  };
}

// Apply saved audio settings
if (save.data.settings) {
  if (typeof save.data.settings.musicVolume === 'number') soundManager.setMusicVolume(save.data.settings.musicVolume);
  if (typeof save.data.settings.sfxVolume === 'number') soundManager.setSfxVolume(save.data.settings.sfxVolume);
  if (typeof save.data.settings.isMuted === 'boolean') soundManager.setMuted(save.data.settings.isMuted);
  if (uiManager) uiManager.syncMuteButton();
}

// Initialize current zone soundscape
soundManager.setSeaTrack(save.getCurrentSea());

hook.applyUpgrades(save);
hook.reset(oceanWorld.rodTip.x, oceanWorld.rodTip.y);

// Populate ocean life across current zone
oceanWorld.populateWorld(save);

// Input handlers
function getCanvasCoords(e) {
  const rect = canvasRect || (canvasRect = canvas.getBoundingClientRect());
  let clientX = 0;
  let clientY = 0;
  if (e.touches && e.touches.length > 0) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  } else if (e.changedTouches && e.changedTouches.length > 0) {
    clientX = e.changedTouches[0].clientX;
    clientY = e.changedTouches[0].clientY;
  } else {
    clientX = e.clientX || 0;
    clientY = e.clientY || 0;
  }
  const scaleX = rect.width ? screenWidth / rect.width : 1;
  const scaleY = rect.height ? screenHeight / rect.height : 1;
  return {
    x: Math.max(0, Math.min(screenWidth, (clientX - rect.left) * scaleX)),
    y: Math.max(0, Math.min(screenHeight, (clientY - rect.top) * scaleY)),
  };
}

let pointerDownCoords = { x: 0, y: 0 };
let pointerDownState = null;

function handlePointerDown(e) {
  if (uiManager.introPlaying || uiManager.aquariumOpen) return;
  if (gameState === 'ENDGAME_SCENE') return;
  // If user clicks while modal is actively visible, ignore
  const overlay = document.getElementById('modal-overlay');
  if (uiManager.activeModal && overlay && overlay.classList.contains('modal-overlay-visible')) {
    return;
  }
  // Clear any stale activeModal state
  if (!overlay || !overlay.classList.contains('modal-overlay-visible')) {
    uiManager.activeModal = null;
  }

  // Initialize audio on user gesture
  soundManager.ensureAudio();
  if (!soundManager.currentMusicMode) soundManager.setMusicMode('surface');
  soundManager.unlockActiveMusicOnGesture?.();

  const coords = getCanvasCoords(e);
  mousePos.x = coords.x;
  mousePos.y = coords.y;
  pointerDownCoords = { x: coords.x, y: coords.y };
  pointerDownState = gameState;
  isMouseDown = true;

  if (gameState === 'SURFACE_IDLE') {
    if (mysteryCompanion.life.hitPet(mousePos.x, mousePos.y) || mysteryCompanion.life.hitGift(mousePos.x, mousePos.y)) {
      isMouseDown = false; pointerDownState = null;
      if (mysteryCompanion.life.hitGift(mousePos.x, mousePos.y)) mysteryCompanion.life.collectDiscovery();
      else mysteryCompanion.life.interact();
      return;
    }
    if (mysteryCompanion.hitTest(mousePos.x, mousePos.y)) {
      isMouseDown = false; pointerDownState = null;
      mysteryCompanion.open();
      return;
    }
    // Screen activity tracking resets the shared idle clock before this handler.
    if (oceanWorld) oceanWorld.isAnglerKnitting = false;

    // 0. Check Constellation Puzzle stars in the night sky
    if (worldCycle.getSkyColors?.()?.isNight) {
      const cRes = handleConstellationClick(worldCycle.constellationState, mousePos.x, mousePos.y, screenWidth, oceanWorld.surfaceY, cameraY);
      if (cRes.hit) {
        isMouseDown = false; pointerDownState = null;
        if (cRes.wasNew) {
          soundManager.playRareChime();
          particles.emitSparkles(cRes.star.x, cRes.star.y + cameraY, cRes.completed ? 32 : 8, '#e0e7ff');
        }
        if (cRes.completed) {
          save.unlockBobber?.('constellation_bobber');
          save.recordEasterEgg?.('constellation_puzzle');
          save.data.gems = (save.data.gems || 0) + 1;
          save.save();
          hook.hasConstellationBobber = true;
          uiManager.showToast('🌟 Celestial Fish Constellation Complete! Unlocked Glowing Constellation Bobber (+1 Gem)!');
        }
        return;
      }
    }

    // 0b. Check the Drifting Casino in any realm
    if (oceanWorld.hitTestGamblerIsland?.(mousePos.x, mousePos.y + cameraY)) {
      soundManager.playRareChime();
      isMouseDown = false;
      uiManager.openGamblerIslandModal(oceanWorld.gamblerIsland);
      return;
    }

    // 0c. Check rare Traveling Merchant vessel click
    const skyTrader = oceanWorld.skyEncounters.hitTestUfo(mousePos.x, mousePos.y + cameraY, screenWidth, oceanWorld.surfaceY);
    if (skyTrader) {
      isMouseDown = false;
      uiManager.openTravelingMerchantModal(skyTrader);
      return;
    }
    if (oceanWorld.hitTestTravelingMerchant?.(mousePos.x, mousePos.y + cameraY)) {
      soundManager.playRareChime();
      isMouseDown = false;
      uiManager.openTravelingMerchantModal(oceanWorld.travelingMerchant);
      return;
    }

    // 1. Check Starfall Celestial Crate ripple rings and floating drift items (bottle / driftwood)
    if (worldCycle?.claimStarfallRing) {
      const starfallClaim = worldCycle.claimStarfallRing(mousePos.x, mousePos.y + cameraY);
      if (starfallClaim?.crate) {
        isMouseDown = false;
        pointerDownState = null;
        const added = save.addItemToInventory({
          ...starfallClaim.crate,
          category: 'crate',
          isCrate: true,
          unboxed: false,
        });
        soundManager.playDivineChime();
        particles.emitSparkles(starfallClaim.x, starfallClaim.y - 6, 20, '#fde047');
        particles.addFloatingText(`✨ +1 ${starfallClaim.crate.name}!`, starfallClaim.x, starfallClaim.y - 26, '#fef08a', 16);
        uiManager.showToast(`☄️ Starfall Treasure! Found ${added?.name || starfallClaim.crate.name} in the glowing ripple ring — open it in your Bucket!`);
        return;
      }
    }

    if (oceanWorld.driftItems) {
      const picked = oceanWorld.driftItems.checkPickup(mousePos.x, mousePos.y + cameraY);
      if (picked) {
        if (picked.type === 'bottle') {
          isMouseDown = false;
          pointerDownState = null;
          uiManager.showBottleMessage(picked.message);
          return;
        } else if (picked.type === 'driftwood') {
          soundManager.playBottlePickup();
          const bobber = picked.data.bobber;
          if (!save.data.unlockedBobbers) save.data.unlockedBobbers = [];
          if (!save.data.unlockedBobbers.includes(bobber.id)) {
            save.data.unlockedBobbers.push(bobber.id);
            save.save();
          }
          uiManager.showToast(`🪵 Salvaged Driftwood! Carved new bobber: ${bobber.name} (${bobber.description})`);
          return;
        } else if (picked.type === 'flotsam') {
          const item = picked.data || {};
          const realmId = picked.realmId || oceanWorld.currentSeaId || 1;
          const levelFactor = Math.min(60, Math.max(0, save.data.level || 0));
          const coins = Math.round((45 + realmId * 34 + levelFactor * 5) * (item.valueMult || 1));
          const xp = Math.round(18 + realmId * 12);
          const bonusGem = item.gemChance && Math.random() < item.gemChance ? 1 : 0;
          save.addCoins(coins);
          save.addXp(xp);
          if (bonusGem) {
            save.data.gems = (save.data.gems || 0) + bonusGem;
            save.save();
          }
          soundManager.playRareChime();
          const sparkleColor = item.palette?.glow || item.palette?.facet || item.palette?.accent || '#f5dfa2';
          particles.emitSparkles(mousePos.x, mousePos.y + cameraY, 14, sparkleColor);
          particles.addFloatingText(
            bonusGem ? `+$${coins.toLocaleString()} · +1 Gem` : `+$${coins.toLocaleString()}`,
            mousePos.x,
            mousePos.y + cameraY - 18,
            sparkleColor,
            15
          );
          uiManager.showToast(`Salvaged ${item.name || 'Rare Flotsam'}! +$${coins.toLocaleString()} · +${xp} XP${bonusGem ? ' · +1 Gem' : ''}`);
          return;
        }
      }
    }

    // 2. Check if user clicked boat companions (Cat or Pelican)
    const vessel = save.getUpgradeLevel('boatVessel') || 0;
    const dx = mousePos.x - oceanWorld.boat.x;
    const dy = (mousePos.y + cameraY) - oceanWorld.boat.y;
    const boatAngle = oceanWorld.boat.angle || 0;
    const cos = Math.cos(-boatAngle);
    const sin = Math.sin(-boatAngle);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Check Cat (only if player has unlocked this companion)
    if (save.isPetEquipped('cat') && oceanWorld.shipsCat && oceanWorld.shipsCat.hitTest(localX, localY, vessel, save.getBoatHull())) {
      if (oceanWorld.shipsCat.hasMorningGift) {
        const gift = oceanWorld.shipsCat.collectGift();
        if (gift) {
          const extras = [];
          const hasBounty = Boolean(save.hasActiveBuff?.('companions_bounty'));
          const giftGems = (gift.gems || 0) + (hasBounty && gift.gems ? 1 : 0);
          let bonusGold = (gift.value || 0) * (hasBounty ? 2 : 1);
          save._batchSave = true;
          try {
            if (giftGems) {
              save.addGems(giftGems);
              extras.push(`+${giftGems} 💎 Gem${giftGems > 1 ? 's' : ''}`);
            }
            if (gift.crateRank) {
              const crateDef = CRATE_RANKS.find(c => c.rank === gift.crateRank) || CRATE_RANKS[0];
              if (save.addItemToInventory({ ...crateDef, isCrate: true, category: 'crate', crateRank: crateDef.rank, value: 0 })) {
                extras.push(`+${crateDef.name}`);
              } else {
                bonusGold += crateDef.rank * 400 * (hasBounty ? 2 : 1);
              }
            }
            if (gift.treasure) {
              const prize = hasBounty ? { ...gift.treasure, value: Math.round((gift.treasure.value || 300) * 2) } : gift.treasure;
              if (save.addItemToInventory(prize)) {
                extras.push(`+${prize.name}`);
              } else {
                bonusGold += prize.value || 300;
              }
            }
            save.addCoins(bonusGold);
          } finally {
            save._batchSave = false;
          }
          save.save();
          soundManager.playCoin();
          particles.emitSparkles?.(oceanWorld.boat.x - 20, oceanWorld.boat.y - 25, 22, '#fde047');
          const summary = [`+$${bonusGold.toLocaleString()} gold`, ...extras].join(' · ');
          uiManager.showToast(`🐱 Angela the Cat brought a treasure: ${gift.icon} ${gift.name} (${summary})!`);
          return;
        }
      }
      const petRes = oceanWorld.shipsCat.onClick(soundManager);
      if (questSystem) questSystem.dispatch({ type: 'pet_companion', pet: 'cat' });
      if (petRes?.pulledTinyRod) {
        save.recordEasterEgg?.('cat_angler');
        soundManager.playRareChime();
        particles.emitSparkles(oceanWorld.boat.x - 20, oceanWorld.boat.y - 25, 24, '#fbbf24');
        uiManager.showToast("🐱 After 7 pets, Angela pulled out her own tiny fishing rod! Look closely!");
      } else {
        particles.addFloatingText('Purr... ♪', oceanWorld.boat.x - 20, oceanWorld.boat.y - 30, '#f59e0b', 16);
        uiManager.showToast("🐱 Angela the Cat purrs cozily as you stroke her warm fur.");
      }
      return;
    }

    // Check Pelican (only if player has unlocked this companion)
    if (save.isPetEquipped('pelican') && oceanWorld.pelican && oceanWorld.pelican.hitTest(localX, localY, vessel, save.getBoatHull())) {
      oceanWorld.pelican.feedFish();
      if (questSystem) questSystem.dispatch({ type: 'pet_companion', pet: 'pelican' });
      soundManager.playPelicanChirp();
      particles.addFloatingText('Chirp! 🦤', oceanWorld.boat.x + 50, oceanWorld.boat.y - 30, '#38bdf8', 16);
      uiManager.showToast(`🦤 Fed Evan the Bird! Trust: ${oceanWorld.pelican.trust}%`);
      return;
    }

    if (mysteryCompanion?.life?.collecting) return;
    gameState = 'AIMING';
    const aimDx = mousePos.x - oceanWorld.boat.x;
    if (Math.abs(aimDx) > 10) {
      oceanWorld.setAimDirection(aimDx < 0 ? -1 : 1);
    }
  } else if (gameState === 'DESCENDING' || gameState === 'REELING') {
    isMouseDown = true;
    lastSteerMode = 'mouse';
    if (Math.abs(mousePos.x - hook.x) > 6) uiManager.voyageObjective.action('steer');
    hook.setTargetX(mousePos.x, screenWidth);
  }
}

function handlePointerMove(e) {
  if (uiManager.introPlaying || uiManager.aquariumOpen || uiManager.activeModal) return;
  if (!e.touches && e.target !== canvas && !isMouseDown) return;
  if (gameState === 'ENDGAME_SCENE') return;
  const coords = getCanvasCoords(e);
  const deltaMove = Math.hypot(coords.x - lastPointerPos.x, coords.y - lastPointerPos.y);
  if (deltaMove > 3) {
    lastPointerPos.x = coords.x;
    lastPointerPos.y = coords.y;
    lastSteerMode = 'mouse';
  }
  mousePos.x = coords.x;
  mousePos.y = coords.y;

  // Auto-recover if mouseup was released outside browser or over modal
  if (e.buttons === 0 && isMouseDown && !e.touches) {
    if (gameState === 'AIMING') {
      triggerCast();
    }
    isMouseDown = false;
  }

  if (gameState === 'SURFACE_IDLE' || gameState === 'AIMING') {
    // Companion hover detection for floating name badges
    if (save.isPetEquipped('shark')) oceanWorld.shark?.checkHover(mousePos.x, mousePos.y, cameraY);
    const vessel = save.getUpgradeLevel('boatVessel') || 0;
    const dy = (mousePos.y + cameraY) - oceanWorld.boat.y;
    const dx = mousePos.x - oceanWorld.boat.x;
    const boatAngle = oceanWorld.boat.angle || 0;
    const cos = Math.cos(-boatAngle);
    const sin = Math.sin(-boatAngle);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    if (save.isPetEquipped('cat') && oceanWorld.shipsCat && oceanWorld.shipsCat.hitTest(localX, localY, vessel, save.getBoatHull())) {
      oceanWorld.hoveredCompanion = 'angela';
      if (oceanWorld.dolphin) oceanWorld.dolphin.isHovered = false;
    } else if (save.isPetEquipped('pelican') && oceanWorld.pelican && oceanWorld.pelican.hitTest(localX, localY, vessel, save.getBoatHull())) {
      oceanWorld.hoveredCompanion = 'evan';
      if (oceanWorld.dolphin) oceanWorld.dolphin.isHovered = false;
    } else if (save.isPetEquipped('dolphin') && oceanWorld.dolphin && oceanWorld.dolphin.checkHover(mousePos.x, mousePos.y, cameraY)) {
      oceanWorld.hoveredCompanion = 'dolphin';
    } else {
      oceanWorld.hoveredCompanion = null;
      if (oceanWorld.dolphin) oceanWorld.dolphin.isHovered = false;
    }

    if (canvas) {
      refreshSurfaceCursor();
    }

    // Dynamically update fisherman orientation (left or right side of boat) with hysteresis
    if (Math.abs(dx) > 10) {
      oceanWorld.setAimDirection(dx < 0 ? -1 : 1);
    }
  } else if (gameState === 'DESCENDING' || gameState === 'REELING') {
    oceanWorld.hoveredCompanion = null;
    if (oceanWorld.dolphin) oceanWorld.dolphin.isHovered = false;
    lastSteerMode = 'mouse';
    if (Math.abs(mousePos.x - hook.x) > 6) uiManager.voyageObjective.action('steer');
    hook.setTargetX(mousePos.x, screenWidth);
  }
}

function refreshSurfaceCursor() {
  const target = surfaceInteractionAt({ world: oceanWorld, save, mystery: mysteryCompanion, cycle: worldCycle, x: mousePos.x, y: mousePos.y, cameraY, width: screenWidth, atSurface: gameState === 'SURFACE_IDLE' && !uiManager.activeModal && welcomeScreen?.style.display === 'none' });
  const cursor = target ? 'pointer' : 'crosshair';
  if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
}

function handlePointerUp(e) {
  if (uiManager.introPlaying || uiManager.aquariumOpen) { pointerDownState = null; isMouseDown = false; return; }
  if (gameState === 'ENDGAME_SCENE') return;
  if (e) {
    const coords = getCanvasCoords(e);
    mousePos.x = coords.x;
    mousePos.y = coords.y;
  }
  if (gameState === 'AIMING') {
    triggerCast();
  } else if (gameState === 'DESCENDING' && pointerDownState === 'DESCENDING') {
    const dragDist = Math.hypot(mousePos.x - pointerDownCoords.x, mousePos.y - pointerDownCoords.y);
    if (dragDist < 22) {
      hook.startReel();
    }
  }
  pointerDownState = null;
  isMouseDown = false;
}

// Mouse events
canvas.addEventListener('mousedown', handlePointerDown);
window.addEventListener('mousemove', handlePointerMove);
window.addEventListener('mouseup', handlePointerUp);

// Clean up hover states on pointer leave
const clearPetHover = () => {
  canvas.style.cursor = 'crosshair';
  if (oceanWorld) {
    if (oceanWorld.shark) oceanWorld.shark.isHovered = false;
    oceanWorld.hoveredCompanion = null;
    if (oceanWorld.dolphin) oceanWorld.dolphin.isHovered = false;
  }
};
canvas.addEventListener('pointerleave', clearPetHover);
canvas.addEventListener('mouseleave', clearPetHover);

// Only the finger that began on the canvas owns a fishing gesture. HUD lists,
// chat and other controls keep their native scrolling and do not steer the hook.
let fishingTouchId = null;
const cancelFishingTouch = () => {
  fishingTouchId = null;
  if (gameState === 'AIMING') gameState = 'SURFACE_IDLE';
  pointerDownState = null; isMouseDown = false; clearPetHover();
};
const touchEventFor = touch => ({ touches: [touch], changedTouches: [touch] });
const fishingTouchBlocked = () => uiManager.introPlaying || uiManager.aquariumOpen || Boolean(uiManager.activeModal)
  || document.getElementById('welcome-popup')?.style.display !== 'none';
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  if (fishingTouchId !== null || fishingTouchBlocked()) return;
  const touch=e.changedTouches[0];
  if (!touch) return;
  fishingTouchId=touch.identifier;
  handlePointerDown(touchEventFor(touch));
}, { passive: false });

window.addEventListener('touchmove', (e) => {
  if (fishingTouchId === null) return;
  const touch=Array.from(e.changedTouches).find(t=>t.identifier===fishingTouchId);
  if (!touch) return;
  if (fishingTouchBlocked()) { cancelFishingTouch(); return; }
  if (e.cancelable) e.preventDefault();
  handlePointerMove(touchEventFor(touch));
  if (gameState === 'DESCENDING' || gameState === 'REELING') {
    lastSteerMode = 'mouse';
    hook.setTargetX(mousePos.x, screenWidth);
  }
}, { passive: false });

window.addEventListener('touchend', (e) => {
  if (fishingTouchId === null) return;
  const touch=Array.from(e.changedTouches).find(t=>t.identifier===fishingTouchId);
  if (!touch) return;
  if (fishingTouchBlocked()) { cancelFishingTouch(); return; }
  fishingTouchId=null;
  handlePointerUp(touchEventFor(touch));
});

window.addEventListener('touchcancel', e => {
  if (fishingTouchId !== null && Array.from(e.changedTouches).some(t=>t.identifier===fishingTouchId)) cancelFishingTouch();
});
window.addEventListener('blur', () => { if (fishingTouchId !== null) cancelFishingTouch(); isMouseDown = false; clearPetHover(); Object.keys(keysDown).forEach(key => { keysDown[key] = false; }); });

// Keyboard controls
window.addEventListener('keydown', (e) => {
  if(e.defaultPrevented)return;
  if (uiManager?.aquariumOpen) return;
  if (isEditableEventTarget(e.target)) return;
  const k = e.key.toLowerCase();
  if (k === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    void toggleDocumentFullscreen().catch(() => {
      uiManager?.showToast?.('Fullscreen is unavailable in this browser.');
    });
    return;
  }
  if (uiManager?.activeModal) return;
  if (['arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keysDown[k] = true;
  if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)) {
    lastSteerMode = 'keyboard';
  }
  if (e.key === ' ' && gameState === 'DESCENDING') {
    hook.startReel();
  }
  if ((k === 'i' || k === 'b') && (gameState === 'AIMING' || gameState === 'SURFACE_IDLE')) {
    uiManager.openInventory();
  }
});

window.addEventListener('keyup', (e) => {
  keysDown[e.key.toLowerCase()] = false;
});

function triggerCast() {
  if (gameState !== 'AIMING' || mysteryCompanion?.life?.collecting) return;

  const boatDx = mousePos.x - oceanWorld.boat.x;
  if (Math.abs(boatDx) > 10) {
    oceanWorld.setAimDirection(boatDx < 0 ? -1 : 1);
  }
  const dir = oceanWorld.aimDirection === -1 ? -1 : 1;
  oceanWorld.updateRodTip();

  const rodX = oceanWorld.rodTip.x;
  const rodY = oceanWorld.rodTip.y;

  const dx = mousePos.x - rodX;
  const dy = (mousePos.y + cameraY) - rodY;
  const castDx = Math.max(14, dir * dx);

  const dist = Math.sqrt(castDx * castDx + dy * dy);
  const minPower = 120;
  const maxPower = 340;
  const rodTier = UPGRADE_DEFINITIONS.fishingRod.tiers[save.getUpgradeLevel('fishingRod')] || UPGRADE_DEFINITIONS.fishingRod.tiers[0];

  const power = Math.min(maxPower * rodTier.castRange, Math.max(minPower, dist * 1.35));
  const angle = Math.atan2(Math.max(-50, dy), castDx);

  const vx = dir * Math.cos(angle) * power;
  const vy = Math.sin(angle) * power - 45;

  hook.applyUpgrades(save);
  hook.cast(oceanWorld.rodTip.x, oceanWorld.rodTip.y, vx, vy);
  gameState = 'CASTING';
  uiManager.voyageObjective.action('cast');
}

function startDive() {
  cameraY = 0;
  targetCameraY = 0;
  oceanWorld.populateWorld(save);
  hook.applyUpgrades(save);
  hook.hasConstellationBobber = Boolean(save.data.unlockedBobbers?.includes('constellation_bobber'));
  hook.reset(oceanWorld.rodTip.x, oceanWorld.rodTip.y);
  gameState = 'SURFACE_IDLE';
  isMouseDown = false;
  lastSteerMode = 'mouse';
  Object.keys(keysDown).forEach(k => { keysDown[k] = false; });
  if (uiManager) {
    uiManager.activeModal = null;
  }

  // Offer occasional harbor encounters after resurfacing.
  npcSystem.checkRandomEncounter('catch');
}

let surfaceIdleTimer = 0;
let ufoCooldownTimer = 95;
let consecutiveEmptyCasts = 0;
let aquariumPlaytimeBatch = 0;
let aquariumAutosaveTimer = 0;
let hudElapsed = 0;
let lastHudState = null;
const afkManager = new AfkManager();
const levelTipBanner = typeof document !== 'undefined' ? document.getElementById('level-tip-banner') : null;
const idleTipBanner = typeof document !== 'undefined' ? document.getElementById('idle-tip-banner') : null;
const idleTipIcon = typeof document !== 'undefined' ? document.getElementById('idle-tip-icon') : null;
const idleTipTag = typeof document !== 'undefined' ? document.getElementById('idle-tip-tag') : null;
const idleTipText = typeof document !== 'undefined' ? document.getElementById('idle-tip-text') : null;
const idleTooltipController = new IdleTooltipController({
  onUpdate: ({ visible, tip }) => {
    if (!idleTipBanner) return;
    if (!visible || !tip) {
      idleTipBanner.hidden = true;
      idleTipBanner.classList.remove('is-visible');
      return;
    }
    if (idleTipIcon) idleTipIcon.textContent = tip.icon || '✨';
    if (idleTipTag) idleTipTag.textContent = tip.category || 'Tip';
    if (idleTipText) idleTipText.textContent = tip.text || '';
    idleTipBanner.hidden = false;
    idleTipBanner.classList.add('is-visible');
  },
});

// All screen activity counts, including motion without clicking and held inputs.
const markUserScreenActivity = () => {
  if (!afkManager.isPaused) {
    afkManager.recordInteraction();
    idleTooltipController.hide();
    if (oceanWorld) oceanWorld.isAnglerKnitting = false;
  }
};
window.addEventListener('pointerdown', markUserScreenActivity, { capture: true, passive: true });
window.addEventListener('touchstart', markUserScreenActivity, { capture: true, passive: true });
window.addEventListener('keydown', markUserScreenActivity, { capture: true, passive: true });
for (const type of ['pointermove', 'mousemove', 'touchmove', 'wheel', 'keyup', 'pointerup', 'pointercancel']) {
  window.addEventListener(type, markUserScreenActivity, { capture: true, passive: true });
}
window.addEventListener('pointerdown', event => afkManager.setInputHeld(`pointer:${event.pointerId}`, true), { capture: true, passive: true });
for (const type of ['pointerup', 'pointercancel']) {
  window.addEventListener(type, event => afkManager.setInputHeld(`pointer:${event.pointerId}`, false), { capture: true, passive: true });
}
window.addEventListener('keydown', event => afkManager.setInputHeld(`key:${event.code || event.key}`, true), { capture: true });
window.addEventListener('keyup', event => afkManager.setInputHeld(`key:${event.code || event.key}`, false), { capture: true });
window.addEventListener('blur', () => { afkManager.heldInputs.clear(); markUserScreenActivity(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) markUserScreenActivity(); });

// Fixed-step Update Logic (60fps)
const update = (rawDt) => {
  if (uiManager?.aquariumOpen) return;
  if (uiManager?.introPlaying) return;
  if (uiManager?.realmCinematicPlaying) return;
  if (uiManager?.premiumBusy || uiManager?.socialBusy) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  const isWelcomeVisible = Boolean(welcomeScreen && welcomeScreen.style.display !== 'none' && !welcomeScreen.classList.contains('welcome-overlay-hidden'));
  if (!isWelcomeVisible && gameState === 'SURFACE_IDLE' && !uiManager.activeModal && !document.getElementById('new-captain-welcome') && (!levelTipBanner || levelTipBanner.hidden) && uiManager.tryAutomaticRealmCinematic()) return;
  if (!isWelcomeVisible && gameState === 'SURFACE_IDLE' && !uiManager.activeModal) { if(save.gemShop?.pendingReturnView)save.gemShop.tryPendingReturnView();else if(save.gemShop?._pendingDailyPassPopup)save.gemShop.tryPendingDailyPassPopup(); }
  const dt = Math.min(50, Math.max(0, Number.isFinite(rawDt) ? rawDt : 16));
  const deltaSec = dt / 1000;
  mysteryCompanion.update(dt, gameState === 'SURFACE_IDLE' && !uiManager.activeModal && !isWelcomeVisible);
  if (isWelcomeVisible) return;

  // Pause simulation completely after 30 minutes of AFK and ask if player is still there
  const afkStatus = afkManager.tick(deltaSec);
  if (afkStatus.justPaused) {
    idleTooltipController.hide();
    if (oceanWorld) oceanWorld.isAnglerKnitting = false;
    soundManager.setMusicMode?.('none');
    uiManager?.showAfkPauseModal?.(() => {
      afkManager.resume();
      soundManager.setMusicMode?.(gameState === 'DESCENDING' || gameState === 'REELING' ? 'underwater' : 'surface');
    });
  }
  if (afkStatus.paused) return;

  advanceDailyGift(uiManager, deltaSec, !uiManager.activeModal && afkManager.idleSeconds < 60 && gameState !== 'ENDGAME_SCENE');

  // Batch aquarium tip playtime every 0.25s instead of allocating/checking every frame
  aquariumPlaytimeBatch += deltaSec;
  if (aquariumPlaytimeBatch >= 0.25) {
    save.updateAquariumPlaytime?.(aquariumPlaytimeBatch);
    aquariumPlaytimeBatch = 0;
  }
  aquariumAutosaveTimer += deltaSec;
  if (aquariumAutosaveTimer >= 30) {
    aquariumAutosaveTimer = 0;
    if (save.hasAquarium?.()) {
      save.save();
    }
  }

  // Update NPC director cooldowns
  npcSystem.update(dt);

  // Track surface playtime for cozy visits, >=5m silent idle knitting, & rare alien UFO encounters
  if (gameState === 'SURFACE_IDLE' && !uiManager?.activeModal) {
    surfaceIdleTimer += deltaSec;
    ufoCooldownTimer -= deltaSec;

    if (afkManager.isKnittingReady(gameState, uiManager?.activeModal) && !oceanWorld.isAnglerKnitting) {
      oceanWorld.isAnglerKnitting = true;
      save.recordEasterEgg?.('patient_captain');
    }
    const levelTipVisible = Boolean(levelTipBanner && !levelTipBanner.hidden);
    idleTooltipController.update(
      deltaSec,
      afkManager.isKnittingReady(gameState, uiManager?.activeModal) && !levelTipVisible
    );

    if (ufoCooldownTimer <= 0 && oceanWorld.currentSeaId !== 3 && !oceanWorld.ufoState?.active && !oceanWorld.skyEncounters.trader?.active && !oceanWorld.realmEncounters.abduction) {
      ufoCooldownTimer = 120 + Math.random() * 120;
      if (Math.random() < 0.10) {
        oceanWorld.ufoState = { active: true, x: -50, y: 74, phase: 'approach', timer: 0 };
      }
    }

    if (surfaceIdleTimer >= 90) {
      surfaceIdleTimer = 0;
      if (!npcSystem.checkRandomEncounter('travel')) {
        checkRandomPetEncounter(save, particles, oceanWorld, uiManager, soundManager);
      }
    }
  } else {
    surfaceIdleTimer = 0;
    idleTooltipController.hide();
    if (oceanWorld && !afkManager.isKnittingReady(gameState, uiManager?.activeModal)) {
      oceanWorld.isAnglerKnitting = false;
    }
  }

  // Animate active UFO abduction or floating Spectral Ghost Ship timers
  if (oceanWorld?.ufoState?.active) {
    const ufo = oceanWorld.ufoState;
    ufo.timer += deltaSec;
    const targetX = oceanWorld.rodTip?.x || oceanWorld.boat.x;
    if (ufo.phase === 'approach') {
      ufo.x += (targetX - ufo.x) * Math.min(1, deltaSec * 2.5);
      if (Math.abs(targetX - ufo.x) < 12) {
        ufo.phase = 'beaming';
        ufo.timer = 0;
        soundManager.playRareChime();
        save.recordEasterEgg?.('alien_encounter');
        uiManager.showToast('🛸 Wait—a tiny UFO is trying to abduct your bobber!');
      }
    } else if (ufo.phase === 'beaming') {
      ufo.x = targetX + Math.sin(ufo.timer * 8) * 3;
      if (ufo.timer > 2.6) {
        ufo.phase = 'flee';
        ufo.timer = 0;
        particles.emitSparkles(ufo.x, ufo.y, 18, '#4ade80');
      }
    } else {
      ufo.x += 420 * deltaSec;
      ufo.y -= 65 * deltaSec;
      if (ufo.x > screenWidth + 100) ufo.active = false;
    }
  }
  if (oceanWorld?.ghostShipState?.active) {
    const gs = oceanWorld.ghostShipState;
    gs.timer -= deltaSec;
    if (gs.timer <= 0) {
      gs.active = false;
    } else if (gs.timer > 12) {
      // Float and glide slowly back and forth across the moonlit water
      gs.phase = 'patrol';
      const speed = Number.isFinite(gs.vx) ? gs.vx : 24;
      gs.x += speed * deltaSec;
      const minX = 90;
      const maxX = Math.max(200, (screenWidth || 1200) - 90);
      if (gs.x <= minX) {
        gs.x = minX;
        gs.vx = Math.abs(speed) || 24;
      } else if (gs.x >= maxX) {
        gs.x = maxX;
        gs.vx = -(Math.abs(speed) || 24);
      }
      gs.yOffset = Math.sin(((gs.maxTimer || 32) - gs.timer) * 0.9) * 3;
      gs.scale = 1;
      gs.alpha = 0.9;
    } else {
      // Sail smoothly out into the moonlit distance and fade away
      gs.phase = 'departing';
      const departProg = Math.min(1, Math.max(0, 1 - gs.timer / 12));
      const driftDir = (gs.vx ?? 1) >= 0 ? 1 : -1;
      gs.x += driftDir * 18 * deltaSec;
      gs.yOffset = -departProg * 18;
      gs.scale = Math.max(0.35, 1 - departProg * 0.58);
      gs.alpha = Math.max(0, (1 - departProg) * 0.9);
    }
  }

  touchControls.update(!uiManager.activeModal && gameState === 'DESCENDING' && hook.state === 'DESCENDING');

  // Keyboard steering (arrow keys take precedence over stationary mouse)
  const isArrowLeft = keysDown['a'] || keysDown['arrowleft'];
  const isArrowRight = keysDown['d'] || keysDown['arrowright'];

  if (isArrowLeft || isArrowRight) {
    lastSteerMode = 'keyboard';
  }

  if (gameState === 'DESCENDING' || gameState === 'REELING') {
    if (isArrowLeft || isArrowRight) uiManager.voyageObjective.action('steer');
    if (isArrowLeft) {
      hook.steer(-1, deltaSec, screenWidth);
    }
    if (isArrowRight) {
      hook.steer(1, deltaSec, screenWidth);
    }
    if (lastSteerMode === 'keyboard') {
      hook.targetX = hook.x;
    } else if (lastSteerMode === 'mouse' && Number.isFinite(mousePos.x)) {
      hook.setTargetX(mousePos.x, screenWidth);
    }
  }

  const isReelingInput = isMouseDown || !!keysDown[' '] || !!keysDown['arrowup'] || !!keysDown['w'];

  // Sync live fishing state & tension so angler/rod animate smoothly
  oceanWorld.fishingState = gameState;
  oceanWorld.fishingTension = hook?.tension || 0;
  oceanWorld.isReelingInput = isReelingInput;

  // Update world environment
  oceanWorld.update(dt, hook, particles, !uiManager.activeModal && ['SURFACE_IDLE', 'AIMING'].includes(gameState), !uiManager.activeModal,cameraY);

  // Update Zone-Specific Environmental Mechanics (Mangrove snags, Abyssal pressure bursts, Caldera heat)
  if (zoneManager) {
    zoneManager.update(dt, hook, gameState, isReelingInput);
  }

  // Keep background soundtrack reliably active and playing across all realms
  soundManager.keepAliveMusic?.();

  // Update Hook
  if (gameState !== 'SURFACE_IDLE' && gameState !== 'AIMING' && gameState !== 'CATCH_SUMMARY' && gameState !== 'ENDGAME_SCENE') {
    hook.rodTip = oceanWorld.rodTip;
    hook.update(dt, oceanWorld.surfaceY, screenWidth, particles, isReelingInput, zoneManager);
    oceanWorld.caverns.constrainHook(hook, particles);
    oceanWorld.coralReefs?.constrainHook(hook, particles);
    soundManager.keepAliveUnderwaterMusic?.();

    // Transition: entering water
    if (gameState === 'CASTING' && hook.state === 'DESCENDING') {
      gameState = 'DESCENDING';
      soundManager.setMusicMode('underwater');

      // Ghost Ship Easter Egg: Casting into the moon's reflection at night summons a spectral captain!
      if (worldCycle.getSkyColors?.()?.isNight && Math.abs(hook.x - oceanWorld.worldWidth * 0.2) <= 75) {
        const sailDir = hook.x < (oceanWorld.worldWidth * 0.5) ? 26 : -26;
        oceanWorld.ghostShipState = {
          active: true,
          x: hook.x,
          yOffset: 0,
          vx: sailDir,
          scale: 1,
          alpha: 0.9,
          timer: 32,
          maxTimer: 32,
          phase: 'patrol',
        };
        oceanWorld._pendingGhostCaptain = true;
        save.recordEasterEgg?.('ghost_ship');
        soundManager.playRareChime();
        particles.emitSparkles(hook.x, oceanWorld.surfaceY, 32, '#2dd4bf');
        particles.addFloatingText('👻 GHOST SHIP SUMMONED!', hook.x, oceanWorld.surfaceY - 36, '#99f6e4', 20);
        uiManager.showToast('👻 You cast straight into the midnight moon reflection! A spectral captain approaches...');
      }

      // Check interactive surface hotspot strike
      if (oceanWorld.hotspotManager) {
        const hit = oceanWorld.hotspotManager.checkHit(hook.x, oceanWorld.surfaceY);
        if (hit) {
          hook.biteTimer = 0;
          hook.hasBitten = true;
          soundManager.playRareChime();
          if (hit.reward?.coins) saveSystem.addCoins(hit.reward.coins);
          if (hit.reward?.xp) saveSystem.addXp(hit.reward.xp);
          if (hit.reward?.buff) saveSystem.addBuff(hit.reward.buff, hit.reward.durationMs);
          uiManager?.showToast?.(`Surface glow: ${hit.reward?.coins ? `+$${hit.reward.coins} · ` : ''}${hit.reward?.xp ? `+${hit.reward.xp} XP · ` : ''}Siren's Grace`);
          if (particles) {
            const rewardParts = ['0s Instant Bite'];
            if (hit.reward?.coins) rewardParts.push(`+$${hit.reward.coins}`);
            if (hit.reward?.xp) rewardParts.push(`+${hit.reward.xp} XP`);
            if (hit.reward?.buff === 'sirensGrace') rewardParts.push("+35% Rare Luck");
            particles.emitSparkles(hook.x, oceanWorld.surfaceY, 28, hit.isSunkenSafe ? '#fbbf24' : '#38bdf8');
            particles.addFloatingText(
              hit.isSunkenSafe ? '🪙 SUNKEN SAFE STRIKE! 0s BITE!' : '✨ HOTSPOT STRIKE! INSTANT BITE!',
              hook.x,
              oceanWorld.surfaceY - 30,
              hit.isSunkenSafe ? '#fbbf24' : '#38bdf8',
              18,
              null,
              rewardParts.join(' · ')
            );
            particles.addTrauma(0.3);
          }

          if (hit.isSunkenSafe && hook.caughtItems.length < hook.capacity + (hook.capacityBoost || 0)) {
            const safeItem = {
              id: 'sunken_safe_' + Date.now(),
              speciesId: 'sunken_safe',
              name: 'Sunken Iron Safe',
              rarity: 'rare',
              rarityColor: '#38bdf8',
              rarityGlow: '#7dd3fc',
              baseValue: 180,
              value: 180,
              size: 45,
              weight: 18.5,
              scale: 1.2,
              isSunkenSafe: true,
              itemType: 'relic',
              category: 'treasure',
              isTreasure: true,
              unlocked: false,
              x: hook.x,
              y: hook.y - 20,
              hookTo: (h, idx) => {
                safeItem.hook = h;
                safeItem.hookIndex = idx;
                positionLineAttachment(safeItem);
              },
              update: () => {
                positionLineAttachment(safeItem);
              },
              render: (ctx, camY) => {
                positionLineAttachment(safeItem);
                const sx = safeItem.x;
                const sy = safeItem.y - camY;
                ctx.save();
                ctx.translate(sx, sy);
                drawTreasureArtwork(ctx, safeItem, .85);
                ctx.restore();
              }
            };
            hook.addCatch(safeItem, particles);
          }
        }
      }
    }

    // Check for Endgame Trigger on the last realm (Sea 7: Eternal Horizon) at 3000 meters
    const isLastRealm = (save.getCurrentSea ? save.getCurrentSea() : save.data.currentSea) === 7;
    const reachedMaxReelDepth = (hook.depthMeters >= 2995) || (hook.depthMeters >= hook.maxDepthMeters - 1) || (hook.maxDepthReachedThisDive >= hook.maxDepthMeters - 1);

    if (isLastRealm && reachedMaxReelDepth && !save.hasSeenEndgame() && gameState === 'DESCENDING') {
      gameState = 'ENDGAME_SCENE';
      hook.state = 'SURFACE_IDLE';
      soundManager.setMusicMode('none');

      uiManager.triggerEndgameScene(() => {
        save.markEndgameSeen();
        accountManager.syncCloudSave();

        // Preserve any catches acquired on this dive
        hook.resolveEndgameHaul(particles);
        let ranOutOfStorage = false;
        hook.caughtItems.forEach((item) => {
          if (!item._recordedInInventory) {
            recordVoyageCatch(item);
            item.inventoryRef = save.addItemToInventory(item);
            if (!item.inventoryRef) ranOutOfStorage = true;
            item._recordedInInventory = true;
          }
        });

        // Record dive stats
        save.recordDiveStats({
          maxDepth: hook.maxDepthReachedThisDive,
          tookDamage: hook.tookDamage,
        });

        // Reset to surface ready for next cast
        hook.reset(oceanWorld.rodTip.x, oceanWorld.surfaceY);
        gameState = 'SURFACE_IDLE';
        cameraY = 0;
        targetCameraY = 0;
        soundManager.setMusicMode('surface');
        soundManager.setSeaTrack(save.getCurrentSea ? save.getCurrentSea() : 7);
        uiManager.showToast('🌌 Epilogue complete: Abyss memories unlocked in Settings.');
      });
      return;
    }

    // A very shallow reel can surface in the same update that reeling begins.
    // Carry that return through the normal haul and one-time reward path.
    if (gameState === 'DESCENDING' && (hook.state === 'REELING' || hook.state === 'SURFACED')) {
      gameState = 'REELING';
    }

    // If a mimic somehow hitched onto the line before transforming, break it free into a real ambush (never pays gold!)
    if ((gameState === 'REELING' || hook.state === 'REELING') && hook.caughtItems.length > 0) {
      for (let mIdx = hook.caughtItems.length - 1; mIdx >= 0; mIdx--) {
        const hookedItem = hook.caughtItems[mIdx];
        if (hookedItem?.isMimic && !hookedItem.mimicRevealed) {
          hook.caughtItems.splice(mIdx, 1);
          hookedItem.triggerMimicAmbush?.(hook, particles, soundManager, save);
          oceanWorld.entities.treasures.push(hookedItem);
        }
      }
    }

    // Surfaced
    if (gameState === 'REELING' && hook.state === 'SURFACED') {
      uiManager.voyageObjective.action(hook.caughtItems.length ? 'land' : 'empty');
      gameState = 'CATCH_SUMMARY';
      cameraY = 0;
      targetCameraY = 0;
      soundManager.setMusicMode('surface');
      checkRandomPetEncounter(save, particles, oceanWorld, uiManager, soundManager);

      // Track empty casts to summon Unionized Fish pickets!
      if (hook.caughtItems.length === 0) {
        consecutiveEmptyCasts += 1;
        if (consecutiveEmptyCasts >= 3 && (consecutiveEmptyCasts >= 5 || Math.random() < 0.22)) {
          oceanWorld.spawnUnionPicket = true;
          save.recordEasterEgg?.('unionized_fish');
          uiManager.showToast('🪧 Down in the shallows... local fish appear to be forming a picket line!');
        }
      } else {
        consecutiveEmptyCasts = 0;
      }

      // Save atmospheric cycle to persistent save
      if (worldCycle && typeof worldCycle.serialize === 'function') {
        const cycleState = worldCycle.serialize();
        save.data.worldTime = cycleState.timer;
        save.data.currentWeather = cycleState.weather;
        save.data.weatherEvent = cycleState.weatherEvent || null;
        save.data.weatherEventRemainingSec = cycleState.weatherEventRemainingSec || 0;
        save.save();
      }

      recordNPCDive(save, hook.maxDepthReachedThisDive, save.getCurrentSea());
      hook.resolveEndgameHaul(particles);

      // Record items to journal, stats, achievements, and persistent inventory!
      const firstCatchItems = [];
      const firstCatchSeen = new Set();
      hook.caughtItems.forEach((item) => {
        const spId = item.speciesId || (item.species ? item.species.id : null);
        if (spId && !save.data.journal?.[spId] && !firstCatchSeen.has(spId)) {
          firstCatchSeen.add(spId);
          firstCatchItems.push(item);
        }
      });
      hook.firstCatchItems = firstCatchItems;

      let ranOutOfStorage = false;
      save.mutateAtomically(() => {
      hook.caughtItems.forEach((item) => {
        if (!item._recordedInInventory) {
          recordVoyageCatch(item);
          if (item.isSunkenPage) { item._recordedInInventory = true; return; }
          if (item.species) questSystem?.dispatch({ type: 'catch_fish', fish: item });
          else if (item.isCrate || item.category === 'crate') questSystem?.dispatch({ type: 'catch_crate', item });
          else if (item.isTreasure || item.category === 'fossil') questSystem?.dispatch({ type: 'catch_treasure', item });
          if ((item.isGodTier || item.species?.isGodTier) && !item._broadcastedGodTier) {
            item._broadcastedGodTier = true;
            const captainName = accountManager.getCurrentUser() || 'A captain';
            const fishName = item.name || item.species?.name || 'God-Tier Titan';
            const weightVal = item.weight || item.size || 100;
            uiManager.chatManager?.sendBroadcast('[Global]', `${captainName} caught an elusive ${fishName} (${weightVal}kg)!`);
          }
          item.inventoryRef = save.addItemToInventory(item);
          if (!item.inventoryRef) {
            ranOutOfStorage = true;
          }
          item._recordedInInventory = true;
        }
      });
      });

      if (ranOutOfStorage) {
        uiManager.showToast('⚠️ You ran out of storage and need to sell items!');
      }

      const rodLvl = save.getUpgradeLevel('fishingRod') || 0;
      const rodTier = UPGRADE_DEFINITIONS.fishingRod?.tiers?.[rodLvl] || { sellBonus: 0 };
      const rodMult = 1 + (rodTier.sellBonus || 0);
      const rawHaulGold = hook.caughtItems.reduce((sum, item) => {
        if (item.isCrate || item.category === 'crate') return sum;
        const val = Number.isFinite(item.value) ? item.value : 0;
        const effMult = save.getEffectiveSellMultiplier ? save.getEffectiveSellMultiplier(rodMult, item) : (rodMult * (save.getCoinBonusMultiplier?.() || 1) * save.getRealmSaleMultiplier(item));
        return sum + Math.max(0, Math.round(val * effMult));
      }, 0);
      const comboCount = hook.diveCombo || 0;
      const comboMult = hook.getComboMultiplier ? hook.getComboMultiplier() : 1;
      const comboBonusGold = (comboCount >= 2 && comboMult > 1) ? Math.round(rawHaulGold * (comboMult - 1)) : 0;
      if (comboBonusGold > 0) {
        save.addCoins(comboBonusGold);
      }
      hook.lastDiveComboCount = comboCount;
      hook.lastDiveComboBonus = comboBonusGold;

      recordDerbyDive(
        save,
        { items: hook.caughtItems, maxDepth: hook.maxDepthReachedThisDive, haulGold: rawHaulGold + comboBonusGold },
        Date.now(),
        worldCycle.serverOffset || 0
      );

      if (hook.caughtItems.length >= hook.capacity) {
        save.recordFullHaul();
      }
      save.recordDiveStats({
        maxDepth: hook.maxDepthReachedThisDive,
        tookDamage: hook.tookDamage,
      });

      if (questSystem) {
        questSystem.dispatch({
          type: 'dive_completed',
          maxDepth: hook.maxDepthReachedThisDive,
          catchesCount: hook.caughtItems.length,
          isFull: hook.caughtItems.length >= hook.capacity,
          tookDamage: hook.tookDamage,
        });
      }

      const unpickedSafe = hook.caughtItems.find(i => i.isSunkenSafe && !i.unlocked);
      const showSummary = () => uiManager.openCatchSummary(hook, () => startDive(), ranOutOfStorage);
      const afterSafe = () => {
        if (oceanWorld._pendingGhostCaptain) {
          oceanWorld._pendingGhostCaptain = false;
          uiManager.showNPCModal(
            createGhostCaptainEncounter(),
            (opt) => {
              const res = opt.action ? opt.action(save) : { success: true, message: '👻 The spectral captain vanishes into moonlit mist.' };
              uiManager.showToast(res.message);
              showSummary();
            },
            showSummary
          );
        } else {
          showSummary();
        }
      };
      if (unpickedSafe) uiManager.openLockpickMinigame(unpickedSafe, afterSafe);
      else afterSafe();

    }

    // Continuous swept-line collision helper to prevent high-speed tunneling
    const distToSegment = (px, py, x1, y1, x2, y2) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const lenSq = dx * dx + dy * dy;
      if (lenSq === 0) return Math.hypot(px - x1, py - y1);
      const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
      const projX = x1 + t * dx;
      const projY = y1 + t * dy;
      return Math.hypot(px - projX, py - projY);
    };

    // Collision detection: Hook vs Fish (active during both descent and reeling!)
    const hookRadius = 36;
    const canCatch = hook.caughtItems.length < hook.capacity + (hook.capacityBoost || 0);

    // Allow disguised mimics to trigger ambush even when hook capacity is full
    if (gameState === 'REELING' || gameState === 'DESCENDING' || hook.state === 'REELING' || hook.state === 'DESCENDING') {
      const prevX = typeof hook.prevX === 'number' ? hook.prevX : hook.x;
      const prevY = typeof hook.prevY === 'number' ? hook.prevY : hook.y;
      const minSegY = Math.min(prevY, hook.y) - 140;
      const maxSegY = Math.max(prevY, hook.y) + 140;

      for (let i = oceanWorld.entities.treasures.length - 1; i >= 0; i--) {
        const tr = oceanWorld.entities.treasures[i];
        if (!tr.isMimic || tr.mimicRevealed || tr.state !== 'IDLE' || tr.y < minSegY || tr.y > maxSegY) continue;
        const dist = distToSegment(tr.x, tr.y, prevX, prevY, hook.x, hook.y);
        if (dist < hookRadius + tr.radius) {
          tr.triggerMimicAmbush(hook, particles, soundManager, save);
        }
      }
    }

    if (canCatch && (gameState === 'REELING' || gameState === 'DESCENDING' || hook.state === 'REELING' || hook.state === 'DESCENDING')) {
      const prevX = typeof hook.prevX === 'number' ? hook.prevX : hook.x;
      const prevY = typeof hook.prevY === 'number' ? hook.prevY : hook.y;
      const minSegY = Math.min(prevY, hook.y) - 140;
      const maxSegY = Math.max(prevY, hook.y) + 140;

      for (let i = oceanWorld.entities.fish.length - 1; i >= 0; i--) {
        const fish = oceanWorld.entities.fish[i];
        if (fish.state !== 'SWIMMING' || fish.y < minSegY || fish.y > maxSegY) continue;

        if (fish.intersectsHookSweep(prevX, prevY, hook.x, hook.y, hookRadius)) {
          const hooked = hook.addCatch(fish, particles);
          if (hooked) {
            uiManager.voyageObjective.action('catch');
            oceanWorld.entities.fish.splice(i, 1);

            const spId = fish.speciesId || fish.id;
            if (spId && !save.data.journal?.[spId]) {
              if (!hook._seenNewSpeciesThisDive) hook._seenNewSpeciesThisDive = new Set();
              if (!hook._seenNewSpeciesThisDive.has(spId)) {
                hook._seenNewSpeciesThisDive.add(spId);
                particles.addFloatingText('🆕 NEW SPECIES!', hook.x, hook.y - 42, '#4ade80', 16, '#16a34a');
              }
            }

            if (fish.rarity === 'rare' || fish.rarity === 'epic' || fish.rarity === 'legendary' || fish.isMythic) {
              notifyRareCatch(fish);
            }
          }
          if (hook.caughtItems.length >= hook.capacity + (hook.capacityBoost || 0)) break;
        }
      }

      // Collision detection: Hook vs Treasures and Fossils
      for (let i = oceanWorld.entities.treasures.length - 1; i >= 0; i--) {
        const tr = oceanWorld.entities.treasures[i];
        if (tr.state !== 'IDLE' || tr.y < minSegY || tr.y > maxSegY) continue;

        const dist = distToSegment(tr.x, tr.y, prevX, prevY, hook.x, hook.y);

        // Magnetic sonar attractor if upgraded
        if (hook.sonarLevel === 'MagnetSonar' && dist < 85) {
          tr.x += (hook.x - tr.x) * 4.5 * deltaSec;
          tr.y += (hook.y - tr.y) * 4.5 * deltaSec;
        }

        if (dist < hookRadius + tr.radius) {
          if (tr.isMimic && !tr.mimicRevealed) {
            tr.triggerMimicAmbush(hook, particles, soundManager, save);
            continue;
          }
          const hooked = hook.addCatch(tr, particles);
          if (hooked) {
            soundManager.playTreasure();
            oceanWorld.entities.treasures.splice(i, 1);

          }
          if (hook.caughtItems.length >= hook.capacity + (hook.capacityBoost || 0)) break;
        }
      }

      // Collision detection: Hook vs Sunken Archaeological Relics
      if (oceanWorld.entities.relics) {
        for (let i = oceanWorld.entities.relics.length - 1; i >= 0; i--) {
          const relic = oceanWorld.entities.relics[i];
          if (relic.state !== 'IDLE' || relic.y < minSegY || relic.y > maxSegY) continue;

          const dist = distToSegment(relic.x, relic.y, prevX, prevY, hook.x, hook.y);

          if (hook.sonarLevel === 'MagnetSonar' && dist < 85) {
            relic.x += (hook.x - relic.x) * 4.5 * deltaSec;
            relic.y += (hook.y - relic.y) * 4.5 * deltaSec;
          }

          if (dist < hookRadius + relic.radius) {
            const hooked = hook.addCatch(relic, particles);
            if (hooked) {
              soundManager.playTreasure();
              oceanWorld.entities.relics.splice(i, 1);
            }
            if (hook.caughtItems.length >= hook.capacity + (hook.capacityBoost || 0)) break;
          }
        }
      }
    }

    // Collision detection: Hook vs Hazards
    if (gameState === 'DESCENDING' || gameState === 'REELING') {
      oceanWorld.realmEncounters.checkHook(hook, particles);
      const hy = hook.y;
      if (!(hook.hazardCooldown > 0)) {
        for (const haz of oceanWorld.entities.hazards) {
          if (!(haz.shots && haz.shots.length > 0) && Math.abs(haz.y - hy) > (haz.radius || 40) + 120) continue;
          if (haz.intersectsHook(hook.x, hy, hookRadius)) {
            hook.takeHazardHit(haz, particles);
            // Deflect hazard away to prevent rapid repeated hits
            if (!haz.behavior.expedition) haz.y += 45;
            break;
          }
        }
      }

      // Reactive flora: kelp slows reeling, spores can make a hooked fish slip free
      for (const flora of oceanWorld.entities.flora || []) {
        if (Math.abs(flora.y - hy) > 75) continue;
        flora.checkHookInteraction(hook, particles, soundManager);
      }

      // Power-ups and curses
      const powerups = oceanWorld.entities.powerups || [];
      for (let i = powerups.length - 1; i >= 0; i--) {
        const p = powerups[i];
        if (Math.abs(p.y - hy) > hookRadius + (p.radius || 20) + 12) continue;
        const dx = p.x - hook.x, dy = p.y - hy, hitR = hookRadius + p.radius;
        if (dx * dx + dy * dy < hitR * hitR) {
          p.collect(hook, particles, soundManager);
          powerups.splice(i, 1);
        }
      }

      // Magnetic lure power-up pulls nearby fish toward the hook
      if (hook.magnetTimer > 0) {
        if (hook.state === 'DESCENDING') hook.magnetTimer = Math.max(0, hook.magnetTimer - deltaSec);
        for (const fish of oceanWorld.entities.fish) {
          if (fish.state !== 'SWIMMING' || Math.abs(fish.y - hy) > 200) continue;
          const d = Math.hypot(fish.x - hook.x, fish.y - hy);
          if (d < 200) {
            fish.x += (hook.x - fish.x) * 4 * deltaSec;
            fish.y += (hy - fish.y) * 4 * deltaSec;
          }
        }
      }
    }
  } else {
    // Keep hook resting at rod tip on surface with natural sway
    hook.x = oceanWorld.rodTip.x;
    hook.y = oceanWorld.rodTip.y + 6;
    hook.vx = 0;
    hook.vy = 0;
    hook.prevX = hook.x;
    hook.prevY = hook.y;
    hook.tiltAngle = (oceanWorld.boat.angle || 0) * 0.4;
    hook.rodTip = oceanWorld.rodTip;
    hook.updateCaughtItems(dt, screenWidth);
  }

  // Handle pelican delivery or drift items from companions
  if (oceanWorld.pendingBottleMessage) {
    const msg = oceanWorld.pendingBottleMessage;
    oceanWorld.pendingBottleMessage = null;
    if (msg.type === 'pelican_retrieve') {
      const extras = [];
      const hasBounty = Boolean(save.hasActiveBuff?.('companions_bounty'));
      const giftGems = (msg.gems || 0) + (hasBounty && msg.gems ? 1 : 0);
      let totalGold = (msg.value || 0) * (hasBounty ? 2 : 1);
      if (giftGems) {
        save.addGems(giftGems);
        extras.push(`+${giftGems} 💎 Gem${giftGems > 1 ? 's' : ''}`);
      }
      if (msg.crateRank) {
        const crateDef = CRATE_RANKS.find(c => c.rank === msg.crateRank) || CRATE_RANKS[0];
        if (save.addItemToInventory({ ...crateDef, isCrate: true, category: 'crate', crateRank: crateDef.rank, value: 0 })) {
          extras.push(`+${crateDef.name}`);
        } else {
          totalGold += crateDef.rank * 420 * (hasBounty ? 2 : 1);
        }
      }
      if (msg.treasure) {
        const prize = hasBounty ? { ...msg.treasure, value: Math.round((msg.treasure.value || 350) * 2) } : msg.treasure;
        if (save.addItemToInventory(prize)) {
          extras.push(`+${prize.name}`);
        } else {
          totalGold += prize.value || 350;
        }
      }
      save.addCoins(totalGold);
      const rewardLine = [`+$${totalGold.toLocaleString()} gold`, ...extras].join(' · ');
      uiManager.showToast(`🦤 Evan the Bird retrieved ${msg.label || 'a sunken prize'} (${rewardLine})!`);
      soundManager.playCoin();
    }
  }

  // Update particles
  particles.update(dt, oceanWorld.surfaceY);

  // Camera vertical dampening
  const isSurfaceState = (gameState === 'SURFACE_IDLE' || gameState === 'AIMING' || gameState === 'CATCH_SUMMARY' || gameState === 'ENDGAME_SCENE');
  if (isSurfaceState) {
    targetCameraY = 0;
    if (cameraY < 1 && cameraY > -1) cameraY = 0;
  } else if (gameState === 'REELING') {
    // Keep hook smoothly framed lower down on the screen (~76% down) during reel-up to maximize obstacle dodging reaction time
    const verticalOffset = screenHeight * 0.76;
    const hookY = Number.isFinite(hook.y) ? hook.y : 0;
    targetCameraY = Math.max(0, hookY - verticalOffset);
  } else {
    // CASTING or DESCENDING: Keep hook at ~42% down so player can see deeper waters below
    const verticalOffset = screenHeight * 0.42;
    const hookY = Number.isFinite(hook.y) ? hook.y : 0;
    targetCameraY = Math.max(0, hookY - verticalOffset);
  }
  if (!Number.isFinite(targetCameraY)) targetCameraY = 0;
  if (!Number.isFinite(cameraY)) cameraY = 0;
  cameraY += (targetCameraY - cameraY) * 12.0 * deltaSec;
  if (!Number.isFinite(cameraY)) cameraY = 0;

  // HARD SAFETY CLAMP: Keep hook strictly within visible viewport at all times
  // Hook drawY is (hook.y - cameraY). Clamping ensures hook is NEVER pushed off-screen.
  if (!isSurfaceState && Number.isFinite(hook.y) && hook.y > 0) {
    const minHookScreenY = screenHeight * 0.15;
    const maxHookScreenY = screenHeight * 0.88;
    cameraY = Math.max(hook.y - maxHookScreenY, Math.min(hook.y - minHookScreenY, cameraY));
    cameraY = Math.max(0, cameraY);
  }

  // Physics/rendering stay at full speed; DOM counters only need 15 updates/sec.
  hudElapsed += dt;
  if (hudElapsed >= 1000 / 15 || gameState !== lastHudState) {
    refreshSurfaceCursor();
    uiManager.updateHUD(hook, gameState);
    hudElapsed = 0;
    lastHudState = gameState;
  }
};

// Render Logic
const render = () => {
  if (uiManager?.aquariumOpen) return;
  if (uiManager?.introPlaying&&!uiManager.introRevealing) return;
  if (uiManager?.realmCinematicPlaying&&!uiManager.realmCinematicRevealing) return;
  ctx.reset?.();
  ctx.resetTransform();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.save();
  ctx.scale(dpr, dpr);

  // Clear full viewport before applying camera shake so edges never expose un-cleared stripes
  ctx.clearRect(0, 0, screenWidth, screenHeight);

  // Apply screen shake
  const shakeX = Number.isFinite(particles.shakeOffsetX) ? particles.shakeOffsetX : 0;
  const shakeY = Number.isFinite(particles.shakeOffsetY) ? particles.shakeOffsetY : 0;
  ctx.translate(shakeX, shakeY);

  // 1. Sky & Sun
  try {
    oceanWorld.renderSky(ctx, cameraY);
  } catch (e) {
    console.warn('Error in renderSky:', e);
  }

  // 2. 7 Seas Underwater Background
  try {
    oceanWorld.renderUnderwaterBackground(ctx, cameraY, screenHeight);
    oceanWorld.coralReefs?.render(ctx, cameraY, screenHeight);
    oceanWorld.caverns.render(ctx,cameraY,screenHeight);
  } catch (e) {
    console.warn('Error in renderUnderwaterBackground:', e);
  }

  // 3. Animated Water Surface
  try {
    oceanWorld.renderWaterSurface(ctx, cameraY);
    oceanWorld.renderNarrativeWater(ctx, cameraY);
    drawRareTide(ctx,worldCycle,screenWidth,screenHeight,oceanWorld.surfaceY-cameraY);
  } catch (e) {
    console.warn('Error in renderWaterSurface:', e);
  }

  // 4. Hazards (reactive flora drawn first so it sits behind obstacles)
  try {
    oceanWorld.realmEncounters.renderUnderwater(ctx, cameraY, screenHeight);
    (oceanWorld.entities.flora || []).forEach((flora) => {
      if (flora.y - cameraY > -80 && flora.y - cameraY < screenHeight + 80) { ctx.save(); try { flora.render(ctx, cameraY); } finally { ctx.restore(); } }
    });
    (oceanWorld.entities.powerups || []).forEach((p) => {
      if (p.y - cameraY > -40 && p.y - cameraY < screenHeight + 40) { ctx.save(); try { p.render(ctx, cameraY); } finally { ctx.restore(); } }
    });
    oceanWorld.entities.hazards.forEach((hazard) => {
      hazard.renderAttacks(ctx, cameraY, screenHeight);
      if (hazard.y - cameraY > -hazard.radius * 2 - 20 && hazard.y - cameraY < screenHeight + hazard.radius * 2 + 20) {
        hazard.render(ctx, cameraY);
      }
    });
  } catch (e) {
    console.warn('Error in hazards/flora render:', e);
  }

  // 4b. Shipwreck Haunts (Sunken Galleons & Lurking Haunt Creatures)
  try {
    (oceanWorld.entities.shipwrecks || []).forEach((wreck) => {
      wreck.render(ctx, cameraY);
    });
  } catch (e) {
    console.warn('Error in shipwrecks render:', e);
  }

  // 5. Treasures & Prehistoric Fossils
  try {
    oceanWorld.entities.treasures.forEach((treasure) => {
      if (treasure.y - cameraY > -60 && treasure.y - cameraY < screenHeight + 60) {
        ctx.save(); try { treasure.render(ctx, cameraY); } finally { ctx.restore(); }
      }
    });
    if (oceanWorld.entities.relics) {
      oceanWorld.entities.relics.forEach((relic) => {
        if (relic.y - cameraY > -60 && relic.y - cameraY < screenHeight + 60) {
          ctx.save(); try { relic.render(ctx, cameraY); } finally { ctx.restore(); }
        }
      });
    }
  } catch (e) {
    console.warn('Error in treasures/relics render:', e);
  }

  if (oceanHover && save.data.settings.showHoverNames !== false && !uiManager.activeModal && !uiManager.aquariumOpen) {
    const { flora = [], powerups = [], hazards = [], treasures = [], relics = [], fish = [] } = oceanWorld.entities;
    const hoverWorldY = oceanHover.y + cameraY;
    const nearby = [];
    const reef=oceanWorld.coralReefs?.region;
    if(reef){
      for(const stream of reef.currents)if(Math.abs(oceanHover.x-stream.x)<stream.width*.5&&Math.abs(hoverWorldY-stream.y)<stream.height*.5)
        nearby.push({x:oceanHover.x,y:hoverWorldY,name:'Anemone Updraft',radius:12});
      for(const coral of reef.corals)if(Math.abs(hoverWorldY-coral.y)<42){
        coral._hoverName ||= coral.kind.replaceAll('_',' ').replace(/\b\w/g,l=>l.toUpperCase());
        nearby.push({x:coral.x,y:coral.y,radius:coral.size,name:coral._hoverName});
      }
      if(reef.clamSpot)nearby.push({...reef.clamSpot,name:'Giant Pearl Clam',radius:32});
      for(const b of reef.blooms)nearby.push({...b,name:b.spent?'Sun Polyp (pollinated)':'Golden Sun Polyp',radius:23});
      for(const u of reef.urchins)nearby.push({...u,name:'Reef Urchin',radius:19});
    }
    for (const group of [flora, powerups, hazards, treasures, relics, fish, hook.caughtItems]) {
      for (let i = 0; i < group.length; i++) {
        const item = group[i];
        if (item && Math.abs(item.y - hoverWorldY) < 160) nearby.push(item);
      }
    }
    const entity = hoveredEntity(nearby, oceanHover.x, hoverWorldY);
    oceanNameplate.show(entity, { cameraY, width: screenWidth, height: screenHeight });
  } else oceanNameplate.hide();

  // 6. Fish (with dynamic size scaling, shapes, and uncalibrated sonar silhouettes)
  try {
    oceanWorld.entities.fish.forEach((fish) => {
      const extent = fish.isMisleadingMonster && !fish._revealedSmall ? PIP_PROJECTION_EXTENT : fish.scale * 130;
      if (fish.y - cameraY > -extent && fish.y - cameraY < screenHeight + extent) {
        ctx.save();
        try {
          fish.render(ctx, cameraY, hook);
        } catch (fishErr) {
          console.warn('Error rendering fish:', fishErr);
        } finally {
          ctx.restore();
        }
      }
    });
  } catch (e) {
    console.warn('Error in fish render:', e);
  }

  // 7. Abyssal Darkness & Hook Lantern Light Cone
  oceanWorld.optics.drawThermoclines(ctx, oceanWorld, cameraY, screenHeight);
  oceanWorld.realmEncounters.renderAbduction(ctx, cameraY, screenHeight);
  try {
    oceanWorld.renderAbyssalDarkness(ctx, cameraY, screenHeight, hook);
  } catch (e) {
    console.warn('Error in abyssal darkness render:', e);
  }
  oceanWorld.optics.drawCreatures(ctx, oceanWorld, cameraY, screenHeight);

  // 8. Fishing Line, Hook, and Tethered Catches
  try { oceanWorld.realmEncounters.renderHazardOverlay(ctx,cameraY,screenHeight); }
  catch(error){console.warn('Error in realm hazard overlay:',error);}
  try {
    if (!oceanWorld.isAnglerKnitting) {
      hook.renderLine(ctx, oceanWorld.rodTip.x, oceanWorld.rodTip.y, cameraY);
      hook.render(ctx, cameraY);
    }
    hook.caughtItems.forEach((item) => {
      if (item && typeof item.render === 'function') {
        ctx.save();
        try {
          item.render(ctx, cameraY);
        } catch (itemErr) {
          console.warn('Caught item render error:', itemErr);
        } finally {
          ctx.restore();
        }
      }
    });
  } catch (e) {
    console.warn('Error in hook/line render:', e);
  }

  // 9. Boat and Fisherman (supporting left/right cast orientation)
  try {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const isSurface = gameState === 'SURFACE_IDLE' || gameState === 'AIMING' || gameState === 'CATCH_SUMMARY' || (hook && hook.state === 'SURFACE_IDLE');
    oceanWorld.renderBoatAndFisherman(ctx, cameraY, isSurface);
    mysteryCompanion.render(ctx, cameraY, screenWidth, screenHeight);
  } catch (boatErr) {
    console.error('Fatal boat and fisherman render error:', boatErr);
  }

  // 10. Aiming Trajectory Preview Arc (dual-sided)
  if (gameState === 'AIMING') {
    try {
      const rodTier = UPGRADE_DEFINITIONS.fishingRod.tiers[save.getUpgradeLevel('fishingRod')] || UPGRADE_DEFINITIONS.fishingRod.tiers[0];
      oceanWorld.renderAimingTrajectory(
        ctx,
        oceanWorld.rodTip.x,
        oceanWorld.rodTip.y,
        mousePos.x,
        mousePos.y,
        cameraY,
        rodTier
      );
    } catch (e) {
      console.warn('Error in aiming trajectory render:', e);
    }
  }

  // 10b. Zone Atmospheric Shaders (Mangrove fog wisps, Abyssal vignette, Caldera heat haze ripples, and Transition screen wipes)
  if (zoneManager) {
    try {
      zoneManager.renderAtmosphere(ctx, cameraY, screenWidth, screenHeight);
    } catch (e) {
      console.warn('Error in zone atmosphere render:', e);
    }
  }

  // 11. Particles (splashes, bubbles, sparkles, floating text)
  try {
    particles.render(ctx, cameraY);
  } catch (e) {
    console.warn('Error in particles render:', e);
  }

  // 12. Directional Sonar Radar
  if ((hook.sonarLevel === 'Radar' || hook.sonarLevel === 'SonarPulse' || hook.sonarLevel === 'MagnetSonar') &&
      (gameState === 'DESCENDING' || gameState === 'REELING')) {
    try {
      renderSonarRadarPings();
    } catch (e) {
      console.warn('Error in sonar radar pings render:', e);
    }
  }


  ctx.restore();
};

function renderSonarRadarPings() {
  let nearestTarget = null;
  let minDistSq = 850 * 850;
  const viewTop = cameraY;
  const viewBottom = cameraY + screenHeight;

  const checkList = (list, requireHighRarity) => {
    if (!list) return;
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (requireHighRarity && t.rarity !== 'epic' && t.rarity !== 'legendary') continue;
      if (t.y >= viewTop && t.y <= viewBottom) continue;
      const dx = t.x - hook.x;
      const dy = t.y - hook.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < minDistSq) {
        minDistSq = distSq;
        nearestTarget = t;
      }
    }
  };

  checkList(oceanWorld.entities.treasures, false);
  checkList(oceanWorld.entities.relics, false);
  checkList(oceanWorld.entities.fish, true);

  if (nearestTarget) {
    const angle = Math.atan2(nearestTarget.y - hook.y, nearestTarget.x - hook.x);
    const arrowDist = 72;
    const ax = hook.x + Math.cos(angle) * arrowDist;
    const ay = (hook.y - cameraY) + Math.sin(angle) * arrowDist;

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-8, -8);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// Fade out initial loading bar once assets are ready
const loadingScreen = document.getElementById('loading-screen');
requestAnimationFrame(() => {
  setTimeout(() => {
    if (loadingScreen) {
      loadingScreen.style.opacity = '0';
      setTimeout(() => {
        loadingScreen.style.display = 'none';
      }, 450);
    }
  }, 60);
});

// Start game loop
const welcomeScreen = document.getElementById('welcome-popup');
const gameLoop = new GameLoop(update, render, () => (uiManager.activeModal || (welcomeScreen?.style.display !== 'none' && !welcomeScreen?.classList.contains('welcome-overlay-hidden'))) ? 1000 / 15 : 0);
gameLoop.start();

// Global audio gesture unlock: ensure music starts seamlessly on any user interaction or window focus
const unlockAudioOnGesture = () => {
  soundManager.ensureAudio();
  const atWelcome=welcomeScreen?.style.display!=='none'&&!welcomeScreen?.classList.contains('welcome-overlay-hidden')&&!uiManager.introPlaying;
  if(atWelcome)soundManager.setMusicMode('menu');
  else if (!soundManager.currentMusicMode) soundManager.setMusicMode('surface');
  soundManager.unlockActiveMusicOnGesture?.();
};
window.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
window.addEventListener('keydown', unlockAudioOnGesture, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    unlockAudioOnGesture();
    soundManager.syncRecordedMusic?.();
  }
});
window.addEventListener('focus', () => {
  unlockAudioOnGesture();
  soundManager.syncRecordedMusic?.();
});

initializeInstallGame();

function recordVoyageCatch(item) {
  save.recordCatchItem(item);
  if (!item.isAberration || save.data.aberrations?.[item.speciesId] !== 1) return;
  uiManager.showToast('New Aberration discovered: ' + item.name);
  const bloom = document.createElement('div');
  bloom.className = 'rift-discovery';
  document.body.append(bloom);
  setTimeout(() => bloom.remove(), 1800);
}
