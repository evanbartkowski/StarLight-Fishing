import { generateMerchantStock } from './TravelingMerchant.js';
const TAU = Math.PI * 2;
export const SKY_HABITATS = { meteor: 6, comet: 6, pegasus: 5, phoenix: 5, dragon: 5, ufo: 3 };
const UFO_THEME = { name: 'Starfarer Exchange', merchantTitle: 'Milo, Interstellar Curator', quote: 'A little stardust, a little sea salt. Shall we trade?', hull: '#233451', trim: '#c6d5f4', accent: '#9fe4d2', glow: '#b6c8ed' };

/** Bounded background visitors, driven by the existing world clock. No extra RAFs. */
export class SkyEncounters {
  constructor(rng = Math.random) {
    this.rng = rng; this.time = 0; this.seaId = 1; this.flyer = null; this.trader = null;
    this.cooldowns = { 3: this.delay(3), 5: this.delay(5), 6: this.delay(6) };
    this.onArrival = null;
  }
  delay(sea) { return sea === 6 ? 100 + this.rng() * 200 : sea === 5 ? 260 + this.rng() * 420 : 360 + this.rng() * 600; }
  spawn(kind, seaId, save = null) {
    if (SKY_HABITATS[kind] !== seaId) return null;
    if (kind === 'ufo') {
      if (this.trader?.active) return null;
      this.trader = { kind, active: true, seaId, timer: 180, maxTimer: 180, stock: generateMerchantStock(3, save, this.rng), theme: UFO_THEME };
      this.onArrival?.(this.trader); return this.trader;
    }
    if (this.flyer) return null;
    this.flyer = { kind, seaId, age: 0, duration: ['meteor', 'comet'].includes(kind) ? 2.4 : 26, direction: this.rng() < .5 ? 1 : -1, height: .32 + this.rng() * .23 };
    return this.flyer;
  }
  update(dt, seaId, atSurface, save = null) {
    const seconds = Math.max(0, Math.min(1, dt / 1000)); this.time += seconds;
    this.seaId = seaId;
    if (this.flyer?.seaId !== seaId) this.flyer = null;
    if (this.trader?.active) {
      this.trader.timer = Math.max(0, this.trader.timer - seconds);
      if(this.trader.seaId !== seaId || this.trader.timer <= 0) this.trader.active = false;
    }
    if(this.flyer) { this.flyer.age += seconds; if(this.flyer.age >= this.flyer.duration) this.flyer = null; }
    if (!(seaId in this.cooldowns) || this.trader?.active || this.flyer) return;
    this.cooldowns[seaId] = Math.max(0, this.cooldowns[seaId] - seconds);
    if(this.cooldowns[seaId] > 0 || !atSurface) return;
    const kind = seaId === 3 ? 'ufo' : seaId === 5 ? ['pegasus', 'phoenix', 'dragon'][Math.min(2, Math.floor(this.rng() * 3))] : (this.rng() < .35 ? 'comet' : 'meteor');
    this.spawn(kind, seaId, save); this.cooldowns[seaId] = this.delay(seaId);
  }
  traderPosition(width, surfaceY) {
    return { x: Math.max(55, Math.min(width - 55, width * .76)), y: Math.max(108, surfaceY - 82) + Math.sin(this.time * .65) * 4 };
  }
  hitTestUfo(x, worldY, width, surfaceY) {
    if(!this.trader?.active || this.trader.seaId !== this.seaId)return null;
    const p=this.traderPosition(width,surfaceY);
    return Math.abs(x-p.x)<=38 && worldY>=p.y-25 && worldY<=p.y+42 ? this.trader : null;
  }
  render(c, width, surfaceY, cameraY = 0) {
    if(cameraY > surfaceY + 50)return;
    c.save();c.translate(0,-cameraY);
    if(this.flyer?.seaId === this.seaId) this.renderFlyer(c,width,surfaceY);
    if(this.trader?.active && this.trader.seaId === this.seaId){
      const p=this.traderPosition(width,surfaceY);c.save();c.translate(p.x,p.y);
      c.fillStyle='#acdacf22';c.beginPath();c.ellipse(0,17,27,7,0,0,TAU);c.fill();
      c.fillStyle='#91b8cb';c.strokeStyle='#d1f0e9';c.lineWidth=1;
      c.beginPath();c.ellipse(0,-5,13,13,0,Math.PI,TAU);c.fill();c.stroke();
      c.fillStyle='#b9dcc2';c.beginPath();c.ellipse(0,-8,6,7,0,0,TAU);c.fill();
      c.fillStyle='#294b55';for(const x of [-2.8,2.8]){c.beginPath();c.ellipse(x,-9,1.5,2,-x*.1,0,TAU);c.fill();}
      c.fillStyle='#768ba8';c.beginPath();c.ellipse(0,0,30,8,0,0,TAU);c.fill();c.stroke();
      c.fillStyle='#c7d7e1';c.beginPath();c.ellipse(0,-2,27,5,0,0,TAU);c.fill();
      for(let i=0;i<5;i++){c.fillStyle=i%2?'#c0c6f2':'#a4e5d5';c.beginPath();c.arc(-20+i*10,2.5,1.6,0,TAU);c.fill();}
      c.fillStyle='#12243b';c.beginPath();c.roundRect(-25,19,50,20,8);c.fill();c.strokeStyle='#bfd4e4';c.stroke();
      c.fillStyle='#edf7ff';c.font='bold 11px sans-serif';c.textAlign='center';c.fillText('Trade',0,33);c.restore();
    }
    c.restore();
  }
  renderFlyer(c,width,surfaceY) {
    const f=this.flyer, p=f.age/f.duration, y=surfaceY*f.height;
    c.save();c.globalAlpha=Math.min(1,p*12,(1-p)*12)*.88;
    const x=f.direction>0?-60+p*(width+120):width+60-p*(width+120);
    c.translate(x,y+Math.sin(p*TAU)*5);
    if(f.kind==='meteor'||f.kind==='comet') {
      c.translate(0,p*70);c.rotate(f.direction*.32);c.strokeStyle=f.kind==='comet'?'#a5dae9':'#f6b48a';c.lineWidth=2;
      const g=c.createLinearGradient(-f.direction*85,0,0,0);g.addColorStop(0,'#c6e4f000');g.addColorStop(1,f.kind==='comet'?'#b7e8ec':'#ffd9a0');c.strokeStyle=g;
      c.beginPath();c.moveTo(-f.direction*85,-6);c.quadraticCurveTo(-f.direction*32,0,0,0);c.stroke();c.fillStyle='#fff2cf';c.beginPath();c.arc(0,0,2.3,0,TAU);c.fill();
    } else {
      c.scale(f.direction*.72,.72);const wing=Math.sin(f.age*2.7)*5;
      c.lineCap='round';c.lineJoin='round';c.lineWidth=.9;
      if(f.kind==='pegasus') {
        c.fillStyle='#e8e3f0';c.strokeStyle='#9cabc9';c.beginPath();c.ellipse(-2,0,13,6,0,0,TAU);c.fill();c.stroke();
        c.beginPath();c.moveTo(5,-2);c.quadraticCurveTo(5,-17,14,-13);c.quadraticCurveTo(21,-8,14,-6);c.lineTo(10,3);c.fill();c.stroke();
        c.fillStyle='#cbbde0';c.beginPath();c.moveTo(8,-14);c.quadraticCurveTo(0,-19,2,-3);c.fill();
        c.fillStyle='#f6f0f5';c.beginPath();c.moveTo(1,-1);c.quadraticCurveTo(-11,-24+wing,-22,-14+wing);c.lineTo(-15,-9+wing);c.lineTo(-19,-7+wing);c.lineTo(-4,3);c.closePath();c.fill();c.stroke();
        c.strokeStyle='#e3d6ed';c.lineWidth=2;for(const leg of [-8,5]){c.beginPath();c.moveTo(leg,4);c.quadraticCurveTo(leg-5,8,leg+2,11+Math.sin(f.age*2)*2);c.stroke();}
        c.beginPath();c.moveTo(-13,-1);c.quadraticCurveTo(-25,-12,-26,-1);c.stroke();c.fillStyle='#344459';c.beginPath();c.arc(14,-11,1,0,TAU);c.fill();
      } else if(f.kind==='phoenix') {
        c.strokeStyle='#f0b68d';for(let i=0;i<3;i++){c.beginPath();c.moveTo(-5,3);c.quadraticCurveTo(-16,14,-29-i*3,5+i*4+wing*.3);c.stroke();}
        c.fillStyle='#edb183';c.strokeStyle='#ffd9a4';for(const side of [-1,1]){c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(-10,side*(18+wing),-25,side*(16+wing));c.lineTo(-14,side*5);c.closePath();c.fill();c.stroke();}
        c.fillStyle='#e78982';c.beginPath();c.ellipse(1,0,10,5,-.3,0,TAU);c.fill();c.beginPath();c.arc(10,-5,4,0,TAU);c.fill();c.fillStyle='#ffdfac';c.beginPath();c.moveTo(13,-6);c.lineTo(19,-3);c.lineTo(13,-2);c.fill();c.fillStyle='#374151';c.beginPath();c.arc(11,-6,1,0,TAU);c.fill();
      } else {
        c.strokeStyle='#c0dfbc';c.lineWidth=6;c.beginPath();c.moveTo(-34,3);c.bezierCurveTo(-18,-21,-5,17,14,-2);c.stroke();c.strokeStyle='#769eaa';c.lineWidth=.7;c.stroke();
        c.strokeStyle='#e2c995';c.lineWidth=1;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-25+i*8,Math.sin(i)*5-3);c.lineTo(-27+i*8,Math.sin(i)*5-9);c.stroke();}
        c.fillStyle='#c0dfbc';c.beginPath();c.ellipse(15,-3,8,5,0,0,TAU);c.fill();c.stroke();c.strokeStyle='#e8d0a1';c.beginPath();c.moveTo(11,-7);c.lineTo(9,-14);c.lineTo(14,-11);c.moveTo(20,0);c.quadraticCurveTo(31,8,26,11);c.stroke();c.fillStyle='#425368';c.beginPath();c.arc(18,-4,1.1,0,TAU);c.fill();
        c.strokeStyle='#b1d4bd';for(const lx of [-13,4]){c.beginPath();c.moveTo(lx,3);c.lineTo(lx+1,10);c.lineTo(lx+7,8);c.stroke();}
      }
    }
    c.restore();
  }
}
