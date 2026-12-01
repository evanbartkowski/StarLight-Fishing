import {
  hollowRandom,
  hollowSeed,
  isHollowWater,
} from "../../functions/shared/HollowModel.js";
import { drawHollowFish, drawHollowSpirit } from "./HollowCreatureArtwork.js";
import { drawHollowLife } from './HollowLifeArtwork.js';
const TAU = Math.PI * 2;
function ellipse(c, x, y, rx, ry, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
}
function line(c, points, color, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  points.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.stroke();
}
function gem(c, x, y, size, color) {
  c.save();
  c.translate(x, y);
  let g = c.createLinearGradient(-size, 0, size, 0);
  g.addColorStop(0, "#172343");
  g.addColorStop(0.4, color);
  g.addColorStop(1, "#efffff");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, -size);
  c.lineTo(size * 0.45, -size * 0.3);
  c.lineTo(size * 0.3, size * 0.5);
  c.lineTo(-size * 0.4, size * 0.5);
  c.lineTo(-size * 0.5, -size * 0.2);
  c.closePath();
  c.fill();
  line(
    c,
    [
      [0, -size],
      [-size * 0.08, size * 0.45],
    ],
    "#f4eeffb0",
    1,
  );
  c.restore();
}
function waterPath(c, cave) {
  for (const r of cave.rooms) {
    c.beginPath();
    c.ellipse(r.x, r.y, r.rx, r.ry, 0, 0, TAU);
    c.fill();
  }
  for (const t of cave.tunnels)
    line(
      c,
      t.points.map((p) => [p.x, p.y]),
      c.fillStyle,
      t.radius * 2,
    );
}
export class HollowRenderer {
  constructor(cave) {
    this.cave = cave;
    this.camera = { x: 0, y: 0, zoom: 1 };
    this.prepare();
  }
  prepare() {
    const cave = this.cave,
      rng = hollowRandom(hollowSeed(cave.seed, "art"));
    this.motes = [];
    this.plants = [];
    this.rock = document.createElement("canvas");
    this.rock.width = cave.width;
    this.rock.height = cave.height;
    const c = this.rock.getContext("2d");
    let g = c.createLinearGradient(0, 0, cave.width, cave.height);
    g.addColorStop(0, "#102647");
    g.addColorStop(0.5, "#09132c");
    g.addColorStop(1, "#181432");
    c.fillStyle = g;
    c.fillRect(0, 0, cave.width, cave.height);
    for (let i = 0; i < 950; i++) {
      const x = rng() * cave.width,
        y = rng() * cave.height,
        r = 18 + rng() * 90;
      c.fillStyle = ["#22365370", "#1a1d3f80", "#0a102980", "#30405a35"][i % 4];
      c.beginPath();
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * TAU,
          rr = r * (0.65 + rng() * 0.35);
        j
          ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
          : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      c.closePath();
      c.fill();
      line(
        c,
        [
          [x - r * 0.3, y - r * 0.6],
          [x + r * 0.45, y - r * 0.35],
          [x + r * 0.7, y + r * 0.2],
        ],
        "#8092ba12",
        1.2,
      );
    }
    // Paint a mineral rim, then remove the open water from the cached rock layer.
    c.save();
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "#000";
    waterPath(c, cave);
    c.restore();
    // Jagged mineral shelves soften the geometric rooms; they stay within the collision margin.
    for (let y = 1; y < cave.rows - 1; y++)
      for (let x = 1; x < cave.cols - 1; x++)
        if (cave.grid[y][x] === "." && cave.grid[y - 1][x] === "#") {
          const px = (x + 0.5) * 32,
            py = y * 32,
            drop = 8 + rng() * 15;
          c.fillStyle = x % 3 ? "#182c49" : "#203b56";
          c.beginPath();
          c.moveTo(px - 18, py - 10);
          c.lineTo(px + 16, py - 8);
          c.lineTo(px + 4, py + drop);
          c.closePath();
          c.fill();
          line(
            c,
            [
              [px - 12, py - 5],
              [px + 4, py + drop - 2],
            ],
            "#6e8eab30",
            1,
          );
        }
    for (const o of cave.obstacles) {
      ellipse(c, o.x, o.y, o.r, o.r, "#182a43");
      line(
        c,
        [
          [o.x - o.r * 0.6, o.y],
          [o.x - o.r * 0.2, o.y - o.r * 0.6],
          [o.x + o.r * 0.5, o.y - o.r * 0.25],
        ],
        "#6f89aa65",
        2,
      );
    }
    for (let y = 1; y < cave.rows - 1; y++)
      for (let x = 1; x < cave.cols - 1; x++)
        if (
          cave.grid[y][x] === "." &&
          cave.grid[y + 1][x] === "#" &&
          rng() < 0.48
        ) {
          this.plants.push({
            x: (x + 0.5) * 32,
            y: (y + 1) * 32,
            size: 15 + rng() * 42,
            phase: rng() * TAU,
            kind: rng() < 0.42 ? "mushroom" : rng() < 0.6 ? "crystal" : "grass",
            color: rng() < 0.5 ? "#66d9e2" : "#ad92ec",
          });
        }
    for (let i = 0; i < 210; i++) {
      const x = rng() * cave.width,
        y = rng() * cave.height;
      if (isHollowWater(cave, x, y))
        this.motes.push({ x, y, r: 0.6 + rng() * 1.4, p: rng() * TAU });
    }
  }
  screenToWorld(x, y) {
    const a = this.camera;
    return { x: x / a.zoom + a.x, y: y / a.zoom + a.y };
  }
  roomArt(c, r, t, near) {
    c.save();
    c.translate(r.x, r.y);
    const glow = c.createRadialGradient(0, -r.ry * 0.35, 10, 0, 0, r.rx * 1.3);
    glow.addColorStop(0, r.color + "27");
    glow.addColorStop(1, r.color + "00");
    c.fillStyle = glow;
    c.fillRect(-r.rx * 1.5, -r.ry * 1.5, r.rx * 3, r.ry * 3);
    if (r.id === "entrance") {
      for (let i = 0; i < 8; i++) {
        const x = -120 + i * 34;
        line(
          c,
          [
            [x, 90],
            [x - 12, 55],
            [x + 7, 26],
          ],
          "#366b7b",
          3,
        );
        ellipse(c, x, 65, 12, 4, "#60b9ba70");
      }
    }
    if (r.id === "grotto" || r.id === "crystals") {
      for (let i = 0; i < 11; i++) {
        c.save();
        c.translate(
          Math.sin(i * 2.4) * r.rx * 0.78,
          r.ry * 0.55 + Math.cos(i * 2) * 20,
        );
        c.rotate(Math.sin(i) * 0.4);
        gem(
          c,
          0,
          0,
          32 + (i % 4) * 14,
          ["#a798ff", "#72dce7", "#cbb7ff"][i % 3],
        );
        c.restore();
      }
    }
    if (["sanctuary", "statue", "relic_door"].includes(r.id)) {
      for (let i = -1; i <= 1; i += 2) {
        const x = i * r.rx * 0.66;
        let g = c.createLinearGradient(x - 14, 0, x + 14, 0);
        g.addColorStop(0, "#172e43");
        g.addColorStop(0.5, "#5b7d8b");
        g.addColorStop(1, "#23394c");
        c.fillStyle = g;
        c.fillRect(x - 13, -90, 26, 180);
        c.fillStyle = "#567985";
        c.fillRect(x - 23, 82, 46, 12);
        c.fillRect(x - 22, -95, 44, 10);
        for (let j = 0; j < 4; j++)
          line(
            c,
            [
              [x - 6 + j * 4, -80],
              [x - 6 + j * 4, 77],
            ],
            "#abc6c52a",
          );
      }
      c.fillStyle = "#395769";
      c.beginPath();
      c.moveTo(-38, 98);
      c.lineTo(-27, 12);
      c.quadraticCurveTo(0, -22, 27, 12);
      c.lineTo(38, 98);
      c.closePath();
      c.fill();
      ellipse(c, 0, -18, 18, 23, "#65818f");
      line(
        c,
        [
          [-22, 9],
          [-55, 46],
          [-70, 8],
        ],
        "#7097a3",
        9,
      );
      gem(c, -70, 0, 12, "#93fff0");
      line(
        c,
        [
          [-16, -23],
          [16, -23],
        ],
        "#26384d",
        3,
      );
      ellipse(c, 0, 94, 60, 8, "#151e32");
    }
    if (r.id === "abyss") {
      c.save();
      c.translate(-80, -r.ry * 0.63);
      c.rotate(0.12);
      line(
        c,
        [
          [-110, 0],
          [-55, 7],
          [20, 0],
          [90, 5],
          [150, -8],
        ],
        "#91a6af60",
        8,
      );
      for (let i = 0; i < 9; i++) {
        const x = -90 + i * 25;
        line(
          c,
          [
            [x, 3],
            [x - 9, 26 + (i % 3) * 8],
            [x - 2, 55 + (i % 3) * 8],
            [x + 16, 68],
          ],
          "#94acb778",
          5,
        );
      }
      c.fillStyle = "#92aab16b";
      c.beginPath();
      c.moveTo(140, -12);
      c.lineTo(188, -33);
      c.lineTo(223, -8);
      c.lineTo(197, 25);
      c.lineTo(148, 16);
      c.closePath();
      c.fill();
      ellipse(c, 191, -6, 7, 8, "#0d1731");
      for (let j = 0; j < 5; j++)
        line(
          c,
          [
            [174 + j * 6, 17],
            [178 + j * 6, 30],
          ],
          "#c8d5cf60",
          3,
        );
      c.restore();
    }
    if (r.id === "heart" || r.id === "celestial") {
      c.save();
      c.translate(0, -25);
      c.strokeStyle = "#a3badb55";
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 0, 82, 94, 0, 0, TAU);
      c.stroke();
      c.beginPath();
      c.ellipse(0, 0, 98, 108, 0, 0, TAU);
      c.stroke();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        gem(c, Math.cos(a) * 91, Math.sin(a) * 102, 4, "#c7e9ff");
      }
      let g = c.createRadialGradient(0, 0, 2, 0, 0, 76);
      g.addColorStop(0, "#cef4ff80");
      g.addColorStop(0.35, "#8cb7e53a");
      g.addColorStop(1, "#544fa400");
      c.fillStyle = g;
      c.fillRect(-80, -85, 160, 170);
      for (let i = 0; i < 18; i++) {
        const x = Math.sin(i * 7.3) * 60,
          y = Math.cos(i * 3.1) * 70;
        c.globalAlpha = 0.4 + Math.sin(t + i) * 0.2;
        ellipse(c, x, y, 1.4, 1.4, "#f1e9c5");
      }
      c.restore();
    }
    if (r.id === "spirit")
      for (let i = 0; i < 15; i++) {
        const x = Math.sin(i * 5.4) * r.rx * 0.8,
          y = r.ry * 0.6 + Math.cos(i * 3) * 12;
        line(
          c,
          [
            [x, y],
            [x, y - 20 - (i % 3) * 8],
          ],
          "#7397ba",
          3,
        );
        ellipse(c, x, y - 24 - (i % 3) * 8, 15 + (i % 3) * 3, 7, "#8fafe8");
      }
    // Distinct drifting shafts give every chamber depth without covering the fish.
    if (r.id !== "abyss") {
      c.globalAlpha = 0.08;
      c.fillStyle = r.color;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(-80 + i * 65, -r.ry);
        c.lineTo(-105 + i * 80, r.ry);
        c.lineTo(-40 + i * 80, r.ry);
        c.lineTo(-50 + i * 65, -r.ry);
        c.fill();
      }
    }
    c.restore();
  }
  node(c, n, t, claimed, ready) {
    c.save();
    c.translate(n.x, n.y);
    if (claimed && n.kind !== "crystal") {
      c.restore();
      return;
    }
    const color =
      n.kind === "relic"
        ? "#e4c795"
        : n.crystal === "amethyst"
          ? "#bd9bee"
          : "#8eeaf4";
    c.shadowColor = color;
    c.shadowBlur = ready ? 12 : 2;
    if (n.kind === "crystal") {
      c.globalAlpha = ready ? 1 : 0.3;
      for (let i = -1; i <= 1; i++) {
        c.save();
        c.translate(i * 12, 0);
        c.rotate(i * 0.25);
        gem(c, 0, 0, 22 + ((i + 1) % 2) * 9, color);
        c.restore();
      }
    } else if (n.kind === "treasure") {
      c.fillStyle = "#79593f";
      c.fillRect(-16, -8, 32, 21);
      c.fillStyle = "#b19964";
      c.fillRect(-16, -9, 32, 4);
      c.fillRect(-17, 10, 34, 4);
      c.fillRect(-12, -8, 3, 20);
      c.fillRect(9, -8, 3, 20);
      c.fillStyle = "#d9c487";
      c.fillRect(-3, 0, 6, 7);
    } else if (n.kind === "relic") {
      c.rotate(-0.18);
      c.strokeStyle = color;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, 0, 12, 0, TAU);
      c.stroke();
      line(
        c,
        [
          [-7, 4],
          [0, -10],
          [7, 5],
          [-7, 4],
        ],
        color,
      );
      ellipse(c, 0, 0, 3, 3, "#f5e7c1");
    } else if (n.kind === "egg") {
      ellipse(c, 0, 0, 10, 15, "#74b7c3");
      for (let i = 0; i < 4; i++)
        ellipse(c, Math.sin(i * 4) * 5, Math.cos(i * 2) * 9, 2, 2, "#b7f2ed");
    } else if (n.kind === "merchant") {
      ellipse(c, 0, 2, 24, 19, "#856d8c");
      c.strokeStyle = "#e0c8ba";
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 45; i++) {
        const a = i * 0.27,
          r = i * 0.33;
        i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(0, 0);
      }
      c.stroke();
      for (let i = -1; i <= 1; i += 2) {
        line(
          c,
          [
            [i * 11, 10],
            [i * 27, 22],
          ],
          "#b88e99",
          3,
        );
        line(
          c,
          [
            [i * 14, -1],
            [i * 19, -16],
          ],
          "#b88e99",
          3,
        );
        ellipse(c, i * 19, -17, 3, 4, "#bfedf3");
      }
      gem(c, 4, -22, 7, "#b5ecfb");
    } else if (n.kind === "shrine" || n.kind === "mirror") {
      c.fillStyle = "#587184";
      c.fillRect(-23, 13, 46, 10);
      c.fillRect(-15, 5, 30, 9);
      c.strokeStyle = "#b5d3dc";
      c.lineWidth = 4;
      c.beginPath();
      c.ellipse(0, -12, 16, 24, 0, 0, TAU);
      c.stroke();
      ellipse(
        c,
        0,
        -12,
        12,
        20,
        n.kind === "shrine" ? "#83c7bc70" : "#b0b2ef60",
      );
      if (n.kind === "mirror")
        for (let i = 0; i < 4; i++)
          ellipse(
            c,
            Math.sin(t * 0.2 + i) * 8,
            -12 + Math.cos(t * 0.3 + i) * 14,
            1.2,
            1.2,
            "#fff5d8",
          );
    } else {
      c.fillStyle = "#c0c9b0";
      c.fillRect(-8, -7, 16, 14);
      line(
        c,
        [
          [-4, -3],
          [5, -3],
        ],
        "#556a70",
      );
      line(
        c,
        [
          [-4, 1],
          [4, 1],
        ],
        "#556a70",
      );
    }
    c.restore();
  }
  render(c, controller, w, h) {
    const { cave, player, trip, fish, event, spirit } = controller,
      t = globalThis.__starlightSettings?.reducedMotion ? 0 : trip.elapsed,
      reduced = globalThis.__starlightSettings?.reducedMotion;
    const zoom = w < 600 ? 0.92 : 1.18;
    this.camera = {
      x: Math.max(
        0,
        Math.min(cave.width - w / zoom, player.x - (w / zoom) * 0.45),
      ),
      y: Math.max(
        0,
        Math.min(cave.height - h / zoom, player.y - (h / zoom) * 0.52),
      ),
      zoom,
    };
    const cam = this.camera;
    c.fillStyle = "#030a1c";
    c.fillRect(0, 0, w, h);
    c.save();
    c.scale(zoom, zoom);
    c.translate(-cam.x, -cam.y);
    const grad = c.createLinearGradient(0, 0, 0, cave.height);
    grad.addColorStop(0, "#08475d");
    grad.addColorStop(0.45, "#092d46");
    grad.addColorStop(1, "#11172d");
    c.fillStyle = grad;
    c.fillRect(0, 0, cave.width, cave.height);
    // Only a very rare seeded expedition has a massive watcher. Its gaze follows
    // the nearby hook, while its silhouette stays behind the stone.
    const watcher=controller.life?.find(n=>n.kind==='guardian');
    if (watcher && Math.hypot(watcher.x-player.x,watcher.y-player.y)<650) {
      c.save();
      c.globalAlpha = .08+watcher.awareness*.32;
      c.translate(watcher.x+Math.sin(t*.12)*18,watcher.y-35);
      c.scale((watcher.facing||1)*6,6);
      drawHollowFish(c, { id: "hollow_sapphire_leviathan" }, t * 0.3, {});
      c.restore();
    }
    for (const r of cave.rooms)
      if (
        Math.abs(r.x - player.x) < w / zoom + 500 &&
        Math.abs(r.y - player.y) < h / zoom + 400
      )
        this.roomArt(c, r, reduced ? 0 : t);
    for (const m of this.motes) {
      const x = m.x + (reduced ? 0 : Math.sin(t * 0.18 + m.p) * 8),
        y = m.y + (reduced ? 0 : Math.sin(t * 0.3 + m.p) * 12);
      if (
        Math.abs(x - player.x) > w / zoom ||
        Math.abs(y - player.y) > h / zoom
      )
        continue;
      c.globalAlpha = 0.22 + Math.sin(t * 0.7 + m.p) * 0.12;
      ellipse(c, x, y, m.r, m.r, event?.color || "#b0deef");
    }
    c.globalAlpha = 1;
    c.drawImage(this.rock, 0, 0);
    for (const p of this.plants) {
      if (
        Math.abs(p.x - player.x) > w / zoom ||
        Math.abs(p.y - player.y) > h / zoom
      )
        continue;
      const near = Math.hypot(p.x - player.x, p.y - player.y) < 110;
      if (p.kind === "crystal") {
        c.save();
        c.translate(p.x, p.y);
        c.rotate(0.3 * Math.sin(p.phase));
        gem(c, 0, 0, p.size * 0.55, p.color);
        c.restore();
      } else if (p.kind === "mushroom") {
        line(
          c,
          [
            [p.x, p.y],
            [p.x, p.y - p.size * 0.45],
          ],
          "#597d9a",
          3,
        );
        c.save();
        c.shadowColor = p.color;
        c.shadowBlur = near ? 18 : 6;
        ellipse(
          c,
          p.x,
          p.y - p.size * 0.5,
          p.size * 0.36,
          p.size * 0.16,
          p.color,
        );
        ellipse(c, p.x - 3, p.y - p.size * 0.53, 2, 1, "#d3ffff");
        c.restore();
        if (near && !reduced)
          for (let i = 0; i < 4; i++)
            ellipse(
              c,
              p.x + Math.sin(t + i) * 14,
              p.y - p.size - ((t * 12 + i * 13) % 35),
              1,
              1,
              "#d5c6ff",
            );
      } else
        for (let j = 0; j < 3; j++)
          line(
            c,
            [
              [p.x + j * 4, p.y],
              [p.x + j * 4 - 5, p.y - p.size * 0.5],
              [
                p.x + j * 4 + Math.sin((reduced ? 0 : t) + p.phase) * 7,
                p.y - p.size,
              ],
            ],
            j % 2 ? "#46889c" : "#30627e",
            2,
          );
    }
    for (const organism of controller.life || []) {
      if (Math.abs(organism.x-player.x)>w/zoom+180 || Math.abs(organism.y-player.y)>h/zoom+180) continue;
      drawHollowLife(c,organism,trip.elapsed,{claimed:trip.claimed.includes(organism.id),reduced,cave});
    }
    for (const gate of cave.gates)
      if (!trip.opened.includes(gate.id)) {
        const r = cave.rooms.find((r) => r.id === gate.id);
        c.save();
        c.translate(gate.x, gate.y);
        line(
          c,
          [
            [-18, -40],
            [-7, -17],
            [-16, 3],
            [8, 20],
            [17, 43],
          ],
          "#8092b8",
          4,
        );
        for (let i = 0; i < 3; i++) {
          gem(
            c,
            -22 + i * 22,
            -10 + Math.sin(i) * 7,
            7,
            gate.id === "crystals"
              ? ["#80dbe4", "#ac94e8", "#d9c59c"][i]
              : "#6f8ca8",
          );
        }
        c.restore();
      }
    for (const n of cave.nodes)
      if (
        !cave.rooms.find((r) => r.id === n.room)?.optional ||
        trip.opened.includes(n.room)
      )
        this.node(
          c,
          n,
          t,
          trip.claimed.includes(n.id),
          controller.depositReady(n),
        );
    for (const hazard of controller.hazards) {
      const phase = controller.hazardPhase(hazard);
      c.save();
      c.translate(hazard.x, hazard.y);
      if (hazard.kind === "current") {
        const direction=hazard.phase<.5?-1:1;
        c.globalAlpha=.12;
        for(let band=0;band<3;band++) {
          c.strokeStyle='#8bd6e2';c.lineWidth=5-band;
          c.beginPath();
          for(let x=-85;x<=85;x+=5) {
            const y=(band-1)*23+Math.sin(x*.035-t*direction*1.5+band)*7;
            if(x===-85)c.moveTo(x,y);else c.lineTo(x,y);
          }
          c.stroke();
        }
        c.globalAlpha = 0.25;
        for (let i = 0; i < 6; i++) {
          const x = direction*(-70 + ((t * 55 + i * 21) % 140));
          line(
            c,
            [
              [x, -20 + (i % 3) * 17],
              [x + direction*27, -20 + (i % 3) * 17],
            ],
            "#86e6ef",
            1.4,
          );
        }
      } else if (hazard.kind === "thorns") {
        for (let i = 0; i < 5; i++)
          line(
            c,
            [
              [-28 + i * 13, 24],
              [-38 + i * 13, -7 - (i % 2) * 19],
              [-20 + i * 13, 3],
            ],
            phase > 0.7 ? "#e2ae92" : "#82949d",
            2,
          );
      } else if (phase > 0.7) {
        c.globalAlpha = phase < 0.9 ? 0.3 : 0.7;
        c.strokeStyle = phase < 0.9 ? "#d5b981" : "#e4a18c";
        c.setLineDash([4, 7]);
        c.beginPath();
        c.ellipse(0, 0, 32, 22, 0, 0, TAU);
        c.stroke();
        c.setLineDash([]);
        if (phase > 0.9) {
          if (hazard.kind === "vent")
            for (let i = 0; i < 7; i++)
              ellipse(c, Math.sin(i * 4 + t) * 14, -i * 12, 6, 12, "#b5e7f04a");
          else
            for (let i = 0; i < 4; i++)
              ellipse(
                c,
                Math.sin(i * 7) * 23,
                -80 + (((phase - 0.9) * 10 * 90 + i * 14) % 90),
                5 + (i % 2) * 3,
                7,
                "#65748d",
              );
        }
      }
      c.restore();
    }
    for (const f of fish)
      if (
        !trip.fishClaimed.includes(f.slot) &&
        (!f.wave || f.wave === event?.id) &&
        (!cave.rooms.find((r) => r.id === f.room)?.optional ||
          trip.opened.includes(f.room))
      ) {
        if(f.activity==='buried') {
          c.save();c.globalAlpha=.4;
          for(let i=0;i<5;i++) ellipse(c,f.x-10+i*5,f.y+9+Math.sin(t+i)*2,3,1.3,'#aaafa2');
          c.restore();continue;
        }
        c.save();
        c.translate(f.x, f.y);
        if(f.disguised) {
          c.shadowColor='#d9bbf2';c.shadowBlur=13;
          gem(c,0,0,12,'#c8a5ef');c.restore();continue;
        }
        c.globalAlpha=f.opacity??1;
        if(f.ecologyRole==='trickster'&&f.illusionStrength>.1) {
          for(let i=1;i<=3;i++) {
            c.save();c.translate(Math.cos(t*.7+i)*28*i,Math.sin(t*.7+i)*16*i);
            c.globalAlpha=.17*f.illusionStrength*(1-i*.15);
            c.scale((f.vx<0?-1:1)*f.artScale,f.artScale);
            drawHollowFish(c,f.species,reduced?0:t+f.phase+i,f.item);c.restore();
          }
        }
        if(f.carryingShiny) gem(c,5,9,3,'#e3cc96');
        c.rotate(f.angle * 0.12);
        c.scale((f.vx < 0 ? -1 : 1) * f.artScale, f.artScale);
        drawHollowFish(c, f.species, reduced ? 0 : t + f.phase, f.item);
        if(f.activity==='attached') ellipse(c,0,8,3,2,'#e3d7b8');
        c.restore();
      }
    if (controller.currentRoom === "celestial") {
      const stars = fish.filter(
        (f) => f.room === "celestial" && !trip.fishClaimed.includes(f.slot),
      );
      c.save();
      c.globalAlpha = 0.4;
      for (let i = 1; i < stars.length; i++) {
        line(
          c,
          [
            [stars[i - 1].x, stars[i - 1].y],
            [stars[i].x, stars[i].y],
          ],
          "#d9e2ff",
          0.7,
        );
        ellipse(c, stars[i].x, stars[i].y, 2, 2, "#fff4d9");
      }
      c.restore();
    }
    if (spirit) drawHollowSpirit(c, spirit.x, spirit.y, reduced ? 0 : t, 1.1);
    // The line follows the actual navigable route and bends around stone.
    line(
      c,
      controller.tether.map((p) => [p.x, p.y]),
      "#b9d6df66",
      1.2,
    );
    line(
      c,
      [
        [player.x, player.y - 14],
        [player.x, player.y + 5],
        [player.x - 8, player.y + 13],
        [player.x - 13, player.y + 8],
      ],
      "#d1e7eb",
      3,
    );
    ellipse(c, player.x, player.y - 6, 2.5, 2.5, "#fff4cc");
    for (let i = 0; i < controller.haul.length; i++) {
      const f = controller.haul[i];
      if (!f.species) continue;
      c.save();
      c.translate(
        player.x + 25 + (i % 3) * 22,
        player.y + 28 + Math.floor(i / 3) * 20,
      );
      c.scale(0.45, 0.45);
      drawHollowFish(c, f.species, t + i, f);
      c.restore();
    }
    if (controller.snag > 0) {
      c.strokeStyle = "#f1ce98";
      c.beginPath();
      c.arc(player.x, player.y, 22, 0, TAU);
      c.stroke();
    }
    // Soft peripheral darkness responds to the lantern. The center always stays readable.
    const light =
        420 +
        controller.level("hollowLantern") * 110 +
        (event?.id === "starlight" ? 120 : 0),
      shade = c.createRadialGradient(
        player.x,
        player.y,
        light * 0.32,
        player.x,
        player.y,
        light,
      );
    shade.addColorStop(0, "#02061400");
    shade.addColorStop(0.7, "#02061422");
    shade.addColorStop(1, "#020614d9");
    c.fillStyle = shade;
    c.fillRect(cam.x, cam.y, w / zoom, h / zoom);
    c.restore();
    const vignette = c.createLinearGradient(0, 0, 0, h);
    vignette.addColorStop(0, "#020815cc");
    vignette.addColorStop(0.25, "#02081500");
    vignette.addColorStop(0.8, "#02081500");
    vignette.addColorStop(1, "#020815d9");
    c.fillStyle = vignette;
    c.fillRect(0, 0, w, h);
  }
  map(canvas, controller) {
    const c = canvas.getContext("2d"),
      { cave, trip, player } = controller;
    canvas.width = 620;
    canvas.height = 390;
    const s = Math.min(600 / cave.width, 370 / cave.height);
    c.fillStyle = "#061325";
    c.fillRect(0, 0, 620, 390);
    c.save();
    c.translate(10, 10);
    c.scale(s, s);
    c.fillStyle = "#305270";
    for (const id of trip.mapCells || []) {
      const cell = Number(id),
        x = cell % cave.cols,
        y = Math.floor(cell / cave.cols);
      c.fillRect(x * 32, y * 32, 33, 33);
    }
    for (const r of cave.rooms)
      if (trip.explored.includes(r.id))
        ellipse(c, r.x, r.y, r.rx, r.ry, r.color + "80");
    ellipse(c, cave.start.x, cave.start.y, 18, 18, "#c7d9c6");
    ellipse(c, player.x, player.y, 24, 24, "#f2dc9f");
    c.restore();
  }
  entrance(c, trip, surfaceY, cameraY, w, time) {
    const x = trip.xFraction * w,
      y = surfaceY + trip.depth * 15 - cameraY;
    if (y < -200 || y > innerHeight + 200) return;
    c.save();
    c.translate(x, y);
    const side = trip.side === "left" ? -1 : 1;
    c.scale(side, 1);
    let g = c.createRadialGradient(0, 0, 8, 0, 0, 105);
    g.addColorStop(0, "#73d9dd44");
    g.addColorStop(1, "#487cbd00");
    c.fillStyle = g;
    c.fillRect(-120, -120, 240, 240);
    ellipse(c, 20, 13, 74, 85, "#172a44");
    ellipse(c, -2, 8, 37, 54, "#030e25");
    c.strokeStyle = "#657ca688";
    c.lineWidth = 7;
    c.beginPath();
    c.ellipse(0, 3, 43, 61, -0.14, Math.PI * 0.55, Math.PI * 1.5);
    c.stroke();
    for (let i = 0; i < 5; i++) {
      gem(
        c,
        25 + Math.sin(i * 4) * 30,
        32 + Math.cos(i * 2) * 40,
        6 + (i % 2) * 3,
        i % 2 ? "#a59ee1" : "#8adce7",
      );
      const a = time * 0.4 + i * 1.4;
      ellipse(
        c,
        -25 - Math.sin(a) * 25,
        -20 + Math.cos(a) * 40,
        1.4,
        1.4,
        "#9fe6f0",
      );
    }
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(-65 - i * 21, Math.sin(time + i) * 12);
      c.scale(0.27, 0.27);
      drawHollowFish(c, { id: "hollow_pebble_minnow" }, time + i, {});
      c.restore();
    }
    c.restore();
  }
}
