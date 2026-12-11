import { publicPremiumAppearance } from '../../functions/shared/GemShopCatalog.js';
import { drawTipJar } from '../rendering/TipJarArt.js';
import { aquariumAction } from '../systems/SocialFirebase.js';
import { accountManager } from '../systems/AccountManager.js';
import { specimen } from './CatchCard.js';
import { acceptServerSave } from '../systems/PremiumPurchases.js';
import { drawAquariumDecor, normalizeCustomization, AQUARIUM_OPTIONS } from '../data/CustomizationData.js';
import { treasureSvg, drawTreasureArtwork } from '../rendering/TreasureArtwork.js';
import { publicAquarium } from '../../functions/shared/AquariumDisplay.js';
import { specimenThumbnail } from './SpecimenArtwork.js';
import { RELIC_TYPES } from '../data/RelicsData.js';
import { drawRelicArtifact } from '../rendering/RelicArtwork.js';

const escapeText = value => String(value || '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function localPublic(snapshot,name){const exhibit=publicAquarium(snapshot,name),tokens=(Array.isArray(snapshot.ownedPremiumCosmetics)?snapshot.ownedPremiumCosmetics:[]).map(id=>`premium:${id}`),premiumAppearance=publicPremiumAppearance(snapshot,tokens);return Object.keys(premiumAppearance).length?{...exhibit,premiumAppearance}:exhibit;}

export function localExhibit(ui, targetHost, fallback, selfOnly = false) {
  const user = accountManager.getCurrentUser(), uid = accountManager.cloudSession?.uid;
  const targets = [targetHost, fallback].filter(Boolean);
  const isOwn = targets.some(target => target === uid || (user && target.toLowerCase() === user.toLowerCase()));
  if (isOwn && ui.saveSystem?.hasAquarium?.()) {
    return { ...localPublic(ui.saveSystem.data, user), remaining: 0, canTip: false, isOwn: true, signedIn: !!uid };
  }
  if (selfOnly) return null;
  for (const captain of targets) {
    if (!accountManager.hasAccount?.(captain)) continue;
    try {
      const data = JSON.parse(localStorage.getItem(accountManager.getSaveKeyForUser(captain)) || 'null');
      if (data?.aquarium?.isUnlocked || data?.upgrades?.personalAquarium > 0) {
        return { ...localPublic(data, captain), remaining: 0, canTip: false, isOwn: false, signedIn: false };
      }
    } catch { /* Keep the original network error if no valid local display exists. */ }
  }
  return null;
}

const REACTION_STORAGE_KEY = 'starlight_aquarium_reactions_v1';
const AQUARIUM_REACTIONS = [
  { id: 'star', icon: '⭐', label: 'Star Tank' },
  { id: 'whale', icon: '🐋', label: 'Epic Crew' },
  { id: 'sparkle', icon: '✨', label: 'Cosmic Vibe' },
];

export function getAquariumReactionSummary(hostKey) {
  if (!hostKey) return { star: 0, whale: 0, sparkle: 0, total: 0 };
  try {
    const map = JSON.parse(localStorage.getItem(REACTION_STORAGE_KEY) || '{}');
    const entry = map[String(hostKey).toLowerCase()] || {};
    const star = Number(entry.star) || 0;
    const whale = Number(entry.whale) || 0;
    const sparkle = Number(entry.sparkle) || 0;
    return { star, whale, sparkle, total: star + whale + sparkle };
  } catch {
    return { star: 0, whale: 0, sparkle: 0, total: 0 };
  }
}

function addAquariumReaction(hostKey, reactionId) {
  if (!hostKey) return getAquariumReactionSummary(hostKey);
  try {
    const map = JSON.parse(localStorage.getItem(REACTION_STORAGE_KEY) || '{}');
    const key = String(hostKey).toLowerCase();
    const entry = map[key] || { star: 0, whale: 0, sparkle: 0 };
    entry[reactionId] = (Number(entry[reactionId]) || 0) + 1;
    map[key] = entry;
    localStorage.setItem(REACTION_STORAGE_KEY, JSON.stringify(map));
    return getAquariumReactionSummary(key);
  } catch {
    return getAquariumReactionSummary(hostKey);
  }
}

export function extractAquariumHost(input) {
  if (!input) return '';
  const str = String(input).trim();
  const decode = value => { try { return decodeURIComponent(value).trim(); } catch { return ''; } };
  const queryMatch = str.match(/[?&]aquarium=([^&]+)/i);
  if (queryMatch) return decode(queryMatch[1]);
  const pathMatch = str.match(/\/aquarium\/([^/?#]+)/i);
  if (pathMatch) return decode(pathMatch[1]);
  try {
    const url = new URL(str.includes('://') ? str : `https://${str}`);
    const q = url.searchParams.get('aquarium');
    if (q) return q.trim();
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts.length > 0 && /^[\w -]{1,128}$/.test(parts[parts.length - 1])) {
      return decode(parts[parts.length - 1]);
    }
  } catch {}
  return str.replace(/[^a-zA-Z0-9_\- ]/g, '').trim();
}

export async function visitAquarium(ui, rawHost, fallbackHost = null) {
  const host = extractAquariumHost(rawHost);
  const fallback = fallbackHost ? extractAquariumHost(fallbackHost) : null;
  const targetHost = host || fallback;
  if (!targetHost) {
    ui.showToast('Please enter a valid aquarium link or captain ID.');
    return;
  }
  const { openSanctuary } = await import('./SanctuaryPage.js');
  return openSanctuary(ui, { host: targetHost, fallback });
}

export async function shareAquarium(ui) {
  if (ui.socialBusy) return;
  ui.socialBusy = true;
  const sourceButton = document.getElementById('share-aquarium');
  try {
    const session = accountManager.cloudSession;
    if (!session || accountManager.isGuest()) throw new Error('Sign in to share your aquarium.');
    const saveKey = ui.saveSystem.getActiveStorageKey();
    ui.saveSystem.save();
    await accountManager.syncCloudSave();
    if (session !== accountManager.cloudSession || saveKey !== ui.saveSystem.getActiveStorageKey()) return;
    if (session.busy || session.snapshot !== localStorage.getItem(saveKey)) throw new Error('Your aquarium changes have not finished syncing. Wait a moment and share again.');
    const { host } = await aquariumAction({ action: 'publish', revision: session.revision });
    if (session !== accountManager.cloudSession || (sourceButton && !sourceButton.isConnected)) return;
    const url = new URL(location.href); url.search = ''; url.searchParams.set('aquarium', host);
    ui.openModal('Your Aquarium Link', '<input id="aquarium-link" readonly style="width:100%"><p>Share this link or send it in Fleet Radio.</p>');
    const input = document.getElementById('aquarium-link'); input.value = url.href; input.select();
  } catch (error) { ui.showToast(error.message); }
  finally { ui.socialBusy = false; }
}
