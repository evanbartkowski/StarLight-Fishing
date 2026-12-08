import test from 'node:test';
import assert from 'node:assert/strict';
import { MysteryCompanion } from '../src/ui/MysteryCompanion.js';
import {resolveSavedSpecies} from '../src/data/SpecimenCatalog.js';
import {FISH_SPECIES} from '../src/data/FishData.js';

test('older saved mammal catches receive the new palette without rewriting the catch',()=>{
  for(const id of ['realm_1_coral_dugong','realm_1_pacific_sea_otter']){
    const current=FISH_SPECIES.find(s=>s.id===id);
    const saved={speciesId:id,species:{...current,primaryColor:'#fb7185',secondaryColor:'#22d3ee',finColor:'#f97316'},isShiny:true,size:99,mutation:'golden'};
    const before=structuredClone(saved),resolved=resolveSavedSpecies(saved);
    for(const field of ['primaryColor','secondaryColor','finColor'])assert.equal(resolved[field],current[field]);
    assert.deepEqual(saved,before);
  }
});

test('the hatch presentation cannot start before level 35', async () => {
  for (const level of [25, 34]) {
    let inspected = 0, requests = 0;
    const screen = Object.create(MysteryCompanion.prototype);
    screen.service = { phase: 'egg', save: { data: { level } }, act: async () => { requests++; } };
    screen.showEgg = () => { inspected++; };
    screen.show = () => { throw Error('A hatch animation started too early'); };
    await screen.hatch();
    assert.equal(inspected, 1);
    assert.equal(requests, 0);
    assert.ok(!screen.busy);
    screen.showHatch({phase:'bonded',variantId:'otter_pearl',revealed:false});
    assert.equal(inspected, 2, 'a pending reveal also waits for level 35');
  }
});
