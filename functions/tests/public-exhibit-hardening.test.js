import test from 'node:test';import assert from 'node:assert/strict';import {publicAquarium} from '../shared/AquariumDisplay.js';
test('a malformed public aquarium cannot crash visitors or leak private fields',()=>{
 for(const sanctuary of [{version:1,nests:{bad:true}},{version:1,nests:[null,3,{}],offspring:[null,2]},{version:1,fish:{fish:{parents:[null,3],nickname:'A star'}},offspring:[]}]){
  const exhibit=publicAquarium({privateSecret:'hidden',inventory:[{instanceId:'fish',speciesId:'clownfish',name:'A fish',type:'fish'}],aquarium:{slottedItemIds:['fish'],sanctuary}},'Captain');
  assert.equal(exhibit.username,'Captain');assert.equal(exhibit.items.length,1);assert.equal(exhibit.privateSecret,undefined);assert.ok(Array.isArray(exhibit.sanctuary.nests));
 }
});
