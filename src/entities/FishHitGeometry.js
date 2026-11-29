import { getFishAnatomy } from '../rendering/FishAnatomy.js';

// Connected capsules follow body silhouettes; glow, particles and illusion shadows
// never enlarge a catch. Geometry is cached once per species, not per frame.
const cache = new WeakMap();
export function fishHitProfile(species) {
  if (cache.has(species)) return cache.get(species);
  const shape = species.shape || 'oval', id = species.id;
  let parts;
  if (id === 'easter_misleading_monster') parts = [[-13, 0, 13, 0, 7]];
  else if (id === 'moonlit_koi') parts = [[-9, 0, 36, 0, 10], [-45, 1, -9, 0, 12]];
  else if (shape === 'mermaid') parts = [[-55, 13, -32, 12, 13], [-32, 17, 9, 10, 8], [9, 6, 34, -6, 9], [41, -12, 41, -12, 10], [35, -1, 59, 0, 3]];
  else if (id === 'realm_7_deep_1') parts = [[-22, 0, 22, 0, 19]];
  else if (shape === 'seahorse') parts = [[-7, -16, -6, 9, 10], [1, -25, 17, -17, 7], [-5, 14, 7, 27, 6]];
  else if (/world_serpent|void_wyrm|star_ribbon|ribbon|eel|sea_snake|marine_worm/.test(shape)) parts = [[-49, 1, -14, 0, 9], [-14, 0, 29, 0, 11]];
  else if (/whale|behemoth|megalodon/.test(shape)) parts = [[-56, 0, -14, 0, 16], [-14, 0, 48, 0, 20]];
  else if (/ray|manta/.test(shape)) parts = [[-16, 0, 22, 0, 13], [0, -28, 0, 28, 11], [-44, 0, -16, 0, 4]];
  else if (/kraken|octopus|squid|jelly|siphon|man_o_war|salp/.test(shape)) parts = [[0, -10, 0, 12, 16], [-13, 12, -19, 34, 6], [13, 12, 19, 34, 6]];
  else if (/swordfish|shark|dolphin|sturgeon/.test(shape)) parts = [[-39, 0, 31, 0, 12], [23, 0, /swordfish/.test(shape) ? 51 : 39, 0, 5]];
  else if (/unicorn/.test(shape)) parts = [[-30, 2, 23, 0, 12], [21, -4, 30, -25, 10]];
  else {
    const anatomy = getFishAnatomy(species);
    const length = anatomy?.length || 23, height = anatomy?.height || (/disc|starfish|turtle/.test(shape) ? 18 : 13);
    parts = [[-length * .6, 0, length * .65, 0, height * .9], [-length - 9, 0, -length * .6, 0, Math.max(4, height * .45)]];
  }
  if (id === 'realm_7_visitor_2') parts = parts.map(([ax, ay, bx, by, r]) => [ax, -ay, bx, -by, r]);
  const profile = { parts, extent: Math.max(...parts.map(([ax, ay, bx, by, r]) => Math.max(Math.hypot(ax, ay), Math.hypot(bx, by)) + r)) };
  cache.set(species, profile); return profile;
}

function pointSegmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, d = dx * dx + dy * dy;
  const t = d ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / d)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

function segmentDistance(ax, ay, bx, by, cx, cy, dx, dy) {
  const ux = bx - ax, uy = by - ay, vx = dx - cx, vy = dy - cy;
  const cross = ux * vy - uy * vx;
  if (Math.abs(cross) > 1e-8) {
    const wx = cx - ax, wy = cy - ay, t = (wx * vy - wy * vx) / cross, u = (wx * uy - wy * ux) / cross;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return 0;
  }
  return Math.min(pointSegmentDistance(ax, ay, cx, cy, dx, dy), pointSegmentDistance(bx, by, cx, cy, dx, dy),
    pointSegmentDistance(cx, cy, ax, ay, bx, by), pointSegmentDistance(dx, dy, ax, ay, bx, by));
}

export function intersectsFishSweep(fish, ax, ay, bx, by, hookRadius = 36) {
  if (fish.state !== 'SWIMMING' || ![fish.x, fish.y, ax, ay, bx, by, hookRadius].every(Number.isFinite) || hookRadius < 0) return false;
  const profile = fishHitProfile(fish.species), scale = Number.isFinite(fish.scale) ? Math.max(.1, fish.scale) : 1;
  if (pointSegmentDistance(fish.x, fish.y, ax, ay, bx, by) > profile.extent * scale + hookRadius) return false;
  const rawFacing = Number.isFinite(fish.facingScale) ? fish.facingScale : fish.direction || 1;
  const facing = Math.abs(rawFacing) < .28 ? Math.sign(rawFacing || fish.direction || 1) * .28 : rawFacing;
  const angle = (fish.swimAngle || 0) + (fish.turnTilt || 0), cos = Math.cos(angle), sin = Math.sin(angle);
  for (const [x1, y1, x2, y2, r] of profile.parts) {
    const fx1 = fish.x + (x1 * cos - y1 * sin) * scale * facing, fy1 = fish.y + (x1 * sin + y1 * cos) * scale;
    const fx2 = fish.x + (x2 * cos - y2 * sin) * scale * facing, fy2 = fish.y + (x2 * sin + y2 * cos) * scale;
    if (segmentDistance(ax, ay, bx, by, fx1, fy1, fx2, fy2) <= r * scale + hookRadius) return true;
  }
  return false;
}
