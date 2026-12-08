// Original fragments for the welcome screen. Kept separate from collectible
// bottle letters so the opening never reveals a poem the player has to find.
export const WELCOME_POEMS = Object.freeze([
  ['broken-water', ['The stars do not ask the water to be still.', 'They shine in every piece of it.']],
  ['soundings', ['I lowered a line to measure the dark.', 'Something living touched the other end.']],
  ['empty-boat', ['All evening the line lay quiet.', 'The sky filled the empty boat with stars.']],
  ['small-lantern', ['A lantern holds so little fire.', 'Still, someone far from shore', 'will turn toward it.']],
  ['sunken-bell', ['The harbor bell sleeps under the reef.', 'Each passing shoal', 'gives its silence a silver voice.']],
  ['homeward', ['The tide has crossed a thousand shores', 'and still arrives', 'as though it has come home.']],
  ['depth', ['We call it empty water', 'because we cannot see the lives', 'that make a home of our uncertainty.']],
  ['mending', ['At dawn we mend the sail.', 'The wind will never know', 'how much of us is holding it together.']],
  ['unclaimed', ['A star falls beyond the bow.', 'For once I let a beautiful thing', 'belong to the distance.']],
  ['harbor', ['Every harbor begins', 'with someone leaving a light', 'for a boat they cannot see.']],
  ['names', ['The ocean wore away the names', 'carved into the old pier.', 'It kept the shape of every hand.']],
  ['after-storm', ['Morning finds a single shell', 'where the storm had placed the sea.', 'I carry home what I can hold.']],
  ['patient-line', ['A line disappears into the water.', 'For a little while,', 'waiting has a shape.']],
  ['gentle-weight', ['The smallest fish bends the surface', 'into widening circles.', 'The sea makes room for every life.']],
  ['tide-pools', ['The tide withdraws.', 'In every hollow stone', 'a little sky remains.']],
  ['constellation', ['We gave the stars familiar names', 'so that even in the wilderness', 'we might call out to someone.']],
  ['sea-glass', ['The sea cannot give the broken glass', 'its old shape back.', 'It gives it a gentler way to hold the light.']],
  ['uncharted', ['Beyond the edge of the chart,', 'the water holds the boat', 'with the same quiet hands.']],
  ['atlantis', ['Grass grows through the palace floor.', 'A fish passes through the throne.', 'The kingdom has learned another language.']],
  ['old-coins', ['Beneath the fallen treasury,', 'a small crab carries on', 'without knowing it is rich.']],
  ['forgotten-door', ['The door has rested open', 'for a thousand tides.', 'At last, a curious light swims in.']],
  ['ruins', ['The city sank.', 'Its gardens kept growing', 'toward a sun they could no longer see.']],
  ['relic', ['The hand that made this cup is gone.', 'Still, it has found a way', 'to place something in mine.']],
  ['gentle-keeping', ['The sea has kept this broken thing', 'long after we forgot it.', 'I brush the sand away.']],
  ['moon-path', ['The moon lays down a silver road.', 'Each wave breaks it.', 'Each wave begins it again.']],
  ['night-catch', ['Something bright moves under the boat.', 'I forget the weight of the net', 'and lean closer.']],
  ['deep-lights', ['Far beneath the reach of morning,', 'small creatures carry lamps', 'for one another.']],
  ['aether', ['A cloud passes beneath the hull.', 'For a moment, the stars', 'are on both sides of the journey.']],
  ['falling-star', ['The fallen star enters the water.', 'Around it, a thousand sleeping things', 'open their eyes.']],
  ['astral-current', ['The current takes our scattered wishes', 'past the last familiar shore.', 'Somewhere, something begins to glow.']],
  ['quiet-company', ['The boat creaks. The lantern sways.', 'Above the darkened water,', 'we are keeping the same small watch.']],
  ['distant-song', ['A song rises through the hull.', 'For all the miles below us,', 'we were never sailing alone.']],
  ['volcanic-garden', ['Where the mountain opened,', 'the deep grew a garden', 'and warmed its roots with fire.']],
  ['ember', ['A coal falls into the sea.', 'Its last small brightness', 'lights a world it will never know.']],
  ['black-sand', ['The black sand warms beneath my feet.', 'Even the shore remembers', 'what it cost to become a shore.']],
  ['warm-current', ['Through the coldest reach of water', 'a warm current finds its way.', 'I follow what is still alive.']],
  ['clockless', ['Beyond the seventh tide,', 'the clock falls quiet.', 'The heart keeps its own uncertain time.']],
  ['hourglass', ['I turn the hourglass over.', 'Outside, the tide returns', 'without asking for another chance.']],
  ['memory', ['The water closes over the wake.', 'For a moment, the stars tremble', 'where we have been.']],
  ['last-star', ['If the last star falls tonight,', 'let there be a window on the water', 'with a little light inside.']],
  ['old-anchor', ['The anchor remembers every place', 'we were brave enough to stop.', 'Rust gathers slowly on its stories.']],
  ['seventh-water', ['At the farthest edge of water,', 'I hear the sound the oars made', 'when we first left home.']],
  ['returning', ['I return to the same shore', 'with different hands.', 'The tide reaches for them anyway.']],
  ['release', ['The fish slips from my open hands.', 'A brief silver turning,', 'and the deep is whole again.']],
  ['care', ['In the little glass harbor,', 'a creature eats from my hand.', 'Trust is a very quiet kind of wonder.']],
  ['aquarium', ['A room can hold a piece of ocean.', 'Each evening I leave a light', 'for the lives entrusted to it.']],
  ['sanctuary', ['Here the smallest creature', 'can cross the water slowly.', 'There is time enough to be alive.']],
  ['feeding', ['I scatter food across the surface.', 'Below, a hundred little hungers', 'rise toward the same small kindness.']],
  ['companion', ['The cat sleeps through the roughest water.', 'I steer a little gentler', 'for the warmth beside my feet.']],
  ['shared-watch', ['You tend the lantern.', 'I will watch the line.', 'Together we can leave the shore a little farther.']],
  ['handmade', ['The boat is made of ordinary wood.', 'Every crossing adds a little more', 'of the people who believed in it.']],
  ['inheritance', ['My hands learn the old knot.', 'For a moment, someone long gone', 'is teaching me again.']],
  ['morning-net', ['Dawn catches in the wet net.', 'Before I count what came aboard,', 'I stand a moment in its light.']],
  ['weathered-map', ['Salt has blurred the ink.', 'The places we loved most', 'have become the hardest ones to read.']],
  ['far-shore', ['A stranger on the distant shore', 'raises a lantern.', 'The darkness between us becomes a way.']],
  ['still-water', ['When the wind rests,', 'the water holds the stars', 'as carefully as a hand holds water.']],
  ['driftwood', ['The sea brings back a branch', 'from a forest I will never see.', 'I set it beside the fire.']],
  ['shell', ['The shell fits in my palm.', 'Its small rooms once held a life', 'as complete as my own.']],
  ['horizon', ['I have sailed all day toward that line.', 'At dusk it opens', 'into another sky.']],
  ['fathoms', ['Below the final knot, the world goes on.', 'How much of being alive', 'is learning where our knowing ends?']],
  ['unhurried', ['The reef has built its towers', 'one small life at a time.', 'I sit beside it and loosen my hurry.']],
  ['low-tide', ['Low tide lays the stones bare.', 'Even the sea must sometimes step away', 'to show us what it has been holding.']],
  ['voyage', ['I thought the years would make me fearless.', 'Instead, they taught me whose hand to hold', 'when the water rises.']],
  ['borrowed-light', ['The star is gone before its light arrives.', 'Some kindnesses will find us', 'long after the hands that offered them.']],
  ['enough', ['Tonight I have no answer for the sea.', 'A warm bowl. A sleeping friend.', 'I am learning what a life can rest upon.']],
  ['passing', ['One day someone else will mend this boat.', 'May they find, beneath the weathered paint,', 'evidence that we loved the crossing.']],
  ['unseen', ['No one was watching when the coral grew.', 'The world is held together', 'by things that do not ask to be remembered.']],
  ['first-cast', ['The first cast breaks the morning.', 'A ring of light widens', 'until I cannot tell where it ends.']],
].map(([id, lines]) => Object.freeze({id, lines: Object.freeze(lines)})));

const DECK_KEY = 'starlight_welcome_poetry_v1';
const POEMS_BY_ID = new Map(WELCOME_POEMS.map(poem => [poem.id, poem]));

export function drawWelcomePoem(storage, random = Math.random) {
  let saved;
  try { saved = JSON.parse(storage?.getItem(DECK_KEY) || 'null'); } catch { /* Storage is optional. */ }
  const previous = POEMS_BY_ID.has(saved?.previous) ? saved.previous : null;
  let remaining = Array.isArray(saved?.remaining) ? [...new Set(saved.remaining.filter(id => POEMS_BY_ID.has(id) && id !== previous))] : [];
  if (!remaining.length) {
    remaining = WELCOME_POEMS.map(poem => poem.id);
    for (let index = remaining.length - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1));
      [remaining[index], remaining[other]] = [remaining[other], remaining[index]];
    }
    if (remaining.at(-1) === previous) [remaining[0], remaining[remaining.length - 1]] = [remaining.at(-1), remaining[0]];
  }
  const id = remaining.pop();
  try { storage?.setItem(DECK_KEY, JSON.stringify({previous: id, remaining})); } catch { /* Private browsing can block storage. */ }
  return POEMS_BY_ID.get(id);
}

if (typeof document !== 'undefined') {
  const target = document.getElementById('welcome-poem');
  if (target) {
    let storage;
    try { storage = window.sessionStorage; } catch { /* Keep the welcome screen usable without storage. */ }
    const poem = drawWelcomePoem(storage);
    target.textContent = `“${poem.lines.join('\n')}”`;
    target.dataset.poemId = poem.id;
  }
}
