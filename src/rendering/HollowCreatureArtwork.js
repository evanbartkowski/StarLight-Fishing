import { HOLLOW_FISH_BY_ID } from "../../functions/shared/HollowCatalog.js";
const TAU = Math.PI * 2;
const oval = (ctx, x, y, rx, ry, fill, stroke = null) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
};
function ribbon(ctx, points, width, color) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}
function fin(ctx, x, y, sx, sy, color, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-7, -9, -26, -15 + Math.sin(t) * 3, -22, -2);
  ctx.quadraticCurveTo(-28, 13, -9, 7);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "#e9fbff70";
  ctx.lineWidth = 0.65;
  ctx.stroke();
  for (let i = 0; i < 3; i++)
    ribbon(
      ctx,
      [
        [0, 0],
        [-13 - i * 3, -6 + i * 5],
      ],
      0.45,
      "#f1faff65",
    );
  ctx.restore();
}
function sparkle(ctx, x, y, size, color) {
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.quadraticCurveTo(x, y - size * 0.2, x, y - size);
  ctx.quadraticCurveTo(x + size * 0.2, y, x + size, y);
  ctx.quadraticCurveTo(x, y + size * 0.2, x, y + size);
  ctx.quadraticCurveTo(x - size * 0.2, y, x - size, y);
  ctx.fillStyle = color;
  ctx.fill();
}
function eyes(ctx, x, y, size = 2, color = "#f4fffa") {
  oval(ctx, x, y, size + 1, size + 1, "#24344c");
  oval(ctx, x + 0.4, y - 0.3, size, size, color);
  oval(ctx, x + 0.9, y - 0.1, size * 0.45, size * 0.58, "#13243a");
  oval(ctx, x + size * 0.45, y - size * 0.4, 0.5, 0.5, "#fff");
}
function crystal(ctx, x, y, size, color) {
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size * 0.45, y - size * 0.35);
  ctx.lineTo(x + size * 0.35, y + size * 0.4);
  ctx.lineTo(x - size * 0.4, y + size * 0.3);
  ctx.lineTo(x - size * 0.5, y - size * 0.25);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ribbon(
    ctx,
    [
      [x, y - size],
      [x - size * 0.08, y + size * 0.35],
    ],
    0.65,
    "#f5f2ffb8",
  );
  ribbon(
    ctx,
    [
      [x - size * 0.45, y - size * 0.25],
      [x + size * 0.4, y - size * 0.35],
    ],
    0.5,
    "#ffffff70",
  );
}

// These are complete side-view creature drawings, shared by the cave, catch
// cards, field journal and aquarium. Every species owns its silhouette/detail.
export function drawHollowFish(ctx, species, time = 0, instance = {}) {
  const meta = HOLLOW_FISH_BY_ID.get(species?.id || species?.speciesId);
  if (!meta) return false;
  const [primary, secondary, accent] = instance.bodyColors || [
    meta.primaryColor,
    meta.secondaryColor,
    meta.finColor,
  ];
  const t = Number.isFinite(time) ? time : 0,
    w = Math.sin(t * 2.3),
    shape = meta.hollowShape;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (["epic", "legendary"].includes(meta.rarity) || shape === "wisp") {
    const halo = ctx.createRadialGradient(
      0,
      0,
      2,
      0,
      0,
      shape === "star" ? 62 : 48,
    );
    halo.addColorStop(0, secondary + "38");
    halo.addColorStop(1, secondary + "00");
    ctx.fillStyle = halo;
    ctx.fillRect(-65, -65, 130, 130);
  }
  const gradient = ctx.createLinearGradient(0, -16, 0, 17);
  gradient.addColorStop(0, secondary);
  gradient.addColorStop(0.42, primary);
  gradient.addColorStop(1, accent);
  const body = (rx = 25, ry = 12) =>
    oval(ctx, 0, 0, rx, ry, gradient, secondary + "a8");
  if (["eel", "serpent", "dragon"].includes(shape)) {
    const points = [];
    for (let i = 0; i < 14; i++) {
      const x = -60 + i * 6;
      points.push([
        x,
        Math.sin(t * 2 + i * 0.55) *
          (shape === "serpent" ? 7 : 5) *
          (1 - i / 18),
      ]);
    }
    ribbon(
      ctx,
      points,
      shape === "dragon" ? 15 : shape === "serpent" ? 12 : 9,
      accent,
    );
    ribbon(ctx, points, shape === "dragon" ? 11 : 7, primary);
    ribbon(
      ctx,
      points.map(([x, y]) => [x, y - 2]),
      2,
      secondary + "a0",
    );
    oval(ctx, 21, 0, 15, shape === "dragon" ? 8 : 6, gradient, secondary);
    eyes(ctx, 28, -2, 1.8);
    if (shape === "eel")
      for (let i = 0; i < 7; i++)
        oval(ctx, -42 + i * 9, Math.sin(t * 2 + i * 0.6) * 4, 1, 1, "#c4efff");
    if (shape === "serpent")
      for (let i = 0; i < 10; i++)
        crystal(
          ctx,
          -43 + i * 7,
          -5 + Math.sin(t * 2 + i * 0.5) * 4,
          3.5,
          accent,
        );
    if (shape === "dragon") {
      for (const sign of [-1, 1]) {
        ribbon(
          ctx,
          [
            [18, -4],
            [21, -18],
            [29, -25],
            [27, -17],
            [35, -20],
          ],
          1.8,
          secondary,
        );
        fin(ctx, -2, sign * 5, 0.7, sign * 0.8, accent, t);
      }
      for (let i = 0; i < 8; i++)
        crystal(
          ctx,
          -34 + i * 7,
          -9 + Math.sin(t * 2 + i * 0.4) * 3,
          4.5,
          secondary,
        );
      ribbon(
        ctx,
        [
          [32, 4],
          [44, 11 + w * 2],
          [52, 7],
        ],
        1.2,
        secondary,
      );
      ribbon(
        ctx,
        [
          [-56, 2],
          [-73, 10 + w * 4],
          [-81, 3],
        ],
        2,
        accent,
      );
      for (let i = 0; i < 6; i++)
        sparkle(ctx, -48 + i * 15, Math.sin(i * 1.9 + t) * 21, 1.3, secondary);
    }
  } else if (shape === "shrimp") {
    for (let i = 0; i < 6; i++) {
      const x = -20 + i * 6,
        y = Math.sin(i * 0.65) * -7;
      oval(ctx, x, y, 5.5, 6, gradient, secondary);
      if (i < 4)
        ribbon(
          ctx,
          [
            [x, y + 3],
            [x - 5, 15 + w * 2],
            [x - 8, 17],
          ],
          0.9,
          accent,
        );
    }
    fin(ctx, -25, 0, 0.5, 0.55, accent, t);
    oval(ctx, 20, -2, 9, 7, primary, secondary);
    eyes(ctx, 24, -6, 1.4);
    ribbon(
      ctx,
      [
        [25, -2],
        [38, -9 + w],
        [48, -6],
      ],
      0.75,
      secondary,
    );
    ribbon(
      ctx,
      [
        [24, -1],
        [36, 7 - w],
        [47, 4],
      ],
      0.7,
      secondary,
    );
    oval(ctx, 0, -9, 3.5, 3.5, "#9afbe5");
    sparkle(ctx, 0, -9, 2, "#fffef0");
  } else if (shape === "crab") {
    for (const sign of [-1, 1])
      for (let i = 0; i < 4; i++)
        ribbon(
          ctx,
          [
            [sign * (8 + i * 2), 4],
            [sign * (23 + i * 2), 9 + i * 2],
            [sign * (26 + i * 3), 18 + i],
          ],
          1.8,
          accent,
        );
    oval(ctx, 0, 1, 23, 14, gradient, secondary);
    for (const sign of [-1, 1]) {
      ribbon(
        ctx,
        [
          [sign * 16, -5],
          [sign * 29, -13],
          [sign * 34, -10],
        ],
        4,
        primary,
      );
      ctx.beginPath();
      ctx.arc(sign * 34, -13, 8, sign < 0 ? 0.4 : 2.4, sign < 0 ? 5.9 : 8.2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.stroke();
      ribbon(
        ctx,
        [
          [sign * 10, -8],
          [sign * 13, -17],
        ],
        1.4,
        primary,
      );
      eyes(ctx, sign * 13, -18, 1.6);
    }
    ribbon(
      ctx,
      [
        [-7, -3],
        [0, -9],
        [8, -3],
        [0, 4],
        [-7, -3],
      ],
      1,
      secondary,
    );
    ribbon(
      ctx,
      [
        [0, -9],
        [0, 8],
      ],
      1,
      secondary,
    );
  } else if (["salamander", "axolotl"].includes(shape)) {
    fin(ctx, -28, 1, 1.1, 0.55, accent, t);
    oval(ctx, -5, 2, 24, 9, gradient, secondary);
    oval(ctx, 18, 0, 13, 10, gradient, secondary);
    for (const side of [-1, 1])
      for (const x of [-15, 9]) {
        ribbon(
          ctx,
          [
            [x, side * 4],
            [x - 3, side * 12],
            [x + 4, side * 15],
          ],
          2,
          primary,
        );
        for (let i = 0; i < 3; i++)
          ribbon(
            ctx,
            [
              [x + 3, side * 14],
              [x + 8, side * (13 + i * 2)],
            ],
            0.7,
            secondary,
          );
      }
    if (shape === "axolotl")
      for (const side of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const x = 9 - i * 5,
            y = side * (14 + i * 2);
          ribbon(
            ctx,
            [
              [11, side * 4],
              [x, y],
            ],
            1.7,
            accent,
          );
          for (let j = 0; j < 3; j++)
            ribbon(
              ctx,
              [
                [x + ((11 - x) * j) / 4, side * (8 + j * 2)],
                [x - 5 + j, side * (12 + j * 2)],
              ],
              0.9,
              secondary,
            );
        }
    else
      for (let i = 0; i < 8; i++)
        oval(ctx, -19 + i * 5, -3, 1.2, 1.2, secondary);
    eyes(ctx, 22, -2, 1.7);
    ribbon(
      ctx,
      [
        [24, 4],
        [28, 3],
      ],
      0.7,
      secondary,
    );
  } else if (shape === "ray") {
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.bezierCurveTo(5, -12, -15, -38 - w * 5, -35, -29);
    ctx.quadraticCurveTo(-24, -7, -25, 0);
    ctx.quadraticCurveTo(-25, 8, -37, 30 + w * 4);
    ctx.bezierCurveTo(-10, 37, 9, 10, 24, 0);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1;
    ctx.stroke();
    ribbon(
      ctx,
      [
        [-21, 0],
        [-45, 3 + w * 3],
        [-71, 15 + w * 5],
      ],
      1.9,
      accent,
    );
    oval(ctx, 0, 0, 19, 7, primary);
    eyes(ctx, 13, -4, 1.6);
    for (let i = 0; i < 9; i++) {
      const x = Math.sin(i * 2.1) * 22,
        y = Math.cos(i * 1.7) * 20;
      oval(ctx, x, y, 1.2, 1.2, secondary);
    }
  } else if (shape === "nautilus") {
    oval(ctx, -7, -2, 23, 24, gradient, secondary);
    ctx.beginPath();
    for (let i = 0; i < 80; i++) {
      const a = i * 0.16,
        r = i * 0.27,
        x = -7 + Math.cos(a) * r,
        y = -2 + Math.sin(a) * r;
      if (!i) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * 0.7;
      ribbon(
        ctx,
        [
          [-7 + Math.cos(a) * 15, -2 + Math.sin(a) * 15],
          [-7 + Math.cos(a + 0.1) * 23, -2 + Math.sin(a + 0.1) * 23],
        ],
        0.7,
        secondary + "a0",
      );
    }
    oval(ctx, 15, 9, 12, 7, primary);
    eyes(ctx, 22, 6, 1.8);
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(23, 8 + i * 0.6);
      ctx.quadraticCurveTo(48, 5 + i * 2 + w * 3, 37 + i, 25 - i);
      ctx.strokeStyle = i % 2 ? accent : secondary;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  } else if (shape === "wisp" || shape === "star") {
    for (let i = 5; i >= 0; i--) {
      ctx.globalAlpha = 0.06 + i * 0.035;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.bezierCurveTo(
        -12,
        -15 - i * 2,
        -33,
        13 + Math.sin(t + i) * 7,
        -66 - i * 2,
        Math.sin(t * 2 + i) * 11,
      );
      ctx.bezierCurveTo(-36, 5, -15, 8 + i, 12, 0);
      ctx.fillStyle = i % 2 ? primary : accent;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    oval(ctx, 6, 0, 17, 8, gradient, secondary);
    eyes(ctx, 15, -1, 1.7);
    fin(ctx, -8, 0, 0.6, 0.7, accent, t);
    if (shape === "star") {
      sparkle(ctx, 1, -2, 22, primary);
      sparkle(ctx, 1, -2, 10, "#fff4d0");
      for (let i = 0; i < 8; i++) {
        const x = -60 + i * 11,
          y = Math.sin(i * 1.4 + t) * 18;
        sparkle(ctx, x, y, i % 2 ? 1.3 : 2.4, secondary);
        if (i < 7)
          ribbon(
            ctx,
            [
              [x, y],
              [x + 11, Math.sin((i + 1) * 1.4 + t) * 18],
            ],
            0.4,
            secondary + "70",
          );
      }
    }
  } else {
    const long = shape === "leviathan",
      round = shape === "guardian",
      rx = long
        ? 43
        : round
          ? 28
          : shape === "loach"
            ? 33
            : shape === "angler"
              ? 25
              : 23,
      ry = long
        ? 17
        : round
          ? 19
          : shape === "loach"
            ? 8
            : shape === "angler"
              ? 21
              : 12;
    fin(
      ctx,
      -rx + 2,
      0,
      shape === "guppy" ? 1.25 : long ? 1.1 : 0.8,
      shape === "guppy" ? 1.4 : long ? 1 : 0.8,
      accent,
      t,
    );
    body(rx, ry);
    fin(ctx, -1, ry * 0.55, 0.6, 0.7, accent, t + 0.8);
    fin(ctx, -8, -ry * 0.6, 0.65, -0.65, accent, t);
    if (shape === "minnow")
      for (let i = 0; i < 8; i++)
        oval(ctx, -16 + i * 4, ((i % 3) - 1) * 3, 1.2, 0.9, accent);
    if (shape === "blind") {
      for (let i = 0; i < 7; i++)
        oval(ctx, -10 + i * 5, -2, 0.65, 0.65, accent);
      ribbon(
        ctx,
        [
          [19, 5],
          [27, 8],
          [30, 12],
        ],
        0.65,
        accent,
      );
    } else
      eyes(
        ctx,
        rx * 0.66,
        -ry * 0.24,
        shape === "angler" ? 3 : long ? 2.3 : 1.8,
      );
    if (shape === "loach") {
      for (let i = 0; i < 7; i++) {
        const x = -21 + i * 6;
        ribbon(
          ctx,
          [
            [x, -5],
            [x - 3, -12],
            [x + 1, -9],
          ],
          1.5,
          "#91bca0",
        );
      }
      for (const y of [1, 4])
        ribbon(
          ctx,
          [
            [28, y],
            [38, y + 6 + w],
          ],
          0.7,
          secondary,
        );
    }
    if (shape === "guppy")
      for (let i = 0; i < 6; i++)
        ribbon(
          ctx,
          [
            [-26, 0],
            [-45, -16 + i * 6],
          ],
          0.7,
          secondary,
        );
    if (shape === "crystal")
      for (let i = 0; i < 7; i++)
        crystal(
          ctx,
          -17 + i * 5,
          -8 + (i % 2) * 3,
          7 + (i % 3) * 2,
          i % 2 ? accent : secondary,
        );
    if (shape === "koi") {
      for (let i = 0; i < 5; i++)
        oval(
          ctx,
          -15 + i * 7,
          Math.sin(i * 2) * 5,
          4,
          3,
          i % 2 ? secondary : accent,
        );
      ribbon(
        ctx,
        [
          [17, 6],
          [32, 13 + w],
        ],
        0.8,
        secondary,
      );
    }
    if (shape === "perch") {
      ctx.globalAlpha = 0.5;
      for (let i = 0; i < 7; i++)
        ribbon(
          ctx,
          [
            [-15 + i * 5, -7],
            [-18 + i * 5, 6],
          ],
          0.75,
          secondary,
        );
      ctx.globalAlpha = 1;
      for (let i = 0; i < 5; i++) crystal(ctx, -12 + i * 6, -12, 4, accent);
    }
    if (shape === "angler") {
      ctx.beginPath();
      ctx.moveTo(12, -15);
      ctx.bezierCurveTo(13, -37, 40, -35, 37, -18 + w * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      crystal(ctx, 37, -17 + w * 2, 6, secondary);
      for (let i = 0; i < 4; i++)
        ribbon(
          ctx,
          [
            [20 + i * 2, 5],
            [22 + i * 2, 1],
            [24 + i * 2, 5],
          ],
          0.7,
          "#f3e8ff",
        );
    }
    if (long) {
      for (let i = 0; i < 10; i++) {
        const x = -30 + i * 6;
        ribbon(
          ctx,
          [
            [x, -13],
            [x - 4, -19 - (i % 3)],
            [x + 2, -13],
          ],
          1.4,
          secondary,
        );
      }
      ribbon(
        ctx,
        [
          [32, 8],
          [45, 17 + w * 3],
          [55, 13],
        ],
        1,
        secondary,
      );
      for (let i = 0; i < 9; i++) oval(ctx, -26 + i * 7, -2, 1.2, 2.1, accent);
    }
    if (round) {
      for (let i = 0; i < 5; i++)
        crystal(
          ctx,
          -12 + i * 6,
          -17,
          9 + Math.sin(i * 0.8) * 4,
          i % 2 ? secondary : accent,
        );
      for (let i = 0; i < 5; i++)
        ribbon(
          ctx,
          [
            [-13 + i * 7, -5],
            [-16 + i * 7, 4],
            [-11 + i * 7, 7],
          ],
          0.8,
          secondary,
        );
    }
  }
  if (instance.crown === "gold" || instance.crown === "silver") {
    ctx.fillStyle = instance.crown === "gold" ? "#e9c975" : "#d5e3ec";
    ctx.beginPath();
    ctx.moveTo(-5, -28);
    ctx.lineTo(-8, -37);
    ctx.lineTo(-1, -33);
    ctx.lineTo(4, -40);
    ctx.lineTo(8, -32);
    ctx.lineTo(15, -36);
    ctx.lineTo(12, -27);
    ctx.closePath();
    ctx.fill();
  }
  if (
    meta.rarity === "legendary" &&
    globalThis.__starlightSettings?.disableLegendaryRainbowLights !== true
  )
    for (let i = 0; i < 5; i++)
      sparkle(
        ctx,
        Math.cos(t * 0.4 + i * 1.26) * 45,
        Math.sin(t * 0.4 + i * 1.26) * 30,
        1.4,
        secondary,
      );
  ctx.restore();
  return true;
}

export function drawHollowSpirit(ctx, x, y, time = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawHollowFish(ctx, { id: "hollow_forgotten_wispfish" }, time);
  ctx.restore();
}
