import {openHarborNotices} from './HarborNoticeboard.js';
import { applyHudTitleBadge } from './TitleArtwork.js';
import {settingsView,bindSettingsCategories} from './SettingsView.js';
import {showSaleNotice} from './SaleNotice.js';
import {updateDailyHud,animateDailyClaim} from './DailyHud.js';
import {mountAnglerCategories} from './AnglerCategories.js';
import {openCaptainProfile,openWardrobe,openProfileAtelier} from './CaptainProfile.js';
import {renderCrewCompanionCollection,bindCrewCompanionCollection} from './CompanionCollection.js';
import {updateProgressionUI,decorateCustomization,bindProgressionReview,bindProfileMotion} from './ProgressionUI.js';
import {equipmentArtwork,profileMeta} from './ProfileArtwork.js';
import {aquariumLinkTarget} from '../systems/FleetLinks.js';
import { playCrateCelebration, playCrateOpeningBeat, crateSeaTheme, crateMaterialKind, stopCrateCelebration } from './CrateCelebration.js';
import {canUnlockLegacy} from '../../functions/shared/EndgameCatalog.js';
import {playTreasureCosmetic,stopCosmeticPresentation} from './CosmeticPresentation.js';
import {premiumLook} from '../rendering/GemShopArt.js';
import { premiumTitleMeta, captainCosmeticsMarkup, scoreboardCosmeticsMarkup, profilePreviewMarkup, profileSelection } from './PremiumProfile.js';
import {openPasswordRecovery, openGuestUpgrade, openRecoveryEmail} from './CaptainAccountUI.js';
import {playRealmCinematic} from './RealmCinematic.js';
import {playRealmFreedom} from '../rendering/RealmFreedomScene.js';
import { skeletonAssemblySVG, skeletonPieceSVG, FOSSIL_ASSEMBLIES } from './FossilArtwork.js';
import { renderAchievements, bindAchievementActions } from './AchievementPanel.js';
import { bestiaryMeter, DAILY_GIFT_BADGE } from './JournalPresentation.js';
import { SCOREBOARD_LIMIT } from '../data/LeaderboardConfig.js';
import { VoyageObjective } from './VoyageObjective.js';
import { leaveWelcome } from './WelcomeTransition.js';
import { renderDailyCalendar } from './DailyCalendar.js';
import { renderProgressionShop, bindShopBrowse } from './ShopProgression.js';
import { blessingIconSvg } from './ShopBlessingsUI.js';
import { activeShopBlessings, formatBlessingDuration } from '../../functions/shared/ShopBlessings.js';
import { openSanctuary } from './SanctuaryPage.js';
import { playRealmCloudTransition } from './SeaTransition.js';
import { simpleIcon } from './SimpleIcons.js';
import {merchantPrice} from '../data/MerchantPrices.js';
import { playOpeningVoyage } from './OpeningVoyage.js';
import { shouldPlayOpeningVoyage, completeOpeningVoyage, claimCaptainWelcome } from '../systems/OpeningVoyage.js';
import { showCaptainWelcome, prepareCaptainWelcome, dismissCaptainWelcome } from './CaptainWelcome.js';
import { specimenThumbnail } from './SpecimenArtwork.js';
import { trophyArtwork } from './TrophyArtwork.js';
import { openRestorationDesk as openRelicWorkshop } from './RestorationDesk.js';
import { openBottleLetter, renderSeaEchoes } from './BottleLetters.js';
import { renderSunkenFinds, bindSunkenFinds, renderSunkenArchive } from './SunkenPages.js';
import { SUNKEN_PAGES } from '../data/SunkenPages.js';
import { sunkenScrollIcon } from '../rendering/SunkenPageArt.js';
import { REEL_ICON } from './TouchControls.js';
import { getRandomBottleMessage, normalizeBottleMessage } from '../data/DriftMessages.js';
import { getRealmDepthZone as getDepthSubZone } from '../data/RealmDepths.js';
import { crateArtwork, crateRewardGallery, crateDescription } from './CratePresentation.js';
import { chestThumbnail, drawChest } from '../rendering/ChestArtwork.js';
import { displaySpeciesName } from '../systems/CatchTraits.js';
import { getRareTraitMeta } from '../data/RareVisualTraits.js';
import { openCatchCard, specimen } from './CatchCard.js';
import { showCompanionArrivalCard } from './CompanionArrival.js';
import { sortDiveLootByRarity, getLootRarityLabel } from './DiveSummaryHelpers.js';
import { openIslandCasinoModal } from './IslandCasino.js';
import { shareAquarium, visitAquarium, getAquariumReactionSummary } from './AquariumSocial.js';
import { premiumPurchase } from '../systems/PremiumPurchases.js';
import { DAILY_REWARDS, achievementGems } from '../data/GemEconomy.js';
import { Fish } from '../entities/Fish.js';
import { FANTASY_SEAS } from '../entities/SeasData.js';
import { Treasure } from '../entities/Treasure.js';
import { ANGLER_OPTIONS, AQUARIUM_OPTIONS, normalizeCustomization, normalizeBoatColors, BOAT_PART_PALETTES, drawAngler, drawAquariumDecor, BOAT_TRINKETS, BOAT_SKIN_OPTIONS, EXOTIC_BOAT_HULLS, drawBoatTrinket, MERCHANT_EXCLUSIVE_HATS, ROD_SKINS, drawFishingRod, PLAYER_TITLES } from '../data/CustomizationData.js';
import { ALL_CAVERN_CREATURES, CAVERN_STYLES_BY_REALM, CAVE_JOURNAL_PAGES, CAVE_JOURNAL_PERK, CAVE_MASTERY_REWARDS } from '../../functions/shared/CavernCatalog.js';
import { normalizeCavernState } from '../../functions/shared/CavernModel.js';
import { CORAL_REEF_CREATURES } from '../../functions/shared/CoralReefModel.js';
import { getMerchantShipTheme, purchaseMerchantOffer } from '../systems/TravelingMerchant.js';
import { ShipsCat, PerchingPelican, BackgroundDolphin, BoatShark } from '../entities/BoatCompanions.js';
import { getCurrentDerby, getLocalDerbyStandings } from '../systems/WeeklyDerby.js';
import { DERBY_PLACEMENT_TIERS, DERBY_BADGES, derbyBadgeSvg, getWeeklyDerbyPodiumPreview } from '../../functions/shared/WeeklyDerbyRewards.js';
import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';
import { ACHIEVEMENTS } from '../data/AchievementsData.js';
import { FISH_SPECIES, TIME_EVENT_SPECIES, DEPTH_ZONES, RARITY_CONFIG, getSpeciesIcon } from '../data/FishData.js';
import { LEGENDARY_SPECIES } from '../data/legendaries.js';
import { isIllusionFish } from '../data/SpecimenCatalog.js';
import { PET_SKINS } from '../data/PetSkins.js';
import { crewPortrait } from './CrewArtwork.js';
import { MYTHICAL_RARE_CREATURES } from '../data/RareCreaturesData.js';
import { TREASURE_ITEMS } from '../data/TreasureData.js';
import { FOSSIL_COLLECTIONS } from '../data/Fossils.js';
import { RELIC_TYPES } from '../data/RelicsData.js';
import { PET_DEFINITIONS } from '../data/PetsData.js';
import { CRATE_RANKS, CRATE_GEM_PRICES, rollCrateLoot, getCrateDropPreview } from '../data/CrateData.js';
import { soundManager } from '../audio/SoundManager.js';
import { worldCycle } from '../systems/WorldCycle.js';
import { ZONE_ALMANAC_DATA, getZoneProgress, claimZonePerk } from '../data/almanac.config.js';
import { ABERRATIONS_CATALOG } from '../data/aberrations.config.js';
import { accountManager } from '../systems/AccountManager.js';
import { leaderboardManager } from '../systems/LeaderboardManager.js';
import { SHOP_ART, REALM_ART, RADIO_ART, JOURNAL_TAB_ART, CREW_ART, FOSSIL_ART, MISC_ART, SETTINGS_ART, INV_FILTER_ART, getTreasureArt, BOAT_UI_ART, TRINKET_ART, HULL_ART, getCrateLootArt, NPC_PORTRAITS, QUEST_ART } from './CustomVectorArt.js';
import { drawTreasureArtwork, treasureSvg } from '../rendering/TreasureArtwork.js';
import { drawRelicArtifact, relicThumbnail } from '../rendering/RelicArtwork.js';
import { getFirstCatchLore } from '../data/RareCatchLore.js';
import { TRAP_LOOT_TABLE } from '../systems/TrapSystem.js';
import { isDocumentFullscreen, setDocumentFullscreen } from './FullscreenController.js';
import { drawVesselHull, drawVesselForeground, getVesselLayout, VESSEL_NAMES } from '../rendering/VesselRenderer.js';
import { renderAquariumFamiliarCaptain } from '../systems/EasterEggs.js';


const LEVEL_UP_TIPS = {
  1: { id: 'tip_lv1_customize', icon: '⛵', title: 'Customize Your Look & Ship', text: 'Visit Settings to paint your boat, customize your angler, or swap ship hulls & deck trinkets.' },
  2: { id: 'tip_lv2_music', icon: '🎵', title: 'Change Ocean Music', text: 'Click the Music / Radio button on your top HUD bar anytime to switch surface and deep-sea tracks.' },
  3: { id: 'tip_lv3_merchant', icon: '🧭', title: 'Watch for the Traveling Merchant', text: 'On rare occasions a Traveling Merchant anchors nearby with exclusive angler hats, special boat hulls, trinkets, finishes & rare fish!' },
  5: { id: 'tip_lv5_map', icon: '🗺️', title: 'Explore Realms & Hotspots', text: 'Use your Map & Depth Chart to unlock new fantasy seas—and cast into sparkling Survey Marks for rare bite boosts.' },
  7: { id: 'tip_lv7_almanac', icon: '🏺', title: 'Almanac Clues & Relics', text: 'Check your Logbook for weather/time-of-day catch hints and restore sunken relics for extra rewards!' },
  9: { id: 'tip_lv9_aquarium', icon: '🐠', title: 'Personal Aquarium', text: 'Unlock your Personal Aquarium in the Tackle Shop to showcase trophy catches and earn passive visitor tips.' },
  10: { id: 'tip_lv10_emporium', icon: '\u2726', title: 'Starlight Emporium unlocked', text: 'Visit the gem counter to explore companion bundles, cosmetics and mystery crates.' },
  12: { id: 'tip_lv12_gambler', icon: '🎲', title: 'The Drifting Casino', text: 'Watch the shores of every realm for the Drifting Casino. Its roulette and blackjack tables stay for ten minutes.' },
};

const escapeScoreboardText = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const HUD_ICONS = {
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/></svg>',
  trap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h16l-2 12H6L4 8Zm2 0 2-5h8l2 5M8 12v4m4-4v4m4-4v4M12 3v-1"/></svg>',
  quests: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12a2 2 0 0 1 2 2v16l-4-2-4 2-4-2-4 2V5a2 2 0 0 1 2-2Zm2 5h8m-8 4h8m-8 4h5"/></svg>',
  inventory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l1 13H4L5 8Zm3 0V6a4 4 0 0 1 8 0v2m-4 4v4m-2-2 2 2 2-2"/></svg>',
  shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 9H6m4 12h.01M18 21h.01"/></svg>',
  journal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 1 4 17.5zm0 0v13M8 6h8m-8 4h8m-8 4h6"/></svg>',
  aquarium: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12c3-5 10-7 15-3l3-3v12l-3-3c-5 4-12 2-15-3Zm5-1h.01m2 5 2-2m-8-3-2-2m16 3h1"/></svg>',
  radio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h14v11H5z"/><path d="M8 9 15 4"/><path d="M15 4.2 16.4 2.4"/><circle cx="9" cy="14.5" r="2.1"/><path d="M13.5 13.2c1.2.7 1.2 2.4 0 3.1M15.4 12c2 .9 2 4.1 0 5"/><path d="M7 20v1.2M17 20v1.2"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.6 1.3c-.9 1.1-2.2 1.4-2.2 3.2m0 3h.01"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6l-5 4H4Zm12-1a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></svg>',
  muted: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6l-5 4H4Zm12-1 5 6m0-6-5 6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};
const hudIcon = name => `<span class="hud-icon" aria-hidden="true">${HUD_ICONS[name]}</span>`;
const compactHudNumber = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const formatHudNumber = value => value >= 100000 ? compactHudNumber.format(value) : value.toLocaleString('en-US');
const cleanHudLabel = label => String(label).replace(/^[^\p{L}\p{N}]+/u, '');
const timeArtwork = { DAWN: 'dawn', DAY: 'sun', DUSK: 'sunset', NIGHT: 'moon' };
const weatherArtwork = {
  CLEAR: 'clear',
  FOG: 'fog',
  RAIN: 'rain',
  biolume_bloom: 'biolume_bloom',
  ashfall: 'ashfall',
  starfall: 'starfall',
  godless_water:'godless_water',brass_hour:'brass_hour',
  dead_calm: 'dead_calm',
  heat_haze: 'heat_haze',
};
const fishingHints = {
  SURFACE_IDLE: 'Click or tap the water to aim and cast your line.',
  DESCENDING: 'Move the mouse or drag to steer. Click again, press Space, or use Reel Up to return.',
  REELING: 'Steer around hazards while bringing your catches to the boat.',
};

export class UIManager {
  constructor(saveSystem, onCastTrigger, onStartDive, trapSystem = null, questSystem = null) {
    this.saveSystem = saveSystem;
    if (this.saveSystem && !this.saveSystem.onPetUnlocked) {
      this.saveSystem.onPetUnlocked = (petId) => this.showCompanionArrival(petId);
    }
    this.onCastTrigger = onCastTrigger;
    this.onStartDive = onStartDive;
    this.trapSystem = trapSystem;
    this.questSystem = questSystem;
    this.minimapUI = null;

    this.activeModal = null;
    this.introPlaying = false;
    this.introRevealing = false;
    this._activeModalCleanup = null;
    this._lastHudSlowCheck = 0;
    this._lastHudGameState = null;
    this._lastDailyAvailable = null;
    this._lastQuestReady = null;
    this._lastBuffsHtml = null;
    this.toastTimer = null;
    this.endgameScene = null;

    this.createDomElements();
    this.voyageObjective = new VoyageObjective(this);
    this.bindEvents();
    this.saveSystem.onProgressionChange=()=>updateProgressionUI(this);
    updateProgressionUI(this);
    this.initWelcomePopup();

    this.saveSystem.onAchievementUnlocked = (achievement) => {
      this.updateTrophyClaimIndicator();
      this.showAchievementPopup(achievement);
      if (!achievement.id.startsWith('echoes_')) soundManager.playUpgrade();
    };

    this.saveSystem.onLevelUp = (newLevel) => {
      this.showToast(`⭐ LEVEL UP! You reached Angler Level ${newLevel}! (+$${Math.min(750, newLevel * 100)})`);
      soundManager.playUpgrade();
      const tip = LEVEL_UP_TIPS[newLevel];
      if (tip) {
        const shown = this.saveSystem.data.shownLevelTips ||= [];
        if (!shown.includes(tip.id)) {
          shown.push(tip.id);
          this.saveSystem.save();
          this.showLevelTutorialTip(tip);
        }
      }
    };

    this.syncMuteButton();
  }

  showLevelTutorialTip(tip) {
    if (typeof document === 'undefined' || !tip) return;
    let banner = document.getElementById('level-tip-banner');
    if (banner) banner.remove();
    banner = document.createElement('div');
    banner.id = 'level-tip-banner';
    banner.className = 'level-tip-banner';
    banner.dataset.tip = tip.id;
    banner.setAttribute('role', 'status');
    banner.innerHTML = `
      <span class="level-tip-icon">${tip.icon || '💡'}</span>
      <div class="level-tip-copy">
        <strong>${escapeScoreboardText(tip.title)}</strong>
        <p>${escapeScoreboardText(tip.text)}</p>
      </div>
      <button type="button" class="level-tip-close" aria-label="Dismiss tip">&times;</button>
    `;
    document.body.appendChild(banner);
    if (this._levelTipTimer) clearTimeout(this._levelTipTimer);
    const dismiss = () => banner.remove();
    banner.querySelector('.level-tip-close')?.addEventListener('click', dismiss);
    this._levelTipTimer = setTimeout(dismiss, 9500);
  }

  syncMuteButton() {
    const muteBtn = document.getElementById('btn-mute');
    if (!muteBtn) return;
    const isMuted = Boolean(this.saveSystem?.data?.settings?.isMuted ?? soundManager.isMuted);
    soundManager.setMuted(isMuted);
    muteBtn.innerHTML = `${hudIcon(isMuted ? 'muted' : 'sound')} <span class="btn-label mobile-only-label">${isMuted ? 'Unmute' : 'Sound'}</span>`;
    muteBtn.title = isMuted ? 'Unmute Sound' : 'Mute Sound';
  }

  setChatManager(manager) {
    this.chatManager = manager;
    const readFleetMinimized = () => {
      try {
        const stored = globalThis.localStorage?.getItem?.('sl_fleet_radio_minimized');
        if (stored === '1' || stored === '0') return stored === '1';
      } catch {}
      return Boolean(this.saveSystem?.data?.settings?.fleetRadioMinimized);
    };
    const writeFleetMinimized = (minimized) => {
      const flag = Boolean(minimized);
      try { globalThis.localStorage?.setItem?.('sl_fleet_radio_minimized', flag ? '1' : '0'); } catch {}
      if (this.saveSystem?.data?.settings) {
        this.saveSystem.data.settings.fleetRadioMinimized = flag;
      }
    };
    const panel = document.createElement('section');
    panel.id = 'fleet-radio';
    panel.hidden = true;
    panel.innerHTML = `<div class="fleet-header"><strong>Fleet Radio</strong><button type="button" id="fleet-toggle" aria-label="Minimize Fleet Radio" aria-expanded="true" aria-controls="fleet-content" title="Minimize Fleet Radio">&minus;</button></div>
      <div id="fleet-content"><small>Live messages from captains across the seas</small>
      <div id="fleet-messages" aria-live="polite"></div>
      <form id="fleet-form"><input id="fleet-input" maxlength="180" aria-label="Fleet message" placeholder="Message players..."><button type="submit">Send</button></form></div>`;
    document.body.appendChild(panel);
    const toggle = panel.querySelector('#fleet-toggle');
    const content = panel.querySelector('#fleet-content');
    const applyFleetMinimized = (minimized) => {
      panel.classList.toggle('fleet-minimized', minimized);
      if (content) content.hidden = minimized;
      if (toggle) {
        toggle.innerHTML = minimized ? HUD_ICONS.radio : '&minus;';
        toggle.setAttribute('aria-expanded', String(!minimized));
        toggle.setAttribute('aria-label', minimized ? 'Open Fleet Radio' : 'Minimize Fleet Radio');
        toggle.title = minimized ? 'Open Fleet Radio' : 'Minimize Fleet Radio';
      }
    };
    this._applyFleetMinimized = applyFleetMinimized;
    this._readFleetMinimized = readFleetMinimized;
    applyFleetMinimized(readFleetMinimized());
    toggle.addEventListener('click', () => {
      const minimized = !panel.classList.contains('fleet-minimized');
      applyFleetMinimized(minimized);
      writeFleetMinimized(minimized);
      positionFleet();
      if (!minimized) {
        if (!matchMedia('(pointer: coarse)').matches) panel.querySelector('input').focus({preventScroll:true});
        list.scrollTop = list.scrollHeight;
      }
    });
    const hud = document.getElementById('game-hud');
    const positionFleet = () => {
      const muteRect = document.getElementById('btn-mute')?.getBoundingClientRect();
      const hudRect = hud?.getBoundingClientRect();
      const anchor = [muteRect, document.getElementById('btn-mobile-menu-toggle')?.getBoundingClientRect(), document.getElementById('hud-level')?.getBoundingClientRect()].find(r => r?.width && r?.height);
      const viewport = window.visualViewport, topEdge = viewport?.offsetTop || 0, bottomEdge = topEdge + (viewport?.height || innerHeight);
      const fallback = matchMedia('(pointer: coarse)').matches ? 44 : 34;
      const muteVisible = !!(muteRect?.width && muteRect?.height);
      const iconW = Math.round(muteVisible ? muteRect.width : (anchor?.width && anchor?.height ? anchor.width : fallback));
      const iconH = Math.round(muteVisible ? muteRect.height : (anchor?.width && anchor?.height ? anchor.height : fallback));
      panel.style.setProperty('--fleet-icon-w', `${iconW}px`);
      panel.style.setProperty('--fleet-icon-h', `${iconH}px`);
      const anchorBottom = muteVisible ? muteRect.bottom : (hudRect?.bottom || anchor?.bottom || 48);
      const top = Math.max(topEdge + 8, Math.min(anchorBottom + 6, bottomEdge - 100));
      panel.style.top = `${top}px`;
      const minimized = panel.classList.contains('fleet-minimized');
      const panelWidth = minimized ? iconW : Math.min(280, innerWidth - 24);
      const rightFromAnchor = anchor ? (innerWidth - anchor.right) : 12;
      panel.style.right = `${Math.max(8, Math.min(innerWidth - panelWidth - 8, rightFromAnchor))}px`;
      panel.style.maxHeight = `${Math.max(80, bottomEdge - top - 8)}px`;
    };
    this.positionFleet=positionFleet;
    this.fleetHudObserver = new ResizeObserver(positionFleet);
    this.fleetHudObserver.observe(hud);
    for(const id of ['btn-mute','btn-mobile-menu-toggle']){const node=document.getElementById(id);if(node)this.fleetHudObserver.observe(node);}
    window.addEventListener('resize',positionFleet);
    window.visualViewport?.addEventListener('resize',positionFleet);
    window.visualViewport?.addEventListener('scroll',positionFleet);
    positionFleet();
    const list = panel.querySelector('#fleet-messages');
    manager.onMessagesChanged = messages => {
      list.replaceChildren(...messages.map(msg => {
        const row = document.createElement('p');
        const trustedEvent = msg.kind === 'event' && msg.senderId === 'server';
        const isGlobalAnnouncement = trustedEvent && msg.sender === '[Global]';
        const isFleetAnnouncement = trustedEvent && !isGlobalAnnouncement;
        const isAnnouncement = isFleetAnnouncement || isGlobalAnnouncement;

        if (isFleetAnnouncement) row.className = 'chat-announcement chat-announcement-fleet';
        else if (isGlobalAnnouncement) row.className = 'chat-announcement chat-announcement-global';

        const profile = document.createElement('button');
        profile.className = isAnnouncement ? 'chat-profile chat-system-badge' : 'chat-profile';
        profile.textContent = isAnnouncement ? msg.sender : (msg.isSelf ? 'You' : msg.sender);
        profile.disabled = isAnnouncement || !msg.senderId || msg.senderId === 'server';
        profile.title = isAnnouncement ? 'Fleet System Broadcast' : "Visit this captain's aquarium";
        if (!isAnnouncement) {
          profile.onclick = () => visitAquarium(this, msg.sender, msg.senderId);
        }
        const separator = isAnnouncement ? ' ' : ': ';
        row.append(profile, document.createTextNode(`${separator}${msg.text}`));
        const aquarium = aquariumLinkTarget(msg.text);
        if (aquarium) {
          const visit = document.createElement('button'); visit.className = 'btn btn-secondary btn-sm'; visit.textContent = 'Visit Aquarium';
          visit.onclick = () => visitAquarium(this, aquarium); row.appendChild(visit);
        }
        return row;
      }));
      list.scrollTop = list.scrollHeight;
    };
    panel.addEventListener('keydown', event => {
      if (this.activeModal && ['Escape', 'Tab'].includes(event.key)) return;
      event.stopPropagation();
    });
    panel.querySelector('form').addEventListener('submit', async event => {
      event.preventDefault();
      const input = panel.querySelector('input');
      const button = panel.querySelector('button[type=submit]');
      if (button.disabled || !input.value.trim()) return;
      const text = input.value;
      button.disabled = true;
      const sent = await manager.sendMessage(text);
      button.disabled = false;
      if (sent && (input.value === text || sent.secret)) input.value = '';
      if (sent && typeof sent === 'object' && sent.secret) {
        if (sent.message) {
          if (sent.success) soundManager.playDivineChime?.();
          this.showToast(sent.message);
          return;
        }
        if (sent.command === 'gold1' || sent.type === 'gold') {
          (soundManager.playTreasure || soundManager.playCoin)?.call(soundManager);
          this.showToast('🪙 Secret code activated: +$1,000,000 Gold added to your account!');
        } else {
          soundManager.playDivineChime?.();
          this.showToast('💎 Secret code activated: +1,000 Gems added to your account!');
        }
        return;
      }
      if (!sent) this.showToast('Message not sent. Reconnect or wait two seconds before trying again.');
    });
  }

  setMinimapUI(minimapUI) {
    this.minimapUI = minimapUI;
  }

  setTrapSystem(trapSys) {
    this.trapSystem = trapSys;
  }

  setQuestSystem(questSys) {
    this.questSystem = questSys;
  }

  setZoneManager(zoneMgr) {
    this.zoneManager = zoneMgr;
  }

  announceZoneEntry(zone) {
    const banner = document.getElementById('zone-entry-banner');
    if (!banner || !zone) return;
    const iconEl = document.getElementById('zone-banner-icon');
    const titleEl = document.getElementById('zone-banner-title');
    const descEl = document.getElementById('zone-banner-desc');
    if (iconEl) iconEl.textContent = zone.icon || '🗺️';
    if (titleEl) titleEl.textContent = zone.name;
    if (descEl) descEl.textContent = `${zone.subtitle} • ${zone.mechanic?.badge || ''}`;

    banner.classList.remove('zone-banner-hidden');
    banner.classList.add('zone-banner-visible');

    soundManager.playUpgrade();
    setTimeout(() => {
      banner.classList.remove('zone-banner-visible');
      banner.classList.add('zone-banner-hidden');
    }, 4500);
  }

  playCloudTransition(onMidpoint, onComplete) {
    return playRealmCloudTransition(this.saveSystem.data.currentSea || 1, onMidpoint, onComplete,premiumLook(this.saveSystem,'transition'));
  }

  createDomElements() {
    const hud = document.createElement('div');
    hud.id = 'game-hud';
    hud.innerHTML = `
      <div class="hud-left">
        <div class="level-display" id="hud-level" role="button" tabindex="0" title="Your profile" aria-label="Open your captain profile">
          <span class="level-badge" id="level-badge-num">Lv. 0</span>
          <div class="xp-container">
            <div class="xp-bar-track">
              <div class="xp-bar-fill" id="hud-xp-fill"></div>
            </div>
            <span class="xp-text" id="hud-xp-text">0 / 120 XP</span>
          </div>
        </div>

        <div class="hud-wallet">
        <div class="coin-display" id="hud-coins" role="button" tabindex="0" title="Enter Starlight Emporium" aria-label="Enter Starlight Emporium">
          <span class="coin-icon">${simpleIcon('coin')}</span>
          <span id="coin-amount">$0</span>
        </div>

        <button class="gem-display" id="hud-gems" type="button" title="Enter Starlight Emporium" aria-label="Enter Starlight Emporium with your gems">${simpleIcon('gem')} <span id="gem-amount">0</span><span class="gem-sparkle-sheen" aria-hidden="true"></span><span class="gem-sparkle-glints" aria-hidden="true"><i class="gem-glint g1"></i><i class="gem-glint g2"></i><i class="gem-glint g3"></i></span></button>
        <div class="capacity-display" id="hud-capacity">
          <span class="basket-icon">${simpleIcon('bucket')}</span>
          <span id="capacity-amount">0 / 3</span>
        </div>
        <div class="weather-type-display" id="hud-weather-badge" title="Clear Waters: Crisp visibility under open skies." data-hud-tip="Clear Waters — Crisp visibility; sunlit & clear-night rare species bite cleanly." tabindex="0">
          <span class="weather-badge-icon" id="hud-weather-badge-icon">${simpleIcon('sun')}</span>
          <span class="weather-badge-type" id="hud-weather-badge-type">Clear</span>
        </div>
        </div>

        <div class="weather-display" id="hud-weather">
          <span class="weather-time" id="hud-time-text" tabindex="0" title="Dawn Twilight — Awakens dawn-exclusive reef swimmers." data-hud-tip="Dawn Twilight — Awakens dawn-exclusive reef swimmers.">${simpleIcon('dawn')} Dawn</span>
        </div>

        <div class="shield-display" id="hud-shields" style="display: none;">
          <span class="shield-icon">${simpleIcon('shield')}</span>
          <span id="shield-amount">0</span>
        </div>

      </div>

      <div class="hud-secondary">
      <div class="hud-status-row">
      <div class="hud-buffs-container" id="hud-buffs" role="region" aria-label="Active effects" tabindex="0"></div>

      <div class="hud-center">
        <div class="depth-meter-container" id="hud-depth-container" style="display: none;">
          <div class="depth-number" id="hud-depth">0.0m</div>
          <div class="zone-badge" id="hud-zone">Sunken Shallows</div>
          <div class="depth-bar-track">
            <div class="depth-bar-fill" id="hud-depth-fill"></div>
          </div>
          <button type="button" class="btn-reel-dive" id="btn-manual-reel-up" style="display: none;" title="Reel up (Space or click the water again)">${REEL_ICON}<span>Reel Up</span></button>
        </div>

        <!-- Line Tension Meter during Reeling -->
        <div class="heat-meter-container" id="hud-heat-container" style="display: none;">
          <div class="heat-header-row">
            <span class="heat-title-txt">🌋 LINE HEAT</span>
            <span class="heat-val-txt" id="hud-heat-percent">0%</span>
          </div>
          <div class="heat-bar-track">
            <div class="heat-bar-fill" id="hud-heat-fill"></div>
          </div>
        </div>
      </div>

      </div>
      <div id="world-event-banner" hidden role="status"></div>
      <div id="hud-hint" hidden></div>
      </div>

      <div class="hud-right" id="hud-right">
        <button type="button" class="icon-btn mobile-menu-toggle-btn" id="btn-mobile-menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="hud-right-dropdown" title="Open Menu">
          ${hudIcon('menu')} <span class="mobile-menu-toggle-label">Menu</span> <span class="mobile-menu-chevron" aria-hidden="true">▾</span>
        </button>
        <div class="hud-right-dropdown" id="hud-right-dropdown">
          <button class="icon-btn" id="btn-minimap" title="Charted Waters Map & World Navigation">${hudIcon('map')} <span class="btn-label">Map</span></button>
          <button class="icon-btn trap-hud-btn" id="btn-traps-hud" title="Harvest Idle Seabed Traps" style="display: none;">
            ${hudIcon('trap')} <span class="btn-label">Traps</span> <span class="trap-badge-num" id="hud-trap-badge" style="display: none;">0</span>
          </button>
          <button class="icon-btn" id="btn-quests" title="Harbor Noticeboard Quests">
            ${hudIcon('quests')} <span class="btn-label">Quests</span>
          </button>
          <button class="icon-btn" id="btn-inventory" title="Inventory">
            ${hudIcon('inventory')} <span class="btn-label">Inventory</span> <span class="inv-badge-num" id="hud-inv-badge" style="font-size: 0.72rem; color: #38bdf8; font-weight: 700;"></span>
          </button>
          <button class="icon-btn" id="btn-shop" title="Shop">${hudIcon('shop')} <span class="btn-label">Shop</span></button>
          <button class="icon-btn" id="btn-journal" title="Open Field Journal or Trophy Room">${hudIcon('journal')} <span class="btn-label">Journal</span></button>
          <button class="icon-btn aquarium-hud-btn" id="btn-aquarium-hud" title="Personal Marine Aquarium" style="display: none;">${hudIcon('aquarium')} <span class="btn-label">Aquarium</span></button>
          <button class="icon-btn" id="btn-radio-hud" title="Coastal Radio Receiver" aria-label="Coastal Radio Receiver">${hudIcon('radio')} <span class="btn-label">Radio</span></button>
          <button class="icon-btn" id="btn-settings" title="Settings">${hudIcon('settings')} <span class="btn-label mobile-only-label">Settings</span></button>
          <button class="icon-btn" id="btn-tutorial" title="How to Play">${hudIcon('help')} <span class="btn-label mobile-only-label">How to Play</span></button>
          <button class="icon-btn" id="btn-mute" title="${(this.saveSystem?.data?.settings?.isMuted ?? soundManager.isMuted) ? 'Unmute Sound' : 'Mute Sound'}">${hudIcon((this.saveSystem?.data?.settings?.isMuted ?? soundManager.isMuted) ? 'muted' : 'sound')} <span class="btn-label mobile-only-label">${(this.saveSystem?.data?.settings?.isMuted ?? soundManager.isMuted) ? 'Unmute' : 'Sound'}</span></button>
        </div>
      </div>
    `;
    document.body.appendChild(hud);

    // Stylish Zone Entry Announcement Banner
    const zoneBanner = document.createElement('div');
    zoneBanner.id = 'zone-entry-banner';
    zoneBanner.className = 'zone-entry-banner zone-banner-hidden';
    zoneBanner.innerHTML = `
      <div class="zone-banner-icon" id="zone-banner-icon">🏖️</div>
      <div class="zone-banner-info">
        <div class="zone-banner-sub" id="zone-banner-sub">NOW ENTERING</div>
        <div class="zone-banner-title" id="zone-banner-title">Sunken Shallows</div>
        <div class="zone-banner-desc" id="zone-banner-desc">Sandy Turquoise Coastal Reef • Calm Waters</div>
      </div>
    `;
    document.body.appendChild(zoneBanner);

    const toast = document.createElement('div');
    toast.id = 'toast-notification';
    toast.className = 'toast-hidden';
    const notices = document.createElement('aside');
    notices.id = 'game-notices';
    notices.setAttribute('aria-live', 'polite');
    notices.setAttribute('aria-label', 'Game notifications');
    notices.appendChild(toast);
    document.body.appendChild(notices);

    const modalOverlay = document.createElement('div');
    modalOverlay.id = 'modal-overlay';
    modalOverlay.className = 'modal-overlay-hidden';
    modalOverlay.innerHTML = `
      <div class="modal-card" id="modal-container" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
        <div class="modal-header">
          <h2 id="modal-title">Title</h2>
          <button type="button" class="modal-close-btn" id="modal-close" aria-label="Close modal">&times;</button>
        </div>
        <div class="modal-body" id="modal-content"></div>
      </div>
    `;
    document.body.appendChild(modalOverlay);

    const hudTooltip = document.createElement('div');
    hudTooltip.id = 'hud-tooltip';
    hudTooltip.className = 'hud-tooltip';
    hudTooltip.setAttribute('role', 'tooltip');
    hudTooltip.hidden = true;
    document.body.appendChild(hudTooltip);
    this._bindHudTooltips();
  }

  _bindHudTooltips() {
    const hud = document.getElementById('game-hud');
    const tipEl = document.getElementById('hud-tooltip');
    if (!hud || !tipEl || hud.dataset?.tipBound || this._hudTooltipsBound) return;
    this._hudTooltipsBound = true;
    if (hud.dataset) hud.dataset.tipBound = 'true';

    let activeAnchor = null;
    const positionTip = (anchor) => {
      if (!anchor?.getAttribute) return;
      const msg = anchor.getAttribute('data-hud-tip');
      if (!msg) return;
      tipEl.textContent = msg;
      tipEl.hidden = false;
      const rect = anchor.getBoundingClientRect?.() || { left: 16, width: 100, top: 16, bottom: 48 };
      const tipW = Math.min(280, tipEl.offsetWidth || 220);
      const tipH = tipEl.offsetHeight || 44;
      const vw = (typeof window !== 'undefined' && window.innerWidth) || 1280;
      const vh = (typeof window !== 'undefined' && window.innerHeight) || 720;
      const left = Math.max(8, Math.min(vw - tipW - 8, rect.left + rect.width * 0.5 - tipW * 0.5));
      const top = rect.bottom + tipH + 12 <= vh ? rect.bottom + 8 : Math.max(8, rect.top - tipH - 8);
      if (tipEl.style) {
        tipEl.style.left = `${Math.round(left)}px`;
        tipEl.style.top = `${Math.round(top)}px`;
      }
    };
    const hideTip = () => {
      activeAnchor = null;
      tipEl.hidden = true;
    };

    hud.addEventListener?.('pointerover', (e) => {
      const target = e.target?.closest?.('[data-hud-tip]');
      if (!target) return;
      activeAnchor = target;
      positionTip(target);
    });
    hud.addEventListener?.('pointerout', (e) => {
      if (!activeAnchor) return;
      if (e.relatedTarget && activeAnchor.contains?.(e.relatedTarget)) return;
      const next = e.relatedTarget?.closest?.('[data-hud-tip]');
      if (next) {
        activeAnchor = next;
        positionTip(next);
      } else {
        hideTip();
      }
    });
    hud.addEventListener?.('focusin', (e) => {
      const target = e.target?.closest?.('[data-hud-tip]');
      if (target) {
        activeAnchor = target;
        positionTip(target);
      }
    });
    hud.addEventListener?.('focusout', () => hideTip());
    hud.addEventListener?.('click', (e) => {
      const target = e.target?.closest?.('[data-hud-tip]');
      if (!target || target.tagName === 'BUTTON') return;
      if (activeAnchor === target && !tipEl.hidden) hideTip();
      else {
        activeAnchor = target;
        positionTip(target);
      }
    });
    document.addEventListener?.('pointerdown', (e) => {
      if (activeAnchor && !hud.contains?.(e.target)) hideTip();
    });
  }

  initWelcomePopup() {
    const welcomePopup = document.getElementById('welcome-popup');
    if (!welcomePopup) return;

    const lvlEl = document.getElementById('welcome-level');
    const coinsEl = document.getElementById('welcome-coins');
    const speciesEl = document.getElementById('welcome-species');

    const updatePreviewStats = (usernameOrGuest) => {
      if (usernameOrGuest === '__new_account__') {
        if (lvlEl) lvlEl.textContent = 'Lv. 0';
        if (coinsEl) coinsEl.textContent = '$0';
        if (speciesEl) speciesEl.textContent = `0 / ${FISH_SPECIES.length + LEGENDARY_SPECIES.length}`;
        return;
      }
      if (usernameOrGuest === '__not_found__') {
        if (lvlEl) lvlEl.textContent = 'Lv. —';
        if (coinsEl) coinsEl.textContent = '$—';
        if (speciesEl) speciesEl.textContent = `— / ${FISH_SPECIES.length + LEGENDARY_SPECIES.length}`;
        return;
      }
      const data = this.saveSystem.getSaveDataForUser(usernameOrGuest);
      if (lvlEl) lvlEl.textContent = `Lv. ${data.level ?? 0}`;
      if (coinsEl) coinsEl.textContent = `$${(data.coins || 0).toLocaleString()}`;
      if (speciesEl) speciesEl.textContent = `${data.speciesCount || 0} / ${FISH_SPECIES.length + LEGENDARY_SPECIES.length}`;
    };

    const loggedInView = document.getElementById('auth-logged-in-view');
    const formView = document.getElementById('auth-form-view');
    const currentUsernameEl = document.getElementById('auth-current-username');

    const tabLogin = document.getElementById('tab-auth-login');
    const tabRegister = document.getElementById('tab-auth-register');

    const panelLogin = document.getElementById('panel-auth-login');
    const panelRegister = document.getElementById('panel-auth-register');

    const btnGuestStart = document.getElementById('btn-guest-start');
    const btnAuthPlayGuest = document.getElementById('btn-auth-play-guest');
    const btnAuthSwitch = document.getElementById('btn-auth-switch-account');

    const loginForm = document.getElementById('form-auth-login');
    const loginUser = document.getElementById('auth-login-user');
    const loginPass = document.getElementById('auth-login-pass');
    const loginFeedback = document.getElementById('auth-login-feedback');

    document.getElementById('btn-forgot-password')?.addEventListener('click', () => openPasswordRecovery(this, loginUser?.value));
    const regForm = document.getElementById('form-auth-register');
    const regUser = document.getElementById('auth-reg-user');
    const regPass = document.getElementById('auth-reg-pass');
    const regFeedback = document.getElementById('auth-reg-feedback');

    const launchGame = async (entry = {}) => {
      if (this._launchingGame) return;
      this._launchingGame = true;
      const opening = shouldPlayOpeningVoyage(this.saveSystem.data, entry);
      const originalMuted = !!this.saveSystem.data.settings.isMuted;
      // Persist departure before playback. An interrupted introduction never
      // ambushes a returning captain, and cloud/account setup stays intact.
      this.saveSystem.data.settings.hasStartedAdventure = true;
      this.saveSystem.data.settings.openingVoyagePending = false;
      this.saveSystem.data.settings.characterIntroductionPending = false;
      this.saveSystem.save();
      try {
        soundManager.ensureAudio();
        if (!opening) soundManager.playButtonClick();
        if (opening) { this.introPlaying = true; soundManager.setMuted(true); soundManager.setMusicMode('none'); }
        // Mount the opaque cinematic before populating the selected account or
        // dismissing the welcome page; there is never an exposed game frame.
        const introduction = opening ? this.introduceNewCaptain({ muted: originalMuted, musicMode: 'surface', welcomeElement:welcomePopup, newCharacter:true }) : null;
        try { this.onAccountSwitched?.(); } catch (error) { console.warn('Account setup error:', error); }
        if (opening) { soundManager.setMuted(true); soundManager.setMusicMode('none'); }
        else soundManager.setMusicMode('surface');
        this._focusedCaptain = null;
        if (introduction) await introduction;
        if (welcomePopup.style.display!=='none') await leaveWelcome(welcomePopup, { reducedMotion:!!globalThis.__starlightSettings?.reducedMotion });
        this.showAccountChat();
        this.voyageObjective.start();
        showSaleNotice(this);
      } finally { this._launchingGame = false; }
    };

    const switchTab = (tabName, focusInput = false) => {
      const targetTab = tabName === 'register' ? 'register' : 'login';
      [tabLogin, tabRegister].forEach(t => {
        t?.classList?.remove('active');
        t?.setAttribute?.('aria-selected', 'false');
      });
      [panelLogin, panelRegister].forEach(p => {
        if (p) {
          p.classList?.remove('active');
          if (p.style) p.style.display = 'none';
        }
      });

      if (loginFeedback) {
        loginFeedback.textContent = '';
        loginFeedback.className = 'auth-feedback';
      }
      if (regFeedback) {
        regFeedback.textContent = '';
        regFeedback.className = 'auth-feedback';
      }

      if (targetTab === 'register') {
        tabRegister?.classList?.add('active');
        tabRegister?.setAttribute?.('aria-selected', 'true');
        if (panelRegister) {
          panelRegister.classList?.add('active');
          if (panelRegister.style) panelRegister.style.display = 'flex';
        }
        updatePreviewStats('__new_account__');
        if (focusInput) setTimeout(() => regUser?.focus(), 50);
      } else {
        tabLogin?.classList?.add('active');
        tabLogin?.setAttribute?.('aria-selected', 'true');
        if (panelLogin) {
          panelLogin.classList?.add('active');
          if (panelLogin.style) panelLogin.style.display = 'flex';
        }
        const val = loginUser?.value?.trim();
        if (val && accountManager.hasAccount(val)) {
          updatePreviewStats(val);
        } else {
          updatePreviewStats(null);
        }
        if (focusInput) setTimeout(() => loginUser?.focus(), 50);
      }
    };

    tabLogin?.addEventListener('click', () => switchTab('login', true));
    tabRegister?.addEventListener('click', () => switchTab('register', true));

    loginUser?.addEventListener('input', () => {
      const val = loginUser.value.trim();
      if (!val) {
        updatePreviewStats(null);
        if (loginFeedback) {
          loginFeedback.textContent = '';
          loginFeedback.className = 'auth-feedback';
        }
        return;
      }
      if (accountManager.hasAccount(val)) {
        updatePreviewStats(val);
        if (loginFeedback) {
          loginFeedback.textContent = `⚓ Account found! Enter password to set sail.`;
          loginFeedback.className = 'auth-feedback auth-info';
        }
      } else {
        updatePreviewStats('__not_found__');
        if (loginFeedback) {
          loginFeedback.textContent = `Enter your password to look up this captain online.`;
          loginFeedback.className = 'auth-feedback auth-muted';
        }
      }
    });

    regUser?.addEventListener('input', () => {
      const val = regUser.value.trim();
      if (!val) {
        if (regFeedback) {
          regFeedback.textContent = '';
          regFeedback.className = 'auth-feedback';
        }
        return;
      }
      if (accountManager.hasAccount(val)) {
        if (regFeedback) {
          regFeedback.textContent = `⚠️ Username "${val}" already exists. Log in instead.`;
          regFeedback.className = 'auth-feedback auth-error';
        }
      } else {
        if (regFeedback) {
          regFeedback.textContent = `✨ Username will be checked online when you create the account.`;
          regFeedback.className = 'auth-feedback auth-success';
        }
      }
    });

    const activeUser = accountManager.getCurrentUser();
    if (activeUser && accountManager.hasAccount(activeUser)) {
      if (loggedInView) loggedInView.style.display = 'flex';
      if (formView) formView.style.display = 'none';
      if (currentUsernameEl) currentUsernameEl.textContent = activeUser;
      updatePreviewStats(activeUser);
    } else {
      if (loggedInView) loggedInView.style.display = 'none';
      if (formView) formView.style.display = 'flex';
      switchTab('login');
    }

    const welcomeStartBtn = document.getElementById('btn-welcome-start');
    const enterRegisteredCaptain = async ({ checkoutReturn = false } = {}) => {
      if (this._launchingGame) return;
      if (welcomeStartBtn) {
        welcomeStartBtn.disabled = true;
        welcomeStartBtn.setAttribute('aria-busy', 'true');
      }
      const label = welcomeStartBtn?.querySelector('span');
      const originalLabel = label?.textContent;
      if (label && !checkoutReturn) label.textContent = 'Preparing…';
      try {
        if (checkoutReturn && welcomePopup.style.display !== 'none') {
          await leaveWelcome(welcomePopup, { reducedMotion: true });
        }
        const username = accountManager.getCurrentUser();
        const account = accountManager.accounts[accountManager.normalizeUsername(username)];
        if (account?.cloudUid) {
          const restorePromise = accountManager.restoreCloudSave(account, true).then((notice) => {
            this.saveSystem.switchToAccount(username);
            if (notice) this.showToast(notice);
            return notice;
          });
          if (checkoutReturn) {
            await Promise.race([restorePromise, new Promise(r => setTimeout(r, 2000))]);
          } else {
            await restorePromise;
          }
        }
        await launchGame({ checkoutReturn });
      } finally {
        if (welcomeStartBtn) {
          welcomeStartBtn.disabled = false;
          welcomeStartBtn.removeAttribute('aria-busy');
        }
        if (label && originalLabel !== undefined) label.textContent = originalLabel;
      }
    };
    welcomeStartBtn?.addEventListener('click', () => void enterRegisteredCaptain());
    this.resumeFromCheckout = async () => {
      const user = accountManager.getCurrentUser();
      if (!user || !accountManager.hasAccount(user)) return false;
      await enterRegisteredCaptain({ checkoutReturn: true });
      return true;
    };

    const startAsGuest = () => {
      if (this._launchingGame) return;
      this.saveSystem.switchToAccount(null);
      if (this.saveSystem.data.level <= 1 && this.saveSystem.data.xp === 0 && (!this.saveSystem.data.stats?.totalFishCaught || this.saveSystem.data.stats.totalFishCaught === 0)) {
        this.saveSystem.data.level = 0;
        this.saveSystem.save();
      }
      this.showToast('⛵ Sailing as Guest Mariner!');
      void launchGame({guest:true});
    };

    btnGuestStart?.addEventListener('click', startAsGuest);
    btnAuthPlayGuest?.addEventListener('click', startAsGuest);

    btnAuthSwitch?.addEventListener('click', () => {
      soundManager.playButtonClick();
      accountManager.logout();
      if (loggedInView) loggedInView.style.display = 'none';
      if (formView) formView.style.display = 'flex';
      switchTab('login');
    });

    let authBusy = false;
    const handleLogin = async (e) => {
      if (e) e.preventDefault();
      const u = loginUser?.value?.trim();
      const p = loginPass?.value;
      if (!u || !p) {
        if (loginFeedback) {
          loginFeedback.textContent = 'Please enter both username and password.';
          loginFeedback.className = 'auth-feedback auth-error';
        }
        return;
      }
      if (authBusy) return;
      authBusy = true;
      if (loginFeedback) loginFeedback.textContent = 'Signing in and checking saved progress...';
      let res;
      try { res = await accountManager.login(u, p); } finally { authBusy = false; }
      if (!res.success) {
        if (loginFeedback) {
          loginFeedback.textContent = res.message;
          loginFeedback.className = 'auth-feedback auth-error';
        }
        return;
      }
      if (loginFeedback) {
        loginFeedback.innerHTML = simpleIcon('check');
        loginFeedback.append(document.createTextNode(` Welcome back, Captain ${res.username}!`));
        loginFeedback.className = 'auth-feedback auth-success';
      }
      this.saveSystem.switchToAccount(res.username);
      this.showToast(res.notice || `⚓ Welcome aboard, Captain ${res.username}!`);
      await launchGame();
    };

    document.getElementById('btn-auth-login')?.addEventListener('click', handleLogin);
    loginForm?.addEventListener('submit', handleLogin);

    const handleRegister = async (e) => {
      if (e) e.preventDefault();
      soundManager.ensureAudio(); // Unlock narration in the actual submit gesture.
      const u = regUser?.value?.trim();
      const p = regPass?.value;
      if (!u || !p) {
        if (regFeedback) {
          regFeedback.textContent = 'Please enter both username and password.';
          regFeedback.className = 'auth-feedback auth-error';
        }
        return;
      }
      if (authBusy) return;
      authBusy = true;
      if (regFeedback) regFeedback.textContent = 'Creating your online captain...';
      let res;
      try { res = await accountManager.register(u, p, {email:document.getElementById('auth-reg-email')?.value || ''}); } finally { authBusy = false; }
      if (!res.success) {
        if (regFeedback) {
          regFeedback.textContent = res.message;
          regFeedback.className = 'auth-feedback auth-error';
        }
        return;
      }
      if (regFeedback) {
        regFeedback.textContent = `🎉 Account created! Welcome, Captain ${res.username}!`;
        regFeedback.className = 'auth-feedback auth-success';
      }
      this.saveSystem.switchToAccount(res.username);
      this.showToast(res.notice || `🎉 Account Created! Welcome, Captain ${res.username}!`);
      await launchGame({newCaptain:true});
    };

    document.getElementById('btn-auth-register')?.addEventListener('click', handleRegister);
    regForm?.addEventListener('submit', handleRegister);
  }

  bindEvents() {
    document.getElementById('hud-gems')?.addEventListener('click', () => this.saveSystem.gemShop?.open('gems'));
    document.getElementById('btn-minimap')?.addEventListener('click', () => {
      if (this.minimapUI) {
        this.minimapUI.openChartNavigation();
      }
    });
    document.getElementById('btn-shop')?.addEventListener('click', () => this.openShop('upgrades'));
    document.getElementById('hud-buffs')?.addEventListener('click', (e) => {
      const btn = e.target.closest?.('[data-open-blessing]');
      if (!btn) return;
      if (this.gameState === 'SURFACE_IDLE' || !this.gameState) {
        this.openShop('blessings', { preserveTab: true });
      } else {
        this.showToast(btn.dataset.hudTip || btn.getAttribute('title') || 'Blessing active!');
      }
    });
    document.getElementById('btn-quests')?.addEventListener('click', () => this.openQuestsModal());
    document.getElementById('btn-inventory')?.addEventListener('click', () => this.openInventory());
    document.getElementById('btn-journal')?.addEventListener('click', () => this.openJournalLogbook('journal'));
    document.getElementById('btn-aquarium-hud')?.addEventListener('click', () => this.openAquariumModal());
    document.getElementById('btn-achievements')?.addEventListener('click', () => this.openJournalLogbook('logbook'));
    document.getElementById('btn-radio-hud')?.addEventListener('click', () => this.openRadio());
    for(const[id,action]of [['hud-level',()=>this.openCaptainProfile()],['hud-coins',()=>this.saveSystem.gemShop?.open('gems')]]){const el=document.getElementById(id);el?.addEventListener('click',action);el?.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();action();}});}
    document.getElementById('btn-settings')?.addEventListener('click', () => this.openSettings());
    document.getElementById('btn-tutorial')?.addEventListener('click', () => this.openTutorial());
    document.getElementById('btn-traps-hud')?.addEventListener('click', () => this.handleTrapClick());
    document.getElementById('btn-manual-reel-up')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.onManualReel) this.onManualReel();
    });

    const muteBtn = document.getElementById('btn-mute');
    muteBtn?.addEventListener('click', () => {
      const isMuted = soundManager.toggleMute();
      this.saveSystem.data.settings.isMuted = isMuted;
      this.saveSystem.save();
      muteBtn.innerHTML = `${hudIcon(isMuted ? 'muted' : 'sound')} <span class="btn-label mobile-only-label">${isMuted ? 'Unmute' : 'Sound'}</span>`;
      muteBtn.title = isMuted ? 'Unmute Sound' : 'Mute Sound';
      soundManager.playButtonClick();
    });

    const mobileMenuToggle = document.getElementById('btn-mobile-menu-toggle');
    mobileMenuToggle?.addEventListener('click', (e) => {
      e.stopPropagation();
      soundManager.playButtonClick?.();
      this.toggleMobileMenu();
    });

    const dropdown = document.getElementById('hud-right-dropdown');
    dropdown?.addEventListener('click', (e) => {
      const btn = e.target?.closest?.('.icon-btn');
      if (btn && btn.id !== 'btn-mute') {
        this.closeMobileMenu();
      }
    });

    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('pointerdown', (e) => {
        const hudRight = document.getElementById('hud-right');
        if (hudRight?.classList?.contains?.('mobile-menu-open') && !hudRight.contains?.(e.target)) {
          this.closeMobileMenu();
        }
      });
    }

    document.getElementById('modal-close')?.addEventListener('click', () => this.closeModal());
    document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-overlay') {
        this.closeModal();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (this.introPlaying) return;
      if (e.key === 'Escape') {
        this.closeMobileMenu();
        if (this.activeModal && !this.aquariumOpen) {
          e.preventDefault();
          this.closeModal();
        }
        return;
      }
      if (e.key === 'Tab' && this.activeModal && !this.aquariumOpen) {
        const container = document.getElementById('modal-container');
        if (!container) return;
        const focusables = [...container.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
          .filter(el => el.offsetParent !== null || el === document.activeElement);
        if (focusables.length === 0) {
          e.preventDefault();
          container.focus?.();
          return;
        }
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (!container.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus?.();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus?.();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus?.();
        }
      }
    });
  }

  toggleMobileMenu(forceState) {
    const hudRight = document.getElementById('hud-right');
    const toggleBtn = document.getElementById('btn-mobile-menu-toggle');
    const dropdown = document.getElementById('hud-right-dropdown');
    if (!hudRight || !toggleBtn || !dropdown) return false;
    const isOpen = typeof forceState === 'boolean'
      ? forceState
      : !hudRight.classList?.contains?.('mobile-menu-open');
    hudRight.classList?.toggle?.('mobile-menu-open', isOpen);
    dropdown.classList?.toggle?.('open', isOpen);
    toggleBtn.setAttribute?.('aria-expanded', String(isOpen));
    toggleBtn.setAttribute?.('aria-label', isOpen ? 'Close menu' : 'Open menu');
    return isOpen;
  }

  closeMobileMenu() {
    this.toggleMobileMenu(false);
  }

  handleTrapClick() {
    if (!this.trapSystem || this.trapSystem.getTrapCount() <= 0) {
      this.showToast('🪤 You have not purchased any Seabed Drift Pots yet! Buy them in the Tackle Shop.');
      this.openShop();
      return;
    }
    // Settle elapsed trap time before deciding whether this click can harvest.
    this.trapSystem.update(0);
    if (this.trapSystem.getStoredItems().length > 0) {
      const result = this.trapSystem.harvest();
      soundManager.playTrapHarvest();
      if (this.questSystem) {
        this.questSystem.dispatch({ type: 'harvest_traps', count: result.count });
      }
      const gemPart = result.gems > 0 ? ` • +${result.gems} 💎 Gems!` : '';
      const cratePart = result.crates > 0 ? ` • +${result.crates} Mystery Crate${result.crates > 1 ? 's' : ''}!` : '';
      const goldPart = result.gold > 0 ? `+$${result.gold.toLocaleString()}` : '+0g';
      this.showToast(`🪤 Harvested ${result.count} trap catches! (${goldPart} • +${result.xp} XP${result.skeletonPieces > 0 ? ` • +${result.skeletonPieces} Fossil Bones!` : ''}${cratePart}${gemPart})`);
    } else {
      this.openJournal('traps');
    }
  }

  showAccountChat() {
    if (!this.saveSystem?.isChatUnlocked()) return false;
    if (accountManager.isGuest() || !accountManager.getCurrentUser()) return false;
    const panel = document.getElementById('fleet-radio');
    if (!panel) return false;
    panel.hidden = false;
    const minimized = this._readFleetMinimized ? this._readFleetMinimized() : panel.classList.contains('fleet-minimized');
    if (this._applyFleetMinimized) {
      this._applyFleetMinimized(minimized);
    } else {
      panel.classList.toggle('fleet-minimized', minimized);
      const content = panel.querySelector('#fleet-content');
      if (content) content.hidden = minimized;
    }
    this.positionFleet?.();
    this.chatManager?.connect();
    return true;
  }

  _getEl(id) {
    if (!this._domCache) this._domCache = new Map();
    let el = this._domCache.get(id);
    if (!el || !el.isConnected) {
      el = document.getElementById(id);
      if (el) this._domCache.set(id, el);
    }
    return el;
  }

  _setIllustratedText(id, icon, label) {
    const el = this._getEl(id), key = icon + ':' + label;
    if (el && el._illustratedLabel !== key) {
      el._illustratedLabel = key;
      el.innerHTML = simpleIcon(icon) + (label ? '<span>' + escapeScoreboardText(label) + '</span>' : '');
    }
  }

  _setText(id, val) {
    const el = this._getEl(id);
    if (el && el.textContent !== String(val)) el.textContent = String(val);
    return el;
  }

  _setWidth(id, width) {
    const el = this._getEl(id);
    if (el && el.style.width !== width) el.style.width = width;
    return el;
  }

  _setDisplay(id, display) {
    const el = this._getEl(id);
    if (el && el.style.display !== display) el.style.display = display;
    return el;
  }

  _setHidden(id, hidden) {
    const el = this._getEl(id);
    if (el && el.hidden !== hidden) el.hidden = hidden;
    return el;
  }

  updateTrophyClaimIndicator() {
    const badge = document.getElementById('trophy-claim-ready');
    const ready = ACHIEVEMENTS.some(a => this.saveSystem.isAchievementUnlocked(a.id) && !this.saveSystem.isAchievementClaimed(a.id));
    if (badge) badge.hidden = !ready;
    for (const [id, label] of [['btn-journal', 'Field Journal'], ['primary-menu-logbook', 'Trophy Room']]) {
      const button = document.getElementById(id);
      if (!button) continue;
      button.classList.toggle('achievement-reward-ready', ready);
      button.setAttribute('aria-label', ready ? `${label}: achievement rewards ready to claim` : label);
    }
  }

  updateHUD(hook, gameState) {
    if(this._saleNoticePending&&gameState==='SURFACE_IDLE'){
      if(this._saleNoticePending===this.saveSystem.getActiveStorageKey())showSaleNotice(this);
      else this._saleNoticePending=null;
    }
    if (this.chatManager && (!this._lastChatConnect || Date.now() - this._lastChatConnect > 5000)) {
      this._lastChatConnect = Date.now();
      this.chatManager.connect();
    }
    const fleet = this._getEl('fleet-radio');
    const hideFleet = !this.saveSystem.isChatUnlocked() || gameState !== 'SURFACE_IDLE';
    if (fleet && fleet.hidden !== hideFleet) fleet.hidden = hideFleet;
    const captain = accountManager.getCurrentUser();
    if (!accountManager.isGuest() && captain && fleet && !fleet.hidden && !this.activeModal && this._focusedCaptain !== captain) {
      this._focusedCaptain = captain;
      this.showAccountChat();
    }
    if (!captain) this._focusedCaptain = null;
    const isDiving = (gameState === 'CASTING' || gameState === 'DESCENDING' || gameState === 'REELING');
    const levelTip = document.getElementById('level-tip-banner');
    if (levelTip) levelTip.hidden = isDiving || gameState === 'AIMING' || Boolean(this.activeModal);
    const isBeginner = (this.saveSystem.data.stats?.totalCasts || 0) <= 2 && (this.saveSystem.data.stats?.totalFishCaught || 0) < 3;
    this.voyageObjective.refresh(hook, gameState);
    const hint = isBeginner && !this.activeModal && this.voyageObjective.root.hidden && !this.saveSystem.data.settings.hideVoyageObjective ? fishingHints[gameState] || '' : '';
    this._setText('hud-hint', hint);
    this._setHidden('hud-hint', !hint);
    if (isDiving) {
      this.closeMobileMenu();
    }
    if ((isDiving || gameState === 'AIMING') && this.toastDismissOnFishing) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
      this.toastDismissOnFishing = false;
      this._getEl('toast-notification')?.classList.replace('toast-visible', 'toast-hidden');
    }
    const hudEl = this._getEl('game-hud');
    if (hudEl) {
      hudEl.classList.toggle('hud-diving-mode', isDiving);
    }

    const globalEvent = worldCycle.getGlobalEvent();
    const localEvent = worldCycle.getWeatherEvent ? worldCycle.getWeatherEvent(this.saveSystem.getCurrentSea()) : { active: false };
    const event = globalEvent?.active ? globalEvent : localEvent;
    const isGlobalEvent = Boolean(globalEvent?.active);
    const eventBanner = this._getEl('world-event-banner');
    if (eventBanner) {
      if (eventBanner.dataset.weather !== (event.id || '')) eventBanner.dataset.weather = event.id || '';
      if (eventBanner.hidden !== !event.active) eventBanner.hidden = !event.active;
      if (event.active) {
        this._setIllustratedText('world-event-banner', event.id, `${event.name} ${String.fromCharCode(183)} ${event.description}`);
        const extra = isGlobalEvent
          ? `Legends x${event.legendaryMultiplier} · Crates x${event.crateMultiplier} · Event-exclusive fish active!`
          : `Realm & World Weather Event`;
        const title = `${event.name} (${Math.floor(event.timeRemainingSec / 60)}:${String(event.timeRemainingSec % 60).padStart(2, '0')} left) — ${event.description} ${extra}`;
        if (eventBanner.title !== title) eventBanner.title = title;
        if (eventBanner.getAttribute('data-hud-tip') !== title) eventBanner.setAttribute('data-hud-tip', title);
      } else {
        eventBanner.removeAttribute('data-hud-tip');
      }
    }
    const lvl = this.saveSystem.data.level;
    const currentXp = this.saveSystem.data.xp;
    const xpReq = this.saveSystem.getXpRequired(lvl);
    const titleId = this.saveSystem.getPlayerTitle?.() || 'none';
    const titleMeta = premiumTitleMeta(this.saveSystem) || (titleId !== 'none' ? PLAYER_TITLES[titleId] : null);
    const titleBadgeKey = `${lvl}|${titleMeta?.id || 'none'}|${titleMeta?.label || ''}`;
    if (this._lastHudTitleBadgeKey !== titleBadgeKey) {
      this._lastHudTitleBadgeKey = titleBadgeKey;
      applyHudTitleBadge(document.getElementById('level-badge-num'), lvl, titleMeta);
    }
    this._setText('hud-xp-text', `${currentXp} / ${xpReq} XP`);
    const xpPct = Math.min(100, (currentXp / xpReq) * 100);
    this._setWidth('hud-xp-fill', `${xpPct}%`);

    const coins = this.saveSystem.data.coins, gems = this.saveSystem.getGemBalance();
    if (this._lastHudCoinValue !== coins) {
      this._lastHudCoinValue = coins;
      this._setText('coin-amount', `$${formatHudNumber(coins)}`);
      const coinDisplay = this._getEl('hud-coins');
      if (coinDisplay) coinDisplay.title = `Gold: $${coins.toLocaleString('en-US')} · Enter Starlight Emporium`;
    }
    if (this._lastHudGemValue !== gems) {
      this._lastHudGemValue = gems;
      this._setText('gem-amount', formatHudNumber(gems));
      const gemDisplay = this._getEl('hud-gems');
      if (gemDisplay) gemDisplay.title = `${gems.toLocaleString('en-US')} Gems · Enter Starlight Emporium`;
    }

    const hudNow = performance.now();
    this.gameState = gameState;
    const runSlowHud = !this._lastHudSlowCheck || (hudNow - this._lastHudSlowCheck >= 250) || (this._lastHudGameState !== gameState);
    if (runSlowHud) {
      this._lastHudSlowCheck = hudNow;
      this._lastHudGameState = gameState;
      this.updateTrophyClaimIndicator();
      updateDailyHud(this);
    }

    // Update atmospheric time & weather in HUD with descriptive hover tooltips
    this._setIllustratedText('hud-time-text', event.active ? event.id : timeArtwork[worldCycle.getTimeOfDay()], cleanHudLabel(worldCycle.getTimeLabel()));

    const tod = worldCycle.getTimeOfDay ? worldCycle.getTimeOfDay() : 'DAY';
    const todDescriptions = {
      DAWN: 'Dawn Twilight — Cool morning light awakens dawn-exclusive reef, fog & morning mist species.',
      DAY: 'Sunlit Noon — Bright midday rays stir surface gliders, coral schools & noon-exclusive hunters.',
      DUSK: 'Golden Sunset — Amber twilight draws dusk-only eels, sunset discus & rising ocean rays.',
      NIGHT: 'Bioluminescent Night — Starlight darkness wakes nocturnal rarities, moonbeam koi & night constellations.',
    };
    const timeTip = event.active
      ? `${event.name} (${Math.floor(event.timeRemainingSec / 60)}:${String(event.timeRemainingSec % 60).padStart(2, '0')} left) — ${event.description}${isGlobalEvent ? ` Legends x${event.legendaryMultiplier}, Crates x${event.crateMultiplier}; event-exclusive fish awakened!` : ''}`
      : (todDescriptions[tod] || 'Time of Day — Cycles across Dawn, Noon, Sunset & Night, shifting which fish appear.');
    const timeEl = this._getEl('hud-time-text');
    if (timeEl) {
      if (timeEl.title !== timeTip) timeEl.title = timeTip;
      if (timeEl.getAttribute('data-hud-tip') !== timeTip) timeEl.setAttribute('data-hud-tip', timeTip);
    }

    const weatherKey = worldCycle.getWeather ? worldCycle.getWeather() : 'CLEAR';
    const wt = worldCycle.getWeatherType ? worldCycle.getWeatherType() : { icon: '✨', label: 'Clear' };
    const weatherDescriptions = {
      CLEAR: 'Clear Waters — Crisp underwater clarity; favors sun-loving & clear-night rare species.',
      FOG: 'Gentle Sea Mist — Rolling mist lures mist-shrouded ambushers & elusive trench crawlers.',
      RAIN: 'Calming Rain — Raindrops stir the surface, boosting active biters & rain-loving rarities!',
      biolume_bloom: 'Biolume Bloom (Night · Bioluminescent Expanse) — Water glows with living bioluminescence as lantern fish rise near the surface.',
      ashfall: 'Ashfall (Hellfire Abyss) — Ash & embers veil the lamp; crust fish, vent weed, and rare magma species thrive.',
      starfall: 'Starfall (Astral Shimmerfall) — Slow meteors cast glowing ripple rings onto the water; watch for hidden Celestial Crates!',
      dead_calm: 'Dead Calm — Eerie windless silence stills the waves; fewer fish swim, while hazards, Legendaries, and Mythics prowl.',
      heat_haze: 'Heat Haze (Sunlit Noon) — Mirage shimmers warp depth bands as shallow fish retreat into deeper cooler waters.',
    };
    const weatherTip = weatherDescriptions[wt.eventId || weatherKey] || localEvent.description || weatherDescriptions.CLEAR;
    // Update weather type badge next to the bucket in the top GUI: only show when up on the boat
    const weatherBadgeEl = this._getEl('hud-weather-badge');
    if (weatherBadgeEl) {
      if (isDiving) {
        this._setDisplay('hud-weather-badge', 'none');
      } else {
        this._setDisplay('hud-weather-badge', 'inline-flex');
        const badgeIconKey = weatherArtwork[wt.eventId || weatherKey] || weatherArtwork.CLEAR;
        this._setIllustratedText('hud-weather-badge-icon', badgeIconKey, '');
        this._setText('hud-weather-badge-type', wt.label);
        if (weatherBadgeEl.title !== weatherTip) weatherBadgeEl.title = weatherTip;
        if (weatherBadgeEl.getAttribute('data-hud-tip') !== weatherTip) weatherBadgeEl.setAttribute('data-hud-tip', weatherTip);
      }
    }

    // Update audio weather & event sound mood
    soundManager.setWeatherAudio(worldCycle.getWeather(),event.active?event.id:null,worldCycle.weatherEventRemainingSec,worldCycle.godlessMix,worldCycle.deadCalmMix);

    // Update trap count in HUD (only visible if traps have been purchased!)
    if (this.trapSystem) {
      const trapCount = this.trapSystem.getTrapCount ? this.trapSystem.getTrapCount() : 0;
      const capacity = this.trapSystem.getStorageCapacity ? this.trapSystem.getStorageCapacity() : (this.trapSystem.getMaxCapacity ? this.trapSystem.getMaxCapacity() : 0);
      const trappedCount = this.trapSystem.getStoredItems ? this.trapSystem.getStoredItems().length : 0;
      const isFull = capacity > 0 && trappedCount >= capacity;
      const trapBtn = this._getEl('btn-traps-hud');
      if (trapBtn) {
        if (trapCount > 0) {
          this._setDisplay('btn-traps-hud', 'inline-flex');
          trapBtn.classList.toggle('quest-ready', isFull);
          trapBtn.classList.toggle('trap-full', isFull);
          const trapBadge = this._getEl('hud-trap-badge');
          if (trapBadge) {
            if (trappedCount > 0) {
              this._setDisplay('hud-trap-badge', 'inline-block');
              this._setText('hud-trap-badge', trappedCount);
              trapBtn.classList.add('trap-ready');
            } else {
              this._setDisplay('hud-trap-badge', 'none');
              trapBtn.classList.remove('trap-ready');
            }
          }
        } else {
          this._setDisplay('btn-traps-hud', 'none');
          trapBtn.classList.remove('quest-ready', 'trap-full');
        }
      }
    }

    if (runSlowHud) {
      const questButton = this._getEl('btn-quests');
      if (questButton) {
        const ready = !!this.questSystem?.hasUnclaimedRewards();
        if (this._lastQuestReady !== ready) {
          this._lastQuestReady = ready;
          questButton.classList.toggle('quest-ready', ready);
          const qAria = ready ? 'Quests: reward ready to claim' : 'Quests';
          if (questButton.getAttribute('aria-label') !== qAria) questButton.setAttribute('aria-label', qAria);
        }
      }

      // Update active buffs in HUD
      const buffsContainer = this._getEl('hud-buffs');
      if (buffsContainer) {
        let buffsHtml = '';
        if (this.saveSystem.hasActiveBuff('goldSurge')) {
          const sec = this.saveSystem.getBuffRemainingSeconds('goldSurge');
          const tip = `2x Gold Surge (${sec}s) — Doubles all gold coins earned from selling fish & catch bonuses.`;
          buffsHtml += `<span class="hud-buff-pill hud-buff-gold" tabindex="0" title="${tip}" data-hud-tip="${tip}">${simpleIcon('coin')} 2x Gold (${sec}s)</span>`;
        }
        if (this.saveSystem.hasActiveBuff('xpSurge')) {
          const sec = this.saveSystem.getBuffRemainingSeconds('xpSurge');
          const tip = `2x XP Surge (${sec}s) — Doubles Captain XP earned from catches, quests & relic salvaging.`;
          buffsHtml += `<span class="hud-buff-pill hud-buff-xp" tabindex="0" title="${tip}" data-hud-tip="${tip}">${simpleIcon('star')} 2x XP (${sec}s)</span>`;
        }
        if (this.saveSystem.hasActiveBuff('sirensGrace')) {
          const sec = this.saveSystem.getBuffRemainingSeconds('sirensGrace');
          const tip = `Siren's Grace (${sec}s) — Enchanted currents raise rare, epic & legendary fish spawn odds (+35%).`;
          buffsHtml += `<span class="hud-buff-pill" tabindex="0" title="${tip}" data-hud-tip="${tip}">${simpleIcon('wind')} Siren's Grace (${sec}s)</span>`;
        }
        if (this.saveSystem.hasActiveBuff('starlightClarity')) {
          const sec = this.saveSystem.getBuffRemainingSeconds('starlightClarity');
          const tip = `Starlight Sight (${sec}s) — Brightens dark waters and illuminates shadowy fish silhouettes below.`;
          buffsHtml += `<span class="hud-buff-pill" tabindex="0" title="${tip}" data-hud-tip="${tip}">${simpleIcon('star')} Starlight Sight (${sec}s)</span>`;
        }
        if (this.saveSystem.hasActiveBuff('cartographerMark')) {
          const sec = this.saveSystem.getBuffRemainingSeconds('cartographerMark');
          const tip = `Survey Mark (${sec}s) — Charted hotspot! Boosts sunken treasure discovery (+35%) & rare fish luck (+25%).`;
          buffsHtml += `<span class="hud-buff-pill" tabindex="0" title="${tip}" data-hud-tip="${tip}">${simpleIcon('map')} Survey Mark (${sec}s)</span>`;
        }
        if (this.saveSystem.hasActiveBuff('cursedBarnacles')) {
          const sec = this.saveSystem.getBuffRemainingSeconds('cursedBarnacles');
          const tip = `Barnacle Drag (${sec}s) — Sticky barnacles weigh down your winch (-15% reel speed).`;
          buffsHtml += `<span class="hud-buff-pill hud-debuff-pill" tabindex="0" title="${tip}" data-hud-tip="${tip}">${simpleIcon('anchor')} Barnacle Drag (${sec}s)</span>`;
        }
        if (this.saveSystem.hasActiveBuff('foggedLens')) {
          const sec = this.saveSystem.getBuffRemainingSeconds('foggedLens');
          const tip = `Brine Mist (${sec}s) — Salt condensation dims your deep-sea lantern beam radius by 28%.`;
          buffsHtml += `<span class="hud-buff-pill hud-debuff-pill" tabindex="0" title="${tip}" data-hud-tip="${tip}">${simpleIcon('fog')} Brine Mist (${sec}s)</span>`;
        }
        const activeBlessings = activeShopBlessings(this.saveSystem.data?.buffs, this.saveSystem.getBlessingNow?.() || Date.now());
        for (const b of activeBlessings) {
          const dur = formatBlessingDuration(b.remainingSeconds);
          const tip = `${b.name} (${dur}) — ${b.summary}`;
          buffsHtml += `<button type="button" class="hud-buff-pill hud-buff-blessing hud-buff-${b.rarity}" data-open-blessing="${b.id}" title="${tip}" data-hud-tip="${tip}" aria-label="${tip}">${blessingIconSvg(b.icon, 'simple-icon')} ${b.shortLabel} (${dur})</button>`;
        }
        if (this._lastBuffsHtml !== buffsHtml) {
          this._lastBuffsHtml = buffsHtml;
          buffsContainer.innerHTML = buffsHtml;
        }
      }
    }

    const capEl = this._getEl('hud-capacity');

    // Authoritative maximum capacity based on save system upgrade level
    const capLvl = this.saveSystem.getUpgradeLevel('hookCapacity') || 0;
    const capTier = UPGRADE_DEFINITIONS.hookCapacity?.tiers?.[capLvl] || { capacity: 3 };
    const maxCapacity = (hook?.capacity || capTier.capacity || 3) + (hook?.capacityBoost || 0);

    // Accurate current count of items held in bucket (on the line)
    const holdingCount = hook?.caughtItems ? hook.caughtItems.length : 0;

    this._setText('capacity-amount', `${holdingCount} / ${maxCapacity}`);
    if (capEl) {
      capEl.classList.toggle('capacity-full', holdingCount >= maxCapacity);
    }

    if (!hook || gameState === 'SURFACE_IDLE' || gameState === 'AIMING') {
      this._setDisplay('hud-depth-container', 'none');
      this._setDisplay('hud-shields', 'none');
    } else {
      this._setDisplay('hud-depth-container', 'flex');
      const depthM = Math.min(hook.depthMeters, hook.maxDepthMeters);

      const depthEl = this._getEl('hud-depth');
      const depthContainer = this._getEl('hud-depth-container');
      const isHeatHazeActive = !worldCycle.getGlobalEvent?.()?.active && worldCycle.getWeatherEvent?.(this.saveSystem.getCurrentSea())?.id === 'heat_haze';
      if (depthContainer) depthContainer.classList.toggle('hud-heat-warp', Boolean(isHeatHazeActive));
      if (depthEl) {
        const subZ = getDepthSubZone(depthM, this.saveSystem.getCurrentSea());
        const dText = `${depthM.toFixed(1)}m`;
        if (depthEl.textContent !== dText) depthEl.textContent = dText;
        const dTitle = `Depth: ${depthM.toFixed(1)}m • ${subZ.name}`;
        if (depthEl.title !== dTitle) depthEl.title = dTitle;
      }

      const fillPct = Math.min(100, (depthM / hook.maxDepthMeters) * 100);
      this._setWidth('hud-depth-fill', `${fillPct}%`);

      this._setDisplay('btn-manual-reel-up', (gameState === 'DESCENDING' || hook.state === 'DESCENDING') ? 'inline-flex' : 'none');

      let activeZoneName = 'Sunken Shallows';
      let fullZoneTitle = 'Sunken Shallows';
      if (this.zoneManager) {
        const az = this.zoneManager.getCurrentZone();
        if (az) {
          const currentSea = FANTASY_SEAS.find(s => s.id === this.saveSystem.getCurrentSea());
          const realmName = currentSea ? currentSea.name : az.name;
          const subZ = getDepthSubZone(depthM, this.saveSystem.getCurrentSea());
          activeZoneName = subZ?.name || realmName;
          fullZoneTitle = `${realmName} • ${subZ?.name || az.name}`;
        }
      }
      const zoneEl = this._getEl('hud-zone');
      if (zoneEl) {
        if (zoneEl.textContent !== activeZoneName) zoneEl.textContent = activeZoneName;
        if (zoneEl.title !== fullZoneTitle) zoneEl.title = fullZoneTitle;
      }

      const shieldEl = this._getEl('hud-shields');
      if (shieldEl) {
        if (hook.shields > 0) {
          this._setDisplay('hud-shields', 'flex');
          this._setText('shield-amount', hook.shields);
        } else {
          this._setDisplay('hud-shields', 'none');
        }
      }
    }

    // Line Tension & Volcanic Heat Gauges
    if (hook && gameState === 'REELING') {
      if (this.zoneManager?.activeZone?.mechanic?.heatBuildup) {
        this._setDisplay('hud-heat-container', 'flex');
        const heatPct = Math.min(100, Math.max(0, this.zoneManager.lineHeat || 0));
        this._setWidth('hud-heat-fill', `${heatPct}%`);
        this._setText('hud-heat-percent', `${Math.round(heatPct)}%`);
      } else {
        this._setDisplay('hud-heat-container', 'none');
      }
    } else {
      this._setDisplay('hud-heat-container', 'none');
    }

    // Update Inventory Button capacity text
    const invCount = this.saveSystem.getInventory().length;
    const invCap = this.saveSystem.getInventoryCapacity();
    const invBtn = this._getEl('btn-inventory');
    if (invBtn) {
      const invTitle = `Inventory (${invCount} / ${invCap} slots)`;
      if (invBtn.title !== invTitle) invBtn.title = invTitle;
      const invBadge = this._getEl('hud-inv-badge');
      if (invBadge) {
        this._setText('hud-inv-badge', `(${invCount}/${invCap})`);
        const badgeColor = invCount >= invCap ? '#ef4444' : '#38bdf8';
        if (invBadge.style.color !== badgeColor) invBadge.style.color = badgeColor;
      }
    }

    // Update Personal Aquarium Button visibility
    const aqBtn = this._getEl('btn-aquarium-hud');
    if (aqBtn) {
      const hasAq = this.saveSystem.hasAquarium();
      this._setDisplay('btn-aquarium-hud', hasAq ? 'inline-flex' : 'none');
      if (hasAq) {
        const aqItems = this.saveSystem.getAquariumItems?.() || [];
        const aqCap = this.saveSystem.getAquariumCapacity?.() || 5;
        const aqTitle = `Personal Marine Aquarium (${aqItems.length} / ${aqCap} fish in tank)`;
        if (aqBtn.title !== aqTitle) aqBtn.title = aqTitle;
      }
    }
  }

  showAchievementPopup(achievement) {
    let popup = document.getElementById('achievement-popup-toast');
    if (!popup) {
      popup = document.createElement('div');
      popup.id = 'achievement-popup-toast';
      (document.getElementById('game-notices') || document.body).appendChild(popup);
    }
    const gems = achievementGems(achievement);
    popup.innerHTML = `
      <div class="ach-toast-glow"></div>
      <div class="ach-toast-icon">${trophyArtwork(achievement.id)}</div>
      <div class="ach-toast-body">
        <div class="ach-toast-tag">ACHIEVEMENT READY TO CLAIM</div>
        <div class="ach-toast-name">${achievement.name}</div>
        <div class="ach-toast-rewards">${achievement.reward.toLocaleString()} Gold &middot; ${gems} Gems waiting in Trophy Room</div>
      </div>
    `;
    popup.classList.remove('ach-toast-exit');
    popup.classList.add('ach-toast-enter');

    if (this._achPopupTimer) clearTimeout(this._achPopupTimer);
    clearTimeout(this._achExitTimer);
    this._achPopupTimer = setTimeout(() => {
      popup.classList.remove('ach-toast-enter');
      popup.classList.add('ach-toast-exit');
      this._achExitTimer = setTimeout(() => {
        popup.classList.remove('ach-toast-exit');
      }, 500);
      this._achPopupTimer = null;
    }, 3500);
  }

  showToast(message, { dismissOnFishing = false } = {}) {
    this.toastDismissOnFishing = dismissOnFishing;
    const toast = document.getElementById('toast-notification');
    toast.textContent = message;
    toast.className = 'toast-visible';

    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      toast.className = 'toast-hidden';
      this.toastDismissOnFishing = false;
      this.toastTimer = null;
    }, 4500);
  }

  openModal(title, contentHtml, layout = '') {
    stopCosmeticPresentation();stopCrateCelebration();
    document.getElementById('dive-loot-zoom-overlay')?.remove?.();
    if (this.aquariumOpen) {
      const intendedModal = this.activeModal;
      this.sanctuaryPage?.close(true);
      this.activeModal = intendedModal === 'aquarium' ? null : intendedModal;
    }
    clearInterval(this._merchantTimer); this._merchantTimer = null;
    this.stopScoreboardUpdates();
    if (typeof this._activeModalCleanup === 'function') {
      const cleanup = this._activeModalCleanup;
      this._activeModalCleanup = null;
      cleanup(true);
    }
    const container = this._getEl('modal-container');
    const prevFocus = typeof document !== 'undefined' ? document.activeElement : null;
    if (prevFocus && container && !container.contains?.(prevFocus)) {
      this._modalReturnFocus = prevFocus;
    }
    soundManager.playButtonClick();
    document.getElementById('modal-title').textContent = title;
    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = contentHtml;
    modalContent.classList?.remove('captain-customization-content');
    modalContent.scrollTop = 0;
    if (container) container.scrollTop = 0;
    container?.classList.toggle('catch-summary-modal', layout === 'catch-summary');
    container?.classList.toggle('bottle-letter-modal', layout === 'bottle-letter');
    container?.classList.toggle('sunken-page-modal', layout === 'sunken-page');
    container?.classList.toggle('drifting-casino-modal', this.activeModal === 'island_casino');
    container?.classList.toggle('mystery-companion-modal', this.activeModal === 'mystery-companion');
    container?.classList.toggle('journal-centered-dialog', title === "Angler's Almanac & Field Journal");
    container?.classList.toggle('shop-centered-dialog', this.activeModal==='shop');
    container?.classList.toggle('gem-shop-modal', ['gem-shop','gem-shop-preview','gem-shop-reveal','payment-history'].includes(this.activeModal));
    const overlayEl = document.getElementById('modal-overlay');
    if (overlayEl) {
      overlayEl.className = 'modal-overlay-visible';
      overlayEl.scrollTop = 0;
    }
    if (this.voyageObjective) this.voyageObjective.root.hidden = true;
    const focusTarget = container?.querySelector?.('#modal-close') || container;
    focusTarget?.focus?.({ preventScroll: true });
    // Automatic discoveries can open while Fleet Radio owns focus. Retry once
    // after the overlay's visibility transition has entered its visible state.
    const focusGeneration = this._modalFocusGeneration = (this._modalFocusGeneration || 0) + 1;
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => {
      if (this._modalFocusGeneration === focusGeneration && this.activeModal && document.getElementById('modal-overlay')?.classList.contains('modal-overlay-visible')) {
        focusTarget?.focus?.({ preventScroll: true });
        if (modalContent) modalContent.scrollTop = 0;
        if (container) container.scrollTop = 0;
      }
    });
  }

  closeModal() {
    stopCosmeticPresentation();stopCrateCelebration();
    document.getElementById('dive-loot-zoom-overlay')?.remove?.();
    if (this.aquariumOpen) { this.sanctuaryPage?.close(); return; }
    if (this.activeModal === 'sunkenPage' && this._sunkenPageReturnAction) {
      const returnAction = this._sunkenPageReturnAction;
      this._sunkenPageReturnAction = null;
      returnAction();
      return;
    }
    clearInterval(this._merchantTimer); this._merchantTimer = null;
    this.stopScoreboardUpdates();
    if (this.activeModal === 'bottleMessage' && this._bottleReturnAction) {
      const returnAction = this._bottleReturnAction;
      this._bottleReturnAction = null;
      returnAction();
      return;
    }
    soundManager.playButtonClick();
    const cleanup = this._activeModalCleanup;
    this._activeModalCleanup = null;
    this._lastHudSlowCheck = 0;

    const wasCrateModal = this.activeModal === 'crate_opening';
    const crateCtx = this._currentCrateContext;
    this._currentCrateContext = null;

    const wasCatchSummary = this.activeModal === 'catchSummary';
    const catchContinue = this._onCatchSummaryContinue;
    this._onCatchSummaryContinue = null;

    const isInventoryFlowModal = ['inventory', 'bulkSellConfirm', 'inspectItem', 'aquarium'].includes(this.activeModal);
    const returnToSummary = isInventoryFlowModal ? this._returnToCatchSummary : null;
    if (isInventoryFlowModal || wasCatchSummary) {
      this._returnToCatchSummary = null;
    }

    const suppressReset = Boolean(this._suppressNextDiveReset);
    this._suppressNextDiveReset = false;

    document.getElementById('modal-overlay').className = 'modal-overlay-hidden';
    this.activeModal = null;
    if (typeof cleanup === 'function') {
      cleanup(false);
    }
    // Restoration or chained transition reopened a modal; preserve the haul.
    if (this.activeModal) return;
    if (this._modalReturnFocus?.isConnected) {
      this._modalReturnFocus.focus?.({ preventScroll: true });
    }
    this._modalReturnFocus = null;
    const hasExplicitFollowup = Boolean(wasCatchSummary && catchContinue)
      || Boolean(wasCrateModal && crateCtx?.hook)
      || Boolean(isInventoryFlowModal && typeof returnToSummary === 'function');
    if (typeof this.onModalClosed === 'function') {
      this.onModalClosed({ skipDiveReset: suppressReset || hasExplicitFollowup });
    }
    if (wasCrateModal && crateCtx) {
      if (crateCtx.hook) this.openCatchSummary(crateCtx.hook, crateCtx.onContinue);
      else this.openInventory();
    } else if (isInventoryFlowModal && typeof returnToSummary === 'function') {
      returnToSummary();
    } else if (wasCatchSummary && catchContinue) {
      catchContinue();
    }
  }

  showCompanionArrival(petId, options = {}) {
    return showCompanionArrivalCard(petId, { save: this.saveSystem, ...options });
  }

  showNPCModal(npc, onOptionChosen, onDismiss = null) {
    this.activeModal = 'npc_encounter';
    let resolved = false;

    let optionsHtml = '';
    npc.options.forEach((opt, idx) => {
      const badgeHtml = opt.badge
        ? `<span class="npc-opt-badge ${/risk|gamble/i.test(opt.badge) ? 'is-risk' : 'is-perk'}">${opt.badge}</span>`
        : '';
      optionsHtml += `
        <button type="button" class="npc-option-card" data-idx="${idx}" aria-label="${escapeScoreboardText(opt.label)}" ${opt.disabled ? 'disabled' : ''}>
          <div class="npc-option-label">${escapeScoreboardText(opt.label)} ${badgeHtml}</div>
          <div class="npc-option-desc">${escapeScoreboardText(opt.desc)}</div>
        </button>
      `;
    });

    const portraitArt = NPC_PORTRAITS[npc.id] || (npc.id === 'lantern_keeper' ? NPC_PORTRAITS.lantern_keeper : NPC_PORTRAITS.drifting_merchant);
    const dismissButtonHtml = npc.dismissLabel
      ? `<button type="button" class="btn btn-outline npc-dismiss-btn" id="btn-npc-dismiss" style="margin-top: 14px; width: 100%;">${escapeScoreboardText(npc.dismissLabel)}</button>`
      : '';
    const contentHtml = `
      <div class="npc-encounter-modal">
        <div class="npc-header-bar" style="border-bottom: 2px solid ${npc.themeColor || '#38bdf8'};">
          <div class="npc-avatar-box npc-portrait-art" style="border-color: ${npc.themeColor || '#38bdf8'};">
            ${portraitArt}
          </div>
          <div class="npc-meta">
            <h3 class="npc-name" style="color: ${npc.themeColor || '#f8fafc'};">${npc.name}</h3>
            <div class="npc-title">${npc.title}</div>
          </div>
        </div>

        <div class="npc-speech-bubble">
          <p>“${escapeScoreboardText(npc.greeting)}”</p>
        </div>

        <div class="npc-options-section">
          <div class="npc-options-heading">Choose Your Course of Action:</div>
          <div class="npc-options-list">
            ${optionsHtml}
          </div>
          ${dismissButtonHtml}
        </div>
      </div>
    `;

    this.openModal(`Event: ${npc.name}`, contentHtml);
    this._activeModalCleanup = (isReplacing) => {
      if (!isReplacing && !resolved && typeof onDismiss === 'function') {
        resolved = true;
        onDismiss();
      }
    };

    const cards = document.querySelectorAll('.npc-option-card');
    cards.forEach((card) => {
      const handleSelect = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (resolved) return;
        const target = e.currentTarget || e.target.closest('.npc-option-card');
        const idx = parseInt(target?.dataset?.idx ?? '-1', 10);
        const chosenOpt = npc.options[idx];
        if (chosenOpt && onOptionChosen) {
          resolved = true;
          onOptionChosen(chosenOpt);
        }
      };
      card.addEventListener('click', handleSelect);
      card.addEventListener('pointerdown', (e) => e.stopPropagation());
      card.addEventListener('mousedown', (e) => e.stopPropagation());
      card.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
    });

    const dismissBtn = document.getElementById('btn-npc-dismiss');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.closeModal();
      });
      dismissBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
      dismissBtn.addEventListener('mousedown', (e) => e.stopPropagation());
    }
  }

  openRadio() {
    this.activeModal = 'radio';
    soundManager.playButtonClick();

    const activeStation = soundManager.getActiveStation();
    const save = this.saveSystem;
    save.data.unlockedSoundtracks ||= ['harbor_breeze', 'rainy_lighthouse', 'deep_blue'];

    const stations = [
      { id: 'harbor_breeze', name: 'Station 1: Harbor Breeze', desc: 'Sunny shoreline melodies and gentle swelling waves', icon: '🎸', cost: 0 },
      { id: 'rainy_lighthouse', name: 'Station 2: Rainy Lighthouse', desc: 'Soft rain, rolling thunder & a warm low foghorn', icon: '🌧️', cost: 0 },
      { id: 'deep_blue', name: 'Station 3: Deep Blue Reverie', desc: 'Slow underwater pads and drifting resonance', icon: '🫧', cost: 0 },
      { id: 'peaceful_lagoon', name: 'Soundtrack: Heavenly Calm', desc: 'Serene ambient strings, gentle harp notes and tranquil ripples', icon: '🕊️', cost: 3 },
      { id: 'zen_meditation', name: 'Soundtrack: Abyssal Meditation', desc: 'Tranquil harmonic chimes from the deep ocean trenches', icon: '🧘', cost: 4 },
      { id: 'tropical_solitude', name: 'Soundtrack: Tropical Warmth', desc: 'Bright island percussion and warm offshore breeze', icon: '🌴', cost: 3 },
      { id: 'ocean_waves', name: 'Soundtrack: Rhythmic Swell', desc: 'Lapping coastal waves and gentle seafoam whispers', icon: '🌊', cost: 3 },
      { id: 'midnight_current', name: 'Soundtrack: Midnight Current', desc: 'Dreamy night-tide synths drifting over dark water', icon: '🌙', cost: 15 },
      { id: 'celestial_disco', name: 'Soundtrack: Celestial Disco', desc: 'Upbeat cosmic funk groove and sparkling starlight basslines', icon: '🪩', cost: 5 },
    ];
    if (save.hasFrequency777?.()) {
      stations.push({ id: 'secret_777', name: 'Station 7.77: Phantom Frequency', desc: 'Strange numbers-station tones and deep trench whale-song unlocked from a drift bottle', icon: '📡', cost: 0 });
    }

    let html = `
      <div class="radio-modal-container">
        <p style="color:#94a3b8; font-size:0.85rem; margin-bottom:10px;">
          Tune your vessel's vintage brass radio to atmospheric soundscapes. Every station plays its own unique track, looping while you sail and fish.
        </p>
        <div style="display:flex; flex-direction:column; gap:10px;">
    `;

    stations.forEach(st => {
      const isActive = activeStation === st.id;
      const isUnlocked = st.cost === 0 || save.data.unlockedSoundtracks.includes(st.id);
      html += `
        <div class="radio-station-card ${isActive ? 'radio-station-active' : ''}" data-station="${st.id}" data-cost="${st.cost}" data-unlocked="${isUnlocked}" style="display:flex; align-items:center; gap:12px; padding:12px 14px; border-radius:10px; background:${isActive ? 'rgba(56,189,248,0.18)' : 'rgba(15,23,42,0.6)'}; border:1px solid ${isActive ? '#38bdf8' : 'rgba(255,255,255,0.08)'}; cursor:pointer; transition:all 0.2s ease;">
          <span class="radio-art-icon">${RADIO_ART[st.id] || st.icon}</span>
          <div style="flex:1;">
            <h4 style="margin:0 0 3px 0; color:#f8fafc; font-size:0.95rem;">${st.name} ${isActive ? '<span style="color:#38bdf8; font-size:0.75rem;">● ON AIR</span>' : ''}</h4>
            <p style="margin:0; font-size:0.78rem; color:#94a3b8;">${st.desc}</p>
          </div>
          <button class="btn ${isActive ? 'btn-primary' : isUnlocked ? 'btn-secondary' : 'btn-outline'} btn-sm">
            ${isActive ? 'Playing' : isUnlocked ? 'Tune In' : `💎 ${st.cost} Gems`}
          </button>
        </div>
      `;
    });

    html += `
        </div>
      </div>
    `;

    this.openModal('📻 Coastal Radio & Soundtracks', html);

    document.querySelectorAll('.radio-station-card').forEach(card => {
      card.addEventListener('click', async (e) => {
        const stId = e.currentTarget.dataset.station;
        const cost = parseInt(e.currentTarget.dataset.cost, 10) || 0;
        const isUnlocked = e.currentTarget.dataset.unlocked === 'true';

        if (!isUnlocked && cost > 0) {
          if (save.getGemBalance() < cost) {
            save.gemShop?.insufficient(cost);
            return;
          }
          if (await premiumPurchase(this, { kind: 'soundtrack', track: stId, cost })) {
            soundManager.startRadioStation(stId);
            this.openRadio();
          }
          return;
        }

        soundManager.startRadioStation(stId);
        this.openRadio();
      });
    });
  }

  showBottleMessage(message, returnToMessages = false, onReturn = null) {
    openBottleLetter(this, message, returnToMessages, onReturn);
  }

  openShop(tab = 'upgrades', { preserveTab = false } = {}) {
    const resolvedTab = preserveTab && ['upgrades', 'blessings'].includes(tab) ? tab : 'upgrades';
    this.shopActiveTab = resolvedTab;
    this.activeModal = 'shop';
    const save = this.saveSystem;
    this.openModal('Starlight Shop', renderProgressionShop(save, { activeTab: resolvedTab }));
    bindShopBrowse(this);
    this._activeModalCleanup = () => { this.shopBrowseAbort?.abort(); };
    bindProgressionReview(this);
    document.getElementById('shop-show-recommendation')?.addEventListener('click', e => {
      document.querySelector('.progression-shop')?.dispatchEvent(new Event('shop-reveal-recommendation'));
      const card = document.querySelector('[data-upgrade-card="' + e.currentTarget.dataset.target + '"]');
      const details = card?.closest('details'); if (details) details.open = true;
      card?.scrollIntoView({block:'center', behavior:globalThis.__starlightSettings?.reducedMotion?'instant':'smooth'}); card?.focus({preventScroll:true});
    });

    document.getElementById('shop-gems')?.addEventListener('click', () => save.gemShop?.open());

    document.getElementById('btn-shop-view-aquarium')?.addEventListener('click', () => {
      this.openAquariumModal();
    });

    document.querySelectorAll('[data-buy-blessing]').forEach(btn => {
      btn.addEventListener('click', () => {
        const blessingId = btn.dataset.buyBlessing;
        const res = save.purchaseTemporaryBlessing?.(blessingId);
        if (res?.ok) {
          soundManager.playRareChime();
          const secs = Math.max(30, Math.round((res.blessing.durationMs || 60000) / 1000));
          const durStr = secs % 60 === 0 ? `${Math.round(secs / 60)}m` : formatBlessingDuration(secs);
          this.showToast(`✨ ${res.blessing.name} activated for ${durStr}! (${res.remainingPurchases} left in rotation)`);
          this.updateHUD?.(null, this.gameState || 'SURFACE_IDLE');
          this.openShop('blessings', { preserveTab: true });
        } else if (res?.reason === 'insufficient-gold') {
          this.showToast(`Need ${res.needed.toLocaleString()} more Gold for this blessing.`);
        } else if (res?.reason === 'limit-reached') {
          this.showToast('Purchase limit reached for this rotation.');
        } else if (res?.reason === 'level-locked') {
          this.showToast(`Requires Angler Level ${res.reqLevel}.`);
        }
      });
    });

    document.querySelectorAll('.btn-upgrade').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const upgId = e.currentTarget.dataset.upgrade;
        const currentLvl = save.getUpgradeLevel(upgId);
        const upg = UPGRADE_DEFINITIONS[upgId];
        const nextTier = upg.tiers[currentLvl + 1];

        if (nextTier && canUnlockLegacy(save.data,upgId) && save.data.level >= nextTier.reqLevel && save.spendCoins(nextTier.cost)) {
          save.setUpgradeLevel(upgId, currentLvl + 1);

          // If seabedTraps was upgraded, sync trap count and storage
          if (upgId === 'seabedTraps' && save.data.traps) {
            save.data.traps.count = nextTier.trapCount || 1;
            save.data.traps.maxStorage = nextTier.maxStorage || 12;
            save.save();
          }

          soundManager.playUpgrade();
          if (upgId === 'seabedTraps' && currentLvl === 0) {
            this.showToast(`🪤 Purchased Seabed Drift Pots! Deployed ${nextTier.trapCount} pot in coastal waters.`);
          } else if (upgId === 'personalAquarium' && currentLvl === 0) {
            this.showToast(`🐠 Unlocked Personal Marine Aquarium! Open Aquarium from the game menu to view your tank.`);
          } else if (upgId === 'maritimeRadio' && currentLvl === 0) {
            const captainName = accountManager.getCurrentUser() || 'A new captain';
            this.chatManager?.sendBroadcast('[Fleet Radio]', `${captainName} has acquired a radio and joined the frequency!`);
            this.showToast(`📻 Shortwave Transceiver Installed! Fleet Radio is now online!`);
            this.showAccountChat();
          } else {
            this.showToast(upg.endgame ? `✧ ${upg.name} has awakened permanently.` : `✨ Upgraded ${upg.name} to Level ${currentLvl + 1}!`);
          }
          this.onUpgradePurchased?.();
          this.openShop('upgrades', { preserveTab: true });
        }
      });
    });

    document.querySelectorAll('.btn-upgrade-gem').forEach(button => {
      button.onclick = async () => {
        const upgId = button.dataset.upgrade;
        const currentLvl = save.getUpgradeLevel(upgId);
        const upg = UPGRADE_DEFINITIONS[upgId];
        const nextTier = upg?.tiers[currentLvl + 1];
        if (!nextTier) return;
        const gemCost = Math.max(1, Math.ceil(nextTier.cost / 600));

        if (save.getGemBalance() < gemCost) {
          save.gemShop?.insufficient(gemCost);
          return;
        }

        button.disabled = true;
        if (await premiumPurchase(this, { kind: 'upgrade', key: upgId, cost: gemCost })) {
          soundManager.playUpgrade();
          this.openShop('upgrades', { preserveTab: true });
        } else {
          button.disabled = false;
        }
      };
    });
  }

  openCatchSummary(hook, onContinue, storageOverflow = false) {
    this.voyageObjective?.action(hook.caughtItems.length ? 'land' : 'empty');
    this.activeModal = 'catchSummary';
    this._onCatchSummaryContinue = onContinue;
    this._returnToCatchSummary = null;
    soundManager.playCoin();

    const rodTier = UPGRADE_DEFINITIONS.fishingRod.tiers[this.saveSystem.getUpgradeLevel('fishingRod')] || UPGRADE_DEFINITIONS.fishingRod.tiers[0];
    const sellMultiplier = 1 + rodTier.sellBonus;
    const calcItemSellGold = (targetItem, rawBase) => {
      const effMult = this.saveSystem.getEffectiveSellMultiplier
        ? this.saveSystem.getEffectiveSellMultiplier(sellMultiplier, targetItem)
        : sellMultiplier * (this.saveSystem.getCoinBonusMultiplier?.() || 1) * (this.saveSystem.getRealmSaleMultiplier?.(targetItem) || 1);
      return Math.max(1, Math.round(rawBase * effMult));
    };

    let subtotal = 0;
    let subtotalGems = 0;
    let listHtml = '<div class="catch-summary-list">';
    const hasUnrestoredRelic = hook.caughtItems.some(i => i.isRelic && !i.restored);
    const soldIds = new Set(hook.caughtItems.filter(item => item._isSold).map(item => item.inventoryRef?.instanceId || item.instanceId || item._summaryId));
    const pagesOnly = hook.caughtItems.length > 0 && hook.caughtItems.every(item => item.isSunkenPage);
    const isStorageFull = !pagesOnly && (storageOverflow || this.saveSystem.isInventoryFull());

    if (hook.caughtItems.length === 0) {
      listHtml += `
        <div class="empty-catch">
          <div class="empty-icon" style="width:48px;height:48px;margin:0 auto 10px;">${MISC_ART.harvestBasket}</div>
          <p>The line surfaced without catches this dive!</p>
          <p class="empty-sub">Cast deeper into the Seven Seas to discover valuable fish and fossils.</p>
        </div>
      `;
    } else {
      const sortedCaught = sortDiveLootByRarity(hook.caughtItems);
      sortedCaught.forEach(({ item, origIdx: itemIdx }) => {
        if (item.isSunkenPage) return; // Display archived manuscripts in their own opening-paper cards.
        const isCrate = !!item.isCrate || item.category === 'crate';
        const isRelic = !!item.isRelic || item.category === 'relic';
        const isSellable = this.saveSystem.isItemSellable ? this.saveSystem.isItemSellable(item) : !isRelic;
        const baseVal = Number.isFinite(item.value) ? item.value : (item.loot && Number.isFinite(item.loot.coins) ? item.loot.coins : 350);
        const itemGems = isCrate || !isSellable ? 0 : (this.saveSystem.getItemGemValue ? this.saveSystem.getItemGemValue(item) : 0);
        const itemVal = !isSellable
          ? 0
          : itemGems > 0
          ? 0
          : (isCrate
            ? (item.unboxed ? (item.loot && Number.isFinite(item.loot.coins) ? Math.max(0, item.loot.coins) : 0) : calcItemSellGold(item, baseVal))
            : calcItemSellGold(item, baseVal));
        if (itemGems > 0) subtotalGems += itemGems;
        else if (isSellable) subtotal += itemVal;

        const isSafe = !!item.isSunkenSafe || item.category === 'safe' || item.id === 'sunken_safe';
        const isFossil = item.category === 'fossil' || item.type === 'fossil';
        const isTreasure = (item.isTreasure || item.category === 'treasure') && !isCrate && !isSafe;
        const isFish = !isCrate && !isRelic && !isFossil && !isTreasure && !isSafe;

        const itemRarity = item.rarity || item.species?.rarity || 'common';
        const rarityBadge = `<span class="rarity-tag rarity-${itemRarity}">${getLootRarityLabel(item)}</span>`;
        const shinyTag = (item.isShiny ? `<span class="shiny-tag"><svg viewBox="0 0 24 24" width="11" height="11" fill="#1e1b4b" style="vertical-align:middle;margin-right:2px;"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg>SHINY</span>` : '') + (item.isEcho ? '<span class="endgame-catch-tag">ABYSS ECHO</span>' : '');
        const fossilTag = isFossil ? `<span class="fossil-tag"><span style="display:inline-block;width:11px;height:11px;vertical-align:middle;margin-right:2px;">${JOURNAL_TAB_ART.fossils}</span>FOSSIL</span>` : '';
        const relicTag = isRelic ? `<span class="relic-tag" style="background:#854d0e;color:#fef08a;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;"><span style="display:inline-block;width:11px;height:11px;vertical-align:middle;margin-right:2px;">${JOURNAL_TAB_ART.relics}</span>${item.restored ? 'RESTORED' : 'RELIC'}</span>` : '';
        const crateTag = isCrate
          ? (item.unboxed
            ? `<span class="crate-tag" style="background:#10b981;color:#fff;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;">UNLOCKED</span>`
            : `<span class="crate-tag" style="background:#f59e0b;color:#1e293b;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;">UNOPENED</span>`)
          : '';
        const mythicTag = item.isMythic ? `<span class="mythic-tag" style="background:linear-gradient(135deg,#0891b2,#7e22ce,#db2777);color:#fdf4ff;border:1px solid #f0abfc;box-shadow:0 0 8px rgba(192,132,252,0.38);">MYTHIC</span>` : '';
        const illusionTag = isIllusionFish(item) ? '<span class="illusion-tag">Illusion fish</span>' : '';
        const crownTag = item.crown === 'gold'
          ? `<span class="crown-tag">GIANT RECORD</span>`
          : item.crown === 'silver'
          ? `<span class="crown-tag crown-silver">SILVER CROWN</span>`
          : '';
        const gradeBadge = item.gradeTier?.id === 'Monster'
          ? `<span class="grade-badge grade-monster" style="background:#b45309;color:#fef08a;border:1px solid #facc15;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:800;">MONSTER (3x)</span>`
          : item.gradeTier?.id === 'Trophy'
          ? `<span class="grade-badge grade-trophy" style="background:#6b21a8;color:#f5d0fe;border:1px solid #d8b4fe;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:800;">TROPHY (1.5x)</span>`
          : item.gradeTier?.id === 'Small'
          ? `<span class="grade-badge grade-small" style="background:#334155;color:#94a3b8;padding:2px 6px;border-radius:4px;font-size:10px;">Small</span>`
          : '';
        const aberrationTag = item.isAberration
          ? `<span class="aberration-tag" style="background:#581c87;color:#f3e8ff;border:1px solid #c084fc;padding:2px 6px;border-radius:4px;font-size:10px;font-weight:800;">ABERRATION (${item.aberrationMult || 4.0}x)</span>`
          : '';
        const rareTraitMeta = item.rareTrait ? getRareTraitMeta(item.rareTrait) : null;
        const rareTraitTag = rareTraitMeta
          ? `<span class="rare-trait-tag" style="background:${rareTraitMeta.bgColor};color:${rareTraitMeta.color};border:1px solid ${rareTraitMeta.borderColor};padding:2px 6px;border-radius:4px;font-size:10px;font-weight:800;">${rareTraitMeta.icon} ${rareTraitMeta.badge} (${rareTraitMeta.valueMult}x)</span>`
          : '';

        const instId = item.inventoryRef?.instanceId || item.instanceId || item._summaryId || (`catch_${itemIdx}`);
        item._summaryId = instId;

        // Custom artwork slot: real canvas for fish, bespoke vector illustration for crates, fossils, relics, and treasures
        let iconHtml = '';
        if (isFish) {
          iconHtml = `<canvas class="catch-item-canvas" id="catch-summary-canvas-${itemIdx}" width="112" height="88"></canvas>`;
        } else if (isCrate) {
          iconHtml = `<img class="chest-small-art" src="${chestThumbnail(item)}" alt="" width="64" height="52">`;
        } else if (treasureSvg(item)) {
          iconHtml = `<div class="catch-item-art-icon">${treasureSvg(item)}</div>`;
        } else if (isSafe) {
          iconHtml = `<div class="catch-item-art-icon" style="font-size: 2.2rem; display: flex; align-items: center; justify-content: center;">🔒</div>`;
        } else if (isFossil) {
          iconHtml = `<div class="catch-item-art-icon">${FOSSIL_ART.boneFragment || JOURNAL_TAB_ART.fossils}</div>`;
        } else if (isRelic) {
          iconHtml = `<canvas class="catch-item-canvas catch-relic-canvas" id="catch-summary-canvas-${itemIdx}" width="112" height="88"></canvas>`;
        } else if (isTreasure) {
          iconHtml = `<div class="catch-item-art-icon">${getTreasureArt(item) || `<span style="font-size:2.2rem;">${getSpeciesIcon(item)}</span>`}</div>`;
        } else {
          iconHtml = `<div class="catch-item-art-icon" style="font-size: 2.2rem; display: flex; align-items: center; justify-content: center;">${getSpeciesIcon(item)}</div>`;
        }

        listHtml += `
          <div class="catch-item-card rarity-border-${itemRarity}" id="catch-card-${instId}">
            <div class="catch-item-icon is-zoomable" role="button" tabindex="0" data-zoom-idx="${itemIdx}" title="Click to inspect" aria-label="Inspect ${escapeScoreboardText(item.name)}">
              ${iconHtml}
            </div>
            <div class="catch-item-details">
              <div class="catch-item-name"><span class="catch-item-title">${escapeScoreboardText(item.name)}</span><div class="catch-item-badges">${illusionTag} ${rareTraitTag} ${aberrationTag} ${gradeBadge} ${shinyTag} ${mythicTag} ${crownTag} ${fossilTag} ${relicTag} ${crateTag} ${rarityBadge}</div></div>
              <div class="catch-item-specs">
                ${
                  isCrate
                    ? `<span>Rank ${item.crateRank || 1} Mystery Loot Crate • ${item.unboxed ? `Loot: <strong>${item.loot?.name || 'Claimed'}</strong>` : 'Crack open to claim loot!'}</span>`
                    : item.isBottle || item.id === 'bottle'
                    ? `<span>Drift Message in a Bottle • Uncork to read secret note!</span>`
                    : !isTreasure && !isRelic && !isSafe && !isFossil
                    ? `<span><strong>${item.size || 0} cm</strong></span> <span>${item.weight || 0} kg</span> ${item.crown ? `<span>• Size Record</span>` : ''}`
                    : isRelic
                    ? `<span>Archaeological Artifact (${item.relicType?.era || 'Ancient'}) • ${item.restored ? 'Restored' : 'Needs Cleaning'}</span>`
                    : isFossil
                    ? `<span>Prehistoric Museum Specimen</span>`
                    : isSafe
                    ? `<span>Sunken Reinforced Lockbox</span>`
                    : `<span>Sunken Dredged Treasure</span>`
                }
              </div>
            </div>
            <div class="catch-item-price-side">
              <div class="catch-item-price">
                ${
                  isCrate
                    ? (item.unboxed
                      ? (item.loot && item.loot.coins !== undefined
                        ? (item.loot.coins >= 0 ? `+$${item.loot.coins.toLocaleString()}` : `-$${Math.abs(item.loot.coins)}`)
                        : 'Claimed')
                      : 'Unopened')
                    : item.isBottle || item.id === 'bottle'
                    ? '$0'
                    : isRelic
                    ? `<span style="color:#fbbf24;font-size:0.82rem;">🏺 Collectible · +${item.relicType?.restoredGems || 3}💎 on Restore</span>`
                    : itemGems > 0
                    ? `<span style="color:#67e8f9;">💎 +${itemGems} Gems</span>`
                    : `+$${itemVal.toLocaleString()}`
                }
              </div>
              ${!isCrate ? `
                <div class="catch-item-actions-row" id="catch-actions-${instId}">
                  ${item.isBottle || item.id === 'bottle' ? `
                    <button class="btn btn-sm btn-primary btn-catch-read-bottle" data-id="${instId}" style="background:#06b6d4; border-color:#0891b2; color:#fff;" title="Uncork and read message">
                      🍾 Read Message
                    </button>
                  ` : ''}
                  <button class="btn btn-sm btn-outline btn-catch-keep" data-id="${instId}" data-idx="${itemIdx}" title="Keep safe in tackle box">
                    <span class="catch-action-art">${MISC_ART.keepItem}</span> Keep
                  </button>
                  ${!(item.isBottle || item.id === 'bottle' || isRelic) ? `
                    <button class="btn btn-sm btn-buy btn-catch-sell" data-id="${instId}" data-idx="${itemIdx}" data-val="${itemVal}" data-gems="${itemGems}" title="${itemGems > 0 ? 'Sell immediately for Starlight Gems' : 'Sell immediately for gold'}">
                      <span class="catch-action-art">${MISC_ART.sellCoin}</span> Sell Now
                    </button>
                  ` : ''}
                </div>
              ` : ''}
            </div>
          </div>
        `;
      });
    }

    listHtml += '</div>';

    const liveInv = this.saveSystem.getInventory();
    const unboxedCrates = hook.caughtItems.filter(i => {
      if (!(i.isCrate || i.category === 'crate') || i.unboxed) return false;
      if (i.inventoryRef?.instanceId && (i.inventoryRef.unboxed || !liveInv.some(inv => inv.instanceId === i.inventoryRef.instanceId))) {
        i.unboxed = true;
        return false;
      }
      return true;
    });
    const hasBottles = hook.caughtItems.some(i => i.isBottle || i.id === 'bottle');
    let remainingGold = subtotal;
    let remainingGems = subtotalGems;
    const formatSummaryTotal = () => {
      if (remainingGems > 0 && remainingGold > 0) return `+$${remainingGold.toLocaleString()} · 💎 +${remainingGems} Gems`;
      if (remainingGems > 0) return `💎 +${remainingGems} Gems`;
      return `+$${remainingGold.toLocaleString()}`;
    };
    const summaryCapLvl = this.saveSystem.getUpgradeLevel('hookCapacity') || 0;
    const summaryCapTier = UPGRADE_DEFINITIONS.hookCapacity?.tiers?.[summaryCapLvl] || { capacity: 3 };
    const summaryMaxCap = Math.max(hook?.capacity || 3, summaryCapTier.capacity || 3) + (hook?.capacityBoost || 0);

    const firstCatches = Array.isArray(hook.firstCatchItems) ? hook.firstCatchItems : [];
    const firstCatchHtml = firstCatches.length > 0 ? (() => {
      const first = firstCatches[0];
      const sp = first.species || FISH_SPECIES.find(s => s.id === (first.speciesId || first.id)) || LEGENDARY_SPECIES.find(s => s.id === (first.speciesId || first.id)) || MYTHICAL_RARE_CREATURES.find(s => s.id === (first.speciesId || first.id)) || TIME_EVENT_SPECIES.find(s => s.id === (first.speciesId || first.id)) || first;
      const rKey = (sp.rarity || 'common').toLowerCase();
      const isRarePlus = rKey === 'rare' || rKey === 'epic' || rKey === 'legendary' || sp.isMythic || sp.isGodTier;
      const lore = getFirstCatchLore(sp);
      const seaInfo = FANTASY_SEAS.find(s => s.id === (sp.zone || 1));
      return `
        <div class="first-catch-spotlight rarity-border-${rKey} ${isRarePlus ? 'is-rare-discovery' : ''}" id="first-catch-spotlight">
          <div class="first-catch-header">
            <span class="first-catch-badge">${isRarePlus ? '★ RARE FIRST DISCOVERY ★' : '✨ FIRST CATCH UNLOCKED'}</span>
            ${firstCatches.length > 1 ? `<div class="first-catch-pager"><button type="button" class="btn btn-sm btn-secondary" id="btn-first-prev">‹</button><span id="first-catch-page-lbl">1 / ${firstCatches.length}</span><button type="button" class="btn btn-sm btn-secondary" id="btn-first-next">›</button></div>` : ''}
          </div>
          <div class="first-catch-body">
            <div class="first-catch-stage">
              <div class="first-catch-glow"></div>
              <canvas id="first-catch-reveal-canvas" width="220" height="136"></canvas>
            </div>
            <div class="first-catch-info">
              <h4 class="first-catch-title" id="first-catch-title">${escapeScoreboardText(first.name || sp.name || 'New Discovery')}</h4>
              <div class="first-catch-meta" id="first-catch-meta">${(sp.rarity || 'common').toUpperCase()} • ${seaInfo?.name || 'Seven Seas'} • ${first.size || 0} cm • ${first.weight || 0} kg</div>
              ${lore ? `<p class="first-catch-lore ${isRarePlus ? 'is-rare-lore' : ''}" id="first-catch-lore">${escapeScoreboardText(lore)}</p>` : ''}
            </div>
          </div>
        </div>
      `;
    })() : '';

    const modalBody = `
      <div class="summary-container">
      <div class="summary-scroll">
        ${isStorageFull ? `
          <div style="background: rgba(239, 68, 68, 0.22); border: 1.5px solid #ef4444; border-radius: 8px; padding: 10px 14px; margin-bottom: 14px; text-align: center; color: #fecaca; font-weight: 700; font-size: 0.95rem; box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);">
            You ran out of storage and need to sell items!
          </div>
        ` : ''}
        ${firstCatchHtml}
        <div class="summary-header-stats">
          <div class="stat-box">
            <span class="stat-label">Max Depth</span>
            <span class="stat-value">${hook.maxDepthReachedThisDive.toFixed(1)}m</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Line Catches</span>
            <span class="stat-value">${hook.caughtItems.length} / ${summaryMaxCap}</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Rod Bonus</span>
            <span class="stat-value">+${Math.round(rodTier.sellBonus * 100)}%</span>
          </div>
          ${hook.lastDiveComboCount >= 2 && hook.lastDiveComboBonus > 0 ? `
          <div class="stat-box" style="border-color:rgba(56,189,248,0.45);background:rgba(14,116,144,0.22);">
            <span class="stat-label">🔥 Clean Combo x${hook.lastDiveComboCount}</span>
            <span class="stat-value" style="color:#38bdf8;">+$${hook.lastDiveComboBonus.toLocaleString()}</span>
          </div>` : ''}
        </div>

        <div class="summary-tools">
          ${hasBottles ? '<button type="button" class="btn btn-secondary" id="btn-read-dive-bottles">Read Message</button>' : ''}
          ${unboxedCrates.length > 0 ? '<button type="button" class="btn btn-secondary" id="btn-open-crates">Open Crates</button>' : ''}
          ${hasUnrestoredRelic ? '<button type="button" class="btn btn-secondary" id="btn-restore-relic">Restoration Desk</button>' : ''}
          ${hook.caughtItems.some(item => item.species) ? `<button type="button" class="btn btn-secondary" id="share-best-catch"><span class="catch-action-art">${MISC_ART.trophyCup}</span> Create Catch Card</button>` : ''}
        </div>
        ${renderSunkenFinds(hook.caughtItems, this.saveSystem)}
        ${listHtml}
        </div>
        <div class="summary-footer">
          ${this.saveSystem.data.settings.firstCastStep === 'sell' && !this.saveSystem.data.settings.hideVoyageObjective ? '<p class="first-sale-prompt" role="status">First catch aboard! Sell All turns this haul into Gold for your first line upgrade. You can keep a favorite instead.</p>' : ''}
          <div class="total-earnings">
            <span>Haul Value:</span>
            <strong class="total-cash" id="summary-total-cash">${formatSummaryTotal()}</strong>
          </div>
          <div class="summary-actions">
            <button class="btn btn-primary" id="btn-keep-all-catches"><span class="summary-btn-art">${MISC_ART.keepAll}</span> ${pagesOnly ? 'Continue fishing' : 'Keep All'}</button>
            ${pagesOnly ? '' : `<button class="btn btn-buy" id="btn-sell-all-catches"><span class="summary-btn-art">${MISC_ART.sellAll}</span> Sell All</button>`}
            <button class="btn btn-secondary" id="btn-summary-inventory"><span class="summary-btn-art">${MISC_ART.viewInventory}</span> View Inventory</button>
          </div>
        </div>
      </div>
    `;

    this.openModal('Dive Completed', modalBody, 'catch-summary');
    bindSunkenFinds(this, () => this.openCatchSummary(hook, onContinue, storageOverflow));

    // Animate large First Catch Discovery specimen spotlight
    if (firstCatches.length > 0) {
      let fcIdx = 0;
      let fcAnimFrame = null;
      let fcTime = 0;
      const revealCanvas = document.getElementById('first-catch-reveal-canvas');
      const revealCtx = revealCanvas?.getContext?.('2d');
      let revealFish = null;

      const loadRevealItem = (idx) => {
        const entry = firstCatches[idx];
        const sp = entry?.species || FISH_SPECIES.find(s => s.id === (entry?.speciesId || entry?.id)) || LEGENDARY_SPECIES.find(s => s.id === (entry?.speciesId || entry?.id)) || MYTHICAL_RARE_CREATURES.find(s => s.id === (entry?.speciesId || entry?.id)) || TIME_EVENT_SPECIES.find(s => s.id === (entry?.speciesId || entry?.id)) || entry;
        revealFish = specimen(entry, (revealCanvas?.width || 220) / 2, (revealCanvas?.height || 136) / 2);
        if (revealFish) {
          revealFish.scale = Math.min(3.2, Math.max(2.15, (sp.scaleFactor || 1) * 2.15));
          if (sp.shape === 'mermaid' && revealCanvas) {
            revealFish.scale = Math.min(revealFish.scale, (revealCanvas.width - 18) / 148, (revealCanvas.height - 20) / 92);
          }
          if (sp.previewBounds && revealCanvas) revealFish.scale = Math.min(revealFish.scale,
            (revealCanvas.width - 12) / sp.previewBounds.width, (revealCanvas.height - 20) / sp.previewBounds.height);
          revealFish.direction = 1;
          revealFish.facingScale = 1;
        }
        const tEl = document.getElementById('first-catch-title');
        const mEl = document.getElementById('first-catch-meta');
        const lEl = document.getElementById('first-catch-lore');
        const pEl = document.getElementById('first-catch-page-lbl');
        const spot = document.getElementById('first-catch-spotlight');
        const rKey = (sp?.rarity || 'common').toLowerCase();
        const isRare = rKey === 'rare' || rKey === 'epic' || rKey === 'legendary' || sp?.isMythic || sp?.isGodTier;
        const seaInfo = FANTASY_SEAS.find(s => s.id === (sp?.zone || 1));
        if (tEl) tEl.textContent = entry?.name || sp?.name || 'New Discovery';
        if (mEl) mEl.textContent = `${(sp?.rarity || 'common').toUpperCase()}${isIllusionFish(entry) || isIllusionFish(sp) ? ' • Illusion fish' : ''} • ${seaInfo?.name || 'Seven Seas'} • ${entry?.size || 0} cm • ${entry?.weight || 0} kg`;
        if (lEl) {
          lEl.textContent = getFirstCatchLore(sp) || '';
          lEl.className = `first-catch-lore ${isRare ? 'is-rare-lore' : ''}`;
        }
        if (pEl) pEl.textContent = `${idx + 1} / ${firstCatches.length}`;
        if (spot) {
          spot.classList.remove('first-catch-pop');
          void spot.offsetWidth;
          spot.classList.add('first-catch-pop');
        }
      };

      const renderRevealFrame = () => {
        if (this.activeModal !== 'catchSummary' || !revealCtx || !revealCanvas) return;
        fcTime += 0.035;
        revealCtx.clearRect(0, 0, revealCanvas.width, revealCanvas.height);
        if (revealFish) {
          revealFish.wiggleTimer = fcTime * 2.2;
          revealFish.auraTime = fcTime;
          revealFish.x = revealCanvas.width / 2;
          revealFish.y = revealCanvas.height / 2 + Math.sin(fcTime * 1.8) * 5;
          revealFish.swimAngle = Math.cos(fcTime * 1.8) * 0.06;
          revealFish.render(revealCtx, 0);
        }
        if (typeof requestAnimationFrame === 'function') {
          fcAnimFrame = requestAnimationFrame(renderRevealFrame);
        }
      };

      loadRevealItem(0);
      if (revealCtx && revealCanvas) {
        if (typeof requestAnimationFrame === 'function') fcAnimFrame = requestAnimationFrame(renderRevealFrame);
        else renderRevealFrame();
      }
      document.getElementById('btn-first-prev')?.addEventListener('click', () => {
        fcIdx = (fcIdx - 1 + firstCatches.length) % firstCatches.length;
        loadRevealItem(fcIdx);
      });
      document.getElementById('btn-first-next')?.addEventListener('click', () => {
        fcIdx = (fcIdx + 1) % firstCatches.length;
        loadRevealItem(fcIdx);
      });
      this._activeModalCleanup = () => {
        if (fcAnimFrame && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(fcAnimFrame);
      };
    }

    // Helper to render any specimen neatly fitted & centered inside a target canvas without clipping
    const drawFittedSpecimen = (targetCanvas, targetCtx, item, pad = 6) => {
      const fish = specimen(item, targetCanvas.width / 2, targetCanvas.height / 2);
      if (!fish) return false;
      const isMermaid = fish.species?.shape === 'mermaid';
      const pb = fish.species?.previewBounds;
      fish.direction = 1;
      fish.facingScale = 1;
      fish.crown = null;
      fish.wiggleTimer = 0.9;
      if (item.hairColor) fish.hairColor = item.hairColor;
      if (item.tailColor) fish.tailColor = item.tailColor;

      // Try pixel-accurate bounding-box crop fit via offscreen scratch canvas (falls back cleanly in headless Node)
      if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
        try {
          const sw = isMermaid ? 260 : 224;
          const sh = isMermaid ? 168 : 144;
          const scratch = document.createElement('canvas');
          scratch.width = sw;
          scratch.height = sh;
          const sctx = scratch.getContext?.('2d', { willReadFrequently: true });
          if (sctx && typeof sctx.getImageData === 'function') {
            fish.x = sw / 2;
            fish.y = sh / 2;
            fish.scale = isMermaid ? 1.0 : 1.15;
            if (pb) fish.scale = Math.min(fish.scale, (sw - 16) / pb.width, (sh - 16) / pb.height);
            fish.render(sctx, 0);
            const data = sctx.getImageData(0, 0, sw, sh)?.data;
            if (data && data.length) {
              let left = sw, top = sh, right = -1, bottom = -1;
              for (let y = 0; y < sh; y++) {
                const row = y * sw;
                for (let x = 0; x < sw; x++) {
                  if (data[(row + x) * 4 + 3] > 12) {
                    if (x < left) left = x;
                    if (x > right) right = x;
                    if (y < top) top = y;
                    if (y > bottom) bottom = y;
                  }
                }
              }
              if (right >= left && bottom >= top) {
                const bw = right - left + 8;
                const bh = bottom - top + 8;
                const sx = Math.max(0, left - 4);
                const sy = Math.max(0, top - 4);
                const availW = Math.max(16, targetCanvas.width - pad * 2);
                const availH = Math.max(16, targetCanvas.height - pad * 2);
                const fit = Math.min(availW / bw, availH / bh);
                const dw = bw * fit;
                const dh = bh * fit;
                targetCtx.drawImage(scratch, sx, sy, Math.min(sw - sx, bw), Math.min(sh - sy, bh), (targetCanvas.width - dw) / 2, (targetCanvas.height - dh) / 2, dw, dh);
                return true;
              }
            }
          }
        } catch {
          // Fall through to direct scale-fitted draw
        }
      }

      fish.x = targetCanvas.width / 2;
      fish.y = targetCanvas.height / 2;
      let fitScale = isMermaid
        ? Math.min((targetCanvas.width - pad * 2) / 148, (targetCanvas.height - pad * 2) / 92)
        : 1.15;
      if (pb) {
        fitScale = Math.min(fitScale, (targetCanvas.width - pad * 2) / pb.width, (targetCanvas.height - pad * 2) / pb.height);
      }
      fish.scale = Math.max(0.35, fitScale);
      fish.render(targetCtx, 0);
      return true;
    };

    // Render authentic fish previews onto summary canvases with bulletproof fallback icon
    hook.caughtItems.forEach((item, itemIdx) => {
      const canvas = document.getElementById(`catch-summary-canvas-${itemIdx}`);
      if (!canvas || typeof canvas.getContext !== 'function') return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let drawn = false;
      try {
        if (item.isRelic || item.category === 'relic') {
          const relicType = item.relicType || RELIC_TYPES.find(r => r.id === (item.relicId || item.id) || r.name === item.name);
          if (relicType?.drawRestored) {
            ctx.save();
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.scale(1.15, 1.15);
            drawRelicArtifact(ctx, relicType, 0, !item.restored);
            ctx.restore();
            drawn = true;
          }
        } else {
          drawn = drawFittedSpecimen(canvas, ctx, item, 6);
        }
      } catch (err) {
        console.warn('Error drawing catch summary specimen canvas:', err);
      }
      if (!drawn) {
        ctx.font = '36px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(getSpeciesIcon(item), canvas.width / 2, canvas.height / 2);
      }
    });

    // Click-to-zoom on Dive Completed loot images with Catch Card button
    document.querySelectorAll('.catch-item-icon.is-zoomable').forEach((iconEl) => {
      const openZoom = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const idx = Number(iconEl.dataset.zoomIdx);
        const targetItem = hook.caughtItems[idx];
        if (targetItem) {
          this.openDiveLootZoom(targetItem, hook, onContinue, storageOverflow, drawFittedSpecimen);
        }
      };
      iconEl.addEventListener('click', openZoom);
      iconEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') openZoom(e);
      });
    });

    if (hasUnrestoredRelic) {
      const restoreBtn = document.getElementById('btn-restore-relic');
      if (restoreBtn) {
        restoreBtn.addEventListener('click', () => {
          const unrestored = hook.caughtItems.find(i => i.isRelic && !i.restored);
          if (unrestored) {
            this.openRestorationDesk(unrestored, () => {
              this.openCatchSummary(hook, onContinue);
            });
          }
        });
      }
    }

    document.getElementById('share-best-catch')?.addEventListener('click', () => {
      const ranked = hook.caughtItems.filter(item => item.species).sort((a, b) => b.value - a.value);
      if (!ranked.length) return;
      openCatchCard(this, ranked[0], accountManager.getCurrentUser() || 'Guest', () => this.openCatchSummary(hook, onContinue));
    });
    const cratesBtn = document.getElementById('btn-open-crates');
    if (cratesBtn) {
      cratesBtn.addEventListener('click', () => {
        this.openCratesModal(unboxedCrates, hook, onContinue);
      });
    }

    document.querySelectorAll('.btn-catch-read-bottle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const instId = e.currentTarget.dataset.id;
        const caught = hook.caughtItems.find(i => (i.inventoryRef?.instanceId === instId || i.instanceId === instId || i._summaryId === instId));
        const msg = caught?.bottleMessage || getRandomBottleMessage();
        this.showBottleMessage(msg, false, () => this.openCatchSummary(hook, onContinue, storageOverflow));
      });
    });

    document.getElementById('btn-read-dive-bottles')?.addEventListener('click', () => {
      const bottle = hook.caughtItems.find(i => i.isBottle || i.id === 'bottle');
      if (bottle) {
        const msg = bottle.bottleMessage || getRandomBottleMessage();
        this.showBottleMessage(msg, false, () => this.openCatchSummary(hook, onContinue, storageOverflow));
      }
    });

    // Individual Keep
    document.querySelectorAll('.btn-catch-keep').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const instId = e.currentTarget.dataset.id;
        const itemIdx = Number(e.currentTarget.dataset.idx);
        const item = hook.caughtItems.find((i, idx) => (i.inventoryRef?.instanceId === instId || i._summaryId === instId || idx === itemIdx));
        if (item && !item.inventoryRef) {
          const added = this.saveSystem.addItemToInventory(item);
          if (added) {
            item.inventoryRef = added;
          } else {
            this.showToast('⚠️ Tackle box is full! Sell some items first.', { dismissOnFishing: true });
            return;
          }
        }
        const actionsDiv = document.getElementById(`catch-actions-${instId}`);
        if (actionsDiv) {
          actionsDiv.innerHTML = `<span class="status-badge kept-badge"><span class="catch-action-art">${MISC_ART.keepItem}</span> In Tackle Box</span>`;
        }
        soundManager.playButtonClick();
      });
    });

    // Individual Sell
    document.querySelectorAll('.btn-catch-sell').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const instId = e.currentTarget.dataset.id;
        const itemIdx = Number(e.currentTarget.dataset.idx);
        if (soldIds.has(instId)) return;
        const item = hook.caughtItems.find((i, idx) => (i.inventoryRef?.instanceId === instId || i._summaryId === instId || idx === itemIdx));
        let soldGold = 0;
        let soldGems = 0;
        let soldItemName = item?.name || 'Catch';

        if (item?.inventoryRef?.instanceId) {
          const res = this.saveSystem.sellInventoryItem(item.inventoryRef.instanceId, sellMultiplier);
          if (res) {
            soldGold = res.gold;
            soldGems = res.gems || 0;
            soldItemName = res.item.name;
          } else {
            const liveItem = this.saveSystem.getInventory().find(inv => inv.instanceId === item.inventoryRef.instanceId);
            this.showToast(liveItem?.isLocked ? '🔒 This catch is locked and cannot be sold.' : 'That catch is no longer in your tackle box.');
          }
        } else if (item) {
          const itemGems = this.saveSystem.getItemGemValue ? this.saveSystem.getItemGemValue(item) : 0;
          if (itemGems > 0) {
            soldGems = itemGems;
            this.saveSystem.addGems(soldGems);
          } else {
            const baseVal = Number.isFinite(item.value) ? item.value : (item.loot && Number.isFinite(item.loot.coins) ? item.loot.coins : 350);
            soldGold = calcItemSellGold(item, baseVal);
            this.saveSystem.addCoins(soldGold);
          }
        }

        if (soldGold > 0 || soldGems > 0) {
          this.voyageObjective?.action('sell');
          soldIds.add(instId);
          if (item) item._isSold = true;
          soundManager.playCoin();
          const actionsDiv = document.getElementById(`catch-actions-${instId}`);
          if (actionsDiv) {
            const badgeText = soldGems > 0 ? `💎 Sold (+${soldGems} Gems)` : `Sold (+$${soldGold.toLocaleString()})`;
            actionsDiv.innerHTML = `<span class="status-badge sold-badge"><span class="catch-action-art">${MISC_ART.sellCoin}</span> ${badgeText}</span>`;
          }
          remainingGold = Math.max(0, remainingGold - soldGold);
          remainingGems = Math.max(0, remainingGems - soldGems);
          const totalEl = document.getElementById('summary-total-cash');
          if (totalEl) totalEl.textContent = formatSummaryTotal();
          this.showToast(
            soldGems > 0 ? `💎 Sold ${soldItemName} for +${soldGems} Gems!` : `🪙 Sold ${soldItemName} for +$${soldGold.toLocaleString()}!`,
            { dismissOnFishing: true }
          );
        }
      });
    });

    // Keep All Catches
    document.getElementById('btn-keep-all-catches')?.addEventListener('click', () => {
      soundManager.playButtonClick();
      let autoSoldTotal = 0;
      let autoSoldGems = 0;
      let autoSoldCount = 0;
      hook.caughtItems.forEach((item, itemIdx) => {
        if (item.isSunkenPage || item.isCrate || item._isSold) return;
        const instId = item.inventoryRef?.instanceId || item.instanceId || item._summaryId || (`catch_${itemIdx}`);
        if (soldIds.has(instId)) return;
        if (!item.inventoryRef) {
          const added = this.saveSystem.addItemToInventory(item);
          if (added) {
            item.inventoryRef = added;
          } else if (item.isRelic || (this.saveSystem.isItemSellable && !this.saveSystem.isItemSellable(item))) {
            // Preserve unique non-sellable relics in collection rather than liquidating them
            this.saveSystem.collectRelic?.(item);
          } else {
            const itemGems = this.saveSystem.getItemGemValue ? this.saveSystem.getItemGemValue(item) : 0;
            if (itemGems > 0) {
              this.saveSystem.addGems(itemGems);
              autoSoldGems += itemGems;
            } else {
              const baseVal = Number.isFinite(item.value) ? item.value : (item.loot && Number.isFinite(item.loot.coins) ? item.loot.coins : 350);
              const gold = calcItemSellGold(item, baseVal);
              this.saveSystem.addCoins(gold);
              autoSoldTotal += gold;
            }
            soldIds.add(instId);
            item._isSold = true;
            autoSoldCount++;
          }
        }
      });
      if (autoSoldCount > 0) {
        this.voyageObjective?.action('sell');
        soundManager.playCoin();
        const rewardSummary = [
          autoSoldTotal > 0 ? `+$${autoSoldTotal.toLocaleString()}` : '',
          autoSoldGems > 0 ? `+${autoSoldGems} Gems` : ''
        ].filter(Boolean).join(' & ');
        this.showToast(`⚠️ Tackle box full! Auto-sold ${autoSoldCount} overflow catches for ${rewardSummary}!`, { dismissOnFishing: true });
      }
      // closeModal owns the one continuation and suppresses the generic reset.
      this.closeModal();
    });

    // Sell All Catches Now (never sells unique non-sellable Relics)
    document.getElementById('btn-sell-all-catches')?.addEventListener('click', () => {
      let soldCount = 0;
      let totalSoldGold = 0;
      let totalSoldGems = 0;
      this.saveSystem.mutateAtomically(() => {
      hook.caughtItems.forEach((item, itemIdx) => {
        if (item.isSunkenPage || item.isCrate || item.isRelic || item.category === 'relic' || (this.saveSystem.isItemSellable && !this.saveSystem.isItemSellable(item))) return;
        const instId = item.inventoryRef?.instanceId || item.instanceId || item._summaryId || (`catch_${itemIdx}`);
        if (soldIds.has(instId) || item._isSold) return;

        let gold = 0;
        let gems = 0;
        if (item.inventoryRef?.instanceId) {
          const res = this.saveSystem.sellInventoryItem(item.inventoryRef.instanceId, sellMultiplier);
          if (res) {
            gold = res.gold;
            gems = res.gems || 0;
          }
        } else {
          const itemGems = this.saveSystem.getItemGemValue ? this.saveSystem.getItemGemValue(item) : 0;
          if (itemGems > 0) {
            gems = itemGems;
            this.saveSystem.addGems(gems);
          } else {
            const baseVal = Number.isFinite(item.value) ? item.value : (item.loot && Number.isFinite(item.loot.coins) ? item.loot.coins : 350);
            gold = calcItemSellGold(item, baseVal);
            this.saveSystem.addCoins(gold);
          }
        }

        if (gold > 0 || gems > 0) {
          soldIds.add(instId);
          item._isSold = true;
          soldCount++;
          totalSoldGold += gold;
          totalSoldGems += gems;
        }
      });
      });
      if (soldCount > 0) {
        this.voyageObjective?.action('sell');
        soundManager.playCoin();
        const parts = [];
        if (totalSoldGold > 0) parts.push(`+$${totalSoldGold.toLocaleString()}`);
        if (totalSoldGems > 0) parts.push(`💎 +${totalSoldGems} Gems`);
        this.showToast(`🪙 Sold ${soldCount} catches for ${parts.join(' & ')}!`, { dismissOnFishing: true });
      } else if (hook.caughtItems.some(i => i.isCrate && i.unboxed)) {
        this.showToast('🪙 Crate loot has been claimed and added to your purse!');
      }
      // closeModal owns the one continuation and suppresses the generic reset.
      this.closeModal();
    });

    // View Inventory (remember return callback so X inside Inventory brings player back to Dive Completed)
    document.getElementById('btn-summary-inventory')?.addEventListener('click', () => {
      const returnFn = () => this.openCatchSummary(hook, onContinue, Boolean(storageOverflow));
      this._onCatchSummaryContinue = null;
      this._suppressNextDiveReset = true;
      this.closeModal();
      this._returnToCatchSummary = returnFn;
      this.openInventory();
    });
  }

  openDiveLootZoom(item, hook, onContinue, storageOverflow = false, drawFittedSpecimen = null) {
    if (typeof document === 'undefined' || !document.body || !item) return;
    document.getElementById('dive-loot-zoom-overlay')?.remove();

    const isCrate = !!item.isCrate || item.category === 'crate';
    const isRelic = !!item.isRelic || item.category === 'relic';
    const isSafe = !!item.isSunkenSafe || item.category === 'safe' || item.id === 'sunken_safe';
    const isFossil = item.category === 'fossil' || item.type === 'fossil';
    const isTreasure = (item.isTreasure || item.category === 'treasure') && !isCrate && !isSafe;
    const isFish = !isCrate && !isRelic && !isFossil && !isTreasure && !isSafe;
    const canMakeCatchCard = Boolean(item.species || (isFish && specimen(item, 100, 100)));

    const itemRarity = item.rarity || item.species?.rarity || 'common';
    const rarityLabel = getLootRarityLabel(item);
    const metaParts = [];
    if (isFish) {
      if (item.size) metaParts.push(`${item.size} cm`);
      if (item.weight) metaParts.push(`${item.weight} kg`);
    } else if (isCrate) {
      metaParts.push(`Rank ${item.crateRank || 1} Supply Crate`);
    } else if (isRelic) {
      metaParts.push(item.restored ? 'Restored Relic' : 'Unrestored Relic');
    } else if (isFossil) {
      metaParts.push('Prehistoric Specimen');
    } else if (isTreasure) {
      metaParts.push('Sunken Treasure');
    }
    const lore = item.lore || item.species?.lore || (isCrate ? crateDescription(item) : '');

    let stageHtml = '';
    if (isFish || isRelic) {
      stageHtml = `<canvas id="dive-loot-zoom-canvas" width="360" height="230"></canvas>`;
    } else if (isCrate) {
      stageHtml = `<img class="dive-loot-zoom-img" src="${chestThumbnail(item)}" alt="${escapeScoreboardText(item.name)}" width="216" height="180">`;
    } else if (treasureSvg(item)) {
      stageHtml = `<div class="dive-loot-zoom-svg">${treasureSvg(item)}</div>`;
    } else if (isFossil) {
      stageHtml = `<div class="dive-loot-zoom-svg">${FOSSIL_ART.boneFragment || JOURNAL_TAB_ART.fossils}</div>`;
    } else if (isTreasure) {
      stageHtml = `<div class="dive-loot-zoom-svg">${getTreasureArt(item) || ''}</div>`;
    }

    const overlay = document.createElement('div');
    overlay.id = 'dive-loot-zoom-overlay';
    overlay.className = 'dive-loot-zoom-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', `${item.name || 'Loot'} enlarged preview`);
    overlay.innerHTML = `
      <div class="dive-loot-zoom-card rarity-border-${itemRarity}">
        <div class="dive-loot-zoom-header">
          <div class="dive-loot-zoom-title-wrap">
            <span class="rarity-tag rarity-${itemRarity}">${rarityLabel}</span>
            <h3 class="dive-loot-zoom-title">${escapeScoreboardText(item.name || 'Catch')}</h3>
          </div>
          <button type="button" class="dive-loot-zoom-close" id="btn-dive-loot-zoom-close" aria-label="Close preview">&times;</button>
        </div>
        <div class="dive-loot-zoom-stage">
          ${stageHtml}
        </div>
        ${metaParts.length ? `<div class="dive-loot-zoom-meta">${escapeScoreboardText(metaParts.join(' • '))}</div>` : ''}
        ${lore ? `<p class="dive-loot-zoom-lore">${escapeScoreboardText(lore)}</p>` : ''}
        <div class="dive-loot-zoom-actions">
          ${canMakeCatchCard ? `<button type="button" class="btn btn-primary" id="btn-zoom-create-catch-card"><span class="catch-action-art">${MISC_ART.trophyCup}</span> Create Catch Card</button>` : ''}
          <button type="button" class="btn btn-secondary" id="btn-zoom-done">Close</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const closeZoom = () => {
      document.removeEventListener('keydown', onKeyDown);
      overlay.remove();
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeZoom();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeZoom();
    });
    overlay.querySelector('#btn-dive-loot-zoom-close')?.addEventListener('click', closeZoom);
    overlay.querySelector('#btn-zoom-done')?.addEventListener('click', closeZoom);

    if (canMakeCatchCard) {
      overlay.querySelector('#btn-zoom-create-catch-card')?.addEventListener('click', () => {
        closeZoom();
        openCatchCard(this, item, accountManager.getCurrentUser() || 'Guest', () => this.openCatchSummary(hook, onContinue, storageOverflow));
      });
    }

    const zoomCanvas = overlay.querySelector('#dive-loot-zoom-canvas');
    if (zoomCanvas && typeof zoomCanvas.getContext === 'function') {
      const zctx = zoomCanvas.getContext('2d');
      if (zctx) {
        zctx.clearRect(0, 0, zoomCanvas.width, zoomCanvas.height);
        if (isRelic) {
          const relicType = item.relicType || RELIC_TYPES.find(r => r.id === (item.relicId || item.id) || r.name === item.name);
          if (relicType?.drawRestored) {
            zctx.save();
            zctx.translate(zoomCanvas.width / 2, zoomCanvas.height / 2);
            zctx.scale(2.4, 2.4);
            drawRelicArtifact(zctx, relicType, 0, !item.restored);
            zctx.restore();
          }
        } else if (typeof drawFittedSpecimen === 'function') {
          drawFittedSpecimen(zoomCanvas, zctx, item, 14);
        } else {
          const fish = specimen(item, zoomCanvas.width / 2, zoomCanvas.height / 2);
          if (fish) {
            fish.scale = fish.species?.shape === 'mermaid' ? 1.8 : 2.1;
            fish.direction = 1;
            fish.facingScale = 1;
            fish.render(zctx, 0);
          }
        }
      }
    }
  }

  // Mystery Loot Crate Unboxing Modal & Drop Preview
  // Mystery Loot Crate Unboxing Modal
  openCratesModal(crates, hook, onContinue) {
    this.activeModal = 'crate_opening';
    this._currentCrateContext = { hook, onContinue };

    if (!crates || crates.length === 0) {
      this._currentCrateContext = null;
      if (hook) this.openCatchSummary(hook, onContinue);
      else this.openInventory();
      return;
    }

    const currentCrate = crates[0];
    const rank = currentCrate.crateRank || 1;
    const rankInfo = CRATE_RANKS.find((r) => r.rank === rank) || CRATE_RANKS[0];
    const preview = getCrateDropPreview(rank, this.saveSystem);

    const modalBody = `
      <div class="crate-unboxing-panel" style="text-align:center;padding:20px 10px">
        <div style="font-size: 0.85rem; text-transform: uppercase; color: ${RARITY_CONFIG[rankInfo.rarity]?.color || '#cbd5e1'}; font-weight: 800; letter-spacing: 1px; margin-bottom: 6px;">
          Rank ${rankInfo.rank} Mystery Crate (${crates.length} Remaining)
        </div>
        <h3 style="margin: 0 0 12px 0; color: #f8fafc; font-size: 1.35rem;">${currentCrate.name || rankInfo.name}</h3>

        <div id="crate-display-stage" style="margin: 20px auto; width: 140px; height: 140px; background: radial-gradient(circle, rgba(245, 158, 11, 0.2) 0%, rgba(15, 23, 42, 0) 70%); display: flex; align-items: center; justify-content: center; border-radius: 50%;">
          <span id="crate-icon-anim" style="font-size: 4.8rem; filter: drop-shadow(0 6px 16px rgba(0,0,0,0.6)); transition: transform 0.2s;">
            ${crateArtwork(rank, currentCrate)}
          </span>
        </div>
        <div id="crate-beat-banner" class="crate-beat-banner" aria-live="polite"></div>

        <!-- CS:GO Horizontal Spinning Reel Stage -->
        <div class="gacha-reel-container" id="gacha-reel-viewport">
          <div class="gacha-reel-pointer"></div>
          <div class="gacha-reel-strip" id="gacha-reel-track">
            <!-- Populated dynamically on spin -->
            <div class="gacha-reel-placeholder">
              <div class="gacha-placeholder-art">${crateArtwork(rank, currentCrate)}</div>
            </div>
          </div>
        </div>

        <p id="crate-status-desc" style="color: #cbd5e1; font-size: 0.92rem; max-width: 420px; margin: 12px auto; line-height: 1.4;">
          ${currentCrate.lore || rankInfo.desc}
        </p>

        <div id="crate-loot-result" style="display: none; margin-bottom: 16px;"></div>

        <div class="crate-actions">
          <button class="btn btn-primary" id="btn-crack-crate" style="padding: 12px 28px; font-size: 1.05rem; font-weight: 800; background: #eab308; color: #1e293b; border-color: #ca8a04; cursor: pointer; transition: all 0.2s ease;">
            Unlatch &amp; Open Crate
          </button>
        </div>
        <details class="crate-preview"><summary>Potential rewards</summary>${crateRewardGallery(rank, this.saveSystem)}</details><details class="crate-preview crate-drop-inspect"><summary>Inspect drop table</summary><div class="crate-odds-table"><table><thead><tr><th>Reward</th><th>Chance</th><th>Gold</th><th>XP</th></tr></thead><tbody>${Object.values(preview.tables).flatMap(items=>items.map(item=>`<tr><td>${item.name}</td><td>${item.chance.toFixed(4)}%</td><td>${item.coins.toLocaleString()}</td><td>${item.xp}</td></tr>`)).join('')}</tbody></table></div></details>
      </div>
    `;

    this.openModal(`Opening ${rankInfo.name}`, modalBody);

    document.getElementById('btn-inspect-crate-drops')?.addEventListener('click', () => {
      this.openCrateDropPreviewModal(rankInfo.rank, () => {
        this.openCratesModal(crates, hook, onContinue);
      });
    });

    const crackBtn = document.getElementById('btn-crack-crate');
    if (crackBtn) {
      crackBtn.onclick = () => {
        crackBtn.disabled = true;
        const track = document.getElementById('gacha-reel-track');
        const iconEl = document.getElementById('crate-icon-anim');
        const descEl = document.getElementById('crate-status-desc');
        const resultEl = document.getElementById('crate-loot-result');

        if (currentCrate.unboxed || (!hook && !this.saveSystem.getInventory().includes(currentCrate))) return;

        // Local catch economy is committed before its presentation animation.
        const loot = this.saveSystem.mutateAtomically(() => {
        const loot = rollCrateLoot(currentCrate.crateRank, this.saveSystem);
        const realmReward = Number.isFinite(currentCrate.rewardMultiplier) && currentCrate.rewardMultiplier > 0 ? currentCrate.rewardMultiplier : 1;
        loot.coins = Number.isFinite(loot.coins) ? Math.round(loot.coins * realmReward) : 350;
        loot.xp = Number.isFinite(loot.xp) ? Math.round(loot.xp * Math.min(5, Math.sqrt(realmReward))) : 50;
        currentCrate.unboxed = true;
        currentCrate.loot = loot;
        const storedCrateId = currentCrate.instanceId || currentCrate.inventoryRef?.instanceId;
        if (storedCrateId) this.saveSystem.removeItemFromInventory(storedCrateId);
        currentCrate.value = 0;

            this.saveSystem.data.gems = (this.saveSystem.data.gems || 0) + (loot.gems || 0);
            if (loot.gems) this.showToast(`Rare crate find: +${loot.gems} gem!`);
            // Apply coins, XP, and timed boost consumables
            this.saveSystem.adjustCoins(loot.coins);
            this.saveSystem.addXp(loot.xp);
            if (loot.bonusBuff && typeof this.saveSystem.addBuff === 'function') {
              this.saveSystem.addBuff(loot.bonusBuff.id, loot.bonusBuff.durationMs || 240000);
            }

            // Unlock cosmetics if rolled
            if (loot.bonusBobber) {
              if (!this.saveSystem.data.unlockedBobbers) this.saveSystem.data.unlockedBobbers = [];
              if (!this.saveSystem.data.unlockedBobbers.includes(loot.bonusBobber.id)) {
                this.saveSystem.data.unlockedBobbers.push(loot.bonusBobber.id);
                this.saveSystem.save();
              }
            }

            // Record fossil if rolled
            if (loot.bonusFossil && !this.saveSystem.data.fossils?.[loot.bonusFossil.id]) {
              if (!this.saveSystem.data.fossils) this.saveSystem.data.fossils = {};
              if (!this.saveSystem.data.fossils[loot.bonusFossil.id]) {
                this.saveSystem.data.fossils[loot.bonusFossil.id] = { count: 0, firstFoundAt: Date.now() };
              }
              this.saveSystem.data.fossils[loot.bonusFossil.id].count += 1;
              this.saveSystem.data.stats.totalFossilsCollected = Object.keys(this.saveSystem.data.fossils).length;
              this.saveSystem.save();
            }

            // Stats & Quests
            this.saveSystem.data.stats.totalCratesOpened = (this.saveSystem.data.stats.totalCratesOpened || 0) + 1;
            this.saveSystem.save();

            if (this.questSystem) {
              this.questSystem.dispatch({ type: 'catch_crate', item: currentCrate, loot });
              this.questSystem.dispatch({ type: 'open_crate', item: currentCrate, loot });
            }


        if (loot.isDivine) this.saveSystem.data.lastRarePull = { id: crypto.randomUUID(), name: loot.name };
        return loot;
        });
        // A longer reel leaves room for the extended deceleration.
        const winningIndex = 44;
        const stripItems = [];
        const allPossible = [...preview.tables.superGood, ...preview.tables.fair, ...preview.tables.superBad];

        for (let i = 0; i < 55; i++) {
          if (i === winningIndex) {
            stripItems.push(loot);
          } else {
            let sample = Math.random() * 100;
            const randItem = allPossible.find(item => (sample -= item.chance) < 0) || allPossible[allPossible.length - 1];
            stripItems.push(randItem);
          }
        }

        // Render carousel cards in track using bespoke item SVG artwork
        if (track) {
          track.innerHTML = stripItems.map((item, idx) => {
            const grade = item.grade || (item.coins > 300 ? 'super_good' : item.coins < 0 ? 'super_bad' : 'fair');
            const borderColor = grade === 'super_good' ? '#c084fc' : grade === 'super_bad' ? '#ef4444' : '#38bdf8';
            return `
              <div class="gacha-reel-card" ${idx === winningIndex ? 'data-winning="true"' : ''} style="border-bottom: 4px solid ${borderColor};">
                <span class="gacha-card-icon gacha-card-art">${getCrateLootArt(item, grade)}</span>
                <span class="gacha-card-name">${(item.name || 'Loot').substring(0, 18)}</span>
              </div>
            `;
          }).join('');
        }

        // Animate the horizontal reel after a short deck-opening beat (latch -> sea light -> themed flourish)
        const winner = track?.querySelector('[data-winning]');
        const cards = track?.querySelectorAll('.gacha-reel-card');
        const cardWidth = cards?.length > 1 ? cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left : 110;
        const viewportWidth = track?.parentElement?.clientWidth || 460;
        const winnerCenter = winner && track ? winner.getBoundingClientRect().left - track.getBoundingClientRect().left + winner.getBoundingClientRect().width / 2 : winningIndex * cardWidth;
        const targetScroll = winnerCenter - viewportWidth / 2;

        const reducedMotion = Boolean(globalThis.__starlightSettings?.reducedMotion)
          || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const beatBanner = document.getElementById('crate-beat-banner');
        const seaTheme = crateSeaTheme(currentCrate, rank);
        const material = crateMaterialKind(rank);
        const stageEl = document.getElementById('crate-display-stage');
        if (stageEl) {
          stageEl.style.background = `radial-gradient(circle, ${seaTheme.beam}44 0%, rgba(15, 23, 42, 0) 70%)`;
        }
        const materialBeatNote = material === 'wood'
          ? 'The latch snaps — sand and a cork bobber spill across the deck.'
          : material === 'iron'
          ? 'The iron clasp clinks loose in a bright shower of sparks.'
          : material === 'celestial'
          ? 'The seal parts and opens onto a bright star.'
          : seaTheme.label;
        if (beatBanner) beatBanner.textContent = materialBeatNote;
        playCrateOpeningBeat(currentCrate, rank, iconEl || stageEl, soundManager);

        let spinInterval = null;
        const startSpin = () => {
        if (!track?.isConnected) return;
        document.getElementById('gacha-reel-viewport')?.classList.add('crate-spinning');
        soundManager.playCast();
        let scrollPos = 0;
        let lastTickCard = -1;
        const startTime = Date.now();
        const spinDuration = reducedMotion ? 1 : 5000;

        spinInterval = setInterval(() => {
          const elapsed = Date.now() - startTime;
          if (!track?.isConnected) { clearInterval(spinInterval); return; }
          const progress = Math.min(1, elapsed / spinDuration);
          // Ease-out cubic curve
          const easeProgress = 1 - Math.pow(1 - progress, 3.2);
          scrollPos = targetScroll * easeProgress;

          if (track) {
            track.style.transform = `translateX(-${scrollPos}px)`;
          }

          // Suspenseful ticking audio
          const currentCardIdx = Math.floor((scrollPos + viewportWidth / 2) / cardWidth);
          if (currentCardIdx !== lastTickCard && currentCardIdx < stripItems.length) {
            lastTickCard = currentCardIdx;
            try { soundManager.playReelClick(0.8); } catch (e) {}
          }

          if (progress >= 1) {
            clearInterval(spinInterval);

            document.getElementById('gacha-reel-viewport')?.classList.remove('crate-spinning');
            playCrateCelebration(loot, rank, winner, currentCrate);
            winner?.classList.add('gacha-winning-card');
            // Reel stopped on winner!
            const isJackpot = loot.grade === 'super_good';
            const isBad = loot.grade === 'super_bad';
            soundManager.playChestOpen(isJackpot);
            playTreasureCosmetic(this.saveSystem,winner||document.getElementById('crate-icon-anim'));

            if (descEl) descEl.style.display = 'none';
            if (beatBanner) {
              beatBanner.textContent = isBad
                ? 'Brine splashes across the deck as the lid rattles wide!'
                : seaTheme.label;
            }

            let gradeTag = '';
            let borderColor = 'rgba(255, 255, 255, 0.15)';
            let bgGlow = 'rgba(15, 23, 42, 0.8)';
            if(loot.isDivine){gradeTag='<span class="crate-divine-title">DIVINE STARLIGHT</span>';borderColor='#f6df9b';bgGlow='rgba(199,170,90,.2)';}else if (isJackpot) {
              gradeTag = '<span style="background: #eab308; color: #1e293b; font-weight: 800; padding: 4px 14px; border-radius: 999px; font-size: 0.85rem; letter-spacing: 0.5px;">SUPER GOOD LOOT</span>';
              borderColor = '#f59e0b';
              bgGlow = 'rgba(245, 158, 11, 0.18)';
            } else if (isBad) {
              gradeTag = '<span style="background: #ef4444; color: #ffffff; font-weight: 800; padding: 4px 14px; border-radius: 999px; font-size: 0.85rem; letter-spacing: 0.5px;">SEA MISCHIEF</span>';
              borderColor = '#ef4444';
              bgGlow = 'rgba(239, 68, 68, 0.18)';
            } else {
              gradeTag = '<span style="background: #38bdf8; color: #0f172a; font-weight: 800; padding: 4px 14px; border-radius: 999px; font-size: 0.85rem; letter-spacing: 0.5px;">FAIR SALVAGE</span>';
              borderColor = '#38bdf8';
              bgGlow = 'rgba(56, 189, 248, 0.12)';
            }

            resultEl.style.display = 'block';
            resultEl.innerHTML = `
              <div style="border: 2px solid ${borderColor}; background: ${bgGlow}; border-radius: 12px; padding: 18px; margin-top: 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.4); animation: gachaWinnerPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);">
                <div style="margin-bottom: 8px;">${gradeTag}</div>
                <div class="gacha-winner-art">${getCrateLootArt(loot, loot.grade)}</div>
                <h4 style="margin: 0 0 6px 0; font-size: 1.3rem; color: #f8fafc;">${loot.name}</h4>
                <p style="margin: 0 0 10px 0; font-size: 0.95rem; font-weight: 600; color: ${isBad ? '#fca5a5' : '#fef08a'};">${loot.headline}</p>
                <p style="margin: 0 0 14px 0; font-size: 0.88rem; color: #94a3b8; font-style: italic; line-height: 1.4;">"${loot.flavor}"</p>
                <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; font-size: 0.95rem; font-weight: 700;">
                  <span style="background: rgba(16, 185, 129, 0.15); border: 1px solid ${loot.coins >= 0 ? '#4ade80' : '#ef4444'}; color: ${loot.coins >= 0 ? '#4ade80' : '#ef4444'}; padding: 4px 12px; border-radius: 999px;">
                    ${loot.coins >= 0 ? `+${loot.coins.toLocaleString()}` : `-${Math.abs(loot.coins)}`} Coins ${loot.gems ? ` · +${loot.gems} Gems` : ''}
                  </span>
                  <span style="background: rgba(56, 189, 248, 0.15); border: 1px solid #38bdf8; color: #38bdf8; padding: 4px 12px; border-radius: 999px;">
                    +${loot.xp} XP
                  </span>
                  ${loot.bonusBuff ? `<span style="background: rgba(250, 204, 21, 0.18); border: 1px solid #fde047; color: #fef08a; padding: 4px 12px; border-radius: 999px;">${loot.bonusBuff.label} Activated</span>` : ''}
                  ${loot.bonusBobber ? `<span style="background: rgba(234, 179, 8, 0.15); border: 1px solid #facc15; color: #fde047; padding: 4px 12px; border-radius: 999px;">Unlocked ${loot.bonusBobber.name}</span>` : ''}
                  ${loot.bonusFossil ? `<span style="background: rgba(168, 85, 247, 0.15); border: 1px solid #c084fc; color: #e9d5ff; padding: 4px 12px; border-radius: 999px;">Fossil: ${loot.bonusFossil.name}</span>` : ''}
                  ${loot.bonusSkeleton ? `<span style="background: rgba(249, 115, 22, 0.15); border: 1px solid #fb923c; color: #fed7aa; padding: 4px 12px; border-radius: 999px;">+1 ${loot.bonusSkeleton.name}</span>` : ''}
                </div>
              </div>
            `;

            crates.shift(); // remove opened crate
            // Next button
            if (crates.length > 0) {
              crackBtn.disabled = false;
              crackBtn.textContent = `Open Next Crate (${crates.length} Remaining)`;
              crackBtn.onclick = () => {
                this.openCratesModal(crates, hook, onContinue);
              };
            } else {
              crackBtn.disabled = false;
              crackBtn.textContent = 'Continue';
              crackBtn.onclick = () => {
                this._currentCrateContext = null;
                this.updateHUD?.();
                if (loot && Number.isFinite(loot.coins)) {
                  this.showToast(`Claimed crate reward: ${loot.coins >= 0 ? `+$${loot.coins.toLocaleString()}` : `-$${Math.abs(loot.coins)}`} Gold`);
                }
                if (hook) this.openCatchSummary(hook, onContinue);
                else this.openInventory();
              };
            }
          }
        }, 16);
        };
        const beatTimer = reducedMotion ? null : setTimeout(startSpin, 620);
        if (reducedMotion) startSpin();
        this._activeModalCleanup = () => {
          if (beatTimer) clearTimeout(beatTimer);
          if (spinInterval) clearInterval(spinInterval);
          stopCrateCelebration();
        };
      };
    }
  }

  // Interactive drop preview modal showing tables and tier pull percentages
  openCrateDropPreviewModal(crateRank, onBack) {
    const preview = getCrateDropPreview(crateRank, this.saveSystem);
    const modalBody = `
      <div class="drop-preview-modal-panel" style="padding: 10px 4px; max-width: 580px; margin: 0 auto;">
        <p style="color: #cbd5e1; font-size: 0.9rem; margin-bottom: 16px;">
          Inspecting <strong>${preview.rankConfig.name}</strong>. Here are all potential items and probability percentages:
        </p>

        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; text-align: center;">
          <div style="background: rgba(245, 158, 11, 0.15); border: 1px solid #f59e0b; border-radius: 8px; padding: 10px;">
            <div style="font-size: 0.75rem; font-weight: 800; color: #f59e0b;">JACKPOT</div>
            <div style="font-size: 1.4rem; font-weight: 800; color: #fef08a;">${preview.rates.superGood.toFixed(2)}%</div>
          </div>
          <div style="background: rgba(56, 189, 248, 0.15); border: 1px solid #38bdf8; border-radius: 8px; padding: 10px;">
            <div style="font-size: 0.75rem; font-weight: 800; color: #38bdf8;">FAIR SALVAGE</div>
            <div style="font-size: 1.4rem; font-weight: 800; color: #bae6fd;">${preview.rates.fair.toFixed(2)}%</div>
          </div>
          <div style="background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; border-radius: 8px; padding: 10px;">
            <div style="font-size: 0.75rem; font-weight: 800; color: #ef4444;">HAZARD / TRASH</div>
            <div style="font-size: 1.4rem; font-weight: 800; color: #fca5a5;">${preview.rates.superBad.toFixed(2)}%</div>
          </div>
        </div>

        <div style="margin-bottom: 14px;">
          <h4 style="color: #facc15; font-size: 0.95rem; margin-bottom: 8px;">⭐ Super Good Drops (${preview.rates.superGood.toFixed(2)}%):</h4>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${preview.tables.superGood.map(item => `
              <span class="preview-item-chip chip-gold" title="${item.flavor || ''}">${item.icon} ${item.name} (+$${item.coins}) · ${item.chance.toFixed(4)}%</span>
            `).join('')}
          </div>
        </div>

        <div style="margin-bottom: 14px;">
          <h4 style="color: #38bdf8; font-size: 0.95rem; margin-bottom: 8px;">✨ Fair Salvage (${preview.rates.fair.toFixed(2)}%):</h4>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${preview.tables.fair.map(item => `
              <span class="preview-item-chip chip-blue" title="${item.flavor || ''}">${item.icon} ${item.name} (+$${item.coins}) · ${item.chance.toFixed(4)}%</span>
            `).join('')}
          </div>
        </div>

        <div style="margin-bottom: 18px;">
          <h4 style="color: #ef4444; font-size: 0.95rem; margin-bottom: 8px;">⚠️ Hazards & Scrap (${preview.rates.superBad.toFixed(2)}%):</h4>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${preview.tables.superBad.map(item => `
              <span class="preview-item-chip chip-red" title="${item.flavor || ''}">${item.icon} ${item.name} (${item.coins >= 0 ? `+$${item.coins}` : `-$${Math.abs(item.coins)}`}) · ${item.chance.toFixed(4)}%</span>
            `).join('')}
          </div>
        </div>

        <button class="btn btn-primary" id="btn-preview-back" style="width: 100%; padding: 10px;">🔙 Return to Crate Unboxing</button>
      </div>
    `;

    this.openModal(`📦 Drop Rates: ${preview.rankConfig.name}`, modalBody);
    document.getElementById('btn-preview-back')?.addEventListener('click', () => {
      if (onBack) onBack();
      else this.closeModal();
    });
  }

  // Sunken Safe & Chest Lockpicking Minigame
  openLockpickMinigame(safeItem, onDone) {
    this.activeModal = 'lockpick';
    soundManager.playTreasure();

    let pinsPicked = 0;
    const totalPins = 3;
    let targetAngle = 60 + Math.random() * 240;
    let currentAngle = 0;
    let needleSpeed = 90; // smooth, controllable degrees per second
    let needleDir = 1;
    let isFinished = false;
    let claimed = false;
    let animId = null;

    const modalBody = `
      <div class="lockpick-modal-content" style="text-align: center; padding: 15px 10px;">
        <div style="margin-bottom: 14px;">
          <h3 style="color: #fde047; font-size: 1.25rem; margin-bottom: 4px;">🪙 Sunken Iron Safe Dredged!</h3>
          <p style="color: #94a3b8; font-size: 0.88rem;">Click the lock dial, click the button, or press Space when the needle is in the green zone to pick all 3 pins!</p>
        </div>

        <div style="position: relative; width: 220px; height: 220px; margin: 0 auto 16px auto; cursor: pointer;" id="lockpick-tap-zone" title="Click anywhere on the dial to pick!">
          <canvas id="lockpick-canvas" width="220" height="220" style="background: #0f172a; border-radius: 50%; border: 3px solid #38bdf8; box-shadow: 0 0 15px rgba(56, 189, 248, 0.4);"></canvas>
        </div>

        <div style="display: flex; justify-content: center; gap: 14px; margin-bottom: 16px;">
          <div class="stat-box" style="padding: 8px 16px;">
            <span class="stat-label">Pins Picked</span>
            <span class="stat-value" id="lockpick-pins" style="color: #4ade80;">0 / 3</span>
          </div>
          <div class="stat-box" style="padding: 8px 16px;">
            <span class="stat-label">Mechanism State</span>
            <span class="stat-value" id="lockpick-status" style="color: #fbbf24;">LOCKED</span>
          </div>
        </div>

        <div id="lockpick-actions">
          <button class="btn btn-primary" id="btn-pick-pin" style="font-size: 1.05rem; padding: 12px 28px;">
            ⚡ Pick Pin (Click Dial or Press Space)
          </button>
        </div>

        <div id="lockpick-rewards" style="display: none; margin-top: 15px; padding: 16px; background: rgba(15, 23, 42, 0.7); border-radius: 8px; border: 1px solid #22c55e;">
          <h4 style="color: #4ade80; margin-bottom: 8px; font-size: 1.15rem;">🔓 SAFE CRACKED OPEN!</h4>
          <p id="lockpick-payout" style="color: #fef08a; font-size: 0.95rem; margin-bottom: 14px; line-height: 1.5;"></p>
          <button class="btn btn-primary" id="btn-claim-safe-loot">🧺 Collect All Safe Loot</button>
        </div>
      </div>
    `;

    this.openModal('🔒 Sunken Safe — Lockpicking Minigame', modalBody);

    const canvas = document.getElementById('lockpick-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const sweetTolerance = 42; // Generous +-42 degrees sweet spot

    const updateLoop = () => {
      if (this.activeModal !== 'lockpick' || isFinished) return;

      currentAngle += needleSpeed * needleDir * 0.016;
      if (currentAngle >= 360) currentAngle -= 360;
      if (currentAngle < 0) currentAngle += 360;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const r = 85;

      // Check if needle currently inside sweet spot
      const normCurr = ((currentAngle % 360) + 360) % 360;
      const normTgt = ((targetAngle % 360) + 360) % 360;
      const diff = Math.abs(normCurr - normTgt);
      const shortestDiff = Math.min(diff, 360 - diff);
      const isInside = shortestDiff <= sweetTolerance;

      // Outer dial ring
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Green sweet spot arc
      const startRad = (((targetAngle - sweetTolerance) % 360) * Math.PI) / 180;
      const endRad = (((targetAngle + sweetTolerance) % 360) * Math.PI) / 180;

      ctx.save();
      if (isInside) {
        ctx.strokeStyle = '#4ade80';
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = 18;
      } else {
        ctx.strokeStyle = '#22c55e';
        ctx.shadowBlur = 0;
      }
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startRad, endRad);
      ctx.stroke();
      ctx.restore();

      // Rotating Needle
      const needleRad = (currentAngle * Math.PI) / 180;
      const nx = cx + Math.cos(needleRad) * (r - 8);
      const ny = cy + Math.sin(needleRad) * (r - 8);

      ctx.save();
      ctx.strokeStyle = isInside ? '#4ade80' : '#f43f5e';
      ctx.lineWidth = isInside ? 5 : 4;
      if (isInside) {
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      ctx.restore();

      // Center lock hub
      ctx.fillStyle = isInside ? '#4ade80' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();

      // Center status text
      if (isInside) {
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('STRIKE!', cx, cy);
      }

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);

    let keyHandler = null;

    const attemptPick = () => {
      if (isFinished) return;

      const normCurr = ((currentAngle % 360) + 360) % 360;
      const normTgt = ((targetAngle % 360) + 360) % 360;
      const diff = Math.abs(normCurr - normTgt);
      const shortestDiff = Math.min(diff, 360 - diff);

      if (shortestDiff <= sweetTolerance + 6) { // Generous latency buffer
        // Hit sweet spot!
        pinsPicked++;
        soundManager.playLockpickClick();
        const pinsEl = document.getElementById('lockpick-pins');
        if (pinsEl) pinsEl.textContent = `${pinsPicked} / ${totalPins}`;

        if (pinsPicked >= totalPins) {
          isFinished = true;
          if (animId) cancelAnimationFrame(animId);
          if (keyHandler) window.removeEventListener('keydown', keyHandler);
          soundManager.playLockpickUnlock();

          const goldPayout = 450 + Math.floor(Math.random() * 350);
          this.saveSystem.addCoins(goldPayout);
          safeItem.unlocked = true;
          playTreasureCosmetic(this.saveSystem,document.getElementById('lockpick-canvas'));

          const statusEl = document.getElementById('lockpick-status');
          if (statusEl) {
            statusEl.textContent = 'UNLOCKED!';
            statusEl.style.color = '#4ade80';
          }
          const actionsEl = document.getElementById('lockpick-actions');
          if (actionsEl) actionsEl.style.display = 'none';

          const rewardsEl = document.getElementById('lockpick-rewards');
          const payoutEl = document.getElementById('lockpick-payout');
          if (rewardsEl && payoutEl) {
            rewardsEl.style.display = 'block';
            payoutEl.innerHTML = `
              <div>💰 <strong>+$${goldPayout.toLocaleString()} Gold Coins</strong> dredged from the chest!</div>
              <div style="margin-top: 6px; font-size: 0.85rem; color: #38bdf8;">📜 Ancient Hydro-Logbook Page: <em>"In the depths of the trenches, lightning awakens the aberrations..."</em></div>
            `;
            document.getElementById('btn-claim-safe-loot')?.addEventListener('click', () => {
              claimed = true;
              this.closeModal();
              if (onDone) onDone();
            });
          }
        } else {
          // Advance to next pin target angle
          targetAngle = (targetAngle + 100 + Math.random() * 110) % 360;
          needleSpeed += 15; // Modest needle acceleration
        }
      } else {
        // Miss
        soundManager.playFishEscape();
        needleDir *= -1; // Reverse needle direction
      }
    };

    // Direct click/touch listeners on canvas and tap zone
    canvas.addEventListener('click', attemptPick);
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      attemptPick();
    }, { passive: false });

    document.getElementById('btn-pick-pin')?.addEventListener('click', attemptPick);

    keyHandler = (e) => {
      if (this.activeModal === 'lockpick' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        attemptPick();
      }
    };
    window.addEventListener('keydown', keyHandler);
    this._activeModalCleanup = (isReplacing) => {
      isFinished = true;
      if (animId) cancelAnimationFrame(animId);
      if (keyHandler) window.removeEventListener('keydown', keyHandler);
      if (!isReplacing && !claimed && onDone) onDone();
    };
  }

  // Harbor Noticeboard Quests Modal
  openQuestsModal() { return openHarborNotices(this); }

  // Shared workshop keeps pointer, keyboard, and saved restoration progress together.
  openRestorationDesk(relicItem, onDone) {
    return openRelicWorkshop(this, relicItem, onDone);
  }

  // The Cozy Field Log & Illustrated Antique Journal
  openJournal(defaultTab = 'fieldlog') {
    this.openJournalLogbook('journal', defaultTab);
  }

  openJournalLogbook(primaryMenu = 'journal', defaultSubTab = 'fieldlog', options = {}) {
    // Preserve older inventory links while keeping the Journal focused on collections.
    if (defaultSubTab === 'aquarium') { this.openAquariumModal(); return; }
    if (defaultSubTab === 'fossils') defaultSubTab = 'skeletons';
    const resolvedPrimary = primaryMenu === 'logbook' ? 'logbook' : 'journal';
    const resolvedSortMode = options.sortMode || this._scoreboardSortMode || 'level';
    this._journalNavState = {
      primaryMenu: resolvedPrimary,
      subTab: defaultSubTab,
      sortMode: resolvedSortMode,
      almanacZone: options.almanacZone || this._currentAlmanacZone || `sea_${this.saveSystem.getCurrentSea()}`,
    };
    this.activeModal = resolvedPrimary === 'logbook' ? 'achievements' : 'journal';
    primaryMenu = resolvedPrimary;
    const save = this.saveSystem;
    const allSpecies = [...FISH_SPECIES, ...LEGENDARY_SPECIES, ...MYTHICAL_RARE_CREATURES, ...TIME_EVENT_SPECIES, ...CORAL_REEF_CREATURES];
    const caughtSpeciesCount = Object.keys(save.data.journal).length;
    const allFossilItems = TREASURE_ITEMS.filter(item => item.category === 'fossil');
    const fossilCount = Object.keys(save.data.fossils || {}).length;

    let currentAlmanacZone = this._journalNavState.almanacZone;
    this._currentAlmanacZone = currentAlmanacZone;

    const almanacName = sea => sea.id === 4 ? 'Throne of Atlantis' : sea.name;
    const renderAlmanacHtml = (zoneKey = currentAlmanacZone) => {
      currentAlmanacZone = zoneKey;
      const isAberrations = zoneKey === 'aberrations';
      const isCaverns = zoneKey === 'caverns';

      const zonePills = [...FANTASY_SEAS.map(sea => ({ id: `sea_${sea.id}`, realmId: sea.id, name: almanacName(sea), icon: REALM_ART[sea.id] || sea.icon })), { id: 'caverns', name: 'Sea Caverns', icon: JOURNAL_TAB_ART.caverns }, { id: 'aberrations', name: 'Aberrations', icon: JOURNAL_TAB_ART.aberrations }];

      let navHtml = '<div class="almanac-zone-pills">';
      zonePills.forEach((z) => {
        const activeClass = z.id === zoneKey ? 'active' : '';
        const locked = Number.isInteger(z.realmId) && !save.isSeaUnlocked(z.realmId);
        const isArt = typeof z.icon === 'string' && z.icon.includes('<svg');
        const iconHtml = isArt ? `<span class="almanac-pill-art">${z.icon}</span>` : `${z.icon} `;
        navHtml += `<button class="almanac-pill-btn ${activeClass}${locked ? ' almanac-realm-locked' : ''}" data-zone="${z.id}" data-realm-theme="${z.id}"${locked ? ` aria-label="${z.name}: locked realm preview" title="Realm not yet unlocked"` : ''}>${iconHtml}${z.name}</button>`;
      });
      navHtml += '</div>';

      if (isCaverns) {
        const cav = normalizeCavernState(save.data.caverns, save.data.hollow?.seed || 17);
        const mastered = Array.isArray(cav.masteredRealms) ? cav.masteredRealms : [];
        const journalPages = Array.isArray(cav.journalPages) ? cav.journalPages : [];
        const explorerPerkUnlocked = Boolean(cav.journalPerkUnlocked || journalPages.length >= CAVE_JOURNAL_PAGES.length);
        const realmChips = FANTASY_SEAS.map(sea => {
          const done = mastered.includes(sea.id);
          const styles = (CAVERN_STYLES_BY_REALM[sea.id] || []).map(st => st.name).join(' / ');
          return `<div style="padding:8px 10px;border-radius:8px;border:1px solid ${done ? '#2dd4bf' : '#334155'};background:${done ? 'rgba(13,148,136,0.22)' : 'rgba(15,23,42,0.55)'};font-size:0.8rem;">
            <div style="font-weight:700;color:${done ? '#99f6e4' : '#cbd5e1'};">${simpleIcon(done ? 'check' : 'cavern')} Sea ${sea.id}: ${almanacName(sea)}</div>
            <div style="color:#94a3b8;font-size:0.75rem;">${styles || 'Deep Cavern'}</div>
          </div>`;
        }).join('');
        const rewardsHtml = `
          <div class="cavern-rewards" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;font-size:0.78rem;">
            <span style="padding:4px 8px;border-radius:6px;background:rgba(15,23,42,0.7);border:1px solid ${cav.completed ? '#2dd4bf' : '#334155'};color:${cav.completed ? '#99f6e4' : '#94a3b8'};">${simpleIcon(cav.completed ? 'check' : 'lock')} Boat Hull: ${CAVE_MASTERY_REWARDS.boatHullLabel}</span>
            <span style="padding:4px 8px;border-radius:6px;background:rgba(15,23,42,0.7);border:1px solid ${cav.completed ? '#2dd4bf' : '#334155'};color:${cav.completed ? '#99f6e4' : '#94a3b8'};">${simpleIcon(cav.completed ? 'check' : 'lock')} Boat Finish: ${CAVE_MASTERY_REWARDS.boatSkinLabel}</span>
            <span style="padding:4px 8px;border-radius:6px;background:rgba(15,23,42,0.7);border:1px solid ${cav.completed ? '#2dd4bf' : '#334155'};color:${cav.completed ? '#99f6e4' : '#94a3b8'};">${simpleIcon(cav.completed ? 'check' : 'lock')} Fishing Rod: ${CAVE_MASTERY_REWARDS.rodSkinLabel}</span>
            <span style="padding:4px 8px;border-radius:6px;background:rgba(15,23,42,0.7);border:1px solid ${cav.completed ? '#2dd4bf' : '#334155'};color:${cav.completed ? '#99f6e4' : '#94a3b8'};">${simpleIcon(cav.completed ? 'check' : 'lock')} Aquarium: ${CAVE_MASTERY_REWARDS.aquariumBgLabel}</span>
            <span style="padding:4px 8px;border-radius:6px;background:rgba(15,23,42,0.7);border:1px solid ${cav.completed ? '#2dd4bf' : '#334155'};color:${cav.completed ? '#99f6e4' : '#94a3b8'};">${simpleIcon(cav.completed ? 'check' : 'lock')} Title: ${CAVE_MASTERY_REWARDS.titleLabel}</span>
          </div>`;
        const chaptersHtml = CAVE_JOURNAL_PAGES.map(pg => {
          const found = journalPages.includes(pg.id);
          const rNum = pg.realm || pg.num;
          const rName = pg.realmName || FANTASY_SEAS.find(s => s.id === rNum)?.name || `Realm ${rNum}`;
          return `<div class="cavern-chapter" style="padding:12px 14px;border-radius:10px;border:1px solid ${found ? 'rgba(251,191,36,0.72)' : '#334155'};background:${found ? 'linear-gradient(135deg,rgba(120,53,15,0.34),rgba(15,23,42,0.78))' : 'rgba(15,23,42,0.55)'};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <span style="font-weight:800;color:${found ? '#fde68a' : '#94a3b8'};font-size:0.88rem;">${found ? `${simpleIcon('scroll')} ${pg.title}` : `${simpleIcon('lock')} Uncharted Journal · Sea ${rNum}`}</span>
              <span style="font-size:0.72rem;padding:2px 8px;border-radius:999px;border:1px solid ${found ? '#fbbf24' : '#475569'};color:${found ? '#fef08a' : '#94a3b8'};background:rgba(15,23,42,0.65);">${found ? `${rName} · Recovered` : `Rare in ${rName} Caves`}</span>
            </div>
            <p style="margin:4px 0 0 0;font-size:0.8rem;color:${found ? '#e2e8f0' : '#64748b'};line-height:1.48;">${found ? pg.body : `Hidden exclusively inside subterranean caves beneath ${rName}. Once recovered, this journal will never appear again.`}</p>
          </div>`;
        }).join('');
        const journalPerkHtml = `
          <div class="cavern-explorer-perk" style="margin:12px 0 14px;padding:12px 16px;border-radius:10px;border:1px solid ${explorerPerkUnlocked ? '#facc15' : 'rgba(251,191,36,0.34)'};background:${explorerPerkUnlocked ? 'linear-gradient(135deg,rgba(161,98,7,0.36),rgba(30,41,59,0.9))' : 'rgba(15,23,42,0.65)'};display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <div>
              <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.08em;color:${explorerPerkUnlocked ? '#fef08a' : '#cbd5e1'};font-weight:800;">${explorerPerkUnlocked ? `${simpleIcon('check')} SPECIAL PERK UNLOCKED` : `${simpleIcon('lock')} COMPLETE ALL 7 REALM JOURNALS TO UNLOCK`}</div>
              <div style="font-size:1rem;font-weight:800;color:#fffbeb;margin-top:2px;">${CAVE_JOURNAL_PERK.name}</div>
              <div style="font-size:0.82rem;color:#cbd5e1;margin-top:2px;">${CAVE_JOURNAL_PERK.summary}</div>
            </div>
            <div style="font-size:0.85rem;font-weight:800;padding:6px 12px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid ${explorerPerkUnlocked ? '#fde047' : '#475569'};color:${explorerPerkUnlocked ? '#fef08a' : '#94a3b8'};">${journalPages.length} / ${CAVE_JOURNAL_PAGES.length} Realms</div>
          </div>`;
        return `
          <div class="almanac-container cavern-guide">
            ${navHtml}
            <div class="almanac-header-card" style="border-left: 4px solid #2dd4bf; background: linear-gradient(135deg, rgba(13, 78, 86, 0.45), rgba(15, 23, 42, 0.9)); padding: 16px 20px; border-radius: 8px; margin-bottom: 16px;">
              <div class="cavern-intro">
                <div>
                  <div class="cavern-heading-art">${simpleIcon('cavern')}</div>
                  <h3 style="color:#99f6e4;margin:0 0 4px 0;">Sea Caverns &amp; Cave Mastery</h3>
                  <p style="color:#cbd5e1;font-size:0.85rem;margin:0;">Submerged caverns spawn beneath every realm. Explore all seven cavern networks to unlock the Spelaean Mastery rewards. Cavern creatures appear directly under their home Realm tab above.</p>
                </div>
                <div class="cavern-progress" style="font-size:0.88rem;color:#5eead4;font-weight:700;">Mastered Caves: ${mastered.length} / 7 <span aria-hidden="true">·</span> Journals: ${journalPages.length} / ${CAVE_JOURNAL_PAGES.length}</div>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:8px;margin-top:12px;">${realmChips}</div>
              ${rewardsHtml}
            </div>
            <h4 class="cavern-section-title" style="color:#fde68a;margin:8px 0;">${simpleIcon('scroll')} The Forgotten Explorer's Journal (${journalPages.length} / ${CAVE_JOURNAL_PAGES.length})</h4>
            <p style="color:#94a3b8;font-size:0.82rem;margin:0 0 10px 0;">One unique Forgotten Explorer's Journal can be discovered rarely inside each realm's caverns. Once found, that realm's page will never spawn again.</p>
            ${journalPerkHtml}
            <div class="cavern-chapters">${chaptersHtml}</div>
          </div>
        `;
      }

      if (isAberrations) {
        const catalogList = Object.values(ABERRATIONS_CATALOG);
        const discoveredCount = catalogList.filter(ab => (save.data.aberrations && save.data.aberrations[ab.baseSpeciesId] > 0)).length;

        let html = `
          <div class="almanac-container">
            ${navHtml}
            <div class="almanac-header-card" style="border-left: 4px solid #f43f5e; border: 1px solid rgba(192, 132, 252, 0.35); background: radial-gradient(circle at 18% 20%, rgba(159, 18, 57, 0.28), transparent 45%), linear-gradient(135deg, rgba(59, 7, 100, 0.62), rgba(7, 10, 22, 0.92)); padding: 18px 22px; border-radius: 12px; margin-bottom: 18px; box-shadow: 0 12px 28px rgba(5, 8, 22, 0.55);">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
                <div>
                  <span style="display:inline-block; font-size:0.7rem; letter-spacing:0.12em; text-transform:uppercase; color:#fda4af; font-weight:800; margin-bottom:4px;">Anomalous Trench &amp; Weather Specimens</span>
                  <h3 style="color: #fdf4ff; margin: 0 0 6px 0; font-size: 1.32rem;">${simpleIcon('aberration')} Aberrations</h3>
                  <p style="color: #d8b4fe; font-size: 0.88rem; margin: 0; max-width: 620px; line-height: 1.45;">Warped deep-rift mutations twisted by Blood Moons, Abyssal Storms, Auroras, and tempest tides. They sell for <strong style="color:#fef08a;">3.5x to 5.0x</strong> value.</p>
                </div>
                ${bestiaryMeter(discoveredCount, catalogList.length, 'Aberrations cataloged')}
              </div>
            </div>

            <div class="journal-grid">
        `;

        catalogList.forEach((ab) => {
          const count = save.data.aberrations ? (save.data.aberrations[ab.baseSpeciesId] || 0) : 0;
          const isCaught = count > 0;

          if (isCaught) {
            html += `
              <div class="journal-card journal-discovered rarity-border-epic" style="border-color: rgba(244, 63, 94, 0.65); background: radial-gradient(circle at top right, rgba(168, 85, 247, 0.22), transparent 52%), rgba(17, 12, 38, 0.82); box-shadow: 0 0 22px rgba(168, 85, 247, 0.16);">
                <div class="journal-card-top">
                  <span class="rarity-tag" style="background:linear-gradient(135deg,#881337,#581c87); color:#fdf4ff; border:1px solid #f472b6;">${simpleIcon('aberration')} ABERRATION</span>
                  <span class="zone-tag" style="color: #fef08a; font-weight: 800;">${simpleIcon('coin')} ${ab.sellMultiplier}x Value</span>
                </div>
                <div class="journal-visual" style="background: radial-gradient(circle, rgba(244, 63, 94, 0.14), rgba(15, 23, 42, 0.45)); border-radius: 10px;">
                  <div class="journal-fish-preview" style="color: ${ab.primaryColor}; font-size: 2.2rem; filter: drop-shadow(0 0 12px rgba(244, 63, 94, 0.45));">${specimenThumbnail({ speciesId: ab.baseSpeciesId, isAberration: true, name: ab.name })}</div>
                </div>
                <div class="journal-card-info">
                  <h4 style="color: #fdf4ff;">${ab.name}</h4>
                  <p style="font-size: 0.78rem; font-style: italic; color: #f0abfc; margin-bottom: 6px;">"${ab.title}" · Host: ${displaySpeciesName(ab.baseSpeciesId)}</p>
                  <p class="journal-lore">${ab.lore}</p>
                  <div class="journal-meta">
                    <span>Specimens Logged: <strong>${count}</strong></span>
                    <span>Emergence: <strong>All seas, especially storms and Eternal Horizon</strong></span>
                  </div>
                </div>
              </div>
            `;
          } else {
            html += `
              <div class="journal-card journal-undiscovered" style="border-color: rgba(148, 163, 184, 0.35); background: rgba(11, 15, 30, 0.78);">
                <div class="journal-card-top">
                  <span class="rarity-tag" style="background:#334155; color:#fda4af; border:1px solid rgba(244,63,94,0.35);">${simpleIcon('aberration')} UNIDENTIFIED</span>
                  <span class="zone-tag" style="color:#94a3b8;">Rift Anomaly</span>
                </div>
                <div class="journal-visual">
                  <div class="journal-fish-preview silhouette" style="display:flex;align-items:center;justify-content:center;filter:brightness(0)!important;opacity:1!important;background:none!important;">${specimenThumbnail({ speciesId: ab.baseSpeciesId, isAberration: true, name: 'Undiscovered Aberration' })}</div>
                </div>
                <div class="journal-card-info">
                  <h4 style="color: #cbd5e1;">Undiscovered Aberration</h4>
                  <p class="journal-lore">A shape stirs beyond the lantern light.</p>
                  <div style="margin-top: 8px; font-size: 0.78rem; color: #fda4af; background: rgba(88, 28, 135, 0.32); border: 1px solid rgba(244, 63, 94, 0.25); padding: 5px 8px; border-radius: 6px;">
                    ${simpleIcon('storm')} <em>Watch any sea after dusk or during storms.</em>
                  </div>
                </div>
              </div>
            `;
          }
        });

        html += '</div></div>';
        return html;
      }

      // Zone Bestiary
      const zoneData = ZONE_ALMANAC_DATA[zoneKey] || ZONE_ALMANAC_DATA.sea_1;
      const progress = getZoneProgress(zoneKey, save);
      const zoneNum = parseInt(zoneKey.replace('sea_', ''), 10) || 1;
      const realmName = almanacName(FANTASY_SEAS.find(sea => sea.id === zoneNum));
      const zoneArtwork = REALM_ART[zoneNum] || zoneData.icon;
      const perkIconKey = { 1: 'palm', 2: 'clear', 3: 'crystal', 4: 'trophy', 5: 'feather', 6: 'ember', 7: 'hourglass' }[zoneNum] || 'star';
      const perkStateClass = (progress.completed && progress.perkUnlocked) ? 'is-active' : progress.completed ? 'is-ready' : 'is-locked';

      let perkStatusHtml = '';
      if (progress.completed && progress.perkUnlocked) {
        perkStatusHtml = `<span style="background: rgba(34, 197, 94, 0.2); color: #4ade80; border: 1px solid #22c55e; padding: 4px 10px; border-radius: 4px; font-size: 0.82rem; font-weight: 700;">${simpleIcon('check')} PERK ACTIVE</span>`;
      } else if (progress.completed) {
        perkStatusHtml = `<button class="btn btn-primary btn-claim-zone-perk" data-zone="${zoneKey}" style="padding: 4px 12px; font-size: 0.85rem;">${simpleIcon('gift')} Claim Zone Perk!</button>`;
      } else {
        perkStatusHtml = `<span style="color: #94a3b8; font-size: 0.82rem; font-style: italic;">${simpleIcon('lock')} Unlocks at 100% Bestiary</span>`;
      }

      let html = `
        <div class="almanac-container">
          ${navHtml}
          <div class="almanac-header-card illuminated-guide" data-sea="${zoneKey}" style="background: rgba(15, 23, 42, 0.7); border: 1px solid #334155; padding: 16px 20px; border-radius: 8px; margin-bottom: 18px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px;">
              <div style="display: flex; gap: 14px; align-items: center;">
                <span class="almanac-header-art">${zoneArtwork}</span>
                <div>
                  <h3 style="color: #f8fafc; margin: 0 0 4px 0; font-size: 1.25rem;">${realmName} Almanac</h3>
                  <p style="color: #94a3b8; font-size: 0.88rem; margin: 0; max-width: 520px;">${zoneData.description}</p>
                </div>
              </div>
              <div style="min-width: 220px;">
                ${bestiaryMeter(progress.caught, progress.total)}
                <div class="almanac-perk-card ${perkStateClass}">
                  <div style="font-size: 0.82rem; color: #e2e8f0; margin-right: 8px;">
                    <strong>${simpleIcon(perkIconKey)} ${zoneData.perk.title}:</strong> <span style="color: #94a3b8;">${zoneData.perk.description}</span>
                  </div>
                  <div>${perkStatusHtml}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="journal-grid">
      `;

      const rarityOrder = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };
      const getAlmanacRarityRank = (sp) => {
        if (!sp) return 99;
        if (sp.isGodTier) return 6;
        if (sp.isMythic) return 5;
        return rarityOrder[sp.rarity] ?? 0;
      };
      const rareWonderIds = MYTHICAL_RARE_CREATURES.filter(c => c.zone === zoneNum).map(c => c.id);
      const reefIds = zoneNum === 1 ? CORAL_REEF_CREATURES.map(s => s.id) : [];
      const cavernIds = ALL_CAVERN_CREATURES.filter(s => s.zone === zoneNum).map(s => s.id);
      const specialIds = new Set([...reefIds, ...cavernIds]);
      const sortedSpeciesIds = [...new Set([...zoneData.speciesIds, ...rareWonderIds])].filter(id => !specialIds.has(id)).sort((aId, bId) => {
        const spA = allSpecies.find((s) => s.id === aId);
        const spB = allSpecies.find((s) => s.id === bId);
        const rankDiff = getAlmanacRarityRank(spA) - getAlmanacRarityRank(spB);
        if (rankDiff !== 0) return rankDiff;
        const depthDiff = (spA?.minDepth ?? 0) - (spB?.minDepth ?? 0);
        if (depthDiff !== 0) return depthDiff;
        return String(spA?.name || aId).localeCompare(String(spB?.name || bId));
      });

      [...sortedSpeciesIds, ...reefIds, ...cavernIds].forEach((spId) => {
        const species = allSpecies.find((s) => s.id === spId);
        if (!species) return;
        if (reefIds.length && spId === reefIds[0]) html += '<div style="grid-column: 1 / -1; margin-top: 8px; padding-top: 10px; border-top: 1px solid rgba(56, 189, 248, 0.28);"><h3 style="margin:0 0 4px 0;">Explorable Coral Reefs</h3><p style="margin:0; font-size:0.84rem; color:#94a3b8;">These vibrant reef creatures dwell inside sunlit coral reefs spawning occasionally between 1–1,000m beneath Dawnkissed Shores.</p></div>';
        if (spId === cavernIds[0]) html += `
          <div class="almanac-cavern-heading">
            <h3>Life in the ${realmName} Cavernas</h3>
            <p>Watch for pale fins, glowing scales and camouflaged mimics in the passages beneath ${realmName}.</p>
          </div>`;

        const entry = save.getSpeciesJournalEntry(species.id);
        const isDiscovered = !!entry;
        const zoneName = realmName;
        const hint = { ...zoneData.hints[species.id] };
        const conditions = species.spawnConditions;
        if (conditions) {
          const words = values => values.map(value => value.charAt(0) + value.slice(1).toLowerCase()).join(' / ');
          if (conditions.weathers) hint.weather = words(conditions.weathers);
          if (conditions.timesOfDay) hint.time = conditions.timesOfDay.length === 4 ? 'Any time' : words(conditions.timesOfDay);
        }

        if (isDiscovered) {
          const goldCrownBadge = entry.goldCrown ? `<span class="crown-badge gold-crown" title="Gold Crown (Giant)">${simpleIcon('crown_gold')}</span>` : '';
          const silverCrownBadge = entry.silverCrown ? `<span class="crown-badge silver-crown" title="Silver Crown (Mini)">${simpleIcon('crown_silver')}</span>` : '';
          const cleanFishName = displaySpeciesName(species.name || species.id);
          const cardRarityKey = species.isGodTier ? 'god' : species.isMythic ? 'mythic' : species.rarity;
          html += `
            <div class="journal-card journal-discovered rarity-border-${cardRarityKey}">
              <div class="journal-card-top">
                <span class="rarity-tag rarity-${cardRarityKey}">${species.isGodTier ? `${simpleIcon('crown_gold')} GOD TIER` : species.isMythic ? `${simpleIcon('star')} MYTHIC` : species.rarity.toUpperCase()}</span>
                <span class="zone-tag">Sea ${species.zone}: ${zoneName}</span>

              </div>
              <div class="journal-visual">
                <canvas class="journal-fish-preview" data-species="${species.id}" width="240" height="100" aria-label="${cleanFishName}"></canvas>
              </div>
              <div class="journal-card-info">
                <h4>${cleanFishName} ${goldCrownBadge} ${silverCrownBadge}</h4>
                <p class="journal-lore">${species.lore}</p>
                <div class="journal-meta" style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; font-size: 0.8rem;">
                  <span>Caught: <strong>${entry.timesCaught || entry.count || 0}</strong></span>
                  <span>Record Wt: <strong>${entry.recordWeight || entry.maxWeight || 0} kg</strong></span>
                  <span>Record Len: <strong>${entry.recordLength || entry.maxSize || 0} cm</strong></span>

                  ${entry.shinyCount > 0 ? `<span style="color:#fef08a; grid-column: span 2;">${simpleIcon('clear')} ${entry.shinyCount} Shiny</span>` : ''}
                  ${entry.aberrationCount > 0 ? `<span style="color:#c084fc; grid-column: span 2;">${simpleIcon('aberration')} ${entry.aberrationCount} Mutated</span>` : ''}
                  ${entry.celestialCount > 0 ? `<span style="color:#cbd4ff; grid-column: span 2;">${simpleIcon('star')} ${entry.celestialCount} Celestial</span>` : ''}
                </div>
              </div>
            </div>
          `;
        } else {
          html += `
            <div class="journal-card journal-undiscovered">
              <div class="journal-card-top">
                <span class="rarity-tag">${species.isMythic ? `${simpleIcon('star')} MYTHIC` : '???'}</span>
                <span class="zone-tag">Sea ${species.zone}: ${zoneName}</span>
                <span class="zone-tag">Dwells: ${hint.depth || (species.minDepth + '-' + species.maxDepth + 'm')}</span>
              </div>
              <div class="journal-visual">
                <canvas class="journal-fish-preview silhouette" data-species="${species.id}" width="240" height="100" aria-label="Undiscovered fish silhouette"></canvas>
              </div>
              <div class="journal-card-info">
                <h4>??? Undiscovered Species</h4>
                <p class="journal-lore">Dwells between ${species.minDepth}m and ${species.maxDepth}m.${species.spawnConditions ? ' Responds to specific atmospheric weather and time of day!' : ' Cast deep to discover!'}</p>
                <div style="font-size: 0.82rem; color: #94a3b8; display: flex; flex-direction: column; gap: 3px; background: rgba(15, 23, 42, 0.4); padding: 8px; border-radius: 6px; margin-top: 6px;">
                  <div>${simpleIcon('anchor')} <strong>Depth:</strong> ${hint.depth || (species.minDepth + ' - ' + species.maxDepth + 'm')}</div>
                  <div>${simpleIcon('cloud')} <strong>Weather:</strong> ${hint.weather || 'Any weather'}</div>
                  <div>${simpleIcon('timer')} <strong>Time:</strong> ${hint.time || 'Any time'}</div>
                  <div>${simpleIcon('bait')} <strong>Preferred:</strong> ${hint.bait || 'Standard bait'}</div>
                </div>
              </div>
            </div>
          `;
        }
      });

      html += '</div></div>';
      return html;
    };

    const renderSkeletonsTab = () => {
      const skeletons = save.data.skeletons || { megalodonJaw: 0, dunkleosteus: 0, plesiosaur: 0 };
      const unlockedSeas = Array.isArray(save.data.unlockedSeas) ? save.data.unlockedSeas : [1];
      const skelList = [
        {
          id: 'megalodonJaw',
          exhibitId: 'fossil_set_megalodonJaw',
          name: 'Colossal Megalodon Jaw Exhibit',
          desc: 'Reconstructed jaw of the supreme apex predator of the Cenozoic oceans.',
          pieces: skeletons.megalodonJaw || 0,
          reward: '3 gems + $1,000 achievement + Aquarium Exhibit',
          icon: skeletonAssemblySVG('megalodonJaw', skeletons.megalodonJaw || 0),
        },
        {
          id: 'dunkleosteus',
          exhibitId: 'fossil_set_dunkleosteus',
          name: 'Dunkleosteus Placoderm Armor',
          desc: 'Armored dermal plates of a 360-million-year-old Devonian super-carnivore.',
          pieces: skeletons.dunkleosteus || 0,
          reward: '3 gems + $1,000 achievement + Aquarium Exhibit',
          icon: skeletonAssemblySVG('dunkleosteus', skeletons.dunkleosteus || 0),
        },
        {
          id: 'plesiosaur',
          exhibitId: 'fossil_set_plesiosaur',
          name: 'Plesiosaur Marine Skeleton',
          desc: 'Full articulated serpentine neck and paddle skeleton of a Jurassic sea voyager.',
          pieces: skeletons.plesiosaur || 0,
          reward: '3 gems + $1,000 achievement + Aquarium Exhibit',
          icon: skeletonAssemblySVG('plesiosaur', skeletons.plesiosaur || 0),
        },
      ];

      const unlockedCols = FOSSIL_COLLECTIONS.filter(col => unlockedSeas.includes(col.zone));
      const lockedRealmCols = FOSSIL_COLLECTIONS.filter(col => !unlockedSeas.includes(col.zone));
      const classicFossils = TREASURE_ITEMS.filter(item => item.category === 'fossil' && !item.collectionId && unlockedSeas.includes(item.zone || item.seas?.[0] || 1));

      let html = `
        <div class="skeletons-container">
          <div class="museum-intro">
            <p class="eyebrow">FRAGMENTS OF A LOST OCEAN</p>
            <h3>The Fossil Gallery</h3>
            <p>Excavate unique skeletal fossils across your unlocked realms (no duplicates!) and complete sets to unlock Aquarium Museum exhibits &amp; Starlight Gems.</p>
          </div>
          <p class="skeleton-header-tip"><span class="journal-tab-icon-svg" style="display:inline-block; width:18px; height:18px; vertical-align:middle; margin-right:4px;">${FOSSIL_ART.boneFragment}</span> Complete any skeleton assembly or realm collection to place its centerpiece directly in your Aquarium.</p>

          <h4 class="collection-heading" style="margin:14px 0 10px 0;">I  /  Skeleton Assemblies</h4>
          <div class="skeletons-grid">
      `;

      skelList.forEach((sk) => {
        const pct = Math.min(100, Math.round((sk.pieces / 4) * 100));
        const isComplete = sk.pieces >= 4;
        const inAq = isComplete && save.isExhibitInAquarium(sk.exhibitId);

        html += `
          <div class="skeleton-card ${isComplete ? 'skeleton-complete' : ''}">
            <div class="skeleton-header">

              <div>
                <h4>${sk.name}</h4>
                <p class="skeleton-desc">${sk.desc}</p>
              </div>
            </div>

            <div class="skeleton-exhibit-stage">${sk.icon}</div>
            <div class="skeleton-progress-row">
              <div class="bone-slots">${[0,1,2,3].map(index => `<div class="fossil-piece-slot ${sk.pieces > index ? 'bone-active' : ''}"><span class="bone-slot" title="${FOSSIL_ASSEMBLIES[sk.id].pieces[index]}">${skeletonPieceSVG(sk.id,index)}</span><small>${FOSSIL_ASSEMBLIES[sk.id].pieces[index]}</small></div>`).join('')}
              </div>
              <span class="skeleton-count">${sk.pieces} / 4 Pieces</span>
            </div>

            <div class="ach-prog-bar">
              <div class="ach-prog-fill" style="width: ${pct}%"></div>
            </div>

            <div class="skeleton-status-tag" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:8px;">
              ${isComplete ? '<span class="status-complete-badge">Completed Exhibit</span>' : `<span>Completion: ${sk.reward}</span>`}
              ${isComplete ? `<button type="button" class="btn btn-sm ${inAq ? 'btn-secondary' : 'btn-primary'} btn-place-exhibit" data-exhibit-id="${sk.exhibitId}">${inAq ? 'In Aquarium (Remove)' : 'Place in Aquarium'}</button>` : ''}
            </div>
          </div>
        `;
      });

      html += `
          </div>

          <h4 class="collection-heading" style="margin:22px 0 10px 0;">II  /  Realm Fossil Collections (${unlockedCols.filter(col => (save.data.fossilCollectionsRewarded?.[col.id] || col.fossilIds.every(fid => save.data.fossils?.[fid]))).length} / ${unlockedCols.length} Completed in Charted Realms)</h4>
          <div class="skeletons-grid">
      `;

      unlockedCols.forEach((col) => {
        const seaMeta = FANTASY_SEAS.find(s => s.id === col.zone);
        const foundCount = col.fossilIds.filter(fid => (save.data.fossils?.[fid]?.count || 0) > 0).length;
        const total = col.fossilIds.length;
        const pct = Math.round((foundCount / total) * 100);
        const isComplete = foundCount >= total || !!save.data.fossilCollectionsRewarded?.[col.id];
        const inAq = isComplete && save.isExhibitInAquarium(col.exhibitId);

        html += `
          <div class="skeleton-card ${isComplete ? 'skeleton-complete' : ''}">
            <div class="skeleton-header" style="align-items:flex-start;">
              <div>
                <div style="font-size:0.74rem;color:#5eead4;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">Sea ${col.zone}: ${seaMeta?.name || ''}</div>
                <h4 style="margin:2px 0 4px 0;">${col.name}</h4>
                <p class="skeleton-desc">${col.desc}</p>
              </div>
              <span style="font-size:0.78rem;color:#67e8f9;font-weight:700;white-space:nowrap;">+${col.rewardGems} 💎 Set Bonus</span>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin:10px 0;">
              ${col.species.map((sp) => {
                const found = (save.data.fossils?.[sp.id]?.count || 0) > 0;
                const art = treasureSvg(sp) || FOSSIL_ART.boneFragment;
                return `
                  <div style="display:flex;align-items:center;gap:8px;padding:8px;border-radius:8px;background:rgba(15,23,42,0.65);border:1px solid ${found ? '#2dd4bf66' : '#334155'};">
                    <div style="width:70px;height:70px;display:flex;align-items:center;justify-content:center;flex-shrink:0;${found ? '' : 'filter:brightness(0.18) saturate(0);opacity:0.45;'}">${art}</div>
                    <div style="min-width:0;">
                      <div style="font-size:0.82rem;font-weight:700;color:${found ? '#f8fafc' : '#94a3b8'};">${found ? sp.name : 'Undiscovered Fossil'}</div>
                      <div style="font-size:0.72rem;color:#94a3b8;">${found ? sp.lore : `Search ${sp.minDepth}m–${sp.maxDepth}m`}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="ach-prog-bar"><div class="ach-prog-fill" style="width:${pct}%"></div></div>
            <div class="skeleton-status-tag" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;">
              <span>${foundCount} / ${total} Specimens ${isComplete ? '• Set Complete!' : ''}</span>
              ${isComplete ? `<button type="button" class="btn btn-sm ${inAq ? 'btn-secondary' : 'btn-primary'} btn-place-exhibit" data-exhibit-id="${col.exhibitId}">${inAq ? 'In Aquarium (Remove)' : 'Place in Aquarium'}</button>` : ''}
            </div>
          </div>
        `;
      });

      html += `</div>`;
      if (lockedRealmCols.length > 0) {
        html += `<p class="skeleton-header-tip" style="margin-top:12px;color:#94a3b8;">🔒 ${lockedRealmCols.length} deeper Fossil Collections await once you unlock additional Fantasy Seas on the nautical map.</p>`;
      }

      if (classicFossils.length > 0) {
        html += `<h4 class="collection-heading" style="margin:20px 0 10px 0;">III  /  Regional Prehistoric Specimens</h4><div class="fossil-grid">`;
        classicFossils.forEach((item) => {
          const found = (save.data.fossils?.[item.id]?.count || 0) > 0;
          html += `
            <article class="fossil-card ${found ? 'fossil-discovered' : 'fossil-locked'}" style="display:flex;align-items:center;gap:12px;padding:12px;">
              <div style="width:52px;height:52px;display:flex;align-items:center;justify-content:center;flex-shrink:0;${found ? '' : 'filter:brightness(0.18) saturate(0);opacity:0.45;'}">${treasureSvg(item) || FOSSIL_ART.boneFragment}</div>
              <div class="fossil-info">
                <h4>${found ? item.name : 'Undiscovered Specimen'}</h4>
                <p class="fossil-lore">${found ? item.lore : `Found between ${item.minDepth}m and ${item.maxDepth}m in charted waters.`}</p>
              </div>
            </article>
          `;
        });
        html += `</div>`;
      }

      html += '</div>';
      return html;
    };

    const bindFossilTabEvents = () => {
      document.querySelectorAll('.btn-place-exhibit').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const exhibitId = e.currentTarget.dataset.exhibitId;
          const res = save.placeExhibitInAquarium(exhibitId);
          if (!res.ok) {
            if (res.reason === 'no_aquarium') this.showToast('Unlock your Personal Aquarium in the Tackle Shop to display fossil collections!');
            else if (res.reason === 'full') this.showToast(`Your Aquarium holds ${res.limit} decorations right now. Remove one or expand your tank!`);
            return;
          }
          soundManager.playButtonClick();
          this.showToast(res.placed ? `🏛️ Placed ${res.item.name} in your Aquarium!` : `Returned ${res.item.name} from Aquarium.`);
          document.getElementById('journal-tab-content').innerHTML = renderSkeletonsTab();
          bindFossilTabEvents();
        });
      });
    };

    const renderTrapsTab = () => {
      if (!this.trapSystem) return '<div>No trap system installed</div>';
      const trapCount = this.trapSystem.getTrapCount();

      if (trapCount <= 0) {
        return `
          <div class="traps-panel empty-trap-box" style="text-align:center; padding: 40px 20px;">
            <span style="font-size: 3.5rem; display:inline-block; width:64px; height:64px; margin-bottom:10px;">${MISC_ART.trapPot}</span>
            <h3 style="margin: 14px 0 8px 0; color: #f8fafc; font-size: 1.25rem;">No Seabed Drift Pots Deployed</h3>
            <p style="color: #94a3b8; font-size: 0.92rem; max-width: 440px; margin: 0 auto 24px auto; line-height: 1.6;">
              Seabed drift pots passively catch coastal crabs, lobsters, pearl oysters, and prehistoric fossil bone fragments over time. Purchase your first pot in the Tackle Shop to begin idle harvesting!
            </p>
            <button class="btn btn-primary" id="btn-traps-go-shop">Visit Tackle Shop to Buy Traps</button>
          </div>
        `;
      }

      const capacity = this.trapSystem.getStorageCapacity();
      const baitLvl = this.trapSystem.getBaitLevel ? this.trapSystem.getBaitLevel() : 0;
      const baitTier = this.trapSystem.getBaitTier ? this.trapSystem.getBaitTier() : null;
      const items = this.trapSystem.getStoredItems();
      const realmMult = this.trapSystem.getRealmMultiplier ? this.trapSystem.getRealmMultiplier() : 1;

      let itemsHtml = '<div class="traps-inventory-grid">';
      if (items.length === 0) {
        itemsHtml += `
          <div class="empty-trap-box">
            <span style="font-size: 2.5rem; display:inline-block; width:52px; height:52px; margin-bottom:8px;">${MISC_ART.trapPot}</span>
            <p>Your seabed pots are actively soaking with <strong>${baitTier?.label?.split(' (')[0] || 'Standard Bait'}</strong>!</p>
            <p class="empty-sub">Upgrade both your pots and Drift Pot Bait in the Tackle Shop to unlock lobsters, crystals, sunken relics, fossil bones, Mystery Crates, and rare gems.</p>
          </div>
        `;
      } else {
        items.forEach((it) => {
          const lootDef = TRAP_LOOT_TABLE.find(entry => entry.id === it.id);
          const baseVal = lootDef ? lootDef.value : (it.value || 0);
          const finalVal = Math.round(baseVal * realmMult);
          const rewardSummary = it.type === 'gem'
            ? `+${it.gems || lootDef?.gems || 1} Starlight Gem${(it.gems || 1) > 1 ? 's' : ''} • +${it.xp || 0} XP`
            : it.type === 'crate'
              ? `Mystery Crate → Inventory • +${it.xp || 0} XP`
              : `+$${finalVal.toLocaleString()} • +${it.xp || 10} XP`;
          itemsHtml += `
            <div class="trap-item-pill">
              <span class="trap-item-icon">${it.icon || '🦀'}</span>
              <div class="trap-item-info">
                <strong>${it.name}</strong>
                <span>${rewardSummary}</span>
              </div>
            </div>
          `;
        });
      }
      itemsHtml += '</div>';

      return `
        <div class="traps-panel">
          <div class="museum-intro">
            <p class="eyebrow">QUIET WATERS, HIDDEN FINDS</p>
            <h3>Seabed Drift Pots</h3>
            <p>Let your pots soak while you explore. Upgrade Drift Pot Bait &amp; Rigging in the Shop for rarer catches, Mystery Crates, and Starlight Gems.</p>
          </div>
          <div class="traps-header-info">
            <div class="stat-box">
              <span class="stat-label">Active Drift Pots</span>
              <span class="stat-value">${trapCount} Pots Deployed</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">Holding Net</span>
              <span class="stat-value">${items.length} / ${capacity} Catches</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">Bait &amp; Rigging</span>
              <span class="stat-value" style="color: #67e8f9;">Lv. ${baitLvl} · ${baitTier?.label?.split(' (')[0] || 'Standard Bait'}</span>
            </div>
            ${realmMult > 1 ? `
            <div class="stat-box">
              <span class="stat-label">Realm Bounty</span>
              <span class="stat-value" style="color: #38bdf8;">+${Math.round((realmMult - 1) * 100)}% Gold</span>
            </div>` : ''}
          </div>

          ${itemsHtml}

          <div class="traps-footer">
            <button class="btn btn-primary" id="btn-harvest-modal" ${items.length === 0 ? 'disabled' : ''}>
              <span class="btn-icon-svg" style="display:inline-block; width:20px; height:20px; vertical-align:middle; margin-right:6px;">${MISC_ART.harvestBasket}</span>Harvest All Traps (${items.length} Items)
            </button>
          </div>
        </div>
      `;
    };

    const renderCrewTab = () => `<div class="crew-panel" style="${this.mysteryCompanion?.crewTheme()||''}">
      ${save.data.level >= 25 && this.mysteryCompanion?.crewHTML(renderCrewCompanionCollection(save, this.mysteryCompanion)) || ''}
      <p class="skeleton-header-tip">Your vessel companions. Bring a friend aboard, or choose a new skin for your next voyage. Purchased skins are yours to reuse.</p>
      <div class="crew-grid">${Object.values(PET_DEFINITIONS).map(pet => {
        const unlocked = save.hasPet(pet.id), aboard = save.isPetEquipped(pet.id), skinId = save.getPetSkin(pet.id);
        return `<article data-unlock-id="pet:${pet.id}" class="crew-card ${unlocked ? '' : 'crew-locked'}">
          <div class="crew-card-top"><span>${pet.species}</span><span>${unlocked ? aboard ? 'Aboard' : 'Resting' : 'Undiscovered'}</span></div>
          <div class="crew-art-portrait">${crewPortrait(pet.id, skinId)}</div><h3>${pet.name}</h3>
          <p>${pet.lore}</p><p class="crew-perk">${unlocked ? pet.perk : pet.unlockHint}</p>
          ${unlocked ? `<button class="btn btn-secondary" data-equip-pet="${pet.id}" aria-pressed="${aboard}">${aboard ? 'Let rest ashore' : 'Bring aboard'}</button>` : ''}
          <div class="crew-wardrobe"><h4>Companion Skins</h4><div class="crew-skin-grid">${Object.values(PET_SKINS[pet.id]).map(look => {
            const owned = save.hasPetSkin(pet.id, look.id), equipped = look.id === skinId;
            return `<div data-unlock-id="petSkin:${pet.id}:${look.id}" class="crew-skin-card ${equipped ? 'is-equipped' : ''}">
              <div class="crew-skin-art">${crewPortrait(pet.id, look.id)}</div>
              <strong>${look.label}</strong><p>${look.desc}</p>
              <button type="button" class="btn btn-secondary" data-pet-skin="${look.id}" data-pet-id="${pet.id}" aria-pressed="${equipped}" ${!unlocked || equipped ? 'disabled' : ''}>
                ${!unlocked ? 'Meet this friend first' : equipped ? 'Equipped' : owned ? 'Equip' : `Buy & equip · ${look.cost} Gems`}
              </button></div>`;
          }).join('')}</div></div>
        </article>`;
      }).join('')}</div></div>`;

    const relicData = save.data.relics || {};
    const restoredRelicsCount = Object.values(relicData).filter(r => r.restored).length;
    const activeTrapCount = this.trapSystem ? this.trapSystem.getTrapCount() : 0;
    const unlockedPetCount = Object.keys(PET_DEFINITIONS).filter(id => save.hasPet(id)).length;

    const modalBody = `
      <div class="journal-logbook-container">
        <!-- 2 Primary Menus -->
        <div class="primary-menu-tabs journal-nav-primary">
          <button class="primary-tab-btn journal-nav-btn ${primaryMenu === 'journal' ? 'active' : ''}" id="primary-menu-journal" type="button">
            <span class="journal-nav-art">${MISC_ART.fieldJournalBook}</span>
            <span class="journal-nav-copy"><strong>Field Journal</strong><small>Collections</small></span>
          </button>
          <button class="primary-tab-btn journal-nav-btn ${primaryMenu === 'logbook' ? 'active' : ''}" id="primary-menu-logbook" type="button">
            <span class="journal-nav-art"><svg viewBox="0 0 96 76" aria-hidden="true">
              <path fill="#291938" stroke="#dbac60" stroke-width="3" d="M10 66V30C10 -4 86 -4 86 30V66Z"/>
              <path d="M17 61V31C17 3 79 3 79 31V61Z" fill="#145064" stroke="#fae1a3"/>
              <path fill="#81d2cd" opacity=".27" d="M21 59L42 13H56L35 59ZM47 59L65 17L70 21L54 59Z"/>
              <path fill="#f6bf58" stroke="#ffe7ae" stroke-width="2" d="M30 36L19 25V48L30 41Q49 57 75 34Q61 24 49 27L39 21L40 30Z"/>
              <path fill="#af5924" d="M31 39Q51 45 73 34Q49 55 31 39M53 30L41 36L53 40Z"/>
              <circle cx="63" cy="32" r="2"/><path fill="#764526" stroke="#f5ca74" stroke-width="2" d="M7 57H89V65H94V70H2V65H7Z"/>
              <path fill="#ffe5a2" d="M33 60H63V67H33ZM48 5L50 12L57 14L50 16L48 23L46 16L39 14L46 12Z"/>
            </svg></span>
            <span class="journal-nav-copy"><strong class="trophy-room-label">Trophy Room <span id="trophy-claim-ready" class="trophy-claim-ready" role="img" aria-label="Achievement rewards ready to claim" title="Achievement rewards ready to claim" hidden>${DAILY_GIFT_BADGE}</span></strong><small>Career</small></span>
          </button>
        </div>

        <!-- Primary Menu 1: Field Journal & Collections -->
        <div id="view-journal" style="display: ${primaryMenu === 'journal' ? 'block' : 'none'};">
          <div class="journal-wrapper">
            <div class="journal-tabs journal-nav-featured">
              <button class="tab-btn journal-nav-btn ${defaultSubTab === 'fieldlog' ? 'active' : ''}" id="tab-fieldlog" type="button"><span class="journal-nav-art">${JOURNAL_TAB_ART.almanac}</span><span class="journal-nav-copy"><strong>Angler's Almanac</strong><small>${caughtSpeciesCount} / ${allSpecies.length}</small></span></button>
              <button class="tab-btn journal-nav-btn ${defaultSubTab === 'messages' ? 'active' : ''}" id="tab-messages" type="button"><span class="journal-nav-art">${JOURNAL_TAB_ART.echoes}</span><span class="journal-nav-copy"><strong>Echoes of the Sea</strong><small>${save.getEchoesProgress().count} / 20</small></span></button>
              <button class="tab-btn journal-nav-btn ${defaultSubTab === 'scoreboard' ? 'active' : ''}" id="tab-scoreboard" type="button"><span class="journal-nav-art">${JOURNAL_TAB_ART.scoreboard}</span><span class="journal-nav-copy"><strong>Scoreboard</strong><small>Ranks</small></span></button>
            </div>
            <div class="journal-tabs journal-nav-collections">
              <button class="tab-btn journal-nav-btn ${defaultSubTab === 'crew' ? 'active' : ''}" id="tab-crew" type="button"><span class="journal-nav-art">${JOURNAL_TAB_ART.crew}</span><span class="journal-nav-copy"><strong>Vessel Crew</strong><small>${unlockedPetCount} / ${Object.keys(PET_DEFINITIONS).length}</small></span></button>
              <button class="tab-btn journal-nav-btn ${defaultSubTab === 'relics' ? 'active' : ''}" id="tab-relics" type="button"><span class="journal-nav-art">${JOURNAL_TAB_ART.relics}</span><span class="journal-nav-copy"><strong>Cabin Shelf</strong><small>${restoredRelicsCount} / ${RELIC_TYPES.length}</small></span></button>
              <button class="tab-btn journal-nav-btn ${defaultSubTab === 'skeletons' ? 'active' : ''}" id="tab-skeletons" type="button"><span class="journal-nav-art">${JOURNAL_TAB_ART.fossils}</span><span class="journal-nav-copy"><strong>Fossils</strong><small>${fossilCount} / ${allFossilItems.length}</small></span></button>
              <button class="tab-btn journal-nav-btn ${defaultSubTab === 'traps' ? 'active' : ''}" id="tab-traps" type="button"><span class="journal-nav-art">${JOURNAL_TAB_ART.traps}</span><span class="journal-nav-copy"><strong>Seabed Traps</strong><small>${activeTrapCount > 0 ? 'Set' : 'Not owned'}</small></span></button>
              <button class="tab-btn journal-nav-btn ${defaultSubTab === 'pages' ? 'active' : ''}" id="tab-sunken-pages" type="button"><span class="journal-nav-art">${sunkenScrollIcon}</span><span class="journal-nav-copy"><strong>Sunken pages</strong><small>${save.getSunkenPages().length} / ${SUNKEN_PAGES.length} manuscripts preserved</small></span></button>
            </div>
            <div id="journal-tab-content">
              ${defaultSubTab === 'crew' ? renderCrewTab() : defaultSubTab === 'traps' ? renderTrapsTab() : defaultSubTab === 'skeletons' ? renderSkeletonsTab() : defaultSubTab === 'relics' ? '' : defaultSubTab === 'aquarium' ? '' : defaultSubTab === 'scoreboard' ? '' : renderAlmanacHtml(currentAlmanacZone)}
            </div>
          </div>
        </div>

        <!-- Primary Menu 2: Trophy Room -->
        <div id="view-logbook" style="display: ${primaryMenu === 'logbook' ? 'block' : 'none'};">
          ${this.getLogbookHtml()}
        </div>
      </div>
    `;

    this.openModal("Angler's Almanac & Field Journal", modalBody);
    const resetJournalScroll = () => {
      for (const node of [
        document.getElementById('modal-content'),
        document.getElementById('modal-container'),
        document.getElementById('view-journal'),
        document.getElementById('view-logbook'),
        document.getElementById('journal-tab-content'),
        document.querySelector?.('.journal-logbook-container'),
      ]) {
        if (node) node.scrollTop = 0;
      }
    };
    resetJournalScroll();
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(resetJournalScroll);
    this.updateTrophyClaimIndicator();

    const journalTabBtn = document.getElementById('primary-menu-journal');
    const logbookTabBtn = document.getElementById('primary-menu-logbook');
    const viewJournal = document.getElementById('view-journal');
    const viewLogbook = document.getElementById('view-logbook');
    bindAchievementActions(this, viewLogbook, () => soundManager.playCoin());

    journalTabBtn?.addEventListener('click', () => {
      soundManager.playButtonClick();
      this.activeModal = 'journal';
      if (this._journalNavState) this._journalNavState.primaryMenu = 'journal';
      journalTabBtn.classList.add('active');
      logbookTabBtn.classList.remove('active');
      viewJournal.style.display = 'block';
      viewLogbook.style.display = 'none';
      if(document.getElementById('tab-scoreboard')?.classList.contains('active'))this.renderScoreboardTab(this._scoreboardSortMode || 'level');
    });

    let stopCrewCollection = () => {};
    const cleanupCrewCollection = () => {
      this.mysteryCompanion?.cleanupCrew?.();
      stopCrewCollection();
      stopCrewCollection = () => {};
    };

    logbookTabBtn?.addEventListener('click', () => {
      cleanupCrewCollection();
      this.stopScoreboardUpdates();
      soundManager.playButtonClick();
      this.activeModal = 'achievements';
      if (this._journalNavState) this._journalNavState.primaryMenu = 'logbook';
      logbookTabBtn.classList.add('active');
      journalTabBtn.classList.remove('active');
      viewJournal.style.display = 'none';
      viewLogbook.innerHTML = this.getLogbookHtml();
      viewLogbook.style.display = 'block';
    });

    const bindCrewEvents = () => {
      cleanupCrewCollection();
      if (save.data.level >= 25) this.mysteryCompanion?.bindCrew();
      const crewTabRoot = document.getElementById('journal-tab-content');
      stopCrewCollection = bindCrewCompanionCollection(this, crewTabRoot, () => {
        if (!crewTabRoot?.isConnected || !document.getElementById('tab-crew')?.classList.contains('active')) return;
        const panel = crewTabRoot.querySelector('.crew-panel');
        if (panel) panel.setAttribute('style', this.mysteryCompanion?.crewTheme() || '');
        const existingCard = crewTabRoot.querySelector('.bond-crew');
        if (existingCard && this.mysteryCompanion) {
          existingCard.outerHTML = this.mysteryCompanion.crewHTML(renderCrewCompanionCollection(save, this.mysteryCompanion));
          this.mysteryCompanion.bindCrew();
        }
      });
      document.querySelectorAll('[data-equip-pet]').forEach(button => button.addEventListener('click', () => {
        const id = button.dataset.equipPet;
        save.setPetEquipped(id, !save.isPetEquipped(id));
        document.getElementById('journal-tab-content').innerHTML = renderCrewTab();
        bindCrewEvents();
      }));
      document.querySelectorAll('[data-pet-skin]').forEach(button => button.addEventListener('click', async () => {
        const petId = button.dataset.petId, skinId = button.dataset.petSkin;
        const key = save.getActiveStorageKey(), panel = document.getElementById('journal-tab-content');
        if (!save.hasPet(petId) || this._petSkinBusy) return;
        this._petSkinBusy = true; button.disabled = true;
        try {
          if (!save.hasPetSkin(petId, skinId) && save.getGemBalance() < PET_SKINS[petId][skinId].cost) {
            save.gemShop?.insufficient(PET_SKINS[petId][skinId].cost); return;
          }
          const apply = () => save.purchasePetSkin(petId, skinId);
          const success = save.gemShop ? await save.gemShop.purchase('petSkin', { petId, skinId }, apply) : apply();
          if (key !== save.getActiveStorageKey() || !panel.isConnected || !document.getElementById('tab-crew')?.classList.contains('active')) return;
          if (success) this.showToast(`${PET_SKINS[petId][skinId].label} equipped.`);
          else if (!save.gemShop) this.showToast('Not enough Gems for that companion skin.');
          panel.innerHTML = renderCrewTab(); bindCrewEvents();
        } finally { this._petSkinBusy = false; if (button.isConnected) button.disabled = false; }
      }));
    };
    if (defaultSubTab === 'crew') {bindCrewEvents();bindProgressionReview(this);}
    const bindAlmanacEvents = () => {
      document.querySelectorAll('.almanac-pill-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          soundManager.playButtonClick();
          const zKey = e.currentTarget.getAttribute('data-zone');
          currentAlmanacZone = zKey;
          this._currentAlmanacZone = zKey;
          if (this._journalNavState) this._journalNavState.almanacZone = zKey;
          document.getElementById('journal-tab-content').innerHTML = renderAlmanacHtml(zKey);
          bindAlmanacEvents();
        });
      });

      document.querySelectorAll('.btn-claim-zone-perk').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const zKey = e.currentTarget.getAttribute('data-zone');
          const res = this.saveSystem.claimZonePerk(zKey);
          if (res.success) {
            soundManager.playUpgrade();
            this.showToast(`🎉 UNLOCKED PERK: ${res.perk.title}! (${res.perk.description})`);
            document.getElementById('journal-tab-content').innerHTML = renderAlmanacHtml(zKey);
            bindAlmanacEvents();
          } else {
            this.showToast(`❌ ${res.reason}`);
          }
        });
      });

      document.querySelectorAll('canvas[data-species]').forEach(canvas => {
        const species = allSpecies.find(fish => fish.id === canvas.dataset.species);
        if (!species) return;
        try {
          const fish = new Fish(species, 0, 0);
          fish.isShiny=false; fish.crown=null; fish.direction=1; fish.facingScale=1;
          fish.wiggleTimer=.8;
          if (species.isMythic) {
            fish.options.cardPortrait=canvas.classList.contains('silhouette');
            fish.auraTime=.8;
            canvas.parentElement.style.setProperty('--mythic-light',species.secondaryColor);
          }
          const ctx=canvas.getContext('2d');
          if (!ctx) return;
          // Measure actual painted extents, including asymmetric fins and long trailing tails.
          const scratch=document.createElement('canvas');
          scratch.width=360; scratch.height=240;
          const paint=scratch.getContext('2d',{willReadFrequently:true});
          fish.x=180; fish.y=120;
          for (const scale of [1.5,.75,.35]) {
            paint.clearRect(0,0,360,240);
            fish.scale=scale;
            fish.render(paint,0);
            const pixels=paint.getImageData(0,0,360,240).data;
            let l=360,r=0,u=240,d=0;
            for(let i=3;i<pixels.length;i+=4) if(pixels[i]>14){
              const x=(i>>2)%360,y=Math.floor(i/1440);
              l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);d=Math.max(d,y);
            }
            if(r<l || ((l<3||r>356||u<3||d>236)&&scale>.35)) continue;
            const w=r-l+5,h=d-u+5,k=.89*Math.min((canvas.width-8)/w,(canvas.height-6)/h);
            if(canvas.classList.contains('silhouette')) ctx.filter='brightness(0) opacity(.35)';
            ctx.drawImage(scratch,l-2,u-2,w,h,(canvas.width-w*k)/2,(canvas.height-h*k)/2,w*k,h*k);
            break;
          }
        } catch (err) {
          console.warn('Almanac preview render error for', species.id, err);
        }
      });
    };

    const setupTabListeners = () => {
      const activateTab = (tabId) => {
        cleanupCrewCollection();
        this.stopScoreboardUpdates();
        document.querySelectorAll('#view-journal .tab-btn').forEach((b) => b.classList.remove('active'));
        document.getElementById(tabId)?.classList.add('active');
        const tabMap = {
          'tab-fieldlog': 'fieldlog',
          'tab-messages': 'messages',
          'tab-sunken-pages': 'pages',
          'tab-scoreboard': 'scoreboard',
          'tab-crew': 'crew',
          'tab-relics': 'relics',
          'tab-skeletons': 'skeletons',
          'tab-traps': 'traps',
        };
        if (this._journalNavState && tabMap[tabId]) {
          this._journalNavState.subTab = tabMap[tabId];
        }
        for (const node of [
          document.getElementById('modal-content'),
          document.getElementById('journal-tab-content'),
          document.querySelector?.('.journal-logbook-container'),
        ]) {
          if (node) node.scrollTop = 0;
        }
      };

      document.getElementById('tab-fieldlog')?.addEventListener('click', () => {
        soundManager.playButtonClick();
        activateTab('tab-fieldlog');
        document.getElementById('journal-tab-content').innerHTML = renderAlmanacHtml(currentAlmanacZone);
        bindAlmanacEvents();
      });

      document.getElementById('tab-messages')?.addEventListener('click', () => {
        activateTab('tab-messages');
        this.renderBottleLetters();
      });
      document.getElementById('tab-sunken-pages')?.addEventListener('click', () => {
        activateTab('tab-sunken-pages');
        renderSunkenArchive(this);
      });

      document.getElementById('tab-scoreboard')?.addEventListener('click', () => {
        soundManager.playButtonClick();
        activateTab('tab-scoreboard');
        this.renderScoreboardTab('level');
      });

      const crewBtn = document.getElementById('tab-crew');
      if (crewBtn) {
        crewBtn.addEventListener('click', () => {
          soundManager.playButtonClick();
          activateTab('tab-crew');
          document.getElementById('journal-tab-content').innerHTML = renderCrewTab();
          bindCrewEvents();
        });
      }

      document.getElementById('tab-relics')?.addEventListener('click', () => {
        soundManager.playButtonClick();
        activateTab('tab-relics');
        this.renderCabinShelfTab();
      });

      document.getElementById('tab-skeletons')?.addEventListener('click', () => {
        soundManager.playButtonClick();
        activateTab('tab-skeletons');
        document.getElementById('journal-tab-content').innerHTML = renderSkeletonsTab();
        bindFossilTabEvents();
      });

      document.getElementById('tab-traps')?.addEventListener('click', () => {
        soundManager.playButtonClick();
        activateTab('tab-traps');
        document.getElementById('journal-tab-content').innerHTML = renderTrapsTab();
        this.bindTrapsTabEvents();
      });

    };

    setupTabListeners();
    const priorJournalCleanup = this._activeModalCleanup;
    this._activeModalCleanup = () => { cleanupCrewCollection(); priorJournalCleanup?.(); };

    if (primaryMenu === 'journal') {
      if (defaultSubTab === 'messages') {
        this.renderBottleLetters();
      } else if (defaultSubTab === 'pages') {
        renderSunkenArchive(this);
      } else if (defaultSubTab === 'relics') {
        this.renderCabinShelfTab();
      } else if (defaultSubTab === 'skeletons') {
        bindFossilTabEvents();
      } else if (defaultSubTab === 'aquarium') {
        this.renderAquariumTab();
      } else if (defaultSubTab === 'scoreboard') {
        this.renderScoreboardTab(resolvedSortMode);
      } else if (defaultSubTab === 'traps') {
        this.bindTrapsTabEvents();
      } else if (defaultSubTab === 'fieldlog') {
        bindAlmanacEvents();
      }
    }
  }

  renderBottleLetters() {
    renderSeaEchoes(this);
  }

  bindTrapsTabEvents() {
    const harvestBtn = document.getElementById('btn-harvest-modal');
    if (harvestBtn) {
      harvestBtn.addEventListener('click', () => {
        this.handleTrapClick();
        this.openJournalLogbook('journal', 'traps');
      });
    }
    const goShopBtn = document.getElementById('btn-traps-go-shop');
    if (goShopBtn) {
      goShopBtn.addEventListener('click', () => {
        this.openShop();
      });
    }
  }

  // Fetch shared rankings; local standings are explicitly labelled if offline.
  stopScoreboardUpdates() {
    this._scoreboardCleanup?.(); this._scoreboardCleanup=null;
  }

  startScoreboardUpdates(mode, container) {
    if(this._scoreboardCleanup || !container.isConnected)return;
    const username=accountManager.getCurrentUser();
    this._scoreboardCleanup=leaderboardManager.watchBoard(this.saveSystem,mode,board=>this.renderScoreboardTab(mode,board),{
      isActive:()=>container.isConnected && this.activeModal==='journal' && document.getElementById('tab-scoreboard')?.classList.contains('active') && username===accountManager.getCurrentUser(),
      queryOptions:()=>({derby:mode==='derby'?getCurrentDerby(Date.now(),worldCycle.serverOffset||0):null}),
    });
  }

  async renderScoreboardTab(sortMode = 'level', board = null) {
    this._scoreboardSortMode=sortMode;
    if (this._journalNavState) this._journalNavState.sortMode = sortMode;
    const container = document.getElementById('journal-tab-content');
    if (!container) return;

    if (!board) {
      this.stopScoreboardUpdates();
      const request = this.scoreboardRequest = (this.scoreboardRequest || 0) + 1;
      const username = accountManager.getCurrentUser();
      container.innerHTML = '<p role="status" class="scoreboard-loading">Connecting to the World Angler Scoreboard…</p>';
      const loading = container.firstElementChild;
      try { board = await leaderboardManager.getBoard(this.saveSystem, sortMode, {fresh:true,derby:sortMode==='derby'?getCurrentDerby(Date.now(),worldCycle.serverOffset||0):null}); }
      catch {
        board = { entries: this.saveSystem.getScoreboardData(), online: false };
      }
      // A delayed response must never replace a different journal tab/account.
      if (request !== this.scoreboardRequest || !container.isConnected ||
          container.firstElementChild !== loading || username !== accountManager.getCurrentUser()) return;
    }

    const rawEntries = board.entries;
    const isGuest = accountManager.isGuest();
    const currentUser = accountManager.getCurrentUser();

    // Sort according to requested ranking mode
    const sorted = [...rawEntries];
    if (sortMode === 'level') {
      sorted.sort((a, b) => {
        if (b.level !== a.level) return b.level - a.level;
        if (b.xp !== a.xp) return b.xp - a.xp;
        if (b.coins !== a.coins) return b.coins - a.coins;
        if (b.totalFishCaught !== a.totalFishCaught) return b.totalFishCaught - a.totalFishCaught;
        return a.createdAt - b.createdAt;
      });
    } else if (sortMode === 'money') {
      sorted.sort((a, b) => {
        if (b.coins !== a.coins) return b.coins - a.coins;
        if (b.totalGoldEarned !== a.totalGoldEarned) return b.totalGoldEarned - a.totalGoldEarned;
        if (b.level !== a.level) return b.level - a.level;
        return a.createdAt - b.createdAt;
      });
    }

    const derbyData = sortMode === 'derby'
      ? getLocalDerbyStandings(this.saveSystem, rawEntries, Date.now(), worldCycle.serverOffset || 0)
      : null;

    const top50 = sorted.slice(0, SCOREBOARD_LIMIT);

    let userRank = -1;
    let userStats = null;
    if (!isGuest && currentUser) {
      userRank = top50.findIndex(e => e.isCurrent) + 1;
      userStats = sorted.find(e => e.isCurrent) || board.ownScore;
    }

    let html = `
      <div class="scoreboard-container">
        <!-- Scoreboard Header Card -->
        <div class="scoreboard-header-card">
          <div class="scoreboard-header-left">
            <div class="scoreboard-trophy-badge">${simpleIcon('trophy')}</div>
            <div>
              <h3 class="scoreboard-title">World Angler Scoreboard</h3>
              <p class="scoreboard-subtitle">
                ${board.online ? 'The finest captains across the Seven Seas. Rankings update every 15 seconds. Guest voyages remain unranked.' : 'Offline: showing captain accounts saved in this browser. World rankings will return when you reconnect.'}
              </p>
            </div>
          </div>
          <div class="scoreboard-header-actions">
            <button class="scoreboard-pill-btn scoreboard-refresh" id="btn-scoreboard-refresh">${simpleIcon('refresh')} Refresh</button>
            <div class="scoreboard-toggle-pill-group">
              <button class="scoreboard-pill-btn ${sortMode === 'level' ? 'active' : ''}" data-sort="level">
                ${simpleIcon('medal')} Level · Top 50
              </button>
              <button class="scoreboard-pill-btn ${sortMode === 'money' ? 'active' : ''}" data-sort="money">
                ${simpleIcon('coin')} Wealth · Top 50
              </button>
              <button class="scoreboard-pill-btn ${sortMode === 'derby' ? 'active' : ''}" data-sort="derby">
                ${simpleIcon('trophy')} Weekly Derby
              </button>
            </div>
          </div>
        </div>
    `;

    if (sortMode === 'derby' && derbyData) {
      const { derby, standings } = derbyData;
      const ownDerby = this.saveSystem?.data?.weeklyDerby;
      const ownScore = (ownDerby && ownDerby.weekId === derby.weekId && ownDerby.challengeId === derby.id) ? (ownDerby.score || 0) : 0;
      html += `
        <div class="derby-banner">
          <div class="derby-banner-top">
            <div class="derby-title-wrap">
              <span class="derby-icon">${simpleIcon('trophy')}</span>
              <div>
                <h4>${derby.title}</h4>
                <p>${derby.desc}</p>
              </div>
            </div>
            <div class="derby-meta">
              <span class="derby-timer">${simpleIcon('timer')} Resets in ${derby.remaining.days}d ${derby.remaining.hours}h ${derby.remaining.minutes}m</span>
              <strong class="derby-own-score">Your Best: ${ownScore.toLocaleString()} ${derby.unit}</strong>
            </div>
          </div>
          <div id="derby-claim-slot" class="derby-claim-slot" aria-live="polite"></div>
          <details class="derby-prizes-details" open>
            <summary>${simpleIcon('gem')} This Week's Top 3 Podium Rewards · Week #${derby.weekId} (1–2 Random Prizes)</summary>
            <div class="derby-podium-grid">
              ${[1, 2, 3].map(r => {
                const tier = DERBY_PLACEMENT_TIERS[r];
                const preview = getWeeklyDerbyPodiumPreview({ weekId: derby.weekId, challengeId: derby.id, rank: r });
                const previewItems = Array.isArray(preview.items) ? preview.items.slice(0, 2) : [];
                return `
                  <article class="derby-podium-card derby-tier-${r}" style="--tier-ink:${tier.color}">
                    <div class="derby-podium-head">
                      <span class="derby-podium-crest">${derbyBadgeSvg(tier.badgeId)}</span>
                      <div>
                        <strong>${tier.label}</strong>
                        <small>${previewItems.length === 1 ? '1 Weekly Reward' : '2 Weekly Rewards'}</small>
                      </div>
                    </div>
                    <ul class="derby-podium-items">
                      ${previewItems.map(item => `
                        <li class="derby-podium-item" data-rarity="${item.rarity || 'rare'}">
                          <strong>${esc(item.label)}</strong>
                          <span>${esc(item.detail || '')}</span>
                        </li>
                      `).join('')}
                    </ul>
                  </article>
                `;
              }).join('')}
            </div>
          </details>
        </div>
      `;
      if (standings.length === 0) {
        html += `
          <div class="scoreboard-empty-state">
            <div class="scoreboard-empty-art">${simpleIcon('trophy')}</div>
            <h4>No Weekly Derby Entries Yet</h4>
            <p>Set sail with a registered Captain account and complete a dive to post your score for <strong>${derby.title}</strong>!</p>
          </div>
        `;
      } else {
        html += `
          <div class="scoreboard-table-wrap" tabindex="0" role="region" aria-label="Weekly Derby rankings">
            <table class="scoreboard-table scoreboard-table-compact derby-standings">
              <thead>
                <tr>
                  <th style="width:70px;text-align:center;">Rank</th>
                  <th style="text-align:left;">Captain</th>
                  <th style="text-align:center;">Weekly Score (${derby.unit})</th>
                  <th aria-label="Best catch"></th>
                </tr>
              </thead>
              <tbody>
                ${standings.slice(0, 50).map((entry, idx) => {const own=entry.isCurrent&&this.saveSystem?profileSelection(this.saveSystem):null;const appearance=own?{background:own.background,borderStyle:own.border,title:own.title,anglerTitle:own.legacyTitle,appearance:this.saveSystem.data.appearance}:entry.profileAppearance;const custom=appearance?scoreboardCosmeticsMarkup({...entry,profileAppearance:appearance}):null;return `
                  <tr class="scoreboard-row ${idx === 0 ? 'row-top-1' : idx === 1 ? 'row-top-2' : idx === 2 ? 'row-top-3' : ''} ${entry.isCurrent ? 'row-current-user' : ''} ${custom?.customBackground?'has-custom-profile':''}" ${custom?.customBackground?`style="--score-profile:${profileMeta(appearance.background||appearance.profile)?.colors?.[1]||'#18344c'}"`:''}>
                    <td style="text-align:center;">${idx < 3 ? `<span class="rank-medal">${simpleIcon(['medal','medal_silver','medal_bronze'][idx])} ${idx + 1}</span>` : `#${idx + 1}`}</td>
                    <td style="text-align:left;"><div class="captain-cell">${custom?`<div class="scoreboard-cosmetic-profile">${custom.markup}</div>`:`<div class="captain-identity-inline"><span class="captain-avatar">${simpleIcon('captain')}</span><span class="captain-username">${escapeScoreboardText(entry.username)}</span></div>`}<div class="captain-row-actions"><button type="button" class="scoreboard-inspect-btn" data-inspect-derby="${idx}" aria-label="Inspect ${escapeScoreboardText(entry.username)}'s profile" title="Inspect captain profile">${simpleIcon('inspect')}</button></div></div></td>
                    <td style="text-align:center;color:#facc15;font-weight:800;">${Number(entry.score || 0).toLocaleString()} ${derby.unit}</td>
                    <td style="text-align:right;color:#93c5fd;">${entry.bestCatchName ? escapeScoreboardText(entry.bestCatchName) : '—'}</td>
                  </tr>
                `;}).join('')}
              </tbody>
            </table>
          </div>
        `;
      }
      if (board.syncFailed) html += '<p role="status">Your score could not be uploaded yet. Your game is saved locally; use Refresh to retry.</p>';
      html += `</div>`;
      container.innerHTML = html;
      bindProfileMotion(this, container);
      this.startScoreboardUpdates(sortMode, container);
      const derbySlice = standings.slice(0, 50);
      container.querySelectorAll('[data-inspect-derby]').forEach(btn => {
        btn.addEventListener('click', () => {
          const picked = derbySlice[Number(btn.dataset.inspectDerby)];
          if (picked) { soundManager.playButtonClick(); this.openPlayerProfileModal(picked, { derby, sortMode: 'derby' }); }
        });
      });
      container.querySelector('#btn-scoreboard-refresh')?.addEventListener('click', () => this.renderScoreboardTab('derby'));
      container.querySelectorAll('.scoreboard-pill-btn[data-sort]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          soundManager.playButtonClick();
          this.renderScoreboardTab(e.currentTarget.getAttribute('data-sort'));
        });
      });
      this.hydrateDerbyRewardsPanel(container, board);
      return;
    }

    // Status Banner: Account vs Guest
    if (isGuest) {
      html += `
        <div class="scoreboard-guest-banner">
          <div class="guest-banner-icon">${simpleIcon('anchor')}</div>
          <div class="guest-banner-text">
            <strong>Playing as Guest:</strong> Only created player accounts are officially ranked on the Top 50 Scoreboard. Guest catches and coins are stored locally and excluded from standings.
          </div>
          <button class="btn btn-primary btn-sm" id="btn-scoreboard-open-auth">
            Create Account & Join Ranks
          </button>
        </div>
      `;
    } else if (userStats) {
      html += `
        ${captainCosmeticsMarkup(this.saveSystem,currentUser)}
        <div class="scoreboard-user-banner">
          <div class="user-banner-col">
            <span class="user-banner-label">Your Captain Account</span>
            <span class="user-banner-val">${simpleIcon('captain')} <strong>${escapeScoreboardText(currentUser)}</strong></span>
          </div>
          <div class="user-banner-col">
            <span class="user-banner-label">Current Standing</span>
            <span class="user-banner-val" style="color: #facc15;">${simpleIcon('medal')} ${userRank > 0 ? `#${userRank}` : board.syncFailed ? 'Sync pending' : 'Outside Top 50'}</span>
          </div>
          <div class="user-banner-col">
            <span class="user-banner-label">Level</span>
            <span class="user-banner-val">${simpleIcon('star')} Lv. ${userStats.level}</span>
          </div>
          <div class="user-banner-col">
            <span class="user-banner-label">Purse Wealth</span>
            <span class="user-banner-val" style="color: #38bdf8;">${simpleIcon('coin')} ${userStats.coins.toLocaleString()}</span>
          </div>
          <div class="user-banner-col">
            <span class="user-banner-label">Deepest Dive</span>
            <span class="user-banner-val">${simpleIcon('anchor')} ${Math.round(userStats.maxDepthReached)}m</span>
          </div>
        </div>
      `;
    }

    if (top50.length === 0) {
      html += `
        <div class="scoreboard-empty-state">
          <div class="scoreboard-empty-art">${simpleIcon('scroll')}</div>
          <h4>No Ranked Captains Yet</h4>
          <p>
            ${board.online ? 'Captains appear here after playing online with a registered account.' : 'No registered captain saves were found in this browser.'}
            Guest accounts are not ranked.
            Create an account to be ranked #1 on the scoreboard!
          </p>
          <button class="btn btn-primary" id="btn-scoreboard-register-empty">
            ${simpleIcon('captain')} Create First Captain Account
          </button>
        </div>
      `;
    } else {
      html += `
        <div class="scoreboard-table-wrap" tabindex="0" role="region" aria-label="Captain rankings">
          <table class="scoreboard-table scoreboard-table-compact">
            <thead>
              <tr>
                <th style="width: 68px; text-align: center;">Rank</th>
                <th style="text-align: left;">Captain</th>
                <th style="text-align: center;">${sortMode === 'level' ? `${simpleIcon('star')} Level` : `${simpleIcon('coin')} Coins`}</th>
                <th style="text-align: right;">${sortMode === 'level' ? `${simpleIcon('coin')} Coins` : `${simpleIcon('star')} Level`}</th>
              </tr>
            </thead>
            <tbody>
      `;

      top50.forEach((item, idx) => {
        const rank = idx + 1;
        let rankBadge = `<span class="rank-num">#${rank}</span>`;
        let rowClass = 'scoreboard-row';

        if (rank === 1) {
          rankBadge = `<span class="rank-medal rank-gold">${simpleIcon('medal')} 1</span>`;
          rowClass += ' row-top-1';
        } else if (rank === 2) {
          rankBadge = `<span class="rank-medal rank-silver">${simpleIcon('medal_silver')} 2</span>`;
          rowClass += ' row-top-2';
        } else if (rank === 3) {
          rankBadge = `<span class="rank-medal rank-bronze">${simpleIcon('medal_bronze')} 3</span>`;
          rowClass += ' row-top-3';
        }

        if (item.isCurrent) {
          rowClass += ' row-current-user';
        }

        const primaryCol = sortMode === 'level'
          ? `<span class="level-badge-tag">Lv. ${item.level}</span>`
          : `<span class="coin-gold-tag">${simpleIcon('coin')} ${item.coins.toLocaleString()}</span>`;

        const secondaryCol = sortMode === 'level'
          ? `<span class="coin-muted-tag">${simpleIcon('coin')} ${item.coins.toLocaleString()}</span>`
          : `<span class="level-badge-tag">Lv. ${item.level}</span>`;

      const ownStyle=item.isCurrent&&this.saveSystem?profileSelection(this.saveSystem):null;
      const appearance=ownStyle?{background:ownStyle.background,borderStyle:ownStyle.border,title:ownStyle.title,anglerTitle:ownStyle.legacyTitle,derbyBadges:ownStyle.derbyBadges,appearance:this.saveSystem.data.appearance}:item.profileAppearance;
        const custom=appearance?scoreboardCosmeticsMarkup({...item,profileAppearance:appearance}):null;
        html += `
          <tr class="${rowClass}${custom?.customBackground?' has-custom-profile':''}" ${custom?.customBackground?`style="--score-profile:${profileMeta(appearance.background||appearance.profile)?.colors?.[1]||'#18344c'};--score-accent:${profileMeta(appearance.background||appearance.profile)?.colors?.[2]||'#e4cc9e'}"`:''}>
            <td style="text-align: center;">${rankBadge}</td>
            <td style="text-align: left;">
              <div class="captain-cell">
                ${custom?`<div class="scoreboard-cosmetic-profile">${custom.markup}</div>`:`
                <div class="captain-identity-inline"><span class="captain-avatar">${simpleIcon('captain')}</span>
                <span class="captain-username">${escapeScoreboardText(item.username)}</span></div>`}
                <div class="captain-row-actions">
                  <button type="button" class="scoreboard-inspect-btn" data-inspect-captain="${idx}" aria-label="Inspect ${escapeScoreboardText(item.username)}'s profile" title="Inspect captain profile">${simpleIcon('inspect')}</button>
                  ${item.id ? `<button class="btn btn-secondary btn-sm scoreboard-visit-btn" data-visit-aquarium="${escapeScoreboardText(item.id)}" data-visit-username="${escapeScoreboardText(item.username)}" title="Visit aquarium" aria-label="Visit ${escapeScoreboardText(item.username)}'s aquarium">${simpleIcon('fish')}<span>Visit</span></button>` : ''}
                  ${item.isCurrent ? '<span class="badge-you">YOU</span>' : ''}
                </div>
              </div>
            </td>
            <td style="text-align: center;">${primaryCol}</td>
            <td style="text-align: right;">${secondaryCol}</td>
          </tr>
        `;
      });

      html += `
            </tbody>
          </table>
        </div>
      `;
    }

    if (board.syncFailed) html += '<p role="status">Your score could not be uploaded yet. Your game is saved locally; use Refresh to retry.</p>';
    html += `</div>`;

    container.innerHTML = html;
    container.querySelectorAll('[data-visit-aquarium]').forEach(button => { button.onclick = () => visitAquarium(this, button.dataset.visitAquarium, button.dataset.visitUsername); });
    container.querySelectorAll('[data-inspect-captain]').forEach(button => {
      button.onclick = () => {
        const picked = top50[Number(button.dataset.inspectCaptain)];
        if (picked) { soundManager.playButtonClick(); this.openPlayerProfileModal(picked, { sortMode }); }
      };
    });
    bindProfileMotion(this,container);

    // Bind events for sorting & account buttons
    container.querySelector('#btn-scoreboard-refresh')?.addEventListener('click', () => this.renderScoreboardTab(sortMode));
    container.querySelectorAll('.scoreboard-pill-btn[data-sort]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        soundManager.playButtonClick();
        const mode = e.currentTarget.getAttribute('data-sort');
        this.renderScoreboardTab(mode);
      });
    });

    const openAuthHandler = () => {
      dismissCaptainWelcome();
      soundManager.playButtonClick();
      this.closeModal();
      const welcome = document.getElementById('welcome-popup');
      if (welcome) {
        welcome.inert = false;
        welcome.removeAttribute('aria-hidden');
        welcome.classList.remove('welcome-overlay-hidden');
        welcome.style.display = 'flex';
      }
    };

    container.querySelector('#btn-scoreboard-open-auth')?.addEventListener('click', openAuthHandler);
    container.querySelector('#btn-scoreboard-register-empty')?.addEventListener('click', openAuthHandler);
    this.startScoreboardUpdates(sortMode, container);
  }

  openPlayerProfileModal(entry, { derby = null, sortMode = null } = {}) {
    if (!entry) return;
    const returnNav = this._journalNavState
      ? { ...this._journalNavState, sortMode: derby ? 'derby' : (sortMode || this._journalNavState.sortMode || this._scoreboardSortMode || 'level') }
      : { primaryMenu: 'journal', subTab: 'scoreboard', sortMode: derby ? 'derby' : (sortMode || this._scoreboardSortMode || 'level') };
    const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
    const ownStyle = entry.isCurrent && this.saveSystem ? profileSelection(this.saveSystem) : null;
    const appearance = ownStyle
      ? { background: ownStyle.background, borderStyle: ownStyle.border, title: ownStyle.title, anglerTitle: ownStyle.legacyTitle, derbyBadges: ownStyle.derbyBadges, appearance: this.saveSystem.data.appearance }
      : (entry.profileAppearance || {});
    const bgId = appearance.background || appearance.profile || '';
    const bgMeta = profileMeta(bgId);
    const borderMeta = profileMeta(appearance.borderStyle);
    const titleMeta = profileMeta(appearance.title);
    const titleLabel = titleMeta?.name || (appearance.anglerTitle && appearance.anglerTitle !== 'No title' ? appearance.anglerTitle : 'Starlight Voyager');
    const levelVal = entry.isCurrent && this.saveSystem ? this.saveSystem.data.level : entry.level;
    const coinsVal = entry.isCurrent && this.saveSystem ? this.saveSystem.data.coins : entry.coins;
    const caughtVal = entry.isCurrent && this.saveSystem ? this.saveSystem.data.stats?.totalFishCaught : entry.totalFishCaught;
    const depthVal = entry.isCurrent && this.saveSystem ? this.saveSystem.data.stats?.maxDepthReached : entry.maxDepthReached;
    const goldEarnedVal = entry.isCurrent && this.saveSystem ? this.saveSystem.data.stats?.totalGoldEarned : entry.totalGoldEarned;
    const joinedDate = entry.createdAt ? new Date(entry.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Chartered';

    const heroMarkup = profilePreviewMarkup(
      bgId,
      appearance.title,
      entry.username,
      appearance.appearance || {},
      Number.isFinite(levelVal) ? levelVal : undefined,
      appearance.borderStyle || 'matching',
      appearance.anglerTitle || '',
      appearance.derbyBadges || []
    );

    const achievements = entry.isCurrent ? Object.values(this.saveSystem?.data.achievements || {}).filter(a=>a?.unlocked).length : appearance.achievementCount ?? entry.achievementCount;
    const statCards = [
      Number.isSafeInteger(achievements) ? {icon:'trophy',label:'Achievements',value:String(achievements)} : null,
      Number.isFinite(levelVal) ? { icon: 'star', label: 'Angler Level', value: `Lv. ${Math.max(1, Math.floor(levelVal)).toLocaleString()}` } : null,
      Number.isFinite(coinsVal) ? { icon: 'coin', label: 'Purse Wealth', value: `${Math.max(0, Math.floor(coinsVal)).toLocaleString()} Gold` } : null,
      Number.isFinite(caughtVal) ? { icon: 'fish', label: 'Fish Caught', value: Math.max(0, Math.floor(caughtVal)).toLocaleString() } : null,
      Number.isFinite(depthVal) ? { icon: 'anchor', label: 'Deepest Dive', value: `${Math.round(Math.max(0, depthVal))}m` } : null,
      Number.isFinite(goldEarnedVal) && goldEarnedVal > 0 ? { icon: 'coin', label: 'Lifetime Gold', value: Math.max(0, Math.floor(goldEarnedVal)).toLocaleString() } : null,
      derby && Number.isFinite(entry.score) ? { icon: 'trophy', label: 'Weekly Derby', value: `${Number(entry.score).toLocaleString()} ${derby.unit}` } : null,
      derby && entry.bestCatchName ? { icon: 'fish', label: '', value: entry.bestCatchName } : null,
      entry.createdAt ? { icon: 'scroll', label: 'Joined Fleet', value: joinedDate } : null,
    ].filter(Boolean);

    const stylePills = [
      titleLabel ? `<span>Title: <b>${esc(titleLabel)}</b></span>` : '',
      bgMeta ? `<span>Scenery: <b>${esc(bgMeta.name)}</b></span>` : '',
      borderMeta ? `<span>Frame: <b>${esc(borderMeta.name)}</b></span>` : '',
    ].filter(Boolean).join('');

    this.activeModal = 'captain-inspect';
    this.openModal(`${entry.username} · Captain Profile`, `
      <div class="player-inspect-view">
        <button type="button" class="btn captain-return" id="btn-inspect-back"><span>←</span> Return to Journal</button>
        <div class="player-inspect-hero">${heroMarkup}</div>
        ${stylePills ? `<div class="player-inspect-cosmetics">${stylePills}</div>` : ''}
        <section class="player-inspect-stats" aria-label="Captain statistics">
          ${statCards.map(card => `
            <article class="player-inspect-stat">
              <span class="player-inspect-stat-icon">${simpleIcon(card.icon)}</span>
              <div>
                <strong>${esc(card.value)}</strong>
                <span>${esc(card.label)}</span>
              </div>
            </article>
          `).join('')}
        </section>
        <footer class="player-inspect-actions">
          ${entry.id ? `<button type="button" class="btn btn-primary" data-visit-aquarium="${esc(entry.id)}" data-visit-username="${esc(entry.username)}">Visit Aquarium ↗</button>` : ''}
        </footer>
      </div>
    `, 'captain-inspect-modal');

    const root = document.querySelector('.player-inspect-view');
    if (root) {
      bindProfileMotion(this, root);
      root.querySelector('#btn-inspect-back')?.addEventListener('click', () => {
        soundManager.playButtonClick();
        this.openJournalLogbook(returnNav.primaryMenu || 'journal', returnNav.subTab || 'scoreboard', {
          sortMode: returnNav.sortMode || this._scoreboardSortMode || 'level',
          almanacZone: returnNav.almanacZone,
        });
      });
      root.querySelectorAll('[data-visit-aquarium]').forEach(button => {
        button.onclick = () => visitAquarium(this, button.dataset.visitAquarium, button.dataset.visitUsername);
      });
    }
  }

  async hydrateDerbyRewardsPanel(container, board = null) {
    const slot = container?.querySelector('#derby-claim-slot');
    if (!slot || !slot.isConnected) return;
    let status = board?.derbyRewardsStatus || null;
    if (!status && board?.online !== false && !accountManager.isGuest()) {
      try {
        const fb = await import('../systems/LeaderboardFirebase.js');
        status = await fb.fetchWeeklyDerbyRewardsStatus();
      } catch {
        status = null;
      }
    }
    if (!slot.isConnected || !status) return;
    const claims = Array.isArray(status.pendingClaims) ? status.pendingClaims : [];

    let html = '';
    for (const claim of claims) {
      const tier = DERBY_PLACEMENT_TIERS[claim.rank] || DERBY_PLACEMENT_TIERS[3];
      html += `
        <div class="derby-claim-banner" data-derby-week="${claim.weekId}">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="derby-podium-crest">${derbyBadgeSvg(tier.badgeId)}</span>
            <div>
              <strong>You Placed ${tier.label} in Weekly Derby #${claim.weekId}!</strong>
              <p>Score: ${Number(claim.score || 0).toLocaleString()} · 1–2 Randomized Podium Rewards await.</p>
            </div>
          </div>
          <button type="button" class="btn btn-primary btn-claim-derby-reward" data-claim-derby-week="${claim.weekId}">Claim ${tier.label} Reward</button>
        </div>
      `;
    }
    slot.innerHTML = html;

    slot.querySelectorAll('.btn-claim-derby-reward').forEach(btn => {
      btn.addEventListener('click', async () => {
        const weekId = Number(btn.dataset.claimDerbyWeek);
        if (!Number.isSafeInteger(weekId) || btn.disabled) return;
        btn.disabled = true;
        btn.textContent = 'Claiming...';
        try {
          const [{ claimWeeklyDerbyPlacement }, { acceptServerSave }] = await Promise.all([
            import('../systems/LeaderboardFirebase.js'),
            import('../systems/PremiumPurchases.js'),
          ]);
          await accountManager.syncCloudSave?.();
          const result = await claimWeeklyDerbyPlacement(weekId);
          const session = accountManager.cloudSession;
          if (result?.snapshot && session) {
            acceptServerSave(this.saveSystem, session, result);
          } else if (result?.reward) {
            const { applyWeeklyDerbyRewardToSaveAndWallet } = await import('../../functions/shared/WeeklyDerbyRewards.js');
            applyWeeklyDerbyRewardToSaveAndWallet(this.saveSystem.data, { cosmetics: [] }, result.reward);
            this.saveSystem.save();
          }
          if (this.saveSystem?.gemShop) {
            if (Number.isSafeInteger(result?.gems)) this.saveSystem.gemShop.balance = result.gems;
            if (Array.isArray(result?.cosmetics)) this.saveSystem.gemShop.mergeOwnership?.(result.cosmetics);
            const el = document.getElementById('gem-wallet-total');
            if (el) el.textContent = this.saveSystem.getGemBalance().toLocaleString();
          }
          soundManager.playRareChime?.();
          this.showDerbyRewardReveal(result);
        } catch (err) {
          this.showToast(err?.message || 'Could not claim Weekly Derby reward right now.');
          btn.disabled = false;
          btn.textContent = 'Retry Claim';
        }
      });
    });
  }

  showDerbyRewardReveal(result) {
    if (!result?.reward) return;
    const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
    const reward = result.reward;
    const rank = reward.rank || result.rank || 1;
    const tier = DERBY_PLACEMENT_TIERS[rank] || DERBY_PLACEMENT_TIERS[3];
    const crestId = reward.badges?.[0] || tier.badgeId;
    const items = Array.isArray(reward.items) ? reward.items : [];

    this.activeModal = 'derby-reward-reveal';
    this.openModal(`Weekly Derby · ${tier.label} Rewards`, `
      <div class="derby-reveal-card">
        <div class="derby-reveal-crest">${derbyBadgeSvg(crestId)}</div>
        ${reward.jackpot ? '<div class="derby-reveal-jackpot">Mythic Podium Jackpot · Unpurchasable Sovereign Trove</div>' : ''}
        <h3 style="margin:0 0 4px;color:${tier.color};">${tier.label} · ${tier.medal}</h3>
        <p style="margin:0;color:#cbd5e1;font-size:.86rem;">${result.alreadyClaimed ? 'Previously claimed Weekly Derby treasury:' : 'Secured server-side and added permanently to your Captain account!'}</p>
        <div class="derby-reveal-grid">
          ${items.map(item => `
            <article class="derby-reveal-item" data-rarity="${esc(item.rarity || 'rare')}">
              <strong>${esc(item.label)}</strong>
              <span>${esc(item.detail || 'Weekly Derby Reward')}</span>
            </article>
          `).join('')}
        </div>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="btn-derby-reveal-return">Return to Weekly Derby</button>
        </div>
      </div>
    `, 'derby-reward-modal');

    document.getElementById('btn-derby-reveal-return')?.addEventListener('click', () => {
      soundManager.playButtonClick();
      this.openJournalLogbook('journal', 'scoreboard', { sortMode: 'derby' });
    });
  }

  // Cabin Shelf: Displays unique historical & archaeological artifacts with bespoke illustrations
  renderCabinShelfTab() {
    const save = this.saveSystem;
    const relicData = save.data.relics || {};
    const unlockedSeas = Array.isArray(save.data.unlockedSeas) ? save.data.unlockedSeas : [1];

    let shelfHtml = `
      <div class="cabin-shelf-container">
        <p class="shelf-header-tip">🏺 Unique artifacts dredged from charted waters &amp; displayed on your mahogany cabin shelf. Restoring an artifact earns Starlight Gems and unlocks it for your Aquarium!</p>
        <div class="cabin-shelf-grid">
    `;

    RELIC_TYPES.filter(r => !r.zone || unlockedSeas.includes(r.zone) || relicData[r.id]).forEach((relic) => {
      const entry = relicData[relic.id];
      const isDiscovered = !!entry;
      const isRestored = entry?.restored;
      const exhibitId = `relic_decor_${relic.id}`;
      const inAq = isDiscovered && save.isExhibitInAquarium(exhibitId);
      const artSrc = relicThumbnail(relic, isDiscovered && !isRestored, !isDiscovered);
      const gemReward = relic.restoredGems || 3;

      if (isRestored) {
        shelfHtml += `
          <div class="relic-shelf-card relic-restored rarity-border-${relic.rarity}">
            <div class="relic-pedestal">
              ${artSrc ? `<img class="relic-shelf-art" src="${artSrc}" alt="${relic.name}" width="72" height="72" style="object-fit:contain;">` : `<span class="relic-icon" style="font-size:2.4rem;">${relic.icon}</span>`}
            </div>
            <div class="relic-info">
              <div class="relic-era-tag">${relic.era} • Restored Collectible</div>
              <h4>${relic.name}</h4>
              <p class="relic-desc">${relic.description}</p>
              <div class="relic-meta" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span class="relic-value" style="color:#67e8f9;">💎 <strong>+${gemReward} Gems Claimed</strong></span>
                <button type="button" class="btn btn-sm ${inAq ? 'btn-secondary' : 'btn-primary'} btn-place-relic-aq" data-exhibit-id="${exhibitId}">${inAq ? 'In Aquarium (Remove)' : 'Place in Aquarium'}</button>
              </div>
            </div>
          </div>
        `;
      } else if (isDiscovered) {
        shelfHtml += `
          <div class="relic-shelf-card relic-barnacled rarity-border-${relic.rarity}">
            <div class="relic-pedestal">
              ${artSrc ? `<img class="relic-shelf-art" src="${artSrc}" alt="${relic.name}" width="72" height="72" style="object-fit:contain;filter:sepia(0.35) brightness(0.82);">` : `<span class="relic-icon" style="filter: brightness(0.6) sepia(0.6); font-size:2.4rem;">${relic.icon}</span>`}
            </div>
            <div class="relic-info">
              <div class="relic-era-tag">${relic.era} • Needs Cleaning</div>
              <h4>${relic.name}</h4>
              <p class="relic-desc">Unique collectible encased in marine sediment. Restore to earn <strong style="color:#67e8f9;">+${gemReward} Gems</strong>!</p>
              <div class="relic-meta" style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-warning btn-sm btn-open-desk" data-relic="${relic.id}">
                  🪥 Clean (+${gemReward} 💎)
                </button>
                <button type="button" class="btn btn-sm ${inAq ? 'btn-secondary' : 'btn-outline'} btn-place-relic-aq" data-exhibit-id="${exhibitId}">${inAq ? 'In Aquarium (Remove)' : 'Place in Aquarium'}</button>
              </div>
            </div>
          </div>
        `;
      } else {
        shelfHtml += `
          <div class="relic-shelf-card relic-locked">
            <div class="relic-pedestal empty-pedestal">
              ${artSrc ? `<img class="relic-shelf-art" src="${artSrc}" alt="Undiscovered relic silhouette" width="72" height="72" style="object-fit:contain;filter:grayscale(1) brightness(0.35);">` : `<span class="relic-icon" style="filter: grayscale(1) opacity(0.2); font-size:2.4rem;">🏺</span>`}
            </div>
            <div class="relic-info">
              <div class="relic-era-tag">Undiscovered Unique Relic</div>
              <h4>Lost Archaeological Relic</h4>
              <p class="relic-desc">Rare one-of-a-kind find resting between ${relic.minDepth}m and ${relic.maxDepth}m. Restore for <strong style="color:#67e8f9;">+${gemReward} Gems</strong>!</p>
            </div>
          </div>
        `;
      }
    });

    shelfHtml += '</div></div>';

    document.getElementById('journal-tab-content').innerHTML = shelfHtml;

    document.querySelectorAll('.btn-open-desk').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const relicId = e.currentTarget.dataset.relic;
        const relicType = RELIC_TYPES.find(r => r.id === relicId);
        if (relicType) {
          this.openRestorationDesk({ id: relicId, relicType }, () => {
            this.openJournal('relics');
          });
        }
      });
    });

    document.querySelectorAll('.btn-place-relic-aq').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const exhibitId = e.currentTarget.dataset.exhibitId;
        const res = save.placeExhibitInAquarium(exhibitId);
        if (!res.ok) {
          if (res.reason === 'no_aquarium') this.showToast('Unlock your Personal Aquarium in the Tackle Shop to display Cabin Shelf artifacts!');
          else if (res.reason === 'full') this.showToast(`Your Aquarium holds ${res.limit} decorations right now. Remove one or expand your tank!`);
          return;
        }
        soundManager.playButtonClick();
        this.showToast(res.placed ? `🏛️ Placed ${res.item.name} in your Aquarium!` : `Returned ${res.item.name} from Aquarium.`);
        this.renderCabinShelfTab();
      });
    });
  }

  renderFossilMuseumTab() { this.openJournal('skeletons'); }

  openAquariumVisit() {
    this.openModal('Visit Aquarium', '<form id="visit-aquarium-form"><label for="visit-host">Captain username or aquarium link</label><input id="visit-host" autocomplete="off" maxlength="300" required style="width:100%;margin:10px 0"><button type="submit" class="btn btn-primary" id="visit-go">Visit</button></form>');
    document.getElementById('visit-aquarium-form')?.addEventListener('submit', event => {
      event.preventDefault();
      visitAquarium(this, document.getElementById('visit-host').value);
    });
  }

  openAquariumModal() {
    if (this.aquariumEntering || this.aquariumOpen) return;
    this.aquariumEntering = true;
    openSanctuary(this).finally(() => { this.aquariumEntering = false; });
  }

  renderAquariumTab() { this.openAquariumModal(); }

  openAssignToAquariumModal() {
    this.activeModal = 'assignAquarium';
    const inv = this.saveSystem.getInventory();
    const save = this.saveSystem;
    const eligible = inv.filter((item) => {
      const isEligibleType = !item.isCrate && (!item.type || ['fish', 'relic', 'trinket', 'treasure', 'fossil'].includes(item.type));
      return isEligibleType && !save.isItemInAquarium(item.instanceId);
    });

    let listHtml = '';
    if (eligible.length === 0) {
      listHtml = `
        <div style="text-align: center; padding: 40px; color: #94a3b8;">
          <p style="font-size: 3rem;">🪹</p>
          <h4>No Available Catches Found</h4>
          <p>All eligible fish, treasures, fossils, and relics in your tackle box are already in the tank, or you haven't caught any yet.</p>
        </div>
      `;
    } else {
      listHtml = '<div class="assign-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; max-height: 420px; overflow-y: auto; padding: 4px;">';
      eligible.forEach((item) => {
        const isFish = item.type === 'fish';
        const isRelic = item.type === 'relic' || item.isRelic;
        const shinyTag = item.isShiny ? '✨' : '';
        const crownTag = item.crown === 'gold' ? '👑' : item.crown === 'silver' ? '🥈' : '';
        const rarityBadge = `<span class="rarity-tag rarity-${item.rarity}">${item.isGodTier ? 'GOD TIER' : item.rarity.toUpperCase()}</span>`;

        listHtml += `
          <div class="inventory-card rarity-border-${item.rarity}" style="padding: 10px;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              <span style="font-size: 1.8rem; color: ${item.primaryColor || '#38bdf8'};">${treasureSvg(item) || item.icon || (isRelic ? '🏺' : '🐟')}</span>
              <div style="flex: 1; overflow: hidden;">
                <div style="font-weight: 700; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${shinyTag} ${crownTag} ${item.name}
                </div>
                <div>${rarityBadge}</div>
              </div>
            </div>
            <div style="font-size: 0.78rem; color: #94a3b8; margin-bottom: 8px;">
              ${isFish ? `${item.size}cm • ${item.weight}kg` : isRelic ? `Relic (${item.era || 'Ancient'})` : ''}
            </div>
            <button class="btn btn-buy btn-sm btn-slot-item" data-id="${item.instanceId}" style="width: 100%;">
              ➕ Move into Tank
            </button>
          </div>
        `;
      });
      listHtml += '</div>';
    }

    const modalBody = `
      <div class="assign-aquarium-container">
        <p style="color: #94a3b8; font-size: 0.9rem; margin-bottom: 12px;">
          Select a fish or archaeological relic from your tackle box to place into your Personal Marine Sanctuary.
        </p>
        ${listHtml}
        <div style="margin-top: 14px; text-align: right;">
          <button class="btn btn-secondary" id="btn-assign-back">Back to Aquarium</button>
        </div>
      </div>
    `;

    this.openModal('➕ Assign Catch to Aquarium', modalBody);

    document.querySelectorAll('.btn-slot-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const res = this.saveSystem.moveItemToAquarium(id);
        if (res.success) {
          soundManager.playUpgrade();
          this.showToast(`🐠 Added ${res.item?.name || 'catch'} to your aquarium!`);
          this.openJournalLogbook('journal', 'aquarium');
        } else {
          this.showToast(`⚠️ Could not add to aquarium: ${res.reason}`);
        }
      });
    });

    document.getElementById('btn-assign-back')?.addEventListener('click', () => {
      this.openJournalLogbook('journal', 'aquarium');
    });
  }

  openInventory(filter = 'all') {
    this.activeModal = 'inventory';
    const inv = this.saveSystem.getInventory();
    const save = this.saveSystem;
    const rodTier = UPGRADE_DEFINITIONS.fishingRod.tiers[save.getUpgradeLevel('fishingRod')] || UPGRADE_DEFINITIONS.fishingRod.tiers[0];
    const sellMultiplier = 1 + rodTier.sellBonus;
    const calcInvGold = (targetItem) => {
      const effMult = save.getEffectiveSellMultiplier
        ? save.getEffectiveSellMultiplier(sellMultiplier, targetItem)
        : sellMultiplier * (save.getCoinBonusMultiplier?.() || 1) * (save.getRealmSaleMultiplier?.(targetItem) || 1);
      return Math.max(1, Math.round(targetItem.value * effMult));
    };

    const fishCount = inv.filter(i => i.type === 'fish').length;
    const crateCount = inv.filter(i => (i.isCrate || i.category === 'crate') && !i.unboxed).length;
    const fossilCount = inv.filter(i => i.type === 'fossil' || i.category === 'fossil').length;
    const relicCount = inv.filter(i => i.type === 'relic' || i.isRelic).length;
    const tankCount = inv.filter(i => save.isItemInAquarium(i.instanceId)).length;
    const lockedCount = inv.filter(i => i.isLocked).length;

    const sellableItems = inv.filter(i => !i.isLocked && (save.isItemSellable ? save.isItemSellable(i) : !(i.isRelic || i.type === 'relic')) && !(i.isCrate && !i.unboxed) && !save.isItemInAquarium(i.instanceId));
    let totalSellableValue = 0;
    let totalSellableGems = 0;
    sellableItems.forEach(f => {
      const g = save.getItemGemValue ? save.getItemGemValue(f) : 0;
      if (g > 0) totalSellableGems += g;
      else totalSellableValue += calcInvGold(f);
    });

    let filteredItems = inv;
    if (filter === 'fish') {
      filteredItems = inv.filter(i => i.type === 'fish');
    } else if (filter === 'crates') {
      filteredItems = inv.filter(i => (i.isCrate || i.category === 'crate') && !i.unboxed);
    } else if (filter === 'fossils') {
      filteredItems = inv.filter(i => i.type === 'fossil' || i.category === 'fossil');
    } else if (filter === 'relics') {
      filteredItems = inv.filter(i => i.type === 'relic' || i.isRelic);
    } else if (filter === 'aquarium') {
      filteredItems = inv.filter(i => save.isItemInAquarium(i.instanceId));
    } else if (filter === 'locked') {
      filteredItems = inv.filter(i => i.isLocked);
    }

    const hasAq = save.hasAquarium();
    const aqCap = save.getAquariumCapacity();

    let itemsGridHtml = '';
    if (filteredItems.length === 0) {
      itemsGridHtml = `
        <div class="empty-inventory-state">
          <p style="font-size:3rem;">🎒</p>
          <h4>No Items Found in this Category</h4>
          <p>Cast your line into the deep ocean or harvest seabed traps to collect fish, fossils, and relics!</p>
        </div>
      `;
    } else {
      itemsGridHtml = '<div class="inventory-grid">';
      filteredItems.forEach((item) => {
        const isFish = item.type === 'fish';
        const isRelic = item.type === 'relic' || item.isRelic;
        const isFossil = item.type === 'fossil' || item.category === 'fossil';
        const inTank = save.isItemInAquarium(item.instanceId);
        const isLocked = !!item.isLocked;
        const itemGems = save.getItemGemValue ? save.getItemGemValue(item) : 0;
        const itemVal = itemGems > 0 ? 0 : calcInvGold(item);

        const shinyTag = (item.isShiny ? `<span class="shiny-tag">✨ SHINY</span>` : '') + (item.isEcho ? '<span class="endgame-catch-tag">ABYSS ECHO</span>' : '');
        const mythicTag = item.isMythic ? `<span class="mythic-tag">🌟 MYTHIC</span>` : '';
        const crownTag = item.crown === 'gold'
          ? `<span class="crown-tag">${item.rarity === 'legendary' ? '👑' : '◇'} GIANT</span>`
          : item.crown === 'silver'
          ? `<span class="crown-tag crown-silver">🥈 SILVER</span>`
          : '';
        const rarityBadge = `<span class="rarity-tag rarity-${item.rarity}">${item.isGodTier ? 'GOD TIER' : item.rarity.toUpperCase()}</span>`;

        itemsGridHtml += `
          <div class="inventory-card rarity-border-${item.rarity} ${item.isCrate || item.category === 'crate' ? 'inventory-crate-card' : ''} ${isLocked ? 'item-locked-border' : ''}">
            <div class="inv-card-header">
              <div class="inv-card-icon ${isFish ? 'inv-card-icon-canvas' : ''}" style="color: ${item.primaryColor || '#38bdf8'}; font-size: 1.8rem;">
                ${isFish ? `${specimenThumbnail(item)}` : item.isCrate || item.category === 'crate' ? `<img class="chest-small-art" src="${chestThumbnail(item)}" alt="" width="64" height="52">` : (treasureSvg(item) || item.icon || getSpeciesIcon(item))}
              </div>
              <div class="inv-card-title-col">
                <div class="inv-card-name">${item.name}</div>
                <div class="inv-card-tags">${rarityBadge} ${shinyTag} ${mythicTag} ${crownTag}</div>
              </div>
              <button class="btn-icon-lock btn-toggle-lock" data-id="${item.instanceId}" title="${isLocked ? 'Unlock item' : 'Lock item (protects from selling)'}">
                ${isLocked ? '🔒' : '🔓'}
              </button>
            </div>

            <div class="inv-card-specs">
              ${item.isCrate || item.category === 'crate' ? `<p class="inventory-crate-description">${escapeScoreboardText(crateDescription(item))}</p>` : ''}
              ${isFish && Number.isFinite(item.size) ? `<span>📏 <strong>${item.size} cm</strong></span>` : ''}
              ${isFish && Number.isFinite(item.weight) ? `<span>⚖️ <strong>${item.weight} kg</strong></span>` : ''}
              ${isRelic ? `<span>🏺 ${item.era || 'Ancient'} Era • ${item.restored ? '✨ Restored' : '🪥 Needs Cleaning'}</span>` : ''}
              ${isFossil ? `<span>🏛️ Prehistoric Specimen</span>` : ''}
            </div>

            <div class="inv-card-status-row">
              ${inTank ? `<span class="badge-tank">🐠 IN AQUARIUM</span>` : ''}
              ${isLocked ? `<span class="badge-lock">🔒 PROTECTED</span>` : ''}
              <div class="inv-card-price">${isRelic ? `<strong style="color:#fbbf24;">🏺 Unique Collectible</strong>` : `Market Value: ${itemGems > 0 ? `<strong style="color:#67e8f9;">💎 ${itemGems} Gems</strong>` : `<strong>🪙 $${itemVal.toLocaleString()}</strong>`}`}</div>
            </div>

            <div class="inv-card-actions">
              ${item.isCrate && !item.unboxed ? `<button class="btn btn-sm btn-primary btn-inv-open-crate" data-id="${item.instanceId}">Open Crate</button>` : ''}
              <button class="btn btn-sm btn-outline btn-inspect-item" data-id="${item.instanceId}" title="Inspect ${item.name} details, lore & records">
                <svg viewBox="0 0 24 24" style="width:13px;height:13px;vertical-align:middle;margin-right:3px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><path d="M11 8v6M8 11h6" stroke-width="1.8"/></svg>Inspect
              </button>

              ${inTank ? `
                <button class="btn btn-sm btn-secondary btn-tank-remove" data-id="${item.instanceId}" title="Remove from personal aquarium back to tackle box"><svg viewBox="0 0 24 24" style="width:13px;height:13px;vertical-align:middle;margin-right:3px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>Return</button>
              ` : (!item.isCrate && (!item.type || ['fish', 'relic', 'trinket', 'treasure', 'fossil'].includes(item.type))) ? `
                ${hasAq ? `
                  <button class="btn btn-sm btn-outline btn-tank-add" data-id="${item.instanceId}" ${tankCount >= aqCap ? 'disabled title="Aquarium is at max capacity"' : 'title="Place in personal aquarium"'}>🐠 To Tank</button>
                ` : `
                  <button class="btn btn-sm btn-disabled" disabled title="Personal Aquarium not owned. Unlock in Tackle Shop.">🔒 No Tank</button>
                `}
              ` : ''}

              ${isRelic ? `
                <button class="btn btn-sm btn-disabled" disabled title="Unique relics cannot be sold — restore or display on Cabin Shelf & Aquarium">🏺 Collectible</button>
              ` : `
                <button class="btn btn-sm ${isLocked || inTank ? 'btn-disabled' : 'btn-buy'} btn-sell-single" data-id="${item.instanceId}" data-val="${itemVal}"
                  ${isLocked ? 'disabled title="Unlock item before selling"' : inTank ? 'disabled title="Remove from aquarium before selling"' : 'title="Sell single item"'}
                >
                  🪙 Sell
                </button>
              `}
            </div>
          </div>
        `;
      });
      itemsGridHtml += '</div>';
    }

    const invCap = save.getInventoryCapacity();

    const modalBody = `
      <div class="inventory-container">
        <!-- Top Stats Banner -->
        <div class="inventory-header-stats">
          <div class="inv-stat-box">
            <span class="stat-label">Tackle Box Cap</span>
            <span class="stat-value" style="color: ${inv.length >= invCap ? '#ef4444' : '#38bdf8'}; font-weight: 700;">${inv.length} / ${invCap}</span>
          </div>
          <div class="inv-stat-box">
            <span class="stat-label">Fish</span>
            <span class="stat-value">${fishCount}</span>
          </div>
          <div class="inv-stat-box">
            <span class="stat-label">In Aquarium</span>
            <span class="stat-value">${tankCount} ${hasAq ? `/ ${aqCap}` : '(No Tank)'}</span>
          </div>
          <div class="inv-stat-box">
            <span class="stat-label">Locked</span>
            <span class="stat-value">🔒 ${lockedCount}</span>
          </div>
          <div class="inv-stat-box">
            <span class="stat-label">Unlocked Sell Value</span>
            <span class="stat-value" style="color: #facc15;">🪙 $${totalSellableValue.toLocaleString()}${totalSellableGems > 0 ? ` · 💎 ${totalSellableGems}` : ''}</span>
          </div>
        </div>

        <!-- Controls & Bulk Action Bar -->
        <div class="inventory-controls-bar">
          <div class="inv-tabs">
            <button class="tab-btn ${filter === 'all' ? 'active' : ''}" data-filter="all"><span class="inv-filter-art">${INV_FILTER_ART.all}</span><span class="inv-filter-txt">All</span><span class="inv-filter-pill">${inv.length}</span></button>
            <button class="tab-btn ${filter === 'crates' ? 'active' : ''}" data-filter="crates"><span class="inv-filter-art">${INV_FILTER_ART.crates}</span><span class="inv-filter-txt">Crates</span><span class="inv-filter-pill">${crateCount}</span></button>
            <button class="tab-btn ${filter === 'fish' ? 'active' : ''}" data-filter="fish"><span class="inv-filter-art">${INV_FILTER_ART.fish}</span><span class="inv-filter-txt">Fish</span><span class="inv-filter-pill">${fishCount}</span></button>
            <button class="tab-btn ${filter === 'relics' ? 'active' : ''}" data-filter="relics"><span class="inv-filter-art">${INV_FILTER_ART.relics}</span><span class="inv-filter-txt">Relics</span><span class="inv-filter-pill">${relicCount}</span></button>
            <button class="tab-btn ${filter === 'fossils' ? 'active' : ''}" data-filter="fossils"><span class="inv-filter-art">${INV_FILTER_ART.fossils}</span><span class="inv-filter-txt">Fossils</span><span class="inv-filter-pill">${fossilCount}</span></button>
            <button class="tab-btn ${filter === 'aquarium' ? 'active' : ''}" data-filter="aquarium"><span class="inv-filter-art">${INV_FILTER_ART.aquarium}</span><span class="inv-filter-txt">In Tank</span><span class="inv-filter-pill">${tankCount}</span></button>
            <button class="tab-btn ${filter === 'locked' ? 'active' : ''}" data-filter="locked"><span class="inv-filter-art">${INV_FILTER_ART.locked}</span><span class="inv-filter-txt">Locked</span><span class="inv-filter-pill">${lockedCount}</span></button>
          </div>
          <div class="inv-top-actions">
            <button class="btn ${sellableItems.length > 0 ? 'btn-buy' : 'btn-disabled'} btn-bulk-sell" id="btn-inv-bulk-sell" ${sellableItems.length > 0 ? '' : 'disabled'}>
              🪙 Sell All (${sellableItems.length} • +$${totalSellableValue.toLocaleString()}${totalSellableGems > 0 ? ` · 💎 +${totalSellableGems}` : ''})
            </button>
            ${hasAq ? `
              <button class="btn btn-secondary" id="btn-inv-visit-aquarium">🐠 Visit Aquarium</button>
            ` : ''}
          </div>
        </div>

        ${itemsGridHtml}
      </div>
    `;

    this.openModal("🎒 Inventory", modalBody);

    if (filter === 'crates') {
      const body = document.getElementById('modal-content');
      const storeSection = document.createElement('div');
      storeSection.className = 'crates-tab-store-header';
      storeSection.innerHTML = `
        <div class="crates-store-banner">
          <div class="crates-banner-info">
            <span class="crates-banner-icon"><img class="chest-small-art" src="${chestThumbnail({ rank: 4, isCrate: true, crateRank: 4 })}" alt="" width="44" height="36"></span>
            <div>
              <h4 style="margin:0 0 4px 0; color:#f8fafc; font-size:1.05rem;">Your Sealed Crate Vault</h4>
              <p style="margin:0; font-size:0.82rem; color:#94a3b8;">Unbox sealed crates dredged from the deep below, or visit the Starlight Emporium for Mystery &amp; Supply Crates.</p>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <div class="crates-gem-pill">
              <span>◈ Your Gems:</span>
              <strong style="color:#67e8f9; font-size:1.05rem;">${(this.saveSystem.getGemBalance?.() ?? this.saveSystem.data.gems ?? 0).toLocaleString()}</strong>
            </div>
            <button type="button" class="btn btn-buy" id="btn-inv-visit-emporium-crates">Mystery Crates Shop ↗</button>
          </div>
        </div>
      `;
      storeSection.querySelector('#btn-inv-visit-emporium-crates')?.addEventListener('click', () => {
        this.saveSystem.gemShop?.open('crates');
      });
      body?.prepend(storeSection);
    }
    document.querySelectorAll('.btn-inv-open-crate').forEach(button => {
      button.addEventListener('click', () => {
        const crate = this.saveSystem.getInventory().find(item => item.instanceId === button.dataset.id);
        if (crate && !crate.unboxed) this.openCratesModal([crate], null, null);
      });
    });
    document.querySelectorAll('.inv-tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.openInventory(e.currentTarget.dataset.filter);
      });
    });

    document.getElementById('btn-inv-bulk-sell')?.addEventListener('click', () => {
      this.openBulkSellConfirm(sellableItems, totalSellableValue, sellMultiplier, filter, totalSellableGems);
    });

    document.getElementById('btn-inv-visit-aquarium')?.addEventListener('click', () => {
      this.openAquariumModal();
    });

    document.querySelectorAll('.btn-toggle-lock').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        this.saveSystem.toggleItemLock(id);
        soundManager.playButtonClick();
        this.openInventory(filter);
      });
    });

    document.querySelectorAll('.btn-inspect-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        this.openInspectItemModal(id, filter);
      });
    });

    document.querySelectorAll('.btn-tank-add').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const res = this.saveSystem.moveItemToAquarium(id);
        if (res.success) {
          soundManager.playUpgrade();
          this.showToast('🐠 Placed catch into your personal aquarium!');
          this.openInventory(filter);
        } else {
          this.showToast(`⚠️ Could not add to aquarium: ${res.reason}`);
        }
      });
    });

    document.querySelectorAll('.btn-tank-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        this.saveSystem.removeItemFromAquarium(id);
        soundManager.playButtonClick();
        this.showToast('🎒 Returned to tackle box.');
        this.openInventory(filter);
      });
    });

    document.querySelectorAll('.btn-sell-single').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const res = this.saveSystem.sellInventoryItem(id, sellMultiplier);
        if (res) {
          soundManager.playCoin();
          const msg = res.gems > 0 ? `💎 Sold ${res.item.name} for +${res.gems} Gems!` : `🪙 Sold ${res.item.name} for +$${res.gold.toLocaleString()}!`;
          this.showToast(msg, { dismissOnFishing: true });
          this.openInventory(filter);
        }
      });
    });
  }

  openBulkSellConfirm(sellableItems, totalPayout, sellMultiplier, returnFilter = 'all', totalGemPayout = 0) {
    this.activeModal = 'bulkSellConfirm';
    const payoutSummary = `${totalPayout > 0 ? `+$${totalPayout.toLocaleString()}` : ''}${totalGemPayout > 0 ? `${totalPayout > 0 ? ' & ' : ''}💎 +${totalGemPayout} Gems` : ''}` || '+$0';
    const modalBody = `
      <div class="confirm-bulk-sell-modal" style="text-align: center; padding: 20px 10px;">
        <div style="font-size: 3.5rem; margin-bottom: 12px;">${totalGemPayout > 0 && totalPayout === 0 ? '💎' : '🪙'}</div>
        <h3 style="font-size: 1.5rem; color: #f8fafc; margin-bottom: 10px;">Confirm Bulk Sale</h3>
        <p style="font-size: 1.05rem; color: #cbd5e1; max-width: 480px; margin: 0 auto 16px;">
          Sell <strong>${sellableItems.length} items</strong> from your inventory for a total of <strong style="color: #facc15; font-size: 1.25rem;">${payoutSummary}</strong>?
        </p>
        <div style="background: rgba(30, 41, 59, 0.6); border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 10px; padding: 12px; max-width: 480px; margin: 0 auto 20px; font-size: 0.85rem; color: #94a3b8; text-align: left;">
          🛡️ <strong>Safety Protection Active:</strong>
          <ul style="margin: 6px 0 0 16px; padding: 0;">
            <li>Favorited and locked items (🔒) will <strong>NOT</strong> be sold.</li>
            <li>Specimens currently swimming in your aquarium (🐠) are protected and will <strong>NOT</strong> be sold.</li>
          </ul>
        </div>
        <div style="display: flex; justify-content: center; gap: 12px;">
          <button class="btn btn-buy btn-lg" id="btn-confirm-bulk-sale">🪙 Sell All (${payoutSummary})</button>
          <button class="btn btn-secondary btn-lg" id="btn-cancel-bulk-sale">Cancel & Return</button>
        </div>
      </div>
    `;

    this.openModal('Confirm Bulk Sale', modalBody);

    document.getElementById('btn-confirm-bulk-sale')?.addEventListener('click', () => {
      const result = this.saveSystem.sellAllItems(sellMultiplier);
      soundManager.playCoin();
      const parts = [];
      if (result.totalGold > 0) parts.push(`+$${result.totalGold.toLocaleString()}`);
      if (result.totalGems > 0) parts.push(`💎 +${result.totalGems} Gems`);
      this.showToast(`🪙 Sold ${result.count} items for ${parts.join(' & ') || '+$0'}!`, { dismissOnFishing: true });
      this.openInventory(returnFilter);
    });

    document.getElementById('btn-cancel-bulk-sale')?.addEventListener('click', () => {
      this.openInventory(returnFilter);
    });
  }

  openInspectItemModal(instanceId, returnFilter = 'all') {
    this.activeModal = 'inspectItem';
    const inv = this.saveSystem.getInventory();
    const item = inv.find((i) => i.instanceId === instanceId);
    if (!item) {
      this.openInventory(returnFilter);
      return;
    }

    const save = this.saveSystem;
    const rodTier = UPGRADE_DEFINITIONS.fishingRod.tiers[save.getUpgradeLevel('fishingRod')] || UPGRADE_DEFINITIONS.fishingRod.tiers[0];
    const sellMultiplier = 1 + rodTier.sellBonus;
    const itemGems = save.getItemGemValue ? save.getItemGemValue(item) : 0;
    const effInspectMult = save.getEffectiveSellMultiplier
      ? save.getEffectiveSellMultiplier(sellMultiplier, item)
      : sellMultiplier * (save.getCoinBonusMultiplier?.() || 1) * (save.getRealmSaleMultiplier?.(item) || 1);
    const itemVal = itemGems > 0 ? 0 : Math.max(1, Math.round(item.value * effInspectMult));

    const isFish = item.type === 'fish';
    const isRelic = item.type === 'relic' || item.isRelic;
    const isFossil = item.type === 'fossil' || item.category === 'fossil';
    const inTank = save.isItemInAquarium(item.instanceId);
    const isLocked = !!item.isLocked;
    const hasAq = save.hasAquarium();
    const tankFull = save.getAquariumItems().length >= save.getAquariumCapacity();

    const sea = FANTASY_SEAS.find((s) => s.id === (item.zone || item.species?.zone || 1)) || FANTASY_SEAS[0];
    const realmName = sea?.name || 'Dawnkissed Shores';
    const realmIcon = sea?.icon || '🏝️';

    const journalEntry = save.data.journal?.[item.speciesId || item.id];
    const isPbSize = journalEntry && item.size && item.size >= (journalEntry.maxSize || 0);
    const isPbWeight = journalEntry && item.weight && item.weight >= (journalEntry.maxWeight || 0);
    const pbBadge = (isPbSize || isPbWeight) ? `<span style="background: rgba(250, 204, 21, 0.2); color: #facc15; border: 1px solid rgba(250, 204, 21, 0.5); padding: 2px 7px; border-radius: 4px; font-size: 0.75rem; font-weight: 700;"> PERSONAL RECORD</span>` : '';

    const shinyTag = (item.isShiny ? `<span class="shiny-tag"> SHINY</span>` : '') + (item.isEcho ? '<span class="endgame-catch-tag">ABYSS ECHO</span>' : '');
    const mythicTag = item.isMythic ? `<span class="mythic-tag"> MYTHIC</span>` : '';
    const crownTag = item.crown === 'gold'
      ? `<span class="crown-tag">${item.rarity === 'legendary' ? '' : '◇'} GIANT</span>`
      : item.crown === 'silver'
      ? `<span class="crown-tag crown-silver"> SILVER CROWN</span>`
      : '';
    const rarityBadge = `<span class="rarity-tag rarity-${item.rarity}">${item.isGodTier ? 'GOD TIER' : item.rarity.toUpperCase()}</span>`;

    const modalBody = `
      <div class="inspect-item-container${item.isCrate || item.category === 'crate' ? ' inspect-crate' : ''}">
        <div class="inspect-specimen-viewport" style="position:relative; width:100%; height:140px; background:radial-gradient(ellipse at center, rgba(15, 23, 42, 0.6) 0%, rgba(2, 6, 23, 0.95) 100%); border-radius:12px; margin-bottom:14px; overflow:hidden; border:1px solid ${item.primaryColor || '#38bdf8'}44; display:flex; align-items:center; justify-content:center; box-shadow: inset 0 0 20px rgba(0,0,0,0.5);">
          <canvas id="inspect-specimen-canvas" width="340" height="140" style="width:100%; max-width:340px; height:140px; display:block;"></canvas>
        </div>

        <div class="inspect-item-hero rarity-border-${item.rarity}" style="margin-top:0;">
          <div class="inspect-item-titles" style="text-align: center; width: 100%;">
            <h2 style="margin: 0 0 6px 0; font-size: 1.35rem; color: #f8fafc;">${item.name}</h2>
            <div class="inspect-item-tags" style="justify-content: center; display: flex; gap: 6px; flex-wrap: wrap;">
              ${rarityBadge} ${shinyTag} ${mythicTag} ${crownTag} ${pbBadge}
            </div>
          </div>
        </div>

        <div class="inspect-item-body">
          ${item.lore || item.desc || item.isCrate || item.category === 'crate' ? `<p class="inspect-item-lore">${escapeScoreboardText(item.isCrate || item.category === 'crate' ? crateDescription(item) : item.lore || item.desc)}</p>` : ''}

          <div class="inspect-specs-grid">
            <div class="inspect-spec"><span class="lbl">Origin Realm</span><strong><span class="inspect-realm-art">${REALM_ART[sea.id] || simpleIcon('compass')}</span>${realmName}</strong></div>
            ${isFish ? `
              <div class="inspect-spec"><span class="lbl">Length</span><strong>${item.size || 0} cm ${isPbSize ? ' PB' : ''}</strong></div>
              <div class="inspect-spec"><span class="lbl">Weight</span><strong>${item.weight || 0} kg ${isPbWeight ? ' PB' : ''}</strong></div>
              <div class="inspect-spec"><span class="lbl">Trophy Rank</span><strong>${item.crown ? `${item.crown.toUpperCase()} CROWN` : 'Standard'}</strong></div>
            ` : ''}
            ${isRelic ? `
              <div class="inspect-spec"><span class="lbl">Archaeological Era</span><strong>${item.era || 'Ancient'}</strong></div>
              <div class="inspect-spec"><span class="lbl">Condition</span><strong>${item.restored ? ' Restored' : ' Dirty Relic'}</strong></div>
            ` : ''}
            <div class="inspect-spec"><span class="lbl">Date Landed</span><strong>${item.caughtAt ? new Date(item.caughtAt).toLocaleDateString() : 'Unknown'}</strong></div>
            <div class="inspect-spec"><span class="lbl">Base Market Value</span><strong>${isRelic ? 'Non-Sellable Collectible' : itemGems > 0 ? ` ${itemGems} Gems` : `$${(item.value || 0).toLocaleString()}`}</strong></div>
            <div class="inspect-spec"><span class="lbl">With Rod Bonus</span><strong style="color:${isRelic ? '#fbbf24' : itemGems > 0 ? '#67e8f9' : '#facc15'};">${isRelic ? ' Cabin Shelf / Aquarium Exhibit' : itemGems > 0 ? ` ${itemGems} Gems` : ` $${itemVal.toLocaleString()}`}</strong></div>
            <div class="inspect-spec"><span class="lbl">Storage Status</span><strong>${inTank ? ' In Personal Aquarium' : ' In Tackle Box'}</strong></div>
            <div class="inspect-spec"><span class="lbl">Lock Status</span><strong>${isLocked ? ' Protected' : ' Unlocked'}</strong></div>
          </div>

          <div class="inspect-actions-row">
            ${item.isBottle || item.id === 'bottle' ? '<button class="btn btn-primary" id="btn-inspect-open-bottle" style="background:#06b6d4; border-color:#0891b2; color:#fff;">🍾 Read Message in Bottle</button>' : ''}
            ${(item.isCrate || item.category === 'crate') && !item.unboxed ? '<button class="btn btn-primary" id="btn-inspect-open-crate">Open Mystery Crate</button>' : ''}
            <button class="btn btn-secondary" id="btn-inspect-toggle-lock"><svg viewBox="0 0 24 24" style="width:13px;height:13px;vertical-align:middle;margin-right:4px;stroke:currentColor;fill:none;stroke-width:2;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>${isLocked ? 'Unlock Item' : 'Lock Item'}</button>

            ${inTank ? `
              <button class="btn btn-warning" id="btn-inspect-tank"><svg viewBox="0 0 24 24" style="width:14px;height:14px;vertical-align:middle;margin-right:4px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>Return from Tank</button>
            ` : (!item.isCrate && ['fish', 'relic', 'trinket', 'treasure', 'fossil'].includes(item.type)) ? `
              ${hasAq ? `
                <button class="btn btn-primary" id="btn-inspect-tank" ${tankFull ? 'disabled title="Aquarium is full"' : ''}> Move to Tank</button>
              ` : `
                <button class="btn btn-disabled" disabled title="Unlock Personal Aquarium in Tackle Shop"> Aquarium Locked</button>
              `}
            ` : ''}

            ${isRelic ? `
              <button class="btn btn-disabled" disabled title="Unique relics cannot be sold — display on Cabin Shelf or Aquarium"> Non-Sellable Collectible</button>
            ` : `
              <button class="btn ${isLocked || inTank ? 'btn-disabled' : 'btn-buy'}" id="btn-inspect-sell" ${isLocked || inTank ? 'disabled' : ''}>
                ${itemGems > 0 ? ` Sell Item (+${itemGems} Gems)` : ` Sell Item (+$${itemVal.toLocaleString()})`}
              </button>
            `}
            <button class="btn btn-secondary" id="btn-inspect-back"> Back to Tackle Box</button>
          </div>
        </div>
      </div>
    `;

    this.openModal(`Inspecting: ${item.name}`, modalBody);

    const canvas = document.getElementById('inspect-specimen-canvas');
    if (canvas && typeof canvas.getContext === 'function') {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const resolution = Math.max(2, Math.min(3, globalThis.devicePixelRatio || 1));
        canvas.width = 340 * resolution; canvas.height = 140 * resolution;
        ctx.scale(resolution, resolution);
        if (isFish) {
          const liveFish = specimen(item, 170, 70);
          if (liveFish) {
            let animHandle = null;
            const animateSpecimen = () => {
              if (this.activeModal !== 'inspectItem' || !canvas.isConnected) {
                if (animHandle) cancelAnimationFrame(animHandle);
                return;
              }
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              const spot = ctx.createRadialGradient(170, 70, 10, 170, 70, 140);
              spot.addColorStop(0, `${item.primaryColor || '#38bdf8'}33`);
              spot.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = spot;
              ctx.fillRect(0, 0, canvas.width, canvas.height);

              liveFish.wiggleTimer = (liveFish.wiggleTimer || 0) + 0.04;
              liveFish.x = 170;
              liveFish.y = 70;
              liveFish.render(ctx, 0);
              animHandle = requestAnimationFrame(animateSpecimen);
            };
            this._activeModalCleanup = () => {
              if (animHandle) cancelAnimationFrame(animHandle);
              animHandle = null;
            };
            animateSpecimen();
          }
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const spot = ctx.createRadialGradient(170, 70, 10, 170, 70, 120);
          spot.addColorStop(0, 'rgba(250, 204, 21, 0.22)');
          spot.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = spot;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          if (item.isCrate || item.category === 'crate') {
            ctx.save(); ctx.translate(170, 77); drawChest(ctx, item, 38); ctx.restore();
          } else if (isRelic) {
            const relicType = RELIC_TYPES.find(r=>r.id===(item.relicId || item.id) || r.name===item.name) || item.relicType;
            if(relicType){ctx.save();ctx.translate(170,70);ctx.scale(2,2);drawRelicArtifact(ctx,relicType,0,!item.restored);ctx.restore();}
          } else if (treasureSvg(item)) {
            ctx.save(); ctx.translate(170, 70); drawTreasureArtwork(ctx, item, 1.8); ctx.restore();
          } else {
            const image=new Image();
            image.onload=()=>{if(canvas.isConnected){ctx.drawImage(image,114,14,112,112);}};
            image.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(getTreasureArt(item))}`;
          }
        }
      }
    }

    document.getElementById('btn-inspect-open-bottle')?.addEventListener('click', () => {
      item.bottleMessage = normalizeBottleMessage(item.bottleMessage || getRandomBottleMessage());
      this.saveSystem.save();
      this.showBottleMessage(item.bottleMessage, false, () => this.openInspectItemModal(instanceId, returnFilter));
    });

    document.getElementById('btn-inspect-open-crate')?.addEventListener('click', () => this.openCratesModal([item], null, null));

    document.getElementById('btn-inspect-toggle-lock')?.addEventListener('click', () => {
      this.saveSystem.toggleItemLock(instanceId);
      this.openInspectItemModal(instanceId, returnFilter);
    });

    document.getElementById('btn-inspect-tank')?.addEventListener('click', () => {
      if (inTank) {
        this.saveSystem.removeItemFromAquarium(instanceId);
        this.showToast(` Returned ${item.name} to tackle box.`);
      } else {
        const res = this.saveSystem.moveItemToAquarium(instanceId);
        if (res.success) {
          this.showToast(` Placed ${item.name} in your personal aquarium!`);
        }
      }
      this.openInspectItemModal(instanceId, returnFilter);
    });

    document.getElementById('btn-inspect-sell')?.addEventListener('click', () => {
      const res = this.saveSystem.sellInventoryItem(instanceId, sellMultiplier);
      if (res) {
        soundManager.playCoin();
        const msg = res.gems > 0 ? ` Sold ${res.item.name} for +${res.gems} Gems!` : ` Sold ${res.item.name} for +$${res.gold.toLocaleString()}!`;
        this.showToast(msg, { dismissOnFishing: true });
        this.openInventory(returnFilter);
      }
    });

    document.getElementById('btn-inspect-back')?.addEventListener('click', () => {
      this.openInventory(returnFilter);
    });
  }

  getLogbookHtml() { return renderAchievements(this.saveSystem); }

  openAchievements() {
    this.openJournalLogbook('logbook');
  }

  customizationControls(options, values, prefix) {
    const selected = normalizeCustomization(options, values);
    return Object.entries(options).map(([key, config]) => `<label class="customize-field">${config.label}
      <select data-${prefix}="${key}" aria-label="${config.label}">${config.choices.map(([value, label]) => `<option value="${value}" ${selected[key] === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`).join('');
  }

  openDailyLogin(fromSettings = false) {
    this.activeModal = 'daily';
    const save = this.saveSystem;
    const status = save.getDailyLoginStatus();
    const guest = accountManager.isGuest();
    const describe = reward => reward.gems+' Gems'+(reward.xp?' + '+reward.xp+' XP':'')+(reward.crates?.length?' + '+reward.crates.length+' sealed crates':'')+(reward.mysteryPrize?' + '+reward.mysteryPrize.name:'');
    this.openModal('Daily Check-In', `${fromSettings?'<button type="button" class="btn btn-secondary captain-return daily-settings-return" id="daily-back-settings"><span aria-hidden="true">&larr;</span> Back to settings</button>':''}${renderDailyCalendar(save,status,guest)}`);
    document.getElementById('daily-back-settings')?.addEventListener('click',()=>this.openSettings());

    document.getElementById('open-gem-store').onclick = () => save.gemShop?.open();
    document.getElementById('claim-daily-gems').onclick = () => {
      const gems = save.claimDailyLogin();
      if (gems) {
        soundManager.playTreasure();
        this.showToast(`🎉 Check-in Claimed: ${describe(save.data.dailyLogin.lastReward)}`);
        accountManager.syncCloudSave();
      }
      this.openDailyLogin(fromSettings);
      updateDailyHud(this);
      if (gems) animateDailyClaim(this, save.data.dailyLogin.lastReward);
    };
    document.getElementById('collect-daily-crates')?.addEventListener('click', () => {
      const count = save.collectDailyCrates(); this.showToast(count ? `${count} crates stored in your inventory.` : 'Free an inventory slot first.'); this.openDailyLogin(fromSettings);
    });
  }

  openAppearance(category = null) {
    if(!category)this._anglerDraft=null;
    category=category||'look';
    if(category==='borders'||category==='backgrounds')return openProfileAtelier(this,{slot:category==='borders'?'border':'background',angler:true});
    this.activeModal = 'appearance';
    let draft = normalizeCustomization(ANGLER_OPTIONS, this._anglerDraft||this.saveSystem.data.appearance);
    let draftRodSkin = this.saveSystem.getRodSkin ? this.saveSystem.getRodSkin() : 'classic';
    const look = normalizeCustomization(ANGLER_OPTIONS, this.saveSystem.data.appearance);
    const controls = Object.entries(ANGLER_OPTIONS).map(([key, config]) => `<fieldset class="appearance-group"><legend>${config.label} <span data-look-label="${key}"></span></legend><div class="appearance-choices">${config.choices.map(([value, label]) => {
      const unlocked = key !== 'hat' || !this.saveSystem.isAppearanceUnlocked || this.saveSystem.isAppearanceUnlocked(key, value);
      const lockedCls = unlocked ? '' : 'merchant-locked';
      const disabledAttr = unlocked ? '' : 'disabled';
      const titleText = unlocked ? label : `${label} (Sold exclusively by the Traveling Merchant)`;
      const text = value.startsWith('#') ? '<span class="swatch-check" aria-hidden="true">&#10003;</span>' : `<span class="equipment-option-art">${equipmentArtwork('hat',value,look)}</span><span>${label}</span>${unlocked?'':'<small>Traveling Merchant</small>'}`;
      return `<button type="button" class="appearance-choice ${value.startsWith('#') ? 'appearance-swatch' : 'appearance-hat'} ${lockedCls}" data-look-key="${key}" data-look-value="${value}" title="${titleText}" aria-label="${titleText}" aria-pressed="${look[key] === value}" ${disabledAttr} ${value.startsWith('#') ? `style="--swatch:${value}"` : ''}>${text}</button>`;
    }).join('')}</div></fieldset>`).join('');
    const rodControls = `<fieldset class="appearance-group"><legend>Fishing Rod Skin <span data-rod-label=""></span></legend><div class="appearance-choices">${Object.values(ROD_SKINS).map(rod => {
      const unlocked = !this.saveSystem.hasRodSkin || this.saveSystem.hasRodSkin(rod.id);
      const lockedCls = unlocked ? '' : 'merchant-locked';
      const disabledAttr = unlocked ? '' : 'disabled';
      const sourceLabel = rod.caveUnlocked ? 'Cave Mastery' : rod.derbyOnly ? 'Weekly Derby Top 3' : 'Traveling Merchant';
      const titleText = unlocked ? `${rod.label} — ${rod.desc}` : `${rod.label} (${sourceLabel})`;
      const text = `<span class="equipment-option-art">${equipmentArtwork('rod',rod.id)}</span><span>${rod.label}</span>${unlocked?'':`<small>${sourceLabel}</small>`}`;
      return `<button type="button" class="appearance-choice appearance-hat ${lockedCls}" data-rod-skin="${rod.id}" title="${titleText}" aria-label="${titleText}" aria-pressed="${draftRodSkin === rod.id}" ${disabledAttr}>${text}</button>`;
    }).join('')}</div></fieldset>`;
    const draftTitle = this.saveSystem.getPlayerTitle ? this.saveSystem.getPlayerTitle() : 'none';
    const titleControls = `<fieldset class="appearance-group"><legend>Angler Title <span data-title-label="">${(PLAYER_TITLES[draftTitle] || PLAYER_TITLES.none).label}</span></legend><div class="appearance-choices">${Object.values(PLAYER_TITLES).map(t => {
      const unlocked = !this.saveSystem.hasPlayerTitle || this.saveSystem.hasPlayerTitle(t.id);
      const lockedCls = unlocked ? '' : 'merchant-locked';
      const disabledAttr = unlocked ? '' : 'disabled';
      const text = `<span class="equipment-option-art">${equipmentArtwork('title',t.id)}</span><span>${t.label}</span>${unlocked?'':'<small>Cave mastery</small>'}`;
      return `<button type="button" class="appearance-choice appearance-hat ${lockedCls}" data-player-title="${t.id}" title="${t.desc}" aria-label="${t.label}" aria-pressed="${draftTitle === t.id}" ${disabledAttr}>${text}</button>`;
    }).join('')}</div></fieldset>`;
    this.openModal('Your Angler', `<div class="appearance-studio">
      <div class="appearance-preview-panel"><canvas id="angler-preview" width="340" height="300" aria-label="Live preview of your angler"></canvas><h3>Ready for the next cast</h3><p id="appearance-status" role="status">Choose your look, unlocked hats, and fishing rod skins—exclusives are sold by the Traveling Merchant.</p><div class="appearance-presets"><button class="btn btn-secondary btn-sm" data-outfit="classic">Classic</button><button class="btn btn-secondary btn-sm" data-outfit="coastal">Coastal</button><button class="btn btn-secondary btn-sm" data-outfit="sunset">Sunset</button></div></div>
      <div class="appearance-controls">${controls}${rodControls}${titleControls}<div class="appearance-actions"><button class="btn btn-secondary" id="appearance-random">Shuffle outfit</button><button class="btn btn-outline" id="appearance-reset">Reset look</button></div></div>
      <div class="appearance-footer"><span id="appearance-price"></span><button class="btn btn-primary" id="appearance-buy">Equip</button></div></div>`);
    const preview = document.getElementById('angler-preview');
    const ctx = preview.getContext('2d');
    const redraw = () => {
      const current = draft;this._anglerDraft={...draft};
      const cost = this.saveSystem.getAppearanceCost(draft);
      document.getElementById('appearance-price').textContent = `💎 ${this.saveSystem.getGemBalance()} gems available · Owned looks are free to reuse`;
      const buy = document.getElementById('appearance-buy');
      buy.textContent = cost ? `Buy & equip · 💎 ${cost}` : 'Equip';
      buy.disabled = false;
      ctx.clearRect(0, 0, 340, 300);
      const sky = ctx.createLinearGradient(0, 0, 0, 300);
      sky.addColorStop(0, '#172b47'); sky.addColorStop(.55, '#467983'); sky.addColorStop(1, '#0e3d55');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 340, 300);
      ctx.fillStyle = '#f9dfa7'; ctx.beginPath(); ctx.arc(265, 64, 23, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(186,230,253,.14)'; ctx.beginPath(); ctx.moveTo(20 + i % 2 * 30, 165 + i * 20); ctx.lineTo(300 - i % 3 * 30, 165 + i * 20); ctx.stroke(); }
      ctx.fillStyle = '#563e2c'; ctx.beginPath(); ctx.ellipse(170, 248, 115, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ad8859'; ctx.fillRect(65, 233, 210, 10);
      ctx.save(); ctx.translate(152, 237); ctx.scale(4.2, 4.2); drawAngler(ctx, current); ctx.restore();
      ctx.save(); ctx.translate(152, 237); ctx.scale(2.15, 2.15);
      drawFishingRod(ctx, {
        rodStart: { x: 16, y: -32 },
        rodControl: { x: 40, y: -62 },
        rodTip: { x: 58, y: -84 },
        rodSpool: { x: 14, y: -29 },
      }, draftRodSkin, { aimDir: 1, hullStyle: 'standard', time: 0.4 });
      ctx.restore();
      document.querySelectorAll('[data-look-key]').forEach(button => button.setAttribute('aria-pressed', String(current[button.dataset.lookKey] === button.dataset.lookValue)));
      document.querySelectorAll('[data-rod-skin]').forEach(button => button.setAttribute('aria-pressed', String(draftRodSkin === button.dataset.rodSkin)));
      const activeRod = ROD_SKINS[draftRodSkin] || ROD_SKINS.classic;
      const rodLbl = document.querySelector('[data-rod-label]');
      if (rodLbl) rodLbl.textContent = `${activeRod.label} · Equipped`;
      Object.entries(ANGLER_OPTIONS).forEach(([key, config]) => {
        const price = this.saveSystem.getAppearanceCost({ ...this.saveSystem.data.appearance, [key]: current[key] });
        document.querySelector(`[data-look-label="${key}"]`).textContent = `${config.choices.find(([value]) => value === current[key])[1]} · ${price ? `💎 ${price}` : 'Owned'}`;
      });
    };
    const apply = changes => {
      draft = normalizeCustomization(ANGLER_OPTIONS, { ...draft, ...changes });
      redraw();
      document.getElementById('appearance-status').textContent = 'Preview only. Buy or equip when you are ready.';
    };
    document.querySelectorAll('[data-look-key]').forEach(button => button.addEventListener('click', () => {
      if (button.disabled) {
        this.showToast('⛵ Sold exclusively by the rare Traveling Merchant!');
        return;
      }
      apply({ [button.dataset.lookKey]: button.dataset.lookValue });
    }));
    document.querySelectorAll('[data-rod-skin]').forEach(button => button.addEventListener('click', () => {
      if (button.disabled) {
        const rod = ROD_SKINS[button.dataset.rodSkin];
        this.showToast(rod?.caveUnlocked ? 'Unlocked via Cave Mastery across all 7 realms!' : 'Sold exclusively by the Traveling Merchant.');
        return;
      }
      const nextSkin = button.dataset.rodSkin;
      if (this.saveSystem.setRodSkin?.(nextSkin)) {
        draftRodSkin = nextSkin;
        redraw();
        document.getElementById('appearance-status').textContent = `Equipped fishing rod skin: ${(ROD_SKINS[nextSkin] || ROD_SKINS.classic).label}!`;
      }
    }));
    document.querySelectorAll('[data-player-title]').forEach(button => button.addEventListener('click', () => {
      if (button.disabled) {
        this.showToast('🪨 Explore caves and Forgotten Explorer Journals to unlock this title!');
        return;
      }
      const titleId = button.dataset.playerTitle;
      if (this.saveSystem.setPlayerTitle?.(titleId)) {
        this.saveSystem.data.premiumLoadout.title=null;this.saveSystem.save();
        document.querySelectorAll('[data-player-title]').forEach(b => {b.setAttribute('aria-pressed',String(b.dataset.playerTitle===titleId));const status=b.querySelector('small');if(status)status.textContent=b.dataset.playerTitle===titleId?'Equipped':b.disabled?'Locked':'Unlocked';});document.querySelectorAll('[data-premium-title]').forEach(b=>{b.setAttribute('aria-pressed','false');b.querySelector('small').textContent='Unlocked';});
        const lbl = document.querySelector('[data-title-label]');
        if (lbl) lbl.textContent = (PLAYER_TITLES[titleId] || PLAYER_TITLES.none).label;
        this.updateHUD?.();
        document.getElementById('appearance-status').textContent = `Equipped title: ${(PLAYER_TITLES[titleId] || PLAYER_TITLES.none).label}!`;
      }
    }));
    const outfits = { classic: { coat: '#eab308', hat: 'rainhat', hatColor: '#ca8a04' }, coastal: { coat: '#0d9488', hat: 'cap', hatColor: '#f8fafc' }, sunset: { coat: '#ef4444', hat: 'beanie', hatColor: '#0f172a' } };
    document.querySelectorAll('[data-outfit]').forEach(button => button.addEventListener('click', () => apply(outfits[button.dataset.outfit])));
    document.getElementById('appearance-random').addEventListener('click', () => apply(Object.fromEntries(['coat', 'hat', 'hatColor'].map(key => {
      const choices = ANGLER_OPTIONS[key].choices.filter(([val]) => key !== 'hat' || !this.saveSystem.isAppearanceUnlocked || this.saveSystem.isAppearanceUnlocked('hat', val));
      return [key, choices[Math.floor(Math.random() * choices.length)][0]];
    }))));
    document.getElementById('appearance-reset').addEventListener('click', () => apply(normalizeCustomization(ANGLER_OPTIONS)));
    document.getElementById('appearance-buy').addEventListener('click', async () => {
      const lookToBuy = { ...draft };
      const save = this.saveSystem;
      if (!(await (save.gemShop ? save.gemShop.purchase('angler', lookToBuy, () => save.purchaseAppearance(lookToBuy)) : save.purchaseAppearance(lookToBuy)))) return;
      if (this.activeModal !== 'appearance') return;
      redraw();
      document.getElementById('appearance-status').textContent = 'Look saved! These styles are now yours to reuse.';
    });
    redraw();
    mountAnglerCategories(this,category);
    decorateCustomization(this);
  }

  openBoatCustomization(initialTab = 'colors') {
    this.activeModal = 'boat_customization';
    const save = this.saveSystem;
    const vessel = Math.max(0, parseInt(save.getUpgradeLevel('boatVessel') || 0, 10));
    const maxTier = (UPGRADE_DEFINITIONS.boatVessel?.tiers?.length || 9) - 1;
    const isMaxedVessel = save.isMaxVessel ? save.isMaxVessel() : vessel >= maxTier;
    const vesselName = VESSEL_NAMES[vessel] || 'Weathered Dinghy';
    let selectedTrinket = save.data.boatTrinket || 'none';
    let selectedSkin = save.data.boatSkin || 'default';
    let selectedHull = save.getBoatHull ? save.getBoatHull() : (save.data.boatHullStyle || 'standard');
    let draftColors = normalizeBoatColors(save.getBoatColors?.() || save.data.boatColors);
    let activeTab = ['colors', 'hulls', 'trinkets', 'skins'].includes(initialTab) ? initialTab : 'colors';
    let animTimer = 0;
    let animFrame = null;

    const previewCat = save.isPetEquipped?.('cat') ? new ShipsCat() : null;
    const previewPelican = save.isPetEquipped?.('pelican') ? new PerchingPelican() : null;
    const previewDolphin = save.isPetEquipped?.('dolphin') ? new BackgroundDolphin(460) : null;
    const previewShark = save.isPetEquipped?.('shark') ? new BoatShark() : null;
    for (const [id, pet] of Object.entries({ cat: previewCat, pelican: previewPelican, dolphin: previewDolphin, shark: previewShark })) {
      if (pet) pet.skinId = save.getPetSkin(id);
    }

    const colorSectionsHtml = Object.entries(BOAT_PART_PALETTES).map(([partKey, cfg]) => {
      const currentVal = draftColors[partKey];
      const swatches = cfg.choices.map(([val, label]) => {
        const bg = val === 'default' ? 'linear-gradient(135deg,#78350f 45%,#fbbf24 55%)' : val;
        return `<button type="button" class="boat-swatch-btn ${currentVal === val ? 'selected' : ''}" data-part-key="${partKey}" data-part-val="${val}" title="${label}" style="background:${bg};"></button>`;
      }).join('');
      const pickerVal = /^#[0-9a-f]{6}$/i.test(currentVal) ? currentVal : '#38bdf8';
      return `
        <div class="boat-color-section">
          <div class="boat-color-head">
            <strong>${cfg.label}</strong>
            <label class="boat-picker-label" title="Pick custom hex color">
              Custom <input type="color" class="boat-hex-input" data-part-picker="${partKey}" value="${pickerVal}" />
            </label>
          </div>
          <div class="boat-swatch-row">${swatches}</div>
        </div>
      `;
    }).join('');

    const hullCards = Object.values(EXOTIC_BOAT_HULLS).map(h => {
      const equippedHull = save.getBoatHull ? save.getBoatHull() : (save.data.boatHullStyle || 'standard');
      const isEquipped = equippedHull === h.id;
      const isOwned = save.hasBoatHull ? save.hasBoatHull(h.id) : h.id === 'standard';
      const isSelected = selectedHull === h.id;
      const hullArt = HULL_ART[h.id] || HULL_ART.standard;
      const isLocked = !isOwned && h.id !== 'standard';
      let badge = '';
      if (isEquipped) badge = '<span class="boat-badge boat-badge-equipped">Equipped</span>';
      else if (isOwned) badge = '<span class="boat-badge boat-badge-owned">Owned</span>';
      else if (h.caveUnlocked) badge = `<span class="boat-badge boat-badge-locked">${simpleIcon('cavern')} Cave Mastery</span>`;
      else badge = `<span class="boat-badge boat-badge-locked">${simpleIcon('lock')} Traveling Merchant</span>`;

      return `
        <div class="boat-custom-card ${isSelected ? 'selected' : ''} ${isLocked ? 'merchant-locked' : ''}" data-boat-type="hull" data-boat-id="${h.id}" tabindex="0" role="button">
          <div class="boat-card-header">
            <span class="boat-card-icon boat-svg-icon" style="border-color:${h.accent}44;">${hullArt}</span>
            <div class="boat-card-info">
              <strong class="boat-card-title">${h.label}</strong>
              ${badge}
            </div>
          </div>
          <p class="boat-card-desc">${h.desc}</p>
        </div>
      `;
    }).join('');

    const trinketCards = Object.values(BOAT_TRINKETS).map(t => {
      const isEquipped = (save.data.boatTrinket || 'none') === t.id;
      const isOwned = save.hasBoatTrinket(t.id);
      const isSelected = selectedTrinket === t.id;
      const isLocked = Boolean(t.merchantOnly && !isOwned);
      const tArt = TRINKET_ART[t.id] || TRINKET_ART.none;
      let badge = '';
      if (isEquipped) badge = '<span class="boat-badge boat-badge-equipped">Equipped</span>';
      else if (isOwned) badge = '<span class="boat-badge boat-badge-owned">Owned</span>';
      else if (t.merchantOnly) badge = `<span class="boat-badge boat-badge-locked">${simpleIcon('lock')} Traveling Merchant</span>`;
      else badge = `<span class="boat-badge boat-badge-price"><span class="inline-svg-xs">${BOAT_UI_ART.gemIcon}</span> ${t.cost}</span>`;

      return `
        <div class="boat-custom-card ${isSelected ? 'selected' : ''} ${isLocked ? 'merchant-locked' : ''}" data-boat-type="trinket" data-boat-id="${t.id}" tabindex="0" role="button">
          <div class="boat-card-header">
            <span class="boat-card-icon boat-svg-icon">${tArt}</span>
            <div class="boat-card-info">
              <strong class="boat-card-title">${t.label}</strong>
              ${badge}
            </div>
          </div>
          <p class="boat-card-desc">${t.desc}</p>
        </div>
      `;
    }).join('');

    const skinCards = Object.values(BOAT_SKIN_OPTIONS).map(s => {
      const isEquipped = (save.data.boatSkin || 'default') === s.id;
      const isOwned = save.hasBoatSkin(s.id);
      const isSelected = selectedSkin === s.id;
      const isLocked = Boolean((s.merchantOnly || s.caveUnlocked || s.derbyOnly) && !isOwned);
      let badge = '';
      if (isEquipped) badge = '<span class="boat-badge boat-badge-equipped">Equipped</span>';
      else if (isOwned) badge = '<span class="boat-badge boat-badge-owned">Owned</span>';
      else if (s.derbyOnly) badge = `<span class="boat-badge boat-badge-locked">${simpleIcon('trophy')} Weekly Derby Top 3</span>`;
      else if (s.caveUnlocked) badge = `<span class="boat-badge boat-badge-locked">${simpleIcon('cavern')} Cave Mastery</span>`;
      else if (s.merchantOnly) badge = `<span class="boat-badge boat-badge-locked">${simpleIcon('lock')} Traveling Merchant</span>`;
      else badge = `<span class="boat-badge boat-badge-price"><span class="inline-svg-xs">${BOAT_UI_ART.gemIcon}</span> ${s.cost}</span>`;

      const bgCol = s.hullTint || '#78350f';
      const accentCol = s.color || '#fbbf24';
      const glowCol = s.glow || accentCol;
      const swatchHtml = `<span class="boat-finish-badge" style="background:radial-gradient(circle at 30% 30%, ${accentCol}, ${bgCol}); box-shadow:0 0 12px ${glowCol}66; border-color:${accentCol};"></span>`;

      return `
        <div class="boat-custom-card ${isSelected ? 'selected' : ''} ${isLocked ? 'merchant-locked' : ''}" data-boat-type="skin" data-boat-id="${s.id}" tabindex="0" role="button">
          <div class="boat-card-header">
            <span class="boat-card-icon boat-svg-icon boat-finish-art">${equipmentArtwork('finish',s.id)}</span>
            <div class="boat-card-info">
              <strong class="boat-card-title">${s.label}</strong>
              ${badge}
            </div>
          </div>
          <p class="boat-card-desc">${s.desc}</p>
        </div>
      `;
    }).join('');

    const modalBody = `
      <div class="boat-customization-studio">
        <div class="boat-preview-pane">
          <div class="boat-canvas-wrap">
            <canvas id="boat-studio-canvas" width="460" height="230" aria-label="Boat customization live preview"></canvas>
          </div>
          <div class="boat-preview-summary">
            <div class="boat-stat-chip">
              <span class="stat-label">Vessel Rank</span>
              <strong class="stat-val">Tier ${vessel + 1} · ${selectedHull==='standard'?vesselName:EXOTIC_BOAT_HULLS[selectedHull]?.label||vesselName}</strong>
            </div>
            <div class="boat-stat-chip">
              <span class="stat-label">Treasury</span>
              <strong class="stat-val boat-reserve-row">
                <span class="boat-currency-amount"><span class="inline-svg-sm">${BOAT_UI_ART.coinIcon}</span> $<span id="boat-coin-val">${(save.data.coins || 0).toLocaleString()}</span></span>
                <span class="boat-currency-amount"><span class="inline-svg-sm">${BOAT_UI_ART.gemIcon}</span> <span id="boat-gem-val">${save.getGemBalance().toLocaleString()}</span></span>
              </strong>
            </div>
          </div>
          <p id="boat-studio-status" class="boat-studio-status">Paint your hull, trim &amp; sails or commission legendary vessels &amp; deck trinkets!</p>
        </div>

        <div class="boat-selector-pane">
          <div class="boat-tabs-bar">
            <button type="button" class="boat-tab-btn ${activeTab === 'colors' ? 'active' : ''}" data-boat-tab="colors"><span class="boat-tab-icon">${BOAT_UI_ART.tabColors}</span><span>Paint Colors</span></button>
            <button type="button" class="boat-tab-btn ${activeTab === 'hulls' ? 'active' : ''}" data-boat-tab="hulls"><span class="boat-tab-icon">${BOAT_UI_ART.tabHulls}</span><span>Special Hulls</span></button>
            <button type="button" class="boat-tab-btn ${activeTab === 'trinkets' ? 'active' : ''}" data-boat-tab="trinkets"><span class="boat-tab-icon">${BOAT_UI_ART.tabTrinkets}</span><span>Deck Trinkets</span></button>
            <button type="button" class="boat-tab-btn ${activeTab === 'skins' ? 'active' : ''}" data-boat-tab="skins"><span class="boat-tab-icon">${BOAT_UI_ART.tabSkins}</span><span>Ship Finishes</span></button>
          </div>

          <div id="boat-tab-colors" class="boat-tab-content ${activeTab === 'colors' ? 'active' : ''}">
            <div class="boat-colors-stack">
              ${colorSectionsHtml}
              <div style="display:flex;justify-content:flex-end;margin-top:4px;">
                <button type="button" class="btn btn-secondary btn-sm" id="btn-boat-reset-colors">Reset to Vessel Classic</button>
              </div>
            </div>
          </div>

          <div id="boat-tab-hulls" class="boat-tab-content ${activeTab === 'hulls' ? 'active' : ''}">
            <div class="boat-hull-notice is-maxed">
              <strong>Traveling Merchant Exclusive:</strong> Special boat hulls are sold only by the rare Traveling Merchant on the water and adapt cleanly to any boat level! Owned hulls can be equipped below.
            </div>
            <div class="boat-cards-grid">
              ${hullCards}
            </div>
          </div>

          <div id="boat-tab-trinkets" class="boat-tab-content ${activeTab === 'trinkets' ? 'active' : ''}">
            <div class="boat-cards-grid">
              ${trinketCards}
            </div>
          </div>

          <div id="boat-tab-skins" class="boat-tab-content ${activeTab === 'skins' ? 'active' : ''}">
            <div class="boat-cards-grid">
              ${skinCards}
            </div>
          </div>

          <div class="boat-studio-footer">
            <div class="boat-footer-left">
              <span id="boat-cost-indicator" class="boat-cost-indicator">Free multi-part paint customization</span>
            </div>
            <div class="boat-footer-actions">
              <button class="btn btn-primary" id="btn-boat-apply">Save Boat Paint</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.openModal('Custom Boatyard', modalBody);

    const canvas = document.getElementById('boat-studio-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const updateControls = () => {
      document.querySelectorAll('[data-boat-type="hull"]').forEach(card => {
        card.classList.toggle('selected', card.getAttribute('data-boat-id') === selectedHull);
      });
      document.querySelectorAll('[data-boat-type="trinket"]').forEach(card => {
        card.classList.toggle('selected', card.getAttribute('data-boat-id') === selectedTrinket);
      });
      document.querySelectorAll('[data-boat-type="skin"]').forEach(card => {
        card.classList.toggle('selected', card.getAttribute('data-boat-id') === selectedSkin);
      });
      document.querySelectorAll('.boat-swatch-btn').forEach(sw => {
        const pk = sw.getAttribute('data-part-key');
        const pv = sw.getAttribute('data-part-val');
        sw.classList.toggle('selected', draftColors[pk] === pv);
      });

      const gemEl = document.getElementById('boat-gem-val');
      if (gemEl) gemEl.textContent = save.getGemBalance().toLocaleString();
      const coinEl = document.getElementById('boat-coin-val');
      if (coinEl) coinEl.textContent = (save.data.coins || 0).toLocaleString();

      const applyBtn = document.getElementById('btn-boat-apply');
      const costEl = document.getElementById('boat-cost-indicator');

      if (activeTab === 'colors') {
        const savedColors = normalizeBoatColors(save.getBoatColors?.() || save.data.boatColors);
        const unchanged = savedColors.hull === draftColors.hull && savedColors.trim === draftColors.trim && savedColors.sails === draftColors.sails;
        if (applyBtn) {
          applyBtn.textContent = unchanged ? 'Colors Active' : 'Apply Boat Colors';
          applyBtn.disabled = unchanged;
        }
        if (costEl) costEl.textContent = 'Custom hull, trim & sail colors (Free)';
      } else if (activeTab === 'hulls') {
        const equippedHull = save.getBoatHull ? save.getBoatHull() : (save.data.boatHullStyle || 'standard');
        const isEquipped = equippedHull === selectedHull;
        const isOwned = save.hasBoatHull ? save.hasBoatHull(selectedHull) : selectedHull === 'standard';

        if (isEquipped) {
          if (applyBtn) { applyBtn.textContent = 'Already Active'; applyBtn.disabled = true; }
          if (costEl) costEl.textContent = 'Currently sailing with this hull design';
        } else if (isOwned) {
          if (applyBtn) { applyBtn.textContent = 'Equip Vessel Hull'; applyBtn.disabled = false; }
          if (costEl) costEl.textContent = 'Owned vessel chassis · Adapts to your current boat level';
        } else {
          if (applyBtn) { applyBtn.textContent = 'Sold by Traveling Merchant'; applyBtn.disabled = true; }
          if (costEl) costEl.textContent = 'Find the rare Traveling Merchant ship on the water to purchase special hulls';
        }
      } else if (activeTab === 'trinkets') {
        const isEquipped = (save.data.boatTrinket || 'none') === selectedTrinket;
        const isOwned = save.hasBoatTrinket(selectedTrinket);
        const trkMeta = BOAT_TRINKETS[selectedTrinket];
        const cost = save.getBoatTrinketCost(selectedTrinket);
        const canAfford = save.getGemBalance() >= cost;

        if (isEquipped) {
          if (applyBtn) { applyBtn.textContent = 'Already Equipped'; applyBtn.disabled = true; }
          if (costEl) costEl.textContent = 'Currently mounted on your ship';
        } else if (isOwned) {
          if (applyBtn) { applyBtn.textContent = 'Equip Trinket'; applyBtn.disabled = false; }
          if (costEl) costEl.textContent = 'Owned item · Free to mount';
        } else if (trkMeta?.merchantOnly) {
          if (applyBtn) { applyBtn.textContent = 'Sold by Traveling Merchant'; applyBtn.disabled = true; }
          if (costEl) costEl.textContent = 'Exclusive ware sold by the rare Traveling Merchant';
        } else {
          if (applyBtn) {
            applyBtn.textContent = `Unlock & Mount (${cost} Gems)`;
            applyBtn.disabled = false;
          }
          if (costEl) costEl.textContent = canAfford ? `Cost: ${cost} gems` : `Requires ${cost} gems (Need ${cost - save.getGemBalance()} more)`;
        }
      } else {
        const isEquipped = (save.data.boatSkin || 'default') === selectedSkin;
        const isOwned = save.hasBoatSkin(selectedSkin);
        const skinMeta = BOAT_SKIN_OPTIONS[selectedSkin];
        const cost = save.getBoatSkinCost(selectedSkin);
        const canAfford = save.getGemBalance() >= cost;

        if (isEquipped) {
          if (applyBtn) { applyBtn.textContent = 'Already Applied'; applyBtn.disabled = true; }
          if (costEl) costEl.textContent = 'Active ship finish aura';
        } else if (isOwned) {
          if (applyBtn) { applyBtn.textContent = 'Apply Finish'; applyBtn.disabled = false; }
          if (costEl) costEl.textContent = 'Owned finish · Free to apply';
        } else if (skinMeta?.caveUnlocked) {
          if (applyBtn) { applyBtn.textContent = 'Unlocked via Cave Mastery'; applyBtn.disabled = true; }
          if (costEl) costEl.textContent = 'Explore sea caverns across all 7 realms to unlock this exclusive finish';
        } else if (skinMeta?.merchantOnly) {
          if (applyBtn) { applyBtn.textContent = 'Sold by Traveling Merchant'; applyBtn.disabled = true; }
          if (costEl) costEl.textContent = 'Exclusive finish sold by the rare Traveling Merchant';
        } else {
          if (applyBtn) {
            applyBtn.textContent = `Unlock Finish (${cost} Gems)`;
            applyBtn.disabled = false;
          }
          if (costEl) costEl.textContent = canAfford ? `Cost: ${cost} gems` : `Requires ${cost} gems (Need ${cost - save.getGemBalance()} more)`;
        }
      }
    };

    let bgGradCache = null;
    const renderPreview = () => {
      if (this.activeModal !== 'boat_customization') {
        if (animFrame) cancelAnimationFrame(animFrame);
        return;
      }
      animTimer += 0.035;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!bgGradCache) {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, '#0c1a2e');
        skyGrad.addColorStop(0.5, '#1e3a5f');
        skyGrad.addColorStop(0.72, '#2563eb');
        skyGrad.addColorStop(1, '#0284c7');
        bgGradCache = skyGrad;
      }
      ctx.fillStyle = bgGradCache;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      for (let s = 0; s < 12; s++) {
        ctx.fillRect((s * 39 + 15) % w, (s * 19 + 12) % (h * 0.45), 1.5, 1.5);
      }

      ctx.fillStyle = 'rgba(254, 240, 138, 0.2)';
      ctx.beginPath();
      ctx.arc(w - 60, 48, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(w - 60, 48, 17, 0, Math.PI * 2);
      ctx.fill();

      const waterY = h * 0.68;
      ctx.fillStyle = 'rgba(14, 116, 144, 0.85)';
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      for (let x = 0; x <= w; x += 20) {
        ctx.lineTo(x, waterY + Math.sin(x * 0.02 + animTimer * 2) * 5);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      if (previewShark) {
        previewShark.update(16, { x: w * 0.5 }, waterY - 22);
        previewShark.render(ctx, 0);
      }
      if (previewDolphin) {
        previewDolphin.update(16, waterY - 26, 'CLEAR');
        previewDolphin.render(ctx, 0);
      }

      const bW = 140;
      const bH = 40;
      const layout = getVesselLayout(vessel, bW, bH, selectedHull);
      const boatX = w * 0.50;
      const bobY = waterY - 14 + (layout.previewOffsetY || 0) + Math.sin(animTimer * 2) * 3.5;
      const boatAngle = Math.sin(animTimer * 1.5) * 0.035;

      ctx.save();
      ctx.translate(boatX, bobY);
      ctx.rotate(boatAngle);
      ctx.scale(layout.previewScale || 1, layout.previewScale || 1);

      const skinMeta = BOAT_SKIN_OPTIONS[selectedSkin] || null;
      const previewSkinColor = skinMeta?.color || null;
      drawVesselHull(ctx, vessel, bW, bH, animTimer, { skinColor: previewSkinColor, skinMeta, skinId: selectedSkin, hullStyle: selectedHull, boatColors: draftColors });

      const previewAnglerScale = layout.anglerScale || 1;
      ctx.save();
      ctx.translate(layout.anglerPos.x, layout.anglerPos.y);
      ctx.scale(previewAnglerScale, previewAnglerScale);
      drawAngler(ctx, save.data?.appearance || {});
      ctx.restore();

      if (selectedHull === 'submarine') {
        drawVesselForeground(ctx, vessel, bW, bH, animTimer, { skinColor: previewSkinColor, skinMeta, skinId: selectedSkin, hullStyle: selectedHull, boatColors: draftColors });
      }

      if (selectedTrinket && selectedTrinket !== 'none') {
        drawBoatTrinket(ctx, selectedTrinket, vessel, animTimer, bW, bH, selectedHull);
      }

      if (previewCat) {
        previewCat.update(16);
        previewCat.render(ctx, vessel, selectedHull, {
          boatY: bobY, surfaceY: waterY + 6, angle: boatAngle, scale: layout.previewScale || 1,
        });
      }
      if (previewPelican) {
        previewPelican.update(16);
        previewPelican.render(ctx, vessel, selectedHull);
      }

      ctx.restore();

      ctx.fillStyle = 'rgba(2, 132, 199, 0.7)';
      ctx.beginPath();
      ctx.moveTo(0, waterY + 6);
      for (let x = 0; x <= w; x += 18) {
        ctx.lineTo(x, waterY + 6 + Math.sin(x * 0.025 + animTimer * 2.5 + 1) * 4);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      animFrame = requestAnimationFrame(renderPreview);
    };

    renderPreview();
    updateControls();

    this._activeModalCleanup = () => {
      if (animFrame) cancelAnimationFrame(animFrame);
    };

    document.querySelectorAll('.boat-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.boat-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.boat-tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        activeTab = btn.getAttribute('data-boat-tab');
        const target = document.getElementById(`boat-tab-${activeTab}`);
        if (target) target.classList.add('active');
        updateControls();
      });
    });

    document.querySelectorAll('.boat-swatch-btn').forEach(sw => {
      sw.addEventListener('click', () => {
        const pk = sw.getAttribute('data-part-key');
        const pv = sw.getAttribute('data-part-val');
        draftColors[pk] = pv;
        const picker = document.querySelector(`[data-part-picker="${pk}"]`);
        if (picker && /^#[0-9a-f]{6}$/i.test(pv)) picker.value = pv;
        updateControls();
      });
    });

    document.querySelectorAll('.boat-hex-input').forEach(inp => {
      inp.addEventListener('input', () => {
        const pk = inp.getAttribute('data-part-picker');
        draftColors[pk] = inp.value;
        updateControls();
      });
    });

    document.getElementById('btn-boat-reset-colors')?.addEventListener('click', () => {
      draftColors = { hull: 'default', trim: 'default', sails: 'default' };
      save.setBoatColors(draftColors);
      this.showToast('Restored classic vessel colors.');
      this.openBoatCustomization('colors');
    });

    document.querySelectorAll('[data-boat-type="hull"]').forEach(card => {
      card.addEventListener('click', () => {
        selectedHull = card.getAttribute('data-boat-id');
        const status = document.getElementById('boat-studio-status');
        const h = EXOTIC_BOAT_HULLS[selectedHull];
        if (status && h) status.textContent = `Previewing ${h.label}: ${h.desc}`;
        updateControls();
      });
    });

    document.querySelectorAll('[data-boat-type="trinket"]').forEach(card => {
      card.addEventListener('click', () => {
        selectedTrinket = card.getAttribute('data-boat-id');
        const status = document.getElementById('boat-studio-status');
        const trk = BOAT_TRINKETS[selectedTrinket];
        if (status && trk) status.textContent = `Selected: ${trk.label} — ${trk.desc}`;
        updateControls();
      });
    });

    document.querySelectorAll('[data-boat-type="skin"]').forEach(card => {
      card.addEventListener('click', () => {
        selectedSkin = card.getAttribute('data-boat-id');
        const status = document.getElementById('boat-studio-status');
        const sk = BOAT_SKIN_OPTIONS[selectedSkin];
        if (status && sk) status.textContent = `Selected: ${sk.label} — ${sk.desc}`;
        updateControls();
      });
    });

    const applyBtn = document.getElementById('btn-boat-apply');
    if (applyBtn) {
      applyBtn.addEventListener('click', async () => {
        if (activeTab === 'colors') {
          save.setBoatColors(draftColors);
          this.showToast('Saved custom boat colors across your vessel!');
          this.openBoatCustomization('colors');
          return;
        }
        if (activeTab === 'hulls') {
          const res = save.purchaseBoatHull ? save.purchaseBoatHull(selectedHull) : { success: false, reason: 'Unavailable' };
          if (!res.success) {
            this.showToast(res.reason || 'Could not equip vessel hull.');
            return;
          }
          soundManager.playUpgrade?.();
          this.showToast(`Equipped ${EXOTIC_BOAT_HULLS[selectedHull]?.label || 'Vessel Hull'}!`);
          this.openBoatCustomization('hulls');
          return;
        }
        if (activeTab === 'trinkets') {
          const isOwned = save.hasBoatTrinket(selectedTrinket);
          if (isOwned) {
            save.setBoatTrinket(selectedTrinket);
            this.showToast(`Mounted ${BOAT_TRINKETS[selectedTrinket].label} on deck!`);
          } else {
            const success = await (save.gemShop ? save.gemShop.purchase('boatTrinket', selectedTrinket, () => save.purchaseBoatTrinket(selectedTrinket)) : save.purchaseBoatTrinket(selectedTrinket));
            if (!success) {
              return;
            }
            this.showToast(`Unlocked & mounted ${BOAT_TRINKETS[selectedTrinket].label}!`);
          }
        } else {
          const isOwned = save.hasBoatSkin(selectedSkin);
          if (isOwned) {
            save.setBoatSkin(selectedSkin);
            this.showToast(`Applied ${BOAT_SKIN_OPTIONS[selectedSkin].label} finish!`);
          } else {
            const success = await (save.gemShop ? save.gemShop.purchase('boatSkin', selectedSkin, () => save.purchaseBoatSkin(selectedSkin)) : save.purchaseBoatSkin(selectedSkin));
            if (!success) {
              return;
            }
            this.showToast(`Unlocked & applied ${BOAT_SKIN_OPTIONS[selectedSkin].label}!`);
          }
        }
        if (this.activeModal === 'boat_customization') {
          this.openBoatCustomization(activeTab);
        }
      });
    }

    decorateCustomization(this);
  }

  async introduceNewCaptain({muted=!!this.saveSystem.data.settings.isMuted,musicMode=soundManager.currentMusicMode||'surface',onReveal=null,welcomeElement=null,newCharacter=false}={}) {
    if(this._characterIntroductionOpen)return;
    dismissCaptainWelcome();
    if(newCharacter)prepareCaptainWelcome();
    const captainName=accountManager.getCurrentUser()||'Guest Mariner';
    this._characterIntroductionOpen=true;
    const previousModal=this.activeModal==='opening-voyage'?null:this.activeModal;
    this.introPlaying=true;this.introRevealing=false;this.activeModal='opening-voyage';
    soundManager.introSoundscape?.destroy();soundManager.introSoundscape=null;
    soundManager.setMuted(true);soundManager.setMusicMode('none');
    let reason='unavailable';
    try{reason=await playOpeningVoyage({muted,musicVolume:this.saveSystem.data.settings.musicVolume??.5,voiceVolume:this.saveSystem.data.settings.sfxVolume??.7,audioContext:soundManager.audioCtx,reducedMotion:!!globalThis.__starlightSettings?.reducedMotion,welcomeElement,prepare:()=>this.onIntroPrepare?.(),onReveal:async({soundscape}={})=>{
      this.introRevealing=true;this.activeModal=previousModal;await onReveal?.();this.onIntroReveal?.();
      soundManager.introSoundscape=soundscape||null;soundManager.setMusicMode(musicMode,{fadeInMs:11500});soundManager.setMuted(muted);soundManager.unlockActiveMusicOnGesture?.();
    }});}
    catch(error){console.warn('Character introduction unavailable:',error);}
    finally{
      completeOpeningVoyage(this.saveSystem,reason);
      this.introPlaying=false;this.introRevealing=false;if(this.activeModal==='opening-voyage')this.activeModal=previousModal;this._characterIntroductionOpen=false;
      soundManager.setMuted(muted);soundManager.setMusicMode(musicMode);soundManager.unlockActiveMusicOnGesture?.();this.onIntroClosed?.();
    }
    if(claimCaptainWelcome(this.saveSystem,{newCharacter,reason}))showCaptainWelcome(captainName,{reducedMotion:!!globalThis.__starlightSettings?.reducedMotion});
    return reason;
  }

  tryAutomaticRealmCinematic() {
    if(this.realmCinematicPlaying||this.introPlaying||this.activeModal||this.aquariumOpen||this._launchingGame||performance.now()<(this._realmCinematicCooldownUntil||0))return false;
    const id=Object.keys(this.saveSystem.data.realmMastery||{}).map(Number).sort((a,b)=>a-b).find(id=>this.saveSystem.data.realmMastery[id].pending);
    if(!id||!this.saveSystem.claimRealmCinematic(id))return false;
    void this.playRealmCompletion(id);return true;
  }

  async playRealmCompletion(realmId,{preview=false}={}) {
    if(this.realmCinematicPlaying||this.introPlaying||this.aquariumOpen||this._launchingGame)return false;
    const previousModal=this.activeModal,mode=soundManager.currentMusicMode||'surface',settings=this.saveSystem.data.settings;
    this.realmCinematicPlaying=true;this.realmCinematicRevealing=false;this.activeModal='realm-cinematic';let revealed=false;
    soundManager.ensureAudio();soundManager.fadeOutCurrentMusic(1350);
    const reveal=()=>{
      if(revealed)return;revealed=true;this.realmCinematicRevealing=true;
      if(!preview)this.onRealmMasteryRevealed?.(realmId);
      soundManager.setMusicMode(mode,{fadeInMs:6500});soundManager.unlockActiveMusicOnGesture?.();
    };
    try{await playRealmCinematic({realmId,preview,muted:settings.isMuted??soundManager.isMuted,musicVolume:settings.musicVolume??.5,sfxVolume:settings.sfxVolume??.7,audioContext:soundManager.audioCtx,reducedMotion:!!globalThis.__starlightSettings?.reducedMotion,onReveal:reveal});}
    catch(error){console.warn('Realm ceremony unavailable:',error);}
    finally{
      if(!revealed)reveal();this.realmCinematicPlaying=false;this.realmCinematicRevealing=false;this.activeModal=previousModal;
      this._realmCinematicCooldownUntil=performance.now()+9000;this.onIntroClosed?.();
    }
    await playRealmFreedom({reducedMotion:!!globalThis.__starlightSettings?.reducedMotion});
    return true;
  }

  openCaptainProfile(){return openCaptainProfile(this);}
  openWardrobe(){return openWardrobe(this);}

  openSettings() {
    this.activeModal = 'settings';
    const stats = this.saveSystem.data.stats;
    const settings = this.saveSystem.data.settings;

    const modalBody = settingsView({settings,guest:accountManager.isGuest(),profile:captainCosmeticsMarkup(this.saveSystem,accountManager.getCurrentUser()||'Guest captain'),cloudStatus:accountManager.isGuest()?'Guest progress is saved locally in this browser.':accountManager.cloudStatus,cloudPending:accountManager.needsCloudSync(),cloudSession:accountManager.cloudSession,seenEndgame:this.saveSystem.hasSeenEndgame(),dailyStatus:this.saveSystem.getDailyLoginStatus(),fullscreenActive:isDocumentFullscreen()});

    this.openModal('Settings', modalBody);
    bindSettingsCategories(document.querySelector('.harbor-settings'));
    document.getElementById('settings-daily-checkin').onclick=()=>this.openDailyLogin(true);
    const unwatchCloud=accountManager.watchCloud(()=>{
      const button=document.getElementById('btn-cloud-save'),status=document.getElementById('cloud-save-status');
      if(button){button.hidden=!accountManager.needsCloudSync();button.textContent=accountManager.cloudSession?'Sync pending progress':'Reconnect cloud save';}
      if(status)status.textContent=accountManager.cloudStatus;
    });
    const fullscreenCheckbox = document.getElementById('setting-fullscreen');
    const syncFullscreenToggle = () => {
      if (fullscreenCheckbox) fullscreenCheckbox.checked = isDocumentFullscreen();
    };
    document.addEventListener('fullscreenchange', syncFullscreenToggle);
    document.addEventListener('webkitfullscreenchange', syncFullscreenToggle);
    fullscreenCheckbox?.addEventListener('change', async (e) => {
      const targetChecked = e.currentTarget.checked;
      try {
        await setDocumentFullscreen(targetChecked);
        syncFullscreenToggle();
      } catch {
        syncFullscreenToggle();
        this.showToast('Fullscreen is unavailable in this browser.');
      }
    });
    const settingsCleanup=this._activeModalCleanup;
    this._activeModalCleanup=()=>{
      document.removeEventListener('fullscreenchange', syncFullscreenToggle);
      document.removeEventListener('webkitfullscreenchange', syncFullscreenToggle);
      unwatchCloud();
      settingsCleanup?.();
    };
    document.getElementById('btn-upgrade-guest')?.addEventListener('click',()=>openGuestUpgrade(this));
    document.getElementById('btn-recovery-email')?.addEventListener('click',()=>openRecoveryEmail(this));

    document.getElementById('music-vol')?.addEventListener('input', (e) => {
      const badge = document.getElementById('music-vol-val');
      if (badge) badge.textContent = `${Math.round(Number(e.target.value) * 100)}%`;
    });
    document.getElementById('sfx-vol')?.addEventListener('input', (e) => {
      const badge = document.getElementById('sfx-vol-val');
      if (badge) badge.textContent = `${Math.round(Number(e.target.value) * 100)}%`;
    });

    document.getElementById('btn-customize-boat')?.addEventListener('click', () => this.openBoatCustomization());
    document.getElementById('btn-customize-angler')?.addEventListener('click', () => this.openAppearance());
    document.getElementById('btn-rewatch-intro')?.addEventListener('click',()=>{this.closeModal();void this.introduceNewCaptain();});
    document.getElementById('btn-rewatch-endgame')?.addEventListener('click', () => {
      this.closeModal();
      this.triggerEndgameScene(() => {
        soundManager.setMusicMode('surface');
        soundManager.setSeaTrack(this.saveSystem.getCurrentSea ? this.saveSystem.getCurrentSea() : 1);
      });
    });
    document.getElementById('btn-cloud-save')?.addEventListener('click', async () => {
      const button=document.getElementById('btn-cloud-save'); if(button)button.disabled=true;
      this.saveSystem.save();
      if (!accountManager.cloudSession) {
        const username=accountManager.getCurrentUser();
        await accountManager.restoreCloudSave(accountManager.accounts[accountManager.normalizeUsername(username)],true);
        if(accountManager.cloudSession)this.saveSystem.switchToAccount(username);
      }
      await accountManager.syncCloudSave();
      const status = document.getElementById('cloud-save-status');
      if (status) status.textContent = accountManager.cloudStatus;
      if(button){button.disabled=false;button.hidden=!accountManager.needsCloudSync();}
    });

    document.getElementById('setting-always-ask')?.addEventListener('change', (e) => {
      this.saveSystem.data.settings.alwaysAskOnCatch = e.target.checked;
      this.saveSystem.save();
      accountManager.syncCloudSave();
      this.showToast(e.target.checked ? '🔔 Catch resolution popup enabled.' : '🎒 Catches will now be added directly to inventory.');
    });

    document.getElementById('setting-voyage-objective')?.addEventListener('change', e => { this.saveSystem.data.settings.hideVoyageObjective = !e.target.checked; this.saveSystem.save(); });
    document.getElementById('setting-hover-names')?.addEventListener('change', e => {
      this.saveSystem.data.settings.showHoverNames = e.target.checked;
      this.saveSystem.save();
      accountManager.syncCloudSave();
    });
    document.getElementById('setting-hide-traps')?.addEventListener('change', (e) => {
      this.saveSystem.data.settings.hideSeabedTraps = e.target.checked;
      this.saveSystem.save();
      accountManager.syncCloudSave();
      this.showToast(e.target.checked ? '👁️ Seabed traps view hidden on water.' : '👁️ Seabed traps view visible on water.');
    });

    document.getElementById('setting-legendary-rainbow')?.addEventListener('change', (e) => {
      this.saveSystem.data.settings.disableLegendaryRainbowLights = !e.target.checked;
      this.saveSystem.save();
      accountManager.syncCloudSave();
      this.showToast(e.target.checked ? '✨ Spinning rainbow lights enabled on Legendary & Mythic fish.' : '🌙 Spinning rainbow lights turned off for Legendary & Mythic fish.');
    });

    document.getElementById('setting-shop-recommendation')?.addEventListener('change', (e) => {
      this.saveSystem.setShowShopRecommendation(e.target.checked);
      accountManager.syncCloudSave();
      this.showToast(e.target.checked ? '🧭 Recommended Next upgrade shown in Starlight Shop.' : '🧭 Recommended Next hidden in Starlight Shop.');
    });

    const flushVolumeSync = (immediate = false) => {
      clearTimeout(this._volSyncTimer);
      const commit = () => {
        this.saveSystem.save();
        accountManager.syncCloudSave();
      };
      if (immediate) commit();
      else this._volSyncTimer = setTimeout(commit, 650);
    };

    const musicSlider = document.getElementById('music-vol');
    musicSlider.addEventListener('input', (e) => {
      const vol = parseFloat(e.target.value);
      soundManager.setMusicVolume(vol);
      this.saveSystem.data.settings.musicVolume = vol;
      flushVolumeSync(false);
    });
    musicSlider.addEventListener('change', () => flushVolumeSync(true));

    const sfxSlider = document.getElementById('sfx-vol');
    sfxSlider.addEventListener('input', (e) => {
      const vol = parseFloat(e.target.value);
      soundManager.setSfxVolume(vol);
      this.saveSystem.data.settings.sfxVolume = vol;
      flushVolumeSync(false);
    });
    sfxSlider.addEventListener('change', () => flushVolumeSync(true));

    document.getElementById('btn-trigger-reset').addEventListener('click', () => {
      this.openConfirmReset();
    });
  }

  openConfirmReset() {
    this.activeModal = 'confirmReset';
    const modalBody = `
      <div class="confirm-reset-box">
        <p class="warning-icon">⚠️</p>
        <h3>Reset All Seven Seas Progress?</h3>
        <p>This action cannot be undone. All caught species, fossils, coins, upgrades, and trophies will be reset to Day 1. Your starting dialogue will play again when you set sail.</p>
        <div class="confirm-actions">
          <button class="btn btn-danger" id="btn-do-reset">Yes, Reset Everything</button>
          <button class="btn btn-secondary" id="btn-cancel-reset">Cancel & Return</button>
        </div>
      </div>
    `;

    this.openModal('Reset Game Progress', modalBody);

    document.getElementById('btn-do-reset').addEventListener('click', async () => {
      document.getElementById('btn-do-reset').disabled=true;
      this.saveSystem.reset();
      await accountManager.syncCloudSave();
      this.showToast('Game progress has been reset.');
      this.closeModal();
      window.location.reload();
    });

    document.getElementById('btn-cancel-reset').addEventListener('click', () => {
      this.openSettings();
    });
  }

  openTutorial() {
    this.activeModal = 'tutorial';
    const modalBody = `
      <div class="tutorial-wrapper">
        <div class="tutorial-banner tutorial-banner-rich">
          <div class="tutorial-banner-art" aria-hidden="true">${MISC_ART.fieldJournalBook}</div>
          <div>
            <strong>Master the Seven Starlight Realms</strong>
            <p>A concise captain's handbook to casting, secret reefs &amp; caverns, Sanctuary collecting, and your celestial companions.</p>
          </div>
        </div>

        <div class="tutorial-step">
          <div class="step-num step-art" aria-hidden="true">${SHOP_ART.fishingRod}</div>
          <div class="step-text">
            <h4>1. Aim, Cast &amp; Surface Discoveries</h4>
            <p>Hold and drag on the water to cast. Aim for shimmering <strong>Hotspots</strong> for rare bites, and click passing <strong>bottles, floating flotsam, the Traveling Merchant</strong>, or night <strong>constellation stars</strong>.</p>
          </div>
        </div>

        <div class="tutorial-step">
          <div class="step-num step-art" aria-hidden="true">${JOURNAL_TAB_ART.caverns}</div>
          <div class="step-text">
            <h4>2. Steer, Coral Reefs &amp; Hidden Caverns</h4>
            <p>Guide your hook with mouse, touch drag, or <strong>A / D / Arrow keys</strong>. Watch for explorable <strong>Coral Reefs</strong> (1–1,000m in Dawnkissed Shores) and deep <strong>Sea Caverns</strong> (~25% spawn) full of rare fauna, Giant Clams, and Explorer Pages.</p>
          </div>
        </div>

        <div class="tutorial-step">
          <div class="step-num step-art" aria-hidden="true">${SHOP_ART.lineArmor}</div>
          <div class="step-text">
            <h4>3. Reeling Rhythm, Armor &amp; Hazards</h4>
            <p>Press <strong>Space</strong> or Reel anytime to surface early. <strong>Armor Shields</strong> deflect hazards (and recharge via clean catch streaks at Tier 4+). Reel during calm <strong>Lull</strong> windows on titans, and watch out for Thief fish when overloading your line!</p>
          </div>
        </div>

        <div class="tutorial-step">
          <div class="step-num step-art" aria-hidden="true">${SHOP_ART.seabedTraps}</div>
          <div class="step-text">
            <h4>4. Gear, Seabed Pots &amp; Crate Vault</h4>
            <p>Upgrade your <strong>Line, Capacity, Bait &amp; Hull</strong> in the Shop. Deploy <strong>Seabed Drift Pots</strong> and upgrade their <strong>Bait &amp; Rigging</strong> for lobsters, fossils, Mystery Crates, and occasional Gems while you fish.</p>
          </div>
        </div>

        <div class="tutorial-step">
          <div class="step-num step-art" aria-hidden="true">${SHOP_ART.personalAquarium}</div>
          <div class="step-text">
            <h4>5. Fossils, Relics &amp; Ocean Sanctuary</h4>
            <p>Complete realm <strong>Fossil Collections</strong> &amp; restore <strong>Cabin Relics</strong> to unlock Aquarium exhibits and Gems. Display your rarest fish in the <strong>Aquarium</strong>, feed or breed them, and collect visitor tips &amp; legendary Gems.</p>
          </div>
        </div>

        <div class="tutorial-step">
          <div class="step-num step-art" aria-hidden="true">${JOURNAL_TAB_ART.crew}</div>
          <div class="step-text">
            <h4>6. Vessel Crew, Fleet Radio &amp; Shortcuts</h4>
            <p>Sail with deck companions (<strong>Angela, Evan, Gracie &amp; Sylus</strong>) and awaken your permanent <strong>Mystery Bond Companion</strong> (box at Lv. 25, hatches at Lv. 35) for gifts and passives. Press <strong>I</strong> for Inventory and <strong>F</strong> anytime for Fullscreen.</p>
          </div>
        </div>

        <div class="tutorial-footer">
          <button class="btn btn-secondary" id="btn-practice-first-cast">Practice a guided cast</button>
          <button class="btn btn-primary" id="btn-tutorial-ready">Let's Fish! ${simpleIcon('sparkle')}</button>
        </div>
      </div>
    `;

    this.openModal("Starlight Angler's Field Guide", modalBody);

    document.getElementById('btn-practice-first-cast').onclick = () => { this.closeModal(); this.voyageObjective.start({practice:true}); };
    document.getElementById('btn-tutorial-ready').addEventListener('click', () => {
      this.closeModal();
    });
  }

  showAfkPauseModal(onResume) {
    this.activeModal = 'afk_pause';
    this._activeModalCleanup = () => {
      if (typeof onResume === 'function') onResume();
    };
    const modalBody = `
      <div class="afk-pause-panel" style="text-align:center;padding:18px 12px;">
        <div style="font-size:2.4rem;margin-bottom:10px;">⚓🌙</div>
        <h3 style="margin:0 0 8px 0;color:#f8fafc;font-size:1.35rem;">Are you still there, Captain?</h3>
        <p style="margin:0 auto 18px;max-width:420px;color:#cbd5e1;font-size:0.95rem;line-height:1.5;">
          You have been away for 30 minutes, so the game has been paused to rest your vessel and preserve your catch.
        </p>
        <button class="btn btn-primary btn-lg" id="btn-afk-resume" style="padding:10px 24px;font-weight:800;">
          Yes, Still Here — Resume Fishing
        </button>
      </div>
    `;
    this.openModal('Voyage Paused (AFK)', modalBody);
    document.getElementById('btn-afk-resume')?.addEventListener('click', () => {
      this.closeModal();
    });
  }

  openGamblerIslandModal(islandState) {
    openIslandCasinoModal(this, this.saveSystem, soundManager, islandState);
  }

  openTravelingMerchantModal(merchantState) {
    if (!merchantState || !merchantState.active) {
      this.showToast('⛵ The Traveling Merchant has already set sail.');
      return;
    }
    this.activeModal = 'traveling_merchant';
    const save = this.saveSystem;
    const seaId = merchantState.seaId || save.data.currentSea || 1;
    const theme = merchantState.theme || getMerchantShipTheme(seaId);
    const secs = Math.max(0, Math.ceil(merchantState.timer || 0));
    const timeLabel = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    const stock = Array.isArray(merchantState.stock) ? merchantState.stock : [];

    const cardsHtml = stock.map((offer, idx) => {
      let iconHtml = '';
      if (offer.type === 'fish') {
        iconHtml = `<canvas class="merchant-fish-canvas" data-merchant-fish="${offer.itemId}" width="92" height="54"></canvas>`;
      } else if (offer.type === 'hull') {
        iconHtml = `<span class="merchant-art-box">${HULL_ART[offer.itemId] || HULL_ART.standard}</span>`;
      } else if (offer.type === 'trinket') {
        iconHtml = `<span class="merchant-art-box">${TRINKET_ART[offer.itemId] || TRINKET_ART.none}</span>`;
      } else if (offer.type === 'skin') {
        const s = BOAT_SKIN_OPTIONS[offer.itemId] || {};
        iconHtml = `<span class="boat-finish-badge" style="width:40px;height:40px;background:radial-gradient(circle at 30% 30%, ${s.color || '#fbbf24'}, ${s.hullTint || '#1e293b'}); border-color:${s.color || '#fbbf24'}; box-shadow:0 0 12px ${(s.glow || '#38bdf8')}66;"></span>`;
      } else if (offer.type === 'rod') {
        iconHtml = `<canvas class="merchant-rod-canvas" data-merchant-rod="${offer.itemId}" width="92" height="56"></canvas>`;
      } else if (offer.type === 'hat') {
        iconHtml = `<canvas class="merchant-hat-canvas" data-merchant-hat="${offer.itemId}" width="72" height="64"></canvas>`;
      }

      const canonical = merchantPrice(offer.type, offer.itemId);
      const quote = canonical?.currency === 'gems' ? canonical : { currency: offer.currency || 'coins', price: offer.price ?? canonical?.price ?? 0 };
      const canAfford = (quote.currency === 'gems' ? save.getGemBalance() : (save.data.coins || 0)) >= quote.price;
      const isSold = Boolean(offer.soldOut);
      return `
        <div class="merchant-offer-card ${isSold ? 'is-sold' : ''}">
          <div class="merchant-offer-visual">${iconHtml}</div>
          <div class="merchant-offer-info">
            <span class="merchant-offer-tag">${escapeScoreboardText(offer.subtitle)}</span>
            <h4>${escapeScoreboardText(offer.title)}</h4>
            <p>${escapeScoreboardText(offer.desc)}</p>
          </div>
          <div class="merchant-offer-actions">
            <button type="button" class="btn ${isSold ? 'btn-outline' : 'btn-primary'} btn-sm" data-merchant-buy="${idx}" ${(isSold || (!canAfford && quote.currency !== 'gems')) ? 'disabled' : ''}>
              ${isSold ? `${simpleIcon('check')} Purchased` : quote.currency==='gems' ? `${quote.price.toLocaleString()} Gems` : `$${quote.price.toLocaleString()}`}
            </button>
          </div>
        </div>
      `;
    }).join('');

    const body = `
      <div class="merchant-shop-modal">
        <div class="merchant-shop-banner" style="border-color:${theme.trim}55;background:linear-gradient(135deg, rgba(15,23,42,0.92), ${theme.hull}cc);">
          <div>
            <span class="merchant-ship-pill" style="color:${theme.trim};">⛵ ${escapeScoreboardText(theme.name)}</span>
            <h3>${escapeScoreboardText(theme.merchantTitle)}</h3>
            <p class="merchant-quote">${escapeScoreboardText(theme.quote)}</p>
          </div>
          <div class="merchant-meta-col">
            <span class="merchant-timer-pill">⏳ Departs in <span id="merchant-time-left">${timeLabel}</span></span>
            <span class="merchant-coins-pill">🪙 $${(save.data.coins || 0).toLocaleString()}</span>
            <span class="merchant-coins-pill">${save.getGemBalance().toLocaleString()} Gems</span>
          </div>
        </div>
        <div class="merchant-stock-list">${cardsHtml}</div>
      </div>
    `;

    this.openModal(`${merchantState.kind === 'ufo' ? 'Starfarer Exchange' : 'Traveling Merchant'} | ${theme.name}`, body);

    this._merchantTimer = setInterval(() => {
      const label = document.getElementById('merchant-time-left');
      if (!label || this.activeModal !== 'traveling_merchant') { clearInterval(this._merchantTimer); this._merchantTimer = null; return; }
      const remaining = Math.max(0, Math.ceil(merchantState.timer || 0));
      label.textContent = merchantState.active ? Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0') : 'Departed';
      if (!merchantState.active || !remaining) document.querySelectorAll('[data-merchant-buy]').forEach(button => { button.disabled = true; });
    }, 1000);

    document.querySelectorAll('canvas[data-merchant-fish]').forEach(canvas => {
      const sp = FISH_SPECIES.find(s => s.id === canvas.getAttribute('data-merchant-fish'));
      if (!sp) return;
      const f = new Fish(sp, 0, 0);
      f.x = 0; f.y = 0; f.isShiny = false; f.crown = null; f.scale = 0.56;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.translate(46, 27);
      f.render(ctx, 0);
      ctx.restore();
    });

    document.querySelectorAll('canvas[data-merchant-hat]').forEach(canvas => {
      const hatId = canvas.getAttribute('data-merchant-hat');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.translate(36, 78);
      ctx.scale(1.5, 1.5);
      drawAngler(ctx, { ...save.data.appearance, hat: hatId });
      ctx.restore();
    });

    document.querySelectorAll('canvas[data-merchant-rod]').forEach(canvas => {
      const rodId = canvas.getAttribute('data-merchant-rod');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.translate(22, 46);
      drawFishingRod(ctx, {
        rodStart: { x: 0, y: 0 },
        rodControl: { x: 24, y: -18 },
        rodTip: { x: 52, y: -34 },
        rodSpool: { x: -2, y: 2 },
      }, rodId, { aimDir: 1, hullStyle: 'standard', time: 0.4 });
      ctx.restore();
    });

    document.querySelectorAll('[data-merchant-buy]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!merchantState.active || merchantState.timer <= 0) { this.showToast('This trader has departed.'); this.closeModal(); return; }
        if(this._merchantPurchaseBusy)return;
        const idx = parseInt(btn.getAttribute('data-merchant-buy'), 10);
        const offer = stock[idx];
        if(!offer)return;
        this._merchantPurchaseBusy=true;
        document.querySelectorAll('[data-merchant-buy]').forEach(button=>button.disabled=true);
        let res;
        try{
          const canonical = merchantPrice(offer.type, offer.itemId);
          const quote = canonical?.currency === 'gems' ? canonical : { currency: offer.currency || 'coins', price: offer.price ?? canonical?.price ?? 0 };
          if(quote?.currency==='gems'&&save.gemShop){
            const applied=await save.gemShop.purchase('merchant',{type:offer.type,id:offer.itemId},()=>{res=purchaseMerchantOffer(offer,save,worldCycle.timeOfDay);return res.success;});
            if(!applied&&!res)res={success:false,reason:'Purchase did not complete. Your item remains available.'};
          }else res=purchaseMerchantOffer(offer,save,worldCycle.timeOfDay);
        }catch(error){res={success:false,reason:error.message||'Purchase unavailable. Try again.'};}
        finally{this._merchantPurchaseBusy=false;}
        if (!res.success) {
          this.showToast(res.reason || 'Could not complete purchase.');
          if(this.activeModal==='traveling_merchant'&&merchantState.active)this.openTravelingMerchantModal(merchantState);
          return;
        }
        soundManager.playUpgrade?.();
        this.showToast(res.message);
        accountManager.syncCloudSave();
        if(this.activeModal==='traveling_merchant'&&merchantState.active)this.openTravelingMerchantModal(merchantState);
      });
    });
  }

  async triggerEndgameScene(onComplete) {
    if (!this.endgameScene) {
      const { EndgameScene } = await import('./EndgameScene.js');
      this.endgameScene = new EndgameScene(this.saveSystem);
    }
    this.endgameScene.show(onComplete);
  }
}
