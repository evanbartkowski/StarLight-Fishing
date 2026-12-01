import {
  HOLLOW_VERSION,
  HOLLOW_ROOMS,
  HOLLOW_SECRET_IDS,
  HOLLOW_EVENTS,
  HOLLOW_CRYSTALS,
} from "./HollowCatalog.js";

export const HOLLOW_TILE = 32,
  HOLLOW_WIDTH = 3264,
  HOLLOW_HEIGHT = 2048;
const clamp = (n, a, b) => Math.max(a, Math.min(b, Number.isFinite(n) ? n : a));
export function hollowRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let n = state;
    n = Math.imul(n ^ (n >>> 15), n | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}
export function hollowSeed(seed, salt) {
  let n = (seed >>> 0) ^ 0x9e3779b9;
  for (const c of String(salt)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return n >>> 0;
}
const list = (value, allowed, limit = 256) =>
  [
    ...new Set(
      Array.isArray(value)
        ? value.filter(
            (v) => typeof v === "string" && (!allowed || allowed.includes(v)),
          )
        : [],
    ),
  ].slice(0, limit);
export function createHollowState(seed = 1) {
  return {
    version: HOLLOW_VERSION,
    seed: seed >>> 0 || 1,
    serial: 0,
    misses: 0,
    expedition: null,
    discoveredRooms: [],
    secrets: [],
    relics: [],
    crystals: [],
    fishCaught: [],
    lore: [],
    fragments: 0,
    eggs: [],
    unlocks: [],
    lastWishDay: -1,
    wishLuckUntil: 0,
    stats: {
      visits: 0,
      deepest: 0,
      treasures: 0,
      currents: 0,
      guardian: 0,
      crystals: 0,
      eggs: 0,
    },
  };
}
export function normalizeHollow(raw, seed = 1) {
  const result = createHollowState(seed);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return result;
  result.seed = Number(raw.seed) >>> 0 || result.seed;
  result.serial = Math.floor(clamp(raw.serial, 0, 1e9));
  result.misses = Math.floor(clamp(raw.misses, 0, 100));
  const roomIds = [...HOLLOW_ROOMS.map((r) => r.id), ...HOLLOW_SECRET_IDS];
  for (const key of [
    "discoveredRooms",
    "secrets",
    "relics",
    "crystals",
    "fishCaught",
    "lore",
    "unlocks",
  ])
    result[key] = list(
      raw[key],
      key === "discoveredRooms"
        ? roomIds
        : key === "secrets"
          ? HOLLOW_SECRET_IDS
          : key === "crystals"
            ? HOLLOW_CRYSTALS
            : null,
    );
  result.fragments = Math.floor(clamp(raw.fragments, 0, 9999));
  result.lastWishDay = Math.floor(clamp(raw.lastWishDay, -1, 1e7));
  result.wishLuckUntil = clamp(raw.wishLuckUntil, 0, 1e15);
  for (const key of Object.keys(result.stats))
    result.stats[key] = Math.floor(clamp(raw.stats?.[key], 0, 1e8));
  result.eggs = Array.isArray(raw.eggs)
    ? raw.eggs
        .filter(
          (e) =>
            e && typeof e.id === "string" && typeof e.speciesId === "string",
        )
        .slice(0, 40)
        .map((e) => ({
          id: e.id.slice(0, 100),
          speciesId: e.speciesId.slice(0, 100),
          seconds: clamp(e.seconds, 0, 300),
          hatched: !!e.hatched,
        }))
    : [];
  const trip = raw.expedition;
  if (
    trip &&
    typeof trip === "object" &&
    Number.isInteger(trip.seed) &&
    trip.serial > 0
  ) {
    result.expedition = {
      ...trip,
      seed: trip.seed >>> 0,
      serial: Math.floor(clamp(trip.serial, 1, 1e9)),
      present: !!trip.present,
      side: trip.side === "left" ? "left" : "right",
      depth: clamp(trip.depth, 1, 43),
      xFraction: clamp(trip.xFraction, 0.07, 0.93),
      elapsed: clamp(trip.elapsed, 0, 86400),
      entered: !!trip.entered,
      inCave: !!trip.inCave,
      mapCells: list(trip.mapCells, null, 6500),
      haulIds: list(trip.haulIds, null, 100),
      spiritProgress: clamp(trip.spiritProgress, 0, 86400),
      claimed: list(trip.claimed, null, 1000),
      fishClaimed: list(trip.fishClaimed, null, 200),
      opened: list(trip.opened, HOLLOW_SECRET_IDS),
      explored: list(trip.explored, roomIds),
      puzzle: Array.isArray(trip.puzzle)
        ? trip.puzzle
            .filter((n) => Number.isInteger(n) && n >= 0 && n < 3)
            .slice(0, 3)
        : [],
      deposits:
        trip.deposits && typeof trip.deposits === "object" ? trip.deposits : {},
      hazards:
        trip.hazards && typeof trip.hazards === "object" ? trip.hazards : {},
      player:
        trip.player &&
        Number.isFinite(trip.player.x) &&
        Number.isFinite(trip.player.y)
          ? {
              x: clamp(trip.player.x, 0, HOLLOW_WIDTH),
              y: clamp(trip.player.y, 0, HOLLOW_HEIGHT),
            }
          : null,
    };
  }
  return result;
}

export function beginHollowExpedition(
  state,
  { sea = 1, maxDepth = 45, hookDepth = 45, now = Date.now() } = {},
) {
  if (sea !== 1) return null;
  if (state.expedition) return state.expedition;
  const serial = ++state.serial,
    seed = hollowSeed(state.seed, `expedition:${serial}`),
    rng = hollowRandom(seed);
  const probability = Math.min(
    0.32,
    0.1 + Math.max(0, state.misses - 6) * 0.014,
  );
  const present = rng() < probability,
    side = rng() < 0.5 ? "left" : "right";
  const upper = Math.max(8, Math.min(43, maxDepth - 2, hookDepth - 0.5)),
    shallow = rng() < 0.16;
  const depth = Math.min(
    upper,
    Math.round(
      shallow
        ? 8 + rng() * Math.min(10, upper - 8)
        : 8 + (upper - 8) * rng() ** 0.4,
    ),
  );
  state.expedition = {
    version: HOLLOW_VERSION,
    serial,
    seed,
    present,
    side,
    depth,
    xFraction: side === "left" ? 0.09 + rng() * 0.07 : 0.84 + rng() * 0.07,
    startedAt: now,
    mapCells: [],
    haulIds: [],
    spiritProgress: 0,
    elapsed: 0,
    entered: false,
    inCave: false,
    claimed: [],
    fishClaimed: [],
    opened: [],
    explored: [],
    puzzle: [],
    deposits: {},
    hazards: {},
    player: null,
  };
  return state.expedition;
}
export function endHollowExpedition(state) {
  if (!state.expedition) return;
  state.misses = state.expedition.entered ? 0 : Math.min(100, state.misses + 1);
  state.expedition = null;
}
export function claimHollowNode(state, id) {
  const trip = state.expedition;
  if (!trip?.present || trip.claimed.includes(id)) return false;
  trip.claimed.push(id);
  return true;
}
export function offerHollowWish(state, wallet, now = Date.now()) {
  const day = Math.floor(now / 86400000);
  if (state.lastWishDay >= day || wallet.coins < 75) return null;
  const rng = hollowRandom(hollowSeed(state.seed, `wish:${day}`)),
    roll = rng();
  const gift =
    roll < 0.65
      ? { kind: "luck", durationMs: 600000 }
      : roll < 0.85
        ? { kind: "message", lore: "mirror" }
        : {
            kind: "item",
            id: "hollow_wishing_pearl",
            name: "The Quiet Wish",
            value: 90,
          };
  wallet.coins -= 75;
  state.lastWishDay = day;
  if (gift.kind === "luck") state.wishLuckUntil = now + gift.durationMs;
  return gift;
}

function segmentDistance(x, y, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    t = clamp(
      ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1),
      0,
      1,
    );
  return Math.hypot(x - a.x - dx * t, y - a.y - dy * t);
}
export function hollowPrimitiveWater(cave, x, y, padding = 0) {
  if (
    x < 32 + padding ||
    y < 32 + padding ||
    x > cave.width - 32 - padding ||
    y > cave.height - 32 - padding
  )
    return false;
  let inside = false;
  for (const room of cave.rooms)
    if (
      ((x - room.x) / (room.rx - padding)) ** 2 +
        ((y - room.y) / (room.ry - padding)) ** 2 <
      1
    ) {
      inside = true;
      break;
    }
  if (!inside)
    for (const tunnel of cave.tunnels) {
      for (let index = 1; index < tunnel.points.length; index++)
        if (
          segmentDistance(
            x,
            y,
            tunnel.points[index - 1],
            tunnel.points[index],
          ) <
          tunnel.radius - padding
        ) {
          inside = true;
          break;
        }
      if (inside) break;
    }
  if (!inside) return false;
  return !cave.obstacles.some(
    (o) => Math.hypot(x - o.x, y - o.y) < o.r + padding,
  );
}
export function isHollowWater(cave, x, y, radius = 0) {
  const cx = Math.floor(x / HOLLOW_TILE),
    cy = Math.floor(y / HOLLOW_TILE);
  if (cave.grid[cy]?.[cx] !== ".") return false;
  if (radius <= 0) return true;
  return (
    cave.grid[Math.floor((y - radius) / HOLLOW_TILE)]?.[
      Math.floor((x - radius) / HOLLOW_TILE)
    ] === "." &&
    cave.grid[Math.floor((y + radius) / HOLLOW_TILE)]?.[
      Math.floor((x + radius) / HOLLOW_TILE)
    ] === "." &&
    cave.grid[Math.floor((y - radius) / HOLLOW_TILE)]?.[
      Math.floor((x + radius) / HOLLOW_TILE)
    ] === "." &&
    cave.grid[Math.floor((y + radius) / HOLLOW_TILE)]?.[
      Math.floor((x - radius) / HOLLOW_TILE)
    ] === "."
  );
}
export function hollowCell(cave, point) {
  return (
    Math.floor(point.y / HOLLOW_TILE) * cave.cols +
    Math.floor(point.x / HOLLOW_TILE)
  );
}
export function hollowBlockedCells(cave, opened = []) {
  const cells = new Set(),
    rooms = cave.rooms.filter((r) => r.optional && !opened.includes(r.id));
  for (let y = 0; y < cave.rows; y++)
    for (let x = 0; x < cave.cols; x++) {
      const px = (x + 0.5) * HOLLOW_TILE,
        py = (y + 0.5) * HOLLOW_TILE;
      if (
        rooms.some(
          (r) =>
            ((px - r.x) / (r.rx + 6)) ** 2 + ((py - r.y) / (r.ry + 6)) ** 2 < 1,
        )
      )
        cells.add(y * cave.cols + x);
    }
  return cells;
}
export function findHollowPath(cave, from, to, blocked = null) {
  const start = hollowCell(cave, from),
    goal = hollowCell(cave, to),
    total = cave.cols * cave.rows;
  if (start < 0 || goal < 0 || start >= total || goal >= total) return [];
  const parents = new Int32Array(total);
  parents.fill(-1);
  const queue = new Int32Array(total);
  let head = 0,
    tail = 0;
  queue[tail++] = start;
  parents[start] = start;
  while (head < tail) {
    const cell = queue[head++];
    if (cell === goal) break;
    const x = cell % cave.cols,
      y = Math.floor(cell / cave.cols);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx,
        ny = y + dy,
        next = ny * cave.cols + nx;
      if (
        nx < 0 ||
        nx >= cave.cols ||
        ny < 0 ||
        ny >= cave.rows ||
        parents[next] !== -1 ||
        cave.grid[ny][nx] !== "." ||
        blocked?.has(next)
      )
        continue;
      parents[next] = cell;
      queue[tail++] = next;
    }
  }
  if (parents[goal] === -1) return [];
  const path = [];
  let cell = goal;
  while (cell !== start) {
    path.push({
      x: ((cell % cave.cols) + 0.5) * HOLLOW_TILE,
      y: (Math.floor(cell / cave.cols) + 0.5) * HOLLOW_TILE,
    });
    cell = parents[cell];
  }
  path.push({ x: from.x, y: from.y });
  path.reverse();
  path.push({ x: to.x, y: to.y });
  return path;
}
export function hollowSegmentClear(cave, a, b, radius = 8) {
  const steps = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / 10);
  for (let i = 0; i <= steps; i++) {
    const t = steps ? i / steps : 0;
    if (
      !isHollowWater(cave, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, radius)
    )
      return false;
  }
  return true;
}

export function generateHollow(seed) {
  const rng = hollowRandom(hollowSeed(seed, "layout")),
    between = (a, b) => a + (b - a) * rng();
  const cave = {
    version: HOLLOW_VERSION,
    seed: seed >>> 0,
    width: HOLLOW_WIDTH,
    height: HOLLOW_HEIGHT,
    cols: HOLLOW_WIDTH / HOLLOW_TILE,
    rows: HOLLOW_HEIGHT / HOLLOW_TILE,
    rooms: [],
    tunnels: [],
    obstacles: [],
    nodes: [],
    gates: [],
    grid: [],
    start: { x: 240, y: 520 },
  };
  const positions = [
    [240, 520, 200, 175],
    [850, 450, 245, 205],
    [1450, 920, 270, 230],
    [2070, 1300, 245, 205],
    [2810, 1430, 280, 235],
  ];
  for (let i = 0; i < 5; i++) {
    const [x, y, rx, ry] = positions[i];
    cave.rooms.push({
      ...HOLLOW_ROOMS[i],
      x: i ? x + between(-85, 85) : x,
      y: i ? y + between(-100, 100) : y,
      rx: rx + between(-16, 20),
      ry: ry + between(-12, 15),
      optional: false,
    });
  }
  const connect = (a, b, radius = 70, gate = null) => {
    const mid = (a.x + b.x) / 2 + between(-55, 55),
      points = [
        { x: a.x, y: a.y },
        { x: mid, y: a.y },
        { x: mid, y: b.y },
        { x: b.x, y: b.y },
      ];
    cave.tunnels.push({
      id: `tunnel-${cave.tunnels.length}`,
      points,
      radius,
      gate,
    });
    if (gate) {
      const point = points[2];
      cave.gates.push({ id: gate, x: (point.x + b.x) / 2, y: b.y, room: b.id });
    }
  };
  for (let i = 1; i < 5; i++)
    connect(cave.rooms[i - 1], cave.rooms[i], i > 2 ? 62 : 76);
  const optional = [
    ["crack", 0, 470, 1160, 1],
    ["crystals", 1, 1160, 175, 1],
    ["statue", 2, 1360, 1640, 0.8],
    ["relic_door", 3, 2280, 540, 0.72],
    ["spirit", 1, 770, 1640, 0.7],
    ["celestial", 4, 2820, 400, 0.03],
  ];
  for (const [id, parent, x, y, chance] of optional) {
    if (rng() > chance) continue;
    const room = {
      id,
      name: {
        crack: "The Luminous Fissure",
        crystals: "The Threefold Vault",
        statue: "The Garden Behind Stone",
        relic_door: "The Keeper's Archive",
        spirit: "The Lanternfish Passage",
        celestial: "The Unfallen Sky",
      }[id],
      x: x + between(-45, 45),
      y: y + between(-45, 45),
      rx: between(140, 165),
      ry: between(110, 140),
      deep: parent,
      color: HOLLOW_ROOMS[parent].color,
      optional: true,
    };
    cave.rooms.push(room);
    connect(cave.rooms[parent], room, 60, id);
  }
  // A broad alternate route makes the deeper sections a choice, not a trap.
  const a = cave.rooms[1],
    b = cave.rooms[3],
    lower = 1900 + between(-15, 15);
  cave.tunnels.push({
    id: "the-long-way",
    points: [
      { x: a.x, y: a.y },
      { x: a.x - 120, y: lower },
      { x: b.x, y: lower },
      { x: b.x, y: b.y },
    ],
    radius: 66,
    alternate: true,
  });
  for (const room of cave.rooms.filter((r) => !r.optional))
    for (let i = 0; i < 2; i++) {
      const angle = between(0, Math.PI * 2),
        distance = between(0.55, 0.72);
      cave.obstacles.push({
        id: `pillar-${room.id}-${i}`,
        x: room.x + Math.cos(angle) * room.rx * distance,
        y: room.y + Math.sin(angle) * room.ry * distance,
        r: between(21, 32),
        kind: i ? "stalagmite" : "pillar",
      });
    }
  for (let y = 0; y < cave.rows; y++) {
    let row = "";
    for (let x = 0; x < cave.cols; x++)
      row += hollowPrimitiveWater(
        cave,
        (x + 0.5) * HOLLOW_TILE,
        (y + 0.5) * HOLLOW_TILE,
        7,
      )
        ? "."
        : "#";
    cave.grid.push(row);
  }
  const freePoint = (room, index) => {
    for (let attempt = 0; attempt < 50; attempt++) {
      const angle = between(0, Math.PI * 2),
        distance = between(0.12, 0.55),
        x = room.x + Math.cos(angle) * room.rx * distance,
        y = room.y + Math.sin(angle) * room.ry * distance;
      if (isHollowWater(cave, x, y, 12)) return { x, y };
    }
    return { x: room.x, y: room.y };
  };
  for (const room of cave.rooms) {
    const kinds = room.optional
      ? ["treasure", "crystal"]
      : ["treasure", "crystal", "relic"];
    for (let index = 0; index < kinds.length; index++)
      cave.nodes.push({
        id: `${room.id}:${index}`,
        room: room.id,
        kind: kinds[index],
        ...freePoint(room, index),
        seed: hollowSeed(seed, `${room.id}:${index}`),
        crystal: HOLLOW_CRYSTALS[(room.deep + index) % 3],
        relic: room.optional ? null : room.id,
      });
  }
  const add = (kind, roomId, id) => {
    const room = cave.rooms.find((r) => r.id === roomId);
    if (room)
      cave.nodes.push({
        id,
        room: roomId,
        kind,
        ...freePoint(room, cave.nodes.length),
        seed: hollowSeed(seed, id),
      });
  };
  add("shrine", "sanctuary", "wishing-shrine");
  add("mirror", "heart", "celestial-mirror");
  add("journal", "heart", "grandfathers-letter");
  add("merchant", "statue", "hermit-merchant");
  if (!cave.nodes.some((n) => n.kind === "merchant"))
    add("merchant", "sanctuary", "hermit-merchant");
  if (rng() < 0.24)
    add("egg", rng() < 0.5 ? "grotto" : "sanctuary", "cave-egg");
  add("bottle", "entrance", "bottled-poem");
  const env = hollowRandom(hollowSeed(seed, "events"));
  cave.eventOffset = Math.floor(env() * HOLLOW_EVENTS.length);
  cave.eventPhase = env() * 20;
  cave.puzzleOrder = [0, 1, 2];
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cave.puzzleOrder[i], cave.puzzleOrder[j]] = [
      cave.puzzleOrder[j],
      cave.puzzleOrder[i],
    ];
  }
  cave.specialStar = hollowRandom(hollowSeed(seed, "fallen-star"))() < 0.035;
  return cave;
}
export function validateHollow(cave) {
  const problems = [];
  if (!isHollowWater(cave, cave.start.x, cave.start.y))
    problems.push("unsafe entrance");
  for (const room of cave.rooms) {
    if (!findHollowPath(cave, cave.start, room).length)
      problems.push(`unreachable ${room.id}`);
  }
  for (const node of cave.nodes)
    if (!isHollowWater(cave, node.x, node.y))
      problems.push(`unsafe node ${node.id}`);
  return problems;
}
export function hollowEvent(cave, elapsed) {
  const cycle = 180,
    phase = (elapsed + cave.eventPhase) % cycle;
  if (phase < 95) return null;
  return HOLLOW_EVENTS[
    (cave.eventOffset + Math.floor((elapsed + cave.eventPhase) / cycle)) %
      HOLLOW_EVENTS.length
  ];
}
