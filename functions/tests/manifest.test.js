import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('the static Firebase deployment manifest includes every exported function and valid entry points',async()=>{
 const source=await readFile(new URL('../index.js',import.meta.url),'utf8');
 const manifest=JSON.parse(await readFile(new URL('../functions.yaml',import.meta.url),'utf8'));
 const names=[...source.matchAll(/export const (\w+)\s*=\s*on(?:Call|Request|Schedule|DocumentCreated|DocumentWritten)\(/g)].map(m=>m[1]);
 assert.deepEqual(Object.keys(manifest.endpoints).sort(),names.sort());
 for(const[name,endpoint]of Object.entries(manifest.endpoints))assert.equal(endpoint.entryPoint,name);
});
