import test from 'node:test';import assert from 'node:assert/strict';
import { specimen } from '../src/ui/CatchCard.js';
import { SANCTUARY_DECOR,SANCTUARY_BACKGROUNDS,SANCTUARY_GENES } from '../functions/shared/SanctuaryCatalog.js';
test('sanctuary collections include distinct realm artwork and all six genes restore on actual specimens',()=>{
 assert.ok(Object.keys(SANCTUARY_DECOR).length>=50);assert.ok(Object.keys(SANCTUARY_BACKGROUNDS).length>=36);assert.equal(new Set(Object.values(SANCTUARY_BACKGROUNDS).map(b=>b.art)).size,Object.keys(SANCTUARY_BACKGROUNDS).length);
 for(const gene of Object.keys(SANCTUARY_GENES)){const fish=specimen({id:'minnow',geneticMutation:gene},100,100);assert.equal(fish.geneticMutation,gene);}
});
