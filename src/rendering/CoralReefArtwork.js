import {reefBlend} from '../../functions/shared/CoralReefModel.js';
import {reefVista,drawTerraces} from './ReefGarden.js';
import { coralReefBounds, coralReefRandom } from '../../functions/shared/CoralReefModel.js';
import { oval, shape, line, linear, eye, paint, wash } from './CreatureInk.js';

const TAU = Math.PI * 2;
const INK = '#183342';

function strokePath(c, color, width, draw) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  draw();
  c.stroke();
}

export class CoralReefArtwork {
  constructor(reef) {
    this.reef = reef;
    const rng = coralReefRandom(reef.seed ^ 0x2c9e17);
    this.pebbles = Array.from({ length: Math.min(90, Math.ceil((reef.bottomY - reef.topY) / 70)) }, () => {
      const t = rng();
      const side = rng() < 0.5 ? 'left' : 'right';
      const y = reef.topY + t * (reef.bottomY - reef.topY);
      const offset = rng() * 32;
      const bound = coralReefBounds(reef, y);
      const xFrac = (side === 'left' ? bound.left - offset * 0.45 : bound.right + offset * 0.45) / Math.max(1, reef.width);
      return { t, y, side, rx: 10 + rng() * 26, ry: 6 + rng() * 14, offset, xFrac, angle: (rng() - 0.5) * 0.5 };
    }).sort((a, b) => a.y - b.y);
    this.sortedCorals = [...(reef.corals || [])].sort((a, b) => a.y - b.y);
    this._ptsX = new Float32Array(256);
    this._ptsY = new Float32Array(256);
    this._wallGrad = null;
    this._wallWidth = -1;
  }

  render(c, cameraY, height, time = 0, quiet = false) {
    const reef = this.reef;
    const top = reef.topY - cameraY;
    const bottom = reef.bottomY - cameraY;
    if (bottom < -80 || top > height + 80) return;

    const reduced = !!globalThis.__starlightSettings?.reducedMotion;
    const t = reduced ? 0 : time;
    const visTopWorld = Math.max(reef.topY, cameraY - 24);
    const visBottomWorld = Math.min(reef.bottomY, cameraY + height + 24);
    const visTop = visTopWorld - cameraY;
    const visBottom = visBottomWorld - cameraY;
    if (visBottom <= visTop) return;

    const style = reef.style || {};
    c.save();
    c.beginPath();
    c.rect(0, top, reef.width, bottom - top);
    c.clip();

    // 1. Sunlit turquoise lagoon tint inside the reef bounds
    const waterGrad = c.createLinearGradient(0, top, 0, bottom);
    waterGrad.addColorStop(0, `${style.water || '#0891b2'}00`);
    waterGrad.addColorStop(0.12, `${style.water || '#0891b2'}98`);
    waterGrad.addColorStop(0.88, `${style.deepWater || '#0e7490'}98`);
    waterGrad.addColorStop(1, `${style.water || '#0891b2'}00`);
    const waterTop = Math.max(-10, top);
    const waterH = Math.min(height + 20, bottom) - waterTop;
    if (waterH > 0) {
      c.fillStyle = waterGrad;
      c.fillRect(0, waterTop, reef.width, waterH);
    }

    reefVista(c,reef,cameraY,height,t,quiet);
    // Diffuse sunlight at the reef mouth, fading into the deeper terraces.
    if(top>-height*.7&&top<height){
      const rx=reef.width*(.36+.07*Math.sin(t*.34));
      const glow=c.createRadialGradient(rx,top+190,0,rx,top+190,Math.min(490,reef.width*.56));
      glow.addColorStop(0,style.ray+'52');glow.addColorStop(1,style.ray+'00');
      c.save();c.fillStyle=glow;
      for(let y=waterTop;y<waterTop+waterH;y+=16){
       c.globalAlpha=reefBlend(reef,y+cameraY);c.fillRect(0,y,reef.width,16);
      }
      c.restore();
    }

    // 3. Anemone Updraft Currents (warm bubbling ascending columns)
    for (const cur of reef.currents || []) {
      const cy = cur.y - cameraY;
      const halfH = cur.height * 0.5;
      if (cy + halfH < -40 || cy - halfH > height + 40) continue;
      c.save();
      const colGrad = c.createLinearGradient(cur.x, cy + halfH, cur.x, cy - halfH);
      colGrad.addColorStop(0, 'rgba(94, 234, 212, 0)');
      colGrad.addColorStop(0.5, 'rgba(103, 232, 249, 0.22)');
      colGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
      c.fillStyle = colGrad;
      c.fillRect(cur.x - cur.width * 0.5, cy - halfH, cur.width, cur.height);

      for (let b = 0; b < 6; b++) {
        const cycle = ((t * 0.55 + b / 6 + cur.phase) % 1);
        const bx = cur.x + Math.sin(t * 2 + b * 1.9) * (cur.width * 0.28);
        const by = cy + halfH - cycle * cur.height;
        c.globalAlpha=Math.sin(Math.PI*cycle)**2;
        const br = 2.0 + (b % 3) * 0.85;
        c.fillStyle = 'rgba(240, 253, 250, 0.68)';
        c.beginPath();
        c.arc(bx, by, br, 0, TAU);
        c.fill();
      }
      c.restore();
    }

    // 4. Limestone Coral Terraces along Left & Right Borders (cached gradient & reusable vertex buffers)
    if (!this._wallGrad || this._wallWidth !== reef.width) {
      const wallGrad = c.createLinearGradient(0, 0, reef.width, 0);
      wallGrad.addColorStop(0, style.rock || '#1e4e5f');
      wallGrad.addColorStop(0.5, style.edge || '#388e9c');
      wallGrad.addColorStop(1, style.rock || '#1e4e5f');
      this._wallGrad = wallGrad;
      this._wallWidth = reef.width;
    }
    const wallGrad = this._wallGrad;

    for (const side of ['left', 'right']) {
      let nPts = 0;
      for (let y = visTopWorld; y <= visBottomWorld + 1 && nPts < 254; y += 18) {
        const q = Math.min(visBottomWorld, y);
        this._ptsX[nPts] = coralReefBounds(reef, q)[side];
        this._ptsY[nPts] = q - cameraY;
        nPts++;
      }
      c.fillStyle = wallGrad;
      c.beginPath();
      c.moveTo(side === 'left' ? -1 : reef.width + 1, visTop);
      for (let i = 0; i < nPts; i++) c.lineTo(this._ptsX[i], this._ptsY[i]);
      c.lineTo(reef.width * (side === 'left' ? 0 : 1), visBottom);
      c.lineTo(side === 'left' ? -1 : reef.width + 1, visBottom);
      c.closePath();
      c.fill();

      // Sunlit limestone rim highlight
      c.globalAlpha = 0.42;
      strokePath(c, style.sand || '#fde68a', 2.0, () => {
        if (nPts > 0) c.moveTo(this._ptsX[0], this._ptsY[0]);
        for (let i = 1; i < nPts; i++) c.lineTo(this._ptsX[i], this._ptsY[i]);
      });
      c.globalAlpha = 1;
    }

    // Layered Reef Terrace Boulders (Y-sorted early cull + precomputed x)
    for (const st of this.pebbles) {
      const drawY = st.y - cameraY;
      if (drawY < -40) continue;
      if (drawY > height + 40) break;
      const x = st.xFrac * reef.width;
      c.save();
      c.globalAlpha*=reefBlend(reef,st.y);
      c.translate(x, drawY);
      c.rotate(st.angle);
      oval(c, 0, 0, st.rx, st.ry, st.side === 'left' ? '#164151' : '#1b4958');
      c.restore();
    }

    drawTerraces(c,reef,cameraY,height,t);
    // 5. Lush Wall-Anchored Corals, Gorgonian Fans & Swaying Anemones
    for (const cr of this.sortedCorals) {
      const drawY = cr.y - cameraY;
      if (drawY < -75) continue;
      if (drawY > height + 75) break;
      const sway = Math.sin(t * 1.4 + cr.phase) * 3.5;
      c.save();
      c.globalAlpha*=reefBlend(reef,cr.y);
      c.translate(cr.x, drawY);
      if (cr.side === 'right') c.scale(-1, 1);

      if (cr.kind === 'staghorn') {
        strokePath(c, cr.color, 4.2, () => {
          c.moveTo(-4, 4); c.quadraticCurveTo(cr.size * 0.5, -2, cr.size, -8 + sway * 0.5);
          c.moveTo(cr.size * 0.4, 0); c.quadraticCurveTo(cr.size * 0.65, 8, cr.size * 0.9, 14 + sway * 0.3);
          c.moveTo(cr.size * 0.3, -1); c.quadraticCurveTo(cr.size * 0.45, -14, cr.size * 0.72, -18 + sway * 0.6);
        });
        oval(c, cr.size, -8 + sway * 0.5, 2.5, 2.5, '#fef08a');
        oval(c, cr.size * 0.72, -18 + sway * 0.6, 2.3, 2.3, '#fef08a');
      } else if (cr.kind === 'brain') {
        oval(c, 4, 0, cr.size * 0.65, cr.size * 0.46, cr.color);
        strokePath(c, style.sand || '#fde68a', 1.2, () => {
          c.moveTo(-2, -6); c.quadraticCurveTo(8, -2, 2, 4); c.quadraticCurveTo(10, 7, 1, 10);
        });
      } else if (cr.kind === 'anemone') {
        oval(c, 2, 4, 12, 6.5, style.coralC || '#2dd4bf');
        for (let a = -2; a <= 2; a++) {
          const tipX = 12 + Math.abs(a) * 2.5 + sway * 0.65;
          const tipY = a * 5.2 + Math.sin(t * 2 + a + cr.phase) * 2.2;
          strokePath(c, cr.color, 2.2, () => {
            c.moveTo(2, a * 2); c.quadraticCurveTo(9, a * 4, tipX, tipY);
          });
          oval(c, tipX, tipY, 2.1, 2.1, '#fef9c3');
        }
      } else if (cr.kind === 'tube_sponge') {
        for (let j = -1; j <= 1; j++) {
          const tx = 6 + Math.abs(j) * 4;
          const ty = j * 7;
          oval(c, tx, ty, 9, 4.2, cr.color);
          oval(c, tx + 6, ty, 2.2, 3.2, '#0f293a');
        }
      } else {
        // Gorgonian coral fan
        for (let b = -3; b <= 3; b++) {
          strokePath(c, cr.color, 1.5, () => {
            c.moveTo(0, 0);
            c.quadraticCurveTo(cr.size * 0.5, b * 3, cr.size * 0.9, b * 6 + sway * 0.3);
          });
        }
      }
      c.restore();
    }

    c.restore();
  }
}

export function drawCoralReefCreature(ctx, species, primary, secondary, finColor, time = 0, fish = null) {
  const rs = species?.reefShape;
  if (!rs) return false;
  const reduced = Boolean(fish?.options?.reducedMotion || globalThis.__starlightSettings?.reducedMotion);
  const t = reduced ? 0 : time;

  ctx.save();
  try {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const tailBeat = Math.sin(t * 4.2) * 3.2;

    const c=ctx;
    if(rs==='manta'){
      const skin=wash(c,0,-15,0,15,finColor,primary,'#152c46',secondary);
      line(c,p=>{p.moveTo(-6,1);p.quadraticCurveTo(-33,-3,-46,tailBeat*2);},primary,1.7);
      for(const side of [-1,1]){
        c.save();c.scale(1,side*(.78+.19*Math.sin(t*2+side*.36)));
        paint(c,'M-15 1Q-16 -8 -28 -31Q-5 -31 12 -9L22 -11Q20 0 8 4Z',skin,finColor);
        paint(c,'M-24 -29Q-3 -25 10 -8L-6 -15Z',secondary);
        for(let i=0;i<6;i++)oval(c,-15+i*4,-14+i*1.6,1,1,finColor);
        c.restore();
      }
      oval(c,2,0,15,7,primary);eye(c,12,-3,2.2,secondary);ctx.restore();return true;
    }
    if(rs==='dancer'){
      for(let i=0;i<19;i++){
        const y=Math.sin(i*.4-t*2)*3,r=Math.sin((i+1)/20*Math.PI)*9+2;
        oval(c,i*2-19,y,4,r+Math.sin(i*2+t)*2,secondary);
        oval(c,i*2-19,y,3,r*.72,i%3?primary:finColor);
        if(i%3===0)oval(c,i*2-19,y-2,1,1,'#fff5de');
      }
      paint(c,'M11 -4Q8 -17 13 -13L15 -4M15 -4L21 -10L17 -2',primary,secondary);
      eye(c,15,-1,1.6,secondary);ctx.restore();return true;
    }
    if(rs==='seadragon'){
      for(let i=0;i<=21;i++){
        const u=i/21,x=-28+u*40,y=9-21*u+Math.sin(u*7+t)*4;
        c.save();c.translate(x,y);c.rotate(.25*Math.sin(i*.6+t));
        if(i%3===1){
          paint(c,'M0 0Q-14 -5 -13 -14Q0 -13 0 0',finColor,secondary);
          paint(c,'M0 0L-10 -11',null,secondary);
        }
        oval(c,0,0,1+u*3,1+u*4,primary,secondary,.6);c.restore();
        if(i===21){
          c.save();c.translate(x,y);
          paint(c,'M-4 0L-9 -12L0 -7L5 -10L5 -4L16 1L15 4L6 3Q0 9 -4 0',primary,secondary);
          eye(c,3,-1,2.7,finColor);c.restore();
        }
      }
      ctx.restore();return true;
    }
    if (rs === 'triggerfish') {
      // Bold diamond reef triggerfish with azure & gold diagonal bands and tall trigger spine
      shape(ctx, c => {
        c.moveTo(-14, 0);
        c.lineTo(-24, -8 + tailBeat * 0.5);
        c.quadraticCurveTo(-20, 0, -24, 8 + tailBeat * 0.5);
        c.closePath();
      }, finColor, INK, 0.8);
      // Dorsal trigger spine
      shape(ctx, c => { c.moveTo(2, -12); c.lineTo(-5, -22 + tailBeat * 0.2); c.lineTo(-6, -11); c.closePath(); }, secondary, INK, 0.75);
      shape(ctx, c => {
        c.moveTo(22, 0);
        c.quadraticCurveTo(10, -15, -6, -13);
        c.lineTo(-17, 0);
        c.lineTo(-6, 13);
        c.quadraticCurveTo(10, 15, 22, 0);
        c.closePath();
      }, linear(ctx, -16, -13, 18, 13, primary, '#b45309'), INK, 0.9);
      ctx.save();
      ctx.clip();
      strokePath(ctx, secondary, 3.2, () => {
        ctx.moveTo(8, -14); ctx.lineTo(-6, 14);
        ctx.moveTo(-2, -14); ctx.lineTo(-15, 14);
      });
      oval(ctx, 10, 5, 9, 4.5, '#fef3c7');
      ctx.restore();
      eye(ctx, 13, -3.5, 2.3, '#38bdf8');
      ctx.restore();
      return true;
    }

    if (rs === 'dragonet') {
      // Mandarin Reef Dragonet: wide fluttering pectoral wings + cobalt-orange swirls
      for (const side of [-1, 1]) {
        const fWave = Math.sin(t * 3.8 + side) * 2.5;
        shape(ctx, p => {
          p.moveTo(4, side * 4);
          p.quadraticCurveTo(-2, side * (16 + fWave), -12, side * (13 + fWave));
          p.quadraticCurveTo(-7, side * 6, -4, side * 4);
          p.closePath();
        }, finColor, INK, 0.7);
      }
      shape(ctx, p => {
        p.moveTo(-13, 0); p.lineTo(-24, -6 + tailBeat * 0.4); p.quadraticCurveTo(-19, 0, -24, 6 + tailBeat * 0.4); p.closePath();
      }, secondary, INK, 0.7);
      oval(ctx, 2, 0, 16, 7.8, primary);
      strokePath(ctx, secondary, 2.2, () => {
        ctx.moveTo(-8, -3); ctx.quadraticCurveTo(0, 3, 9, -4);
        ctx.moveTo(-4, 4); ctx.quadraticCurveTo(4, -2, 11, 3);
      });
      eye(ctx, 12, -2.5, 2.2, '#fef08a');
      ctx.restore();
      return true;
    }

    if (rs === 'moray') {
      // Jewel Reef Moray: undulating cobalt-and-gold crested ribbon eel with serene face
      const pts = Array.from({ length: 16 }, (_, i) => {
        const u = i / 15;
        const amp = 1 + u * 5.2;
        return { x: 24 - u * 56, y: Math.sin(t * 2.1 - u * 5.8) * amp, r: (1 - u * 0.85) * 6.2 + 0.8 };
      });
      // Crest fin
      shape(ctx, p => {
        p.moveTo(pts[0].x - 4, pts[0].y - 5);
        for (let i = 1; i < pts.length; i++) p.lineTo(pts[i].x, pts[i].y - pts[i].r - 3.8);
        for (let i = pts.length - 1; i >= 0; i--) p.lineTo(pts[i].x, pts[i].y);
        p.closePath();
      }, finColor, INK, 0.6);
      shape(ctx, p => {
        p.moveTo(pts[0].x, pts[0].y - pts[0].r);
        for (let i = 1; i < pts.length; i++) p.lineTo(pts[i].x, pts[i].y - pts[i].r);
        for (let i = pts.length - 1; i >= 0; i--) p.lineTo(pts[i].x, pts[i].y + pts[i].r);
        p.closePath();
      }, linear(ctx, -28, -8, 22, 8, primary, secondary), INK, 0.85);
      eye(ctx, pts[0].x - 3, pts[0].y - 2.2, 1.9, '#fef08a');
      ctx.restore();
      return true;
    }

    if (rs === 'reef_nautilus') {
      // Atoll Gold Nautilus: spiral mother-of-pearl shell with rose-gold tiger ribs & graceful tapered cirri
      for (let i = 0; i < 6; i++) {
        const u = i / 5 - 0.5;
        const by = 2.5 + u * 8.5, bx = 11.5 - Math.abs(u) * 1.8, len = 14.5 - Math.abs(u) * 2.5;
        const sway = Math.sin(t * 2.1 - i * 0.65) * 2.0;
        const tipX = bx + len, tipY = by + u * 7.2 + sway;
        shape(ctx, p => {
          p.moveTo(bx, by - 1.2);
          p.bezierCurveTo(bx + len * 0.42, by - 0.9 + u * 2.4 + sway * 0.35, tipX - 3.5, tipY - 0.8, tipX, tipY);
          p.bezierCurveTo(tipX - 3.2, tipY + 0.8, bx + len * 0.4, by + 1.1 + u * 2.6 + sway * 0.35, bx, by + 1.2);
          p.closePath();
        }, i % 2 ? secondary : finColor, INK, 0.55);
      }
      oval(ctx, -2, 0, 16, 14, secondary);
      ctx.save();
      ctx.clip();
      for (let i = -2; i <= 2; i++) {
        strokePath(ctx, primary, 3.0, () => {
          ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-8 + i * 5, -9, -15 + i * 4, -14);
        });
      }
      ctx.restore();
      oval(ctx, -2, 0, 16, 14, 'none');
      ctx.strokeStyle = INK; ctx.lineWidth = 1.0; ctx.beginPath(); ctx.ellipse(-2, 0, 16, 14, 0, 0, TAU); ctx.stroke();
      strokePath(ctx, finColor, 1.6, () => { ctx.arc(-4, 1, 5.5, 0, TAU * 0.8); });
      eye(ctx, 10, -2.5, 2.4, '#0f172a');
      ctx.restore();
      return true;
    }

    if (rs === 'lion_phoenix') {
      // Sunfire Lion-Phoenix: radiant fanned coral plumes, sweeping ribbons & striped koi body
      for (let i = -4; i <= 4; i++) {
        const ang = i * 0.24 + Math.sin(t * 2.2 + i) * 0.06;
        const reach = 28 - Math.abs(i) * 1.8;
        strokePath(ctx, i % 2 ? finColor : secondary, 2.6, () => {
          ctx.moveTo(2, 0);
          ctx.quadraticCurveTo(-reach * 0.4, Math.sin(ang) * reach * 0.7 - 10, -Math.cos(ang) * reach, Math.sin(ang) * reach);
        });
      }
      shape(ctx, p => {
        p.moveTo(22, 0);
        p.bezierCurveTo(12, -13, -10, -14, -22, 0);
        p.bezierCurveTo(-10, 14, 12, 13, 22, 0);
        p.closePath();
      }, linear(ctx, -20, -12, 22, 12, primary, finColor), INK, 0.95);
      strokePath(ctx, '#fef3c7', 1.8, () => {
        ctx.moveTo(7, -10); ctx.quadraticCurveTo(3, 0, 7, 10);
        ctx.moveTo(-3, -11); ctx.quadraticCurveTo(-7, 0, -3, 11);
      });
      eye(ctx, 14, -3.5, 2.6, '#fef08a');
      ctx.restore();
      return true;
    }
  } catch (e) {
    ctx.restore();
    return false;
  }
  ctx.restore();
  return false;
}

// Note: helper `shape(c => ...)` in triggerfish used ctx directly above; ensure closure binds ctx cleanly!
function _unused() {}
