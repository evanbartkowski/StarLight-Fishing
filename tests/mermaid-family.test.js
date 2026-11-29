import test from 'node:test';
import assert from 'node:assert/strict';
import { FISH_SPECIES } from '../src/data/FishData.js';
import { LEGENDARY_SPECIES, checkMythicSpawn } from '../src/data/legendaries.js';
import { Fish } from '../src/entities/Fish.js';
import { specimen } from '../src/ui/CatchCard.js';

test('the native mermaid family offers distinct rarity tiers and species-specific hair', () => {
  const mermaids = FISH_SPECIES.filter(s => s.shape === 'mermaid');
  assert.ok(new Set(mermaids.map(s => s.rarity)).size >= 4, 'native mermaids should include common through epic discoveries');
  for (const species of mermaids) {
    const first = new Fish(species, 100, 5000, { shinyChance: 0 });
    assert.ok(species.hairColors?.includes(first.hairColor), `${species.name} should use her own hair palette`);
    const restored = specimen({ speciesId: species.id, hairColor: '#ecafcf', size: 148, weight: 30 }, 100, 100);
    assert.equal(restored.hairColor, '#ecafcf', 'existing saved hair colors must survive the redesign');
    assert.equal(restored.size, 148);
  }
});

test('Roseveil is a separate, exceptionally rare deep-Atlantis legendary with saved appearance support', () => {
  const roseveil = LEGENDARY_SPECIES.find(s => s.id === 'roseveil_pearl_siren');
  assert.ok(roseveil, 'the special mermaid must be reachable through the existing legendary spawn roster');
  assert.equal(roseveil.shape, 'mermaid');
  assert.equal(roseveil.zone, 4);
  assert.equal(roseveil.rarity, 'legendary');
  assert.ok(roseveil.spawnConditions.chance > 0 && roseveil.spawnConditions.chance <= .01);
  const random = Math.random;
  try {
    Math.random = () => 0;
    assert.equal(checkMythicSpawn(roseveil, 'DUSK', 'CLEAR', 1200), true);
    assert.equal(checkMythicSpawn(roseveil, 'DUSK', 'CLEAR', 100), false, 'shallow water cannot spawn her');
    assert.equal(checkMythicSpawn(roseveil, 'DAY', 'CLEAR', 1200), false);
    assert.equal(checkMythicSpawn(roseveil, 'DUSK', 'STORM', 1200), false);
    Math.random = () => .01;
    assert.equal(checkMythicSpawn(roseveil, 'DUSK', 'CLEAR', 1200), false, 'ordinary successful legendary rolls should usually miss Roseveil');
  } finally { Math.random = random; }
  const restored = specimen({ speciesId: roseveil.id, hairColor: '#d95578', isShiny: false }, 150, 100);
  assert.equal(restored.species.id, roseveil.id);
  assert.equal(restored.hairColor, '#d95578');
  assert.equal(restored.isLegendary, true);
});

test('every redesigned mermaid continues swimming sideways and every seahorse remains upright', () => {
  const family = [...FISH_SPECIES, ...LEGENDARY_SPECIES].filter(s => ['mermaid', 'seahorse'].includes(s.shape));
  for (const species of family) {
    const fish = new Fish(species, 1500, 5000, { shinyChance: 0 });
    fish.evasion = null; fish.isDashing = false;
    for (let frame = 0; frame < 120; frame++) {
      fish.update(1000 / 60, 5000, null);
      assert.ok(Math.abs(fish.swimAngle) < .18, `${species.name} must retain a gentle swimming pose`);
      assert.ok(Number.isFinite(fish.x) && Number.isFinite(fish.y));
    }
  }
});

test('larger mermaid fins and seahorse crowns stay inside the aquarium swimming area', () => {
  for (const id of ['realm_4_sunken_coral_mermaid', 'roseveil_pearl_siren', 'realm_2_glowroot_horsesea']) {
    const species = [...FISH_SPECIES, ...LEGENDARY_SPECIES].find(s => s.id === id);
    const fish = specimen({ speciesId: id }, 2, 1, { minY: 35, maxY: 275 });
    Object.assign(fish, { scale: 1.4, direction: -1, facingScale: -1, evasion: null });
    fish.update(16, 700, null);
    const halfWidth = species.shape === 'mermaid' ? 104 : 42;
    const halfHeight = species.shape === 'mermaid' ? 64 : 59;
    assert.ok(fish.x >= halfWidth, `${species.name}'s tail must clear the left glass`);
    assert.ok(fish.y >= 35 + halfHeight, `${species.name}'s hair or coronet must clear the waterline`);
    Object.assign(fish, { x: 699, y: 274, direction: 1 });
    fish.update(16, 700, null);
    assert.ok(fish.x <= 700 - halfWidth, 'turn before the fins cross the right glass');
    assert.ok(fish.y <= 275 - halfHeight, 'keep fins above the tank floor');
  }
});
