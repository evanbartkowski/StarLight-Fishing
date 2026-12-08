import test from 'node:test';
import assert from 'node:assert/strict';
import {OceanWorld} from '../src/world/OceanWorld.js';
const world=()=>Object.assign(Object.create(OceanWorld.prototype),{worldWidth:1200,surfaceY:230,currentSeaId:1});
test('the Drifting Casino stays ten minutes and remains clickable in every realm',()=>{
  const ocean=world(),island=ocean.spawnGamblerIsland('right');
  assert.equal(island.timer,600);assert.equal(island.maxTimer,600);
  for(let realm=1;realm<=7;realm++){
    ocean.currentSeaId=realm;ocean.updateGamblerIsland(1,realm);
    assert.equal(island.active,true);assert.equal(ocean.hitTestGamblerIsland(island.x,220),true);
  }
  ocean.updateGamblerIsland(592,7);assert.equal(island.active,true);assert.equal(island.timer,1);
  ocean.updateGamblerIsland(1,7);assert.equal(island.active,false);
});
test('a casino can naturally arrive in any of the seven realms',()=>{
  const random=Math.random;Math.random=()=>0;
  try{for(let realm=1;realm<=7;realm++){
    const ocean=world();ocean.currentSeaId=realm;ocean.gamblerIsland={active:false,checkCooldown:0};
    ocean.updateGamblerIsland(1,realm);assert.equal(ocean.gamblerIsland.active,true,`realm ${realm}`);
  }}finally{Math.random=random;}
});
