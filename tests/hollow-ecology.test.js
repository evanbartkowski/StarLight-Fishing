import test from 'node:test';
import assert from 'node:assert/strict';
import { generateHollow, isHollowWater, createHollowState, normalizeHollow, beginHollowExpedition } from '../functions/shared/HollowModel.js';
import * as ecology from '../src/systems/HollowEcosystem.js';

test('living habitats are seeded, navigable and contain all interactive organisms', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const cave = generateHollow(seed), life = ecology.createHollowLife(cave);
    assert.deepEqual(life, ecology.createHollowLife(cave));
    for (const kind of ['plant','anemone','flower','bubbleVent','clam','jellyfish','crab','carnivore','wallDen','crevice','sandfall'])
      assert.ok(life.some(n => n.kind === kind), kind);
    assert.ok(life.every(n => isHollowWater(cave, n.x, n.y, 5)), `habitats in water for ${seed}`);
    for(const vent of life.filter(n=>n.kind==='bubbleVent')) for(const rise of [0,40,90,145])
      assert.ok(isHollowWater(cave,vent.x,vent.y-rise,8),`vent has a clear rising column at ${seed}: ${rise}`);
  }
});

test('touch retracts plants, emits fish-attracting spores and anemones release the hook', () => {
  const life = ecology.createHollowLife(generateHollow(17));
  const tick = (kind, time, dt = .1, recalling = false) => {
    const n = life.find(n => n.kind === kind);
    const effect = ecology.updateHollowLife(life, {player:{...n}, time, dt, recalling});
    return { n, effect };
  };
  assert.ok(tick('plant', 1).n.retraction > .5);
  assert.ok(tick('flower', 2).n.sporesUntil > 2);
  assert.equal(tick('anemone', 3).effect.held, true);
  assert.equal(tick('anemone', 5).effect.held, false);
  assert.equal(tick('anemone', 5.1, .1, true).effect.held, false, 'recall always escapes');
});

test('bubble vents lift the hook only during their visible burst and recall ignores forces', () => {
  const vent = ecology.createHollowLife(generateHollow(3)).find(n => n.kind === 'bubbleVent');
  vent.phase = 0;
  const player = { x: vent.x, y: vent.y - 70 };
  assert.equal(ecology.updateHollowLife([vent], { player, time: 1, dt:.1 }).vy, 0);
  assert.ok(ecology.updateHollowLife([vent], { player, time: 8, dt:.1 }).vy < -100);
  assert.equal(ecology.updateHollowLife([vent], { player, time: 8, dt:.1, recalling:true }).vy, 0);
});

test('clams have a timing window and seeded pearl, gemstone and rare treasure rewards survive claim reloads', () => {
  const kinds = new Set();
  for (let seed=1; seed<=150; seed++) {
    const clam = ecology.createHollowLife(generateHollow(seed)).find(n => n.kind === 'clam');
    clam.phase = 0;
    assert.equal(ecology.clamOpenness(clam, 0), 0);
    assert.equal(ecology.clamOpenness(clam, 5), 1);
    const reward = ecology.hollowLifeReward(clam);
    assert.deepEqual(reward, ecology.hollowLifeReward(clam));
    kinds.add(reward.hollowReward);
  }
  assert.deepEqual([...kinds].sort(), ['gemstone','pearl','treasure']);
  const state = createHollowState(7); beginHollowExpedition(state);
  const node = ecology.createHollowLife(generateHollow(state.expedition.seed)).find(n => n.kind === 'clam');
  state.expedition.claimed.push(node.id);
  assert.ok(normalizeHollow(JSON.parse(JSON.stringify(state))).expedition.claimed.includes(node.id));
});

test('cave fish perceive prey, guard nests, hide, burrow, follow, flee, attach, mislead and hoard', () => {
  const f = role => ({x:200,y:200,home:{x:200,y:200},nest:{x:200,y:200},den:{x:180,y:200},phase:0,slot:role,ecologyRole:role,species:{scaleFactor:1},item:{size:10},artScale:1});
  const player = {x:260,y:200};
  const intent = (fish, extra={}) => ecology.hollowFishIntent(fish, {fish:[fish],life:[],player,hookSpeed:180,time:2,dt:.1,...extra});
  const predator = f('predator'), prey = {...f('curious'),x:240,slot:'prey',item:{size:3}};
  assert.equal(intent(predator,{fish:[predator,prey]}).state, 'hunting');
  assert.equal(intent(f('territorial')).state, 'guarding');
  assert.equal(intent(f('camouflaged'),{player:{x:500,y:200}}).catchable, false);
  assert.equal(intent(f('burrowing'),{time:12}).catchable, false);
  assert.equal(intent(f('curious')).state, 'following');
  assert.equal(intent(f('cowardly')).state, 'fleeing');
  assert.equal(intent(f('parasitic'),{fish:[f('parasitic'),{...prey,x:210,item:{size:40}}]}).state, 'attached');
  assert.equal(intent(f('trickster')).state, 'misleading');
  assert.equal(intent(f('hoarding'),{life:[{id:'shine',kind:'shiny',x:250,y:200}]}).state, 'gathering');
  assert.equal(intent(f('guardian')).state, 'watching');
});

test('ancient watchers are extremely rare and remain deterministic', () => {
  let watchers=0;
  for (let seed=1;seed<=350;seed++) watchers += ecology.createHollowLife(generateHollow(seed)).filter(n=>n.kind==='guardian').length;
  assert.ok(watchers>0 && watchers<14, `watchers: ${watchers}`);
});

test('spores attract nearby fish, predators trigger escape and fast approaches are required to scare timid fish', () => {
  const f={x:100,y:100,home:{x:100,y:100},nest:{x:100,y:100},den:{x:30,y:100},phase:0,room:'entrance',slot:'small',ecologyRole:'cowardly',species:{scaleFactor:1},item:{size:10}};
  const context={fish:[f],life:[],player:{x:150,y:100},time:1,hookSpeed:20};
  assert.notEqual(ecology.hollowFishIntent(f,context).state,'fleeing');
  const flower={kind:'flower',x:120,y:100,sporesUntil:8};
  assert.equal(ecology.hollowFishIntent(f,{...context,life:[flower]}).state,'foraging');
  assert.equal(ecology.hollowFishIntent(f,{...context,hookSpeed:160}).state,'fleeing');
  const predator={...f,slot:'hunter',ecologyRole:'predator',item:{size:40}};
  assert.equal(ecology.hollowFishIntent(predator,{...context,fish:[f,predator]}).state,'hunting');
  assert.equal(ecology.hollowFishIntent(f,context).state,'fleeing predator');
  assert.notEqual(ecology.hollowFishIntent(predator,{...context,fish:[f,predator],visible:()=>false}).state,'hunting','rock blocks predator perception');
});

test('hoarders carry physical glints home and sediment dwellers emerge at another den', () => {
  const f={x:100,y:100,home:{x:100,y:100},nest:{x:160,y:100},den:{x:30,y:100},phase:0,room:'entrance',slot:'hoarder',ecologyRole:'hoarding',species:{scaleFactor:1},item:{size:10}};
  const token={id:'token',kind:'shiny',room:'entrance',x:100,y:100};
  const context={fish:[f],life:[token],player:{x:400,y:400},time:1};
  ecology.hollowFishIntent(f,context);
  assert.equal(token.carriedBy,f.slot);
  assert.equal(f.carryingShiny,token.id);
  f.x=f.nest.x;f.y=f.nest.y;ecology.hollowFishIntent(f,context);
  assert.equal(token.stashed,true);assert.equal(f.shinyCount,1);assert.equal(f.carryingShiny,null);
  const burrower={...f,ecologyRole:'burrowing'};
  assert.equal(ecology.hollowFishIntent(burrower,{...context,time:12}).catchable,false);
  const emerged=ecology.hollowFishIntent(burrower,{...context,time:14});
  assert.equal(emerged.catchable,true);assert.deepEqual(emerged.teleport,burrower.den);
});
