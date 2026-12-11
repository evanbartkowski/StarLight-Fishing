import {drawWaterHotspot} from '../rendering/WaterHotspot.js';
import { FANTASY_SEAS } from './SeasData.js';

export class HotspotManager {
	constructor(surfaceY, worldWidth) {
		this.surfaceY = surfaceY;
		this.worldWidth = worldWidth;
		this.currentSeaId = 1;
		this.timer = 0;
		this.hotspots = [];
		this.setSea(1);
	}

	setSea(seaId) {
		this.currentSeaId = seaId;
		const sea = FANTASY_SEAS.find(item => item.id === seaId) || FANTASY_SEAS[0];
		this.hotspots = sea.hotspots.map((spot, index) => {
			const [mapX, mapY] = spot.coords || [300, 120];
			const x = Math.max(80, Math.min(this.worldWidth - 80, (mapX / 600) * this.worldWidth));
			const y = this.surfaceY + Math.max(-6, Math.min(6, (mapY - 120) / 14));
			return { ...spot, index, x, y, baseY: y, readyAt: 0 };
		});
		this.activeSpotIndex = 0;
		this.cycleCooldown = 15;
		this.activeDuration = 35;
	}

	update(dt) {
		const delta = dt / 1000;
		this.timer += delta;
		for (const spot of this.hotspots) {
			spot.y = spot.baseY + Math.sin(this.timer * 0.9 + spot.index * 1.7) * 2;
		}
	}

	render(ctx, cameraY = 0, width = this.worldWidth, height = 2000) {
		const screenY = this.surfaceY - cameraY;
		if (screenY < -60 || screenY > height + 60) return;

		// Select active hotspot based on a cycle so they are rare (only 1 active at a time)
		const cyclePeriod = 55; // 55s cycle
		const cycleTime = this.timer % cyclePeriod;
		// Active for 28 seconds of the 55s window (rare appearance)
		const isHotspotActive = cycleTime < 28;
		if (!isHotspotActive) return;

		const activeIdx = Math.floor(this.timer / cyclePeriod) % this.hotspots.length;
		const spot = this.hotspots[activeIdx];
		if (!spot || spot.x < 30 || spot.x > width - 30) return;
		if (this.timer < spot.readyAt) return; // on cooldown after collection

		// Smooth fade in / fade out at start and end of active window
		let windowAlpha = 1;
		if (cycleTime < 3) windowAlpha = cycleTime / 3;
		else if (cycleTime > 25) windowAlpha = Math.max(0, (28 - cycleTime) / 3);

		drawWaterHotspot(ctx,spot,{time:this.timer,alpha:windowAlpha,seaId:this.currentSeaId,cameraY});
	}

	checkHit(x, y) {
		if (Math.abs(y - this.surfaceY) > 16) return null;
		// Check against currently active hotspot
		const cyclePeriod = 55;
		const cycleTime = this.timer % cyclePeriod;
		if (cycleTime >= 28) return null; // Inactive phase of cycle

		const activeIdx = Math.floor(this.timer / cyclePeriod) % this.hotspots.length;
		const spot = this.hotspots[activeIdx];
		if (!spot || this.timer < spot.readyAt) return null;

		if (Math.abs(spot.x - x) > 42) return null;

		spot.readyAt = this.timer + 70;
		const multiplier = this.currentSeaId;
		const reward = {
			coins: (spot.index === 0 ? 140 : 90) * multiplier,
			xp: (spot.index === 0 ? 55 : 85) * multiplier,
			buff: 'sirensGrace',
			durationMs: 45000 + multiplier * 5000,
		};
		return { index: spot.index, reward, isSunkenSafe: spot.index === 2 };
	}
}
