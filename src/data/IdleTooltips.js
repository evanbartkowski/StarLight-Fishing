// Curated pool of randomized advice, gameplay tips, secrets, and Starlight Ocean lore
// displayed at the bottom of the screen after 5 minutes of continuous inactivity.

export const IDLE_TOOLTIP_ROTATE_SECONDS = 22;

export const IDLE_TOOLTIPS = Object.freeze([
  // Advice & Practical Gameplay Tips
  { category: 'Advice', icon: '🧭', text: 'Upgrade your lantern before diving deep—bioluminescent predators lurk beyond the edge of your beam.' },
  { category: 'Advice', icon: '⚓', text: 'Check the Boatyard inside Settings to repaint your hull, swap ship finishes, and display rare deck trinkets.' },
  { category: 'Advice', icon: '🎶', text: 'Prefer a different voyage mood? You can switch surface and ambient music tracks anytime in Settings.' },
  { category: 'Advice', icon: '🎩', text: 'Open My Angler in Settings to equip newly unlocked hats, coats, and custom fishing rod skins.' },
  { category: 'Advice', icon: '⛵', text: 'Keep an eye on the horizon—a rare Traveling Merchant ship sails through each realm carrying exclusive hulls, hats, rod skins, and rare fish.' },
  { category: 'Tip', icon: '🕯️', text: 'Subterranean caves can span from short rocky grottoes to towering abyssal megacaverns—follow faint glowing crystal veins to spot entrances.' },
  { category: 'Tip', icon: '🐚', text: 'Watch giant wall-mounted clams inside caves carefully: their shells stay latched longer between openings, revealing pearls and gemstones.' },
  { category: 'Tip', icon: '📖', text: 'Tattered Forgotten Explorer Journal pages hidden along cave walls weave together the true history of the Seven Realms.' },
  { category: 'Tip', icon: '🥚', text: 'Ultra-rare mysterious eggs discovered inside underwater caves can be incubated and hatched right inside your Aquarium.' },
  { category: 'Tip', icon: '🫧', text: 'Bioluminescent cavern fish softly illuminate dark Aquarium themes once placed inside your tank.' },
  { category: 'Tip', icon: '💎', text: 'Fake treasure gleams too evenly—some glittering relics in caves are clever mimic creatures in disguise.' },
  { category: 'Tip', icon: '🪝', text: 'Charge your cast power steadily by holding click or Space; shorter casts harvest shallow reefs while full casts breach midnight trenches.' },
  { category: 'Tip', icon: '⭐', text: 'During starlit nights, trace glowing constellation stars directly in the sky above your boat for a celestial secret reward.' },
  { category: 'Tip', icon: '📦', text: 'Sunken chests and message bottles drifting past the bow often contain gold, lore notes, or hints for uncharted waters.' },
  { category: 'Tip', icon: '🐠', text: 'Check the Angler’s Almanac to track seasonal, weather, and cavern-exclusive species remaining in each realm.' },
  { category: 'Advice', icon: '🛡️', text: 'When heavy cave worms, crystal lurkers, or sea monsters charge your hook, swing cleanly clear—losing armor cuts your haul.' },
  { category: 'Advice', icon: '💰', text: 'Hold onto oversized Trophy and Leviathan catches until you inspect whether you want their Aquarium display or big gold payout.' },
  { category: 'Advice', icon: '🌌', text: 'Each realm’s deepest ocean floor hides a single elusive God-Tier leviathan that trades for precious Gems.' },
  { category: 'Tip', icon: '🌋', text: 'Lava vents and volcanic fissures in Caldera caverns house heat-forged creatures found nowhere else on the surface.' },
  { category: 'Tip', icon: '🏆', text: 'Master every cave milestone to unlock exclusive cavern cosmetics—a commemorative boat look, rod skin, aquarium backdrop, and title.' },
  { category: 'Advice', icon: '🧶', text: 'Sometimes the wisest captain lets the waves rock the hull awhile—your angler keeps cozy yarn nearby during quiet watches.' },
  { category: 'Tip', icon: '🌦️', text: 'Certain elusive fish only rise during storm squalls, dusk embers, or aurora skies—watch the weather vane near your compass.' },
  { category: 'Tip', icon: '🪵', text: 'Driftwood and message bottles floating near the surface count toward subtle discoveries even between deep dives.' },
  { category: 'Advice', icon: '🔋', text: 'Stronger lines increase your maximum diving depth—upgrade steadily rather than rushing straight into the bottom abyss.' },
  { category: 'Tip', icon: '🔱', text: 'Different realms shelter different shipwright tastes; the Traveling Merchant changes both vessel and stock depending on which sea you sail.' },
  { category: 'Tip', icon: '🖥️', text: 'Press F anytime outside text fields (or toggle Fullscreen in Settings) to expand your voyage to full screen.' },

  // World & Starlight Ocean Lore
  { category: 'Lore', icon: '🌠', text: 'Old mariners say all seven oceans were born when a single fallen star sank beneath the tide and split into living light.' },
  { category: 'Lore', icon: '🪸', text: 'In Dawnkissed Shores, ancient coral rings still hum at the exact pitch of the first lantern ever lowered into the deep.' },
  { category: 'Lore', icon: '🌑', text: 'Bioluminescent Expanse lanterns burn cold rather than hot—fed by mineral spores that remember every shipwreck passing overhead.' },
  { category: 'Lore', icon: '🌙', text: 'Under the Astral Shimmerfall, tides rise not toward the moon alone, but toward drifting echoes of forgotten constellations.' },
  { category: 'Lore', icon: '🏛️', text: 'The marble arches of Forgotten Throne of Atlantis were carved without mortar, locked together by brass star-charts tuned to ocean currents.' },
  { category: 'Lore', icon: '☁️', text: 'High above the horizon in Divine Aether Sea, water droplets linger in silver clouds before spiraling softly back as sea mist.' },
  { category: 'Lore', icon: '🔥', text: 'At the floor of Hellfire Abyss, crystal-shelled salamanders weave nests beside hydrothermal chimneys hot enough to melt iron hooks.' },
  { category: 'Lore', icon: '⏳', text: 'Eternal Horizon eddies bend currents sideways; creatures there swim cleanly past clocks that have already stopped ticking.' },
  { category: 'Lore', icon: '📜', text: 'Every cavern expedition leaves echoes behind—some say the Forgotten Explorer never truly vanished, only chartered a deeper sea.' },
  { category: 'Lore', icon: '🦎', text: 'Amphibian guardians of the grottoes carry crystal ridges and lunar crescents grown over decades in mineral-rich dark pools.' },
  { category: 'Lore', icon: '✨', text: 'Starlight dust settles slowest over quiet waters; patience reveals glints beneath the ripples that hurried hooks overlook.' },
  { category: 'Lore', icon: '🛸', text: 'Sailors joke about curious sky visitors hovering near bobbers—few captains stay still long enough to witness them.' },
]);

export function createIdleTooltipDeck(rng = Math.random, lastText = null) {
  const deck = IDLE_TOOLTIPS.map((entry) => ({ ...entry }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (lastText && deck.length > 1 && deck[0].text === lastText) {
    const swapIdx = 1 + Math.floor(rng() * (deck.length - 1));
    [deck[0], deck[swapIdx]] = [deck[swapIdx], deck[0]];
  }
  return deck;
}
