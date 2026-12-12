export const GROWTH_LEVELS = Object.freeze([35, 45, 55, 65]);
export const GROWTH_NAMES = Object.freeze(['First Light', 'Awakened', 'Starbound', 'Eternal']);
export const SHINY_CHANCE = 1 / 512;
export function growthForLevel(level) { return level >= 65 ? 3 : level >= 55 ? 2 : level >= 45 ? 1 : 0; }
export function rollShiny(unit) {
  if (!Number.isFinite(unit) || unit < 0 || unit >= 1) throw new Error('invalid-argument');
  return unit < SHINY_CHANCE;
}

// Chapters are unlocked by growth; travel memories by visiting a realm together.
// None of these stories consumes the egg or changes its reserved identity.
const stories = {
  bunny: [
    'The Moon Orchard',
    'Before the oldest lighthouse was built, moonlight collected in silver orchards above the sea. Your bunny was the last seed of one such orchard, tucked into an egg when the branches fell into the tide.',
    ['It sleeps with one ear raised toward the moon. Sometimes you hear leaves rustling where there are no trees.', 'A crescent appears between its ears. In dreams, it shows you a silver branch and a shore with no footprints.', 'Its long ribbonlike ears catch falling light. The branch in its dream has begun to flower again.', 'The orchard was never a place to return to. It was a promise to carry wonder onward. Your boat is its first new branch.'],
    ['It plants a moonbeam in a warm tidepool.', 'Its ears answer the glow of the trench like familiar lanterns.', 'It recognises a broken constellation as the shape of its orchard.', 'It finds a silver leaf pressed into an Atlantean tile.', 'It leaps after weightless petals, remembering the sky before the sea.', 'It shelters a tiny silver sprout from the warm ash.', 'For one heartbeat, you see the entire orchard reflected in its eyes.']],
  otter: [
    'The River That Remembered',
    'Your otter came from a river that once flowed through all seven seas in a single night. When the river vanished, its pearlkeepers sealed their memories into eggs and entrusted them to the current.',
    ['Its pearl is warm when held near old driftwood. It seems to be listening to a river you cannot hear.', 'A shell mantle grows around its shoulders. The pearl reveals a glimpse of seven bridges made of water.', 'Its pearl separates into a little necklace of lights. Each light remembers a different sea.', 'The vanished river survives wherever kindness passes from one traveller to another. Every treasure it shares is another bend in that river.'],
    ['It returns an empty shell to the shallows with great ceremony.', 'Its pearl keeps time with the pulsing corals.', 'It rolls its pearl through a trail of reflected stars.', 'It pauses above a submerged bridge and chirps in recognition.', 'It paddles through the air as if crossing an invisible river.', 'It warms a cold pearl beside a harmless curl of steam.', 'Seven pearl reflections gather into one unbroken stream.']],
  wisp: [
    'The Keeper of the Last Light',
    'A lighthouse keeper once lit a lamp for a ship that never came home. The flame refused to go out. When the tower finally crumbled, a passing star wrapped that patient light in a shell and sent it to find another captain.',
    ['It brightens whenever you turn toward home. A tiny window sometimes flickers inside its flame.', 'Little lantern fins form around the light. You dream of a tower waiting patiently beyond the fog.', 'Its crown becomes a cluster of beacon crystals. Their flashes spell an old greeting: you are welcome here.', 'The lamp was never waiting for one lost ship. It was keeping the way open for every ship still sailing. Now it keeps that promise beside you.'],
    ['It guides a drifting firefly away from a wave.', 'The trench lights blink back an ancient greeting.', 'It copies the rhythm of a distant falling star.', 'A ruined lighthouse lens briefly answers its glow.', 'Its light makes a small, steady island in the mist.', 'Its blue core stays gentle even beside the vents.', 'Its beacon shines forward while its reflection shines toward yesterday.']],
  moth: [
    'The Weaver of Lost Dreams',
    'At the edge of sleep, dreamweavers mend the maps sailors forget each morning. Your moth wove a map so beautiful that it became real. Afraid of losing it, the weavers folded both map and maker into a dreaming egg.',
    ['The markings on its wings move while you sleep. They always lead toward something small and forgotten.', 'New eye-spots open like windows. You recognise the outline of a harbour that no chart records.', 'Its wings unfold into layered velvet sails. The hidden harbour now has a lantern in its window.', 'The impossible map was a map of a friendship that had not happened yet. Every voyage with you is another piece of it becoming real.'],
    ['It follows a butterfly to a bottle hidden in the foam.', 'Its wing spots mirror the tiny eyes of the deep.', 'It stitches two reflected stars together with a trail of dust.', 'It traces the outline of a doorway erased from a wall.', 'The mist curls into the shape of a remembered harbour.', 'It catches an ash flake and dreams it back into a snowflake.', 'Its wing map shows both the voyage you took and the one you might have taken.']],
  fox: [
    'The Promise Under the Aurora',
    'Your fox was a guardian of the northern lights, guiding lost spirits across the frozen sky. It gave up its oldest tail to shelter a frightened traveller. The remaining spark slept inside an egg until it found someone worth following.',
    ['It counts the stars before settling beside you. One empty place in the sky seems to trouble it.', 'A second tail unfurls. You glimpse pawprints crossing a frozen bridge of light.', 'A third tail catches the aurora. The lost traveller in its memories turns back and waves.', 'The traveller was the first sailor to ask the stars for a friend. Your fox has spent centuries carrying the answer across the sea.'],
    ['It leaves glowing pawprints that fade before the next wave.', 'Three little foxfires bow to a luminous jellyfish.', 'Its tails point toward a star that has not risen yet.', 'It recognises an old promise carved into a sunken arch.', 'It chases its own northern lights through the mist.', 'Its foxfire turns cool and pale beside the hot vents.', 'For a moment, all its past pawprints appear beside your wake.']],
  griffin: [
    'The Feather That Would Not Fall',
    'High above the world stood a mountain that moved with the wind. When it dissolved into cloud, its smallest guardian folded the last mountain feather around its heart. The feather became an egg, and the wind carried it down to the sea.',
    ['It sleeps facing the wind, as if guarding a pass only it can see.', 'A proud crest rises above its brow. Its dreams carry the scent of rain on high stone.', 'Its wings grow long guiding feathers. In its sleep, it calls to a mountain hidden inside a cloud.', 'The mountain did not disappear. It became the courage to take another voyage. Your little guardian has finally found a new horizon to defend.'],
    ['It challenges a gull, then pretends it meant to share the breeze.', 'It shelters a luminous moth beneath one wing.', 'It finds a feather-shaped cloud among the falling stars.', 'It bows its crest toward a stone griffin on a ruined gate.', 'It rides the wind with an expression of perfect recognition.', 'It fans a safe path through a curl of warm ash.', 'A mountain-shaped shadow briefly travels beneath its wings.']],
  fairy: [
    'The Unfinished Constellation',
    'Your fairy was an apprentice to the star cartographers. She left one constellation unfinished so its final star could choose its own place. As punishment, or perhaps a secret kindness, she was sent to the sea inside that missing star.',
    ['She gathers droplets into little star patterns, always leaving one space empty.', 'Her wings split into delicate comet fans. A silver thread links the unfinished pattern to your boat.', 'A crown of small stars forms in her hair. The empty space begins to shine whenever you return.', 'The missing star was never a punishment. It was permission to make a constellation of her own. She has named its brightest point after you.'],
    ['She teaches a firefly to hold still like a star.', 'She sketches the trench lights into a new constellation.', 'She greets old star patterns, then happily draws a different one.', 'A broken star chart turns complete beneath her fingertips.', 'She hangs dew on the mist like a curtain of tiny galaxies.', 'She catches a spark before it cools and makes it a wish.', 'Her unfinished constellation finally appears, reflected across every possible sky.']],
  dragon: [
    'The Hearth Beneath the Tide',
    'Before the seas cooled, four elemental guardians shared a single hearth beneath the world. Your dragon was its last ember, sealed in an egg when the guardians departed. It carries their warmth without their ancient quarrel.',
    ['Its breath warms your hands without scorching the sail. Four faint notes hum beneath its heartbeat.', 'A pair of crystal horns and new scales appear. Its little flames begin to take the shape of leaves, waves and clouds.', 'Its wings unfurl into an elemental mantle. Four lights circle the hearth in its dreams.', 'The guardians left their hearth to someone who could love every element equally. Your dragon guards no kingdom; it guards the small, travelling home you share.'],
    ['It dries a damp rope with one careful puff.', 'Its breath glows blue to match the living lights.', 'It blows a tiny comet that dissolves into harmless sparks.', 'It rests its head against a carving of four intertwined wings.', 'Its wings gather little curls of cloud.', 'It hears the ancient hearth beneath the vents and answers softly.', 'Four elements briefly balance around its heart, untouched by time.']],
  kirin: [
    'The Garden Beneath the Waves',
    'Your kirin once tended a garden where the first sea legends were planted. When an ancient tide scattered its flowers, the gardener preserved one seed in a glass egg. Every gentle step still carries a little of that garden into the world.',
    ['Tiny flowers appear in its footprints and fade into foam. Its horn rings softly near very old fish.', 'Its sea-glass horn branches. You dream of a garden whose paths are made of whispered names.', 'A flowing mane and coral antlers emerge. The oldest legends begin to follow quietly in your wake.', 'The garden was the sea itself, before anyone had told its stories. By remembering its creatures, you and your kirin are planting it again.'],
    ['It bows to a shy fish and leaves a foam blossom behind.', 'A living coral opens as its horn passes.', 'Its antlers catch a reflection of the first constellation.', 'It finds a garden gate beneath an Atlantean mosaic.', 'Weightless flowers gather around its hooves.', 'A glass blossom opens safely beside the black stone.', 'Its reflection shows a young garden where the void should be.']],
  phoenix: [
    'The First Morning',
    'Your phoenix began as the first ray of sunlight to touch an ocean with no name. It has seen ages end, but kept one sunrise unspent. It sheltered that morning inside an egg and waited for a captain who would keep exploring.',
    ['It wakes a heartbeat before dawn. Its smallest feather glows even under a moonless sky.', 'A long dawn-feather grows from its tail. You hear the sea before there were ships to sail it.', 'Its tail unfolds into a radiant fan. Each feather holds a different morning that has not happened yet.', 'The unspent sunrise was saved for no grand ending. It was saved for ordinary mornings beside a friend. The first light of your next voyage is its oldest gift.'],
    ['It lifts its wings to welcome an entirely ordinary sunrise.', 'It leaves a warm gold reflection among the cold lights.', 'It recognises a newborn star and sings a greeting.', 'A faded sun mosaic brightens as it flies overhead.', 'It paints a brief dawn along the edge of the cloud.', 'It dances with the embers as though greeting distant cousins.', 'For a moment, the first sunrise and tomorrow\'s sunrise share its wings.']],
};
export function companionStory(species) {
  const row = stories[species];
  if (!row) throw new Error('invalid-argument');
  return { title: row[0], origin: row[1], chapters: row[2], realms: Object.fromEntries(row[3].map((text, i) => [i + 1, text])) };
}

import { UPGRADE_DEFINITIONS } from './UpgradesData.js';
import { CRATE_RANKS } from './CrateData.js';

export function discoveryDelay(serial = 0, unit = null, now = 0) {
  const mixed = (((serial + 1) * 2654435761 ^ (Math.floor(now || 0) & 0x7fffffff)) >>> 0) % 10000;
  const fallback = mixed / 10000;
  const u = Number.isFinite(unit) && unit >= 0 && unit < 1 ? unit : fallback;
  // Randomized less-frequent interval between 16 and 30 minutes
  return (16 + Math.floor(u * 15)) * 60000;
}

const COMPANION_RARE_TREASURES = Object.freeze([
  { id: 'companion_starlight_compass', name: 'Sunken Starlight Compass', baseVal: 460 },
  { id: 'companion_abyssal_pearl', name: 'Luminescent Leviathan Pearl', baseVal: 580 },
  { id: 'companion_astral_chalice', name: 'Celestial Tide Chalice', baseVal: 720 },
  { id: 'companion_chronal_astrolabe', name: 'Gilded Horizon Astrolabe', baseVal: 860 },
]);

export function makeDiscovery(outcome, serial, unit, level = 35, seaId = 1) {
  if (!Number.isFinite(unit) || unit < 0 || unit >= 1) throw new Error('invalid-argument');
  const lvl = Math.max(1, Number.isFinite(level) ? level : 35);
  const realm = Math.max(1, Math.min(7, Number.isFinite(seaId) ? seaId : 1));
  const valueScale = (1 + (lvl - 1) * 0.14) * (1 + (realm - 1) * 0.35);
  const xpScale = 1 + (lvl - 1) * 0.045 + (realm - 1) * 0.18;

  if (unit < 0.14) {
    const gems = lvl >= 55 ? 3 : lvl >= 38 ? 2 : 1;
    return {
      id: `${outcome}_${serial}`,
      kind: 'gem_cache',
      label: 'Starlight Gem Cache',
      coins: Math.round((210 + (serial % 75)) * valueScale * 0.45),
      xp: Math.round((115 + (serial % 40)) * xpScale),
      gems,
    };
  }
  if (unit < 0.34) {
    const crateRank = realm >= 6 ? 4 : realm >= 4 ? 3 : realm >= 2 ? 2 : 1;
    return {
      id: `${outcome}_${serial}`,
      kind: 'loot_crate',
      label: 'Sealed Mystery Crate',
      crateRank,
      coins: Math.round((175 + (serial % 65)) * valueScale * 0.4),
      xp: Math.round((105 + (serial % 35)) * xpScale),
    };
  }
  if (unit < 0.56) {
    const t = COMPANION_RARE_TREASURES[serial % COMPANION_RARE_TREASURES.length];
    return {
      id: `${outcome}_${serial}`,
      kind: 'rare_treasure',
      label: t.name,
      treasure: {
        id: t.id,
        name: t.name,
        rarity: 'rare',
        category: 'treasure',
        value: Math.round(t.baseVal * valueScale * 0.52),
      },
      coins: Math.round((150 + (serial % 55)) * valueScale * 0.36),
      xp: Math.round((95 + (serial % 35)) * xpScale),
    };
  }
  if (unit < 0.72) {
    return {
      id: `${outcome}_${serial}`,
      kind: 'star_fragment',
      label: 'A Fallen Star Fragment',
      coins: Math.round((235 + (serial % 80)) * valueScale * 0.46),
      xp: Math.round((135 + (serial % 45)) * xpScale),
    };
  }
  if (unit < 0.88) {
    return {
      id: `${outcome}_${serial}`,
      kind: 'memory_bottle',
      label: 'A Message from the Current',
      coins: Math.round((205 + (serial % 70)) * valueScale * 0.42),
      xp: Math.round((125 + (serial % 40)) * xpScale),
    };
  }
  return {
    id: `${outcome}_${serial}`,
    kind: 'tide_purse',
    label: 'Tidekeeper’s Gold Purse',
    coins: Math.round((410 + (serial % 110)) * valueScale * 0.56),
    xp: 0,
  };
}

// The callable applies this to the latest cloud snapshot in the same transaction
// as the collection receipt. No balance, time, reward or XP arrives from the client.
export function settleDiscovery(snapshot, reward, xpBonus = 0) {
  const next = structuredClone(snapshot);
  if (!Number.isSafeInteger(next.coins) || next.coins < 0 || !Number.isSafeInteger(next.xp) || next.xp < 0 || !Number.isSafeInteger(next.level) || next.level < 0) throw new Error('failed-precondition');
  next.stats ||= {}; next.pets ||= {};
  let totalCoins = reward.coins || 0;
  if (Number.isSafeInteger(reward.gems) && reward.gems > 0) {
    next.gems = (Number.isSafeInteger(next.gems) ? next.gems : 0) + reward.gems;
  }
  const capacity = UPGRADE_DEFINITIONS.tackleBox?.tiers?.[next.upgrades?.tackleBox || 0]?.capacity || 15;
  if (Number.isSafeInteger(reward.crateRank) && reward.crateRank >= 1) {
    const crate = CRATE_RANKS.find(c => c.rank === reward.crateRank) || CRATE_RANKS[0];
    if (Array.isArray(next.inventory) && next.inventory.length < capacity) {
      next.inventory.push({
        instanceId: `comp_crate_${reward.id || Date.now()}`,
        id: crate.id,
        name: crate.name,
        type: 'trinket',
        category: 'crate',
        isCrate: true,
        crateRank: crate.rank,
        rarity: crate.rarity,
        value: 0,
        unboxed: false,
        icon: crate.icon,
        caughtAt: Date.now(),
      });
    } else {
      totalCoins += Math.round((crate.rank || 1) * 450);
    }
  }
  if (reward.treasure && typeof reward.treasure === 'object') {
    if (Array.isArray(next.inventory) && next.inventory.length < capacity) {
      next.inventory.push({
        instanceId: `comp_item_${reward.id || Date.now()}`,
        id: reward.treasure.id,
        name: reward.treasure.name,
        type: 'trinket',
        category: 'treasure',
        rarity: reward.treasure.rarity || 'rare',
        value: reward.treasure.value || 300,
        caughtAt: Date.now(),
      });
    } else {
      totalCoins += reward.treasure.value || 300;
    }
  }
  next.coins += totalCoins;
  next.stats.totalGoldEarned = (Number.isSafeInteger(next.stats.totalGoldEarned) ? next.stats.totalGoldEarned : 0) + totalCoins;
  next.xp += Math.round((reward.xp || 0) * (1 + xpBonus));
  const required = level => Math.floor(60 * Math.max(1, level) ** 1.45 * (1 + Math.max(0, level - 12) * .025));
  while (next.xp >= required(next.level)) {
    next.xp -= required(next.level); next.level++;
    const gold = Math.min(750, next.level * 100); next.coins += gold; next.stats.totalGoldEarned += gold;
    if (next.level >= 36) next.pets.shark = true;
  }
  if (!Number.isSafeInteger(next.coins) || !Number.isSafeInteger(next.stats.totalGoldEarned)) throw new Error('failed-precondition');
  return next;
}
