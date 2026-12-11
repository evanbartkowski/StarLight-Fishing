import test from 'node:test';
import assert from 'node:assert/strict';
import {announceCatch} from '../index.js';
const change=(after,before={})=>({data:{after:{exists:true,data:()=>({snapshot:JSON.stringify(after)})},before:{exists:true,data:()=>({snapshot:JSON.stringify(before)})}},params:{uid:'malformed-owner'}});
test('malformed catch snapshots are ignored instead of creating endlessly retried function failures',async()=>{
 for(const after of [{inventory:[null]}, {inventory:[5,'bad',{}]}])await assert.doesNotReject(announceCatch.run(change(after)));
 await assert.doesNotReject(announceCatch.run(change({inventory:[]},{inventory:{bad:true}})));
});
