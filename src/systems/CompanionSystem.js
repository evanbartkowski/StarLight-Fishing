import { advanceCompanion, publicCompanion } from '../../functions/shared/CompanionModel.js';
import { companionBonuses, companionVariant } from '../../functions/shared/CompanionCatalog.js';
import { accountManager } from './AccountManager.js';

export class CompanionSystem {
  constructor(save, { accounts = accountManager, preview = false, storage = globalThis.localStorage, loadBackend = () => import('./CompanionFirebase.js') } = {}) {
    this.save = save; this.accounts = accounts; this.previewEnabled = preview; this.storage = storage; this.loadBackend = loadBackend;
    this.state = null; this.error = ''; this.nextSync = 0; this.verified = false;
    this.ensureIdentity();
  }
  get preview() { return this.previewEnabled && this.accounts.isGuest(); }
  ensureIdentity() {
    const key = this.save.getActiveStorageKey();
    if (key !== this.key) { this.key = key; this.generation = (this.generation || 0) + 1; this.state = null; this.verified = false; this.pending = null; this.nextSync = 0; this.error = ''; }
    return key;
  }
  get phase() { this.ensureIdentity(); return this.state?.phase || (this.save.data.level >= 25 ? 'box' : 'locked'); }
  getBonus(stat) {
    this.ensureIdentity();
    return this.verified && this.state?.phase === 'bonded' ? (companionBonuses(this.state.variantId)[stat] || 0) : 0;
  }
  async act(action, values = {}) {
    const key = this.ensureIdentity();
    const generation = this.generation;
    if (this.pending) {
      try { await this.pending; } catch {}
      if (this.ensureIdentity() !== key || this.generation !== generation) return null;
      return this.act(action, values);
    }
    const operation = (async () => {
      let state;
      if (this.preview) {
        const previewKey = `${key}_mystery_companion_preview_v1`;
        const raw = this.storage.getItem(previewKey);
        const previous = raw ? JSON.parse(raw) : null;
        const random = () => globalThis.crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
        const record = advanceCompanion(previous, this.save.data.level, action, random, values);
        this.storage.setItem(previewKey, JSON.stringify(record));
        state = publicCompanion(record);
      } else {
        if (this.accounts.isGuest()) throw new Error('Sign in to a captain account to securely save your lifelong companion.');
        this.save.save();
        await this.accounts.syncCloudSave();
        state = await (await this.loadBackend()).invoke({ action, ...values });
      }
      if (this.ensureIdentity() !== key || this.generation !== generation) return null;
      if (!state || !['locked', 'box', 'egg', 'bonded'].includes(state.phase) || (state.phase === 'bonded' && !companionVariant(state.variantId))) throw new Error('Your companion could not be verified. Reconnect and try again.');
      this.state = state; this.verified = true; this.error = '';
      const awaitingMilestoneSync = (state.phase === 'locked' && this.save.data.level >= 25) || (state.phase === 'egg' && this.save.data.level >= 35);
      this.nextSync = Date.now() + (awaitingMilestoneSync ? 2500 : 60000);
      this.onChange?.(state);
      return state;
    })();
    this.pending = operation;
    try { return await operation; }
    catch (error) { if (this.ensureIdentity() === key && this.generation === generation) { this.error = error.message || 'Reconnect to sync your companion.'; this.nextSync = Date.now() + 15000; } throw error; }
    finally { if (this.pending === operation) this.pending = null; }
  }
  async refresh(force = false) {
    this.ensureIdentity();
    if (!force && Date.now() < this.nextSync) return this.state;
    try {
      if (this.pending) return await (force ? this.act('status') : this.pending);
      return await this.act('status');
    } catch { return null; }
  }
}
