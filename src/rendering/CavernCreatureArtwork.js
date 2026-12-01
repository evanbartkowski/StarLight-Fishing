const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function oval(c, x, y, rx, ry, color, rot = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, TAU);
  c.fill();
}

function line(c, color, width, draw) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  draw();
  c.stroke();
}

function diamondStar(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y - r);
  c.lineTo(x + r * 0.34, y - r * 0.34);
  c.lineTo(x + r, y);
  c.lineTo(x + r * 0.34, y + r * 0.34);
  c.lineTo(x, y + r);
  c.lineTo(x - r * 0.34, y + r * 0.34);
  c.lineTo(x - r, y);
  c.lineTo(x - r * 0.34, y - r * 0.34);
  c.closePath();
  c.fill();
}

function fin(c, x, y, sx, sy, color, veinColor, t) {
  c.save();
  c.translate(x, y);
  c.scale(sx, sy);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-8, -15, -25, -19 + Math.sin(t) * 3.2, -27, -4);
  c.quadraticCurveTo(-23, 13, 0, 0);
  c.fill();
  line(c, veinColor || '#dcecf066', 0.75, () => {
    c.moveTo(0, 0); c.lineTo(-22, -6 + Math.sin(t) * 2);
    c.moveTo(-2, 1); c.lineTo(-19, 3);
    c.moveTo(-2, -2); c.lineTo(-17, -11 + Math.sin(t) * 1.6);
  });
  c.restore();
}

function drawCuteEye(c, x, y, r = 2.6, iris = '#0f172a', ring = '#fef3c7') {
  oval(c, x, y, r * 1.18, r * 1.18, ring);
  oval(c, x + r * 0.14, y, r * 0.72, r * 0.8, iris);
  oval(c, x - r * 0.12, y - r * 0.28, r * 0.32, r * 0.32, '#ffffff');
}

export function drawCavernFish(c, s, time = 0, item = {}) {
  const t = globalThis.__starlightSettings?.reducedMotion ? 0 : time;
  const primary = item.isShiny ? '#99f6e4' : s.primaryColor;
  const light = item.isShiny ? '#fef08a' : s.secondaryColor;
  const edge = s.finColor;
  const shape = s.cavernShape;
  const body = c.createLinearGradient(0, -18, 0, 18);
  body.addColorStop(0, light);
  body.addColorStop(0.38, primary);
  body.addColorStop(1, edge);

  c.save();

  // Soft bioluminescent aura for subterranean swimmers
  if (s.isBioluminescent && !(shape && shape.startsWith('mimic_') && item.disguised)) {
    const auraR = shape && shape.startsWith('mythic_') ? 44 : 28;
    const aura = c.createRadialGradient(0, 0, 2, 0, 0, auraR);
    aura.addColorStop(0, `${light}36`);
    aura.addColorStop(1, `${light}00`);
    c.fillStyle = aura;
    c.beginPath();
    c.arc(0, 0, auraR, 0, TAU);
    c.fill();
  }

  // Exclusive Mythological Cave Creatures
  if (shape && shape.startsWith('mythic_')) {
    // Rotating spectral halo ring behind mythicals
    c.save();
    c.globalAlpha = 0.42;
    c.strokeStyle = light;
    c.lineWidth = 1.1;
    c.setLineDash([4, 5]);
    c.beginPath();
    c.ellipse(-2, 0, 34, 21, Math.sin(t * 0.5) * 0.14, 0, TAU);
    c.stroke();
    c.setLineDash([]);
    c.restore();

    if (shape === 'mythic_kitsune') {
      // Nine fanned foxfire tails billowing smoothly behind body
      for (let i = -4; i <= 4; i++) {
        const ang = i * 0.17 + Math.sin(t * 2.2 + i * 0.6) * 0.08;
        c.save();
        c.translate(-16, 0);
        c.rotate(ang);
        const tailGrad = c.createLinearGradient(0, 0, -28, 0);
        tailGrad.addColorStop(0, primary);
        tailGrad.addColorStop(0.65, light);
        tailGrad.addColorStop(1, '#ffffff');
        c.fillStyle = tailGrad;
        c.beginPath();
        c.moveTo(0, -2.5);
        c.quadraticCurveTo(-15, -6, -26, Math.sin(t * 2.8 + i) * 2.5);
        c.quadraticCurveTo(-15, 6, 0, 2.5);
        c.closePath();
        c.fill();
        if (i % 2 === 0) oval(c, -26, Math.sin(t * 2.8 + i) * 2.5, 2.4, 2.4, edge);
        c.restore();
      }
      // Side silk fins
      for (const side of [-1, 1]) fin(c, -2, side * 9, 0.9, -side * 0.95, edge, light, t + side);
      // Sleek koi-fox torso & pointed pearl ears
      oval(c, 2, 0, 24, 12, body);
      oval(c, 18, -1, 10, 8.5, light);
      for (const side of [-1, 1]) {
        c.fillStyle = primary;
        c.beginPath();
        c.moveTo(11, side * 5);
        c.lineTo(7, side * 16);
        c.lineTo(17, side * 8);
        c.closePath();
        c.fill();
      }
      // Golden shrine collar & crystal bell
      line(c, '#fbbf24', 2.2, () => { c.moveTo(12, -8); c.quadraticCurveTo(10, 0, 12, 8); });
      oval(c, 13, 8, 2.6, 2.6, '#fef08a');
      // Foxfire markings & luminous eyes
      diamondStar(c, 19, -5.5, 2.6, edge);
      drawCuteEye(c, 21, -2.5, 2.6, '#0f172a', '#fffbeb');
      c.restore();
      return;
    }

    if (shape === 'mythic_sphinx') {
      // Twin temple-wing silk mantas & golden oracle ribbons
      for (const side of [-1, 1]) {
        c.fillStyle = body;
        c.beginPath();
        c.moveTo(23, 0);
        c.bezierCurveTo(10, side * 16, -8, side * (36 + Math.sin(t * 1.9) * 3.5), -26, side * 24);
        c.quadraticCurveTo(-16, side * 9, -20, 0);
        c.closePath();
        c.fill();
        // Ornate filigree gold & turquoise wing pattern
        line(c, light, 1.6, () => {
          c.moveTo(14, side * 5);
          c.lineTo(2, side * 15);
          c.lineTo(-10, side * 13);
          c.lineTo(-21, side * 22);
        });
        line(c, edge, 1.2, () => {
          c.moveTo(-18, side * 6);
          c.quadraticCurveTo(-34, side * (12 + Math.sin(t * 2 + side) * 4), -48, side * 6);
        });
      }
      oval(c, 6, 0, 21, 9.5, body);
      // Striped oracle nemes crown & sun disc
      c.fillStyle = '#fbbf24';
      c.beginPath();
      c.moveTo(10, -9);
      c.lineTo(4, -18);
      c.lineTo(18, -14);
      c.lineTo(25, -4);
      c.closePath();
      c.fill();
      line(c, '#0f766e', 1.2, () => {
        c.moveTo(8, -15); c.lineTo(14, -7);
        c.moveTo(13, -15); c.lineTo(19, -6);
      });
      oval(c, 12, -19, 3.8, 3.8, '#fef08a');
      diamondStar(c, 19, -6, 2.3, '#2dd4bf');
      drawCuteEye(c, 20, -2, 2.5, '#134e4a', '#fef9c3');
      c.restore();
      return;
    }

    if (shape === 'mythic_phoenix') {
      const pts = Array.from({ length: 20 }, (_, i) => ({ x: -44 + i * 4.2, y: Math.sin(i * 0.45 - t * 2.7) * 6.5 }));
      // Ember plumage tail ribbons
      for (const offset of [-4, 0, 4]) {
        line(c, offset ? edge : light, 2.4, () => {
          c.moveTo(pts[0].x, pts[0].y);
          c.quadraticCurveTo(pts[0].x - 16, pts[0].y + offset * 2.5 + Math.sin(t * 3 + offset) * 4, pts[0].x - 28, pts[0].y + offset * 1.8);
        });
      }
      line(c, edge, 14, () => pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))));
      line(c, body, 9.5, () => pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))));
      line(c, light, 2.4, () => pts.slice(2).forEach((p, i) => (i ? c.lineTo(p.x, p.y - 1.2) : c.moveTo(p.x, p.y - 1.2))));
      // Sweeping twin flame wings behind shoulders
      for (const side of [-1, 1]) {
        fin(c, 10, side * 5, 1.15, -side * (1.1 + Math.sin(t * 3) * 0.12), edge, light, t + side);
      }
      // Crowned solar head + floating ember sparks
      oval(c, 28, pts[19].y * 0.5, 10.5, 6.8, body);
      for (let cIdx = 0; cIdx < 3; cIdx++) {
        line(c, cIdx === 1 ? '#fef08a' : primary, 2.1, () => {
          c.moveTo(25, -4);
          c.quadraticCurveTo(17 - cIdx * 3, -14 - cIdx * 2, 10 - cIdx * 4, -10 - cIdx * 2);
        });
      }
      for (let sp = 0; sp < 4; sp++) {
        oval(c, -22 + sp * 14 + Math.cos(t * 2 + sp) * 4, -13 + Math.sin(t * 3 + sp * 1.4) * 4, 1.8, 1.8, '#fef08a');
      }
      drawCuteEye(c, 32.5, pts[19].y * 0.5 - 2, 2.3, '#450a0a', '#fef08a');
      c.restore();
      return;
    }

    if (shape === 'mythic_wyrm') {
      const pts = Array.from({ length: 20 }, (_, i) => ({ x: -42 + i * 4.4, y: Math.sin(i * 0.48 - t * 2.4) * 6 }));
      line(c, edge, 15, () => pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))));
      line(c, body, 10, () => pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))));
      for (let i = -3; i <= 2; i++) {
        c.fillStyle = i % 2 ? light : edge;
        c.beginPath();
        c.moveTo(i * 10, -5);
        c.lineTo(i * 10 - 3, -15 + Math.sin(t * 2 + i) * 2);
        c.lineTo(i * 10 + 4, -5);
        c.closePath();
        c.fill();
      }
      line(c, light, 1.2, () => {
        c.moveTo(35, -3); c.quadraticCurveTo(44, -9 + Math.sin(t * 2) * 3, 48, -2);
        c.moveTo(35, 2); c.quadraticCurveTo(43, 8 + Math.cos(t * 2) * 3, 47, 4);
      });
      oval(c, 29, -1, 10.5, 6.8, body);
      drawCuteEye(c, 34, -2.5, 2.4, '#0f172a', '#a5f3fc');
      c.restore();
      return;
    }

    if (shape === 'mythic_geode' || shape === 'mythic_oracle') {
      for (let i = 0; i < 7; i++) {
        line(c, i % 2 ? light : edge, 2.1, () => {
          c.moveTo(6, 5);
          c.quadraticCurveTo(22, 8 + i * 2.6 + Math.sin(t + i) * 5, 35, -3 + i * 2.6);
        });
      }
      oval(c, -6, -2, 24, 22, body);
      line(c, '#ffffff66', 1.1, () => {
        for (let k = 0; k <= 60; k++) {
          const a = (k / 60) * Math.PI * 4, r = 2 + k * 0.28;
          const x = -7 + Math.cos(a) * r, y = -2 + Math.sin(a) * r;
          k ? c.lineTo(x, y) : c.moveTo(x, y);
        }
      });
      for (let i = 0; i < 6; i++) {
        c.save();
        c.translate(-8, -3);
        c.rotate((i - 2.5) * 0.36);
        c.fillStyle = i % 2 ? light : edge;
        c.beginPath();
        c.moveTo(0, -21); c.lineTo(4.5, -8); c.lineTo(-4.5, -8); c.closePath();
        c.fill();
        c.restore();
      }
      oval(c, 17, 7, 8.5, 6.2, edge);
      drawCuteEye(c, 20, 5, 2.5, '#0f172a', '#fef08a');
      c.restore();
      return;
    }

    if (shape === 'mythic_seraph') {
      for (const side of [-1, 1]) {
        c.fillStyle = body;
        c.beginPath();
        c.moveTo(22, 0);
        c.bezierCurveTo(6, side * 16, -10, side * (36 + Math.sin(t * 2) * 3), -26, side * 26);
        c.quadraticCurveTo(-15, side * 8, -18, 0);
        c.closePath();
        c.fill();
        line(c, light, 1.4, () => { c.moveTo(10, side * 5); c.quadraticCurveTo(-6, side * 14, -20, side * 25); });
        diamondStar(c, -10, side * 19, 2.3, '#fef9c3');
      }
      c.strokeStyle = '#fde047';
      c.lineWidth = 1.6;
      c.beginPath();
      c.ellipse(6, -18, 11, 3.5, 0, 0, TAU);
      c.stroke();
      oval(c, 7, 0, 21, 9.2, body);
      drawCuteEye(c, 18, -3.5, 2.4, '#0f172a', '#fef9c3');
      c.restore();
      return;
    }

    // mythic_koi, mythic_salamander, mythic_axolotl
    fin(c, -26, 0, 1.35, 1.35, edge, light, t);
    for (const side of [-1, 1]) fin(c, -4, side * 10, 1.0, -side * 1.15, light, '#ffffff88', t + side);
    oval(c, 0, 0, 28, 14, body);
    for (let k = -2; k <= 1; k++) diamondStar(c, k * 8, Math.sin(k * 1.4) * 3, 2.2, '#ffffffcc');
    if (shape === 'mythic_axolotl' || shape === 'mythic_salamander') {
      for (const side of [-1, 1]) {
        for (let g = 0; g < 3; g++) {
          line(c, light, 2.3, () => {
            c.moveTo(17, side * 5);
            c.lineTo(14 + g * 2.2, side * (16 + g * 2.2) + Math.sin(t * 3 + g) * 2.2);
          });
        }
      }
    }
    c.fillStyle = '#fde047';
    c.beginPath(); c.moveTo(4, -14); c.lineTo(7, -22); c.lineTo(11, -14); c.closePath(); c.fill();
    drawCuteEye(c, 20, -3, 2.8, '#0f172a', '#ffffff');
    c.restore();
    return;
  }

  // Disguised Treasure Mimic Creatures
  if (shape && shape.startsWith('mimic_')) {
    if (item.disguised) {
      const sh = 0.7 + 0.3 * Math.sin(t * 4);
      oval(c, 0, 0, 18, 18, `rgba(253, 224, 71, ${0.3 * sh})`);
      c.fillStyle = primary;
      c.strokeStyle = '#fef08a';
      c.lineWidth = 1.8;
      if (s.disguiseKind === 'crown') {
        c.beginPath(); c.moveTo(-15, 8); c.lineTo(-13, -8); c.lineTo(-5, 0); c.lineTo(0, -14); c.lineTo(5, 0); c.lineTo(13, -8); c.lineTo(15, 8); c.closePath(); c.fill(); c.stroke();
      } else {
        c.beginPath(); c.moveTo(0, -15); c.lineTo(13, 0); c.lineTo(0, 15); c.lineTo(-13, 0); c.closePath(); c.fill(); c.stroke();
      }
      oval(c, -4, -4, 3, 3, '#ffffff');
      c.restore();
      return;
    }
    for (const side of [-1, 1]) {
      line(c, edge, 2.6, () => { c.moveTo(0, side * 8); c.lineTo(10, side * 20 + Math.sin(t * 6) * 3); c.lineTo(20, side * 13); });
    }
    oval(c, 0, 0, 22, 14, body);
    drawCuteEye(c, 11, -5, 2.8, '#0f172a', '#fef08a');
    drawCuteEye(c, 11, 5, 2.8, '#0f172a', '#fef08a');
    c.restore();
    return;
  }

  // Unique New Non-Mythic Grotto Species Shapes
  if (shape === 'axolotl') {
    // Flowing translucent crystal dorsal-caudal fin
    c.fillStyle = `${edge}aa`;
    c.beginPath();
    c.moveTo(6, -9);
    c.quadraticCurveTo(-18, -16, -34, -2);
    c.quadraticCurveTo(-20, 14, -4, 9);
    c.closePath();
    c.fill();
    // Paddling tiny legs
    for (const lx of [-8, 9]) {
      line(c, light, 2.4, () => { c.moveTo(lx, 7); c.lineTo(lx - 2, 13 + Math.sin(t * 3 + lx) * 1.5); });
    }
    oval(c, 0, 0, 22, 9.5, body);
    oval(c, 15, 0, 9.5, 8, light);
    // 3 Feathered external crystal gills per side
    for (const side of [-1, 1]) {
      for (let g = 0; g < 3; g++) {
        line(c, g % 2 ? edge : primary, 2.0, () => {
          c.moveTo(10, side * 5);
          c.quadraticCurveTo(7, side * (11 + g * 2.5), 3 + g * 2.5, side * (14 + g * 2.2) + Math.sin(t * 2.8 + g) * 1.8);
        });
      }
    }
    oval(c, 19, 3, 2.3, 1.4, '#fda4af');
    drawCuteEye(c, 19, -2.5, 2.4, '#0f172a', '#e0f2fe');
    c.restore();
    return;
  }

  if (shape === 'stained_angel') {
    // Gothic diamond silhouette with trailing veil ribbons
    line(c, edge, 1.5, () => {
      c.moveTo(-4, -22); c.quadraticCurveTo(-20, -34 + Math.sin(t * 2) * 3, -34, -25);
      c.moveTo(-4, 22); c.quadraticCurveTo(-20, 34 - Math.sin(t * 2) * 3, -34, 25);
    });
    fin(c, -18, 0, 1.0, 1.25, edge, light, t);
    c.fillStyle = primary;
    c.beginPath();
    c.moveTo(22, 0);
    c.bezierCurveTo(10, -14, -2, -26, -10, -24);
    c.lineTo(-18, 0);
    c.lineTo(-10, 24);
    c.bezierCurveTo(-2, 26, 10, 14, 22, 0);
    c.closePath();
    c.fill();
    // Stained-glass mosaic panes & gold leading lines
    oval(c, -1, -7, 8, 6, light);
    oval(c, -2, 7, 7, 5.5, edge);
    line(c, '#fef08a99', 1.0, () => {
      c.moveTo(14, -4); c.lineTo(-12, -4);
      c.moveTo(14, 4); c.lineTo(-12, 4);
      c.moveTo(4, -14); c.lineTo(0, 14);
    });
    drawCuteEye(c, 14, -3, 2.5, '#0f172a', '#fef9c3');
    c.restore();
    return;
  }

  if (shape === 'geode_nautilus') {
    for (let i = 0; i < 8; i++) {
      line(c, i % 2 ? edge : light, 1.5, () => {
        c.moveTo(8, 8);
        c.quadraticCurveTo(25 + i * 2, 13 + Math.sin(t + i) * 5, 31 + i * 1.8, 3 + i);
      });
    }
    oval(c, -6, -2, 23, 22, body);
    // Sparkling amethyst geode crystal cluster along top ridge
    for (let i = 0; i < 5; i++) {
      c.save();
      c.translate(-7, -8);
      c.rotate((i - 2) * 0.32);
      c.fillStyle = i % 2 ? '#e0e7ff' : '#c084fc';
      c.beginPath(); c.moveTo(0, -22); c.lineTo(3.8, -11); c.lineTo(-3.8, -11); c.closePath(); c.fill();
      c.restore();
    }
    oval(c, -6, 1, 13, 12, '#3b0764');
    diamondStar(c, -8, 0, 4.2, '#e0e7ff');
    diamondStar(c, -2, 4, 2.6, '#f0abfc');
    oval(c, 17, 9, 7.5, 5.5, edge);
    drawCuteEye(c, 21, 7, 2.3, '#0f172a', '#f5d0fe');
    c.restore();
    return;
  }

  if (shape === 'cave_jelly') {
    const pulse = 1 + Math.sin(t * 2.5) * 0.08;
    c.save();
    c.scale(pulse, 1 / pulse);
    for (let i = -3; i <= 3; i++) {
      line(c, i % 2 ? light : edge, i % 2 ? 1.3 : 1.9, () => {
        c.moveTo(i * 4, 4);
        c.bezierCurveTo(i * 5 - 3, 15, i * 4 + Math.sin(t * 2.4 + i) * 6, 26, i * 3 + Math.sin(t * 3 + i) * 5, 34);
      });
    }
    const bell = c.createRadialGradient(0, -8, 2, 0, -4, 18);
    bell.addColorStop(0, '#ffffff');
    bell.addColorStop(0.45, light);
    bell.addColorStop(1, primary);
    c.fillStyle = bell;
    c.beginPath();
    c.arc(0, 2, 16, Math.PI, 0);
    c.bezierCurveTo(16, 8, -16, 8, -16, 2);
    c.fill();
    oval(c, 0, -4, 5.5, 4.2, '#fef08a');
    for (let r = -2; r <= 2; r++) oval(c, r * 4.5, 2, 1.5, 1.5, edge);
    c.restore();
    c.restore();
    return;
  }

  // Upgraded Classic Cavern Shapes
  if (shape === 'eel') {
    const points = Array.from({ length: 19 }, (_, i) => ({ x: -49 + i * 4.5, y: Math.sin(i * 0.5 - t * 2.2) * 5.2 * (1 - i / 22) }));
    line(c, edge, 16, () => points.forEach((p, i) => (i ? c.lineTo(p.x, p.y - 3) : c.moveTo(p.x, p.y - 3))));
    line(c, body, 10.5, () => points.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))));
    line(c, light, 1.5, () => points.forEach((p, i) => (i ? c.lineTo(p.x, p.y + 1.5) : c.moveTo(p.x, p.y + 1.5))));
    for (let i = 3; i < 16; i += 3) oval(c, points[i].x, points[i].y - 1.5, 1.5, 1.5, '#ffffffaa');
    oval(c, 29, 0, 11.5, 6.4, body);
    drawCuteEye(c, 34, -2, 2.2, '#102e42', '#e0f2fe');
    c.restore();
    return;
  }

  if (shape === 'ray') {
    line(c, primary, 3.2, () => { c.moveTo(-8, 3); c.bezierCurveTo(-26, 13, -41, -6, -55, Math.sin(t) * 6); });
    for (const side of [-1, 1]) {
      c.fillStyle = body;
      c.beginPath();
      c.moveTo(20, 0);
      c.bezierCurveTo(2, side * 15, -10, side * (33 + Math.sin(t * 2) * 3.2), -24, side * 24);
      c.quadraticCurveTo(-15, side * 7, -18, 0);
      c.closePath();
      c.fill();
      line(c, light, 1.2, () => { c.moveTo(10, side * 4); c.quadraticCurveTo(-8, side * 11, -19, side * 23); });
      for (let i = 0; i < 5; i++) oval(c, -10 + i * 5, side * (8 + Math.sin(i) * 5), 1.4, 1.4, '#e0f2fe99');
    }
    oval(c, 7, 0, 21, 10.2, body);
    drawCuteEye(c, 17, -4.5, 2.1, '#18384c', '#e0f2fe');
    c.restore();
    return;
  }

  if (shape === 'shrimp') {
    for (let i = 0; i < 7; i++) {
      const x = -18 + i * 6, y = Math.sin(i * 0.5) * 4;
      oval(c, x, y, 6.2, 7.2, body);
      line(c, light, 0.85, () => { c.moveTo(x - 3, y - 5); c.lineTo(x - 3, y + 4); });
      line(c, edge, 0.85, () => { c.moveTo(x, y + 4); c.lineTo(x - 4, y + 13 + Math.sin(t * 2 + i) * 2); c.lineTo(x + 2, y + 15); });
    }
    fin(c, -22, 0, 0.75, 0.65, edge, light, t);
    oval(c, 22, -2, 8.2, 6.2, body);
    drawCuteEye(c, 27, -5.5, 2.1, '#25475a', '#f0fdf4');
    for (let i = 0; i < 2; i++) {
      line(c, light, 0.85, () => { c.moveTo(27, -5); c.quadraticCurveTo(40, -22 - i * 5, 48, -13 - i * 5); });
      oval(c, 48, -13 - i * 5, 1.4, 1.4, '#ffffff');
    }
    c.restore();
    return;
  }

  if (shape === 'cuttlefish') {
    c.fillStyle = edge;
    c.beginPath();
    c.moveTo(17, -10);
    for (let i = 0; i < 17; i++) c.lineTo(17 - i * 3, Math.sin(i * 0.8 + t * 3) * 3 - 14);
    c.quadraticCurveTo(-40, 0, -29, 11);
    for (let i = 0; i < 16; i++) c.lineTo(-29 + i * 3, Math.sin(i * 0.8 + t * 3) * 3 + 14);
    c.closePath();
    c.fill();
    oval(c, -6, 0, 29, 13.5, body);
    oval(c, 20, 0, 11, 10, body);
    for (let i = 0; i < 5; i++) {
      line(c, i % 2 ? light : primary, 2.1, () => {
        c.moveTo(25, 1 + i * 2);
        c.bezierCurveTo(37, 8 + i * 3, 40, -8 + Math.sin(t + i) * 3, 48, 2 + i * 3);
      });
    }
    for (let i = 0; i < 7; i++) oval(c, -26 + i * 5, -2 + Math.sin(i) * 4, 1.4, 1.4, light);
    oval(c, 23, -4, 3.1, 3.1, '#233b50');
    line(c, '#eef6e3', 0.9, () => { c.moveTo(20, -5); c.lineTo(24, -3); c.lineTo(27, -5); });
    c.restore();
    return;
  }

  if (shape === 'nautilus') {
    for (let i = 0; i < 7; i++) {
      line(c, i % 2 ? edge : light, 1.5, () => {
        c.moveTo(8, 9);
        c.quadraticCurveTo(25 + i * 2, 14 + Math.sin(t + i) * 5, 30 + i * 2, 4 + i);
      });
    }
    oval(c, -7, -3, 24, 23, body);
    line(c, '#665c68', 1.25, () => {
      for (let i = 0; i <= 100; i++) {
        const a = (i / 100) * Math.PI * 5, r = 1 + i * 0.21, x = -7 + Math.cos(a) * r, y = -3 + Math.sin(a) * r;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      line(c, '#e8dccc99', 0.9, () => {
        c.moveTo(-7 + Math.cos(a) * 18, -3 + Math.sin(a) * 18);
        c.lineTo(-7 + Math.cos(a) * 23, -3 + Math.sin(a) * 23);
      });
    }
    oval(c, 17, 10, 7.2, 5.2, edge);
    drawCuteEye(c, 21, 8, 2.2, '#173445', '#fef3c7');
    c.restore();
    return;
  }

  const moth = shape === 'mothfin';
  const loach = shape === 'loach';
  const coel = shape === 'coelacanth';
  const tetra = shape === 'tetra';
  const rx = coel ? 29 : loach ? 30 : 22;
  const ry = loach ? 7.2 : tetra ? 15 : coel ? 14 : 11.2;
  fin(c, -rx + 4, 0, 1.05, moth ? 1.55 : 1.05, edge, light, t);
  for (const side of [-1, 1]) {
    fin(c, -6, side * ry * 0.6, moth ? 1.25 : 0.72, -side * (moth ? 1.55 : 0.65), edge, light, t + side);
    if (coel) fin(c, 11, side * 10, 0.68, -side * 0.75, primary, light, t);
  }
  if (moth) {
    for (const side of [-1, 1]) {
      c.fillStyle = `${light}dd`;
      c.beginPath();
      c.moveTo(-12, 0);
      c.bezierCurveTo(-38, side * 35, 8, side * 41, 13, side * 10);
      c.quadraticCurveTo(4, side * 4, -12, 0);
      c.fill();
      for (let i = 0; i < 4; i++) {
        line(c, `${edge}99`, 0.85, () => {
          c.moveTo(1, side * 6);
          c.quadraticCurveTo(-8 - i * 3, side * (13 + i * 3), -20 + i * 6, side * (25 + (i % 2) * 4));
        });
      }
      oval(c, -8, side * 23, 3.8, 3.0, primary);
      oval(c, -8, side * 23, 1.6, 1.4, '#ffffffcc');
    }
  }
  oval(c, 0, 0, rx, ry, body);
  // Pearlescent belly sheen
  oval(c, -2, ry * 0.35, rx * 0.62, ry * 0.34, `${light}55`);
  if (tetra) {
    c.fillStyle = edge;
    c.beginPath(); c.moveTo(-9, -12); c.lineTo(2, -25); c.lineTo(7, -10); c.closePath(); c.fill();
    line(c, light, 0.8, () => { c.moveTo(-5, -12); c.lineTo(2, -22); });
  }
  if (coel) {
    for (let row = -1; row <= 1; row++) {
      for (let i = 0; i < 6; i++) {
        line(c, '#d0d8ba77', 0.8, () => c.arc(-18 + i * 6 + (row % 2) * 3, row * 6, 3, -0.7, 1.2));
      }
    }
  } else {
    for (let i = 0; i < 6; i++) oval(c, -16 + i * 5, -1 + Math.sin(i) * 2, loach ? 2.1 : 1.5, 1.2, light);
  }
  if (shape === 'darter') {
    line(c, edge, 1.2, () => { c.moveTo(0, -ry); c.quadraticCurveTo(-10, -22, -15, -10); });
    oval(c, 6, 4, 3.2, 1.8, '#d1edb8');
  }
  line(c, '#56748099', 0.9, () => { c.moveTo(rx - 9, -ry * 0.6); c.quadraticCurveTo(rx - 14, 0, rx - 9, ry * 0.7); });
  drawCuteEye(c, rx - 5, -3, 2.7, '#183342', '#e0c798');
  line(c, '#476274', 0.8, () => { c.moveTo(rx - 3, 3); c.lineTo(rx, 2); });
  c.restore();
}
