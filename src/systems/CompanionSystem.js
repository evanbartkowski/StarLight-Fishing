import { advanceCompanion, publicCompanion } from '../../functions/shared/CompanionModel.js';
import { companionBonuses, companionVariant } from '../../functions/shared/CompanionCatalog.js';
import { settleDiscovery } from '../../functions/shared/CompanionLife.js';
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
  get phase() { this.ensureIdentity(); return this.state?.phase || (this.accounts.isGuest() && this.save.data.level >= 25 ? 'box' : 'locked'); }
  getBonus(stat) {
    this.ensureIdentity();
    return this.verified && this.state?.phase === 'bonded' ? (companionBonuses(this.state.variantId, this.state.growthStage)[stat] || 0) : 0;
  }
  get pendingGift() { return this.storage.getItem(`${this.ensureIdentity()}_pending_companion_discovery`); }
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
        const record = advanceCompanion(previous, this.save.data.level, action, random, values, { now:Date.now(), seaId:this.save.data.currentSea || 1 });
        if (action === 'collect' && previous?.discovery?.id === values.giftId) {
          this.save.data = settleDiscovery(this.save.data, record.lastDiscovery, companionBonuses(record.outcome, record.growthStage).xp || 0);
          this.save.save();
        }
        this.storage.setItem(previewKey, JSON.stringify(record));
        state = publicCompanion(record);
        if (action === 'collect') state.collectedReward = record.lastDiscovery;
      } else {
        if (this.accounts.isGuest()) throw new Error('Sign in to a captain account to securely save your lifelong companion.');
        const outboxKey = `${key}_pending_companion_discovery`;
        const recovery = action === 'collect' && this.storage.getItem(outboxKey);
        if (!recovery) {
          const existingRaw = this.storage.getItem(key);
          const sess = this.accounts.cloudSession;
          const alreadySynced = Boolean(sess && !sess.busy && existingRaw && sess.snapshot === existingRaw && JSON.stringify(this.save.data) === existingRaw);
          if (!alreadySynced) {
            if (!existingRaw || JSON.stringify(this.save.data) !== existingRaw) this.save.save();
            await this.accounts.syncCloudSave();
          }
        }
        if (this.ensureIdentity() !== key || this.generation !== generation) return null;
        if (action === 'collect') {
          const session = this.accounts.cloudSession, raw = this.storage.getItem(key);
          if (!session || session.busy || session.snapshot !== raw) throw new Error('Sync your captain account before collecting this treasure.');
          const pending = recovery ? JSON.parse(recovery) : { giftId:values.giftId, revision:session.revision, snapshot:raw };
          if (recovery && raw !== pending.snapshot && session.revision <= pending.revision) throw new Error('Sign in again to recover your saved treasure. Your recent local progress is kept.');
          this.storage.setItem(outboxKey, JSON.stringify(pending));
          session.busy = true;
          try {
            state = await (await this.loadBackend()).invoke({ action, giftId:pending.giftId, revision:session.revision });
            if (this.ensureIdentity() !== key || this.generation !== generation || this.accounts.cloudSession !== session) return null;
            if (!state?.settlement?.snapshot || !Number.isSafeInteger(state.settlement.revision)) throw new Error('Reconnect to recover your saved treasure.');
            const result = state.settlement;
            this.save.data = JSON.parse(result.snapshot); session.revision = result.revision; session.snapshot = result.snapshot;
            this.storage.setItem(`${key}_cloud_revision`, String(result.revision));
            this.storage.removeItem(outboxKey); state.collectedReward = result.reward; delete state.settlement;
            this._justSettledLevel = this.save.data.level;
          } finally { session.busy = false; }
        } else state = await (await this.loadBackend()).invoke({ action, ...values });
      }
      if (this.ensureIdentity() !== key || this.generation !== generation) return null;
      if (!state || !['locked', 'box', 'egg', 'bonded'].includes(state.phase) || (state.phase === 'bonded' && !companionVariant(state.variantId))) throw new Error('Your companion could not be verified. Reconnect and try again.');
      this.state = state; this.verified = true; this.error = '';
      const prevAch = (this.save.data.unlockedAchievements || []).length;
      if (typeof this.save.checkAchievements === 'function') {
        this.save._batchSave = true;
        try { this.save.checkAchievements(); } finally { this.save._batchSave = false; }
      }
      if (action !== 'collect' || (this.save.data.unlockedAchievements || []).length !== prevAch || this.preview) {
        this.save.save();
      } else if (this.accounts.cloudSession?.snapshot) {
        try { this.storage.setItem(key, this.accounts.cloudSession.snapshot); this.save.onProgressionChange?.(); } catch {}
      }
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
