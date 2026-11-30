import test from 'node:test';
import assert from 'node:assert/strict';
const model = await import('../functions/shared/SanctuaryModel.js').catch(error => {
  if (error.code === 'ERR_MODULE_NOT_FOUND') return {};
  throw error;
});
const now = Date.UTC(2026, 10, 29, 12);
const snapshot = () => ({ coins: 100000, gems: 100, level: 50, unlockedSeas: [1, 2, 3, 4, 5, 6, 7], upgrades: { personalAquarium: 2, tackleBox: 10 },
  aquarium: { theme: 'atlantis', decor: { decoration: 'ruins', lighting: 'moonlight' }, ownedStyles: ['theme:nebula', 'decoration:crystals'], slottedItemIds: ['one', 'two'] },
  inventory: [1, 2].map(i => ({ instanceId: i === 1 ? 'one' : 'two', speciesId: 'minnow', type: 'fish', rarity: 'common', name: 'Silver Minnow', size: 12, value: 8 })), stats: {}, journal: {}, quests: { completedCount: 0 } });

test('sanctuary migration preserves displayed catches, paid legacy looks and one existing tank', () => {
  assert.equal(typeof model.createSanctuary, 'function', 'the existing aquarium needs a versioned sanctuary migration');
  const save = snapshot(), state = model.createSanctuary(save, now);
  assert.deepEqual(save.aquarium.slottedItemIds, ['one', 'two']);
  assert.equal(state.version, 1); assert.equal(state.tier, 2);
  assert.equal(state.backgroundId, 'palace_hall');
  assert.ok(state.ownedBackgrounds.includes('void_stars'));
  assert.ok(state.placements.length > 0);
  assert.equal(model.sanctuaryResidents(save, state).length, 2);
});

test('the shop charges canonical prices once per copy and rejects locked or forged purchases', () => {
  assert.equal(typeof model.applySanctuaryAction, 'function');
  const save = snapshot(), state = model.createSanctuary(save, now);
  const before = save.coins;
  model.applySanctuaryAction(save, state, { op: 'buy', catalogId: 'shoals_eelgrass' }, now);
  assert.equal(save.coins, before - 120); assert.equal(state.ownedDecor.shoals_eelgrass, 3);
  const raw = JSON.stringify([save, state]);
  assert.throws(() => model.applySanctuaryAction(save, state, { op: 'buy', catalogId: 'fake', cost: 0 }, now));
  assert.equal(JSON.stringify([save, state]), raw);
  save.unlockedSeas = [1];
  assert.throws(() => model.applySanctuaryAction(save, state, { op: 'buy', catalogId: 'void_memory_tree' }, now), /realm/i);
  assert.throws(() => model.applySanctuaryAction(save, state, { op: 'buy', catalogId: 'gift_first_brood' }, now), /earned/i);
});

test('layout validation enforces owned copy counts, finite coordinates and tier space', () => {
  assert.equal(typeof model.applySanctuaryAction, 'function');
  const save = snapshot(), state = model.createSanctuary(save, now);
  const placements = [{ id: 'plant-a', catalogId: 'shoals_eelgrass', x: .2, y: .8, scale: 1.1, flip: true, layer: 1 }];
  model.applySanctuaryAction(save, state, { op: 'layout', placements }, now);
  assert.deepEqual(state.placements, placements);
  const original = JSON.stringify(state.placements);
  assert.throws(() => model.applySanctuaryAction(save, state, { op: 'layout', placements: [{ ...placements[0], x: NaN }] }, now));
  assert.equal(JSON.stringify(state.placements), original);
  assert.throws(() => model.applySanctuaryAction(save, state, { op: 'layout', placements: Array.from({ length: 3 }, (_, i) => ({ ...placements[0], id: 'copy-' + i })) }, now), /own/i);
});

test('feeding uses purchased stock, preferences and hunger without killing neglected fish', () => {
  assert.equal(typeof model.advanceSanctuary, 'function');
  const save = snapshot(), state = model.createSanctuary(save, now);
  model.applySanctuaryAction(save, state, { op: 'buyFood', foodId: 'basic' }, now);
  const stock = state.food.basic;
  model.applySanctuaryAction(save, state, { op: 'feed', foodId: 'basic', fishIds: ['one', 'two'] }, now);
  assert.equal(state.food.basic, stock - 1); assert.ok(state.fish.one.hunger > .8);
  model.advanceSanctuary(save, state, now + 30 * 86400000, { allowGems: false });
  assert.equal(model.sanctuaryResidents(save, state).length, 2);
  assert.ok(state.fish.one.happiness >= .2);
});

test('a healthy same-species pair reserves a place, hatches one baby and grows it without refresh duplicates', () => {
  const save = snapshot(), state = model.createSanctuary(save, now), roll = () => 0;
  model.applySanctuaryAction(save, state, { op: 'feed', foodId: 'basic', fishIds: ['one', 'two'] }, now);
  model.advanceSanctuary(save, state, now + 1000, { random: roll, allowGems: false });
  assert.equal(state.nests.length, 1, 'breeding should reserve a real nursery place');
  model.advanceSanctuary(save, state, now + 1000, { random: roll }); assert.equal(state.nests.length, 1);
  model.advanceSanctuary(save, state, now + 20 * 60000, { random: roll });
  assert.equal(state.offspring.length, 1); assert.equal(state.nests.length, 0); assert.equal(state.stats.born, 1);
  const baby = state.offspring[0], care = state.fish[baby.instanceId];
  assert.equal(care.generation, 1); assert.equal(care.parents.length, 2);
  assert.ok(model.growthFraction(baby, care, now + 20 * 60000) < .4);
  assert.ok(baby.value <= 25, 'aquarium-born resale cannot inherit wild legendary prices');
  model.advanceSanctuary(save, state, now + 8 * 3600000, { random: () => .999 });
  assert.equal(model.growthFraction(baby, care, now + 8 * 3600000), 1); assert.equal(state.stats.raised, 1);
});

test('nursery reservations block over-capacity assignments and full tanks cannot breed', () => {
  const save = snapshot(); save.upgrades.personalAquarium = 1;
  const state = model.createSanctuary(save, now);
  for (const id of ['one', 'two']) Object.assign(state.fish[id], { hunger: 1, happiness: 1, lastFedAt: now });
  model.advanceSanctuary(save, state, now + 1, { random: () => 0 });
  save.inventory.push({ instanceId: 'third', speciesId: 'minnow', type: 'fish' }, { instanceId: 'fourth', speciesId: 'minnow', type: 'fish' });
  model.applySanctuaryAction(save, state, { op: 'assign', instanceId: 'third' }, now + 1);
  assert.throws(() => model.applySanctuaryAction(save, state, { op: 'assign', instanceId: 'fourth' }, now + 1), /full/i);
  assert.equal(model.sanctuaryResidents(save, state).length + state.nests.length, 4);
  state.nests = []; save.aquarium.slottedItemIds.push('fourth');
  model.advanceSanctuary(save, state, now + 60 * 60000, { random: () => 0 });
  assert.equal(state.nests.length, 0);
});

test('legendary breeding needs a larger sanctuary, special food and night; its nursery lasts a day', () => {
  const save = snapshot(); save.inventory.forEach(item => { item.speciesId = 'star_weaver'; item.rarity = 'legendary'; });
  save.upgrades.personalAquarium = 4;
  const night = now + 8 * 60000, state = model.createSanctuary(save, night);
  for (const care of Object.values(state.fish)) Object.assign(care, { hunger: 1, happiness: 1, lastFedAt: night, lastFood: 'breeding' });
  model.advanceSanctuary(save, state, night + 1, { random: () => 0 }); assert.equal(state.nests.length, 0);
  state.tier = 5;
  model.advanceSanctuary(save, state, night + 2, { random: () => 0 }); assert.equal(state.nests.length, 1);
  assert.ok(state.nests[0].hatchesAt >= night + 24 * 3600000);
});

test('all six rare genes can appear as persistent lineage traits without increasing resale value', () => {
  const found = new Set();
  for (let index = 0; index < 6; index++) {
    const save = snapshot(), state = model.createSanctuary(save, now);
    for (const care of Object.values(state.fish)) Object.assign(care, { hunger: 1, happiness: 1, lastFedAt: now });
    const random = key => key.includes('gene-pick') ? (index + .1) / 6 : 0;
    model.advanceSanctuary(save, state, now + 1, { random });
    model.advanceSanctuary(save, state, now + 20 * 60000, { random });
    const baby = state.offspring[0]; assert.ok(baby?.geneticMutation);
    found.add(baby.geneticMutation); assert.ok(state.discoveredGenes.includes(baby.geneticMutation));
    assert.ok(baby.value <= 25);
  }
  assert.deepEqual([...found].sort(), ['albino', 'bioluminescent', 'celestial', 'golden', 'iridescent', 'translucent']);
});

test('rare legendary Gems are physical, manually collected, cooldown-limited and never generated for guests', () => {
  const save = snapshot(); save.inventory.forEach(item => { item.speciesId = 'star_weaver'; item.rarity = 'legendary'; });
  const state = model.createSanctuary(save, now);
  const random = key => key.includes('gem-roll') ? 0 : .999;
  model.advanceSanctuary(save, state, now + 10 * 60000, { random, allowGems: true });
  const gem = state.rewards.find(reward => reward.kind === 'gem');
  assert.ok(gem, 'a generated Gem must remain in the scene until clicked');
  assert.equal(save.gems, 100);
  model.advanceSanctuary(save, state, now + 20 * 60000, { random, allowGems: true });
  assert.equal(state.rewards.filter(reward => reward.kind === 'gem').length, 1);
  model.applySanctuaryAction(save, state, { op: 'collect', rewardId: gem.id }, now + 20 * 60000);
  assert.equal(save.gems, 102);
  model.applySanctuaryAction(save, state, { op: 'collect', rewardId: gem.id }, now + 20 * 60000);
  assert.equal(save.gems, 102, 'replayed collections cannot grant another Gem');
  const guest = model.createSanctuary(snapshot(), now);
  model.advanceSanctuary(save, guest, now + 86400000, { random, allowGems: false });
  assert.equal(guest.rewards.some(reward => reward.kind === 'gem'), false);
});

test('activity and aquarium milestones unlock real decorations once, and the owner view excludes private generation seeds', () => {
  const save = snapshot(); save.journal.moonlit_koi = { caught: 1 }; save.stats.totalCratesOpened = 5; save.quests.completedCount = 10;
  const state = model.createSanctuary(save, now); state.stats.born = 1; state._secret = 'private-rng-key';
  model.advanceSanctuary(save, state, now + 1);
  for (const id of ['gift_moonlit_koi', 'gift_treasure_keeper', 'gift_quest_lantern', 'gift_first_brood']) assert.equal(state.ownedDecor[id], 1);
  model.advanceSanctuary(save, state, now + 1);
  assert.equal(state.ownedDecor.gift_first_brood, 1);
  assert.equal(model.ownerSanctuaryView(state)._secret, undefined);
});
test('hungry babies grow more slowly while remaining healthy and safe, with care restored on feeding',()=>{
 const {createSanctuary,advanceSanctuary,growthFraction}=model;
 const base=snapshot(),state=createSanctuary(base,now);const baby={instanceId:'baby',id:'minnow',type:'fish',aquariumBornAt:now-3600000};state.offspring.push(baby);advanceSanctuary(base,state,now);state.fish.baby.hunger=0;state.fish.baby.happiness=.3;advanceSanctuary(base,state,now+3600000);assert.ok(state.fish.baby.growthDelay>0);assert.ok(growthFraction(baby,state.fish.baby,now+3600000)<.52);assert.ok(state.offspring.includes(baby));
});
test('paid legacy lighting and substrate remain usable without charging again',()=>{
 const save=snapshot();save.aquarium.decor.substrate='pearl';save.aquarium.ownedStyles.push('lighting:rose');const state=model.createSanctuary(save,now);assert.equal(state.comfort.substrate,'pearl');assert.equal(state.comfort.lighting,'moonlight');const gems=save.gems;model.applySanctuaryAction(save,state,{op:'legacyStyle',key:'lighting',value:'rose'},now);assert.equal(state.comfort.lighting,'rose');assert.equal(save.gems,gems);assert.throws(()=>model.applySanctuaryAction(save,state,{op:'legacyStyle',key:'substrate',value:'obsidian'},now),/own/);
});
test('public fallback exhibits deduplicate aquarium-born residents without exposing the private ledger',async()=>{
 const {publicAquarium}=await import('../functions/shared/AquariumDisplay.js');const save=snapshot(),state=model.createSanctuary(save,now);const baby={instanceId:'baby',id:'minnow',type:'fish',aquariumBorn:true,geneticMutation:'celestial'};state.offspring.push(baby);state._secret='private';state.rewards=[{id:'reward',kind:'gem',amount:1}];save.inventory.push(baby);save.aquarium.slottedItemIds.push('baby');save.aquarium.sanctuary=state;const view=publicAquarium(save,'Captain');assert.equal(view.items.filter(i=>i.instanceId==='baby').length,1);assert.equal(view.sanctuary.rewards,undefined);assert.equal(view.sanctuary._secret,undefined);
});
