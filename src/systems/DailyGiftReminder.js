// Session-only attention cue. Rewards and eligibility remain server-authoritative.
export class DailyGiftActivity {
  elapsed = 0;
  account = null;
  advance(seconds, active, account) {
    if (account !== this.account) { this.account = account; this.elapsed = 0; }
    if (active && Number.isFinite(seconds) && seconds > 0) this.elapsed = Math.min(300, this.elapsed + Math.min(1, seconds));
  }
  glowing(available) { return this.elapsed >= 300 && available === true; }
}
