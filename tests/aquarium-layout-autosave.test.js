import test from 'node:test';import assert from 'node:assert/strict';import {SanctuaryLayoutAutosave}from'../src/ui/SanctuaryLayoutAutosave.js';
test('layout writes coalesce, remain ordered during an in-flight save, and flush on exit',async()=>{
 const writes=[];let release;const s=new SanctuaryLayoutAutosave(async x=>{writes.push(x);if(writes.length===1)await new Promise(r=>release=r);},{delay:10000});
 s.queue({x:1});s.queue({x:2});const work=s.flush();s.queue({x:3});release();assert.equal(await work,true);assert.deepEqual(writes,[{x:2},{x:3}]);assert.equal(s.status,'saved');
});
test('failed layouts stay in the local outbox and retry the latest edit without losing it',async()=>{
 const data=new Map(),storage={setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};let fail=true;const writes=[];
 const s=new SanctuaryLayoutAutosave(async x=>{if(fail)throw Error('offline');writes.push(x);},{key:'draft',storage,delay:10000});
 s.queue({x:1});assert.equal(await s.flush(),false);assert.equal(JSON.parse(data.get('draft')).x,1);s.queue({x:2});fail=false;assert.equal(await s.flush(),true);assert.deepEqual(writes,[{x:2}]);assert.equal(data.has('draft'),false);
});
