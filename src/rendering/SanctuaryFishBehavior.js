const hash = text => {
  let n = 2166136261;
  for (const c of String(text)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return n >>> 0;
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const profiles = {
  seahorse: { family: 'seahorse', kinds: ['hitch', 'inspect', 'hover', 'rest', 'explore'], speed: 28, school: 0 },
  jelly: { family: 'jelly', kinds: ['pulse', 'rise', 'drift', 'hover'], speed: 22, school: 0.35 },
  hunter: { family: 'hunter', kinds: ['figure8', 'burst', 'explore', 'glide'], speed: 56, school: 0.15 },
  leviathan: { family: 'leviathan', kinds: ['glide', 'soar', 'explore'], speed: 30, school: 0.1 },
  enchanted: { family: 'enchanted', kinds: ['arch_glide', 'inspect', 'serene_hover', 'play'], speed: 33, school: 0 },
  ray: { family: 'ray', kinds: ['soar', 'skim', 'glide', 'rest'], speed: 35, school: 0.2 },
  bottom: { family: 'bottom', kinds: ['forage', 'burrow_peek', 'inspect', 'rest'], speed: 25, school: 0 },
  turtle: { family: 'turtle', kinds: ['breach', 'glide', 'inspect', 'rest'], speed: 28, school: 0 },
  octopus: { family: 'octopus', kinds: ['ink_jet', 'forage', 'inspect', 'explore'], speed: 29, school: 0 },
  school: { family: 'school', kinds: ['figure8', 'curious_glass', 'school-pass', 'play', 'explore'], speed: 40, school: 1 },
};

export function fishBehaviorProfile(actor) {
  if (actor.movementProfile) return actor.movementProfile;
  const identity = [actor.item?.speciesId, actor.fish?.species?.shape, actor.fish?.species?.id].join(' ').toLowerCase();
  const family = /seahorse|sea_horse/.test(identity) ? 'seahorse'
    : /jelly|medusa/.test(identity) ? 'jelly'
    : /octopus|squid|cuttle/.test(identity) ? 'octopus'
    : /ray|manta|skate/.test(identity) ? 'ray'
    : /turtle|tortoise/.test(identity) ? 'turtle'
    : /mermaid|siren|nymph|unicorn|phoenix|dragon|kirin/.test(identity) ? 'enchanted'
    : /whale|leviathan/.test(identity) ? 'leviathan'
    : /crab|lobster|snail|clam|flounder|sole|goby|catfish|eel/.test(identity) ? 'bottom'
    : /tuna|shark|marlin|swordfish|barracuda|dolphin/.test(identity) ? 'hunter'
    : 'school';
  return (actor.movementProfile = profiles[family]);
}

export function fishSwimBounds(actor, tank) {
  const tx = tank?.x || 0;
  const ty = tank?.y || 0;
  const tw = Math.max(120, tank?.w || 640);
  const th = Math.max(100, tank?.h || 400);
  const radius = Math.max(12, actor?.radius || 20);
  const padX = Math.min(tw * 0.22, Math.max(20, radius * 0.8 + 10));
  const padTop = Math.min(th * 0.26, Math.max(th * 0.19, radius * 0.65 + 10));
  const padBottom = Math.min(th * 0.24, Math.max(th * 0.16, radius * 0.65 + 10));
  const minX = tx + padX;
  const maxX = Math.max(minX + 12, tx + tw - padX);
  const minY = ty + padTop;
  const maxY = Math.max(minY + 12, ty + th - padBottom);
  return { tx, ty, tw, th, minX, maxX, minY, maxY, safeW: maxX - minX, safeH: maxY - minY };
}

export function fishBehavior(actor, actors, t, w, h, { reduced = false, feeding = false, editing = false, placements = [], night = 0, tank = null } = {}) {
  const profile = fishBehaviorProfile(actor);
  const seed = hash(actor.id);
  const isMermaid = actor.fish?.species?.shape === 'mermaid';
  const bounds = fishSwimBounds(actor, tank || { x: 0, y: 0, w, h });
  const { tx, ty, tw, th, minX, maxX, minY, maxY, safeW, safeH } = bounds;

  // Maintain a stable cruise direction that turns decisively well before the glass walls.
  if (actor.cruiseDir !== 1 && actor.cruiseDir !== -1) {
    actor.cruiseDir = Math.abs(actor.vx) >= 2 ? Math.sign(actor.vx) : (actor.fish?.direction || (seed % 2 ? 1 : -1));
  }
  const edgeTurnMargin = Math.min(safeW * 0.18, Math.max(18, (actor.radius || 20) * 0.9));
  if (actor.x <= minX + edgeTurnMargin) actor.cruiseDir = 1;
  else if (actor.x >= maxX - edgeTurnMargin) actor.cruiseDir = -1;

  const targetBandY = isMermaid
    ? clamp(ty + th * (0.34 + (seed % 26) / 100), minY + 6, maxY - 6)
    : clamp(ty + th * (0.26 + (seed % 44) / 100), minY + 6, maxY - 6);
  const calmAx = actor.cruiseDir * (isMermaid ? 18 : 15);
  const calmAy = (targetBandY - actor.y) * 0.34 + Math.sin(t * 0.55 + seed) * (isMermaid ? 2.2 : 3.2);
  const calm = {
    ax: calmAx,
    ay: calmAy,
    speedScale: feeding ? 1.15 : 1 + night * (profile.family === 'jelly' ? 0.12 : -0.1),
    maxSpeed: profile.speed,
    resting: false,
  };

  if (!Number.isFinite(actor.nextBehaviorAt) || actor.nextBehaviorAt - t > 60 || actor.nextBehaviorAt < t - 60) {
    actor.nextBehaviorAt = t + 3 + (seed % 12);
  }
  if (reduced || feeding || editing) {
    actor.behavior = null;
    actor.nextBehaviorAt = t + 6 + (seed % 14);
    return calm;
  }
  if (actor.behavior && (t >= actor.behavior.until || !Number.isFinite(actor.behavior.until) || actor.behavior.until - t > 60)) {
    actor.behavior = null;
    actor.nextBehaviorAt = t + 7 + (hash(seed + ':' + (actor.behaviorCount || 0)) % 16);
  }
  if (!actor.behavior && t >= actor.nextBehaviorAt) {
    const count = actors.filter(a => a.behavior).length;
    const limit = Math.min(6, Math.max(2, Math.ceil(actors.length / 4)));
    if (count >= limit) {
      actor.nextBehaviorAt = t + 2.5 + (seed % 4);
      return calm;
    }
    const n = hash(seed + ':' + (actor.behaviorCount = (actor.behaviorCount || 0) + 1));
    const partner = actors.find(a => a !== actor && a.fish && a.item.speciesId === actor.item.speciesId);
    const kind = profile.kinds[n % profile.kinds.length];
    const decor = placements.length ? placements[n % placements.length] : null;
    const towardRight = actor.x < tx + tw * 0.5;
    actor.behavior = {
      kind,
      start: t,
      until: t + (kind === 'burst' ? 2.6 : kind === 'rest' ? 6 + (n % 4) : 5 + (n % 5)),
      seed: n,
      partner: partner?.id,
      decorId: decor?.id,
      decorX: decor?.x,
      decorY: decor?.y,
      lapEdge: towardRight ? 0.78 : 0.22,
    };
  }

  const b = actor.behavior;
  if (!b) return calm;

  const span = Math.max(0.1, b.until - b.start);
  const phase = clamp((t - b.start) / span, 0, 1);
  // Flip lap direction smoothly if the fish reaches its destination early so it never parks at the edge
  const targetEdgeX = tx + tw * (b.lapEdge ?? 0.5);
  if (['glide', 'burst', 'explore'].includes(b.kind) && Math.abs(actor.x - targetEdgeX) < Math.max(28, safeW * 0.1)) {
    b.lapEdge = b.lapEdge > 0.5 ? 0.2 : 0.8;
  }

  const edge = b.lapEdge ?? (b.seed % 2 ? 0.78 : 0.22);
  let x = tx + tw * edge;
  let y = ty + th * (isMermaid ? (0.35 + (b.seed % 26) / 100) : (0.30 + (b.seed % 34) / 100));
  let force = 19;
  let speedScale = 1;

  const decorWorldX = Number.isFinite(b.decorX) ? clamp(tx + b.decorX * tw, minX + 12, maxX - 12) : null;
  const decorWorldY = Number.isFinite(b.decorY) ? clamp(ty + b.decorY * th - Math.min(54, th * 0.14), minY + 10, maxY - 10) : null;

  if (isMermaid) {
    // Mermaids vary between wide arch glides, landmark curiosity, playful loops & tranquil mid-tank poise.
    const lapX = tx + tw * (b.lapEdge ?? edge);
    if (b.kind === 'play') {
      const p = actors.find(a => a.id === b.partner);
      x = (p?.x || lapX) + Math.cos(phase * Math.PI * 2) * safeW * 0.18;
      y = (p?.y || (ty + th * 0.46)) + Math.sin(phase * Math.PI * 2) * Math.min(18, safeH * 0.12);
      force = 21;
      speedScale = 0.96;
    } else if (b.kind === 'inspect' && decorWorldX !== null) {
      x = decorWorldX + Math.sin(phase * Math.PI * 2) * Math.min(36, safeW * 0.12);
      y = Math.max(minY + 12, (decorWorldY ?? ty + th * 0.48) - 18);
      force = 18;
      speedScale = 0.78;
    } else if (b.kind === 'serene_hover') {
      x = clamp(actor.x + actor.cruiseDir * Math.min(54, safeW * 0.14), minX + 16, maxX - 16);
      y = ty + th * (0.40 + (b.seed % 18) / 100) + Math.sin(phase * Math.PI * 2) * 8;
      force = 14;
      speedScale = 0.62;
    } else {
      x = lapX;
      y = ty + th * (0.34 + (b.seed % 26) / 100) + Math.sin(phase * Math.PI * 2) * Math.min(16, safeH * 0.11);
      force = 23;
      speedScale = 0.96;
    }
  } else if (b.kind === 'figure8' || b.kind === 'soar') {
    const theta = phase * Math.PI * 2 + (b.seed % 7);
    const rx = safeW * (b.kind === 'soar' ? 0.36 : 0.28);
    const ry = safeH * (b.kind === 'soar' ? 0.20 : 0.24);
    x = tx + tw * 0.5 + Math.sin(theta) * rx;
    y = ty + th * (0.48 + (b.seed % 14 - 7) / 100) + Math.sin(theta * 2) * ry * 0.55;
    force = b.kind === 'soar' ? 22 : 20;
    speedScale = b.kind === 'soar' ? 1.05 : 0.95;
  } else if (b.kind === 'breach') {
    // Sea turtles & surfaced curiosities swim gently up to peek near the top shimmer, then glide back down
    x = tx + tw * (edge > 0.5 ? (0.3 + phase * 0.45) : (0.7 - phase * 0.45));
    const surfacePeek = Math.sin(phase * Math.PI);
    y = ty + th * (0.64 - surfacePeek * 0.42);
    force = 19;
    speedScale = 0.88;
  } else if (b.kind === 'skim' || b.kind === 'burrow_peek') {
    // Skims smoothly along seabed sand hills or settles briefly & hops over coral stones
    x = tx + tw * (0.16 + ((phase + (b.seed % 5) * 0.18) % 0.72));
    const hop = b.kind === 'burrow_peek' ? Math.max(0, Math.sin(phase * Math.PI * 3)) * 0.14 : Math.sin(phase * Math.PI * 2) * 0.05;
    y = ty + th * (0.80 - hop);
    force = 16;
    speedScale = b.kind === 'burrow_peek' ? 0.65 : 0.82;
  } else if (b.kind === 'hitch') {
    // Seahorses drift toward tall stalks or glass corners and curl gently in place
    x = (decorWorldX ?? (tx + tw * (0.22 + (b.seed % 56) / 100))) + Math.sin(t * 0.9 + b.seed) * 14;
    y = (decorWorldY ?? (ty + th * 0.62)) + Math.cos(t * 0.7 + b.seed) * 12;
    force = 14;
    speedScale = 0.48;
  } else if (b.kind === 'ink_jet') {
    // Octopus/squid pauses cleanly then shoots across the diagonal like a jet burst
    const jetWindow = phase > 0.35 && phase < 0.62;
    x = tx + tw * (jetWindow ? (edge > 0.5 ? 0.82 : 0.18) : 0.5);
    y = ty + th * (jetWindow ? 0.28 : 0.66);
    force = jetWindow ? 38 : 12;
    speedScale = jetWindow ? 1.55 : 0.45;
  } else if (b.kind === 'curious_glass' || b.kind === 'drift') {
    const waveA = phase * Math.PI * 2;
    x = tx + tw * (0.28 + 0.44 * (0.5 + 0.5 * Math.cos(waveA + b.seed)));
    y = ty + th * (0.42 + Math.sin(waveA * 1.5) * 0.20);
    force = 16;
    speedScale = 0.72;
  } else if (b.kind === 'rest') {
    // Gentle lazy drift near a decoration or mid-tank instead of stalling to a dead stop.
    const anchorX = decorWorldX ?? clamp(tx + tw * (0.28 + (b.seed % 45) / 100), minX + 20, maxX - 20);
    const anchorY = profile.family === 'seahorse' ? ty + th * 0.62 : ty + th * 0.72;
    const sweep = Math.min(safeW * 0.16, 46);
    x = anchorX + Math.sin(t * 0.75 + b.seed) * sweep;
    y = anchorY + Math.cos(t * 0.55 + b.seed) * Math.min(safeH * 0.08, 14);
    force = 11;
    speedScale = 0.28;
  } else if (b.kind === 'hover') {
    const centerX = clamp(actor.x + actor.cruiseDir * Math.min(48, safeW * 0.12), minX + 16, maxX - 16);
    x = centerX + Math.sin(t * 0.8 + b.seed) * Math.min(34, safeW * 0.1);
    y = clamp(actor.y + Math.cos(t * 0.65 + b.seed) * 14, minY + 10, maxY - 10);
    force = 13;
    speedScale = 0.52;
  } else if (b.kind === 'pulse' || b.kind === 'rise') {
    x = clamp(actor.x + actor.cruiseDir * 36 + Math.sin(t * 0.45 + b.seed) * 28, minX + 14, maxX - 14);
    y = ty + th * (0.64 - phase * 0.26);
    force = 13 + Math.max(0, Math.sin(phase * Math.PI * 5)) * 14;
    speedScale = 0.72;
  } else if (b.kind === 'forage') {
    x = (decorWorldX ?? (tx + tw * (0.24 + (b.seed % 52) / 100))) + Math.sin(phase * Math.PI * 2) * Math.min(32, safeW * 0.12);
    y = ty + th * 0.74;
    force = 15;
    speedScale = 0.72;
  } else if (b.kind === 'inspect') {
    x = (decorWorldX ?? (tx + tw * edge)) + Math.cos(phase * Math.PI * 2) * Math.min(42, safeW * 0.14);
    y = decorWorldY ?? (ty + th * 0.54);
    force = 16;
    speedScale = 0.72;
  } else if (b.kind === 'glide') {
    x = tx + tw * edge;
    y = ty + th * (0.38 + Math.sin(phase * Math.PI) * 0.18);
    force = 20;
    speedScale = 0.9;
  } else if (b.kind === 'burst') {
    x = tx + tw * edge;
    force = 24 + Math.sin(phase * Math.PI) * 34;
    speedScale = 1 + Math.sin(phase * Math.PI) * 0.42;
  } else if (b.kind === 'school-pass') {
    const p = actors.find(a => a.id === b.partner);
    if (p) {
      x = p.x - Math.sign(p.vx || 1) * Math.min(48, safeW * 0.14);
      y = p.y + Math.sin(t * 0.45 + b.seed) * 16;
    }
    force = 16;
  } else if (b.kind === 'play') {
    const p = actors.find(a => a.id === b.partner);
    x = (p?.x || (tx + tw * 0.5)) + Math.cos(phase * Math.PI * 2) * Math.min(54, safeW * 0.18);
    y = (p?.y || (ty + th * 0.5)) + Math.sin(phase * Math.PI * 2) * Math.min(26, safeH * 0.16);
    force = 22;
  } else if (b.kind === 'explore' && profile.family === 'octopus') {
    x = tx + tw * 0.5 + Math.sin(phase * Math.PI * 2) * safeW * 0.34;
    y = ty + th * 0.54 + Math.sin(phase * Math.PI * 4) * safeH * 0.22;
  }

  // Strictly clamp every target waypoint inside the interior safe swimming box so behaviors never pull fish into walls.
  x = clamp(x, minX + 6, maxX - 6);
  y = clamp(y, minY + 6, maxY - 6);

  const dx = x - actor.x;
  const dy = y - actor.y;
  const d = Math.hypot(dx, dy);
  if (d < 18) {
    // Reached waypoint — cruise smoothly forward in current direction rather than stalling at zero vector
    return {
      ax: actor.cruiseDir * Math.max(12, force * 0.72),
      ay: Math.sin(t * 0.7 + b.seed) * 4,
      speedScale: Math.max(0.55, speedScale),
      maxSpeed: profile.speed,
      resting: false,
      decorId: b.decorId,
      nearDecor: !!b.decorId && d < 90,
    };
  }
  const norm = Math.max(36, d);
  return {
    ax: (dx / norm) * force,
    ay: (dy / norm) * force,
    speedScale,
    maxSpeed: profile.speed,
    resting: false,
    decorId: b.decorId,
    nearDecor: !!b.decorId && d < 90,
  };
}
