import { getConstellationScreenCoords } from './EasterEggs.js';

// Read-only hit testing. Hover must never run a pickup or advance a puzzle.
export function surfaceInteractionAt({ world, save, mystery, cycle, x, y, cameraY = 0, width, atSurface }) {
  if (!atSurface || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  const worldY = y + cameraY;
  if (mystery?.life?.hitPet(x, y)) return 'companion';
  if (mystery?.life?.hitGift(x, y)) return 'companion-discovery';
  if (mystery?.hitTest(x, y)) return 'mystery';
  const stars = cycle?.constellationState;
  if (cycle?.getSkyColors?.()?.isNight && stars?.active && !stars.solved && !(stars.alpha <= .01) && cameraY < world.surfaceY && getConstellationScreenCoords(width, world.surfaceY, cameraY).some(p => Math.hypot(x - p.x, y - p.y) < 26)) return 'constellation';
  if (world.hitTestGamblerIsland?.(x, worldY)) return 'island';
  if (world.skyEncounters?.hitTestUfo(x, worldY, width, world.surfaceY)) return 'sky-trader';
  if (world.hitTestTravelingMerchant?.(x, worldY)) return 'merchant';
  if (cycle?.hitTestStarfallRing?.(x, worldY)) return 'starfall-crate';
  const item = world.driftItems?.hoveredItem(x, worldY);
  if (item) return item.type;
  const boat = world.boat, angle = -(boat.angle || 0), dx = x - boat.x, dy = worldY - boat.y;
  const localX = dx * Math.cos(angle) - dy * Math.sin(angle), localY = dx * Math.sin(angle) + dy * Math.cos(angle);
  const tier = save.getUpgradeLevel('boatVessel') || 0, hull = save.getBoatHull();
  if (save.isPetEquipped('cat') && world.shipsCat?.hitTest(localX, localY, tier, hull)) return 'cat';
  if (save.isPetEquipped('pelican') && world.pelican?.hitTest(localX, localY, tier, hull)) return 'pelican';
  return null;
}
