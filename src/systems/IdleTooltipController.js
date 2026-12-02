import { IDLE_TOOLTIP_ROTATE_SECONDS, createIdleTooltipDeck } from '../data/IdleTooltips.js';

export class IdleTooltipController {
  constructor({ rotateSeconds = IDLE_TOOLTIP_ROTATE_SECONDS, rng = Math.random, onUpdate = null } = {}) {
    this.rotateSeconds = rotateSeconds;
    this.rng = rng;
    this.onUpdate = onUpdate;
    this.active = false;
    this.elapsed = 0;
    this.currentTip = null;
    this.deck = [];
  }

  _drawNextTip() {
    if (!this.deck.length) {
      this.deck = createIdleTooltipDeck(this.rng, this.currentTip?.text || null);
    }
    this.currentTip = this.deck.shift() || null;
    return this.currentTip;
  }

  update(deltaSec, idleReady) {
    if (!idleReady) {
      if (this.active || this.currentTip) {
        this.hide();
      }
      return false;
    }

    if (!this.active) {
      this.active = true;
      this.elapsed = 0;
      this._drawNextTip();
      this.onUpdate?.({ visible: true, tip: this.currentTip });
      return true;
    }

    if (Number.isFinite(deltaSec) && deltaSec > 0) {
      this.elapsed += deltaSec;
      if (this.elapsed >= this.rotateSeconds) {
        this.elapsed %= this.rotateSeconds;
        this._drawNextTip();
        this.onUpdate?.({ visible: true, tip: this.currentTip });
      }
    }
    return true;
  }

  hide() {
    if (!this.active && !this.currentTip) return;
    this.active = false;
    this.elapsed = 0;
    this.currentTip = null;
    this.onUpdate?.({ visible: false, tip: null });
  }
}
