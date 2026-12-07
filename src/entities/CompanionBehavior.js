const specials = { bunny:'butterflies', otter:'pearls', wisp:'lanterns', moth:'butterflies', fox:'foxfire', griffin:'feathers', fairy:'stars', dragon:'fire', kirin:'flowers', phoenix:'dawn' };
// Only visible surface time advances the cosmetic clock. No timers or allocations
// per particle; all flourishes render analytically from one short-lived action.
export class CompanionBehavior {
  constructor(species, random = Math.random) { this.species = species; this.random = random; this.wait = 45 + random() * 50; this.action = null; this.cooldown = 0; }
  update(dt, active) {
    if (!active) return;
    dt = Math.max(0, Math.min(1, dt)); this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.action) { this.action.time += dt; if (this.action.time >= this.action.duration) this.action = null; return; }
    this.wait -= dt;
    if (this.wait <= 0) { this.action = { kind:specials[this.species] || 'stars', time:0, duration:5 }; this.wait = 45 + this.random() * 50; }
  }
  interact() {
    if (this.cooldown > 0) return false;
    this.action = { kind:'affection', time:0, duration:3.2 }; this.cooldown = 4; return true;
  }
}
