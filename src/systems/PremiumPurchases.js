import {canUnlockLegacy} from '../../functions/shared/EndgameCatalog.js';
import { accountManager } from './AccountManager.js';
import { buyPremium } from './SocialFirebase.js';
import { CRATE_RANKS, CRATE_GEM_PRICES } from '../data/CrateData.js';
import { UPGRADE_DEFINITIONS } from '../data/UpgradesData.js';

/** Apply the server's version together with its snapshot, preventing stale writes. */
export function acceptServerSave(save, session, result) {
  if (accountManager.cloudSession !== session || accountManager.getActiveSaveKey() !== save.getActiveStorageKey()) throw new Error('Account changed. Sign in again to load your purchase.');
  save.data = JSON.parse(result.snapshot);
  session.revision = result.revision; session.snapshot = result.snapshot;
  save.save();
  localStorage.setItem(`${save.getActiveStorageKey()}_cloud_revision`, String(result.revision));
}

export async function premiumPurchase(ui, input) {
  const save = ui.saveSystem;
  const shortfall = cost => {
    if (save.gemShop) return save.gemShop.insufficient(cost, save.data.gems || 0);
    ui.showToast(`You need ${Math.max(0, cost - (save.data.gems || 0))} more earned Gems.`);
    return false;
  };
  if (ui.premiumBusy) return false;
  ui.premiumBusy = true;
  try {
    const isCloudConnected = !accountManager.isGuest() && !!accountManager.cloudSession;
    if (!isCloudConnected) {
      if (input.kind === 'crate') {
        const crate = CRATE_RANKS.find(item => item.rank === input.rank);
        if (!crate) throw new Error('Choose a valid crate.');
        if (save.isInventoryFull()) throw new Error('Your inventory is full. Free a slot before buying a crate.');
        const cost = CRATE_GEM_PRICES[crate.rank];
        if ((save.data.gems || 0) < cost) return shortfall(cost);
        save.mutateAtomically(() => {
          save.data.gems -= cost;
          if (!save.addItemToInventory({ ...crate, isCrate: true, crateRank: crate.rank, category: 'crate', value: 0 })) throw new Error('Your inventory is full.');
        });
        save.save();
        accountManager.syncCloudSave().catch(() => {});
        ui.showToast('Sealed case stored in your Crate Vault.');
        return true;
      }
      if (input.kind === 'upgrade') {
        const upg = UPGRADE_DEFINITIONS[input.key];
        if (!upg) throw new Error('Choose a valid upgrade.');
        const currentLvl = save.getUpgradeLevel(input.key);
        const nextTier = upg.tiers[currentLvl + 1];
        if (!nextTier) throw new Error('Max level reached.');
        if(upg.goldOnly||!canUnlockLegacy(save.data,input.key))throw new Error('This legacy must be awakened with gold after all seven almanacs are complete.');
        if (save.data.level < nextTier.reqLevel) throw new Error(`Unlocks at Level ${nextTier.reqLevel}.`);
        const cost = Math.max(1, Math.ceil(nextTier.cost / 600));
        if ((save.data.gems || 0) < cost) return shortfall(cost);
        save.mutateAtomically(() => {
          save.data.gems -= cost;
          save.setUpgradeLevel(input.key, currentLvl + 1);
          if (input.key === 'seabedTraps' && save.data.traps) {
            save.data.traps.count = nextTier.trapCount || 1;
            save.data.traps.maxStorage = nextTier.maxStorage || 12;
          }
        });
        if (input.key === 'maritimeRadio' && currentLvl === 0) {
          const captainName = accountManager.getCurrentUser() || 'A new captain';
          ui.chatManager?.sendBroadcast('[Fleet Radio]', `${captainName} has acquired a radio and joined the frequency!`);
          ui.showAccountChat?.();
        }
        save.save();
        accountManager.syncCloudSave().catch(() => {});
        ui.onUpgradePurchased?.();
        ui.showToast(upg.endgame ? `✧ ${upg.name} has awakened permanently.` : `✨ Upgraded ${upg.name} to Level ${currentLvl + 1}!`);
        return true;
      }
      if (input.kind === 'soundtrack') {
        const trackPrices = { peaceful_lagoon: 3, zen_meditation: 4, tropical_solitude: 3, ocean_waves: 3, midnight_current: 15, celestial_disco: 5 };
        const canonicalCost = Object.hasOwn(trackPrices, input.track) ? trackPrices[input.track] : (Number.isSafeInteger(input.cost) && input.cost > 0 ? input.cost : 3);
        const alreadyUnlocked = Array.isArray(save.data.unlockedSoundtracks) && save.data.unlockedSoundtracks.includes(input.track);
        const cost = alreadyUnlocked ? 0 : canonicalCost;
        if ((save.data.gems || 0) < cost) return shortfall(cost);
        save.mutateAtomically(() => {
          save.data.gems = Math.max(0, (save.data.gems || 0) - cost);
          save.data.unlockedSoundtracks ||= ['harbor_breeze', 'rainy_lighthouse', 'deep_blue'];
          if (!save.data.unlockedSoundtracks.includes(input.track)) {
            save.data.unlockedSoundtracks.push(input.track);
          }
        });
        save.save();
        accountManager.syncCloudSave().catch(() => {});
        ui.showToast('Soundtrack unlocked!');
        return true;
      }
    }
    save.save();
    await accountManager.syncCloudSave();
    const session = accountManager.cloudSession;
    if (!session || session.busy || session.snapshot !== localStorage.getItem(save.getActiveStorageKey())) throw new Error('Sign in and sync your captain before purchasing.');
    session.busy = true;
    try {
      // Retain the ID after uncertain responses: retrying cannot debit twice.
      const key = `${save.getActiveStorageKey()}_pending_purchase`;
      const signature = JSON.stringify(input);
      const previous = JSON.parse(localStorage.getItem(key) || 'null');
      const pending = previous || { signature, input, requestId: crypto.randomUUID() };
      localStorage.setItem(key, JSON.stringify(pending));
      const result = await buyPremium({ ...pending.input, requestId: pending.requestId, revision: session.revision });
      acceptServerSave(save, session, result);
      if (save.gemShop) save.gemShop.balance = result.gems;
      localStorage.removeItem(key);
      ui.onUpgradePurchased?.();
      ui.showToast(previous && previous.signature !== signature ? 'Previous purchase recovered. Select your next purchase again.' : 'Purchase delivered.');
      return true;
    } finally { session.busy = false; }
  } catch (error) {
    if (['functions/failed-precondition', 'functions/invalid-argument', 'functions/resource-exhausted', 'functions/aborted'].includes(error.code)) localStorage.removeItem(`${save.getActiveStorageKey()}_pending_purchase`);
    if(error.details?.reason === 'insufficient-gems') return save.gemShop?.insufficient(error.details.cost, error.details.balance) ?? false;
    ui.showToast(error.message); return false;
  } finally { ui.premiumBusy = false; }
}
