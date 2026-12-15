// Distant visitors are scenery. They never enter the resident, feeding or breeding lists.
export class AquariumMigration {
  constructor(random = Math.random) {
    this.random = random;
    this.wait = 150 + random() * 330;
    this.group = null;
  }
  update(dt, reduced) {
    if (reduced) {
      this.group = null;
      return;
    }
    if (this.group) {
      this.age += dt;
      if (this.age >= this.duration) this.group = null;
      return;
    }
    this.wait -= dt;
    if (this.wait > 0) return;
    const random = this.random;
    this.kind = ['manta', 'silver', 'jelly'][Math.floor(random() * 3)];
    this.age = 0;
    this.duration = this.kind === 'jelly' ? 27 : this.kind === 'manta' ? 23 : 17;
    this.direction = random() < .5 ? -1 : 1;
    this.depth = .27 + random() * .26;
    this.wait = 240 + random() * 480;
    this.group = Array.from({length:this.kind==='silver'?19:7}, (_, i) => ({
      trail: i ? .07 + random() * .35 : 0,
      lane: (random() - .5) * .32,
      size: .55 + random() * .46,
      phase: random() * 6.28
    }));
  }
  draw(c,w,h) {
    if (!this.group) return;
    const progress = this.age / this.duration, jelly = this.kind === 'jelly';
    const scale = Math.min(1.45, w/680, h/350);
    for (const {trail,lane,size,phase} of this.group) {
      const distance = progress * 1.88 - .23 - trail;
      const pulse = Math.sin(this.age * (jelly ? 1.65 : 1.14) + phase);
      const x = this.direction === 1 ? distance : 1-distance;
      const y = this.depth + lane + .035*pulse;
      c.save();
      c.translate((jelly ? y + .08*progress : x)*w, (jelly ? 1-distance : y)*h);
      c.scale(scale*size*this.direction,scale*size);
      c.globalAlpha *= size*.7;
      c.fillStyle = '#122c49';
      c.strokeStyle = '#a3ede7';
      c.lineWidth = 1;
      c.beginPath();
      if (jelly) {
        c.fillStyle='#a1e4fa75';
        c.moveTo(-14,0);c.bezierCurveTo(-13,-22+pulse*4,13,-22+pulse*4,14,0);
        c.quadraticCurveTo(0,4,-14,0);c.fill();c.stroke();
        c.beginPath();
        for(let i=-2;i<=2;i++){
          c.moveTo(i*5,1);
          c.bezierCurveTo(i*5+7*pulse,10,i*5-7*pulse,18,i*5+6*pulse,28-i*i*3);
        }
        c.stroke();
      } else if (this.kind==='manta') {
        const span = 26 + 9*pulse;
        c.moveTo(-10,1);c.quadraticCurveTo(-38,7*pulse,-56,5*pulse);c.stroke();
        c.beginPath();
        c.moveTo(18,0);c.quadraticCurveTo(25,-8,16,-7);
        c.bezierCurveTo(2,-12,-4,-span,-20,-span);
        c.quadraticCurveTo(-12,-16,-16,0);
        c.quadraticCurveTo(-12,16,-20,span);
        c.bezierCurveTo(-4,span,2,12,16,7);
        c.quadraticCurveTo(25,8,18,0);c.fill();c.stroke();
        c.fillStyle='#a1ecfa9a';c.beginPath();c.moveTo(-14,0);c.quadraticCurveTo(0,9,15,0);c.fill();
        c.beginPath();
        c.moveTo(-12,-span*.69);c.quadraticCurveTo(1,-4,10,-3);
        c.moveTo(-12,span*.69);c.quadraticCurveTo(1,4,10,3);c.lineWidth=.55;c.stroke();
        c.fillStyle='#c4feff';c.beginPath();c.arc(11,-2,1.4,0,6.29);c.fill();
      } else {
        c.scale(1, .9+pulse*.15);
        c.moveTo(14,0);c.quadraticCurveTo(4,-8,-9,0);
        c.lineTo(-16,-5);c.lineTo(-14,0);c.lineTo(-16,5);c.lineTo(-9,1);
        c.quadraticCurveTo(4,7,14,0);c.fill();c.stroke();
      }
      c.restore();
    }
  }
}
