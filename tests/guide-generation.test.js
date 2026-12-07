import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

test('rebuilding illustrated guides is idempotent and never duplicates the page or search controls', async () => {
  const directory=await mkdtemp(join(tmpdir(),'starlight-guide-'));
  const pages=['overview','beginner-guide','realms','encyclopedia','aquarium-guide','updates'];
  try{
    for(const page of pages)await writeFile(join(directory,`${page}.html`),await readFile(new URL(`../public/${page}.html`,import.meta.url)));
    const run=()=>{const result=spawnSync(process.execPath,[resolve('scripts/polish-guides.mjs'),'--directory',directory],{encoding:'utf8'});assert.equal(result.status,0,result.stderr);};
    run();const first=[];
    for(const page of pages){const html=await readFile(join(directory,`${page}.html`),'utf8');assert.equal((html.match(/<body\b/g)||[]).length,1,`${page} has one document body`);assert.equal((html.match(/<h1\b/g)||[]).length,1);first.push(html);}
    run();for(const[ index,page]of pages.entries())assert.equal(await readFile(join(directory,`${page}.html`),'utf8'),first[index]);
  }finally{await rm(directory,{recursive:true,force:true});}
});
