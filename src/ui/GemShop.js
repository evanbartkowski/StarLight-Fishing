import { accountManager } from '../systems/AccountManager.js';
import { ITCH_BUILD, OFFICIAL_SITE } from '../platform/itchHost.js';
import { PET_SKINS } from '../data/PetSkins.js';
import {merchantPrice,merchantOwnershipToken,merchantOwned} from '../data/MerchantPrices.js';

export const GEM_BUNDLES = [
  { id: 'pocket', gems: 10, name: 'Pocket of Gems' },
  { id: 'chest', gems: 35, name: 'Gem Chest' },
  { id: 'vault', gems: 100, name: 'Captain’s Gem Vault' },
];

export class GemShop {
  constructor(save, ui) {
    this.save = save;
    this.ui = ui;
    this.balance = 0;
    this.ready = false;
    this.busy = false;
    this.backend = import('../systems/GemWalletFirebase.js');
    this.backend.then(backend => {
      this.stop = backend.watchWallet(wallet => this.receive(wallet), () => { this.ready = false; });
    }).catch(() => { this.ready = false; });
  }

  matchesUser(uid = this.uid) {
    const user = accountManager.accounts[accountManager.normalizeUsername(accountManager.getCurrentUser())];
    return !!uid && user?.cloudUid === uid && this.save.getActiveStorageKey() === accountManager.getActiveSaveKey();
  }

  receive(wallet) {
    this.uid = wallet?.uid;
    this.balance = Number.isSafeInteger(wallet?.gems) ? Math.max(0, wallet.gems) : 0;
    this.ready = !!wallet?.ready;
    this.cosmetics = Array.isArray(wallet?.cosmetics) ? wallet.cosmetics : [];
    this.appliedTo = null;
    this.syncOwnership();
  }

  syncOwnership() {
    if (this.matchesUser() && this.appliedTo !== this.save.data) {
      this.mergeOwnership(this.cosmetics || []);
      this.appliedTo = this.save.data;
    }
  }

  getBalance() { this.syncOwnership(); return this.matchesUser() ? this.balance : 0; }

  mergeOwnership(cosmetics) {
    for (const token of cosmetics) {
      if (typeof token !== 'string') continue;
      const [kind, key, value] = token.split(':');
      if (kind === 'angler') {
        const id = `${key}:${value}`;
        if (!this.save.data.ownedAppearance.includes(id)) this.save.data.ownedAppearance.push(id);
      } else if (kind === 'aquarium') {
        const target = (this.save.data.aquarium.ownedStyles ||= []);
        const id = `${key}:${value}`;
        if (!target.includes(id)) target.push(id);
      } else if (kind === 'boatTrinket') {
        const trinketId = key;
        const target = (this.save.data.ownedBoatTrinkets ||= ['none']);
        if (!target.includes(trinketId)) target.push(trinketId);
      } else if (kind === 'boatSkin') {
        const skinId = key;
        const target = (this.save.data.ownedBoatSkins ||= ['default']);
        if (!target.includes(skinId)) target.push(skinId);
      } else if (kind === 'petSkin' && Object.hasOwn(PET_SKINS, key) && Object.hasOwn(PET_SKINS[key], value)) {
        const target = ((this.save.data.ownedPetSkins ||= {})[key] ||= ['default']);
        if (!target.includes(value)) target.push(value);
      } else if(kind==='rodSkin'){
        const target=(this.save.data.ownedRodSkins||=['classic']);
        if(!target.includes(key))target.push(key);
      }
    }
  }

  async purchase(kind, values, apply) {
    if (this.busy) return false;
    let items = [];
    if (kind === 'petSkin') {
      const { petId, skinId } = values;
      if (!Object.hasOwn(PET_SKINS, petId) || !Object.hasOwn(PET_SKINS[petId], skinId) || !this.save.hasPet(petId)) return false;
      if (!this.save.hasPetSkin(petId, skinId)) items.push({ id: `petSkin:${petId}:${skinId}`, cost: PET_SKINS[petId][skinId].cost });
    } else if(kind==='merchant'){
      const quote=merchantPrice(values.type,values.id);
      if(!quote||quote.currency!=='gems')return false;
      if(!merchantOwned(this.save,values.type,values.id))items.push({id:merchantOwnershipToken(values.type,values.id),cost:quote.price});
    } else if (kind === 'boatTrinket') {
      const cost = this.save.getBoatTrinketCost(values) || 0;
      if (cost > 0) items.push({ id: `boatTrinket:${values}`, cost });
    } else if (kind === 'boatSkin') {
      const cost = this.save.getBoatSkinCost(values) || 0;
      if (cost > 0) items.push({ id: `boatSkin:${values}`, cost });
    } else {
      items = Object.entries(values).map(([key, value]) => ({
        id: `${kind}:${key}:${value}`,
        cost: kind === 'angler' ? this.save.getAppearanceCost({ ...this.save.data.appearance, [key]: value }) : this.save.getAquariumStyleCost(key, value),
      })).filter(item => item.cost > 0);
    }
    const cost = items.reduce((sum, item) => sum + item.cost, 0);
    if (this.save.data.gems >= cost) return apply();
    if (!this.ready || !this.matchesUser()) { this.ui.showToast('Connect your captain account to use purchased gems.'); return false; }
    this.busy = true;
    const uid = this.uid;
    try {
      const result = await (await this.backend).spendWallet(uid, items, this.save.data.gems);
      if (!this.matchesUser(uid)) return false;
      this.balance = result.gems;
      this.save.data.gems = Math.max(0, (this.save.data.gems || 0) - result.earnedSpent);
      this.mergeOwnership(result.cosmetics);
      const applied = apply();
      this.save.save();
      accountManager.syncCloudSave().catch(() => {});
      return applied;
    } catch (error) { this.ui.showToast(error.message || 'Unable to purchase this style.'); return false; }
    finally { this.busy = false; }
  }

  open() {
    this.ui.activeModal = 'gem-shop';
    const signedIn = this.matchesUser() && !ITCH_BUILD;
    const purchaseNote = ITCH_BUILD
      ? `<p>Gem purchases open on <a href="${OFFICIAL_SITE}" target="_blank" rel="noopener noreferrer">starlightfishing.com</a>. Guest styles you already own still work here.</p>`
      : '';
    this.ui.openModal('Gem Store', `<div class="gem-store"><p>Gems unlock permanent angler and aquarium styles. Owned styles are free to reuse.</p>${purchaseNote}<p>Balance: 💎 ${this.save.getGemBalance()}</p><div class="gem-package-grid">${GEM_BUNDLES.map(bundle => `<article><h3>${bundle.name}</h3><strong>💎 ${bundle.gems}</strong><p>One-time purchase. Final price shown in Stripe Checkout.</p><button class="btn btn-primary" data-gem-package="${bundle.id}" ${signedIn ? '' : 'disabled'}>Continue to Checkout</button></article>`).join('')}</div><p id="gem-store-status" role="status">${ITCH_BUILD ? 'Checkout stays on the official site. Your gem balance has not changed.' : signedIn ? 'Purchases are credited after payment is confirmed.' : 'Sign in to a captain account to purchase gems.'}</p></div>`);
    document.querySelectorAll('[data-gem-package]').forEach(button => button.addEventListener('click', async () => {
      if (this.checkoutBusy) return;
      if (ITCH_BUILD) {
        const note = document.getElementById('gem-store-status');
        if (note) note.innerHTML = `Purchases open on <a href="${OFFICIAL_SITE}" target="_blank" rel="noopener noreferrer">starlightfishing.com</a>. Your gem balance has not changed.`;
        return;
      }
      this.checkoutBusy = true;
      document.querySelectorAll('[data-gem-package]').forEach(item => { item.disabled = true; });
      const status = document.getElementById('gem-store-status');
      status.textContent = 'Opening secure checkout…';
      try {
        await accountManager.syncCloudSave();
        const url = await (await this.backend).startCheckout(button.dataset.gemPackage, this.uid);
        window.location.assign(url);
      } catch (error) {
        status.textContent = error.code === 'functions/failed-precondition' || error.code === 'functions/not-found' ? 'Gem checkout is not configured yet.' : 'Checkout is unavailable. Your gem balance has not changed.';
        document.querySelectorAll('[data-gem-package]').forEach(item => { item.disabled = false; });
        this.checkoutBusy = false;
      }
    }));
  }
}
