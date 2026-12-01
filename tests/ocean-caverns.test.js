import test from 'node:test';
import assert from 'node:assert/strict';
import * as caverns from '../functions/shared/CavernModel.js';
import {CAVERN_FISH,CAVERN_FLORA} from '../functions/shared/CavernCatalog.js';
import {shopInventory} from '../src/ui/ShopProgression.js';

test('ocean caves vary by seed and keep a wide continuous route at every depth and screen width',()=>{
  const styles=new Set(),features=new Set(),digests=new Set();
  for(const width of [320,390,1280])for(let seed=1;seed<=150;seed++){
    const cave=caverns.generateCavern(seed,{width,surfaceY:220,lineDepth:seed%2?60:350});
    assert.deepEqual(cave,caverns.generateCavern(seed,{width,surfaceY:220,lineDepth:seed%2?60:350}));
    assert.ok(cave.topY>220&&cave.bottomY<=220+cave.lineDepth*15);
    styles.add(cave.style.id);digests.add(JSON.stringify(cave));
    for(let y=cave.topY;y<=cave.bottomY;y+=9){
      const bounds=caverns.cavernBounds(cave,y);
      assert.ok(bounds.right-bounds.left>=width*.64,`${width}px seed ${seed}: spacious vertical passage`);
      assert.ok(bounds.left>=0&&bounds.right<=width);
    }
    for(const f of cave.features)features.add(f.kind);
    for(const p of [...cave.fish,...cave.flora,...cave.treasures])assert.ok(caverns.inCavernWater(cave,p.x,p.y,12));
    assert.ok(cave.fish.length<=14&&cave.flora.length<=18,'bounded entity counts');
  }
  assert.ok(styles.size>=4&&features.size>=6&&digests.size===450);
});

test('cave ecology has unique species and flora, with actual custom artwork and collectible identities',()=>{
  assert.equal(CAVERN_FISH.length,10);
  assert.equal(new Set(CAVERN_FISH.map(f=>f.id)).size,10);
  assert.ok(CAVERN_FISH.every(f=>f.caveExclusive&&f.cavernShape&&f.zone===1&&f.baseValue>0));
  assert.ok(CAVERN_FLORA.length>=5&&new Set(CAVERN_FLORA.map(f=>f.kind)).size>=5);
});

test('cave banks constrain only horizontal movement and never stop descent or retrieval',()=>{
  const cave=caverns.generateCavern(32,{width:390,surfaceY:220,lineDepth:130});
  for(const state of ['DESCENDING','REELING']){
    const hook={state,x:0,y:(cave.topY+cave.bottomY)/2,targetX:0,vx:-50,vy:state==='DESCENDING'?264:-420};
    const {y,vy}=hook;caverns.constrainCavernHook(cave,hook);
    assert.equal(hook.y,y);assert.equal(hook.vy,vy);assert.equal(hook.state,state);
    assert.ok(caverns.inCavernWater(cave,hook.x,hook.y,8));
  }
});

test('cavern save metadata is bounded and migrates without reviving the retired scene',()=>{
  assert.deepEqual(caverns.normalizeCavernState(null,17),{seed:17,serial:0,visits:0});
  assert.deepEqual(caverns.normalizeCavernState({seed:21,serial:Infinity,visits:-9}),{seed:21,serial:0,visits:0});
  assert.deepEqual(caverns.normalizeCavernState({seed:21,serial:22,visits:4}),{seed:21,serial:22,visits:4});
});

test('retired cave equipment is not offered even to captains with old expedition progress',()=>{
  const stock=shopInventory({level:99,coins:1000000,upgrades:{},hollow:{stats:{visits:50}}});
  const entries=[...stock.available,...stock.locked,...stock.mastered];
  assert.ok(entries.length>10);
  assert.ok(!entries.some(e=>['hollowLine','hollowLantern','crystalLure','echoLure','hollowPressure','hollowReel'].includes(e.id)));
});
