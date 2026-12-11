import { accountManager } from './AccountManager.js';
import { ITCH_BUILD, OFFICIAL_SITE } from '../platform/itchHost.js';

export class ChatManager {
  constructor(saveSystem) {
    this.saveSystem = saveSystem;
    this.messages = [];
    this.seen = new Set();
    this.onMessageReceived = null;
    this.loadBackend = () => import('./FleetFirebase.js');
    this.retryAt = 0;
    this._sendTimestamps = [];
    this.developerCommandsEnabled = import.meta.env?.DEV === true;
  }

  async connect() {
    if (ITCH_BUILD) return;
    this.pruneMessages();
    if (!this.saveSystem.isChatUnlocked() || this.unsubscribe || this.connecting || Date.now() < this.retryAt) return;
    this.connecting = true;
    try {
      this.unsubscribe = await (await this.loadBackend()).subscribe(message => this.receiveExternalMessage(message), (error) => {
        this.lastError = error.code || error.message;
        this.unsubscribe?.();
        this.unsubscribe = null;
        this.retryAt = Date.now() + 10000;
      }, messages => this.replaceMessages(messages));
    } catch { this.retryAt = Date.now() + 10000; }
    finally { this.connecting = false; }
  }

  async sendMessage(text) {
    if (typeof text === 'string') {
      const clean = text.trim().toLowerCase();
      if (/^\/realm[1-7]$/.test(clean)) {
        const realmId=Number(clean.slice(6));
        const success=!!this.onRealmPreview?.(realmId);
        return {secret:true,command:'realm-preview',success,message:success?`Previewing realm ${realmId}. No progression or rewards will change.`:'A cinematic cannot start during the current scene.'};
      }
      if (clean === '/intro') {
        const success = !!this.onIntroCommand?.();
        return { secret: true, command: 'intro', success, message: success
          ? 'Replaying the introduction.'
          : 'The introduction cannot replay right now. Try again after the current scene.' };
      }
      if (!this.developerCommandsEnabled && /^\/(?:lvl(?:25|35|45|55|65)|lv30|gems1000|gold1|cave)$/.test(clean)) {
        return {secret:true,success:false,message:'Progression commands are available only in a local development build.'};
      }
      if (/^\/lvl(25|35|45|55|65)$/.test(clean)) {
        const level = Number(clean.slice(4));
        const save = this.saveSystem;
        save.data.level = level;
        save.data.xp = 0;
        if (level >= 36) save.data.pets.shark = true;
        save.save();
        save.onLevelUp?.(level);
        save.companion?.refresh(true);
        return { secret: true, command: clean.slice(1), success: true,
          message: `Angler Level ${level}. ${level === 25 ? 'Look for the sealed box on the surface.' : level === 35 ? 'Your mystery egg is ready to hatch.' : 'Your companion evolution is ready to sync.'} Your permanent companion cannot be rerolled.` };
      }
      if (clean === '/cave') {
        const success = !!this.onCaveCommand?.();
        return { secret: true, command: 'cave', success, message: success
          ? 'A cavern is ready in this map. Cast normally and keep descending through it.'
          : 'Could not open a cavern in this map right now.' };
      }
      if (clean === '/lv30') {
        const save = this.saveSystem;
        save.mutateAtomically(() => {
          if (save.data.level < 30) {
            save.data.level = 30;
            save.data.xp = 0;
            save.onLevelUp?.(30);
          }
          save.addCoins(1000000);
        });
        return { secret: true, command: 'lv30', success: true, amount: 1000000,
          message: `Angler Level ${save.data.level} · +$1,000,000 Gold added!` };
      }
      if (clean === '/gems1000') {
        this.saveSystem.addGems(1000);
        return { secret: true, command: 'gems1000', amount: 1000 };
      }
      if (clean === '/gold1') {
        this.saveSystem.addCoins(1000000);
        return { secret: true, command: 'gold1', amount: 1000000 };
      }
      // Unknown commands stay local instead of becoming Fleet Radio messages.
      if (clean.startsWith('/')) return { secret: true, success: false, message: 'Unknown command.' };
    }
    if (ITCH_BUILD) return { success: false, message: `Fleet Radio stays on ${OFFICIAL_SITE}` };
    if (!this.saveSystem.isChatUnlocked() || typeof text !== 'string' || !text.trim() || this.sending) return false;
    const now = Date.now();
    this._sendTimestamps = (this._sendTimestamps || []).filter(ts => now - ts < 10000);
    if (this._sendTimestamps.length >= 5) {
      this.lastError = 'rate-limited';
      return false;
    }
    this._sendTimestamps.push(now);
    // Strip control / zero-width spoofing characters
    const sanitized = text.replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E]/g, '').trim().slice(0, 180);
    if (!sanitized) return false;
    this.sending = true;
    try {
      await this.connect();
      const senderName = String(accountManager.getCurrentUser() || 'Guest Mariner')
        .replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E]/g, '').slice(0, 40) || 'Guest Mariner';
      await (await this.loadBackend()).send(sanitized, senderName);
      return true;
    } catch (error) { this.lastError = error.code || error.message; return false; }
    finally { this.sending = false; }
  }

  async sendBroadcast(sender, text) {
    if (ITCH_BUILD) return false;
    if (typeof text !== 'string' || !text.trim() || this.sending) return false;
    this.sending = true;
    try {
      await this.connect();
      await (await this.loadBackend()).send(text.trim().slice(0, 180), String(sender || '[Global]').slice(0, 40));
      return true;
    } catch (error) { this.lastError = error.code || error.message; return false; }
    finally { this.sending = false; }
  }

  replaceMessages(messages) {
    this.messages = [];
    this.seen.clear();
    messages.forEach(message => this.receiveExternalMessage(message));
    this.onMessagesChanged?.(this.messages);
  }

  pruneMessages(now = Date.now()) {
    if (this._lastPrune && now - this._lastPrune < 5000) return;
    this._lastPrune = now;
    const kept = this.messages.filter(message => message.createdAt > now - 86400000).slice(-30);
    if (kept.length !== this.messages.length) {
      this.messages = kept;
      this.onMessagesChanged?.(kept);
    }
  }

  receiveExternalMessage(payload) {
    if (!this.saveSystem.isChatUnlocked() || !['player', 'event'].includes(payload?.kind) || !payload.id ||
        typeof payload.text !== 'string' || !payload.text.trim() || this.seen.has(payload.id)) return;
    const createdAt = payload.createdAt?.toMillis?.() ?? payload.createdAt ?? Date.now();
    if (createdAt <= Date.now() - 86400000) return;
    this.seen.add(payload.id);
    if (this.seen.size > 500) this.seen.delete(this.seen.values().next().value);
    const message = { kind:payload.kind, senderId: payload.senderId, createdAt, id: payload.id, sender: String(payload.sender || 'Guest Mariner').slice(0, 40), text: payload.text.slice(0, 180), isSelf: !!payload.isSelf };
    this.messages.push(message);
    if (this.messages.length > 30) this.messages.shift();
    this.onMessageReceived?.(message);
    this.onMessagesChanged?.(this.messages);
  }
}
